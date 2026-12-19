// Helping players understand the game: goal bar, era steps card, "why this number?" breakdown, connection map, first-time tours.
import {t as tr,T as Tr} from './i18n';
import * as C from './core';
import * as L from './lab';
import * as F from './fx';
const {fmt,ERA_NAME,ERA_COL,EP,UNIT,CUR,ERAS}=C;
const S=()=>C.S;
let H:any;const mmss=(ms:number)=>{const x=Math.max(0,Math.ceil(ms/1000));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}; // from main.ts: ic, RI, msg, modalOn, setTab, tab, renderShop, guideOn, goodTime, save, hud
const $=(id:string):any=>document.getElementById(id);
const x2=v=>'x'+(v>=100?fmt(v):v>=10?v.toFixed(1):v.toFixed(2));
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* ===== 1. Goal bar: the single best next step ===== */
type Goal={t:string,pct:number,id?:string,tab?:number,col?:string,icon?:string,win?:number};
function bestBuy(){const s=S(),list=ERAS[s.era-1];let best:any=null,br=Infinity;
 list.forEach((g,i)=>{if(!C.unlockedFor(list,i))return;const l=C.lv(g),c=g.c*1.15**l;const gain=g.p*C.mile(l+1)*(l+1)-g.p*C.mile(l)*l;const r=c/Math.max(1e-9,gain);if(r<br){br=r;best=g}});return best}
export function nextGoal():Goal{const s=S(),i=s.era-1,col=ERA_COL[i],have=s[CUR[i]];
 /* once the era is complete, evolving is the goal, ahead of everything else, and a tap on the bar opens the era-complete pop-up again
    (closing that pop-up with X used to leave no clear way back to it) */
 if(s.era==1?s.cells>=C.GOAL:s.era==10?C.era10Done():s[C.DONE[i]]){const e10=C.depthName(s.depth||0)+' complete';const nx=s.era==10?(C.bangReady()?e10+(C.canDeeper()?': Big Bang or go deeper':': tap for the Big Bang'):C.canDeeper()?e10+': tap to go deeper':`${Tr`${e10} · Mass extinctions ${s.massExt||0}/${C.BANG_MASS} for the Big Bang`}`):s.era==3?tr('Era 3 complete: tap to evolve or go extinct'):`${Tr`Era ${s.era} complete: tap to evolve to ${ERA_NAME[s.era]}`}`;return{t:nx,pct:1,win:s.era,col:'#ffd166',icon:s.era==10?'bang':'up'}}
 if(s.evoReady)return{t:tr('Mutate is ready: pick a card'),pct:1,id:'mut',col:'#ff7a59',icon:'dna'};
 for(let k=s.era-1;k>=0;k--)if(H.goodTime(k))return{t:`${EP[k].n} now: ${UNIT[k]} ${x2(C.ptsM(k))} → ${x2(1+EP[k].per*(s.pts[k]+C.ptsGain(k)))}`,pct:1,id:'b_pres'+k,tab:k+1,col:'#9be37c',icon:'restart'};
 if(L.dishNeedsYou())return{t:tr('Petri dish is full: merge strains'),pct:1,id:'labTab',col:'#9ef0ff',icon:'lab'};
 const step=C.STEPS(i).find(st=>!C.stepDone(i,st.k)&&st.k!='g'&&st.k!='p');
 const pr=(c,h)=>Math.max(0,Math.min(1,h/c));
 if(s.era==1){if(s.cells>=C.GOAL)return{t:tr('Evolve into a colony!'),pct:1,id:'b_div',col,icon:'up'};const c=C.divCost();if(have>=c)return{t:`${Tr`Divide: cells ${fmt(s.cells)} → ${fmt(s.cells*s.divX)}`}`,pct:1,id:'b_div',col:'#ff9b7d',icon:'target'};
  if(step)return stepGoal(i,step);return{t:`${Tr`Divide to reach 1,024 cells · need ${fmt(c)}`}`,pct:pr(c,have),id:'b_div',col,icon:'target'}}
 if(step)return stepGoal(i,step);
 const g=(t,c,id,h=have)=>({t:h>=c?t.replace(/ · need .*/,''):t,pct:pr(c,h),id,tab:s.era,col,icon:'target'});
 if(s.era==2)return s.done2?{t:tr('Evolve: Creature era'),pct:1,id:'b_goal2',tab:2,col,icon:'up'}:g(`${Tr`Multicellularity · need ${fmt(C.GOALS.g2)}`}`,C.GOALS.g2,'b_goal2');
 if(s.era==3)return s.done3?{t:tr('Evolve on, or go extinct for Echoes'),pct:1,id:'b_goal3',tab:3,col,icon:'up'}:g(`${Tr`Grow a brain · need ${fmt(C.GOALS.g3)}`}`,C.GOALS.g3,'b_goal3');
 if(s.era==4)return s.biome<5?g(`${Tr`Populate ${C.BIOMES[s.biome].n} · need ${fmt(C.biomeCost())}`}`,C.biomeCost(),'b_biome'):{t:tr('Evolve: Tribe era'),pct:1,id:'b_goal4',tab:4,col,icon:'up'};
 if(s.era==5){const j=C.TECH.findIndex(t=>!C.techHas(t.k));if(j<0||s.done5)return{t:tr('Evolve: Civilization'),pct:1,id:'tc_agri',tab:5,col,icon:'up'};const t=C.TECH[j];return g(`${Tr`Discover ${t.n} · need ${fmt(t.c)}`}`,t.c,'tc_'+t.k)}
 if(s.era==6){if(!s.path)return{t:tr('Choose your age: science, faith or war'),pct:1,id:'b_path',tab:6,col,icon:'target'};return s.wonder<5?g(`${Tr`Build ${C.WONDER[s.wonder]} · need ${fmt(C.wonderCost())}`}`,C.wonderCost(),'b_wonder'):{t:tr('Evolve: Industry'),pct:1,id:'b_goal6',tab:6,col,icon:'up'}}
 if(s.era==7)return s.ai<5?g(`${Tr`Build ${C.AI[s.ai]} · need ${fmt(C.aiCost())}`}`,C.aiCost(),'b_ai'):{t:tr('Evolve: Space'),pct:1,id:'b_goal7',tab:7,col,icon:'up'};
 if(s.era==8)return s.dyson<C.DYSON?g(`${Tr`Launch Dyson panel ${s.dyson+1} · need ${fmt(C.launchCost())}`}`,C.launchCost(),'b_launch'):{t:tr('Evolve: Galactic'),pct:1,id:'b_goal8',tab:8,col,icon:'up'};
 if(s.era==9)return s.allies<C.ALLY_GOAL?(s.inf>=C.allyCost()?{t:`${Tr`Ready for ally ${s.allies+1}/${C.ALLY_GOAL} · aliens call in ${mmss(H.conIn())}`}`,pct:1,id:'b_ally',tab:9,col,icon:'target'}:g(`${Tr`Keep Influence for ally ${s.allies+1}/${C.ALLY_GOAL} · need ${fmt(C.allyCost())}`}`,C.allyCost(),'b_ally')):{t:tr('Evolve: Cosmic mind'),pct:1,id:'b_goal9',tab:9,col,icon:'up'};
 return s.cosmic<5?g(`${Tr`${C.COSMIC[s.cosmic]} · need ${fmt(C.cosmicCost())}`}`,C.cosmicCost(),'b_cos'):{t:C.bangReady()?tr('Big Bang: a new universe'):`${Tr`Big Bang needs ${C.BANG_MASS} Mass extinctions · ${s.massExt||0}/${C.BANG_MASS}`}`,pct:1,id:'b_goal10',tab:10,col,icon:'bang'}}
function stepGoal(i,st):Goal{const list=ERAS[i];const b=st.k=='b'?list.find(g=>C.lv(g)==0):st.k=='l'?list.reduce((m,g)=>C.lv(g)>C.lv(m)?g:m,list[0]):null;return{t:`${Tr`Era step: ${st.n}`}`,pct:Math.min(1,st.pct()),id:b?'b_'+b.id:'',tab:i+1,col:'#ffd166',icon:'star'}}
let gKey='',gText='',gAt=0;
/* the bar pops in only when the goal itself changes. Numbers inside the same goal update quietly (no pop): right away for most goals,
   and at most every 30 seconds for a prestige goal, whose bonus grows every second (it used to re-pop twice a second and flicker) */
export const goalKey=(g:Goal)=>g.t.replace(/\d[\d.,]*\s?[A-Za-z]{0,2}\b/g,'#')+'|'+(g.icon||'')+'|'+(g.id||'');
function goalTick(){const el=$('goalbar');if(!el)return;if(H.guideOn()){el.style.display='none';return}el.style.display='flex';
 const g=nextGoal();const k=goalKey(g),now=Date.now();
 if(k!==gKey){gKey=k;gText=g.t;gAt=now;el.innerHTML=`${H.ic(g.icon||'target',g.col)}<span>${g.t}</span><i></i>`;el.dataset.id=g.id||'';el.dataset.tab=g.tab||'';el.dataset.win=g.win?String(g.win):'';F.play(el,'newgoal')}
 else if(g.t!==gText&&(g.icon!='restart'||now-gAt>=30000)){gText=g.t;gAt=now;const sp=el.querySelector('span');if(sp)sp.textContent=g.t}
 el.style.setProperty('--p',(g.pct*100).toFixed(1)+'%');el.style.setProperty('--c',g.col||'#7cf2c4')}
function goGoal(){const el=$('goalbar');if(el.dataset.win){if(!H.modalOn())H.winFor(+el.dataset.win);return}const id=el.dataset.id,t=+el.dataset.tab;if(t&&t!=+H.tab().slice(1)&&S().era>1){H.setTab(t)}
 setTimeout(()=>{const target=id&&$(id);if(!target)return;if(id=='labTab'){target.click();return}target.scrollIntoView({behavior:'smooth',block:'center'});target.classList.add('hl');setTimeout(()=>target.classList.remove('hl'),2400)},60)}

/* ===== 2. Era steps card ===== */
export function stepsHTML(i){return `<div class="steps" id="steps_${i}"></div>`}
export function stepsFill(i){const el=$('steps_'+i);if(!el||!H)return;const st=C.STEPS(i),done=st.filter(x=>C.stepDone(i,x.k)).length,star=done==st.length;
 const h=`<div class="sh"><b>${Tr`${H.ic('star',star?'#ffd166':'')} Era steps ${done}/${st.length}`}</b><span>${star?`${Tr`Star earned · all income +${Math.round(C.STAR_PER*100)}%`}`:Tr`Each: 2 min of ${UNIT[i]} · all 4: a star`}</span></div>`+
  (star?'':st.map(x=>{const d=C.stepDone(i,x.k);return `<div class="srow ${d?'done':''}"><i>${d?H.ic('star','#ffd166'):''}</i><span>${x.n}</span>${d?'':`<em><u style="width:${(Math.min(1,x.pct())*100).toFixed(0)}%"></u></em>`}</div>`}).join(''));
 if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}

/* ===== 3. Why this number? ===== */
function base(i){const s=S();const sum=l=>l.reduce((a,g)=>a+C.gp(g),0)/C.crewM(i);return i==0?sum(C.G1):i==1?s.cells/C.GOAL+sum(C.G2):1+sum(ERAS[i])}
export function breakdown(i){const s=S(),tot=C.INC[i]();const b=base(i);
 const F:[string,number,string][]=[];
 const add=(n,v,d)=>{if(v>1.001||v<.999)F.push([n,v,d])};
 add(tr('Mutation cards'),s[C.GLOB[i]],tr('Cards you picked in this era'));
 add(`${EP[i].p}`,C.ptsM(i),`${Tr`From ${EP[i].n}. Reset this era for more`}`);
 if(i==0)add(tr('Cells'),C.cellM(),tr('More cells, more Nutrients. Divide!'));
 add(tr('Era milestones'),C.crewM(i),tr('Every milestone of any ')+C.PARTN[i]+' multiplies all of them');
 add(tr('Heritage'),C.herM(i),tr('Finished eras before this one: x1.5 for the last, x1.2 before that'));
 add(tr('Past prestiges'),C.ptsG(),tr('Points from every era prestige you ever did, all eras'));
 add(tr('Reinvest'),C.invM(),tr('Old eras you reinvested in'));
 add(tr('DNA Echoes'),C.echoM(),tr('Unspent Echoes from Extinction'));
 add(tr('Lab'),L.labM(),tr('Best strain, Mitochondria and Gas giant'));
 add(tr('Achievements & stars'),C.achM(),tr('Each achievement +0.1% to 0.3%, each era star +2%'));
 add(tr('Shop, lineage, constants'),C.deepM()*(C.lin('aqua')&&i<3?5:1),tr('Boosts from the shop, your lineage and the Big Bang'));
 if(i==s.era-1)add(tr('Timed boosts'),C.boost.x,tr('Golden cell, rituals, cards and missions, each for a short time'));
 const known=F.reduce((a,f)=>a*f[1],1);const other=b>0&&tot>0?tot/(b*known):1;
 if(other>1.001||other<.999)F.push([tr('Era links'),other,i==0?tr('Movers, Coral reef, Mouth, Fire and more'):`${Tr`From ${ERA_NAME[i-1]} income and this era's projects`}`]);
 return `<h2>${H.RI(i)} ${cap(UNIT[i])}</h2><p>${Tr`Why it's`} <b style="color:${ERA_COL[i]}">${fmt(tot)}/s</b></p>
 <div class="bd"><div class="bdr base"><span>${Tr`${cap(C.PARTN[i])}s (your upgrades)`}</span><b>${fmt(b)}</b></div>${F.map(f=>`<div class="bdr"><span>${f[0]}<small>${f[2]}</small></span><b>${x2(f[1])}</b></div>`).join('')}
 <div class="bdr tot"><span>${Tr`Total`}</span><b style="color:${ERA_COL[i]}">${fmt(tot)}/s</b></div></div>
 <button class="btn ghost" data-a="cmap">${Tr`${H.ic('globe')} Connection map`}</button>`}

/* ===== 4. Connection map ===== */
export function mapHTML(){const s=S(),c=C.conn;
 const link=(i)=>i==0?0:i==1?c.nutToBio():i==2?c.bioToEng():i==3?c.engToPop():i==4?c.popToKno():C.flow(i);
 const eras=[...Array(C.NE)].map((_,i)=>{const on=i<s.era;const inc=on?C.INC[i]():0;
  const node=`<div class="mnode ${on?'':'off'}" style="--c:${ERA_COL[i]}"><span class="mi">${on?H.RI(i):'?'}</span><div><b>${on?ERA_NAME[i]:'???'}</b><small>${on?`${fmt(inc)} ${UNIT[i]}/s`:`${Tr`Era ${i+1}`}`}</small></div>${on&&s.pts[i]?`<em>${EP[i].p} ${x2(C.ptsM(i))}</em>`:''}</div>`;
  const arrow=i<C.NE-1?`<div class="marrow ${i+1<s.era?'on':''}" style="--c:${ERA_COL[i]}"><i></i><span>${i+1<s.era?`${cap(UNIT[i])} → ${UNIT[i+1]} ${x2(link(i+1))}`:''}</span></div>`:'';return node+arrow}).join('');
 const back=[[tr('Coral reef'),tr('Colony'),tr('Nutrients'),c.reefToNut()],[tr('Mouth'),tr('Creature'),tr('Nutrients'),c.mouthToNut()],[tr('Stomach'),tr('Creature'),tr('Biomass'),c.stomToBio()],[tr('Biomes'),tr('Species'),tr('Energy'),c.biomeToEng()],[tr('Fire'),tr('Tribe'),tr('Nutrients'),c.techToNut()]].filter(b=>(b[3] as number)>1.001);
 const all=[[tr('Lab'),L.labM(),'#9ef0ff','lab'],[tr('DNA Echoes'),C.echoM(),'#ffd166','tree'],[tr('Achievements & stars'),C.achM(),'#ffd166','trophy'],[tr('Shop & constants'),C.deepM(),'#c88bff','bolt'],[tr('Past prestiges'),C.ptsG(),'#7cf2c4','restart']].filter(b=>(b[1] as number)>1.001);
 const inv=[...Array(Math.max(0,s.era-1))].map((_,j)=>j).filter(j=>C.INC[j]()>0).map(j=>{const open=C.invOpen(j),ok=open&&s[C.CUR[j]]>=C.invCost(j);return `<button class="mrow" ${ok?'':'disabled'} data-inv="${j}">${H.RI(j)}<span>${cap(UNIT[j])} ${s.inv[j]}/${C.INV.max}</span><b>${open?(ok?tr('Reinvest'):fmt(C.invCost(j))):tr('Max')}</b></button>`}).join('');
 return `<h2>${Tr`${H.ic('globe')} Connection map`}</h2><p>${Tr`Each era feeds the next. Older eras keep earning.`}</p><div class="cmap">${eras}</div>
 ${back.length?`<div class="mside"><b>${Tr`${H.ic('restart')} Later eras help earlier ones`}</b>${back.map(b=>`<span>${b[0]} (${b[1]}) → ${b[2]} ${x2(b[3] as number)}</span>`).join('')}</div>`:''}
 ${all.length?`<div class="mside"><b>${Tr`${H.ic('bolt','#ffd166')} Boosting every era`}</b>${all.map(b=>`<span style="color:${b[2]}">${H.ic(b[3],b[2])} ${b[0]} ${x2(b[1] as number)}</span>`).join('')}</div>`:''}
 ${inv?`<div class="mside"><b>${Tr`${H.ic('up','#7cf2c4')} Reinvest older eras (all income +${Math.round(C.INV.per*100)}% each, now ${x2(C.invM())})`}</b><small>${Tr`Auto-buy does this for you when it is on`}</small></div><div class="mrows">${inv}</div>`:''}
 <button class="btn" data-a="close">${Tr`Got it`}</button>`}

/* ===== 5. First-time tours: dim everything but one thing, explain it, next ===== */
type Step={sel:string,t:string};
const TOURS:any={
 goal:[{sel:'#goalbar',t:tr('This bar always shows your best next step. Tap it to jump there.')},{sel:'.conn',t:tr('These chips show what boosts this era. Tap them to see why.')}],
 qcyc:[{sel:'.qcyc',t:tr('Tap here to change how many you buy: x10, x100, up to the next milestone, or the most you can afford.')}],
 steps:[{sel:'.steps',t:tr('Every era has 4 steps. Each one pays out income, and all 4 give a star: +2% all income forever.')}],
 era2:[{sel:'.tabs',t:tr('Your old eras keep earning. Switch between them here.')},{sel:'.jobs',t:tr('Give your cells jobs. Feeders make Biomass, Movers boost Nutrients, Defenders stop viruses.')},{sel:'#b_goal2',t:tr('Reach this goal to finish the Colony era.')}],
 era3:[{sel:'#stage',t:tr('Predators will attack. Tap them fast for a big reward.')},{sel:'#b_goal3',t:tr('Grow a brain to finish the Creature era. After that you can go extinct for DNA Echoes.')}],
 era4:[{sel:'#b_biome',t:tr('Populate biomes. Each one boosts Population and Energy.')},{sel:'#stage',t:tr('Disasters will strike. Hide is safe; Adapt is a gamble for a big boost.')}],
 era5:[{sel:'.techs',t:tr('Spend Knowledge on discoveries. Agriculture finishes the era.')},{sel:'.ritual',t:tr('Roll a luck ritual every few minutes for a free blessing.')}],
 era6:[{sel:'#b_path',t:tr('Pick an age. Science, faith or war each change the rest of your game.')},{sel:'#b_wonder',t:tr('Build all 5 wonder stages to finish the era.')}],
 era7:[{sel:'.techs',t:tr('Automation runs older eras for you. Each one also doubles Data.')},{sel:'#b_ai',t:tr('Build the AI step by step to finish the era.')}],
 era8:[{sel:'#b_launch',t:tr('Launch Dyson panels. Launches can fail, but each fail raises the next chance.')}],
 era9:[{sel:'#stage',t:tr('Aliens call every 2 minutes. Trade is safe; an Alliance doubles Influence if it works.')}],
 era10:[{sel:'#b_cos',t:tr('Rewrite reality 5 times, then start a Big Bang: a new universe with your own laws.')}],
 petri:[{sel:'#pgrid',t:tr('Drag a strain onto a matching one to merge. Bigger strains make more Culture.')},{sel:'.pdrip',t:tr('A new strain drips in on this timer. When the dish is full, it waits for you.')},{sel:'.pstat>div:last-child',t:tr('Your best strain ever boosts the income of every era.')}],
 micro:[{sel:'.rbody .item',t:tr('Recruit symbionts with DNA, then level them up with Culture.')}]};
let tq:string[]=[],tourOn='',tStep=0,tWait=0,shown=-1,tEl:HTMLElement|null=null;const tSaved:any={};
/* Each tour belongs to one screen: the Lab tours to the Lab room, the rest to the main screen.
   A tour only shows while its screen is open and nothing covers it; otherwise it waits and picks up where it was. */
const ROOM=new Set(['petri','micro']);
const busy=()=>!!document.querySelector('.modal.on,#drawer.on,.erafx,#intro,.intro')||H.guideOn();
const screenOk=(k:string)=>!busy()&&(ROOM.has(k)==!!$('room')?.classList.contains('on'));
function find(k:string,sel:string):HTMLElement|null{for(const e of Array.from(document.querySelectorAll(sel)) as HTMLElement[])if(!!e.closest('#room')==ROOM.has(k)&&e.getBoundingClientRect().height>0)return e;return null}
export function tour(k){if(S().ach.tours?.[k]||tq.includes(k)||tourOn==k)return;tq.push(k)}
function tourTick(){const o=$('tour');
 if(tourOn&&!screenOk(tourOn)){o.classList.remove('on');shown=-1;const i=tq.findIndex(screenOk);if(i<0)return;tSaved[tourOn]=tStep;tq.unshift(tourOn);tourOn='';shown=-1;tEl=null}
 if(tourOn){showStep();return}
 const i=tq.findIndex(screenOk);if(i<0)return;const k=tq.splice(i,1)[0];if(S().ach.tours?.[k])return;tourOn=k;tStep=tSaved[k]||0;tWait=0;shown=-1;tEl=null;showStep()}
function showStep(){const steps:Step[]=TOURS[tourOn]||[],st=steps[tStep],o=$('tour');if(!st){endTour();return}
 const el=find(tourOn,st.sel);
 /* the thing to explain is not on screen yet (other tab, still drawing): wait for it, skip it only after 20 s */
 if(!el){o.classList.remove('on');shown=-1;if(++tWait>40){tWait=0;tStep++}return}
 tWait=0;tEl=el;
 if(shown!=tStep){shown=tStep;el.scrollIntoView({block:'center',inline:'nearest'});
  o.innerHTML=`<div class="tspot"></div><div class="tbub"><p>${st.t}</p><div><span>${tStep+1}/${steps.length}</span><button class="btn sm" data-tour="next">${tStep+1<steps.length?tr('Next'):tr('Got it')}</button></div></div>`;
  place();requestAnimationFrame(()=>requestAnimationFrame(place))}else place();
 o.classList.add('on')}
/* put the spotlight and bubble on the element where it is right now; runs again after scrolling, redraws and every tick */
function place(){if(!tourOn||!tEl)return;if(!tEl.isConnected){const st=(TOURS[tourOn]||[])[tStep];tEl=st&&find(tourOn,st.sel);if(!tEl)return}
 const r=tEl.getBoundingClientRect(),pad=6,o=$('tour'),sp=o.querySelector('.tspot') as HTMLElement,bu=o.querySelector('.tbub') as HTMLElement;if(!sp||!bu)return;
 const h=Math.min(r.height+pad*2,innerHeight*.6),top=r.top-pad+h+130<innerHeight;
 Object.assign(sp.style,{left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+pad*2+'px',height:h+'px'});
 bu.classList.toggle('below',top);bu.classList.toggle('above',!top);
 Object.assign(bu.style,top?{top:r.top-pad+h+12+'px',bottom:''}:{bottom:Math.max(8,innerHeight-r.top+pad+12)+'px',top:''})}
function endTour(){const s=S();if(!s.ach.tours)s.ach.tours={};s.ach.tours[tourOn]=1;delete tSaved[tourOn];tourOn='';shown=-1;tEl=null;$('tour').classList.remove('on');H.save()}

export function init(h){H=h;
 const gb=document.createElement('button');gb.id='goalbar';$('stage').appendChild(gb);gb.addEventListener('pointerdown',e=>e.stopPropagation());gb.addEventListener('click',goGoal);
 const o=document.createElement('div');o.id='tour';document.body.appendChild(o);
 o.addEventListener('click',e=>{if((e.target as any).closest('[data-tour]')){tStep++;showStep()}});
 document.addEventListener('scroll',()=>{if(tourOn)place()},true);addEventListener('resize',()=>{if(tourOn)place()});
 setInterval(()=>{goalTick();tourTick();const s=S();
  if(!H.guideOn()&&s.lifeTaps>30)tour('goal');if(!H.guideOn()&&s.era==1&&(Object.values(s.lv as any) as number[]).reduce((a,b)=>a+(+b||0),0)>=12)tour('qcyc');if(s.era>=2)tour('era'+s.era);
  if($('room')?.classList.contains('on')){if(document.querySelector('#pgrid .slot'))tour('petri');if(document.querySelector('[data-sym]'))tour('micro')}},500)}
