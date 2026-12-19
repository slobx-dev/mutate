// Extras: daily missions, creature card album, weekly event, rival organism, lifetime stats, return notifications plan.
// Rules only (no DOM), used by the app (xtraui.ts) and the pacing bot. State lives in S.x (see freshX in core.ts) and
// is kept through every prestige, extinction and Big Bang, and travels with the cloud save.
import {t as tr} from './i18n';
import * as C from './core';
import * as Lb from './lab';
import * as X from './lab2';

const now=()=>C.clock.now();
const x=()=>C.S.x;
/* ---------- days and weeks ---------- */
const dkey=(t=now())=>{const d=new Date(t);return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const dnum=(t=now())=>{const d=new Date(t);return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5)};
const WK0=345600000,WKMS=604800000; // same weeks as the rankings: Monday 00:00 UTC
export const week=(t=now())=>Math.floor((t-WK0)/WKMS);
export const weekLeft=()=>WK0+(week()+1)*WKMS-now();
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const seeded=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
/* how far you are: later players get bigger goals and rewards */
export const scale=()=>Math.min(3.5,1+.25*(C.S.ach.maxEra-1));
const incSec=(sec:number)=>{const v=C.INC.map(f=>f()*sec);v.forEach((a,i)=>{if(a>0)C.gainE(i,a)});return v};

/* ================= daily missions ================= */
export type Kind={k:string,n:string,icon:string,g:[number,number,number],cur:()=>number,ok:()=>boolean,u?:string,rel?:boolean};
const L=()=>C.S.lab;
export const KINDS:Kind[]=[
 {k:'tap',n:tr('Tap'),icon:'target',g:[100,300,700],cur:()=>C.S.lifeTaps,ok:()=>true},
 {k:'mut',n:tr('Pick mutations'),icon:'dna',g:[2,5,10],cur:()=>C.S.lifeMuts,ok:()=>true},
 {k:'gold',n:tr('Catch golden cells'),icon:'star',g:[1,2,4],cur:()=>C.S.ach.gold||0,ok:()=>true},
 {k:'vir',n:tr('Pop viruses'),icon:'shield',g:[2,5,10],cur:()=>C.S.ach.viruses||0,ok:()=>C.S.era==2&&!C.S.done2},
 {k:'merge',n:tr('Merge strains'),icon:'lab',g:[5,12,25],cur:()=>L().merges||0,ok:()=>!!L().on},
 {k:'dna',n:tr('Earn DNA'),icon:'dna',g:[3,10,25],cur:()=>L().dnaTot||0,ok:()=>!!L().on},
 {k:'play',n:tr('Play minutes'),icon:'clock',g:[5,12,25],cur:()=>x().st.play/60,ok:()=>true},
 {k:'ad',n:tr('Watch ads'),icon:'play',g:[1,2,3],cur:()=>x().c.ads||0,ok:()=>true},
 {k:'pr',n:tr('Prestige'),icon:'up',g:[1,1,2],cur:()=>C.S.ach.pr||0,ok:()=>C.S.ach.maxEra>=2},
 {k:'crit',n:tr('Land crits'),icon:'bolt',g:[8,20,45],cur:()=>C.S.ach.crits||0,ok:()=>true},
 {k:'pred',n:tr('Beat predators'),icon:'skull',g:[1,2,4],cur:()=>C.S.ach.preds||0,ok:()=>C.S.era==3&&!C.S.done3},
 {k:'drop',n:tr('Find creature cards'),icon:'star',g:[1,2,4],cur:()=>x().st.drops||0,ok:()=>C.S.lifeMuts>0},
 {k:'era',n:tr('Reach a new era'),icon:'globe',g:[1,1,1],cur:()=>C.S.ach.maxEra,ok:()=>C.S.ach.maxEra<10}];
const scaled=new Set(['tap','merge','dna','crit']);
export const kind=(k:string)=>KINDS.find(a=>a.k==k)!;
export type Mis={k:string,d:number,goal:number,base:number,got:number,r:{t:string,n:number},sw?:number};
export const DAILY_N=8,DIFF=[0,0,0,1,1,1,2,2];
const REW=[['inc','dna','cul'],['dna','cul','boost','inc'],['boost','dna','cul','echo']];
const INCMIN=[3,8,15];
function mkReward(d:number,rng:()=>number){let t=REW[d][Math.floor(rng()*REW[d].length)];
 if(t=='echo'&&!C.S.extinctions)t='boost';if((t=='dna'||t=='cul')&&!L().on)t='inc';
 const sc=scale();
 const n=t=='inc'?INCMIN[d]:t=='dna'?Math.round([2,5,12][d]*sc):t=='cul'?[3,8,16][d]:t=='boost'?[5,10,15][d]:1;
 return {t,n}}
/* short explanations, shown when a mission is tapped */
export const HELP:Record<string,string>={tap:tr('Tap the big cell in the middle.'),mut:tr('Pick a mutation when the evolution bar fills.'),gold:tr('Tap the golden cells that float across the screen.'),
 vir:tr('Viruses are the red spiky things in the Colony era (era 2). Tap one several times to pop it before it steals your Biomass.'),
 pred:tr('Predators are the purple fish in the Creature era (era 3). Tap one several times to eat it before it escapes.'),
 merge:tr('Drag two equal strains onto each other in the Lab dish.'),dna:tr('DNA drops from high-level strains in the Lab.'),play:tr('Keep the game open and play.'),ad:tr('Watch a reward video (optional).'),
 pr:tr('Evolve or reset an era (Bloom, Extinction or Big Bang).'),crit:tr('Tap for a critical hit (a bigger number pops up).'),drop:tr('Creature cards drop when you pick mutations.'),era:tr('Evolve into the next era.')};
const swapBad=()=>{const m=x().m;let ch=false;if(m.day!=dkey())return false;
 const used=new Set<string>(m.list.map((a:Mis)=>a.k)),rng=seeded(hash(m.day+'swap'+(C.S.ach.maxEra|0)+m.list.length));
 m.list.forEach((a:Mis,i:number)=>{const kd=kind(a.k);if(a.got||(kd&&kd.ok())||(kd&&ready(a)))return;
  const d=a.d,pool=KINDS.filter(k=>k.ok()&&!used.has(k.k)&&(k.k!='era'||d==2)&&(k.k!='pr'||d>0));if(!pool.length)return;
  const nk=pool[Math.floor(rng()*pool.length)];used.add(nk.k);
  let goal=nk.g[d];if(scaled.has(nk.k))goal=Math.max(1,Math.round(goal*scale()));
  m.list[i]={k:nk.k,d,goal,base:nk.cur(),got:0,r:a.r};ch=true});return ch};
export function ensureDay(){const a=ensureDay0(),b=swapBad();return a||b}
function ensureDay0(){const m=x().m,k=dkey();
 if(m.day==k&&m.list.length>=DAILY_N)return false;
 if(m.day==k&&m.list.length>=3){ /* saved earlier today with fewer missions: keep them and add the rest */
  const rng=seeded(hash(k+'+'+m.list.length+(C.S.ach.maxEra|0))),used=new Set<string>(m.list.map((a:Mis)=>a.k));
  for(let n=m.list.length;n<DAILY_N;n++){const d=DIFF[n];let pool=KINDS.filter(a=>a.ok()&&!used.has(a.k)&&(a.k!='era'||d==2)&&(a.k!='pr'||d>0));if(!pool.length)pool=KINDS.filter(a=>a.ok()&&a.k!='era'&&a.k!='pr');if(!pool.length)break;
   const kd=pool[Math.floor(rng()*pool.length)];used.add(kd.k);
   let goal=kd.g[d];if(scaled.has(kd.k))goal=Math.max(1,Math.round(goal*scale()));
   m.list.push({k:kd.k,d,goal,base:kd.cur(),got:0,r:mkReward(d,rng)})}
  return true}
 const rng=seeded(hash(k+(C.S.ach.maxEra|0)));const used=new Set<string>(),sc=scale(),list:Mis[]=[];
 for(let n=0;n<DAILY_N;n++){const d=DIFF[n];let pool=KINDS.filter(a=>a.ok()&&!used.has(a.k)&&(a.k!='era'||d==2)&&(a.k!='pr'||d>0));if(!pool.length)pool=KINDS.filter(a=>a.ok()&&a.k!='era'&&a.k!='pr');if(!pool.length)break;
  const kd=pool[Math.floor(rng()*pool.length)];used.add(kd.k);
  let goal=kd.g[d];if(scaled.has(kd.k))goal=Math.max(1,Math.round(goal*sc));
  const base=kd.cur();list.push({k:kd.k,d,goal,base,got:0,r:mkReward(d,rng)})}
 m.day=k;m.list=list;m.chest=0;return true}
/* Vials: swap one open mission of today for another of the same difficulty (once per mission) */
export function swapMission(i:number):boolean{const m=x().m,a=m.list[i];if(!a||a.got||a.sw||ready(a))return false;
 const pool=swapPool(a);if(!pool.length)return false;const d=a.d;
 const nk=pool[Math.floor(Math.random()*pool.length)];let goal=nk.g[d];if(scaled.has(nk.k))goal=Math.max(1,Math.round(goal*scale()));
 m.list[i]={k:nk.k,d,goal,base:nk.cur(),got:0,r:a.r,sw:1};return true}
function swapPool(a:Mis){const used=new Set<string>(x().m.list.map((q:Mis)=>q.k)),d=a.d;return KINDS.filter(k=>k.ok()&&!used.has(k.k)&&(k.k!='era'||d==2)&&(k.k!='pr'||d>0))}
export const canSwap=(a:Mis)=>!a.got&&!a.sw&&!ready(a)&&swapPool(a).length>0;
export const prog=(a:Mis)=>{const kd=kind(a.k);return Math.max(0,Math.min(a.goal,kd.cur()-a.base))};
export const ready=(a:Mis)=>!a.got&&prog(a)>=a.goal;
export const readyN=()=>{ensureDay();return x().m.list.filter(ready).length+(chestReady()?1:0)};
export const chestReady=()=>{const m=x().m;return !m.chest&&m.list.length>=3&&m.list.every(a=>a.got)};
export const streakNow=()=>{const m=x().m;if(!m.last)return 0;return dnum()-m.last<=2?m.streak:0}; // a streak you can still keep (one skipped day)
/* the streak counts the days you claimed at least one reward; one missed day a week is forgiven */
function bumpStreak(){const m=x().m,today=dnum();if(m.last==today)return;const wk=week();
 if(!m.last)m.streak=1;else{const g=today-m.last;
  if(g==1)m.streak++;else if(g==2&&m.skipWk!=wk){m.streak++;m.skipWk=wk}else m.streak=1}
 m.last=today;m.best=Math.max(m.best||0,m.streak||0)}
/* give a reward; mul is 2 when an ad was watched */
export function grant(r:{t:string,n:number},mul=1){const n=r.n*mul,s=C.S;
 if(r.t=='inc')incSec(n*60);
 else if(r.t=='dna'){L().dna+=n;L().dnaTot+=n}
 else if(r.t=='cul'){const c=Math.max(60,Lb.cps()*n*60);L().cul+=c;L().culTot+=c}
 else if(r.t=='boost')C.addBoost(2,n*60000)
 else if(r.t=='echo')C.addEchoes(n);
 return n}
export function claim(i:number,mul=1){ensureDay();const a=x().m.list[i];if(!a||!ready(a))return null;a.got=1;bumpStreak();
 const n=grant(a.r,mul);x().m.done++;return {a,n}}
export const chestReward=()=>{const st=Math.min(7,Math.max(1,x().m.streak||1));return {inc:Math.round(12+st*2),echo:C.S.extinctions?1:0,dna:L().on?Math.round(6*scale()):0}};
export function claimChest(mul=1){if(!chestReady())return null;const r=chestReward(),m=x().m;m.chest=1;m.all++;incSec(r.inc*60*mul);if(r.echo)C.addEchoes(r.echo*mul);if(r.dna){L().dna+=r.dna*mul;L().dnaTot+=r.dna*mul}return r}
/* a mission or chest is waiting (red dot) */
export const missionDot=()=>readyN()>0||weeklyReady();

/* time to local midnight, when new daily missions come */
export const dayLeft=()=>{const d=new Date(now());d.setHours(24,0,0,0);return d.getTime()-now()};

/* ================= weekly challenge =================
   One goal for everybody for the whole week (same on every phone: the week number picks it), three tiers, one prize each.
   Resets on Monday 00:00 UTC with the rankings, so the weekly board is its leaderboard. */
const WKINDS=['tap','mut','gold','vir','merge','dna','crit','drop','play'];
const WTIER=[3,6,10];
export type WC={k:string,goals:number[],cur:number,got:number};
export const WEEKLY_N=6;
export function ensureWeek(){const w=x().wc,wk=week();if(w.wk!=wk||!w.list)w.list=[];w.wk=wk;
 w.list=w.list.filter((a:any)=>{const kd=kind(a.k);return kd&&(kd.ok()||a.got>0||kd.cur()>a.base)}); /* drop mechanics you can no longer play (viruses after era 2) unless already started */
 if(w.list.length>=WEEKLY_N)return false;
 const rng=seeded(hash('wk'+wk)),pool=KINDS.filter(a=>WKINDS.includes(a.k)&&a.ok());
 const order:any[]=[];while(pool.length)order.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
 for(const kd of order){if(w.list.length>=WEEKLY_N)break;if(!w.list.some((a:any)=>a.k==kd.k))w.list.push({k:kd.k,base:kd.cur(),got:0})}
 return true}
export function weekly():WC[]{ensureWeek();return x().wc.list.map((a:any)=>{const kd=kind(a.k),mul=scaled.has(kd.k)?scale():1;
 return {k:a.k,goals:WTIER.map(t=>Math.max(1,Math.round(kd.g[2]*t*mul))),cur:Math.max(0,kd.cur()-a.base),got:a.got}})}
export const WREW=[{t:'inc',n:30},{t:'inc',n:90},{t:'echo',n:1}];
export const wReward=(i:number)=>{const r=WREW[i];return r.t=='echo'&&!C.S.extinctions?(L().on?{t:'dna',n:Math.round(10*scale())}:{t:'boost',n:20}):r};
export const wReady=(c:WC)=>c.got<3&&c.cur>=c.goals[c.got];
export const weeklyReady=()=>weekly().some(wReady);
export const weekTiers=()=>weekly().reduce((a,c)=>a+c.got,0);
export function claimWeekly(j:number,mul=1){const c=weekly()[j];if(!c||!wReady(c))return null;const i=c.got,r=wReward(i);x().wc.list[j].got=i+1;x().wc.tot=(x().wc.tot||0)+1;bumpStreak();grant(r,mul);return {r,n:r.n*mul,i,k:c.k}}

/* ================= card album ================= */
export const CARDS:string[][]=[
 [tr('Blob'),tr('Pseudopod'),tr('Cyst'),tr('Glow amoeba'),tr('First cell')],[tr('Volvox'),tr('Biofilm'),tr('Coral polyp'),tr('Reef giant'),tr('Hive mind')],
 [tr('Worm'),tr('Trilobite'),tr('Jellyfish'),tr('Anglerfish'),tr('Leviathan')],[tr('Salamander'),tr('Dragonfly'),tr('Sabertooth'),tr('Mammoth'),tr('Thunderbird')],
 [tr('Scout'),tr('Hunter'),tr('Healer'),tr('Shaman'),tr('Fire elder')],[tr('Farmer'),tr('Scribe'),tr('Merchant'),tr('Pharaoh'),tr('Oracle')],
 [tr('Miner'),tr('Engineer'),tr('Inventor'),tr('Tycoon'),tr('Automaton')],[tr('Pilot'),tr('Rover'),tr('Satellite'),tr('Colonist'),tr('Starship')],
 [tr('Envoy'),tr('Probe swarm'),tr('Nebula whale'),tr('Star council'),tr('Dyson mind')],[tr('Echo'),tr('Void moth'),tr('Time weaver'),tr('Dimension walker'),tr('The Omniscient')]];
export const CARD_N=CARDS.length*5;
export const has=(e:number,r:number)=>(x().cards[e+'_'+r]||0)>0;
export const ownedN=()=>Object.keys(x().cards).filter(k=>x().cards[k]>0).length;
export const setDone=(e:number)=>[0,1,2,3,4].every(r=>has(e,r));
export const setsN=()=>CARDS.reduce((a,_,e)=>a+(setDone(e)?1:0),0);
export const albumFull=()=>setsN()==CARDS.length;
export const ALB={card:.001,set:.015,full:.1,drop:.3};
export const albumM=()=>1+ALB.card*ownedN()+ALB.set*setsN()+(albumFull()?ALB.full:0);
/* a mutation pick may drop a creature card of the current era, with the same rarity as the mutation */
export function drop(h:{r:number},rng=Math.random){if(rng()>=ALB.drop)return null;const e=Math.min(9,C.S.era-1),r=Math.max(0,Math.min(4,h.r|0)),k=e+'_'+r;
 const fresh=!x().cards[k];x().cards[k]=(x().cards[k]||0)+1;x().st.drops++;
 const full=fresh&&setDone(e)&&!x().sets[e];if(full)x().sets[e]=1;
 return {e,r,fresh,full,name:CARDS[e][r]}}

/* ================= weekly event ================= */
export const EVENTS=[
 {k:'tap',n:tr('Tap storm'),d:tr('Taps x2'),icon:'target',col:'#7cf2c4'},
 {k:'evo',n:tr('Mutation fever'),d:tr('Mutations 30% faster'),icon:'dna',col:'#c88bff'},
 {k:'inc',n:tr('Windfall'),d:tr('All income +10%'),icon:'coin',col:'#ffd166'},
 {k:'cost',n:tr('Bargain week'),d:tr('Parts 8% cheaper'),icon:'bag',col:'#ff9bd2'},
 {k:'gold',n:tr('Golden rush'),d:tr('Golden cells 1.5x as often'),icon:'star',col:'#ffb84d'}];
export const evNow=()=>EVENTS[((week()%EVENTS.length)+EVENTS.length)%EVENTS.length];
const evIs=(k:string)=>evNow().k==k;
C.XH.inc=()=>albumM()*(evIs('inc')?1.1:1);
C.XH.tap=()=>evIs('tap')?2:1;
C.XH.evo=()=>evIs('evo')?1.3:1;
C.XH.cost=()=>evIs('cost')?.92:1;
C.XH.gold=()=>evIs('gold')?1.5:1;
C.XH.tick=dt=>{const s=x().st;s.play+=dt;const k=dkey();if(s.d0!=k){s.d0=k;s.days=(s.days||0)+1}};
/* a pending card drop for the UI to show */
export const drops:any[]=[];
C.XH.onPick=h=>{const d=drop(h);if(d)drops.push(d)};
/* top of last week's rankings: a one-off prize (the badge itself is in cloud.ts) */
export function rankPrize(tier:number){const n=tier==3?6:tier==2?4:2;C.addEchoes(n);incSec(60*60*tier);return n}

/* ================= rival organism ================= */
export const RIV_ADJ=['Shadow','Pale','Hollow','Rapid','Iron','Mossy','Silent','Neon','Ancient','Twin'];
export const RIV_ORG=['Amoeba','Spore','Polyp','Microbe','Blob','Mite','Mold','Plankton'];
export function weekScore(){const a=C.S.ach,sc=C.evoScore(),w=week();if(!a.wk||a.wk.id!=w)a.wk={id:w,base:sc};return Math.max(0,sc-a.wk.base)}
export const RIV={hours:22,coolH:6,min:40,frac:.03};
export function rivalTick(){const r=x().rv,w=week(),t=now();
 if(r.wk!=w&&r.n){r.n='';r.state=0}
 if(r.n&&r.state==0&&weekScore()>=r.goal){r.state=1}
 if(r.n&&r.state==0&&t>r.t1){r.state=3;r.losses++}
 if(!r.n&&t>=(r.cool||0)){const rng=Math.random,base=weekScore(),step=Math.max(RIV.min,Math.round(C.evoScore()*RIV.frac))*(1+Math.min(1,r.wins*.1));
  r.n=`${RIV_ADJ[Math.floor(rng()*10)]} ${RIV_ORG[Math.floor(rng()*8)]}`;r.cc='';r.real=0;r.base=base;r.goal=Math.round(base+step);r.t0=t;r.t1=Math.min(t+RIV.hours*3600e3,t+weekLeft());r.state=0;r.wk=w}}
/* swap in a real player from the weekly board (the one just above you) */
export function realRival(n:string,cc:string,score:number){const r=x().rv;if(!r.n||r.state!=0||r.real)return;const base=weekScore();if(score<=base)return;
 const step=Math.max(RIV.min,Math.round(C.evoScore()*RIV.frac));if(score-base>step*6)return;
 r.n=n;r.cc=cc;r.goal=score;r.real=1;r.base=base;r.t0=now();r.t1=now()+weekLeft()}
/* where the ghost is now (it grows over the whole race) */
export const ghostAt=()=>{const r=x().rv;return r.base+(r.goal-r.base)*Math.max(0,Math.min(1,(now()-r.t0)/Math.max(1,r.t1-r.t0)))};
export function claimRival(){const r=x().rv;if(r.state!=1)return null;r.state=2;r.wins++;r.cool=now()+RIV.coolH*3600e3;r.n='';
 const dna=L().on?Math.round(5*scale()):0;incSec(10*60);if(dna){L().dna+=dna;L().dnaTot+=dna}return {inc:10,dna}}
/* Vials: call the next rival now instead of waiting for the cool-down */
export function rivalNow():boolean{const r=x().rv;if(r.n||now()>=(r.cool||0))return false;r.cool=0;rivalTick();return !!r.n}
export function loseRival(){const r=x().rv;if(r.state==3){r.n='';r.cool=now()+3600e3;r.state=0}}

/* ================= stats ================= */
export function statsList(){const s=C.S,a=s.ach,t=x().st;
 return [
  {k:'clock',n:tr('Time played'),v:t.play,time:1},{k:'globe',n:tr('Days played'),v:t.days||1},{k:'up',n:tr('Best era'),v:a.maxEra,max:10},
  {k:'target',n:tr('Taps'),v:s.lifeTaps},{k:'dna',n:tr('Mutations'),v:s.lifeMuts},{k:'star',n:tr('Golden cells'),v:a.gold||0},
  {k:'trophy',n:tr('Achievements'),v:C.achN(),max:C.ACH.length},{k:'lab',n:tr('Merges'),v:L().merges||0},{k:'skull',n:tr('Extinctions'),v:a.ex||0},
  {k:'bang',n:tr('Big Bangs'),v:a.bb||0},{k:'gift',n:tr('Missions done'),v:x().m.done},{k:'card',n:tr('Cards'),v:ownedN(),max:CARD_N},
  {k:'shield',n:tr('Rival wins'),v:x().rv.wins},{k:'bolt',n:tr('Best tap combo'),v:t.cmb||0}]}

/* ================= return notifications: what to schedule when the app goes to the background ================= */
export type Note={id:number,at:number,title:string,body:string,abs?:1,clk?:1};
/* What to remind about if the player left RIGHT NOW. `at` is a moment from now, except abs=1 (a fixed clock time).
   clk=1 marks the time-critical ones that use the system alarm-clock slot. Rates here are the offline ones, the same
   numbers C.offline uses, so the reminder lands exactly when the game will say the mutation is ready. */
export function plan():Note[]{const out:Note[]=[],t=now();const s=C.S;if(!(s.total>0))return out;
 /* offline earning stops at the same cap the game uses when you come back */
 const h=C.offCapH();
 if(!s.evoReady){const sec=Math.max(0,s.evoNeed-s.evo)/Math.max(1e-9,C.evoRate());if(sec>45&&sec<=h*3600)out.push({id:1,at:t+sec*1000,title:tr('Mutation ready!'),body:tr('Your cells are itching to evolve. Pick a new trait.'),clk:1})}
 {const sec=Lb.fullIn();if(sec>60&&sec<=Math.min(h,12)*3600)out.push({id:2,at:t+sec*1000,title:tr('Petri dish is full'),body:tr('Strains are piling up. Merge them!'),clk:1})}
 out.push({id:3,at:t+h*3600e3,title:tr('Colony at capacity'),body:tr('Your cells stopped earning. Come collect!')});
 {const d=new Date(t);d.setDate(d.getDate()+1);d.setHours(9,0,0,0);if(d.getTime()-t>2*3600e3)out.push({id:4,at:d.getTime(),abs:1,title:tr('New missions'),body:tr('Fresh goals and a bonus chest are waiting.')})}
 /* last-resort check-in if nothing else got through (phone cleaned the app, long break) */
 out.push({id:5,at:t+72*3600e3,title:tr('Your cells miss you'),body:tr('Come back and see what grew while you were away.')});
 return out}
