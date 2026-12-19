// First session, one thing at a time: a brand new player meets the side systems (missions, album, rival, events,
// daily reward, the gift bubble) one by one as they play, each with a short "new" note, instead of all at once.
// State lives in S.ach.ul, which every reset keeps. Saves from before 0.54.0 have no S.ach.ul, so for them everything is open as before.
import * as C from './core';
import {t as tr} from './i18n';
export type UL={k:string,n:string,d:string,ok:(s:any)=>boolean};
const me=(s:any)=>s.ach?.maxEra||s.era||1;
/* in the order a new player meets them; the bot (FIRST=1) prints the minute each one opens */
export const UNLOCKS:UL[]=[
 {k:'capsule',n:tr('Gift bubbles'),d:tr('A gift floats by now and then. Tap it for a free boost.'),ok:s=>(s.play||0)>=900||s.resets[0]>=1||me(s)>=2},
 {k:'alb',n:tr('Card album'),d:tr('Every mutation card you pick is collected here. Full rows boost income.'),ok:s=>s.lifeMuts>=4||me(s)>=2},
 {k:'daily',n:tr('Daily reward'),d:tr('Come back every day for a reward. Day 7 is the biggest.'),ok:s=>me(s)>=2},
 {k:'mis',n:tr('Missions'),d:tr('Daily and weekly goals with rewards. Find them in the menu.'),ok:s=>me(s)>=3||(me(s)>=2&&(s.done2||(s.resets[1]||0)>=1))},
 {k:'riv',n:tr('Rival'),d:tr('Another organism races you. Beat its score for a reward.'),ok:s=>me(s)>=4||(me(s)>=3&&(s.play3||0)>=1200)},
 {k:'ev',n:tr('Weekly event'),d:tr('Each week brings a new event with its own bonus.'),ok:s=>me(s)>=4}];
export const byK=(k:string)=>UNLOCKS.find(u=>u.k==k);
export const cond=(u:UL,s:any)=>{try{return !!u.ok(s)}catch(e){return false}};
const st=()=>C.S.ach?.ul;
/* a brand new game: start the one-at-a-time order (called once, at the very first start) */
export function startFresh(){const a=C.S.ach||(C.S.ach={} as any);if(!a.ul)a.ul={t0:Date.now(),o:{},s:{}}}
/* true when the player can see it: always for older saves, otherwise once its condition was met */
export function on(k:string){const u=st();if(!u)return true;if(u.o[k])return true;const d=byK(k);return !d}
/* minutes since this game was first started (for analytics) */
export const mins=()=>{const u=st();return u?Math.round((Date.now()-u.t0)/60000):-1};
/* opens what is due; returns what opened just now, so the screen can announce it */
export function tick():UL[]{const u=st();if(!u)return [];const out:UL[]=[];
 for(const d of UNLOCKS)if(!u.o[d.k]&&cond(d,C.S)){u.o[d.k]=Date.now();out.push(d)}return out}
/* opened but not looked at yet: shows a "new" mark */
export const isNew=(k:string)=>{const u=st();return !!u&&!!u.o[k]&&!u.s[k]};
export function seen(k:string){const u=st();if(u&&u.o[k])u.s[k]=1}
export const anyNew=()=>{const u=st();return !!u&&UNLOCKS.some(d=>u.o[d.k]&&!u.s[d.k]&&d.k!='capsule'&&d.k!='daily')};
