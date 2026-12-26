// Звук сайта: всё синтезируется в браузере, готовых записей нет
(()=>{
const KEY='ml-sound',sel=document.getElementById('snd'),BAR=6;
// Движок отделён от страницы, чтобы его можно было проверить без колонок
function engine(ctx){
 const master=ctx.createGain(),comp=ctx.createDynamicsCompressor(),rev=ctx.createConvolver(),wet=ctx.createGain(),music=ctx.createGain(),sig=ctx.createGain();
 const n=Math.floor(ctx.sampleRate*2.6),ir=ctx.createBuffer(2,n,ctx.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}
 rev.buffer=ir;wet.gain.value=.35;master.gain.value=1;music.gain.value=0;sig.gain.value=1.1;
 music.connect(master);sig.connect(master);music.connect(rev);sig.connect(rev);rev.connect(wet).connect(master);master.connect(comp).connect(ctx.destination);
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 // Одна нота: частота, начало, длина, громкость, тип волны, срез фильтра, частота в конце
 const tone=(out,f,t,len,vol,type='sine',cut=0,to=0,att=.008,hold=0)=>{
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);if(hold){g.gain.setValueAtTime(vol,t+hold);g.gain.linearRampToValueAtTime(0,t+len)}else g.gain.exponentialRampToValueAtTime(.0001,t+len);
  if(cut){const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;o.connect(q).connect(g)}else o.connect(g);
  g.connect(out);o.start(t);o.stop(t+len+.05)};
 const hiss=(out,t,len,vol,freq)=>{const s=ctx.createBufferSource(),q=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;q.type='bandpass';q.frequency.value=freq;q.Q.value=1.2;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(q).connect(g).connect(out);s.start(t,Math.random()*.4,len)};
 const metal=(out,t,vol)=>{[211,347,563,887,1319].forEach((f,i)=>tone(out,f,t,1.8/(i*.5+1),vol/(i+1)));hiss(out,t,.12,vol,2600)};
 // Четыре такта: низкий гул, медленный аккорд, удар поршня и редкий металл
 const CH=[[82.4,123.5,164.8,196],[65.4,130.8,164.8,196],[73.4,110,146.8,220],[61.7,123.5,155.6,185]];
 const bar=(k,t)=>{const c=CH[k%4];
  for(const d of[-.35,.35])tone(music,c[0]+d,t,BAR+1.6,.13,'sawtooth',300,0,1.6,BAR);
  c.slice(1).forEach((f,i)=>{tone(music,f,t+i*.25,BAR+2.2,.06,'sawtooth',1100,0,2.2,BAR);tone(music,f*2.003,t+i*.25,BAR+2.2,.03,'triangle',0,0,2.6,BAR)});
  // Пульс из средних нот: его слышно и на маленьких динамиках ноутбука и телефона
  [0,2,1,2,3,2,1,2,0,2,1,3,2,1,3,2].forEach((n,i)=>{const f=c[n]*(n?2:4),a=i%4?.075:.13;tone(music,f,t+i*.375,.34,a,'sawtooth',i%4?1500:2300);tone(music,f*1.004,t+i*.375,.3,a*.6,'square',1200)});
  for(let b=0;b<4;b++){tone(music,150,t+b*1.5,.5,.42,'sine',0,46);hiss(music,t+b*1.5,.05,.16,900);hiss(music,t+b*1.5+.75,.16,.13,1900)}
  metal(music,t+(k%2?4.5:5.25),.06);
  if(k%4===2)[329.6,293.7,246.9].forEach((f,i)=>{tone(music,f*2,t+1.5+i*1.5,2.4,.13,'triangle',0,0,.05);tone(music,f,t+1.5+i*1.5,2.4,.07,'sawtooth',1800,0,.05)})};
 const S={
  tick:t=>{tone(sig,1400,t,.05,.12,'square',2400,900);hiss(sig,t,.03,.08,3500)},
  run:t=>{tone(sig,140,t,.38,.22,'sawtooth',900,560);hiss(sig,t,.3,.05,1500)},
  done:t=>tone(sig,660,t,.16,.16,'triangle'),
  ok:t=>[329.6,493.9,659.3].forEach((f,i)=>{tone(sig,f,t+i*.09,.5,.24,'triangle');tone(sig,f/2,t+i*.09,.4,.08,'sawtooth',900)}),
  no:t=>{for(const i of[0,.17])tone(sig,155,t+i,.15,.26,'sawtooth',800,116)},
  level:t=>{[164.8,247,329.6,493.9,659.3].forEach((f,i)=>tone(sig,f,t+i*.11,.9,.18,'sawtooth',1500));metal(sig,t+.55,.12)}};
 return{ctx,master,music,bar,play:k=>S[k]&&S[k](ctx.currentTime+.01),at:(k,t)=>S[k](t)};
}
window.courseSoundEngine=engine;
const hint=document.getElementById('sndon');
// Кнопка видна, пока браузер не разрешил звук
const tell=()=>{hint.hidden=hush||mode!=='all'||!!E&&E.ctx.state==='running'};
let E=null,timer=0,k=0,next=0,mode='all',last=0,hush=false;
try{mode=localStorage.getItem(KEY)||'all'}catch{}
if(![...sel.options].some(o=>o.value===mode))mode='all';
sel.value=mode;
const plan=()=>{while(next<E.ctx.currentTime+2.5)E.bar(k++,Math.max(next,E.ctx.currentTime+.05)),next=Math.max(next,E.ctx.currentTime+.05)+BAR};
// Должна ли музыка звучать сейчас: сверяемся после каждой перемены, чтобы она не застряла в тишине
let live=false;
const sync=force=>{if(!E)return;const c=E.ctx,want=!hush&&(force||!document.hidden);if(c.state==='running')live=true;if(want&&c.state!=='running')c.resume().catch(()=>{});else if(!want&&c.state==='running')c.suspend().catch(()=>{});tell()};
setInterval(()=>{if(live&&E&&E.ctx.state!=='running'&&!hush&&!document.hidden)sync()},1000);
function apply(force){
 if(mode==='off'){clearInterval(timer);timer=0;if(E){const c=E.ctx;E.master.gain.setTargetAtTime(0,c.currentTime,.05);E=null;setTimeout(()=>c.close(),400)}return tell()}
 if(!E){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;E=engine(new C);k=next=0;E.ctx.onstatechange=()=>{if(E&&E.ctx.state==='running')live=true;tell()}}
 sync(force);
 E.music.gain.setTargetAtTime(mode==='all'?.6:0,E.ctx.currentTime,mode==='all'?1:.2);
 if(mode==='all'&&!timer){plan();timer=setInterval(()=>{if(E&&E.ctx.state==='running')plan()},500)}
 if(mode!=='all'){clearInterval(timer);timer=0}
 tell();
}
sel.onchange=()=>{mode=sel.value;try{localStorage.setItem(KEY,mode)}catch{}apply();if(E)E.play('done')};
// Музыка включена по умолчанию, но браузер обычно разрешает звук только после первого нажатия: пробуем сразу и ждём его
const wake=()=>{if(!hush&&mode!=='off'&&(!E||E.ctx.state!=='running'))apply(true)};
for(const v of['pointerdown','touchend','click','keydown'])addEventListener(v,wake,true);apply();
document.addEventListener('visibilitychange',()=>sync());
// Пока идёт видео, музыка и сигналы молчат
addEventListener('course:hush',e=>{if(hush===e.detail)return;hush=e.detail;sync(!hush);tell()});
addEventListener('course:sound',e=>{if(E){last=performance.now();E.play(e.detail)}});
// Обычные кнопки и ссылки щёлкают, если действие не подало свой сигнал
document.addEventListener('click',e=>{if(E&&e.target.closest('button,a,summary')&&performance.now()-last>60)E.play('tick')});
})();
