import './style.css';
import * as C from './core';
const {G1,G2,G3,G4,G5,ERAS,ALL,R,EP,CUR,ERA_NAME,ERA_COL,UNIT,fmt,lv,nextMile,mileX,has}=C;

const KEY='mutate_save_v1';
let mode:any=1,tab='e3';
try{C.load(JSON.parse(localStorage.getItem(KEY)))}catch(e){C.load(null)}
const S=()=>C.S;

const $=(id:string):any=>document.getElementById(id);
const T=(e:Event):any=>e.target;
const qty=g=>mode=='max'?Math.max(1,C.maxN(g)):mode=='next'?nextMile(lv(g))-lv(g):mode;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');
const need=(c,have)=>have<c?`<small>need ${fmt(c-have)}</small>`:'';
const tm=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:s>=60?`${Math.floor(s/60)}m ${Math.floor(s%60)}s`:`${Math.ceil(s)}s`;
const x2=v=>'x'+(v>=100?fmt(v):v.toFixed(2));

/* icons */
const ICOL=[['#7cf2c4','#5fd4e8','#9be37c','#c88bff','#ffd166'],['#ff9bd2','#ffb86b','#9be37c','#6fd3ff','#ffd166'],['#ffb86b','#ff7a59','#6fd3ff','#ffffff','#ffd166'],['#8fd16a','#d9a066','#6fd3ff','#ff7a59','#ffd166'],['#ffcf6b','#ff9b5a','#e8e0c8','#c88bff','#9fb4c8']];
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
 `<path d="M0 -12 l3 8 h8 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 h8z" fill="#ffcf6b"/>`];

/* shop */
function rowsHTML(list,era){return list.map((g,i)=>{const u=C.unlockedFor(list,i);return `<div class="item ${u?'':'locked'}"><div class="ic">${icon(i,era)}</div>
 <div><h3>${u?g.n:'???'} <span class="lv" id="l_${g.id}"></span></h3><p id="p_${g.id}">${u?g.d:'Keep growing to discover'}</p><div class="ms"><i id="m_${g.id}"></i></div></div>
 <button class="buy" id="b_${g.id}" data-g="${ALL.indexOf(g)}"></button></div>`}).join('')}
const goalRow=(id,title,desc,col)=>`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle r="12" fill="${col}" opacity=".3"/><circle cx="-5" cy="-3" r="5" fill="${col}"/><circle cx="5" cy="-3" r="5" fill="${col}"/><circle cy="6" r="5" fill="${col}"/></svg></div>
 <div><h3>${title}</h3><p>${desc}</p></div><button class="buy" id="${id}"></button></div>`;
const presRow=i=>`<div class="item pres"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34">${EPI[i]}</svg></div>
 <div><h3>${EP[i].n} <span class="lv" id="pp_${i}"></span> <button class="info" data-info="${i}" aria-label="About ${EP[i].n}">?</button></h3><p id="pd_${i}"></p></div><button class="buy" id="b_pres${i}" data-p="${i}"></button></div>`;
const connRow=i=>`<div class="conn" id="conn_${i}"></div>`;
const tapBox=()=>`<div class="tapbox"><h3>Tap upgrades <span id="tapinfo"></span></h3><div class="tapgrid">${C.TU.map((u,j)=>`<button class="tb" id="tb_${j}" data-tu="${j}"><b>${u.n}</b><span id="td_${j}"></span><em id="tc_${j}"></em></button>`).join('')}</div></div>`;
const TABN=['Amoeba','Colony','Creature','Species','Tribe'];
function shopHTML(){const s=S(),cur=s.era;
 const modes=`<div class="buyrow">${[1,10,100,'next','max'].map(m=>`<button data-m="${m}" class="${m==mode?'on':''}">${m=='max'?'Max':m=='next'?'Next':'x'+m}</button>`).join('')}</div>`;
 const divide=`<div class="item divide"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><circle cx="-6" r="8" fill="#ff7a59"/><circle cx="6" r="8" fill="#ff9b7d"/></svg></div>
 <div><h3>Divide</h3><p>${s.era>=2?'More cells: more nutrients and Biomass':'Double your cells. Income x&radic;cells. Goal: 1,024 cells'}</p></div><button class="buy" id="b_div"></button></div>`;
 const pres=i=>s.era>i&&s.run[i]>=EP[i].base*.3?presRow(i):'';
 const tb=n=>n==cur?tapBox():'';
 if(s.era==1)return modes+connRow(0)+divide+pres(0)+tapBox()+rowsHTML(G1,1);
 const tabs=`<div class="tabs">${[...Array(cur)].map((_,k)=>cur-k).map(n=>`<button data-t="e${n}" class="${tab=='e'+n?'on':''}">${TABN[n-1]}</button>`).join('')}</div>`;
 const auto=(n,what)=>n<cur?`<div class="toggle"><span>Auto-buy ${what} (spends 10% at a time)</span><button id="ab" class="${s.autoBuy?'on':''}">${s.autoBuy?'On':'Off'}</button></div>`:'';
 const head=n=>tabs+modes+connRow(n-1)+auto(n,['amoeba parts','colony parts','organs','species traits'][n-1]);
 if(tab=='e1')return head(1)+divide+pres(0)+rowsHTML(G1,1);
 if(tab=='e2'){const J=[['f','Feeders'],['m','Movers'],['d','Defenders']];
  const jobs=`<div class="jobs"><h3>Cell jobs</h3>${J.map(j=>`<div class="job"><div><b>${j[1]}</b><p id="jd_${j[0]}"></p></div><span class="pct" id="jp_${j[0]}"></span><button data-j="${j[0]}" data-s="-1" aria-label="Less ${j[1]}">&minus;</button><button data-j="${j[0]}" data-s="1" aria-label="More ${j[1]}">+</button></div>`).join('')}</div>`;
  return head(2)+goalRow('b_goal2','Multicellularity','Become one organism. Completes the Colony era.','#ffd166')+pres(1)+tb(2)+jobs+rowsHTML(G2,2)}
 if(tab=='e3')return head(3)+goalRow('b_goal3','Brain','Evolve a brain. Completes the Creature era.','#ffb86b')+pres(2)+tb(3)+rowsHTML(G3,3);
 if(tab=='e4'){const bi=`<div class="jobs biomes"><h3>Biomes <span class="lv">${s.biome}/5 populated · Population ${x2(C.biomeM())}</span></h3>${C.BIOMES.map((b,k)=>`<span class="biome ${k<s.biome?'done':k==s.biome?'next':''}">${k<=s.biome?b.n:'???'}</span>`).join('')}</div>`;
  const settle=s.biome<5?`<div class="item goal"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M-14 10 L-4 -8 L2 2 L7 -4 L14 10Z" fill="#8fd16a"/><circle cx="8" cy="-10" r="3" fill="#ffd166"/></svg></div><div><h3>${C.BIOMES[s.biome].n}</h3><p>${C.BIOMES[s.biome].d}. Populate it: Population x1.5, Energy +50%.${s.biome==4?' Completes the era.':''}</p></div><button class="buy" id="b_biome"></button></div>`
   :goalRow('b_goal4','All 5 biomes','Your species lives everywhere.','#8fd16a');
  return head(4)+settle+bi+pres(3)+tb(4)+rowsHTML(G4,4)}
 const rit=`<div class="item goal ritual"><div class="ic"><svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M0 -14 q8 10 4 18 q6 -4 4 -10 q8 10 0 18 h-16 q-8 -10 2 -20 q0 8 4 8 q-6 -6 2 -14z" fill="#ff9b5a"/></svg></div><div><h3>Luck ritual</h3><p id="ritd">Dance around the fire. Roll for a blessing.</p></div><button class="buy" id="b_rit"></button></div>`;
 const tech=`<div class="jobs techs"><h3>Discoveries</h3>${C.TECH.map((t,k)=>{const own=C.techHas(t.k),u=C.techUnlocked(k);return `<div class="tech ${own?'done':''}"><div><b>${u||own?t.n:'???'}</b><p>${u||own?t.d:'Discover the one before'}</p></div>${own?'<em>Known</em>':`<button class="buy sm" id="tc_${t.k}" data-tech="${t.k}" ${u?'':'disabled'}></button>`}</div>`}).join('')}</div>`;
 return head(5)+rit+tech+pres(4)+tb(5)+rowsHTML(G5,5);
}
let shopKey='';
function connText(i){const s=S(),c=C.conn,p=v=>v>1.005;const parts=[];
 if(i==0){if(p(c.reefToNut()))parts.push(`Coral reef ${x2(c.reefToNut())}`);if(p(c.mouthToNut()))parts.push(`Mouth ${x2(c.mouthToNut())}`);if(s.era>=2)parts.push(`Movers ${x2(C.moveM())}`)}
 if(i==1){parts.push(`Nutrient flow ${x2(c.nutToBio())}`);parts.push(`Cells ${x2(C.colM())}`);if(p(c.stomToBio()))parts.push(`Stomach ${x2(c.stomToBio())}`)}
 if(i==0&&p(c.techToNut()))parts.push(`Fire ${x2(c.techToNut())}`);
 if(i==2){parts.push(`Biomass flow ${x2(c.bioToEng())}`);if(p(c.biomeToEng()))parts.push(`Biomes ${x2(c.biomeToEng())}`)}
 if(i==3)parts.push(`Energy flow ${x2(c.engToPop())}`);
 if(i==4){parts.push(`Population flow ${x2(c.popToKno())}`);if(C.techK()>1)parts.push(`Discoveries ${x2(C.techK())}`)}
 if(s.pts[i])parts.push(`${EP[i].p} ${x2(C.ptsM(i))}`);
 if(C.echoM()>1.005)parts.push(`Echoes ${x2(C.echoM())}`);
 return parts.length?'Boosted by: '+parts.join(' · '):''}
const goodTime=i=>{const g=C.ptsGain(i);return g>=1&&(1+EP[i].per*(S().pts[i]+g))/C.ptsM(i)>=1.5};
function renderShop(){const s=S();
 if(+tab.slice(1)>s.era)tab='e'+s.era;if(s.era==1)tab='e1';
 const k=[s.era,tab,mode,s.autoBuy,s.biome,Object.keys(s.tech||{}).length,...ERAS.flatMap(l=>l.map((g,i)=>C.unlockedFor(l,i))),...[0,1,2,3,4].map(i=>s.era>i&&s.run[i]>=EP[i].base*.3)].join();
 if(k!==shopKey){shopKey=k;$('shop').innerHTML=shopHTML()}
 for(const g of ALL){const b=$('b_'+g.id);if(!b)continue;const l=lv(g),have=s[g.cur],k=qty(g),c=C.costN(g,k);
  b.innerHTML=`${typeof mode=='string'?'x'+k+'<br>':''}${fmt(c)}${need(c,have)}`;b.disabled=have<c;fill(b,c,have);
  $('l_'+g.id).textContent=l?'Lv '+l:'';
  if(l)$('p_'+g.id).textContent=`${fmt(C.gp(g)*C.gmul(g))}/s · next x${mileX(l)} at ${nextMile(l)}`;
  const nm=nextMile(l),pm=l>=200?Math.floor(l/100)*100:[0,25,50,100].filter(x=>x<=l).pop();$('m_'+g.id).style.width=Math.min(100,(l-pm)/(nm-pm)*100)+'%'}
 const db=$('b_div');if(db){const dc=C.divCost();if(s.era==1&&s.cells>=C.GOAL){db.textContent='Evolve';db.disabled=false;fill(db,1,1)}else{db.innerHTML=`x${s.divX}<br>${fmt(dc)}${need(dc,s.nut)}`;db.disabled=s.nut<dc;fill(db,dc,s.nut)}}
 for(const [id,cur,G,d] of [['b_goal2','bio',C.GOALS.g2,'done2'],['b_goal3','eng',C.GOALS.g3,'done3']] as any[]){const gb=$(id);if(!gb)continue;
  if(s[d]){const ev=(d=='done2'&&s.era==2)||(d=='done3'&&s.era==3);gb.textContent=ev?'Evolve':'Done';gb.disabled=!ev;fill(gb,1,1)}else{gb.innerHTML=`${fmt(G)}${need(G,s[cur])}`;gb.disabled=s[cur]<G;fill(gb,G,s[cur])}}
 const bb=$('b_biome');if(bb){const c=C.biomeCost();bb.innerHTML=`${fmt(c)}${need(c,s.pop)}`;bb.disabled=s.pop<c;fill(bb,c,s.pop)}
 const g4=$('b_goal4');if(g4){g4.textContent=s.era==4?'Evolve':'Done';g4.disabled=s.era!=4;fill(g4,1,1)}
 for(const t of C.TECH){const b=$('tc_'+t.k);if(!b)continue;b.innerHTML=s.done5&&t.k=='agri'?'Evolve':`${fmt(t.c)}${need(t.c,s.kno)}`;if(!b.hasAttribute('data-lock')){b.disabled=!C.techUnlocked(C.TECH.indexOf(t))||s.kno<t.c;fill(b,t.c,s.kno)}}
 const rb=$('b_rit');if(rb){const l=C.ritualLeft();rb.innerHTML=l>0?`${tm(l)}<small>recharging</small>`:'Roll!';rb.disabled=l>0;fill(rb,1,l>0?1-l/C.ritualCD():1)}
 for(let i=0;i<5;i++){const pb=$('b_pres'+i);if(!pb)continue;const g=C.ptsGain(i);
  $('pp_'+i).textContent=s.pts[i]?`${fmt(s.pts[i])} ${EP[i].p}`:'';
  $('pd_'+i).textContent=g>=1?`Reset ${UNIT[i]} and ${['amoeba parts','colony parts','organs','species traits','tribe skills'][i]} for +${fmt(g)} ${EP[i].p}. ${UNIT[i][0].toUpperCase()+UNIT[i].slice(1)} ${x2(C.ptsM(i))} → ${x2(1+EP[i].per*(s.pts[i]+g))}`:`Earn ${fmt(EP[i].base)} ${UNIT[i]} this round for the first ${EP[i].p.slice(0,-1)}.`;
  if(!pb.dataset.sure){pb.innerHTML=g>=1?`+${fmt(g)}<small>${EP[i].p}</small>`:`${fmt(s.run[i])}<small>of ${fmt(EP[i].base)}</small>`}
  pb.disabled=g<1;fill(pb,EP[i].base,g>=1?EP[i].base:s.run[i])}
 for(let i=0;i<5;i++){const c=$('conn_'+i);if(c)c.textContent=connText(i)}
 if($('tb_0')){const i=C.eraI();for(let j=0;j<3;j++){const u=C.TU[j],l=s[u.k][i],c=u.c(i,l),b=$('tb_'+j);$('td_'+j).textContent=l>=u.max?'Maxed':u.d(l);$('tc_'+j).textContent=l>=u.max?'':fmt(c);b.disabled=l>=u.max||s[CUR[i]]<c;fill(b,c,s[CUR[i]])}
  $('tapinfo').textContent=`· ${x2(C.tapPow(i))} · ${Math.round(C.critChance(i)*100)}% crit x${C.critMul(i)}`}
 for(let i=0;i<5;i++){const pb=$('b_pres'+i);if(pb)pb.closest('.item').classList.toggle('good',goodTime(i))}
 if($('jp_f')){for(const j of['f','m','d'])$('jp_'+j).textContent=s.jobs[j]*10+'%';
  $('jd_f').textContent=`Biomass x${C.feedM().toFixed(1)}`;$('jd_m').textContent=`Nutrients x${C.moveM().toFixed(2)}`;$('jd_d').textContent=`Viruses steal ${Math.round(C.virusLoss()*100)}%`}
}
$('shop').addEventListener('click',e=>{const s=S();
 const m=T(e).closest('[data-m]');if(m){mode=isNaN(m.dataset.m)?m.dataset.m:+m.dataset.m;renderShop();return}
 const t=T(e).closest('[data-t]');if(t){tab=t.dataset.t;renderShop();return}
 if(T(e).closest('#ab')){s.autoBuy=s.autoBuy?0:1;renderShop();return}
 const inf=T(e).closest('[data-info]');if(inf){presInfo(+inf.dataset.info);return}
 const tu=T(e).closest('[data-tu]');if(tu){if(C.buyTap(+tu.dataset.tu)){pulse=.6;renderShop();hud()}return}
 const j=T(e).closest('[data-j]');if(j){C.moveJob(j.dataset.j,+j.dataset.s);renderShop();hud();return}
 const b=T(e).closest('button.buy');if(!b||b.disabled)return;
 if(b.id=='b_biome'){if(C.settle()){burst(s.biome>=5?'Everywhere!':C.BIOMES[s.biome-1].n+'!');kids=[];if(s.done4)setTimeout(win4,900)}renderShop();hud();return}
 if(b.id=='b_goal4'){win4();return}
 if(b.id=='b_rit'){const r=C.ritual();if(r){const col=['#6fe39a','#5fb8ff','#c88bff','#ffd166'][r.k];burst(r.n+'!');$('ritd').innerHTML=`<b style="color:${col}">${r.n}</b>: ${r.d}`}renderShop();hud();return}
 if(b.dataset.tech){if(s.done5&&b.dataset.tech=='agri'){win5();return}if(C.buyTech(b.dataset.tech)){const t=C.TECH.find(x=>x.k==b.dataset.tech);burst(t.n+'!');if(s.done5)setTimeout(win5,900)}shopKey='';renderShop();hud();return}
 if(b.dataset.p!=null){const i=+b.dataset.p;if(!b.dataset.sure){b.dataset.sure=1;b.innerHTML='Tap again<small>to reset</small>';setTimeout(()=>{delete b.dataset.sure},3000);return}
  delete b.dataset.sure;const g=C.prestige(i);if(g){kids=[];burst(`+${fmt(g)} ${EP[i].p}!`);shopKey='';save()}}
 else if(b.id==='b_div'){if(s.era==1&&s.cells>=C.GOAL){win();return}if(C.divide()){burst('Cells x'+s.divX+'!');if(s.era==1&&s.cells>=C.GOAL)setTimeout(win,900)}}
 else if(b.id==='b_goal2'){if(s.done2&&s.era==2){win2();return}if(C.goal2()){burst('Multicellular!');setTimeout(win2,900)}}
 else if(b.id==='b_goal3'){if(s.done3){win3();return}if(C.goal3()){burst('A brain!');setTimeout(win3,900)}}
 else{const g=ALL[+b.dataset.g];if(C.buy(g,qty(g))&&g.cur!='nut'&&g.cur!='bio')shopKey=''}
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
<radialGradient id="kg" cx="40%" cy="35%"><stop offset="0" stop-color="#bff7e3"/><stop offset="1" stop-color="#2bb393"/></radialGradient>
<filter id="glow"><feGaussianBlur stdDeviation="6"/></filter></defs>
<g id="motes"></g><g id="kids"></g><path id="halo" fill="#7cf2c4" opacity=".25" filter="url(#glow)"/><g id="clus"></g><g id="crit"></g><path id="body" fill="url(#cg)" stroke="#c9ffe9" stroke-width="2"/>
<circle id="nuc" r="16" fill="#1d7f6c" opacity=".85"/><circle id="nuc2" r="6" fill="#0d5446"/><g id="face"></g>`;
const motes=[...Array(26)].map(()=>({x:Math.random()*400-200,y:Math.random()*300-150,r:Math.random()*2+.6,v:Math.random()*.2+.05}));
$('motes').innerHTML=motes.map((m,i)=>`<circle id="mo${i}" r="${m.r}" fill="#9fe" opacity=".35"/>`).join('');
const HEX=[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047),Math.sin(i*1.047)]);
const linCol=()=>C.LINEAGES.find(l=>l.k==S().lineage)?.col;
function frame(ts){const s=S(),t=ts/1000;const base=46+Math.min(22,Math.log2(s.cells)*2.2);let r=base*(1+pulse*.12);pulse*=.85;
 const body=$('body'),halo=$('halo'),e3=s.era==3||s.era==4,e5=s.era>=5,lc=linCol();
 $('clus').innerHTML='';$('crit').innerHTML='';$('face').innerHTML='';
 if(e3){const sw=Math.sin(t*2.2),L=lv(G3[2]),E=lv(G3[3]),M=lv(G3[0]),Nv=lv(G3[4]);const R0=48*(1+pulse*.08)+Math.min(14,Math.log2(1+lv(G3[1]))*2);
  const e4=s.era==4;body.setAttribute('d',blobPath(R0*(e4?.8:1),t,0,16,1.45,.82));body.setAttribute('fill',e4?'url(#cg4)':'url(#cg3)');body.setAttribute('stroke',e4?'#e2ffd0':'#ffe0bf');
  halo.setAttribute('d',blobPath(R0*(e4?1.6+s.biome*.15:1.3),t,1,12,1.45,.9));halo.setAttribute('fill',lc||(e4?'#8fd16a':'#ffb86b'));
  const tail=`<path d="M${-R0*1.35} 0 L${-R0*1.95} ${-22+sw*8} L${-R0*1.8} 0 L${-R0*1.95} ${22+sw*8} Z" fill="#ff9d4d" stroke="#ffe0bf" stroke-width="2"/>`;
  const fins=L?`<path d="M-10 ${-R0*.72} Q8 ${-R0*1.35-sw*6} 26 ${-R0*.7} Z" fill="#ff7a59" opacity=".9"/><path d="M-6 ${R0*.7} Q10 ${R0*1.2+sw*6} 24 ${R0*.66} Z" fill="#ff7a59" opacity=".9"/>`:'';
  const nerves=Nv?[...Array(5)].map((_,i)=>`<path d="M${-R0+i*R0*.45} ${-6+i%2*12} q8 -6 16 0" stroke="#fff" stroke-opacity="${.25+.25*Math.sin(t*6+i)}" stroke-width="2" fill="none"/>`).join(''):'';
  $('crit').innerHTML=tail+fins;
  const ex=R0*.85,ey=-R0*.25,es=E?7+Math.min(5,E/20):3;
  $('face').innerHTML=nerves+`<circle cx="${ex}" cy="${ey}" r="${es+3}" fill="#fff"/><circle cx="${ex+2}" cy="${ey}" r="${es}" fill="#1b1b2b"/><circle cx="${ex+4}" cy="${ey-3}" r="${es/3}" fill="#fff"/>`+
   (M?`<path d="M${R0*1.2} ${R0*.12} q-14 ${8+Math.abs(sw)*6} -26 0" stroke="#7a2a10" stroke-width="3" fill="none" stroke-linecap="round"/>`:'');
  $('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else if(e5){const f=1+pulse*.1,fl=(k,a)=>{let d='';for(let i=0;i<=12;i++){const y=-i/12,w=(1-i/12)*(1+.2*Math.sin(t*9+i+k))*26*a;d+=(i?'L':'M')+(w*(Math.sin(i*.7+t*6+k)*.25+1)).toFixed(1)+' '+(y*80*a*f).toFixed(1)}for(let i=12;i>=0;i--){const y=-i/12,w=(1-i/12)*(1+.2*Math.sin(t*8+i*1.3+k))*26*a;d+='L'+(-w).toFixed(1)+' '+(y*80*a*f).toFixed(1)}return d+'Z'};
  body.setAttribute('d',fl(0,1));body.setAttribute('fill','url(#cg5)');body.setAttribute('stroke','#fff1c2');
  halo.setAttribute('d',blobPath(70+Math.sin(t*7)*4,t,1,12,1.3,.8));halo.setAttribute('fill',lc||'#ff9b5a');
  $('clus').innerHTML=`<g transform="translate(0 14)"><rect x="-34" y="-4" width="68" height="9" rx="4" fill="#7a4a2a" transform="rotate(12)"/><rect x="-34" y="-4" width="68" height="9" rx="4" fill="#8a5a32" transform="rotate(-12)"/></g>`;
  $('crit').innerHTML=`<path d="${fl(2,.55)}" fill="#fff3b0" opacity=".9"/>`;
  $('nuc').setAttribute('r',0);$('nuc2').setAttribute('r',0)}
 else{body.setAttribute('fill','url(#cg)');body.setAttribute('stroke','#c9ffe9');
  if(s.era==2){r*=.62;$('clus').innerHTML=HEX.map((h,i)=>`<path transform="translate(${(h[0]*r*1.55).toFixed(1)} ${(h[1]*r*1.45).toFixed(1)})" d="${blobPath(r*.92,t,i+2,12)}" fill="url(#cg2)" stroke="#ffd0ea" stroke-width="1.5"/>`).join('');halo.setAttribute('d',blobPath(r*2.9,t,1));halo.setAttribute('fill',lc||'#ff9bd2')}
  else{halo.setAttribute('d',blobPath(r*1.15,t,1));halo.setAttribute('fill',lc||'#7cf2c4')}
  body.setAttribute('d',blobPath(r,t,0));
  const k=s.era==2?.5:1,nx=Math.sin(t*.8)*6*k,ny=Math.cos(t*.6)*5*k;$('nuc').setAttribute('cx',nx);$('nuc').setAttribute('cy',ny);$('nuc2').setAttribute('cx',nx+3);$('nuc2').setAttribute('cy',ny-2);$('nuc').setAttribute('r',s.era==2?10:16);$('nuc2').setAttribute('r',6)}
 const nk=e5?Math.min(6+Object.keys(s.tech).length*2+Math.floor(Math.log10(1+s.kno)),30):s.era==4?Math.min(8+s.biome*6+Math.floor(Math.log10(1+s.pop)),48):e3?Math.min(Math.floor(Math.log2(1+s.preds)*4)+6,24):Math.min(s.cells-1,48);while(kids.length<nk){const a=Math.random()*6.28;kids.push({a,d:base+30+Math.random()*90,s:(Math.random()-.5)*.25,sz:e5?5:s.era==4?5+Math.random()*4:e3?3+Math.random()*4:8+Math.random()*8,ph:Math.random()*9})}
 kids.length=nk;$('kids').innerHTML=kids.map(k=>{k.a+=k.s*.016;const x=Math.cos(k.a)*k.d*1.3,y=Math.sin(k.a)*k.d*.62;return`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${blobPath(k.sz,t,k.ph,8)}" fill="${e5?'#e8e0c8':s.era==4?'#b6e88f':e3?'#9be37c':'url(#kg)'}" opacity=".85"/>`}).join('');
 motes.forEach((m,i)=>{m.y-=m.v;if(m.y<-150){m.y=150;m.x=Math.random()*400-200}const e=$('mo'+i);e.setAttribute('cx',m.x+Math.sin(t+i)*3);e.setAttribute('cy',m.y)});
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function popAt(x,y,txt,col?,big?){const p=document.createElement('div');p.className='pop'+(big?' crit':'');p.textContent=txt;if(col)p.style.color=col;p.style.left=(x-20)+'px';p.style.top=(y-20)+'px';stage.appendChild(p);setTimeout(()=>p.remove(),900)}
stage.addEventListener('pointerdown',e=>{if(T(e).closest('#gold,#virus,#pred'))return;const b=stage.getBoundingClientRect();const r=C.tap();pulse=r.crit?2:1;popAt(e.clientX-b.left,e.clientY-b.top,(r.crit?'CRIT +':'+')+fmt(r.v),r.crit?'#ffd166':ERA_COL[C.eraI()],r.crit);hud()});
function burst(txt){pulse=2.5;const b=stage.getBoundingClientRect();popAt(b.width/2,b.height/2-20,txt,'#ff9b7d')}
function rnd(a,b){return a+Math.random()*(b-a)}
const modalOn=()=>!!document.querySelector('.modal.on');
const place=(el,w,h)=>{const b=stage.getBoundingClientRect();el.style.left=rnd(20,b.width-w-20)+'px';el.style.top=rnd(10,b.height-h-10)+'px';el.style.display='block'};

/* golden cell */
let goldAt=Date.now()+rnd(45,90)*1000/C.goldF(),goldOn=0;
function goldTick(){const g=$('gold'),now=Date.now();
 if(!goldOn&&now>goldAt&&!modalOn()){goldOn=now;place(g,56,56)}
 if(goldOn&&now-goldOn>12000){goldOn=0;g.style.display='none';goldAt=now+rnd(60,120)*1000/C.goldF()}
 const bo=$('boost');if(C.boost.until>now){bo.style.display='block';bo.textContent=`x${C.boost.x} income · ${Math.ceil((C.boost.until-now)/1000)}s`}else bo.style.display='none'}
$('gold').addEventListener('pointerdown',e=>{e.stopPropagation();const g=$('gold');g.style.display='none';goldOn=0;goldAt=Date.now()+rnd(60,120)*1000/C.goldF();
 const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const r=C.goldReward();
 popAt(x,y,r.kind=='boost'?'x3 income!':r.kind=='gain'?'+'+fmt(r.v):'Free mutation!','#ffd166');hud()});

/* tap targets: virus (era 2) and predator (era 3) */
function spiky(col,core){return `<circle r="16" fill="${col}"/>${[...Array(10)].map((_,i)=>{const a=i*.628;return`<line x1="${Math.cos(a)*14}" y1="${Math.sin(a)*14}" x2="${Math.cos(a)*27}" y2="${Math.sin(a)*27}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><circle cx="${Math.cos(a)*27}" cy="${Math.sin(a)*27}" r="4" fill="${col}"/>`}).join('')}<circle r="8" fill="${core}"/>`}
$('virus').querySelector('g').innerHTML=spiky('#ff4d6d','#7a0f2a');
const predEl=document.createElement('div');predEl.id='pred';predEl.innerHTML=`<svg viewBox="-48 -30 96 60" width="96" height="60"><path d="M-44 0 Q-20 -26 22 -14 L44 -4 L30 0 L44 4 L22 14 Q-20 26 -44 0Z" fill="#7b3fe4" stroke="#d7c2ff" stroke-width="2"/><path d="M-44 0 L-58 -14 L-54 0 L-58 14Z" fill="#5a2bb0"/><circle cx="18" cy="-5" r="4" fill="#fff"/><circle cx="19" cy="-5" r="2" fill="#000"/><path d="M28 3 l4 3 l3 -3 l3 3" stroke="#fff" stroke-width="1.5" fill="none"/></svg><span></span>`;
stage.appendChild(predEl);
const TGT={virus:{el:$('virus'),era:2,hits:()=>8,life:()=>15,gap:[75,120],first:[50,80]},pred:{el:predEl,era:3,hits:C.predHits,life:()=>10+(lv(G3[3])>0?5:0),gap:[90,140],first:[40,70]}} as any;
for(const k in TGT){const o=TGT[k];o.at=Date.now()+rnd(o.first[0],o.first[1])*1000;o.on=0;o.n=0;
 o.el.addEventListener('pointerdown',e=>{e.stopPropagation();o.n+=k=='pred'&&lv(G3[2])>=25?2:1;o.el.querySelector('span').textContent=Math.max(0,o.hits()-o.n);pulse=.5;
  if(o.n>=o.hits()){o.on=0;o.el.style.display='none';o.at=Date.now()+rnd(o.gap[0],o.gap[1])*1000;const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   if(k=='virus')popAt(x,y,'Virus destroyed! +'+fmt(C.virusKill()),'#6fe39a');else popAt(x,y,'Predator eaten! +'+fmt(C.predKill()),'#6fe39a')}hud()})}
function tgtTick(){const s=S(),now=Date.now();for(const k in TGT){const o=TGT[k];if(s.era!=o.era||(k=='virus'&&s.done2)||(k=='pred'&&s.done3)){o.el.style.display='none';o.on=0;continue}
 if(!o.on&&now>o.at&&!modalOn()){o.on=now;o.n=0;place(o.el,k=='pred'?96:64,64);o.el.querySelector('span').textContent=o.hits()}
 if(o.on&&now-o.on>o.life()*1000){o.on=0;o.el.style.display='none';o.at=now+rnd(o.gap[0],o.gap[1])*1000;const b=stage.getBoundingClientRect();
  if(k=='virus'){const loss=C.virusEscape();popAt(b.width/2,b.height/2,loss>0?'Virus stole '+fmt(loss)+'!':'Defenders blocked it!',loss>0?'#ff4d6d':'#6fe39a')}
  else popAt(b.width/2,b.height/2,'The predator swam away','#c8b5ff')}}}

/* natural disasters (era 4): a choice between safe and a gamble */
let disAt=Date.now()+rnd(70,110)*1000,disK=0;
function disTick(){const s=S(),now=Date.now();if(s.era!=4||s.done4||modalOn()||now<disAt)return;disAt=now+rnd(130,190)*1000;disK=Math.floor(Math.random()*C.DISASTERS.length);const d=C.DISASTERS[disK];
 msg(`<h2>${d.n}!</h2><p>${d.d} How does your species react?</p>
 <div class="muts"><div class="tnode"><div><b style="color:#6fe39a">Hide</b><br><span>Safe. Gain 30 seconds of Population.</span></div><button class="btn sm" data-a="dis_hide">Hide</button></div>
 <div class="tnode"><div><b style="color:#ffd166">Adapt</b><br><span>${s.fur?'Thick fur: always works.':Math.round(C.adaptOdds()*100)+'%'}: Population x3 for 60 seconds. ${s.fur?'':'Otherwise lose 15% Population.'}</span></div><button class="btn sm" data-a="dis_adapt">Adapt</button></div></div>`)}
function disDone(ch){const r=C.disaster(ch);const b=stage.getBoundingClientRect();$('mMsg').classList.remove('on');
 popAt(b.width/2-40,b.height/2,ch=='hide'?'Safe! +'+fmt(r.v):r.ok?'Adapted! x3 for 60s':'Lost '+fmt(r.v)+'!',r.ok?'#6fe39a':'#ff4d6d',true);pulse=2;hud();save()}

/* mutations */
let hand:any[]=[];
function deal(){hand=C.deal();const n=hand.length;
 $('cards').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
 $('cards').innerHTML=hand.map((h,i)=>`<button class="card" data-i="${i}" style="--c:${R[h.r].c}"><div class="r">${R[h.r].n}</div><b>${h.t}</b><span>${h.d}</span></button>`).join('');
 const w=C.weights(),tot=w.reduce((a,b)=>a+b,0);
 $('odds').textContent=`Odds: ${R.map((r,i)=>r.n+' '+Math.round(w[i]/tot*1000)/10+'%').join(' · ')} · Epic guaranteed in ${Math.max(0,40-S().sinceEpic)} deals`;
 $('mCards').classList.add('on')}
$('cards').addEventListener('click',e=>{const c=T(e).closest('.card');if(!c)return;C.pick(hand[+c.dataset.i]);$('mCards').classList.remove('on');pulse=2;shopKey='';renderShop();hud();save()});
$('mut').addEventListener('click',()=>{if(S().evoReady)deal()});

/* hud & loop */
function hud(){const s=S(),i=C.eraI();
 $('nut').textContent=fmt(s[CUR[i]]);$('nut').style.color=ERA_COL[i];$('nps').textContent=fmt(C.incNow()+C.autoN()*C.tapNow());$('unit').textContent=UNIT[i];
 $('side').textContent=s.era==1?(s.echoes?`DNA Echoes ${s.echoes-s.echoSpent} (all income ${x2(C.echoM())})`:''):`${UNIT[i-1][0].toUpperCase()+UNIT[i-1].slice(1)} ${fmt(s[CUR[i-1]])} (+${fmt(C.INC[i-1]())}/s)`;
 $('cellc').textContent=fmt(s.cells);
 $('evobar').style.width=(s.evo/s.evoNeed*100)+'%';$('evolab').textContent=s.evoReady?'Mutation ready!':`Next mutation in ${tm((s.evoNeed-s.evo)/C.evoRate())}`;
 $('mut').classList.toggle('ready',!!s.evoReady)}
let lastT=performance.now(),acc=0,acc2=0;
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-lastT)/1000);lastT=now;
 const sp=dev.speed;for(let k=0;k<sp;k++)C.tick(dt);if(sp>1&&acc2>.9)for(let k=0;k<Math.min(sp,20);k++)C.autoBuy();goldTick();tgtTick();disTick();hud();acc+=dt;acc2+=dt;if(acc>.25){acc=0;renderShop()}if(acc2>1){acc2=0;C.autoBuy()}},100);
function save(){S().last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S()))}catch(e){}}
setInterval(save,10000);addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);

/* modals */
function msg(html){$('msg').innerHTML=html;$('mMsg').classList.add('on')}
const close=()=>{$('mMsg').classList.remove('on');if(C.needLineage())setTimeout(lineagePick,200)};
function toEra(n){C.toEra(n);tab='e'+n;shopKey='';kids=[];close();burst(ERA_NAME[n-1]+' era!');renderShop();hud();save()}
function treeHTML(){const s=S(),free=s.echoes-s.echoSpent;return `<h2>DNA Echoes</h2><p>You have <b style="color:#ffd166">${free}</b> unspent Echoes. Each unspent Echo gives +10% to all income. Spending them unlocks permanent powers.</p>
 <div class="muts">${C.TREE.map(t=>`<div class="tnode"><div><b>${t.n}</b><br><span>${t.d}</span></div>${has(t.k)?'<em>Owned</em>':`<button class="btn sm" data-tree="${t.k}" ${free<t.c?'disabled':''}>${t.c} Echo${t.c>1?'es':''}</button>`}</div>`).join('')}</div>
 <div style="margin-top:14px"><button class="btn" data-a="close">Back</button></div>`}
function lineagePick(){const first=!S().seenLineage;msg(`<h2>${first?'New: Lineages':'Choose a lineage'}</h2><p>${first?'Your species left something behind. Every run now starts by choosing a lineage. Each one plays differently.':'Pick the lineage for this run.'}</p>
 <div class="muts">${C.LINEAGES.map(l=>`<div class="tnode"><div><b style="color:${l.col}">${l.n}</b><br><span>${l.d}</span></div><button class="btn sm" data-lin="${l.k}">Choose</button></div>`).join('')}</div>`)}
function doExtinct(){const g=C.extinct();kids=[];shopKey='';tab='e1';save();renderShop();hud();
 msg(`<h2>Extinction</h2><p>Your species is gone, but its DNA echoes on. You gained <b style="color:#ffd166">${g}</b> DNA Echoes.</p><p>Spend them on the Echo tree, or keep them for +10% income each.${S().extinctions==1?' You also unlocked <b>Lineages</b>.':''}</p><button class="btn" data-a="tree">Open Echo tree</button>`)}
$('mMsg').addEventListener('click',e=>{
 if(T(e).id=='ver'){if(++verTaps>=5){verTaps=0;dev.on=!dev.on;try{localStorage.setItem('mutate_dev',dev.on?'1':'')}catch(x){}$('menuBtn').click()}return}
 const tn=T(e).closest('[data-tree]');if(tn){if(C.buyTree(tn.dataset.tree)){save();msg(treeHTML());hud()}return}
 const ln=T(e).closest('[data-lin]');if(ln){S().lineage=ln.dataset.lin;S().seenLineage=1;save();$('mMsg').classList.remove('on');shopKey='';renderShop();hud();burst(C.LINEAGES.find(l=>l.k==ln.dataset.lin).n+' lineage!');return}
 const a=T(e).dataset.a;if(!a)return;
 if(a=='close')close();
 if(a=='dis_hide'||a=='dis_adapt'){disDone(a.slice(4));return}
 if(a=='era2')toEra(2);
 if(a=='era3')toEra(3);
 if(a=='era4')toEra(4);
 if(a=='era5')toEra(5);
 if(a=='tree')msg(treeHTML());
 if(a=='dev')msg(devHTML());
 if(a.startsWith('d_'))devAct(a.slice(2));
 if(a=='extinct'){if(T(e).dataset.sure)doExtinct();else{T(e).dataset.sure=1;T(e).textContent='Tap again to go extinct'}}
 if(a=='reset'){if(T(e).dataset.sure){try{localStorage.removeItem(KEY)}catch(x){}C.reset();kids=[];shopKey='';$('mMsg').classList.remove('on');renderShop();hud()}else{T(e).dataset.sure=1;T(e).textContent='Tap again to wipe everything'}}});
function win(){save();const s=S();msg(`<h2>Era 1 complete</h2><p>Your amoeba became a colony of ${fmt(s.cells)} cells.</p>
 <div class="stats"><div>Time played<b>${tm(s.play)}</b></div><div>Sporulations<b>${s.resets[0]}</b></div><div>Mutations<b>${s.muts.length}</b></div><div>Nutrients earned<b>${fmt(s.total)}</b></div></div>
 <button class="btn" data-a="era2">Evolve: Colony era</button>`)}
function win2(){save();const s=S();msg(`<h2>Era 2 complete</h2><p>Your colony became a true multicellular organism.</p>
 <div class="stats"><div>Era 2 time<b>${tm(s.play2)}</b></div><div>Blooms<b>${s.resets[1]}</b></div><div>Viruses destroyed<b>${s.viruses}</b></div><div>Mutations<b>${s.muts.length}</b></div></div>
 <button class="btn" data-a="era3">Evolve: Creature era</button>`)}
function win3(){save();const s=S();msg(`<h2>Era 3 complete</h2><p>Your creature grew a brain. You can now go extinct for DNA Echoes, or evolve on into the Species era. Going further first gives more Echoes, up to 4 times more.${s.extinctions==0?' Your first Extinction also unlocks something new.':''}</p>
 <div class="stats"><div>Era 3 time<b>${tm(s.play3)}</b></div><div>Run time<b>${tm(C.runTime())}</b></div><div>Predators eaten<b>${s.preds}</b></div><div>Echoes if extinct now<b style="color:#ffd166">+${C.echoGain()}</b></div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="extinct">Go extinct</button><button class="btn" data-a="era4">Evolve: Species era</button></div>`)}
function win4(){save();const s=S();msg(`<h2>Era 4 complete</h2><p>Your species lives in every corner of the world. Next, a tribe gathers around the first fire.</p>
 <div class="stats"><div>Era 4 time<b>${tm(s.play4)}</b></div><div>Disasters survived<b>${s.disasters}</b></div><div>Migrations<b>${s.resets[3]}</b></div><div>Echoes if extinct now<b style="color:#ffd166">+${C.echoGain()}</b></div></div>
 <button class="btn" data-a="era5">Evolve: Tribe era</button>`)}
function win5(){save();const s=S();msg(`<h2>Era 5 complete</h2><p>Your tribe learned to grow food. Civilization is coming in a future update. For now, go extinct to collect your Echoes and evolve again, much faster.</p>
 <div class="stats"><div>Era 5 time<b>${tm(s.play5)}</b></div><div>Run time<b>${tm(C.runTime())}</b></div><div>Rituals<b>${s.rituals}</b></div><div>Echoes if extinct now<b style="color:#ffd166">+${C.echoGain()}</b></div></div>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-a="close">Keep growing</button><button class="btn" data-a="extinct">Go extinct</button></div>`)}
$('menuBtn').addEventListener('click',()=>{const s=S();const ln=C.LINEAGES.find(l=>l.k==s.lineage);msg(`<h2>Your organism</h2>
 <div class="stats"><div>Era<b>${ERA_NAME[C.eraI()]}${ln?` · <span style="color:${ln.col}">${ln.n}</span>`:''}</b></div><div>Run time<b>${tm(C.runTime())}</b></div><div>Extinctions<b>${s.extinctions}</b></div><div>DNA Echoes<b>${s.echoes-s.echoSpent} free / ${s.echoes}</b></div></div>
 <p style="text-align:left;margin:0 0 4px">${s.extinctions==0?'Your first Extinction unlocks: <b>???</b>':'Next Extinction unlocks: <b>???</b> (coming in a future update)'}</p>
 <p style="text-align:left;margin-bottom:4px">Mutations this run (${s.muts.length})</p><div class="muts">${s.muts.map(m=>`<div><b style="color:${R[m.r].c}">${m.t}</b> · ${m.d}</div>`).join('')||'<div>None yet</div>'}</div>
 <p class="odds" id="ver">Prototype v0.8 · progress saves on this device</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${s.echoes||s.done3?'<button class="btn ghost" data-a="tree">Echo tree</button>':''}${s.done3?`<button class="btn ghost" data-a="extinct">Go extinct (+${C.echoGain()})</button>`:''}${dev.on?'<button class="btn ghost" data-a="dev">Developer</button>':''}<button class="btn ghost" data-a="reset">Restart</button><button class="btn" data-a="close">Back</button></div>`)});

/* offline */
{const s=S(),away=(Date.now()-s.last)/1000;if(s.total>0&&away>60){const v=C.offline(away);
 if(v.some(x=>x>0))msg(`<h2>Welcome back</h2><p>While you were away for ${tm(away)}, your ${ERA_NAME[C.eraI()].toLowerCase()} gathered</p>${v.map((x,k)=>x?`<div class="big" style="color:${ERA_COL[k]};margin:4px 0">+${fmt(x)} ${UNIT[k]}</div>`:'').join('')}<div style="height:14px"></div><button class="btn" data-a="close">Collect</button>`)}}
renderShop();hud();
if(S().migrated){delete S().migrated;save();msg(`<h2>New balance</h2><p>This version changes how fast the game plays, so your old save was reset. Mutations now come on a timer, and every era has its own prestige.</p><button class="btn" data-a="close">Start evolving</button>`)}
else if(S().era==1&&S().cells>=C.GOAL&&!modalOn())setTimeout(win,600);
else if(C.needLineage()&&!modalOn())setTimeout(lineagePick,400);

/* prestige explainers */
function presInfo(i){const s=S(),p=EP[i],g=C.ptsGain(i),u=UNIT[i];s.seenP[i]=1;
 const resets=[s.era>=2?'Nutrients and amoeba parts. Your cells stay at 1,024.':'Nutrients, amoeba parts and your cells.','Biomass and colony parts. Cell jobs stay as they are.','Energy and organs.','Population and species traits. Biomes stay populated.','Knowledge and tribe skills. Discoveries stay.'][i];
 msg(`<h2>${p.n}</h2><p style="text-align:left">${p.d}</p>
 <div class="explain"><div><b>Resets</b><span>${resets}</span></div>
 <div><b>Keeps</b><span>Mutation cards, other eras, era goals you finished, DNA Echoes.</span></div>
 <div><b>Gives</b><span>${p.p}. Each one adds +${Math.round(p.per*100)}% ${u}, forever this run. You have ${fmt(s.pts[i])}: ${u} ${x2(C.ptsM(i))}.</span></div>
 <div><b>How to get more</b><span>${p.p} come from ${u} earned since your last ${p.n}. Earning 8 times more gives 2 times more ${p.p}. Right now: +${fmt(g)}.</span></div>
 <div><b>When to do it</b><span>When the row glows green: the reset will at least add half to your ${u} bonus. Resetting early and often is usually faster than waiting.</span></div></div>
 <button class="btn" data-a="close">Got it</button>`)}
function firstPresInfo(){if(modalOn())return;const s=S();for(let i=0;i<s.era;i++)if(!s.seenP[i]&&s.run[i]>=EP[i].base*.3){presInfo(i);return}}
setInterval(firstPresInfo,2000);
/* developer mode: tap the version line in the menu 5 times */
let verTaps=0;
const dev={on:false,speed:1};try{dev.on=localStorage.getItem('mutate_dev')=='1'}catch(e){}
function devHTML(){return `<h2>Developer</h2><p>Test helpers. Not in the real game.</p>
 <div class="devgrid">${[1,10,100].map(x=>`<button class="btn ${dev.speed==x?'':'ghost'} sm" data-a="d_speed${x}">Speed x${x}</button>`).join('')}
 <button class="btn ghost sm" data-a="d_inc10">+10 min income</button><button class="btn ghost sm" data-a="d_inc60">+1 hour income</button>
 <button class="btn ghost sm" data-a="d_mut">Mutation ready</button><button class="btn ghost sm" data-a="d_cur">Currency x1000</button>
 <button class="btn ghost sm" data-a="d_goal">Finish era goal</button><button class="btn ghost sm" data-a="d_pts">+20 era points</button>
 <button class="btn ghost sm" data-a="d_echo">+10 Echoes</button><button class="btn ghost sm" data-a="d_gold">Golden cell now</button>
 <button class="btn ghost sm" data-a="d_dis">Disaster now</button><button class="btn ghost sm" data-a="d_rit">Ritual ready</button></div>
 <p class="odds">Speed: x${dev.speed}</p><button class="btn" data-a="close">Back</button>`}
function devAct(k){const s=S(),i=C.eraI();
 if(k.startsWith('speed'))dev.speed=+k.slice(5);
 if(k=='inc10'||k=='inc60'){const sec=k=='inc10'?600:3600;C.INC.forEach((f,j)=>{const v=f()*sec;if(v)C.gainE(j,v)})}
 if(k=='mut'){s.evo=s.evoNeed;s.evoReady=1}
 if(k=='cur'){const v=Math.max(1000,s[CUR[i]]*999);C.gainE(i,v)}
 if(k=='goal'){if(s.era==1){s.cells=C.GOAL;s.div=10;s.done=1;close();win();return}if(s.era==2){s.done2=1;close();win2();return}if(s.era==3){s.done3=1;close();win3();return}if(s.era==4){s.biome=5;s.done4=1;close();win4();return}for(const t of C.TECH)s.tech[t.k]=1;s.done5=1;close();win5();return}
 if(k=='pts')s.pts[i]+=20;
 if(k=='echo')s.echoes+=10;
 if(k=='gold')goldAt=0;
 if(k=='dis'){disAt=0;close();return}
 if(k=='rit')s.ritualAt=0;
 shopKey='';renderShop();hud();save();msg(devHTML())}
