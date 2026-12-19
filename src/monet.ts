// Ads and Google Play purchases. On a phone it uses AdMob and Google Play Billing.
// In the browser it runs in test mode: fake ads and free test purchases.
import {t as tr,T as Tr} from './i18n';
import {Capacitor} from '@capacitor/core';
import {AdMob,AdmobConsentStatus,RewardAdPluginEvents} from '@capacitor-community/admob';
import {NativePurchases,PURCHASE_TYPE} from '@capgo/native-purchases';
import * as C from './core';

export const NATIVE=Capacitor.isNativePlatform();
/* Real AdMob rewarded unit for Mutate. Test builds still show Google test ads (isTesting),
   so we never click our own real ads. Only a release build (VITE_RELEASE=1) shows real ads. */
export const AD_UNIT='ca-app-pub-6023063381636762/2868127799';
export const AD_TESTING=(import.meta as any).env?.VITE_RELEASE!=='1';
export const ADS_PER_DAY=Infinity; // no daily limit
export const AD_BOOST_H=.25,AD_BOOST_MAX_H=2,WARP_H=4;

export type Product={id:string,n:string,d:string,test:string,cons?:number,skin?:string,grants?:string[],tag?:string,vials?:number,pass?:number};
/* Product IDs must match the in-app products made in the Play Console (Monetize > Products > In-app products).
   cons: consumable, the number of time warps it gives. grants: a bundle unlocks these items too. */
export const PRODUCTS:Product[]=[
 {id:'mutate_pro',n:tr('Pro bundle'),d:tr('Supporter + Lucky + Offline'),test:'€7.99',grants:['mutate_supporter','mutate_lucky','mutate_offline'],tag:tr('Best value')},
 {id:'mutate_supporter',n:tr('Supporter pack'),d:'x2 income · no ads needed',test:'€4.99',tag:tr('Popular')},
 {id:'mutate_lucky',n:tr('Lucky DNA'),d:tr('Epic & Mythic x2 as likely'),test:'€2.99'},
 {id:'mutate_offline',n:tr('Offline pro'),d:'100% offline income · 24h',test:'€2.99'},
 {id:'mutate_auto',n:tr('Auto-tapper'),d:tr('+10 taps/sec in every era'),test:'€2.99'},
 {id:'mutate_starter',n:tr('Starter pack'),d:'3 Time warps + Golden skin',test:'€1.99'},
 {id:'mutate_warp3',n:'3 Time warps',d:'4h of income each',test:'€0.99',cons:3},
 {id:'mutate_warp10',n:'10 Time warps',d:'4h each · save 25%',test:'€2.49',cons:10},
 {id:'mutate_vials_150',n:'150 Vials',d:tr('A handful'),test:'€0.99',vials:150},
 {id:'mutate_vials_800',n:'800 Vials',d:tr('+7% extra'),test:'€4.99',vials:800},
 {id:'mutate_vials_1700',n:'1,700 Vials',d:tr('+13% extra'),test:'€9.99',vials:1700,tag:tr('Popular')},
 {id:'mutate_vials_3600',n:'3,600 Vials',d:tr('+20% extra'),test:'€19.99',vials:3600,tag:tr('Best value')},
 {id:'mutate_season_pass',n:tr('Season pass'),d:tr('A second reward track for the season running now'),test:'€3.99',pass:1},
 {id:'skin_neon',n:tr('Neon skin'),d:tr('Looks only'),test:'€0.99',skin:'neon'},
 {id:'skin_void',n:tr('Void skin'),d:tr('Looks only'),test:'€0.99',skin:'void'},
 {id:'skin_lava',n:tr('Lava skin'),d:tr('Looks only'),test:'€0.99',skin:'lava'},
 {id:'skin_frost',n:tr('Frost skin'),d:tr('Looks only'),test:'€0.99',skin:'frost'},
 {id:'skin_toxic',n:tr('Toxic skin'),d:tr('Looks only'),test:'€0.99',skin:'toxic'},
 {id:'skin_prism',n:tr('Prism skin'),d:tr('Shifts through every colour'),test:'€1.99',skin:'prism'}];
/* skins: paid ones come from a product; earned ones (ok) unlock by playing and stay unlocked */
const S_=()=>C.S;
export const SKINS:any={
 moss:{n:tr('Moss'),f:'hue-rotate(-50deg) saturate(1.3)',req:tr('Reach the Colony era'),ok:()=>S_().ach.maxEra>=2},
 ember:{n:tr('Ember'),f:'hue-rotate(-140deg) saturate(1.8)',req:tr('Reach the Creature era'),ok:()=>S_().ach.maxEra>=3},
 ocean:{n:tr('Ocean'),f:'hue-rotate(40deg) saturate(1.5)',req:tr('Reach the Species era'),ok:()=>S_().ach.maxEra>=4},
 petri:{n:tr('Petri'),f:'hue-rotate(-100deg) saturate(1.2)',req:tr('Grow a level 11 strain'),ok:()=>(S_().lab.best||0)>=11},
 fossil:{n:tr('Fossil'),f:'sepia(.9) saturate(.8) brightness(.9)',req:tr('Complete a fossil in the Amber Dig'),ok:()=>(S_().lab.amb.specs||0)>=1},
 royal:{n:tr('Royal'),f:'hue-rotate(100deg) saturate(1.6)',req:tr('Reach the Civilization era'),ok:()=>S_().ach.maxEra>=6},
 chrome:{n:tr('Chrome'),f:'grayscale(1) brightness(1.3) contrast(1.2)',req:tr('Reach the Industry era'),ok:()=>S_().ach.maxEra>=7},
 trophy:{n:tr('Rose gold'),f:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.2) contrast(1.1)',req:tr('Earn 100 achievements'),ok:()=>Object.keys(S_().ach.done).length>=100},
 nebula:{n:tr('Nebula'),f:'hue-rotate(120deg) saturate(2.5) brightness(1.15)',req:tr('Reach the Galactic era'),ok:()=>S_().ach.maxEra>=9},
 cosmic:{n:tr('Cosmic'),f:'invert(1) hue-rotate(180deg) saturate(2)',req:tr('Start a Big Bang'),ok:()=>(S_().bigBangs||0)>=1},
 gold:{n:tr('Golden'),f:'sepia(1) saturate(3.5) hue-rotate(-12deg) brightness(1.05)',pay:'mutate_starter'},
 neon:{n:tr('Neon'),f:'hue-rotate(150deg) saturate(2.2) brightness(1.1)',pay:'skin_neon'},
 void:{n:tr('Void'),f:'invert(.88) hue-rotate(200deg) saturate(1.4)',pay:'skin_void'},
 lava:{n:tr('Lava'),f:'hue-rotate(-160deg) saturate(3) contrast(1.3)',pay:'skin_lava'},
 frost:{n:tr('Frost'),f:'hue-rotate(20deg) saturate(.5) brightness(1.4)',pay:'skin_frost'},
 toxic:{n:tr('Toxic'),f:'hue-rotate(-80deg) saturate(3) brightness(1.2)',pay:'skin_toxic'},
 prism:{n:tr('Prism'),f:'saturate(1.6)',anim:1,pay:'skin_prism'},
 glacier:{n:tr('Glacier'),f:'hue-rotate(10deg) saturate(.7) brightness(1.5) contrast(1.1)',req:tr('Ice age event reward'),ok:()=>!!((S_().x||{}).seaSkins||{}).glacier},
 blossom:{n:tr('Blossom'),f:'hue-rotate(-70deg) saturate(1.8) brightness(1.25)',req:tr('Bloom event reward'),ok:()=>!!((S_().x||{}).seaSkins||{}).blossom},
 solar:{n:tr('Solar'),f:'sepia(.6) saturate(4) hue-rotate(-20deg) brightness(1.3)',req:tr('Solar flare event reward'),ok:()=>!!((S_().x||{}).seaSkins||{}).solar},
 harvest:{n:tr('Harvest'),f:'sepia(.8) saturate(2.5) hue-rotate(-35deg) brightness(.95)',req:tr('Harvest event reward'),ok:()=>!!((S_().x||{}).seaSkins||{}).harvest},
 /* glowing versions of the season skins, from the season pass */
 glacierx:{n:tr('Glacier glow'),f:'hue-rotate(10deg) saturate(.7) brightness(1.5) contrast(1.1) drop-shadow(0 0 6px #bff4ff)',req:tr('Ice age season pass'),ok:()=>!!((S_().x||{}).seaSkins||{}).glacierx},
 blossomx:{n:tr('Blossom glow'),f:'hue-rotate(-70deg) saturate(1.8) brightness(1.25) drop-shadow(0 0 6px #ffc2e6)',req:tr('Bloom season pass'),ok:()=>!!((S_().x||{}).seaSkins||{}).blossomx},
 solarx:{n:tr('Solar glow'),f:'sepia(.6) saturate(4) hue-rotate(-20deg) brightness(1.3) drop-shadow(0 0 6px #ffd37a)',req:tr('Solar flare season pass'),ok:()=>!!((S_().x||{}).seaSkins||{}).solarx},
 harvestx:{n:tr('Harvest glow'),f:'sepia(.8) saturate(2.5) hue-rotate(-35deg) brightness(.95) drop-shadow(0 0 6px #ffbf70)',req:tr('Harvest season pass'),ok:()=>!!((S_().x||{}).seaSkins||{}).harvestx},
 aurora:{n:tr('Aurora'),f:'hue-rotate(70deg) saturate(2) brightness(1.2)',vial:1},
 coral:{n:tr('Coral'),f:'hue-rotate(-30deg) saturate(2.2) brightness(1.15)',vial:1},
 obsidian:{n:tr('Obsidian'),f:'grayscale(.6) brightness(.75) contrast(1.6) hue-rotate(240deg)',vial:1},
 twilight:{n:tr('Twilight'),f:'hue-rotate(200deg) saturate(1.8) brightness(.95) contrast(1.15)',vial:1},
 opal:{n:tr('Opal'),f:'saturate(.55) brightness(1.35) hue-rotate(-15deg) contrast(1.05)',vial:1},
 /* earned by filling a weekly colony goal (coop.ts) */
 /* players from before release, after 20 played days (founder.ts) */
 founder:{n:tr('Founder'),f:'hue-rotate(-35deg) saturate(2.1) brightness(1.12) contrast(1.08) drop-shadow(0 0 5px #4fe39a)',req:tr('Started before release, played 20 days'),ok:()=>!!C.S.ach?.founder},
 hive:{n:tr('Hive'),f:'hue-rotate(-28deg) saturate(1.6) brightness(1.05) contrast(1.05)',req:tr('Fill a weekly colony goal'),ok:()=>!!C.S.ach?.hive}};

const KEY='mutate_store';
export let st:any={owned:{},warps:0,vials:0,vu:{},vAd:{d:'',n:0},vAch:-1,adDay:'',adCount:0,adUntil:0,skin:'',prices:{},dDay:'',dStreak:0,toks:[],pend:{},fin:[]};
function loadSt(){try{st=Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}}
export function saveSt(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
export const owns=id=>!!st.owned[id];
export function applyPerks(){C.perks.x2=owns('mutate_supporter')?1:0;C.perks.lucky=owns('mutate_lucky')?1:0;C.perks.off=owns('mutate_offline')?1:0;C.perks.auto=owns('mutate_auto')?1:0;C.perks.adUntil=st.adUntil||0}
const today=()=>new Date().toISOString().slice(0,10);
export const adsLeft=()=>ADS_PER_DAY;
export const supporter=()=>!!st.owned.mutate_supporter;
export const ownsSkin=k=>{const s=SKINS[k];if(!s)return false;if(s.ok){try{return !!s.ok()}catch(e){return false}}if(s.vial)return !!(st.vu||{})['skin_'+k];return !!st.owned[s.pay]};
export const price=p=>st.prices[p.id]||(NATIVE?tr('Buy'):p.test);
/* the price of the items a bundle unlocks, bought one by one (for the "save" label) */
export const bundleWorth=p=>(p.grants||[]).reduce((a,id)=>a+parseFloat((PRODUCTS.find(x=>x.id==id)?.test||'0').replace(/[^0-9.]/g,'')),0);

let adReady=false,adLoading:Promise<any>|null=null;
async function loadAd(){if(!NATIVE)return;if(adReady)return;if(adLoading)return adLoading;
 adLoading=AdMob.prepareRewardVideoAd({adId:AD_UNIT,isTesting:AD_TESTING}).then(()=>{adReady=true}).catch(()=>{adReady=false}).finally(()=>{adLoading=null});return adLoading}

/* the "revocation link": lets players change their ad consent later (shown in the menu where required) */
export let privacyNeeded=false;
export async function privacyOptions(){if(!NATIVE)return;try{await AdMob.showPrivacyOptionsForm()}catch(e){}}
export async function init(){loadSt();applyPerks();if(!NATIVE)return;
 try{await AdMob.initialize({});
  const ci=await AdMob.requestConsentInfo();
  if(ci.isConsentFormAvailable&&ci.status==AdmobConsentStatus.REQUIRED)await AdMob.showConsentForm();
  privacyNeeded=String(ci.privacyOptionsRequirementStatus)=='REQUIRED';
  loadAd()}catch(e){}
 try{const {products}=await bq(()=>NativePurchases.getProducts({productIdentifiers:PRODUCTS.map(p=>p.id),productType:PURCHASE_TYPE.INAPP}));
  for(const p of products)st.prices[p.identifier]=p.priceString;saveSt()}catch(e){}
 restore(true).then(n=>{if(n)hook(n)});
 /* a pending purchase can finish while the game is in the background: check again when the player comes back */
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&(pending().length||st.fin.length))restore(true).then(n=>{if(n)hook(n)})})}
let hook=(n:number)=>{};
/* the UI sets this to show a "purchase arrived" message */
export function onRestored(f:(n:number)=>void){hook=f}

/* Watch a rewarded ad. Resolves true if the player earned the reward.
   fake: called in the browser to show the pretend ad (the UI shows an overlay). */
export async function watchAd(fake:()=>Promise<void>):Promise<boolean>{
 if(adsLeft()<=0)return false;
 let ok=false;
 if(supporter())ok=true;
 else if(!NATIVE){await fake();ok=true}
 else{try{await loadAd();if(!adReady){await new Promise(r=>setTimeout(r,2000));await loadAd()}if(!adReady)return false;adReady=false;
  /* the plugin only answers when a reward is earned, so a closed ad without reward is caught by the Dismissed event */
  ok=await new Promise<boolean>(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
   AdMob.addListener(RewardAdPluginEvents.Dismissed,()=>setTimeout(()=>fin(false),600)).then(h=>setTimeout(()=>h.remove(),600000));
   AdMob.showRewardVideoAd().then(r=>fin(!!r)).catch(()=>fin(false))})}catch(e){ok=false}loadAd()}
 if(ok){if(st.adDay!=today()){st.adDay=today();st.adCount=0}st.adCount++;saveSt()}
 return ok}

export function adBoost(h=AD_BOOST_H,maxH=AD_BOOST_MAX_H){const now=Date.now();st.adUntil=Math.min(now+maxH*3600e3,Math.max(now,st.adUntil||0)+h*3600e3);saveSt();applyPerks()}

/* Daily login rewards: a 7-day streak in the player's local time. One missed day a week is forgiven; a longer gap starts over at day 1.
   Day 7 also gives a few Vials. Kept in the store state, so it survives prestiges and resets. */
export const DAILY=[{k:'boost',h:.5,n:'x2 income',s:'30 min'},{k:'inc',h:1/3,n:tr('Instant income'),s:'20 min'},{k:'boost',h:1,n:'x2 income',s:'1 hour'},
 {k:'inc',h:1,n:tr('Instant income'),s:'1 hour'},{k:'boost',h:2,n:'x2 income',s:'2 hours'},{k:'inc',h:2,n:tr('Instant income'),s:'2 hours'},{k:'warp',h:WARP_H,n:tr('Time warp'),s:WARP_H+' hours',vials:3}];
const dayKey=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const ago=(n:number)=>{const y=new Date();y.setDate(y.getDate()-n);return dayKey(y)};
const wkNum=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5/7)};
/* true when today's claim keeps the streak only thanks to this week's one forgiven day */
export const dailySaved=()=>st.dDay!=dayKey()&&st.dDay!=ago(1)&&st.dDay==ago(2)&&st.dSkipWk!=wkNum();
/* the streak day that can be claimed now (1-7), or 0 if today's reward was already taken */
export function dailyNext():number{if(st.dDay==dayKey())return 0;return st.dDay==ago(1)||dailySaved()?(st.dStreak%7)+1:1}
/* x: 2 when the player watched an ad to double it */
export function claimDaily(x=1){const n=dailyNext();if(!n)return null;const r:any=DAILY[n-1];let v:number[]=[];const saved=dailySaved();
 if(r.k=='boost')adBoost(r.h*x,12);
 if(r.k=='inc'){v=C.INC.map(f=>f()*r.h*3600*x);v.forEach((x,i)=>{if(x)C.gainE(i,x)})}
 if(r.k=='warp')st.warps+=x;
 const vials=r.vials?addVials(r.vials):0;
 if(saved)st.dSkipWk=wkNum();st.dRun=(n==1&&!saved?0:st.dRun||0)+1;
 st.dDay=dayKey();st.dStreak=n;saveSt();return {n,r,v,vials,saved}}
export function useWarp(){if(st.warps<1)return null;st.warps--;saveSt();const s=WARP_H*3600;const v=C.INC.map(f=>f()*s);v.forEach((x,i)=>{if(x)C.gainE(i,x)});return v}

/* The billing plugin keeps one Google Play connection, and every call opens a new one and closes the last,
   so native billing calls must run one at a time. */
let bqp:Promise<any>=Promise.resolve();
function bq<T>(f:()=>Promise<T>):Promise<T>{const r=bqp.then(f,f);bqp=r.catch(()=>{});return r}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* Finish a purchase with Google Play: consume a consumable (so it can be bought again), acknowledge anything else.
   Google refunds a purchase that is not finished (3 days, or 5 minutes for test cards).
   The plugin's own auto-finish closes its connection before Google answers, so we do it ourselves
   and keep the token in st.fin until Google confirms, retrying on start and resume. */
async function finish(tok:string,cons:boolean){
 if(!st.fin.some(f=>f.tok==tok)){st.fin.push({tok,cons});saveSt()}
 for(let k=0;k<3;k++){
  try{await bq(()=>cons?NativePurchases.consumePurchase({purchaseToken:tok}):NativePurchases.acknowledgePurchase({purchaseToken:tok}));
   st.fin=st.fin.filter(f=>f.tok!=tok);saveSt();return true}
  catch(e:any){const m=String(e?.message||e);
   /* already done earlier, or Google no longer knows it: nothing left to finish */
   if(/already|not owned|ITEM_NOT_OWNED|invalid|not found/i.test(m)){st.fin=st.fin.filter(f=>f.tok!=tok);saveSt();return true}
   await wait(1500*(k+1))}}
 return false}
async function finishAll(){for(const f of [...st.fin])await finish(f.tok,f.cons)}

/* Give the player what they bought. tok: the Google Play purchase token, so one purchase is never granted twice. */
function grant(id,tok?:string){const p=PRODUCTS.find(x=>x.id==id);if(!p)return false;
 if(tok){if(st.toks.includes(tok))return false;st.toks.push(tok);if(st.toks.length>60)st.toks=st.toks.slice(-60)}
 if(p.vials){st.vials=(st.vials||0)+p.vials}
 /* the pass belongs to the season running when it was bought; bought with no season running, it waits for the next one */
 else if(p.pass){if(!C.passGrant())st.passWait=1}
 else if(p.cons)st.warps+=p.cons;
 else{if(id=='mutate_starter'&&!st.owned[id])st.warps+=3;st.owned[id]=1;for(const g of p.grants||[])st.owned[g]=1}
 delete st.pend[id];saveSt();applyPerks();return true}
export const pending=()=>Object.keys(st.pend).filter(id=>Date.now()-st.pend[id]<7*864e5);

/* Buy a product. In the browser this is a free test purchase. Returns 'ok', 'cancel', 'pending' or an error text. */
export async function buy(id):Promise<string>{const p=PRODUCTS.find(x=>x.id==id);if(!p)return tr('Unknown item');
 if(!p.cons&&!p.vials&&!p.pass&&st.owned[id])return tr('Already owned');
 if(p.pass&&(C.passOn()||!C.sea()))return tr('The pass is already active for this season');
 if(!NATIVE){grant(id);return 'ok'}
 try{const t:any=await bq(()=>NativePurchases.purchaseProduct({productIdentifier:id,productType:PURCHASE_TYPE.INAPP,isConsumable:false,autoAcknowledgePurchases:false}));
  if(!t||t.purchaseState===undefined||t.purchaseState=='1'||t.purchaseState=='PURCHASED'){const tok=t?.purchaseToken||t?.transactionId;grant(id,tok);if(tok)finish(tok,!!(p.cons||p.vials||p.pass));return 'ok'}
  st.pend[id]=Date.now();saveSt();return 'pending'}
 catch(e:any){const m=String(e?.message||e);
  if(/pending/i.test(m)){st.pend[id]=Date.now();saveSt();return 'pending'}
  if(/cancel/i.test(m))return 'cancel';
  if(/already.?owned|ITEM_ALREADY_OWNED/i.test(m)){await restore(true);return st.owned[id]||p.cons||p.vials||p.pass?'ok':m}
  if(/billing.*unavailable|BILLING_UNAVAILABLE|not.*supported/i.test(m))return tr('Google Play purchases are not available on this phone. Check that the Play Store is installed and you are signed in.');
  if(/product.*not.*found|ITEM_UNAVAILABLE|no.*product/i.test(m))return tr('This item is not available yet. Try again later.');
  return m}}

/* Check Google Play for purchases: restores one-time items (new phone or reinstall), and finishes
   purchases that were pending (paid later, e.g. cash at a shop). A finished consumable is granted once, then consumed.
   Returns how many items were added. */
let checking=false;
export async function restore(quiet=false):Promise<number>{if(!NATIVE||checking)return 0;checking=true;let n=0;
 try{await finishAll();const {purchases}=await bq(()=>NativePurchases.getPurchases({productType:PURCHASE_TYPE.INAPP}));
  for(const t of purchases as any[]){const p=PRODUCTS.find(x=>x.id==t.productIdentifier);if(!p)continue;
   if(t.purchaseState&&t.purchaseState!='1'){st.pend[p.id]=st.pend[p.id]||Date.now();continue}
   const tok=t.purchaseToken||t.transactionId;
   if(p.cons||p.vials||p.pass){if(grant(p.id,tok))n++;if(tok)await finish(tok,true)}
   else{const had=st.owned[p.id]&&(p.grants||[]).every(g=>st.owned[g]);if(!had){grant(p.id,tok);n++}
    if(tok&&t.isAcknowledged!==true)await finish(tok,false)}}
  saveSt();applyPerks()}catch(e){}
 checking=false;return n}

/* Developer only: consume every Google Play purchase on this account so a tester can buy it again, and forget them here.
   Vials, Vial unlocks and the Cloud save are not touched. */
export async function resetPurchases():Promise<string>{let n=0,bad=0;
 if(NATIVE){try{await finishAll();const {purchases}=await bq(()=>NativePurchases.getPurchases({productType:PURCHASE_TYPE.INAPP}));
  for(const t of purchases as any[]){const tok=t.purchaseToken||t.transactionId;if(!tok)continue;
   try{await bq(()=>NativePurchases.consumePurchase({purchaseToken:tok}));n++}catch(e){bad++}}}
  catch(e:any){return tr('Google Play did not answer: ')+String(e?.message||e)}}
 const had=Object.keys(st.owned).length;st.owned={};st.toks=[];st.fin=[];st.pend={};if(st.skin&&SKINS[st.skin]?.pay)st.skin='';saveSt();applyPerks();
 return NATIVE?`${Tr`Google Play: ${n} purchase${n==1?'':'s'} consumed${bad?`${Tr`, ${bad} failed (try again)`}`:''}. Cleared ${had} owned item${had==1?'':'s'} from this save.`}`:`${Tr`Cleared ${had} owned item${had==1?'':'s'} (browser test mode).`}`}

/* ---------- Vials: a soft currency that never buys power. Bought in packs or earned by playing.
   Free Vials are about 20 to 30% of the smallest pack per week for an active player. ---------- */
export const VIAL={ad:1,adDay:2,chest:1,ext:1,mass:3,bang:10,unlock:30,collapse:40,achEvery:10};
/* what Vials buy: convenience and looks only */
export const VSHOP={reroll:3,offx2:5,boost1h:10,warp:40,automerge:250,skin:120,lab:8,mission:3,seaPts:10,rival:5};
export const vials=()=>st.vials||0;
export function addVials(n:number){if(!(n>0))return 0;st.vials=(st.vials||0)+n;saveSt();return n}
export function spendVials(n:number){if((st.vials||0)<n)return false;st.vials-=n;saveSt();return true}
export const vUnlocked=(k:string)=>!!(st.vu||{})[k];
export function vUnlock(k:string,cost:number){if(vUnlocked(k)||!spendVials(cost))return false;(st.vu||(st.vu={}))[k]=1;saveSt();return true}
/* Vials from watching an ad: a few a day */
export const vAdLeft=()=>{const d=today();if(!st.vAd||st.vAd.d!=d)st.vAd={d,n:0};return Math.max(0,VIAL.adDay-st.vAd.n)};
export function vAdTake(){if(!vAdLeft())return 0;st.vAd.n++;return addVials(VIAL.ad)}
/* 1 Vial for every 10 achievements (counted once, also for achievements earned before Vials existed) */
export function vAchCheck(n:number){const m=Math.floor(n/VIAL.achEvery);if(st.vAch<0){st.vAch=0}if(m>st.vAch){const g=m-st.vAch;st.vAch=m;addVials(g);return g}return 0}
/* only shown once Google Play knows the product, so packs stay hidden until they exist in the Play Console */
export const packOn=(p:Product)=>!NATIVE||!!st.prices[p.id];
