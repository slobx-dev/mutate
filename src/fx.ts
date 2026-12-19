// Small visual effects shared by the game and the Lab. CSS lives in style.css (v0.14 section).
export const still=()=>reduce();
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
/* big moments: era change, Extinction, Mass extinction and Big Bang each get their own short scene before the title.
   Era: light bursts from the centre. Extinction: one meteor strikes, flash, the stage shakes.
   Mass extinction: three meteors, a red flash, a longer shake. Big Bang: everything falls into one point, then a white burst and rings. */
export function moment(kind:'era'|'ext'|'mass'|'bang',title:string,sub:string,col:string){
 if(reduce()){banner(title,sub,col);return}
 const d=document.createElement('div');d.className='moment m_'+kind;d.style.setProperty('--c',col);
 const met=(n:number)=>[...Array(n)].map((_,k)=>`<i class="met" style="--d:${k*.28}s;--x:${[0,-28,24][k]}vw"></i>`).join('');
 d.innerHTML=kind=='era'?`<i class="rays"></i>`:kind=='ext'?met(1)+`<i class="flash"></i>`:kind=='mass'?met(3)+`<i class="flash"></i>`:`<i class="pt"></i><i class="flash"></i><i class="rg r1"></i><i class="rg r2"></i><i class="rg r3"></i>`;
 document.body.appendChild(d);
 const st=document.getElementById('stage'),hit=kind=='era'?0:kind=='ext'?600:kind=='mass'?1150:1100;
 setTimeout(()=>{const cx=innerWidth/2,cy=innerHeight*.3;
  if(kind=='bang'){sparks(cx,cy,'#ffffff',40,Math.min(innerWidth,innerHeight)*.6);sparks(cx,cy,col,24,Math.min(innerWidth,innerHeight)*.45)}
  else if(kind=='era')sparks(cx,cy,col,22,140);else sparks(cx,cy,kind=='mass'?'#ff6b5a':'#ffb86b',kind=='mass'?30:18,kind=='mass'?220:150);
  if(st&&kind!='era'){st.classList.remove('shake','shake2');void st.offsetWidth;st.classList.add(kind=='ext'?'shake':'shake2');setTimeout(()=>st.classList.remove('shake','shake2'),900)}
  banner(title,sub,col)},hit);
 setTimeout(()=>d.remove(),hit+900)}

/* Keeps a scrolling list in place across a redraw. Call it before replacing the list's HTML; it notes the first
   button below the sticky header and where it sits on screen, and returns a function to call once the new list is
   completely filled in (not before: the new rows start empty and short, so the browser cuts the scroll back, and a
   position read at that moment is wrong). That function scrolls the same button (same id) back to the same place. */
export function scrollAnchor(box:HTMLElement):()=>void{
 const head=box.querySelector('.shead,.rhead') as HTMLElement|null,top=Math.max(box.getBoundingClientRect().top,head?head.getBoundingClientRect().bottom:0);
 let id='',y=0;for(const b of Array.from(box.querySelectorAll('button[id]')) as HTMLElement[]){if(head&&head.contains(b))continue;const r=b.getBoundingClientRect();if(r.height>0&&r.top>=top-1){id=b.id;y=r.top;break}}
 const st=box.scrollTop;
 return ()=>{const e=id?document.getElementById(id):null;if(e&&box.contains(e))box.scrollTop+=e.getBoundingClientRect().top-y;else box.scrollTop=st}}
