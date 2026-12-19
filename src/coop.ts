// Weekly shared goal ("Colony"): each week every player is put in a colony with other players, by account id, with no sign-up.
// Normal play adds points (core.coop(), the same points as the season track) and the colony fills one target together.
// Firestore only, no server code: one document per colony per week, coop/w{week}_{n} = {p:{uid:{n:name,s:points,t:server time}}}.
// Each player may only write their own entry, and firestore.rules cap how fast its points may grow (like the rankings).
import * as C from './core';
import * as K from './cloud';
import * as ST from './stats';
/* tunable from Remote Config ("coop"): how many colonies a week (more players: more colonies), points per member, smallest member count used for the target */
export const COOP={groups:1,per:60,min:3,on:1};
export const TIERS=[.4,.7,1];
export const REW=[{t:'vials',n:5},{t:'inc',n:120},{t:'vials',n:10}];
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
export const gid=(uid:string,w=C.coopWeek())=>'w'+w+'_'+(hash(uid+':'+w)%Math.max(1,Math.min(999,COOP.groups|0)));
export type Mem={id:string,n:string,s:number,me:boolean};
export type Col={at:number,id:string,w:number,rows:Mem[],total:number,target:number};
export let last:Col|null=null,fails=0;let busy=false;
export const on=()=>K.enabled&&!!COOP.on;
/* the target grows with the colony, so a small colony can still reach it */
export const target=(n:number)=>Math.max(1,Math.round(COOP.per*Math.max(COOP.min,n)));
/* send my points (at most once a minute, when they grew) and read the colony. Fails quietly when offline. */
export async function sync(read=true):Promise<Col|null>{if(!on()||busy)return last;busy=true;
 try{const f=await K.init(),u=f.auth.currentUser;if(!u)return last;const z=C.coop(),w=z.w,id=gid(u.uid,w),ref=f.fs.doc(f.db,'coop',id);
  if(z.pts>(z.sent||0)&&Date.now()-(z.sentAt||0)>65000){const t0=Date.now();
   try{await f.fs.setDoc(ref,{p:{[u.uid]:{n:K.cs.show?K.cs.name:'Player',s:Math.floor(z.pts),t:f.fs.serverTimestamp()}}},{merge:true});z.sent=Math.floor(z.pts);z.sentAt=Date.now();z.tw=t0;const ids=C.S.ach.cids||(C.S.ach.cids=[]);if(!ids.includes(id)){ids.push(id);if(ids.length>30)ids.shift()}}catch(e){}}
  if(!read)return last;
  const d:any=await f.fs.getDoc(ref),p=d.exists()?(d.data().p||{}):{};
  const mine=p[u.uid];if(mine?.t?.toMillis&&z.tw){C.srv.skew=mine.t.toMillis()-z.tw;z.tw=0}
  const rows:Mem[]=Object.keys(p).map(k=>({id:k,n:String(p[k].n||'?').slice(0,24),s:Math.max(0,+p[k].s||0),me:k==u.uid}));
  /* my own points count as they are now, even before the next send */
  const me=rows.find(r=>r.me);if(me)me.s=Math.max(me.s,Math.floor(z.pts));else if(z.pts>=1)rows.push({id:u.uid,n:K.cs.name,s:Math.floor(z.pts),me:true});
  rows.sort((a,b)=>b.s-a.s);const total=rows.reduce((a,r)=>a+r.s,0);
  fails=0;last={at:Date.now(),id,w,rows,total,target:target(rows.length)};return last}
 catch(e){fails++;return last}finally{busy=false}}
/* the next reward to claim, if the colony has reached it */
export function ready():number{const z=C.coop();if(!last||last.w!=z.w||z.got>=TIERS.length)return -1;return last.total>=Math.ceil(last.target*TIERS[z.got])?z.got:-1}
/* claim it: returns the reward (the caller grants Vials and income); the top tier also gives the Hive skin once, and counts a cleared week */
export function claim(){const i=ready();if(i<0)return null;const z=C.coop();z.got=i+1;const r=REW[i];
 if(i==TIERS.length-1){const a=C.S.ach;a.coop=(a.coop||0)+1;if(!a.hive)a.hive=1}
 ST.ev('coop_reward',{tier:i+1,members:last?.rows.length||0,week:z.w});return r}
/* Delete my data: take my entry out of every colony this game wrote to */
K.onDelete.push(async(f:any,uid:string)=>{for(const id of (C.S.ach.cids||[])){try{await f.fs.updateDoc(f.fs.doc(f.db,'coop',id),{['p.'+uid]:f.fs.deleteField()})}catch(e){}}C.S.ach.cids=[];last=null});
