/* Stage scenery: how far the organism has grown inside its era, and a three-layer background for each era
   that drifts at three speeds (parallax). Layers are built once per era; each frame only moves three groups. */
import * as C from './core';

/* growth inside the era, 0 at the start, 1 when the era is complete.
   Eras 2 and 3 go by what the era earned this run (never what is in the bank), so spending on upgrades, a Sporulate
   or looking at another era's tab never shrinks the organism; only that era's own reset starts the climb again */
export function growth(s:any):number{const i=s.era-1;
 /* an era behind the one you are in is finished, so its organism is fully grown */
 if(s.era<C.S.era)return 1;
 if(s.era==1?s.cells>=C.GOAL:s.era==10?C.era10Done():s[C.DONE[i]])return 1;
 const f=(x:number)=>Math.max(0,Math.min(1,x));
 switch(s.era){
  case 1:return f(Math.log2(Math.max(1,s.cells))/10);
  case 2:case 3:{const goal=s.era==2?C.GOALS.g2:C.GOALS.g3;return f(Math.log10(1+(s.run?.[i]||0))/Math.log10(goal))}
  case 4:return f(s.biome/5);
  case 5:return f(C.TECH.filter(t=>C.techHas(t.k)).length/C.TECH.length);
  case 6:return f(s.wonder/5);
  case 7:return f(s.ai/5);
  case 8:return f(s.dyson/C.DYSON);
  case 9:return f(s.allies/C.ALLY_GOAL);
  default:return f((s.cosmic||0)/5)}}

/* the whole organism scales with growth: 82% at the start of an era, 115% at the end */
export const growScale=(g:number)=>.82+.33*g;

/* a small fixed random so each era's scenery looks the same every time */
function rnd(seed:number){let x=seed*9301+49297;return()=>{x=(x*9301+49297)%233280;return x/233280}}
const W=800; /* each layer is drawn twice, 800 wide, so it can loop while it drifts */
const twice=(f:(ox:number)=>string)=>f(-W/2)+f(W/2);
const hills=(y:number,amp:number,n:number,col:string,op:number,seed:number)=>{const r=rnd(seed),pts:number[]=[];for(let k=0;k<=n;k++)pts.push(y-amp*(.4+.6*r()));
 return twice(ox=>{let d=`M${ox-W/2} 320 L${ox-W/2} ${pts[0].toFixed(0)}`;for(let k=1;k<=n;k++){const x0=ox-W/2+(k-.5)*W/n,x1=ox-W/2+k*W/n;d+=` Q${x0.toFixed(0)} ${(pts[k]-amp*.35).toFixed(0)} ${x1.toFixed(0)} ${(k==n?pts[0]:pts[k]).toFixed(0)}`}
  return `<path d="${d} L${ox+W/2} 320Z" fill="${col}" opacity="${op}"/>`})};
const stars=(n:number,col:string,seed:number,maxR=1.4)=>{const r=rnd(seed);let o='';for(let k=0;k<n;k++){const x=r()*W-W/2,y=r()*600-300,rr=.4+r()*maxR;o+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="${col}" opacity="${(.3+r()*.6).toFixed(2)}"/>`}
 return twice(ox=>`<g transform="translate(${ox+W/2-W/2} 0)">${o}</g>`)};
const rays=(col:string,op:number)=>twice(ox=>[...Array(5)].map((_,k)=>{const x=ox-300+k*150;return `<path d="M${x-20} -320 L${x+20} -320 L${x+120} 320 L${x+40} 320Z" fill="${col}" opacity="${op}"/>`}).join(''));
const blobs=(n:number,col:string,op:number,seed:number,rmin:number,rmax:number,ymin:number,ymax:number)=>{const r=rnd(seed);let o='';for(let k=0;k<n;k++)o+=`<ellipse cx="${(r()*W-W/2).toFixed(0)}" cy="${(ymin+r()*(ymax-ymin)).toFixed(0)}" rx="${(rmin+r()*(rmax-rmin)).toFixed(0)}" ry="${((rmin+r()*(rmax-rmin))*.55).toFixed(0)}" fill="${col}" opacity="${op}"/>`;return twice(ox=>`<g transform="translate(${ox} 0)">${o}</g>`)};
const weeds=(n:number,col:string,seed:number,h:number)=>{const r=rnd(seed);let o='';for(let k=0;k<n;k++){const x=r()*W-W/2,hh=h*(.5+r()*.6),b=(r()-.5)*30;o+=`<path d="M${x.toFixed(0)} 170 Q${(x+b).toFixed(0)} ${(170-hh*.6).toFixed(0)} ${(x-b*.4).toFixed(0)} ${(170-hh).toFixed(0)}" stroke="${col}" stroke-width="${(3+r()*4).toFixed(0)}" fill="none" stroke-linecap="round" opacity=".8"/>`}
 return twice(ox=>`<g transform="translate(${ox} 0)">${o}</g>`)};
const blocks=(n:number,col:string,seed:number,base:number,hmin:number,hmax:number,lit:string)=>{const r=rnd(seed);let o='';for(let k=0;k<n;k++){const x=-W/2+k*W/n,w=W/n*(.6+r()*.35),hh=hmin+r()*(hmax-hmin);
  o+=`<rect x="${x.toFixed(0)}" y="${(base-hh).toFixed(0)}" width="${w.toFixed(0)}" height="${(hh+200).toFixed(0)}" fill="${col}"/>`;if(lit&&r()>.4)o+=`<rect x="${(x+w*.3).toFixed(0)}" y="${(base-hh+8).toFixed(0)}" width="4" height="4" fill="${lit}" opacity=".7"/>`}
 return twice(ox=>`<g transform="translate(${ox} 0)">${o}</g>`)};
const sky=(a:string,b:string,op=.6)=>`<rect x="-500" y="-400" width="1000" height="800" fill="url(#sky)" opacity="${op}"/><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;

/* for each era: the sky (still), then the far, mid and near layers that drift */
export function layers(era:number):[string,string,string,string]{switch(era){
 case 1:return[sky('#0d6b6a','#022a2e'),rays('#bff7e3',.05),blobs(10,'#7cf2c4',.06,11,8,22,-140,120),hills(160,30,7,'#021d20',.9,12)];
 case 2:return[sky('#3a1f4a','#120a1f',.55),rays('#ffd0ea',.05),blobs(12,'#ff9bd2',.07,21,6,18,-140,120),hills(160,40,6,'#1a0b1f',.9,22)+weeds(9,'#5a2a4a',23,60)];
 case 3:return[sky('#0f5a78','#03202e'),rays('#d8f6ff',.06),weeds(14,'#2f7a5a',31,140),hills(162,30,8,'#06222a',.95,32)];
 case 4:return[sky('#7cc6e8','#2a6a52',.5),'',hills(60,70,5,'#4a7a8a',.45,41)+hills(100,50,7,'#3f7f4a',.55,42),hills(150,35,9,'#2a5a22',.9,43)+weeds(16,'#4f9a3a',44,30)];
 case 5:return[sky('#1a1840','#3a2a1a',.6),stars(60,'#fff3c9',51),hills(90,80,4,'#2a2238',.7,52),hills(160,30,8,'#1a140a',.95,53)];
 case 6:return[sky('#f0c070','#7a4a2a',.35),blobs(6,'#fff3d0',.12,61,30,70,-130,-60),hills(110,50,5,'#7a5a3a',.45,62),hills(165,20,9,'#3b2f1a',.85,63)];
 case 7:return[sky('#3a4a5a','#151a20',.6),blobs(8,'#8a9aaa',.08,71,40,90,-140,0),blocks(16,'#1f2a33',72,140,40,140,'#7fd8ff'),blocks(10,'#0e151a',73,160,20,70,'')];
 case 8:return[sky('#0a0a24','#000008',.7),stars(80,'#ffffff',81,1.2),blobs(5,'#6b4fd8',.08,82,60,140,-120,120)+stars(30,'#ffe0b0',83,1.8),blobs(7,'#2a2a3a',.9,84,6,16,-150,150)];
 case 9:return[sky('#1a0a2a','#05000a',.7),stars(110,'#ffd0f0',91,1),blobs(6,'#ff7ad9',.07,92,70,160,-140,140),stars(40,'#ffffff',93,2)];
 default:return[sky('#120a30','#000',.75),stars(100,'#e6dcff',101,1.1),blobs(5,'#b9a6ff',.07,102,80,180,-140,140),stars(30,'#ffffff',103,2.2)]}}

/* drift speed of each layer, in viewBox units per second: far, mid, near */
export const SPEED=[2,6,14];
export const driftX=(t:number,k:number)=>W/2-((t*SPEED[k])%W);
