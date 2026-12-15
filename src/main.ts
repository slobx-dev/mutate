import './style.css';
import {G1,G2,G3,ERAS,ALL,R,type Gen} from './data';

const KEY='mutate_save_v1',GOAL=1024,GOAL2=1e11,GOAL3=5e10;
const CUR=['nut','bio','eng'],TOT=['total','bioTotal','engTotal'],GLOB=['glob','glob2','glob3'],TAPK=['tapM','tapM2','tapM3'];
const ERA_NAME=['Amoeba','Colony','Creature'],ERA_COL=['#7cf2c4','#ff9bd2','#ffb86b'],UNIT=['nutrients','biomass','energy'];
/* meta = survives Extinction */
const META=['echoes','echoSpent','tree','extinctions','lifeTaps','lifeMuts','bestRun','runStart'];
const fresh=()=>({nut:0,total:0,lv:{},gm:{},cells:1,div:0,tapM:1,glob:1,auto:0,goldF:1,divDisc:1,divX:2,evo:0,evoNeed:500,evoReady:0,deals:0,sinceEpic:0,muts:[],t0:Date.now(),last:Date.now(),taps:0,done:0,play:0,
 era:1,bio:0,bioTotal:0,tapM2:1,glob2:1,jobs:{f:5,m:3,d:2},autoBuy:1,shield:0,viruses:0,play2:0,done2:0,
 eng:0,engTotal:0,tapM3:1,glob3:1,play3:0,done3:0,preds:0,
 echoes:0,echoSpent:0,tree:{},extinctions:0,lifeTaps:0,lifeMuts:0,bestRun:0,runStart:Date.now()});
let S:any=fresh(),mode:any=1,boost={x:1,until:0},tab='e3';
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)S=Object.assign(fresh(),s)}catch(e){}

const $=(id:string):any=>document.getElementById(id);
const T=(e:Event):any=>e.target;
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(x){x=+x.toPrecision(12);if(x<1000)return x<10&&x%1?x.toFixed(1):Math.floor(x).toString();const e=Math.floor(Math.log10(x)/3);if(e<SUF.length){const v=x/10**(e*3);return(v<100?v.toFixed(2):v.toFixed(1))+SUF[e]}return x.toExponential(2).replace('+','')}
const lv=g=>S.lv[g.id]||0;
function mile(l){let m=1;if(l>=25)m*=2;if(l>=50)m*=2;if(l>=100)m*=3;if(l>=200)m*=4;if(l>=300)m*=2**Math.floor((l-200)/100);return m}
function nextMile(l){const t=[25,50,100,200];for(const x of t)if(l<x)return x;return Math.floor(l/100)*100+100}
const mileX=l=>{const n=nextMile(l);return n==25||n==50?2:n==100?3:n==200?4:2};
const has=k=>!!S.tree[k];
const echoM=()=>(1+.1*(S.echoes-S.echoSpent))*(has('fast')?2:1);
const gp=g=>g.p*lv(g)*mile(lv(g))*(S.gm[g.id]||1);
const sum=list=>list.reduce((a,g)=>a+gp(g),0);
const cellM=()=>Math.sqrt(S.cells);
const eraI=()=>S.era-1;
const moveM=()=>S.era>=2?.5+S.jobs.m/4:1;
const feedM=()=>S.jobs.f/5;
const colM=()=>Math.sqrt(S.cells/GOAL);
const bstX=()=>boost.x;
const nps=()=>sum(G1)*S.glob*cellM()*moveM()*echoM()*(S.era==1?bstX():1);
const bps=()=>S.era>=2?(S.cells/GOAL+sum(G2))*S.glob2*colM()*feedM()*echoM()*(S.era==2?bstX():1):0;
const colonyM=()=>1+Math.log10(1+bps())/8;
const eps=()=>S.era>=3?(1+sum(G3))*S.glob3*colonyM()*echoM()*bstX():0;
const tapVs=[()=>S.tapM*cellM()+nps()*.03,()=>S.tapM2*Math.log2(S.cells)+bps()*.03,()=>S.tapM3*10*colonyM()+eps()*.03];
const tapNow=()=>tapVs[eraI()]()*(boost.x>1?boost.x:1);
const incNow=()=>[nps,bps,eps][eraI()]();
const gmul=g=>g.cur=='nut'?S.glob*cellM()*moveM()*echoM():g.cur=='bio'?S.glob2*colM()*feedM()*echoM():S.glob3*colonyM()*echoM();
function costN(g,k){const b=g.c*1.15**lv(g);return b*(1.15**k-1)/.15}
function maxN(g,frac=1){const b=g.c*1.15**lv(g);return Math.max(0,Math.floor(Math.log(S[g.cur]*frac*.15/b+1)/Math.log(1.15)))}
const qty=g=>mode=='max'?Math.max(1,maxN(g)):mode=='next'?nextMile(lv(g))-lv(g):mode;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');
const divCost=()=>(S.div<10?300*8**S.div:1e8*3**(S.div-10))*S.divDisc;
const need=(c,have)=>have<c?`<small>need ${fmt(c-have)}</small>`:'';
const evoMul=()=>(S.era==1?4:4.5)*(has('quick')?.7:1);

function evoAdd(x){if(!S.evoReady){S.evo+=x;if(S.evo>=S.evoNeed){S.evo=S.evoNeed;S.evoReady=1}}}
function gainE(i,x){S[CUR[i]]+=x;S[TOT[i]]+=x;if(i==eraI())evoAdd(x)}
const gainNow=x=>gainE(eraI(),x);

/* icons */
const ICOL=[['#7cf2c4','#5fd4e8','#9be37c','#c88bff','#ffd166'],['#ff9bd2','#ffb86b','#9be37c','#6fd3ff','#ffd166'],['#ffb86b','#ff7a59','#6fd3ff','#ffffff','#ffd166']];
function icon(i,era){const c=ICOL[era-1][i];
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
 `<path d="M0 -13 L0 13 M0 -4 L-11 -11 M0 -4 L11 -11 M0 5 L-11 12 M0 5 L11 12" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><circle r="4" fill="${c}"/>`]];
 return `<svg width="34" height="34" viewBox="-17 -17 34 34">${A[era-1][i]}</svg>`}

/* shop */
const unlocked=(list,i)=>i===0||lv(list[i-1])>0||S[TOT[CUR.indexOf(list[i].cur)]]>=list[i].c*.5;
function rowsHTML(list,era){return list.map((g,i)=>{const u=unlocked(list,i);return `<div class="item ${u?'':'locked'}"><div class="ic">${icon(i,era)}</div>
 <div><h3>${u?g.n:'???'} <span class="lv" id="l_${g.id}"></span></h3><p id="p_${g.id}">${u?g.d:'Keep growing to discover'}</p><div class="ms"><i id="m_${g.id}"></i></div></div>
 <button class="buy" id="b_${g.id}" data-g="${ALL.indexOf(g)}"></button></div>`}).join('')}
const goalRow=(id,title,desc,col)=>`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle r="12" fill="${col}" opacity=".3"/><circle cx="-5" cy="-3" r="5" fill="${col}"/><circle cx="5" cy="-3" r="5" fill="${col}"/><circle cy="6" r="5" fill="${col}"/></svg></div>
 <div><h3>${title}</h3><p>${desc}</p></div><button class="buy" id="${id}"></button></div>`;
function shopHTML(){
 const modes=`<div class="buyrow">${[1,10,100,'next','max'].map(m=>`<button data-m="${m}" class="${m==mode?'on':''}">${m=='max'?'Max':m=='next'?'Next':'x'+m}</button>`).join('')}</div>`;
 const divide=`<div class="item divide"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle cx="-6" r="8" fill="#ff7a59"/><circle cx="6" r="8" fill="#ff9b7d"/></svg></div>
 <div><h3>Divide</h3><p>${S.era>=2?'More cells: more nutrients and Biomass':'Double your cells. Income x&radic;cells. Goal: 1,024 cells'}</p></div><button class="buy" id="b_div"></button></div>`;
 if(S.era==1)return modes+divide+rowsHTML(G1,1);
 const T3=S.era>=3?[['e3','Creature']]:[];
 const tabs=`<div class="tabs">${[...T3,['e2','Colony'],['e1','Amoeba']].map(t=>`<button data-t="${t[0]}" class="${tab==t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`;
 const auto=(what)=>`<div class="toggle"><span>Auto-buy ${what} (spends 10% at a time)</span><button id="ab" class="${S.autoBuy?'on':''}">${S.autoBuy?'On':'Off'}</button></div>`;
 if(tab=='e1')return tabs+modes+auto('amoeba parts')+divide+rowsHTML(G1,1);
 const J=[['f','Feeders'],['m','Movers'],['d','Defenders']];
 const jobs=`<div class="jobs"><h3>Cell jobs</h3>${J.map(j=>`<div class="job"><div><b>${j[1]}</b><p id="jd_${j[0]}"></p></div><span class="pct" id="jp_${j[0]}"></span><button data-j="${j[0]}" data-s="-1" aria-label="Less ${j[1]}">&minus;</button><button data-j="${j[0]}" data-s="1" aria-label="More ${j[1]}">+</button></div>`).join('')}</div>`;
 if(tab=='e2'||S.era==2)return tabs+modes+(S.era>=3?auto('colony parts'):'')+goalRow('b_goal2','Multicellularity','Become one organism. Completes the Colony era.','#ffd166')+jobs+rowsHTML(G2,2);
 return tabs+modes+goalRow('b_goal3','Brain','Evolve a brain. Completes the Creature era.','#ffb86b')+`<div class="toggle"><span>Colony boost: energy x${colonyM().toFixed(2)} (from Biomass/sec)</span></div>`+rowsHTML(G3,3);
}
let shopKey='';
function renderShop(){
 if(S.era==2&&tab=='e3')tab='e2';if(S.era==1)tab='e1';
 const k=[S.era,tab,mode,S.autoBuy,...ERAS.flatMap((l)=>l.map((g,i)=>unlocked(l,i)))].join();
 if(k!==shopKey){shopKey=k;$('shop').innerHTML=shopHTML()}
 for(const g of ALL){const b=$('b_'+g.id);if(!b)continue;const l=lv(g),have=S[g.cur],k=qty(g),c=costN(g,k);
  b.innerHTML=`${typeof mode=='string'?'x'+k+'<br>':''}${fmt(c)}${need(c,have)}`;b.disabled=have<c;fill(b,c,have);
  $('l_'+g.id).textContent=l?'Lv '+l:'';
  if(l)$('p_'+g.id).textContent=`${fmt(gp(g)*gmul(g))}/s · next x${mileX(l)} at ${nextMile(l)}`;
  const nm=nextMile(l),pm=l>=200?Math.floor(l/100)*100:[0,25,50,100].filter(x=>x<=l).pop();$('m_'+g.id).style.width=Math.min(100,(l-pm)/(nm-pm)*100)+'%'}
 const db=$('b_div');if(db){const dc=divCost();if(S.era==1&&S.cells>=GOAL){db.textContent='Evolve';db.disabled=false;fill(db,1,1)}else{db.innerHTML=`x${S.divX}<br>${fmt(dc)}${need(dc,S.nut)}`;db.disabled=S.nut<dc;fill(db,dc,S.nut)}}
 for(const [id,cur,G,d] of [['b_goal2','bio',GOAL2,'done2'],['b_goal3','eng',GOAL3,'done3']] as any[]){const gb=$(id);if(!gb)continue;
  if(S[d]){const ev=d=='done3'||S.era==2;gb.textContent=d=='done3'?'Extinct?':ev?'Evolve':'Done';gb.disabled=!ev;fill(gb,1,1)}else{gb.innerHTML=`${fmt(G)}${need(G,S[cur])}`;gb.disabled=S[cur]<G;fill(gb,G,S[cur])}}
 if($('jp_f')){for(const j of['f','m','d'])$('jp_'+j).textContent=S.jobs[j]*10+'%';
  $('jd_f').textContent=`Biomass x${feedM().toFixed(1)}`;$('jd_m').textContent=`Nutrients x${moveM().toFixed(2)}`;$('jd_d').textContent=`Viruses steal ${Math.round(virusLoss()*100)}%`}
}
const virusLoss=()=>.15*Math.max(0,1-S.jobs.d/3)*(S.shield||has('skin')?0:1);
function doDivide(){const c=divCost();if(S.nut<c)return false;S.nut-=c;S.div++;S.cells=Math.min(S.cells*S.divX,1e12);if(S.era==1&&S.cells>=GOAL&&!S.done){S.done=1;setTimeout(win,900)}return true}
$('shop').addEventListener('click',e=>{
 const m=T(e).closest('[data-m]');if(m){mode=isNaN(m.dataset.m)?m.dataset.m:+m.dataset.m;renderShop();return}
 const t=T(e).closest('[data-t]');if(t){tab=t.dataset.t;renderShop();return}
 if(T(e).closest('#ab')){S.autoBuy=S.autoBuy?0:1;renderShop();return}
 const j=T(e).closest('[data-j]');if(j){moveJob(j.dataset.j,+j.dataset.s);renderShop();hud();return}
 const b=T(e).closest('button.buy');if(!b||b.disabled)return;
 if(b.id==='b_div'){if(S.era==1&&S.cells>=GOAL){win();return}if(doDivide())burst('Cells x'+S.divX+'!')}
 else if(b.id==='b_goal2'){if(S.done2&&S.era==2){win2();return}if(S.bio>=GOAL2&&!S.done2){S.bio-=GOAL2;S.done2=1;burst('Multicellular!');setTimeout(win2,900)}}
 else if(b.id==='b_goal3'){if(S.done3){win3();return}if(S.eng>=GOAL3){S.eng-=GOAL3;S.done3=1;burst('A brain!');setTimeout(win3,900)}}
 else{const g=ALL[+b.dataset.g];const k=qty(g);const c=costN(g,k);if(S[g.cur]>=c){S[g.cur]-=c;S.lv[g.id]=lv(g)+k;if(g.cur=='eng')shopKey=''}}
 renderShop();hud()});
function moveJob(j,s){const J=S.jobs;if(s>0){const o=['f','m','d'].filter(x=>x!=j).sort((a,b)=>J[b]-J[a])[0];if(J[o]>0){J[o]--;J[j]++}}
 else if(J[j]>0){const o=j=='f'?'m':'f';J[j]--;J[o]++}}

/* stage */
const svg=$('svg'),stage=$('stage');let pulse=0,kids:any[]=[];
function blobPath(r,t,seed,n=14,sx=1,sy=1){let p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const rr=r*(1+.09*Math.sin(t*1.7+i*1.3+seed)+.06*Math.sin(t*2.9+i*2.1+seed*2));p.push([Math.cos(a)*rr*sx,Math.sin(a)*rr*sy])}
 let d='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=(i?'':`M${((p[n-1][0]+a[0])/2).toFixed(1)} ${((p[n-1][1]+a[1])/2).toFixed(1)}`)+`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`}return d+'Z'}
svg.innerHTML=`<defs><radialGradient id="cg" cx="40%" cy="35%"><stop offset="0" stop-color="#d9fff0"/><stop offset=".45" stop-color="#7cf2c4"/><stop offset="1" stop-color="#1fa588"/></radialGradient>
<radialGradient id="cg2" cx="40%" cy="35%"><stop offset="0" stop-color="#ffe3f1"/><stop offset=".5" stop-color="#ff9bd2"/><stop offset="1" stop-color="#b0437f"/></radialGradient>
<radialGradient id="cg3" cx="40%" cy="30%"><stop offset="0" stop-color="#ffe9cf"/><stop offset=".5" stop-color="#ffb86b"/><stop offset="1" stop-color="#c25a1c"/></radialGradient>
<radialGradient id="kg" cx="40%" cy="35%"><stop offset="0" stop-color="#bff7e3"/><stop offset="1" stop-color="#2bb393"/></radialGradient>
<filter id="glow"><feGaussianBlur stdDeviation="6"/></filter></defs>
<g id="motes"></g><g id="kids"></g><path id="halo" fill="#7cf2c4" opacity=".25" filter="url(#glow)"/><g id="clus"></g><g id="crit"></g><path id="body" fill="url(#cg)" stroke="#c9ffe9" stroke-width="2"/>
<circle id="nuc" r="16" fill="#1d7f6c" opacity=".85"/><circle id="nuc2" r="6" fill="#0d5446"/><g id="face"></g>`;
const motes=[...Array(26)].map(()=>({x:Math.random()*400-200,y:Math.random()*300-150,r:Math.random()*2+.6,v:Math.random()*.2+.05}));
$('motes').innerHTML=motes.map((m,i)=>`<circle id="mo${i}" r="${m.r}" fill="#9fe" opacity=".35"/>`).join('');
const HEX=[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047),Math.sin(i*1.047)]);
function frame(ts){const t=ts/1000;const base=46+Math.min(22,Math.log2(S.cells)*2.2);let r=base*(1+pulse*.12);pulse*=.85;
 const body=$('body'),halo=$('halo'),e3=S.era>=3;
 $('clus').innerHTML='';$('crit').innerHTML='';$('face').innerHTML='';
 if(e3){/* creature */const sw=Math.sin(t*2.2),L=lv(G3[2]),E=lv(G3[3]),M=lv(G3[0]),Nv=lv(G3[4]);const R0=48*(1+pulse*.08)+Math.min(14,Math.log2(1+lv(G3[1]))*2);
  body.setAttribute('d',blobPath(R0,t,0,16,1.45,.82));body.setAttribute('fill','url(#cg3)');body.setAttribute('stroke','#ffe0bf');
  halo.setAttribute('d',blobPath(R0*1.3,t,1,12,1.45,.9));halo.setAttribute('fill','#ffb86b');
  const tail=`<path d="M${-R0*1.35} 0 L${-R0*1.95} ${-22+sw*8} L${-R0*1.8} 0 L${-R0*1.95} ${22+sw*8} Z" fill="#ff9d4d" stroke="#ffe0bf" stroke-width="2"/>`;
  const fins=L?`<path d="M-10 ${-R0*.72} Q8 ${-R0*1.35-sw*6} 26 ${-R0*.7} Z" fill="#ff7a59" opacity=".9"/><path d="M-6 ${R0*.7} Q10 ${R0*1.2+sw*6} 24 ${R0*.66} Z" fill="#ff7a59" opacity=".9"/>`:'';
  const nerves=Nv?[...Array(5)].map((_,i)=>`<path d="M${-R0+i*R0*.45} ${-6+i%2*12} q8 -6 16 0" stroke="#fff" stroke-opacity="${.25+.25*Math.sin(t*6+i)}" stroke-width="2" fill="none"/>`).join(''):'';
  $('crit').innerHTML=tail+fins;
  const ex=R0*.85,ey=-R0*.25,es=E?7+Math.min(5,E/20):3;
  $('face').innerHTML=nerves+`<circle cx="${ex}" cy="${ey}" r="${es+3}" fill="#fff"/><circle cx="${ex+2}" cy="${ey}" r="${es}" fill="#1b1b2b"/><circle cx="${ex+4}" cy="${ey-3}" r="${es/3}" fill="#fff"/>`+
   (M?`<path d="M${R0*1.2} ${R0*.12} q-14 ${8+Math.abs(sw)*6} -26 0" stroke="#7a2a10" stroke-width="3" fill="none" stroke-linecap="round"/>`:'');
  $('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else{body.setAttribute('fill','url(#cg)');body.setAttribute('stroke','#c9ffe9');
  if(S.era==2){r*=.62;$('clus').innerHTML=HEX.map((h,i)=>`<path transform="translate(${(h[0]*r*1.55).toFixed(1)} ${(h[1]*r*1.45).toFixed(1)})" d="${blobPath(r*.92,t,i+2,12)}" fill="url(#cg2)" stroke="#ffd0ea" stroke-width="1.5"/>`).join('');halo.setAttribute('d',blobPath(r*2.9,t,1));halo.setAttribute('fill','#ff9bd2')}
  else{halo.setAttribute('d',blobPath(r*1.15,t,1));halo.setAttribute('fill','#7cf2c4')}
  body.setAttribute('d',blobPath(r,t,0));
  const k=S.era==2?.5:1,nx=Math.sin(t*.8)*6*k,ny=Math.cos(t*.6)*5*k;$('nuc').setAttribute('cx',nx);$('nuc').setAttribute('cy',ny);$('nuc2').setAttribute('cx',nx+3);$('nuc2').setAttribute('cy',ny-2);$('nuc').setAttribute('r',S.era==2?10:16);$('nuc2').setAttribute('r',6)}
 const nk=e3?Math.min(Math.floor(Math.log2(1+S.preds)*4)+6,24):Math.min(S.cells-1,48);while(kids.length<nk){const a=Math.random()*6.28;kids.push({a,d:base+30+Math.random()*90,s:(Math.random()-.5)*.25,sz:e3?3+Math.random()*4:8+Math.random()*8,ph:Math.random()*9})}
 kids.length=nk;$('kids').innerHTML=kids.map(k=>{k.a+=k.s*.016;const x=Math.cos(k.a)*k.d*1.3,y=Math.sin(k.a)*k.d*.62;return`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${blobPath(k.sz,t,k.ph,8)}" fill="${e3?'#9be37c':'url(#kg)'}" opacity=".85"/>`}).join('');
 motes.forEach((m,i)=>{m.y-=m.v;if(m.y<-150){m.y=150;m.x=Math.random()*400-200}const e=$('mo'+i);e.setAttribute('cx',m.x+Math.sin(t+i)*3);e.setAttribute('cy',m.y)});
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function popAt(x,y,txt,col?){const p=document.createElement('div');p.className='pop';p.textContent=txt;if(col)p.style.color=col;p.style.left=(x-20)+'px';p.style.top=(y-20)+'px';stage.appendChild(p);setTimeout(()=>p.remove(),900)}
stage.addEventListener('pointerdown',e=>{if(T(e).closest('#gold,#virus,#pred'))return;const b=stage.getBoundingClientRect();const v=tapNow();gainNow(v);S.taps++;S.lifeTaps++;pulse=1;popAt(e.clientX-b.left,e.clientY-b.top,'+'+fmt(v),ERA_COL[eraI()]);hud()});
function burst(txt){pulse=2.5;const b=stage.getBoundingClientRect();popAt(b.width/2,b.height/2-20,txt,'#ff9b7d')}
function rnd(a,b){return a+Math.random()*(b-a)}
const modalOn=()=>!!document.querySelector('.modal.on');
const place=(el,w,h)=>{const b=stage.getBoundingClientRect();el.style.left=rnd(20,b.width-w-20)+'px';el.style.top=rnd(10,b.height-h-10)+'px';el.style.display='block'};

/* golden cell */
const goldF=()=>S.goldF*(has('golden')?2:1);
let goldAt=Date.now()+rnd(45,90)*1000/goldF(),goldOn=0;
function goldTick(){const g=$('gold'),now=Date.now();
 if(!goldOn&&now>goldAt&&!modalOn()){goldOn=now;place(g,56,56)}
 if(goldOn&&now-goldOn>12000){goldOn=0;g.style.display='none';goldAt=now+rnd(60,120)*1000/goldF()}
 const bo=$('boost');if(boost.until>now){bo.style.display='block';bo.textContent=`x${boost.x} income · ${Math.ceil((boost.until-now)/1000)}s`}else{boost.x=1;bo.style.display='none'}}
$('gold').addEventListener('pointerdown',e=>{e.stopPropagation();const g=$('gold');g.style.display='none';goldOn=0;goldAt=Date.now()+rnd(60,120)*1000/goldF();
 const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,r=Math.random();
 if(r<.45){boost={x:7,until:Date.now()+30000};popAt(x,y,'x7 income!','#ffd166')}
 else if(r<.85){const v=Math.max(incNow()*90,tapNow()*60);gainNow(v);popAt(x,y,'+'+fmt(v),'#ffd166')}
 else{S.evo=S.evoNeed;S.evoReady=1;popAt(x,y,'Free mutation!','#ffd166')}hud()});

/* tap targets: virus (era 2) and predator (era 3) */
function spiky(col,core){return `<circle r="16" fill="${col}"/>${[...Array(10)].map((_,i)=>{const a=i*.628;return`<line x1="${Math.cos(a)*14}" y1="${Math.sin(a)*14}" x2="${Math.cos(a)*27}" y2="${Math.sin(a)*27}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><circle cx="${Math.cos(a)*27}" cy="${Math.sin(a)*27}" r="4" fill="${col}"/>`}).join('')}<circle r="8" fill="${core}"/>`}
$('virus').querySelector('g').innerHTML=spiky('#ff4d6d','#7a0f2a');
const predEl=document.createElement('div');predEl.id='pred';predEl.innerHTML=`<svg viewBox="-48 -30 96 60" width="96" height="60"><path d="M-44 0 Q-20 -26 22 -14 L44 -4 L30 0 L44 4 L22 14 Q-20 26 -44 0Z" fill="#7b3fe4" stroke="#d7c2ff" stroke-width="2"/><path d="M-44 0 L-58 -14 L-54 0 L-58 14Z" fill="#5a2bb0"/><circle cx="18" cy="-5" r="4" fill="#fff"/><circle cx="19" cy="-5" r="2" fill="#000"/><path d="M28 3 l4 3 l3 -3 l3 3" stroke="#fff" stroke-width="1.5" fill="none"/></svg><span></span>`;
stage.appendChild(predEl);
const TGT={virus:{el:$('virus'),era:2,hits:()=>8,life:15,gap:[75,120],first:[50,80]},pred:{el:predEl,era:3,hits:()=>has('instinct')?8:15,life:()=>10+(lv(G3[3])>0?5:0),gap:[90,140],first:[40,70]}} as any;
for(const k in TGT){const o=TGT[k];o.at=Date.now()+rnd(o.first[0],o.first[1])*1000;o.on=0;o.n=0;
 o.el.addEventListener('pointerdown',e=>{e.stopPropagation();const dmg=k=='pred'&&lv(G3[2])>=25?2:1;o.n+=dmg;o.el.querySelector('span').textContent=Math.max(0,o.hits()-o.n);pulse=.5;
  if(o.n>=o.hits())win_t(k,o,e);hud()})}
function win_t(k,o,e){o.on=0;o.el.style.display='none';o.at=Date.now()+rnd(o.gap[0],o.gap[1])*1000;const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 if(k=='virus'){S.viruses++;const r=bps()*45+tapVs[1]()*20;gainE(1,r);popAt(x,y,'Virus destroyed! +'+fmt(r),'#6fe39a')}
 else{S.preds++;const r=eps()*60+tapVs[2]()*20;gainE(2,r);if(!S.evoReady){S.evo=Math.min(S.evoNeed,S.evo+S.evoNeed*.1);if(S.evo>=S.evoNeed)S.evoReady=1}popAt(x,y,'Predator eaten! +'+fmt(r),'#6fe39a')}}
function tgtTick(){const now=Date.now();for(const k in TGT){const o=TGT[k];if(S.era!=o.era||(k=='virus'&&S.done2)){o.el.style.display='none';o.on=0;continue}
 if(!o.on&&now>o.at&&!modalOn()){o.on=now;o.n=0;place(o.el,k=='pred'?96:64,64);o.el.querySelector('span').textContent=o.hits()}
 const life=typeof o.life=='function'?o.life():o.life;
 if(o.on&&now-o.on>life*1000){o.on=0;o.el.style.display='none';o.at=now+rnd(o.gap[0],o.gap[1])*1000;const b=stage.getBoundingClientRect();
  if(k=='virus'){const loss=S.bio*virusLoss();S.bio-=loss;popAt(b.width/2,b.height/2,loss>0?'Virus stole '+fmt(loss)+'!':'Defenders blocked it!',loss>0?'#ff4d6d':'#6fe39a')}
  else popAt(b.width/2,b.height/2,'The predator swam away','#c8b5ff')}}}

/* mutations */
const gk=()=>GLOB[eraI()],tk=()=>TAPK[eraI()],incName=()=>S.era==1?'All income':S.era==2?'Biomass':'Energy';
const POOL:any[]=[
 {r:0,mk:()=>{const g=pickOwned();return{t:`Stronger ${g.n}`,d:`${g.n} +50%`,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*1.5}}},
 {r:0,mk:()=>{const k=tk();return{t:'Sticky membrane',d:'Tap power +100%',f:()=>S[k]*=2}}},
 {r:0,mk:()=>{const k=gk();return{t:'Faster metabolism',d:incName()+' +20%',f:()=>S[k]*=1.2}}},
 {r:1,mk:()=>{const g=pickOwned();return{t:`Twin ${g.n}`,d:`${g.n} x2`,f:()=>S.gm[g.id]=(S.gm[g.id]||1)*2}}},
 {r:1,mk:()=>{const k=tk();return{t:S.era>=3?'Sharp teeth':'Pseudopods',d:'Tap power x3',f:()=>S[k]*=3}}},
 {r:1,mk:()=>{const k=gk();return{t:'Efficient digestion',d:incName()+' +50%',f:()=>S[k]*=1.5}}},
 {r:1,mk:()=>({t:'Nutrient pump',d:'Amoeba nutrients x3',f:()=>S.glob*=3}),e:2},
 {r:1,mk:()=>({t:'Colony bloom',d:'Biomass x3',f:()=>S.glob2*=3}),e:3},
 {r:2,mk:()=>({t:'Reflex twitch',d:'Auto-taps 3 times a second',f:()=>S.auto+=3})},
 {r:2,mk:()=>({t:'Golden sense',d:'Golden cells appear twice as often',f:()=>S.goldF*=2})},
 {r:2,mk:()=>({t:'Easy split',d:'Divide costs 40% less',f:()=>S.divDisc*=.6})},
 {r:2,mk:()=>({t:'Immune memory',d:'Viruses can no longer steal Biomass',f:()=>S.shield=1}),e:2,once:'shield'},
 {r:2,mk:()=>({t:'Camouflage',d:'Energy +100%',f:()=>S.glob3*=2}),e:3},
 {r:3,mk:()=>{const k=gk();return{t:S.era>=3?'Apex predator':'Super cell',d:incName()+' x5',f:()=>S[k]*=5}}},
 {r:3,mk:()=>({t:'Hyper reflex',d:'Auto-taps 10 times a second',f:()=>S.auto+=10})},
 {r:4,mk:()=>({t:'Triple fission',d:'Divide triples cells instead of doubling',f:()=>S.divX=Math.max(S.divX,3)}),once:'divX'},
 {r:4,mk:()=>{const k=gk();return{t:['Apex organism','Hive mind','Warm blood'][eraI()],d:incName()+' x25',f:()=>S[k]*=25}}}
];
const usedOnce=p=>p.once=='divX'?S.divX>=3:p.once=='shield'?(S.shield||has('skin')):false;
function pickOwned(){const list=ERAS[eraI()];const o=list.filter(g=>lv(g)>0);return(o.length?o:[list[0]])[Math.floor(Math.random()*(o.length||1))]}
const weights=()=>R.map((r,i)=>has('lucky')&&i>=3?r.w*2:r.w);
function rollR(){if(S.sinceEpic>=40)return 3+(Math.random()<.2?1:0);const w=weights(),tot=w.reduce((a,b)=>a+b,0);let x=Math.random()*tot;for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return 0}
let hand:any[]=[];
function deal(){S.deals++;const n=has('card')?4:3;hand=[...Array(n)].map(()=>{let r=rollR();let opts=POOL.filter(p=>p.r===r&&!usedOnce(p)&&(!p.e||S.era>=p.e));if(!opts.length)opts=POOL.filter(p=>p.r===3);const p=opts[Math.floor(Math.random()*opts.length)];return{r:p.r,...p.mk()}});
 if(hand.some(h=>h.r>=3))S.sinceEpic=0;else S.sinceEpic++;
 $('cards').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
 $('cards').innerHTML=hand.map((h,i)=>`<button class="card" data-i="${i}" style="--c:${R[h.r].c}"><div class="r">${R[h.r].n}</div><b>${h.t}</b><span>${h.d}</span></button>`).join('');
 const w=weights(),tot=w.reduce((a,b)=>a+b,0);
 $('odds').textContent=`Odds: ${R.map((r,i)=>r.n+' '+Math.round(w[i]/tot*1000)/10+'%').join(' · ')} · Epic guaranteed in ${Math.max(0,40-S.sinceEpic)} deals`;
 $('mCards').classList.add('on')}
$('cards').addEventListener('click',e=>{const c=T(e).closest('.card');if(!c)return;const h=hand[+c.dataset.i];h.f();S.muts.push({t:h.t,d:h.d,r:h.r});S.lifeMuts++;
 S.evoReady=0;S.evo=0;S.evoNeed=Math.round(S.evoNeed*evoMul());$('mCards').classList.remove('on');pulse=2;shopKey='';renderShop();hud();save()});
$('mut').addEventListener('click',()=>{if(S.evoReady)deal()});

/* hud & loop */
function hud(){const i=eraI();
 $('nut').textContent=fmt(S[CUR[i]]);$('nut').style.color=ERA_COL[i];$('nps').textContent=fmt(incNow()+S.auto*tapNow());$('unit').textContent=UNIT[i];
 $('side').textContent=S.era==1?(S.echoes?`DNA Echoes ${S.echoes-S.echoSpent} (x${echoM().toFixed(1)} income)`:''):S.era==2?`Nutrients ${fmt(S.nut)} (+${fmt(nps())}/s)`:`Biomass ${fmt(S.bio)} (+${fmt(bps())}/s) · Nutrients ${fmt(S.nut)}`;
 $('cellc').textContent=fmt(S.cells);
 $('evobar').style.width=(S.evo/S.evoNeed*100)+'%';$('evolab').textContent=S.evoReady?'Mutation ready!':`Evolution ${fmt(S.evo)} / ${fmt(S.evoNeed)}`;
 $('mut').classList.toggle('ready',!!S.evoReady)}
function autoBuy(){
 if(has('autodiv')&&(S.era>=2||S.cells<GOAL))doDivide();
 if(S.era<2||!S.autoBuy)return;
 for(const list of ERAS.slice(0,S.era-1))for(const g of list){const k=maxN(g,.1);if(k>0){S[g.cur]-=costN(g,k);S.lv[g.id]=lv(g)+k}}}
let lastT=performance.now(),acc=0,acc2=0;
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-lastT)/1000);lastT=now;
 gainE(0,nps()*dt);if(S.era>=2)gainE(1,bps()*dt);if(S.era>=3)gainE(2,eps()*dt);gainNow(S.auto*tapNow()*dt);
 if(!S.done)S.play+=dt;else if(S.era==2&&!S.done2)S.play2+=dt;else if(S.era==3&&!S.done3)S.play3+=dt;
 goldTick();tgtTick();hud();acc+=dt;acc2+=dt;if(acc>.25){acc=0;renderShop()}if(acc2>1){acc2=0;autoBuy()}},100);
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(save,10000);addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);

/* modals */
function msg(html){$('msg').innerHTML=html;$('mMsg').classList.add('on')}
const close=()=>$('mMsg').classList.remove('on');
function toEra(n){S.era=n;S.evo=0;S.evoReady=0;S.evoNeed=n==2?200:300;tab='e'+n;shopKey='';kids=[];close();burst(ERA_NAME[n-1]+' era!');renderShop();hud();save()}
const echoGain=()=>S.done3?Math.floor(10*Math.sqrt(S.engTotal/GOAL3)):0;
const TREE=[
 {k:'head',n:'Head start',d:'Start every run with 4 cells',c:2},
 {k:'skin',n:'Thick skin',d:'Viruses never steal Biomass',c:2},
 {k:'fast',n:'Fast metabolism',d:'All income x2',c:3},
 {k:'golden',n:'Golden age',d:'Golden cells appear twice as often',c:3},
 {k:'instinct',n:'Hunter instinct',d:'Predators need 8 taps instead of 15',c:3},
 {k:'memory',n:'Long memory',d:'Offline income 100% (was 50%), up to 12 hours',c:4},
 {k:'card',n:'Extra card',d:'Choose from 4 mutation cards instead of 3',c:5},
 {k:'quick',n:'Quick evolution',d:'Each mutation needs 30% less to unlock the next',c:5},
 {k:'lucky',n:'Lucky genes',d:'Epic and Mythic cards twice as likely',c:6},
 {k:'autodiv',n:'Instinctive division',d:'Divide happens automatically when affordable',c:8}];
function treeHTML(){const free=S.echoes-S.echoSpent;return `<h2>DNA Echoes</h2><p>You have <b style="color:#ffd166">${free}</b> unspent Echoes. Each unspent Echo gives +10% to all income. Spending them unlocks permanent powers.</p>
 <div class="muts">${TREE.map(t=>`<div class="tnode"><div><b>${t.n}</b><br><span>${t.d}</span></div>${has(t.k)?'<em>Owned</em>':`<button class="btn sm" data-tree="${t.k}" ${free<t.c?'disabled':''}>${t.c} Echo${t.c>1?'es':''}</button>`}</div>`).join('')}</div>
 <div style="margin-top:14px"><button class="btn" data-a="close">Back</button></div>`}
function extinct(){const g=echoGain();const keep:any={};for(const k of META)keep[k]=S[k];
 const run=(Date.now()-S.runStart)/1000;keep.bestRun=keep.bestRun?Math.min(keep.bestRun,run):run;keep.echoes+=g;keep.extinctions++;keep.runStart=Date.now();
 S=Object.assign(fresh(),keep);if(has('head'))S.cells=4;S.evoNeed=Math.round(500*(has('quick')?.7:1));
 boost={x:1,until:0};kids=[];shopKey='';tab='e1';save();renderShop();hud();
 msg(`<h2>Extinction</h2><p>Your species is gone, but its DNA echoes on. You gained <b style="color:#ffd166">${g}</b> DNA Echoes.</p><p>Spend them now, or keep them for +10% income each.</p><button class="btn" data-a="tree">Open Echo tree</button>`)}
$('mMsg').addEventListener('click',e=>{const tn=T(e).closest('[data-tree]');if(tn){const t=TREE.find(x=>x.k==tn.dataset.tree);if(t&&S.echoes-S.echoSpent>=t.c&&!has(t.k)){S.echoSpent+=t.c;S.tree[t.k]=1;if(t.k=='head'&&S.cells<4&&S.era==1)S.cells=4;save();msg(treeHTML());hud()}return}
 const a=T(e).dataset.a;if(!a)return;
 if(a=='close')close();
 if(a=='era2')toEra(2);
 if(a=='era3')toEra(3);
 if(a=='tree')msg(treeHTML());
 if(a=='extinct'){if(T(e).dataset.sure)extinct();else{T(e).dataset.sure=1;T(e).textContent='Tap again to go extinct'}}
 if(a=='reset'){if(T(e).dataset.sure){try{localStorage.removeItem(KEY)}catch(x){}S=fresh();kids=[];shopKey='';boost={x:1,until:0};close();renderShop();hud()}else{T(e).dataset.sure=1;T(e).textContent='Tap again to wipe everything'}}});
const tm=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.floor(s/60)}m ${Math.floor(s%60)}s`;
function win(){save();msg(`<h2>Era 1 complete</h2><p>Your amoeba became a colony of ${fmt(S.cells)} cells.</p>
 <div class="stats"><div>Time played<b>${tm(S.play)}</b></div><div>Taps<b>${fmt(S.taps)}</b></div><div>Mutations<b>${S.muts.length}</b></div><div>Nutrients earned<b>${fmt(S.total)}</b></div></div>
 <button class="btn" data-a="era2">Evolve: Colony era</button>`)}
function win2(){save();msg(`<h2>Era 2 complete</h2><p>Your colony became a true multicellular organism.</p>
 <div class="stats"><div>Era 2 time<b>${tm(S.play2)}</b></div><div>Total time<b>${tm(S.play+S.play2)}</b></div><div>Viruses destroyed<b>${S.viruses}</b></div><div>Mutations<b>${S.muts.length}</b></div></div>
 <button class="btn" data-a="era3">Evolve: Creature era</button>`)}
function win3(){save();msg(`<h2>Era 3 complete</h2><p>Your creature grew a brain. That's the end of this build. Go extinct to earn DNA Echoes and evolve again, faster and stronger. More energy before you go means more Echoes.</p>
 <div class="stats"><div>Era 3 time<b>${tm(S.play3)}</b></div><div>Run time<b>${tm(S.play+S.play2+S.play3)}</b></div><div>Predators eaten<b>${S.preds}</b></div><div>Echoes if extinct now<b style="color:#ffd166">+${echoGain()}</b></div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">Keep growing</button><button class="btn" data-a="extinct">Go extinct</button></div>`)}
$('menuBtn').addEventListener('click',()=>msg(`<h2>Your organism</h2>
 <div class="stats"><div>Era<b>${ERA_NAME[eraI()]}</b></div><div>Run time<b>${tm(S.play+S.play2+S.play3)}</b></div><div>Extinctions<b>${S.extinctions}</b></div><div>DNA Echoes<b>${S.echoes-S.echoSpent} free / ${S.echoes}</b></div></div>
 <p style="text-align:left;margin-bottom:4px">Mutations this run (${S.muts.length})</p><div class="muts">${S.muts.map(m=>`<div><b style="color:${R[m.r].c}">${m.t}</b> · ${m.d}</div>`).join('')||'<div>None yet</div>'}</div>
 <p class="odds">Prototype v0.5 · progress saves on this device</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${S.echoes||S.done3?'<button class="btn ghost" data-a="tree">Echo tree</button>':''}${S.done3?`<button class="btn ghost" data-a="extinct">Go extinct (+${echoGain()})</button>`:''}<button class="btn ghost" data-a="reset">Restart</button><button class="btn" data-a="close">Back</button></div>`));

/* offline */
{const away=(Date.now()-S.last)/1000;if(S.total>0&&away>60){const rate=has('memory')?1:.5,sec=Math.min(away,(has('memory')?12:8)*3600);const v=nps()*sec*rate,vb=bps()*sec*rate,ve=eps()*sec*rate;
 if(v>0||vb>0||ve>0){gainE(0,v);if(vb)gainE(1,vb);if(ve)gainE(2,ve);
 msg(`<h2>Welcome back</h2><p>While you were away for ${tm(away)}, your ${ERA_NAME[eraI()].toLowerCase()} gathered</p><div class="big" style="margin:8px 0 4px">+${fmt(v)} nutrients</div>${vb?`<div class="big" style="color:#ff9bd2;margin-bottom:4px">+${fmt(vb)} biomass</div>`:''}${ve?`<div class="big" style="color:#ffb86b;margin-bottom:4px">+${fmt(ve)} energy</div>`:''}<div style="height:14px"></div><button class="btn" data-a="close">Collect</button>`)}}}
renderShop();hud();
if(S.era==1&&S.cells>=GOAL&&!modalOn())setTimeout(win,600);
