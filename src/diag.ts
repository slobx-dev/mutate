// Emulator diagnostics, only compiled in when VITE_DIAG=1 (never in store builds).
import {Capacitor} from '@capacitor/core';
import {registerPlugin} from '@capacitor/core';
const Buzz=registerPlugin<any>('Buzz');
import {Haptics} from '@capacitor/haptics';
import {LocalNotifications as LN} from '@capacitor/local-notifications';
const T=(p:Promise<any>)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('TIMEOUT 5s')),5000))]);
const L=(...a:any[])=>console.log('DIAG',...a.map(x=>typeof x=='string'?x:JSON.stringify(x)));
import * as X from './xtra';
import * as C from './core';
import * as NF from './notify';
export async function run(){
 try{(C.S as any).total=1e6;(C.S as any).evoReady=false;(C.S as any).evo=0;(C.S as any).evoNeed=600;const pl=X.plan();L('plan',pl.map(n=>({id:n.id,inMin:Math.round((n.at-Date.now())/60000),t:n.title})));await NF.refresh();NF.schedule();await new Promise(r=>setTimeout(r,1500));const pd=await LN.getPending();L('pending after schedule',pd.notifications.map((n:any)=>n.id))}catch(e:any){L('plan ERR',String(e&&e.message||e))}
 L('native',Capacitor.isNativePlatform(),'plugins',Capacitor.isPluginAvailable('Haptics'),Capacitor.isPluginAvailable('LocalNotifications'));
 try{await T(Buzz.buzz({ms:300}));L('buzz ok')}catch(e:any){L('buzz ERR',String(e&&e.message||e))}
 try{await T(Haptics.vibrate({duration:300}));L('vibrate ok')}catch(e:any){L('vibrate ERR',String(e&&e.message||e))}
 try{L('check',await LN.checkPermissions())}catch(e:any){L('check ERR',String(e&&e.message||e))}
 try{L('request',await LN.requestPermissions())}catch(e:any){L('request ERR',String(e&&e.message||e))}
 try{await LN.createChannel({id:'reminders',name:'Reminders',description:'x',importance:4,visibility:1,vibration:true});L('channel ok')}catch(e:any){L('channel ERR',String(e&&e.message||e))}
 try{const r=await LN.schedule({notifications:[{id:9,title:'t',body:'b',channelId:'reminders',smallIcon:'ic_stat_mutate',schedule:{at:new Date(Date.now()+60000),allowWhileIdle:true}}]});L('schedule ok',r)}catch(e:any){L('schedule ERR',String(e&&e.message||e))}
 try{L('pending',await T(LN.getPending()))}catch(e:any){L('pending ERR',String(e&&e.message||e))}
}
