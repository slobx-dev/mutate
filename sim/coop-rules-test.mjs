// Checks the colony rules in firestore.rules against the local emulator:
// npx firebase emulators:start --project demo-mutate --only auth,firestore   then   node sim/coop-rules-test.mjs
import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInAnonymously,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,setDoc,getDoc,updateDoc,deleteField,serverTimestamp} from 'firebase/firestore';
const app=initializeApp({apiKey:'k',projectId:'demo-mutate',authDomain:'x'});
const auth=getAuth(app);connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',8080);
const wk=Math.floor((Date.now()-345600000)/604800000),gid='w'+wk+'_0',ref=doc(db,'coop',gid);
const me=(s,o={})=>({n:'Swift Amoeba 12',s,t:serverTimestamp(),...o});
let pass=0,fail=0;
async function t(name,p,ok){let r;try{await p;r=true}catch(x){r=false}
 if(r===ok){pass++;console.log('ok  ',name)}else{fail++;console.log('FAIL',name,'expected',ok?'allow':'deny')}}
const a=(await signInAnonymously(auth)).user.uid;
await t('create colony with my entry',setDoc(ref,{p:{[a]:me(12)}},{merge:true}),true);
await t('update too soon',setDoc(ref,{p:{[a]:me(13)}},{merge:true}),false);
await t('entry for someone else',setDoc(ref,{p:{other:me(5)}},{merge:true}),false);
await t('old week',setDoc(doc(db,'coop','w'+(wk-1)+'_0'),{p:{[a]:me(5)}},{merge:true}),false);
await t('bad colony id',setDoc(doc(db,'coop','x_0'),{p:{[a]:me(5)}},{merge:true}),false);
await t('first entry far too big',setDoc(doc(db,'coop','w'+wk+'_1'),{p:{[a]:me(99999999)}},{merge:true}),false);
await t('client time',setDoc(doc(db,'coop','w'+wk+'_2'),{p:{[a]:me(5,{t:new Date()})}},{merge:true}),false);
await t('html in name',setDoc(doc(db,'coop','w'+wk+'_3'),{p:{[a]:me(5,{n:'<b>x</b>'})}},{merge:true}),false);
await t('extra field',setDoc(doc(db,'coop','w'+wk+'_4'),{p:{[a]:me(5)},x:1},{merge:true}),false);
await t('read colony',getDoc(ref),true);
await signOut(auth);const b=(await signInAnonymously(auth)).user.uid;
await t('second player joins',setDoc(ref,{p:{[b]:me(7)}},{merge:true}),true);
await t('second player edits the first',setDoc(ref,{p:{[a]:me(0)}},{merge:true}),false);
await t('second player removes own entry',updateDoc(ref,{['p.'+b]:deleteField()}),true);
await t('second player removes the first',updateDoc(ref,{['p.'+a]:deleteField()}),false);
await t('removal from a colony that does not exist is refused (harmless)',updateDoc(doc(db,'coop','w'+(wk-1)+'_0'),{['p.'+b]:deleteField()}),false);
await t('second player joins again',setDoc(ref,{p:{[b]:me(7)}},{merge:true}),true);
const d=(await getDoc(ref)).data();await t('both entries there',Promise.resolve(Object.keys(d.p).length>=2||Promise.reject()),true);
if(process.argv[2]=='slow'){await signOut(auth);const c=(await signInAnonymously(auth)).user.uid;const r2=doc(db,'coop','w'+wk+'_'+(5+Math.floor(Math.random()*900)));await t('fresh colony',setDoc(r2,{p:{[c]:me(7)}},{merge:true}),true);await getDoc(r2);await new Promise(r=>setTimeout(r,64000));
 await t('grow after a minute',setDoc(r2,{p:{[c]:me(25)}},{merge:true}),true);
 await new Promise(r=>setTimeout(r,64000));
 await t('jump too big',setDoc(r2,{p:{[c]:me(200)}},{merge:true}),false);
 await t('points going down',setDoc(r2,{p:{[c]:me(1)}},{merge:true}),false)}
console.log(pass,'passed',fail,'failed');process.exit(fail?1:0);
