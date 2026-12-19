import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/lilita-one/latin-400.css';
/* latin-ext: č, ć, š, ž, đ for Serbian and other European languages */
import '@fontsource/nunito/latin-ext-600.css';
import '@fontsource/nunito/latin-ext-800.css';
import '@fontsource/lilita-one/latin-ext-400.css';
import './style.css';
import * as C from './core';
import {T as Tr,t as tr,LANGS,lang,setLang} from './i18n';
import * as SC from './scene';
import * as M from './monet';
import * as LU from './labui';
import * as F from './fx';
import * as HP from './help';
import {labOffline,labAlert} from './lab';
import * as LA from './lab';
import * as X from './lab2';
import * as AU from './audio';
import {App as CapApp} from '@capacitor/app';
import * as CU from './cloudui';
import * as ST from './stats';
import * as XU from './xtraui';
import * as NF from './notify';
import * as XP from './xtra';
import * as TR from './track';
import * as PR from './prefs';
PR.apply();
if((import.meta as any).env?.VITE_DIAG==='1')setTimeout(()=>import('./diag').then(m=>m.run()),6000);
import * as WN from './whatsnew';
import * as UL from './unlock';
import * as CO from './coop';
import * as FD from './founder';
const {G1,G2,G3,G4,G5,G6,G7,G8,G9,G10,ERAS,ALL,R,EP,CUR,ERA_NAME,ERA_COL,UNIT,fmt,lv,nextMile,mileX,has}=C;

const KEY='mutate_save_v1';
export const VER='0.58.1';
/* crash log: the last few script errors, sent along with "Send feedback" */
const ERRK='mutate_errs';
function logErr(m){try{const a=JSON.parse(localStorage.getItem(ERRK)||'[]');a.push(new Date().toISOString().slice(5,16).replace('T',' ')+' '+String(m).slice(0,240));localStorage.setItem(ERRK,JSON.stringify(a.slice(-8)))}catch(e){}}
addEventListener('error',(e:any)=>logErr((e.message||'error')+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',(e:any)=>logErr('promise: '+(e.reason?.message||e.reason)));
let mode:any=1,tab='e3';
/* each era tab remembers how far down you scrolled, so switching back lands where you were */
const tabY:Record<string,number>={};
try{C.load(JSON.parse(localStorage.getItem(KEY)))}catch(e){C.load(null)}
const S=()=>C.S;
/* open on the era the player is in (it started on era 3 for everyone past it) */
tab='e'+(S().era||1);
M.init();setTimeout(()=>{TR.props();TR.remoteConfig()},1500);

const $=(id:string):any=>document.getElementById(id);
const T=(e:Event):any=>e.target;
const qty=g=>mode=='max'?Math.max(1,C.maxN(g)):mode=='next'?nextMile(lv(g))-lv(g):mode;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');
const need=(c,have)=>have<c?`<small>${Tr`need ${fmt(c-have)}`}</small>`:'';
const tm=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:s>=60?`${Math.floor(s/60)}m ${Math.floor(s%60)}s`:`${Math.ceil(s)}s`;
const x2=v=>'x'+(v>=100?fmt(v):v.toFixed(2));

/* small UI icons (stroke, current color) */
const IP:any={x:'<path d="M-6 -6 L6 6 M6 -6 L-6 6"/>',pause:'<path d="M-4 -7 V7 M4 -7 V7"/>',play:'<path d="M-4 -7 L7 0 L-4 7Z" fill="currentColor"/>',clock:'<circle r="8"/><path d="M0 -4 V0 L3 3"/>',
 bolt:'<path d="M2 -9 L-5 1 H0 L-2 9 L5 -1 H0Z" fill="currentColor"/>',coin:'<circle r="8"/><circle r="4"/>',
 warp:'<path d="M-8 -6 L0 0 L-8 6Z M0 -6 L8 0 L0 6Z" fill="currentColor"/>',dna:'<path d="M-5 -9 C5 -4 -5 4 5 9 M5 -9 C-5 -4 5 4 -5 9 M-3 -5 h6 M-3 5 h6"/>',
 mail:'<rect x="-8" y="-6" width="16" height="12" rx="2"/><path d="M-8 -5 L0 1 L8 -5"/>',restart:'<path d="M-7 -1 A7 7 0 1 0 -4 -6 M-5 -10 V-5 H0"/>',
 tree:'<circle cy="-6" r="3"/><circle cx="-6" cy="5" r="3"/><circle cx="6" cy="5" r="3"/><path d="M0 -3 V1 M0 1 L-5 3 M0 1 L5 3"/>',lock:'<rect x="-6" y="-2" width="12" height="9" rx="2"/><path d="M-4 -2 V-5 a4 4 0 0 1 8 0 V-2"/>',
 up:'<path d="M0 8 V-7 M-5 -2 L0 -7 L5 -2"/>',target:'<circle r="8"/><circle r="4"/><circle r="1" fill="currentColor"/>',auto:'<path d="M-7 -2 A7 7 0 0 1 6 -4 M7 2 A7 7 0 0 1 -6 4 M6 -8 V-4 H2 M-6 8 V4 H-2"/>',
 skull:'<path d="M-7 1 a7 7 0 1 1 14 0 v3 h-3 v4 h-8 v-4 h-3z"/><circle cx="-3" cy="0" r="1.5" fill="currentColor"/><circle cx="3" cy="0" r="1.5" fill="currentColor"/>',
 gift:'<rect x="-8" y="-3" width="16" height="11" rx="1"/><path d="M0 -3 V8 M-8 1 H8 M0 -3 C-6 -10 -8 -3 0 -3 C6 -10 8 -3 0 -3"/>',shield:'<path d="M0 -9 L7 -6 V0 C7 5 3 8 0 9 C-3 8 -7 5 -7 0 V-6Z"/>',
 star:'<path d="M0 -9 L2.6 -3 L9 -2.8 L4 1.4 L5.6 8 L0 4.4 L-5.6 8 L-4 1.4 L-9 -2.8 L-2.6 -3Z" fill="currentColor"/>',bag:'<path d="M-7 -3 H7 L6 8 H-6Z M-3 -3 V-5 a3 3 0 0 1 6 0 V-3"/>',
 bones:'<path d="M-6 6 L6 -6"/><circle cx="-7" cy="5" r="2"/><circle cx="-5" cy="7" r="2"/><circle cx="7" cy="-5" r="2"/><circle cx="5" cy="-7" r="2"/>',bang:'<circle r="3" fill="currentColor"/><path d="M0 -9 V-6 M0 6 V9 M-9 0 H-6 M6 0 H9 M-6 -6 L-4 -4 M4 4 L6 6 M6 -6 L4 -4 M-4 4 L-6 6"/>',
 trophy:'<path d="M-6 -8 H6 V-3 a6 6 0 0 1 -12 0Z M-6 -6 H-9 V-4 a3 3 0 0 0 3 3 M6 -6 H9 V-4 a3 3 0 0 1 -3 3 M0 3 V6 M-4 8 H4"/>',
 bell:'<path d="M-6 4 C-6 -1 -5 -8 0 -8 C5 -8 6 -1 6 4 Z M-8 5 H8 M-2 8 H2"/>',globe:'<circle r="8"/><path d="M-8 0 H8 M0 -8 C-4 -3 -4 3 0 8 C4 3 4 -3 0 -8"/>',lab:'<path d="M-3 -8 H3 M-2 -8 V-2 L-7 7 H7 L2 -2 V-8"/>',vial:'<g stroke-linejoin="round"><path d="M-3.6 -7.5 V4.6 a3.6 3.6 0 0 0 7.2 0 V-7.5 Z" fill="#05262c" stroke="#05262c" stroke-width="4"/><path d="M-3.6 -0.5 V4.6 a3.6 3.6 0 0 0 7.2 0 V-0.5 Z" fill="#3ff2ff" stroke="none"/><path d="M-3.6 -7.5 V4.6 a3.6 3.6 0 0 0 7.2 0 V-7.5" fill="none" stroke="#e8fff8" stroke-width="1.6"/><rect x="-5.4" y="-10.6" width="10.8" height="3.6" rx="1.3" fill="#e8fff8" stroke="#05262c" stroke-width="1.6"/><path d="M-1.6 1 V4.2" stroke="#ffffff" stroke-width="1.3" opacity=".85"/></g>'};
/* one icon per resource (era), drawn in the era colour */
const RES=['<path d="M0 -9 C5 -3 7 0 7 3 a7 7 0 0 1 -14 0 C-7 0 -5 -3 0 -9Z" fill="currentColor" stroke="none"/>',
 '<circle cx="-4" cy="-3" r="4.5" fill="currentColor" stroke="none"/><circle cx="4.5" cy="-2" r="3.5" fill="currentColor" stroke="none"/><circle cx="0" cy="5" r="4.5" fill="currentColor" stroke="none"/>',
 '<path d="M2 -10 L-6 1 H0 L-2 10 L6 -1 H0Z" fill="currentColor" stroke="none"/>',
 '<circle cx="-4" cy="-4" r="3" fill="currentColor" stroke="none"/><circle cx="5" cy="-3" r="2.5" fill="currentColor" stroke="none"/><path d="M-9 8 a5 5 0 0 1 10 0Z M1 8 a4 4 0 0 1 8 0Z" fill="currentColor" stroke="none"/>',
 '<path d="M-4 4 a6.5 6.5 0 1 1 8 0 V7 H-4Z" fill="currentColor" stroke="none"/><path d="M-3 9.5 H3"/>',
 '<circle r="8.5" fill="currentColor" stroke="none"/><circle r="5" stroke="#0006"/>',
 '<rect x="-6" y="-6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/><path d="M-3 -9 V-6 M3 -9 V-6 M-3 6 V9 M3 6 V9 M-9 -3 H-6 M-9 3 H-6 M6 -3 H9 M6 3 H9"/>',
 '<path d="M0 -10 L2.8 -3.2 L10 -3 L4.4 1.6 L6.2 9 L0 4.8 L-6.2 9 L-4.4 1.6 L-10 -3 L-2.8 -3.2Z" fill="currentColor" stroke="none"/>',
 '<circle r="3" fill="currentColor" stroke="none"/><path d="M-6 -6 a8.5 8.5 0 0 0 0 12 M6 -6 a8.5 8.5 0 0 1 0 12 M-9 -9 a12.7 12.7 0 0 0 0 18 M9 -9 a12.7 12.7 0 0 1 0 18"/>',
 '<path d="M0 0 m0 -1 a1 1 0 1 1 -1 1 a3 3 0 0 1 3 -3 a5 5 0 0 1 5 5 a7 7 0 0 1 -7 7 a9 9 0 0 1 -9 -9" stroke-width="2.4"/>'];
const RI=(i:number,col=ERA_COL[i])=>`<svg class="i" viewBox="-12 -12 24 24" style="color:${col}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${RES[i]}</svg>`;
const CELLI=`<svg class="i" viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="-3" r="6"/><circle cx="4" r="5"/></svg>`;
let PAST=false;
const ic=(k:string,col='')=>`<svg class="i" viewBox="-12 -12 24 24" ${col?`style="color:${col}"`:''} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IP[k]}</svg>`;

/* icons */
const ICOL=[['#7cf2c4','#5fd4e8','#9be37c','#c88bff','#ffd166'],['#ff9bd2','#ffb86b','#9be37c','#6fd3ff','#ffd166'],['#ffb86b','#ff7a59','#6fd3ff','#ffffff','#ffd166'],['#8fd16a','#d9a066','#6fd3ff','#ff7a59','#ffd166'],['#ffcf6b','#ff9b5a','#e8e0c8','#c88bff','#9fb4c8']];
const LATEIC=[
 [c=>`<path d="M-13 10 h26 M-10 10 v-8 h6 v8 M2 10 v-14 h8 v14" stroke="${c}" stroke-width="2.5" fill="none"/>`,c=>`<path d="M-12 -2 l12 -10 l12 10 z" fill="${c}"/><rect x="-9" y="-2" width="18" height="12" fill="none" stroke="${c}" stroke-width="2.5"/>`,c=>`<path d="M-14 12 q14 -28 28 0" stroke="${c}" stroke-width="3" fill="none"/><path d="M0 12 v-18" stroke="${c}" stroke-width="2" stroke-dasharray="3 3"/>`,c=>`<path d="M-12 12 v-14 l12 -10 l12 10 v14z" fill="none" stroke="${c}" stroke-width="2.5"/><circle cy="0" r="3" fill="${c}"/>`,c=>`<path d="M-12 12 v-10 h6 v-8 h12 v8 h6 v10z" fill="${c}"/><circle cy="-12" r="3" fill="${c}"/>`],
 [c=>`<circle r="10" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="5 3"/><circle r="4" fill="${c}"/>`,c=>`<path d="M-14 6 h28 M-14 -2 h28" stroke="${c}" stroke-width="2.5"/>${[-10,-4,2,8].map(x=>`<path d="M${x} -6 v16" stroke="${c}" stroke-width="2"/>`).join('')}`,c=>`<path d="M-12 12 v-24 M12 12 v-24 M-12 -8 q12 8 24 0" stroke="${c}" stroke-width="2.5" fill="none"/>`,c=>`<rect x="-9" y="-9" width="18" height="18" rx="2" fill="${c}"/>${[-6,0,6].map(v=>`<path d="M${v} -13 v4 M${v} 9 v4 M-13 ${v} h4 M9 ${v} h4" stroke="${c}" stroke-width="2"/>`).join('')}`,c=>`<circle r="12" fill="none" stroke="${c}" stroke-width="2"/><ellipse rx="5" ry="12" fill="none" stroke="${c}" stroke-width="2"/><path d="M-12 0 h24" stroke="${c}" stroke-width="2"/>`],
 [c=>`<circle r="5" fill="${c}"/><path d="M-13 -5 l6 3 M13 5 l-6 -3" stroke="${c}" stroke-width="4"/>`,c=>`<circle r="11" fill="${c}"/><circle cx="-4" cy="-3" r="3" fill="#0004"/><circle cx="4" cy="5" r="2" fill="#0004"/>`,c=>`<path d="M-10 -6 l8 -6 l10 4 l2 10 l-8 8 l-10 -4z" fill="${c}"/>`,c=>`<circle r="11" fill="${c}"/><path d="M-11 0 q11 6 22 0" stroke="#0003" stroke-width="3" fill="none"/>`,c=>`<circle r="6" fill="${c}"/><ellipse rx="15" ry="5" fill="none" stroke="${c}" stroke-width="2.5"/>`],
 [c=>`<path d="M0 -13 l4 8 h-8z M0 -5 v14" stroke="${c}" stroke-width="2" fill="${c}"/><path d="M-6 12 l6 -4 l6 4" stroke="${c}" stroke-width="2" fill="none"/>`,c=>`<circle r="11" fill="none" stroke="${c}" stroke-width="4"/><circle r="5" fill="${c}" opacity=".5"/>`,c=>`${[-8,0,8].map((x,k)=>`<path d="M${x-4} ${6-k%2*6} l4 -8 l4 8z" fill="${c}"/>`).join('')}`,c=>`${[0,1,2,3,4].map(a=>`<circle cx="${Math.cos(a*1.257)*10}" cy="${Math.sin(a*1.257)*10}" r="3" fill="${c}"/>`).join('')}<circle r="4" fill="${c}"/>`,c=>`<path d="M0 0 m-12 0 a12 12 0 1 0 24 0 a6 6 0 1 0 -12 0 a3 3 0 1 0 6 0" stroke="${c}" stroke-width="2.5" fill="none"/><circle r="2" fill="${c}"/>`],
 [c=>`<circle r="7" fill="none" stroke="${c}" stroke-width="2"/><circle r="12" fill="none" stroke="${c}" stroke-width="1" stroke-dasharray="2 3"/><circle r="2" fill="${c}"/>`,c=>`<path d="M-10 -12 h20 l-20 24 h20z" fill="none" stroke="${c}" stroke-width="2.5"/>`,c=>`<rect x="-10" y="-10" width="14" height="14" fill="none" stroke="${c}" stroke-width="2"/><rect x="-4" y="-4" width="14" height="14" fill="none" stroke="${c}" stroke-width="2"/>`,c=>`<circle r="11" fill="#000" stroke="${c}" stroke-width="3"/><circle r="4" fill="${c}"/>`,c=>`<ellipse rx="13" ry="8" fill="none" stroke="${c}" stroke-width="2.5"/><circle r="5" fill="${c}"/><circle r="2" fill="#000"/>`]];
function icon(i,era){if(era>=6)return `<svg width="34" height="34" viewBox="-17 -17 34 34">${LATEIC[era-6][i](ERA_COL[era-1])}</svg>`;const c=ICOL[era-1][i];
 const A=[[
 `<circle r="7" fill="${c}"/>${[0,1,2,3,4,5,6,7].map(a=>`<line x1="${Math.cos(a*.785)*8}" y1="${Math.sin(a*.785)*8}" x2="${Math.cos(a*.785)*14}" y2="${Math.sin(a*.785)*14}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('')}`,
 `<circle r="13" fill="none" stroke="${c}" stroke-width="2"/><circle r="6" cx="2" cy="2" fill="${c}"/>`,
 `<ellipse cx="-4" rx="8" ry="6" fill="${c}"/><path d="M4 0 q5 -6 10 0 t 3 6" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
 `<circle cx="-6" cy="-4" r="5" fill="${c}"/><circle cx="6" cy="-2" r="4" fill="${c}"/><circle cx="0" cy="7" r="5" fill="${c}"/>`,
 `<circle r="13" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="4 4"/><circle r="5" fill="${c}"/>`],[
 `${[[-6,-5],[6,-5],[0,5],[-9,6],[9,6]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${c}"/>`).join('')}`,
 `${[-10,0,10].map(y=>`<rect x="-13" y="${y-3}" width="26" height="6" rx="3" fill="${c}"/>`).join('')}`,
 `<path d="M-14 8 q7 -16 14 -6 t14 -4 v10 z" fill="${c}"/><circle cx="-4" cy="-6" r="3" fill="${c}"/>`,
 `<path d="M-10 13 v-20 q10 -10 20 0 v20 z" fill="none" stroke="${c}" stroke-width="3"/><circle cy="-2" r="3" fill="${c}"/>`,
 `${[-9,0,9].map((x,i)=>`<path d="M${x} 14 v-${10+i%2*8} m0 4 l-4 -4 m4 4 l4 -4" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('')}`],[
 `<path d="M-13 -8 q13 -8 26 0 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 z M-13 8 q13 8 26 0" fill="${c}" stroke="${c}" stroke-width="2"/>`,
 `<path d="M-6 -12 q14 0 12 12 q-2 12 -12 10 q-8 -2 -4 -10 q4 -6 4 -12z" fill="${c}"/>`,
 `<path d="M-12 10 L2 -12 L12 10 Q0 4 -12 10z" fill="${c}"/>`,
 `<ellipse rx="13" ry="9" fill="${c}"/><circle r="5" fill="#073940"/><circle cx="2" cy="-2" r="1.6" fill="#fff"/>`,
 `<path d="M0 -13 L0 13 M0 -4 L-11 -11 M0 -4 L11 -11 M0 5 L-11 12 M0 5 L11 12" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><circle r="4" fill="${c}"/>`],[
 `${[[-8,4],[0,-4],[8,4]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="6" ry="4" fill="${c}"/><circle cx="${p[0]+5}" cy="${p[1]-3}" r="2.5" fill="${c}"/>`).join('')}`,
 `<path d="M-13 4 q13 14 26 0" stroke="${c}" stroke-width="3" fill="none"/><ellipse cx="-4" cy="0" rx="4" ry="5" fill="#f4ecd8"/><ellipse cx="4" cy="0" rx="4" ry="5" fill="#f4ecd8"/>`,
 `<path d="M-13 6 q6 -10 12 -2 q6 -12 14 -6" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 -11 l5 3 l-5 3" stroke="${c}" stroke-width="2.5" fill="none"/>`,
 `${[-9,0,9].map(x=>`<path d="M${x-4} 8 l4 -16 l4 16" fill="${c}"/>`).join('')}`,
 `<circle r="12" fill="none" stroke="${c}" stroke-width="2"/>${[0,1,2,3,4,5].map(a=>`<circle cx="${Math.cos(a*1.047)*8}" cy="${Math.sin(a*1.047)*8}" r="2.5" fill="${c}"/>`).join('')}<circle r="3" fill="${c}"/>`],[
 `<path d="M-6 12 q-8 -10 0 -20 q2 8 6 4 q6 8 0 16z" fill="${c}"/><circle cx="8" cy="0" r="3" fill="${c}"/><path d="M5 12 l3 -9 l3 9" stroke="${c}" stroke-width="2" fill="none"/>`,
 `<rect x="-13" y="-11" width="26" height="22" rx="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M-9 6 l5 -8 l4 5 l3 -4 l6 7" stroke="${c}" stroke-width="2" fill="none"/>`,
 `<circle cy="-6" r="6" fill="${c}"/><path d="M-10 13 q10 -16 20 0z" fill="${c}"/><path d="M9 -4 v16" stroke="${c}" stroke-width="2"/>`,
 `<circle r="11" fill="none" stroke="${c}" stroke-width="2"/><path d="M0 -11 v22 M-11 0 h22" stroke="${c}" stroke-width="1.5"/><circle cx="4" cy="-4" r="2.5" fill="${c}"/>`,
 `${[0,1,2,3,4,5,6].map(a=>`<rect x="${Math.cos(a*.9)*11-2}" y="${Math.sin(a*.9)*7-5}" width="4" height="10" rx="1" fill="${c}"/>`).join('')}`]];
 return `<svg width="34" height="34" viewBox="-17 -17 34 34">${A[era-1][i]}</svg>`}
const EPI=[`<circle r="4" fill="#7cf2c4"/>${[0,1,2,3,4,5].map(a=>`<circle cx="${Math.cos(a)*11}" cy="${Math.sin(a)*11}" r="2.5" fill="#bff7e3"/>`).join('')}`,
 `<path d="M0 12 V-2 M0 -2 q-8 -4 -8 -12 M0 -2 q8 -4 8 -12 M0 4 q-6 0 -10 -6 M0 4 q6 0 10 -6" stroke="#ff9bd2" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
 `<path d="M-12 -6 q12 -10 24 0 q-12 22 -24 0z" fill="none" stroke="#ffb86b" stroke-width="2.5"/><path d="M-6 -2 l6 6 l6 -6" stroke="#ffb86b" stroke-width="2" fill="none"/>`,
 `<path d="M-12 8 q6 -14 12 -4 q6 -14 12 -2" stroke="#8fd16a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 -10 l5 3 l-5 3" stroke="#8fd16a" stroke-width="2.5" fill="none"/>`,
 `<path d="M0 -12 l3 8 h8 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 h8z" fill="#ffcf6b"/>`,
 ...['#ffd34d','#7fd8ff','#b9a6ff','#ff7ad9','#e6dcff'].map((c,k)=>`<circle r="${5+k}" fill="none" stroke="${c}" stroke-width="3"/><circle r="12" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 3"/><circle r="2.5" fill="${c}"/>`)];

/* shop */
function rowsHTML(list,era){return list.map((g,i)=>{const u=C.unlockedFor(list,i);return `<div class="item ${u?'':'locked'}"><div class="ic">${icon(i,era)}</div>
 <div><h3 class="${tr(g.n).length>15?'long':''}">${u?tr(g.n):ic('lock')} <span class="lv" id="l_${g.id}"></span></h3><p id="p_${g.id}">${u?tr(g.d):''}</p><div class="msr"><div class="ms"><i id="m_${g.id}"></i></div><b id="x_${g.id}"></b></div></div>
 <button class="buy" id="b_${g.id}" data-g="${ALL.indexOf(g)}"></button></div>`}).join('')}
const goalRow=(id,title,desc,col)=>`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle r="12" fill="${col}" opacity=".3"/><circle cx="-5" cy="-3" r="5" fill="${col}"/><circle cx="5" cy="-3" r="5" fill="${col}"/><circle cy="6" r="5" fill="${col}"/></svg></div>
 <div><h3>${tr(title)}</h3>${PAST?'':`<p>${tr(desc)}</p>`}</div><button class="buy" id="${id}"></button></div>`;
const presRow=i=>`<div class="item pres"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34">${EPI[i]}</svg></div>
 <div><h3>${tr(EP[i].n)} <span class="lv" id="pp_${i}"></span> <button class="info" data-info="${i}" aria-label="${Tr`About ${tr(EP[i].n)}`}">?</button></h3><p id="pd_${i}"></p></div><button class="buy" id="b_pres${i}" data-p="${i}"></button></div>`;
const connRow=i=>`<div class="conn" id="conn_${i}"></div>`;
const tapBox=()=>`<div class="tapbox"><h3>${Tr`Tap upgrades`} <span id="tapinfo"></span></h3><div class="tapgrid">${C.TU.map((u,j)=>`<button class="tb" id="tb_${j}" data-tu="${j}"><b>${tr(u.n)}</b><span id="td_${j}"></span><em id="tc_${j}"></em></button>`).join('')}</div></div>`;
const TABN=[tr('Amoeba'),tr('Colony'),tr('Creature'),tr('Species'),tr('Tribe'),tr('Civ'),tr('Industry'),tr('Space'),tr('Galaxy'),tr('Cosmic')];
const tabN=(i:number)=>i==9&&S().depth?C.depthName(S().depth):tr(TABN[i]);
const PARTS=['amoeba parts','colony parts','organs','species traits','tribe skills','buildings','machines','space works','star works','mind parts'];
const chips=(names,n,col)=>`<div class="chips">${names.map((b,k)=>`<span class="biome ${k<n?'done':k==n?'next':''}" style="${k<n?'background:'+col+'55':''}">${k<=n?tr(b):'???'}</span>`).join('')}</div>`;
const projRow=(id,title,desc,col)=>`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M-13 12 L0 -13 L13 12Z" fill="none" stroke="${col}" stroke-width="3"/><circle cy="4" r="4" fill="${col}"/></svg></div><div><h3>${tr(title)}</h3>${PAST?'':`<p>${tr(desc)}</p>`}</div><button class="buy" id="${id}"></button></div>`;
const QM:any[]=[1,10,100,'next','max'],mLabel=m=>m=='max'?Tr`Max`:m=='next'?Tr`Next`:'x'+m;
function shopHTML(){const s=S(),cur=s.era;PAST=+tab.slice(1)<cur;
 const divide=`<div class="item divide"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle cx="-6" r="8" fill="#ff7a59"/><circle cx="6" r="8" fill="#ff9b7d"/></svg></div>
 <div><h3>${Tr`Divide`} <span class="lv" id="divc"></span></h3><p>${s.era>=2?Tr`Cells boost Biomass`:Tr`Cells x2 · ${ic('target')} 1,024`}</p></div><button class="buy" id="b_div"></button></div>`;
 const pres=i=>s.era>i&&s.run[i]>=EP[i].base*.3?presRow(i):'';
 const tb=n=>n==cur?tapBox():'';
 const qbtn=`<button class="qcyc" data-qc="1" aria-label="${Tr`Buy amount, tap to change`}"><small>${Tr`Buy`}</small>${mLabel(mode)}</button>`;
 if(s.era==1)return `<div class="shead qbar"><div class="tabs"><button data-t="e1" class="on" aria-label="${tabN(0)}" style="--c:${ERA_COL[0]}">${RI(0)}<span>${tabN(0)}</span></button></div>${qbtn}</div>`+connRow(0)+HP.stepsHTML(0)+divide+pres(0)+tapBox()+rowsHTML(G1,1);
 /* from era 2 on, the era tabs and the buy amount share one pinned bar: the amount is one button that cycles x1, x10, x100, Next, Max */
 const tabs=`<div class="shead"><div class="tabs">${[...Array(cur)].map((_,k)=>cur-k).map(n=>`<button data-t="e${n}" class="${tab=='e'+n?'on':''}" aria-label="${tabN(n-1)}" style="--c:${ERA_COL[n-1]}">${RI(n-1)}${tab=='e'+n?`<span>${tabN(n-1)}</span>`:''}</button>`).join('')}</div>${qbtn}</div>`;
 const auto=(n,what)=>n<cur?`<div class="toggle abrow"><span class="abl">${ic('auto')}<span><b>${Tr`Auto-buy`}</b><i id="abN" class="abn">${s.autoBuy?Tr`spends ${abPct()}%`:Tr`off`}</i></span></span><span class="abpct">${C.AUTOPCT.map(p=>`<button data-ap="${p}" class="${C.autoFrac()==p?'on':''}" aria-label="${Tr`Spend ${p*100}%`}">${p*100}</button>`).join('')}</span><button id="ab" class="${s.autoBuy?'on':''}">${s.autoBuy?Tr`On`:Tr`Off`}</button></div>`:'';
 const presAll=C.beyondOpen()?`<div class="item pres"><div class="ic">${ic('restart','#9be37c')}</div><div><h3>${Tr`Reset every ready era`}</h3>${PAST?'':`<p>${Tr`Runs each era reset that now gives at least x1.5 to its income.`}</p>`}</div><button class="buy" id="b_presall"></button></div>`:'';
 const head=n=>tabs+connRow(n-1)+HP.stepsHTML(n-1)+auto(n,PARTS[n-1])+presAll;
 if(tab=='e1')return head(1)+divide+pres(0)+rowsHTML(G1,1);
 if(tab=='e2'){const J=[['f',Tr`Feeders`],['m',Tr`Movers`],['d',Tr`Defenders`]];
  const jobs=`<div class="jobs"><h3>${Tr`Cell jobs`}</h3>${J.map(j=>`<div class="job"><div><b>${j[1]}</b><p id="jd_${j[0]}"></p></div><span class="pct" id="jp_${j[0]}"></span><button data-j="${j[0]}" data-s="-1" aria-label="${Tr`Less ${j[1]}`}">&minus;</button><button data-j="${j[0]}" data-s="1" aria-label="${Tr`More ${j[1]}`}">+</button></div>`).join('')}</div>`;
  return head(2)+goalRow('b_goal2',tr('Multicellularity'),tr('Become one organism. Completes the Colony era.'),'#ffd166')+pres(1)+tb(2)+jobs+rowsHTML(G2,2)}
 if(tab=='e3')return head(3)+goalRow('b_goal3',tr('Brain'),tr('Evolve a brain. Completes the Creature era.'),'#ffb86b')+pres(2)+tb(3)+rowsHTML(G3,3);
 if(tab=='e4'){const bi=`<div class="jobs biomes"><h3>${ic('globe')} ${s.biome}/5 <span class="lv">${RI(3)} ${x2(C.biomeM())}</span></h3>${C.BIOMES.map((b,k)=>`<span class="biome ${k<s.biome?'done':k==s.biome?'next':''}">${k<=s.biome?tr(b.n):'???'}</span>`).join('')}</div>`;
  const settle=s.biome<5?`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M-14 10 L-4 -8 L2 2 L7 -4 L14 10Z" fill="#8fd16a"/><circle cx="8" cy="-10" r="3" fill="#ffd166"/></svg></div><div><h3>${tr(C.BIOMES[s.biome].n)}</h3><p>${tr(C.BIOMES[s.biome].d)}. ${Tr`Populate it: Population x1.5, Energy +50%.`}${s.biome==4?' '+Tr`Completes the era.`:''}</p></div><button class="buy" id="b_biome"></button></div>`
   :goalRow('b_goal4',tr('All 5 biomes'),tr('Your species lives everywhere.'),'#8fd16a');
  return head(4)+settle+bi+pres(3)+tb(4)+rowsHTML(G4,4)}
 const rit=`<div class="item goal ritual"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M0 -14 q8 10 4 18 q6 -4 4 -10 q8 10 0 18 h-16 q-8 -10 2 -20 q0 8 4 8 q-6 -6 2 -14z" fill="#ff9b5a"/></svg></div><div><h3>${Tr`Luck ritual`}</h3><p id="ritd">${Tr`Dance around the fire. Roll for a blessing.`}</p></div><button class="buy" id="b_rit"></button></div>`;
 const tech=`<div class="jobs techs"><h3>${Tr`Discoveries`}</h3>${C.TECH.map((tc,k)=>{const own=C.techHas(tc.k),u=C.techUnlocked(k);return `<div class="tech ${own?'done':''}"><div><b>${u||own?tr(tc.n):'???'}</b><p>${u||own?tr(tc.d):Tr`Discover the one before`}</p></div>${own?`<em>${Tr`Known`}</em>`:`<button class="buy sm" id="tc_${tc.k}" data-tech="${tc.k}" ${u?'':'disabled'}></button>`}</div>`}).join('')}</div>`;
 const ritN=n=>n==cur&&C.ritualOn()&&n>=6?rit:'';
 if(tab=='e5')return head(5)+(cur==5||C.ritualOn()?rit:'')+tech+pres(4)+tb(5)+rowsHTML(G5,5);
 if(tab=='e6'){const pr=s.path?C.PATHS.find(p=>p.k==s.path):null;
  const path=`<div class="item"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M0 12 V-4 M0 -4 L-10 -12 M0 -4 L10 -12 M0 -4 V-14" stroke="${pr?pr.col:'#ffd34d'}" stroke-width="3" stroke-linecap="round"/></svg></div><div><h3>${Tr`Age:`} ${pr?`<span style="color:${pr.col}">${tr(pr.n)}</span>`:Tr`not chosen`}</h3><p>${pr?tr(pr.d):Tr`Choose science, faith or war.`}</p></div>${pr?'':`<button class="buy" id="b_path">${Tr`Choose`}</button>`}</div>`;
  const w=s.wonder<5?projRow('b_wonder',C.WONDER[s.wonder],Tr`World wonder, stage ${s.wonder+1}/5. Gold x1.5 each.`+(s.wonder==4?' '+Tr`Completes the era.`:''),'#ffd34d'):goalRow('b_goal6',tr('World wonder'),tr('Finished. Your empire is legendary.'),'#ffd34d');
  return head(6)+path+w+chips(C.WONDER,s.wonder,'#ffd34d')+ritN(6)+pres(5)+tb(6)+rowsHTML(G6,6)}
 if(tab=='e7'){const a=s.ai<5?projRow('b_ai',C.AI[s.ai],Tr`AI project, step ${s.ai+1}/5. Data x1.5 each.`+(s.ai==4?' '+Tr`Completes the era.`:''),'#7fd8ff'):goalRow('b_goal7',tr('The first AI'),tr('It is awake. It wants to see the stars.'),'#7fd8ff');
  const mods=`<div class="jobs techs"><h3>${Tr`Automation`} <span class="lv">· ${Tr`each one Data x2`}</span></h3>${C.MODS.map((m,k)=>{const own=C.modHas(m.k);return `<div class="tech ${own?'done':''}"><div><b>${tr(m.n)}</b><p>${tr(m.d)}</p></div>${own?`<em>${Tr`Running`}</em>`:`<button class="buy" id="md_${m.k}" data-mod="${m.k}"></button>`}</div>`}).join('')}</div>`;
  return head(7)+a+chips(C.AI,s.ai,'#7fd8ff')+mods+ritN(7)+pres(6)+tb(7)+rowsHTML(G7,7)}
 if(tab=='e8'){const l=s.dyson<C.DYSON?`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M0 -14 q7 6 6 16 h-12 q-1 -10 6 -16z" fill="#e8e0ff"/><path d="M-6 2 l-5 8 h5z M6 2 l5 8 h-5z" fill="#ff7a59"/><path d="M-3 12 h6 l-3 5z" fill="#ffd166"/></svg></div><div><h3>${Tr`Dyson panel ${s.dyson+1}/${C.DYSON}`}</h3><p id="lch">${ic('target')} ${Math.round(C.launchOdds()*100)}% · ${Tr`+12% per fail`}</p></div><button class="buy" id="b_launch"></button></div>`
   :goalRow('b_goal8',tr('Dyson sphere'),tr('Your star is wrapped in light-catchers.'),'#b9a6ff');
  return head(8)+l+chips([...Array(C.DYSON)].map((_,k)=>Tr`Panel ${k+1}`),s.dyson,'#b9a6ff')+ritN(8)+pres(7)+tb(8)+rowsHTML(G8,8)}
 if(tab=='e9'){const g=s.allies<C.ALLY_GOAL?`<div class="item goal" id="b_ally"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><ellipse rx="14" ry="6" fill="#ff7ad9"/><ellipse cy="-4" rx="7" ry="6" fill="#ffd0f0"/></svg></div><div><h3>${Tr`Allies ${s.allies}/${C.ALLY_GOAL}`}</h3><p>${Tr`Aliens call about every 2 min. Keep ${RI(8)} <b id="allyc"></b> Influence and tap Ally when they call (next call in <b id="allyt"></b>): ${Math.round(C.allyOdds()*100)}% they join, Influence x2 forever. ${C.ALLY_GOAL} allies finish the era.`}</p></div></div>`
   :goalRow('b_goal9',tr('United galaxy'),tr('Every star speaks with one voice.'),'#ff7ad9');
  return head(9)+g+ritN(9)+pres(8)+tb(9)+rowsHTML(G9,9)}
 const d=s.depth||0,deep=C.canDeeper()?goalRow('b_deeper',C.depthName(d+1),Tr`Go one era deeper. Entropy and its parts reset, the era runs 10% slower, and your next Big Bang gives +${Math.round(C.BEYOND.cp*100*(d+1))}% Cosmic points.`,'#b48cff'):'';
 const c=s.cosmic<5?projRow('b_cos',C.COSMIC[s.cosmic],Tr`Rewrite reality, step ${s.cosmic+1}/5. Entropy x1.5 each.`+(s.cosmic==4?' '+(C.beyondOpen()?Tr`Then: Big Bang or go deeper.`:Tr`Then: Big Bang.`):''),'#e6dcff')+(d&&C.bangReady()?goalRow('b_goal10',tr('Big Bang'),tr('Start a new universe with new laws.'),'#e6dcff'):''):goalRow('b_goal10',tr('Big Bang'),tr('Start a new universe with new laws.'),'#e6dcff')+deep;
 return head(10)+c+chips(C.COSMIC,s.cosmic,'#e6dcff')+ritN(10)+pres(9)+tb(10)+rowsHTML(G10,10);
}
let shopKey='';
function connText(i){const s=S(),c=C.conn,p=v=>v>1.005;const parts=[];
 if(i==0){if(p(c.reefToNut()))parts.push(`${Tr`Coral reef ${x2(c.reefToNut())}`}`);if(p(c.mouthToNut()))parts.push(`${Tr`Mouth ${x2(c.mouthToNut())}`}`);if(s.era>=2)parts.push(`${Tr`Movers ${x2(C.moveM())}`}`)}
 if(i==1){parts.push(`${RI(0)} ${x2(c.nutToBio())}`);parts.push(`${CELLI} ${x2(C.colM())}`);if(p(c.stomToBio()))parts.push(`${Tr`Stomach ${x2(c.stomToBio())}`}`)}
 if(i==0&&p(c.techToNut()))parts.push(`${Tr`Fire ${x2(c.techToNut())}`}`);
 if(i==2){parts.push(`${RI(1)} ${x2(c.bioToEng())}`);if(p(c.biomeToEng()))parts.push(`${Tr`Biomes ${x2(c.biomeToEng())}`}`)}
 if(i==3)parts.push(`${RI(2)} ${x2(c.engToPop())}`);
 if(i==4){parts.push(`${RI(3)} ${x2(c.popToKno())}`);if(C.techK()>1)parts.push(`${Tr`Discoveries ${x2(C.techK())}`}`)}
 if(i>=5){parts.push(`${RI(i-1)} ${x2(C.flow(i))}`);
  const ex=[0,0,0,0,0,1.5**s.wonder,1.5**s.ai*2**Object.keys(s.autoM).length,1.6**s.dyson,2**s.allies,1.5**s.cosmic][i];if(ex>1.005)parts.push(`${['','','','','',tr('Wonder'),tr('Progress'),tr('Dyson'),tr('Allies'),tr('Reality')][i]} ${x2(ex)}`);if(s.path=='sci'&&(i==5||i==6))parts.push(`${Tr`Science ${x2(i==5?2:3)}`}`)}
 if(LU.lmul()>1.005)parts.push(`${ic('lab','#9ef0ff')} ${x2(LU.lmul())}`);
 if(C.deepM()>1.005)parts.push(`${ic('bolt','#ffd166')} ${x2(C.deepM())}`);
 if(s.pts[i])parts.push(`${ic('restart')} ${x2(C.ptsM(i))}`);
 if(C.echoM()>1.005)parts.push(`${ic('tree')} ${x2(C.echoM())}`);
 return parts.map(x=>`<span class="chip">${x}</span>`).join('')}
const goodTime=i=>{const g=C.ptsGain(i);return g>=1&&(1+EP[i].per*(S().pts[i]+g))/C.ptsM(i)>=1.5};
/* only touch the page when the text really changed (less layout work) */
const setH=(e:any,h:string)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},setT=(e:any,t:string)=>{if(e._t!==t){e._t=t;e.textContent=t}};
/* tag one part per era as the best next buy (checked at most every 2 seconds, it costs a few income calculations) */
let bestAt=0,bestId='';
function bestTag(){const now=Date.now();if(now-bestAt<2000&&document.querySelector('#shop .item.best'))return;bestAt=now;
 const id=C.bestNext(+tab.slice(1)-1);if(id===bestId&&document.querySelector('#shop .item.best'))return;bestId=id;
 document.querySelectorAll('#shop .item.best').forEach(e=>e.classList.remove('best'));const b=id&&$('b_'+id);if(b)b.closest('.item')?.classList.add('best')}
function renderShop(){const s=S();
 {const sh=$('shop');const full=(s.ach.maxEra||1)>=2||s.div>0||s.era>1;const sum=Object.values(s.lv as any).reduce((a:number,b:any)=>a+(+b||0),0) as number;
  sh.classList.toggle('e0',!full&&sum<5);sh.classList.toggle('e1',!full&&sum>=5)}
 if(+tab.slice(1)>s.era)tab='e'+s.era;if(s.era==1)tab='e1';
 if(mode!==1&&$('shop').classList.contains('e0'))mode=1;
 {const vi=+tab.slice(1)-1;if(C.view.i!==vi){C.view.i=vi;kids=[]}}
 const k=[s.era,tab,mode,s.autoBuy,s.autoPct,s.biome,Object.keys(s.tech||{}).length,...ERAS.flatMap(l=>l.map((g,i)=>C.unlockedFor(l,i))),...EP.map((_,i)=>s.era>i&&s.run[i]>=EP[i].base*.3),s.path,s.wonder,s.ai,Object.keys(s.autoM).length,s.dyson,s.allies,s.cosmic,s.launchFail,s.allyFail,s.depth||0].join();
 let fixScroll:null|(()=>void)=null;
 if(k!==shopKey){shopKey=k;fixScroll=F.scrollAnchor($('shop'));$('shop').innerHTML=shopHTML();
  /* the tab strip scrolls sideways: keep the chosen era's tab in view after a redraw */
  const on=document.querySelector('#shop .tabs button.on') as HTMLElement|null,bar=on&&on.parentElement;if(on&&bar&&bar.scrollWidth>bar.clientWidth){const l=on.offsetLeft-bar.offsetLeft;bar.scrollLeft=Math.max(0,l-(bar.clientWidth-on.offsetWidth)/2)}}
 for(const g of ALL){const b=$('b_'+g.id);if(!b)continue;const l=lv(g),have=s[g.cur],k=qty(g),c=C.costN(g,k);
  setH(b,`${typeof mode=='string'?'x'+k+'<br>':''}${fmt(c)}${need(c,have)}`);b.disabled=have<c;fill(b,c,have);
  setT($('l_'+g.id),l?'Lv '+l:'');
  if(l){const sy=C.synM(g),e=C.ERAS.findIndex(a=>a.includes(g)),pv=C.synPrev(g),pe=$('p_'+g.id),rate=fmt(C.gp(g)*C.gmul(g))+'/s';
   fitLine(pe,`<span class="r">${rate}</span><span class="ch">${Tr`all x${C.CREW.x}`}</span>${sy>1&&pv?`<span class="ch">${icon(C.ERAS[e].indexOf(pv),e+1)}x${sy}</span>`:''}`);
   pe.dataset.full=`${Tr`${rate} · next x${mileX(l)} at level ${nextMile(l)} · every ${C.PARTN[e]} x${C.CREW.x}${sy>1&&pv?` ${Tr`· boosts ${pv.n} x${sy}`}`:''}`}`;pe.dataset.nm=g.n}
  const nm=nextMile(l),pm=C.prevMile(l);$('m_'+g.id).style.width=Math.min(100,(l-pm)/(nm-pm)*100)+'%';setH($('x_'+g.id),l?`${ic('up')}x${mileX(l)} Lv${nm}`:'')}
 fitRun();
 const db=$('b_div');if(db){const dc=C.divCost();if(s.era==1&&s.cells>=C.GOAL){db.textContent=tr('Evolve');db.disabled=false;fill(db,1,1)}else{db.innerHTML=`x${s.divX}<br>${fmt(dc)}${need(dc,s.nut)}`;db.disabled=s.nut<dc;fill(db,dc,s.nut)}}
 for(const [id,cur,G,d] of [['b_goal2','bio',C.GOALS.g2,'done2'],['b_goal3','eng',C.GOALS.g3,'done3']] as any[]){const gb=$(id);if(!gb)continue;
  if(s[d]){const ev=(d=='done2'&&s.era==2)||(d=='done3'&&s.era==3);gb.textContent=ev?tr('Evolve'):tr('Done');gb.disabled=!ev;fill(gb,1,1)}else{gb.innerHTML=`${fmt(G)}${need(G,s[cur])}`;gb.disabled=s[cur]<G;fill(gb,G,s[cur])}}
 const bb=$('b_biome');if(bb){const c=C.biomeCost();bb.innerHTML=`${fmt(c)}${need(c,s.pop)}`;bb.disabled=s.pop<c;fill(bb,c,s.pop)}
 const bd=$('b_deeper');if(bd&&!bd.dataset.sure){bd.innerHTML=tr('Go deeper');fill(bd,1,1)}
 const pa=$('b_presall');if(pa&&!pa.dataset.sure){const n=C.presAllList().length;pa.innerHTML=n?`${Tr`Reset ${n}`}<small>${n==1?'era':'eras'}</small>`:tr('None<small>ready</small>');pa.disabled=!n;fill(pa,1,n?1:0)}
 const g4=$('b_goal4');if(g4){g4.textContent=s.era==4?tr('Evolve'):tr('Done');g4.disabled=s.era!=4;fill(g4,1,1)}
 for(const t of C.TECH){const b=$('tc_'+t.k);if(!b)continue;b.innerHTML=s.done5&&t.k=='agri'?tr('Evolve'):`${fmt(t.c)}${need(t.c,s.kno)}`;if(s.done5&&t.k=='agri'){b.disabled=s.era!=5;fill(b,1,1)}else if(!b.hasAttribute('data-lock')){b.disabled=!C.techUnlocked(C.TECH.indexOf(t))||s.kno<t.c;fill(b,t.c,s.kno)}}
 const pb2=(id,c,have,lbl?)=>{const b=$(id);if(!b)return;b.innerHTML=lbl||`${fmt(c)}${need(c,have)}`;b.disabled=!lbl&&have<c;fill(b,c,lbl?c:have)};
 if($('b_wonder'))pb2('b_wonder',C.wonderCost(),s.gold);if($('b_ai'))pb2('b_ai',C.aiCost(),s.data);if($('b_launch'))pb2('b_launch',C.launchCost(),s.star);if($('b_cos'))pb2('b_cos',C.cosmicCost(),s.ent);
 if($('allyc'))$('allyc').textContent=fmt(C.allyCost());if($('allyt'))$('allyt').textContent=mmss(conAt-Date.now());
 for(const [k,i] of [['goal6',6],['goal7',7],['goal8',8],['goal9',9],['goal10',10]] as any[]){const b=$('b_'+k);if(b){const ev=s.era==i;b.textContent=ev?(i==10?tr('Big Bang'):tr('Evolve')):tr('Done');b.disabled=!ev;fill(b,1,1)}}
 C.MODS.forEach((m,j)=>{const b=$('md_'+m.k);if(b){const c=C.modCost(j);b.innerHTML=`${fmt(c)}${need(c,s.data)}`;b.disabled=s.data<c;fill(b,c,s.data)}});
 const rb=$('b_rit');if(rb){const l=C.ritualLeft();rb.innerHTML=l>0?`${tm(l)}<small>${Tr`recharging`}</small>`:tr('Roll!');rb.disabled=l>0;fill(rb,1,l>0?1-l/C.ritualCD():1)}
 for(let i=0;i<10;i++){const pb=$('b_pres'+i);if(!pb)continue;const g=C.ptsGain(i);
  $('pp_'+i).textContent=s.pts[i]?`${fmt(s.pts[i])} ${EP[i].p}`:'';
  $('pd_'+i).innerHTML=g>=1?`${ic('restart')} ${UNIT[i]} ${x2(C.ptsM(i))} → <b>${x2(1+EP[i].per*(s.pts[i]+g))}</b>`:`${ic('target')} ${fmt(EP[i].base)} ${UNIT[i]}`;
  if(!pb.dataset.sure){pb.innerHTML=g>=1?`+${fmt(g)}<small>${EP[i].p}</small>`:`${fmt(s.run[i])}<small>${Tr`of ${fmt(EP[i].base)}`}</small>`}
  pb.disabled=g<1;fill(pb,EP[i].base,g>=1?EP[i].base:s.run[i])}
 for(let i=0;i<10;i++)HP.stepsFill(i);
 for(let i=0;i<10;i++){const c=$('conn_'+i);if(c){const t=connText(i);if(c.dataset.t!==t){c.dataset.t=t;c.innerHTML=t}}}
 if($('tb_0')){const i=C.eraI();for(let j=0;j<3;j++){const u=C.TU[j],l=s[u.k][i],c=u.c(i,l),b=$('tb_'+j);$('td_'+j).textContent=l>=u.max?tr('Maxed'):u.d(l);$('tc_'+j).textContent=l>=u.max?'':fmt(c);b.disabled=l>=u.max||s[CUR[i]]<c;fill(b,c,s[CUR[i]])}
  $('tapinfo').textContent=Tr`1 tap = ${C.tapSec(i)}s of income · ${Math.round(C.critChance(i)*100)}% crit x${C.critMul(i)}`}
 for(let i=0;i<10;i++){const pb=$('b_pres'+i);if(pb)pb.closest('.item').classList.toggle('good',goodTime(i))}
 bestTag();
 /* one calm dot per era tab: that era's prestige would give at least x1.5 now */
 document.querySelectorAll('#shop .tabs button[data-t]').forEach((b:any)=>b.classList.toggle('ready',goodTime(+b.dataset.t.slice(1)-1)));
 if($('jp_f')){for(const j of['f','m','d'])$('jp_'+j).textContent=s.jobs[j]*10+'%';
  $('jd_f').textContent=`${Tr`Biomass x${C.feedM().toFixed(1)}`}`;$('jd_m').textContent=`${Tr`Nutrients x${C.moveM().toFixed(2)}`}`;$('jd_d').textContent=`${Tr`Viruses steal ${Math.round(C.virusLoss()*100)}%`}`}
 if(fixScroll)fixScroll()
}
$('shop').addEventListener('click',e=>{const s=S();
 const cn=T(e).closest('.conn');if(cn){msg(HP.breakdown(+cn.id.slice(5)));return}
 const m=T(e).closest('[data-m]');if(m){mode=isNaN(m.dataset.m)?m.dataset.m:+m.dataset.m;renderShop();return}
 if(T(e).closest('[data-qc]')){const i=QM.indexOf(mode);mode=QM[(i+1)%QM.length];AU.sfx('buy');renderShop();return}
 const t=T(e).closest('[data-t]');if(t){const sh=$('shop');tabY[tab]=sh.scrollTop;tab=t.dataset.t;renderShop();sh.scrollTop=tabY[tab]||0;return}
 const ap=T(e).closest('[data-ap]');if(ap){s.autoPct=+ap.dataset.ap;renderShop();save();return}
 if(T(e).closest('#ab')){s.autoBuy=s.autoBuy?0:1;renderShop();return}
 const inf=T(e).closest('[data-info]');if(inf){presInfo(+inf.dataset.info);return}
 const tu=T(e).closest('[data-tu]');if(tu){if(C.buyTap(+tu.dataset.tu)){pulse=.6;renderShop();hud()}return}
 const j=T(e).closest('[data-j]');if(j){C.moveJob(j.dataset.j,+j.dataset.s);renderShop();hud();return}
 const b=T(e).closest('button.buy');if(!b||b.disabled)return;
 if(b.id=='b_biome'){if(C.settle()){burst(s.biome>=5?tr('Everywhere!'):C.BIOMES[s.biome-1].n+'!');kids=[];if(s.done4)setTimeout(win4,900)}renderShop();hud();return}
 if(b.id=='b_goal4'){win4();return}
 if(b.id=='b_path'){pathPick();return}
 if(b.id=='b_wonder'){if(C.buildWonder()){burst(C.WONDER[s.wonder-1]+'!');if(s.done6)setTimeout(()=>winN(6),900)}shopKey='';renderShop();hud();return}
 if(b.id=='b_ai'){if(C.buildAI()){burst(C.AI[s.ai-1]+'!');if(s.done7)setTimeout(()=>winN(7),900)}shopKey='';renderShop();hud();return}
 if(b.id=='b_cos'){if(C.buildCosmic()){burst(C.COSMIC[s.cosmic-1]+'!');if(s.done10)setTimeout(()=>winN(10),900)}shopKey='';renderShop();hud();return}
 if(b.id=='b_launch'){const r=C.launch();if(r){const bb=stage.getBoundingClientRect();rocket(r.ok);popAt(bb.width/2-50,bb.height/2,r.ok?tr('Launch success!'):tr('Rocket exploded!'),r.ok?'#6fe39a':'#ff4d6d',true);if(s.done8)setTimeout(()=>winN(8),1200)}shopKey='';renderShop();hud();return}
 if(b.dataset.mod){if(C.buyMod(b.dataset.mod)){burst(C.MODS.find(m=>m.k==b.dataset.mod).n+'!')}shopKey='';renderShop();hud();return}
 const gm=/^b_goal(6|7|8|9|10)$/.exec(b.id);if(gm){winN(+gm[1]);return}
 if(b.id=='b_deeper'){if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML=tr('Tap again<small>to go deeper</small>');setTimeout(()=>{delete b.dataset.sure},3000);return}delete b.dataset.sure;goDeeper();return}
 if(b.id=='b_presall'){if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML=tr('Tap again<small>to reset</small>');setTimeout(()=>{delete b.dataset.sure},3000);return}
  delete b.dataset.sure;const n=C.prestigeAll();if(n){ST.ev('era_prestige_all',{eras:n});kids=[];AU.sfx('prestige');burst(`${Tr`${n} eras reset!`}`);F.sparksAt(b,'#9be37c',18,90);shopKey='';save();renderShop();hud()}return}
 if(b.id=='b_rit'){const r=C.ritual();if(r){const col=['#6fe39a','#5fb8ff','#c88bff','#ffd166'][r.k];burst(r.n+'!');$('ritd').innerHTML=`<b style="color:${col}">${r.n}</b>: ${r.d}`}renderShop();hud();return}
 if(b.dataset.tech){if(s.done5&&b.dataset.tech=='agri'){win5();return}if(C.buyTech(b.dataset.tech)){const t=C.TECH.find(x=>x.k==b.dataset.tech);burst(t.n+'!');if(s.done5)setTimeout(win5,900)}shopKey='';renderShop();hud();return}
 if(b.dataset.p!=null){const i=+b.dataset.p;if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML=tr('Tap again<small>to reset</small>');setTimeout(()=>{delete b.dataset.sure},3000);return}
  delete b.dataset.sure;const g=C.prestige(i);if(g){TR.use('era_prestige','era'+(i+1));ST.ev('era_prestige',{era:i+1,points:g,min:UL.mins()});kids=[];AU.sfx('prestige');burst(`+${fmt(g)} ${EP[i].p}!`);F.sparksAt(b,'#9be37c',18,90);stageRing(ERA_COL[i]);shopKey='';save()}}
 else if(b.id==='b_div'){if(s.era==1&&s.cells>=C.GOAL){win();return}if(C.divide()){AU.sfx('divide');burst(tr('Cells x')+s.divX+'!');F.sparksAt(b,'#ff9b7d',10,60);if(s.era==1&&s.cells>=C.GOAL)setTimeout(win,900)}}
 else if(b.id==='b_goal2'){if(s.done2&&s.era==2){win2();return}if(C.goal2()){burst(tr('Multicellular!'));setTimeout(win2,900)}}
 else if(b.id==='b_goal3'){if(s.done3){win3();return}if(C.goal3()){burst(tr('A brain!'));setTimeout(win3,900)}}
 else{const g=ALL[+b.dataset.g],m0=C.mileN(C.lv(g));if(C.buy(g,qty(g))){AU.sfx('buy');F.play(b.closest('.item'),'flash');if(C.mileN(C.lv(g))>m0){const it=b.closest('.item');F.play(it,'mile');F.sparksAt(it,'#ffd166',16,80);AU.sfx('mile');burst(`${g.n} x${C.mileX(C.lv(g))}!`)}if(g.cur!='nut'&&g.cur!='bio')shopKey=''}}
 renderShop();hud()});

/* stage */
const svg=$('svg'),stage=$('stage');let pulse=0,kids:any[]=[];
function blobPath(r,t,seed,n=14,sx=1,sy=1){let p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const rr=r*(1+.09*Math.sin(t*1.7+i*1.3+seed)+.06*Math.sin(t*2.9+i*2.1+seed*2));p.push([Math.cos(a)*rr*sx,Math.sin(a)*rr*sy])}
 let d='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=(i?'':`M${((p[n-1][0]+a[0])/2).toFixed(1)} ${((p[n-1][1]+a[1])/2).toFixed(1)}`)+`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`}return d+'Z'}
svg.innerHTML=`<defs><radialGradient id="cg" cx="40%" cy="35%"><stop offset="0" stop-color="#d9fff0"/><stop offset=".45" stop-color="#7cf2c4"/><stop offset="1" stop-color="#1fa588"/></radialGradient>
<radialGradient id="cg2" cx="40%" cy="35%"><stop offset="0" stop-color="#ffe3f1"/><stop offset=".5" stop-color="#ff9bd2"/><stop offset="1" stop-color="#b0437f"/></radialGradient>
<radialGradient id="cg3" cx="40%" cy="30%"><stop offset="0" stop-color="#ffe9cf"/><stop offset=".5" stop-color="#ffb86b"/><stop offset="1" stop-color="#c25a1c"/></radialGradient>
<radialGradient id="cg4" cx="40%" cy="30%"><stop offset="0" stop-color="#eaffd9"/><stop offset=".5" stop-color="#8fd16a"/><stop offset="1" stop-color="#3f7f2a"/></radialGradient>
<radialGradient id="cg5" cx="50%" cy="70%"><stop offset="0" stop-color="#fff6c9"/><stop offset=".45" stop-color="#ffcf6b"/><stop offset="1" stop-color="#e2541c"/></radialGradient>
<radialGradient id="g6" cx="50%" cy="40%"><stop offset="0" stop-color="#fff7cf"/><stop offset=".5" stop-color="#ffd34d"/><stop offset="1" stop-color="#b8860b"/></radialGradient>
<radialGradient id="g7" cx="50%" cy="50%"><stop offset="0" stop-color="#e8fbff"/><stop offset=".5" stop-color="#7fd8ff"/><stop offset="1" stop-color="#1d6f99"/></radialGradient>
<radialGradient id="g8" cx="50%" cy="50%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#fff1b0"/><stop offset="1" stop-color="#ff9b3a"/></radialGradient>
<radialGradient id="g9" cx="50%" cy="50%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffc2ef"/><stop offset="1" stop-color="#9b3fb5"/></radialGradient>
<radialGradient id="g10" cx="50%" cy="50%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e6dcff"/><stop offset="1" stop-color="#6b4fd8"/></radialGradient>
<radialGradient id="kg" cx="40%" cy="35%"><stop offset="0" stop-color="#bff7e3"/><stop offset="1" stop-color="#2bb393"/></radialGradient>
<filter id="glow"><feGaussianBlur stdDeviation="6"/></filter>
<linearGradient id="shadeG" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001a14" stop-opacity=".38"/></linearGradient>
<radialGradient id="glossG" cx="50%" cy="50%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<clipPath id="bodyClip"><use href="#body"/></clipPath></defs>
<g id="bgs"></g><g id="bg0"></g><g id="bg1"></g><g id="motes"></g><g id="bg2"></g><g id="kids"></g><g id="org"><path id="halo" fill="#7cf2c4" opacity=".25" filter="url(#glow)"/><g id="clus"></g><g id="crit"></g><path id="body" fill="url(#cg)" stroke="#c9ffe9" stroke-width="2"/><path id="shade" fill="url(#shadeG)"/><ellipse id="gloss" fill="url(#glossG)" clip-path="url(#bodyClip)" rx="0" ry="0"/>
<circle id="nuc" r="16" fill="#1d7f6c" opacity=".85"/><circle id="nuc2" r="6" fill="#0d5446"/><g id="face"></g><g id="grow"></g></g>`;
const motes=[...Array(26)].map(()=>({x:Math.random()*400-200,y:Math.random()*300-150,r:Math.random()*2+.6,v:Math.random()*.2+.05}));
$('motes').innerHTML=motes.map((m,i)=>`<circle id="mo${i}" r="${m.r}" fill="#9fe" opacity=".35"/>`).join('');
const HEX=[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047),Math.sin(i*1.047)]);
const linCol=()=>C.LINEAGES.find(l=>l.k==S().lineage)?.col;
/* scenery: a still sky and three drifting layers per era, and the organism growing inside its era */
let bgEra=0,gS=-1,gNow=0;const RMQ=matchMedia('(prefers-reduced-motion: reduce)');const still=()=>PR.saver()||RMQ.matches;
function scenery(s,t){if(s.era!=bgEra){bgEra=s.era;const L=SC.layers(s.era);$('bgs').innerHTML=L[0];$('bg0').innerHTML=L[1];$('bg1').innerHTML=L[2];$('bg2').innerHTML=L[3];gS=-1}
 for(let k=0;k<3;k++)$('bg'+k).setAttribute('transform',`translate(${still()?0:SC.driftX(t,k).toFixed(1)} 0)`);
 gNow=SC.growth(s);gS=gS<0?gNow:gS+(gNow-gS)*Math.min(1,.04*fk);const gz=SC.growScale(gS);$('org').setAttribute('transform',`scale(${(gz*(1+sq)).toFixed(3)} ${(gz*(1-sq*.85)).toFixed(3)})`)}
/* squash and stretch: a tap pushes a small spring, the organism widens, then bounces back (0.56.0) */
let sq=0,sqv=0,glK='-';
function squash(n:number){if(still())return;sqv=Math.min(.14,sqv+n)}
function sqStep(fk:number){for(let i=0;i<Math.min(4,Math.ceil(fk));i++){sqv+=-.2*sq-.24*sqv;sq+=sqv}if(Math.abs(sq)<1e-4&&Math.abs(sqv)<1e-4){sq=0;sqv=0}}
/* eyes that blink every few seconds and glance toward the last tap */
const eye={b:0,next:2500,lx:0,ly:0};
function lookAt(x:number,y:number){const b=stage.getBoundingClientRect(),dx=x-(b.left+b.width/2),dy=y-(b.top+b.height/2),d=Math.hypot(dx,dy)||1;eye.lx=dx/d;eye.ly=dy/d}
function eyes(pts:number[][],sz:number){const now=performance.now();if(now>eye.next){eye.b=now;eye.next=now+2500+Math.random()*4000}
 eye.lx*=.985;eye.ly*=.985;const bl=now-eye.b<150?.12:1,px=eye.lx*sz*.32,py=eye.ly*sz*.32;
 return pts.map(([x,y])=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(sz*.82).toFixed(1)}" ry="${(sz*bl).toFixed(1)}" fill="#fff" stroke="#0b3b33" stroke-opacity=".5" stroke-width="1.2"/>`+
  (bl>.5?`<circle cx="${(x+px).toFixed(1)}" cy="${(y+py+sz*.08).toFixed(1)}" r="${(sz*.52).toFixed(1)}" fill="#14202b"/><circle cx="${(x+px+sz*.18).toFixed(1)}" cy="${(y+py-sz*.18).toFixed(1)}" r="${(sz*.18).toFixed(1)}" fill="#fff"/>`:'')).join('')}
/* extra parts that appear as the organism grows: a third of the way and two thirds of the way through the era */
function growArt(s,t){const g=gNow;if(s.era>=6)return '';let o='';
 if(s.era==1){if(g>=.33)o+=[0,1,2].map(k=>{const a=k*2.1+t*.3;return `<ellipse cx="${(Math.cos(a)*22).toFixed(1)}" cy="${(Math.sin(a)*16).toFixed(1)}" rx="7" ry="3.5" fill="#ffb86b" opacity=".8" transform="rotate(${(a*57).toFixed(0)} ${(Math.cos(a)*22).toFixed(1)} ${(Math.sin(a)*16).toFixed(1)})"/>`}).join('');
  if(g>=.66)o+=[...Array(10)].map((_,k)=>{const a=k/10*6.283,r=48+Math.min(22,Math.log2(s.cells)*2.2),w=Math.sin(t*8+k)*6;return `<path d="M${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)} l${(Math.cos(a+.4)*(12+w)).toFixed(1)} ${(Math.sin(a+.4)*(12+w)).toFixed(1)}" stroke="#c9ffe9" stroke-width="2" stroke-linecap="round" opacity=".7"/>`}).join('')}
 else if(s.era==2){if(g>=.5)o+=HEX.map((h,i)=>`<circle cx="${(h[0]*92).toFixed(1)}" cy="${(h[1]*84).toFixed(1)}" r="${(9+Math.sin(t*2+i)*1.5).toFixed(1)}" fill="url(#cg2)" opacity=".85"/>`).join('');
  if(g>=.85)o+=`<circle r="120" fill="none" stroke="#ffd0ea" stroke-opacity=".25" stroke-width="2" stroke-dasharray="3 7" transform="rotate(${(t*8).toFixed(0)})"/>`}
 else if(s.era<=4){const R0=(48+Math.min(14,Math.log2(1+lv(G3[1]))*2))*(s.era==4?.8:1);if(g>=.4)o+=[...Array(5)].map((_,k)=>{const x=-R0*1.1+k*R0*.45;return `<path d="M${x.toFixed(1)} ${(-R0*.74).toFixed(1)} l6 -14 l6 14Z" fill="${s.era==4?'#5f9a3a':'#e2541c'}" opacity=".9"/>`}).join('');
  if(g>=.75)o+=`<circle r="${(96+Math.sin(t*3)*3).toFixed(1)}" fill="none" stroke="${s.era==4?'#e2ffd0':'#ffe0bf'}" stroke-opacity=".18" stroke-width="3"/>`}
 else{const n=Math.floor(g*4);o+=[...Array(n)].map((_,k)=>{const x=[-110,110,-70,70][k],y=[40,40,70,70][k];return `<path d="M${x-14} ${y} L${x} ${y-20} L${x+14} ${y}Z" fill="#a8743a" stroke="#ffe0a0" stroke-width="1"/><rect x="${x-4}" y="${y-8}" width="8" height="8" fill="#3a2a10"/>`}).join('')}
 return o}
/* the main number counts up and down to its new value instead of jumping (a quarter of the gap each frame, in log steps for big jumps) */
const cnt={i:-1,v:0,t:0,s:'',to(i:number,v:number){if(i!=this.i||!(v>0)||!(this.v>0)||still()){this.i=i;this.v=v}this.t=v;this.show()},
 step(){if(this.v===this.t)return;const a=this.v,b=this.t;if(b>0&&a>0&&Math.abs(Math.log10(b/a))>.05)this.v=a*(b/a)**.25;else this.v=a+(b-a)*.25;if(Math.abs(this.v-b)<=Math.abs(b)*1e-4)this.v=b;this.show()},
 show(){const x=fmt(this.v);if(x!==this.s){this.s=x;$('nut').textContent=x}}};
let lastF=0,fk=1,lastIn=0;
addEventListener('pointerdown',()=>{lastIn=performance.now()},{capture:true,passive:true});
/* idle frames: the organism moves slowly, so 30 frames a second look the same and cost half; touching the screen
   or a pulse brings back 60 for a moment. Battery saver keeps its 20 */
const frameGap=(ts:number)=>PR.saver()?50:(ts-lastIn<1500||pulse>.04)?0:32;
/* writes HTML only when it changed (setH caches what it wrote on the element) */
const setHid=(id:string,h:string)=>setH($(id),h);
/* upgrade stat lines: one line, never cut mid-chip. When the line is too wide it gets a smaller font,
   then the last chips drop out (the full text is one tap away). Measured only when the line's shape
   changes (digits ignored), and all lines in one batch, so the frame loop stays cheap. */
var fitQ:any[];
function fitLine(p:any,h:string){setH(p,h);const sh=h.replace(/\d/g,'0');if(p._fs!==sh){p._fs=sh;(fitQ||=[]).push(p)}}
const refit=()=>document.querySelectorAll('.item p[data-full]').forEach((p:any)=>p._fs='');addEventListener('resize',refit);document.fonts?.ready.then(refit);
function fitRun(){if(!fitQ?.length)return;const q=fitQ.splice(0);
 for(const p of q){p.classList.remove('sm','xs');p.querySelectorAll('.ch.gone').forEach((c:Element)=>c.classList.remove('gone'))}
 const over=(p:any)=>p.scrollWidth>p.clientWidth+1;
 let left=q.filter(p=>{if(!p.clientWidth){p._fs='';return false}return over(p)});left.forEach(p=>p.classList.add('sm'));
 left=left.filter(over);left.forEach(p=>{p.classList.remove('sm');p.classList.add('xs')});
 for(const p of left.filter(over)){const ch=Array.from(p.querySelectorAll('.ch')) as HTMLElement[];for(let i=ch.length-1;i>0&&over(p);i--)ch[i].classList.add('gone')}}
function frame(ts){if(covered()||ts-lastF<frameGap(ts)){requestAnimationFrame(frame);return}fk=lastF?Math.min(4,(ts-lastF)/16.7):1;lastF=ts;const s0=S(),vi=C.viewI(),s=vi==s0.era-1?s0:Object.create(s0,{era:{value:vi+1}}),t=ts/1000;const base=46+Math.min(22,Math.log2(s.cells)*2.2);let r=base*(1+pulse*.12);pulse*=.85**fk;
 sqStep(fk);scenery(s,t);cnt.step();let gl:number[]|null=null;
 const body=$('body'),halo=$('halo'),e3=s.era==3||s.era==4,e5=s.era==5,late=s.era>=6,lc=linCol();
 let clusH='',critH='',faceH='';
 if(e3){const sw=Math.sin(t*2.2),L=lv(G3[2]),E=lv(G3[3]),M=lv(G3[0]),Nv=lv(G3[4]);const R0=48*(1+pulse*.08)+Math.min(14,Math.log2(1+lv(G3[1]))*2);
  const e4=s.era==4;body.setAttribute('d',blobPath(R0*(e4?.8:1),t,0,16,1.45,.82));body.setAttribute('fill',e4?'url(#cg4)':'url(#cg3)');body.setAttribute('stroke',e4?'#e2ffd0':'#ffe0bf');
  halo.setAttribute('d',blobPath(R0*(e4?1.6+s.biome*.15:1.3),t,1,12,1.45,.9));halo.setAttribute('fill',lc||(e4?'#8fd16a':'#ffb86b'));
  const tail=`<path d="M${-R0*1.35} 0 L${-R0*1.95} ${-22+sw*8} L${-R0*1.8} 0 L${-R0*1.95} ${22+sw*8} Z" fill="#ff9d4d" stroke="#ffe0bf" stroke-width="2"/>`;
  const fins=L?`<path d="M-10 ${-R0*.72} Q8 ${-R0*1.35-sw*6} 26 ${-R0*.7} Z" fill="#ff7a59" opacity=".9"/><path d="M-6 ${R0*.7} Q10 ${R0*1.2+sw*6} 24 ${R0*.66} Z" fill="#ff7a59" opacity=".9"/>`:'';
  const nerves=Nv?[...Array(5)].map((_,i)=>`<path d="M${-R0+i*R0*.45} ${-6+i%2*12} q8 -6 16 0" stroke="#fff" stroke-opacity="${.25+.25*Math.sin(t*6+i)}" stroke-width="2" fill="none"/>`).join(''):'';
  /* era 4 walks on land: four legs, a raised tail and ears instead of the era 3 fish tail and fins */
  const land=()=>{const st=Math.sin(t*6),c='#6fae4a',k='#e2ffd0',leg=(x:number,ph:number)=>`<path d="M${(x-5).toFixed(1)} ${(R0*.4).toFixed(1)} l${(ph*7).toFixed(1)} ${(R0*.6).toFixed(1)} h11 l${(-ph*4).toFixed(1)} ${(-R0*.6).toFixed(1)}Z" fill="${c}" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>`;
   return `<path d="M${(-R0*1.05).toFixed(1)} ${(-R0*.05).toFixed(1)} q${(-R0*.75).toFixed(1)} ${(-R0*.1+sw*6).toFixed(1)} ${(-R0*.5).toFixed(1)} ${(-R0*.85).toFixed(1)}" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`+
    leg(-R0*.7,st)+leg(-R0*.3,-st)+leg(R0*.25,-st)+leg(R0*.62,st)+
    `<path d="M${(R0*.35).toFixed(1)} ${(-R0*.5).toFixed(1)} l6 -20 l12 16Z M${(R0*.62).toFixed(1)} ${(-R0*.45).toFixed(1)} l8 -18 l10 17Z" fill="#8fd16a" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>`};
  critH=e4?land():tail+fins;
  const ex=R0*.85,ey=-R0*.25,es=E?7+Math.min(5,E/20):4.5;
  gl=[-R0*.25,-R0*.42,R0*.75,R0*.22];if(e4)clusH=`<ellipse cy="${(R0*1.02).toFixed(1)}" rx="${(R0*1.25).toFixed(1)}" ry="${(R0*.16).toFixed(1)}" fill="#001a10" opacity=".3"/>`;
  faceH=nerves+eyes([[ex+1,ey]],es+3)+
   (M?`<path d="M${R0*1.2} ${R0*.12} q-14 ${8+Math.abs(sw)*6} -26 0" stroke="#7a2a10" stroke-width="3" fill="none" stroke-linecap="round"/>`:'');
  $('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else if(late){const L=lateArt(s,t);body.setAttribute('d',L.body);body.setAttribute('fill',L.fill);body.setAttribute('stroke',L.stroke);
  halo.setAttribute('d',blobPath(L.halo,t,1,12,1.2,1));halo.setAttribute('fill',lc||L.hc);clusH=L.back;critH=L.front;$('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else if(e5){const f=1+pulse*.1,fl=(k,a)=>{let d='';for(let i=0;i<=12;i++){const y=-i/12,w=(1-i/12)*(1+.2*Math.sin(t*9+i+k))*26*a;d+=(i?'L':'M')+(w*(Math.sin(i*.7+t*6+k)*.25+1)).toFixed(1)+' '+(y*80*a*f).toFixed(1)}for(let i=12;i>=0;i--){const y=-i/12,w=(1-i/12)*(1+.2*Math.sin(t*8+i*1.3+k))*26*a;d+='L'+(-w).toFixed(1)+' '+(y*80*a*f).toFixed(1)}return d+'Z'};
  body.setAttribute('d',fl(0,1));body.setAttribute('fill','url(#cg5)');body.setAttribute('stroke','#fff1c2');
  halo.setAttribute('d',blobPath(70+Math.sin(t*7)*4,t,1,12,1.3,.8));halo.setAttribute('fill',lc||'#ff9b5a');
  clusH=`<g transform="translate(0 14)"><rect x="-34" y="-4" width="68" height="9" rx="4" fill="#7a4a2a" transform="rotate(12)"/><rect x="-34" y="-4" width="68" height="9" rx="4" fill="#8a5a32" transform="rotate(-12)"/></g>`;
  critH=`<path d="${fl(2,.55)}" fill="#fff3b0" opacity=".9"/>`;
  $('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else{body.setAttribute('fill','url(#cg)');body.setAttribute('stroke','#c9ffe9');
  if(s.era==2){r*=.62;clusH=HEX.map((h,i)=>`<path transform="translate(${(h[0]*r*1.55).toFixed(1)} ${(h[1]*r*1.45).toFixed(1)})" d="${blobPath(r*.92,t,i+2,12)}" fill="url(#cg2)" stroke="#ffd0ea" stroke-width="1.5"/>`).join('');halo.setAttribute('d',blobPath(r*2.9,t,1));halo.setAttribute('fill',lc||'#ff9bd2')}
  else{halo.setAttribute('d',blobPath(r*1.15,t,1));halo.setAttribute('fill',lc||'#7cf2c4')}
  body.setAttribute('d',blobPath(r,t,0));
  const k=s.era==2?.5:1,nx=Math.sin(t*.8)*6*k,ny=Math.cos(t*.6)*5*k;$('nuc').setAttribute('cx',nx);$('nuc').setAttribute('cy',ny);$('nuc2').setAttribute('cx',nx+3);$('nuc2').setAttribute('cy',ny-2);$('nuc').setAttribute('r',s.era==2?10:16);$('nuc2').setAttribute('r',6);
  gl=[-r*.34,-r*.42,r*.5,r*.32];faceH=eyes(s.era==2?[[-r*.26,-r*.4],[r*.22,-r*.42]]:[[-r*.24,-r*.5],[r*.2,-r*.52]],r*(s.era==2?.2:.15))}
 const nk=late?(s.era==9?0:0):e5?Math.min(6+Object.keys(s.tech).length*2+Math.floor(Math.log10(1+s.kno)),30):s.era==4?Math.min(8+s.biome*6+Math.floor(Math.log10(1+s.pop)),48):e3?Math.min(Math.floor(Math.log2(1+s.preds)*4)+6,24):Math.min(s.cells-1,48);while(kids.length<nk){const a=Math.random()*6.28;kids.push({a,d:base+30+Math.random()*90,s:(Math.random()-.5)*.25,sz:e5?5:s.era==4?5+Math.random()*4:e3?3+Math.random()*4:8+Math.random()*8,ph:Math.random()*9})}
 kids.length=nk;setHid('kids',kids.map(k=>{k.a+=k.s*.016*fk;const x=Math.cos(k.a)*k.d*1.3,y=Math.sin(k.a)*k.d*.62;if(e5){const bb=-Math.abs(Math.sin(t*4+k.ph))*2.5;return `<g transform="translate(${x.toFixed(1)} ${(y+bb).toFixed(1)}) scale(1.4)"><path d="M-4.5 -3 Q0 -6 4.5 -3 L5.5 6 L-5.5 6Z" fill="#c98f5a"/><circle cy="-8.5" r="3.4" fill="#f0d2a0"/></g>`}return`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${blobPath(k.sz,t,k.ph,8)}" fill="${e5?'#e8e0c8':s.era==4?'#b6e88f':e3?'#9be37c':'url(#kg)'}" opacity=".85"/>`}).join(''));
 setHid('grow',growArt(s,t));
 motes.forEach((m,i)=>{m.y-=m.v*fk;if(m.y<-150){m.y=150;m.x=Math.random()*400-200}const e=$('mo'+i);e.setAttribute('cx',m.x+Math.sin(t+i)*3);e.setAttribute('cy',m.y)});
 {const bd=s.era<=4?body.getAttribute('d')||'':'',sh=$('shade');if(sh.getAttribute('d')!==bd)sh.setAttribute('d',bd);const gk=gl?gl.map(v=>v.toFixed(1)).join(' '):'';if(gk!==glK){glK=gk;const g=$('gloss'),a=gk?gk.split(' '):['0','0','0','0'];g.setAttribute('cx',a[0]);g.setAttribute('cy',a[1]);g.setAttribute('rx',a[2]);g.setAttribute('ry',a[3])}}
 setHid('clus',clusH);setHid('crit',critH);setHid('face',faceH);
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* art for eras 6 to 10 */
const circ=(r,n=24)=>{let d='';for(let i=0;i<=n;i++){const a=i/n*6.2832;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}return d+'Z'};
function lateArt(s,t){const P=1+pulse*.08;
 if(s.era==6){const w=s.wonder,h=30+w*14;let back='';const B=[[-150,40,22],[-120,55,18],[-95,35,20],[-70,60,16],[70,50,18],[95,38,22],[122,62,16],[150,44,20]];
  back=B.map(([x,hh,ww],k)=>`<rect x="${x-ww/2}" y="${70-hh}" width="${ww}" height="${hh}" fill="#3b3320" stroke="#ffd34d55"/>${[...Array(Math.floor(hh/12))].map((_,j)=>`<rect x="${x-3}" y="${74-hh+j*12}" width="6" height="5" fill="#ffd34d" opacity="${.35+.35*Math.sin(t*2+k+j)}"/>`).join('')}`).join('');
  const steps=[...Array(Math.max(1,w))].map((_,k)=>`<rect x="${-40+k*6}" y="${70-(k+1)*14}" width="${80-k*12}" height="14" fill="url(#g6)" stroke="#fff3c0" stroke-width="1"/>`).join('');
  const spire=w>=5?`<path d="M-6 ${70-5*14} L0 ${70-5*14-40} L6 ${70-5*14}Z" fill="#fff3c0"/>`:'';
  return{body:'M0 0Z',fill:'url(#g6)',stroke:'none',halo:60+w*10,hc:'#ffd34d',back:back+`<rect x="-170" y="70" width="340" height="6" fill="#5a4a20"/>`,front:`<g transform="scale(${P})">${steps}${spire}</g>`}}
 if(s.era==7){const a=s.ai;const lines=[...Array(12)].map((_,k)=>{const an=k*.5236,r1=34,r2=150;const ph=(t*.6+k*.37)%1;return `<path d="M${Math.cos(an)*r1} ${Math.sin(an)*r1*.7} L${Math.cos(an)*r2} ${Math.sin(an)*r2*.7}" stroke="#7fd8ff55" stroke-width="2"/><circle cx="${Math.cos(an)*(r1+(r2-r1)*ph)}" cy="${Math.sin(an)*(r1+(r2-r1)*ph)*.7}" r="3" fill="#bff1ff"/>`}).join('');
  const eye=a>0?`<circle r="${6+a*2}" fill="#0b2a3a"/><circle r="${3+a}" fill="#ff4d6d" opacity="${.6+.4*Math.sin(t*3)}"/>`:'';
  return{body:`M-30 -30 h60 v60 h-60z`,fill:'url(#g7)',stroke:'#e8fbff',halo:55+a*6,hc:'#7fd8ff',back:lines,front:`<g transform="scale(${P})">${[-20,-10,0,10,20].map(v=>`<path d="M${v} -36 v6 M${v} 30 v6 M-36 ${v} h6 M30 ${v} h6" stroke="#e8fbff" stroke-width="3"/>`).join('')}${eye}</g>`}}
 if(s.era==8){const n=s.dyson,R0=26*P;const panels=[...Array(C.DYSON)].map((_,k)=>{const an=k/C.DYSON*6.2832+t*.15;return k<n?`<rect x="-9" y="-4" width="18" height="8" rx="2" fill="#b9a6ff" stroke="#fff" stroke-width="1" transform="translate(${(Math.cos(an)*55).toFixed(1)} ${(Math.sin(an)*55).toFixed(1)}) rotate(${(an*57.3+90).toFixed(0)})"/>`:''}).join('');
  const pa=t*.4,px=Math.cos(pa)*120,py=Math.sin(pa)*50;
  return{body:circ(R0),fill:'url(#g8)',stroke:'#fff7d6',halo:45+n*4,hc:'#ffb84d',back:`<ellipse rx="120" ry="50" fill="none" stroke="#ffffff22"/><ellipse rx="55" ry="55" fill="none" stroke="#b9a6ff33" stroke-dasharray="4 6"/>`,front:panels+`<circle cx="${px}" cy="${py}" r="11" fill="#4fa3ff"/><path d="M${px-11} ${py} a11 11 0 0 0 22 0" fill="#3fbf6a" opacity=".8"/><circle cx="${px+20}" cy="${py-6}" r="3" fill="#ddd"/>`}}
 if(s.era==9){let st='';for(let arm=0;arm<2;arm++)for(let k=0;k<40;k++){const r=8+k*3.6,an=k*.22+arm*Math.PI+t*.12;st+=`<circle cx="${(Math.cos(an)*r*1.3).toFixed(1)}" cy="${(Math.sin(an)*r*.6).toFixed(1)}" r="${(2.2-k*.03).toFixed(1)}" fill="#ffd0f0" opacity="${(.9-k*.015).toFixed(2)}"/>`}
  const al=[...Array(s.allies)].map((_,k)=>{const an=k*1.257+t*.12+.6,r=70;return `<circle cx="${Math.cos(an)*r*1.3}" cy="${Math.sin(an)*r*.6}" r="6" fill="#ffd166"/><circle cx="${Math.cos(an)*r*1.3}" cy="${Math.sin(an)*r*.6}" r="11" fill="none" stroke="#ffd166" opacity=".5"/>`}).join('');
  return{body:circ(14*P),fill:'url(#g9)',stroke:'#fff',halo:80,hc:'#ff7ad9',back:st,front:al}}
 const c=s.cosmic;const rings=[...Array(5)].map((_,k)=>`<ellipse rx="${40+k*22+Math.sin(t*1.5+k)*4}" ry="${(40+k*22)*.55}" fill="none" stroke="#e6dcff" stroke-opacity="${k<c?.5:.12}" stroke-width="${k<c?2:1}" transform="rotate(${(t*10*(k%2?1:-1)+k*30).toFixed(0)})"/>`).join('');
 return{body:`M-42 0 Q0 ${-30*P} 42 0 Q0 ${30*P} -42 0Z`,fill:'url(#g10)',stroke:'#fff',halo:70+c*8,hc:'#b9a6ff',back:rings,front:`<circle r="13" fill="#2a1a5a"/><circle r="6" fill="#fff" opacity="${.7+.3*Math.sin(t*2)}"/>`}}
function popAt(x,y,txt,col?,big?){const p=document.createElement('div');p.className='pop'+(big?' crit':'');p.textContent=txt;if(col)p.style.color=col;p.style.left=(x-20)+'px';p.style.top=(y-20)+'px';stage.appendChild(p);setTimeout(()=>p.remove(),900)}
stage.addEventListener('pointerdown',e=>{if(T(e).closest('#gold,#virus,#pred,#boost,#boostList'))return;const b=stage.getBoundingClientRect();const r=C.tap();AU.sfx(r.crit?'crit':'tap');pulse=r.crit?2:1;squash(r.crit?.09:.05);lookAt(e.clientX,e.clientY);F.sparks(e.clientX,e.clientY,r.crit?'#ffd166':ERA_COL[C.viewI()],r.crit?14:5,r.crit?80:34);popAt(e.clientX-b.left,e.clientY-b.top,(r.crit?'CRIT +':'+')+fmt(r.v),r.crit?'#ffd166':ERA_COL[C.viewI()],r.crit);hud()});
function stageRing(col){const b=stage.getBoundingClientRect();F.ring(b.left+b.width/2,b.top+b.height/2,col,Math.min(b.width,b.height)*.9)}
/* Vials: one icon, one way to hand them out */
const VI=()=>ic('vial').replace('class="i"','class="i vi"');
function vGain(n:number,why:string){const g=M.addVials(n);if(g){ST.ev('vials_earned',{n:g,why});toast(`${VI()}<div><b>${Tr`+${g} Vial${g>1?'s':''}`}</b><span>${why}</span></div>`)}return g}
const syncAuto=()=>{LA.auto.all=M.vUnlocked('automerge')};
function burst(txt){pulse=2.5;const b=stage.getBoundingClientRect();popAt(b.width/2,b.height/2-20,txt,'#ff9b7d')}
function rnd(a,b){return a+Math.random()*(b-a)}
/* a full-screen popup, the Lab or a drawer hides the game: skip redrawing it underneath (less flicker and lag) */
/* both run many times a second (every frame and in most timers), so they read a live list and three cached elements
   instead of running a selector query each time */
const MODALS=document.getElementsByClassName('modal'),onEl:Record<string,HTMLElement|null>={};
const isOn=(id:string)=>{let e=onEl[id];if(!e||!e.isConnected)e=onEl[id]=document.getElementById(id);return !!e&&e.classList.contains('on')};
const anyModal=()=>{for(let i=0;i<MODALS.length;i++)if(MODALS[i].classList.contains('on'))return true;return false};
let covWas=false;
const covered=()=>{const c=anyModal()||isOn('room')||isOn('drawer');if(c!==covWas){covWas=c;document.body.classList.toggle('cov',c)}return c};
const modalOn=()=>anyModal()||isOn('room')||isOn('drawer')||isOn('tour');
/* keep tap targets clear of the goal bar at the bottom of the stage and the chips along the top */
const place=(el,w,h)=>{const b=stage.getBoundingClientRect();el.style.left=rnd(20,b.width-w-20)+'px';el.style.top=rnd(Math.min(44,b.height/4),Math.max(Math.min(44,b.height/4)+1,b.height-h-52))+'px';el.style.display='block'};
/* a golden cell, virus, predator or capsule vanishes on touch-down. The phone then sends a "click" to whatever is under the finger now
   (a button, the goal bar, the Lab tab...), which pressed it by accident. Swallow that one click */
let ghostAt={t:0,x:0,y:0};const ghost=(e:PointerEvent)=>{ghostAt={t:Date.now()+700,x:e.clientX,y:e.clientY}};
document.addEventListener('click',e=>{if(Date.now()<ghostAt.t&&Math.hypot(e.clientX-ghostAt.x,e.clientY-ghostAt.y)<40){ghostAt.t=0;e.stopPropagation();e.preventDefault()}},true);

/* golden cell */
let goldAt=Date.now()+rnd(45,90)*1000/C.goldF(),goldOn=0;
function goldTick(){const g=$('gold'),now=Date.now();
 if(goldOn&&C.modHas('gold')&&now-goldOn>1200){goldOn=0;g.style.display='none';goldAt=now+rnd(60,120)*1000/C.goldF();const r=C.goldReward();const b=stage.getBoundingClientRect();popAt(b.width/2,40,r.kind=='boost'?tr('Sensors: x3 income!'):r.kind=='gain'?tr('Sensors: +')+fmt(r.v):tr('Sensors: free mutation!'),'#ffd166')}
 if(!goldOn&&now>goldAt&&!modalOn()){goldOn=now;place(g,56,56)}
 if(goldOn&&now-goldOn>12000){goldOn=0;g.style.display='none';goldAt=now+rnd(60,120)*1000/C.goldF()}
 const bo=$('boost');C.boostSync();
 /* one total and one timer on the chip (the ad x2 included), the soonest boost to end. Tap the chip for each boost and its own timer */
 const src=[...C.boost.on].map(b=>({n:'',x:b.x,u:b.until}));if(C.adBoostOn())src.push({n:'Ad ',x:2,u:C.perks.adUntil});src.sort((a,b)=>a.u-b.u);
 const bl=$('boostList');
 if(src.length){const tot=C.boost.x*(C.adBoostOn()?2:1),h=`${ic('bolt')} x${tot} · ${tm((src[0].u-now)/1000)}${src.length>1?' <i>▾</i>':''}`;
  bo.style.display='flex';if(bo.dataset.h!=h){bo.dataset.h=h;bo.innerHTML=h}
  if(now<boostOpen&&src.length>1){bl.style.display='block';const l=src.map(b=>`<div><b>${b.n}x${b.x}</b><span>${tm((b.u-now)/1000)}</span></div>`).join('');if(bl.dataset.h!=l){bl.dataset.h=l;bl.innerHTML=l}}else bl.style.display='none'}
 else{bo.style.display='none';bl.style.display='none';boostOpen=0}}
let boostOpen=0;
$('boost').addEventListener('pointerdown',e=>{e.stopPropagation();ghost(e);boostOpen=Date.now()<boostOpen?0:Date.now()+6000;goldTick()});
$('gold').addEventListener('pointerdown',e=>{e.stopPropagation();ghost(e);const g=$('gold');g.style.display='none';goldOn=0;goldAt=Date.now()+rnd(60,120)*1000/C.goldF();
 const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const r=C.goldReward();AU.sfx('gold');
 F.sparks(e.clientX,e.clientY,'#ffd166',16,80);popAt(x,y,r.kind=='boost'?'x3 income!':r.kind=='gain'?'+'+fmt(r.v):tr('Free mutation!'),'#ffd166');hud()});

/* tap targets: virus (era 2) and predator (era 3) */
function spiky(col,core){return `<circle r="16" fill="${col}"/>${[...Array(10)].map((_,i)=>{const a=i*.628;return`<line x1="${Math.cos(a)*14}" y1="${Math.sin(a)*14}" x2="${Math.cos(a)*27}" y2="${Math.sin(a)*27}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><circle cx="${Math.cos(a)*27}" cy="${Math.sin(a)*27}" r="4" fill="${col}"/>`}).join('')}<circle r="8" fill="${core}"/>`}
$('virus').querySelector('g').innerHTML=spiky('#ff4d6d','#7a0f2a');
const predEl=document.createElement('div');predEl.id='pred';predEl.innerHTML=`<svg viewBox="-48 -30 96 60" width="96" height="60"><path d="M-44 0 Q-20 -26 22 -14 L44 -4 L30 0 L44 4 L22 14 Q-20 26 -44 0Z" fill="#7b3fe4" stroke="#d7c2ff" stroke-width="2"/><path d="M-44 0 L-58 -14 L-54 0 L-58 14Z" fill="#5a2bb0"/><circle cx="18" cy="-5" r="4" fill="#fff"/><circle cx="19" cy="-5" r="2" fill="#000"/><path d="M28 3 l4 3 l3 -3 l3 3" stroke="#fff" stroke-width="1.5" fill="none"/></svg><span></span>`;
stage.appendChild(predEl);
const tgtFast=k=>k=='pred'&&S().rule=='hungry'?2:1;
const TGT={virus:{el:$('virus'),era:2,hits:()=>8,life:()=>15,gap:[75,120],first:[50,80]},pred:{el:predEl,era:3,hits:C.predHits,life:()=>10+(lv(G3[3])>0?5:0),gap:[90,140],first:[40,70]}} as any;
for(const k in TGT){const o=TGT[k];o.at=Date.now()+rnd(o.first[0],o.first[1])*1000;o.on=0;o.n=0;
 o.el.addEventListener('pointerdown',e=>{e.stopPropagation();o.n+=k=='pred'&&lv(G3[2])>=25?2:1;o.el.querySelector('span').textContent=Math.max(0,o.hits()-o.n);pulse=.5;
  if(o.n>=o.hits()){ghost(e);o.on=0;o.el.style.display='none';o.at=Date.now()+rnd(o.gap[0],o.gap[1])*1000/tgtFast(k);const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   if(k=='virus')popAt(x,y,tr('Virus destroyed! +')+fmt(C.virusKill()),'#6fe39a');else popAt(x,y,tr('Predator eaten! +')+fmt(C.predKill()),'#6fe39a')}hud()})}
function tgtTick(){const s=S(),now=Date.now();for(const k in TGT){const o=TGT[k];if(s.era!=o.era||(k=='virus'&&s.done2)||(k=='pred'&&s.done3)){o.el.style.display='none';o.on=0;continue}
 if(!o.on&&now>o.at&&!modalOn()){o.on=now;o.n=0;place(o.el,k=='pred'?96:64,64);o.el.querySelector('span').textContent=o.hits()}
 if(o.on&&now-o.on>o.life()*1000){o.on=0;o.el.style.display='none';o.at=now+rnd(o.gap[0],o.gap[1])*1000/tgtFast(k);const b=stage.getBoundingClientRect();
  if(k=='virus'){const loss=C.virusEscape();popAt(b.width/2,b.height/2,loss>0?tr('Virus stole ')+fmt(loss)+'!':tr('Defenders blocked it!'),loss>0?'#ff4d6d':'#6fe39a')}
  else popAt(b.width/2,b.height/2,tr('The predator swam away'),'#c8b5ff')}}}

/* natural disasters (era 4): a choice between safe and a gamble */
let disAt=Date.now()+rnd(70,110)*1000,disK=0;
function disTick(){const s=S(),now=Date.now();if(s.era!=4||s.done4||modalOn()||now<disAt)return;disAt=now+rnd(130,190)*1000;disK=Math.floor(Math.random()*C.DISASTERS.length);const d=C.DISASTERS[disK];
 msg(`<h2>${d.n}!</h2><p>${Tr`${d.d} How does your species react?`}</p>
 <div class="muts"><div class="tnode"><div><b style="color:#6fe39a">${Tr`Hide`}</b><br><span>${Tr`Safe. Gain 30 seconds of Population.`}</span></div><button class="btn sm" data-a="dis_hide">${Tr`Hide`}</button></div>
 <div class="tnode"><div><b style="color:#ffd166">${Tr`Adapt`}</b><br><span>${Tr`${s.fur?tr('Thick fur: always works.'):Math.round(C.adaptOdds()*100)+'%'}: Population x3 for 60 seconds. ${s.fur?'':tr('Otherwise lose 15% Population.')}`}</span></div><button class="btn sm" data-a="dis_adapt">${Tr`Adapt`}</button></div></div>`,true)}
function disDone(ch){const r=C.disaster(ch);const b=stage.getBoundingClientRect();$('mMsg').classList.remove('on');
 popAt(b.width/2-40,b.height/2,ch=='hide'?tr('Safe! +')+fmt(r.v):r.ok?tr('Adapted! x3 for 60s'):tr('Lost ')+fmt(r.v)+'!',r.ok?'#6fe39a':'#ff4d6d',true);pulse=2;hud();save()}

/* mutations */
let hand:any[]=[];
function deal(){hand=C.deal();const n=hand.length;
 $('cards').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
 $('cards').innerHTML=hand.map((h,i)=>`<button class="card" data-i="${i}" style="--c:${R[h.r].c}"><div class="r">${R[h.r].n}</div><b>${h.t}</b><span>${h.d}</span></button>`).join('');
 const w=C.weights(),tot=w.reduce((a,b)=>a+b,0);
 $('odds').textContent=`${Tr`Odds: ${R.map((r,i)=>r.n+' '+Math.round(w[i]/tot*1000)/10+'%').join(' · ')} · Epic guaranteed in ${Math.max(0,40-S().sinceEpic)} deals`}`;
 {const rb=$('reroll'),c=M.VSHOP.reroll;rb.style.display=M.vials()<c?"none":"";rb.innerHTML=`${Tr`${VI()} New cards · ${c}`}`}
 $('mCards').classList.add('on')}
$('cards').addEventListener('click',e=>{const c=T(e).closest('.card');if(!c)return;{const col=R[hand[+c.dataset.i].r].c;F.sparksAt(c,col,hand[+c.dataset.i].r>=3?28:14,110);setTimeout(()=>stageRing(col),120)}AU.sfx(hand[+c.dataset.i].r>=3?'epic':'card');TR.use('mutation','r'+hand[+c.dataset.i].r);C.pick(hand[+c.dataset.i]);$('mCards').classList.remove('on');pulse=2;shopKey='';renderShop();hud();save()});
$('mut').addEventListener('click',()=>{if(S().evoReady)deal()});
$('reroll').addEventListener('click',()=>{if(!M.spendVials(M.VSHOP.reroll)){AU.sfx('nope');return}ST.ev('vials_spent',{on:'reroll',n:M.VSHOP.reroll});AU.sfx('card');deal()});

/* hud & loop */
function hud(){const s=S(),i=C.viewI(),ce=C.eraI();
 cnt.to(i,s[CUR[i]]);$('nut').style.color=ERA_COL[i];$('nps').textContent='+'+fmt(C.INC[i]()+(i==ce?C.autoN()*C.tapNow()*X.serAuto():0));
 if($('uic').dataset.i!=i){$('uic').dataset.i=i;$('uic').innerHTML=RI(i)}
 {const sd=i==0&&ce>0?`${RI(ce)} ${fmt(s[CUR[ce]])} <i>+${fmt(C.INC[ce]())}/s</i>`:i==0?(s.echoes?`${ic('tree')} ${s.echoes-s.echoSpent} · ${x2(C.echoM())}`:''):`${RI(i-1)} ${fmt(s[CUR[i-1]])} <i>+${fmt(C.INC[i-1]())}/s</i>`;if($('side').dataset.t!==sd){$('side').dataset.t=sd;$('side').innerHTML=sd}}
 {const dc=$('divc');if(dc)dc.textContent=Tr`${fmt(s.cells)} cells`}
 {const vc=$('vialc'),v=fmt(M.vials());if(vc.dataset.t!==v){vc.dataset.t=v;vc.innerHTML=VI()+v}}
 $('evobar').style.width=(s.evo/s.evoNeed*100)+'%';{const t=s.evoReady?'ready':tm((s.evoNeed-s.evo)/C.evoRate());if($('evolab').dataset.t!==t){$('evolab').dataset.t=t;$('evolab').innerHTML=s.evoReady?`${Tr`${ic('dna')} Ready!`}`:`${ic('clock')} ${t}`}
  const vb=$('vskip'),vc=s.evoReady?'':String(C.evoSkipCost());if(vb.dataset.c!==vc){vb.dataset.c=vc;vb.style.display=vc?'':'none';if(vc){vb.innerHTML=`${ic('warp')} ${VI()} ${vc}`;vb.setAttribute('aria-label',Tr`Finish the timer now for ${vc} Vials`)}}}
 if(!!s.evoReady!==evoWas){evoWas=!!s.evoReady;if(evoWas)AU.sfx('ready')}AU.setEra(i+1);
 $('mut').classList.toggle('ready',!!s.evoReady)}
let evoWas=false;
let lastT=performance.now(),acc=0,acc2=0;
/* away tracking. The game stops while the app is hidden; on return the time away is paid as offline income
   (with the x2 ad offer). Three signals, whichever comes first: Android pause/resume, page visibility,
   and a wall-clock gap in this loop (the WebView can freeze timers without telling us). */
let hiddenAt=0,lastWall=Date.now();const AWAY_MIN=15; // seconds away before the welcome back screen (with x2) shows
function goAway(){if(hiddenAt)return;hiddenAt=Date.now();TR.pause();save();NF.schedule();CO.sync(false)}
function comeBack(){NF.cancel();TR.resume();if(!hiddenAt)return;const away=(Date.now()-hiddenAt)/1000;hiddenAt=0;lastT=performance.now();lastWall=Date.now();returned(away)}
setInterval(()=>{if(hiddenAt&&!document.hidden&&!pausedNative)comeBack();if(hiddenAt){lastT=performance.now();return}
 {const w=Date.now(),gap=(w-lastWall)/1000;lastWall=w;if(gap>5){lastT=performance.now();returned(gap);return}}
 const now=performance.now(),dt=Math.min(1,(now-lastT)/1000);lastT=now;
 const sp=dev.speed;for(let k=0;k<sp;k++)C.tick(dt);if(sp>1&&acc2>.9)for(let k=0;k<Math.min(sp,20);k++)C.autoBuy();goldTick();tgtTick();disTick();conTick();autoTick(dt);const cv=covered();if(!cv)hud();acc+=dt;acc2+=dt;if(acc>.25){acc=0;if(!cv)renderShop()}if(acc2>1){acc2=0;C.autoBuy();abShow()}},100);
/* auto-taps: a chip says how many, and small taps pop on the creature so you can see them work */
let autoAcc=0;
/* tap the auto-tap chip to pause or resume auto-taps */
setTimeout(()=>{const ch=$('autochip');ch.addEventListener('pointerdown',e=>e.stopPropagation());ch.addEventListener('click',e=>{e.stopPropagation();C.autoCfg.off=!C.autoCfg.off;try{localStorage.setItem('mutate_autooff',C.autoCfg.off?'1':'')}catch(_){}ch.dataset.t='';AU.sfx('buy')})},0);
try{C.autoCfg.off=localStorage.getItem('mutate_autooff')=='1'}catch(_){}
function autoTick(dt){const n=C.autoN(),ch=$('autochip');const on=C.autoRaw()>0;ch.style.display=on?'flex':'none';if(!on)return;ch.classList.toggle('off',C.autoCfg.off);
 const t=C.autoCfg.off?`${Tr`${HAND} ${ic('pause')} Off`}`:`${Tr`${HAND} ${fmt(n)} taps/s`}`;if(ch.dataset.t!==t){ch.dataset.t=t;ch.innerHTML=t}
 if(n<=0)return;autoAcc+=dt;if(autoAcc<.5)return;autoAcc=0;if(document.hidden||C.viewI()!=C.eraI())return;
 const b=stage.getBoundingClientRect(),a=Math.random()*6.28,d=30+Math.random()*40;const v=n*C.tapNow()*X.serAuto()*.5;
 const p=document.createElement('div');p.className='pop auto';p.innerHTML=`${HAND}+${fmt(v)}`;p.style.left=(b.width/2+Math.cos(a)*d*1.4-20)+'px';p.style.top=(b.height/2+Math.sin(a)*d-20)+'px';stage.appendChild(p);setTimeout(()=>p.remove(),800);
 pulse=Math.max(pulse,.35);ch.classList.remove('tick');void ch.offsetWidth;ch.classList.add('tick')}
const HAND=`<svg class="i" viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M-2 4 V-8 a2 2 0 0 1 4 0 V1 M2 -1 a2 2 0 0 1 4 0 V3 M6 1 a2 2 0 0 1 4 0 V5 q0 6 -7 7 h-2 q-4 0 -7 -5 l-3 -5 a2 2 0 0 1 3 -2 l3 3"/></svg>`;
/* merges and similar busy moments save a moment later instead of on every tap (the save is big) */
let svT:any=0;const saveSoon=()=>{if(svT)return;svT=setTimeout(()=>{svT=0;save()},1500)};
function save(){S().last=hiddenAt||Date.now();try{localStorage.setItem(KEY,JSON.stringify(S()))}catch(e){}}
setInterval(save,10000);addEventListener('pagehide',()=>goAway());

/* modals */
let msgAt=0;
function msg(html,noX=false){msgAt=Date.now();TR.popOpen(html);$('msg').innerHTML=(noX?'':`<button class="xbtn" data-a="close" aria-label="Close">${ic('x')}</button>`)+html;$('mMsg').classList.add('on')}
const close=()=>{TR.popClose();$('mMsg').classList.remove('on');if(C.needRule())setTimeout(rulePick,200);else if(C.needLineage())setTimeout(lineagePick,200);else if(C.needPath())setTimeout(pathPick,200)};
/* auto-buy feedback: count what it bought in the last few seconds, show it on the toggle and pulse the era 1 tab */
let abSum=0,abAt=0;const abPct=()=>Math.round(C.autoFrac()*100);
function abShow(){const n=C.takeAutoBought(),now=Date.now();if(n){abSum=(now-abAt<5000?abSum:0)+n;abAt=now}
 const el=$('abN');if(el){const on=now-abAt<5000&&abSum>0;el.textContent=on?`${Tr`+${abSum} bought`}`:S().autoBuy?Tr`spends ${abPct()}%`:Tr`off`;el.classList.toggle('hit',on)}
}
function toEra(n){if(n>1&&S().era==n-1)TR.eraDone(n-1);C.toEra(n);ST.ev('era_reached',{era:n,run_min:Math.round(C.runTime()/60),min:UL.mins()});ST.prop('max_era',S().ach.maxEra);AU.sfx('era');F.moment('era',ERA_NAME[n-1],tr('A new era begins'),ERA_COL[n-1]);tab='e'+n;shopKey='';kids=[];close();burst(Tr`${ERA_NAME[n-1]} era!`);renderShop();hud();save();
 if(n==2&&S().autoBuy)setTimeout(()=>toast(`${ic('auto','#ffd166')}<div><b>${Tr`Auto-buy is on`}</b><span>${Tr`Era 1 parts buy themselves · switch on the era 1 tab`}</span></div>`),2500)}
function treeHTML(){const s=S(),free=s.echoes-s.echoSpent;return `<h2>${Tr`${XU.ECHO} Echoes`}</h2><p>${Tr`You have`} <b style="color:#ffd166">${free}</b> ${Tr`unspent Echoes. Each unspent Echo gives +${Math.round(C.echoPer()*100)}% to all income. Spending them unlocks permanent powers.`}</p>
 <div class="muts">${C.TREE.map(t=>`<div class="tnode"><div><b>${t.n}</b><br><span>${t.d}</span></div>${has(t.k)?'<em>Owned</em>':`<button class="btn sm" data-tree="${t.k}" ${free<t.c?'disabled':''}>${Tr`${t.c} Echo${t.c>1?'es':''}`}</button>`}</div>`).join('')}</div>
 <h3 class="sub">${Tr`${ic('up','#ffd166')} Echo upgrades`} <small>${Tr`every level costs more`}</small></h3>
 <div class="muts">${C.ECHO_UP.map(u=>{const l=C.eLv(u.k),c=C.eUpCost(u);return `<div class="tnode"><div><b>${u.n}</b> <span class="lv">${l?'Lv '+l+'/'+u.max:''}</span><br><span>${Tr`${u.d} per level`}</span></div>${l>=u.max?'<em>Max</em>':`<button class="btn sm" data-eup="${u.k}" ${free<c?'disabled':''}>${Tr`${c} Echo${c>1?'es':''}`}</button>`}</div>`}).join('')}</div>`}
function lineagePick(){const first=!S().seenLineage;msg(`<h2>${first?tr('New: Lineages'):tr('Choose a lineage')}</h2><p>${first?tr('Your species left something behind. Every run now starts by choosing a lineage. Each one plays differently.'):tr('Pick the lineage for this run.')}</p>
 ${C.ascOpen()?`<p class="odds">${tr('Lineages level up at every reset you play with them: +3% income per level, and level 10 ascends them for x1.5 more.')}</p>`:''}
 <div class="muts">${C.LINEAGES.filter(C.linOpen).sort((a,b)=>+(b.k==S().linLast)-+(a.k==S().linLast)).map(l=>`<div class="tnode"><div><b style="color:${l.col}">${C.ascName(l.k)||l.n}</b>${linLvHTML(l.k)}<br><span>${l.d}</span></div><button class="btn sm ${l.k==S().linLast?'':'ghost'}" data-lin="${l.k}">${l.k==S().linLast?Tr`Keep`:Tr`Choose`}</button></div>`).join('')}</div>
 ${C.ascOpen()?`<label class="keepl"><input type="checkbox" id="linAuto" ${S().linAuto?'checked':''}> ${tr('Keep my lineage after every reset (change it in Settings)')}</label>`:''}`,true)}
function linLvHTML(k:string){if(!C.ascOpen())return '';const l=C.linLv(k),n=C.linNext(k);return ` <span class="lv">${Tr`Lv ${l}`}</span><div class="bar thin"><i style="width:${Math.round(n.have/n.need*100)}%"></i></div>`}
let lastEcho=0;
/* auto Extinction: checked every few seconds, never while a pop-up is open or a payment or ad runs */
setInterval(()=>{if(!C.autoExtOn()||modalOn()||extBusy>0||!C.extinctWorth())return;TR.resetTaken('extinction');const g=C.extinct();vGain(M.VIAL.ext,tr('Extinction'));ST.ev('extinction',{echoes:g,count:S().extinctions,auto:1});TR.earn('echoes',g,'auto_extinction');lastEcho=g;AU.sfx('boom');kids=[];shopKey='';tab='e1';save();renderShop();hud();
 toast(`${XU.ECHO}<div><b>${Tr`Auto Extinction: +${g} Echoes`}</b><span>${Tr`Spend them on the Echo tree`}</span></div>`)},5000);
function doExtinct(){const worth=C.extinctWorth();if(worth)TR.resetTaken('extinction');const g=C.extinct();TR.earn('echoes',g,'extinction');if(worth)vGain(M.VIAL.ext,tr('Extinction'));ST.ev('extinction',{echoes:g,count:S().extinctions});lastEcho=g;AU.sfx('boom');F.moment('ext',tr('Extinction'),tr('Your DNA echoes on'),'#ffd166');kids=[];shopKey='';tab='e1';save();renderShop();hud();
 msg(`<h2>${Tr`Extinction`}</h2><p>${Tr`Your species is gone, but its DNA echoes on. You gained`} <b style="color:#ffd166">${g}</b> ${XU.ECHO}.</p><p>${Tr`Spend them on the Echo tree, or keep them for +10% income each.${S().extinctions==1?' You also unlocked <b>Lineages</b>.':''}`}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${g>=4&&M.adsLeft()>0?`<button class="btn gold" data-a="ad_echo">${adLbl()} +${Math.ceil(g*.25)} ${ic('dna')}</button>`:''}<button class="btn" data-a="tree">${Tr`Open Echo tree`}</button></div>`)}
$('mMsg').addEventListener('click',e=>{
 if(T(e).id=='mMsg'&&Date.now()-msgAt>450&&$('msg').querySelector(':scope>.xbtn')){close();return} /* tap outside a closable popup closes it */
 if(T(e).id=='ver'){if(++verTaps>=5){verTaps=0;if(!dev.on&&!devOk()){msg(`<h2>${tr('Developer')}</h2><p class="odds">${tr('Enter the developer code')}</p><input id="devcode" class="din" inputmode="numeric" autocomplete="off" maxlength="16"><div class="mfoot"><button class="btn ghost sm" data-a="menu">${tr('Back')}</button><button class="btn sm" data-a="devcode">OK</button></div>`);return}
 dev.on=!dev.on;try{localStorage.setItem('mutate_dev',dev.on?'1':'')}catch(x){}$('menuBtn').click()}return}
 if(T(e).closest('[data-a="devcode"]')){const v=($('devcode') as HTMLInputElement)?.value||'';devCode(v).then(ok=>{if(ok){try{localStorage.setItem(DEVOK,DEV_H.slice(0,16));localStorage.setItem('mutate_dev','1')}catch(x){}dev.on=true;ST.ev('dev_unlock');msg(menuHTML())}else toast(`${ic('lock')}<div><b>${tr('Wrong code')}</b><span>${tr('The Developer section stays closed')}</span></div>`)});return}
 const tn=T(e).closest('[data-tree]');if(tn){{const e0=S().echoes;if(C.buyTree(tn.dataset.tree)){TR.spend('echoes',e0-S().echoes,'tree_'+tn.dataset.tree);save();msg(treeHTML());hud()}}return}
 const eu=T(e).closest('[data-eup]');if(eu){{const e0=S().echoes;if(C.buyEchoUp(eu.dataset.eup)){TR.spend('echoes',e0-S().echoes,'echo_'+eu.dataset.eup);AU.sfx('buy');save();msg(treeHTML());hud()}}return}
 const bu=T(e).closest('[data-buy]');if(bu){doBuy(bu.dataset.buy);return}
 const vs=T(e).closest('[data-vskin]');if(vs){const k=vs.dataset.vskin,before=M.vials();if(M.vUnlock('skin_'+k,M.VSHOP.skin)){ST.ev('vials_spent',{on:'skin_'+k,n:M.VSHOP.skin});M.st.skin=k;M.saveSt();applySkin();AU.sfx('gold');msg(shopHTML2());vDone('',before,Tr`${M.SKINS[k].n} skin is on`,tr('Change it any time under Skins'),'globe')}else{AU.sfx('nope');msg(shopHTML2())}return}
 const sk=T(e).closest('[data-skin]');if(sk&&!sk.disabled){M.st.skin=sk.dataset.skin;M.saveSt();applySkin();msg(shopHTML2());return}
 const fo=T(e).closest('[data-fos]');if(fo){{const f0=S().fossils;if(C.buyFossil(fo.dataset.fos)){TR.spend('fossils',f0-S().fossils,'fossil_'+fo.dataset.fos);save();msg(fossilHTML());hud()}}return}
 const iv=T(e).closest('[data-inv]');if(iv){if(C.invest(+iv.dataset.inv)){save();msg(HP.mapHTML());hud()}return}
 const co=T(e).closest('[data-con]');if(co){{const c0=S().cpts-(S().cSpent||0);if(C.buyConst(co.dataset.con)){TR.spend('constants',c0-(S().cpts-(S().cSpent||0)),'const_'+co.dataset.con);save();msg(constHTML());shopKey='';hud()}}return}
 const pa=T(e).closest('[data-path]');if(pa){C.choosePath(pa.dataset.path);TR.use('path',pa.dataset.path);save();$('mMsg').classList.remove('on');shopKey='';renderShop();hud();burst(tr('Age of ')+C.PATHS.find(p=>p.k==pa.dataset.path).n+'!');return}
 const dmb=T(e).closest('[data-dm]');if(dmb){{const d0=S().dm||0;if(C.buyDM(dmb.dataset.dm)){TR.spend('dark_matter',d0-(S().dm||0),'dm_'+dmb.dataset.dm);AU.sfx('buy');save();hud()}else AU.sfx('nope')}msg(darkHTML());return}
 const ru=T(e).closest('[data-rule]');if(ru){ruleChosen(ru.dataset.rule);return}
 const sd=T(e).closest('[data-seed]');if(sd){const k=sd.dataset.seed!;if(C.buySeed(k)){ST.ev('seed_buy',{node:k});AU.sfx('buy');save();hud()}else AU.sfx('nope');msg(collapseHTML());return}
 const ch=T(e).closest('[data-chal]');if(ch){chalChosen(ch.dataset.chal!);return}
 const pz=T(e).closest('[data-press]');if(pz){if(C.togglePress(pz.dataset.press!)){AU.sfx('tap');save();rulePick()}return}
 const pv=T(e).closest('[data-psave]');if(pv){if(C.pressSave(+pv.dataset.psave!)){save();toast(`${ic('bolt','#ff8a9a')}<div><b>${Tr`Pressure set ${+pv.dataset.psave!+1} saved`}</b></div>`);rulePick()}return}
 const pl=T(e).closest('[data-pload]');if(pl){if(C.pressLoad(+pl.dataset.pload!)){save();rulePick()}return}
 const ln=T(e).closest('[data-lin]');if(ln){C.pickLineage(ln.dataset.lin!);{const cb=$('linAuto') as HTMLInputElement|null;if(cb)S().linAuto=cb.checked?1:0}TR.use('lineage',ln.dataset.lin);S().seenLineage=1;save();$('mMsg').classList.remove('on');shopKey='';renderShop();hud();burst(Tr`${C.LINEAGES.find(l=>l.k==ln.dataset.lin)!.n} lineage!`);return}
 const lg=T(e).closest('[data-lang]') as HTMLElement|null;if(lg){const l=lg.dataset.lang as any;if(l!=lang){ST.ev('language',{lang:l,from:lang});save();setLang(l);setTimeout(()=>location.reload(),150)}return}
 const a=T(e).closest('[data-a]')?.dataset.a;if(!a)return;
 if(a=='close')close();
 if(a=='menu'){msg(menuHTML());return}
 if(a=='cmap'){msg(HP.mapHTML());return}
 if(a=='muts'){msg(mutsHTML());return}
 if(a=='fdinfo'){fdInfo();return}
 if(a=='tntf'){NF.setOn(!NF.on()).then(ok=>{ST.ev('notif_toggle',{on:ok?1:0});if(!ok&&NF.on()===false&&(localStorage.getItem('mutate_notif')!=='0'))msg(`<h2>${Tr`${ic('bell','#9ef0ff')} Reminders are blocked`}</h2><p>${Tr`Turn them on in Android: Settings, Apps, Mutate, Notifications.`}</p><button class="btn" data-a="close">OK</button>`);else msg(menuHTML())});return}
 if(a=='settings'){msg(settingsHTML());return}
 if(a=='langs'){msg(langHTML());return}
 if(a=='linAuto'){S().linAuto=S().linAuto?0:1;save();msg(settingsHTML());return}
 if(a=='autoMass'){S().autoMass=S().autoMass?0:1;ST.ev('auto_mass',{on:S().autoMass});save();msg(settingsHTML());return}
 if(a=='p_sci'||a=='p_batt'||a=='p_cb'){PR.toggle(a.slice(2) as any);shopKey='';renderShop();hud();msg(settingsHTML());return}
 if(a=='stats'){msg(statsHTML());return}
 if(a=='tmus'||a=='tsfx'||a=='tvib'){AU.toggle(a=='tmus'?'m':a=='tsfx'?'s':'h');ST.ev('sound_toggle',{what:a,music:AU.set.m,sfx:AU.set.s,haptics:AU.set.h});msg(menuHTML());return}
 if(a=='ach'){msg(achHTML());return}
 if(a.startsWith('lab_')){ST.ev('lab_open',{room:a.slice(4)});$('mMsg').classList.remove('on');LU.openRoom(a.slice(4));return}
 if(a=='shop'){ST.ev('shop_open');msg(shopHTML2());return}
 if(a=='privacy'){$('mMsg').classList.remove('on');M.privacyOptions();return}
 if(a.startsWith('ad_')){adFor(a.slice(3));return}
 if(a.startsWith('v_')){vSpend(a.slice(2));return}
 if(a=='daily'){claimDaily();return}
 if(a=='warp'){const v=M.useWarp();if(v){AU.sfx('gold');const b=stage.getBoundingClientRect();F.sparks(b.left+b.width/2,b.top+b.height/2,'#ffd166',40,160);burst(tr('Time warp!'));save();hud();renderShop();
  msg(`<h2>${Tr`${ic('warp')} Time warp`}</h2><p>${Tr`${M.WARP_H} hours of income, right now.`}</p><div class="rgrid">${v.map((x,k)=>x?`<div style="color:${ERA_COL[k]}">${RI(k)}<b>+${fmt(x)}</b></div>`:'').join('')}</div><p class="odds">${Tr`${M.st.warps} Time warp${M.st.warps==1?'':'s'} left`}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${M.st.warps?`<button class="btn gold" data-a="warp">${Tr`${ic('warp')} Use another`}</button>`:''}<button class="btn" data-a="shop">${Tr`Back to shop`}</button></div>`)}return}
 if(a=='restore'){M.restore().then(n=>{applySkin();msg(`<h2>${Tr`Restore purchases`}</h2><p>${n?`${Tr`Restored ${n} item${n>1?'s':''}.`}`:tr('Nothing new to restore.')}</p><button class="btn" data-a="shop">${Tr`Back to shop`}</button>`)});return}
 if(a=='dis_hide'||a=='dis_adapt'){disDone(a.slice(4));return}
 if(a=='era2')toEra(2);
 if(a=='era3')toEra(3);
 if(a=='era4')toEra(4);
 {const em=/^era(\d+)$/.exec(a);if(em&&+em[1]>=6)toEra(+em[1])}
 if(a=='era5')toEra(5);
 if(a=='massinfo')massInfo();
 if(a=='mass'){if(T(e).dataset.sure)doMass();else{T(e).dataset.sure=1;T(e).textContent=tr('Tap again: wipe Echoes too')}}
 if(a=='win10')winN(10);
 if(a=='deeper'){goDeeper();return}
 if(a=='bigbang'){if(!C.bangReady()){winN(10);return}if(T(e).dataset.sure)doBang();else{T(e).dataset.sure=1;T(e).textContent=tr('Tap again: new universe')}}
 if(a=='fossils')msg(fossilHTML());
 if(a=='consts')msg(constHTML());
 if(a=='rulepick'){rulePick();return}
 if(a=='dark'){msg(darkHTML());return}
 if(a=='codex'){msg(codexHTML());return}
 if(a=='mvmap'){msg(mapHTML());return}
 if(a=='collapse'){msg(collapseHTML());return}
 if(a=='season'){msg(seasonHTML());return}
 if(a=='seabuy'){const before=M.vials(),c=M.VSHOP.seaPts;if(!C.seaBuyLeft())return;if(!M.spendVials(c)){vNo(c);return}C.seaBuy();ST.ev('vials_spent',{on:'season',n:c});AU.sfx('gold');save();hud();msg(seasonHTML());const ev=C.seasonNow();vDone('',before,Tr`+${C.SEA_BUY.pts} ${ev?ev.s.cur:''}`,C.seaReady()?tr('A reward is ready to claim'):Tr`${C.seaBuyLeft()} left for this event`,'gift');return}
 if(a=='passclaim'){const r=C.passClaim();if(r){if(r.t=='vials')vGain(r.n,tr('Season pass'));else if(r.t=='inc')XP.grant(r);else{M.st.skin=C.seasonNow()!.s.skin+'x';M.saveSt();applySkin()}ST.ev('pass_reward',{season:C.sea()!.id,tier:C.sea()!.pgot,t:r.t});AU.sfx('gold');save();hud();msg(seasonHTML())}return}
 if(a=='seaclaim'){const r=C.seaClaim();if(r){if(r.t=='vials')vGain(r.n,C.seasonNow()!.s.n);else if(r.t=='inc')XP.grant(r);ST.ev('season_reward',{season:C.sea()!.id,tier:C.sea()!.got,t:r.t});AU.sfx('gold');save();hud();applySkin()}msg(seasonHTML());return}
 if(a=='docollapse'){if(T(e).dataset.sure)doCollapse();else{T(e).dataset.sure=1;T(e).textContent=tr('Tap again: collapse the multiverse')}return}
 if(a=='abang_up'||a=='abang_dn'){const v=C.autoBangStep(a=='abang_up'?1:-1);ST.ev('auto_bang',{at:v});save();msg(mapHTML());return}
 if(a=='autoext'){S().autoExt=S().autoExt?0:1;ST.ev('auto_ext',{on:S().autoExt});save();msg(darkHTML());return}
 if(a=='rulerr'){const s=S(),free=s.ruleFree>0;if(s.ruleFree>0||M.spendVials(C.RULE_REROLL)){if(!(s.ruleFree>0))ST.ev('vials_spent',{on:'rule_reroll',n:C.RULE_REROLL});C.rerollRule();TR.use('rule_reroll',free?'free':'vials');AU.sfx('card');save()}else AU.sfx('nope');rulePick();return}
 if(a=='con_trade'||a=='con_ally'){conDone(a.slice(4));return}
 if(a=='tree')msg(treeHTML());
 if(a=='dev')msg(devHTML());
 if(a.startsWith('d_'))devAct(a.slice(2));
 if(a=='extinct'){if(T(e).dataset.sure)doExtinct();else{T(e).dataset.sure=1;T(e).textContent=tr('Tap again to go extinct')}}
 if(a=='reset'){if(T(e).dataset.sure){try{localStorage.removeItem(KEY);localStorage.setItem(GK,'0')}catch(x){}guide=0;C.reset();mode=1;kids=[];shopKey='';$('mMsg').classList.remove('on');renderShop();hud()}else{T(e).dataset.sure=1;T(e).textContent=tr('Tap again to wipe everything')}}});
function win(){save();const s=S();msg(`<h2>${Tr`Era 1 complete`}</h2><p>${Tr`Your amoeba became a colony of ${fmt(s.cells)} cells.`}</p>
 <div class="stats"><div>${Tr`Time played`}<b>${tm(s.play)}</b></div><div>${Tr`Sporulations`}<b>${s.resets[0]}</b></div><div>${Tr`Mutations`}<b>${s.muts.length}</b></div><div>${Tr`Nutrients earned`}<b>${fmt(s.total)}</b></div></div>
 <button class="btn" data-a="era2">${Tr`Evolve: Colony era`}</button>`)}
function win2(){save();const s=S();msg(`<h2>${Tr`Era 2 complete`}</h2><p>${Tr`Your colony became a true multicellular organism.`}</p>
 <div class="stats"><div>${Tr`Era 2 time`}<b>${tm(s.play2)}</b></div><div>${Tr`Blooms`}<b>${s.resets[1]}</b></div><div>${Tr`Viruses destroyed`}<b>${s.viruses}</b></div><div>${Tr`Mutations`}<b>${s.muts.length}</b></div></div>
 <button class="btn" data-a="era3">${Tr`Evolve: Creature era`}</button>`)}
function win3(){save();const s=S();msg(`<h2>${Tr`Era 3 complete`}</h2><p>${Tr`Your creature grew a brain. You can now go extinct for DNA Echoes, or evolve on into the Species era. Going further first gives more Echoes, up to 4 times more.${s.extinctions==0?' Your first Extinction also unlocks something new.':''}`}</p>
 <div class="stats"><div>${Tr`Era 3 time`}<b>${tm(s.play3)}</b></div><div>${Tr`Run time`}<b>${tm(C.runTime())}</b></div><div>${Tr`Predators eaten`}<b>${s.preds}</b></div><div>${Tr`${XU.ECHO} if extinct now`}<b style="color:#ffd166">+${C.echoGain()}</b></div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="extinct">${Tr`Go extinct`}</button><button class="btn" data-a="era4">${Tr`Evolve: Species era`}</button></div>`)}
function win4(){save();const s=S();msg(`<h2>${Tr`Era 4 complete`}</h2><p>${Tr`Your species lives in every corner of the world. Next, a tribe gathers around the first fire.`}</p>
 <div class="stats"><div>${Tr`Era 4 time`}<b>${tm(s.play4)}</b></div><div>${Tr`Disasters survived`}<b>${s.disasters}</b></div><div>${Tr`Migrations`}<b>${s.resets[3]}</b></div><div>${Tr`${XU.ECHO} if extinct now`}<b style="color:#ffd166">+${C.echoGain()}</b></div></div>
 <button class="btn" data-a="era5">${Tr`Evolve: Tribe era`}</button>`)}
const WIN:any[]=[,,,,,
 [tr('Your tribe learned to grow food. Villages become cities, and cities become an empire.'),tr('Rituals'),s=>s.rituals],
 [tr('Your world wonder stands. The age of machines begins.'),tr('Age'),s=>(C.PATHS.find(p=>p.k==s.path)||{n:'-'}).n],
 [tr('The first AI is awake, and it wants to see the stars.'),tr('Automation'),s=>Object.keys(s.autoM).length+'/6'],
 [tr('Your star is wrapped in a Dyson sphere. The galaxy is waiting.'),tr('Rocket launches'),s=>s.launches],
 [tr('The galaxy speaks with one voice. Only the mind itself is left to grow.'),tr('Contacts'),s=>s.contacts],
 [tr('You rewrote reality. A Big Bang will start a new universe, with laws you choose.'),tr('Big Bangs'),s=>s.bigBangs]];
function goDeeper(){const d0=S().depth||0;if(!C.goDeeper())return;ST.ev('beyond',{depth:S().depth});AU.sfx('era');close();
 F.banner(C.depthName(S().depth),d0?tr('Even deeper'):tr('Beyond the Cosmic mind'),'#b48cff');kids=[];shopKey='';tab='e10';save();renderShop();hud()}
function winN(n){save();const s=S(),w=WIN[n];const last=n==10;
 msg(`<h2>${Tr`${last&&s.depth?C.depthName(s.depth):tr('Era ')+n} complete`}</h2><p>${w[0]}</p>
 <div class="stats"><div>${Tr`Era ${n} time`}<b>${tm(s[C.PLAY[n-1]])}</b></div><div>${Tr`Run time`}<b>${tm(C.runTime())}</b></div><div>${w[1]}<b>${w[2](s)}</b></div><div>${last?tr('Constants from Big Bang'):XU.ECHO+' if extinct now'}<b style="color:#ffd166">+${last?C.cptsGain():C.echoGain()}</b></div></div>
 ${last?(C.bangReady()?`${bbLine(true)}<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">${Tr`Not yet`}</button><button class="btn" data-a="bigbang">${Tr`Big Bang`}</button></div>`:`<p>${Tr`${ic('lock')} The Big Bang needs`} <b>${Tr`${C.BANG_MASS} Mass extinctions`}</b> ${Tr`in this universe. You have done`} <b>${s.massExt||0}</b>${Tr`. A Mass extinction now gives`} <b style="color:#e0c08a">+${C.fossilGain()}</b> ${Tr`${ic('bones')}, and the next climb is faster.`}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">${Tr`Not yet`}</button><button class="btn" data-a="massinfo">${Tr`${ic('bones')} Mass extinction`}</button></div>`):`<button class="btn" data-a="era${n+1}">${Tr`Evolve: ${ERA_NAME[n]} era`}</button>`}
 ${last&&C.canDeeper()?`<p style="margin-top:14px">${Tr`${ic('globe','#b48cff')} Or go deeper to`} <b style="color:#b48cff">${C.depthName((s.depth||0)+1)}</b>${Tr`: the Cosmic parts start over, 10% slower, and your next Big Bang gives`} <b>+${Math.round(C.BEYOND.cp*100*((s.depth||0)+1))}%</b> ${Tr`Cosmic points.`}</p><button class="btn ghost" data-a="deeper">${Tr`Go deeper`}</button>`:''}`)}
const win5=()=>winN(5);
/* the era-complete pop-up for the current era. The goal bar opens it again if it was closed with X */
function winFor(e:number){if(e==1)win();else if(e==2)win2();else if(e==3)win3();else if(e==4)win4();else winN(e)}
/* age path choice (era 6) */
function pathPick(){msg(`<h2>${Tr`Choose your age`}</h2><p>${Tr`How will your civilization grow? This lasts for the rest of this run.`}</p>
 <div class="muts">${C.PATHS.map(p=>`<div class="tnode"><div><b style="color:${p.col}">${p.n}</b><br><span>${p.d}</span></div><button class="btn sm" data-path="${p.k}">${Tr`Choose`}</button></div>`).join('')}</div>`,true)}
/* rocket animation (era 8) */
function rocket(ok){const el=document.createElement('div');el.className='rocket'+(ok?'':' boom');el.innerHTML=`<svg viewBox="-10 -24 20 48" width="22" height="52"><path d="M0 -22 q8 8 7 24 h-14 q-1 -16 7 -24z" fill="#e8e0ff"/><path d="M-7 2 l-3 10 h4z M7 2 l3 10 h-4z" fill="#ff7a59"/><path d="M-4 14 h8 l-4 10z" fill="#ffd166"/></svg>`;stage.appendChild(el);setTimeout(()=>el.remove(),1800)}
/* Mass extinction and Big Bang */
function fossilHTML(){const s=S(),free=s.fossils-s.fossilSpent;return `<h2>${Tr`${ic('bones')} Fossils`}</h2><p>${Tr`You have`} <b style="color:#e0c08a">${free}</b> ${Tr`Fossils. They survive Extinctions and Mass extinctions.`}</p>
 <div class="muts">${C.FOSSILS.map(f=>{const l=s.fshop[f.k]||0,max=f.k=='fEcho'?4:1;return `<div class="tnode"><div><b>${f.n}${max>1?` (${l}/${max})`:''}</b><br><span>${f.d}</span></div>${(s.linKept||{})[f.k]?'<em>Kept</em>':l>=max?'<em>Owned</em>':`<button class="btn sm" data-fos="${f.k}" ${free<f.c?'disabled':''}>${f.c} ${ic('bones')}</button>`}</div>`}).join('')}</div>`}
/* Dark Matter (Big Bang 2) */
function codexHTML(){const s=S(),c=C.cxStats(),rule=C.RULES.find(r=>r.k==s.rule),open=C.LINEAGES.filter(C.linOpen);
 const miss=rule?open.filter(l=>!C.cxGet(l.k,rule.k)):[];
 return `<h2>${Tr`${ic('star','#7cf2c4')} Species codex`}</h2><p>${tr('Every reset you play with a lineage under a universe rule fills a page. Each page adds +1% to all income, and a full row or column adds +5%.')}</p>
 <div class="cxsum"><b>${c.pages}/${c.all}</b> ${tr('pages')} · <b>${c.rows+c.cols}</b> ${tr('full rows and columns')} · <b style="color:#7cf2c4">+${Math.round((C.codexM()-1)*100)}%</b></div>
 ${rule?`<p class="odds">${miss.length?Tr`Not tried yet in ${rule.n}: ${miss.map(l=>l.n).join(', ')}`:Tr`Every lineage is logged in ${rule.n}`}</p>`:''}
 <div class="cxgrid"><div></div>${C.RULES.map(r=>`<i class="cxh" style="background:${r.col}" title="${r.n}"></i>`).join('')}
 ${C.LINEAGES.map(l=>`<b style="color:${l.col}">${l.n}</b>${C.RULES.map(r=>{const e=C.cxGet(l.k,r.k);return `<span class="cx ${e?'on':''} ${r.k==s.rule&&l.k==s.lineage?'now':''}" style="--c:${r.col}">${e?(e>10?'B'+(e-10):e):''}</span>`}).join('')}`).join('')}</div>
 <div class="cxleg">${C.RULES.map(r=>`<span><i style="background:${r.col}"></i>${r.n}</span>`).join('')}</div>
 <p class="odds">${tr('The number in a page is the deepest era you reached there (B1 = Beyond I).')}</p>${relicsHTML()}`}
/* Multiverse map (Big Bang 9): one node per Big Bang, touching nodes of one kind make clusters */
const mapCol=(k:string)=>k=='chal'?'#ff8a9a':(C.ruleOf(k)||{col:'#5a5470'}).col;
const mapName=(k:string)=>k=='chal'?tr('Challenge universe'):(C.ruleOf(k)||{n:tr('No rule')}).n;
function mapHTML(){const s=S(),m:string[]=s.map||[],t=C.mapStats(),W=C.MAP.w,next=C.mapKind(),all=[...m,next],big=new Map<number,number>();
 for(const c of C.mapStats(all).cl)for(const i of c.cells)big.set(i,c.cells.length);
 const rows=Math.max(2,Math.ceil(all.length/W)+1),cells=Array.from({length:rows*W},(_,i)=>{const k=all[i],now=i==m.length,n=big.get(i)||0;
  return k===undefined?'<span class="mvn"></span>':`<span class="mvn on ${now?'now':''} ${n>=6?'c6':n>=3?'c3':''}" style="--c:${mapCol(k)}" title="${mapName(k)}"></span>`}).join('');
 const gain=C.cptsGain(),ab=s.autoBang||0;
 return `<h2>${Tr`${ic('globe','#e6dcff')} Multiverse map`}</h2><p>${Tr`Every Big Bang places a node for the universe it ends. Touching nodes of the same kind make a cluster. Each node gives +${Math.round(C.MAP.node*100)}% to all income, a cluster of 3 +${Math.round(C.MAP.c3*100)}% and a cluster of 6 +${Math.round(C.MAP.c6*100)}% more.`}</p>
 <div class="cxsum"><b>${t.n}</b> ${tr('nodes')} · <b>${t.c3}</b> ${tr('clusters of 3+')} · <b>${t.c6}</b> ${tr('of 6+')} · <b style="color:#7cf2c4">+${Math.round(C.mapBonus()*100)}%</b></div>
 <div class="mvmap" style="--w:${W}">${cells}</div>
 <p class="odds">${Tr`The blinking node is this universe: ${mapName(next)}. It lands at the next Big Bang.`}</p>
 <div class="srow"><span class="sic">${ic('bang')}</span><div><b>${Tr`Auto Big Bang`}</b><span>${ab?Tr`Goes into the Big Bang by itself once it gives ${ab} constant points. Now: ${gain}`:tr('Off. Pick how many constant points a Big Bang must give first.')}</span></div>
 <div class="abang"><button class="btn sm ghost" data-a="abang_dn" ${ab?'':'disabled'}>−</button><b>${ab||tr('Off')}</b><button class="btn sm ghost" data-a="abang_up">+</button></div></div>`}
/* Multiverse collapse (Big Bang 10): the tier above the Big Bang, for Seeds and the Seed tree */
function collapseHTML(){const s=S(),need=C.collapseNeed(),mv=C.mvBangs(),g=C.seedGain(),free=C.seedFree();
 return `<h2>${Tr`${ic('tree','#9be37a')} Multiverse collapse`}</h2><p>${tr('Fold every universe of this multiverse into one point and start again, stronger. Seeds you earn stay forever.')}</p>
 <div class="cxsum"><b>${Math.min(mv,need)}/${need}</b> ${tr('Big Bangs in this multiverse')} · <b style="color:#9be37a">${s.seeds||0}</b> ${tr('Seeds earned')} · <b style="color:#7cf2c4">+${Math.round((C.seedIncM()-1)*100)}%</b></div>
 <div class="explain lbl"><div><b>${Tr`Resets`}</b><span>${Tr`This run, universe constants, constant points and Dark Matter.`}</span></div><div><b>${Tr`Keeps`}</b><span>${Tr`Lab, achievements, codex, Relics, the map, lineage levels, Fossil lineages.`}</span></div>
 <div><b>${Tr`Gives`}</b><span>${g?Tr`+${g} Seeds now. More constant points earned in this multiverse means more Seeds. Each Seed also adds +1% to all income, for good.`:Tr`Seeds once this multiverse has ${need} Big Bangs. Each Seed adds +1% to all income, for good.`}</span></div></div>
 ${g?`<div style="display:flex;justify-content:center"><button class="btn" data-a="docollapse">${Tr`${ic('tree')} Collapse for ${g} Seeds`}</button></div>`:''}
 <h3 class="vh">${Tr`Seed tree · ${free} to spend`}</h3><div class="seeds">${C.SEEDS.map(b=>`<div class="sbr"><b style="color:${b.col}">${b.n}</b>${b.nodes.map((n,i)=>{const have=C.seed(n.k),open=i==0||C.seed(b.nodes[i-1].k);
  return `<div class="snode ${have?'on':''} ${open?'':'lock'}" style="--c:${b.col}"><div><b>${n.n}</b><span>${n.d}</span></div>${have?`<em>${ic('star',b.col)}</em>`:`<button class="btn sm ghost" data-seed="${n.k}" ${C.seedCan(n.k)?'':'disabled'}>${C.SEED_COST[i]} ${ic('tree')}</button>`}</div>`}).join('')}</div>`).join('')}</div>`}
function doCollapse(){TR.resetTaken('collapse');const g=C.collapse();if(!g)return;TR.earn('seeds',g,'collapse');TR.props();vGain(M.VIAL.collapse,tr('Multiverse collapse'));ST.ev('collapse',{seeds:g,n:S().collapses});AU.sfx('boom');F.moment('bang',tr('Multiverse collapse'),tr('Every universe falls into one point'),'#9be37a');kids=[];shopKey='';tab='e'+S().era;save();renderShop();hud();
 setTimeout(()=>msg(`<h2>${Tr`Multiverse collapse`}</h2><p>${Tr`A new multiverse begins. You have`} <b style="color:#9be37a">+${g}</b> ${Tr`Seeds to grow your Seed tree.`}</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="collapse">${Tr`Seed tree`}</button>${C.needRule()?`<button class="btn" data-a="rulepick">${Tr`Choose this universe's rule`}</button>`:''}</div>`,C.needRule()),F.still()?0:2300)}
/* seasonal events: a themed rule, a currency earned by playing and a reward track with a skin */
function seasonHTML(){const ev=C.seasonNow(),z=C.sea();if(!ev||!z)return `<h2>${Tr`Seasonal event`}</h2><p>${tr('No event right now. The next one starts with the next season.')}</p>`;
 const s=ev.s,days=Math.max(1,Math.ceil((ev.end-Date.now())/864e5)),sk=M.SKINS[s.skin];
 const rew=(r:any)=>r.t=='vials'?`${VI()} ${r.n}`:r.t=='inc'?Tr`${r.n/60} hours of income`:Tr`${sk?sk.n:''} skin`;
 return `<h2 style="color:${s.col}">${Tr`${ic('gift',s.col)} ${s.n} event`}</h2><p>${Tr`${days} day${days>1?'s':''} left. Earn ${s.cur} by playing: 1 for every 5 minutes, 2 for an Extinction, 5 for a Mass extinction and 15 for a Big Bang. Twice as many while you play the ${s.rule.n} rule, which you can pick at a Big Bang.`}</p>
 <div class="cxsum"><b style="color:${s.col}">${z.pts}</b> ${s.cur}</div>
 <div class="muts">${C.SEA.track.map((need,i)=>{const done=i<z.got,next=i==z.got;return `<div class="tnode"><div><b>${need} ${s.cur}</b><br><span>${rew(C.SEA.rew[i])}</span></div>${done?`<em>${ic('star','#ffd166')}</em>`:next&&C.seaReady()?`<button class="btn sm" data-a="seaclaim">${Tr`Claim`}</button>`:`<span class="odds">${Math.min(z.pts,need)}/${need}</span>`}</div>`}).join('')}</div>
 ${C.seaBuyLeft()?`<button class="btn ghost" data-a="seabuy">${Tr`+${C.SEA_BUY.pts} ${s.cur} · ${VI()} ${M.VSHOP.seaPts}`}</button><p class="odds">${Tr`${C.seaBuyLeft()} left for this event`}</p>`:''}
 ${passHTML(ev,z,rew)}
 <p class="odds">${Tr`Rule: ${s.rule.n}. + ${s.rule.p}. − ${s.rule.m}.`}</p>`}
/* the season pass: a second reward track on the same points (0.57.0). Shown for sale only when Google Play knows the product. */
const PASSP=M.PRODUCTS.find(p=>p.pass)!;
function passHTML(ev:any,z:any,rew:(r:any)=>string){const s=ev.s,skx=M.SKINS[s.skin+'x'];
 const rw=(r:any)=>r.t=='skinx'?Tr`${skx?skx.n:''} skin`:rew(r);
 const list=C.PASS.track.map((need,i)=>{const done=i<(z.pgot||0),next=i==(z.pgot||0);return `<div class="tnode"><div><b>${need} ${s.cur}</b><br><span>${rw(C.PASS.rew[i])}</span></div>${!z.pass?`<span class="odds">${ic('lock')}</span>`:done?`<em>${ic('star','#ffd166')}</em>`:next&&C.passReady()?`<button class="btn sm" data-a="passclaim">${Tr`Claim`}</button>`:`<span class="odds">${Math.min(z.pts,need)}/${need}</span>`}</div>`}).join('');
 const buy=!z.pass&&M.packOn(PASSP)?`<button class="btn gold" data-buy="${PASSP.id}">${Tr`Get the pass · ${M.price(PASSP)}`}</button><p class="odds">${tr('Rewards you already reached are yours at once. For this season only.')}</p>`:'';
 return `<h3 class="sub" style="color:${s.col}">${Tr`${ic('star',s.col)} Season pass`}</h3>${z.pass?'':`<p class="odds">${Tr`150 Vials, 4 hours of income and the ${skx?skx.n:''} skin, on the same ${s.cur}.`}</p>`}<div class="muts">${list}</div>${buy}`}
/* small flags for the language picker, drawn as SVG so they look the same on every phone */
const FLAGS:Record<string,string>={
 ja:'<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
 ko:'<rect width="30" height="20" fill="#fff"/><path d="M10 10a5 5 0 0 1 10 0a2.5 2.5 0 0 1-5 0a2.5 2.5 0 0 0-5 0z" fill="#cd2e3a" transform="rotate(33.7 15 10)"/><path d="M20 10a5 5 0 0 1-10 0a2.5 2.5 0 0 1 5 0a2.5 2.5 0 0 0 5 0z" fill="#0047a0" transform="rotate(33.7 15 10)"/><path d="M5.63 1.91L3.41 5.24M6.71 2.64L4.49 5.96M7.79 3.36L5.57 6.69M24.43 13.31L23.51 14.69M23.12 15.27L22.21 16.64M25.51 14.04L24.59 15.41M24.21 15.99L23.29 17.36M26.59 14.76L25.68 16.13M25.29 16.71L24.37 18.09M26.59 5.24L25.68 3.87M25.29 3.29L24.37 1.91M25.51 5.96L23.29 2.64M24.43 6.69L23.51 5.31M23.12 4.73L22.21 3.36M7.79 16.64L5.57 13.31M6.71 17.36L5.79 15.99M5.41 15.41L4.49 14.04M5.63 18.09L3.41 14.76" stroke="#000" stroke-width=".9"/>',
 zh:'<rect width="30" height="20" rx="2" fill="#24506b"/><text x="15" y="15" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">繁</text>',
 tr:'<rect width="30" height="20" fill="#e30a17"/><circle cx="11.5" cy="10" r="5" fill="#fff"/><circle cx="12.8" cy="10" r="4" fill="#e30a17"/><polygon points="15.80,10.00 17.43,9.44 17.46,7.72 18.49,9.10 20.14,8.59 19.15,10.00 20.14,11.41 18.49,10.90 17.46,12.28 17.43,10.56" fill="#fff"/>',
 en:'<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.5"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>',
 de:'<rect width="30" height="7" fill="#000"/><rect y="6.6" width="30" height="7" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/>',
 es:'<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>',
 pt:'<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5L27.5 10L15 17.5L2.5 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/>',
 fr:'<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
 it:'<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
 sr:'<rect width="30" height="7" fill="#c6363c"/><rect y="6.6" width="30" height="7" fill="#0c4076"/><rect y="13.3" width="30" height="6.7" fill="#fff"/>'};
const flag=(k:string)=>`<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[k]||''}</svg>`;
function langHTML(){return `<h2>${Tr`${ic('globe')} Language`}</h2><div class="lgrid">${LANGS.map(l=>`<button class="lgb ${l.k==lang?'on':''}" data-lang="${l.k}">${flag(l.k)}<span>${l.n}</span></button>`).join('')}</div><button class="btn ghost" data-a="settings">${Tr`Back`}</button>`}
function darkHTML(){const s=S(),free=C.dmFree();return `<h2>${Tr`${ic('globe','#b48cff')} Dark Matter`}</h2><p>${Tr`You have`} <b style="color:#b48cff">${fmt(free)}</b>${Tr`. It builds up in every era, ${fmt(C.dmRate()*3600)} an hour right now, also while you are away. It survives every reset.`}</p>
 <div class="muts">${C.DM_UP.map(u=>{const l=C.dmLvOf(u.k),c=C.dmCost(u.k);return `<div class="tnode"><div><b>${u.n}${l?` <span class="lv">Lv ${l}</span>`:''}</b><br><span>${Tr`${u.d} +${Math.round(C.DM.per*100)}% per level · now x${C.dmX(u.k).toFixed(2)}`}</span></div><button class="btn sm" data-dm="${u.k}" ${free<c?'disabled':''}>${fmt(c)}</button></div>`}).join('')}</div>
 <div class="srow"><span class="sic">${ic('skull')}</span><div><b>${Tr`Auto Extinction`}</b><span>${Tr`Goes extinct by itself once it would double your Echo bonus`}</span></div><button class="btn sm ${s.autoExt?'':'ghost'}" data-a="autoext">${s.autoExt?'On':tr('Off')}</button></div>`}
function constHTML(){const s=S(),free=s.cpts-s.cSpent;return `<h2>${Tr`Universe constants`}</h2><p>${Tr`You have`} <b style="color:#e6dcff">${free}</b> ${Tr`points. Constants change the laws of every universe after this one.`}</p>
 <div class="muts">${C.CONSTS.map(c=>{const l=s.consts[c.k]||0;return `<div class="tnode"><div><b>${c.n} (${l}${c.max<99?'/'+c.max:''})</b><br><span>${c.d}</span></div>${l>=c.max?'<em>Max</em>':`<button class="btn sm" data-con="${c.k}" ${free<c.c(l)?'disabled':''}>${Tr`${c.c(l)} pt${c.c(l)>1?'s':''}`}</button>`}</div>`}).join('')}</div>`}
function massInfo(){const s=S();msg(`<h2>${Tr`Mass extinction`}</h2><p>${Tr`A far bigger reset than Extinction. It wipes your DNA Echoes and the Echo tree too, but leaves`} <b style="color:#e0c08a">${Tr`Fossils`}</b> ${Tr`that last forever.`}</p>
 <div class="explain lbl"><div><b>${Tr`Resets`}</b><span>${Tr`Everything in this run, plus DNA Echoes and the Echo tree.`}</span></div><div><b>${Tr`Keeps`}</b><span>${Tr`Fossils, universe constants.`}</span></div>
 <div><b>${Tr`Gives`}</b><span>${Tr`+${C.fossilGain()} ${ic('bones')}. Spend them on luck, faster mutations, new lineages and starting in a later era.`}</span></div>
 <div><b>${Tr`More Fossils`}</b><span>${Tr`More Echoes on hand means more Fossils. Finishing eras 7, 8 and 9 multiplies them.`}</span></div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">${Tr`Not now`}</button><button class="btn" data-a="mass">${Tr`Mass extinction`}</button></div>`)}
function doMass(){if(!C.fossilGain()){msg(`<h2>${Tr`Mass extinction`}</h2><p>${tr('A Mass extinction now would give 0 Fossils, so it would not count. Earn more Energy in this run first.')}</p><button class="btn" data-a="close">${Tr`Got it`}</button>`);return}const g=C.massExtinct();TR.earn('fossils',g,'mass_extinction');if(g)vGain(M.VIAL.mass,tr('Mass extinction'));ST.ev('mass_extinction',{fossils:g});AU.sfx('boom');F.moment('mass',tr('Mass extinction'),tr('Almost all life is gone'),'#e0c08a');kids=[];shopKey='';tab='e'+S().era;save();renderShop();hud();setTimeout(()=>msg(`<h2>${Tr`Mass extinction`}</h2><p>${Tr`Almost all life is gone. In the rock,`} <b style="color:#e0c08a">${g}</b> ${Tr`${ic('bones')} remember it.`}</p><button class="btn" data-a="fossils">${Tr`Open Fossils`}</button>`),F.still()?0:2300)}
function doBang(){TR.eraDone(C.NE);TR.resetTaken('big_bang');const g=C.bigBang();if(!g)return;TR.earn('constants',g,'big_bang');TR.props();vGain(M.VIAL.bang,tr('Big Bang'));ST.ev('big_bang',{points:g,n:S().bigBangs});AU.sfx('boom');F.moment('bang',tr('Big Bang'),tr('A new universe is born'),'#e6dcff');kids=[];shopKey='';tab='e'+S().era;
 const u=C.BB_UNLOCKS.find(x=>x.n==S().bigBangs),built=!!u&&C.BB_BUILT.includes(u.k);if(u&&built)setTimeout(()=>vGain(M.VIAL.unlock,tr('New: ')+u.name),1500);
 save();renderShop();hud();
 setTimeout(()=>msg(`<h2>${Tr`Big Bang`}</h2><p>${Tr`A new universe is born. You have`} <b style="color:#e6dcff">+${g}</b> ${Tr`constant points to shape its laws.`}</p>
 ${u?`<div class="offrep"><p>${ic('star','#ffd166')} <b>${built?tr('New'):tr('Big Bang ')+u.n+' opens'}: ${u.name}</b>. ${u.d}${built?'':', coming in an update'}.</p>${built?`<p>${ic('up','#7cf2c4')} ${u.easy}.</p>`:''}</div>`:''}${bbLine(false)}
 ${C.needRule()?`<button class="btn" data-a="rulepick">${Tr`Choose this universe's rule`}</button>`:`<button class="btn" data-a="consts">${Tr`Set constants`}</button>`}`,C.needRule()),F.still()?0:2300)}
/* the next Big Bang unlock, for the screens before and after a Big Bang */
function bbLine(before:boolean){const n=C.bbNext();if(!n)return '';const now=before&&n.n==S().bigBangs+1;const soon=C.BB_BUILT.includes(n.k)?'':' (coming in an update)';
 return `<p class="odds">${ic('lock')} ${now?tr('This Big Bang opens'):tr('Big Bang ')+n.n+' opens'} <b>${n.name}</b>${soon}</p>`}
/* universe rule: pick 1 of 3 at each Big Bang */
function rulePick(){const s=S();if(!C.needRule())return;const free=s.ruleFree>0,c=C.RULE_REROLL;
 msg(`<h2>${Tr`${ic('globe','#e6dcff')} Universe rule`}</h2><p>${Tr`Pick one rule for this universe. It lasts until the next Big Bang.`}</p>
 <div class="muts">${s.ruleOffer.map(k=>{const r=C.ruleOf(k)!,ev=C.seasonNow(),isEv=!!ev&&ev.s.rule.k==k;const seen=(s.ach.rules||{})[k];return `<div class="tnode"><div><b style="color:${r.col}">${r.n}</b>${isEv?` <i class="tag" style="background:${r.col};color:#1a1030">${Tr`Event · x2 ${ev!.s.cur}`}</i>`:seen?'':` <i class="tag">${Tr`New`}</i>`}<br><span style="color:#6fe39a">+ ${r.p}</span><br><span style="color:#ff8a9a">− ${r.m}</span></div><button class="btn sm" data-rule="${k}">${Tr`Choose`}</button></div>`}).join('')}</div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost sm" data-a="rulerr" ${free||M.vials()>=c?'':'disabled'}>${Tr`${ic('restart')} New rules · ${free?'free':VI()+' '+c}`}</button></div>
 <p class="odds">${Tr`Rules played: ${C.rulesSeen()}/${C.RULES.length}`}</p>${pressHTML()}${chalPick()}`,true)}
/* Pressure (Big Bang 7): extra downsides for more constant points, set before the rule is picked */
function pressHTML(){if(!C.pressOpen())return '';const s=S(),n=C.pressN(),sv=s.pressSaves||[];
 return `<h3 class="vh">${Tr`${ic('bolt','#ff8a9a')} Pressure: +${Math.round(C.pressX()*100*n)}% constant points`}</h3><p class="odds">${Tr`Optional extra downsides for this universe. Each one adds +${Math.round(C.pressX()*100)}% constant points at the next Big Bang. They lock when you pick the rule.`}</p>
 <div class="press">${C.PRESS.map(p=>`<button class="btn sm ${C.pr(p.k)?'on':'ghost'}" data-press="${p.k}" aria-pressed="${C.pr(p.k)}"><b>${p.n}</b><span>− ${p.m}</span></button>`).join('')}</div>
 <div class="psets">${Array.from({length:C.PRESS_SAVES},(_,i)=>{const a=sv[i];return `<div><span>${Tr`Set ${i+1}`}: ${Array.isArray(a)?(a.length?Tr`${a.length} pressures`:tr('none')):tr('empty')}</span><button class="btn sm ghost" data-pload="${i}" ${Array.isArray(a)?'':'disabled'}>${Tr`Load`}</button><button class="btn sm ghost" data-psave="${i}">${Tr`Save`}</button></div>`}).join('')}</div>`}
function pressLine(){const n=C.pressN();return n?`<p style="color:#ff8a9a">${Tr`Pressure ${n}: ${C.PRESS.filter(p=>C.pr(p.k)).map(p=>p.n).join(', ')}. +${Math.round(C.pressX()*100*n)}% constant points at the next Big Bang.`}</p>`:''}
/* challenge universes (Big Bang 6): a hard rule in place of a normal one, a Relic on the first clear */
function chalPick(){if(!C.chalOpen())return '';const l=C.chalLeft();
 return `<h3 class="vh">${Tr`${ic('skull','#ff8a9a')} Or take a Challenge universe`}</h3><p class="odds">${tr('No normal rule. Reach the next Big Bang under the challenge to keep its Relic forever.')}</p>
 ${l.length?`<div class="muts">${l.map(c=>`<div class="tnode"><div><b style="color:${c.col}">${c.n}</b><br><span style="color:#ff8a9a">− ${c.m}</span><br><span style="color:#ffd166">${ic('star','#ffd166')} ${c.rn}: ${c.rd}</span></div><button class="btn sm ghost" data-chal="${c.k}">${Tr`Take it`}</button></div>`).join('')}</div>`:`<p class="odds">${tr('Every Relic is yours.')}</p>`}`}
function relicsHTML(){if(!C.chalOpen())return '';const have=C.CHALS.filter(c=>C.relic(c.relic));
 return `<h3 class="vh">${Tr`${ic('star','#ffd166')} Relics ${have.length}/${C.CHALS.length}`}</h3>${have.length?`<div class="muts">${have.map(c=>`<div class="tnode"><div><b style="color:#ffd166">${c.rn}</b><br><span>${c.rd}</span></div></div>`).join('')}</div>`:`<p class="odds">${tr('Clear a Challenge universe to earn one. You pick them instead of a rule after a Big Bang.')}</p>`}`}
function chalChosen(k:string){if(!C.pickChal(k))return;const c=C.CHALS.find(x=>x.k==k)!;ST.ev('challenge_pick',{chal:k});AU.sfx('epic');burst(c.n+'!');shopKey='';save();renderShop();hud();
 msg(`<h2>${c.n}</h2><p><span style="color:#ff8a9a">− ${c.m}</span><br><span style="color:#ffd166">${Tr`Relic on the next Big Bang: ${c.rn}`}</span></p>${pressLine()}<p>${Tr`Now spend your constant points.`}</p><button class="btn" data-a="consts">${Tr`Set constants`}</button>`)}
function ruleChosen(k:string){if(!C.pickRule(k))return;const r=C.ruleOf(k)!;ST.ev('rule_pick',{rule:k});AU.sfx('epic');burst(r.n+'!');shopKey='';save();renderShop();hud();
 msg(`<h2>${r.n}</h2><p><span style="color:#6fe39a">+ ${r.p}</span><br><span style="color:#ff8a9a">− ${r.m}</span></p>${pressLine()}<p>${Tr`Now spend your constant points.`}</p><button class="btn" data-a="consts">${Tr`Set constants`}</button>`)}
/* alien contact (era 9) */
const mmss=(ms:number)=>{const x=Math.max(0,Math.ceil(ms/1000));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const H_ALLY=`<svg width="34" height="34" viewBox="-17 -17 34 34"><ellipse rx="14" ry="6" fill="#ff7ad9"/><ellipse cy="-4" rx="7" ry="6" fill="#ffd0f0"/></svg>`;
let conAt=Date.now()+rnd(60,90)*1000,conK=0;
function conTick(){const s=S(),now=Date.now();if(s.era!=9||s.done9||modalOn()||now<conAt)return;conAt=now+rnd(100,150)*1000;conK=Math.floor(Math.random()*C.ALIENS.length);const can=s.inf>=C.allyCost();
 msg(`<h2>${Tr`Contact!`}</h2><p>${Tr`A signal from`} <b style="color:#ff7ad9">${C.ALIENS[conK]}</b>${Tr`. What do you offer them?`}</p>
 <div class="muts"><div class="tnode"><div><b style="color:#6fe39a">${Tr`Trade`}</b><br><span>${Tr`Safe. Gain 45 seconds of Influence.`}</span></div><button class="btn sm" data-a="con_trade">${Tr`Trade`}</button></div>
 <div class="tnode"><div><b style="color:#ffd166">${Tr`Alliance`}</b><br><span>${Tr`Costs ${fmt(C.allyCost())} Influence. ${Math.round(C.allyOdds()*100)}%: a new ally, Influence x2 forever. Otherwise the gift is lost.`}</span></div><button class="btn sm" data-a="con_ally" ${can?'':'disabled'}>${can?tr('Ally'):tr('Too poor')}</button></div></div>`,true)}
function conDone(ch){const r=C.contact(ch,dev.ally=='win'?()=>0:dev.ally=='lose'?()=>1:Math.random);if(!r.trade)toast(r.ok?`${H_ALLY}<div><b>${Tr`Alliance formed!`}</b><span>${Tr`Ally ${S().allies}/${C.ALLY_GOAL} · Influence x${2**S().allies} now`}</span></div>`:`${H_ALLY}<div><b>${Tr`They declined`}</b><span>${Tr`The Influence is gone. Next time: ${Math.round(C.allyOdds()*100)}% chance`}</span></div>`);const b=stage.getBoundingClientRect();$('mMsg').classList.remove('on');
 popAt(b.width/2-50,b.height/2,r.trade?tr('Trade! +')+fmt(r.v):r.ok?tr('New ally!'):tr('They refused…'),r.ok?'#6fe39a':'#ff4d6d',true);pulse=2;shopKey='';renderShop();hud();save();if(S().done9)setTimeout(()=>winN(9),1200)}
const NOTE=`<svg class="i" viewBox="-12 -12 24 24" fill="currentColor"><path d="M-2 -10 L8 -12 V4 a3.5 3 0 1 1 -2 -2.6 V-7 L0 -5.6 V7 a3.5 3 0 1 1 -2 -2.6Z"/></svg>`;
const SPK=`<svg class="i" viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M-9 -4 H-4 L2 -9 V9 L-4 4 H-9Z" fill="currentColor"/><path d="M5 -4 a6 6 0 0 1 0 8 M8 -7 a10 10 0 0 1 0 14"/></svg>`;
/* intro: a cell appears, splits, the title rises, and the ten eras light up one by one (the journey ahead).
   Tap anywhere to skip; a returning player gets a short version. That tap also turns the sound on */
function intro(){const first=!(S().total>0),t0=Date.now(),d=document.createElement('div');d.id='intro';if(!first)d.classList.add('quick');
 d.innerHTML=`<div class="ib"><svg viewBox="-100 -70 200 140"><defs><radialGradient id="icg" cx=".4" cy=".35"><stop offset="0" stop-color="#c9ffe9"/><stop offset=".6" stop-color="#7cf2c4"/><stop offset="1" stop-color="#2a9d8f"/></radialGradient></defs>
 <g class="ic0"><circle r="26" fill="url(#icg)"/><circle r="9" cx="-4" cy="-3" fill="#0d4b44" opacity=".6"/></g>${[0,1,2,3].map(k=>`<g class="ic1 k${k}"><circle r="15" fill="url(#icg)"/><circle r="5" cx="-2" cy="-2" fill="#0d4b44" opacity=".6"/></g>`).join('')}</svg>
 <h1>${'MUTATE'.split('').map((c,k)=>`<i style="animation-delay:${(first?1.6:.4)+k*.08}s">${c}</i>`).join('')}</h1><p>${Tr`From one cell to a cosmic mind`}</p>
 ${first?`<div class="jr">${ERA_COL.map((c,k)=>`<i style="--c:${c};animation-delay:${2.6+k*.22}s"></i>`).join('')}</div><div class="jw"></div>`:''}<span class="go">${Tr`Tap to start`}</span></div>${first?'<span class="skip">Skip</span>':''}`;document.body.appendChild(d);
 const jw=d.querySelector('.jw') as HTMLElement|null;if(jw)ERA_NAME.forEach((n,k)=>setTimeout(()=>{jw.textContent=n;jw.style.color=ERA_COL[k];jw.classList.remove('pop');void jw.offsetWidth;jw.classList.add('pop')},(2.6+k*.22)*1000));
 const end=(skip:boolean)=>{if(d.classList.contains('out'))return;d.classList.add('out');AU.sfx('era');ST.ev('intro_done',{sec:Math.round((Date.now()-t0)/1000),skip:skip?1:0,first:first?1:0});setTimeout(()=>d.remove(),600)};
 d.addEventListener('click',()=>end(true));setTimeout(()=>end(false),first?11000:3000)}
intro();
/* what's new: once after an update, when nothing else is open (a brand new player just gets marked as up to date) */
const wnNew=!(S().total>0); // decided at start: a player who taps within 3 seconds is still a brand new player
function whatsNew(){const list=WN.unseen();if(!list.length)return;if(wnNew){WN.markSeen();return}
 const t=setInterval(()=>{if(modalOn()||document.querySelector('#intro,.intro'))return;clearInterval(t);WN.markSeen();ST.ev('whats_new_shown',{v:WN.LATEST});
  msg(`<h2>${Tr`${ic('gift','#ffd166')} What's new`}</h2>${list.map(n=>`<div class="wnv">v${n.v}</div><div class="wnl">${n.items.map(i=>`<div>${ic(i[0],'#9ef0ff')}<span>${i[1]}</span></div>`).join('')}</div>`).join('')}<button class="btn" data-a="close">OK</button>`)},1500)}
setTimeout(whatsNew,3000);
function menuHTML(){const s=S();const ln=C.LINEAGES.find(l=>l.k==s.lineage);return `<h2>${Tr`Your organism`}</h2>
 <div class="stats"><div>${Tr`${ic('globe')} Era`}<b>${C.eraI()==9?C.depthName(s.depth||0):ERA_NAME[C.eraI()]}${ln?` · <span style="color:${ln.col}">${ln.n}</span>`:''}</b></div><div>${Tr`${ic('clock')} Run`}<b>${tm(C.runTime())}</b></div><div>${Tr`${ic('skull')} Extinctions`}<b>${s.extinctions}</b></div><div>${Tr`${XU.ECHO} Echoes`}<b>${s.echoes-s.echoSpent} / ${s.echoes}</b></div></div>
 ${fdBar()}${s.lifeMuts>0||vet()?XU.menuTiles():''}
 <p style="text-align:left;margin:0 0 4px">${s.extinctions==0?`${Tr`${ic('lock')} Next unlock: first Extinction`}`:s.massExt==0?`${Tr`${ic('lock')} Next unlock: Industry era`}`:s.bigBangs==0?`${Tr`${ic('lock')} Next unlock: Big Bang (finish Cosmic mind, Mass extinctions ${s.massExt||0}/${C.BANG_MASS})`}`:`${Tr`${ic('bang')} Big Bangs:`} <b>${s.bigBangs}</b>${s.rule?` ${Tr`· Rule:`} <b style="color:${C.RULES.find(r=>r.k==s.rule)?.col}">${C.RULES.find(r=>r.k==s.rule)?.n}</b>`:''}${C.bbNext()?`<br>${Tr`${ic('lock')} Big Bang ${C.bbNext()!.n} opens ${C.bbNext()!.name}${C.BB_BUILT.includes(C.bbNext()!.k)?'':' (coming in an update)'}`}`:''}`}</p>
 <div class="mrows">${s.muts.length?`<button class="mrow" data-a="muts">${ic('dna')}<span>${Tr`Mutations`}</span><b>${s.muts.length}</b></button>`:''}${s.era>1?`<button class="mrow" data-a="cmap">${ic('globe','#7cf2c4')}<span>${Tr`Connection map`}</span><b>${s.era}/10</b></button>`:''}<button class="mrow" data-a="stats">${ic('up','#9ef0ff')}<span>${Tr`Stats`}</span><b>${tm(C.runTime())}</b></button><button class="mrow" data-a="settings">${ic('target','#c9d6ff')}<span>${Tr`Settings`}</span><b></b></button>${C.dmOn()?`<button class="mrow" data-a="dark">${ic('globe','#b48cff')}<span>${Tr`Dark Matter`}</span><b>${fmt(C.dmFree())}</b></button>`:''}<button class="mrow" data-a="ach">${ic('trophy','#ffd166')}<span>${Tr`Achievements`}</span><b>${C.achN()}/${C.ACH.length}</b></button>${vet()?CU.menuRows():''}</div>
 <div class="sndrow"><button class="btn ghost sm ${AU.set.m?'':'off'}" data-a="tmus">${Tr`${NOTE} Music ${AU.set.m?'on':'off'}`}</button><button class="btn ghost sm ${AU.set.s?'':'off'}" data-a="tsfx">${Tr`${SPK} Sound ${AU.set.s?'on':'off'}`}</button><button class="btn ghost sm ${AU.set.h?'':'off'}" data-a="tvib" aria-label="Vibration">${Tr`${ic('bolt')} Vibration`}</button>${NF.supported()?`<button class="btn ghost sm ${NF.on()?'':'off'}" data-a="tntf" aria-label="Reminders">${Tr`${ic('bell')} Reminders`}</button>`:''}</div>
 <p class="odds" id="ver">${Tr`Version ${VER} · ${CU.saveNote()}`}</p>
 ${C.extinctWorth()?`<p class="odds" style="color:#ffb3b3">${Tr`${ic('skull')} Going extinct now would more than double your Echo bonus: ${x2(1+C.echoPer()*s.echoes)} to ${x2(1+C.echoPer()*(s.echoes+C.echoGain()))}`}</p>`:''}
 <div class="mgrid">${s.echoes||s.done3?`<button class="btn ghost sm" data-a="tree">${Tr`${ic('tree')} Echo tree`}</button>`:''}${s.done3?`<button class="btn ghost sm ${C.extinctWorth()?'rdot':''}" data-a="extinct">${Tr`${ic('skull')} Extinct +${C.echoGain()}`}</button>`:''}${s.era>=7?`<button class="btn ghost sm" data-a="massinfo">${Tr`${ic('bones')} Mass +${C.fossilGain()}`}</button>`:''}${s.fossils?`<button class="btn ghost sm" data-a="fossils">${Tr`${ic('bones')} Fossils`}</button>`:''}${s.cpts?`<button class="btn ghost sm" data-a="consts">${Tr`${ic('lab')} Constants`}</button>`:''}${C.codexOpen()?`<button class="btn ghost sm" data-a="codex">${Tr`${ic('star','#7cf2c4')} Codex ${C.cxStats().pages}/48`}</button>`:''}${C.sea()?`<button class="btn ghost sm ${C.seaReady()?'rdot':''}" data-a="season">${ic('gift',C.seasonNow()!.s.col)} ${C.seasonNow()!.s.n} ${C.sea()!.pts}</button>`:''}${C.mapOpen()?`<button class="btn ghost sm" data-a="mvmap">${Tr`${ic('globe','#e6dcff')} Map ${(s.map||[]).length}`}</button>`:''}${C.collapseOpen()?`<button class="btn ghost sm ${C.collapseReady()?'rdot':''}" data-a="collapse">${Tr`${ic('tree','#9be37a')} Seeds ${C.seedFree()}`}</button>`:''}${s.done10?(C.bangReady()?`<button class="btn ghost sm" data-a="bigbang">${Tr`${ic('bang')} Big Bang`}</button>`:`<button class="btn ghost sm" data-a="win10">${Tr`${ic('lock')} Big Bang ${s.massExt||0}/${C.BANG_MASS}`}</button>`):''}<a class="btn ghost sm" href="${feedbackLink()}">${Tr`${ic('mail')} Feedback`}</a>${M.privacyNeeded?`<button class="btn ghost sm" data-a="privacy">${Tr`${ic('shield')} Privacy`}</button>`:''}${dev.on?`<button class="btn ghost sm" data-a="dev">${Tr`${ic('lab')} Developer`}</button>`:''}<button class="btn ghost sm" data-a="reset">${Tr`${ic('restart')} Restart`}</button></div>`}
$('menuBtn').addEventListener('click',()=>msg(menuHTML()));

/* Stats page: income graph (current era's income every 5 minutes of play, log scale, coloured by era) and run history */
function statsHTML(){const s=S(),h=s.hist||{inc:[],runs:[]},pts=h.inc.filter((p:any)=>p[2]>0);
 let graph=`<p class="odds">${Tr`The graph fills in as you play: one point every 5 minutes.`}</p>`;
 if(pts.length>=2){const W=300,Hh=120,lg=pts.map((p:any)=>Math.log10(p[2])),lo=Math.min(...lg),hi=Math.max(...lg),sp=Math.max(1,hi-lo);
  const X=(i:number)=>(i/(pts.length-1)*(W-8)+4).toFixed(1),Y=(v:number)=>(Hh-6-(v-lo)/sp*(Hh-16)).toFixed(1);
  let segs='';for(let i=1;i<pts.length;i++)segs+=`<line x1="${X(i-1)}" y1="${Y(lg[i-1])}" x2="${X(i)}" y2="${Y(lg[i])}" stroke="${ERA_COL[pts[i][1]-1]}" stroke-width="2.5" stroke-linecap="round"/>`;
  graph=`<svg class="sgraph" viewBox="0 0 ${W} ${Hh}" width="100%" preserveAspectRatio="none">${segs}</svg><p class="odds">${Tr`Income per second of the era you were in, on a scale where each line up is x10. ${tm(pts.length*C.HIST.every)} of play shown.`}</p>`}
 const kind=(k:string)=>k=='mass'?ic('bones'):k=='bang'?ic('bang'):k=='collapse'?ic('tree','#9be37a'):ic('skull'),gn=(r:any)=>r.k=='mass'?`${r.g} ${ic('bones')}`:r.k=='bang'?`${r.g} ${ic('lab')}`:r.k=='collapse'?`${r.g} ${ic('tree')}`:`${r.g} ${XU.ECHO}`;
 const runs=h.runs.length?`<div class="muts">${h.runs.map((r:any)=>`<div class="tnode"><div><b>${kind(r.k)} ${new Date(r.d).toLocaleDateString()}</b><br><span>${Tr`${tm(r.t)} · reached ${ERA_NAME[r.era-1]}`}</span></div><em>+${gn(r)}</em></div>`).join('')}</div>`:`<p class="odds">${Tr`Your runs show here after your first Extinction.`}</p>`;
 return `<h2>${Tr`${ic('up','#9ef0ff')} Stats`}</h2>${graph}
 <div class="stats"><div>${Tr`${ic('clock')} This run`}<b>${tm(C.runTime())}</b></div><div>${Tr`${ic('star')} Best run`}<b>${s.bestRun?tm(s.bestRun):'-'}</b></div><div>${Tr`${ic('bolt')} Taps`}<b>${fmt(s.lifeTaps)}</b></div><div>${Tr`${ic('dna')} Mutations`}<b>${fmt(s.lifeMuts)}</b></div><div>${Tr`${ic('skull')} Extinctions`}<b>${s.extinctions}</b></div><div>${Tr`${ic('trophy')} Achievements`}<b>${C.achN()}</b></div></div>
 <h3 class="sub">${Tr`Run history`}</h3>${runs}<button class="btn ghost" data-a="menu">${Tr`Back`}</button>`}
function settingsHTML(){const P=PR.P,row=(a:string,on:number,t:string,d:string)=>`<div class="tnode"><div><b>${t}</b><br><span>${d}</span></div><button class="btn sm ${on?'':'ghost'}" data-a="${a}">${on?tr('On'):tr('Off')}</button></div>`;
 return `<h2>${Tr`${ic('target','#c9d6ff')} Settings`}</h2><div class="muts">
 <div class="tnode"><div><b>${tr('Language')}</b></div><button class="btn sm ghost lgcur" data-a="langs">${flag(lang)}<span>${(LANGS.find(l=>l.k==lang)||LANGS[0]).n}</span><i>▾</i></button></div>
 ${row('p_sci',P.sci,tr('Scientific numbers'),`${Tr`Show big numbers as ${(1.5e6).toExponential(2).replace('+','')} instead of 1.50M`}`)}
 ${row('p_batt',P.batt,tr('Battery saver'),tr('Smoother on old phones: fewer animations and effects'))}
 ${row('p_cb',P.cb,tr('Colour-blind colours'),tr('Blue and orange instead of green and red for ready, good and warning'))}
 ${C.ascOpen()?row('linAuto',S().linAuto||0,tr('Keep my lineage'),tr('After every reset, start with the lineage you played last instead of choosing again')):''}
 ${C.chalOpen()?row('autoMass',S().autoMass||0,tr('Auto Mass extinction'),tr('Once Cosmic mind is done, goes into Mass extinction by itself until the Big Bang is ready')):''}
 </div><h3 class="vh">${Tr`Volume`}</h3><div class="vols">${([['mv',NOTE,tr('Music')],['sv',SPK,tr('Sound')]] as const).map(([k,i,n])=>`<label class="vrow">${i}<span>${n}</span><input type="range" min="0" max="100" step="5" value="${Math.round(AU.set[k]*100)}" data-vol="${k}" aria-label="${n} volume"><b id="vv_${k}">${Math.round(AU.set[k]*100)}%</b></label>`).join('')}</div>
 <p class="odds">${Tr`These stay on this phone only.`}</p><button class="btn ghost" data-a="menu">${Tr`Back`}</button>`}
document.addEventListener('input',e=>{const el=e.target as HTMLInputElement;const k=el?.dataset?.vol as 'mv'|'sv';if(!k)return;AU.vol(k,+el.value/100);const b=$('vv_'+k);if(b)b.textContent=el.value+'%'});
document.addEventListener('change',e=>{const el=e.target as HTMLInputElement;const k=el?.dataset?.vol;if(k)ST.ev('volume',{what:k,v:+el.value})});
function mutsHTML(){const s=S();const n=R.map((_,i)=>s.muts.filter(m=>m.r==i).length);
 return `<h2>${Tr`${ic('dna')} Mutations`}</h2><p>${Tr`${s.muts.length} this run · ${s.lifeMuts} all time`}</p><div class="rchips">${R.map((r,i)=>n[i]?`<span style="--c:${r.c}">${r.n} ${n[i]}</span>`:'').join('')}</div>
 <div class="muts mlist">${s.muts.slice().reverse().map(m=>`<div style="--c:${R[m.r].c}"><b>${m.t}</b><span>${m.d}</span></div>`).join('')||'<div>None yet</div>'}</div><button class="btn ghost" data-a="menu">${Tr`Back`}</button>`}
function achHTML(){const n=C.achN(),per=+(C.ACH_PER*100).toFixed(1),per2=+(C.ACH_PER2*100).toFixed(1);const groups=[...new Set(C.ACH.map(a=>a.g))];
 return `<h2>${Tr`${ic('trophy','#ffd166')} Achievements`}</h2><p>${Tr`${n}/${C.ACH.length} · each one: all income +${per}% (newer ones +${per2}%) · now ${x2(C.achM())}`}</p>
 <div class="achl2">${groups.map((g,gi)=>{const L=C.ACH.filter(a=>a.g==g),d=L.filter(a=>S().ach.done[a.k]).length,all=d==L.length;return `<details class="achd ${all?'all':''}" ${achOpen.has(g)?'open':''} data-ag="${g}"><summary><span class="tro">${ic(all?'trophy':d?'star':'lock',all||d?'#ffd166':'')}</span><b>${g}</b><i><em style="width:${(d/L.length*100).toFixed(0)}%"></em></i><small>${d}/${L.length}</small></summary><div class="muts achl">`+L.map(a=>{const d=!!S().ach.done[a.k],v=Math.min(a.goal,a.v()||0);return `<div class="${d?'got':''}"><span class="tro">${ic(d?'trophy':'lock',d?'#ffd166':'')}</span><div><b>${a.n}</b><span>${a.d}</span>${d?'':`<i><em style="width:${(v/a.goal*100).toFixed(0)}%"></em></i>`}</div><small>${d?'+'+(a.w?per2:per)+'%':fmt(v)+'/'+fmt(a.goal)}</small></div>`}).join('')+'</div></details>'}).join('')}</div><button class="btn ghost" data-a="menu">${Tr`Back`}</button>`}
document.addEventListener('click',(e:any)=>{const p=e.target?.closest?.('.item p[data-full]');if(p)toast(`<div><b>${p.dataset.nm}</b><span>${p.dataset.full}</span></div>`)});
const achOpen=new Set<string>();
document.addEventListener('toggle',(e:any)=>{const d=e.target;if(d?.dataset?.ag){if(d.open)achOpen.add(d.dataset.ag);else achOpen.delete(d.dataset.ag)}},true);
/* achievement toasts */
let toastQ:any[]=[],toastOn=false;
setInterval(()=>{if(modalOn())return;const u=C.takeLinUp();if(!u)return;const l=C.LINEAGES.find(x=>x.k==u.k)!;ST.ev('lineage_level',{lin:u.k,lv:u.to});
 if(u.from<C.ASC_LV&&u.to>=C.ASC_LV){AU.sfx('prestige');toast(`${ic('star','#ffd166')}<div><b>${Tr`${l.n} ascended: ${C.ascName(u.k)}!`}</b><span>${tr('All income x1.5 while you play this lineage')}</span></div>`)}
 else toast(`${ic('up',l.col)}<div><b>${Tr`${l.n} lineage level ${u.to}`}</b><span>${Tr`+${u.to*3}% all income while you play it`}</span></div>`)},2000);
setInterval(()=>{if(!C.autoMassOn()||modalOn()||extBusy>0||!C.massWorth())return;TR.resetTaken('mass_extinction');const g=C.massExtinct();if(!g)return;TR.earn('fossils',g,'auto_mass');vGain(M.VIAL.mass,tr('Mass extinction'));ST.ev('mass_extinction',{fossils:g,auto:1});AU.sfx('boom');kids=[];shopKey='';tab='e'+S().era;save();renderShop();hud();
/* Auto Big Bang (Big Bang 9): once the Big Bang gives the chosen amount of constant points */
setInterval(()=>{if(!C.autoBangDue()||modalOn()||extBusy>0)return;ST.ev('auto_bang_fired',{at:S().autoBang});doBang()},5000);
 toast(`${ic('bones','#e0c08a')}<div><b>${Tr`Auto Mass extinction: +${g} Fossils`}</b><span>${Tr`Spend them in Fossils`}</span></div>`)},5000);
setInterval(()=>{if(modalOn())return;const c=C.takeChalDone();if(!c)return;ST.ev('challenge_clear',{chal:c.k});AU.sfx('prestige');toast(`${ic('star','#ffd166')}<div><b>${Tr`Challenge cleared: ${c.rn}`}</b><span>${c.rd}</span></div>`)},2000);
function toast(html){toastQ.push(html);if(!toastOn)nextToast()}
function nextToast(){const h=toastQ.shift();if(!h){toastOn=false;return}toastOn=true;AU.sfx('ach');const t=document.createElement('div');t.className='toast';t.innerHTML=h;document.body.appendChild(t);
 let gone=false;const done=()=>{if(gone)return;gone=true;t.remove();nextToast()};
 /* swipe it away (any direction) or tap it */
 let sx=0,sy=0,dn=false;t.addEventListener('pointerdown',e=>{dn=true;sx=e.clientX;sy=e.clientY;t.setPointerCapture(e.pointerId);t.style.animation='none';t.style.transform='translate(-50%,0)'});
 t.addEventListener('pointermove',e=>{if(!dn)return;const dx=e.clientX-sx,dy=Math.min(0,e.clientY-sy);t.style.transform=`translate(calc(-50% + ${dx}px),${dy}px)`;t.style.opacity=String(Math.max(.2,1-Math.hypot(dx,dy)/200))});
 t.addEventListener('pointerup',e=>{if(!dn)return;dn=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>50||Math.hypot(dx,dy)<6){t.style.transition='transform .2s,opacity .2s';t.style.transform=`translate(calc(-50% + ${dx*3}px),${Math.min(0,dy)*3-80}px)`;t.style.opacity='0';setTimeout(done,200)}else{t.style.transform='translate(-50%,0)';t.style.opacity='1'}});
 setTimeout(()=>{if(gone)return;const b=t.getBoundingClientRect();F.sparks(b.left+24,b.top+b.height/2,'#ffd166',12,60)},250);setTimeout(()=>{if(!gone&&!dn)t.classList.add('out')},2600);setTimeout(()=>{if(!dn)done()},3000)}
setInterval(()=>{for(const g of C.checkSteps()){toast(`${ic('star','#ffd166')}<div><b>${g.star?ERA_NAME[g.i]+' star!':tr('Era step done!')}</b><span>${g.st.n}${g.v>0?` · +${fmt(g.v)} ${UNIT[g.i]}`:''}${g.star?' · all income +2%':''}</span></div>`);save();hud()}},1000);
setInterval(()=>{const got=C.checkAch();if(!got.length)return;save();if(got.length>2){toast(`${ic('trophy','#ffd166')}<div><b>${Tr`${got.length} achievements!`}</b><span>${Tr`All income +${+(got.length*C.ACH_PER*100).toFixed(1)}% · see the menu`}</span></div>`);return}for(const a of got)toast(`${ic('trophy','#ffd166')}<div><b>${a.n}</b><span>${Tr`${a.d} · all income +${+((a.w?C.ACH_PER2:C.ACH_PER)*100).toFixed(1)}%`}</span></div>`)},1000);
/* feedback: opens the player's mail app with game details and recent errors filled in */
const FEEDBACK_TO='slobx.dev@gmail.com';
function feedbackLink(){const s=S();let errs:string[]=[];try{errs=JSON.parse(localStorage.getItem(ERRK)||'[]')}catch(e){}
 const body=`${Tr`What happened, or what would you change?\n\n\n\n---\nMutate ${VER} · ${M.NATIVE?'app':'browser'} · era ${s.era} · run ${tm(C.runTime())} · ${navigator.userAgent}\nRecent errors: ${errs.length?'\n'+errs.join('\n'):'none'}`}`;
 return `mailto:${FEEDBACK_TO}?subject=${encodeURIComponent(tr('Mutate feedback (')+VER+')')}&body=${encodeURIComponent(body)}`}

/* offline */
let offV:number[]=[];
/* welcome back: runs on start, and also when the app comes back from the background
   (Android pauses the game there, so without this a backgrounded app earned nothing and showed no x2 offer) */
/* short gaps (an ad, a quick app switch) just catch up quietly; longer ones get the welcome back screen */
/* ads, Google Play and sign-in sheets pause the app too: those returns never show the welcome screen */
let extBusy=0,extUntil=0;(window as any).__extBusy=(on:boolean)=>{if(on)extBusy++;else{extBusy=Math.max(0,extBusy-1);extUntil=Date.now()+3000}};
function returned(away){if(away<=0)return;if(away<AWAY_MIN||extBusy>0||Date.now()<extUntil||!(S().total>0)){for(let t=0;t<away;t+=1)C.tick(Math.min(1,away-t));save();hud();return}welcomeBack(away);save();hud();renderShop()}
let offCul=0;
function welcomeBack(away=(Date.now()-S().last)/1000){const s=S();if(s.total>0&&away>=AWAY_MIN){const v0=C.offline(away);const cul0=labOffline(away);
 /* still unclaimed from an earlier return: add them up into one screen */
 if(!(modalOn()&&document.querySelector('#msg [data-off]'))){offV=[];offCul=0}
 const v=v0.map((x,k)=>x+(offV[k]||0)),cul=cul0+offCul;offCul=cul;
 const capS=C.offCapH()*3600,rep=[`${Tr`${ic('clock')} ${tm(away)} away${away>capS?` ${Tr`· paid for ${tm(capS)} (your limit)`}`:''} · income at ${Math.round(C.offRate()*100)}%`}`];
 if(s.evoReady)rep.push(`${Tr`${ic('dna')} A mutation is ready`}`);if(labAlert())rep.push(`${Tr`${ic('lab')} Something in the Lab is ready`}`);
 if(v.some(x=>x>0))msg(`<h2 data-off>${Tr`Welcome back`}</h2><div class="offrep">${rep.map(r=>`<p>${r}</p>`).join('')}</div><div class="rgrid">${v.map((x,k)=>x?`<div style="color:${ERA_COL[k]}">${RI(k)}<b>+${fmt(x)}</b></div>`:'').join('')}${cul>0?`<div style="color:#9ef0ff">${LU.CUL}<b>+${fmt(cul)}</b></div>`:''}</div><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${M.adsLeft()>0?`<button class="btn gold" data-a="ad_offline">${adLbl()} x2</button>`:''}${!M.supporter()&&M.vials()>=M.VSHOP.offx2?`<button class="btn" data-a="v_offx2">x2 · ${VI()} ${M.VSHOP.offx2}</button>`:''}<button class="btn" data-a="close">${Tr`Collect`}</button></div>`);offV=v}}
welcomeBack();
addEventListener('visibilitychange',()=>{if(document.hidden)goAway();else if(!pausedNative)comeBack()});
let pausedNative=false;
if(M.NATIVE){CapApp.addListener('pause',()=>{pausedNative=true;goAway()});CapApp.addListener('resume',()=>{pausedNative=false;comeBack()})}
renderShop();hud();
if(S().migrated){delete S().migrated;save();msg(`<h2>${Tr`New balance`}</h2><p>${Tr`This version changes how fast the game plays, so your old save was reset. Mutations now come on a timer, and every era has its own prestige.`}</p><button class="btn" data-a="close">${Tr`Start evolving`}</button>`)}
else if(S().era==1&&S().cells>=C.GOAL&&!modalOn())setTimeout(win,600);
else if(S().lightRefund){const r=S().lightRefund;delete S().lightRefund;save();msg(`<h2>${Tr`Speed of light changed`}</h2><p>${Tr`Speed of light now gives x1.5 per level, up to level ${C.LIGHT_MAX}. You got`} <b style="color:#e6dcff">${r}</b> ${Tr`constant points back for the levels above that.`}</p><button class="btn" data-a="consts">${Tr`Set constants`}</button>`)}
else if(C.needRule()&&!modalOn())setTimeout(rulePick,400);
else if(C.needLineage()&&!modalOn())setTimeout(lineagePick,400);
else if(C.needPath()&&!modalOn())setTimeout(pathPick,400);

/* shop, rewarded ads and skins */
function fakeAd():Promise<void>{return new Promise(res=>{const m=$('mAd');m.classList.add('on');let n=3;$('adleft').textContent=n;const iv=setInterval(()=>{n--;$('adleft').textContent=n;if(n<=0){clearInterval(iv);m.classList.remove('on');res()}},1000)})}
function adLbl(){return M.supporter()?ic('star')+' '+tr('Free'):ic('play')+' '+tr('Ad')}
async function adFor(kind){if(kind=='vials'&&!M.vAdLeft()){msg(shopHTML2());return}if(M.adsLeft()<=0){msg(`<h2>${Tr`No more ads today`}</h2><p>${Tr`You watched all ${M.ADS_PER_DAY} ads for today. They come back tomorrow.`}</p><button class="btn" data-a="close">OK</button>`);return}
 extBusy++;AU.hold(true);let ok=false;try{ok=await M.watchAd(fakeAd)}finally{AU.hold(false);extUntil=Date.now()+3000;extBusy--}if(!ok){ST.ev('ad_failed',{kind});msg(`<h2>${Tr`No ad right now`}</h2><p>${Tr`No ad could be loaded. Check your connection and try again in a minute.`}</p><button class="btn" data-a="shop">${Tr`Back`}</button>`);return}
 ST.ev('ad_reward',{kind});S().x.c.ads=(S().x.c.ads||0)+1;const s=S(),b=stage.getBoundingClientRect();
 if(kind=='boost'){M.adBoost();popAt(b.width/2-60,b.height/2,tr('Income x2 for 15 min!'),'#ffd166',true)}
 if(kind=='mut'){s.evo=s.evoNeed;s.evoReady=1;popAt(b.width/2-50,b.height/2,tr('Mutation ready!'),'#c88bff',true)}
 if(kind=='offline'){offV.forEach((x,i)=>{if(x)C.gainE(i,x)});popAt(b.width/2-40,b.height/2,tr('Doubled!'),'#ffd166',true);offV=[]}
 if(kind=='echo'&&lastEcho){const n=Math.ceil(lastEcho*.25);C.addEchoes(n);lastEcho=0;popAt(b.width/2-50,b.height/2,`${Tr`+${n} Echoes!`}`,'#ffd166',true)}
 if(kind=='daily2'){claimDaily(2);return}
 if(kind=='vials'){vGain(M.vAdTake(),tr('Thanks for watching'));save();msg(shopHTML2());return}
 if(kind=='cap'){const v=capValue();v.forEach((x,i)=>{if(x)C.gainE(i,x)});F.sparks(b.left+b.width/2,b.top+b.height/2,'#9ef0ff',30,140);popAt(b.width/2-60,b.height/2,tr('Capsule: +')+CAP_MIN+' min of income!','#9ef0ff',true)}
 $('mMsg').classList.remove('on');pulse=2;save();hud();renderShop()}
function shopHTML2(){const st=M.st,left=M.adsLeft(),sup=M.supporter(),pend=M.pending();
 const free=(k,i,t,d)=>`<div class="srow"><span class="sic">${ic(i)}</span><div><b>${t}</b>${d?`<span>${d}</span>`:''}</div><button class="btn sm gold" data-a="ad_${k}" ${left?'':'disabled'}>${sup?tr('Free'):ic('play')+' Ad'}</button></div>`;
 const PIC:any={mutate_vials_150:'vial',mutate_vials_800:'vial',mutate_vials_1700:'vial',mutate_vials_3600:'vial',mutate_pro:'trophy',mutate_supporter:'star',mutate_lucky:'dna',mutate_offline:'clock',mutate_auto:'auto',mutate_starter:'gift',mutate_warp3:'warp',mutate_warp10:'warp',skin_neon:'bolt',skin_void:'globe',skin_lava:'bolt',skin_frost:'globe',skin_toxic:'lab',skin_prism:'star'};
 const owned=p=>!p.cons&&M.owns(p.id)&&(p.grants||[]).every(g=>M.owns(g));
 const row=p=>{const w=M.bundleWorth(p);return `<div class="srow${p.tag&&!owned(p)?' hot':''}"><span class="sic">${ic(PIC[p.id]||'star')}</span><div><b>${p.n}${p.tag&&!owned(p)?` <i class="tag">${p.tag}</i>`:''}</b><span>${p.d}${w&&!M.NATIVE?` · <s>€${w.toFixed(2)}</s>`:''}</span></div>${owned(p)?`<em>${Tr`${ic('star')} Owned`}</em>`:pend.includes(p.id)?'<em>Pending</em>':`<button class="btn sm gold" data-buy="${p.id}">${M.price(p)}</button>`}</div>`};
 const perm=M.PRODUCTS.filter(p=>!p.cons&&!p.skin&&!p.vials&&!p.pass),cons=M.PRODUCTS.filter(p=>p.cons),skins=M.PRODUCTS.filter(p=>p.skin),packs=M.PRODUCTS.filter(p=>p.vials&&M.packOn(p));
 const V=M.VSHOP,have=M.vials(),vAd=M.vAdLeft();
 const vrow=(k,i,t,d,c)=>`<div class="srow"><span class="sic">${ic(i)}</span><div><b>${t}</b>${d?`<span>${d}</span>`:''}</div><button class="btn sm" data-a="v_${k}" ${have<c?'disabled':''}>${VI()} ${c}</button></div>`;
 const vials=`<div class="shopsec">${Tr`${VI()} Vials · ${`<span id="vcnt">${fmt(have)}</span>`}`}</div><div class="muts nomax">
 <div class="srow"><span class="sic">${VI()}</span><div><b>${Tr`+${M.VIAL.ad} Vial`}</b><span>${Tr`${vAd} left today`}</span></div><button class="btn sm gold" data-a="ad_vials" ${vAd&&left?'':'disabled'}>${ic('play')} Ad</button></div>
 ${vrow('boost','bolt','x2 income · 1 hour',C.adBoostOn()?`<em class="von">${ic('clock')} ${Tr`x2 active · ${tm((C.perks.adUntil-Date.now())/1000)} left`}</em>`:'',V.boost1h)}
 ${vrow('warp','warp','1 Time warp',M.WARP_H+'h of income'+(st.warps?` · <em class="von">${Tr`${st.warps} ready`}</em>`:''),V.warp)}
 ${M.vUnlocked('automerge')?`<div class="srow"><span class="sic">${ic('lab')}</span><div><b>${Tr`Petri auto merge`}</b><span>${Tr`Switch it in the Petri dish`}</span></div><em>${Tr`${ic('star')} Owned`}</em></div>`:vrow('auto','lab',tr('Petri auto merge'),tr('A full dish merges by itself · forever'),V.automerge)}
 ${packs.map(row).join('')}</div>
 <p class="odds">${Tr`Get Vials from ads, mission chests, achievements, extinctions and Big Bangs. They buy time and looks, never power.`}</p>`;
 return `<h2>${Tr`${ic('bag')} Shop`}</h2>${M.NATIVE?'':'<p class="odds"><b style="color:#ffd166">Test mode</b> · free in the browser</p>'}
 ${pend.length?`<p class="odds">${Tr`${ic('clock')} Waiting for Google Play to confirm a payment. It arrives by itself.`}</p>`:''}
 <div class="shopsec">${Tr`${ic('play')} Free`}</div><div class="muts nomax">
 ${free('boost','bolt','x2 income · 15 min',C.adBoostOn()?`${ic('clock')} ${tm((C.perks.adUntil-Date.now())/1000)}`:'')}
 ${free('mut','dna',tr('Mutation now'),'')}
 ${free('cap','gift','+'+CAP_MIN+' min of income','')}</div>
 ${(()=>{const ev=C.seasonNow(),z=C.sea();return ev&&z&&!z.pass&&M.packOn(PASSP)?`<div class="shopsec">${Tr`${ic('star',ev.s.col)} ${ev.s.n} season pass`}</div><div class="muts nomax"><div class="srow hot"><span class="sic">${ic('star',ev.s.col)}</span><div><b>${tr('Season pass')}</b><span>${tr('150 Vials, 4 hours of income and a glowing season skin')}</span></div><button class="btn sm" data-a="season">${tr('See it')}</button></div></div>`:''})()}
 ${vials}
 <div class="shopsec">${Tr`${ic('warp')} Time warps · ${st.warps}`}</div><div class="muts nomax"><div class="srow"><span class="sic">${ic('warp')}</span><div><b>${Tr`${M.WARP_H}h of income now`}</b></div><button class="btn sm" data-a="warp" ${st.warps?'':'disabled'}>${Tr`Use`}</button></div>${cons.map(row).join('')}</div>
 <div class="shopsec">${Tr`${ic('star')} Upgrades · forever`}</div><div class="muts nomax">${perm.map(row).join('')}</div>
 <div class="shopsec">${Tr`${ic('globe')} Skins`}</div><div class="muts nomax">${skins.map(row).join('')}</div><div class="skgrid">${['',...Object.keys(M.SKINS)].map(k=>{const sk=M.SKINS[k],own=!k||M.ownsSkin(k),vl=!own&&sk.vial;return `<button ${vl?`data-vskin="${k}"`:`data-skin="${k}"`} class="${(st.skin||'')==k?'on':''}${own?'':' lock'}" ${own||vl?'':'disabled'}><span class="skdot${sk&&sk.anim?' prism':''}" style="filter:${sk?sk.f:'none'}"></span><b>${sk?sk.n:tr('Normal')}</b><small>${own?(st.skin||'')==k?'On':'':vl?VI()+' '+M.VSHOP.skin:sk.req?ic('lock')+' '+sk.req:ic('bag')+' Shop'}</small></button>`}).join('')}</div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">${M.NATIVE?`<button class="btn ghost sm" data-a="restore">${Tr`${ic('restart')} Restore purchases`}</button>`:''}</div>
 <p class="odds" style="margin-top:10px">${Tr`Upgrades stay after every reset. Payments go through Google Play.`}</p>`}
$('shopBtn').addEventListener('click',()=>msg(shopHTML2()));
$('vskip').addEventListener('click',e=>{e.stopPropagation();vEvo()});
/* Vial spends happen inside the shop, so the feedback goes there too: a toast on top, the row lights up, the count runs down */
function vDone(k:string,before:number,head:string,sub:string,icon:string){toast(`${ic(icon,'#ffd166')}<div><b>${head}</b><span>${sub}</span></div>`);
 const row=document.querySelector(`#msg [data-a="${k}"]`)?.closest('.srow');if(row){row.classList.add('got');setTimeout(()=>row.classList.remove('got'),1200)}
 const c=$('vcnt'),after=M.vials();if(c&&before>after){c.classList.add('down');const t0=performance.now(),step=(t:number)=>{const f=Math.min(1,(t-t0)/600);c.textContent=fmt(Math.round(before-(before-after)*f));if(f<1)requestAnimationFrame(step);else c.classList.remove('down')};requestAnimationFrame(step)}}
function vNo(c:number){AU.sfx('nope');toast(`${VI()}<div><b>${Tr`Not enough Vials`}</b><span>${Tr`This costs ${c}. You have ${fmt(M.vials())}`}</span></div>`)}
/* Lab: 2 hours of every Lab room's output at once */
const VLAB_H=2;
function vLabBtn(){return `<button class="btn sm vlab" data-l="vlab" aria-label="${Tr`${VLAB_H} hours of Lab output for ${M.VSHOP.lab} Vials`}">${ic('warp')} ${VLAB_H}h · ${VI()} ${M.VSHOP.lab}</button>`}
function vLab(redraw:()=>void){const before=M.vials(),c=M.VSHOP.lab;if(!M.spendVials(c)){vNo(c);return}const cul=labOffline(VLAB_H*3600);ST.ev('vials_spent',{on:'lab',n:c});AU.sfx('gold');redraw();save();hud();
 vDone('',before,Tr`${VLAB_H} hours of Lab output`,Tr`+${fmt(cul)} Culture, and every other room moved on too`,'lab')}
/* Mutate timer: finish it now */
function vEvo(){const s=S();if(s.evoReady)return;const before=M.vials(),c=C.evoSkipCost();if(!M.spendVials(c)){vNo(c);return}s.evo=s.evoNeed;s.evoReady=1;ST.ev('vials_spent',{on:'evo',n:c});AU.sfx('gold');save();hud();
 vDone('',before,tr('Mutation ready'),tr('Tap Mutate to pick a card'),'dna')}
function vSpend(k:string){const V=M.VSHOP,b=stage.getBoundingClientRect(),before=M.vials();
 if(k=='offx2'){if(!offV.length||!M.spendVials(V.offx2)){AU.sfx('nope');return}offV.forEach((x,i)=>{if(x)C.gainE(i,x)});offV=[];popAt(b.width/2-40,b.height/2,tr('Doubled!'),'#ffd166',true);$('mMsg').classList.remove('on')}
 else if(k=='boost'){if(!M.spendVials(V.boost1h)){AU.sfx('nope');return}M.adBoost(1,3);msg(shopHTML2());vDone('v_boost',before,tr('Income x2 is on'),Tr`${tm((C.perks.adUntil-Date.now())/1000)} left`,'bolt')}
 else if(k=='warp'){if(!M.spendVials(V.warp)){AU.sfx('nope');return}M.st.warps++;M.saveSt();msg(shopHTML2());vDone('v_warp',before,Tr`+1 Time warp`,Tr`You have ${M.st.warps}. Tap Use under Time warps to collect ${M.WARP_H}h of income`,'warp');const u=document.querySelector('#msg [data-a="warp"]');if(u){u.classList.add('nudge');setTimeout(()=>u.classList.remove('nudge'),3000)}}
 else if(k=='auto'){if(!M.vUnlock('automerge',V.automerge)){AU.sfx('nope');return}syncAuto();msg(shopHTML2());vDone('v_auto',before,tr('Petri auto merge is yours'),tr('Switch it in the Petri dish'),'lab')}
 else return;
 ST.ev('vials_spent',{on:k,n:({offx2:V.offx2,boost:V.boost1h,warp:V.warp,auto:V.automerge} as any)[k]||0});AU.sfx('gold');pulse=2;save();hud();renderShop()}
syncAuto();
function applySkin(){const on=M.st.skin&&M.ownsSkin(M.st.skin)?M.SKINS[M.st.skin]:null;for(const id of ['body','halo','clus','crit','kids','face']){const e=$(id);e.style.filter=on?on.f:'';e.classList.toggle('prism',!!(on&&on.anim))}}
/* earned skins: tell the player once when one unlocks */
setInterval(()=>{{const g=M.vAchCheck(C.achN());if(g){ST.ev('vials_earned',{n:g,why:'achievements'});toast(`${VI()}<div><b>${Tr`+${g} Vial${g>1?'s':''}`}</b><span>${Tr`1 for every ${M.VIAL.achEvery} achievements`}</span></div>`)}}const seen=M.st.skSeen||(M.st.skSeen={});for(const k in M.SKINS){const sk=M.SKINS[k];if(!sk.ok||seen[k]||!M.ownsSkin(k))continue;seen[k]=1;M.saveSt();toast(`${ic('globe','#7cf2c4')}<div><b>${Tr`New skin: ${sk.n}`}</b><span>${Tr`${sk.req} · pick it in the Shop`}</span></div>`)}},3000);
applySkin();
/* the Best buy tag is drawn by CSS, so hand it the translated words */
document.documentElement.style.setProperty('--best',JSON.stringify(tr('Best buy')));
let buying=false;
async function doBuy(id){if(buying)return;buying=true;ST.ev('buy_start',{item:id});const bt=document.querySelector(`[data-buy="${id}"]`) as HTMLButtonElement|null;if(bt){bt.disabled=true;bt.textContent='…'}
 extBusy++;let r;try{r=await M.buy(id)}finally{extUntil=Date.now()+3000;extBusy--}buying=false;const p=M.PRODUCTS.find(x=>x.id==id)!;
 ST.ev('buy_result',{item:id,result:String(r).slice(0,30)});
 if(r=='ok'&&p.pass){AU.sfx('gold');burst(p.n+'!');save();hud();msg(seasonHTML());return}
 if(r=='ok'){AU.sfx('gold');burst(p.n+'!');save();hud();shopKey='';renderShop();applySkin();
  msg(`<h2>${Tr`${ic('star')} Thank you!`}</h2><p><b>${p.n}</b> ${Tr`is yours.${p.cons?` ${Tr`You have`} <b>${M.st.warps}</b> ${Tr`Time warps.`}`:''}${p.skin?' Pick it under Skins.':''}`}</p><button class="btn" data-a="shop">${Tr`Back to shop`}</button>`)}
 else if(r=='pending')msg(`<h2>${Tr`${ic('clock')} Payment pending`}</h2><p>${Tr`Google Play is still waiting for your payment.`} <b>${p.n}</b> ${Tr`arrives by itself once it is paid.`}</p><button class="btn" data-a="shop">${Tr`Back to shop`}</button>`);
 else if(r=='cancel')msg(shopHTML2());
 else msg(`<h2>${Tr`Purchase not finished`}</h2><p>${r}</p><button class="btn" data-a="shop">${Tr`Back to shop`}</button>`)}
M.onRestored(n=>{save();hud();shopKey='';renderShop();applySkin();const t=`<h2>${Tr`${ic('gift')} Purchase arrived`}</h2><p>${Tr`${n} item${n>1?'s':''} from Google Play ${n>1?'are':'is'} now in your game.`}</p><button class="btn" data-a="shop">${Tr`Open shop`}</button>`;if(!modalOn())msg(t);else toast(tr('Purchase arrived!'))});

/* supply capsule: floats in now and then, opens with a rewarded ad */
const CAP_MIN=30;
const capValue=()=>C.INC.map(f=>f()*CAP_MIN*60);
const capEl=document.createElement('div');capEl.id='capsule';capEl.innerHTML=ic('gift');stage.appendChild(capEl);
let capAt=Date.now()+rnd(4,6)*60e3,capOn=0;
setInterval(()=>{const now=Date.now();
 if(!capOn&&now>capAt&&!modalOn()&&M.adsLeft()>0&&!(guide<GUIDE.length&&S().era==1)&&UL.on('capsule')&&C.INC.some(f=>f()>0)){capOn=now;place(capEl,52,52)}
 if(capOn&&now-capOn>20000){capOn=0;capEl.style.display='none';capAt=now+rnd(6,10)*60e3}},1000);
capEl.addEventListener('pointerdown',e=>{e.stopPropagation();ghost(e);capOn=0;capEl.style.display='none';capAt=Date.now()+rnd(7,11)*60e3;AU.sfx('gold');
 const v=capValue();msg(`<h2>${Tr`${ic('gift')} Supply capsule`}</h2><p>${Tr`${CAP_MIN} minutes of income, all at once.`}</p><div class="rgrid">${v.map((x,k)=>x?`<div style="color:${ERA_COL[k]}">${RI(k)}<b>+${fmt(x)}</b></div>`:'').join('')}</div><button class="btn gold" data-a="ad_cap">${M.supporter()?ic('star')+' Open':ic('play')+' Watch ad'}</button>`)});
setInterval(()=>$('shopBtn').classList.toggle('glow',M.adsLeft()>0&&!C.adBoostOn()&&UL.on('capsule')),3000);

/* prestige explainers */
function presInfo(i){const s=S(),p=EP[i],g=C.ptsGain(i),u=UNIT[i];s.seenP[i]=1;
 const resets=[s.era>=2?tr('Nutrients and amoeba parts. Your cells stay at 1,024.'):tr('Nutrients, amoeba parts and your cells.'),tr('Biomass and colony parts. Cell jobs stay as they are.'),tr('Energy and organs.'),tr('Population and species traits. Biomes stay populated.'),tr('Knowledge and tribe skills. Discoveries stay.'),tr('Gold and buildings. The wonder and your age stay.'),tr('Data and machines. Automation and the AI project stay.'),tr('Starlight and space works. Dyson panels stay.'),tr('Influence and star works. Allies stay.'),tr('Entropy and mind parts. Reality stays rewritten.')][i];
 msg(`<h2>${p.n}</h2><p>${p.d}</p>
 <div class="explain"><div><b>${ic('restart')}</b><span>${resets}</span></div>
 <div><b>${ic('shield')}</b><span>${Tr`Keeps cards, other eras, finished goals, Echoes.`}</span></div>
 <div><b>${ic('gift')}</b><span>${Tr`+${Math.round(p.per*100)}% ${u} per ${p.p.slice(0,-1)}. Now: ${fmt(s.pts[i])} (${x2(C.ptsM(i))}), +${fmt(g)} if you reset.`}</span></div>
 <div><b>${ic('clock')}</b><span>${Tr`Reset when the row glows green.`}</span></div></div>
 <button class="btn" data-a="close">${Tr`Got it`}</button>`)}
function firstPresInfo(){if(modalOn())return;const s=S();for(let i=0;i<s.era;i++)if(!s.seenP[i]&&s.run[i]>=EP[i].base*.3){presInfo(i);return}}
setInterval(firstPresInfo,2000);
/* developer mode: tap the version line in the menu 5 times */
let verTaps=0;
const dev={on:false,speed:1,ally:'' as ''|'win'|'lose',sec:'run'};
/* the Developer section opens only on a phone where the developer's code was entered once (0.56.0, before the closed test).
   Only a hash of the code is in the source. */
const DEV_H='6357fa5bfbedba7cf6407ad0391ab53f8058023c6b369f062fe7a350cb14002d',DEVOK='mutate_devok';
const devOk=()=>{try{return localStorage.getItem(DEVOK)==DEV_H.slice(0,16)}catch(e){return false}};
try{dev.on=devOk()&&localStorage.getItem('mutate_dev')=='1'}catch(e){}
async function devCode(v:string){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mutate-dev:'+v.trim()));
 const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');return h==DEV_H}catch(e){return false}}
/* Developer section: grouped test helpers. Using any of them marks the save as a test save (no ranking posts). */
const DB=(k:string,t:string,on=false)=>`<button class="btn ${on?'':'ghost'} sm" data-a="d_${k}">${t}</button>`;
const DSEC:[string,string][]=[['run',tr('Run')],['eras',tr('Eras')],['bang',tr('Big Bang')],['money',tr('Currencies')],['shop',tr('Shop')],['ntf',tr('Reminders')]];
function devHTML(){const s=S(),tabs=DSEC.map(([k,n])=>DB('sec_'+k,n,dev.sec==k)).join('');let b='';
 if(dev.sec=='run')b=[1,10,100].map(x=>DB('speed'+x,tr('Speed x')+x,dev.speed==x)).join('')+DB('inc10',tr('+10 min income'))+DB('inc60',tr('+1 hour income'))+DB('mut',tr('Mutation ready'))+DB('cur',tr('Currency x1000'))+DB('goal',tr('Finish era goal'))+DB('pts',tr('+20 era points'))+DB('echo',tr('+10 Echoes'))+DB('gold',tr('Golden cell now'))+DB('dis',tr('Disaster now'))+DB('rit',tr('Ritual ready'))+DB('skip',tr('Skip timers'))+DB('lab',tr('Lab: unlock + loot'))+DB('dish',tr('Fill Petri dish'));
 if(dev.sec=='eras')b=Array.from({length:C.NE},(_,k)=>DB('era'+(k+1),(k+1)+' '+ERA_NAME[k],s.era==k+1)).join('')+DB('deep',tr('Beyond +1 level'))+DB('con',tr('Alien contact now'))+DB('ally1',tr('+1 ally'))+DB('allywin',tr('Next ally: works'),dev.ally=='win')+DB('allylose',tr('Next ally: fails'),dev.ally=='lose')+DB('inf',tr('Influence x1000'));
 if(dev.sec=='bang')b=DB('bb1',tr('+1 Big Bang count'))+DB('bb0',tr('Big Bang count to 0'))+DB('mass0',tr('Mass extinction 0/')+C.BANG_MASS)+DB('mass1',tr('Mass extinction +1'))+DB('bangnow',tr('Big Bang now'))+DB('reroll',tr('Free rule reroll'))+DB('cpt',tr('+10 Constants'))+DB('fos',tr('+10 Fossils'))+DB('dm',tr('+100 Dark Matter'))+DB('linxp',tr('+10 lineage XP'))+DB('relics',tr('All Relics'))+DB('relic0',tr('Clear Relics'))+DB('chalwin',tr('Clear this challenge'))+DB('lablv',tr('Lab rooms ready to ascend'))+DB('mapn',tr('+6 map nodes'))+DB('map0',tr('Clear the map'))+DB('mvfull',tr('Collapse ready'))+DB('seed20',tr('+20 Seeds'))+DB('seed0',tr('Clear the Seed tree'))+DB('seapts',tr('+50 event points'))+DB('sea0',tr('Reset the event track'));
 if(dev.sec=='money')b=DB('v100',tr('+100 Vials'))+DB('v1000',tr('+1000 Vials'))+DB('v0',tr('Vials to 0'))+DB('vad',tr('Reset free Vial ads'))+DB('fos',tr('+10 Fossils'))+DB('dm',tr('+100 Dark Matter'))+DB('cpt',tr('+10 Constants'))+DB('echo',tr('+10 Echoes'));
 if(dev.sec=='shop')b=DB('vu0',tr('Clear Vial unlocks'))+DB('warp3',tr('+3 Time warps'))+DB('daily',tr('Daily reward ready'))+DB('resetbuy',tr('Reset purchases'));
 if(dev.sec=='ntf')b=NF.supported()?DB('nlist',tr('Show reminders'))+DB('nlog',tr('Last fired'))+X_plan().map(n=>DB('nfire'+n.id,tr('Fire in 10 s: ')+n.title)).join('')+DB('nexact',tr('Exact timing settings')):'<p>Reminders only work on the phone.</p>';
 const info=dev.sec=='bang'?`${Tr`Big Bangs ${s.bigBangs||0} · Mass ${s.massExt||0}/${C.BANG_MASS} · rule ${s.rule||'none'}`}`:dev.sec=='money'?`${Tr`Vials ${M.st.vials||0} · Fossils ${s.fossils||0} · DM ${Math.floor(s.dm||0)}`}`:dev.sec=='shop'?`${Tr`Owned: ${Object.keys(M.st.owned).join(', ')||'nothing'}`}`:`${Tr`Speed x${dev.speed}`}`;
 return `<h2>${Tr`Developer`}</h2><p>${Tr`Test helpers. Not in the real game. Using them hides this save from rankings.`}</p><div class="devgrid">${tabs}</div><div class="devgrid">${b}</div><p class="odds">${info}</p>`}
const X_plan=()=>XP.plan();
const devF=(t:number)=>new Date(t).toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});
async function devAsync(k:string):Promise<boolean>{
 if(k=='resetbuy'){msg(`<h2>${Tr`Reset purchases?`}</h2><p>${Tr`This consumes every Google Play purchase on this account (packs, skins, warps, bundles) so you can buy them again as a tester, and clears them from this save. Your Cloud save is not touched.`}</p><button class="btn" data-a="d_resetbuy2">${Tr`Reset purchases`}</button><button class="btn ghost" data-a="d_sec_shop">${Tr`Cancel`}</button>`);return true}
 if(k=='resetbuy2'){msg('<h2>Resetting…</h2><p>Talking to Google Play.</p>',true);const r=await M.resetPurchases();syncAuto();applySkin();renderShop();hud();msg(`<h2>${Tr`Purchases reset`}</h2><p>${r}</p><button class="btn" data-a="d_sec_shop">${Tr`Back`}</button>`);return true}
 if(k=='nlist'){const l=await NF.pending(),ex=await NF.exactOk(),pl=XP.plan();
  msg(`<h2>${Tr`Reminders`}</h2><p>${Tr`Permission:`} <b>${NF.isGranted()?'on':'off'}</b> ${Tr`· Reminders:`} <b>${NF.on()?'on':'off'}</b> ${Tr`· Exact timing:`} <b>${ex?'on':'off, can be minutes late'}</b></p><p class="odds">${Tr`If you left now:`}<br>${pl.map(n=>`${n.title}: <b>${devF(n.at)}</b> ${Tr`(in ${Math.round((n.at-Date.now())/60000)} min)${n.clk?' · alarm':''}`}`).join('<br>')||'nothing'}</p><p class="odds">${Tr`Armed now (empty while the game is open):`}<br>${l.map(n=>`${n.title}: <b>${devF(n.at)}</b>`).join('<br>')||'none'}</p><button class="btn" data-a="d_sec_ntf">${Tr`Back`}</button>`);return true}
 if(k=='nlog'){const l=await NF.firedLog();
  msg(`<h2>${Tr`Last fired`}</h2><p class="odds">${l.slice().reverse().map(n=>`${Tr`${n.title}: due ${n.at?devF(n.at):'?'}, rang ${devF(n.fired)}${n.at?` · <b>${Tr`${Math.round((n.fired-n.at)/1000)} s late`}</b>`:''}${n.shown?'':' · not shown, game was open'}`}`).join('<br>')||tr('Nothing has rung yet.')}</p><button class="btn" data-a="d_sec_ntf">${Tr`Back`}</button>`);return true}
 if(k.startsWith('nfire')){const n=XP.plan().find(x=>x.id==+k.slice(5));if(n){const at=await NF.fire(n);toast(`${ic('clock','#9ef0ff')}<div><b>${at?tr('Rings at ')+devF(at):tr('Could not set it')}</b><span>${at?tr('Shows even with the game open'):tr('Turn on notifications first')}</span></div>`)}msg(devHTML());return true}
 if(k=='nexact'){NF.askExact();return true}
 return false}
function devAct(k){if(k.startsWith('sec_')){dev.sec=k.slice(4);msg(devHTML());return}
 const s=S(),i=C.eraI();s.ach.dev=1;
 if(['resetbuy','resetbuy2','nlist','nlog','nexact'].includes(k)||k.startsWith('nfire')){devAsync(k);return}
 if(k.startsWith('speed'))dev.speed=+k.slice(5);
 if(k=='inc10'||k=='inc60'){const sec=k=='inc10'?600:3600;C.INC.forEach((f,j)=>{const v=f()*sec;if(v)C.gainE(j,v)})}
 if(k=='mut'){s.evo=s.evoNeed;s.evoReady=1}
 if(k=='cur'){const v=Math.max(1000,s[CUR[i]]*999);C.gainE(i,v)}
 if(k=='goal'){if(s.era==1){s.cells=C.GOAL;s.div=10;s.done=1;close();win();return}if(s.era==2){s.done2=1;close();win2();return}if(s.era==3){s.done3=1;close();win3();return}if(s.era==4){s.biome=5;s.done4=1;close();win4();return}if(s.era==5){for(const t of C.TECH)s.tech[t.k]=1;s.done5=1;close();win5();return}
  if(s.era==6)s.wonder=5;if(s.era==7)s.ai=5;if(s.era==8)s.dyson=C.DYSON;if(s.era==9)s.allies=C.ALLY_GOAL;if(s.era==10)s.cosmic=5;s[C.DONE[s.era-1]]=1;close();winN(s.era);return}
 {const m=/^era(\d+)$/.exec(k);if(m){const n=+m[1];for(let e=0;e<n-1;e++)s[C.DONE[e]]=1;if(n>=4&&(s.engTotal||0)<C.GOALS.g3){s.engTotal=C.GOALS.g3;s.engAt4=Math.max(s.engAt4||0,C.GOALS.g3)}if(n>=10)s.depth=0;close();toEra(n);return}}
 if(k=='deep'){if(s.era!=C.NE){s[C.DONE[C.NE-2]]=1;close();toEra(C.NE)}s.done10=1;s.cosmic=5;if(!C.bbOpen('beyond'))s.bigBangs=Math.max(s.bigBangs||0,(C.BB_UNLOCKS.find(u=>u.k=='beyond')||{n:3}).n);C.goDeeper();close();tab='e'+C.NE;renderShop();hud();save();return}
 if(k=='pts')s.pts[i]+=20;
 if(k=='echo')s.echoes+=10;
 if(k=='gold')goldAt=0;
 if(k=='dis'){disAt=0;close();return}
 if(k=='rit')s.ritualAt=0;
 if(k=='skip'){s.ritualAt=0;goldAt=0;conAt=Math.min(conAt,Date.now()+3000);if(s.lab)s.lab.dt=LA.LAB.drip}
 if(k=='con'){conAt=0;close();return}
 if(k=='ally1'){s.allies=Math.min(C.ALLY_GOAL,(s.allies||0)+1);if(s.allies>=C.ALLY_GOAL)s.done9=1}
 if(k=='allywin')dev.ally=dev.ally=='win'?'':'win';
 if(k=='allylose')dev.ally=dev.ally=='lose'?'':'lose';
 if(k=='inf')s.inf=Math.max(1000,(s.inf||0)*1000,C.allyCost()*2);
 if(k=='fos')s.fossils+=10;
 if(k=='dm')s.dm=(s.dm||0)+100;
 if(k=='lab'){s.resets[0]=Math.max(1,s.resets[0]);C.tick(0);const l=s.lab;l.cul+=1e4;l.culTot+=1e4;l.dna+=200;l.dnaTot+=200;s.ach.maxEra=Math.max(8,s.ach.maxEra);C.tick(0);l.cul+=2e7;l.amb.amber+=200;l.mut.mg+=300}
 if(k=='dish'&&s.lab&&s.lab.on){const B=s.lab.board;for(let j=0;j<B.length;j++)if(!B[j]&&!LA.moldAt(j))B[j]=1+(j%3)}
 if(k=='cpt')s.cpts+=10;
 if(k=='bb1')s.bigBangs=(s.bigBangs||0)+1;
 if(k=='bb0')s.bigBangs=0;
 if(k=='linxp'&&s.lineage){s.linXP=Object.assign({},s.linXP);s.linXP[s.lineage]=(s.linXP[s.lineage]||0)+10}
 if(k=='relics'){s.relics={};for(const c of C.CHALS)s.relics[c.relic]=1}
 if(k=='relic0')s.relics={};
 if(k=='mapn'){const r=['gold','gold','gold','labu','labu','chal'];s.map=[...(s.map||[]),...r]}
 if(k=='map0')s.map=[];
 if(k=='mvfull'){if((s.bigBangs||0)<10)s.bigBangs=10;s.mvBangs=C.collapseNeed()}
 if(k=='seed20')s.seeds=(s.seeds||0)+20;
 if(k=='seed0'){s.seedLv={};s.seedSpent=0}
 if(k=='seapts'){const z=C.sea();if(z)z.pts+=50}
 if(k=='sea0'&&s.x){delete s.x.sea;delete s.x.seaSkins}
 if(k=='lablv'){const l=s.lab;if(l.gen&&l.gen.sq)l.gen.sq[0]=(l.gen.sq[0]||1)+X.ascNeed('gen');if(l.amb&&l.amb.dr)l.amb.dr.hand=(l.amb.dr.hand||1)+X.ascNeed('amb');if(l.mut&&l.mut.vat)l.mut.vat.v1=(l.mut.vat.v1||1)+X.ascNeed('mut')}
 if(k=='chalwin'){const c=C.CHALS.find(x=>x.k==s.chal);if(c){s.relics=Object.assign({},s.relics);s.relics[c.relic]=1}}
 if(k=='mass0')s.massExt=0;
 if(k=='mass1')s.massExt=Math.min(C.BANG_MASS,(s.massExt||0)+1);
 if(k=='reroll')s.ruleFree=(s.ruleFree||0)+1;
 if(k=='bangnow'){for(let e=0;e<C.NE;e++)s[C.DONE[e]]=1;if(s.era!=C.NE)C.toEra(C.NE);s.cosmic=5;s.massExt=C.BANG_MASS;close();doBang();return}
 if(k=='v100')M.addVials(100);
 if(k=='v1000')M.addVials(1000);
 if(k=='v0'){M.st.vials=0;M.saveSt()}
 if(k=='vad'){M.st.vAd={d:'',n:0};M.saveSt()}
 if(k=='vu0'){M.st.vu={};M.saveSt();syncAuto();applySkin()}
 if(k=='warp3'){M.st.warps+=3;M.saveSt()}
 if(k=='daily'){M.st.dDay='';M.saveSt()}
 shopKey='';renderShop();hud();save();msg(devHTML())}

/* first-time guide: short pointers for a brand new player, one at a time */
/* the device has played past era 1 once: cloud rows stay after a Big Bang or a full restart */
const VK='mutate_vet';
function vet(){let v=false;try{v=localStorage.getItem(VK)=='1'}catch(e){}if(!v&&((S().ach.maxEra||1)>=2||S().bigBangs>0||CU.known())){v=true;try{localStorage.setItem(VK,'1')}catch(e){}}return v}
const GK='mutate_guide';
let guide=0,gT=0;
try{const g=localStorage.getItem(GK);guide=g==null?(S().total>0?99:0):+g;if(g==null)localStorage.setItem(GK,String(guide))}catch(e){}
/* a brand new game: side systems open one at a time (unlock.ts) */
if(guide==0&&!(S().total>0)&&!S().ach.ul){UL.startFresh();ST.ev('tutorial_begin');save()}
const lvSum=()=>Object.values(S().lv as any).reduce((a:number,b:any)=>a+(+b||0),0) as number;
const GUIDE:any[]=[
 {t:tr('Tap the amoeba!'),at:'top',ok:s=>s.taps>=5,hl:()=>$('org'),nohl:1},
 {t:tr('Buy an upgrade'),at:'bot',ok:()=>lvSum()>0,hl:()=>$('b_'+G1[0].id),go:s=>s.nut>=C.costN(G1[0],1)},
 {t:tr('Upgrades earn for you. Buy more!'),at:'bot',ok:()=>lvSum()>=5},
 {t:tr('Divide: cells x2, more income'),at:'bot',ok:s=>s.div>0,hl:()=>$('b_div'),go:s=>s.nut>=C.divCost()},
 {t:tr('Bar full? Tap Mutate!'),at:'bot',ok:s=>s.lifeMuts>0||s.muts.length>0,hl:()=>$('mut'),go:s=>s.evoReady},
 {t:tr('Goal: 1,024 cells. You earn offline too'),at:'top',ok:()=>Date.now()-gT>9000}];
const gEl=document.createElement('div');gEl.id='guide';stage.appendChild(gEl);
const gFin=document.createElement('div');gFin.id='gfin';gFin.innerHTML=`<svg viewBox="-12 -12 24 24"><path d="M-3 -9 a2.2 2.2 0 0 1 4.4 0 V-1 l5.6 1.4 a2.6 2.6 0 0 1 2 2.9 L8 8 a3 3 0 0 1 -3 2.6 H-1 a3 3 0 0 1 -2.4 -1.2 L-8 3 a2 2 0 0 1 3 -2.6 L-3 2Z" fill="#fff" stroke="#3a2a00" stroke-width="1.4" stroke-linejoin="round"/></svg>`;document.body.appendChild(gFin);
function guideTick(){document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));gFin.style.display='none';
 const s=S();if(guide>=GUIDE.length){gEl.style.display='none';return}
 while(guide<GUIDE.length&&GUIDE[guide].ok(s)){guide++;ST.ev('tutorial_step',{step:guide,sec:Math.round((Date.now()-(s.runStart||Date.now()))/1000),min:UL.mins()});if(guide==GUIDE.length)ST.ev('tutorial_complete',{min:UL.mins()});gT=Date.now();try{localStorage.setItem(GK,String(guide))}catch(e){}}
 const g=GUIDE[guide];if(!g||modalOn()||s.era!=1){gEl.style.display='none';return}
 gEl.textContent=g.t;gEl.className=g.at;gEl.style.display='block';const h=g.hl&&g.hl();if(!h)return;if(!g.nohl)h.classList.add('hl');
 /* a pointing hand on the thing to press: teach by doing */
 const r=h.getBoundingClientRect();if((!g.go||g.go(s))&&r.height>0&&r.bottom>0&&r.top<innerHeight){gFin.style.left=(r.left+r.width*(g.nohl?.5:.72))+'px';gFin.style.top=(r.top+r.height*(g.nohl?.55:.6))+'px';gFin.style.display='block'}}
setInterval(guideTick,300);
/* Founder reward for closed-test players: a play day is noted at start and every half hour; five steps over 20 played days (founder.ts) */
const fdWhat=(i:number)=>{const n=FD.steps().length,v=FD.vials(i);return i==0?tr('Leaf in the rankings'):i==n-1?tr('Founder skin and title'):v?`${VI()} ${v}`:tr('Founder')};
function fdBar(){if(!FD.showBar())return'';const f=FD.fd(),g=FD.goal(),nx=FD.next();
 return `<button class="fdbar" data-a="fdinfo"><div class="fdtop">${CU.LEAF}<span>${Tr`Founder: ${Math.min(f.n,g)}/${g} days`}</span>${nx?`<em>${Tr`Day ${nx.d}: ${fdWhat(nx.i)}`}</em>`:''}</div><div class="mbar"><i style="width:${Math.min(100,f.n/g*100)}%"></i></div></button>`}
function fdInfo(){const f=FD.fd(),s=FD.steps();
 msg(`<h2>${CU.LEAF} ${tr('Founder reward')}</h2><p>${tr('You started playing Mutate before release, so you can become a Founder. Play on {0} different days, also after release. Days don\'t need to be in a row.',FD.goal())}</p>
  <div class="fdlist">${s.map((d,i)=>`<div class="${f.g>i?'got':''}"><b>${Tr`Day ${d}`}</b><span>${fdWhat(i)}</span>${f.g>i?'✓':''}</div>`).join('')}</div><button class="btn" data-a="close">OK</button>`)}
function founderTick(){const got=FD.check();if(!got.length)return;const f=FD.fd();let v=0;for(const i of got){v+=FD.vials(i);ST.ev('founder_step',{step:i+1,days:f.n})}
 if(v)vGain(v,tr('Founder'));if(FD.is())ST.ev('founder_granted',{days:f.n});save();
 const last=FD.is(),leaf=got.includes(0);if(!last&&!leaf)return;
 const t=setInterval(()=>{if(modalOn()||document.querySelector('#intro,.intro'))return;clearInterval(t);
  msg(last?`<h2>${ic('star','#4fe39a')} ${tr("You're a Founder")}</h2><p>${tr('Thanks for playing Mutate from before release! You played on {0} days. The Founder skin and title are yours to keep.',f.n)}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">OK</button><button class="btn" data-skin="founder">${tr('Wear the Founder skin')}</button></div>`
   :`<h2>${CU.LEAF} ${tr('Founder leaf')}</h2><p>${tr('You played Mutate on {0} days, so a leaf now shows beside your name in the rankings. At {1} days you get the Founder skin and title.',f.n,FD.goal())}</p><button class="btn" data-a="close">OK</button>`)},1500)}
setTimeout(founderTick,8000);setInterval(founderTick,1800000);
/* a season pass bought while no season ran goes to the next season */
setInterval(()=>{if(M.st.passWait&&C.sea()&&C.passGrant()){delete M.st.passWait;M.saveSt();save()}},5000);
/* one thing at a time: announce each side system as it opens for a new player */
setInterval(()=>{if(guide<GUIDE.length&&S().era==1)return;for(const u of UL.tick()){ST.ev('unlock_open',{k:u.k,min:UL.mins()});save();
 if(u.k!='daily')toast(`${ic(u.k=='capsule'?'gift':'star','#ffd166')}<div><b>${Tr`New: ${u.n}`}</b><span>${u.d}</span></div>`)}},1000);

/* daily rewards: a 7-day login streak */
function dailyHTML(n){const nx=M.DAILY[n%7];return `<h2>${Tr`Daily reward`}</h2><p>${Tr`${ic('gift')} Day ${n}/7${M.dailySaved()?` ${Tr`· ${ic('star','#ffd166')} You missed a day, but your streak is safe (one free miss a week)`}`:' · one missed day a week is forgiven'}`}</p>
 <div class="daily">${M.DAILY.map((r,k)=>`<div class="day ${k+1<n?'got':k+1==n?'now':''}"><b>${k+1<n?ic('star'):tr('Day ')+(k+1)}</b><span class="dic">${ic(r.k=='boost'?'bolt':r.k=='inc'?'coin':'warp')}</span><span>${r.k=='boost'?'x2':r.k=='inc'?tr('Income'):tr('Warp')}</span><em>${r.s}</em>${(r as any).vials?`<em class="dv">${VI()} +${(r as any).vials}</em>`:''}</div>`).join('')}</div>
 <p class="odds">${Tr`Tomorrow: Day ${n%7+1}, ${nx.n} ${nx.s}${(nx as any).vials?` ${Tr`and ${(nx as any).vials} Vials`}`:''}`}</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${M.adsLeft()>0?`<button class="btn gold" data-a="ad_daily2">${adLbl()} x2</button>`:''}<button class="btn" data-a="daily">${Tr`Claim`}</button></div>`}
function claimDaily(x=1){const r=M.claimDaily(x);$('mMsg').classList.remove('on');if(!r)return;ST.ev('daily_reward',{day:r.n,reward:r.r.k,doubled:x>1?1:0,saved:r.saved?1:0});const b=stage.getBoundingClientRect();F.sparks(b.left+b.width/2,b.top+b.height/2,'#ffd166',30,140);
 popAt(b.width/2-60,b.height/2,r.r.k=='warp'?`${Tr`+${x} Time warp${x>1?'s':''}! (in the shop)`}`:r.r.k=='boost'?`${Tr`Income x2 for ${x>1?'double ':''}${r.r.s}!`}`:`${Tr`+${x>1?'2x ':''}${r.r.s} of income!`}`,'#ffd166',true);if(r.vials)setTimeout(()=>popAt(b.width/2-40,b.height/2+40,`${Tr`+${r.vials} Vials!`}`,'#3ff2ff',true),700);pulse=2;save();hud();renderShop()}
setInterval(()=>{if(modalOn()||(guide<GUIDE.length&&S().era==1)||!UL.on('daily'))return;const n=M.dailyNext();if(n)msg(dailyHTML(n),true)},2000);

$('mut').innerHTML=ic('dna')+' '+tr('Mutate');{const m=$('mCards');m.querySelector('h2')!.textContent=tr('Mutation');m.querySelector('p')!.textContent=tr('Your organism is changing. Pick one.');$('evolab').textContent=tr('Evolution');document.documentElement.lang=lang}
/* watch a rewarded ad for something other than the shop's offers; true when the reward was earned */
async function adAny():Promise<boolean>{if(M.adsLeft()<=0)return false;extBusy++;AU.hold(true);let ok=false;try{ok=await M.watchAd(fakeAd)}finally{AU.hold(false);extUntil=Date.now()+3000;extBusy--}if(ok){S().x.c.ads=(S().x.c.ads||0)+1;ST.ev('ad_reward',{kind:'extra'})}return ok}
LU.init({ic,msg,save:saveSoon,hud,renderShop,burst,modalOn,toast,ad:adAny,vLabBtn,vLab});
XU.init({ic,RI,msg,save,hud,renderShop,burst,toast,modalOn,ad:adAny,vi:VI,vDone,vNo,vGain});
CU.init({ic,msg,save,modalOn,toast});
$('nut').parentElement.addEventListener('click',()=>{if(!modalOn())msg(HP.breakdown(C.eraI()))});
HP.init({ic,RI,msg,modalOn,winFor,conIn:()=>Math.max(0,conAt-Date.now()),setTab:n=>{tab='e'+n;renderShop()},tab:()=>tab,renderShop,guideOn:()=>guide<GUIDE.length&&S().era==1,goodTime,save,hud});

ST.prop('max_era',S().ach.maxEra);ST.prop('extinctions',S().extinctions||0);
