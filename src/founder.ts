// Founder reward for players from before release (0.58.1): anyone whose first play is on or before the cutoff (the release date)
// is a Founder candidate and earns five steps over 20 played days, not in a row, also after release.
// 4 days: a leaf beside your name in the rankings. 8, 12, 16 days: 10, 15, 25 Vials. 20 days: the Founder skin and the Founder title.
// Who starts after the cutoff never qualifies. It rewards playing only, never a rating or review. Days count by server time
// (core.srvNow), and only a day later than the last one counted, so moving the phone's date back and forth doesn't help.
// State lives in S.ach.fd (kept by every reset, in cloud save).
import * as C from './core';
/* tunable from Remote Config ("founder"): until = the release date, YYYY-MM-DD (UTC): a first play on or before it qualifies
   (set it on launch day; the built-in date only keeps players who start later out if Remote Config is never set; empty string = everyone),
   the played days for each step, and the Vials each step gives (0 = the step gives something else: the leaf, the skin and title) */
const DEF='2027-01-10';
export const FOUNDER={until:DEF,steps:[4,8,12,16,20],vials:[0,10,15,25,0]};
export type Fd={n:number,l:string,g:number,f:string};
const dayKey=(t:number)=>new Date(t).toISOString().slice(0,10);
/* a date that doesn't read as YYYY-MM-DD falls back to the built-in one, so a typo in Remote Config never lets everyone in */
const inTime=(day:string)=>{const u=String(FOUNDER.until??'').trim();return !u||day<=(/^\d{4}-\d\d-\d\d$/.test(u)?u:DEF)};
/* the steps as given, cleaned: whole days, rising, at least one */
export const steps=()=>{const s:number[]=[];for(const v of Array.isArray(FOUNDER.steps)?FOUNDER.steps:[]){const d=Math.floor(+v);if(d>0&&d>(s[s.length-1]||0))s.push(d)}return s.length?s:[20]};
export const vials=(i:number)=>Math.max(0,Math.floor(+(FOUNDER.vials||[])[i]||0));
export const goal=()=>{const s=steps();return s[s.length-1]};
/* my progress; an older save (0.58.0) is carried over: a finished Founder stays one, counted days carry on */
export function fd():Fd{const a=C.S.ach;if(a.fd)return a.fd;
 const f:Fd={n:0,l:'',g:0,f:''};
 if(a.founder){f.n=goal();f.g=steps().length}else if(Array.isArray(a.fdays)&&a.fdays.length){const d=[...a.fdays].sort();f.n=d.length;f.l=d[d.length-1];f.f=d[0]}
 delete a.fdays;return a.fd=f}
export const is=()=>!!C.S.ach?.founder;
export const leaf=()=>is()||(C.S.ach?.fd?.g|0)>=1;
/* a candidate: first played on or before the cutoff (checked each time, so moving the cutoff later in Remote Config lets more in) */
export const ok=()=>{const f=fd().f;return !!f&&inTime(f)};
/* the progress bar shows for a candidate who is not a Founder yet */
export const showBar=()=>!!C.S.ach&&!is()&&ok();
/* the next step not reached yet: its days and its index, or null */
export function next(){const s=steps(),g=fd().g;return g<s.length?{i:g,d:s[g]}:null}
/* note today as a play day; returns the steps this call reached, in order (usually none, sometimes one) */
export function check():number[]{const a=C.S.ach;if(!a||a.founder)return[];
 const t=C.srvNow(),f=fd(),k=dayKey(t);if(!f.f)f.f=k;if(k>f.l){f.n++;f.l=k}if(!inTime(f.f))return[];
 const s=steps(),got:number[]=[];while(f.g<s.length&&f.n>=s[f.g])got.push(f.g++);
 if(f.g>=s.length)a.founder={t,n:f.n};return got}
