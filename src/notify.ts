// Return notifications ("mutation ready", "dish full", "colony full", "new missions"): scheduled on the phone when
// the app goes to the background and cancelled when it comes back. Nothing is sent to any server. Switch off in the menu.
import {t as tr} from './i18n';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {LocalNotifications as LN} from '@capacitor/local-notifications';
import * as X from './xtra';
const NATIVE=Capacitor.isNativePlatform();
const KEY='mutate_notif',ASKED='mutate_notif_asked';
let granted=false;
const pref=()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
export const supported=()=>NATIVE;
/* on = you want reminders AND Android lets the app show them */
export const on=()=>pref()&&granted;
export const asked=()=>{try{return localStorage.getItem(ASKED)=='1'}catch(e){return true}};
export const setAsked=()=>{try{localStorage.setItem(ASKED,'1')}catch(e){}};
/* the plugin is loaded up front, so scheduling is one quick call when the app is going to sleep */
async function chan(){try{await LN.createChannel({id:'reminders',name:tr('Reminders'),description:tr('Mutation ready, dish full, colony full'),importance:4,visibility:1,vibration:true})}catch(e){}}
export async function refresh(){if(!NATIVE)return;try{granted=(await LN.checkPermissions()).display=='granted';if(granted)chan()}catch(e){}}
/* ask Android for the permission (Android 13+ shows a system dialog the first time) */
export async function ask():Promise<boolean>{if(!NATIVE)return false;setAsked();try{let p=await LN.checkPermissions();if(p.display=='prompt'||p.display=='prompt-with-rationale')p=await LN.requestPermissions();granted=p.display=='granted';if(granted){await chan();lastSync='';askExactOnce()}}catch(e){granted=false}sync();return granted}
export async function setOn(v:boolean):Promise<boolean>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}if(!v){cancel();lastSync='';sync();return false}return ask()}
/* Reminders are real Android alarms made by our own native plugin (android/.../Remind*.java). While the game runs it keeps
   the "plan" up to date (sync, every 20 s and on every pause); the moment the activity stops, native code arms the plan as
   system alarms, no web view needed. Time-critical ones use the alarm-clock slot phone makers do not kill. */
const Remind=registerPlugin<{set(o:{items:any[]}):Promise<void>,arm():Promise<{items:any[]}>,disarm():Promise<void>,pending():Promise<{items:any[],now:number}>,fire(o:{id:number,title:string,body:string,ms:number}):Promise<{at:number}>,log():Promise<{items:any[],now:number}>,exact():Promise<{ok:boolean}>,askExact():Promise<void>}>(tr('Remind'));
let lastSync='';
/* store what to remind about if the player left right now (offsets, so the native side does not need our clock) */
export function sync(){if(!NATIVE)return Promise.resolve();if(!pref()||!granted){if(lastSync=='off')return Promise.resolve();lastSync='off';return Remind.set({items:[]}).catch(()=>{lastSync=''})}try{const t=Date.now();
 const items:any[]=X.plan().map(n=>({id:n.id,title:n.title,body:n.body,clk:n.clk||0,...(n.abs?{at:n.at,h9:1}:{off:Math.max(1000,Math.round(n.at-t))})}));
 const k=JSON.stringify(items.map(i=>[i.id,i.at||Math.round((i.off as number)/5000)]));if(k==lastSync)return Promise.resolve();lastSync=k;
 return Remind.set({items}).catch(()=>{lastSync=''})}catch(e){return Promise.resolve()}}
/* going to the background: save the plan and arm it right now (native onStop does the same, this is the second chance) */
export async function schedule(){if(!NATIVE||!on())return;try{lastSync='';await sync();await Remind.arm()}catch(e){}}
export function cancel(){if(!NATIVE)return;try{Remind.disarm()}catch(e){}}
/* what is really armed in Android right now, with fire times (for the reminder list in the menu and the emulator test) */
export async function pending():Promise<{id:number,at:number,title:string,clk:number}[]>{if(!NATIVE)return [];try{return (await Remind.pending()).items}catch(e){return []}}
/* Android's "Alarms & reminders" switch: off means reminders may come minutes late */
export async function exactOk():Promise<boolean>{if(!NATIVE)return true;try{return (await Remind.exact()).ok}catch(e){return true}}
export function askExact(){if(NATIVE)Remind.askExact().catch(()=>{})}
const EXA='mutate_exact_asked';
async function askExactOnce(){try{if(localStorage.getItem(EXA)=='1'||await exactOk())return;localStorage.setItem(EXA,'1');askExact()}catch(e){}}
/* Developer tools: ring one reminder in ms (shown even with the game open), and the log of the last ones that rang */
export async function fire(n:{id:number,title:string,body:string},ms=10000):Promise<number>{if(!NATIVE)return 0;if(!granted&&!(await ask()))return 0;try{return (await Remind.fire({id:90+n.id,title:n.title,body:n.body,ms})).at}catch(e){return 0}}
export async function firedLog():Promise<{id:number,title:string,at:number,fired:number,shown:boolean}[]>{if(!NATIVE)return [];try{return (await Remind.log()).items}catch(e){return []}}
export const isGranted=()=>granted;
/* a test reminder in 5 seconds (leave the app to see it) */
export async function test(){if(!NATIVE)return false;if(!granted&&!(await ask()))return false;try{await Remind.set({items:[{id:9,title:tr('Reminders work!'),body:tr('Your cells will call you when it matters.'),off:5000,clk:1}]});await Remind.arm();lastSync='';return true}catch(e){return false}}
if(NATIVE)setInterval(()=>{if(!document.hidden)sync()},20000);
refresh().then(()=>{sync();try{LN.cancel({notifications:[1,2,3,4,9].map(id=>({id}))})}catch(e){}});
