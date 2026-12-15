// Game rules with no DOM. Used by the app (main.ts) and the pacing bot (sim/bot.ts).
import {G1,G2,G3,G4,G5,ERAS,ALL,R,type Gen} from './data';
export {G1,G2,G3,G4,G5,ERAS,ALL,R};

export const GOAL=1024;            // era 1: cells
export const GOALS={g2:4e12,g3:1e14,divB:300,divM:9,bioB:3e7,bioM:40}; // era 2 Biomass goal, era 3 Energy goal, Divide cost curve
export const NE=5; // playable eras
export const CUR=['nut','bio','eng','pop','kno'],TOT=['total','bioTotal','engTotal','popTotal','knoTotal'],GLOB=['glob','glob2','glob3','glob4','glob5'],TAPK=['tapM','tapM2','tapM3','tapM4','tapM5'];
export const ERA_NAME=['Amoeba','Colony','Creature','Species','Tribe'],ERA_COL=['#7cf2c4','#ff9bd2','#ffb86b','#8fd16a','#ffcf6b'],UNIT=['nutrients','biomass','energy','population','knowledge'];
export const PLAY=['play','play2','play3','play4','play5'],DONE=['done','done2','done3','done4','done5'];
/* era prestiges: name, point name, base, bonus per point */
export const EP=[
 {n:'Sporulate',p:'Spores',base:1e8,per:.05,d:'Release spores and start the amoeba over. Spores boost Nutrients forever.'},
 {n:'Bloom',p:'Polyps',base:1e9,per:.05,d:'The colony scatters and regrows. Polyps boost Biomass forever.'},
 {n:'Molt',p:'Scales',base:1e10,per:.05,d:'Shed your body and grow a new one. Scales boost Energy forever.'},
 {n:'Migrate',p:'Instincts',base:1e11,per:.05,d:'Your species leaves its homes and starts over somewhere new. Instincts boost Population forever.'},
 {n:'Legend',p:'Myths',base:1e13,per:.05,d:'The tribe scatters, but its stories live on. Myths boost Knowledge forever.'}];
export const LINEAGES=[
 {k:'pred',n:'Predator',col:'#ff6b5a',d:'Tap power x3, predators give x3 rewards, Energy x2'},
 {k:'hive',n:'Hive',col:'#ffd166',d:'Biomass x3, viruses never steal, cell jobs +20% stronger'},
 {k:'fung',n:'Fungal',col:'#b48cff',d:'All passive income x1.5, offline income 100%, golden cells twice as often'}];
const META=['echoes','echoSpent','tree','extinctions','lifeTaps','lifeMuts','bestRun','runStart','lineage','seenLineage'];

const z5=()=>[0,0,0,0,0];
export const fresh=()=>({nut:0,total:0,lv:{} as any,gm:{} as any,cells:1,div:0,tapM:1,glob:1,auto:0,goldF:1,divDisc:1,divX:2,
 evo:0,evoNeed:40,evoReady:0,deals:0,sinceEpic:0,muts:[] as any[],t0:Date.now(),last:Date.now(),taps:0,done:0,play:0,
 era:1,bio:0,bioTotal:0,tapM2:1,glob2:1,jobs:{f:5,m:3,d:2},autoBuy:1,shield:0,viruses:0,play2:0,done2:0,
 eng:0,engTotal:0,tapM3:1,glob3:1,play3:0,done3:0,preds:0,
 pop:0,popTotal:0,tapM4:1,glob4:1,play4:0,done4:0,biome:0,disasters:0,
 kno:0,knoTotal:0,tapM5:1,glob5:1,play5:0,done5:0,tech:{} as any,rituals:0,ritualAt:0,
 autoE:z5(),run:z5(),pts:z5(),resets:z5(),tapU:z5(),critC:z5(),critX:z5(),seenP:z5(),crits:0,
 echoes:0,echoSpent:0,tree:{} as any,extinctions:0,lifeTaps:0,lifeMuts:0,bestRun:0,runStart:Date.now(),lineage:'',seenLineage:0,v:6});
export let S:any=fresh();
export function load(o:any){S=Object.assign(fresh(),o||{});
 if(o&&(!o.v||o.v<6)){/* v0.5 and older used different balance: start fresh */S=fresh();S.migrated=1;return}
 if(S.auto&&!o.autoE){S.autoE=z5();S.autoE[S.era-1]=S.auto;S.auto=0}
 for(const k of ['autoE','run','pts','resets','tapU','critC','critX','seenP'])while(S[k].length<NE)S[k].push(0)}
export function reset(){S=fresh()}
export const boost={x:1,until:0};
export const clock={now:()=>Date.now()};

/* helpers */
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
export function fmt(x){x=+(+x).toPrecision(12);if(x<1000)return x<10&&x%1?x.toFixed(1):Math.floor(x).toString();const e=Math.floor(Math.log10(x)/3);if(e<SUF.length){const v=x/10**(e*3);return(v<100?v.toFixed(2):v.toFixed(1))+SUF[e]}return x.toExponential(2).replace('+','')}
export const lv=g=>S.lv[g.id]||0;
export function mile(l){let m=1;if(l>=25)m*=2;if(l>=50)m*=2;if(l>=100)m*=3;if(l>=200)m*=4;if(l>=300)m*=2**Math.floor((l-200)/100);return m}
export function nextMile(l){const t=[25,50,100,200];for(const x of t)if(l<x)return x;return Math.floor(l/100)*100+100}
export const mileX=l=>{const n=nextMile(l);return n==25||n==50?2:n==100?3:n==200?4:2};
export const has=k=>!!S.tree[k];
export const lin=k=>S.lineage==k;
export const eraI=()=>S.era-1;
export const gp=g=>g.p*lv(g)*mile(lv(g))*(S.gm[g.id]||1);
const sum=list=>list.reduce((a,g)=>a+gp(g),0);

/* multipliers */
export const echoM=()=>(1+ECHO_PER*(S.echoes-S.echoSpent))*(has('fast')?2:1)*(lin('fung')?1.5:1);
export const ptsM=i=>1+EP[i].per*S.pts[i];
export const jobK=()=>lin('hive')?1.2:1;
export const moveM=()=>S.era>=2?1+(S.jobs.m/4)*jobK():1; // x1.75 at 30% movers
export const feedM=()=>(S.jobs.f/5)*jobK();
export const cellM=()=>Math.sqrt(S.cells);
export const colM=()=>Math.sqrt(Math.max(1,S.cells)/GOAL);
const bst=i=>S.era-1==i?boost.x:1;
/* connections between eras */
export const conn={
 mouthToNut:()=>1+.02*lv(G3[0]),          // Creature Mouth -> Nutrients
 reefToNut:()=>1+.04*lv(G2[4]),           // Colony Coral reef -> Nutrients
 stomToBio:()=>1+.02*lv(G3[1]),           // Creature Stomach -> Biomass
 nutToBio:()=>1+Math.log10(1+nps0())/10,  // Nutrient flow -> Biomass
 bioToEng:()=>1+Math.log10(1+bps())/8,
 biomeToEng:()=>1+.5*S.biome,             // Each biome -> Energy +50%
 engToPop:()=>1+Math.log10(1+eps())/8,    // Energy flow -> Population
 popToKno:()=>1+Math.log10(1+pps())/8,    // Population flow -> Knowledge
 techToNut:()=>techHas('fire')?3:1};      // Tribe Fire -> Nutrients   // Biomass flow -> Energy
const nps0=()=>sum(G1)*S.glob*cellM()*moveM()*echoM()*ptsM(0)*conn.mouthToNut()*conn.reefToNut()*conn.techToNut();
export const nps=()=>nps0()*bst(0);
export const bps=()=>S.era>=2?(S.cells/GOAL+sum(G2))*S.glob2*colM()*feedM()*echoM()*ptsM(1)*conn.stomToBio()*conn.nutToBio()*(lin('hive')?3:1)*bst(1):0;
export const eps=()=>S.era>=3?(1+sum(G3))*S.glob3*conn.bioToEng()*conn.biomeToEng()*echoM()*ptsM(2)*(lin('pred')?2:1)*(techHas('hunt')?3:1)*bst(2):0;
export const pps=()=>S.era>=4?(1+sum(G4))*S.glob4*conn.engToPop()*biomeM()*techPop()*echoM()*ptsM(3)*bst(3):0;
export const kps=()=>S.era>=5?(1+sum(G5))*S.glob5*conn.popToKno()*techK()*echoM()*ptsM(4)*bst(4):0;
export const INC=[nps,bps,eps,pps,kps];
export const incNow=()=>INC[eraI()]();
const linTap=()=>lin('pred')?3:1;
/* tap upgrades (per era, paid in that era's currency) */
export const TAPBASE=[25,250,2500,2500,2500];
const sx=(v:number)=>v<10?v.toFixed(1):v<1e3?String(Math.round(v)):v<1e6?(v/1e3).toFixed(1)+'K':v.toExponential(1);
export const TU=[
 {k:'tapU',n:'Tap power',d:l=>`x${sx(1.5**l)} → x${sx(1.5**(l+1))}`,c:(i,l)=>TAPBASE[i]*4**l,max:999},
 {k:'critC',n:'Crit chance',d:l=>`Crit ${l*2}% → ${(l+1)*2}%`,c:(i,l)=>TAPBASE[i]*2*3**l,max:25},
 {k:'critX',n:'Crit power',d:l=>`Crits x${3+l} → x${4+l}`,c:(i,l)=>TAPBASE[i]*3*5**l,max:999}];
export const tapPow=i=>1.5**S.tapU[i];
export const critChance=i=>.02*S.critC[i];
export const critMul=i=>3+S.critX[i];
const critAvg=i=>1+critChance(i)*(critMul(i)-1);
export function buyTap(j,i=eraI()){const u=TU[j],l=S[u.k][i],c=u.c(i,l);if(l>=u.max||S[CUR[i]]<c)return false;S[CUR[i]]-=c;S[u.k][i]++;return true}
export const tapVs=[()=>(S.tapM*cellM()*tapPow(0)+nps()*.03)*linTap(),()=>(S.tapM2*Math.log2(Math.max(2,S.cells))*tapPow(1)+bps()*.03)*linTap(),()=>(S.tapM3*10*conn.bioToEng()*tapPow(2)+eps()*.03)*linTap(),()=>(S.tapM4*10*conn.engToPop()*tapPow(3)+pps()*.03)*linTap()*(techHas('tools')?3:1),()=>(S.tapM5*10*conn.popToKno()*tapPow(4)+kps()*.03)*linTap()*(techHas('tools')?3:1)];
export const tapBase=()=>tapVs[eraI()]()*(boost.x>1?boost.x:1);
/* auto-taps belong to the era whose mutation gave them */
export const autoN=()=>S.autoE[eraI()]+(S.auto||0);
export const runTime=()=>PLAY.reduce((a,k)=>a+(S[k]||0),0);
export const tapNow=()=>tapBase()*critAvg(eraI()); // average, used for auto-taps
export const gmul=g=>{const i=CUR.indexOf(g.cur);const tot=INC[i]();const base=[sum(G1),S.era>=2?S.cells/GOAL+sum(G2):0,S.era>=3?1+sum(G3):0,S.era>=4?1+sum(G4):0,S.era>=5?1+sum(G5):0][i];return base?tot/base:0};

/* costs */
export function costN(g,k){const b=g.c*1.15**lv(g);return b*(1.15**k-1)/.15}
export function maxN(g,frac=1){const b=g.c*1.15**lv(g);return Math.max(0,Math.floor(Math.log(S[g.cur]*frac*.15/b+1)/Math.log(1.15)))}
export const divCost=()=>(S.div<10?GOALS.divB*GOALS.divM**S.div:1e8*3**(S.div-10))*S.divDisc;
export const goalOf=i=>[GOAL,GOALS.g2,GOALS.g3,0,0][i];
/* era 4: biomes. Each one doubles Population; populating all 5 completes the era */
export const BIOMES=[
 {n:'Shallow seas',d:'Warm water full of food'},
 {n:'Wetlands',d:'Crawl out onto the mud'},
 {n:'Forest',d:'Shade, fruit and hiding places'},
 {n:'Grasslands',d:'Open plains for huge herds'},
 {n:'Mountains',d:'The hardest land of all'}];
export const biomeCost=()=>GOALS.bioB*GOALS.bioM**S.biome;
export const biomeM=()=>1.5**S.biome;
export function settle(){if(S.biome>=5)return false;const c=biomeCost();if(S.pop<c)return false;S.pop-=c;S.biome++;if(S.biome>=5)S.done4=1;return true}
/* era 4: natural disasters. A choice: play safe or gamble */
export const DISASTERS=[
 {n:'Ice age',d:'The world is freezing over.'},
 {n:'Volcano',d:'The ground is shaking and ash fills the sky.'},
 {n:'Meteor shower',d:'Fire is falling from the sky.'},
 {n:'Drought',d:'The rivers are drying up.'},
 {n:'Great flood',d:'The water keeps rising.'}];
export const adaptOdds=()=>techHas('herbs')?.75:.6;
export function disaster(choice,rng=Math.random){S.disasters++;const i=eraI();
 if(choice=='hide'){const v=incNow()*30;gainNow(v);return{ok:true,v}}
 if(S.fur||rng()<adaptOdds()){boost.x=3;boost.until=clock.now()+60000;return{ok:true,v:0}}
 const loss=S[CUR[i]]*.15;S[CUR[i]]-=loss;return{ok:false,v:loss}}
/* era 5: tech tree, paid in Knowledge. Agriculture completes the era */
export const TECH:any[]=[
 {k:'fire',n:'Fire',d:'Knowledge x2, Nutrients x3',c:1e4},
 {k:'tools',n:'Stone tools',d:'Taps x3 in Species and Tribe',c:1e6},
 {k:'lang',n:'Language',d:'Knowledge x3',c:1e8},
 {k:'herbs',n:'Herbal medicine',d:'Disasters: Adapt works 75% of the time. Population x2',c:1e10},
 {k:'drums',n:'Ritual drums',d:'Luck rituals recharge twice as fast',c:1e12},
 {k:'hunt',n:'Spears',d:'Population x3, Energy x3',c:1e14},
 {k:'stars',n:'Astronomy',d:'Knowledge x4',c:1e16},
 {k:'agri',n:'Agriculture',d:'Grow your own food. Completes the Tribe era',c:1e19}];
export const techHas=k=>!!S.tech&&!!S.tech[k];
export const techUnlocked=j=>j==0||techHas(TECH[j-1].k);
export const techK=()=>(techHas('fire')?2:1)*(techHas('lang')?3:1)*(techHas('stars')?4:1);
const techPop=()=>(techHas('herbs')?2:1)*(techHas('hunt')?3:1);
export function buyTech(k){const j=TECH.findIndex(t=>t.k==k);const t=TECH[j];if(!t||techHas(k)||!techUnlocked(j)||S.kno<t.c)return false;S.kno-=t.c;S.tech[k]=1;if(k=='agri')S.done5=1;return true}
/* era 5: luck rituals. Free, on a cooldown, rolled like a card */
export const ritualCD=()=>techHas('drums')?60:120;
export const ritualLeft=()=>Math.max(0,S.ritualAt-clock.now()/1000);
export const RITUALS=[
 {w:50,n:'Good omen',d:'Knowledge x2 for 60 seconds'},
 {w:30,n:'Vision',d:'3 minutes of Knowledge right now'},
 {w:15,n:'Spirit gift',d:'A mutation is ready'},
 {w:5,n:'Miracle',d:'Knowledge x5 for 60 seconds'}];
export function ritual(rng=Math.random){if(ritualLeft()>0)return null;S.rituals++;S.ritualAt=clock.now()/1000+ritualCD();
 let x=rng()*100,k=0;for(;k<RITUALS.length-1;k++){x-=RITUALS[k].w;if(x<0)break}
 if(k==0){boost.x=2;boost.until=clock.now()+60000}
 if(k==1)gainE(4,Math.max(kps()*180,tapNow()*60));
 if(k==2){S.evo=S.evoNeed;S.evoReady=1}
 if(k==3){boost.x=5;boost.until=clock.now()+60000}
 return{k,...RITUALS[k]}}

/* gains */
export function evoAdd(sec){if(!S.evoReady){S.evo+=sec;if(S.evo>=S.evoNeed){S.evo=S.evoNeed;S.evoReady=1}}}
export function gainE(i,x){S[CUR[i]]+=x;S[TOT[i]]+=x;S.run[i]+=x}
export const gainNow=x=>gainE(eraI(),x);
export function tap(rng=Math.random){const i=eraI(),crit=rng()<critChance(i);const v=tapBase()*(crit?critMul(i):1);gainNow(v);S.taps++;S.lifeTaps++;if(crit)S.crits++;evoAdd(crit?.5:.25);return{v,crit}}

/* actions */
export function buy(g:Gen,k:number){const c=costN(g,k);if(k<1||S[g.cur]<c)return false;S[g.cur]-=c;S.lv[g.id]=lv(g)+k;return true}
export function divide(){const c=divCost();if(S.nut<c)return false;S.nut-=c;S.div++;S.cells=Math.min(S.cells*S.divX,1e12);if(S.era==1&&S.cells>=GOAL&&!S.done)S.done=1;return true}
export function goal2(){if(S.done2||S.bio<GOALS.g2)return false;S.bio-=GOALS.g2;S.done2=1;return true}
export function goal3(){if(S.done3||S.eng<GOALS.g3)return false;S.eng-=GOALS.g3;S.done3=1;return true}
export function toEra(n){if(n==4)S.engAt4=S.engTotal;S.era=n;S.evo=0;S.evoReady=0;S.evoNeed=60}
export const startCells=()=>has('head')?4:1;
export function moveJob(j,s){const J=S.jobs;if(s>0){const o=['f','m','d'].filter(x=>x!=j).sort((a,b)=>J[b]-J[a])[0];if(J[o]>0){J[o]--;J[j]++}}
 else if(J[j]>0){const o=j=='f'?'m':'f';J[j]--;J[o]++}}

export const unlockedFor=(list,i)=>i===0||lv(list[i-1])>0||S[TOT[CUR.indexOf(list[i].cur)]]>=list[i].c*.5;
/* era prestige */
export const PEXP={e:1/3};
export const ptsGain=i=>Math.max(0,Math.floor((S.run[i]/EP[i].base)**PEXP.e));
export const canPrestige=i=>S.era>i&&ptsGain(i)>=1;
export function prestige(i){const g=ptsGain(i);if(g<1)return 0;S.pts[i]+=g;S.resets[i]++;S.run[i]=0;S[CUR[i]]=0;
 for(const gg of ERAS[i])S.lv[gg.id]=0;
 if(i==0){const keepCells=S.era>=2;S.cells=keepCells?Math.max(GOAL,S.cells>=GOAL?GOAL:S.cells):startCells();S.div=keepCells?10:0;if(keepCells)S.cells=GOAL}
 return g}

/* Extinction */
export const ECHO_PER=.1;
/* Energy sets the base. It freezes when you leave the Creature era; later eras multiply it (up to x4) */
export const echoLater=()=>1+(S.era>=4?S.biome*.1+S.done4*.5:0)+(S.era>=5?TECH.filter(t=>techHas(t.k)).length*.125+S.done5:0);
export const echoGain=()=>S.done3?Math.floor(5*Math.cbrt((S.era>=4&&S.engAt4?S.engAt4:S.engTotal)/GOALS.g3)*echoLater()):0;
export const TREE=[
 {k:'head',n:'Head start',d:'Start every run with 4 cells',c:2},
 {k:'skin',n:'Thick skin',d:'Viruses never steal Biomass',c:2},
 {k:'fast',n:'Fast metabolism',d:'All income x2',c:3},
 {k:'golden',n:'Golden age',d:'Golden cells appear twice as often',c:3},
 {k:'instinct',n:'Hunter instinct',d:'Predators need 8 taps instead of 15',c:3},
 {k:'memory',n:'Long memory',d:'Offline income 100% (was 50%), up to 12 hours',c:4},
 {k:'card',n:'Extra card',d:'Choose from 4 mutation cards instead of 3',c:5},
 {k:'quick',n:'Quick evolution',d:'The Evolution bar fills 30% faster',c:5},
 {k:'lucky',n:'Lucky genes',d:'Epic and Mythic cards twice as likely',c:6},
 {k:'autodiv',n:'Instinctive division',d:'Divide happens automatically when affordable',c:8}];
export function buyTree(k){const t=TREE.find(x=>x.k==k);if(!t||has(k)||S.echoes-S.echoSpent<t.c)return false;S.echoSpent+=t.c;S.tree[k]=1;if(k=='head'&&S.era==1&&S.cells<4)S.cells=4;return true}
export function extinct(){const g=echoGain();const keep:any={};for(const k of META)keep[k]=S[k];
 const run=(Date.now()-S.runStart)/1000;keep.bestRun=keep.bestRun?Math.min(keep.bestRun,run):run;keep.echoes+=g;keep.extinctions++;keep.runStart=Date.now();keep.lineage='';
 S=fresh();Object.assign(S,keep);S.cells=startCells();return g}
export const needLineage=()=>S.extinctions>=1&&!S.lineage;

/* Evolution: time based. Seconds needed grow 30% per card, capped at 5 minutes. */
export const evoRate=()=>has('quick')?1.3:1;
export function nextEvoNeed(){return Math.min(300,Math.round(S.evoNeed*1.3))}

/* mutation cards */
export const gk=()=>GLOB[eraI()],tk=()=>TAPK[eraI()];
const incName=()=>['All income','Biomass','Energy','Population','Knowledge'][eraI()];
function pickOwned(rng){const list=ERAS[eraI()];const o=list.filter(g=>lv(g)>0);return(o.length?o:[list[0]])[Math.floor(rng()*(o.length||1))]}
export const POOL:any[]=[
 {r:0,mk:rng=>{const g=pickOwned(rng);return{t:`Stronger ${g.n}`,d:`${g.n} +50%`,v:1.15,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*1.5}}},
 {r:0,mk:()=>{const k=tk();return{t:'Sticky membrane',d:'Tap power +100%',v:1.05,f:()=>S[k]*=2}}},
 {r:0,mk:()=>{const k=gk();return{t:'Faster metabolism',d:incName()+' +20%',v:1.2,f:()=>S[k]*=1.2}}},
 {r:1,mk:rng=>{const g=pickOwned(rng);return{t:`Twin ${g.n}`,d:`${g.n} x2`,v:1.35,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*2}}},
 {r:1,mk:()=>{const k=tk();return{t:['Pseudopods','Pseudopods','Sharp teeth','Strong claws','Clever hands'][eraI()],d:'Tap power x3',v:1.1,f:()=>S[k]*=3}}},
 {r:1,mk:()=>{const k=gk();return{t:'Efficient digestion',d:incName()+' +50%',v:1.5,f:()=>S[k]*=1.5}}},
 {r:1,mk:()=>({t:'Nutrient pump',d:'Amoeba nutrients x3',v:1.15,f:()=>S.glob*=3}),e:2},
 {r:1,mk:()=>({t:'Colony bloom',d:'Biomass x3',v:1.15,f:()=>S.glob2*=3}),e:3},
 {r:1,mk:()=>({t:'Strong heart',d:'Energy x3',v:1.15,f:()=>S.glob3*=3}),e:4},
 {r:1,mk:()=>({t:'Big herds',d:'Population x3',v:1.15,f:()=>S.glob4*=3}),e:5},
 {r:2,mk:()=>({t:'Thick fur',d:'Disasters: Adapt never loses',v:1.2,f:()=>S.fur=1}),e:4,maxE:4,once:'fur'},
 {r:2,mk:()=>({t:'Reflex twitch',d:'Auto-taps 3 times a second in this era',v:1.3,f:()=>S.autoE[eraI()]+=3})},
 {r:2,mk:()=>({t:'Golden sense',d:'Golden cells appear twice as often',v:1.2,f:()=>S.goldF*=2})},
 {r:2,mk:()=>({t:'Easy split',d:'Divide costs 40% less',v:1.25,f:()=>S.divDisc*=.6}),maxE:1},
 {r:2,mk:()=>({t:'Immune memory',d:'Viruses can no longer steal Biomass',v:1.1,f:()=>S.shield=1}),e:2,once:'shield'},
 {r:2,mk:()=>{const k=gk();return{t:'Camouflage',d:incName()+' +75%',v:1.75,f:()=>S[k]*=1.75}}},
 {r:3,mk:()=>{const k=gk();return{t:S.era>=3?'Apex predator':'Super cell',d:incName()+' x2.5',v:2.5,f:()=>S[k]*=2.5}}},
 {r:3,mk:()=>({t:'Hyper reflex',d:'Auto-taps 10 times a second in this era',v:1.8,f:()=>S.autoE[eraI()]+=10})},
 {r:4,mk:()=>({t:'Triple fission',d:'Divide triples cells instead of doubling',v:3,f:()=>S.divX=Math.max(S.divX,3)}),once:'divX',maxE:1},
 {r:4,mk:()=>{const k=gk();return{t:['Apex organism','Hive mind','Warm blood','Alpha pack','First words'][eraI()],d:incName()+' x3',v:3,f:()=>S[k]*=3}}}
];
const usedOnce=p=>p.once=='divX'?S.divX>=3:p.once=='shield'?(S.shield||has('skin')||lin('hive')):p.once=='fur'?!!S.fur:false;
export const weights=()=>R.map((r,i)=>has('lucky')&&i>=3?r.w*2:r.w);
function rollR(rng){if(S.sinceEpic>=40)return 3+(rng()<.2?1:0);const w=weights(),tot=w.reduce((a,b)=>a+b,0);let x=rng()*tot;for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return 0}
export function deal(rng=Math.random){S.deals++;const n=has('card')?4:3;
 const hand=[...Array(n)].map(()=>{let r=rollR(rng);let opts=POOL.filter(p=>p.r===r&&!usedOnce(p)&&(!p.e||S.era>=p.e)&&(!p.maxE||S.era<=p.maxE));if(!opts.length)opts=POOL.filter(p=>p.r===3);const p=opts[Math.floor(rng()*opts.length)];return{r:p.r,...p.mk(rng)}});
 if(hand.some(h=>h.r>=3))S.sinceEpic=0;else S.sinceEpic++;return hand}
export function pick(h){h.f();S.muts.push({t:h.t,d:h.d,r:h.r});S.lifeMuts++;S.evoReady=0;S.evo=0;S.evoNeed=nextEvoNeed()}

/* random events */
export const goldF=()=>S.goldF*(has('golden')?2:1)*(lin('fung')?2:1);
export function goldReward(rng=Math.random){const r=rng();
 if(r<.45){boost.x=3;boost.until=clock.now()+30000;return{kind:'boost'}}
 if(r<.85){const v=Math.max(incNow()*60,tapNow()*40);gainNow(v);return{kind:'gain',v}}
 S.evo=S.evoNeed;S.evoReady=1;return{kind:'mut'}}
export const virusLoss=()=>.15*Math.max(0,1-S.jobs.d/3)*(S.shield||has('skin')||lin('hive')?0:1);
export function virusKill(){S.viruses++;const r=bps()*45+tapVs[1]()*20;gainE(1,r);return r}
export function virusEscape(){const loss=S.bio*virusLoss();S.bio-=loss;return loss}
export const predHits=()=>has('instinct')?8:15;
export function predKill(){S.preds++;const r=(eps()*60+tapVs[2]()*20)*(lin('pred')?3:1);gainE(2,r);evoAdd(S.evoNeed*.15);return r}

/* time */
export function autoBuy(){
 if(has('autodiv')&&(S.era>=2||S.cells<GOAL))divide();
 if(S.era<2||!S.autoBuy)return;
 for(const list of ERAS.slice(0,S.era-1))for(const g of list){const k=maxN(g,.1);if(k>0)buy(g,k)}}
export function tick(dt){
 for(let i=0;i<S.era;i++){const v=INC[i]()*dt;if(v)gainE(i,v)}gainNow(autoN()*tapNow()*dt);
 evoAdd(dt*evoRate()+Math.min(.5,autoN()*.02)*dt);
 const ei=eraI();if(!S[DONE[ei]])S[PLAY[ei]]+=dt;
 if(boost.until&&clock.now()>boost.until){boost.x=1;boost.until=0}}
export function offline(sec){const rate=has('memory')||lin('fung')?1:.5,s=Math.min(sec,(has('memory')?12:8)*3600);
  const v=INC.map(f=>f()*s*rate);v.forEach((x,i)=>{if(x)gainE(i,x)});evoAdd(Math.min(s,S.evoNeed));return v}
