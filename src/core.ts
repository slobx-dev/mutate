// Game rules with no DOM. Used by the app (main.ts) and the pacing bot (sim/bot.ts).
import {t as tr,T as Tr} from './i18n';
import {labM,labTick,clearDish,labUnlocks,migrateLab,symPart,symGold,symOffH,symEvo,symAuto,pairSleep,symEcho,symBoost,pairOn,PAIRS} from './lab';
import * as X from './lab2';
import {G1,G2,G3,G4,G5,G6,G7,G8,G9,G10,ERAS,ALL,R,type Gen} from './data';
export {G1,G2,G3,G4,G5,G6,G7,G8,G9,G10,ERAS,ALL,R};

export const GOAL=1024;            // era 1: cells
export const GOALS={g2:4e12,g3:1e14,divB:300,divM:9,bioB:3e7,bioM:40}; // era 2 Biomass goal, era 3 Energy goal, Divide cost curve
export const NE=10; // playable eras
export const CUR=['nut','bio','eng','pop','kno','gold','data','star','inf','ent'];
export const TOT=['total','bioTotal','engTotal','popTotal','knoTotal','goldTotal','dataTotal','starTotal','infTotal','entTotal'];
export const GLOB=['glob','glob2','glob3','glob4','glob5','glob6','glob7','glob8','glob9','glob10'],TAPK=['tapM','tapM2','tapM3','tapM4','tapM5','tapM6','tapM7','tapM8','tapM9','tapM10'];
export const ERA_NAME=[tr('Amoeba'),tr('Colony'),tr('Creature'),tr('Species'),tr('Tribe'),tr('Civilization'),tr('Industry'),tr('Space'),tr('Galactic'),tr('Cosmic mind')];
export const ERA_COL=['#7cf2c4','#ff9bd2','#ffb86b','#8fd16a','#ffcf6b','#ffd34d','#7fd8ff','#b9a6ff','#ff7ad9','#e6dcff'];
export const UNIT=[tr('nutrients'),tr('biomass'),tr('energy'),tr('population'),tr('knowledge'),tr('gold'),tr('data'),tr('starlight'),tr('influence'),tr('entropy')];
export const PLAY=['play','play2','play3','play4','play5','play6','play7','play8','play9','play10'],DONE=['done','done2','done3','done4','done5','done6','done7','done8','done9','done10'];
/* era prestiges: name, point name, base, bonus per point */
export const EP=[
 {n:tr('Sporulate'),p:tr('Spores'),base:1e8,per:.05,d:tr('Release spores and start the amoeba over. Spores boost Nutrients forever.')},
 {n:tr('Bloom'),p:tr('Polyps'),base:1e9,per:.05,d:tr('The colony scatters and regrows. Polyps boost Biomass forever.')},
 {n:tr('Molt'),p:tr('Scales'),base:1e10,per:.05,d:tr('Shed your body and grow a new one. Scales boost Energy forever.')},
 {n:tr('Migrate'),p:tr('Instincts'),base:1e11,per:.05,d:tr('Your species leaves its homes and starts over somewhere new. Instincts boost Population forever.')},
 {n:tr('Legend'),p:tr('Myths'),base:1e13,per:.05,d:tr('The tribe scatters, but its stories live on. Myths boost Knowledge forever.')},
 {n:tr('Revolution'),p:tr('Legacies'),base:1e13,per:.05,d:tr('The old empire falls and a new one rises. Legacies boost Gold forever.')},
 {n:tr('Reboot'),p:tr('Patents'),base:1e13,per:.05,d:tr('Switch everything off and on again. Patents boost Data forever.')},
 {n:tr('Supernova'),p:tr('Stardust'),base:1e13,per:.05,d:tr('Your home star explodes and seeds new ones. Stardust boosts Starlight forever.')},
 {n:tr('Exodus'),p:tr('Envoys'),base:1e13,per:.05,d:tr('Leave the galaxy and come back wiser. Envoys boost Influence forever.')},
 {n:tr('Collapse'),p:tr('Singularities'),base:1e13,per:.05,d:tr('Fold your mind into a point and unfold it again. Singularities boost Entropy forever.')}];
export const LINEAGES=[
 {k:'pred',n:tr('Predator'),col:'#ff6b5a',d:tr('Tap power x3, predators give x3 rewards, Energy x2')},
 {k:'hive',n:tr('Hive'),col:'#ffd166',d:tr('Biomass x3, viruses never steal, cell jobs +20% stronger')},
 {k:'fung',n:tr('Fungal'),col:'#b48cff',d:tr('All passive income x1.5, offline income 100%, golden cells twice as often')},
 {k:'aqua',n:tr('Aquatic'),col:'#4fc3ff',d:tr('Nutrients, Biomass and Energy x5. Needs the Fossil unlock'),fos:'fAqua'},
 {k:'plant',n:tr('Plant'),col:'#7ddf64',d:tr('All passive income x3, taps half as strong. Needs the Fossil unlock'),fos:'fPlant'},
 {k:'cryst',n:tr('Crystal'),col:'#e0e6ff',d:tr('All income x2, Mythic cards 3 times as likely. Needs the Fossil unlock'),fos:'fCryst'}];
export const linOpen=l=>!l.fos||!!S.fshop[l.fos]||!!(S.linKept||{})[l.fos];
const DEEP=['hist','lab','ach','x','fossils','fossilSpent','fshop','massExt','consts','cpts','cSpent','bigBangs','seenPath','seenAI','rule','ruleOffer','ruleFree','linKept','dm','dmSpent','dmLv','autoExt','linXP','linLast','linAuto','codex','chal','press','pressSaves','relics','autoMass','map','autoBang','mvBangs','cptsStart','seeds','seedSpent','seedLv','collapses'];
const META=['echoes','echoSpent','tree','echoUp','extinctions','lifeTaps','lifeMuts','bestRun','runStart','lineage','seenLineage',...DEEP];

const z5=()=>Array(NE).fill(0);
export const fresh=()=>late({cm:{} as any,nut:0,total:0,lv:{} as any,gm:{} as any,cells:1,div:0,tapM:1,glob:1,auto:0,goldF:1,divDisc:1,divX:2,
 evo:0,evoNeed:40,evoReady:0,deals:0,sinceEpic:0,muts:[] as any[],t0:Date.now(),last:Date.now(),taps:0,done:0,play:0,
 era:1,bio:0,bioTotal:0,tapM2:1,glob2:1,jobs:{f:5,m:3,d:2},autoBuy:1,autoPct:0,shield:0,viruses:0,play2:0,done2:0,
 eng:0,engTotal:0,tapM3:1,glob3:1,play3:0,done3:0,preds:0,
 pop:0,popTotal:0,tapM4:1,glob4:1,play4:0,done4:0,biome:0,disasters:0,
 kno:0,knoTotal:0,tapM5:1,glob5:1,play5:0,done5:0,tech:{} as any,rituals:0,ritualAt:0,
 autoE:z5(),inv:z5(),run:z5(),pts:z5(),resets:z5(),tapU:z5(),critC:z5(),critX:z5(),seenP:z5(),crits:0,
 echoes:0,echoSpent:0,tree:{} as any,echoUp:{} as any,extinctions:0,lifeTaps:0,lifeMuts:0,bestRun:0,runStart:Date.now(),lineage:'',seenLineage:0,v:6,
 path:'',wonder:0,autoM:{} as any,ai:0,dyson:0,launches:0,launchFail:0,allies:0,contacts:0,allyFail:0,cosmic:0,
 cmbL:0,hist:{t:0,inc:[] as any[],runs:[] as any[]},lab:freshLab(),x:freshX(),ach:{done:{} as any,gold:0,myth:0,maxEra:1},fossils:0,fossilSpent:0,fshop:{} as any,massExt:0,consts:{} as any,cpts:0,cSpent:0,bigBangs:0,seenPath:0,seenAI:0});
/* extras (see xtra.ts): missions, card album, rival, stats, weekly event. Persistent, travels with the cloud save */
export const freshX=()=>({m:{day:'',list:[] as any[],chest:0,streak:0,last:0,skipWk:-1,done:0,all:0},cards:{} as any,sets:{} as any,
 rv:{n:'',cc:'',goal:0,base:0,t0:0,t1:0,real:0,state:0,wins:0,losses:0,cool:0,wk:-1},st:{play:0,days:0,d0:'',cmb:0,drops:0},ev:{wk:-1,got:0},c:{ads:0,pops:0},wc:{wk:-1,list:[] as any[]}});
/* hooks that xtra.ts fills in (kept here so core never imports it) */
export const XH={inc:()=>1,tap:()=>1,evo:()=>1,cost:()=>1,gold:()=>1,onPick:(h:any)=>{},tick:(dt:number)=>{}};
/* tap combo: quick taps build up to x1.1 */
export const combo={n:0,at:0};
/* upgraded by the combo mutation cards (S.cmbL points this run, at most CMB_MAX): higher cap, faster build, longer window */
export const CMB_MAX=10;
export const COMBO={gap:1200,per:.005,max:.1};
export const comboCfg=()=>{const p=Math.min(CMB_MAX,S.cmbL||0);return {gap:COMBO.gap+60*p,per:COMBO.per+.001*p,max:COMBO.max+.04*p}};
export const comboX=()=>{const c=comboCfg();return clock.now()-combo.at>c.gap?1:1+Math.min(c.max,combo.n*c.per)};
/* the Lab (see lab.ts). Lives here so a new save never waits on lab.ts loading */
export const freshLab=()=>({mv:2,on:0,mic:0,seen:0,board:[] as number[],dt:0,cul:0,culTot:0,dna:0,dnaTot:0,best:0,sym:{} as any,rec:{} as any,sl:0,merges:0,gold:[] as number[],golds:0,up:{} as any,
 gen:{on:0,lv:{} as any,job:'',t:0,need:0,ph:0,tg:.5,streak:0,cool:0},
 amb:{on:0,picks:0,pt:0,grid:[] as number[],rev:[] as number[],sp:'',bones:0,layer:0,amber:0,amberTot:0,spec:{} as any,tools:{} as any,hint:[] as number[]},
 mut:{on:0,p:20,tank:0,mg:0,mgTot:0,ser:{} as any,bt:0},
 pan:{on:0,pods:[] as any[],pl:{} as any,sent:0,ph:0,tg:.5}});
function late(o){for(let i=5;i<NE;i++){o[CUR[i]]=0;o[TOT[i]]=0;o[GLOB[i]]=1;o[TAPK[i]]=1;o[PLAY[i]]=0;o[DONE[i]]=0}return o}
export let S:any=fresh();
export function load(o:any){S=Object.assign(fresh(),o||{});
 if(o&&(!o.v||o.v<6)){/* v0.5 and older used different balance: start fresh */S=fresh();S.migrated=1;return}
 if(S.auto&&!o.autoE){S.autoE=z5();S.autoE[S.era-1]=S.auto;S.auto=0}
 S.lab=Object.assign(freshLab(),{mv:0},S.lab||{});migrateLab();S.ach=Object.assign({done:{},gold:0,myth:0,maxEra:1},S.ach||{});S.x=Object.assign(freshX(),S.x||{});
 for(const k of ['autoE','inv','run','pts','resets','tapU','critC','critX','seenP'])while(S[k].length<NE)S[k].push(0);
 lightCap();lifeInit()}
/* saves from before 0.40: Speed of light went up to 99. Levels above the new cap give their points back */
function lightCap(){const l=S.consts.light||0,mx=lightMax();if(l<=mx)return;let r=0;for(let i=mx;i<l;i++)r+=1+i;S.consts.light=mx;S.cSpent=Math.max(0,S.cSpent-r);S.lightRefund=r}
export function reset(){S=fresh()}
/* timed income boosts for the current era. Each multiplier keeps its own timer: getting the same one again adds time,
   a different one adds on top (x3 + x2 = x5) until its own timer ends. boost.x is the total, boost.until the timer that ends first */
export const boost={x:1,until:0,on:[] as {x:number,until:number}[]};
export function boostSync(){const t=clock.now();boost.on=boost.on.filter(b=>b.until>t);
 boost.x=boost.on.length?boost.on.reduce((a,b)=>a+b.x,0):1;boost.until=boost.on.length?Math.min(...boost.on.map(b=>b.until)):0}
export function addBoost(x:number,ms:number){const t=clock.now();boostSync();const b=boost.on.find(o=>o.x==x);
 ms*=(1+.2*eLv('last'))*symBoost()*X.geneTime();if(b)b.until+=ms;else boost.on.push({x,until:t+ms});boostSync()}
/* game pace: all income, taps, mutation timers and Lab timers are this many times slower (Lab uses k, eras use e) */
export const PACE={k:4,e:[7.6,21,46,61,290,650,1200,500,260,380]};
/* the pace of your current era: era 1 stays quick, later eras are slower */
export const pace=()=>PACE.e[Math.min(NE,Math.max(1,S.era))-1]/(S.rule=='fast'&&S.era<=5?1.5:1)*(S.era>=NE?BEYOND.slow**(S.depth||0):1);
export const clock={now:()=>Date.now()};

/* helpers */
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid','Sxd','Spd','Ocd','Nod','Vg'];
/* number format setting: short names (1.50M) or scientific (1.50e6) from 1,000 up */
export const numFmt={sci:false};
export function fmt(x){x=+(+x).toPrecision(12);if(x<1000)return x<10&&x%1?x.toFixed(1):Math.floor(x).toString();if(numFmt.sci)return x.toExponential(2).replace('+','');const e=Math.floor(Math.log10(x)/3);if(e<SUF.length){const v=x/10**(e*3);return(v<100?v.toFixed(2):v.toFixed(1))+SUF[e]}return x.toExponential(2).replace('+','')}
export const lv=g=>S.lv[g.id]||0;
/* income doubling steps: x2 at level 10, 25, 50, 75, 100, then every 50 levels */
const MILES=[10,25,50,75,100];
export function mileN(l){let n=0;for(const x of MILES)if(l>=x)n++;if(l>=150)n+=Math.floor((l-100)/50);return n}
export function mile(l){return MILE.x**mileN(l)}
export const MILE={x:2};
export function nextMile(l){for(const x of MILES)if(l<x)return x;return Math.floor(l/50)*50+50}
export function prevMile(l){let p=0;for(const x of MILES)if(l>=x)p=x;return l>=150?Math.floor(l/50)*50:p}
export const mileX=l=>MILE.x;
export const has=k=>!!S.tree[k];
export const lin=k=>S.lineage==k&&S.chal!='nolin';
/* ===== Ascended lineages (Big Bang 4): the lineage you play earns XP at every reset; level L needs L(L+1)/2 XP in all.
   Each level adds +3% to all income while that lineage is chosen; level 10 ascends it for x1.5 more. Levels never stop. ===== */
export const LIN_XP={ext:1,mass:3,bang:5};
export const ASC_LV=10;
export const ASC_NAME:Record<string,string>={pred:'Apex Predator',hive:'Hive Mind',fung:'Mycelial Network',aqua:'Abyssal Lineage',plant:'World Tree',cryst:'Prism Mind'};
export const ascOpen=()=>bbOpen('ascend');
export const linXP=(k:string)=>(S.linXP||{})[k]||0;
export const linLv=(k:string)=>Math.floor((Math.sqrt(8*linXP(k)+1)-1)/2);
export const linNext=(k:string)=>{const l=linLv(k),need=(l+1)*(l+2)/2;return {have:linXP(k)-l*(l+1)/2,need:l+1,left:need-linXP(k)}};
export const ascName=(k:string)=>linLv(k)>=ASC_LV?tr(ASC_NAME[k]):'';
export const linM=()=>{if(!S.lineage||!ascOpen()||S.chal=='nolin')return 1;const l=linLv(S.lineage);return (1+.03*l)*(l>=ASC_LV?1.5:1)};
/* the level a reset just gave, for the toast: {k, from, to} or null */
export let linUp:{k:string,from:number,to:number}|null=null;
function linGain(n:number){linUp=null;const k=S.lineage;if(!k||!ascOpen())return;const from=linLv(k);S.linXP=Object.assign({},S.linXP);S.linXP[k]=linXP(k)+n*(relic('wild')?2:1);const to=linLv(k);if(to>from)linUp={k,from,to}}
export const takeLinUp=()=>{const u=linUp;linUp=null;return u};
export const eraI=()=>S.era-1;
/* the era tab you are looking at: tapping the stage there earns that era's currency */
export const view={i:-1};
export const viewI=()=>view.i>=0&&view.i<S.era?view.i:S.era-1;
/* generator synergy: the generator before it in its era (the last one feeds the first) at level 100 gives x1.25, at 250 x1.5 */
const PREV:any={};for(const l of ERAS)l.forEach((g,i)=>PREV[g.id]=l[(i+l.length-1)%l.length]);
export const synM=g=>{const p=PREV[g.id],l=p?lv(p):0;return l>=250?1.5:l>=100?1.25:1};
export const synPrev=g=>PREV[g.id];
/* era milestones: every milestone (10, 25, 50, 75, 100, then every 50 levels) of ANY generator in an era multiplies ALL generators of that era,
   so cheap low-tier generators are worth levelling too */
export const CREW={x:1.1};
const ERA_OF:any={};ERAS.forEach((l,i)=>l.forEach(g=>ERA_OF[g.id]=i));
export const crewN=i=>ERAS[i].reduce((a,g)=>a+mileN(lv(g)),0);
export const crewM=i=>CREW.x**crewN(i);
export const gp=g=>g.p*lv(g)*mile(lv(g))*(S.gm[g.id]||1)*synM(g)*crewM(ERA_OF[g.id]);
const sum=list=>list.reduce((a,g)=>a+gp(g),0);

/* multipliers */
export const echoM=()=>(1+echoPer()*(S.echoes-S.echoSpent))*(has('fast')?2:1)*(lin('fung')?1.5:1)*1.2**eLv('surge');
export const echoPer=()=>ECHO_PER+.05*(S.fshop.fEcho||0)+.05*(S.consts.echo||0);
/* deep multipliers: Big Bang constants, automation, lineages */
/* shop perks, kept outside the save so no reset removes them (set by monet.ts) */
export const perks={x2:0,lucky:0,adUntil:0,off:0,auto:0};
export const adBoostOn=()=>clock.now()<perks.adUntil;
export const deepM=()=>linM()*codexM()*mapM()*LIGHT_X**Math.min(lightMax(),S.consts.light||0)*seedIncM()*(lin('cryst')?2:1)*(lin('plant')?3:1)*(perks.x2?2:1)*(adBoostOn()?2:1);
/* every era prestige you ever did gives a little to all income (log scale, so old eras stay useful) */
export const PTSG={x:.03};
export const ptsG=()=>1+PTSG.x*S.pts.reduce((a,p)=>a+Math.log10(1+p),0);
/* heritage: finishing an era's goal boosts the next era x1.5 and the one after x1.2 (until the next Extinction) */
export const HER={a:1.5,b:1.2};
const doneI=i=>i<0?0:S[DONE[i]];
export const herM=i=>(doneI(i-1)?HER.a:1)*(doneI(i-2)?HER.b:1);
/* reinvest: spend an older era's own currency (autoBuy saves up for it) for a small bonus to all income, until the next Extinction */
export const INV={max:8,per:.02,secs:20,grow:1.5};
export const invM=()=>1+INV.per*S.inv.reduce((a,b)=>a+b,0);
export const invCost=j=>INC[j]()*INV.secs*INV.grow**S.inv[j];
export const invOpen=j=>j<eraI()&&S.inv[j]<INV.max&&INC[j]()>0;
export function invest(j){if(!invOpen(j))return false;const c=invCost(j);if(S[CUR[j]]<c)return false;S[CUR[j]]-=c;S.inv[j]++;return true}
export const gM=()=>dmX('inc')*echoM()*deepM()*labM()*achM()*XH.inc()*ptsG()*invM()/pace();
export const ptsM=i=>1+EP[i].per*S.pts[i];
export const aquaM=()=>lin('aqua')?5:1;
export const jobK=()=>lin('hive')?1.2:1;
export const moveM=()=>S.era>=2?1+(S.jobs.m/4)*jobK():1; // x1.75 at 30% movers
export const feedM=()=>(S.jobs.f/5)*jobK();
export const cellM=()=>Math.sqrt(S.cells);
export const colM=()=>Math.sqrt(Math.max(1,S.cells)/GOAL);
const bst=i=>(S.era-1==i?boost.x:1)*ruleInc(i)*pressInc();
/* connections between eras */
export const FLOW={d:6};
export const conn={
 mouthToNut:()=>1+.02*lv(G3[0]),          // Creature Mouth -> Nutrients
 reefToNut:()=>1+.04*lv(G2[4]),           // Colony Coral reef -> Nutrients
 stomToBio:()=>1+.02*lv(G3[1]),           // Creature Stomach -> Biomass
 nutToBio:()=>1+Math.log10(1+nps0())/(FLOW.d+2),  // Nutrient flow -> Biomass
 bioToEng:()=>1+Math.log10(1+bps())/FLOW.d,
 biomeToEng:()=>1+.5*S.biome,             // Each biome -> Energy +50%
 engToPop:()=>1+Math.log10(1+eps())/FLOW.d,    // Energy flow -> Population
 popToKno:()=>1+Math.log10(1+pps())/FLOW.d,    // Population flow -> Knowledge
 techToNut:()=>techHas('fire')?3:1};      // Tribe Fire -> Nutrients   // Biomass flow -> Energy
const nps0=()=>(sum(G1)+(S.era>=2?G1[0].p:0))*S.glob*cellM()*moveM()*gM()*aquaM()*ptsM(0)*conn.mouthToNut()*conn.reefToNut()*conn.techToNut();
export const nps=()=>nps0()*bst(0);
export const bps=()=>S.era>=2?(S.cells/GOAL+sum(G2))*S.glob2*colM()*feedM()*gM()*aquaM()*ptsM(1)*herM(1)*conn.stomToBio()*conn.nutToBio()*(lin('hive')?3:1)*bst(1):0;
export const eps=()=>S.era>=3?(1+sum(G3))*S.glob3*conn.bioToEng()*conn.biomeToEng()*gM()*aquaM()*ptsM(2)*herM(2)*(lin('pred')?2:1)*(techHas('hunt')?3:1)*bst(2):0;
export const pps=()=>S.era>=4?(1+sum(G4))*S.glob4*conn.engToPop()*biomeM()*techPop()*gM()*ptsM(3)*herM(3)*bst(3):0;
export const kps=()=>S.era>=5?(1+sum(G5))*S.glob5*conn.popToKno()*techK()*gM()*ptsM(4)*herM(4)*bst(4):0;
/* eras 6 to 10 share one formula: generators x this era's boosts x the flow of the era before */
export const flow=i=>1+Math.log10(1+INC[i-1]())/FLOW.d;
const eraMul=(i:number):number=>(([null,null,null,null,null,civM,indM,spaceM,galM,cosM] as any)[i])();
const lateInc=i=>()=>S.era>i?(1+sum(ERAS[i]))*S[GLOB[i]]*flow(i)*eraMul(i)*gM()*ptsM(i)*herM(i)*bst(i):0;
export const INC=[nps,bps,eps,pps,kps,lateInc(5),lateInc(6),lateInc(7),lateInc(8),lateInc(9)];
export const incNow=()=>INC[eraI()]();
const linTap=()=>(lin('pred')?3:1)*(lin('plant')?.5:1)*(S.chal=='notap'?.1:1)*(relic('hand')?1.5:1)*(pr('heavy')?.6:1);
/* tap upgrades (per era, paid in that era's currency) */
export const TAPBASE=[25,250,2500,2500,2500,2500,2500,2500,2500,2500];
const sx=(v:number)=>v<10?v.toFixed(1):v<1e3?String(Math.round(v)):v<1e6?(v/1e3).toFixed(1)+'K':v.toExponential(1);
export const TU=[
 {k:'tapU',n:tr('Tap time'),d:l=>`${tapSecL(l)}s → ${tapSecL(l+1)}s`,c:(i,l)=>TAPBASE[i]*4**l,max:30},
 {k:'critC',n:tr('Crit chance'),d:l=>`${Tr`Crit ${l*2}% → ${(l+1)*2}%`}`,c:(i,l)=>TAPBASE[i]*2*3**l,max:25},
 {k:'critX',n:tr('Crit power'),d:l=>`${Tr`Crits x${3+l} → x${4+l}`}`,c:(i,l)=>TAPBASE[i]*3*5**l,max:999}];
export const tapPow=i=>1.5**S.tapU[i];
/* every manual tap also pays this many seconds of the era's idle income, so tapping stays useful all game */
export const TAPSEC={b:.08,per:.02};
const tapSecL=l=>+(TAPSEC.b+TAPSEC.per*l).toFixed(2);
export const tapSec=i=>tapSecL(S.tapU[i]);
export const critChance=i=>.02*S.critC[i]+X.ambCrit();
export const critMul=i=>3+S.critX[i]+X.geneCrit();
const critAvg=i=>1+critChance(i)*(critMul(i)-1);
export function buyTap(j,i=eraI()){const u=TU[j],l=S[u.k][i],c=u.c(i,l);if(l>=u.max||S[CUR[i]]<c)return false;S[CUR[i]]-=c;S[u.k][i]++;return true}
export const tapVs=[()=>(S.tapM*cellM()*tapPow(0)+nps()*.03)*linTap(),()=>(S.tapM2*Math.log2(Math.max(2,S.cells))*tapPow(1)+bps()*.03)*linTap(),()=>(S.tapM3*10*conn.bioToEng()*tapPow(2)+eps()*.03)*linTap(),()=>(S.tapM4*10*conn.engToPop()*tapPow(3)+pps()*.03)*linTap()*(techHas('tools')?3:1),()=>(S.tapM5*10*conn.popToKno()*tapPow(4)+kps()*.03)*linTap()*(techHas('tools')?3:1),...[5,6,7,8,9].map(i=>()=>(S[TAPK[i]]*10*flow(i)*tapPow(i)+INC[i]()*.03)*linTap()*(S.path=='war'?5:1))];
export const tapBase=()=>tapVs[eraI()]()*(boost.x>1?boost.x:1)/pace();
/* auto-taps belong to the era whose mutation gave them */
/* auto-taps can be paused from the chip on the stage (kept outside the save resets) */
export const autoCfg={off:false};
export const autoN=()=>autoCfg.off?0:autoRaw();
export const autoRaw=()=>S.autoE[eraI()]+(S.auto||0)+(modHas('tap')?20:0)+X.ambAuto()+symAuto()+(perks.auto?10:0);
export const runTime=()=>PLAY.reduce((a,k)=>a+(S[k]||0),0);
export const tapNow=()=>tapBase()*critAvg(eraI()); // average, used for auto-taps
export const gmul=g=>{const i=CUR.indexOf(g.cur);const tot=INC[i]();const base=i==0?sum(G1):i==1?(S.era>=2?S.cells/GOAL+sum(G2):0):S.era>i?1+sum(ERAS[i]):0;return base?tot/base:0};

/* costs */
export function costN(g,k){const b=g.c*symPart()*XH.cost()*1.15**lv(g);return b*(1.15**k-1)/.15}
export function maxN(g,frac=1){const b=g.c*symPart()*XH.cost()*1.15**lv(g);return Math.max(0,Math.floor(Math.log(S[g.cur]*frac*.15/b+1)/Math.log(1.15)))}
export const divCost=()=>(S.div<10?GOALS.divB*GOALS.divM**S.div:1e8*3**(S.div-10))*S.divDisc;
export const goalOf=i=>[GOAL,GOALS.g2,GOALS.g3,0,0][i];
/* era 4: biomes. Each one doubles Population; populating all 5 completes the era */
export const BIOMES=[
 {n:tr('Shallow seas'),d:tr('Warm water full of food')},
 {n:tr('Wetlands'),d:tr('Crawl out onto the mud')},
 {n:tr('Forest'),d:tr('Shade, fruit and hiding places')},
 {n:tr('Grasslands'),d:tr('Open plains for huge herds')},
 {n:tr('Mountains'),d:tr('The hardest land of all')}];
export const projDisc=()=>.75**(S.consts.grav||0);
export const biomeCost=()=>GOALS.bioB*GOALS.bioM**S.biome*projDisc()*X.ambBiome();
export const biomeM=()=>1.5**S.biome;
export function settle(){if(S.biome>=5||S.era<4)return false;const c=biomeCost();if(S.pop<c)return false;S.pop-=c;S.biome++;if(S.biome>=5)S.done4=1;return true}
/* era 4: natural disasters. A choice: play safe or gamble */
export const DISASTERS=[
 {n:tr('Ice age'),d:tr('The world is freezing over.')},
 {n:tr('Volcano'),d:tr('The ground is shaking and ash fills the sky.')},
 {n:tr('Meteor shower'),d:tr('Fire is falling from the sky.')},
 {n:tr('Drought'),d:tr('The rivers are drying up.')},
 {n:tr('Great flood'),d:tr('The water keeps rising.')}];
export const adaptOdds=()=>techHas('herbs')?.75:.6;
export function disaster(choice,rng=Math.random){S.disasters++;S.ach.disasters=(S.ach.disasters||0)+1;const i=eraI();
 if(choice=='hide'){const v=incNow()*30*X.ambHide();gainNow(v);return{ok:true,v}}
 if(S.fur||rng()<adaptOdds()){addBoost(3,60000);return{ok:true,v:0}}
 const loss=S[CUR[i]]*.15;S[CUR[i]]-=loss;return{ok:false,v:loss}}
/* era 5: tech tree, paid in Knowledge. Agriculture completes the era */
export const TECH:any[]=[
 {k:'fire',n:tr('Fire'),d:tr('Knowledge x2, Nutrients x3'),c:10},
 {k:'tools',n:tr('Stone tools'),d:tr('Taps x3 in Species and Tribe'),c:1e3},
 {k:'lang',n:tr('Language'),d:tr('Knowledge x3'),c:1e5},
 {k:'herbs',n:tr('Herbal medicine'),d:tr('Disasters: Adapt works 75% of the time. Population x2'),c:1e7},
 {k:'drums',n:tr('Ritual drums'),d:tr('Luck rituals recharge twice as fast'),c:1e9},
 {k:'hunt',n:tr('Spears'),d:tr('Population x3, Energy x3'),c:1e10},
 {k:'stars',n:tr('Astronomy'),d:tr('Knowledge x4'),c:2e12},
 {k:'agri',n:tr('Agriculture'),d:tr('Grow your own food. Completes the Tribe era'),c:2e14}];
export const techHas=k=>!!S.tech&&!!S.tech[k];
export const techUnlocked=j=>j==0||techHas(TECH[j-1].k);
export const techK=()=>(techHas('fire')?2:1)*(techHas('lang')?3:1)*(techHas('stars')?4:1);
const techPop=()=>(techHas('herbs')?2:1)*(techHas('hunt')?3:1);
export function buyTech(k){const j=TECH.findIndex(t=>t.k==k);const t=TECH[j];if(!t||S.era<5||techHas(k)||!techUnlocked(j)||S.kno<t.c)return false;S.kno-=t.c;S.tech[k]=1;if(k=='agri')S.done5=1;return true}
/* era 5: luck rituals. Free, on a cooldown, rolled like a card */
export const ritualCD=()=>techHas('drums')?60:120;
export const ritualOn=()=>S.era==5||(S.era>=6&&S.path=='faith');
export const ritualLeft=()=>Math.max(0,S.ritualAt-clock.now()/1000);
export const RITUALS=[
 {w:50,n:tr('Good omen'),d:tr('Income x2 for 60 seconds')},
 {w:30,n:tr('Vision'),d:'3 minutes of income right now'},
 {w:15,n:tr('Spirit gift'),d:tr('A mutation is ready')},
 {w:5,n:tr('Miracle'),d:tr('Income x5 for 60 seconds')}];
export function ritual(rng=Math.random){if(ritualLeft()>0)return null;S.rituals++;S.ach.rituals=(S.ach.rituals||0)+1;S.ritualAt=clock.now()/1000+ritualCD();
 let x=rng()*100,k=0;for(;k<RITUALS.length-1;k++){x-=RITUALS[k].w;if(x<0)break}
 if(k==0)addBoost(2,60000)
 if(k==1)gainNow(Math.max(incNow()*180,tapNow()*60));
 if(k==2){S.evo=S.evoNeed;S.evoReady=1}
 if(k==3)addBoost(5,60000)
 return{k,...RITUALS[k]}}

/* gains */
export function evoAdd(sec){if(!S.evoReady){S.evo+=sec;if(S.evo>=S.evoNeed){S.evo=S.evoNeed;S.evoReady=1}}}
export function gainE(i,x){S[CUR[i]]+=x;S[TOT[i]]+=x;S.run[i]+=x}
export const gainNow=x=>gainE(eraI(),x);
export const tapManualI=(i:number)=>(tapVs[i]()*(i==eraI()&&boost.x>1?boost.x:1)/pace()+INC[i]()*tapSec(i))*X.geneTap();
export const tapManual=()=>tapManualI(eraI());
/* first minutes of a brand new game: taps and the Mutate bar run faster, fading out over the first 1,000 taps */
export const firstX=()=>S.extinctions||S.bigBangs||S.era>1?1:1+4*Math.max(0,1-S.lifeTaps/1000);
export function tap(rng=Math.random){const i=viewI(),crit=rng()<critChance(i);{const n=clock.now();combo.n=n-combo.at>comboCfg().gap?1:combo.n+1;combo.at=n;if(combo.n>S.x.st.cmb)S.x.st.cmb=combo.n}const v=tapManualI(i)*(crit?critMul(i):1)*comboX()*XH.tap()*ruleTap()*firstX();gainE(i,v);for(let j=0;j<i;j++){const w=INC[j]()*tapSec(i)*.5;if(w>0)gainE(j,w)}S.taps++;S.lifeTaps++;if(crit){S.crits++;S.ach.crits=(S.ach.crits||0)+1}evoAdd((crit?.5:.25)*firstX()/pace());return{v,crit}}

/* actions */
export function buy(g:Gen,k:number){const c=costN(g,k);if(k<1||S[g.cur]<c)return false;S[g.cur]-=c;S.lv[g.id]=lv(g)+k;return true}
export function divide(){const c=divCost();if(S.nut<c)return false;S.nut-=c;S.div++;S.cells=Math.min(S.cells*S.divX,1e12);if(S.era==1&&S.cells>=GOAL&&!S.done)S.done=1;return true}
export function goal2(){if(S.done2||S.bio<GOALS.g2)return false;S.bio-=GOALS.g2;S.done2=1;return true}
export function goal3(){if(S.done3||S.eng<GOALS.g3)return false;S.eng-=GOALS.g3;S.done3=1;return true}
export function toEra(n){if(n>S.ach.maxEra)S.ach.maxEra=n;if(n==4)S.engAt4=S.engTotal;S.era=n;S.evo=0;S.evoReady=0;S.evoNeed=60}
export const startCells=()=>has('head')?4:1;
export function moveJob(j,s){const J=S.jobs;if(s>0){const o=['f','m','d'].filter(x=>x!=j).sort((a,b)=>J[b]-J[a])[0];if(J[o]>0){J[o]--;J[j]++}}
 else if(J[j]>0){const o=j=='f'?'m':'f';J[j]--;J[o]++}}

/* "best next buy" hint: the unlocked part of era i whose next level adds the most income per unit of cost (affordable or not) */
export function bestNext(i:number){if(S.era<=i)return '';const list=ERAS[i],base=INC[i]();let best='',bc=Infinity;
 for(let j=0;j<list.length;j++){const g=list[j];if(!unlockedFor(list,j))continue;const c=costN(g,1),l0=S.lv[g.id];S.lv[g.id]=lv(g)+1;const gain=INC[i]()-base;if(l0===undefined)delete S.lv[g.id];else S.lv[g.id]=l0;
  if(gain>0&&c/gain<bc){bc=c/gain;best=g.id}}return best}
export const unlockedFor=(list,i)=>i===0||lv(list[i-1])>0||S[TOT[CUR.indexOf(list[i].cur)]]>=list[i].c*.5;
/* era prestige */
export const PEXP={e:1/3};
export const ptsGain=i=>Math.max(0,Math.floor((S.run[i]/EP[i].base)**PEXP.e*X.genePts()*(pairOn('cycle')?1.1:1)));
export const canPrestige=i=>S.era>i&&ptsGain(i)>=1;
export function prestige(i){const g=ptsGain(i);if(g<1)return 0;S.pts[i]+=g;S.resets[i]++;S.ach.pr=(S.ach.pr||0)+1;S.run[i]=0;S[CUR[i]]=0;
 for(const gg of ERAS[i])S.lv[gg.id]=0;
 if(i==0){const keepCells=S.era>=2;S.cells=keepCells?Math.max(GOAL,S.cells>=GOAL?GOAL:S.cells):startCells();S.div=keepCells?10:0;if(keepCells)S.cells=GOAL}
 return g}

/* ===== Era 6: Civilization. Choose an age path, build a world wonder ===== */
export const LATE={w6B:1e8,w6M:20,a7B:1e8,a7M:80,l8B:1e7,l8M:30,y9B:3e8,y9M:40,c10B:1e8,c10M:45,modB:1e4,modM:40};
export const PATHS=[
 {k:'sci',n:tr('Science'),col:'#7fd8ff',d:tr('Gold x2 and Data x3. Knowledge keeps paying off.')},
 {k:'faith',n:tr('Faith'),col:'#ffd34d',d:tr('Luck rituals work in every era from now on, and Epic and Mythic cards are twice as likely.')},
 {k:'war',n:tr('War'),col:'#ff6b5a',d:tr('Taps x5 from now on, and world wonder stages cost 40% less.')}];
export const needPath=()=>S.era>=6&&!S.path;
export function choosePath(k){if(S.path)return false;S.path=k;(S.ach.paths=S.ach.paths||{})[k]=1;S.seenPath=1;return true}
export const WONDER=[tr('Foundation'),tr('City walls'),tr('Great statue'),tr('Golden dome'),tr('Sky spire')];
export const wonderCost=()=>LATE.w6B*LATE.w6M**S.wonder*(S.path=='war'?.6:1)*projDisc();
export function buildWonder(){if(S.wonder>=5||S.gold<wonderCost())return false;S.gold-=wonderCost();S.wonder++;if(S.wonder>=5)S.done6=1;return true}
const civM=()=>1.5**S.wonder*(S.path=='sci'?2:1);
/* ===== Era 7: Industry. Automation modules and the first AI ===== */
export const MODS=[
 {k:'tap',n:tr('Robot fingers'),d:tr('Auto-taps 20 times a second in every era')},
 {k:'gold',n:tr('Sensors'),d:tr('Golden cells collect themselves')},
 {k:'proj',n:tr('Auto-builders'),d:tr('Biomes, wonder stages and AI stages build themselves')},
 {k:'buy',n:tr('Smart factories'),d:tr('Auto-buy spends 50% at a time instead of 25%')},
 {k:'rit',n:tr('Ritual drones'),d:tr('Luck rituals roll themselves in every era')},
 {k:'mut',n:tr('Gene printer'),d:tr('Mutations come 25% faster')}];
export const modHas=k=>!!S.autoM[k];
export const modCost=j=>LATE.modB*LATE.modM**j*projDisc();
export function buyMod(k){const j=MODS.findIndex(m=>m.k==k);if(j<0||modHas(k)||S.era<7||S.data<modCost(j))return false;S.data-=modCost(j);S.autoM[k]=1;return true}
export const AI=[tr('Logic gates'),tr('Neural networks'),tr('Deep learning'),tr('Language models'),tr('The first AI')];
export const aiCost=()=>LATE.a7B*LATE.a7M**S.ai*projDisc();
export function buildAI(){if(S.ai>=5||S.data<aiCost())return false;S.data-=aiCost();S.ai++;if(S.ai>=5)S.done7=1;return true}
const indM=()=>1.5**S.ai*2**Object.keys(S.autoM).length*(S.path=='sci'?3:1);
/* ===== Era 8: Space. Rocket launches with success odds, Dyson sphere ===== */
export const DYSON=6;
export const launchCost=()=>LATE.l8B*LATE.l8M**S.dyson*projDisc();
export const launchOdds=()=>Math.min(.95,.5+.12*S.launchFail+(lv(G8[0])>=25?.1:0)+(lv(G8[0])>=100?.1:0));
export function launch(rng=Math.random){if(S.dyson>=DYSON||S.star<launchCost())return null;S.star-=launchCost();S.launches++;S.ach.launches=(S.ach.launches||0)+1;
 if(rng()<launchOdds()){S.dyson++;S.launchFail=0;if(S.dyson>=DYSON)S.done8=1;return{ok:true}}
 S.launchFail++;return{ok:false}}
const spaceM=()=>1.6**S.dyson;
/* ===== Era 9: Galactic. Alien contact: trade safely or gamble on an alliance ===== */
export const ALLY_GOAL=5;
export const ALIENS=['the Glorp','the Silent Choir','the Vrell swarm','the Lattice','the Old Ones','the Drift','the Kesh twins','the Mirror folk'];
export const allyCost=()=>LATE.y9B*LATE.y9M**S.allies*projDisc();
export const allyOdds=()=>Math.min(.95,.55+.15*S.allyFail);
export function contact(choice,rng=Math.random){S.contacts++;S.ach.contacts=(S.ach.contacts||0)+1;
 if(choice=='trade'||S.inf<allyCost()){const v=Math.max(incNow()*45,tapNow()*30);gainNow(v);return{ok:true,trade:true,v}}
 S.inf-=allyCost();if(rng()<allyOdds()){S.allies++;S.allyFail=0;if(S.allies>=ALLY_GOAL)S.done9=1;return{ok:true}}
 S.allyFail++;return{ok:false}}
const galM=()=>2**S.allies;
/* ===== Era 10: Cosmic mind. Rewrite reality, then Big Bang ===== */
export const COSMIC=[tr('Bend gravity'),tr('Slow down light'),tr('Fold time'),tr('Break cause and effect'),tr('Transcend')];
export const cosmicCost=()=>LATE.c10B*LATE.c10M**S.cosmic*projDisc();
export function buildCosmic(){if(S.cosmic>=5||S.ent<cosmicCost())return false;S.ent-=cosmicCost();S.cosmic++;if(S.cosmic>=5)S.done10=1;return true}
const cosM=()=>1.5**S.cosmic;
/* Speed of light: x1.5 per level up to 20 (about x3,300), so numbers stay readable for years */
export const LIGHT_MAX=20,LIGHT_X=1.5;
export const CONSTS=[
 {k:'light',n:tr('Speed of light'),d:tr('All income x1.5'),get max(){return lightMax()},c:(l:number)=>1+l},
 {k:'grav',n:tr('Gravity'),d:tr('Biomes, wonders, AI, rockets, alliances and reality 25% cheaper'),max:3,c:l=>2+l*2},
 {k:'mut',n:tr('Mutation rate'),d:tr('Mutations come 20% faster'),max:5,c:l=>2+l},
 {k:'luck',n:tr('Planck luck'),d:tr('Epic and Mythic cards 50% more likely'),max:3,c:l=>3+l*2},
 {k:'echo',n:tr('Memory of the void'),d:tr('Each DNA Echo gives +5% more'),max:5,c:l=>2+l},
 {k:'start',n:tr('Head start'),d:tr('Every run starts in the Creature era'),max:1,c:()=>8}];
export const cptsGain=()=>S.done10?Math.max(3,Math.floor(3*Math.cbrt(S.entTotal/(LATE.c10B*LATE.c10M**4))*(1+BEYOND.cp*(S.depth||0))*pressM()*seedCpM())):0;
/* ===== Beyond eras (Big Bang 3): after Cosmic mind, go one era deeper. Each depth replays the Cosmic projects about 10% slower,
   and every depth reached in this universe adds 3% to the Cosmic points of its Big Bang. Depth resets with the run. ===== */
export const BEYOND={slow:1.1,cp:.03};
const ROMAN=[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]] as const;
export const roman=(n:number)=>{let r='';for(const [s,v] of ROMAN)while(n>=v){r+=s;n-=v}return r};
export const depthName=(d:number)=>d>0?'Beyond '+roman(d):ERA_NAME[NE-1];
export const beyondOpen=()=>bbOpen('beyond');
export const era10Done=()=>!!S.done10&&S.cosmic>=5;
export const canDeeper=()=>beyondOpen()&&S.era==NE&&era10Done();
export function goDeeper(){if(!canDeeper())return false;const i=NE-1,g=prestige(i);
 if(!g){S.run[i]=0;S[CUR[i]]=0;for(const gg of ERAS[i])S.lv[gg.id]=0}
 S.cosmic=0;S.depth=(S.depth||0)+1;S[PLAY[NE-1]]=0;
 if(S.depth>(S.ach.deep||0))S.ach.deep=S.depth;return true}
/* buy max for era prestiges: every era where a reset now gives at least x1.5 to that era's income */
export const presWorth=(i:number)=>{const g=ptsGain(i);return S.era>i&&g>=1&&(1+EP[i].per*(S.pts[i]+g))/ptsM(i)>=1.5};
export const presAllList=()=>beyondOpen()?[...Array(NE).keys()].filter(presWorth):[];
export function prestigeAll(){let n=0;for(const i of presAllList())if(prestige(i))n++;return n}
export function buyConst(k){const c=CONSTS.find(x=>x.k==k);if(!c)return false;const l=S.consts[k]||0;if(l>=c.max||S.cpts-S.cSpent<c.c(l))return false;S.cSpent+=c.c(l);S.consts[k]=l+1;return true}
/* ===== Big Bang unlocks: the n-th Big Bang ever opens one new system (each opens once, for good) ===== */
export const BB_UNLOCKS=[
 {n:1,k:'rules',name:tr('Universe rules'),d:tr('Pick 1 of 3 twists for every new universe'),easy:tr('Fossil lineages stay unlocked through Big Bangs')},
 {n:2,k:'dark',name:tr('Dark Matter'),d:tr('An endless upgrade tree that survives Extinctions'),easy:tr('Auto Extinction')},
 {n:3,k:'beyond',name:tr('Beyond eras'),d:tr('Era 11 and deeper after Cosmic mind'),easy:tr('Buy max for era prestiges')},
 {n:4,k:'ascend',name:tr('Ascended lineages'),d:tr('Lineages level up and ascend at level 10'),easy:tr('Your lineage choice is remembered')},
 {n:5,k:'codex',name:tr('Species codex'),d:tr('Every run is logged, sets give lasting bonuses'),easy:tr('See what you have not tried yet')},
 {n:6,k:'challenge',name:tr('Challenge universes'),d:tr('Hard runs that give a Relic on the first clear'),easy:tr('Auto Mass extinction')},
 {n:7,k:'pressure',name:tr('Pressure'),d:tr('Stack extra minus rules for more Cosmic points'),easy:tr('Save up to 3 rule loadouts')},
 {n:8,k:'labasc',name:tr('Lab ascension'),d:tr('Reset a Lab room for a Star: +25% to it, endless'),easy:tr('Lab auto buy')},
 {n:9,k:'map',name:tr('Multiverse map'),d:tr('Each Big Bang places a node, clusters give bonuses'),easy:tr('Auto Big Bang')},
 {n:10,k:'collapse',name:tr('Multiverse collapse'),d:tr('The tier above the Big Bang'),easy:tr('Keeps the map and codex')}];
/* built: the unlocks that exist in this version. The rest show as coming in an update */
export const BB_BUILT=['rules','dark','beyond','ascend','codex','challenge','pressure','labasc','map','collapse'];
export const bbOpen=(k:string)=>{const u=BB_UNLOCKS.find(x=>x.k==k);return !!u&&(S.bigBangs||0)>=u.n};
export const bbNext=()=>BB_UNLOCKS.find(u=>(S.bigBangs||0)<u.n)||null;
/* ===== Universe rules (Big Bang 1): each new universe gets one rule with a plus and a minus ===== */
export const RULES=[
 {k:'gold',n:tr('Golden universe'),p:tr('Golden cells 3x as often'),m:tr('Taps x0.75'),col:'#ffd166'},
 {k:'cold',n:tr('Cold universe'),p:tr('Offline income x3'),m:tr('Income x0.7 while you play'),col:'#9ef0ff'},
 {k:'young',n:tr('Young sun'),p:tr('Amoeba to Tribe income x3'),m:tr('Civilization to Cosmic mind income x0.7'),col:'#ffb86b'},
 {k:'hungry',n:tr('Hungry seas'),p:tr('Predators give x3 and come twice as often'),m:tr('Viruses steal twice as much'),col:'#ff6b5a'},
 {k:'bones',n:tr('Rich bones'),p:tr('Fossils x2'),m:tr('DNA Echoes x0.7'),col:'#e0c08a'},
 {k:'chem',n:tr('Strange chemistry'),p:tr('Mythic cards x3 as likely'),m:tr('Mutations 30% slower'),col:'#c88bff'},
 {k:'labu',n:tr('Lab universe'),p:tr('Culture x3'),m:tr('Era income x0.85'),col:'#7cf2c4'},
 {k:'fast',n:tr('Fast light'),p:tr('Eras 1 to 5 run 50% faster'),m:tr('Culture x0.5'),col:'#e6dcff'}];
/* ===== Species codex (Big Bang 5): one page for every lineage in every universe rule, 6 x 8 = 48.
   A reset (Extinction, Mass extinction or Big Bang) played with a lineage under a rule fills that page and keeps the deepest era.
   Pages are logged from the first ruled universe on; the bonus counts once the codex opens:
   +1% all income per page, +5% for each lineage with all 8 rules and each rule with all 6 lineages (all added). ===== */
export const codexOpen=()=>bbOpen('codex');
export const cxKey=(l:string,r:string)=>l+'_'+r;
export const cxGet=(l:string,r:string)=>(S.codex||{})[cxKey(l,r)]||0;
export function codexLog(){if(!S.lineage||!S.rule||!RULES.some(r=>r.k==S.rule))return;const k=cxKey(S.lineage,S.rule),e=S.era+(S.depth||0);if(e>((S.codex||{})[k]||0)){S.codex=Object.assign({},S.codex);S.codex[k]=e}}
export const cxStats=()=>{const pages=LINEAGES.reduce((a,l)=>a+RULES.filter(r=>cxGet(l.k,r.k)).length,0);
 const rows=LINEAGES.filter(l=>RULES.every(r=>cxGet(l.k,r.k))).length,cols=RULES.filter(r=>LINEAGES.every(l=>cxGet(l.k,r.k))).length;return {pages,rows,cols,all:LINEAGES.length*RULES.length}};
let cxC:any=null,cxV=1;
export const codexM=()=>{if(!codexOpen())return 1;if(cxC!==S.codex){cxC=S.codex;const c=cxStats();cxV=1+.01*c.pages+.05*(c.rows+c.cols)}return cxV};
/* ===== Challenge universes (Big Bang 6): instead of a rule, take a hard universe. Reaching the next Big Bang clears it
   and gives its Relic for good (kept through everything). Each challenge has only a minus. ===== */
export const CHALS=[
 {k:'notap',n:tr('No hands'),m:tr('Taps x0.1'),relic:'hand',rn:tr('Phantom hand'),rd:tr('Tap power x1.5'),col:'#ff8a9a'},
 {k:'nolin',n:tr('Wild type'),m:tr('No lineage: lineage perks and levels do nothing'),relic:'wild',rn:tr('Wild heart'),rd:tr('Lineages earn twice the XP'),col:'#ffb86b'},
 {k:'slowlab',n:tr('Lab blackout'),m:tr('Culture x0.5'),relic:'lantern',rn:tr('Lab lantern'),rd:tr('Culture x1.25'),col:'#7cf2c4'},
 {k:'slowevo',n:tr('Frozen genome'),m:tr('Mutations 50% slower'),relic:'quick',rn:tr('Quick genome'),rd:tr('Mutations 10% faster'),col:'#c88bff'},
 {k:'weak',n:tr('Thin echoes'),m:tr('DNA Echoes and Fossils x0.5'),relic:'deep',rn:tr('Deep echo'),rd:tr('DNA Echoes and Fossils x1.15'),col:'#e0c08a'}];
export const chalOpen=()=>bbOpen('challenge');
export const relic=(r:string)=>!!(S.relics||{})[r];
export const chalLeft=()=>CHALS.filter(c=>!relic(c.relic));
export function pickChal(k:string){const c=CHALS.find(x=>x.k==k);if(!chalOpen()||!needRule()||!c||relic(c.relic))return false;S.chal=k;S.rule='chal';S.ruleOffer=[];return true}
export let chalDone:any=null;
function chalClear(){chalDone=null;const c=CHALS.find(x=>x.k==S.chal);if(!c)return;S.relics=Object.assign({},S.relics);S.relics[c.relic]=1;chalDone=c}
export const takeChalDone=()=>{const c=chalDone;chalDone=null;return c};
/* Auto Mass extinction (comes with Big Bang 6): once this run has finished Cosmic mind and the Big Bang still needs Mass extinctions */
export const autoMassOn=()=>chalOpen()&&!!S.autoMass;
/* ===== Pressure (Big Bang 7): extra minus-only rules picked with the universe rule, locked for the universe.
   Each one adds +25% constant points at the next Big Bang (added, not multiplied). Up to 3 saved sets. ===== */
export const PRESS=[
 {k:'thin',n:tr('Thin air'),m:tr('Era income x0.8')},
 {k:'slow',n:tr('Slow time'),m:tr('Mutations 25% slower')},
 {k:'heavy',n:tr('Heavy hands'),m:tr('Taps x0.6')},
 {k:'short',n:tr('Short memory'),m:tr('DNA Echoes x0.75')},
 {k:'dim',n:tr('Dim lab'),m:tr('Culture x0.6')},
 {k:'night',n:tr('Long night'),m:tr('Offline income x0.5')}];
export const PRESS_X=.25,PRESS_SAVES=3;
export const pressOpen=()=>bbOpen('pressure');
export const pr=(k:string)=>Array.isArray(S.press)&&S.press.includes(k);
export const pressN=()=>Array.isArray(S.press)?S.press.length:0;
export const pressX=()=>PRESS_X+(seed('px1')?.05:0)+(seed('px2')?.10:0);
export const pressM=()=>1+pressX()*pressN();
/* pressures can only change while the universe's rule is still to be picked */
export function togglePress(k:string){if(!pressOpen()||!needRule()||!PRESS.some(p=>p.k==k))return false;const a=Array.isArray(S.press)?S.press.slice():[];const i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k);S.press=a;return true}
export const pressSave=(i:number)=>{if(!pressOpen()||i<0||i>=PRESS_SAVES)return false;const a=Array.isArray(S.pressSaves)?S.pressSaves.slice():[];a[i]=(S.press||[]).slice();S.pressSaves=a;return true};
export const pressLoad=(i:number)=>{const a=(S.pressSaves||[])[i];if(!pressOpen()||!needRule()||!Array.isArray(a))return false;S.press=a.filter((k:string)=>PRESS.some(p=>p.k==k));return true};
export const massWorth=()=>!!S.done10&&(S.massExt||0)<BANG_MASS&&fossilGain()>0;
export const RULE_REROLL=5; /* Vials for each reroll after the free one */
let inOff=false;
export const ruleInc=(i:number)=>{const r=S.rule;if(!r)return 1;if(r=='cold'&&!inOff)return .7;if(r=='young')return i<5?3:.7;if(r=='labu')return .85;return 1};
export const pressInc=()=>pr('thin')?.8:1;
export const ruleTap=()=>S.rule=='gold'?.75:S.rule=='flare'?2:1;
export const ruleCul=()=>(S.rule=='labu'?3:S.rule=='fast'?.5:1)*(S.chal=='slowlab'?.5:1)*(relic('lantern')?1.25:1)*(pr('dim')?.6:1);
export function ruleDeal(rng=Math.random){const ks=RULES.map(r=>r.k).filter(k=>k!=S.rule);for(let i=ks.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}const o=ks.slice(0,ruleN()),ev=seasonNow();if(ev&&ev.s.rule.k!=S.rule)o.push(ev.s.rule.k);return o}
export const needRule=()=>bbOpen('rules')&&!S.rule&&Array.isArray(S.ruleOffer)&&S.ruleOffer.length>0;
export function pickRule(k:string){if(!needRule()||!S.ruleOffer.includes(k))return false;S.rule=k;S.ruleOffer=[];const c=S.ach.rules||(S.ach.rules={});c[k]=(c[k]||0)+1;return true}
/* reroll: the first one each Big Bang is free; after that the caller pays RULE_REROLL Vials */
export function rerollRule(rng=Math.random){if(!needRule())return false;if(S.ruleFree>0)S.ruleFree--;S.ruleOffer=ruleDeal(rng);return true}
export const rulesSeen=()=>Object.keys(S.ach.rules||{}).length;
/* ===== Dark Matter (Big Bang 2): builds up in every era, even offline, and survives Extinctions, Mass extinctions and Big Bangs.
   Spent on three endless tracks. Each level adds +2% (added, never multiplied), so 200 levels give x5, not x52 ===== */
export const DM={base:2,perEra:1,cost:5,g:1.15,per:.02};
export const DM_UP=[
 {k:'inc',n:tr('Dark income'),d:tr('All income')},
 {k:'echo',n:tr('Dark echoes'),d:tr('DNA Echoes from Extinctions')},
 {k:'evo',n:tr('Dark tide'),d:tr('Mutation speed')}];
export const dmOn=()=>bbOpen('dark');
/* Dark Matter per hour: 2 + the era you are in (3 in Amoeba, 12 in Cosmic mind) */
export const dmRate=()=>dmOn()?(DM.base+DM.perEra*Math.min(NE,S.era))/3600*(1+(seed('dm1')?.5:0)+(seed('dm3')?.5:0)+(seed('dm5')?1:0)):0;
export const dmFree=()=>(S.dm||0)-(S.dmSpent||0);
export const dmLvOf=(k:string)=>(S.dmLv||{})[k]||0;
export const dmCost=(k:string)=>Math.ceil(DM.cost*DM.g**dmLvOf(k)*(seed('dm4')?.8:1));
export const dmX=(k:string)=>1+DM.per*dmLvOf(k);
export function buyDM(k:string){if(!dmOn()||!DM_UP.some(u=>u.k==k))return false;const c=dmCost(k);if(dmFree()<c)return false;S.dmSpent=(S.dmSpent||0)+c;(S.dmLv||(S.dmLv={}))[k]=dmLvOf(k)+1;return true}
/* auto Extinction (comes with Dark Matter): extinct by itself once it would at least double the Echo bonus */
export const autoExtOn=()=>dmOn()&&!!S.autoExt;
/* a Big Bang needs Cosmic mind done and this many Mass extinctions in this universe */
export const BANG_MASS=2;
export const bangReady=()=>!!S.done10&&(S.massExt||0)>=BANG_MASS;
export function bigBang(){const g=cptsGain();if(!g||!bangReady())return 0;histRun('bang',g);linGain(LIN_XP.bang);chalClear();S.ach.bb=(S.ach.bb||0)+1;if(pressN())S.ach.pressMax=Math.max(S.ach.pressMax||0,pressN());
 const lk:any=Object.assign({},S.linKept);for(const l of LINEAGES)if(l.fos&&S.fshop[l.fos])lk[l.fos]=1;
 const keep:any={dm:S.dm,dmSpent:S.dmSpent,dmLv:S.dmLv,autoExt:S.autoExt,linXP:S.linXP,linLast:S.linLast,linAuto:S.linAuto,codex:S.codex,relics:S.relics,autoMass:S.autoMass,pressSaves:S.pressSaves,map:mapPlace(),autoBang:S.autoBang,linKept:lk,ruleFree:ruleFreeN(),ruleOffer:ruleDeal(),mvBangs:mvBangs()+1,cptsStart:S.cptsStart,seeds:S.seeds,seedSpent:S.seedSpent,seedLv:S.seedLv,collapses:S.collapses,hist:S.hist,consts:S.consts,cpts:S.cpts+g,cSpent:S.cSpent,bigBangs:S.bigBangs+1,seenLineage:S.seenLineage,seenPath:S.seenPath,seenAI:S.seenAI,lifeTaps:S.lifeTaps,lifeMuts:S.lifeMuts,lab:S.lab,ach:S.ach,x:S.x};
 S=fresh();Object.assign(S,keep);clearDish();startRun();return g}
/* ===== Multiverse map (Big Bang 9): from the 9th Big Bang on, each Big Bang places a node for the universe it ends, row by row in a grid MAP.w wide.
   A node's kind is that universe's rule ('chal' for a challenge). Touching nodes (left, right, up, down) of one kind form a cluster.
   Each node adds +2% to all income, each cluster of 3 or more +10%, each cluster of 6 or more +25% on top. All added, endless. ===== */
export const MAP={w:6,node:.02,c3:.10,c6:.25};
export const mapOpen=()=>bbOpen('map');
export const mapKind=()=>S.rule||'void';
/* the map after this Big Bang: adds a node once the Big Bang being made is the 9th or later */
function mapPlace(){const m=S.map||[],u=BB_UNLOCKS.find(x=>x.k=='map')!;return (S.bigBangs||0)+1>=u.n?[...m,mapKind()]:m}
export function mapClusters(m:string[]=S.map||[]){const seen=new Array(m.length).fill(0),out:{k:string,cells:number[]}[]=[],W=MAP.w;
 for(let i=0;i<m.length;i++){if(seen[i])continue;const k=m[i],cells:number[]=[],st=[i];seen[i]=1;
  while(st.length){const j=st.pop()!;cells.push(j);const x=j%W,nb=[x>0?j-1:-1,x<W-1?j+1:-1,j-W,j+W];
   for(const n of nb)if(n>=0&&n<m.length&&!seen[n]&&m[n]==k){seen[n]=1;st.push(n)}}
  out.push({k,cells})}
 return out}
export function mapStats(m:string[]=S.map||[]){const cl=mapClusters(m);return {n:m.length,c3:cl.filter(c=>c.cells.length>=3).length,c6:cl.filter(c=>c.cells.length>=6).length,cl}}
export const mapBonus=(m:string[]=S.map||[])=>{const t=mapStats(m);return MAP.node*t.n+MAP.c3*t.c3+MAP.c6*t.c6};
export const mapM=()=>1+mapBonus();
/* Auto Big Bang (comes with the map): goes into the Big Bang once it would give at least S.autoBang constant points */
export const AUTO_BANG=[0,3,5,10,15,20,30,50,75,100,150,200,300,500];
export const autoBangOn=()=>mapOpen()&&(S.autoBang||0)>0;
export const autoBangDue=()=>autoBangOn()&&bangReady()&&cptsGain()>=S.autoBang;
export function autoBangStep(d:number){const a=AUTO_BANG,i=Math.max(0,a.indexOf(S.autoBang||0));S.autoBang=a[Math.min(a.length-1,Math.max(0,i+d))];return S.autoBang}
/* ===== Multiverse collapse (Big Bang 10): the tier above the Big Bang. After enough Big Bangs in this multiverse (10, Seeds bring it down to 6)
   it resets constants, constant points and Dark Matter, plus the run, for Seeds. Seeds buy a tree of 20 nodes in 4 branches of 5, each node needs
   the one before it in its branch. Every Seed earned also adds +1% to all income, added, for good. A collapse keeps the Lab, achievements, codex,
   Relics, the map, lineage levels, Fossil lineages and the total Big Bang count. ===== */
export const SEED_COST=[2,4,7,11,16];
export const SEEDS=[
 {k:'cos',n:tr('Cosmos'),col:'#e6dcff',nodes:[
  {k:'cp1',n:tr('Bright beginnings'),d:tr('+15% constant points')},
  {k:'cp2',n:tr('Rich vacuum'),d:tr('+15% more constant points')},
  {k:'cfree',n:tr('Inheritance'),d:tr('Each multiverse starts with 10 constant points')},
  {k:'cp3',n:tr('Dense cosmos'),d:tr('+20% more constant points')},
  {k:'light',n:tr('Faster light'),d:tr('Speed of light goes up to level 22')}]},
 {k:'law',n:tr('Laws'),col:'#ffd166',nodes:[
  {k:'r4',n:tr('Wider choice'),d:tr('4 universe rules to pick from')},
  {k:'rr',n:tr('Second chance'),d:tr('2 free rule rerolls each Big Bang')},
  {k:'px1',n:tr('Hard won'),d:tr('Each pressure gives +5% more constant points')},
  {k:'r5',n:tr('Open laws'),d:tr('5 universe rules to pick from')},
  {k:'px2',n:tr('Iron will'),d:tr('Each pressure gives +10% more constant points')}]},
 {k:'dark',n:tr('Darkness'),col:'#b48cff',nodes:[
  {k:'dm1',n:tr('Dark flow'),d:tr('Dark Matter builds up 50% faster')},
  {k:'dm2',n:tr('Dark reserve'),d:tr('Each multiverse starts with 100 Dark Matter')},
  {k:'dm3',n:tr('Dark current'),d:tr('Dark Matter builds up 50% faster again')},
  {k:'dm4',n:tr('Cheap shadows'),d:tr('Dark Matter upgrades cost 20% less')},
  {k:'dm5',n:tr('Dark ocean'),d:tr('Dark Matter builds up twice as fast again')}]},
 {k:'crunch',n:tr('Crunch'),col:'#ff8a9a',nodes:[
  {k:'k1',n:tr('Short cycle'),d:tr('Collapse needs 1 Big Bang fewer')},
  {k:'cstart',n:tr('Old habits'),d:tr('Head start is bought at the start of each multiverse')},
  {k:'k2',n:tr('Shorter cycle'),d:tr('Collapse needs 1 Big Bang fewer')},
  {k:'cgrav',n:tr('Heavy start'),d:tr('Gravity starts at its max in each multiverse')},
  {k:'k3',n:tr('Quick crunch'),d:tr('Collapse needs 2 Big Bangs fewer')}]}];
export const COLLAPSE={need:10,seedMin:5,inc:.01,cfree:10,dmStart:100,vials:40};
export const collapseOpen=()=>bbOpen('collapse');
export const seed=(k:string)=>!!(S.seedLv||{})[k];
export const seedFree=()=>(S.seeds||0)-(S.seedSpent||0);
export const seedsAll=()=>SEEDS.reduce((a,b)=>a+b.nodes.filter(n=>seed(n.k)).length,0);
export const lightMax=()=>LIGHT_MAX+(seed('light')?2:0);
export const seedCpM=()=>1+(seed('cp1')?.15:0)+(seed('cp2')?.15:0)+(seed('cp3')?.2:0);
export const seedIncM=()=>1+COLLAPSE.inc*(S.seeds||0);
export const ruleN=()=>3+(seed('r4')?1:0)+(seed('r5')?1:0);
export const ruleFreeN=()=>seed('rr')?2:1;
export const mvBangs=()=>S.mvBangs??(S.bigBangs||0);
export const collapseNeed=()=>COLLAPSE.need-(seed('k1')?1:0)-(seed('k2')?1:0)-(seed('k3')?2:0);
export const collapseReady=()=>collapseOpen()&&mvBangs()>=collapseNeed();
/* Seeds for a collapse now: 2 x the square root of the constant points earned in this multiverse, at least 5 */
export const seedGain=()=>collapseReady()?Math.max(COLLAPSE.seedMin,Math.floor(2*Math.sqrt(Math.max(0,(S.cpts||0)-(S.cptsStart||0))))):0;
/* where a node sits: its branch and place; it needs the node before it in its branch */
export function seedAt(k:string){for(const b of SEEDS){const i=b.nodes.findIndex(n=>n.k==k);if(i>=0)return {b,i,cost:SEED_COST[i]}}return null}
export const seedCan=(k:string)=>{const a=seedAt(k);return !!a&&!seed(k)&&(a.i==0||seed(a.b.nodes[a.i-1].k))&&seedFree()>=a.cost};
export function buySeed(k:string){if(!seedCan(k))return false;const a=seedAt(k)!;S.seedSpent=(S.seedSpent||0)+a.cost;S.seedLv=Object.assign({},S.seedLv,{[k]:1});return true}
/* gifts at the start of each multiverse from Seed nodes */
function mvStart(){const free=seed('cfree')?COLLAPSE.cfree:0;S.cpts=free;S.cptsStart=free;S.cSpent=0;S.consts={};
 if(seed('cstart')){S.consts.start=1}if(seed('cgrav')){S.consts.grav=3}S.dm=seed('dm2')?COLLAPSE.dmStart:0;S.dmSpent=0;S.dmLv={}}
export function collapse(){const g=seedGain();if(!g)return 0;histRun('collapse',g);linGain(LIN_XP.bang);S.ach.collapses=(S.ach.collapses||0)+1;
 const lk:any=Object.assign({},S.linKept);for(const l of LINEAGES)if(l.fos&&S.fshop[l.fos])lk[l.fos]=1;
 const keep:any={autoExt:S.autoExt,linXP:S.linXP,linLast:S.linLast,linAuto:S.linAuto,codex:S.codex,relics:S.relics,autoMass:S.autoMass,pressSaves:S.pressSaves,map:S.map,autoBang:S.autoBang,linKept:lk,
  seeds:(S.seeds||0)+g,seedSpent:S.seedSpent,seedLv:S.seedLv,collapses:(S.collapses||0)+1,mvBangs:0,hist:S.hist,bigBangs:S.bigBangs,seenLineage:S.seenLineage,seenPath:S.seenPath,seenAI:S.seenAI,lifeTaps:S.lifeTaps,lifeMuts:S.lifeMuts,lab:S.lab,ach:S.ach,x:S.x};
 S=fresh();Object.assign(S,keep);mvStart();S.ruleFree=ruleFreeN();S.ruleOffer=ruleDeal();clearDish();startRun();return g}
/* ===== Seasonal events: 4 a year, each about 3 weeks, set by the phone's date. Each has its own rule (offered beside the normal ones),
   a currency earned by playing (1 per 5 minutes of play, 2 per Extinction, 5 per Mass extinction, 15 per Big Bang, double under the
   season's rule) and a reward track with a skin. Progress lives in S.x.sea and starts over for each new season. ===== */
export const SEASONS=[
 {k:'winter',n:tr('Ice age'),cur:tr('Snowflakes'),col:'#9ef0ff',from:[12,15],to:[1,10],skin:'glacier',
  rule:{k:'ice',n:tr('Ice age'),p:tr('Offline income x2.5'),m:tr('Golden cells half as often'),col:'#9ef0ff'}},
 {k:'spring',n:tr('Bloom'),cur:tr('Petals'),col:'#ff9ad5',from:[3,20],to:[4,10],skin:'blossom',
  rule:{k:'bloom',n:tr('Bloom'),p:tr('Mutations 30% faster'),m:tr('Viruses steal twice as much'),col:'#ff9ad5'}},
 {k:'summer',n:tr('Solar flare'),cur:tr('Sunspots'),col:'#ffb86b',from:[6,21],to:[7,12],skin:'solar',
  rule:{k:'flare',n:tr('Solar flare'),p:tr('Taps x2'),m:tr('Offline income x0.5'),col:'#ffb86b'}},
 {k:'autumn',n:tr('Harvest'),cur:tr('Leaves'),col:'#e0a050',from:[9,22],to:[10,13],skin:'harvest',
  rule:{k:'harvest',n:tr('Harvest'),p:tr('Fossils x1.5'),m:tr('DNA Echoes x0.8'),col:'#e0a050'}}];
/* the season calendar, tunable from Remote Config ("season"): dates as MM-DD/MM-DD and the reward track's points.
   A change applies from the next start. */
export const SEACFG:Record<string,string>={winter:'12-15/1-10',spring:'3-20/4-10',summer:'6-21/7-12',autumn:'9-22/10-13',track:'30,80,150,250'};
/* how far the phone's clock is off, learned from the server when online (only used when it is off by more than 10 minutes) */
export const srv={skew:0};
export const srvNow=()=>clock.now()+(Math.abs(srv.skew)>600000?srv.skew:0);
const md=(x:string)=>{const m=/^(\d{1,2})-(\d{1,2})$/.exec(String(x||'').trim());return m?[+m[1],+m[2]]:null};
export function applySeaCfg(){for(const s of SEASONS){const v=String(SEACFG[s.k]||'').split('/'),a=md(v[0]),b=md(v[1]);if(a&&b){s.from=a;s.to=b}}
 const tr2=String(SEACFG.track||'').split(',').map(Number);if(tr2.length==4&&tr2.every((n,i)=>n>0&&(!i||n>tr2[i-1])))SEA.track=tr2}
export const SEA={pts:{ext:2,mass:5,bang:15,collapse:15} as Record<string,number>,playSec:300,track:[30,80,150,250],rew:[{t:'vials',n:5},{t:'inc',n:120},{t:'skin',n:1},{t:'vials',n:10}]};
/* the season running now, if any: which one, its id (kind and the year it started) and when it ends */
export function seasonNow(t=srvNow()){const d=new Date(t),m=d.getMonth()+1,day=d.getDate(),y=d.getFullYear(),md=m*100+day;
 for(const s of SEASONS){const a=s.from[0]*100+s.from[1],b=s.to[0]*100+s.to[1],wrap=a>b;
  if(wrap?(md>=a||md<=b):(md>=a&&md<=b)){const y0=wrap&&md<=b?y-1:y,end=new Date(wrap?y0+1:y0,s.to[0]-1,s.to[1]+1).getTime();return {s,id:s.k+'-'+y0,end}}}
 return null}
export const ruleOf=(k:string)=>RULES.find(r=>r.k==k)||(SEASONS.find(s=>s.rule.k==k)||{rule:null}).rule;
export function sea(){const ev=seasonNow();if(!ev)return null;const x=S.x||(S.x={});if(!x.sea||x.sea.id!=ev.id)x.sea={id:ev.id,pts:0,got:0,t:0};return x.sea}
function seaGain(n:number){const z=sea();if(!z||!n)return;const ev=seasonNow()!;z.pts+=n*(S.rule==ev.s.rule.k?2:1)}
/* ===== Weekly shared goal: my points this week (the same points as the season track), sent to the colony by coop.ts ===== */
export const coopWeek=(t=srvNow())=>Math.floor((t-345600000)/604800000);
export function coop(){const x=S.x||(S.x={} as any);const w=coopWeek();if(!x.cp||x.cp.w!=w)x.cp={w,pts:0,t:0,got:0,sent:0};return x.cp}
function coopTick(dt:number){const z=coop();z.t=(z.t||0)+dt;while(z.t>=SEA.playSec){z.t-=SEA.playSec;z.pts++}}
function seaTick(dt:number){const z=sea();if(!z)return;z.t=(z.t||0)+dt;while(z.t>=SEA.playSec){z.t-=SEA.playSec;seaGain(1)}}
/* Season pass (paid, 0.57.0): a second track on the same points, for the season it was bought in.
   150 Vials in all, 4 hours of income and a glowing version of the season's skin. Nothing here is power Vials can't already buy. */
export const PASS={track:[15,30,80,150,200,250],rew:[{t:'vials',n:20},{t:'vials',n:25},{t:'skinx',n:1},{t:'inc',n:240},{t:'vials',n:45},{t:'vials',n:60}]};
export const passOn=()=>!!sea()?.pass;
export function passGrant():boolean{const z=sea();if(!z)return false;z.pass=1;z.pgot=z.pgot||0;return true}
export const passReady=()=>{const z=sea();return !!z&&!!z.pass&&(z.pgot||0)<PASS.track.length&&z.pts>=PASS.track[z.pgot||0]};
export function passClaim(){const z=sea();if(!z||!passReady())return null;const r=PASS.rew[z.pgot||0];z.pgot=(z.pgot||0)+1;
 if(r.t=='skinx'){const ev=seasonNow()!;S.x.seaSkins=Object.assign({},S.x.seaSkins,{[ev.s.skin+'x']:1})}return r}
/* Vials: +20 event points, up to 3 times per event (only while the track still has rewards) */
export const SEA_BUY={pts:20,max:3};
export const seaBuyLeft=()=>{const z=sea();return z&&(z.got<SEA.track.length||(z.pass&&(z.pgot||0)<PASS.track.length))?Math.max(0,SEA_BUY.max-(z.vb||0)):0};
export function seaBuy():boolean{const z=sea();if(!z||!seaBuyLeft())return false;z.vb=(z.vb||0)+1;z.pts+=SEA_BUY.pts;return true}
export const seaReady=()=>{const z=sea();return !!z&&z.got<SEA.track.length&&z.pts>=SEA.track[z.got]};
/* claims the next reward; the caller grants Vials and income, the skin is kept here */
export function seaClaim(){const z=sea();if(!z||!seaReady())return null;const r=SEA.rew[z.got];z.got++;
 if(r.t=='skin'){const ev=seasonNow()!;S.x.seaSkins=Object.assign({},S.x.seaSkins,{[ev.s.skin]:1})}
 if(z.got>=SEA.track.length)S.ach.seasons=(S.ach.seasons||0)+1;return r}
/* ===== Mass extinction (from era 7): resets Echoes too, gives Fossils ===== */
export const fossilGain=()=>S.era>=7?Math.floor(Math.sqrt(Math.floor(echoRaw())/4)*(1+S.done7+S.done8+S.done9)*(S.rule=='bones'?2:S.rule=='harvest'?1.5:1)*(S.chal=='weak'?.5:1)*(relic('deep')?1.15:1)):0;
export const FOSSILS=[
 {k:'fLuck',n:tr('Ancient luck'),d:tr('Epic and Mythic cards twice as likely'),c:2},
 {k:'fSpeed',n:tr('Fast genes'),d:tr('Mutations come 25% faster'),c:3},
 {k:'fAqua',n:tr('Aquatic lineage'),d:tr('Unlocks the Aquatic lineage'),c:2},
 {k:'fPlant',n:tr('Plant lineage'),d:tr('Unlocks the Plant lineage'),c:3},
 {k:'fCryst',n:tr('Crystal lineage'),d:tr('Unlocks the Crystal lineage'),c:5},
 {k:'fEcho',n:tr('Deep roots'),d:tr('Each DNA Echo gives +5% more'),c:4},
 {k:'fSkip',n:tr('Living fossil'),d:tr('Every run starts in the Colony era with 1,024 cells'),c:6}];
export function buyFossil(k){const f=FOSSILS.find(x=>x.k==k);if(!f||(S.linKept||{})[k])return false;const l=S.fshop[k]||0;const max=k=='fEcho'?4:1;if(l>=max||S.fossils-S.fossilSpent<f.c)return false;S.fossilSpent+=f.c;S.fshop[k]=l+1;return true}
export function massExtinct(){const g=fossilGain();if(!g)return 0;histRun('mass',g);linGain(LIN_XP.mass);S.ach.me=(S.ach.me||0)+1;const keep:any={};for(const k of DEEP)keep[k]=S[k];
 Object.assign(keep,{lifeTaps:S.lifeTaps,lifeMuts:S.lifeMuts,seenLineage:S.seenLineage,extinctions:S.extinctions,bestRun:S.bestRun});keep.fossils+=g;keep.massExt++;
 S=fresh();Object.assign(S,keep);clearDish();startRun();return g}
/* where a new run starts */
export function startRun(){S.runStart=Date.now();S.cells=startCells();
 const skip=S.consts.start?3:S.fshop.fSkip?2:1;
 if(skip>=2){S.cells=GOAL;S.div=10;S.done=1}
 if(skip>=3){S.done2=1}
 if(skip>1){S.era=skip;S.evoNeed=60}}

/* Extinction */
export const ECHO_PER=.1;
/* Energy sets the base. It freezes when you leave the Creature era; later eras multiply it (up to x4) */
export const echoLater=()=>1+(S.era>=4?S.biome*.1+S.done4*.5:0)+(S.era>=5?TECH.filter(t=>techHas(t.k)).length*.125+S.done5:0)+S.done6+S.done7+S.done8+S.done9+S.done10;
const echoRaw=()=>S.done3?(5*Math.cbrt((S.era>=4&&S.engAt4?S.engAt4:S.engTotal)/GOALS.g3)*echoLater()*X.panEcho()*symEcho()*X.geneEcho()):0;
export const echoGain=()=>Math.floor(echoRaw()*(S.rule=='bones'?.7:S.rule=='harvest'?.8:1)*(S.chal=='weak'?.5:1)*(relic('deep')?1.15:1)*(pr('short')?.75:1)*dmX('echo')*cmod('echo'));
export const TREE=[
 {k:'head',n:tr('Head start'),d:tr('Start every run with 4 cells'),c:2},
 {k:'skin',n:tr('Thick skin'),d:tr('Viruses never steal Biomass'),c:2},
 {k:'fast',n:tr('Fast metabolism'),d:tr('All income x2'),c:3},
 {k:'golden',n:tr('Golden age'),d:tr('Golden cells appear twice as often'),c:3},
 {k:'instinct',n:tr('Hunter instinct'),d:tr('Predators need 8 taps instead of 15'),c:3},
 {k:'memory',n:tr('Long memory'),d:tr('Offline income 100% (was 50%), up to 12 hours'),c:4},
 {k:'card',n:tr('Extra card'),d:tr('Choose from 4 mutation cards instead of 3'),c:5},
 {k:'quick',n:tr('Quick evolution'),d:tr('The Evolution bar fills 30% faster'),c:5},
 {k:'lucky',n:tr('Lucky genes'),d:tr('Epic and Mythic cards twice as likely'),c:6},
 {k:'autodiv',n:tr('Instinctive division'),d:tr('Divide happens automatically when affordable'),c:8}];
/* Echo upgrades: levelled powers bought with Echoes after the tree is done. Costs grow each level, so at some point
   keeping the Echoes (+10% income each) is worth more: that trade-off is the choice. They reset with the Echoes on a Mass extinction */
export const ECHO_UP=[
 {k:'surge',n:tr('Primal surge'),d:tr('All income x1.2'),max:10,c0:8,g:1.7},
 {k:'swift',n:tr('Swift evolution'),d:tr('Evolution bar fills 8% faster'),max:5,c0:6,g:1.8},
 {k:'gild',n:tr('Golden touch'),d:tr('Golden cells pay 50% more'),max:4,c0:5,g:2},
 {k:'last',n:tr('Lasting boosts'),d:tr('Timed income boosts last 20% longer'),max:5,c0:6,g:1.8},
 {k:'sleep',n:tr('Deep sleep'),d:tr('Offline income lasts 2 hours longer'),max:6,c0:5,g:1.6}];
export const eLv=(k:string)=>(S.echoUp&&S.echoUp[k])||0;
export const eUpCost=(u:any)=>Math.ceil(u.c0*u.g**eLv(u.k));
export function buyEchoUp(k:string){const u=ECHO_UP.find(x=>x.k==k);if(!u||eLv(k)>=u.max)return false;const c=eUpCost(u);if(S.echoes-S.echoSpent<c)return false;
 S.echoSpent+=c;S.echoUp=Object.assign({},S.echoUp,{[k]:eLv(k)+1});return true}
/* is an Extinction worth it now? Yes when the Echoes it gives would at least double your Echo bonus,
   counting every Echo you own (spent ones too, so spending on the tree does not make the dot show sooner) */
export const extinctWorth=()=>{if(!S.done3)return false;const g=echoGain(),E=S.echoes,p=echoPer();return g>=3&&1+p*(E+g)>=2*(1+p*E)};
export function buyTree(k){const t=TREE.find(x=>x.k==k);if(!t||has(k)||S.echoes-S.echoSpent<t.c)return false;S.echoSpent+=t.c;S.tree[k]=1;if(k=='head'&&S.era==1&&S.cells<4)S.cells=4;return true}
/* extra Echoes from the post-Extinction ad bonus */
export function addEchoes(n){S.echoes+=n}
export function extinct(){const g=echoGain();histRun('ext',g);linGain(LIN_XP.ext);S.ach.ex=(S.ach.ex||0)+1;const keep:any={};for(const k of META)keep[k]=S[k];
 const run=(Date.now()-S.runStart)/1000;keep.bestRun=keep.bestRun?Math.min(keep.bestRun,run):run;keep.echoes+=g;keep.extinctions++;keep.runStart=Date.now();keep.lineage='';
 S=fresh();Object.assign(S,keep);const rs=keep.runStart;startRun();S.runStart=rs;return g}
export const needLineage=()=>(S.extinctions>=1||S.massExt>=1||S.bigBangs>=1)&&!S.lineage&&S.chal!='nolin'&&!autoLineage();
/* Big Bang 4: "Keep my lineage" picks the last one by itself after every reset */
export function autoLineage(){if(!ascOpen()||!S.linAuto||!S.linLast||S.lineage)return false;const l=LINEAGES.find(x=>x.k==S.linLast);if(!l||!linOpen(l))return false;S.lineage=l.k;return true}
export function pickLineage(k:string){S.lineage=k;S.linLast=k;S.seenLineage=1}

/* Evolution: time based. Seconds needed grow 30% per card, capped at 5 minutes. */
export const evoRate=()=>(has('quick')?1.3:1)*(1+.08*eLv('swift'))*(modHas('mut')?1.25:1)*(S.fshop.fSpeed?1.25:1)*(1+.2*(S.consts.mut||0))*X.serEvo()*symEvo()*XH.evo()*(S.rule=='chem'?.7:S.rule=='bloom'?1.3:1)*(S.chal=='slowevo'?.5:1)*(relic('quick')?1.1:1)*(pr('slow')?.75:1)*dmX('evo')*cmod('evo')/pace();
/* Vials can finish the Mutate timer: 1 Vial per 5 minutes left, at least 2 */
export const evoSkipCost=()=>Math.max(2,Math.ceil(((S.evoNeed-S.evo)/evoRate())/300));
export function nextEvoNeed(){return Math.min(300,Math.round(S.evoNeed*1.3))}

/* mutation cards */
export const gk=()=>GLOB[eraI()],tk=()=>TAPK[eraI()];
/* card effects that last for the rest of the run (S.cm is cleared by every reset that starts a new run) */
export const cmod=(k:string):number=>(S.cm&&S.cm[k])||1;
const cmul=(k:string,x:number)=>{S.cm=S.cm||{};S.cm[k]=(S.cm[k]||1)*x};
const cadd=(k:string,x:number)=>{S.cm=S.cm||{};S.cm[k]=(S.cm[k]||0)+x};
const labOn=()=>!!S.lab?.on;
const incName=()=>tr(['All income','Biomass','Energy','Population','Knowledge','Gold','Data','Starlight','Influence','Entropy'][eraI()]);
function pickOwned(rng){const list=ERAS[eraI()];const o=list.filter(g=>lv(g)>0);return(o.length?o:[list[0]])[Math.floor(rng()*(o.length||1))]}
export const POOL:any[]=[
 {r:2,e:2,mk:()=>{const k=gk(),n=Math.max(1,S.era-1);return{t:tr('Ancestral memory'),d:incName()+` ${Tr`+${n*10}% (10% per era behind you)`}`,v:1.1+.04*n,f:()=>S[k]*=1+.1*n}}},
 {r:3,e:2,mk:()=>{const k=gk(),pk=GLOB[Math.max(0,eraI()-1)];return{t:tr('Gene bridge'),d:Tr`${incName()} x2 and the era before x2`,v:1.5,f:()=>{S[k]*=2;S[pk]*=2}}}},
 {r:0,mk:rng=>{const g=pickOwned(rng);return{t:`${Tr`Stronger ${g.n}`}`,d:`${g.n} +30%`,v:1.1,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*1.3}}},
 {r:0,mk:()=>{const k=tk();return{t:tr('Sticky membrane'),d:tr('Tap power +50%'),v:1.04,f:()=>S[k]*=1.5}}},
 {r:0,mk:()=>{const k=gk();return{t:tr('Faster metabolism'),d:incName()+' +12%',v:1.12,f:()=>S[k]*=1.12}}},
 {r:1,mk:rng=>{const g=pickOwned(rng);return{t:`${Tr`Twin ${g.n}`}`,d:`${g.n} +60%`,v:1.2,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*1.6}}},
 {r:1,mk:()=>{const k=tk();return{t:tr(['Pseudopods','Pseudopods','Sharp teeth','Strong claws','Clever hands','Iron tools','Robot arms','Laser drills','Tractor beams','Thought force'][eraI()]),d:tr('Tap power x2'),v:1.07,f:()=>S[k]*=2}}},
 {r:1,mk:()=>{const k=gk();return{t:tr('Efficient digestion'),d:incName()+' +30%',v:1.3,f:()=>S[k]*=1.3}}},
 {r:1,mk:()=>({t:tr('Nutrient pump'),d:tr('Amoeba nutrients x2'),v:1.1,f:()=>S.glob*=2}),e:2},
 {r:1,mk:()=>({t:tr('Colony bloom'),d:tr('Biomass x2'),v:1.1,f:()=>S.glob2*=2}),e:3},
 {r:1,mk:()=>({t:tr('Strong heart'),d:tr('Energy x2'),v:1.1,f:()=>S.glob3*=2}),e:4},
 {r:1,mk:()=>({t:tr('Big herds'),d:tr('Population x2'),v:1.1,f:()=>S.glob4*=2}),e:5},
 {r:1,mk:()=>({t:tr('Old wisdom'),d:tr('Knowledge x2'),v:1.1,f:()=>S.glob5*=2}),e:6},
 {r:1,mk:()=>({t:tr('Trade routes'),d:tr('Gold x2'),v:1.1,f:()=>S.glob6*=2}),e:7},
 {r:1,mk:()=>({t:tr('Big data'),d:tr('Data x2'),v:1.1,f:()=>S.glob7*=2}),e:8},
 {r:1,mk:()=>({t:tr('Star map'),d:tr('Starlight x2'),v:1.1,f:()=>S.glob8*=2}),e:9},
 {r:1,mk:()=>({t:tr('Universal language'),d:tr('Influence x2'),v:1.1,f:()=>S.glob9*=2}),e:10},
 {r:2,mk:()=>({t:tr('Thick fur'),d:tr('Disasters: Adapt never loses'),v:1.2,f:()=>S.fur=1}),e:4,maxE:4,once:'fur'},
 {r:2,mk:()=>({t:tr('Reflex twitch'),d:tr('Auto-taps 3 times a second in this era'),v:1.3,f:()=>S.autoE[eraI()]+=3})},
 {r:2,mk:()=>({t:tr('Golden sense'),d:tr('Golden cells appear twice as often'),v:1.2,f:()=>S.goldF*=2})},
 {r:2,mk:()=>({t:tr('Easy split'),d:tr('Divide costs 40% less'),v:1.25,f:()=>S.divDisc*=.6}),maxE:1},
 {r:2,mk:()=>({t:tr('Immune memory'),d:tr('Viruses can no longer steal Biomass'),v:1.1,f:()=>S.shield=1}),e:2,once:'shield'},
 {r:2,mk:()=>{const k=gk();return{t:tr('Camouflage'),d:incName()+' +45%',v:1.45,f:()=>S[k]*=1.45}}},
 {r:3,mk:()=>{const k=gk();return{t:S.era>=3?tr('Apex predator'):tr('Super cell'),d:incName()+' x1.8',v:1.8,f:()=>S[k]*=1.8}}},
 {r:3,mk:()=>({t:tr('Hyper reflex'),d:tr('Auto-taps 10 times a second in this era'),v:1.8,f:()=>S.autoE[eraI()]+=10})},
 {r:4,mk:()=>({t:tr('Triple fission'),d:tr('Divide triples cells instead of doubling'),v:3,f:()=>S.divX=Math.max(S.divX,3)}),once:'divX',maxE:1},
 {r:4,mk:()=>{const k=gk();return{t:tr(['Apex organism','Hive mind','Warm blood','Alpha pack','First words','Golden age','Mass production','Warp drive','Galactic empire','Omnipresence'][eraI()]),d:incName()+' x2',v:2,f:()=>S[k]*=2}}},
 {r:0,mk:()=>({t:tr('Steady rhythm'),d:tr('Tap combo cap +4%'),v:1.04,f:()=>S.cmbL=Math.min(CMB_MAX,(S.cmbL||0)+1)}),cmb:1},
 {r:1,mk:()=>({t:tr('Rapid fire'),d:tr('Tap combo cap +8%, builds faster'),v:1.08,f:()=>S.cmbL=Math.min(CMB_MAX,(S.cmbL||0)+2)}),cmb:2},
 {r:2,mk:()=>({t:tr('Flow state'),d:tr('Tap combo cap +12%, lasts longer'),v:1.12,f:()=>S.cmbL=Math.min(CMB_MAX,(S.cmbL||0)+3)}),cmb:3},
 {r:0,mk:()=>({t:tr('Quick learner'),d:tr('Mutations 8% faster for the rest of this run'),v:1.08,f:()=>cmul('evo',1.08)})},
 {r:0,mk:()=>({t:tr('Snack time'),d:tr('10 minutes of income now'),v:1.05,f:()=>gainNow(Math.max(1,incNow()*600))})},
 {r:0,mk:()=>({t:tr('Night growth'),d:tr('Offline time limit +1 hour for this run'),v:1.05,f:()=>cadd('offH',1)})},
 {r:1,mk:()=>({t:tr('Golden membrane'),d:tr('Golden cell rewards x1.5 for this run'),v:1.1,f:()=>cmul('gold',1.5)})},
 {r:1,mk:()=>({t:tr('Warm dish'),d:tr('Petri strains drip 25% faster for this run'),v:1.1,f:()=>cmul('drip',1.25)}),ok:labOn},
 {r:1,mk:()=>({t:tr('Antibodies'),d:tr('Popping a virus pays x3 for this run'),v:1.1,f:()=>cmul('virus',3)}),e:2,maxE:2},
 {r:1,mk:()=>({t:tr('Pack hunter'),d:tr('Beating a predator pays x3 for this run'),v:1.1,f:()=>cmul('pred',3)}),e:3,maxE:3},
 {r:2,mk:()=>({t:tr('Rich culture'),d:tr('Culture x1.5 for this run'),v:1.2,f:()=>cmul('cul',1.5)}),ok:labOn},
 {r:2,mk:()=>({t:tr('Echo resonance'),d:tr('DNA Echoes from your next Extinction +20%'),v:1.2,f:()=>cmul('echo',1.2)}),e:3},
 {r:3,mk:()=>({t:tr('Time dilation'),d:tr('Mutations 25% faster for the rest of this run'),v:1.5,f:()=>cmul('evo',1.25)})},
 {r:1,mk:()=>({t:tr('Sharp reflex'),d:tr('Crit chance +2% in this era'),v:1.06,f:()=>S.critC[eraI()]++})},
 {r:1,mk:()=>({t:tr('Heavy hits'),d:tr('Crits x4 instead of x3 in this era'),v:1.06,f:()=>S.critX[eraI()]++})},
 {r:1,mk:()=>({t:tr('Sugar rush'),d:tr('Income x2 for 2 minutes'),v:1.1,f:()=>addBoost(2,120000)})},
 {r:2,mk:()=>({t:tr('Hoard'),d:tr('30 minutes of income now'),v:1.2,f:()=>gainNow(Math.max(1,incNow()*1800))})},
 {r:3,mk:()=>({t:tr('Jackpot'),d:tr('2 hours of income now'),v:1.4,f:()=>gainNow(Math.max(1,incNow()*7200))})},
];
const usedOnce=p=>(p.cmb&&(S.cmbL||0)>=CMB_MAX)||p.once=='divX'?S.divX>=3:p.once=='shield'?(S.shield||has('skin')||lin('hive')):p.once=='fur'?!!S.fur:false;
export const weights=()=>R.map((r,i)=>i<3?r.w:r.w*(has('lucky')?2:1)*(S.path=='faith'?2:1)*(S.fshop.fLuck?2:1)*1.5**(S.consts.luck||0)*(perks.lucky?2:1)*(i==4&&lin('cryst')?3:1)*(i==4&&S.rule=='chem'?3:1)*X.ambLuck()*X.serLuck());
function rollR(rng){if(S.sinceEpic>=40)return 3+(rng()<.2?1:0);const w=weights(),tot=w.reduce((a,b)=>a+b,0);let x=rng()*tot;for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return 0}
export function deal(rng=Math.random){S.deals++;const n=has('card')?4:3;
 const hand=[...Array(n)].map(()=>{let r=rollR(rng);let opts=POOL.filter(p=>p.r===r&&!usedOnce(p)&&(!p.e||S.era>=p.e)&&(!p.maxE||S.era<=p.maxE)&&(!p.ok||p.ok()));if(!opts.length)opts=POOL.filter(p=>p.r===3);const p=opts[Math.floor(rng()*opts.length)];return{r:p.r,...p.mk(rng)}});
 {const seen=new Set<string>();for(let i=0;i<hand.length;i++){let g=0;while(seen.has(hand[i].t)&&g++<12){const h0=hand[i],r=h0.r;const o=POOL.filter(p=>p.r===r&&!usedOnce(p)&&(!p.e||S.era>=p.e)&&(!p.maxE||S.era<=p.maxE)&&(!p.ok||p.ok()));if(!o.length)break;const p=o[Math.floor(rng()*o.length)];hand[i]={r:p.r,...p.mk(rng)}}seen.add(hand[i].t)}}
 if(hand.some(h=>h.r>=3))S.sinceEpic=0;else S.sinceEpic++;return hand}
export function pick(h){h.f();if(h.r>=4)S.ach.myth++;if(h.r>=3)S.ach.epics=(S.ach.epics||0)+1;S.muts.push({t:h.t,d:h.d,r:h.r});S.lifeMuts++;XH.onPick(h);S.evoReady=0;S.evo=0;S.evoNeed=nextEvoNeed();if(h.evo)evoAdd(S.evoNeed*h.evo)}

/* random events */
export const goldF=()=>Math.min(6,(S.rule=='gold'?3:S.rule=='ice'?.5:1)*S.goldF*(has('golden')?2:1)*(lin('fung')?2:1)*symGold()*XH.gold());
export function goldReward(rng=Math.random){S.ach.gold++;const r=rng();
 if(r<.45){addBoost(3,30000);return{kind:'boost'}}
 if(r<.85){const v=Math.max(incNow()*60,tapNow()*40)*X.geneGold()*(1+.5*eLv('gild'))*(pairOn('tide')?1.25:1)*cmod('gold');gainNow(v);return{kind:'gain',v}}
 S.evo=S.evoNeed;S.evoReady=1;return{kind:'mut'}}
export const virusLoss=()=>(S.rule=='hungry'||S.rule=='bloom'?.3:.15)*Math.max(0,1-S.jobs.d/3)*(S.shield||has('skin')||lin('hive')?0:1);
export function virusKill(){S.viruses++;S.ach.viruses=(S.ach.viruses||0)+1;const r=(bps()*45+tapVs[1]()*20)*cmod('virus');gainE(1,r);return r}
export function virusEscape(){const loss=S.bio*virusLoss();S.bio-=loss;return loss}
export const predHits=()=>has('instinct')?8:15;
export function predKill(){S.preds++;S.ach.preds=(S.ach.preds||0)+1;const r=(eps()*60+tapVs[2]()*20)*(lin('pred')?3:1)*(S.rule=='hungry'?3:1)*cmod('pred');gainE(2,r);evoAdd(S.evoNeed*.15);return r}

/* time */
/* parts bought by auto-buy since the UI last looked (for the "+N" on the toggle) */
export let autoBought=0;export function takeAutoBought(){const n=autoBought;autoBought=0;return n}
/* share of each currency auto-buy may spend per second: the player's pick, else 25% (50% with the Buy module) */
export const AUTOPCT=[.25,.5,.75,1];
export const autoFrac=()=>AUTOPCT.includes(S.autoPct)?S.autoPct:(modHas('buy')?.5:.25);
export function autoBuy(){
 if((has('autodiv')||(S.autoBuy&&S.era>=2))&&(S.era>=2||S.cells<GOAL))divide();
 if(S.era<2||!S.autoBuy)return;
 const fr=autoFrac();let n=0;
 for(let j=0;j<S.era-1;j++){
  /* parts first; reinvest only with what is left of the spend budget, and never stalls buying parts (saving up used to freeze auto-buy for minutes) */
  for(const g of ERAS[j]){const k=maxN(g,fr);if(k>0&&buy(g,k))n+=k}
  while(invOpen(j)&&S[CUR[j]]*fr>=invCost(j)&&invest(j)){}}
 autoBought+=n;
 if(modHas('proj')){while(S.era>=4&&settle()){}while(S.era>=6&&S.wonder<5&&buildWonder()){}while(S.era>=7&&buildAI()){}}
 if(modHas('rit')&&S.era>=5&&ritualLeft()==0)ritual()}
export function tick(dt){
 seaTick(dt);coopTick(dt);
 for(let i=0;i<S.era;i++){const v=INC[i]()*dt;if(v)gainE(i,v)}gainNow(autoN()*tapNow()*X.serAuto()*dt);
 evoAdd(dt*evoRate()+Math.min(.5,autoN()*.02)*dt/pace());
 const ei=eraI();if(!S[DONE[ei]])S[PLAY[ei]]+=dt;
 labUnlocks();labTick(dt);XH.tick(dt);if(dmOn())S.dm=(S.dm||0)+dmRate()*dt;
 if(boost.until&&clock.now()>boost.until)boostSync();histTick(dt)}
/* history for the Stats page: the current era's income every 5 minutes of play (last 24 hours of play), and each finished run */
export const HIST={every:300,keep:288,runs:20};
export function histTick(dt:number){const h=S.hist;h.t+=dt;if(h.t<HIST.every)return;h.t=0;h.inc.push([clock.now(),S.era,incNow()]);if(h.inc.length>HIST.keep)h.inc.splice(0,h.inc.length-HIST.keep)}
export function histRun(kind:string,gain:number){codexLog();seaGain(SEA.pts[kind]||0);if(SEA.pts[kind])coop().pts+=SEA.pts[kind];const h=S.hist;h.runs.unshift({d:clock.now(),k:kind,t:runTime(),era:S.era,g:gain});if(h.runs.length>HIST.runs)h.runs.length=HIST.runs}
/* offline: how many hours are paid at most, and at what share of normal income */
export const offCapH=()=>Math.max(perks.off?24:0,(has('memory')?12:8)+2*eLv('sleep')+X.panOffH()+symOffH()+((S.cm&&S.cm.offH)||0));
export const offRate=()=>perks.off?1:Math.min(1,(has('memory')||lin('fung')?1:.5)+X.geneSleep()+pairSleep());
export function offline(sec){const rate=offRate()*(S.rule=='cold'?3:S.rule=='ice'?2.5:S.rule=='flare'?.5:1)*(pr('night')?.5:1),s=Math.min(sec,offCapH()*3600);
  inOff=true;let v:number[];try{v=INC.map(f=>f()*s*rate)}finally{inOff=false}
  if(dmOn())S.dm=(S.dm||0)+dmRate()*s*offRate();v.forEach((x,i)=>{if(x)gainE(i,x)});evoAdd(Math.min(s*evoRate(),S.evoNeed));return v}

/* ===== Achievements: each one gives +2% to all income, forever ===== */
const A=(k,n,d,v,goal,g='',w=0)=>({k,n,d,v,goal,g,w});
const ac=k=>(S.ach&&S.ach[k])||0;
const lab=()=>S.lab;
const sumO=o=>Object.values(o||{}).reduce((a:number,b:any)=>a+(+b||0),0) as number;
const resN=()=>S.resets.reduce((a,b)=>a+b,0);
let G='Tapping';let NEW=0;const T=(k,n,d,v,goal)=>A(k,tr(n),tr(d),v,goal,tr(G),NEW);
export const ACH:any[]=[];
const add=(...l)=>ACH.push(...l);
G='Tapping';add(T('tap1','First touch','Tap 100 times',()=>S.lifeTaps,100),T('tap2','Busy fingers','Tap 1,000 times',()=>S.lifeTaps,1e3),T('tap3','Tap storm','Tap 10,000 times',()=>S.lifeTaps,1e4),T('tap4','Unstoppable','Tap 100,000 times',()=>S.lifeTaps,1e5),T('tap5','Living metronome','Tap 1,000,000 times',()=>S.lifeTaps,1e6),
 T('crit1','Lucky strike','Land 50 crits',()=>ac('crits'),50),T('crit2','Critical mass','Land 1,000 crits',()=>ac('crits'),1e3),T('crit3','Sharpshooter','Land 20,000 crits',()=>ac('crits'),2e4));
G='Mutations';add(T('mut1','Shapeshifter','Pick 10 mutations',()=>S.lifeMuts,10),T('mut2','Living experiment','Pick 50 mutations',()=>S.lifeMuts,50),T('mut3','Endless change','Pick 200 mutations',()=>S.lifeMuts,200),T('mut4','Ever changing','Pick 1,000 mutations',()=>S.lifeMuts,1e3),
 T('epic1','Epic gene','Pick 10 Epic or better cards',()=>ac('epics'),10),T('epic2','Epic lineage','Pick 100 Epic or better cards',()=>ac('epics'),100),T('myth','Mythic','Pick a Mythic mutation',()=>S.ach.myth,1),T('myth2','Legend of the deep','Pick 25 Mythic mutations',()=>S.ach.myth,25));
G='Eras';add(...[2,3,4,5,6,7,8,9,10].map(n=>T('era'+n,['','','Together','Spine','Out of the water','Fire keeper','City builder','Machine age','Starborn','Galaxy brain','Cosmic'][n],`${Tr`Reach the ${ERA_NAME[n-1]} era`}`,()=>S.ach.maxEra,n)),
 T('star1','First star','Earn an era star',()=>stars(),1),T('star5','Constellation','Earn 5 era stars',()=>stars(),5),T('star10','All the stars','Earn all 10 era stars',()=>stars(),10));
G='Prestige';add(T('pres','Fresh start','Do 10 era prestiges',resN,10),T('pres2','Again and again','Do 50 era prestiges',resN,50),T('pres3','Cycle of life','Do 250 era prestiges',resN,250),
 T('ext1','Start over','Go extinct once',()=>S.extinctions,1),T('ext2','Phoenix','Go extinct 5 times',()=>S.extinctions,5),T('ext3','Eternal return','Go extinct 25 times',()=>S.extinctions,25),
 T('echo1','Echo chamber','Own 100 DNA Echoes',()=>S.echoes,100),T('echo2','Ancestral choir','Own 1,000 DNA Echoes',()=>S.echoes,1e3),
 T('lin','Family tree','Live as 3 different lineages',()=>Object.keys(S.ach.lins||{}).length,3),T('lin2','Every branch','Live as all 6 lineages',()=>Object.keys(S.ach.lins||{}).length,6),
 T('mass','Great dying','Cause a mass extinction',()=>S.massExt,1),T('fos','Bone collector','Own 50 Fossils',()=>S.fossils,50),T('bang','Let there be light','Start a Big Bang',()=>S.bigBangs,1),T('bang3','Multiverse','Start 3 Big Bangs',()=>S.bigBangs,3));
G='Events';add(T('gold1','Gold digger','Catch 10 golden cells',()=>S.ach.gold,10),T('gold2','Midas cell','Catch 100 golden cells',()=>S.ach.gold,100),T('gold3','Golden age','Catch 1,000 golden cells',()=>S.ach.gold,1e3),
 T('vir','Immune system','Pop 25 viruses',()=>ac('viruses'),25),T('pred','Food chain','Fight off 25 predators',()=>ac('preds'),25),T('dis','Survivor','Face 25 disasters',()=>ac('disasters'),25),
 T('rit','Shaman','Roll 50 luck rituals',()=>ac('rituals'),50),T('path','Every age','Choose all 3 ages',()=>Object.keys(S.ach.paths||{}).length,3),T('rock','Rocket science','Launch 25 rockets',()=>ac('launches'),25),T('alien','First contact','Answer 25 alien calls',()=>ac('contacts'),25));
G='Petri Dish';add(T('mrg1','Lab hands','Merge 25 strains',()=>lab().merges,25),T('mrg2','Lab expert','Merge 250 strains',()=>lab().merges,250),T('mrg3','Lab legend','Merge 2,500 strains',()=>lab().merges,2500),T('mrg4','Merge machine','Merge 25,000 strains',()=>lab().merges,25000),
 T('str1','Chain reaction','Grow a level 6 strain',()=>lab().best,6),T('str2','Crowned','Grow a level 11 strain',()=>lab().best,11),T('str3','Titanic','Grow a level 15 strain',()=>lab().best,15),T('str4','Origin of life','Grow a level 20 strain',()=>lab().best,20),T('str5','Beyond origin','Grow a level 30 strain',()=>lab().best,30),T('str6','Cosmic strain','Grow a level 40 strain',()=>lab().best,40),T('str7','Fifty and thriving','Grow a level 50 strain',()=>lab().best,50),
 T('gstr','Golden find','Find a golden strain',()=>lab().golds||0,1),T('gstr2','Gold rush','Find 25 golden strains',()=>lab().golds||0,25),T('stir','Stirred, not shaken','Stir the dish 1,000 times',()=>lab().stirs||0,1e3),
 T('sym','Full house','Recruit all 6 symbionts',()=>Object.keys(lab().rec||{}).length+1,6),T('cul','Culture club','Make 1M Culture in total',()=>lab().culTot,1e6),T('cul2','Culture shock','Make 1T Culture in total',()=>lab().culTot,1e12),T('dna','Double helix','Collect 10K DNA in total',()=>lab().dnaTot,1e4));
G='Genome';add(T('gen1','First gene','Sequence a gene',()=>sumO(lab().gen.lv),1),T('gen2','Gene pool','Reach 25 gene levels',()=>sumO(lab().gen.lv),25),T('gen3','Designer genes','Reach 75 gene levels',()=>sumO(lab().gen.lv),75),
 T('ghit1','In rhythm','Level up sequencers 100 times',()=>lab().gen.hits||0,100),T('ghit2','Lab manager','Level up sequencers 1,000 times',()=>lab().gen.hits||0,1e3));
G='Amber Dig';add(T('dig1','Dig in','Tap the rock 100 times',()=>lab().amb.digs||0,100),T('dig2','Deep digger','Tap the rock 2,000 times',()=>lab().amb.digs||0,2e3),T('lay','Strata','Reach layer 50',()=>lab().amb.layer||0,50),
 T('spec1','Paleontologist','Complete a fossil',()=>lab().amb.specs||0,1),T('spec2','Museum curator','Complete 25 fossils',()=>lab().amb.specs||0,25),T('spec3','Natural history','Find every kind of fossil',()=>Object.keys(lab().amb.spec||{}).length,6),T('amb','Amber trader','Collect 1,000 Amber in total',()=>lab().amb.amberTot||0,1e3));
G='Mutagen';add(T('mg1','Mad scientist','Brew 100 Mutagen',()=>lab().mut.mgTot||0,100),T('mg2','Toxic waste','Brew 10K Mutagen',()=>lab().mut.mgTot||0,1e4),T('vent','Stirrer','Stir vats 500 times',()=>lab().mut.vents||0,500),T('spill','Lucky batch','Brew a triple batch',()=>lab().mut.spills||0,1),
 T('ser','Pharmacist','Reach 25 serum levels',()=>sumO(lab().mut.ser),25));
G='Panspermia';add(T('pod1','Seeded','Land a seed pod',()=>lab().pan.lands||0,1),T('pod2','Life finds a way','Land 50 seed pods',()=>lab().pan.lands||0,50),T('pl','Gardener of worlds','Seed all 7 planets',()=>Object.keys(lab().pan.pl||{}).length,7),T('pl2','Terraformer','Reach 50 planet levels',()=>sumO(lab().pan.pl),50));
export const PARTN=[tr('amoeba part'),tr('colony part'),tr('organ'),tr('species trait'),tr('tribe skill'),tr('building'),tr('machine'),tr('space work'),tr('star work'),tr('mind part')];
/* v0.21: more achievements (the person asked for 200+) */
G='Tapping';add(T('tap6','Ten million taps','Tap 10,000,000 times',()=>S.lifeTaps,1e7),T('crit4','Critical legend','Land 100,000 crits',()=>ac('crits'),1e5));
G='Mutations';add(T('mut5','Shape of things','Pick 5,000 mutations',()=>S.lifeMuts,5e3),T('epic3','Epic saga','Pick 1,000 Epic or better cards',()=>ac('epics'),1e3),T('myth3','Living myth','Pick 100 Mythic mutations',()=>S.ach.myth,100));
const ERAW=[['Snack','Feast','Banquet'],['Clump','Mat','Reef'],['Spark','Pulse','Surge'],['Village','Herd','Swarm'],['Idea','Lore','Wisdom'],['Coin','Vault','Treasury'],['Byte','Server','Cloud'],['Glow','Shine','Blaze'],['Voice','Envoy','Empire'],['Chaos','Void','Heat death']];
G='Era wealth';add(...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>[1e6,1e12,1e18].map((g,j)=>T(`w${i}_${j}`,ERAW[i][j],`${Tr`Earn ${['1M','1T','1Qi'][j]} ${UNIT[i]} in one run`}`,()=>S[TOT[i]],g))));
G='Era parts';add(...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>[T(`pa${i}`,`${Tr`${ERA_NAME[i]} builder`}`,`${Tr`Get every ${PARTN[i]} to level 100`}`,()=>Math.min(...ERAS[i].map(g=>lv(g))),100),T(`pb${i}`,`${Tr`${ERA_NAME[i]} master`}`,`${Tr`Get one ${PARTN[i]} to level 300`}`,()=>Math.max(...ERAS[i].map(g=>lv(g))),300)]));
G='Era prestiges';add(...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>[T(`ep${i}`,`${EP[i].n} x5`,`${Tr`${EP[i].n} 5 times`}`,()=>S.resets[i],5),T(`eq${i}`,`${EP[i].n} x25`,`${Tr`${EP[i].n} 25 times`}`,()=>S.resets[i],25)]));
G='Deep time';add(T('tree','Full tree','Buy every Echo tree node',()=>Object.keys(S.tree).length,TREE.length),T('echo3','Echo of eternity','Own 10,000 DNA Echoes',()=>S.echoes,1e4),
 T('fos2','Bone yard','Own 500 Fossils',()=>S.fossils,500),T('fshop','Fossil hoard','Buy every Fossil perk',()=>FOSSILS.filter(f=>S.fshop[f.k]).length,FOSSILS.length),T('const','Law maker','Reach 10 constant levels',()=>sumO(S.consts),10),
 ...LINEAGES.map(l=>T('lin_'+l.k,l.n,`${Tr`Live as the ${l.n} lineage`}`,()=>(S.ach.lins||{})[l.k]?1:0,1)),
 T('fast1','Quick life','Finish a run in under 6 hours',()=>S.bestRun&&S.bestRun<6*3600?1:0,1),T('fast2','Fast forward','Finish a run in under 3 hours',()=>S.bestRun&&S.bestRun<3*3600?1:0,1),T('fast3','Speedrun','Finish a run in under 1 hour',()=>S.bestRun&&S.bestRun<3600?1:0,1));
G='Events';add(T('gold4','Gold standard','Catch 10,000 golden cells',()=>S.ach.gold,1e4),T('vir2','Antibody','Pop 250 viruses',()=>ac('viruses'),250),T('pred2','Apex','Fight off 250 predators',()=>ac('preds'),250),T('dis2','Unbreakable','Face 250 disasters',()=>ac('disasters'),250),
 T('rit2','High priest','Roll 500 luck rituals',()=>ac('rituals'),500),T('rock2','Space program','Launch 250 rockets',()=>ac('launches'),250),T('alien2','Galactic friend','Answer 250 alien calls',()=>ac('contacts'),250));
G='Petri Dish';add(T('mrg5','Merge god','Merge 250,000 strains',()=>lab().merges,25e4),T('stir2','Whirlpool','Stir the dish 10,000 times',()=>lab().stirs||0,1e4),T('stir3','Maelstrom','Stir the dish 100,000 times',()=>lab().stirs||0,1e5),
 T('gstr3','Golden hoard','Find 250 golden strains',()=>lab().golds||0,250),T('cul3','Culture empire','Make 1Qi Culture in total',()=>lab().culTot,1e18),T('dna2','DNA bank','Collect 1M DNA in total',()=>lab().dnaTot,1e6),
 T('dish','Big plate','Max out Bigger dish',()=>(lab().up||{}).dish||0,12),T('pip','Hands free','Max out Auto pipette',()=>(lab().up||{}).pip||0,10),T('agar','Rich soup','Rich agar level 50',()=>(lab().up||{}).agar||0,50));
G='Microbiome';add(T('sym1','Gut feeling','Gut flora level 10',()=>(lab().sym||{}).gut||0,10),T('sym2','Slick film','Biofilm level 10',()=>(lab().sym||{}).film||0,10),T('sym3','Water bear','Tardigrade level 10',()=>(lab().sym||{}).tard||0,10),
 T('sym4','Gene swap','Plasmid level 10',()=>(lab().sym||{}).plas||0,10),T('sym5','Powerhouse','Mitochondria level 10',()=>(lab().sym||{}).mito||0,10),T('sym6','Ooze','Slime mold level 10',()=>(lab().sym||{}).slime||0,10),
 T('mito2','Power plant','Mitochondria level 50',()=>(lab().sym||{}).mito||0,50),T('mito3','Power grid','Mitochondria level 100',()=>(lab().sym||{}).mito||0,100),
 T('symx1','Bargain hunter','Gut flora level 20',()=>(lab().sym||{}).gut||0,20),T('symx2','Gold magnet','Biofilm level 20',()=>(lab().sym||{}).film||0,20),T('symx3','Unkillable','Tardigrade level 16',()=>(lab().sym||{}).tard||0,16),
 T('symx4','Gene machine','Plasmid level 25',()=>(lab().sym||{}).plas||0,25),T('symx5','Slime army','Slime mold level 20',()=>(lab().sym||{}).slime||0,20));
G='Genome';add(T('gen4','Genetic engineer','Reach 150 gene levels',()=>sumO(lab().gen.lv),150),T('ghit3','Gene factory','Level up sequencers 10,000 times',()=>lab().gen.hits||0,1e4),
 ...[['grip','Iron grip'],['luck','Lucky charm'],['sleep','Deep sleeper'],['spark','Live wire'],['memo','Total recall'],['cult','Culture vulture']].map(([k,n])=>T('gx_'+k,n,`${Tr`${k=='cult'?'Culture':k[0].toUpperCase()+k.slice(1)} gene level ${({grip:25,luck:25,sleep:10,spark:20,memo:20,cult:30} as any)[k]}`}`,()=>(lab().gen.lv||{})[k]||0,({grip:25,luck:25,sleep:10,spark:20,memo:20,cult:30} as any)[k])));
G='Amber Dig';add(T('dig3','Excavator','Tap the rock 20,000 times',()=>lab().amb.digs||0,2e4),T('lay2','Bedrock','Reach layer 200',()=>lab().amb.layer||0,200),T('spec4','Grand museum','Complete 100 fossils',()=>lab().amb.specs||0,100),T('amb2','Amber baron','Collect 100K Amber in total',()=>lab().amb.amberTot||0,1e5));
G='Mutagen';add(T('mg3','Chemical plant','Brew 1M Mutagen',()=>lab().mut.mgTot||0,1e6),T('vent2','Master brewer','Stir vats 5,000 times',()=>lab().mut.vents||0,5e3),T('ser2','Apothecary','Reach 75 serum levels',()=>sumO(lab().mut.ser),75),T('spill2','Lucky streak','Brew 25 triple batches',()=>lab().mut.spills||0,25));
G='Panspermia';add(T('pod3','Seed storm','Land 500 seed pods',()=>lab().pan.lands||0,500),T('pl3','World builder','Reach 150 planet levels',()=>sumO(lab().pan.pl),150),T('sent','Sower','Send 1,000 pods',()=>lab().pan.sent||0,1e3));
G='Collector';add(T('ach50','Trophy shelf','Earn 50 achievements',()=>achN(),50),T('ach100','Trophy room','Earn 100 achievements',()=>achN(),100),T('ach150','Hall of fame','Earn 150 achievements',()=>achN(),150),T('ach200','Living legend','Earn 200 achievements',()=>achN(),200));

/* v0.30: a big batch of new achievements. Each is worth +0.1% (the older ones +0.3%) so pacing stays put.
   They read counters that already exist in old saves, so anything you already did unlocks at once. */
NEW=1;
const X_=()=>S.x||({m:{},st:{},c:{},cards:{},rv:{},wc:{}} as any);
const cardsN=()=>Object.keys(X_().cards||{}).filter(k=>X_().cards[k]>0).length;
const setsN_=()=>[0,1,2,3,4,5,6,7,8,9].filter(e=>[0,1,2,3,4].every(r=>(X_().cards[e+'_'+r]||0)>0)).length;
const rarN=r=>[0,1,2,3,4,5,6,7,8,9].filter(e=>(X_().cards[e+'_'+r]||0)>0).length;
const stepsN=()=>Object.keys(S.ach.steps||{}).length;
const bestStreak=()=>Math.max(X_().m.best||0,X_().m.streak||0);
const badgeN=()=>Object.keys(S.ach.badges||{}).length;
const badgeT=()=>Object.values(S.ach.badges||{}).reduce((m:number,t:any)=>Math.max(m,+t||0),0) as number;
const gsum=(...k)=>k.reduce((a,x)=>a+((lab().sym||{})[x]||0),0);
G='Auto-taps';add(T('au1','Helping hand','Get 1 auto-tap a second',()=>autoRaw(),1),T('au2','Tiny helpers','Get 5 auto-taps a second',()=>autoRaw(),5),T('au3','Tap army','Get 10 auto-taps a second',()=>autoRaw(),10),T('au4','Tap swarm','Get 25 auto-taps a second',()=>autoRaw(),25),T('au5','Machine gun','Get 60 auto-taps a second',()=>autoRaw(),60),
 T('cmb1','Rhythm','Reach a x20 tap combo',()=>X_().st.cmb||0,20),T('cmb2','In the zone','Reach a x60 tap combo',()=>X_().st.cmb||0,60),T('cmb3','Combo king','Reach a x150 tap combo',()=>X_().st.cmb||0,150),T('cmb4','Unbroken','Reach a x400 tap combo',()=>X_().st.cmb||0,400));
G='Tapping';add(T('tap7','Hundred million','Tap 100,000,000 times',()=>S.lifeTaps,1e8),T('crit5','Crit machine','Land 1,000,000 crits',()=>ac('crits'),1e6),T('tap0','Hello world','Tap 10 times',()=>S.lifeTaps,10),T('crit0','First crit','Land a crit',()=>ac('crits'),1));
G='Mutations';add(T('mut0','First change','Pick your first mutation',()=>S.lifeMuts,1),T('mut6','Mutation storm','Pick 25,000 mutations',()=>S.lifeMuts,25e3),T('epic4','Epic engine','Pick 5,000 Epic or better cards',()=>ac('epics'),5e3),T('myth4','Mythic engine','Pick 500 Mythic mutations',()=>S.ach.myth,500),
 T('dmut','Fast evolver','Own 25 mutations in one run',()=>S.muts.length,25),T('dmut2','Mutation pile','Own 100 mutations in one run',()=>S.muts.length,100));
G='Card album';add(T('card1','First card','Find a creature card',()=>cardsN(),1),T('card2','Card swapper','Own 10 creature cards',()=>cardsN(),10),T('card3','Card shark','Own 25 creature cards',()=>cardsN(),25),T('card4','Card master','Own 40 creature cards',()=>cardsN(),40),T('card5','Complete album','Own all 50 creature cards',()=>cardsN(),50),
 T('set1','First set','Complete a card set',()=>setsN_(),1),T('set2','Set collector','Complete 3 card sets',()=>setsN_(),3),T('set3','Set hunter','Complete 5 card sets',()=>setsN_(),5),T('set4','Set master','Complete 10 card sets',()=>setsN_(),10),
 T('rar1','Rare finds','Own a Rare card in every era',()=>rarN(2),10),T('rar2','Mythic album','Own a Mythic card in every era',()=>rarN(4),10),T('drop','Card luck','Find 100 creature cards',()=>X_().st.drops||0,100));
G='Missions';add(T('ms1','Errand runner','Finish 10 daily missions',()=>X_().m.done||0,10),T('ms2','Go getter','Finish 50 daily missions',()=>X_().m.done||0,50),T('ms3','Overachiever','Finish 250 daily missions',()=>X_().m.done||0,250),T('ms4','Mission machine','Finish 1,000 daily missions',()=>X_().m.done||0,1000),
 T('ch1','Chest opener','Open 5 daily chests',()=>X_().m.all||0,5),T('ch2','Treasure hunter','Open 30 daily chests',()=>X_().m.all||0,30),T('ch3','Vault keeper','Open 100 daily chests',()=>X_().m.all||0,100),
 T('wk1','Weekly start','Claim 3 weekly prizes',()=>X_().wc.tot||0,3),T('wk2','Weekly regular','Claim 20 weekly prizes',()=>X_().wc.tot||0,20),T('wk3','Weekly legend','Claim 80 weekly prizes',()=>X_().wc.tot||0,80),
 T('ad1','Sponsor friend','Watch 5 reward ads',()=>X_().c.ads||0,5),T('ad2','Super fan','Watch 50 reward ads',()=>X_().c.ads||0,50));
G='Streaks & days';add(T('st1','Two in a row','Reach a 2 day mission streak',()=>bestStreak(),2),T('st2','On a roll','Reach a 5 day mission streak',()=>bestStreak(),5),T('st3','Habit','Reach a 10 day mission streak',()=>bestStreak(),10),T('st4','Devoted','Reach a 30 day mission streak',()=>bestStreak(),30),
 T('day1','Regular','Play on 3 different days',()=>X_().st.days||0,3),T('day2','Week of life','Play on 7 different days',()=>X_().st.days||0,7),T('day3','Month of life','Play on 30 different days',()=>X_().st.days||0,30),T('day4','Century','Play on 100 different days',()=>X_().st.days||0,100),
 T('pt1','One hour in','Play for 1 hour',()=>(X_().st.play||0)/3600,1),T('pt2','Ten hours','Play for 10 hours',()=>(X_().st.play||0)/3600,10),T('pt3','Hundred hours','Play for 100 hours',()=>(X_().st.play||0)/3600,100));
G='Rankings';add(T('rv1','Rival beaten','Beat a rival organism',()=>X_().rv.wins||0,1),T('rv2','Rival slayer','Beat 10 rival organisms',()=>X_().rv.wins||0,10),T('rv3','Nemesis','Beat 50 rival organisms',()=>X_().rv.wins||0,50),
 T('bd1','Top 10%','Earn a weekly ranking badge',()=>badgeN(),1),T('bd2','Regular on the board','Earn 5 weekly ranking badges',()=>badgeN(),5),T('bd3','Top ten','Earn a Top 10 badge',()=>badgeT()>=2?1:0,1),T('bd4','Number one','Be #1 for a week',()=>badgeT()>=3?1:0,1),
 T('score1','Scorer','Reach an evolution score of 3,000',()=>evoScore(),3e3),T('score2','High scorer','Reach an evolution score of 10,000',()=>evoScore(),1e4),T('score3','Elite scorer','Reach an evolution score of 25,000',()=>evoScore(),25e3));
G='Era steps';add(T('stp1','Step by step','Finish 10 era steps',stepsN,10),T('stp2','Half way up','Finish 20 era steps',stepsN,20),T('stp3','Every step','Finish all 40 era steps',stepsN,40),T('star3','Three stars','Earn 3 era stars',()=>stars(),3),T('star7','Seven stars','Earn 7 era stars',()=>stars(),7),
 T('pres4','Thousand lives','Do 1,000 era prestiges',resN,1000),T('ext4','Ever extinct','Go extinct 100 times',()=>S.extinctions,100),T('echo4','Echo ocean','Own 100,000 DNA Echoes',()=>S.echoes,1e5),T('bang5','Big Bang theory','Start 10 Big Bangs',()=>S.bigBangs,10),T('mass2','Fifth extinction','Cause 5 mass extinctions',()=>S.massExt,5));
G='Petri Dish';add(T('mrg0','First merge','Merge a strain',()=>lab().merges,1),T('str0','Level 3 strain','Grow a level 3 strain',()=>lab().best,3),T('str8','Level 60 strain','Grow a level 60 strain',()=>lab().best,60),T('mrg6','Merge billion','Merge 1,000,000 strains',()=>lab().merges,1e6),
 T('gstr4','Gold vein','Find 1,000 golden strains',()=>lab().golds||0,1000),T('cul4','Culture oceans','Make 1Sx Culture in total',()=>lab().culTot,1e21),T('dna3','DNA vault','Collect 100M DNA in total',()=>lab().dnaTot,1e8));
G='Lab rooms';add(T('room1','Lab tour','Open 3 Lab rooms',()=>labRooms(),3),T('room2','Whole lab','Open all 6 Lab rooms',()=>labRooms(),6),
 T('sym7','Full colony','Reach level 5 on all 6 symbionts',()=>Math.min(...['gut','film','tard','plas','mito','slime'].map(k=>(lab().sym||{})[k]||0)),5),T('sym8','Thriving colony','Reach level 20 on all 6 symbionts',()=>Math.min(...['gut','film','tard','plas','mito','slime'].map(k=>(lab().sym||{})[k]||0)),20),
 T('gen5','Master engineer','Reach 300 gene levels',()=>sumO(lab().gen.lv),300),T('dig4','Core sample','Reach layer 500',()=>lab().amb.layer||0,500),T('mg4','Chemical empire','Brew 1B Mutagen',()=>lab().mut.mgTot||0,1e9),T('pod4','Pod blizzard','Land 5,000 seed pods',()=>lab().pan.lands||0,5e3),T('pl4','Planet master','Reach 300 planet levels',()=>sumO(lab().pan.pl),300));
G='Events';add(T('gold0','First gold','Catch a golden cell',()=>S.ach.gold,1),T('vir3','Virus hunter','Pop 2,500 viruses',()=>ac('viruses'),2500),T('pred3','Predator slayer','Fight off 2,500 predators',()=>ac('preds'),2500),T('dis3','Disaster proof','Face 2,500 disasters',()=>ac('disasters'),2500),
 T('rit3','Oracle','Roll 5,000 luck rituals',()=>ac('rituals'),5000),T('rock3','Launch pad','Launch 2,500 rockets',()=>ac('launches'),2500),T('alien3','Galactic ambassador','Answer 2,500 alien calls',()=>ac('contacts'),2500));
G='Collector';add(T('ach250','Hall of legends','Earn 250 achievements',()=>achN(),250),T('ach300','Achievement addict','Earn 300 achievements',()=>achN(),300),T('ach350','Trophy tycoon','Earn 350 achievements',()=>achN(),350),T('ach25','Trophy beginner','Earn 25 achievements',()=>achN(),25));
G='Late game';const symL=k=>(lab().sym||{})[k]||0,S8=['gut','film','tard','plas','mito','slime','rot','dia'];
add(T('bang25','Cosmic gardener','Start 25 Big Bangs',()=>S.bigBangs,25),T('bang50','Eternal universe','Start 50 Big Bangs',()=>S.bigBangs,50),
 T('mass3','Extinction cycle','Cause 10 mass extinctions',()=>S.massExt,10),T('mass4','Deep extinction','Cause 25 mass extinctions',()=>S.massExt,25),
 T('echo5','Echo sea','Own 1,000,000 DNA Echoes',()=>S.echoes,1e6),T('echo6','Echo of everything','Own 10,000,000 DNA Echoes',()=>S.echoes,1e7),
 T('const2','Physicist','Reach 25 constant levels',()=>sumO(S.consts),25),T('const3','Rewrite reality','Reach 50 constant levels',()=>sumO(S.consts),50),
 T('fos3','Fossil mountain','Own 5,000 Fossils',()=>S.fossils,5e3),T('eup','Echo master','Max out every Echo upgrade',()=>ECHO_UP.filter(u=>eLv(u.k)>=u.max).length,ECHO_UP.length),
 T('fast4','Blink of an eye','Finish a run in under 30 minutes',()=>S.bestRun&&S.bestRun<1800?1:0,1),T('eq9b','Cosmic veteran',`${Tr`${EP[9].n} 100 times`}`,()=>S.resets[9],100),
 T('score4','Legend scorer','Reach an evolution score of 50,000',()=>evoScore(),5e4),T('score5','Mythic scorer','Reach an evolution score of 100,000',()=>evoScore(),1e5),
 T('rot1','Wheel animal','Rotifer level 10',()=>symL('rot'),10),T('rot2','Rotifer swarm','Max out Rotifer',()=>symL('rot'),30),
 T('dia1','Glass house','Diatom level 10',()=>symL('dia'),10),T('dia2','Plankton cloud','Max out Diatom',()=>symL('dia'),30),
 T('sym9','Complete ecosystem','Reach level 20 on all 8 symbionts',()=>Math.min(...S8.map(symL)),20),T('pair','Perfect partners','Turn on all 5 symbiont pairs',()=>PAIRS.filter(p=>pairOn(p.k)).length,PAIRS.length),
 T('gen6','Genome complete','Reach 500 gene levels',()=>sumO(lab().gen.lv),500),
 ...[['drip','Leaky faucet'],['echo','Loud echo'],['time','Time keeper']].map(([k,n])=>T('gx_'+k,n,`${Tr`Max out the ${k[0].toUpperCase()+k.slice(1)} gene`}`.replace('Time gene','Clock gene'),()=>(lab().gen.lv||{})[k]||0,25)),
 T('dig5','Mantle','Reach layer 1,000',()=>lab().amb.layer||0,1e3),T('spec5','Curator','Complete 250 fossils',()=>lab().amb.specs||0,250),
 T('fos4','Full museum','Max out every fossil',()=>X.SPEC.filter(f=>X.specLv(f.k)>=f.max).length,X.SPEC.length),T('asc1','Ascended','Ascend a lineage to level 10',()=>Math.max(0,...LINEAGES.map(l=>linLv(l.k))),ASC_LV),T('asc6','Pantheon','Ascend all 6 lineages',()=>LINEAGES.filter(l=>linLv(l.k)>=ASC_LV).length,6),T('lin25','Old bloodline','Get a lineage to level 25',()=>Math.max(0,...LINEAGES.map(l=>linLv(l.k))),25),T('cx10','Field notes','Fill 10 codex pages',()=>cxStats().pages,10),T('cx48','Complete codex','Fill all 48 codex pages',()=>cxStats().pages,48),T('cxrow','Well travelled','Play one lineage in all 8 universe rules',()=>cxStats().rows,1),T('relic1','Relic hunter','Clear a Challenge universe',()=>CHALS.filter(c=>relic(c.relic)).length,1),T('relic5','Reliquary','Earn all 5 Relics',()=>CHALS.filter(c=>relic(c.relic)).length,5),T('press3','Under pressure','Reach a Big Bang with 3 pressures',()=>S.ach.pressMax||0,3),T('press6','Crushing depths','Reach a Big Bang with all 6 pressures',()=>S.ach.pressMax||0,6),T('lstar1','First Star','Ascend a Lab room',()=>X.starsAll(),1),T('lstar10','Lab of stars','Earn 10 Lab room Stars',()=>X.starsAll(),10),T('map1','Cartographer','Place a node on the Multiverse map',()=>(S.map||[]).length,1),T('map3','First cluster','Make a cluster of 3 on the Multiverse map',()=>mapStats().c3,1),T('map6','Supercluster','Make a cluster of 6 on the Multiverse map',()=>mapStats().c6,1),T('sea1','Seasoned','Finish a seasonal event track',()=>S.ach.seasons||0,1),T('sea4','Four seasons','Finish 4 seasonal event tracks',()=>S.ach.seasons||0,4),T('col1','Big Crunch','Collapse a multiverse',()=>S.collapses||0,1),T('col5','Cycle of worlds','Collapse 5 multiverses',()=>S.collapses||0,5),T('seed20','World tree','Grow all 20 Seed nodes',()=>seedsAll(),20),
 T('achall','Completionist','Earn every other achievement',()=>achN(),ACH.length-1));
NEW=0;
const labRooms=()=>{const l=lab();return [l.on,l.gen&&l.gen.on,l.amb&&l.amb.on,l.mut&&l.mut.on,l.pan&&l.pan.on,l.mic].filter(Boolean).length};
export const ACH_PER=.003,ACH_PER2=.001;
export const achN=()=>Object.keys(S.ach.done).length;
export const achNew=()=>{let n=0;for(const a of ACH)if(a.w&&S.ach.done[a.k])n++;return n};
export const achM=()=>(1+ACH_PER*(achN()-achNew())+ACH_PER2*achNew())*starM();
export function checkAch(){const got:any[]=[];if(S.lineage)(S.ach.lins=S.ach.lins||{})[S.lineage]=1;for(const a of ACH){if(S.ach.done[a.k])continue;if(a.v()>=a.goal){S.ach.done[a.k]=1;got.push(a)}}return got}

/* ===== Era steps: 4 per era. Each step pays 2 minutes of that era's income; all 4 give a star (+3% all income, forever) ===== */
export const STEPS=(i:number)=>[
 {k:'b',n:`${Tr`Buy every ${PARTN[i]} once`}`,ok:()=>ERAS[i].every(g=>lv(g)>0),pct:()=>ERAS[i].filter(g=>lv(g)>0).length/ERAS[i].length},
 {k:'l',n:`${Tr`Get one ${PARTN[i]} to level 25`}`,ok:()=>ERAS[i].some(g=>lv(g)>=25),pct:()=>Math.max(...ERAS[i].map(g=>lv(g)))/25},
 {k:'p',n:`${Tr`${EP[i].n} once`}`,ok:()=>S.resets[i]>=1,pct:()=>Math.min(1,S.run[i]/EP[i].base)},
 {k:'g',n:tr('Finish the era goal'),ok:()=>!!S[DONE[i]],pct:()=>0}];
export const STAR_PER=.02;
export const stepDone=(i,k)=>!!(S.ach.steps&&S.ach.steps[i+k]);
export const starOf=i=>STEPS(i).every(st=>stepDone(i,st.k));
export const stars=()=>{let n=0;for(let i=0;i<NE;i++)if(starOf(i))n++;return n};
export const starM=()=>1+STAR_PER*stars();
export function checkSteps(){const got:any[]=[];if(!S.ach.steps)S.ach.steps={};
 for(let i=0;i<S.era;i++)for(const st of STEPS(i)){if(stepDone(i,st.k)||!st.ok())continue;S.ach.steps[i+st.k]=1;const v=INC[i]()*120;if(v>0)gainE(i,v);got.push({i,st,v,star:starOf(i)})}
 return got}

/* ===== Evolution score: one number for the rankings. It only goes up, survives every reset,
   and grows on a log scale so a new player can still climb a weekly board. ===== */
function lifeInit(){const a=S.ach;if(!a.best)a.best=Array(NE).fill(0);while(a.best.length<NE)a.best.push(0);
 if(a.pr==null)a.pr=S.resets.reduce((x,y)=>x+y,0);if(a.ex==null)a.ex=S.extinctions||0;if(a.me==null)a.me=S.massExt||0;if(a.bb==null)a.bb=S.bigBangs||0}
export function evoScore(){lifeInit();const a=S.ach;let sc=0;
 for(let i=0;i<NE;i++){a.best[i]=Math.max(a.best[i]||0,S[TOT[i]]||0);sc+=Math.floor(100*Math.log10(1+a.best[i]))}
 return Math.max(0,Math.floor(sc+300*(a.maxEra-1)+20*a.pr+200*a.ex+1500*a.me+5000*a.bb+5*achN()))}
