// Checks firestore.rules against the local emulator: npx firebase emulators:start --project demo-mutate --only auth,firestore
import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInAnonymously} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,setDoc,getDocs,collection,serverTimestamp,deleteDoc,getDoc} from 'firebase/firestore';
const app=initializeApp({apiKey:'k',projectId:'demo-mutate',authDomain:'x'});
const auth=getAuth(app);connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',8080);
const u=(await signInAnonymously(auth)).user;
const wk=Math.floor((Date.now()-345600000)/604800000);
const e=(s,o={})=>({n:'Swift Amoeba 12',c:'RS',s,t:serverTimestamp(),b:0,e:3,...o});
let pass=0,fail=0;
async function t(name,p,ok){let r;try{await p;r=true}catch(x){r=false}
 if(r===ok){pass++;console.log('ok  ',name)}else{fail++;console.log('FAIL',name,'expected',ok?'allow':'deny')}}
await t('create all-time world',setDoc(doc(db,'boards','a_W','e',u.uid),e(5000)),true);
await t('update too soon',setDoc(doc(db,'boards','a_W','e',u.uid),e(5001)),false);
await t('create all-time RS',setDoc(doc(db,'boards','a_RS','e',u.uid),e(5000)),true);
await t('wrong country board',setDoc(doc(db,'boards','a_DE','e',u.uid),e(5000)),false);
await t('someone else\'s entry',setDoc(doc(db,'boards','a_W','e','other'),e(5)),false);
await t('weekly, this week',setDoc(doc(db,'boards','w'+wk+'_W','e',u.uid),e(100)),true);
await t('weekly, old week',setDoc(doc(db,'boards','w'+(wk-1)+'_W','e',u.uid),e(100)),false);
await t('all-time first write too big',setDoc(doc(db,'boards','a_FR','e',u.uid),e(999999,{c:'FR'})),false);
await t('html in name',setDoc(doc(db,'boards','a_W','e',u.uid+'x'),e(1,{n:'<b>x</b>'})),false);
await t('extra field',setDoc(doc(db,'boards','w'+wk+'_RS','e',u.uid),{...e(10),x:1}),false);
await t('client time instead of server',setDoc(doc(db,'boards','w'+wk+'_RS','e',u.uid),e(10,{t:new Date()})),false);
await t('founder leaf',setDoc(doc(db,'boards','w'+wk+'_FR','e',u.uid),e(10,{c:'FR',f:true})),true);
await t('founder title',setDoc(doc(db,'boards','w'+wk+'_ES','e',u.uid),e(10,{c:'ES',f:true,ft:true})),true);
await t('founder title not a bool',setDoc(doc(db,'boards','w'+wk+'_PT','e',u.uid),e(10,{c:'PT',ft:1})),false);
await t('founder leaf not a bool',setDoc(doc(db,'boards','w'+wk+'_IT','e',u.uid),e(10,{c:'IT',f:'yes'})),false);
await t('read board',getDocs(collection(db,'boards','a_W','e')),true);
await t('save own',setDoc(doc(db,'users',u.uid),{save:'{}',at:serverTimestamp(),era:1,sc:0,dev:'d',v:1}),true);
await t('read own save',getDoc(doc(db,'users',u.uid)),true);
await t('read other save',getDoc(doc(db,'users','other')),false);
await t('delete own entry',deleteDoc(doc(db,'boards','a_RS','e',u.uid)),true);
if(process.argv[2]=='slow'){const w=ms=>new Promise(r=>setTimeout(r,ms));
 await w(62000);await t('update after 62 s, +500',setDoc(doc(db,'boards','a_W','e',u.uid),e(5500)),true);
 await w(62000);await t('update after 62 s, +10000',setDoc(doc(db,'boards','a_W','e',u.uid),e(15500)),false);
 await t('drop score is fine',setDoc(doc(db,'boards','w'+wk+'_W','e',u.uid),e(50)),true)}
console.log(pass,'passed',fail,'failed');process.exit(fail?1:0);
