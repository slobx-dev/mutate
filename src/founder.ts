// Founder reward for closed-test players (0.58.0): play on 3 different days before the cutoff and you get the Founder skin,
// a leaf badge beside your name in the rankings and 50 Vials, once. It rewards playing in the test only, never a rating or review.
// Days count by server time (core.srvNow), so changing the phone's date doesn't help. State lives in S.ach (kept by every reset, in cloud save).
import * as C from './core';
/* tunable from Remote Config ("founder"): the last day that counts, YYYY-MM-DD (UTC). Empty string = no cutoff. */
export const FOUNDER={until:'2027-02-28',days:3,vials:50};
const dayKey=(t:number)=>new Date(t).toISOString().slice(0,10);
const open=(t:number)=>{const u=String(FOUNDER.until||'').trim();if(!u)return true;const end=Date.parse(u+'T23:59:59Z');return !(end>0)||t<=end};
export const is=()=>!!C.S.ach?.founder;
/* note today as a play day; returns true when this call made the player a Founder */
export function check():boolean{const a=C.S.ach;if(!a||a.founder)return false;const t=C.srvNow();if(!open(t))return false;
 const d=a.fdays||(a.fdays=[]),k=dayKey(t);if(!d.includes(k)){d.push(k);if(d.length>10)d.shift()}
 if(d.length<Math.max(1,FOUNDER.days|0))return false;a.founder={t,d:[...d]};delete a.fdays;return true}
