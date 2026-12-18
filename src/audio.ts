// Sound effects and background music, all made live with Web Audio (no sound files, nothing copyrighted).
// Settings live in localStorage so a reset of the game keeps them.
import {Capacitor} from '@capacitor/core';
import {registerPlugin} from '@capacitor/core';
export const Buzz=registerPlugin<{buzz(o:{ms:number}):Promise<void>}>('Buzz');
const KEY='mutate_audio';
/* m, s, h: music, sound and vibration on or off; mv, sv: music and sound volume, 0 to 1 */
export const set:{m:number,s:number,h:number,mv:number,sv:number}=(()=>{const d={m:1,s:1,h:1,mv:1,sv:1};try{return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return d}})();
const SG=()=>set.s?.55*set.sv:0,MG=()=>set.m?.32*set.mv:0;
const saveSet=()=>{try{localStorage.setItem(KEY,JSON.stringify(set))}catch(e){}};
let ctx:AudioContext|null=null,master:GainNode,sfxG:GainNode,musG:GainNode,verb:ConvolverNode,noiseBuf:AudioBuffer;
let era=1,held=false;
/* silence everything while a video ad plays (called by main.ts around every ad) */
export function hold(on:boolean){held=on;if(!ctx)return;if(on)ctx.suspend();else if(!document.hidden)ctx.resume()}

/* the audio context can only start after a tap */
export function unlock(){if(ctx){if(ctx.state=='suspended'&&!document.hidden&&!held)ctx.resume();return}
 const AC=(window as any).AudioContext||(window as any).webkitAudioContext;if(!AC)return;ctx=new AC();const c=ctx!;
 master=c.createGain();master.gain.value=.9;master.connect(c.destination);
 sfxG=c.createGain();sfxG.gain.value=SG();sfxG.connect(master);
 musG=c.createGain();musG.gain.value=MG();musG.connect(master);
 /* a soft room echo for the music and the bells */
 verb=c.createConvolver();const len=c.sampleRate*2.2,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3}verb.buffer=ir;
 const vg=c.createGain();vg.gain.value=.35;verb.connect(vg);vg.connect(master);
 noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 startMusic()}
addEventListener('pointerdown',unlock,{capture:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else if(!held)ctx.resume()});

export function toggle(k:'m'|'s'|'h'){set[k]=set[k]?0:1;if(k=='m'&&set.m&&!set.mv)set.mv=.5;if(k=='s'&&set.s&&!set.sv)set.sv=.5;saveSet();if(k=='h'){buzz(set.h?60:0);return}unlock();if(!ctx)return;const t=ctx.currentTime;
 if(k=='s')sfxG.gain.setTargetAtTime(SG(),t,.05);else musG.gain.setTargetAtTime(MG(),t,.3)}
/* a volume slider: moving it above 0 also turns that sound on, and the sound slider plays a short sample */
export function vol(k:'mv'|'sv',v:number){set[k]=Math.max(0,Math.min(1,v));const on=k=='mv'?'m':'s';if(set[k]>0)set[on]=1;saveSet();unlock();if(!ctx)return;const t=ctx.currentTime;
 if(k=='sv'){sfxG.gain.setTargetAtTime(SG(),t,.03);SFX.tap()}else musG.gain.setTargetAtTime(MG(),t,.1)}
export function setEra(n:number){era=Math.max(1,Math.min(10,n||1))}

/* ---------- building blocks ---------- */
const mtof=m=>440*2**((m-69)/12);
function tone(f:number,dur:number,o:{type?:OscillatorType,vol?:number,at?:number,to?:number,wet?:number,delay?:number,out?:AudioNode}={}){if(!ctx)return;const c=ctx,t=c.currentTime+(o.delay||0);
 const os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+dur);
 const v=o.vol??.3,a=o.at??.005;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 os.connect(g);g.connect(o.out||sfxG);if(o.wet){const w=c.createGain();w.gain.value=o.wet;g.connect(w);w.connect(verb)}os.start(t);os.stop(t+dur+.05)}
function noise(dur:number,o:{f?:number,to?:number,q?:number,type?:BiquadFilterType,vol?:number,delay?:number,at?:number}={}){if(!ctx)return;const c=ctx,t=c.currentTime+(o.delay||0);
 const s=c.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=c.createBiquadFilter();fl.type=o.type||'bandpass';fl.frequency.setValueAtTime(o.f||1000,t);if(o.to)fl.frequency.exponentialRampToValueAtTime(o.to,t+dur);fl.Q.value=o.q??1;
 const g=c.createGain(),v=o.vol??.3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at??.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(sfxG);s.start(t);s.stop(t+dur+.05)}
const bell=(m:number,d=0,v=.18)=>{tone(mtof(m),1.2,{vol:v,wet:.6,delay:d});tone(mtof(m)*2.01,.6,{vol:v*.35,delay:d});tone(mtof(m)*3.02,.3,{vol:v*.15,delay:d})};

/* ---------- sound effects ---------- */
let lastTap=0;
export const SFX:any={
 tap:()=>{const n=performance.now();if(n-lastTap<70)return;lastTap=n;const f=520+Math.random()*160;tone(f,.09,{vol:.16,to:f*1.5});tone(f*2,.05,{vol:.05,type:'triangle'})},
 crit:()=>{tone(880,.12,{type:'triangle',vol:.18});tone(1320,.22,{type:'triangle',vol:.16,delay:.06,wet:.3});noise(.12,{f:4000,vol:.06})},
 buy:()=>{tone(660,.07,{type:'square',vol:.05});tone(990,.1,{type:'triangle',vol:.12,delay:.05})},
 nope:()=>tone(160,.12,{type:'square',vol:.05,to:120}),
 divide:()=>{tone(300,.25,{vol:.2,to:600});tone(450,.25,{vol:.12,to:900,delay:.05})},
 merge:()=>{tone(400,.2,{vol:.18,to:900,type:'triangle'});bell(84,.12,.08)},
 drip:()=>tone(1200,.08,{vol:.06,to:700}),
 stir:()=>noise(.15,{f:900,to:1800,vol:.08,q:3}),
 card:()=>[72,76,79].forEach((m,i)=>tone(mtof(m),.25,{type:'triangle',vol:.12,delay:i*.06,wet:.3})),
 epic:()=>{[72,76,79,84,88].forEach((m,i)=>tone(mtof(m),.35,{type:'triangle',vol:.12,delay:i*.07,wet:.5}));noise(.5,{f:6000,vol:.04,delay:.2,type:'highpass'})},
 ready:()=>{bell(79,0,.1);bell(86,.1,.08)},
 gold:()=>{bell(88,0,.14);bell(91,.08,.12);bell(96,.16,.1)},
 ach:()=>{bell(76,0,.14);bell(83,.12,.14);bell(88,.24,.12)},
 prestige:()=>{noise(1.1,{f:300,to:5000,vol:.12,q:.7,at:.4});[60,67,72,76].forEach((m,i)=>tone(mtof(m),1.4,{type:'triangle',vol:.08,delay:.5+i*.04,wet:.7}))},
 era:()=>{[[60,64,67],[65,69,72],[67,71,74],[72,76,79,84]].forEach((ch,j)=>ch.forEach(m=>tone(mtof(m),j==3?1.6:.45,{type:'triangle',vol:.07,delay:j*.28,wet:.6})));noise(1.5,{f:8000,vol:.03,delay:.84,type:'highpass'})},
 boom:()=>{tone(90,1.2,{vol:.35,to:30});noise(1.2,{f:400,to:80,vol:.25,type:'lowpass'})},
 hit:()=>{tone(988,.08,{type:'square',vol:.05});tone(1480,.12,{type:'triangle',vol:.1,delay:.03})},
 miss:()=>tone(140,.15,{type:'sawtooth',vol:.05,to:110}),
 dig:()=>{noise(.12,{f:500,vol:.22,type:'lowpass'});tone(110,.1,{vol:.15,to:70})},
 find:()=>{noise(.1,{f:500,vol:.18,type:'lowpass'});bell(84,.05,.1)},
 fossil:()=>{noise(.1,{f:500,vol:.18,type:'lowpass'});[76,79,83,88].forEach((m,i)=>bell(m,.08+i*.09,.1))},
 vent:()=>noise(.35,{f:3000,to:1200,vol:.12,type:'highpass',at:.02}),
 spill:()=>{noise(.6,{f:600,to:150,vol:.2,type:'lowpass'});tone(300,.5,{type:'sawtooth',vol:.05,to:80})},
 bottle:()=>{tone(500,.1,{vol:.12,to:800});tone(800,.15,{vol:.1,delay:.08,to:1200})},
 launch:()=>{noise(1.2,{f:200,to:3000,vol:.16,q:.8,at:.2});tone(120,1,{vol:.12,to:600,type:'triangle'})},
 land:()=>{bell(72,0,.1);bell(79,.15,.1)},
 mission:()=>{bell(79,0,.12);bell(84,.1,.12);bell(91,.2,.1)},
 chest:()=>{[72,76,79,84,91].forEach((m,i)=>tone(mtof(m),.5,{type:'triangle',vol:.1,delay:i*.08,wet:.5}));noise(.6,{f:7000,vol:.04,delay:.3,type:'highpass'})},
 combo:()=>{tone(700,.1,{type:'triangle',vol:.1,to:1400});tone(1400,.1,{vol:.06,delay:.05})},
 mile:()=>{bell(76,0,.1);bell(83,.07,.1);bell(88,.14,.09)}};
/* vibration (Android WebView supports it): short, only for moments that matter */
const BUZZ:any={mile:[25,40,25],crit:25,merge:35,gold:[30,50,30],ach:[35,60,35],era:[40,70,40,70,70],prestige:[50,90,70],boom:90,card:30,epic:[35,50,55],ready:[30,50,30],mission:[30,50,40],chest:[40,60,40,60,80],land:35,hit:20,fossil:[30,50,30]};
/* native vibration through the Capacitor Haptics plugin (the WebView's navigator.vibrate often does nothing on phones); the browser build falls back to navigator.vibrate */
const NATIVE=Capacitor.isNativePlatform();
function pulse(ms:number){if(NATIVE)Buzz.buzz({ms:Math.max(30,Math.round(ms))}).catch(()=>{});else try{navigator.vibrate?.(ms)}catch(e){}}
export function buzz(p:number|number[]){if(!set.h||!p)return;
 if(!Array.isArray(p)){pulse(p);return}
 let t=0;p.forEach((ms,i)=>{if(i%2==0)setTimeout(()=>pulse(ms),t);t+=ms});}
export function sfx(k:string){if(set.h&&BUZZ[k])buzz(BUZZ[k]);if(!ctx||!set.s)return;try{SFX[k]?.()}catch(e){}}

/* ---------- music: a slow generative piece, a different mood per era ---------- */
/* root note, scale and tempo for each era: warm and watery early, bigger and stranger later */
const MOOD=[
 {r:57,sc:[0,2,4,7,9],bpm:66},{r:55,sc:[0,2,4,7,9],bpm:70},{r:53,sc:[0,3,5,7,10],bpm:72},{r:52,sc:[0,2,3,7,9],bpm:74},{r:50,sc:[0,2,5,7,9],bpm:78},
 {r:55,sc:[0,2,4,5,7,9,11],bpm:80},{r:52,sc:[0,2,3,5,7,8,10],bpm:84},{r:50,sc:[0,2,4,6,7,9,11],bpm:70},{r:49,sc:[0,1,5,7,8],bpm:64},{r:48,sc:[0,2,4,6,8,10],bpm:58}];
const CH=[[0,4,7],[5,9,12],[-3,0,4],[7,11,14]];
/* each era's extra layer: drips of water early on, a soft drum once there are tribes and cities, a steady arpeggio in space, high bells at the end */
const LAYER=['drip','drip','drip','drum','drum','drum','drum','arp','bell','bell'];
function layer(k:string,t:number,st:number,M:any){const c=ctx!;
 if(k=='drip'&&Math.random()<.12){const os=c.createOscillator(),g=c.createGain(),f=mtof(M.r+36+M.sc[Math.floor(Math.random()*M.sc.length)]);os.type='sine';os.frequency.setValueAtTime(f*1.5,t);os.frequency.exponentialRampToValueAtTime(f,t+.06);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.25);os.connect(g);g.connect(musG);const w=c.createGain();w.gain.value=.8;g.connect(w);w.connect(verb);os.start(t);os.stop(t+.3)}
 if(k=='drum'){if(st%8==0){const os=c.createOscillator(),g=c.createGain();os.type='sine';os.frequency.setValueAtTime(110,t);os.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);os.connect(g);g.connect(musG);os.start(t);os.stop(t+.32)}
  else if(st%4==2){const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf;f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);n.connect(f);f.connect(g);g.connect(musG);n.start(t,Math.random()*.5);n.stop(t+.08)}}
 if(k=='arp'&&st%2==0){const ch=CH[(bar+CH.length-1)%CH.length],m=M.r+12+ch[(st/2)%3]+(st%8>=4?12:0);pluck(m,t,.025)}
 if(k=='bell'&&st%8==4&&Math.random()<.5){const m=M.r+24+M.sc[Math.floor(Math.random()*M.sc.length)];pluck(m+12,t,.03);pluck(m+19,t+.02,.012)}}
let nextT=0,step=0,bar=0,timer:any=0;
function startMusic(){if(timer||!ctx)return;nextT=ctx.currentTime+.3;timer=setInterval(sched,120)}
function pad(m:number,t:number,dur:number){const c=ctx!;for(const det of[-6,6]){const os=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();os.type='triangle';os.frequency.value=mtof(m);os.detune.value=det;f.type='lowpass';f.frequency.value=900;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+dur*.35);g.gain.linearRampToValueAtTime(0,t+dur);os.connect(f);f.connect(g);g.connect(musG);const w=c.createGain();w.gain.value=.5;g.connect(w);w.connect(verb);os.start(t);os.stop(t+dur+.1)}}
function pluck(m:number,t:number,v=.07){const c=ctx!;const os=c.createOscillator(),g=c.createGain();os.type='sine';os.frequency.value=mtof(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);
 os.connect(g);g.connect(musG);const w=c.createGain();w.gain.value=.6;g.connect(w);w.connect(verb);os.start(t);os.stop(t+1.2)}
function sched(){if(!ctx||ctx.state!='running'||!set.m)return;const M=MOOD[era-1],beat=60/M.bpm/2;
 while(nextT<ctx.currentTime+.5){const t=nextT;
  if(step%16==0){const ch=CH[bar%CH.length];pad(M.r+ch[0],t,beat*16);pad(M.r+ch[1],t,beat*16);pad(M.r+ch[2]+(bar%2?12:0),t,beat*16);pluck(M.r-12+ch[0],t,.06);bar++}
  if(Math.random()<(step%4==0?.55:.22)){const deg=M.sc[Math.floor(Math.random()*M.sc.length)],oct=Math.random()<.3?24:12;pluck(M.r+deg+oct,t,.035+Math.random()*.03)}
  layer(LAYER[era-1],t,step,M);
  step++;nextT+=beat}}
