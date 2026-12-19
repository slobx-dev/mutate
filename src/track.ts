// Game analytics on top of stats.ts (Firebase Analytics), plus Crashlytics and Remote Config.
// Everything is anonymous: no names, emails or free text. Events say what happened in the game, never who did it.
import {Capacitor} from '@capacitor/core';
import * as C from './core';
import * as ST from './stats';
import * as M from './monet';
import * as CO from './coop';
import * as FD from './founder';
const NATIVE=Capacitor.isNativePlatform();

/* ---------- the last thing the player did (for "where do people stop") ---------- */
let lastAct='start',sessT=Date.now();
const clean=(v:string)=>String(v||'').replace(/[^a-z0-9_]/gi,'_').slice(0,36);
/* the first data-* name and value on the tapped control, e.g. "a_extinct", "l_mall", "dm_inc" */
if(typeof document!='undefined')document.addEventListener('click',(e:any)=>{const el=e.target?.closest?.('[data-a],[data-x],[data-l],[data-dm],[data-fos],[data-con],[data-eup],[data-tree],[data-lin],[data-path],[data-slot],.card,#mut,#stage');if(!el)return;
 if(el.closest('#msg')&&!el.closest('[data-a="close"]'))popAct();
 const d=el.dataset||{},k=Object.keys(d)[0];lastAct=clean(k?(k+'_'+(k=='slot'?'':d[k])):(el.id||el.className.split(' ')[0]))},true);
export const act=(name:string)=>{lastAct=clean(name)};
/* the app goes to the background: one event with where the player was */
export function pause(){const s=C.S;ST.ev('session_pause',{last:lastAct,era:s.era,depth:s.depth||0,big_bangs:s.bigBangs||0,minutes:Math.round((Date.now()-sessT)/60000)});props()}
export function resume(){sessT=Date.now()}

/* ---------- user properties, to split retention and funnels by how far players got ---------- */
const band=(n:number,b:number[])=>{let i=0;while(i<b.length&&n>=b[i])i++;return i==0?'0':i==b.length?b[i-1]+'+':b[i-1]+'-'+(b[i]-1)};
export function props(){const s=C.S;ST.prop('max_era',s.ach.maxEra||1);ST.prop('big_bangs',band(s.bigBangs||0,[1,2,3,5,10]));
 ST.prop('max_depth',band(s.ach.deep||0,[1,3,10]));ST.prop('payer',Object.keys(M.st.owned).length||(M.st.toks||[]).length?'yes':'no');ST.prop('universe_rule',s.rule||'none')}

/* ---------- time in each era (active play), sent when the era is finished ---------- */
export function eraDone(era:number){const s=C.S;ST.ev('era_complete',{era,minutes:Math.round((s[C.PLAY[era-1]]||0)/60),big_bangs:s.bigBangs||0,depth:s.depth||0})}

/* ---------- economy: Firebase's own currency events (sources and sinks) ---------- */
export const earn=(cur:string,n:number,src:string)=>{if(n>0)ST.ev('earn_virtual_currency',{virtual_currency_name:cur,value:Math.round(n),source:clean(src)})};
export const spend=(cur:string,n:number,item:string)=>{if(n>0)ST.ev('spend_virtual_currency',{virtual_currency_name:cur,value:Math.round(n),item_name:clean(item)})};

/* ---------- feature use ---------- */
export const use=(feature:string,choice='')=>ST.ev('feature_use',{feature:clean(feature),choice:clean(choice)});

/* ---------- friction ---------- */
/* a popup closed with its X (or back) before anything in it was pressed */
let popKey='',popActed=false;
export function popOpen(html:string){const m=/<h2[^>]*>(.*?)<\/h2>/i.exec(html);popKey=clean((m?m[1].replace(/<[^>]+>/g,''):'popup').trim().toLowerCase()).slice(0,30);popActed=false}
export function popAct(){popActed=true}
export function popClose(){if(popKey&&!popActed)ST.ev('popup_dismiss',{popup:popKey});popKey=''}
/* how long a reset sat ready (red dot) before the player took it */
const ready:Record<string,number>={};
setInterval(()=>{try{const s=C.S,now=Date.now();const chk:[string,boolean][]=[['extinction',C.extinctWorth()],['big_bang',C.bangReady()],['era_prestige',C.presAllList().length>0]];
 for(const [k,on] of chk){if(on&&!ready[k])ready[k]=now;if(!on&&ready[k]&&k=='era_prestige')delete ready[k]}}catch(e){}},5000);
export function resetTaken(kind:string){const t=ready[kind];delete ready[kind];ST.ev('reset_delay',{kind,minutes:t?Math.round((Date.now()-t)/60000):0})}

/* ---------- Crashlytics: native crashes are caught by the SDK; script errors are sent here ---------- */
let CR:any=null;
if(NATIVE)import('@capacitor-firebase/crashlytics').then(m=>{CR=m.FirebaseCrashlytics;CR.setEnabled({enabled:true}).catch(()=>{})}).catch(()=>{});
const sent=new Set<string>();
function report(msg:string,stack?:string){if(!CR)return;const k=msg.slice(0,120);if(sent.has(k)||sent.size>20)return;sent.add(k);
 CR.setCustomKey({key:'era',value:C.S.era,type:'long'}).catch(()=>{});CR.setCustomKey({key:'last',value:lastAct,type:'string'}).catch(()=>{});
 CR.recordException({message:msg.slice(0,300),stacktrace:undefined}).catch(()=>{});CR.log({message:(stack||'').slice(0,900)}).catch(()=>{})}
if(typeof window!='undefined')window.addEventListener('error',e=>report(String(e.message||'error'),e.error?.stack));
if(typeof window!='undefined')window.addEventListener('unhandledrejection',(e:any)=>report('promise: '+String(e.reason?.message||e.reason),e.reason?.stack));

/* ---------- Remote Config: tune pacing from Firebase without a new build (and A/B test it) ----------
   Keys hold JSON that is merged over the built-in numbers. A value applies from the next start,
   so one session never changes speed halfway. Empty or broken values are ignored. */
export const RC_KEYS:Record<string,any>={pace:C.PACE,late:C.LATE,dm:C.DM,beyond:C.BEYOND,vial:M.VIAL,vshop:M.VSHOP,season:C.SEACFG,coop:CO.COOP,founder:FD.FOUNDER};
export function applyRC(vals:Record<string,string>){let n=0;for(const k in RC_KEYS){const v=vals[k];if(!v)continue;try{const o=JSON.parse(v);if(o&&typeof o=='object'){for(const f in o)if(f in RC_KEYS[k]&&typeof o[f]==typeof RC_KEYS[k][f]){RC_KEYS[k][f]=o[f];n++}}}catch(e){}}C.applySeaCfg();return n}
export async function remoteConfig(){if(!NATIVE)return;try{const {FirebaseRemoteConfig:R}=await import('@capacitor-firebase/remote-config');
 await R.activate().catch(()=>{});const vals:Record<string,string>={};for(const k in RC_KEYS){try{vals[k]=(await R.getString({key:k})).value}catch(e){}}
 const n=applyRC(vals);if(n)ST.prop('rc_applied',String(n));
 R.fetchConfig({minimumFetchIntervalInSeconds:3600}).catch(()=>{})}catch(e){}}
