// Languages. Every player-facing English text goes through T`...` (a template with ${values}) or t('...') (a plain string).
// The English text is the key; a language file maps it to its translation, with {0}, {1}, ... standing for the values in order,
// so a translation can move them around. A text missing from a language file stays in English.
import {SR} from './lang/sr';
import {DE} from './lang/de';
import {ES} from './lang/es';
import {PT} from './lang/pt';
import {FR} from './lang/fr';
import {IT} from './lang/it';
import {JA} from './lang/ja';
import {KO} from './lang/ko';
import {ZH} from './lang/zh';
import {TR} from './lang/tr';
export type Lang='en'|'sr'|'de'|'es'|'pt'|'fr'|'it'|'ja'|'ko'|'zh'|'tr';
export const LANGS:{k:Lang,n:string}[]=[{k:'en',n:'English'},{k:'de',n:'Deutsch'},{k:'es',n:'Español'},{k:'fr',n:'Français'},{k:'it',n:'Italiano'},{k:'pt',n:'Português'},{k:'sr',n:'Srpski'},{k:'tr',n:'Türkçe'},{k:'ja',n:'日本語'},{k:'ko',n:'한국어'},{k:'zh',n:'繁體中文'}];
const DICT:Record<string,Record<string,string>>={sr:SR,de:DE,es:ES,pt:PT,fr:FR,it:IT,ja:JA,ko:KO,zh:ZH,tr:TR};
const KEY='mutate_lang';
/* the phone's language picks the first one: Serbian for sr, hr, bs and me (the languages read the same in Latin letters),
   German for de, Spanish for es, Portuguese (written for Brazil) for pt, French for fr, Italian for it, Japanese for ja, Korean for ko,
   Traditional Chinese for zh-TW, zh-HK, zh-MO and zh-Hant, Turkish for tr, English otherwise */
function guess():Lang{try{const s=localStorage.getItem(KEY);if(s&&LANGS.some(l=>l.k==s))return s as Lang}catch(e){}
 const n=(typeof navigator!='undefined'&&navigator.language||'en').toLowerCase();return /^(sr|hr|bs|me|cnr)\b/.test(n)?'sr':/^de\b/.test(n)?'de':/^es\b/.test(n)?'es':/^pt\b/.test(n)?'pt':/^fr\b/.test(n)?'fr':/^it\b/.test(n)?'it':/^ja\b/.test(n)?'ja':/^ko\b/.test(n)?'ko':/^zh\b.*\b(tw|hk|mo|hant)\b/.test(n)?'zh':/^tr\b/.test(n)?'tr':'en'}
export let lang:Lang=guess();
export function setLang(l:Lang){lang=l;try{localStorage.setItem(KEY,l)}catch(e){}cache=new WeakMap()}
let cache=new WeakMap<TemplateStringsArray,string|null>();
const join=(strs:TemplateStringsArray,v:any[])=>strs.reduce((a,s,i)=>a+s+(i<v.length?v[i]:''),'');
const fill=(s:string,v:any[])=>s.replace(/\{(\d+)\}/g,(_,i)=>String(v[+i]??''));
/* T`Costs ${x} Influence` looks up "Costs {0} Influence" */
export function T(strs:TemplateStringsArray,...v:any[]):string{
 if(lang=='en')return join(strs,v);
 let tr=cache.get(strs);if(tr===undefined){const k=strs.reduce((a,s,i)=>a+(i?`{${i-1}}`:'')+s,'');tr=DICT[lang]?.[k]??null;cache.set(strs,tr)}
 return tr==null?join(strs,v):fill(tr,v)}
/* t('Cilia') for a plain string, with optional values for {0}, {1} */
export function t(s:string,...v:any[]):string{const tr=lang=='en'?null:DICT[lang]?.[s];return tr==null?(v.length?fill(s,v):s):fill(tr,v)}
/* the keys a language file is missing, for the Developer section */
export const missing=(l:Lang,keys:string[])=>keys.filter(k=>!(k in (DICT[l]||{})));
