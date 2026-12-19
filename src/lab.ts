// The Lab: side systems that live outside the eras and survive prestiges.
// Update 1: Petri Dish (merge board, makes Culture) and Microbiome (symbionts, cost Culture and DNA).
// No DOM here. Used by the app (labui.ts) and the pacing bot.
import {t as tr,T as Tr} from './i18n';
import {S,PACE,ruleCul,cmod} from './core';
import * as X from './lab2';
export {freshLab} from './core';

export const LAB={drip:60,slots0:12,prod:.1,prodG:2.5,bestB:1.015,dnaPerMerge:1,off:0,goldP:.01,goldX:3,jackpot:300,codexP:.02,moldT:300,moldTaps:3,mileDna:4};
const L=()=>S.lab;

/* names for strain levels (shown on the board and as "best strain") */
export const STRAIN=['Speck','Coccus','Rod','Comma','Spiral','Chain','Cluster','Star','Ring','Bloom','Crown','Prism','Halo','Nova','Titan','Elder','Primal','Mythic','Eternal','Origin','Vortex','Aurora','Eclipse','Quasar','Pulsar','Nebula','Comet','Zenith','Apex','Sovereign','Phoenix','Leviathan','Colossus','Behemoth','Oracle','Sphinx','Chimera','Hydra','Kraken','Basilisk','Valkyrie','Titanus','Aeon','Cosmos','Infinity','Paragon','Genesis','Omega','Ascendant','Radiant','Sublime','Empyrean','Celestial','Divine','Transcendent','Absolute','Ultimate','Singularity','Apotheosis','Eden','Alpha','Prime','Immortal','Everlasting','Boundless','Supreme','Godspore','Ouroboros','Axiom','Nirvana','Zero Point','Big Bang','Life Itself','The First','Mutate'];
export const strainName=l=>STRAIN[Math.min(l,STRAIN.length)-1]||tr('Mutate');

/* symbionts: recruited once with DNA, then levelled with Culture. Each one powers a system of the main game (the eras), not the dish */
export const SYM=[
 {k:'gut',n:tr('Gut flora'),t:tr('Parts'),ic:'up',d:l=>`${Tr`Era parts ${Math.round((1-partD(l))*100)}% cheaper`}`,rec:0,c:40,g:2.6,max:40},
 {k:'film',n:tr('Biofilm'),t:tr('Golden cells'),ic:'star',d:l=>`${Tr`Golden cells appear ${pct(.05*l)} more often`}`,rec:5,c:150,g:2.8,max:40},
 {k:'tard',n:tr('Tardigrade'),t:tr('Offline'),ic:'clock',d:l=>`${Tr`Offline time limit +${offH(l)}h`}`,rec:15,c:60,g:2.2,max:24},
 {k:'plas',n:tr('Plasmid'),t:tr('Mutations'),ic:'dna',d:l=>`${Tr`Mutations come ${pct(.02*l)} faster`}`,rec:30,c:100,g:2.5,max:50},
 {k:'mito',n:tr('Mitochondria'),t:tr('Income'),ic:'bolt',d:l=>`${Tr`All era income ${pct(.01*l)}`}`,rec:60,c:80,g:1.9,max:999},
 {k:'slime',n:tr('Slime mold'),t:tr('Auto-taps'),ic:'auto',d:l=>`${Tr`+${+(.25*l).toFixed(2)} auto-taps per second`}`,rec:120,c:400,g:2.7,max:40},
 {k:'rot',n:tr('Rotifer'),t:tr('Echoes'),ic:'skull',d:l=>`${Tr`DNA Echoes from extinction ${pct(.03*l)}`}`,rec:400,c:2e5,g:2.6,max:30},
 {k:'dia',n:tr('Diatom'),t:tr('Boosts'),ic:'clock',d:l=>`${Tr`Timed boosts last ${pct(.04*l)} longer`}`,rec:900,c:1e6,g:2.7,max:30}];
const partD=l=>.985**l,offH=l=>+(.5*l).toFixed(1);
/* what the symbionts give the main game (read by core.ts) */
export const symPart=()=>L().mic?partD(symLv('gut')):1;
export const symGold=()=>L().mic?1+.05*symLv('film'):1;
export const symOffH=()=>L().mic?offH(symLv('tard')):0;
export const symEvo=()=>L().mic?1+.02*symLv('plas'):1;
export const symEcho=()=>L().mic&&recruited('rot')?1+.03*symLv('rot'):1;
export const symBoost=()=>L().mic&&recruited('dia')?1+.04*symLv('dia'):1;
export const symAuto=()=>L().mic&&recruited('slime')?.25*symLv('slime')*(pairOn('swarm')?1.25:1):0;
/* symbiont pairs: two symbionts that both reach level 10 unlock a bonus together */
export const PAIRS=[
 {k:'meta',n:tr('Metabolism'),a:'gut',b:'mito',d:tr('All era income +5%'),need:10},
 {k:'swarm',n:tr('Swarm'),a:'film',b:'slime',d:tr('Auto-taps +25%'),need:10},
 {k:'dorm',n:tr('Deep sleep'),a:'tard',b:'plas',d:tr('Offline income +10 points'),need:10},
 {k:'cycle',n:tr('Life cycle'),a:'rot',b:'mito',d:tr('Era prestige points +10%'),need:10},
 {k:'tide',n:tr('Plankton bloom'),a:'dia',b:'film',d:tr('Golden cell rewards +25%'),need:10}];
export const pairOn=k=>{const p=PAIRS.find(x=>x.k==k)!;return !!L().mic&&recruited(p.a)&&recruited(p.b)&&symLv(p.a)>=p.need&&symLv(p.b)>=p.need};
export const pairSleep=()=>pairOn('dorm')?.1:0;
export const pct=v=>'+'+(+(v*100).toFixed(1))+'%';
export const symLv=k=>L().sym[k]||0;
export const recruited=k=>!!L().rec[k]||k=='gut';
export const symCost=s=>s.c*s.g**symLv(s.k);
export function recruit(k){const s=SYM.find(x=>x.k==k);if(!s||recruited(k)||!L().mic||L().dna<s.rec)return false;L().dna-=s.rec;L().rec[k]=1;L().sym[k]=Math.max(1,L().sym[k]||0);return true}
export function levelSym(k){const s=SYM.find(x=>x.k==k);if(!s||!recruited(k)||!L().mic)return false;const l=symLv(k),c=symCost(s);if(l>=s.max||L().cul<c)return false;L().cul-=c;L().sym[k]=l+1;return true}

/* saves from before v0.21: symbionts used to boost the dish. Move those levels into the matching dish upgrades
   (Gut flora -> Warm incubator, Biofilm -> Bigger dish, Tardigrade -> Rich agar, Plasmid -> Strong spores, Slime mold -> Auto pipette)
   and start those symbionts again at level 1 with their new main-game effects. Mitochondria keeps its level. */
export function migrateLab(){const l=L();if(l.mv>=2)return;l.mv=2;const sy=l.sym||{},up=l.up||(l.up={});
 const mv=(from,to,f,max)=>{const n=Math.round((sy[from]||0)*f)-(from=='gut'?1:0);if(n>0)up[to]=Math.min(max,(up[to]||0)+n);if(sy[from])sy[from]=1};
 mv('gut','warm',.67,20);mv('film','dish',1,12);mv('tard','agar',.8,999);mv('plas','seed',1,20);mv('slime','pip',1,10);
 if(l.rec&&l.rec.slime&&!up.pip)up.pip=1;fixBoard()}
/* unlocks: Petri after the first Sporulate, Microbiome once you reach the Colony era */
export function labUnlocks(){const l=L();let n=0;if(LAB.off)return 0;
 if(!l.on&&(S.resets[0]>=1||S.extinctions>0||S.massExt>0||S.bigBangs>0)){l.on=1;n=1;fixBoard();l.board[0]=1}
 if(l.on&&!l.mic&&(S.era>=2||S.extinctions>0)){l.mic=1;l.sym.gut=Math.max(1,l.sym.gut||0);n=2}
 return n}

/* Petri Dish */
/* dish upgrades: paid with Culture, right inside the Petri Dish, open from the start.
   Most of them come in many small levels with gently rising costs, so there is always a cheap next step and none of them maxes out early */
export const DUP=[
 {k:'stir',n:tr('Stirring rod'),d:l=>`${Tr`Each tap on the dish: ${+stirSec(l).toFixed(1)}s closer to the next strain`}`,c:20,g:1.36,max:50},
 {k:'warm',n:tr('Warm incubator'),d:l=>`${Tr`New strains ${'+'+Math.round(3*l)}% faster`}`,c:40,g:1.34,max:50},
 {k:'agar',n:tr('Rich agar'),d:l=>`${Tr`Culture +${25*l}%`}`,c:60,g:1.9,max:999},
 {k:'dish',n:tr('Bigger dish'),d:l=>`${Tr`+${l} slot${l==1?'':'s'}`}`,c:300,g:3.2,max:12},
 {k:'auto',n:tr('Magnetic stirrer'),d:l=>l?`${Tr`Stirs by itself every ${+autoP(l).toFixed(1)}s (1s closer each time)`}`:tr('Stirs the dish by itself'),c:300,g:1.78,max:20},
 {k:'seed',n:tr('Strong spores'),d:l=>`${Tr`${Math.round(2*l)}% of strains arrive one level higher`}`,c:150,g:1.36,max:40},
 {k:'base',n:tr('Starter strain'),d:l=>`${Tr`New strains arrive at Lv ${1+l}`}`,c:2000,g:8,max:30,at:8,g2:3.5},
 {k:'pip',n:tr('Auto pipette'),d:l=>l?`${Tr`Merges a pair by itself every ${Math.round(pipP(l))}s`}`:tr('Merges pairs by itself'),c:800,g:1.69,max:20}];
const autoP=l=>20/l,pipP=l=>120/l;
export const upLv=k=>(L().up&&L().up[k])||0;
/* an upgrade with "at" gets cheaper steps (g2) after that level: Starter strain keeps its old price up to Lv 8, then each level costs 3.5x */
export const upCost=(u:any)=>{const l=upLv(u.k);return u.at?u.c*u.g**Math.min(l,u.at)*u.g2**Math.max(0,l-u.at):u.c*u.g**l};
export function buyUp(k){const u=DUP.find(x=>x.k==k);if(!u||!L().on)return false;const l=upLv(k),c=upCost(u);if(l>=u.max||L().cul<c)return false;L().cul-=c;if(!L().up)L().up={};L().up[k]=l+1;if(k=='dish')fixBoard();if(k=='base')liftLow();return true}
/* strains below the Starter strain level would never find a partner, so they grow up to it */
export function liftLow(){const B=L().board,b=baseLv();let n=0;for(let i=0;i<B.length;i++)if(B[i]&&B[i]<b){B[i]=b;n++}if(b>L().best)L().best=b;return n}
const stirSec=l=>(1+.08*l)*PACE.k; // 4s, +0.32s a level, 20s at level 50
/* tapping the dish speeds up the drip */
export function stir(sec?:number){const l=L();if(!l.on||full()||l.dt>=LAB.drip)return 0;const s=sec??stirSec(upLv('stir'));l.dt=Math.min(LAB.drip,l.dt+s*dripRate());l.stirs=(l.stirs||0)+1;return s}
/* past 12 the dish shows 5 per row, so the count rounds up to fill the last row */
export const slots=()=>{const n=LAB.slots0+upLv('dish');return n>12?Math.ceil(n/5)*5:n};
export function fixBoard(){const l=L(),b=l.board;if(!l.gold)l.gold=[];while(b.length<slots())b.push(0);while(l.gold.length<b.length)l.gold.push(0)}
export const strainCps=l=>l?LAB.prod*LAB.prodG**(l-1):0;
/* Strain codex: every strain level you have ever grown adds +2% Culture */
export const codexN=()=>Math.min(L().best,STRAIN.length);
export const culM=()=>(1+.25*upLv('agar'))*(1+LAB.codexP*codexN())*X.geneCul()*X.panCul()*ruleCul()*cmod('cul')/PACE.k;
/* golden strains make x3 Culture */
export const isGold=i=>!!(L().gold&&L().gold[i]);
export const cps=()=>L().on?L().board.reduce((a,l,i)=>a+strainCps(l)*(isGold(i)?LAB.goldX:1),0)*culM():0;
export const dripRate=()=>(1+.1*(S.era-1))*(1+.03*upLv('warm'))*X.geneDrip()*cmod('drip'); // your era speeds up the drip
export const dripLeft=()=>Math.max(0,(LAB.drip-L().dt)/dripRate());
export const full=()=>L().board.every((x,i)=>x>0||moldAt(i));
export const pairs=()=>{const seen={};for(const x of L().board){if(!x)continue;if(seen[x])return true;seen[x]=1}return false};
export const baseLv=()=>1+upLv('base');
function drop(rng){const b=L().board,e:number[]=[];b.forEach((x,i)=>{if(!x&&!moldAt(i))e.push(i)});if(!e.length)return-1;const i=e[Math.floor(rng()*e.length)];L().drops=(L().drops||0)+1;b[i]=baseLv()+(rng()<.02*upLv('seed')?1:0);fixBoard();L().gold[i]=rng()<LAB.goldP*X.ambGold()?1:0;if(L().gold[i])L().golds=(L().golds||0)+1;if(b[i]>L().best)L().best=b[i];return i}
/* merge strain at a into b (same level), or move it to an empty slot */
/* a golden strain merged with a plain one cashes in: 5 minutes of Culture at once. Two golden ones stay golden */
export let lastJackpot=0,lastMile=0;
export function merge(a,b){const l=L(),B=l.board,G=l.gold||(l.gold=[]);if(a==b||!B[a])return false;
 if(!B[b]){if(moldAt(b))return false;B[b]=B[a];B[a]=0;G[b]=G[a]||0;G[a]=0;return true}
 if(B[a]!=B[b])return false;const ga=G[a]||0,gb=G[b]||0;lastJackpot=0;
 if(ga!=gb){const j=cps()*LAB.jackpot;l.cul+=j;l.culTot+=j;lastJackpot=j}
 const n=B[a]+1;B[b]=n;B[a]=0;G[b]=ga&&gb?1:0;G[a]=0;l.merges++;lastMile=0;if(n>l.best){l.best=n;if(n>=5){lastMile=LAB.mileDna*n;l.dna+=lastMile;l.dnaTot+=lastMile}}const d=LAB.dnaPerMerge*(n-1)*X.panDna();l.dna+=d;l.dnaTot+=d;return n}
/* contamination: now and then mold grows on an empty spot. It blocks that spot until you scrub it (tap it a few times).
   Scrubbing pays 2 minutes of Culture and some DNA */
export const moldAt=i=>!!(L().mold&&L().mold[i]);
export const molds=()=>(L().mold||[]).filter(x=>x>0).length;
function growMold(rng){const l=L(),b=l.board;if(!l.mold)l.mold=[];const e:number[]=[];b.forEach((x,i)=>{if(!x&&!moldAt(i))e.push(i)});if(e.length<2||molds()>=2)return-1;const i=e[Math.floor(rng()*e.length)];l.mold[i]=LAB.moldTaps;return i}
export function scrub(i){const l=L();if(!moldAt(i))return null;l.mold[i]--;if(l.mold[i]>0)return{left:l.mold[i]};const c=Math.max(cps()*120,20),d=Math.max(1,Math.ceil(l.best/2));l.cul+=c;l.culTot+=c;l.dna+=d;l.dnaTot+=d;l.scrubs=(l.scrubs||0)+1;return{left:0,c,d}}
/* sort the dish: biggest strains first (golden flags travel with them), molds stay where they are, empty spots go last */
export function sortDish(){const l=L(),B=l.board,G=l.gold||(l.gold=[]),spots:number[]=[],items:{v:number,g:number}[]=[];
 B.forEach((v,i)=>{if(moldAt(i))return;spots.push(i);if(v)items.push({v,g:G[i]||0})});
 items.sort((a,b)=>b.v-a.v||b.g-a.g);
 spots.forEach((i,k)=>{const it=items[k];B[i]=it?it.v:0;G[i]=it?it.g:0})}
/* merge every pair on the dish, lowest first, then sort. Returns how many merges happened */
export function mergeAll(){let n=0;while(n<500&&autoMerge())n++;if(n)sortDish();return n}
/* lowest pair first */
/* tap a strain to raise it one level, with Culture or an ad. Never above the best strain minus 2, so merging stays the way to the top */
export const upCap=()=>Math.max(baseLv(),L().best-2);
export const strCost=(i:number)=>{const v=L().board[i]||0;return Math.max(30,strainCps(v+1)*culM()*240)};
export const canUp=(i:number)=>{const v=L().board[i]||0;return v>0&&v<upCap()&&!moldAt(i)};
export function upStrain(i:number,free=false){if(!canUp(i))return false;const l=L(),c=strCost(i);if(!free){if(l.cul<c)return false;l.cul-=c}
 l.board[i]++;l.ups=(l.ups||0)+1;if(l.board[i]>l.best)l.best=l.board[i];return true}
export function autoMerge(){const B=L().board;let lo=99,a=-1,b=-1;for(let i=0;i<B.length;i++){if(!B[i]||B[i]>=lo)continue;const j=B.indexOf(B[i],i+1);if(j>=0){lo=B[i];a=i;b=j}}return a>=0?merge(a,b):false}

/* what the Lab gives back to the eras */
export const bestM=()=>L().best>1?LAB.bestB**(L().best-1):1;
export const labM=()=>L().on?bestM()*(1+.01*symLv('mito'))*(pairOn('meta')?1.05:1)*X.panAll():1;

export function labTick(dt,rng=Math.random){const l=L();if(!l.on)return;fixBoard();if(upLv('base'))liftLow();
 l.dt=Math.min(LAB.drip,l.dt+dt*dripRate());if(l.dt>=LAB.drip&&drop(rng)>=0)l.dt=0;
 const c=cps()*dt;l.cul+=c;l.culTot+=c;
 l.mt=(l.mt||0)+dt;if(l.mt>=LAB.moldT*PACE.k){l.mt=0;if(rng()<.6)growMold(rng)}
 X.lab2Tick(dt,rng);
 const au=upLv('auto');if(au){l.as=(l.as||0)+dt;const p=autoP(au);while(l.as>=p){l.as-=p;stir(PACE.k/4)}}
 const sl=upLv('pip');if(sl){l.sl+=dt;const p=pipP(sl);while(l.sl>=p){l.sl-=p;if(!autoMerge()){l.sl=0;break}}}
 /* Auto merge (bought with Vials, can be switched off): every 2 seconds it merges the lowest pair, and a full dish merges every pair at once */
 if(auto.all&&l.amOff!=1){l.am=(l.am||0)+dt;if(full()&&pairs()){mergeAll();l.am=0}else if(l.am>=AM_T){l.am=0;autoMerge()}}}
export const AM_T=2;
/* seconds until the dish is full if nobody touches it (Infinity: never, because Auto merge or the Auto pipette keeps it clear).
   Counts the drip, the Auto stirrer and Mold already on the dish; new Mold can make it fill a little sooner */
export function fullIn(){const l=L();if(!l.on||full()||upLv('pip')||(auto.all&&l.amOff!=1))return Infinity;
 let free=0;l.board.forEach((v:number,i:number)=>{if(!(v>0)&&!moldAt(i))free++});
 const au=upLv('auto'),speed=1+(au?PACE.k/4/autoP(au):0);
 return(dripLeft()+(free-1)*LAB.drip/dripRate())/speed}
export const auto={all:false};
/* offline: the dish keeps dripping and growing, up to 12 hours */
export function labOffline(sec){const l=L();if(!l.on)return 0;const c0=l.culTot,s=Math.min(sec,12*3600),st=5;for(let t=0;t<s;t+=st)labTick(Math.min(st,s-t));return l.culTot-c0}
/* Mass extinction and Big Bang clear the dish (symbionts, Culture, DNA and best strain stay) */
export function clearDish(){const l=L();l.board=[];l.gold=[];l.mold=[];fixBoard();if(l.on)l.board[0]=baseLv();l.dt=0;l.sl=0}
/* something worth a look: the dish is full, or a symbiont can be recruited */
/* the dish needs you only when it is full, a pair can be merged, and no Auto pipette will merge it soon */
export const dishNeedsYou=()=>full()&&pairs()&&!upLv('pip')&&!(auto.all&&L().amOff!=1);
export const labAlert=()=>{const l=L();if(!l.on)return false;if(dishNeedsYou())return true;return !!(l.mic&&SYM.some(s=>!recruited(s.k)&&l.dna>=s.rec))};
