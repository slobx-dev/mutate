// Return notifications ("mutation ready", "dish full", "colony full", "new missions"): scheduled on the phone when
// the app goes to the background and cancelled when it comes back. Nothing is sent to any server. Switch off in the menu.
import {Capacitor} from '@capacitor/core';
import * as X from './xtra';
const NATIVE=Capacitor.isNativePlatform();
const KEY='mutate_notif';
export const on=()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
export const supported=()=>NATIVE;
let LN:any=null;
const get=()=>LN?Promise.resolve(LN):import('@capacitor/local-notifications').then(m=>LN=m.LocalNotifications);
/* ask for permission (Android 13+); called when the player turns it on or claims a first reward */
export async function ask():Promise<boolean>{if(!NATIVE)return false;try{const n=await get();let p=await n.checkPermissions();if(p.display=='prompt'||p.display=='prompt-with-rationale')p=await n.requestPermissions();return p.display=='granted'}catch(e){return false}}
export async function setOn(v:boolean){try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}if(v)await ask();else await cancel()}
export async function schedule(){if(!NATIVE||!on())return;try{const n=await get();const p=await n.checkPermissions();if(p.display!='granted')return;
 await n.cancel({notifications:[1,2,3,4].map(id=>({id}))});
 const list=X.plan();if(list.length)await n.schedule({notifications:list.map(a=>({id:a.id,title:a.title,body:a.body,schedule:{at:new Date(a.at),allowWhileIdle:true}}))})}catch(e){}}
export async function cancel(){if(!NATIVE)return;try{const n=await get();await n.cancel({notifications:[1,2,3,4].map(id=>({id}))})}catch(e){}}
