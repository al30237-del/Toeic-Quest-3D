// Procedural Web Audio: looping themes, positional-ish ambience and sound effects. No audio files are needed.
// Named Sound (not Audio) to avoid shadowing the browser's Audio constructor.
const Sound=(()=>{
 const KEY='toeic-quest.audio';
 let ctx=null,master,music,sfx,amb,noiseBuf,timer=null,theme=null,want=null,step=0,nextT=0,muted=false,duckUntil=0;
 const ambient={water:null,wind:null,birds:0,lv:{water:0,wind:.3,birds:.5}};
 try{muted=JSON.parse(localStorage.getItem(KEY)||'{}').muted===true}catch{}
 const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10]};
 const THEMES={
  village:{bpm:92,root:53,scale:'major',chords:[0,5,3,4],arp:[0,4,7,4,2,4,7,4],
   melody:[[4,2],[5,1],[4,1],[2,2],[0,2],[1,2],[2,1],[4,1],[2,4],[null,4],[4,2],[5,1],[7,1],[8,2],[7,2],[5,2],[4,1],[2,1],[4,4],[null,4],
           [7,2],[8,1],[7,1],[5,2],[4,2],[5,2],[4,1],[2,1],[1,4],[null,4],[2,2],[4,1],[5,1],[4,2],[2,2],[1,2],[2,1],[1,1],[0,4],[null,4]],lead:'flute',pad:.05},
  meadow:{bpm:104,root:55,scale:'major',chords:[0,4,5,3],arp:[0,4,7,9,7,4,2,4],
   melody:[[7,1],[9,1],[11,2],[9,2],[7,2],[4,4],[5,2],[7,2],[null,4],[11,1],[12,1],[14,2],[12,2],[11,2],[9,4],[7,4],[null,4],
           [4,2],[5,1],[7,1],[9,2],[7,2],[5,2],[4,2],[2,4],[null,4],[4,2],[7,2],[5,2],[2,2],[0,6],[null,2]],lead:'flute',pad:.045},
  field:{bpm:84,root:57,scale:'dorian',chords:[0,3,5,4],arp:[0,2,4,7,4,2,0,4],
   melody:[[4,3],[3,1],[2,2],[0,2],[1,4],[null,4],[2,3],[3,1],[4,2],[6,2],[4,4],[null,4],[7,3],[6,1],[4,2],[3,2],[2,4],[null,4],[1,3],[2,1],[3,2],[1,2],[0,4],[null,4]],lead:'flute',pad:.06},
  battle:{bpm:144,root:50,scale:'minor',chords:[0,5,2,6],arp:[0,7,0,7,3,7,0,7],drums:true,bass8:true,
   melody:[[7,2],[6,1],[7,1],[4,2],[3,2],[4,3],[2,1],[0,4],[7,2],[8,1],[9,1],[11,2],[9,2],[8,4],[7,4],
           [4,2],[6,2],[7,2],[9,2],[8,3],[7,1],[6,4],[4,2],[3,2],[2,2],[3,2],[4,8]],lead:'square',pad:.04}
 };
 function init(){
  if(ctx)return true;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  try{ctx=new AC()}catch{return false}
  master=ctx.createGain();master.gain.value=muted?0:.8;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
  master.connect(comp);comp.connect(ctx.destination);
  music=ctx.createGain();music.gain.value=.38;music.connect(master);
  sfx=ctx.createGain();sfx.gain.value=.7;sfx.connect(master);
  amb=ctx.createGain();amb.gain.value=.5;amb.connect(master);
  // a little room reverb for music
  const conv=ctx.createConvolver(),len=ctx.sampleRate*1.8,ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  conv.buffer=ir;const wet=ctx.createGain();wet.gain.value=.22;music.connect(conv);conv.connect(wet);wet.connect(master);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  startAmbient();
  timer=setInterval(schedule,90);
  return true;
 }
 // Audio may only start after a user gesture.
 const unlock=()=>{if(init()){ctx.resume?.();if(want&&!theme)play(want)}};
 ['pointerdown','keydown','touchstart'].forEach(e=>window.addEventListener(e,unlock,{passive:true}));
 const midi=n=>440*Math.pow(2,(n-69)/12);
 function env(g,t,a,d,peak,sustain=0){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,sustain||.0001),t+a+d)}
 function voice(type,freq,t,dur,vol,dest,o={}){
  const os=ctx.createOscillator(),g=ctx.createGain();os.type=type;os.frequency.setValueAtTime(freq,t);
  if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+dur);
  if(o.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.2;lg.gain.value=freq*.006;l.connect(lg);lg.connect(os.frequency);l.start(t+.12);l.stop(t+dur+.3)}
  let node=os;
  if(o.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lpEnd)f.frequency.exponentialRampToValueAtTime(o.lpEnd,t+dur);os.connect(f);node=f}
  node.connect(g);g.connect(dest);
  const a=o.a??.005;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);
  if(o.hold){g.gain.setValueAtTime(vol,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}else g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  os.start(t);os.stop(t+dur+.05);
 }
 function noise(t,dur,vol,dest,type='bandpass',freq=1200,q=1,o={}){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q;
  if(o.sweep)f.frequency.exponentialRampToValueAtTime(o.sweep,t+dur);
  s.connect(f);f.connect(g);g.connect(dest);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(o.a??.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.start(t,Math.random());s.stop(t+dur+.05);
 }
 const deg=(th,d)=>{const sc=SCALES[th.scale];return th.root+12*Math.floor(d/7)+sc[((d%7)+7)%7]};
 function schedule(){
  if(!ctx||!theme)return;
  const th=THEMES[theme],spb=60/th.bpm/2;
  if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
  const duck=ctx.currentTime<duckUntil?.25:1;music.gain.setTargetAtTime(.38*duck,ctx.currentTime,.15);
  while(nextT<ctx.currentTime+.35){
   const t=nextT,bar=Math.floor(step/8),s=step%8,chord=th.chords[bar%th.chords.length];
   // pad on bar start
   if(s===0)for(const k of [0,2,4]){const n=deg(th,chord+k)+12;voice('sawtooth',midi(n),t,spb*8.2,th.pad,music,{a:.5,hold:true,lp:900});voice('sawtooth',midi(n)*1.004,t,spb*8.2,th.pad*.7,music,{a:.5,hold:true,lp:700})}
   // bass
   if(th.bass8||s%4===0)voice('triangle',midi(deg(th,chord)-12),t,spb*(th.bass8?.9:3.6),th.bass8?.2:.24,music,{lp:600});
   // arpeggio
   voice('triangle',midi(deg(th,chord)+th.arp[s]+12),t,spb*1.6,.06,music,{lp:2600,lpEnd:700});
   // melody
   if(th.mIdx===undefined||th.mStep<=0){
    th.mIdx=((th.mIdx??-1)+1)%th.melody.length;const [d,len]=th.melody[th.mIdx];th.mStep=len;
    if(d!==null){const f=midi(deg(th,d)+24);if(th.lead==='square'){voice('square',f,t,spb*len*.95,.035,music,{lp:2400});voice('sawtooth',f*1.005,t,spb*len*.95,.02,music,{lp:1800})}else voice('sine',f,t,spb*len*1.05,.085,music,{a:.04,vib:true,hold:true})}
   }
   th.mStep--;
   if(th.drums){
    if(s%4===0){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(music);o.start(t);o.stop(t+.22)}
    if(s===2||s===6)noise(t,.16,.25,music,'bandpass',1800,.8);
    noise(t,.04,.06,music,'highpass',7000,1);
   }
   step++;nextT+=spb;
  }
 }
 function play(name){
  want=name;if(!ctx||theme===name)return;
  theme=name;step=0;const th=THEMES[name];if(th){th.mIdx=undefined;th.mStep=0}nextT=ctx.currentTime+.1;
 }
 function stopMusic(){theme=null;want=null}
 function startAmbient(){
  const mk=(type,freq,q)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(amb);s.start();return {g,f}};
  ambient.water=mk('lowpass',900,.5);ambient.wind=mk('bandpass',420,.6);
  setInterval(()=>{
   if(!ctx||muted)return;
   const t=ctx.currentTime;
   ambient.wind.f.frequency.setTargetAtTime(300+Math.random()*300,t,1.5);
   if(Math.random()<ambient.lv.birds*.6){const base=2200+Math.random()*1800,n=2+Math.random()*4|0;for(let i=0;i<n;i++)voice('sine',base,t+i*.09,.08,.03*ambient.lv.birds,amb,{slide:base*(1.2+Math.random()*.5)})}
  },900);
 }
 function setAmbient(lv){Object.assign(ambient.lv,lv);if(!ctx)return;const t=ctx.currentTime;ambient.water.g.gain.setTargetAtTime(.25*ambient.lv.water,t,.3);ambient.wind.g.gain.setTargetAtTime(.06*ambient.lv.wind,t,.8)}
 // ---- effects ----
 const FX={
  step:(t)=>noise(t,.07,.05,sfx,'lowpass',500+Math.random()*300,1),
  pickup:(t)=>[0,4,7,12].forEach((n,i)=>voice('triangle',midi(84+n),t+i*.06,.35,.12,sfx)),
  chest:(t)=>{noise(t,.35,.12,sfx,'bandpass',300,3,{sweep:900});[0,4,7,11,14].forEach((n,i)=>voice('sine',midi(76+n),t+.25+i*.07,.6,.12,sfx))},
  coin:(t)=>{voice('square',1318,t,.08,.05,sfx);voice('square',1760,t+.07,.25,.05,sfx)},
  slash:(t)=>noise(t,.22,.3,sfx,'bandpass',900,1.5,{sweep:4000}),
  cast:(t)=>{voice('sine',300,t,.45,.12,sfx,{slide:1400});noise(t,.4,.08,sfx,'highpass',3000,1,{a:.2})},
  shoot:(t)=>{noise(t,.18,.2,sfx,'bandpass',2500,2,{sweep:800});voice('triangle',220,t,.08,.15,sfx)},
  hit:(t)=>{noise(t,.16,.35,sfx,'lowpass',1200,1);voice('sine',160,t,.2,.35,sfx,{slide:50})},
  crit:(t)=>{FX.hit(t);[0,7,12].forEach((n,i)=>voice('square',midi(79+n),t+.03*i,.2,.05,sfx))},
  hurt:(t)=>{voice('sawtooth',220,t,.25,.12,sfx,{slide:90,lp:900});noise(t,.12,.18,sfx,'lowpass',700,1)},
  heal:(t)=>[0,4,7,12,16].forEach((n,i)=>voice('sine',midi(72+n),t+i*.08,.7,.08,sfx,{vib:true})),
  skill:(t)=>{voice('sawtooth',110,t,1.1,.08,sfx,{slide:440,lp:2000});[0,7,12,19].forEach((n,i)=>voice('triangle',midi(72+n),t+.3+i*.1,.6,.09,sfx))},
  correct:(t)=>{voice('triangle',midi(84),t,.12,.1,sfx);voice('triangle',midi(91),t+.09,.3,.1,sfx)},
  wrong:(t)=>{voice('square',midi(52),t,.18,.06,sfx,{lp:900});voice('square',midi(49),t+.15,.3,.06,sfx,{lp:900})},
  victory:(t)=>{[0,4,7,12].forEach((n,i)=>voice('square',midi(72+n),t+i*.13,.3,.06,sfx,{lp:3000}));[0,4,7].forEach(n=>voice('triangle',midi(72+12+n),t+.55,1.4,.07,sfx,{hold:true}))},
  defeat:(t)=>[0,-1,-3,-5].forEach((n,i)=>voice('triangle',midi(67+n),t+i*.22,.4,.09,sfx)),
  ui:(t)=>voice('triangle',midi(88),t,.06,.05,sfx),
  talk:(t)=>voice('square',midi(76+Math.random()*7|0),t,.05,.025,sfx,{lp:2200}),
  open:(t)=>{voice('triangle',midi(79),t,.12,.08,sfx);voice('triangle',midi(86),t+.06,.18,.08,sfx)},
  quest:(t)=>{[0,4,7,12,7,12,16].forEach((n,i)=>voice('triangle',midi(72+n),t+i*.09,.3,.08,sfx))},
  levelup:(t)=>{[0,4,7,12,16,19,24].forEach((n,i)=>voice('square',midi(72+n),t+i*.07,.3,.05,sfx,{lp:4000}))},
  roar:(t)=>{voice('sawtooth',90,t,.5,.12,sfx,{slide:60,lp:600});noise(t,.45,.12,sfx,'lowpass',400,2)},
  splash:(t)=>noise(t,.4,.12,sfx,'lowpass',1600,1,{sweep:400})
 };
 function fx(name){if(!ctx||muted)return;const f=FX[name];if(f)try{f(ctx.currentTime+.01)}catch{}}
 function duck(sec=2.6){if(ctx)duckUntil=ctx.currentTime+sec}
 function toggle(){muted=!muted;try{localStorage.setItem(KEY,JSON.stringify({muted}))}catch{}if(ctx)master.gain.setTargetAtTime(muted?0:.8,ctx.currentTime,.05);if(!muted)unlock();return muted}
 return {play,stopMusic,fx,setAmbient,duck,toggle,get muted(){return muted},get theme(){return theme}};
})();
