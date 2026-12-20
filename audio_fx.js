/* เสียงทั้งหมดสังเคราะห์สดด้วย Web Audio API — ไม่มีไฟล์เสียงภายนอก */
window.AU={ctx:null,mst:null,sfx:null,mus:null,nz:null,mute:false,last:{},onMute:null,
music:{kind:null,timer:null,next:0,step:0,wind:null},
init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.ctx=new A();
const c=this.ctx.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=8;c.connect(this.ctx.destination);
this.mst=this.ctx.createGain();this.mst.gain.value=this.mute?0:1;this.mst.connect(c);
this.sfx=this.ctx.createGain();this.sfx.gain.value=.5;this.sfx.connect(this.mst);
this.mus=this.ctx.createGain();this.mus.gain.value=.14;this.mus.connect(this.mst);
const n=this.ctx.sampleRate;this.nz=this.ctx.createBuffer(1,n,n);const ch=this.nz.getChannelData(0);
for(let i=0;i<n;i++)ch[i]=Math.random()*2-1}catch(e){this.ctx=null}},
tone(o){if(!this.ctx||this.mute)return;try{const t=this.ctx.currentTime+(o.at||0),s=this.ctx.createOscillator();
s.type=o.type||'sine';s.frequency.setValueAtTime(Math.max(1,o.f0),t);
if(o.f1)s.frequency.exponentialRampToValueAtTime(Math.max(1,o.f1),t+o.dur);
const g=this.ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.g||.2,t+(o.a||.006));
g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);s.connect(g);g.connect(o.dest||this.sfx);s.start(t);s.stop(t+o.dur+.06)}catch(e){}},
hiss(o){if(!this.ctx||this.mute||!this.nz)return;try{const t=this.ctx.currentTime+(o.at||0),s=this.ctx.createBufferSource();
s.buffer=this.nz;s.loop=true;const f=this.ctx.createBiquadFilter();f.type=o.ft||'bandpass';
f.frequency.setValueAtTime(o.f0||1000,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1),t+o.dur);
f.Q.value=o.q||1;const g=this.ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.g||.2,t+(o.a||.005));
g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);s.connect(f);f.connect(g);g.connect(o.dest||this.sfx);s.start(t);s.stop(t+o.dur+.06)}catch(e){}},
play(n){if(!this.ctx||this.mute)return;const now=performance.now(),gap=(n==='hit'||n==='arrow')?50:28;
if(this.last[n]&&now-this.last[n]<gap)return;this.last[n]=now;const T=o=>this.tone(o),N=o=>this.hiss(o);
switch(n){
case'click':T({type:'square',f0:700,f1:350,dur:.07,g:.1});break;
case'spawn':T({f0:260,f1:520,dur:.12,g:.2});N({ft:'highpass',f0:3000,dur:.05,g:.07});break;
case'hit':N({f0:500,f1:180,dur:.09,g:.26,q:1.4});T({type:'triangle',f0:140,f1:70,dur:.1,g:.2});break;
case'heavy':T({f0:110,f1:38,dur:.3,g:.45});N({ft:'lowpass',f0:900,f1:150,dur:.25,g:.34});break;
case'arrow':N({f0:2500,f1:6500,dur:.14,g:.15,q:2});break;
case'cast':T({f0:420,f1:220,dur:.2,g:.12});N({f0:1500,f1:500,dur:.15,g:.08});break;
case'abyssShot':T({type:'sawtooth',f0:260,f1:70,dur:.34,g:.22});N({f0:900,f1:220,dur:.32,g:.18,q:1.6});break;
case'rain':T({f0:900,f1:1700,dur:.3,g:.13});N({ft:'highpass',f0:2600,f1:6000,dur:.42,g:.13});T({f0:150,f1:60,dur:.3,g:.28,at:.3});break;
case'freeze':T({type:'triangle',f0:1500,f1:2400,dur:.22,g:.13});break;
case'blink':T({f0:1400,f1:400,dur:.18,g:.15});N({f0:3000,f1:800,dur:.2,g:.11});break;
case'rift':T({type:'sawtooth',f0:300,f1:1400,dur:.3,g:.16});N({f0:1800,f1:5000,dur:.32,g:.13});break;
case'sink':N({ft:'lowpass',f0:700,f1:160,dur:.5,g:.28});T({f0:150,f1:52,dur:.45,g:.24});break;
case'poison':N({ft:'lowpass',f0:900,f1:300,dur:.35,g:.16});T({f0:200,f1:110,dur:.3,g:.11});break;
case'beam':T({type:'sawtooth',f0:180,f1:950,dur:.32,g:.15});N({f0:1200,f1:3000,dur:.3,g:.09});break;
case'death':T({f0:620,f1:140,dur:.45,g:.15});N({ft:'lowpass',f0:1200,f1:300,dur:.3,g:.08});break;
case'cannon':N({ft:'lowpass',f0:1400,f1:120,dur:.6,g:.5});T({f0:160,f1:28,dur:.55,g:.6});break;
case'upgrade':T({type:'triangle',f0:660,dur:.09,g:.17});T({type:'triangle',f0:880,dur:.12,g:.17,at:.09});break;
case'boost':[784,1047,1319].forEach((f,i)=>T({type:'triangle',f0:f,dur:.22,g:.17,at:i*.05}));break;
case'summon':[523,784,1047].forEach((f,i)=>T({type:'triangle',f0:f,dur:.25,g:.15,at:i*.06}));break;
case'coin':T({f0:1250,f1:1600,dur:.08,g:.12});break;
case'error':T({type:'square',f0:140,dur:.12,g:.11});break;
case'win':[523,659,784,1047].forEach((f,i)=>T({type:'triangle',f0:f,dur:.3,g:.2,at:i*.12}));break;
case'lose':[392,330,262,196].forEach((f,i)=>T({f0:f,dur:.35,g:.16,at:i*.18}));break;
case'roar':T({type:'sawtooth',f0:70,f1:45,dur:.8,g:.4});N({ft:'lowpass',f0:500,f1:90,dur:.8,g:.3});break;
case'erase':N({ft:'highpass',f0:4000,f1:900,dur:.5,g:.26});T({type:'square',f0:1000,f1:200,dur:.45,g:.14});break;
case'quake':T({f0:70,f1:24,dur:.9,g:.6});N({ft:'lowpass',f0:1200,f1:100,dur:.85,g:.42});break;
case'domain':T({type:'sawtooth',f0:34,f1:58,dur:2.2,g:.36});T({f0:112,f1:74,dur:2,g:.18});N({ft:'lowpass',f0:420,f1:150,dur:2.2,g:.24});break;
case'drain':T({type:'sawtooth',f0:800,f1:60,dur:.6,g:.26});N({f0:2200,f1:200,dur:.55,g:.2});break;
case'purge':N({ft:'lowpass',f0:1500,f1:130,dur:.9,g:.44});T({f0:120,f1:26,dur:.85,g:.5});break;
case'fall':N({ft:'bandpass',f0:420,f1:2400,dur:1.9,g:.22,q:.7});T({type:'sawtooth',f0:520,f1:90,dur:1.9,g:.13});break;
case'impact':T({f0:96,f1:22,dur:1.5,g:.75});T({type:'triangle',f0:52,f1:18,dur:1.7,g:.44});N({ft:'lowpass',f0:1800,f1:70,dur:1.3,g:.52});break;
case'gateOpen':T({type:'sawtooth',f0:38,f1:66,dur:2.6,g:.36});N({ft:'lowpass',f0:300,f1:900,dur:2.6,g:.26,q:2});break;
case'waveCrash':N({ft:'lowpass',f0:1100,f1:220,dur:1.5,g:.32});T({f0:74,f1:34,dur:1.4,g:.26});break;
case'declare':[110,164,220,330].forEach((f,i)=>T({type:'sawtooth',f0:f,f1:f*.98,dur:1.5,g:.14,at:i*.04}));break;
case'siren':T({type:'square',f0:620,dur:.18,g:.11});T({type:'square',f0:470,dur:.18,g:.11,at:.2});T({type:'square',f0:620,dur:.18,g:.11,at:.4});break;
case'gacha':for(let i=0;i<6;i++)N({f0:1800,dur:.04,g:.09,at:i*.09});break;
case'reveal':[523,784,1047,1319].forEach((f,i)=>T({type:'triangle',f0:f,dur:.42,g:.18,at:i*.05}));break;
case'evolve':[392,523,659,784,1047,1319].forEach((f,i)=>T({type:'triangle',f0:f,dur:.5,g:.18,at:i*.08}));break;
case'gift':[523,659,784,988,1319].forEach((f,i)=>T({type:'triangle',f0:f,dur:.5,g:.17,at:i*.09}));break;
case'sweep':N({f0:2600,f1:600,dur:.34,g:.22,q:1.2});[784,1047,1319,1568].forEach((f,i)=>T({type:'triangle',f0:f,dur:.3,g:.18,at:.16+i*.06}));break;
case'autoOn':[523,784,1047].forEach((f,i)=>T({type:'square',f0:f,dur:.12,g:.12,at:i*.05}));break;
case'autoOff':[784,523].forEach((f,i)=>T({type:'square',f0:f,dur:.12,g:.1,at:i*.06}));break;
case'unlock':[523,659,784,1047,1319].forEach((f,i)=>T({type:'triangle',f0:f,dur:.3,g:.15,at:i*.07}));break}},
startMusic(kind){this.init();if(!this.ctx||this.mute)return;if(this.music.kind===kind)return;this.stopMusic();
this.music.kind=kind;this.music.next=this.ctx.currentTime+.06;this.music.step=0;
if(kind==='menu'||kind==='abyss'){try{const s=this.ctx.createBufferSource();s.buffer=this.nz;s.loop=true;
const f=this.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=kind==='abyss'?190:280;
const g=this.ctx.createGain();g.gain.value=kind==='abyss'?.07:.045;
s.connect(f);f.connect(g);g.connect(this.mus);s.start();this.music.wind={s,g}}catch(e){}}
const bass=[0,null,3,null,5,null,3,null,0,null,7,null,5,null,3,null];
const mel=[12,null,null,15,null,null,17,null,19,null,null,17,null,15,null,12];const pent=[0,3,5,7,10,12];
this.music.timer=setInterval(()=>{if(!this.ctx||this.mute)return;const spb=60/(kind==='abyss'?84:96)/2;
while(this.music.next<this.ctx.currentTime+.16){const st=this.music.step,at=this.music.next-this.ctx.currentTime;
if(kind==='battle'||kind==='abyss'){
if(st%4===0)this.tone({f0:kind==='abyss'?86:100,f1:kind==='abyss'?30:40,dur:.15,g:.42,at,dest:this.mus});
if(st%2===1)this.hiss({ft:'highpass',f0:6000,dur:.03,g:.04,at,dest:this.mus});
const b=bass[st];if(b!==null)this.tone({type:'triangle',f0:(kind==='abyss'?41:55)*Math.pow(2,b/12),dur:.24,g:.26,at,dest:this.mus});
const m=mel[st];if(m!==null&&Math.random()<.8)this.tone({type:kind==='abyss'?'sawtooth':'square',f0:(kind==='abyss'?165:220)*Math.pow(2,m/12),dur:.16,g:.05,at,dest:this.mus});
if(kind==='abyss'&&st===0)this.tone({f0:33,dur:1.6,g:.18,at,dest:this.mus})}
else{if(st%8===0)this.tone({type:'triangle',f0:220*Math.pow(2,pent[Math.floor(Math.random()*pent.length)]/12),dur:.9,g:.11,at,dest:this.mus});
if(st%16===8)this.tone({f0:110,dur:1.2,g:.07,at,dest:this.mus})}
this.music.next+=spb;this.music.step=(this.music.step+1)%16}},60)},
stopMusic(){if(this.music.timer){clearInterval(this.music.timer);this.music.timer=null}
if(this.music.wind){try{this.music.wind.s.stop()}catch(e){}this.music.wind=null}this.music.kind=null},
setMute(m){this.mute=m;if(this.mst&&this.ctx)this.mst.gain.setTargetAtTime(m?0:1,this.ctx.currentTime,.04);
if(m)this.stopMusic();if(this.onMute)this.onMute(m)}};