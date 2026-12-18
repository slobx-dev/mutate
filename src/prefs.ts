// Player settings that live on this device only (not in the save): number format, battery saver, colour-blind colours.
import {numFmt} from './core';
const KEY='mutate_prefs';
export const P:{sci:number,batt:number,cb:number}=(()=>{try{return Object.assign({sci:0,batt:0,cb:0},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{sci:0,batt:0,cb:0}}})();
/* push the settings into the game: number format for fmt(), body classes for the CSS */
export function apply(){numFmt.sci=!!P.sci;document.body.classList.toggle('batt',!!P.batt);document.body.classList.toggle('cb',!!P.cb)}
export function toggle(k:'sci'|'batt'|'cb'){P[k]=P[k]?0:1;try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}apply()}
/* battery saver: draw the organism at most 20 times a second and skip the particle effects */
export const saver=()=>!!P.batt;
