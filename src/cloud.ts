// Cloud save (Google sign-in) and rankings (Country / World, weekly and all-time).
// Backend: Firebase Auth + Firestore, free tier. Data rules (and the basic anti-cheat) live in firestore.rules.
// Everybody gets an anonymous account so rankings work with no sign-in; signing in with Google
// links that account, so the cloud save follows the player to a new phone.
import * as C from './core';
import * as FD from './founder';
import * as M from './monet';
import {FB,EMU} from './firebase-config';
import {Capacitor} from '@capacitor/core';

export const enabled=!!FB.apiKey;
const NATIVE=Capacitor.isNativePlatform();
const KEY='mutate_cloud';
/* name, country, show me in rankings, last posted per board, this device's id, last upload */
export const cs:any={name:'',cc:'',show:1,posted:{},dev:'',lastUp:0,upH:0,rw:0,hold:0};
try{Object.assign(cs,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
export const saveCs=()=>{try{localStorage.setItem(KEY,JSON.stringify(cs))}catch(e){}};
cs.hold=0;

/* ---------- weeks: Monday 00:00 UTC to Monday ---------- */
const WK0=345600000,WKMS=604800000; // 1970-01-05 was a Monday
export const week=(t=Date.now())=>Math.floor((t-WK0)/WKMS);
export const weekEndsIn=()=>WK0+(week()+1)*WKMS-Date.now();

/* the two scores: all-time Evolution score, and what was gained since this week began */
export function scores(){const a=C.S.ach,sc=C.evoScore(),w=week();
 if(!a.wk||a.wk.id!=w)a.wk={id:w,base:sc};
 return {all:sc,week:Math.max(0,sc-a.wk.base)}}
/* every board this game ever posted to (travels with the save, so Delete can find them all) */
const ever=():string[]=>C.S.ach.bids||(C.S.ach.bids=[]);
export const badges=()=>C.S.ach.badges||{};
export const bestBadge=()=>Object.values(badges()).reduce((m:number,t:any)=>Math.max(m,+t||0),0) as number;

/* ---------- country and name ---------- */
const BAD_CC=['EU','EZ','UN','QO','XA','XB','ZZ','AC','CP','DG','EA','IC','TA','CQ'];
export function guessCC(){const ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language])||[];
 for(const l of ls){const m=/[-_]([A-Za-z]{2})(?![A-Za-z])/.exec(l||'');if(m&&!BAD_CC.includes(m[1].toUpperCase()))return m[1].toUpperCase()}return ''}
let CL:any=null;
export function countries():[string,string][]{if(CL)return CL;const out:[string,string][]=[];
 try{const dn=new (Intl as any).DisplayNames(['en'],{type:'region',fallback:'none'});
  for(let a=65;a<91;a++)for(let b=65;b<91;b++){const c=String.fromCharCode(a,b);if(BAD_CC.includes(c))continue;let n;try{n=dn.of(c)}catch(e){}if(n&&n!=c)out.push([c,n])}}catch(e){}
 out.sort((x,y)=>x[1].localeCompare(y[1]));return CL=out}
export function ccName(c){if(!c)return 'World';try{return new (Intl as any).DisplayNames(['en'],{type:'region'}).of(c)||c}catch(e){return c}}
export const flag=c=>c&&/^[A-Z]{2}$/.test(c)?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'';
const ADJ=['Swift','Tiny','Mighty','Lucky','Wild','Clever','Brave','Glowing','Sneaky','Happy','Fuzzy','Cosmic','Hungry','Rapid','Silent','Bold','Shiny','Jolly'];
const ORG=['Amoeba','Spore','Microbe','Cell','Polyp','Germ','Blob','Algae','Plankton','Fungus','Mitosis','Nucleus'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
if(!cs.name)cs.name=`${pick(ADJ)} ${pick(ORG)} ${10+Math.floor(Math.random()*90)}`;
if(!cs.dev)cs.dev=Math.random().toString(36).slice(2,10);
if(!cs.cc)cs.cc=guessCC();
saveCs();
const BADW=['fuck','shit','nigg','cunt','bitch','fag','rape','nazi','hitler','whore','dick','pussy','cock','slut','porn','sex','kurac','picka','pička','jebem','govno'];
export function cleanName(n){n=String(n||'').replace(/[<>&"'`\\]/g,'').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,20);
 if(n.length<2)return '';const l=n.toLowerCase().replace(/[^a-z]/g,'');if(BADW.some(w=>l.includes(w)))return '';return n}

/* ---------- Firebase, loaded on first use ---------- */
let F:any=null,ready:Promise<any>|null=null;
const to=<T,>(p:Promise<T>,ms=15000)=>Promise.race([p,new Promise<T>((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
export function init():Promise<any>{if(!enabled)return Promise.reject(new Error('off'));if(ready)return ready;
 ready=(async()=>{const [{initializeApp},fa,fs]=await Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/firestore')]);
  const app=initializeApp(FB);
  const auth=fa.initializeAuth(app,{persistence:[fa.indexedDBLocalPersistence,fa.browserLocalPersistence]});
  const db=fs.initializeFirestore(app,{experimentalAutoDetectLongPolling:true});
  if(EMU){fa.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});fs.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  await to(auth.authStateReady());
  if(!auth.currentUser)await to(fa.signInAnonymously(auth));
  F={auth,db,fa,fs};return F})();
 ready.catch(()=>{ready=null});return ready}
export const user=()=>F?F.auth.currentUser:null;
export const isGoogle=()=>{const u=user();return !!u&&!u.isAnonymous};
export const email=()=>user()?.email||'';

/* ---------- rankings ---------- */
const bids=()=>{const w=week(),l:[string,'a'|'w'][]=[['a_W','a'],['w'+w+'_W','w']];if(cs.cc)l.push(['a_'+cs.cc,'a'],['w'+w+'_'+cs.cc,'w']);return l};
export const boardId=(per:'a'|'w',where:'c'|'w')=>(per=='a'?'a':'w'+week())+'_'+(where=='w'?'W':cs.cc);
let posting=false;
/* post my scores. The rules refuse a write within 60 s of the last one, or a jump bigger than time allows;
   a refused write is simply tried again next time, with more time behind it. */
/* d (deepest Beyond era) needs the newer Firestore rules; until they are published, a refused write is sent again without it */
let noD=false,noF=false;
export async function post(force=false){if(!enabled||!cs.show||C.S.ach.dev||posting)return;posting=true;
 try{const f=await init();const u=f.auth.currentUser;if(!u)return;const sc=scores(),b=bestBadge(),e=Math.min(10,Math.max(1,C.S.ach.maxEra|0));
  for(const [id,k] of bids()){const s=k=='a'?sc.all:sc.week,last=cs.posted[id];
   if(k=='w'&&s<=0)continue;
   if(!force&&last&&last.s==s&&last.n==cs.name&&last.b==b&&last.c==cs.cc&&!!last.f==FD.leaf()&&!!last.ft==FD.is())continue;
   if(last&&Date.now()-last.t<65000)continue;
   const ref=f.fs.doc(f.db,'boards',id,'e',u.uid),row:any={n:cs.name,c:cs.cc,s,t:f.fs.serverTimestamp(),b,e},d=Math.min(999,C.S.ach.deep|0);
   /* f: the Founder leaf, ft: the Founder title (need the 0.58.1 rules; until they are published a refused write goes again without them) */
   if(FD.leaf()&&!noF){row.f=true;if(FD.is())row.ft=true}
   const put=async(r:any)=>{try{await to(f.fs.setDoc(ref,r))}catch(x){if((r.f||r.ft)&&!noF){noF=true;delete r.f;delete r.ft;await to(f.fs.setDoc(ref,r))}else throw x}};
   try{if(d&&!noD){try{await put({...row,d})}catch(x){noD=true;await put(row)}}else await put(row);cs.posted[id]={s,n:cs.name,b,c:cs.cc,t:Date.now(),f:FD.leaf(),ft:FD.is()};const ev=ever();if(!ev.includes(id))ev.push(id);delete cache[id]}catch(err){}}
  const w=week();for(const id in cs.posted){const m=/^w(\d+)_/.exec(id);if(m&&+m[1]<w-1)delete cs.posted[id]}
  saveCs()}catch(e){}finally{posting=false}}

const cache:any={};
export type Row={id:string,n:string,c:string,s:number,b:number,e:number,d?:number,f?:boolean,ft?:boolean};
export async function board(id:string):Promise<{at:number,rows:Row[],rank:number,row:Row|null,above:Row|null,total:number}>{
 const c=cache[id];if(c&&Date.now()-c.at<60000)return c;
 const f=await init(),fs=f.fs,col=fs.collection(f.db,'boards',id,'e'),me=f.auth.currentUser?.uid;
 const snap:any=await to(fs.getDocs(fs.query(col,fs.orderBy('s','desc'),fs.limit(100))));
 const rows:Row[]=snap.docs.map(d=>({id:d.id,...d.data()}));
 let i=rows.findIndex(r=>r.id==me),rank=i+1,row:Row|null=i>=0?rows[i]:null,above:Row|null=i>0?rows[i-1]:null,total=rows.length;
 if(rows.length>=100)total=(await to<any>(fs.getCountFromServer(col))).data().count;
 if(i<0&&me){const d:any=await to(fs.getDoc(fs.doc(col,me)));
  if(d.exists()){row={id:me,...d.data()};const q=fs.query(col,fs.where('s','>',row!.s));
   rank=(await to<any>(fs.getCountFromServer(q))).data().count+1;
   const a:any=await to(fs.getDocs(fs.query(col,fs.where('s','>',row!.s),fs.orderBy('s','asc'),fs.limit(1))));if(a.docs[0])above={id:a.docs[0].id,...a.docs[0].data()}}}
 return cache[id]={at:Date.now(),rows,rank,row,above,total}}

/* weekly reward: after a week ends, top 10% of your country or the world earns a badge (looks only, no power) */
export async function checkReward():Promise<{tier:number,wk:number}|null>{if(!enabled)return null;const prev=week()-1;if((cs.rw||0)>=prev)return null;
 const f=await init(),fs=f.fs;let tier=0;
 for(const id of Object.keys(cs.posted).filter(k=>k.startsWith('w'+prev+'_'))){const s=cs.posted[id].s,col=fs.collection(f.db,'boards',id,'e');
  const above=(await to<any>(fs.getCountFromServer(fs.query(col,fs.where('s','>',s))))).data().count,tot=(await to<any>(fs.getCountFromServer(col))).data().count,r=above+1;
  tier=Math.max(tier,r==1&&tot>=3?3:r<=10&&tot>=20?2:tot>=5&&r<=Math.ceil(tot*.1)?1:0)}
 cs.rw=prev;saveCs();if(!tier)return null;(C.S.ach.badges=C.S.ach.badges||{})[prev]=tier;return {tier,wk:prev}}

/* remove my entries from every board I posted to (hide me, country change, account switch, delete) */
async function dropBoards(ids?:string[]){const f=await init(),u=f.auth.currentUser;if(!u)return;
 const list=ids||[...new Set([...Object.keys(cs.posted),...ever(),...bids().map(x=>x[0])])];
 for(const id of list){try{await to(f.fs.deleteDoc(f.fs.doc(f.db,'boards',id,'e',u.uid)))}catch(e){}delete cs.posted[id];delete cache[id]}C.S.ach.bids=ids?ever().filter(x=>!ids.includes(x)):[];saveCs()}
export async function setShow(on:boolean){cs.show=on?1:0;saveCs();if(on)await post(true);else await dropBoards()}
export async function setCountry(cc:string){if(cc==cs.cc)return;const old=Object.keys(cs.posted).filter(k=>cs.cc&&k.endsWith('_'+cs.cc));cs.cc=cc;saveCs();try{await dropBoards(old)}catch(e){}post(true)}
export function setName(n:string){const c=cleanName(n);if(!c)return false;cs.name=c;saveCs();post(true);return true}

/* ---------- cloud save ---------- */
const payload=()=>JSON.stringify({g:C.S,w:M.st.warps||0,sk:M.st.skin||'',v:M.st.vials||0,vu:M.st.vu||{}});
const hash=(s:string)=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h};
export async function upload(force=false){if(!isGoogle()||cs.hold)return false;const p=payload(),h=hash(p.replace(/"last":\d+,?/,''));if(!force&&h==cs.upH)return false;
 const f=F,u=f.auth.currentUser;
 await to(f.fs.setDoc(f.fs.doc(f.db,'users',u.uid),{save:p,at:f.fs.serverTimestamp(),era:C.S.era|0,sc:C.evoScore(),dev:cs.dev,v:1}));
 cs.upH=h;cs.lastUp=Date.now();saveCs();return true}
export type Cloud={save:string,at:number,era:number,sc:number,dev:string};
export async function fetchCloud():Promise<Cloud|null>{const f=await init(),u=f.auth.currentUser;if(!u||u.isAnonymous)return null;
 const d:any=await to(f.fs.getDoc(f.fs.doc(f.db,'users',u.uid)));if(!d.exists())return null;const x=d.data();
 return {save:x.save,at:x.at?.toMillis?.()||0,era:x.era|0,sc:x.sc|0,dev:x.dev||''}}
/* put a cloud save into the game. The caller saves and reloads. */
export function applyCloud(c:Cloud){const o=JSON.parse(c.save);C.load(o.g);if(o.w!=null)M.st.warps=o.w;if(o.sk!=null)M.st.skin=o.sk;if(o.v!=null)M.st.vials=o.v;if(o.vu)M.st.vu=Object.assign({},M.st.vu||{},o.vu);M.saveSt();
 cs.lastUp=Date.now();cs.upH=0;cs.hold=0;cs.posted={};cs.rw=week()-1;saveCs()}

async function googleCred(f){if(!NATIVE)return null;const {FirebaseAuthentication}=await import('@capacitor-firebase/authentication');
 const r=await FirebaseAuthentication.signInWithGoogle({skipNativeAuth:true});const tok=r.credential?.idToken;if(!tok)throw new Error('no token');return f.fa.GoogleAuthProvider.credential(tok)}
/* sign in with Google. Returns the cloud save of that account if there is one (the caller asks which to keep). */
export async function signIn():Promise<Cloud|null>{const f=await init(),fa=f.fa,cur=f.auth.currentUser;
 const used=async e=>{if(e?.code!='auth/credential-already-in-use')throw e;
  /* this Google account already has a save (a new phone): leave the boards of this phone's guest account, switch */
  const c2=fa.GoogleAuthProvider.credentialFromError(e);await dropBoards();await fa.signInWithCredential(f.auth,c2)};
 if(NATIVE){const cred=await googleCred(f);try{if(cur&&cur.isAnonymous)await fa.linkWithCredential(cur,cred);else await fa.signInWithCredential(f.auth,cred)}catch(e){await used(e)}}
 else{const p=new fa.GoogleAuthProvider();try{if(cur&&cur.isAnonymous)await fa.linkWithPopup(cur,p);else await fa.signInWithPopup(f.auth,p)}catch(e){await used(e)}}
 cs.posted={};cs.upH=0;saveCs();
 const c=await fetchCloud();if(c&&c.dev!=cs.dev){cs.hold=1;return c}
 await upload(true);post(true);return null}
/* on start: has another phone saved since this one last did? */
export async function newerCloud():Promise<Cloud|null>{if(!isGoogle())return null;const c=await fetchCloud();
 if(c&&c.dev!=cs.dev&&c.at>cs.lastUp+60000){cs.hold=1;return c}return null}
export function keepLocal(){cs.hold=0;return upload(true)}

/* other parts of the game that keep data under this account register here, so Delete removes them too (coop.ts) */
export const onDelete:((f:any,uid:string)=>Promise<any>)[]=[];
/* delete everything: board entries, colony entries, cloud save and the account itself */
export async function deleteAll(){const f=await init(),fa=f.fa,u=f.auth.currentUser;if(!u)return;
 await dropBoards();for(const h of onDelete){try{await to(h(f,u.uid))}catch(e){}}
 try{await to(f.fs.deleteDoc(f.fs.doc(f.db,'users',u.uid)))}catch(e){}
 try{await fa.deleteUser(u)}catch(e:any){if(e?.code=='auth/requires-recent-login'&&!u.isAnonymous){
  if(NATIVE)await fa.reauthenticateWithCredential(u,await googleCred(f));else await fa.reauthenticateWithPopup(u,new fa.GoogleAuthProvider());await fa.deleteUser(u)}else throw e}
 if(NATIVE){try{const {FirebaseAuthentication}=await import('@capacitor-firebase/authentication');await FirebaseAuthentication.signOut()}catch(e){}}
 cs.posted={};cs.lastUp=0;cs.upH=0;cs.hold=0;cs.show=0;saveCs();
 if(!f.auth.currentUser)await fa.signInAnonymously(f.auth)}
