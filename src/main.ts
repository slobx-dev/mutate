import './style.css';
import {G1,G2,ALL,R,type Gen} from './data';
const KEY='mutate_save_v1',GOAL=1024,GOAL2=1e11;
const fresh=()=>({nut:0,total:0,lv:{},gm:{},cells:1,div:0,tapM:1,glob:1,auto:0,goldF:1,divDisc:1,divX:2,evo:0,evoNeed:500,evoReady:0,deals:0,sinceEpic:0,muts:[],t0:Date.now(),last:Date.now(),taps:0,done:0,play:0,
 era:1,bio:0,bioTotal:0,tapM2:1,glob2:1,jobs:{f:5,m:3,d:2},autoBuy:1,shield:0,viruses:0,play2:0,done2:0});
let S:any=fresh(),mode:any=1,boost={x:1,until:0},tab='colony';
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)S=Object.assign(fresh(),s)}catch(e){}

const $=(id:string):any=>document.getElementById(id);
const T=(e:Event):any=>e.target;
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(x){x=+x.toPrecision(12);if(x<1000)return x<10&&x%1?x.toFixed(1):Math.floor(x).toString();const e=Math.floor(Math.log10(x)/3);if(e<SUF.length){const v=x/10**(e*3);return(v<100?v.toFixed(2):v.toFixed(1))+SUF[e]}return x.toExponential(2).replace('+','')}
const lv=g=>S.lv[g.id]||0;
function mile(l){let m=1;if(l>=25)m*=2;if(l>=50)m*=2;if(l>=100)m*=3;if(l>=200)m*=4;if(l>=300)m*=2**Math.floor((l-200)/100);return m}
function nextMile(l){const t=[25,50,100,200];for(const x of t)if(l<x)return x;return Math.floor(l/100)*100+100}
const mileX=l=>{const n=nextMile(l);return n==25||n==50?2:n==100?3:n==200?4:2};
const gp=g=>g.p*lv(g)*mile(lv(g))*(S.gm[g.id]||1);
const cellM=()=>Math.sqrt(S.cells);
const e2=()=>S.era>=2;
const moveM=()=>e2()?.5+S.jobs.m/4:1;
const feedM=()=>S.jobs.f/5;
const nps=()=>G1.reduce((a,g)=>a+gp(g),0)*S.glob*cellM()*moveM()*(e2()?1:boost.x);
const colM=()=>Math.sqrt(S.cells/GOAL);
const bps=()=>e2()?(S.cells/GOAL+G2.reduce((a,g)=>a+gp(g),0))*S.glob2*colM()*feedM()*boost.x:0;
const tapV=()=>(S.tapM*cellM()+nps()*.03)*(boost.x>1?boost.x:1);
const tapV2=()=>(S.tapM2*Math.log2(S.cells)+bps()*.03)*(boost.x>1?boost.x:1);
const tapNow=()=>e2()?tapV2():tapV();
const gmul=g=>g.cur=='nut'?S.glob*cellM()*moveM():S.glob2*colM()*feedM();
function costN(g,k){const b=g.c*1.15**lv(g);return b*(1.15**k-1)/.15}
function maxN(g,frac=1){const b=g.c*1.15**lv(g);return Math.max(0,Math.floor(Math.log(S[g.cur]*frac*.15/b+1)/Math.log(1.15)))}
const qty=g=>mode=='max'?Math.max(1,maxN(g)):mode=='next'?nextMile(lv(g))-lv(g):mode;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');
const divCost=()=>(S.div<10?300*8**S.div:1e8*3**(S.div-10))*S.divDisc;
const need=(c,have)=>have<c?`<small>need ${fmt(c-have)}</small>`:'';

function gain(x){S.nut+=x;S.total+=x;if(!e2())evoAdd(x)}
function gainB(x){S.bio+=x;S.bioTotal+=x;evoAdd(x)}
function evoAdd(x){if(!S.evoReady){S.evo+=x;if(S.evo>=S.evoNeed){S.evo=S.evoNeed;S.evoReady=1}}}
const gainNow=x=>e2()?gainB(x):gain(x);

/* shop */
function icon(i,era){const c=(era==2?['#ff9bd2','#ffb86b','#9be37c','#6fd3ff','#ffd166']:['#7cf2c4','#5fd4e8','#9be37c','#c88bff','#ffd166'])[i];
 const a=[
 `<circle r="7" fill="${c}"/>${[0,1,2,3,4,5,6,7].map(a=>`<line x1="${Math.cos(a*.785)*8}" y1="${Math.sin(a*.785)*8}" x2="${Math.cos(a*.785)*14}" y2="${Math.sin(a*.785)*14}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('')}`,
 `<circle r="13" fill="none" stroke="${c}" stroke-width="2"/><circle r="6" cx="2" cy="2" fill="${c}"/>`,
 `<ellipse cx="-4" rx="8" ry="6" fill="${c}"/><path d="M4 0 q5 -6 10 0 t 3 6" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
 `<circle cx="-6" cy="-4" r="5" fill="${c}"/><circle cx="6" cy="-2" r="4" fill="${c}"/><circle cx="0" cy="7" r="5" fill="${c}"/>`,
 `<circle r="13" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="4 4"/><circle r="5" fill="${c}"/>`];
 const b=[
 `${[[-6,-5],[6,-5],[0,5],[-9,6],[9,6]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${c}"/>`).join('')}`,
 `${[-10,0,10].map(y=>`<rect x="-13" y="${y-3}" width="26" height="6" rx="3" fill="${c}"/>`).join('')}`,
 `<path d="M-14 8 q7 -16 14 -6 t14 -4 v10 z" fill="${c}"/><circle cx="-4" cy="-6" r="3" fill="${c}"/>`,
 `<path d="M-10 13 v-20 q10 -10 20 0 v20 z" fill="none" stroke="${c}" stroke-width="3"/><circle cy="-2" r="3" fill="${c}"/>`,
 `${[-9,0,9].map((x,i)=>`<path d="M${x} 14 v-${10+i%2*8} m0 4 l-4 -4 m4 4 l4 -4" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('')}`];
 return `<svg width="34" height="34" viewBox="-17 -17 34 34">${(era==2?b:a)[i]}</svg>`}
const unlocked=(list,i)=>i===0||lv(list[i-1])>0||S[list[i].cur=='nut'?'total':'bioTotal']>=list[i].c*.5;
function rowsHTML(list,era){return list.map((g,i)=>{const u=unlocked(list,i);return `<div class="item ${u?'':'locked'}"><div class="ic">${icon(i,era)}</div>
 <div><h3>${u?g.n:'???'} <span class="lv" id="l_${g.id}"></span></h3><p id="p_${g.id}">${u?g.d:'Keep growing to discover'}</p><div class="ms"><i id="m_${g.id}"></i></div></div>
 <button class="buy" id="b_${g.id}" data-g="${ALL.indexOf(g)}"></button></div>`}).join('')}
function shopHTML(){
 const modes=`<div class="buyrow">${[1,10,100,'next','max'].map(m=>`<button data-m="${m}" class="${m==mode?'on':''}">${m=='max'?'Max':m=='next'?'Next':'x'+m}</button>`).join('')}</div>`;
 const divide=`<div class="item divide"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle cx="-6" r="8" fill="#ff7a59"/><circle cx="6" r="8" fill="#ff9b7d"/></svg></div>
 <div><h3>Divide</h3><p>${e2()?'More cells: more nutrients and Biomass':'Double your cells. Income x&radic;cells. Goal: 1,024 cells'}</p></div><button class="buy" id="b_div"></button></div>`;
 if(!e2())return modes+divide+rowsHTML(G1,1);
 const tabs=`<div class="tabs"><button data-t="colony" class="${tab=='colony'?'on':''}">Colony</button><button data-t="amoeba" class="${tab=='amoeba'?'on':''}">Amoeba</button></div>`;
 if(tab=='amoeba')return tabs+modes+`<div class="toggle"><span>Auto-buy amoeba parts (keeps 90% for Divide)</span><button id="ab" class="${S.autoBuy?'on':''}">${S.autoBuy?'On':'Off'}</button></div>`+divide+rowsHTML(G1,1);
 const J=[['f','Feeders','Biomass x'],['m','Movers','Nutrients x'],['d','Defenders','Virus damage -']];
 return tabs+modes+`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle r="12" fill="#ffd166" opacity=".3"/><circle cx="-5" cy="-3" r="5" fill="#ffd166"/><circle cx="5" cy="-3" r="5" fill="#ffd166"/><circle cy="6" r="5" fill="#ffd166"/></svg></div>
 <div><h3>Multicellularity</h3><p>Become one organism. Completes the Colony era.</p></div><button class="buy" id="b_goal2"></button></div>
 <div class="jobs"><h3>Cell jobs</h3>${J.map(j=>`<div class="job"><div><b>${j[1]}</b><p id="jd_${j[0]}"></p></div><span class="pct" id="jp_${j[0]}"></span><button data-j="${j[0]}" data-s="-1" aria-label="Less ${j[1]}">&minus;</button><button data-j="${j[0]}" data-s="1" aria-label="More ${j[1]}">+</button></div>`).join('')}</div>`+rowsHTML(G2,2);
}
let shopKey='';
function renderShop(){
 const k=[S.era,tab,mode,S.autoBuy,...ALL.map((g,i)=>unlocked(i<5?G1:G2,i%5))].join();
 if(k!==shopKey){shopKey=k;$('shop').innerHTML=shopHTML()}
 for(const g of ALL){const b=$('b_'+g.id);if(!b)continue;const l=lv(g),have=S[g.cur],k=qty(g),c=costN(g,k);
  b.innerHTML=`${typeof mode=='string'?'x'+k+'<br>':''}${fmt(c)}${need(c,have)}`;b.disabled=have<c;fill(b,c,have);
  $('l_'+g.id).textContent=l?'Lv '+l:'';
  if(l)$('p_'+g.id).textContent=`${fmt(gp(g)*gmul(g))}/s · next x${mileX(l)} at ${nextMile(l)}`;
  const nm=nextMile(l),pm=l>=200?Math.floor(l/100)*100:[0,25,50,100].filter(x=>x<=l).pop();$('m_'+g.id).style.width=Math.min(100,(l-pm)/(nm-pm)*100)+'%'}
 const db=$('b_div');if(db){const dc=divCost();if(!e2()&&S.cells>=GOAL){db.textContent='Evolve';db.disabled=false;fill(db,1,1)}else{db.innerHTML=`x${S.divX}<br>${fmt(dc)}${need(dc,S.nut)}`;db.disabled=S.nut<dc;fill(db,dc,S.nut)}}
 const gb=$('b_goal2');if(gb){if(S.done2){gb.textContent='Done';gb.disabled=true}else{gb.innerHTML=`${fmt(GOAL2)}${need(GOAL2,S.bio)}`;gb.disabled=S.bio<GOAL2;fill(gb,GOAL2,S.bio)}}
 if($('jp_f')){for(const j of['f','m','d'])$('jp_'+j).textContent=S.jobs[j]*10+'%';
  $('jd_f').textContent=`Biomass x${feedM().toFixed(1)}`;$('jd_m').textContent=`Nutrients x${moveM().toFixed(2)}`;$('jd_d').textContent=`Viruses steal ${Math.round(virusLoss()*100)}%`}
}
const virusLoss=()=>.15*Math.max(0,1-S.jobs.d/3)*(S.shield?0:1);
$('shop').addEventListener('click',e=>{
 const m=T(e).closest('[data-m]');if(m){mode=isNaN(m.dataset.m)?m.dataset.m:+m.dataset.m;renderShop();return}
 const t=T(e).closest('[data-t]');if(t){tab=t.dataset.t;renderShop();return}
 if(T(e).closest('#ab')){S.autoBuy=S.autoBuy?0:1;renderShop();return}
 const j=T(e).closest('[data-j]');if(j){moveJob(j.dataset.j,+j.dataset.s);renderShop();hud();return}
 const b=T(e).closest('button.buy');if(!b||b.disabled)return;
 if(b.id==='b_div'){if(!e2()&&S.cells>=GOAL){win();return}const c=divCost();if(S.nut>=c){S.nut-=c;S.div++;S.cells=Math.min(S.cells*S.divX,1e12);burst('Cells x'+S.divX+'!');if(!e2()&&S.cells>=GOAL&&!S.done){S.done=1;setTimeout(win,900)}}}
 else if(b.id==='b_goal2'){if(S.bio>=GOAL2&&!S.done2){S.bio-=GOAL2;S.done2=1;burst('Multicellular!');setTimeout(win2,900)}}
 else{const g=ALL[+b.dataset.g];const k=qty(g);const c=costN(g,k);if(S[g.cur]>=c){S[g.cur]-=c;S.lv[g.id]=lv(g)+k}}
 renderShop();hud()});
function moveJob(j,s){const J=S.jobs;if(s>0){const o=['f','m','d'].filter(x=>x!=j).sort((a,b)=>J[b]-J[a])[0];if(J[o]>0){J[o]--;J[j]++}}
 else if(J[j]>0){const o=j=='f'?'m':'f';J[j]--;J[o]++}}

/* stage */
const svg=$('svg'),stage=$('stage');let pulse=0,kids:any[]=[];
function blobPath(r,t,seed,n=14){let p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const rr=r*(1+.09*Math.sin(t*1.7+i*1.3+seed)+.06*Math.sin(t*2.9+i*2.1+seed*2));p.push([Math.cos(a)*rr,Math.sin(a)*rr])}
 let d='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=(i?'':`M${((p[n-1][0]+a[0])/2).toFixed(1)} ${((p[n-1][1]+a[1])/2).toFixed(1)}`)+`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`}return d+'Z'}
svg.innerHTML=`<defs><radialGradient id="cg" cx="40%" cy="35%"><stop offset="0" stop-color="#d9fff0"/><stop offset=".45" stop-color="#7cf2c4"/><stop offset="1" stop-color="#1fa588"/></radialGradient>
<radialGradient id="cg2" cx="40%" cy="35%"><stop offset="0" stop-color="#ffe3f1"/><stop offset=".5" stop-color="#ff9bd2"/><stop offset="1" stop-color="#b0437f"/></radialGradient>
<radialGradient id="kg" cx="40%" cy="35%"><stop offset="0" stop-color="#bff7e3"/><stop offset="1" stop-color="#2bb393"/></radialGradient>
<filter id="glow"><feGaussianBlur stdDeviation="6"/></filter></defs>
<g id="motes"></g><g id="kids"></g><path id="halo" fill="#7cf2c4" opacity=".25" filter="url(#glow)"/><g id="clus"></g><path id="body" fill="url(#cg)" stroke="#c9ffe9" stroke-width="2"/>
<circle id="nuc" r="16" fill="#1d7f6c" opacity=".85"/><circle id="nuc2" r="6" fill="#0d5446"/>`;
const motes=[...Array(26)].map(()=>({x:Math.random()*400-200,y:Math.random()*300-150,r:Math.random()*2+.6,v:Math.random()*.2+.05}));
$('motes').innerHTML=motes.map((m,i)=>`<circle id="mo${i}" r="${m.r}" fill="#9fe" opacity=".35"/>`).join('');
const HEX=[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047),Math.sin(i*1.047)]);
function frame(ts){const t=ts/1000;const base=46+Math.min(22,Math.log2(S.cells)*2.2);let r=base*(1+pulse*.12);pulse*=.85;
 if(e2()){r*=.62;$('clus').innerHTML=HEX.map((h,i)=>`<path transform="translate(${(h[0]*r*1.55).toFixed(1)} ${(h[1]*r*1.45).toFixed(1)})" d="${blobPath(r*.92,t,i+2,12)}" fill="url(#cg2)" stroke="#ffd0ea" stroke-width="1.5"/>`).join('');$('halo').setAttribute('d',blobPath(r*2.9,t,1));$('halo').setAttribute('fill','#ff9bd2')}
 else{$('clus').innerHTML='';$('halo').setAttribute('d',blobPath(r*1.15,t,1));$('halo').setAttribute('fill','#7cf2c4')}
 $('body').setAttribute('d',blobPath(r,t,0));
 const nx=Math.sin(t*.8)*6*(e2()?.5:1),ny=Math.cos(t*.6)*5*(e2()?.5:1);$('nuc').setAttribute('cx',nx);$('nuc').setAttribute('cy',ny);$('nuc2').setAttribute('cx',nx+3);$('nuc2').setAttribute('cy',ny-2);$('nuc').setAttribute('r',e2()?10:16);
 const nk=Math.min(S.cells-1,48);while(kids.length<nk){const a=Math.random()*6.28;kids.push({a,d:base+30+Math.random()*90,s:(Math.random()-.5)*.25,sz:8+Math.random()*8,ph:Math.random()*9})}
 kids.length=nk;$('kids').innerHTML=kids.map(k=>{k.a+=k.s*.016;const x=Math.cos(k.a)*k.d*1.3,y=Math.sin(k.a)*k.d*.62;return`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${blobPath(k.sz,t,k.ph,8)}" fill="url(#kg)" opacity=".85"/>`}).join('');
 motes.forEach((m,i)=>{m.y-=m.v;if(m.y<-150){m.y=150;m.x=Math.random()*400-200}const e=$('mo'+i);e.setAttribute('cx',m.x+Math.sin(t+i)*3);e.setAttribute('cy',m.y)});
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function popAt(x,y,txt,col){const p=document.createElement('div');p.className='pop';p.textContent=txt;if(col)p.style.color=col;p.style.left=(x-20)+'px';p.style.top=(y-20)+'px';stage.appendChild(p);setTimeout(()=>p.remove(),900)}
stage.addEventListener('pointerdown',e=>{if(T(e).closest('#gold,#virus'))return;const b=stage.getBoundingClientRect();const v=tapNow();gainNow(v);S.taps++;pulse=1;popAt(e.clientX-b.left,e.clientY-b.top,'+'+fmt(v),e2()?'#ff9bd2':null);hud()});
function burst(txt){pulse=2.5;const b=stage.getBoundingClientRect();popAt(b.width/2,b.height/2-20,txt,'#ff9b7d')}
function rnd(a,b){return a+Math.random()*(b-a)}

/* golden cell */
let goldAt=Date.now()+rnd(45,90)*1000/S.goldF,goldOn=0;
function goldTick(){const g=$('gold'),now=Date.now();
 if(!goldOn&&now>goldAt&&!document.querySelector('.modal.on')){goldOn=now;const b=stage.getBoundingClientRect();g.style.left=rnd(20,b.width-80)+'px';g.style.top=rnd(10,b.height-70)+'px';g.style.display='block'}
 if(goldOn&&now-goldOn>12000){goldOn=0;g.style.display='none';goldAt=now+rnd(60,120)*1000/S.goldF}
 const bo=$('boost');if(boost.until>now){bo.style.display='block';bo.textContent=`x${boost.x} income · ${Math.ceil((boost.until-now)/1000)}s`}else{boost.x=1;bo.style.display='none'}}
$('gold').addEventListener('pointerdown',e=>{e.stopPropagation();const g=$('gold');g.style.display='none';goldOn=0;goldAt=Date.now()+rnd(60,120)*1000/S.goldF;
 const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,r=Math.random();
 if(r<.45){boost={x:7,until:Date.now()+30000};popAt(x,y,'x7 income!','#ffd166')}
 else if(r<.85){const v=e2()?Math.max(bps()*90,tapV2()*60):Math.max(nps()*90,tapV()*60);gainNow(v);popAt(x,y,'+'+fmt(v),'#ffd166')}
 else{S.evo=S.evoNeed;S.evoReady=1;popAt(x,y,'Free mutation!','#ffd166')}hud()});

/* virus (era 2) */
const VT=8;let virAt=Date.now()+rnd(50,80)*1000,virOn=0,virHits=0;
$('virus').querySelector('g').innerHTML=`<circle r="16"/>${[...Array(10)].map((_,i)=>{const a=i*.628;return`<line x1="${Math.cos(a)*14}" y1="${Math.sin(a)*14}" x2="${Math.cos(a)*27}" y2="${Math.sin(a)*27}" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/><circle cx="${Math.cos(a)*27}" cy="${Math.sin(a)*27}" r="4"/>`}).join('')}<circle r="8" fill="#7a0f2a"/>`;
function virusTick(){if(!e2()||S.done2)return;const v=$('virus'),now=Date.now();
 if(!virOn&&now>virAt&&!document.querySelector('.modal.on')){virOn=now;virHits=0;const b=stage.getBoundingClientRect();v.style.left=rnd(20,b.width-90)+'px';v.style.top=rnd(10,b.height-80)+'px';v.style.display='block';v.querySelector('span').textContent=VT}
 if(virOn){const left=15-(now-virOn)/1000;if(left<=0){virOn=0;v.style.display='none';virAt=now+rnd(75,120)*1000;const loss=S.bio*virusLoss();S.bio-=loss;const b=stage.getBoundingClientRect();popAt(b.width/2,b.height/2,loss>0?'Virus stole '+fmt(loss)+'!':'Defenders blocked it!',loss>0?'#ff4d6d':'#6fe39a')}}}
$('virus').addEventListener('pointerdown',e=>{e.stopPropagation();virHits++;const v=$('virus');v.querySelector('span').textContent=Math.max(0,VT-virHits);pulse=.5;
 if(virHits>=VT){virOn=0;v.style.display='none';virAt=Date.now()+rnd(75,120)*1000;S.viruses++;const r=bps()*45+tapV2()*20;gainB(r);const b=stage.getBoundingClientRect();popAt(e.clientX-b.left,e.clientY-b.top,'Virus destroyed! +'+fmt(r),'#6fe39a')}hud()});

/* mutations */
const gk=()=>e2()?'glob2':'glob',tk=()=>e2()?'tapM2':'tapM';
const POOL:any[]=[
 {r:0,mk:()=>{const g=pickOwned();return{t:`Stronger ${g.n}`,d:`${g.n} +50%`,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*1.5}}},
 {r:0,mk:()=>({t:'Sticky membrane',d:'Tap power +100%',f:()=>S[tk()]*=2})},
 {r:0,mk:()=>{const k=gk();return{t:'Faster metabolism',d:(e2()?'Biomass':'All income')+' +20%',f:()=>S[k]*=1.2}}},
 {r:1,mk:()=>{const g=pickOwned();return{t:`Twin ${g.n}`,d:`${g.n} x2`,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*2}}},
 {r:1,mk:()=>({t:'Pseudopods',d:'Tap power x3',f:()=>S[tk()]*=3})},
 {r:1,mk:()=>{const k=gk();return{t:'Efficient digestion',d:(e2()?'Biomass':'All income')+' +50%',f:()=>S[k]*=1.5}}},
 {r:1,mk:()=>({t:'Nutrient pump',d:'Amoeba nutrients x3',f:()=>S.glob*=3}),e:2},
 {r:2,mk:()=>({t:'Reflex twitch',d:'Auto-taps 3 times a second',f:()=>S.auto+=3})},
 {r:2,mk:()=>({t:'Golden sense',d:'Golden cells appear twice as often',f:()=>S.goldF*=2})},
 {r:2,mk:()=>({t:'Easy split',d:'Divide costs 40% less',f:()=>S.divDisc*=.6})},
 {r:2,mk:()=>({t:'Immune memory',d:'Viruses can no longer steal Biomass',f:()=>S.shield=1}),e:2,once:'shield'},
 {r:3,mk:()=>{const k=gk();return{t:'Super cell',d:(e2()?'Biomass':'All income')+' x5',f:()=>S[k]*=5}}},
 {r:3,mk:()=>({t:'Hyper reflex',d:'Auto-taps 10 times a second',f:()=>S.auto+=10})},
 {r:4,mk:()=>({t:'Triple fission',d:'Divide triples cells instead of doubling',f:()=>S.divX=Math.max(S.divX,3)}),once:'divX'},
 {r:4,mk:()=>{const k=gk();return{t:e2()?'Hive mind':'Apex organism',d:(e2()?'Biomass':'All income')+' x25',f:()=>S[k]*=25}}}
];
const usedOnce=p=>p.once=='divX'?S.divX>=3:p.once=='shield'?S.shield:false;
function pickOwned(){const list=e2()?G2:G1;const o=list.filter(g=>lv(g)>0);return(o.length?o:[list[0]])[Math.floor(Math.random()*(o.length||1))]}
function rollR(){if(S.sinceEpic>=40)return 3+(Math.random()<.2?1:0);let x=Math.random()*100;for(let i=0;i<R.length;i++){x-=R[i].w;if(x<0)return i}return 0}
let hand:any[]=[];
function deal(){S.deals++;hand=[0,1,2].map(()=>{let r=rollR();let opts=POOL.filter(p=>p.r===r&&!usedOnce(p)&&(!p.e||S.era>=p.e));if(!opts.length)opts=POOL.filter(p=>p.r===3);const p=opts[Math.floor(Math.random()*opts.length)];return{r:p.r,...p.mk()}});
 if(hand.some(h=>h.r>=3))S.sinceEpic=0;else S.sinceEpic++;
 $('cards').innerHTML=hand.map((h,i)=>`<button class="card" data-i="${i}" style="--c:${R[h.r].c}"><div class="r">${R[h.r].n}</div><b>${h.t}</b><span>${h.d}</span></button>`).join('');
 $('odds').textContent=`Odds: ${R.map(r=>r.n+' '+r.w+'%').join(' · ')} · Epic guaranteed in ${Math.max(0,40-S.sinceEpic)} deals`;
 $('mCards').classList.add('on')}
$('cards').addEventListener('click',e=>{const c=T(e).closest('.card');if(!c)return;const h=hand[+c.dataset.i];h.f();S.muts.push({t:h.t,d:h.d,r:h.r});
 S.evoReady=0;S.evo=0;S.evoNeed=Math.round(S.evoNeed*(e2()?4.5:4));$('mCards').classList.remove('on');pulse=2;shopKey='';renderShop();hud();save()});
$('mut').addEventListener('click',()=>{if(S.evoReady)deal()});

/* hud & loop */
function hud(){
 if(e2()){$('nut').textContent=fmt(S.bio);$('nut').style.color='#ff9bd2';$('nps').textContent=fmt(bps()+S.auto*tapV2());$('unit').textContent='biomass';$('side').textContent=`Nutrients ${fmt(S.nut)} (+${fmt(nps())}/s)`}
 else{$('nut').textContent=fmt(S.nut);$('nut').style.color='';$('nps').textContent=fmt(nps()+S.auto*tapV());$('unit').textContent='nutrients';$('side').textContent=''}
 $('cellc').textContent=fmt(S.cells);
 $('evobar').style.width=(S.evo/S.evoNeed*100)+'%';$('evolab').textContent=S.evoReady?'Mutation ready!':`Evolution ${fmt(S.evo)} / ${fmt(S.evoNeed)}`;
 $('mut').classList.toggle('ready',!!S.evoReady)}
function autoBuy(){if(!e2()||!S.autoBuy)return;for(const g of G1){const k=maxN(g,.1);if(k>0){S.nut-=costN(g,k);S.lv[g.id]=lv(g)+k}}}
let lastT=performance.now(),acc=0,acc2=0;
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-lastT)/1000);lastT=now;
 gain(nps()*dt);if(e2())gainB((bps()+S.auto*tapV2())*dt);else gain(S.auto*tapV()*dt);
 if(!S.done)S.play+=dt;else if(e2()&&!S.done2)S.play2+=dt;
 goldTick();virusTick();hud();acc+=dt;acc2+=dt;if(acc>.25){acc=0;renderShop()}if(acc2>1){acc2=0;autoBuy()}},100);
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(save,10000);addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);

function msg(html){$('msg').innerHTML=html;$('mMsg').classList.add('on')}
function toEra2(){S.era=2;S.evo=0;S.evoReady=0;S.evoNeed=200;tab='colony';shopKey='';virAt=Date.now()+rnd(50,80)*1000;$('mMsg').classList.remove('on');burst('Colony era!');renderShop();hud();save()}
$('mMsg').addEventListener('click',e=>{const a=T(e).dataset.a;if(!a)return;
 if(a=='close')$('mMsg').classList.remove('on');
 if(a=='era2')toEra2();
 if(a=='reset'){if(T(e).dataset.sure){try{localStorage.removeItem(KEY)}catch(x){}S=fresh();kids=[];shopKey='';boost={x:1,until:0};$('mMsg').classList.remove('on');renderShop();hud()}else{T(e).dataset.sure=1;T(e).textContent='Tap again to wipe'}}});
const tm=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.floor(s/60)}m ${Math.floor(s%60)}s`;
function win(){save();msg(`<h2>Era 1 complete</h2><p>Your amoeba became a colony of ${fmt(S.cells)} cells.</p>
 <div class="stats"><div>Time played<b>${tm(S.play)}</b></div><div>Taps<b>${fmt(S.taps)}</b></div><div>Mutations<b>${S.muts.length}</b></div><div>Nutrients earned<b>${fmt(S.total)}</b></div></div>
 <button class="btn" data-a="era2">Evolve: Colony era</button>`)}
function win2(){save();msg(`<h2>Era 2 complete</h2><p>Your colony became a true multicellular organism. The Creature era arrives in the next build.</p>
 <div class="stats"><div>Era 2 time<b>${tm(S.play2)}</b></div><div>Total time<b>${tm(S.play+S.play2)}</b></div><div>Viruses destroyed<b>${S.viruses}</b></div><div>Mutations<b>${S.muts.length}</b></div></div>
 <button class="btn" data-a="close">Keep playing</button>`)}
$('menuBtn').addEventListener('click',()=>msg(`<h2>Your organism</h2>
 <div class="stats"><div>Era 1 time<b>${tm(S.play)}</b></div><div>${e2()?'Era 2 time':'Taps'}<b>${e2()?tm(S.play2):fmt(S.taps)}</b></div><div>Total nutrients<b>${fmt(S.total)}</b></div><div>${e2()?'Total biomass':'Divisions'}<b>${e2()?fmt(S.bioTotal):S.div}</b></div></div>
 <p style="text-align:left;margin-bottom:4px">Mutations (${S.muts.length})</p><div class="muts">${S.muts.map(m=>`<div><b style="color:${R[m.r].c}">${m.t}</b> · ${m.d}</div>`).join('')||'<div>None yet</div>'}</div>
 <p class="odds">Prototype v0.4 · progress saves in this browser</p>
 <div style="display:flex;gap:10px;justify-content:center"><button class="btn ghost" data-a="reset">Restart</button><button class="btn" data-a="close">Back</button></div>`));

/* offline */
{const away=(Date.now()-S.last)/1000;if(S.total>0&&away>60){const sec=Math.min(away,8*3600);const v=nps()*sec*.5,vb=bps()*sec*.5;if(v>0||vb>0){gain(v);if(vb)gainB(vb);
 msg(`<h2>Welcome back</h2><p>While you were away for ${tm(away)}, your ${e2()?'colony':'amoeba'} gathered</p><div class="big" style="margin:8px 0 ${vb?4:18}px">+${fmt(v)} nutrients</div>${vb?`<div class="big" style="color:#ff9bd2;margin-bottom:18px">+${fmt(vb)} biomass</div>`:''}<button class="btn" data-a="close">Collect</button>`)}}}
renderShop();hud();
if(S.era==1&&S.cells>=GOAL&&!document.querySelector('.modal.on'))setTimeout(win,600);

