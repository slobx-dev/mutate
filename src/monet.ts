// Ads and Google Play purchases. On a phone it uses AdMob and Google Play Billing.
// In the browser it runs in test mode: fake ads and free test purchases.
import {Capacitor} from '@capacitor/core';
import {AdMob,AdmobConsentStatus,RewardAdPluginEvents} from '@capacitor-community/admob';
import {NativePurchases,PURCHASE_TYPE} from '@capgo/native-purchases';
import * as C from './core';

export const NATIVE=Capacitor.isNativePlatform();
/* Real AdMob rewarded unit for Mutate. Test builds still show Google test ads (isTesting),
   so we never click our own real ads. Only a release build (VITE_RELEASE=1) shows real ads. */
export const AD_UNIT='ca-app-pub-6023063381636762/2868127799';
export const AD_TESTING=(import.meta as any).env?.VITE_RELEASE!=='1';
export const ADS_PER_DAY=10;
export const AD_BOOST_H=4,AD_BOOST_MAX_H=8,WARP_H=4;

export type Product={id:string,n:string,d:string,test:string,cons?:boolean,skin?:string};
export const PRODUCTS:Product[]=[
 {id:'mutate_supporter',n:'Supporter pack',d:'All income x2 forever, and every ad reward without watching ads',test:'€4.99'},
 {id:'mutate_lucky',n:'Lucky DNA',d:'Epic and Mythic mutation cards twice as likely, forever',test:'€2.99'},
 {id:'mutate_starter',n:'Starter pack',d:'3 Time warps and the Golden skin. Once per player',test:'€1.99'},
 {id:'mutate_warp3',n:'3 Time warps',d:'Each warp gives 4 hours of income right away',test:'€0.99',cons:true},
 {id:'skin_neon',n:'Neon skin',d:'A glowing neon look. Looks only',test:'€0.99',skin:'neon'},
 {id:'skin_void',n:'Void skin',d:'A dark, starry look. Looks only',test:'€0.99',skin:'void'}];
export const SKINS:any={gold:{n:'Golden',f:'sepia(1) saturate(3.5) hue-rotate(-12deg) brightness(1.05)'},neon:{n:'Neon',f:'hue-rotate(150deg) saturate(2.2) brightness(1.1)'},void:{n:'Void',f:'invert(.88) hue-rotate(200deg) saturate(1.4)'}};

const KEY='mutate_store';
export let st:any={owned:{},warps:0,adDay:'',adCount:0,adUntil:0,skin:'',prices:{},dDay:'',dStreak:0};
function loadSt(){try{st=Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}}
export function saveSt(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
export function applyPerks(){C.perks.x2=st.owned.mutate_supporter?1:0;C.perks.lucky=st.owned.mutate_lucky?1:0;C.perks.adUntil=st.adUntil||0}
const today=()=>new Date().toISOString().slice(0,10);
export const adsLeft=()=>st.adDay==today()?Math.max(0,ADS_PER_DAY-st.adCount):ADS_PER_DAY;
export const supporter=()=>!!st.owned.mutate_supporter;
export const ownsSkin=k=>k=='gold'?!!st.owned.mutate_starter:!!st.owned['skin_'+k];
export const price=p=>st.prices[p.id]||(NATIVE?'…':p.test+' (test)');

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
 try{const {products}=await NativePurchases.getProducts({productIdentifiers:PRODUCTS.map(p=>p.id),productType:PURCHASE_TYPE.INAPP});
  for(const p of products)st.prices[p.identifier]=p.priceString;saveSt()}catch(e){}
 restore(true)}

/* Watch a rewarded ad. Resolves true if the player earned the reward.
   fake: called in the browser to show the pretend ad (the UI shows an overlay). */
export async function watchAd(fake:()=>Promise<void>):Promise<boolean>{
 if(adsLeft()<=0)return false;
 let ok=false;
 if(supporter())ok=true;
 else if(!NATIVE){await fake();ok=true}
 else{try{await loadAd();if(!adReady)return false;adReady=false;
  /* the plugin only answers when a reward is earned, so a closed ad without reward is caught by the Dismissed event */
  ok=await new Promise<boolean>(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
   AdMob.addListener(RewardAdPluginEvents.Dismissed,()=>setTimeout(()=>fin(false),600)).then(h=>setTimeout(()=>h.remove(),600000));
   AdMob.showRewardVideoAd().then(r=>fin(!!r)).catch(()=>fin(false))})}catch(e){ok=false}loadAd()}
 if(ok){if(st.adDay!=today()){st.adDay=today();st.adCount=0}st.adCount++;saveSt()}
 return ok}

export function adBoost(h=AD_BOOST_H,maxH=AD_BOOST_MAX_H){const now=Date.now();st.adUntil=Math.min(now+maxH*3600e3,Math.max(now,st.adUntil||0)+h*3600e3);saveSt();applyPerks()}

/* Daily login rewards: a 7-day streak in the player's local time. Missing a day starts over at day 1.
   Kept in the store state, so it survives prestiges and resets. */
export const DAILY=[{k:'boost',h:.5,n:'x2 income',s:'30 min'},{k:'inc',h:1/3,n:'Instant income',s:'20 min'},{k:'boost',h:1,n:'x2 income',s:'1 hour'},
 {k:'inc',h:1,n:'Instant income',s:'1 hour'},{k:'boost',h:2,n:'x2 income',s:'2 hours'},{k:'inc',h:2,n:'Instant income',s:'2 hours'},{k:'warp',h:WARP_H,n:'Time warp',s:WARP_H+' hours'}];
const dayKey=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
/* the streak day that can be claimed now (1-7), or 0 if today's reward was already taken */
export function dailyNext():number{if(st.dDay==dayKey())return 0;const y=new Date();y.setDate(y.getDate()-1);return st.dDay==dayKey(y)?(st.dStreak%7)+1:1}
export function claimDaily(){const n=dailyNext();if(!n)return null;const r=DAILY[n-1];let v:number[]=[];
 if(r.k=='boost')adBoost(r.h,12);
 if(r.k=='inc'){v=C.INC.map(f=>f()*r.h*3600);v.forEach((x,i)=>{if(x)C.gainE(i,x)})}
 if(r.k=='warp')st.warps++;
 st.dDay=dayKey();st.dStreak=n;saveSt();return {n,r,v}}
export function useWarp(){if(st.warps<1)return null;st.warps--;saveSt();const s=WARP_H*3600;const v=C.INC.map(f=>f()*s);v.forEach((x,i)=>{if(x)C.gainE(i,x)});return v}

function grant(id){const p=PRODUCTS.find(x=>x.id==id);if(!p)return;
 if(id=='mutate_warp3'){st.warps+=3}
 else{if(id=='mutate_starter'&&!st.owned[id])st.warps+=3;st.owned[id]=1}
 saveSt();applyPerks()}

/* Buy a product. In the browser this is a free test purchase. Returns 'ok', 'cancel' or an error text. */
export async function buy(id):Promise<string>{const p=PRODUCTS.find(x=>x.id==id);if(!p)return 'Unknown item';
 if(!p.cons&&st.owned[id])return 'Already owned';
 if(!NATIVE){grant(id);return 'ok'}
 try{const t=await NativePurchases.purchaseProduct({productIdentifier:id,productType:PURCHASE_TYPE.INAPP,isConsumable:!!p.cons});
  if(t&&(!t.purchaseState||t.purchaseState=='PURCHASED'||t.purchaseState=='1'||t.purchaseState=='purchased')){grant(id);return 'ok'}
  return 'The purchase is pending. It will arrive when Google Play confirms it.'}
 catch(e:any){const m=String(e?.message||e);return /cancel/i.test(m)?'cancel':m}}

/* Restore one-time purchases from Google Play (for a new phone or a reinstall). */
export async function restore(quiet=false):Promise<number>{if(!NATIVE)return 0;let n=0;
 try{const {purchases}=await NativePurchases.getPurchases({productType:PURCHASE_TYPE.INAPP});
  for(const t of purchases){const p=PRODUCTS.find(x=>x.id==t.productIdentifier);if(p&&!p.cons&&!st.owned[p.id]){st.owned[p.id]=1;if(p.id=='mutate_starter')st.warps+=3;n++}}
  saveSt();applyPerks()}catch(e){}
 return n}
