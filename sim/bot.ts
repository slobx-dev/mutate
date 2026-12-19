// Pacing bot: plays the real game rules (src/core.ts) like an engaged player.
// Run: npx tsx sim/bot.ts [tapsPerSec] [catchRate] [seed]
import * as C from '../src/core';
import * as Lb from '../src/lab';
import * as X from '../src/lab2';
import * as XT from '../src/xtra';
import * as fs from 'fs';
import * as UL from '../src/unlock';
if(process.env.NOLAB2)X.L2.off=1;if(process.env.NO2)X.L2.no=process.env.NO2;if(process.env.GENK){for(const kv of process.env.GENK.split(',')){const [k,v]=kv.split('=');(X.PAN as any)[k]=+v}}
if(process.env.NOLAB)Lb.LAB.off=1;if(process.env.LABK){for(const kv of process.env.LABK.split(',')){const [k,v]=kv.split('=');(Lb.LAB as any)[k]=+v}}
const LABEVERY=+(process.env.LABEVERY||120);
function playLab(){C.checkAch();C.checkSteps();if(!C.S.lab.on)return;(C.S.lab.mold||[]).forEach((m,i)=>{while(Lb.moldAt(i))Lb.scrub(i)});while(Lb.autoMerge()){}for(const s of Lb.SYM)Lb.recruit(s.k);for(let n=0;n<30;n++){let b=null,bc=Infinity;for(const u of Lb.DUP){if(Lb.upLv(u.k)>=u.max)continue;const c=Lb.upCost(u);if(c<bc){bc=c;b=u}}if(!b||!Lb.buyUp(b.k))break}for(let n=0;n<50;n++){let best=null,bc=Infinity;for(const s of Lb.SYM){if(!Lb.recruited(s.k)||Lb.symLv(s.k)>=s.max)continue;const c=Lb.symCost(s);if(c<bc){bc=c;best=s}}if(!best||!Lb.levelSym(best.k))break}playLab2()}
/* FIRST=1: when each first-session moment happens on a fresh start (minutes), for the one-thing-at-a-time unlocks */
const firstSeen:Record<string,number>={};
function firstLog(sec:number){const S=C.S,m=(k:string,on:any)=>{if(on&&firstSeen[k]==null){firstSeen[k]=sec/60;console.log('FIRST',k,(sec/60).toFixed(1),'min')}};
 m('mutation1',S.lifeMuts>=1);m('mutation3',S.lifeMuts>=3);m('upgrades12',Object.values(S.lv).reduce((a:any,b:any)=>a+(+b||0),0)>=12);
 m('sporulate1',S.resets[0]>=1);m('lab',S.lab.on);m('era2',S.era>=2);m('era3',S.era>=3);m('era4',S.era>=4);m('era5',S.era>=5);
 for(const u of UL.UNLOCKS)m('unlock_'+u.k,UL.cond(u,S));
 if(env.FIRSTEND&&S.era>=+env.FIRSTEND){console.log('FIRST done');process.exit(0)}}
const HITS=+(process.env.HITS||3);
function cheapest(list,lv,cost,have){let b=null,bc=Infinity;for(const u of list){if(lv(u.k)>=u.max)continue;const c=cost(u);if(c<bc){bc=c;b=u}}return b&&bc<=have?b:null}
function playLab2(){const l=C.S.lab;
 if(l.gen.on){if(l.gen.gt>0&&rng()<catchRate)X.tapGlow(l.gen.glow);X.SEQ.forEach((q,i)=>{X.unlockSeq(i)});for(let n=0;n<40;n++){const g=cheapest(X.GENES,X.genLv,X.geneCost,l.gen.cod||0);if(!g||!X.buyGene(g.k))break}
  for(let n=0;n<60;n++){let bi=-1,bc=Infinity;X.SEQ.forEach((q,i)=>{if(!X.sqLv(i))return;const c=X.sqCost(i)/Math.max(1e-9,X.sqProd(i,X.sqLv(i)+1)-X.sqProd(i));if(c<bc){bc=c;bi=i}});if(bi<0||!X.levelSeq(bi,1))break}}
 if(l.amb.on){for(let h=0;h<HITS*20;h++)X.tapRock(rng);for(let n=0;n<60;n++){let bd=null,bc=Infinity;X.DRILLS.forEach((d,i)=>{if(!X.drOpen(i))return;const c=X.drCost(d)/Math.max(1e-9,X.drDps(d,X.drLv(d.k)+1)-X.drDps(d));if(c<bc){bc=c;bd=d}});if(!bd||!X.buyDrill(bd.k,1))break}}
 if(l.mut.on){for(let k=0;k<20;k++){const t=cheapest(X.SERUM,X.serLv,X.serCost,l.mut.mg);if(!t||!X.buySerum(t.k))break}
  for(let n=0;n<60;n++){let bv=null,bc=Infinity;X.VATS.forEach((v,i)=>{if(!X.vatOpen(i))return;const lv=X.vatLv(v.k);const gain=(X.vatYield(v,lv+1)/X.vatTime(v,lv+1))-(lv?X.vatYield(v)/X.vatTime(v):0);const c=X.vatCost(v)/Math.max(1e-9,gain);if(c<bc){bc=c;bv=v}});if(!bv||!X.buyVat(bv.k,1))break}}
 if(l.pan.on){if(X.cometOn()&&rng()<catchRate)X.catchComet(rng);X.buyBay();X.buyAuto();while(X.podsOut()<X.bays()){const pl=X.PLANETS.filter(p=>X.plLv(p.k)<p.max).sort((a,b)=>X.plLv(a.k)*a.t-X.plLv(b.k)*b.t||a.t-b.t)[0];if(!pl)break;if(!X.launchPod(pl.k))break}}}
const env=process.env;if(env.CMB!=null)C.COMBO.max=+env.CMB;if(env.PACEE){const a=env.PACEE.split(',').map(Number);a.forEach((v,i)=>C.PACE.e[i]=v);for(let i=a.length;i<10;i++)C.PACE.e[i]=a[a.length-1]}if(env.MX)C.MILE.x=+env.MX;if(env.CREW)C.CREW.x=+env.CREW;if(env.NOP)C.EP.forEach(e=>e.base=1e300);if(env.BASE){const b=env.BASE.split(',').map(Number);C.EP.forEach((e,i)=>e.base=b[i])}if(env.G){const g=env.G.split(',').map(Number);C.GOALS.g2=g[0];C.GOALS.g3=g[1];if(g[2])C.GOALS.divM=g[2]}if(env.B4){const b=env.B4.split(',').map(Number);C.GOALS.bioB=b[0];C.GOALS.bioM=b[1]}if(env.LATE){for(const kv of env.LATE.split(',')){const [k,v]=kv.split('=');(C.LATE as any)[k]=+v}}if(env.TC){for(const kv of env.TC.split(",")){const [k,v]=kv.split("=");C.TECH.find(t=>t.k==k).c=+v}}if(env.TF)C.TECH.forEach(t=>t.c*=+env.TF);if(env.PER)C.EP.forEach(e=>e.per=+env.PER);
const tps=+(process.argv[2]||3),catchRate=+(process.argv[3]||.7);
let seed=+(process.argv[4]||1);const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// the game code also rolls Math.random (Lab ticks): seed it too, so the same seed always gives the same run
let seed2=seed*7919+13;Math.random=()=>{seed2=(seed2*48271)%2147483647;return seed2/2147483647};
let t=0;C.clock.now=()=>t*1000;
function bestBuy(list){let best=null,bc=Infinity;const i=C.S.era-1;const base=C.INC[i]();for(const g of list){const prev=C.unlockedFor(list,list.indexOf(g));if(!prev)continue;const c=C.costN(g,1);if(c>C.S[g.cur])continue;C.S.lv[g.id]=C.lv(g)+1;const gain=C.INC[i]()-base;C.S.lv[g.id]=C.lv(g)-1;const r=c/Math.max(1e-9,gain);if(r<bc){bc=r;best=g}}return best}
/* number guard: every value in a run must stay under NUM_MAX (plan: under about 1e80, fail at 1e100) */
const NUM_MAX=+(env.NUMMAX||1e100);export const numPeak={v:0,at:''};
function walk(o,path,seen=new Set()){if(o==null||typeof o!='object'||seen.has(o))return;seen.add(o);for(const k in o){const v=o[k],p=path+'.'+k;if(typeof v=='number'){if(!isFinite(v)||Math.abs(v)>numPeak.v){numPeak.v=isFinite(v)?Math.abs(v):Infinity;numPeak.at=p}}else walk(v,p,seen)}}
export function guard(label){walk(C.S,'S');C.INC.forEach((f,i)=>{const v=f();if(!isFinite(v)||v>numPeak.v){numPeak.v=isFinite(v)?v:Infinity;numPeak.at='INC['+i+']'}});
 if(!(numPeak.v<NUM_MAX)){console.log(label,'NUMBER GUARD FAIL',numPeak.at,numPeak.v);process.exit(1)}}
export function play(label,maxH=+(env.MAXH||12),ext=0,t0=0){let exts=0,segStart=t0;const S0=C.S;const log:any[]=[];let nextGold=60,nextVir=60,nextPred=60,lastEra=1,eraStart=t0;const stats={cards:0,resets:Array(10).fill(0)};let nextDis=120,nextCon=120;const NAMES=C.ERA_NAME;
 for(t=t0;t<t0+maxH*3600;t++){const S=C.S;
  for(let i=0;i<tps;i++)C.tap(rng);
  for(let j=0;j<3;j++){const u=C.TU[j],i=S.era-1;if(u.c(i,S[u.k][i])<S[C.CUR[i]]*.05)C.buyTap(j)}
  C.tick(1);if(env.XDAY&&t>0&&t%10800==0){XT.ensureDay();XT.grant({t:'inc',n:3+8+15},1);XT.grant({t:'inc',n:20},1)}if(env.U2){const n=X.lab2Unlocks();}if(C.S.lab.pan.on&&!(globalThis as any).pl){(globalThis as any).pl=1;console.log(label,'pan unlock t',(t/60).toFixed(0),'cul',C.fmt(C.S.lab.cul),'cps',C.fmt(Lb.cps()))}if(C.S.lab.gen.on&&!(globalThis as any).gl){(globalThis as any).gl=1;console.log(label,'gen unlock t',(t/60).toFixed(0),'dna',C.fmt(C.S.lab.dna))}if(t%2==0)C.autoBuy();if(t%LABEVERY==0)playLab();if(env.LABLOG&&t%600==0&&C.S.lab.on){const l=C.S.lab;const n=l.board.filter(x=>x).length;(globalThis as any).fullN=((globalThis as any).fullN||0);console.log('LAB',(t/60|0)+'m','era',C.S.era,'best',l.best,'board',n+'/'+l.board.length,'drops',l.drops||0,'merges',l.merges,'cps',C.fmt(Lb.cps()),'cul',C.fmt(l.cul),'up',JSON.stringify(l.up),'full%',(((globalThis as any).fullT||0)/6).toFixed(0));(globalThis as any).fullT=0}if(C.S.lab.on&&Lb.full())(globalThis as any).fullT=((globalThis as any).fullT||0)+1;if(env.L2LOG&&t%3600==0&&C.S.lab.on){const l=C.S.lab;console.log('L2',label,(t/60|0)+'m','era',C.S.era,'best',l.best,'base',(l.up||{}).base||0,'sym',JSON.stringify(l.sym),'gen',JSON.stringify(l.gen.lv),'sq',JSON.stringify(l.gen.sq||{}),'cod',C.fmt(l.gen.cod||0),'amb',l.amb.layer,JSON.stringify(l.amb.spec),JSON.stringify(l.amb.dr||{}),'amber',C.fmt(l.amb.amber||0))}if(env.EXTLOG&&t%600==0&&C.S.done3)console.log('EXT',(t/60|0)+'m','era',C.S.era,'gain',C.echoGain(),'owned',C.S.echoes,'worth',C.extinctWorth());
  if(ext&&exts<ext&&t%60==0&&C.extinctWorth()){const g=C.extinct();exts++;if(env.SLOG)console.log(label,'extinct',exts,'at',(t/60).toFixed(0),'min echoes +',g);spendEchoes();log.length=0;eraStart=t;stats.cards=0;segStart=t;continue}
  // era goals and transitions
  if(S.era==1&&S.cells>=C.GOAL){log.push(['Amoeba',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(2);eraStart=t;stats.cards=0}
  if(S.era==2&&C.goal2()){log.push(['Colony',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(3);eraStart=t;stats.cards=0}
  if(S.era==3&&C.goal3()){log.push(['Creature',(t-eraStart)/60,stats.cards,[...S.pts]]);if(env.STOP3)break;C.toEra(4);eraStart=t;stats.cards=0}
  if(S.era==4){while(C.settle()){}if(S.done4){log.push(['Species',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(5);eraStart=t;stats.cards=0}}
  if(S.era==5){for(const tc of C.TECH)if(C.buyTech(tc.k)&&env.TL)console.log("tech",tc.k,((t-eraStart)/60).toFixed(1),"min kps",C.fmt(C.kps()));if(S.done5){log.push(['Tribe',(t-eraStart)/60,stats.cards,[...S.pts]]);if(env.STOP5)break;C.toEra(6);eraStart=t;stats.cards=0}}
  if(t%600==0)guard(label);
  if(C.ritualOn()&&C.ritualLeft()==0)C.ritual(rng);
  if(S.era==6){if(!S.path)C.choosePath(env.PATH||'sci');while(C.buildWonder()){}if(S.done6){log.push(['Civ',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(7);eraStart=t;stats.cards=0;if(env.SNAP)fs.writeFileSync(env.SNAP+'_'+label.split(' ')[0]+'.json',JSON.stringify({S:C.S,seed,seed2,t}))}}
  if(S.era==7){for(const m of C.MODS)C.buyMod(m.k);while(C.buildAI()){}if(S.done7){log.push(['Industry',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(8);eraStart=t;stats.cards=0}}
  if(S.era==8){while(C.launch(rng)){}if(S.done8){log.push(['Space',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(9);eraStart=t;stats.cards=0}}
  if(S.era==9){if(t>=nextCon){nextCon=t+125;if(rng()<catchRate)C.contact(S.inf>=C.allyCost()?'ally':'trade',rng)}if(S.done9){log.push(['Galactic',(t-eraStart)/60,stats.cards,[...S.pts]]);C.toEra(10);eraStart=t;stats.cards=0}}
  if(S.era==10){while(C.buildCosmic()){}if(C.era10Done()){log.push(['Cosmic',(t-eraStart)/60,stats.cards,[...S.pts]]);break}}
  if(env.LOG&&S.era==4&&t%20==0)console.log('D',S.evoNeed,S.evo.toFixed(0),C.autoN(),S.tapM4,C.tapPow(3),C.autoN(),C.fmt(C.pps()),C.ERAS[3].map(g=>C.lv(g)+'x'+(S.gm[g.id]||1)).join(' '),C.fmt(S.pop));
  if(env.LOG9&&S.era==9&&t%30==0)console.log('G',t,S.evoNeed,S.evo.toFixed(1),S.evoReady,C.evoRate().toFixed(2),C.autoN(),S.allies,C.fmt(S.inf),C.fmt(C.incNow()));
  if(env.LOG&&S.era==5&&t-eraStart<40&&t%4==0)console.log('E',t-eraStart,C.fmt(S.kno),C.fmt(C.kps()),C.fmt(C.tapNow()),C.autoN(),C.ERAS[4].map(g=>C.lv(g)).join(' '),C.conn.popToKno().toFixed(2),C.techK());
  if(env.LOG&&S.era>=3&&t%60==0)console.log(t/60|0,S.era,C.fmt(C.incNow()),C.fmt(C.tapNow()*tps),"bio",S.biome,"conn",C.conn.engToPop().toFixed(2),C.fmt(S.glob3),C.fmt(S.glob4),C.fmt(S.glob5),C.fmt(C.ptsM(S.era-1)),C.ERAS[S.era-1].map(g=>C.lv(g)).join(' '));
  if(S.era==4&&t>=nextDis){nextDis=t+150;if(rng()<catchRate)C.disaster('hide',rng)}
  // spending: divide first in era 1, then generators greedily
  if(S.era==1)while(C.divide()){}
  else if(C.S.nut>=C.divCost()*1)C.divide();
  for(let n=0;n<200;n++){const g=bestBuy(C.ERAS[S.era-1]);if(!g)break;C.buy(g,1)}
  if(env.FIRST&&t%5==0)firstLog(t-t0);
  // cards
  if(S.evoReady){const h=C.deal(rng);h.sort((a,b)=>b.v-a.v);C.pick(h[0]);stats.cards++}
  // events
  if(t>=nextGold){nextGold=t+90/C.goldF();if(rng()<catchRate)C.goldReward(rng)}
  if(S.era==2&&!S.done2&&t>=nextVir){nextVir=t+97;if(rng()<catchRate)C.virusKill();else C.virusEscape()}
  if(S.era==3&&!S.done3&&t>=nextPred){nextPred=t+115;if(rng()<catchRate)C.predKill()}
  // era prestige when it at least doubles that era's boost (checked every 10s)
  if(t%10==0)for(let i=0;i<S.era;i++){const g=C.ptsGain(i);const cur=C.ptsM(i),nxt=1+C.EP[i].per*(S.pts[i]+g);if(g>=1&&nxt/cur>=2&&C.canPrestige(i)){C.prestige(i);stats.resets[i]++}}
 }
 guard(label);console.log(label,'number peak',numPeak.v.toExponential(2),'at',numPeak.at);
 log.forEach(l=>console.log(label,l[0].padEnd(9),l[1].toFixed(1)+' min','cards',l[2],'pts',l[3].join('/')));if(ext)console.log(label,'last segment',((t-segStart)/60).toFixed(1),'min after',exts,'extinctions');
 console.log(label,'lab best',C.S.lab.best,'mito',Lb.symLv('mito'),'labM',Lb.labM().toFixed(2),'dna',Math.round(C.S.lab.dna),'sym',JSON.stringify(C.S.lab.sym));console.log(label,'lab2 gen',JSON.stringify(C.S.lab.gen.lv),'dna',Math.round(C.S.lab.dna),'amb',JSON.stringify(C.S.lab.amb.spec),'layer',C.S.lab.amb.layer,'amber',Math.round(C.S.lab.amb.amber),JSON.stringify(C.S.lab.amb.dr),'sq',JSON.stringify(C.S.lab.gen.sq),'vat',JSON.stringify(C.S.lab.mut.vat),'mut',Math.round(C.S.lab.mut.mgTot),JSON.stringify(C.S.lab.mut.ser),'pan',JSON.stringify(C.S.lab.pan.pl),'sent',C.S.lab.pan.sent,'cul',C.fmt(C.S.lab.cul),'podc',C.fmt(X.podCost()));console.log(label,'resets',stats.resets.join('/'),'total',(t/60).toFixed(1),'min','echoes',C.echoGain(),'fossils',C.fossilGain(),'cpts',C.cptsGain(),'ach',C.achN());}
function spendEchoes(){const S=C.S;if(C.needLineage())S.lineage='pred';for(let n=0;n<20;n++){const tr=C.TREE.filter(x=>!S.tree[x.k]).sort((a,b)=>a.c-b.c)[0];if(!tr||!C.buyTree(tr.k))break}
 for(let n=0;n<60;n++){let b=null,bc=Infinity;for(const u of C.ECHO_UP){if(C.eLv(u.k)>=u.max)continue;const c=C.eUpCost(u);if(c<bc){bc=c;b=u}}if(!b||!C.buyEchoUp(b.k))break}}
if(env.FROM){const d=JSON.parse(fs.readFileSync(env.FROM,'utf8'));C.load(d.S);seed=d.seed;seed2=d.seed2;play('rep',+(env.MAXH||6),0,d.t);process.exit(0)}
/* CAMPAIGN=1 BB=10: play universe after universe. Each universe: BANG_MASS runs to Cosmic mind ending in a Mass extinction,
   then a final run to Cosmic mind, DEPTH Beyond eras where open, Big Bang, a universe rule (RULE forces one), constants and Dark Matter. */
function spendDM(){for(let n=0;n<500;n++){const u=C.DM_UP.slice().sort((a,b)=>C.dmCost(a.k)-C.dmCost(b.k))[0];if(!C.buyDM(u.k))break}}
function spendConsts(){for(let n=0;n<200;n++){const c=C.CONSTS.filter(x=>(C.S.consts[x.k]||0)<x.max).sort((a,b)=>a.c(C.S.consts[a.k]||0)-b.c(C.S.consts[b.k]||0))[0];if(!c||!C.buyConst(c.k))break}}
function buyFossils(){for(let n=0;n<40;n++){const fo=C.FOSSILS.filter(x=>(C.S.fshop[x.k]||0)<(x.k=='fEcho'?4:1)).sort((a,b)=>a.c-b.c)[0];if(!fo||!C.buyFossil(fo.k))break}}
if(env.CAMPAIGN){const ext=+(env.EXTN||3),N=+(env.BB||10),DEPTH=+(env.DEPTH||2),cap=+(env.CAPH||40);C.reset();let T=0;const sum:any[]=[];
 const seg=(l)=>{const a=t;play(l,cap,ext,t);T=t;spendDM();return (t-a)/3600};
 /* SNAPU1=file saves the state right after universe 1's Big Bang; FROMU=file starts there (RESEED=n picks another dice roll for the rest),
    so several rules and seeds can be compared from exactly the same start without replaying universe 1 */
 let u1=1;const after=(u:number)=>{const R=env.RULE_FROM&&u+1<+env.RULE_FROM?'none':env.RULE;
  if(C.needRule()){if(R=='none')C.S.ruleOffer=[];else{if(R)C.S.ruleOffer=[R];C.pickRule(C.S.ruleOffer[0])}}
  spendConsts();spendDM()};
 if(env.FROMU){const d=JSON.parse(fs.readFileSync(env.FROMU,'utf8'));C.load(d.S);T=d.T;t=d.t;u1=2;if(env.RESEED){seed=+env.RESEED*104729%2147483647||1;seed2=seed*7919+13}after(1)}
 for(let u=u1;u<=N;u++){const u0=T;let parts:string[]=[];
  for(let m=0;m<C.BANG_MASS;m++){const h=seg(`u${u} m${m+1}`);const f=C.massExtinct();buyFossils();C.S.lineage='';parts.push(`m${m+1} ${h.toFixed(1)}h f${f}`)}
  const h=seg(`u${u} last`);parts.push(`last ${h.toFixed(1)}h`);
  if(!C.era10Done()){console.log('CAMP u'+u+' stuck before Cosmic mind after',((T-u0)/3600).toFixed(1),'h');break}
  for(let d=0;d<DEPTH&&C.canDeeper();d++){C.goDeeper();const hd=seg(`u${u} deep${d+1}`);parts.push(`deep${d+1} ${hd.toFixed(1)}h`);if(!C.era10Done())break}
  const dep=C.S.depth||0,g=C.bigBang();const rule=C.S.rule;
  const uh=(T-u0)/3600;sum.push([u,uh,g,rule,dep]);
  console.log(`CAMP u${u} ${uh.toFixed(1)}h total ${(T/3600).toFixed(1)}h rule ${rule||'-'} depth ${dep} cpts +${g} light ${C.S.consts.light||0} dm ${Math.round(C.S.dm||0)} dmLv ${JSON.stringify(C.S.dmLv||{})} | ${parts.join(', ')} | peak ${numPeak.v.toExponential(2)}`);
  if(env.SNAPU1&&u==1){fs.writeFileSync(env.SNAPU1,JSON.stringify({S:C.S,T,t}));console.log('CAMP saved',env.SNAPU1);process.exit(0)}
  /* RULE_FROM=3: universes before 3 get no rule, so a rule's universe starts from the same state as the no-rule run */
  after(u)}
 console.log('CAMP done',sum.map(x=>x[1].toFixed(1)).join(' '),'h');process.exit(0)}
if(env.STAGES){const ext=+(env.EXTN||3);C.reset();play('s1 first',12);
 C.reset();play('s2 ext',40,ext);
 const f=C.massExtinct();console.log('s3 fossils',f);for(let n=0;n<20;n++){const fo=C.FOSSILS.filter(x=>(C.S.fshop[x.k]||0)<(x.k=='fEcho'?4:1)).sort((a,b)=>a.c-b.c)[0];if(!fo||!C.buyFossil(fo.k))break}console.log('s3 fshop',JSON.stringify(C.S.fshop));C.S.lineage='';
 play('s3 mass',40,ext);
 if(env.S4){const f2=C.massExtinct();console.log('s4 fossils',f2,'massExt',C.S.massExt);for(let n=0;n<40;n++){const fo=C.FOSSILS.filter(x=>(C.S.fshop[x.k]||0)<(x.k=='fEcho'?4:1)).sort((a,b)=>a.c-b.c)[0];if(!fo||!C.buyFossil(fo.k))break}console.log('s4 fshop',JSON.stringify(C.S.fshop));C.S.lineage='';play('s4 mass2',40,ext)}
 process.exit(0)}
C.reset();play(`run1 tps${tps}`);if(env.DUMP){(await import('fs')).writeFileSync(env.DUMP,JSON.stringify(C.S))}
if(process.argv[5]=='2'){const g=C.extinct();C.buyTree('head');C.buyTree('fast');C.S.lineage='pred';console.log('echoes',g);play('run2')}
