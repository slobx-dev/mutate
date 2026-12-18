// Small visual effects shared by the game and the Lab. CSS lives in style.css (v0.14 section).
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('batt');

/* a burst of dots flying out from a point (page coordinates) */
export function sparks(x:number,y:number,col='#ffd166',n=12,dist=70){if(reduce())return;
 for(let i=0;i<n;i++){const d=document.createElement('i');d.className='spark';const a=Math.random()*6.283,r=dist*(.5+Math.random()*.7);
  d.style.cssText=`left:${x}px;top:${y}px;background:${col};--dx:${(Math.cos(a)*r).toFixed(0)}px;--dy:${(Math.sin(a)*r).toFixed(0)}px;--s:${(.6+Math.random()*.8).toFixed(2)}`;
  document.body.appendChild(d);setTimeout(()=>d.remove(),750)}}
export function sparksAt(el:Element|null,col?,n?,dist?){if(!el)return;const b=el.getBoundingClientRect();sparks(b.left+b.width/2,b.top+b.height/2,col,n,dist)}

/* an expanding ring (page coordinates) */
export function ring(x:number,y:number,col='#7cf2c4',size=120){if(reduce())return;const d=document.createElement('i');d.className='ringfx';d.style.cssText=`left:${x}px;top:${y}px;border-color:${col};--z:${size}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),650)}

/* replay a CSS animation class on an element */
export function play(el:Element|null,cls:string){if(!el)return;el.classList.remove(cls);void (el as HTMLElement).offsetWidth;el.classList.add(cls)}

/* full-screen moment for a new era or a big reset */
export function banner(title:string,sub:string,col:string){if(reduce())return;const d=document.createElement('div');d.className='erafx';d.style.setProperty('--c',col);
 d.innerHTML=`<i class="w1"></i><i class="w2"></i><b>${title}</b><span>${sub}</span>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1900)}
