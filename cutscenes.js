(function(){'use strict';
const C=window.CFG,$=i=>document.getElementById(i),cl=window.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),eo=t=>1-Math.pow(1-t,3);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,s)=>'<svg viewBox="0 0 24 24" style="width:'+(s||18)+'px;height:'+(s||18)+'px"><use href="#i-'+n+'"/></svg>';
function sr(s){let t=s>>>0;return function(){t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
const K=()=>window.KK||{};
function st(){const k=K();if(k.getS)return k.getS()||{cuts:{},cleared:{}};
try{const r=localStorage.getItem(C.KEY);return r?JSON.parse(r):{cuts:{},cleared:{}}}catch(e){return{cuts:{},cleared:{}}}}
const list=()=>C.CUTS,byId=id=>list().find(c=>c.id===id);
function unlocked(id){const c=byId(id);if(!c)return false;const s=st();return !!(s.cuts&&s.cuts[id])||!!(s.cleared&&s.cleared[c.stage])}
const count=()=>list().filter(c=>unlocked(c.id)).length;
function speedV(x,W,H,t,a,sd,n){const r=sr(sd);x.save();x.globalAlpha=a;x.strokeStyle='#fdfaf2';x.lineCap='round';
for(let i=0;i<n;i++){const px=r()*W,len=H*(.2+r()*.5),sp=340+r()*760;let y=H-(((t*sp+r()*H*2)%(H+len*2))-len);
x.lineWidth=.7+r()*3.4;x.beginPath();x.moveTo(px,y);x.lineTo(px+(r()-.5)*5,y+len);x.stroke()}x.restore()}
function speedR(x,cx,cy,t,a,sd,n,md){const r=sr(sd);x.save();x.globalAlpha=a;x.strokeStyle='#fdfaf2';x.lineCap='round';
for(let i=0;i<n;i++){const ang=r()*Math.PI*2,d0=md*(.32+r()*.2),len=md*(.28+r()*.5),sp=t*.25;
x.lineWidth=.8+r()*2.6;x.beginPath();x.moveTo(cx+Math.cos(ang+sp)*d0,cy+Math.sin(ang+sp)*d0);
x.lineTo(cx+Math.cos(ang+sp)*(d0+len),cy+Math.sin(ang+sp)*(d0+len));x.stroke()}x.restore()}
function drops(x,W,H,t,a,sd,n){const r=sr(sd),SC=K().SCN||{};x.save();
for(let i=0;i<n;i++){const px=r()*W,sp=220+r()*460,len=16+r()*44,y=H-((t*sp+r()*H*2)%(H+140));
x.globalAlpha=a;x.strokeStyle=i%4===0?'#c8281a':'#16130f';x.lineWidth=1.5+r()*3.2;x.lineCap='round';
x.beginPath();x.moveTo(px,y);x.lineTo(px+(r()-.5)*7,y+len);x.stroke();
const s=SC['sp_ink'+(i%4)];if(s&&i%3===0){const z=13+r()*20;x.globalAlpha=a*.7;x.drawImage(s.c,px-z/2,y-z/2,z,z)}}x.restore()}
function vig(x,W,H,i,o,s){const g=x.createRadialGradient(W/2,H*.46,Math.min(W,H)*i,W/2,H*.46,Math.max(W,H)*o);
g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(s||.88)+')');x.fillStyle=g;x.fillRect(0,0,W,H)}
function frameB(x,W,H){x.strokeStyle='#0d0508';x.lineWidth=Math.max(9,Math.min(W,H)*.024);
x.strokeRect(x.lineWidth/2,x.lineWidth/2,W-x.lineWidth,H-x.lineWidth)}
function inkSea(x,W,H,gy,t,pw){
const L=[{off:-.03,amp:15,f:.0092,sp:.85,fill:'#3a1420',crest:'#8d1a10',a:.9},
{off:.05,amp:21,f:.0068,sp:1.15,fill:'#2a0f18',crest:'#c8281a',a:.94},
{off:.14,amp:27,f:.0052,sp:1.5,fill:'#1c0810',crest:'#ff3a24',a:.96},
{off:.25,amp:33,f:.0040,sp:1.9,fill:'#120609',crest:'#ff6a44',a:1}];
L.forEach((l,li)=>{const base=gy+H*l.off,pts=[];
for(let px=-30;px<=W+30;px+=14)pts.push([px,base+Math.sin(px*l.f+t*l.sp+li*1.3)*l.amp*pw+Math.sin(px*l.f*2.4+t*l.sp*1.6+li)*l.amp*.42*pw]);
x.save();x.globalAlpha=l.a;x.beginPath();x.moveTo(-30,H+30);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(W+30,H+30);x.closePath();
x.fillStyle=l.fill;x.fill();x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));
x.strokeStyle=l.crest;x.lineWidth=li===3?3.4:2.2;x.globalAlpha=l.a*.85;x.stroke();x.restore()});
const SC=K().SCN||{};x.save();
for(let i=0;i<12;i++){const ph=i*1.7,px=(i/12)*W+Math.sin(t*.7+ph)*40,y=gy+H*.17+Math.sin(t*1.5+ph)*22;
const s=SC['sp_abyss'+(i%4)];if(!s)continue;const z=15+10*Math.abs(Math.sin(t*2+ph));x.globalAlpha=.42;x.drawImage(s.c,px-z/2,y-z/2,z,z)}x.restore()}
function gate(x,W,H,gy,open,t){
const gw=Math.min(W*.6,700),gh=Math.min(H*.72,540),cx=W/2,top=gy-gh,dw=gw/2,dh=gh-42,dy=top+38,slide=open*dw*.88,r=sr(900);
x.save();x.shadowColor='rgba(200,40,26,.5)';x.shadowBlur=18;x.fillStyle='#1c0a10';
x.fillRect(cx-gw/2-26,top+30,26,gh-30);x.fillRect(cx+gw/2,top+30,26,gh-30);
x.fillStyle='#2a0f18';x.beginPath();x.moveTo(cx-gw/2-56,top+34);x.lineTo(cx+gw/2+56,top+34);x.lineTo(cx+gw/2+30,top-4);x.lineTo(cx-gw/2-30,top-4);x.closePath();x.fill();
x.shadowBlur=0;x.strokeStyle='#0d0508';x.lineWidth=6;x.lineCap='round';
x.beginPath();x.moveTo(cx-gw/2-56,top-2);x.quadraticCurveTo(cx-gw/2-94,top-44,cx-gw/2-58,top-66);x.stroke();
x.beginPath();x.moveTo(cx+gw/2+56,top-2);x.quadraticCurveTo(cx+gw/2+94,top-44,cx+gw/2+58,top-66);x.stroke();
x.strokeStyle='#e0a422';x.lineWidth=3.2;x.beginPath();x.moveTo(cx-gw/2-40,top+16);x.lineTo(cx+gw/2+40,top+16);x.stroke();x.restore();
if(open>.001){const gapw=Math.max(3,slide*2+6),cy=dy+dh*.5;
const lg=x.createLinearGradient(cx-gapw/2,0,cx+gapw/2,0);
lg.addColorStop(0,'rgba(200,40,26,0)');lg.addColorStop(.5,'rgba(255,96,64,'+(.5+open*.45)+')');lg.addColorStop(1,'rgba(200,40,26,0)');
x.fillStyle=lg;x.fillRect(cx-gapw/2-34,dy,gapw+68,dh);
x.save();x.globalAlpha=.5*open;x.strokeStyle='#ff9c88';x.lineWidth=2;
for(let i=0;i<18;i++){const a=-Math.PI/2+(i-8.5)*.085+Math.sin(t*.6+i)*.012;
x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*W*.8,cy+Math.sin(a)*H*.8);x.stroke()}x.restore();
const rg=x.createRadialGradient(cx,cy,4,cx,cy,Math.max(W,H)*.5*open);
rg.addColorStop(0,'rgba(255,120,80,'+(.5*open)+')');rg.addColorStop(.4,'rgba(200,40,26,'+(.3*open)+')');rg.addColorStop(1,'rgba(200,40,26,0)');
x.fillStyle=rg;x.fillRect(0,0,W,H);
const SC=K().SCN||{};x.save();
for(let i=0;i<18;i++){const ph=i*2.1,sp=SC['sp_abyss'+(i%4)];if(!sp)continue;
const px=cx+Math.sin(t*.9+ph)*gapw*.6,py=dy+dh-((t*90+ph*70)%(dh+80)),z=10+8*Math.abs(Math.sin(t*2+ph));
x.globalAlpha=.55*open;x.drawImage(sp.c,px-z/2,py-z/2,z,z)}x.restore()}
const panel=side=>{const px=side<0?cx-dw-slide:cx+slide;
x.save();x.translate(px,dy);x.fillStyle='#170a10';x.fillRect(0,0,dw,dh);
x.strokeStyle='#3a1218';x.lineWidth=4;x.strokeRect(2,2,dw-4,dh-4);x.strokeStyle='#8d1a10';x.lineWidth=2.4;
for(let i=0;i<5;i++){const y=26+i*(dh-52)/4;x.beginPath();x.moveTo(14+(r()-.5)*3,y+(r()-.5)*3);x.lineTo(dw-14+(r()-.5)*3,y+(r()-.5)*3);x.stroke()}
x.strokeStyle='#e0a422';x.lineWidth=2.2;x.globalAlpha=.85;
for(let i=0;i<4;i++){const p2=22+i*(dw-44)/3;x.beginPath();x.moveTo(p2,40);x.bezierCurveTo(p2+16,dh*.34,p2-16,dh*.62,p2+6,dh-40);x.stroke()}
x.globalAlpha=1;const hx=side<0?dw-26:26;x.fillStyle='#e0a422';x.beginPath();x.arc(hx,dh*.5,13,0,Math.PI*2);x.fill();
x.strokeStyle='#0d0508';x.lineWidth=3;x.beginPath();x.arc(hx,dh*.5,13,0,Math.PI*2);x.stroke();x.restore()};
panel(-1);panel(1);
if(open<.85){const a=1-open/.85,cy=dy+dh*.5;x.save();x.globalAlpha=a;
x.strokeStyle='#e0a422';x.lineWidth=4;x.beginPath();x.arc(cx,cy,44,0,Math.PI*2);x.stroke();
x.strokeStyle='#c8281a';x.lineWidth=3;x.beginPath();x.arc(cx,cy,28,0,Math.PI*2);x.stroke();
x.fillStyle='#ff3a24';x.beginPath();x.ellipse(cx,cy,16,9,0,0,Math.PI*2);x.fill();
x.fillStyle='#ffe6b4';x.beginPath();x.arc(cx,cy,5,0,Math.PI*2);x.fill();x.restore()}}
function hero(x,key,fr,px,py,k,tc,ta){const KK=K(),s=KK.SPR&&KK.SPR[key];if(!s)return 0;
const f=s.fr[fr]||s.fr.idle,w=s.lw*k,h=s.lh*k;x.save();x.translate(px,py);x.drawImage(f,-w/2,-(s.lh-10)*k,w,h);
if(tc&&KK.tint){x.globalAlpha=ta===undefined?.6:ta;x.drawImage(KK.tint(f,tc),-w/2,-(s.lh-10)*k,w,h)}x.restore();return h}
let active=null;
function play(id,onDone,replay){
if(active)active.destroy();
const cfg=byId(id);if(!cfg){if(onDone)onDone();return}
AU.init();AU.stopMusic();
const s=st();if(!replay){s.cuts=s.cuts||{};s.cuts[id]=true;if(K().save)K().save()}
const el=$('cut'),canvas=$('cutcv'),x=canvas.getContext('2d');
el.classList.remove('hide','out');$('cutTag').textContent=cfg.tag;
$('cutGoTxt').textContent=replay?'ปิดฉาก (กลับหอจดหมายเหตุ)':cfg.go;
$('cutLines').innerHTML='';$('cutQ').classList.remove('on');$('cutQ').textContent='';
$('cutSub').classList.remove('on');$('cutSub').textContent='';$('cutgo').classList.remove('on');
const KK=matchMedia('(prefers-reduced-motion:reduce)').matches?.5:1,dpr=Math.min(2,window.devicePixelRatio||1);
let W=0,H=0;const fit=()=>{W=el.clientWidth||window.innerWidth;H=el.clientHeight||window.innerHeight;
canvas.width=Math.max(2,Math.round(W*dpr));canvas.height=Math.max(2,Math.round(H*dpr));x.setTransform(dpr,0,0,dpr,0,0)};
fit();const onR=()=>fit();window.addEventListener('resize',onR);
let t=0,raf=0,last=performance.now(),done=false;const fired={},splash=[];let nodes=null,shV=0,shA=0;
const once=(k,at,fn)=>{if(!fired[k]&&t>=at){fired[k]=true;fn()}};
AU.play(id==='gate21'?'fall':'rift');
function finish(){if(done)return;done=true;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);
$('cutgo').onclick=null;$('cutskip').onclick=null;el.classList.add('out');AU.play('gateOpen');
setTimeout(()=>{el.classList.add('hide');el.classList.remove('out');$('cutLines').innerHTML='';active=null;
if(replay){if(K().refresh)K().refresh();if(!AU.mute)AU.startMusic('menu')}else if(onDone)onDone()},430)}
function riftScene(){const cx=W/2,cy=H*.44,k2=K();
once('q',1*KK,()=>{$('cutQ').textContent='เขาเป็นใครกัน...?';$('cutQ').classList.add('on');AU.play('rift')});
once('s',1.7*KK,()=>{$('cutSub').textContent='เงาปริศนาปรากฏขึ้นกลางรอยแยก — ดาบของเขาแหวกมิติได้';$('cutSub').classList.add('on')});
once('g',2.2*KK,()=>{$('cutgo').classList.add('on');AU.play('reveal')});
x.fillStyle='#0a0810';x.fillRect(0,0,W,H);
const dark=cl((t-.15)/(.9*KK),0,1);speedR(x,cx,cy,t,dark*.85,77,64,Math.hypot(W,H)*.62);
const aur=cl((t-.5)/(.8*KK),0,1);
if(aur>0){const R=Math.min(W,H)*.34,g=x.createRadialGradient(cx,cy,8,cx,cy,R);
g.addColorStop(0,'rgba(255,221,147,'+(.55*aur)+')');g.addColorStop(.42,'rgba(224,164,34,'+(.32*aur)+')');
g.addColorStop(.72,'rgba(200,40,26,'+(.22*aur)+')');g.addColorStop(1,'rgba(200,40,26,0)');
x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fill();
if(k2.SCN&&k2.SCN.ring){x.save();x.translate(cx,cy);x.rotate(t*.5);x.globalAlpha=.5*aur;const rs=R*1.5;
x.drawImage(k2.SCN.ring.c,-rs/2,-rs/2,rs,rs);x.restore()}}
const rise=cl((t-.35)/(1.1*KK),0,1),k=Math.min(W,H)/700*1.5*(.7+eo(rise)*.35),sp=k2.SPR&&k2.SPR.dimension;
if(sp){const h=sp.lh*k,sy=cy+h*.42+Math.sin(t*1.6)*8+(1-eo(rise))*60;
x.save();x.globalAlpha=cl(rise*1.2,0,1);x.shadowColor='rgba(224,164,34,.8)';x.shadowBlur=22;
hero(x,'dimension','idle',cx,sy,k,'#0a0810',1);x.restore()}
vig(x,W,H,.2,.75);frameB(x,W,H);
if(t<.35*KK){x.fillStyle='rgba(244,240,230,'+(1-t/(.35*KK))+')';x.fillRect(0,0,W,H)}}
function gateScene(){const T1=2*KK,T2=4.2*KK,T3=6.2*KK,gy=H*.7;
once('impact',T1,()=>{shV=1.15;shA=26;AU.play('impact');const r=sr(4242);
for(let i=0;i<24;i++)splash.push({x:W/2+(r()-.5)*W*.3,y:gy,vx:(r()-.5)*520,vy:-160-r()*420,s:.4+r()*1.1,rot:r()*6,vr:(r()-.5)*8,t:0,life:.7+r()*.7,v:Math.floor(r()*4)})});
once('open',T2,()=>{AU.play('gateOpen');shV=Math.max(shV,.7);shA=Math.max(shA,12)});
once('crash',T2+.5*KK,()=>AU.play('waveCrash'));
once('l0',T3+.1*KK,()=>{const box=$('cutLines');
box.innerHTML=(cfg.lines||[]).map(l=>'<div class="cutline'+(l.hi?' hi':'')+'">'+esc(l.t)+'</div>').join('');
nodes=box.querySelectorAll('.cutline');AU.play('declare');if(nodes[0])nodes[0].classList.add('on')});
once('l1',T3+1.7*KK,()=>{AU.play('declare');if(nodes&&nodes[1])nodes[1].classList.add('on')});
once('l2',T3+3.3*KK,()=>{AU.play('declare');if(nodes&&nodes[2])nodes[2].classList.add('on')});
once('go',T3+4.2*KK,()=>{$('cutgo').classList.add('on');AU.play('reveal')});
shV=Math.max(0,shV-.016);
splash.forEach(p=>{p.t+=.016;p.x+=p.vx*.016;p.y+=p.vy*.016;p.vy+=900*.016;p.rot+=p.vr*.016});
for(let i=splash.length-1;i>=0;i--)if(splash[i].t>=splash[i].life)splash.splice(i,1);
const sh=shV>0?shA*shV:0;x.save();x.translate(rnd(-sh,sh),rnd(-sh,sh));
if(t<T1){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05040a');g.addColorStop(.6,'#0d0714');g.addColorStop(1,'#1a0d18');
x.fillStyle=g;x.fillRect(-40,-40,W+80,H+80);speedV(x,W,H,t,.9,313,80);drops(x,W,H,t,.75,777,30);
const fall=cl(t/T1,0,1),y=-H*.2+eo(fall)*(gy+H*.2),k=Math.min(W,H)/700*1.35;
x.save();x.translate(W/2,y);x.rotate(Math.sin(t*7)*.12*(1-fall));hero(x,'shield','atk0',0,0,k,'#0a0810',1);x.restore();
vig(x,W,H,.12,.62,.9)}
else{const reveal=cl((t-T1)/(.55*KK),0,1),g=x.createLinearGradient(0,0,0,gy);
g.addColorStop(0,'#0d0508');g.addColorStop(.42,'#3a0d16');g.addColorStop(.78,'#8d1a10');g.addColorStop(1,'#ff6a44');
x.fillStyle=g;x.fillRect(-40,-40,W+80,gy+40);
const pw=.7+cl((t-T1)/(2*KK),0,1)*.5,open=cl((t-T2)/(T3-T2),0,1);
x.save();x.globalAlpha=reveal;gate(x,W,H,gy,eo(open),t);x.restore();
x.save();x.globalAlpha=reveal;inkSea(x,W,H,gy,t,pw);x.restore();
const k=Math.min(W,H)/700*1.5,land=cl((t-T1)/(.45*KK),0,1),sq=1-Math.sin(land*Math.PI)*.22;
const hx=W/2,hy=gy+H*.055+Math.sin(t*1.7)*4;
x.save();x.translate(hx,hy);x.scale(1/Math.max(.6,sq),sq);x.globalAlpha=reveal;
hero(x,'shield',land<1?'atk0':'idle',0,0,k,null,0);x.restore();
const SC=K().SCN||{};
splash.forEach(p=>{const sp=SC['sp_ink'+p.v];if(!sp)return;const z=44*p.s;
x.save();x.globalAlpha=1-p.t/p.life;x.translate(p.x,p.y);x.rotate(p.rot);x.drawImage(sp.c,-z/2,-z/2,z,z);x.restore()});
if(t-T1<.5*KK){const p=cl((t-T1)/(.5*KK),0,1);x.save();x.globalAlpha=(1-p)*.9;x.strokeStyle='#ff9c88';x.lineWidth=7*(1-p)+2;
x.beginPath();x.ellipse(W/2,gy+H*.05,60+p*W*.55,20+p*H*.16,0,0,Math.PI*2);x.stroke();x.restore()}
drops(x,W,H,t,.3,999,14);vig(x,W,H,.16,.72,.86);
if(t-T1<.3*KK){x.fillStyle='rgba(255,240,230,'+(1-(t-T1)/(.3*KK))*.85+')';x.fillRect(-40,-40,W+80,H+80)}}
x.restore();frameB(x,W,H);
if(t<.4*KK){x.fillStyle='rgba(5,4,10,'+(1-t/(.4*KK))+')';x.fillRect(0,0,W,H)}}
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
try{if(id==='gate21')gateScene();else riftScene()}catch(e){x.fillStyle='#0a0810';x.fillRect(0,0,W,H)}
if(!done)raf=requestAnimationFrame(tick)}
raf=requestAnimationFrame(tick);$('cutgo').onclick=finish;$('cutskip').onclick=finish;
active={destroy(){done=true;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);
$('cutgo').onclick=null;$('cutskip').onclick=null;el.classList.add('hide');el.classList.remove('out');active=null}}}
function poster(canvas,id){const x=canvas.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1);
const W=canvas.clientWidth||300,H=canvas.clientHeight||169;
canvas.width=Math.max(2,Math.round(W*dpr));canvas.height=Math.max(2,Math.round(H*dpr));x.setTransform(dpr,0,0,dpr,0,0);
const cx=W/2,cy=H*.44,k2=K();
if(id==='gate21'){const gy=H*.7,g=x.createLinearGradient(0,0,0,gy);
g.addColorStop(0,'#0d0508');g.addColorStop(.42,'#3a0d16');g.addColorStop(.78,'#8d1a10');g.addColorStop(1,'#ff6a44');
x.fillStyle=g;x.fillRect(0,0,W,gy);gate(x,W,H,gy,.42,1.2);inkSea(x,W,H,gy,1.2,.9);
hero(x,'shield','idle',cx,gy+H*.055,Math.min(W,H)/700*1.5,null,0);vig(x,W,H,.16,.72,.8)}
else{x.fillStyle='#0a0810';x.fillRect(0,0,W,H);speedR(x,cx,cy,1.2,.7,77,40,Math.hypot(W,H)*.62);
const R=Math.min(W,H)*.34,g=x.createRadialGradient(cx,cy,4,cx,cy,R);
g.addColorStop(0,'rgba(255,221,147,.6)');g.addColorStop(.42,'rgba(224,164,34,.34)');g.addColorStop(1,'rgba(200,40,26,0)');
x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fill();
if(k2.SCN&&k2.SCN.ring){x.save();x.translate(cx,cy);x.rotate(.6);x.globalAlpha=.55;const rs=R*1.5;x.drawImage(k2.SCN.ring.c,-rs/2,-rs/2,rs,rs);x.restore()}
const k=Math.min(W,H)/700*1.5,s=k2.SPR&&k2.SPR.dimension;if(s)hero(x,'dimension','idle',cx,cy+s.lh*k*.42,k,'#0a0810',1);
vig(x,W,H,.2,.75,.85)}
x.strokeStyle='#0d0508';x.lineWidth=3;x.strokeRect(1.5,1.5,W-3,H-3)}
function gallery(host){
const hd=document.createElement('div');hd.className='galhd';
hd.innerHTML='<h3>'+ic('film',21)+' หอจดหมายเหตุคัทซีน</h3><p>บันทึกฉากสำคัญทั้งหมดของสงครามหมึก ฉากที่ปลดล็อกแล้วกดรับชมย้อนหลังแบบเต็มจอได้ทุกครั้ง ส่วนฉากที่ยังไปไม่ถึงจะปิดบังไว้เป็นปริศนา</p><span class="chip c-red">ปลดล็อกแล้ว '+count()+' / '+list().length+' ฉาก</span>';
host.appendChild(hd);
const grid=document.createElement('div');grid.className='galgrid';
list().forEach(c=>{const open=unlocked(c.id);
const card=document.createElement('div');card.className='galc'+(open?'':' lock');
const post=document.createElement('div');post.className='poster';
const cvs=document.createElement('canvas');post.appendChild(cvs);
const no=document.createElement('span');no.className='no';no.textContent='ฉากที่ '+c.no;post.appendChild(no);
if(!open){const lk=document.createElement('div');lk.className='lk';
lk.innerHTML='<b>???</b><span>ปลดล็อกเมื่อเข้าด่าน '+c.stage+' ครั้งแรก</span>';post.appendChild(lk)}
card.appendChild(post);
const bd=document.createElement('div');bd.className='galb';
bd.innerHTML='<div class="n">'+(open?esc(c.n):'??? — ฉากที่ยังไม่ปลดล็อก')+'</div><div class="s">'+esc(c.sub)+'</div><div class="d">'+(open?esc(c.d):('เนื้อหาฉากนี้ยังถูกปิดบัง ออกไปรบให้ถึงด่าน '+c.stage+' แล้วฉากจะเปิดเผยตัวเองในหอจดหมายเหตุแห่งนี้'))+'</div>';
const btn=document.createElement('button');btn.className='btn '+(open?'b-abyss':'b-sm');btn.disabled=!open;
btn.innerHTML=open?(ic('play',18)+' รับชมย้อนหลัง (Replay)'):'ยังไม่ปลดล็อก';
if(open)btn.addEventListener('click',()=>{AU.play('click');play(c.id,null,true)});
bd.appendChild(btn);card.appendChild(bd);grid.appendChild(card);
requestAnimationFrame(()=>{try{poster(cvs,c.id)}catch(e){}
if(!open){const x=cvs.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle='rgba(22,19,15,.5)';x.fillRect(0,0,cvs.width,cvs.height);x.restore()}})});
host.appendChild(grid)}
window.CUT={list,byId,unlocked,count,play,gallery,poster,destroy(){if(active)active.destroy()}};
})();