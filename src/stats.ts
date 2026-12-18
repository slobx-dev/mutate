// Player stats with Firebase Analytics (native SDK, Android only; does nothing in the browser build).
// Firebase records sessions, engagement time, countries, devices, retention and Play purchases by itself.
// The events below add what only the game knows. Names: lowercase, max 40 chars; values: short strings or numbers.
import {Capacitor} from '@capacitor/core';
const NATIVE=Capacitor.isNativePlatform();
let FA:any=null,loading:Promise<any>|null=null;
function get(){if(!NATIVE)return Promise.resolve(null);if(FA)return Promise.resolve(FA);
 if(!loading)loading=import('@capacitor-firebase/analytics').then(m=>FA=m.FirebaseAnalytics).catch(()=>null);return loading}
/* log an event: ev('era_reached',{era:3}) */
export function ev(name:string,params:Record<string,string|number>={}){get().then(f=>f&&f.logEvent({name,params}).catch(()=>{})).catch(()=>{});
 /* Vials also go to Firebase's own currency reports (sources and sinks) */
 if(name=='vials_earned')ev('earn_virtual_currency',{virtual_currency_name:'vials',value:+params.n||0,source:String(params.why||'').replace(/[^a-z0-9_]/gi,'_').slice(0,36)});
 if(name=='vials_spent')ev('spend_virtual_currency',{virtual_currency_name:'vials',value:+params.n||0,item_name:String(params.on||'')})}
/* a user property, used to split charts (e.g. players by highest era) */
export function prop(key:string,value:string|number){get().then(f=>f&&f.setUserProperty({key,value:String(value)}).catch(()=>{})).catch(()=>{})}
/* name the screen the player is on, so time per screen shows up */
export function screen(name:string){get().then(f=>f&&f.setCurrentScreen({screenName:name}).catch(()=>{})).catch(()=>{})}
