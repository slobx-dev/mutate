// Return notifications ("mutation ready", "dish full", "colony full", "new missions"): scheduled on the phone when
// the app goes to the background and cancelled when it comes back. Nothing is sent to any server. Switch off in the menu.
import {Capacitor} from '@capacitor/core';
import {LocalNotifications as LN} from '@capacitor/local-notifications';
import * as X from './xtra';
const NATIVE=Capacitor.isNativePlatform();
const KEY='mutate_notif',ASKED='mutate_notif_asked';
const IDS=[1,2,3,4,9].map(id=>({id}));
let granted=false;
const pref=()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
export const supported=()=>NATIVE;
/* on = you want reminders AND Android lets the app show them */
export const on=()=>pref()&&granted;
export const asked=()=>{try{return localStorage.getItem(ASKED)=='1'}catch(e){return true}};
export const setAsked=()=>{try{localStorage.setItem(ASKED,'1')}catch(e){}};
/* the plugin is loaded up front, so scheduling is one quick call when the app is going to sleep */
async function chan(){try{await LN.createChannel({id:'reminders',name:'Reminders',description:'Mutation ready, dish full, colony full',importance:4,visibility:1,vibration:true})}catch(e){}}
export async function refresh(){if(!NATIVE)return;try{granted=(await LN.checkPermissions()).display=='granted';if(granted)chan()}catch(e){}}
/* ask Android for the permission (Android 13+ shows a system dialog the first time) */
export async function ask():Promise<boolean>{if(!NATIVE)return false;setAsked();try{let p=await LN.checkPermissions();if(p.display=='prompt'||p.display=='prompt-with-rationale')p=await LN.requestPermissions();granted=p.display=='granted';if(granted)await chan()}catch(e){granted=false}return granted}
export async function setOn(v:boolean):Promise<boolean>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}if(!v){cancel();return false}return ask()}
const note=(a:{id:number,at:number,title:string,body:string})=>({id:a.id,title:a.title,body:a.body,channelId:'reminders',smallIcon:'ic_stat_mutate',largeIcon:'ic_large_mutate',iconColor:'#7cf2c4',schedule:{at:new Date(a.at),allowWhileIdle:true}});
export function schedule(){if(!NATIVE||!on())return;try{const list=X.plan();LN.cancel({notifications:IDS});if(list.length)LN.schedule({notifications:list.map(note)})}catch(e){}}
export function cancel(){if(!NATIVE)return;try{LN.cancel({notifications:IDS})}catch(e){}}
/* a test reminder in 5 seconds (leave the app to see it) */
export async function test(){if(!NATIVE)return false;if(!granted&&!(await ask()))return false;try{await LN.schedule({notifications:[note({id:9,at:Date.now()+5000,title:'Reminders work!',body:'Your cells will call you when it matters.'})]});return true}catch(e){return false}}
refresh();
