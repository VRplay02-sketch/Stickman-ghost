/* ============================================================
   GAME — เครื่องยนต์หลักทั้งหมด
   เก็บ: เซฟ/โหลด • วาดภาพ Rough.js • ทุกหน้าจอ • ระบบต่อสู้
        • เรนเดอร์ canvas • คัทซีน • ของขวัญ • แอดมิน • เริ่มเกม
   ============================================================ */
(function(){'use strict';
const CF=CFG.FONT,$=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>Math.floor(n).toLocaleString('en-US'),easeOut=t=>1-Math.pow(1-t,3);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function mulberry(s){let t=s>>>0;return function(){t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
const b64e=s=>{const b=new TextEncoder().encode(s);let x='';for(let i=0;i<b.length;i++)x+=String.fromCharCode(b[i]);return btoa(x)};
const b64d=s=>{const x=atob(s),b=new Uint8Array(x.length);for(let i=0;i<x.length;i++)b[i]=x.charCodeAt(i);return new TextDecoder().decode(b)};
const U=id=>CFG.UNITS.find(u=>u.id===id),T=id=>CFG.TITLES.find(t=>t.id===id)||CFG.TITLES[0];
const nf=()=>new Promise(r=>requestAnimationFrame(r));
const ic=(n,s)=>'<svg viewBox="0 0 24 24" style="width:'+(s||18)+'px;height:'+(s||18)+'px"><use href="#i-'+n+'"/></svg>';
const codesOn=()=>!!CFG.CODES_ENABLED,giftById=id=>CFG.GIFTS.find(g=>g.id===id)||null;
const DBG={unlocked:false,overlay:false,god:false,fps:0,fr:0,acc:0,err:null,errN:0,scan:0,loop:0};
function derr(m,l){DBG.err={m:String(m).slice(0,170),l:l||''};DBG.errN++}
window.addEventListener('error',e=>{derr((e.message||'Error')+' @ '+(e.filename?String(e.filename).split('/').pop():'inline')+':'+(e.lineno||'?'),'');console.error(e.error||e.message)});
window.addEventListener('unhandledrejection',e=>derr('Promise: '+((e.reason&&e.reason.message)||e.reason),''));
const dcache=new Map();
function rdef(id,ev){const k=id+(ev?'e':'b');if(dcache.has(k))return dcache.get(k);const b=U(id);if(!b)return null;let d=b;
if(ev&&b.evo){const e=b.evo;d=Object.assign({},b,e,{key:b.key+'_evo',id:b.id,evoOf:b.id,isEvo:true,name:e.name,role:e.role,cost:b.cost,cd:b.cd,
hp:Math.round(b.hp*(e.hpX||1)),atk:Math.round(b.atk*(e.atkX||1)),speed:Math.round(b.speed*(e.speedX||1)),
period:+(b.period*(e.periodX||1)).toFixed(2),range:Math.round(b.range*(e.rangeX||1)),scale:e.scale||b.scale,sw:e.sw||b.sw,
accent:e.accent||b.accent,weapon:e.weapon||b.weapon,rarity:5,look:Object.assign({},b.look||{},e.look||{})});
delete d.hpX;delete d.atkX;delete d.speedX;delete d.periodX;delete d.rangeX;delete d.evo}
dcache.set(k,d);return d}
const AD=id=>rdef(id,!!(S&&S.units[id]&&S.units[id].evolved));
const evReady=id=>{const s=S.units[id];return !!(s&&s.unlocked&&s.lv>=CFG.EVO_LV&&!s.evolved&&U(id).evo)};
const evN=()=>Object.values(S.units).filter(u=>u.evolved).length;
const evRN=()=>CFG.UNITS.filter(u=>evReady(u.id)).length;
const clearedN=()=>Object.keys(S.cleared).filter(k=>S.cleared[k]).length;
const giftDone=()=>!!S.gift;
let S=null,warned=false,recovered=false,flashT=null,vBump=false;
function defSave(){const u={};CFG.UNITS.forEach(x=>u[x.id]={lv:1,unlocked:x.id<=3,evolved:false});
return{v:3,name:'ขี้ก้างโนเนม',title:'rookie',titles:['rookie','betatester'],souls:200,units:u,deck:[1,2,3],cleared:{},seen:{},
quests:{date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false},tutDone:false,
set:{muted:false,speed:1,art:'blend',auto:false},stats:{wins:0,kills:0,spawns:0,rolls:0,pity:0,sweeps:0},
redeemed:{},bottleLv:1,fashNotify:false,lastVer:'',sweep:{date:today(),used:0},intro16:false,gift:'',thanksSeen:false}}
function valid(raw){const d=defSave();if(!raw||typeof raw!=='object')return d;try{
if(typeof raw.name==='string'&&raw.name.trim())d.name=raw.name.trim().slice(0,16);
if(typeof raw.souls==='number'&&isFinite(raw.souls))d.souls=clamp(Math.floor(raw.souls),0,9999999);
if(raw.units)CFG.UNITS.forEach(u=>{const r=raw.units[u.id];if(r){d.units[u.id].lv=clamp(Math.floor(Number(r.lv)||1),1,CFG.MAXLV);
d.units[u.id].unlocked=u.id<=3||!!r.unlocked;d.units[u.id].evolved=!!r.evolved&&d.units[u.id].unlocked&&d.units[u.id].lv>=CFG.EVO_LV}});
if(Array.isArray(raw.deck))d.deck=[...new Set(raw.deck.filter(i=>U(i)&&d.units[i].unlocked))].slice(0,5);
if(!d.deck.length)d.deck=[1,2,3];
if(raw.cleared)for(let i=1;i<=20;i++)if(raw.cleared[i])d.cleared[i]=true;
if(d.cleared[CFG.MYTH_STAGE]){d.units[8].unlocked=true;d.units[9].unlocked=true}
if(d.cleared[CFG.OVER_STAGE]){d.units[10].unlocked=true;d.units[11].unlocked=true}
if(raw.seen)[...Object.keys(CFG.ENEMIES),...Object.keys(CFG.BOSSES)].forEach(k=>{if(raw.seen[k])d.seen[k]=true});
if(Array.isArray(raw.titles))d.titles=[...new Set(['rookie','betatester',...raw.titles.filter(t=>CFG.TITLES.some(x=>x.id===t))])];
if(d.titles.includes(raw.title))d.title=raw.title;
if(raw.quests&&raw.quests.date===today()){['kills','spawns','wins'].forEach(k=>d.quests[k]=clamp(Math.floor(Number(raw.quests[k])||0),0,9999));
if(Array.isArray(raw.quests.claimed))d.quests.claimed=[0,1,2].map(i=>!!raw.quests.claimed[i]);d.quests.bonus=!!raw.quests.bonus}
d.tutDone=!!raw.tutDone;
if(raw.set){d.set.muted=!!raw.set.muted;d.set.speed=raw.set.speed===2?2:1;d.set.auto=!!raw.set.auto;
if(CFG.ART.some(a=>a.id===raw.set.art))d.set.art=raw.set.art}
if(raw.stats){['wins','kills','spawns','rolls','sweeps'].forEach(k=>d.stats[k]=clamp(Math.floor(Number(raw.stats[k])||0),0,999999));
d.stats.pity=clamp(Math.floor(Number(raw.stats.pity)||0),0,CFG.GACHA.pity)}
if(raw.redeemed)Object.keys(raw.redeemed).forEach(k=>{const kk=String(k).toUpperCase().replace(/\s+/g,'').slice(0,32);
if(/^[A-Z0-9_-]+$/.test(kk))d.redeemed[kk]=raw.redeemed[k]||true});
d.bottleLv=clamp(Math.floor(Number(raw.bottleLv)||1),1,8);d.fashNotify=!!raw.fashNotify;
if(typeof raw.lastVer==='string')d.lastVer=raw.lastVer.slice(0,16);
if(raw.sweep&&raw.sweep.date===today())d.sweep.used=clamp(Math.floor(Number(raw.sweep.used)||0),0,CFG.SWEEP_DAY);
d.intro16=!!raw.intro16||!!d.cleared[16];
if(typeof raw.gift==='string'&&giftById(raw.gift))d.gift=raw.gift;
d.thanksSeen=!!raw.thanksSeen}catch(e){derr('valid: '+e.message,'save');return defSave()}return d}
function load(){try{const r=localStorage.getItem(CFG.SAVE_KEY);S=r?valid(JSON.parse(r)):defSave()}catch(e){S=defSave();recovered=true}}
function flashSave(){const e=$('saveChip'),l=$('saveTxt');if(!e)return;e.classList.add('flash');l.textContent='บันทึกแล้ว ✓';
clearTimeout(flashT);flashT=setTimeout(()=>{e.classList.remove('flash');l.textContent='เซฟอัตโนมัติ'},1300)}
let pT=null;
function save(){clearTimeout(pT);pT=setTimeout(()=>{try{localStorage.setItem(CFG.SAVE_KEY,JSON.stringify(S));flashSave()}
catch(e){if(!warned){warned=true;toast('บันทึกไม่ได้ (พื้นที่เก็บข้อมูลถูกปิด?)','warn')}}},120)}
function qReset(){if(!S.quests||S.quests.date!==today()){S.quests={date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false};save()}}
function swReset(){if(!S.sweep||S.sweep.date!==today()){S.sweep={date:today(),used:0};save()}}
const swLeft=()=>{swReset();return Math.max(0,CFG.SWEEP_DAY-(S.sweep.used||0))};
let checking=false;
async function checkUpd(man){if(checking)return;if(!/^https?:$/.test(location.protocol)){if(man)toast('ตรวจอัปเดตได้เมื่อเปิดผ่านเว็บเท่านั้น','warn');return}
checking=true;const b=$('btnUpd');if(b){b.disabled=true;b.innerHTML=ic('ref',16)+' กำลังตรวจ…'}
try{const r=await fetch('config.js?u='+Date.now(),{cache:'no-store'});const t=await r.text();
const mv=t.match(/APP_VERSION\s*=\s*'([^']+)'/),mb=t.match(/APP_BUILD\s*=\s*'([^']+)'/);
const rv=mv?mv[1]:null,rb=mb?mb[1]:null;
if(rv&&(rv!==APP_VERSION||(rb&&rb!==APP_BUILD))){$('upTxt').textContent='มีอัปเดต v'+rv+'!';$('upBar').classList.remove('hidden');AU.play('unlock');if(man)toast('พบเวอร์ชันใหม่ v'+rv,'success')}
else{$('upBar').classList.add('hidden');if(man)toast('ใช้เวอร์ชันล่าสุดแล้ว ✓ (v'+APP_VERSION+')','success')}}
catch(e){if(man)toast('ตรวจอัปเดตไม่สำเร็จ (ออฟไลน์?)','warn')}
finally{checking=false;if(b){b.disabled=false;b.innerHTML=ic('ref',16)+' ตรวจอัปเดต'}}}
function applyArt(id,ann){if(!CFG.ART.some(a=>a.id===id))id='blend';S.set.art=id;save();document.body.dataset.art=id;
const a=CFG.ART.find(x=>x.id===id);$('artTag').textContent=a.tag;
document.querySelectorAll('#aseg .btn').forEach(b=>b.classList.toggle('on',b.dataset.art===id));
if(ann){toast('โทนภาพ: '+a.name,'info');AU.play('click')}}
function musicState(){if(AU.muted)return;if(screen==='battle'&&B&&!B.ended&&!B.paused)AU.startMusic('battle');
else if(screen==='battle')AU.stopMusic();else AU.startMusic('menu')}
class FRC{constructor(c){this.c=c.getContext('2d')}
_r(o){return mulberry((o&&o.seed)||7)}
_s(o){const c=this.c;c.strokeStyle=(o&&o.stroke)||'#171512';c.lineWidth=(o&&o.strokeWidth)||2;c.lineCap='round';c.lineJoin='round'}
_j(x1,y1,x2,y2,o,r){const c=this.c,j=((o&&o.roughness)||1.5)*1.2;for(let p=0;p<2;p++){c.beginPath();
c.moveTo(x1+(r()-.5)*j,y1+(r()-.5)*j);c.quadraticCurveTo((x1+x2)/2+(r()-.5)*j*2,(y1+y2)/2+(r()-.5)*j*2,x2+(r()-.5)*j,y2+(r()-.5)*j);c.stroke()}}
_f(pts,o){if(!o||!o.fill)return;const c=this.c;c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));
c.closePath();c.globalAlpha=o.fillStyle==='solid'?.95:.28;c.fillStyle=o.fill;c.fill();c.restore()}
line(a,b,c,d,o){this._s(o);this._j(a,b,c,d,o,this._r(o))}
rectangle(x,y,w,h,o){this._s(o);const r=this._r(o);this._f([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],o);
this._j(x,y,x+w,y,o,r);this._j(x+w,y,x+w,y+h,o,r);this._j(x+w,y+h,x,y+h,o,r);this._j(x,y+h,x,y,o,r)}
polygon(p,o){this._s(o);const r=this._r(o);this._f(p,o);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];this._j(a[0],a[1],b[0],b[1],o,r)}}
circle(x,y,d,o){this._s(o);const r=this._r(o),rad=d/2,p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
p.push([x+Math.cos(a)*rad*(1+(r()-.5)*.05),y+Math.sin(a)*rad*(1+(r()-.5)*.05)])}this._f(p,o);const c=this.c;
for(let k=0;k<2;k++){c.beginPath();p.forEach((q,i)=>{const jx=q[0]+(r()-.5)*1.5,jy=q[1]+(r()-.5)*1.5;i?c.lineTo(jx,jy):c.moveTo(jx,jy)});c.closePath();c.stroke()}}
ellipse(x,y,w,h,o){this._s(o);const r=this._r(o),p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
p.push([x+Math.cos(a)*w/2*(1+(r()-.5)*.05),y+Math.sin(a)*h/2*(1+(r()-.5)*.05)])}this._f(p,o);
const c=this.c;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.stroke()}
curve(p,o){this._s(o);const c=this.c,r=this._r(o),j=(o&&o.roughness)||1.5;for(let k=0;k<2;k++){c.beginPath();
c.moveTo(p[0][0]+(r()-.5)*j,p[0][1]+(r()-.5)*j);
for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;
c.quadraticCurveTo(p[i][0]+(r()-.5)*j,p[i][1]+(r()-.5)*j,mx,my)}
const l=p[p.length-1];c.lineTo(l[0]+(r()-.5)*j,l[1]+(r()-.5)*j);c.stroke()}}
arc(x,y,w,h,s,e,cl,o){this._s(o);const r=this._r(o),p=[];for(let i=0;i<=14;i++){const a=s+(e-s)*i/14;
p.push([x+Math.cos(a)*w/2*(1+(r()-.5)*.04),y+Math.sin(a)*h/2*(1+(r()-.5)*.04)])}if(cl)this._f(p,o);
const c=this.c;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(cl)c.closePath();c.stroke()}}
const RC=c=>window.rough?window.rough.canvas(c):new FRC(c);
function svgRect(svg,w,h,seed){svg.setAttribute('width',w);svg.setAttribute('height',h);svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.innerHTML='';
if(window.rough){const rc=window.rough.svg(svg);
svg.appendChild(rc.rectangle(3,3,w-6,h-6,{stroke:'#171512',strokeWidth:3,roughness:1.7,bowing:2.2,seed}));
svg.appendChild(rc.rectangle(8,8,w-16,h-16,{stroke:'rgba(23,21,18,.28)',strokeWidth:1.6,roughness:2,bowing:3,seed:seed+9}))}
else{const r=mulberry(seed),p=document.createElementNS('http://www.w3.org/2000/svg','path'),j=()=>(r()-.5)*4;
p.setAttribute('d','M'+(3+j())+' '+(3+j())+' L'+(w-3+j())+' '+(3+j())+' L'+(w-3+j())+' '+(h-3+j())+' L'+(3+j())+' '+(h-3+j())+' Z');
p.setAttribute('fill','none');p.setAttribute('stroke','#171512');p.setAttribute('stroke-width','3');svg.appendChild(p)}}
const framed=new WeakSet();let fro=null;
function frame(el){if(!el)return;let s=el.querySelector(':scope > .rfs');
if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.classList.add('rfs');el.prepend(s)}
const w=el.clientWidth,h=el.clientHeight;if(w<10||h<10)return;
if(!el.dataset.seed)el.dataset.seed=String(Math.floor(rand(1,999)));svgRect(s,w,h,+el.dataset.seed);
if(!framed.has(el)){framed.add(el);if(!fro&&window.ResizeObserver)fro=new ResizeObserver(es=>es.forEach(e=>frame(e.target)));if(fro)fro.observe(el)}}
const rf=r=>(r||document).querySelectorAll('.rf').forEach(frame);
const SPR={},tints=new Map();
const POSE={idle:{bob:0,lean:0,lL:[.14,.04],lR:[-.14,-.04],aL:[-.28,-.18],aR:[.28,.18],w:.55},
walk0:{bob:0,lean:2,lL:[.55,-.45],lR:[-.5,.25],aL:[-.5,-.2],aR:[.5,.2],w:.45},
walk1:{bob:3,lean:2,lL:[.08,-.35],lR:[-.1,.3],aL:[-.15,-.1],aR:[.18,.12],w:.5},
atk0:{bob:1,lean:-6,lL:[.4,-.3],lR:[-.42,.1],aL:[-.7,-.4],aR:[-2.4,-.4],w:-2.1},
atk1:{bob:2,lean:7,lL:[.62,-.28],lR:[-.5,.3],aL:[.5,.3],aR:[1.35,.15],w:.12,arc:true}};
function limb(rc,x,y,a1,a2,l1,l2,o){const jx=x+Math.sin(a1)*l1,jy=y+Math.cos(a1)*l1,ex=jx+Math.sin(a1+a2)*l2,ey=jy+Math.cos(a1+a2)*l2;
rc.line(x,y,jx,jy,o);rc.line(jx,jy,ex,ey,o);return[ex,ey]}
function drawVoid(rc,ctx,opt,pose,seed){const P=POSE[pose],cx=opt.lw/2,sw=opt.sw||6;
const o={stroke:'#0d0a12',strokeWidth:sw,roughness:1.9,bowing:2,seed},g={...o,stroke:'#e0a828',strokeWidth:sw*.7},r={...o,stroke:'#c22a18',strokeWidth:sw*.6};
ctx.save();ctx.translate(P.lean*.6,P.bob*.5);ctx.shadowColor='rgba(224,168,40,.55)';ctx.shadowBlur=18;
rc.circle(cx,120,214,{...g,strokeWidth:4,roughness:2.6,seed:seed+31});rc.circle(cx,120,178,{...r,strokeWidth:2.6,roughness:2.6,seed:seed+32});
for(let i=0;i<14;i++){const a=i/14*Math.PI*2;rc.line(cx+Math.cos(a)*92,120+Math.sin(a)*92,cx+Math.cos(a)*112,120+Math.sin(a)*112,{...g,strokeWidth:3.4,seed:seed+40+i})}
ctx.shadowBlur=0;
for(let i=0;i<6;i++){const x=cx-70+i*28;rc.curve([[x,190],[x+(i%2?12:-12),214],[x+(i%2?-8:8),236],[x+(i%2?10:-10),250]],{...o,strokeWidth:4,roughness:2.6,seed:seed+50+i})}
rc.line(cx-14,10,cx+6,72,{...o,stroke:'#2a2030',strokeWidth:16});rc.rectangle(cx-34,68,68,26,{...o,fill:'#e0a828',fillStyle:'hachure',hachureGap:4});
rc.polygon([[cx-40,92],[cx+40,92],[cx+62,168],[cx+30,228],[cx,246],[cx-30,228],[cx-62,168]],{...o,fill:'#141018',fillStyle:'solid'});
for(let i=0;i<7;i++){const x=cx-42+i*14;rc.curve([[x,100],[x+(i%2?8:-8),160],[x+(i%2?-6:6),218]],{...o,stroke:'#3a3040',strokeWidth:2.4,roughness:2.4,seed:seed+60+i})}
rc.curve([[cx-52,150],[cx,164],[cx+52,150]],{...g,strokeWidth:3.4});
rc.circle(cx,150,72,{...o,fill:'#07050a',fillStyle:'solid'});rc.circle(cx,150,52,{...g,strokeWidth:3.4});
const w=pose==='atk1'?26:16;rc.polygon([[cx-w,150],[cx,120],[cx+w,150],[cx,180]],{...o,stroke:'#c22a18',fill:'#c22a18',fillStyle:'solid',strokeWidth:2.4});
rc.circle(cx,150,12,{...o,fill:'#ffe9b8',fillStyle:'solid',strokeWidth:1.6});
const aR=pose.startsWith('atk')?1.2:.4;
rc.curve([[cx+52,140],[cx+96,140-Math.sin(aR)*40],[cx+126,150-Math.sin(aR)*66]],{...o,strokeWidth:sw*.8,roughness:2.4,seed:seed+70});
rc.curve([[cx-52,140],[cx-96,150],[cx-124,168]],{...o,strokeWidth:sw*.8,roughness:2.4,seed:seed+71});
rc.circle(cx+126,150-Math.sin(aR)*66,20,{...o,fill:'#e0a828',fillStyle:'hachure',hachureGap:3});
if(pose==='atk1')rc.arc(cx+40,150,220,220,-.8,.8,false,{...r,strokeWidth:4,roughness:2.6,seed:seed+72});ctx.restore()}
function drawEraser(rc,ctx,opt,pose,seed){const P=POSE[pose],cx=opt.lw/2,sw=opt.sw||6;
const o={stroke:'#171512',strokeWidth:sw,roughness:1.7,bowing:1.8,seed};
ctx.save();ctx.translate(P.lean*.5,P.bob*.5);ctx.shadowColor='rgba(255,255,255,.5)';ctx.shadowBlur=16;
rc.circle(cx,124,220,{...o,stroke:'#b9b2a4',strokeWidth:2.6,roughness:2.8,seed:seed+1});ctx.shadowBlur=0;
for(let i=0;i<5;i++){const x=cx-64+i*32;rc.curve([[x,206],[x+(i%2?10:-10),228],[x+(i%2?-6:6),250]],{...o,strokeWidth:4,roughness:2.4,seed:seed+10+i})}
rc.rectangle(cx-58,96,116,116,{...o,fill:'#fdfaf2',fillStyle:'solid'});
rc.rectangle(cx-58,96,116,34,{...o,fill:'#2c2830',fillStyle:'solid'});rc.line(cx-58,132,cx+58,132,{...o,strokeWidth:3.4});
rc.rectangle(cx-46,150,92,52,{...o,fill:'#f0ece0',fillStyle:'hachure',hachureGap:6});
rc.circle(cx-20,112,13,{...o,fill:'#c22a18',fillStyle:'solid',strokeWidth:2});rc.circle(cx+20,112,13,{...o,fill:'#c22a18',fillStyle:'solid',strokeWidth:2});
rc.curve([[cx-22,176],[cx,186],[cx+22,176]],{...o,strokeWidth:3});
rc.circle(cx,66,52,{...o,fill:'#fdfaf2',fillStyle:'solid'});
rc.circle(cx-11,62,7,{...o,fill:'#171512',fillStyle:'solid',strokeWidth:1.4});rc.circle(cx+11,62,7,{...o,fill:'#171512',fillStyle:'solid',strokeWidth:1.4});
rc.line(cx-9,80,cx+9,80,{...o,strokeWidth:2.4});
rc.polygon([[cx-26,44],[cx-18,20],[cx-6,38],[cx+6,18],[cx+18,38],[cx+26,44]],{...o,fill:'#2c2830',fillStyle:'solid'});
const aR=pose.startsWith('atk')?1.1:.35;
rc.curve([[cx+56,140],[cx+104,132-Math.sin(aR)*44],[cx+140,120-Math.sin(aR)*70]],{...o,strokeWidth:sw*.85,roughness:2.2,seed:seed+20});
ctx.save();ctx.translate(cx+150,116-Math.sin(aR)*74);ctx.rotate(-.35-P.w*.3);
rc.rectangle(-34,-52,68,104,{...o,fill:'#fdfaf2',fillStyle:'solid'});rc.rectangle(-34,-52,68,32,{...o,fill:'#2c2830',fillStyle:'solid'});
rc.line(-34,-18,34,-18,{...o,strokeWidth:3});
for(let i=0;i<4;i++)rc.line(-26+i*17,30,-30+i*17,52,{...o,stroke:'#b9b2a4',strokeWidth:2.2,seed:seed+30+i});ctx.restore();
rc.curve([[cx-56,140],[cx-104,152],[cx-132,172]],{...o,strokeWidth:sw*.85,roughness:2.2,seed:seed+21});
rc.circle(cx-136,176,20,{...o,fill:'#fdfaf2',fillStyle:'solid'});
if(pose==='atk1')rc.arc(cx+60,140,240,240,-.9,.9,false,{...o,stroke:'#b9b2a4',strokeWidth:5,roughness:2.8,seed:seed+40});ctx.restore()}
function fighter(rc,ctx,opt,pose,seed){const look=opt.look||{};
if(look.base==='void'){drawVoid(rc,ctx,opt,pose,seed);return}
if(look.base==='eraser'){drawEraser(rc,ctx,opt,pose,seed);return}
const P=POSE[pose],cx=opt.lw/2,sw=opt.sw||3.2,col=opt.color||'#171512',acc=opt.accent||'#3f6fd0';
const o={stroke:col,strokeWidth:sw,roughness:1.6,bowing:1.6,seed},oF={...o,fill:'#fff8ec',fillStyle:'solid'};
const tall=look.base==='pret',headY=(tall?46:62)+P.bob,headX=cx+P.lean,hipY=tall?178:128,shY=(tall?70:88)+P.bob,bT=(tall?60:79)+P.bob;
ctx.save();if(opt.glow){ctx.shadowColor=opt.glow;ctx.shadowBlur=10}
if(look.rift){ctx.save();ctx.globalAlpha=.55;for(let i=0;i<3;i++)rc.curve([[cx-40+i*36,bT-10],[cx-30+i*36,bT+30],[cx-44+i*36,bT+64]],{...o,stroke:'#9a7ce8',strokeWidth:2.6,roughness:2.8,seed:seed+90+i});ctx.restore()}
if(look.cloak||look.cape)rc.polygon([[cx-2+P.lean,84],[cx-40,150],[cx-24,158],[cx-30,172],[cx+14,158]],{...o,fill:look.cloak?'#3a2f52':(look.redCape?'#8f1d12':(look.gold?'#a97c14':'#b9aecf')),fillStyle:'hachure',hachureGap:5});
if(look.phantom){rc.polygon([[cx-24,bT-4],[cx+24,bT-4],[cx+34,hipY+34],[cx+10,hipY+18],[cx-10,hipY+30],[cx-34,hipY+22]],{...o,fill:'#1b1420',fillStyle:'solid'});
rc.curve([[cx-30,hipY+22],[cx-40,hipY+40],[cx-24,hipY+50]],{...o,stroke:'#7b5cd6',strokeWidth:2.2,roughness:2.6,seed:seed+11})}
if(look.ride){rc.line(cx-58,hipY+56,cx+44,hipY+48,{...o,stroke:'#8b5a2b',strokeWidth:12});
rc.rectangle(cx+40,hipY+40,20,22,{...o,fill:'#e0a828',fillStyle:'solid'});
rc.polygon([[cx+58,hipY+40],[cx+96,hipY+32],[cx+100,hipY+54],[cx+58,hipY+62]],{...o,fill:'#171512',fillStyle:'solid'})}
if(opt.ghost||tall||look.phantom){rc.curve([[cx,hipY],[cx-9,hipY+22],[cx+7,hipY+38],[cx-12,hipY+54]],o);
rc.curve([[cx+7,hipY],[cx+2,hipY+18],[cx+14,hipY+32],[cx+4,hipY+48]],{...o,strokeWidth:sw*.7})}
else if(look.robe){rc.polygon([[cx-2,bT+14],[cx-24,hipY+34],[cx+24,hipY+34]],{...o,fill:(look.creator||look.author)?'#f0c860':(opt.evolved?'#ffd98a':'#f5d98a'),fillStyle:'hachure',hachureGap:6});
rc.curve([[cx-8,hipY+34],[cx-12,hipY+46],[cx-4,hipY+52]],{...o,strokeWidth:sw*.7});rc.curve([[cx+8,hipY+34],[cx+12,hipY+46],[cx+4,hipY+52]],{...o,strokeWidth:sw*.7})}
else{limb(rc,cx,hipY,P.lL[0],P.lL[1],26,26,o);limb(rc,cx,hipY,P.lR[0],P.lR[1],26,26,o)}
rc.line(headX,bT,cx,hipY,o);
if(!opt.ghost&&!look.robe&&!tall&&!look.phantom)rc.polygon([[cx-13,bT+10],[cx+13,bT+10],[cx+17,bT+44],[cx-17,bT+44]],{stroke:col,strokeWidth:sw*.75,fill:acc,fillStyle:'hachure',hachureGap:4,roughness:1.6,seed:seed+1});
if(look.plate)rc.rectangle(cx-15,bT+12,30,26,{...o,fill:look.gold?'#f0c860':'#b9c8d6',fillStyle:'hachure',hachureGap:4});
if(look.gold){rc.line(cx-16,bT+20,cx+16,bT+20,{...o,stroke:'#8a6a12',strokeWidth:2.2});rc.line(cx-16,bT+32,cx+16,bT+32,{...o,stroke:'#8a6a12',strokeWidth:2.2})}
const shX=cx+P.lean*.7;let aL=P.aL;
if(opt.weapon==='shield'||opt.weapon==='shield2')aL=[.55,.35];
if(opt.weapon==='club2')aL=[.9,.25];if(opt.weapon==='katana2')aL=[.7,.3];
if((opt.weapon==='beam'||opt.weapon==='beam2')&&pose.startsWith('atk'))aL=[1.3,.1];
if(opt.weapon==='brushride')aL=pose.startsWith('atk')?[1.15,.2]:[.5,.3];
if(opt.weapon==='riftblade')aL=pose.startsWith('atk')?[1,.2]:[.45,.25];
if(opt.weapon==='quill')aL=[.8,.3];
const hL=limb(rc,shX,shY,aL[0],aL[1],22,20,o),hR=limb(rc,shX,shY,P.aR[0],P.aR[1],22,20,o);
if(opt.evolved||look.creator||look.author){const cc=(look.creator||look.author)?'#e0a828':acc;
rc.curve([[headX-20,headY-14],[headX-11,headY-42],[headX-2,headY-24],[headX+7,headY-46],[headX+18,headY-14]],{...o,stroke:cc,strokeWidth:3.2,roughness:2.4,seed:seed+21})}
if(look.base==='skull'){rc.circle(headX,headY,46,look.gold?{...o,fill:'#f7e3a8',fillStyle:'solid'}:oF);
const ey=(look.redEyes||look.gold)?'#c22a18':'#2c2440';
rc.circle(headX-9,headY-3,10,{...o,fill:ey,fillStyle:'solid',strokeWidth:1.5});rc.circle(headX+9,headY-3,10,{...o,fill:ey,fillStyle:'solid',strokeWidth:1.5});
rc.polygon([[headX,headY+5],[headX-4,headY+11],[headX+4,headY+11]],{...o,strokeWidth:1.5});rc.line(headX-9,headY+17,headX+9,headY+17,{...o,strokeWidth:2})}
else{const hd=tall?26:((opt.evolved||look.creator||look.author)?37:34);rc.circle(headX,headY,hd,oF);
if(look.phantom){rc.polygon([[headX-22,headY-6],[headX+22,headY-6],[headX+16,headY-30],[headX-16,headY-30]],{...o,fill:'#1b1420',fillStyle:'solid'});
rc.circle(headX-7,headY,8,{...o,stroke:'#ff5a3c',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.4});rc.circle(headX+7,headY,8,{...o,stroke:'#ff5a3c',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.4})}
else if(look.band){rc.rectangle(headX-hd/2,headY-6,hd,10,{...o,fill:'#2c2440',fillStyle:'solid',strokeWidth:1.5});
rc.circle(headX-5,headY-1,3,{...o,stroke:'#fdfaf2',fill:'#fdfaf2',fillStyle:'solid',strokeWidth:1});rc.circle(headX+5,headY-1,3,{...o,stroke:'#fdfaf2',fill:'#fdfaf2',fillStyle:'solid',strokeWidth:1})}
else if(opt.ghost){const ey=look.redEyes?'#c22a18':'#2c2440';rc.circle(headX-6,headY-2,7,{...o,fill:ey,fillStyle:'solid',strokeWidth:1.2});
rc.circle(headX+6,headY-2,7,{...o,fill:ey,fillStyle:'solid',strokeWidth:1.2});rc.curve([[headX-6,headY+8],[headX-2,headY+11],[headX+2,headY+7],[headX+6,headY+10]],{...o,strokeWidth:1.6})}
else{const ey=(opt.evolved||look.creator||look.author)?((look.creator||look.author)?'#8a6a12':'#c22a18'):'#171512',er=(opt.evolved||look.creator)?4.4:3.4;
rc.circle(headX-5,headY-2,er,{...o,fill:ey,fillStyle:'solid',strokeWidth:1});rc.circle(headX+6,headY-2,er,{...o,fill:ey,fillStyle:'solid',strokeWidth:1});
rc.line(headX-3,headY+8,headX+7,headY+7,{...o,strokeWidth:1.8});rc.line(headX-9,headY-9,headX-2,headY-6,{...o,strokeWidth:2});rc.line(headX+10,headY-9,headX+3,headY-6,{...o,strokeWidth:2})}}
if(look.chimera){const h2x=headX+30,h2y=headY+10;rc.circle(h2x,h2y,28,oF);
rc.circle(h2x-5,h2y-2,6,{...o,fill:'#8ad06a',fillStyle:'solid',strokeWidth:1.2});rc.circle(h2x+6,h2y-2,6,{...o,fill:'#8ad06a',fillStyle:'solid',strokeWidth:1.2});
rc.curve([[h2x-6,h2y+8],[h2x,h2y+12],[h2x+6,h2y+8]],{...o,strokeWidth:1.6});rc.line(headX+14,headY+16,h2x-10,h2y+6,{...o,strokeWidth:sw*.8});
rc.curve([[h2x+8,h2y+16],[h2x+14,h2y+28],[h2x+6,h2y+36]],{...o,stroke:'#8ad06a',strokeWidth:2.2,roughness:2.4,seed:seed+55})}
if(opt.hat==='band')rc.rectangle(headX-16,headY-16,32,8,{...o,fill:acc,fillStyle:'solid',strokeWidth:2});
if(opt.hat==='talisman'){rc.rectangle(headX-7,headY-26,14,20,{...o,stroke:'#8f1d12',fill:'#c22a18',fillStyle:'solid',strokeWidth:2});
rc.line(headX-3,headY-21,headX+3,headY-16,{...o,stroke:'#fdfaf2',strokeWidth:1.6});
if(opt.evolved){rc.rectangle(headX-30,headY-16,12,17,{...o,stroke:'#8f1d12',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.8});rc.rectangle(headX+20,headY-18,12,17,{...o,stroke:'#8f1d12',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.8})}}
if(opt.hat==='ngop'){rc.polygon([[headX-27,headY-10],[headX+27,headY-10],[headX,headY-36]],{...o,fill:opt.evolved?'#2c2440':'#f0e2b6',fillStyle:'hachure',hachureGap:4});rc.line(headX-29,headY-9,headX+29,headY-9,{...o,strokeWidth:3.4})}
if(look.base==='witch'){rc.polygon([[headX-20,headY-12],[headX+20,headY-12],[headX+5,headY-48]],{...o,fill:'#b39ddb',fillStyle:'hachure',hachureGap:4});rc.line(headX-24,headY-11,headX+24,headY-11,{...o,strokeWidth:3})}
if(look.crown)rc.polygon([[headX-16,headY-16],[headX-16,headY-32],[headX-8,headY-21],[headX,headY-36],[headX+8,headY-21],[headX+16,headY-32],[headX+16,headY-16]],{...o,stroke:look.gold?'#8a6a12':'#8f1d12',fill:look.gold?'#f0c860':'#c22a18',fillStyle:'hachure',hachureGap:3});
if(look.creator||look.author)rc.polygon([[headX-18,headY-18],[headX-10,headY-40],[headX,headY-24],[headX+10,headY-40],[headX+18,headY-18]],{...o,stroke:'#8a6a12',fill:'#e0a828',fillStyle:'hachure',hachureGap:3});
if(opt.scarf)rc.curve([[headX-8,headY+16],[headX-24,headY+22],[headX-36,headY+14]],{...o,stroke:look.rift?'#9a7ce8':(opt.evolved?'#8f1d12':'#c22a18'),strokeWidth:opt.evolved?3.4:2.6});
if(look.twin)rc.line(headX-24,headY-34,headX+24,headY-34,{...o,stroke:'#c22a18',strokeWidth:3});
if(look.chains)for(let i=0;i<3;i++)rc.circle(cx-14+i*4,bT+30+i*26,12,{...o,strokeWidth:1.8});
if(opt.evolved||look.creator||look.author){const cc=(look.creator||look.author)?'#e0a828':acc;
rc.polygon([[shX-21,shY-4],[shX-7,shY-11],[shX-5,shY+7],[shX-19,shY+9]],{...o,fill:cc,fillStyle:'solid',strokeWidth:2.4});
rc.polygon([[shX+7,shY-11],[shX+21,shY-4],[shX+19,shY+9],[shX+5,shY+7]],{...o,fill:cc,fillStyle:'solid',strokeWidth:2.4})}
ctx.save();ctx.translate(hR[0],hR[1]);ctx.rotate(P.w);const w={...o,seed:seed+3};
switch(opt.weapon){
case'club':rc.polygon([[0,-4],[40,-9],[48,0],[40,9],[0,4]],{...w,fill:acc,fillStyle:'hachure',hachureGap:3});break;
case'club2':rc.polygon([[0,-5],[42,-11],[52,0],[42,11],[0,5]],{...w,fill:acc,fillStyle:'hachure',hachureGap:3});rc.circle(50,13,6,{...w,fill:acc,fillStyle:'solid',strokeWidth:1});break;
case'cannon':rc.polygon([[0,-9],[46,-13],[54,-6],[54,6],[46,13],[0,9]],{...w,fill:'#2f2a24',fillStyle:'hachure',hachureGap:4});
rc.circle(56,0,20,{...w,stroke:acc,strokeWidth:3.4});rc.circle(56,0,9,{...w,fill:'#171512',fillStyle:'solid',strokeWidth:1.6});break;
case'bow':{rc.arc(6,0,52,52,-1.15,1.15,false,{...w,stroke:acc,strokeWidth:3.4});const ax=6+Math.cos(1.15)*26,ay=Math.sin(1.15)*26;
rc.line(ax,-ay,ax,ay,{...w,strokeWidth:1.6});if(pose.startsWith('atk')){rc.line(-6,0,32,0,{...w,strokeWidth:2.4});rc.line(32,0,25,-4,{...w,strokeWidth:2});rc.line(32,0,25,4,{...w,strokeWidth:2})}break}
case'brushride':rc.line(-6,4,30,-14,{...w,stroke:'#8b5a2b',strokeWidth:6});rc.rectangle(28,-20,12,14,{...w,fill:'#e0a828',fillStyle:'solid',strokeWidth:1.8});
rc.polygon([[38,-22],[58,-30],[60,-12],[38,-6]],{...w,fill:'#171512',fillStyle:'solid'});
if(pose.startsWith('atk'))for(let i=0;i<4;i++)rc.line(44+i*7,-34,42+i*7,-48,{...w,stroke:'#7fd8ff',strokeWidth:2.4,seed:seed+80+i});break;
case'riftblade':rc.line(0,0,52,-6,{...w,strokeWidth:5});rc.line(8,-7,8,7,{...w,stroke:acc,strokeWidth:3});
rc.curve([[16,-8],[32,-16],[48,-10],[58,-20]],{...w,stroke:'#c3aef2',strokeWidth:2.6,roughness:2.8,seed:seed+85});
if(pose.startsWith('atk')){rc.curve([[10,10],[34,20],[56,8]],{...w,stroke:'#9a7ce8',strokeWidth:3,roughness:2.8,seed:seed+86});rc.line(52,-6,74,-24,{...w,stroke:'#e0a828',strokeWidth:2.6})}break;
case'quill':rc.line(0,6,44,-30,{...w,stroke:'#2c2830',strokeWidth:7});rc.polygon([[44,-30],[62,-46],[56,-24]],{...w,fill:'#e0a828',fillStyle:'solid',strokeWidth:2});
rc.line(52,-36,58,-30,{...w,stroke:'#171512',strokeWidth:1.8});rc.curve([[-6,10],[-16,18],[-8,26]],{...w,stroke:acc,strokeWidth:2.4,roughness:2.4,seed:seed+87});
if(pose.startsWith('atk'))rc.circle(66,-48,14,{...w,stroke:'#ffd76a',strokeWidth:2.6});break;
case'sword':rc.line(0,0,34,0,{...w,strokeWidth:4});rc.line(6,-5,6,5,{...w,stroke:acc,strokeWidth:2.4});break;
case'sword2':rc.line(0,0,42,0,{...w,strokeWidth:4.6});rc.line(6,-6,6,6,{...w,stroke:acc,strokeWidth:2.8});
rc.curve([[14,-4],[24,-12],[34,-5],[42,-13]],{...w,stroke:'#ff5a3c',strokeWidth:2.6,roughness:2.4});break;
case'katana':rc.curve([[0,0],[26,-3],[50,-8]],{...w,strokeWidth:3.8});rc.line(5,-6,5,6,{...w,stroke:acc,strokeWidth:2.6});break;
case'katana2':rc.curve([[0,0],[30,-4],[58,-11]],{...w,strokeWidth:4.4});rc.line(6,-7,6,7,{...w,stroke:acc,strokeWidth:3});break;
case'fists':rc.circle(0,0,15,{...w,fill:look.creator?'#f0c860':'#fff8ec',fillStyle:'solid',strokeWidth:4});rc.arc(0,0,26,26,.6,2.2,false,{...w,stroke:acc,strokeWidth:2.8});break;
case'scythe':rc.line(-14,8,74,-20,{...w,stroke:'#4a3b6f',strokeWidth:4});rc.arc(74,-6,56,56,-2.4,-.4,false,{...w,strokeWidth:5});break;
case'beam':rc.circle(6,0,10,{...w,stroke:'#e8a020',strokeWidth:2.6});break;
case'beam2':rc.circle(6,0,16,{...w,stroke:'#ffc94a',strokeWidth:3.4});rc.circle(6,0,26,{...w,stroke:'#c22a18',strokeWidth:2.2});break}
ctx.restore();
if(opt.weapon==='shield'||opt.weapon==='shield2'){const sx=hL[0],sy=hL[1];
if(opt.weapon==='shield2'){rc.rectangle(sx-12,sy-34,34,62,{...o,fill:'#2c3550',fillStyle:'hachure',hachureGap:4,seed:seed+6});
rc.rectangle(sx-2,sy-28,32,56,{...o,fill:'#fff8ec',fillStyle:'solid',seed:seed+5});
for(let i=0;i<4;i++)rc.circle(sx+3+i*8,sy-22,3.4,{...o,fill:acc,fillStyle:'solid',strokeWidth:1})}
else{rc.rectangle(sx-4,sy-27,30,54,{...o,fill:'#fff8ec',fillStyle:'solid',seed:seed+5});
rc.line(sx+2,sy-18,sx+20,sy-12,{...o,stroke:acc,strokeWidth:1.8});rc.line(sx+2,sy-4,sx+20,sy+2,{...o,stroke:acc,strokeWidth:1.8})}}
if(opt.weapon==='club2'){ctx.save();ctx.translate(hL[0],hL[1]);ctx.rotate(P.w+.5);rc.polygon([[0,-4],[34,-8],[42,0],[34,8],[0,4]],{...o,fill:acc,fillStyle:'hachure',hachureGap:3,seed:seed+7});ctx.restore()}
if(opt.weapon==='katana2'){ctx.save();ctx.translate(hL[0],hL[1]);ctx.rotate(P.w+.9);rc.curve([[0,0],[18,-2],[32,-6]],{...o,strokeWidth:3.2,seed:seed+8});ctx.restore()}
if(opt.weapon==='fists')rc.circle(hL[0],hL[1],15,{...o,fill:look.creator?'#f0c860':'#fff8ec',fillStyle:'solid',strokeWidth:4});
if(P.arc){rc.arc(cx+16,95,110,110,-.7,.75,false,{...o,strokeWidth:2.2,stroke:opt.heavyArc?'#c22a18':col,roughness:2.4});
rc.line(cx+42,52,cx+58,44,{...o,strokeWidth:2});rc.line(cx+50,140,cx+66,148,{...o,strokeWidth:2})}ctx.restore()}
function bake(key,opt){const lw=opt.lw||200,lh=opt.lh||200,res=opt.res||1.5,fr={};let i=0;
for(const p of ['idle','walk0','walk1','atk0','atk1']){const c=document.createElement('canvas');c.width=lw*res;c.height=lh*res;
const x=c.getContext('2d');x.scale(res,res);fighter(RC(c),x,{...opt,lw,lh},p,11+i*7);fr[p]=c;i++}SPR[key]={frames:fr,lw,lh,res}}
function tint(src,col){const k=src.__t||(src.__t='t'+Math.random().toString(36).slice(2)),ck=k+col;
if(tints.has(ck))return tints.get(ck);const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
const x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);tints.set(ck,c);return c}
function port(key,size,sil){const c=document.createElement('canvas');c.width=size*2;c.height=size*2;c.style.width=size+'px';c.style.height=size+'px';
const x=c.getContext('2d'),s=SPR[key];if(!s)return c;const f=s.frames.idle,k=(size*2-10)/Math.max(s.lw,s.lh),w=s.lw*k,h=s.lh*k;
x.drawImage(sil?tint(f,'#171512'):f,(size*2-w)/2,(size*2-h)/2,w,h);return c}
function portT(key,size,col){const c=port(key,size),x=c.getContext('2d'),s=SPR[key];if(!s)return c;
const f=s.frames.idle,k=(size*2-10)/Math.max(s.lw,s.lh),w=s.lw*k,h=s.lh*k;
x.globalAlpha=.55;x.drawImage(tint(f,col),(size*2-w)/2,(size*2-h)/2,w,h);x.globalAlpha=1;return c}
function bottleArt(lv,size){const c=document.createElement('canvas');c.width=size*2;c.height=size*2;c.style.width=size+'px';c.style.height=size+'px';
const x=c.getContext('2d');x.scale(2,2);x.scale(size/200,size/200);const rc=RC(c);
const o={stroke:'#171512',strokeWidth:3.6,roughness:1.7,bowing:1.6,seed:131};
const body=[[78,64],[122,64],[116,90],[146,112],[152,182],[130,206],[70,206],[48,182],[54,112],[84,90]];
const t=clamp(lv/8,0,1),top=206-110*t,hot=lv>=4;
x.save();x.beginPath();body.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip();
const g=x.createLinearGradient(0,top,0,206);if(hot){g.addColorStop(0,'#e8a020');g.addColorStop(.5,'#8f1d12');g.addColorStop(1,'#171512')}else{g.addColorStop(0,'#6a5a9f');g.addColorStop(1,'#171512')}
x.fillStyle=g;x.fillRect(40,top,120,210-top);x.restore();rc.polygon(body,o);
rc.rectangle(80,34,40,30,{...o,fill:hot?'#c22a18':'#2f6fd0',fillStyle:'hachure',hachureGap:3});rc.rectangle(86,20,28,16,{...o,fill:'#171512',fillStyle:'solid'});
x.font='800 26px '+CF;x.fillStyle='#ffe9b8';x.textAlign='center';x.fillText('Lv.'+lv,100,188);return c}
const SCN={};
function bk(n,w,h,fn,res){res=res||1.5;const c=document.createElement('canvas');c.width=w*res;c.height=h*res;
const x=c.getContext('2d');x.scale(res,res);fn(RC(c),x);SCN[n]={c,w,h}}
function fort(rc,ctx,duel){const o={stroke:'#171512',strokeWidth:3.5,roughness:1.8,bowing:2,seed:21};
rc.rectangle(30,170,220,110,{...o,fill:'#fdf6e3',fillStyle:'hachure',hachureGap:7});
for(let i=0;i<5;i++)rc.rectangle(34+i*44,150,28,24,{...o,fill:'#fdf6e3',fillStyle:'solid'});
rc.rectangle(85,80,110,95,{...o,fill:'#fdf6e3',fillStyle:'hachure',hachureGap:8});
rc.polygon([[70,85],[210,85],[140,38]],{...o,fill:'#c22a18',fillStyle:'hachure',hachureGap:4});
rc.arc(140,280,70,92,Math.PI,Math.PI*2,true,{...o,fill:'#3a2c22',fillStyle:'solid'});
rc.line(215,28,215,95,{...o,strokeWidth:3});rc.polygon([[215,30],[270,44],[215,60]],{...o,fill:duel?'#7b5cd6':'#e05a3a',fillStyle:'solid'});
rc.rectangle(38,226,26,38,{...o,fill:'#2f6fd0',fillStyle:'hachure',hachureGap:3});rc.line(238,262,258,196,{...o,stroke:'#8b5a2b',strokeWidth:4})}
function pagoda(rc,ctx,rift){const o={stroke:rift?'#5b3fb0':'#6a5a8f',strokeWidth:3.5,roughness:1.8,bowing:2,seed:33};
ctx.shadowColor=rift?'rgba(154,124,232,.8)':'rgba(150,100,240,.75)';ctx.shadowBlur=12;
rc.rectangle(50,200,180,80,{...o,fill:'#efeaf6',fillStyle:'hachure',hachureGap:7});
rc.polygon([[30,205],[250,205],[225,172],[55,172]],{...o,fill:rift?'#5b3fb0':'#7b5cd6',fillStyle:'hachure',hachureGap:5});
rc.rectangle(75,120,130,55,{...o,fill:'#efeaf6',fillStyle:'hachure',hachureGap:8});
rc.polygon([[52,125],[228,125],[205,95],[75,95]],{...o,fill:rift?'#5b3fb0':'#7b5cd6',fillStyle:'hachure',hachureGap:5});
rc.rectangle(100,52,80,46,{...o,fill:'#efeaf6',fillStyle:'hachure',hachureGap:8});
rc.polygon([[80,57],[200,57],[140,22]],{...o,fill:rift?'#5b3fb0':'#7b5cd6',fillStyle:'hachure',hachureGap:4});
rc.circle(140,150,40,{...o,fill:'#fdfaf2',fillStyle:'solid'});
rc.circle(132,146,8,{...o,fill:'#2c2440',fillStyle:'solid',strokeWidth:1.4});rc.circle(148,146,8,{...o,fill:'#2c2440',fillStyle:'solid',strokeWidth:1.4});
if(rift){rc.curve([[140,20],[128,60],[152,100],[136,150]],{...o,stroke:'#ff8fb6',strokeWidth:3,roughness:2.6,seed:34});
rc.circle(60,190,14,{...o,stroke:'#9a7ce8',strokeWidth:2.4});rc.circle(220,190,14,{...o,stroke:'#ff8fb6',strokeWidth:2.4})}
else{rc.line(40,60,40,140,{...o,strokeWidth:3});rc.polygon([[40,62],[86,72],[74,84],[88,96],[40,104]],{...o,fill:'#9fb0ba',fillStyle:'solid'})}ctx.shadowBlur=0}
function scenery(){bk('fort',280,300,(r,c)=>fort(r,c,false));bk('fortD',280,300,(r,c)=>fort(r,c,true));
bk('pagoda',280,300,(r,c)=>pagoda(r,c,false));bk('pagodaR',280,300,(r,c)=>pagoda(r,c,true));
bk('cracks',200,200,r=>{const o={stroke:'rgba(23,21,18,.65)',strokeWidth:2.6,roughness:2.4,seed:5};
r.curve([[30,20],[60,70],[45,120],[80,170]],o);r.curve([[120,10],[100,60],[140,110],[120,180]],o);r.curve([[170,40],[150,90],[180,140]],o)});
bk('barF',240,26,r=>r.rectangle(2,2,236,22,{stroke:'#171512',strokeWidth:2.6,roughness:1.6,seed:9}));
bk('cl0',220,90,r=>{const o={stroke:'rgba(127,182,217,.8)',strokeWidth:2.4,roughness:2,seed:14,fill:'#fff',fillStyle:'solid'};
r.ellipse(70,55,110,44,o);r.ellipse(130,45,100,50,o);r.ellipse(165,60,80,34,o)});
bk('cl1',180,80,r=>{const o={stroke:'rgba(127,182,217,.7)',strokeWidth:2.2,roughness:2,seed:17,fill:'#fff',fillStyle:'solid'};r.ellipse(60,50,90,40,o);r.ellipse(115,42,90,44,o)});
bk('sun',150,150,r=>{const o={stroke:'rgba(232,160,32,.65)',strokeWidth:2.6,roughness:2,seed:27};
r.circle(75,75,54,{...o,fill:'rgba(255,217,138,.5)',fillStyle:'solid'});
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;r.line(75+Math.cos(a)*36,75+Math.sin(a)*36,75+Math.cos(a)*62,75+Math.sin(a)*62,o)}});
bk('hills',1280,240,r=>{r.ellipse(230,260,560,200,{stroke:'#6f9e57',strokeWidth:3,fill:'#b7dd9a',fillStyle:'hachure',hachureGap:9,roughness:2.4,seed:61});
r.ellipse(660,270,720,160,{stroke:'#7fae67',strokeWidth:2.6,fill:'#cfe8b4',fillStyle:'hachure',hachureGap:10,roughness:2.4,seed:62});
r.ellipse(1030,260,540,250,{stroke:'#5c7fae',strokeWidth:3,fill:'#aecbe8',fillStyle:'hachure',hachureGap:10,roughness:2.2,seed:63})},1);
bk('strip',1280,230,r=>{const G={stroke:'#5aa45a',strokeWidth:2.4,roughness:2.2,seed:41},I={stroke:'#6b6154',strokeWidth:2.4,roughness:2.2,seed:42};
r.line(0,208,1280,208,{stroke:'#4a3b2a',strokeWidth:3.2,roughness:2,seed:40});r.line(0,214,1280,214,{stroke:'#8cc06e',strokeWidth:1.8,roughness:2,seed:43});
for(let i=0;i<26;i++){const x=30+i*50+((i*37)%23);r.line(x,208,x-4,196,G);r.line(x,208,x+5,197,G)}
const T2={stroke:'#c22a18',strokeWidth:4,roughness:1.8,seed:44};r.line(90,208,90,120,T2);r.line(160,208,160,120,T2);
r.line(74,132,176,132,{...T2,strokeWidth:3.4});r.curve([[70,116],[125,108],[180,116]],{...T2,strokeWidth:5});
r.curve([[300,208],[306,150],[296,112]],{stroke:'#8b5a2b',strokeWidth:5,roughness:2,seed:45});
const S2={stroke:'#e88aa8',strokeWidth:2.4,fill:'#ffc2d6',fillStyle:'hachure',hachureGap:5,roughness:2.4,seed:46};
r.ellipse(300,92,120,66,S2);r.ellipse(256,116,80,50,S2);r.ellipse(348,112,84,52,S2);
const V={stroke:'#6a5a8f',strokeWidth:2.6,roughness:2.2,seed:48,fill:'#ddd6ee',fillStyle:'hachure',hachureGap:6};
r.rectangle(960,150,40,58,V);r.arc(980,150,40,30,Math.PI,Math.PI*2,false,V);r.rectangle(1040,165,34,43,V);r.rectangle(1130,158,38,50,V);
r.line(600,208,600,180,I);r.line(640,208,640,180,I);r.line(588,188,652,188,{...I,strokeWidth:2});
const B2={stroke:'#5aa45a',strokeWidth:2.2,fill:'#a8d08d',fillStyle:'hachure',hachureGap:4,roughness:2.4,seed:51};
r.ellipse(430,200,70,30,B2);r.ellipse(860,202,80,32,B2)},1);
bk('wave',1400,180,r=>{const rr=mulberry(77),p=[[0,180]];for(let x=0;x<=1400;x+=70)p.push([x,30+rr()*60]);p.push([1400,180]);
r.polygon(p,{stroke:'#171512',strokeWidth:4,fill:'#171512',fillStyle:'solid',roughness:2.4,seed:77});
r.curve([[0,50],[300,30],[700,55],[1100,28],[1400,50]],{stroke:'#c22a18',strokeWidth:4,roughness:2.4,seed:79})},1);
bk('brush',260,160,r=>{const o={stroke:'#171512',strokeWidth:4,roughness:1.8,seed:83};
r.line(200,30,110,90,{...o,stroke:'#8b5a2b',strokeWidth:12});r.rectangle(96,74,34,34,{...o,fill:'#e8a020',fillStyle:'solid'});
r.polygon([[100,80],[60,96],[18,128],[44,132],[96,110]],{...o,fill:'#171512',fillStyle:'solid'})});
bk('beam',700,70,r=>{const rr=mulberry(91),p=[[0,35]];
for(let x=0;x<=700;x+=50){const t=x/700;p.push([x,35-(4+t*24)*(.7+rr()*.6)])}
for(let x=700;x>=0;x-=50){const t=x/700;p.push([x,35+(4+t*24)*(.7+rr()*.6)])}
r.polygon(p,{stroke:'#171512',strokeWidth:3,fill:'#171512',fillStyle:'solid',roughness:2,seed:91});
r.line(0,35,700,35,{stroke:'#c22a18',strokeWidth:5,roughness:2.4,seed:92})},1);
bk('ring',140,140,r=>{const o={stroke:'#171512',strokeWidth:3,roughness:2,seed:95};r.circle(70,70,112,o);r.circle(70,70,88,{...o,strokeWidth:1.8});
for(let i=0;i<8;i++){const a=i/8*Math.PI*2;r.line(70+Math.cos(a)*46,70+Math.sin(a)*46,70+Math.cos(a)*58,70+Math.sin(a)*58,{...o,stroke:i%3===0?'#c22a18':'#e8a020',strokeWidth:3.4})}});
bk('ring3',170,170,r=>{const o={stroke:'#171512',strokeWidth:3,roughness:2,seed:96};r.circle(85,85,150,o);
r.circle(85,85,124,{...o,stroke:'#ffc94a',strokeWidth:2.6});r.circle(85,85,96,{...o,strokeWidth:2});
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;r.line(85+Math.cos(a)*52,85+Math.sin(a)*52,85+Math.cos(a)*72,85+Math.sin(a)*72,{...o,stroke:i%2?'#c22a18':'#ffc94a',strokeWidth:3.2})}});
bk('aura',200,200,(r,c)=>{const g=c.createRadialGradient(100,100,10,100,100,98);
g.addColorStop(0,'rgba(194,42,24,.32)');g.addColorStop(.6,'rgba(123,92,214,.16)');g.addColorStop(1,'rgba(123,92,214,0)');c.fillStyle=g;c.fillRect(0,0,200,200)},1);
bk('evoAura',220,220,(r,c)=>{const g=c.createRadialGradient(110,110,8,110,110,108);
g.addColorStop(0,'rgba(255,201,74,.5)');g.addColorStop(.45,'rgba(194,42,24,.28)');g.addColorStop(1,'rgba(123,92,214,0)');c.fillStyle=g;c.fillRect(0,0,220,220)},1);
bk('slam',160,60,r=>{r.ellipse(80,30,140,44,{stroke:'#171512',strokeWidth:4,roughness:2.6,seed:97});
r.ellipse(80,30,100,28,{stroke:'#c22a18',strokeWidth:2.6,roughness:2.6,seed:98})},1);
const cols={ink:'#171512',ghost:'#7b5cd6',red:'#8f1d12',amber:'#e8a020',ice:'#7fd8ff',gold:'#e0a828',psn:'#8ad06a',white:'#fdfaf2',rift:'#9a7ce8'};
for(const cn of Object.keys(cols))for(let v=0;v<4;v++)bk('sp_'+cn+v,48,48,r=>{const rr=mulberry(100+v*13),p=[];
for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rad=8+rr()*13;p.push([24+Math.cos(a)*rad,24+Math.sin(a)*rad])}
r.polygon(p,{stroke:cols[cn],strokeWidth:2,fill:cols[cn],fillStyle:'solid',roughness:2.6,seed:100+v})},1);
bk('pot',180,180,(r,c)=>{const o={stroke:'#171512',strokeWidth:3.6,roughness:1.8,seed:120};
r.polygon([[70,30],[110,30],[104,58],[130,80],[136,130],[120,158],[60,158],[44,130],[50,80],[76,58]],{...o,fill:'#fdf6e3',fillStyle:'solid'});
r.rectangle(72,16,36,18,{...o,fill:'#7b5cd6',fillStyle:'hachure',hachureGap:3});r.circle(90,120,26,{...o,fill:'#171512',fillStyle:'hachure',hachureGap:3});
r.line(120,40,158,10,{...o,stroke:'#8b5a2b',strokeWidth:5});c.font='800 20px '+CF;c.fillStyle='#c22a18';c.fillText('กาชา',72,146)})}
function bakeAll(){const t=[];CFG.UNITS.forEach(u=>{
t.push(()=>bake(u.key,{lw:200,lh:200,sw:u.sw,color:'#171512',accent:u.accent,weapon:u.weapon,hat:u.hat,scarf:u.scarf,look:u.look||{robe:u.robe},heavyArc:u.rarity>=3}));
if(u.evo)t.push(()=>{const d=rdef(u.id,true);bake(d.key,{lw:200,lh:200,sw:d.sw,color:'#171512',accent:d.accent,weapon:d.weapon,hat:d.hat,scarf:d.scarf,look:d.look,evolved:true,heavyArc:true})})});
Object.values(CFG.ENEMIES).forEach(e=>{const gold=e.look.gold,acc=gold?'#e0a828':(e.look.chimera?'#8ad06a':(e.look.rift?'#9a7ce8':(e.look.base==='skull'?'#8fa3b5':'#8a5fd0')));
t.push(()=>bake(e.key,{lw:200,lh:e.look.base==='pret'?280:200,sw:e.sw,color:gold?'#8a6a12':(e.look.phantom?'#2c2440':'#5c4a8f'),accent:acc,
glow:gold?'rgba(232,160,32,.85)':(e.look.rift?'rgba(154,124,232,.85)':'rgba(150,100,240,.8)'),ghost:true,weapon:e.look.weapon||'none',look:e.look}))});
Object.values(CFG.BOSSES).forEach(b=>{const gold=b.look.gold,vd=b.look.base==='void',er=b.look.base==='eraser';
t.push(()=>bake(b.key,{lw:(vd||er)?280:240,lh:(vd||er)?280:(b.look.base==='pret'?300:220),res:2,sw:b.sw,
color:gold?'#8a6a12':(vd?'#0d0a12':'#4d3f78'),accent:b.accent||'#8a5fd0',
glow:(gold||vd)?'rgba(224,168,40,.85)':(er?'rgba(255,255,255,.6)':'rgba(150,100,240,.85)'),ghost:!er,weapon:b.look.scythe?'scythe':'none',look:b.look,heavyArc:true}))});return t}
const SUM={ok:false};
function sumArt(){if(SUM.ok)return;SUM.ok=true;
const mk=(n,w,h,fn)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);fn(RC(c),x);SUM[n]={c,w,h}};
mk('mound',280,100,r=>{r.ellipse(140,74,250,80,{stroke:'#2f2418',strokeWidth:3.4,fill:'#6b5a44',fillStyle:'hachure',hachureGap:6,roughness:2.4,seed:201});
for(let i=0;i<9;i++)r.line(44+i*24,66+(i%3)*7,58+i*24,56+(i%3)*7,{stroke:'#43331f',strokeWidth:2,roughness:2.4,seed:202+i})});
mk('stone',140,160,r=>{const o={stroke:'#241d33',strokeWidth:3.6,roughness:2,bowing:2,seed:210};
r.rectangle(26,58,88,96,{...o,fill:'#cfc7dd',fillStyle:'hachure',hachureGap:6});r.arc(70,58,88,62,Math.PI,Math.PI*2,true,{...o,fill:'#cfc7dd',fillStyle:'solid'});
r.line(70,78,70,116,{...o,strokeWidth:3.2});r.line(52,92,88,92,{...o,strokeWidth:3.2})});
mk('door',180,300,r=>{const o={stroke:'#150f20',strokeWidth:4,roughness:1.9,bowing:2,seed:220};
for(let i=0;i<5;i++)r.polygon([[26+i*30,26],[36+i*30,6],[46+i*30,26]],{...o,fill:'#150f20',fillStyle:'solid'});
r.rectangle(12,26,156,266,{...o,fill:'#3b2a46',fillStyle:'hachure',hachureGap:7});
r.rectangle(26,44,128,84,{...o,fill:'#4a3557',fillStyle:'hachure',hachureGap:5});r.rectangle(26,142,128,84,{...o,fill:'#4a3557',fillStyle:'hachure',hachureGap:5});
r.circle(146,150,36,{...o,stroke:'#e8a020',strokeWidth:4});r.rectangle(44,236,46,50,{...o,stroke:'#8f1d12',fill:'#c22a18',fillStyle:'solid'})});
mk('frame',520,340,r=>{const o={stroke:'#0f0b16',strokeWidth:5,roughness:2,bowing:2,seed:230};
r.rectangle(14,58,46,272,{...o,fill:'#2a2036',fillStyle:'hachure',hachureGap:8});r.rectangle(460,58,46,272,{...o,fill:'#2a2036',fillStyle:'hachure',hachureGap:8});
r.polygon([[4,60],[516,60],[486,26],[34,26]],{...o,fill:'#3b2a46',fillStyle:'hachure',hachureGap:6});
r.curve([[34,26],[70,6],[104,22]],{...o,strokeWidth:6});r.curve([[486,26],[450,6],[416,22]],{...o,strokeWidth:6});
r.circle(260,42,44,{...o,stroke:'#c22a18',fill:'#1a1424',fillStyle:'solid'})});
mk('wisp',44,58,r=>{r.curve([[22,6],[34,22],[26,40],[14,52]],{stroke:'#c3aef2',strokeWidth:3,roughness:2,seed:240});
r.circle(22,18,18,{stroke:'#e6dcff',fill:'rgba(195,174,242,.6)',fillStyle:'solid',strokeWidth:2,seed:241})})}
let screen='menu',B=null,wiping=false,campTab='up',bookTab='P',swT=null;
const modals=[];let cv,cx,VW=0,VH=0,SC=1,GY=0,DPR=1;
function toast(m,t){const e=document.createElement('div');e.className='tst'+(t?' '+t:'');e.textContent=m;$('toast').appendChild(e);
setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),320)},2600);while($('toast').children.length>4)$('toast').firstChild.remove()}
function modal(html,opt){opt=opt||{};const sc=document.createElement('div');sc.className='scrim';
const p=document.createElement('div');p.className='mp panel rf';
p.innerHTML=(opt.dismissible!==false?'<button class="btn btn-sm mclose">'+ic('close',16)+'</button>':'')+html;
sc.appendChild(p);$('mroot').appendChild(sc);const en={sc,p,dismissible:opt.dismissible!==false,onClose:opt.onClose};modals.push(en);
const close=()=>{const i=modals.indexOf(en);if(i<0)return;modals.splice(i,1);sc.remove();if(en.onClose)en.onClose()};en.close=close;
if(en.dismissible){p.querySelector('.mclose').addEventListener('click',()=>{AU.play('click');close()});
sc.addEventListener('pointerdown',e=>{if(e.target===sc)close()})}
requestAnimationFrame(()=>frame(p));if(opt.onMount)opt.onMount(p,close);return en}
function closeTop(){const m=modals[modals.length-1];if(m&&m.dismissible)m.close()}
const RENDER={menu:rMenu,stages:rStages,deck:rDeck,camp:rCamp,book:rBook};
function reScreen(){if(RENDER[screen])RENDER[screen]()}
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
const el=$('screen-'+id);el.classList.add('active');screen=id;document.body.classList.toggle('in-battle',id==='battle');
if(RENDER[id])RENDER[id]();['speedBtn','pauseBtn','autoBtn'].forEach(k=>$(k).classList.toggle('hidden',id!=='battle'));
if(id==='battle')autoBtnUpd();requestAnimationFrame(()=>rf(el));musicState()}
function nav(id){if(wiping)return;wiping=true;AU.play('click');$('wipe').classList.add('cover');
setTimeout(()=>{show(id);setTimeout(()=>{$('wipe').classList.remove('cover');wiping=false},80)},300)}
function addSouls(n){S.souls=clamp(S.souls+n,0,9999999);save()}
function qProg(id,n){qReset();S.quests[id]=(S.quests[id]||0)+n;save();badges()}
function qClaim(){qReset();const q=S.quests;return CFG.QUESTS.some((d,i)=>q[d.id]>=d.goal&&!q.claimed[i])||(CFG.QUESTS.every((d,i)=>q.claimed[i])&&!q.bonus)}
function badges(){$('qBadge').classList.toggle('hidden',!qClaim());$('rdBadge').classList.add('hidden');
$('evBadge').classList.toggle('hidden',evRN()===0);$('btnRedeem').classList.toggle('hidden',!codesOn());
$('gfBadge').classList.toggle('hidden',giftDone())}
function titles(){CFG.TITLES.forEach(t=>{if(!S.titles.includes(t.id)&&t.check(S)){S.titles.push(t.id);save();toast('ปลดล็อกฉายาใหม่: “'+t.name+'”!','success');AU.play('unlock')}})}
const upCost=id=>CFG.UPSOUL(S.units[id].lv);
function upUnit(id){const u=S.units[id];if(!u||!u.unlocked||u.lv>=CFG.MAXLV)return;const c=upCost(id);
if(S.souls<c){toast('แต้มวิญญาณไม่พอ! ไปชนะด่านหรือกวาดล้างเพิ่ม','warn');AU.play('error');return}
S.souls-=c;u.lv++;save();AU.play('upgrade');titles();badges();
if(u.lv===CFG.EVO_LV&&U(id).evo)toast('⚡ '+U(id).name+' ถึง Lv.10 — วิวัฒนาการได้แล้ว!','success');else toast(U(id).name+' → Lv.'+u.lv+'!','success');rCamp()}
const botCost=l=>CFG.BOTTLE.cost(l),botOK=()=>!!S.cleared[CFG.BOTTLE.unlock];
function upBot(){if(!botOK()){toast('ผ่านด่าน 3 ก่อน ถึงจะอัปขวดหมึกถาวรได้!','warn');AU.play('error');return}
if(S.bottleLv>=8){toast('ขวดหมึก MAX แล้ว!','warn');return}const c=botCost(S.bottleLv);
if(S.souls<c){toast('แต้มวิญญาณไม่พอ (ต้องการ '+fmt(c)+')','warn');AU.play('error');return}
S.souls-=c;S.bottleLv++;save();const r=CFG.ECON.income(S.bottleLv).toFixed(1);
if(S.bottleLv>=4){AU.play('boost');toast('⚡ ขวด Lv.'+S.bottleLv+' ผลิต '+r+' หมึก/วิ','success')}else{AU.play('upgrade');toast('ขวดหมึก → Lv.'+S.bottleLv,'success')}rCamp()}
function gacha(n){const cost=n===5?CFG.GACHA.cost5:CFG.GACHA.cost*n;
if(S.souls<cost){toast('แต้มวิญญาณไม่พอ! (ต้องการ '+cost+')','warn');AU.play('error');return null}
S.souls-=cost;const res=[];
for(let i=0;i<n;i++){let got,guar=false;const lock=CFG.UNITS.filter(u=>u.id>=4&&!S.units[u.id].unlocked);
if(lock.length&&S.stats.pity>=CFG.GACHA.pity-1){got=pick(lock);guar=true}
else{const pool=[];Object.entries(CFG.GACHA.w).forEach(([id,w])=>{for(let k=0;k<w;k++)pool.push(+id)});got=U(pick(pool))}
const isNew=!S.units[got.id].unlocked;
if(isNew){S.units[got.id].unlocked=true;S.stats.pity=0}else{S.stats.pity=Math.min(CFG.GACHA.pity-1,S.stats.pity+1);S.souls+=CFG.GACHA.refund}
S.stats.rolls++;res.push({id:got.id,isNew,refund:isNew?0:CFG.GACHA.refund,guar})}
save();titles();badges();return res}
function thanksHTML(){return '<div class="letter"><div class="heart">🖤</div><h4>ขอบคุณจริง ๆ นะ</h4>'+
'<p>เกมนี้ยังเป็น <b>เวอร์ชันเบต้า</b> — ยังมีบั๊ก ยังมีด่านที่ยังไม่สมดุล และยังมีอีกหลายอย่างที่ทีมอยากทำให้ดีกว่านี้ แต่ที่มันมีวันนี้ได้ เพราะพวกนายเข้ามาเล่นจริง ๆ กดจริง ๆ แพ้จริง ๆ แล้วบอกกลับมาว่าตรงไหนมันพัง</p>'+
'<p>ทุกรอบที่นายลองใหม่ ทุกรอบที่นายเจอจอค้างแล้วไม่ปิดเกมหนี ทุกครั้งที่นายบอกว่า “ตรงนี้มันไม่แฟร์” — มันคือข้อมูลที่หาซื้อไม่ได้จริง ๆ ทีมเล็ก ๆ ทีมนี้จำทุกคนที่เข้ามาช่วยเทสไว้</p>'+
'<p><b>ขอบคุณที่ใจเย็นกับเกมที่ยังไม่เสร็จ</b> และขอบคุณที่บอกว่าอยากให้มันไปทางไหน ของขวัญชิ้นเล็ก ๆ ในกล่องนี้เป็นคำขอบคุณจากทีม เลือกได้ตามสไตล์การเล่นของนายเลย</p>'+
'<div class="sign">— ทีมพัฒนา VR Disconnect</div></div>'+
'<div class="devNote">'+ic('hammer',22)+'<div><b>เวอร์ชันจริงกำลังอยู่ในช่วงพัฒนา</b><br>ทุกอย่างที่เรียนรู้จากเบต้านี้จะติดไปด้วย — ด่าน ศัตรู ความสมดุล และระบบใหม่ ๆ ที่ยังไม่ได้เปิดเผย</div></div>'}
function openThanks(){AU.play('click');modal('<h3>'+ic('quest',22)+' ถึงผู้ร่วมเทสเบต้าทุกคน</h3><div class="mb">'+thanksHTML()+
'<div class="ovb"><button class="btn btn-gold" data-gift>'+ic('gift',18)+(giftDone()?'ดูของขวัญที่เลือกไว้':'เลือกของขวัญขอบคุณ')+'</button><button class="btn" data-close>ไว้ทีหลัง / ปิด</button></div></div>',
{onMount:(p,close)=>{p.querySelector('[data-gift]').addEventListener('click',()=>{close();openGift()});
p.querySelector('[data-close]').addEventListener('click',()=>{AU.play('click');close()})}})}
function giftCardHTML(g,claimed){const sel=claimed===g.id,dim=claimed&&!sel;
return '<div class="gCard'+(sel?' sel':'')+(dim?' dim':'')+'">'+(sel?'<span class="gPick">เลือกไว้แล้ว ✓</span>':'')+
'<div class="gTop"><div class="gIcon" style="color:'+g.accent+'">'+ic(g.icon,23)+'</div><div><div class="gName">'+esc(g.name)+'</div><span class="gTag" style="background:'+g.accent+';color:#171512">'+esc(g.tag)+'</span></div></div>'+
'<div class="gDesc">'+esc(g.desc)+'</div><ul class="gList">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+
(claimed?'<button class="btn btn-sm" disabled>'+(sel?'รับไปแล้ว ✓':'ไม่ได้เลือก')+'</button>':'<button class="btn btn-sm btn-gold" data-pick="'+g.id+'">'+ic('gift',14)+' เลือกของขวัญนี้</button>')+'</div>'}
function openGift(){const claimed=S.gift;
const head=claimed?'<div class="crew" style="margin:0 0 10px"><div class="rt">รับของขวัญแล้ว 🎁</div><div class="rb">นายเลือก “'+esc(giftById(claimed).name)+'” — ของเข้าทีมเรียบร้อยแล้ว ขอบคุณที่ช่วยเทสนะ!</div></div>'
:'<p class="rhint" style="margin-bottom:10px">ของขวัญขอบคุณผู้ร่วมเทสเบต้า • <b style="color:var(--rd2)">เลือกได้ 1 กล่อง ครั้งเดียวต่อเซฟ</b></p>';
modal('<h3>'+ic('gift',22)+' เลือกของขวัญขอบคุณ</h3>'+head+'<div class="gGrid">'+CFG.GIFTS.map(g=>giftCardHTML(g,claimed)).join('')+'</div>'+
'<div class="devNote" style="margin-top:12px">'+ic('hammer',22)+'<div><b>เวอร์ชันจริงกำลังพัฒนาอยู่</b><br>ของขวัญนี้เป็นของขอบคุณช่วงเบต้า ไม่ใช่ระบบแจกถาวรในเกมเต็ม</div></div><div class="ovb"><button class="btn" data-close>ปิด</button></div>',
{onMount:(p,close)=>{p.querySelector('[data-close]').addEventListener('click',()=>{AU.play('click');close()});
p.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{const g=giftById(b.dataset.pick);if(!g||giftDone())return;AU.play('click');
modal('<h3>ยืนยันเลือกกล่องนี้?</h3><div class="bdet"><div class="gIcon" style="width:64px;height:64px;color:'+g.accent+'">'+ic(g.icon,32)+'</div>'+
'<div style="font-weight:800;font-size:1.1rem">'+esc(g.name)+'</div><ul class="gList" style="text-align:left">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+
'<div class="chip c-red">เลือกได้ครั้งเดียว เปลี่ยนทีหลังไม่ได้</div></div><div class="ovb"><button class="btn btn-gold" data-yes>'+ic('gift',18)+' ยืนยัน รับของขวัญนี้</button><button class="btn" data-no>กลับไปดูกล่องอื่น</button></div>',
{onMount:(p2,c2)=>{p2.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');c2()});
p2.querySelector('[data-yes]').addEventListener('click',()=>{c2();close();claimGift(g.id)})}})}))}})}
function claimGift(id){const g=giftById(id);if(!g||giftDone())return;S.gift=id;
if(g.souls)addSouls(g.souls);if(g.units)g.units.forEach(i=>{if(S.units[i])S.units[i].unlocked=true});
if(g.bottle)S.bottleLv=clamp(S.bottleLv+g.bottle,1,8);
save();titles();badges();reScreen();AU.play('giftopen');
modal('<h3>🎁 ได้รับแล้ว! ขอบคุณอีกครั้งนะ</h3><div class="bdet"><div class="gIcon" style="width:70px;height:70px;color:'+g.accent+'">'+ic(g.icon,36)+'</div>'+
'<div style="font-weight:800;font-size:1.15rem;color:var(--rd2)">'+esc(g.name)+'</div><ul class="gList" style="text-align:left">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+
'<div class="bdd">ของทั้งหมดเข้าเซฟให้แล้ว — ยูนิตใหม่ใส่ทีมได้ที่หน้า “จัดทีม 5 ช่อง” ส่วนขวดหมึกที่อัปแล้วจะมีผลทุกด่านทันที</div>'+
'<div class="chip c-gold">ฉายา “ผู้ร่วมบุกเบิกเบต้า” บันทึกไว้ให้แล้ว</div></div><div class="ovb"><button class="btn btn-red" data-ok>ลุยต่อ!</button></div>',
{onMount:(p,close)=>{p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');close()})}})}
function sweepPop(v,left){const el=$('swpop');$('spVal').textContent='+'+fmt(v)+' แต้มวิญญาณ';
$('spSub').textContent='สิทธิ์คงเหลือ '+left+'/'+CFG.SWEEP_DAY+(left===0?' • พรุ่งนี้รีเซ็ตใหม่':'');
el.classList.remove('hidden');const c=el.querySelector('.spc');c.style.animation='none';void c.offsetWidth;c.style.animation='';
clearTimeout(swT);swT=setTimeout(()=>el.classList.add('hidden'),1750)}
function doSweep(n){swReset();if(!S.cleared[n]){toast('ต้องผ่านด่านนี้ก่อน!','warn');AU.play('error');return}
const left=swLeft();if(left<=0){toast('สิทธิ์กวาดล้างหมดวันนี้! รีเซ็ตเที่ยงคืน','warn');AU.play('error');return}
const v=CFG.SOULS.win(n);S.sweep.used=clamp((S.sweep.used||0)+1,0,CFG.SWEEP_DAY);S.stats.sweeps++;addSouls(v);titles();save();AU.play('sweep');sweepPop(v,swLeft());rStages();badges()}
function playCutscene(onDone){const el=$('cut'),canvas=$('cutCv'),ctx=canvas.getContext('2d');
el.classList.remove('hidden','out');$('cutQ').classList.remove('pop');$('cutSub').classList.remove('pop');$('cutGo').classList.remove('pop');
const dpr=Math.min(2,window.devicePixelRatio||1);let W=0,H=0;
const fit=()=>{W=el.clientWidth||window.innerWidth;H=el.clientHeight||window.innerHeight;
canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
fit();const onResize=()=>fit();window.addEventListener('resize',onResize);
const spr=SPR.dimension,sil=spr?tint(spr.frames.idle,'#0a0810'):null,splats=[],rr=mulberry(1616);
for(let i=0;i<16;i++)splats.push({x:rr(),y:rr(),s:.4+rr()*1.5,r:rr()*6,v:Math.floor(rr()*4)});
let t=0,raf=0,last=performance.now(),done=false,fired={};
const once=(k,at,fn)=>{if(!fired[k]&&t>=at){fired[k]=true;fn()}};AU.play('rumble');
function frameFn(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
once('q',1,()=>{$('cutQ').classList.add('pop');AU.play('rift')});once('s',1.7,()=>$('cutSub').classList.add('pop'));
once('g',2.1,()=>{$('cutGo').classList.add('pop');AU.play('reveal')});
const cxp=W/2,cyp=H*.44;ctx.fillStyle='#f4f0e6';ctx.fillRect(0,0,W,H);
ctx.save();ctx.globalAlpha=.1;ctx.fillStyle='#171512';
for(let y=0;y<H;y+=6)for(let x=(y/6%2)*3;x<W;x+=6){ctx.beginPath();ctx.arc(x,y,1,0,Math.PI*2);ctx.fill()}ctx.restore();
const dark=clamp((t-.15)/.9,0,1);ctx.fillStyle='rgba(10,8,16,'+(dark*.94)+')';ctx.fillRect(0,0,W,H);
ctx.save();ctx.globalAlpha=dark*.85;ctx.strokeStyle='#fdfaf2';ctx.lineCap='round';
const r2=mulberry(77),maxD=Math.hypot(W,H)*.62;
for(let i=0;i<70;i++){const a=r2()*Math.PI*2,d0=maxD*(.34+r2()*.2),len=maxD*(.3+r2()*.5),spin=t*.25;
ctx.lineWidth=.8+r2()*2.6;ctx.beginPath();ctx.moveTo(cxp+Math.cos(a+spin)*d0,cyp+Math.sin(a+spin)*d0);
ctx.lineTo(cxp+Math.cos(a+spin)*(d0+len),cyp+Math.sin(a+spin)*(d0+len));ctx.stroke()}ctx.restore();
splats.forEach(s=>{const sp=SCN['sp_ink'+s.v];if(!sp)return;const z=54*s.s*Math.min(W,H)/700;
ctx.save();ctx.translate(s.x*W,s.y*H);ctx.rotate(s.r+t*.05);ctx.globalAlpha=dark*.55;ctx.drawImage(sp.c,-z/2,-z/2,z,z);ctx.restore()});
const aur=clamp((t-.5)/.8,0,1);
if(aur>0){const R=Math.min(W,H)*.34,g=ctx.createRadialGradient(cxp,cyp,8,cxp,cyp,R);
g.addColorStop(0,'rgba(255,214,140,'+(.55*aur)+')');g.addColorStop(.42,'rgba(224,168,40,'+(.32*aur)+')');
g.addColorStop(.72,'rgba(194,42,24,'+(.22*aur)+')');g.addColorStop(1,'rgba(194,42,24,0)');
ctx.fillStyle=g;ctx.beginPath();ctx.arc(cxp,cyp,R,0,Math.PI*2);ctx.fill();
ctx.save();ctx.translate(cxp,cyp);ctx.rotate(t*.5);ctx.globalAlpha=.5*aur;const rs=R*1.5;ctx.drawImage(SCN.ring3.c,-rs/2,-rs/2,rs,rs);ctx.restore();
ctx.save();ctx.globalAlpha=.7*aur;ctx.strokeStyle='#e0a828';ctx.lineWidth=2.4;
for(let i=0;i<5;i++){const a=i/5*Math.PI*2+t*.8,r3=R*(.55+.12*Math.sin(t*2+i));
ctx.beginPath();ctx.arc(cxp+Math.cos(a)*r3,cyp+Math.sin(a)*r3,5+2*Math.sin(t*3+i),0,Math.PI*2);ctx.stroke()}ctx.restore()}
if(sil){const rise=clamp((t-.35)/1.1,0,1),bob=Math.sin(t*1.6)*8,k=Math.min(W,H)/700*1.5*(.7+easeOut(rise)*.35);
const w=spr.lw*k,h=spr.lh*k,sy=cyp+h*.42+bob+(1-easeOut(rise))*60;
ctx.save();ctx.globalAlpha=clamp(rise*1.2,0,1);ctx.shadowColor='rgba(224,168,40,.8)';ctx.shadowBlur=26;
ctx.drawImage(sil,cxp-w/2,sy-h,w,h);ctx.shadowBlur=0;ctx.globalAlpha=clamp(rise,0,1)*.5;
ctx.drawImage(tint(spr.frames.idle,'#c22a18'),cxp-w/2,sy-h,w,h);ctx.restore();
ctx.save();ctx.globalAlpha=aur*.8;ctx.strokeStyle='#ffd98a';ctx.lineWidth=2.6;ctx.lineCap='round';const sw2=w*.5;
ctx.beginPath();ctx.moveTo(cxp-sw2*.2,sy-h*.55);ctx.lineTo(cxp+sw2,sy-h*.85);ctx.stroke();ctx.restore()}
const vg=ctx.createRadialGradient(cxp,cyp,Math.min(W,H)*.2,cxp,cyp,Math.max(W,H)*.75);
vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.85)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
ctx.strokeStyle='#171512';ctx.lineWidth=Math.max(8,Math.min(W,H)*.022);ctx.strokeRect(ctx.lineWidth/2,ctx.lineWidth/2,W-ctx.lineWidth,H-ctx.lineWidth);
if(t<.35){ctx.fillStyle='rgba(244,240,230,'+(1-t/.35)+')';ctx.fillRect(0,0,W,H)}
if(!done)raf=requestAnimationFrame(frameFn)}
function finish(){if(done)return;done=true;cancelAnimationFrame(raf);window.removeEventListener('resize',onResize);
el.classList.add('out');AU.play('gate');setTimeout(()=>{el.classList.add('hidden');el.classList.remove('out');onDone()},430)}
raf=requestAnimationFrame(frameFn);$('cutGo').onclick=finish;$('cutSkip').onclick=finish}
function enterStage(n){if(n===CFG.CUT_STAGE&&!S.cleared[n]&&!S.intro16){S.intro16=true;save();AU.ensure();AU.stopMusic();
playCutscene(()=>startBattle({stage:n}));return}startBattle({stage:n})}
function runCine(canvas,unit,mode,onDone,evoBase){sumArt();
const ctx=canvas.getContext('2d'),W=560,H=320,gr=H*.8,dpr=Math.min(2,window.devicePixelRatio||1);
canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,base=mode==='evo'?2.6:(mode==='gate'?3.5:2.7);
const DUR=base*(RM?.45:1),K=DUR/base,spr=SPR[unit.key],parts=[],souls=[];
for(let i=0;i<10;i++)souls.push({x:rand(0,W),y:rand(40,gr),ph:rand(0,6),sp:rand(.3,.8),sc:rand(.4,.8)});
let t=0,raf=0,last=performance.now(),fin=false,fired={};
const once=(k,at,fn)=>{if(!fired[k]&&t>=at){fired[k]=true;fn()}};
const burst=(x,y,n,c,p)=>{for(let i=0;i<n;i++)parts.push({x,y,vx:rand(-p,p),vy:rand(-p*1.3,-p*.2),r:rand(0,6),vr:rand(-7,7),s:rand(.25,.7),c,t:0,life:rand(.6,1.2)});if(parts.length>240)parts.splice(0,parts.length-240)};
const img=(o,x,y,w,h,rot,a)=>{ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.drawImage(o.c,-w/2,-h/2,w,h);ctx.restore()};
const txt=(s,x,y,sz,f,st,a,rot)=>{ctx.save();ctx.globalAlpha=clamp(a===undefined?1:a,0,1);ctx.translate(x,y);ctx.rotate(rot||0);
ctx.font='800 '+sz+'px '+CF;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
if(st){ctx.strokeStyle=st;ctx.lineWidth=Math.max(4,sz*.18);ctx.strokeText(s,0,0)}ctx.fillStyle=f;ctx.fillText(s,0,0);ctx.restore()};
const bg=(a,b)=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)};
const vig=()=>{const g=ctx.createRadialGradient(W/2,H*.52,H*.18,W/2,H*.52,H*.92);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)};
const uDraw=(k,x,y,sc,fr,a,tn)=>{const s=SPR[k];if(!s)return;const kk=sc*(H/210),w=s.lw*kk,h=s.lh*kk,f=s.frames[fr]||s.frames.idle;
ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.drawImage(f,x-w/2,y-(s.lh-10)*kk,w,h);
if(tn){ctx.globalAlpha=(a===undefined?1:a)*.6;ctx.drawImage(tint(f,tn),x-w/2,y-(s.lh-10)*kk,w,h)}ctx.restore()};
const plate=a=>{const al=clamp(a,0,1);if(al<=0)return;const pw=Math.min(430,W-36),ph=54,px=W/2,py=H-46;
ctx.save();ctx.globalAlpha=al;ctx.fillStyle='#fdf6e3';ctx.strokeStyle='#171512';ctx.lineWidth=3.5;
ctx.beginPath();ctx.rect(px-pw/2,py-ph/2,pw,ph);ctx.fill();ctx.stroke();ctx.fillStyle=unit.accent;ctx.fillRect(px-pw/2+4,py-ph/2+4,7,ph-8);
ctx.font='800 19px '+CF;ctx.fillStyle='#171512';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(unit.name,px+4,py-9);
ctx.font='700 13px '+CF;ctx.fillStyle='#c77f0a';ctx.fillText('★'.repeat(unit.rarity)+'  '+unit.role,px+4,py+13);ctx.restore()};
function grave(){bg('#1d1a33','#4a3a52');ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#ffe9b8';ctx.beginPath();ctx.arc(W*.82,54,26,0,Math.PI*2);ctx.fill();ctx.restore();
ctx.fillStyle='rgba(20,16,30,.75)';for(let i=0;i<5;i++){const x=40+i*118,h=30+((i*37)%18);ctx.fillRect(x,gr-h-14,26,h+14);ctx.beginPath();ctx.arc(x+13,gr-h-14,13,Math.PI,0);ctx.fill()}
ctx.fillStyle='#2b2136';ctx.fillRect(0,gr,W,H-gr);ctx.strokeStyle='#5a4a6f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,gr);ctx.lineTo(W,gr);ctx.stroke();
souls.forEach(s=>img(SUM.wisp,s.x,s.y+Math.sin(t*1.4+s.ph)*10,44*s.sc,58*s.sc,Math.sin(t+s.ph)*.12,.35));
const sh=t>.45*K&&t<1.6*K?(t-.45*K)*4:0;ctx.save();ctx.translate(rand(-sh,sh),rand(-sh,sh));img(SUM.mound,W/2,gr+16,300,108,0,1);
const cp=clamp((t-.5*K)/(.6*K),0,1);if(cp>0){ctx.save();ctx.strokeStyle='#120e1a';ctx.lineWidth=3.4;const rr=mulberry(31);
for(let i=0;i<7;i++){const a=-Math.PI/2+(rr()-.5)*2.4,len=(30+rr()*70)*cp;let x=W/2,y=gr+6;ctx.beginPath();ctx.moveTo(x,y);
for(let j=0;j<4;j++){x+=Math.cos(a+(rr()-.5)*.9)*len/4;y+=Math.sin(a+(rr()-.5)*.9)*len/4;ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()}
const st2=clamp((t-K)/(.7*K),0,1);img(SUM.stone,W/2-96,gr-52+st2*22,120,138,-st2*.5,1);
const rp=clamp((t-1.05*K)/(.85*K),0,1);
if(rp>0){const g=ctx.createRadialGradient(W/2+30,gr-40,4,W/2+30,gr-40,120);g.addColorStop(0,'rgba(232,160,32,'+.35*rp+')');g.addColorStop(1,'rgba(232,160,32,0)');
ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.save();ctx.beginPath();ctx.rect(0,0,W,gr+2);ctx.clip();
const hh=spr?spr.lh*(H/210)*.92:150;uDraw(unit.key,W/2+30,gr+hh*(1-easeOut(rp))+4,.92,rp<1?'walk0':'idle',1);ctx.restore()}ctx.restore();
if(t>1.9*K){const p=clamp((t-1.9*K)/(.4*K),0,1);ctx.save();ctx.globalAlpha=(1-p)*.9;ctx.strokeStyle='#ffe9b8';ctx.lineWidth=5;
ctx.beginPath();ctx.ellipse(W/2+30,gr,60+p*180,18+p*46,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
vig();if(t>.55*K&&t<1.5*K)txt('ครืด…',W/2-120,gr-120,30,'#ffe9b8','#171512',clamp((t-.55*K)/(.2*K),0,1)*.9,-.12);
if(t>1.9*K)txt('ลุกขึ้นมาแล้ว!',W/2+40,86,32,'#ffd98a','#171512',clamp((t-1.9*K)/(.25*K),0,1),.06);plate((t-2.05*K)/(.4*K));
if(t<.35*K){ctx.fillStyle='rgba(0,0,0,'+(1-t/(.35*K))+')';ctx.fillRect(0,0,W,H)}
if(t>1.88*K&&t<2.06*K){ctx.fillStyle='rgba(255,247,230,'+(1-(t-1.88*K)/(.18*K))*.8+')';ctx.fillRect(0,0,W,H)}}
function gate(){bg('#160d20','#3a1436');const op=clamp((t-1.2*K)/(.95*K),0,1),seam=6+op*150;
const gl=ctx.createLinearGradient(W/2-seam,0,W/2+seam,0);gl.addColorStop(0,'rgba(194,42,24,0)');gl.addColorStop(.5,'rgba(255,180,90,'+(.35+op*.6)+')');gl.addColorStop(1,'rgba(194,42,24,0)');
ctx.fillStyle=gl;ctx.fillRect(W/2-seam*1.6,20,seam*3.2,gr-20);ctx.fillStyle='#241531';ctx.fillRect(0,gr,W,H-gr);
ctx.strokeStyle='#7b5cd6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,gr);ctx.lineTo(W,gr);ctx.stroke();
const sh=t<1.2*K?clamp((t-.4*K)/(.8*K),0,1)*5:(t<2.3*K?4:0);ctx.save();ctx.translate(rand(-sh,sh),rand(-sh,sh));
img(SUM.frame,W/2,gr-150,520,340,0,1);const dw=150,dh=270,dx=op*128;
ctx.save();ctx.translate(W/2-dw/2-dx+8,gr-dh/2-6);ctx.scale(1-op*.28,1);ctx.drawImage(SUM.door.c,-dw/2,-dh/2,dw,dh);ctx.restore();
ctx.save();ctx.translate(W/2+dw/2+dx-8,gr-dh/2-6);ctx.scale(-(1-op*.28),1);ctx.drawImage(SUM.door.c,-dw/2,-dh/2,dw,dh);ctx.restore();
souls.forEach(s=>{const pull=clamp((t-1.1*K)/(1.2*K),0,1),a=s.ph+t*(1.2+pull*3.4),rad=(1-pull)*(90+s.sc*120)+18;
img(SUM.wisp,W/2+Math.cos(a)*rad,gr-120+Math.sin(a)*rad*.5,40*s.sc,54*s.sc,Math.sin(a)*.3,.3+pull*.5)});
const em=clamp((t-2.05*K)/(.85*K),0,1);
if(em>0){const sc=.5+easeOut(em)*.62,g=ctx.createRadialGradient(W/2,gr-70,6,W/2,gr-70,190);
g.addColorStop(0,'rgba(255,214,140,'+.5*(1-em*.4)+')');g.addColorStop(.5,'rgba(194,42,24,.24)');g.addColorStop(1,'rgba(123,92,214,0)');
ctx.fillStyle=g;ctx.fillRect(0,0,W,H);uDraw(unit.key,W/2,gr+6,sc,em<.85?(Math.floor(t*9)%2?'walk0':'walk1'):'idle',1,em<.3?'#1a1424':null)}ctx.restore();
if(op>0&&op<1){const rr=mulberry(42);ctx.save();ctx.globalAlpha=op*.5;ctx.strokeStyle='#ffe9b8';
for(let i=0;i<36;i++){const a=rr()*Math.PI*2,d=Math.max(W,H)*.62,len=(.2+rr()*.45)*d;ctx.lineWidth=1+rr()*2.4;
ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*d,H/2+Math.sin(a)*d);ctx.lineTo(W/2+Math.cos(a)*(d-len),H/2+Math.sin(a)*(d-len));ctx.stroke()}ctx.restore()}
if(t>2.3*K){const p=clamp((t-2.3*K)/(.5*K),0,1);ctx.save();ctx.globalAlpha=(1-p)*.95;ctx.strokeStyle='#ffd98a';ctx.lineWidth=6;
ctx.beginPath();ctx.ellipse(W/2,gr,70+p*250,20+p*66,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
vig();if(t>.85*K&&t<1.9*K)txt('ครืนนน!!',W/2,72,36,'#ff8f6a','#171512',clamp((t-.85*K)/(.2*K),0,1),-.06);
if(t>2.3*K)txt('เปรี้ยง!!',W/2,64,42,'#ffd98a','#8f1d12',clamp((t-2.3*K)/(.22*K),0,1),.05);plate((t-2.75*K)/(.45*K));
if(t<.4*K){ctx.fillStyle='rgba(0,0,0,'+(1-t/(.4*K))+')';ctx.fillRect(0,0,W,H)}
if(t>2.28*K&&t<2.5*K){ctx.fillStyle='rgba(255,240,214,'+(1-(t-2.28*K)/(.22*K))*.85+')';ctx.fillRect(0,0,W,H)}}
function evo(){const cv2=clamp(t/(.95*K),0,1);bg('#1a1226','#3d2340');
const sh=t>.6*K&&t<1.35*K?(t-.6*K)*7:0;ctx.save();ctx.translate(rand(-sh,sh),rand(-sh,sh));
ctx.fillStyle='#241531';ctx.fillRect(0,gr,W,H-gr);ctx.strokeStyle='#7b5cd6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,gr);ctx.lineTo(W,gr);ctx.stroke();
for(let i=0;i<14;i++){const a=i/14*Math.PI*2+t*2.4,rad=(1-cv2)*230+26;ctx.save();ctx.globalAlpha=.35+cv2*.5;
ctx.translate(W/2+Math.cos(a)*rad,gr-80+Math.sin(a)*rad*.55);ctx.rotate(a);ctx.drawImage(SUM.wisp.c,-18,-24,36,48);ctx.restore()}
const rs=170*(.6+cv2*.7);ctx.save();ctx.translate(W/2,gr-80);ctx.rotate(t*3.2);ctx.globalAlpha=.5+cv2*.4;ctx.drawImage(SCN.ring3.c,-rs/2,-rs/2,rs,rs);ctx.restore();
const mo=clamp((t-.95*K)/(.45*K),0,1);
if(mo<1&&evoBase)uDraw(evoBase.key,W/2,gr,1.05,1-mo,'idle',1,mo>.2?'#171512':null);
if(mo>0){const as=240*(.7+mo*.5);ctx.save();ctx.globalAlpha=mo*.9;ctx.drawImage(SCN.evoAura.c,W/2-as/2,gr-90-as/2,as,as);ctx.restore();
uDraw(unit.key,W/2,gr,.85+easeOut(mo)*.42,mo,'idle',1)}ctx.restore();
if(t>1.3*K){const p=clamp((t-1.3*K)/(.55*K),0,1);ctx.save();ctx.globalAlpha=(1-p)*.95;ctx.strokeStyle='#ffd98a';ctx.lineWidth=6;
ctx.beginPath();ctx.ellipse(W/2,gr,60+p*260,18+p*70,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
vig();if(t>.5*K&&t<1.25*K)txt('หมึกกำลังเดือด…',W/2,60,28,'#c3aef2','#171512',clamp((t-.5*K)/(.2*K),0,1),-.05);
if(t>1.15*K)txt('วิวัฒนาการ!!',W/2,58,40,'#ffd98a','#8f1d12',clamp((t-1.15*K)/(.2*K),0,1),.04);plate((t-1.7*K)/(.45*K));
if(t<.3*K){ctx.fillStyle='rgba(0,0,0,'+(1-t/(.3*K))+')';ctx.fillRect(0,0,W,H)}
if(t>1.1*K&&t<1.32*K){ctx.fillStyle='rgba(255,240,214,'+(1-(t-1.1*K)/(.22*K))*.9+')';ctx.fillRect(0,0,W,H)}}
function frameFn(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.r+=p.vr*dt});
for(let i=parts.length-1;i>=0;i--)if(parts[i].t>parts[i].life)parts.splice(i,1);
souls.forEach(s=>{s.x-=s.sp*18*dt;if(s.x<-30)s.x=W+30});
if(mode==='evo'){once('r',.15*K,()=>AU.play('rumble'));once('b',.95*K,()=>{AU.play('gate');burst(W/2,gr-60,20,'ink',210)});
once('e',1.15*K,()=>{AU.play('evolve');burst(W/2,gr-40,22,'amber',240)});evo()}
else if(mode==='gate'){once('r',.42*K,()=>AU.play('rumble'));once('g',1.22*K,()=>{AU.play('gate');burst(W/2,gr-40,16,'red',180)});
once('b',2.3*K,()=>{AU.play('heavy');burst(W/2,gr,20,'amber',220)});once('v',2.75*K,()=>AU.play('reveal'));gate()}
else{once('d',.5*K,()=>{AU.play('dig');burst(W/2,gr+4,14,'ink',150)});once('d2',1.05*K,()=>{AU.play('dig');burst(W/2+20,gr,12,'ink',170)});
once('v',1.9*K,()=>{AU.play('reveal');burst(W/2+30,gr,14,'amber',190)});grave()}
parts.forEach(p=>{const sp=SCN['sp_'+p.c+Math.floor(p.s*4)%4];if(!sp)return;const sz=48*p.s;
ctx.save();ctx.globalAlpha=1-p.t/p.life;ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.drawImage(sp.c,-sz/2,-sz/2,sz,sz);ctx.restore()});
if(t<DUR&&!fin)raf=requestAnimationFrame(frameFn);else done()}
function done(){if(fin)return;fin=true;cancelAnimationFrame(raf);onDone()}
raf=requestAnimationFrame(frameFn);
return{skip(){if(!fin){AU.play('reveal');done()}},destroy(){fin=true;cancelAnimationFrame(raf)}}}
function doEvo(id){const b=U(id),st=S.units[id];if(!b||!b.evo)return;
if(!st.unlocked){toast('ต้องปลดล็อกยูนิตนี้ก่อน','warn');return}if(st.evolved){toast('เป็นร่างหมึกคลั่งแล้ว','warn');return}
if(st.lv<CFG.EVO_LV){toast('ต้องอัปถึง Lv.'+CFG.EVO_LV+' ก่อน (ตอนนี้ Lv.'+st.lv+')','warn');AU.play('error');return}
if(S.souls<b.evo.cost){toast('แต้มวิญญาณไม่พอ (ต้องการ '+fmt(b.evo.cost)+')','warn');AU.play('error');return}
const ed=rdef(id,true);S.souls-=b.evo.cost;st.evolved=true;dcache.delete(id+'e');save();titles();badges();
let eng=null;const m=modal('<div class="stop"><span class="chip c-ink">'+ic('evo',14)+' พิธีวิวัฒนาการ</span><span class="chip c-soul">-'+fmt(b.evo.cost)+'</span></div>'+
'<div class="sumw"><canvas id="evoCv"></canvas><div class="shud"><span id="evoLab">หมึกดำกำลังกลืนร่างเดิม…<small>'+esc(b.name)+' → '+esc(b.evo.name)+'</small></span><button id="evoSkip" class="btn btn-sm">ข้าม ▸</button></div></div>',
{dismissible:false,onClose:()=>{if(eng)eng.destroy()}});
const fin=()=>{if(!modals.includes(m))return;
m.p.innerHTML='<h3>⚡ วิวัฒนาการสำเร็จ!</h3><div class="bdet"><div data-p></div><div style="font-weight:800;font-size:1.1rem;color:var(--rd2)">'+esc(ed.name)+'</div>'+
'<div class="bdd">'+esc(b.evo.desc)+'</div><div class="bdp">จุดเด่นใหม่: '+esc(b.evo.pros)+'</div><div class="bdc">แลกมาด้วย: '+esc(b.evo.cons)+'</div>'+
'<div class="bds"><span>❤ HP '+b.hp+' → <b>'+ed.hp+'</b></span><span>⚔ ATK '+b.atk+' → <b>'+ed.atk+'</b></span></div>'+
'<div class="chip c-ink">ใช้ร่างนี้ทันทีทุกโหมด</div></div><div class="ovb"><button class="btn btn-red" data-ok>เยี่ยม!</button></div>';
m.dismissible=true;m.p.querySelector('[data-p]').appendChild(port(ed.key,140));
m.p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');m.close();reScreen()});requestAnimationFrame(()=>rf(m.p))};
requestAnimationFrame(()=>{const c=m.p.querySelector('#evoCv');if(!c){fin();return}
eng=runCine(c,ed,'evo',fin,b);const sk=m.p.querySelector('#evoSkip');if(sk)sk.addEventListener('click',()=>{AU.play('click');eng.skip()})})}
function rMenu(){$('mName').textContent=S.name;$('mTitle').textContent=T(S.title).name;$('mSouls').textContent=fmt(S.souls);
$('mBot').textContent='Lv.'+S.bottleLv;$('mProg').textContent=clearedN()+'/20';$('verChip').textContent='v'+APP_VERSION;
const gd=giftDone();$('btnGift').classList.toggle('claimed',gd);
$('giftTxt').textContent=gd?('ของขวัญเบต้า: '+giftById(S.gift).name+' ✓'):'เลือกของขวัญขอบคุณผู้ร่วมเทส';
const av=$('mAv');av.innerHTML='';const fe=S.deck.find(i=>S.units[i].evolved);av.appendChild(port(fe?AD(fe).key:'shield',58));
const mt=$('mTeam');mt.innerHTML='';S.deck.forEach(i=>mt.appendChild(port(AD(i).key,32)));
document.querySelectorAll('#aseg .btn').forEach(b=>b.classList.toggle('on',b.dataset.art===S.set.art));badges();
const fl=$('figL'),fr2=$('figR');[fl,fr2].forEach(c=>c.getContext('2d').clearRect(0,0,c.width,c.height));
fl.getContext('2d').drawImage(SPR[fe?AD(fe).key:'shield'].frames.walk0,0,0,120,120);
const x=fr2.getContext('2d');x.save();x.translate(120,0);x.scale(-1,1);x.drawImage(SPR.voidwalker.frames.walk0,0,0,120,120);x.restore()}
function rStages(){swReset();$('stSouls').textContent=fmt(S.souls);$('stBot').textContent='Lv.'+S.bottleLv;
const left=swLeft();$('swLeft').textContent=left+'/'+CFG.SWEEP_DAY;const list=$('stageList');list.innerHTML='';
[{t:'ภาคมนุษย์ • ด่าน 1–10',s:'พื้นฐานสงครามหมึก',from:1,to:10},
{t:'ภาคเทพบรรพกาล • ด่าน 11–15',s:'ศัตรูระดับพระเจ้า',from:11,to:15},
{t:'บทมิติรอยแยกหมึก • ด่าน 16–20',s:'รอยแยก • พิษ • พระเจ้าผู้ลบกระดาษ',from:16,to:20}].forEach(z=>{
const h=document.createElement('div');h.className='zh';h.innerHTML='<span class="zn">'+z.t+'</span><span class="zl"></span><span class="zt">'+z.s+'</span>';list.appendChild(h);
const g=document.createElement('div');g.className='sgrid';
CFG.STAGES.filter(s=>s.n>=z.from&&s.n<=z.to).forEach(st=>{
const un=st.n===1||!!S.cleared[st.n-1],cl=!!S.cleared[st.n];
const bn=st.boss.map(k=>S.seen[k]?CFG.BOSSES[k].name:'???').join(' + ');
const c=document.createElement('div');c.className='sc panel rf'+(un?'':' locked')+(cl?' cleared':'')+(st.rift?' rift':(st.myth?' myth':''));
let foot='<span class="sk">'+'☠'.repeat(Math.min(5,Math.ceil(st.n/4)))+'</span><span class="chip c-soul" style="font-size:.7rem">'+ic('soul',12)+' +'+CFG.SOULS.win(st.n)+(cl?'':' x2')+'</span>'+
'<span class="chip '+(cl?'c-teal':un?'c-red':'c-gy')+'" style="font-size:.7rem">'+(cl?'ผ่านแล้ว ✓':un?'พร้อมลุย':'ล็อก 🔒')+'</span>';
if(cl)foot+='<button class="btn btn-teal swb" data-sw="'+st.n+'" '+(left<=0?'disabled':'')+'>'+ic('broom',12)+' กวาดล้าง</button>';
else if(st.cut)foot+='<span class="chip c-vi" style="font-size:.66rem;padding:1px 7px">🎬 คัทซีน</span>';
c.innerHTML='<div class="sct"><div class="sn">'+st.n+'</div><div class="scti"><div class="sname">'+esc(st.name)+'</div><div class="ssub">'+esc(st.sub)+'</div></div></div>'+
'<div class="sboss">'+(st.boss.length?('บอส: '+esc(bn)):'ไม่มีบอส')+'</div><div class="scf">'+foot+'</div>';
c.addEventListener('click',()=>{if(!un){toast('ผ่านด่าน '+(st.n-1)+' ก่อน!','warn');AU.play('error');return}enterStage(st.n)});
const sb=c.querySelector('[data-sw]');if(sb)sb.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();doSweep(st.n)});
g.appendChild(c)});list.appendChild(g)});requestAnimationFrame(()=>rf(list))}
function rDeck(){const sl=$('dslots');sl.innerHTML='';
for(let i=0;i<5;i++){const id=S.deck[i],d=document.createElement('div');
if(id){const u=AD(id);d.className='ds panel rf';d.appendChild(port(u.key,54));
d.insertAdjacentHTML('beforeend','<div class="dn">'+esc(u.name)+'</div><div class="dl">Lv.'+S.units[id].lv+(u.isEvo?' ⚡':'')+'</div>');
d.addEventListener('click',()=>{S.deck.splice(i,1);save();AU.play('click');rDeck()})}else{d.className='ds empty';d.textContent='ว่าง'}sl.appendChild(d)}
const g=$('roster');g.innerHTML='';
CFG.UNITS.forEach(u=>{const st=S.units[u.id],un=st.unlocked,d=AD(u.id);
const c=document.createElement('div');c.className='uc panel rf'+(S.deck.includes(u.id)?' picked':'')+(un?'':' locked');
if(st.evolved)c.insertAdjacentHTML('beforeend','<span class="etag">ร่าง 2 ⚡</span>');
if(u.overlord)c.insertAdjacentHTML('beforeend','<span class="otag">超越</span>');else if(u.mythical)c.insertAdjacentHTML('beforeend','<span class="mtag">MYTHIC</span>');
c.appendChild(port(d.key,72,!un));
c.insertAdjacentHTML('beforeend','<div class="un">'+(un?esc(d.name):'???')+'</div><div class="rar">'+'★'.repeat(d.rarity)+'</div>'+
'<div class="um">'+(un?('Lv.'+st.lv+' • หมึก '+d.cost):(u.overlord?'กาชา หรือผ่านด่าน 18':(u.mythical?'กาชา หรือผ่านด่าน 12':'สุ่มกาชาเพื่อปลดล็อก')))+'</div><div class="ur">'+(un?esc(d.role):'ยังไม่ปลดล็อก')+'</div>');
c.addEventListener('click',()=>{if(!un){toast('ต้องสุ่มกาชา หรือผ่านด่าน '+(u.overlord?18:12),'warn');AU.play('error');return}
const ix=S.deck.indexOf(u.id);if(ix>=0){S.deck.splice(ix,1);AU.play('click')}
else if(S.deck.length>=5){toast('ทีมเต็ม 5 ช่องแล้ว!','warn');AU.play('error');return}else{S.deck.push(u.id);AU.play('spawn')}
save();rDeck()});g.appendChild(c)});requestAnimationFrame(()=>rf($('screen-deck')))}
function rCamp(){$('cpSouls').textContent=fmt(S.souls);
['Up','Evo','Ga','Bot','Fa'].forEach(k=>$('tab'+k).classList.toggle('on',campTab===k.toLowerCase()));
const body=$('campBody');body.innerHTML='';
if(campTab==='up'){const w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:12px';
CFG.UNITS.forEach(u=>{const st=S.units[u.id],un=st.unlocked,d=AD(u.id);
const c=document.createElement('div');c.className='upc panel rf';c.appendChild(port(d.key,68,!un));
const m=1+CFG.LVM*(st.lv-1),nm=1+CFG.LVM*st.lv,inf=document.createElement('div');inf.className='upi';
inf.innerHTML='<div style="font-size:.96rem;font-weight:800">'+(un?esc(d.name):'???')+' <span class="rar">'+'★'.repeat(d.rarity)+'</span>'+(st.evolved?' <span class="chip c-ink" style="font-size:.6rem;padding:1px 6px">ร่าง 2</span>':'')+'</div>'+
(un?('<div class="lvb"><i style="width:'+(st.lv/CFG.MAXLV*100)+'%"></i></div><div class="ups">Lv.'+st.lv+(st.lv>=CFG.MAXLV?' (MAX)':' → '+(st.lv+1))+' • HP '+Math.round(d.hp*m)+(st.lv<CFG.MAXLV?(' → '+Math.round(d.hp*nm)):'')+' • ATK '+Math.round(d.atk*m)+(st.lv<CFG.MAXLV?(' → '+Math.round(d.atk*nm)):'')+'</div>'):'<div class="ups">'+(u.overlord?'ปลดล็อกฟรีเมื่อผ่านด่าน 18':(u.mythical?'ปลดล็อกฟรีเมื่อผ่านด่าน 12':'สุ่มกาชาเพื่อปลดล็อก'))+'</div>');
c.appendChild(inf);const bs=document.createElement('div');bs.className='upbs';
if(un){const b=document.createElement('button');b.className='btn btn-sm btn-amber';
if(st.lv>=CFG.MAXLV){b.textContent='MAX แล้ว!';b.disabled=true}else{b.innerHTML=ic('soul',14)+' อัป ('+upCost(u.id)+')';b.disabled=S.souls<upCost(u.id);b.addEventListener('click',()=>upUnit(u.id))}bs.appendChild(b);
if(st.lv>=CFG.EVO_LV&&!st.evolved&&u.evo){const e=document.createElement('button');e.className='btn btn-sm btn-ink';
e.innerHTML=ic('evo',14)+' วิวัฒน์ ('+fmt(u.evo.cost)+')';e.disabled=S.souls<u.evo.cost;e.addEventListener('click',()=>doEvo(u.id));bs.appendChild(e)}}
else{const b=document.createElement('button');b.className='btn btn-sm';b.textContent='ไปกาชา →';b.addEventListener('click',()=>setTab('ga'));bs.appendChild(b)}
c.appendChild(bs);w.appendChild(c)});body.appendChild(w)}
else if(campTab==='evo'){const h=document.createElement('div');h.className='ehead panel rf';
h.innerHTML='<h3>'+ic('evo',22)+' วิวัฒนาการร่างหมึกคลั่ง</h3><p style="font-size:.88rem;font-weight:500;color:#d8cdf0;max-width:540px">อัปยูนิตถึง <b>Lv.'+CFG.EVO_LV+'</b> แล้วใช้แต้มวิญญาณปลุกร่างที่สอง — รูปร่าง ลายเส้น และความสามารถเปลี่ยนถาวร ทุกโหมด</p><div class="chip c-ink">วิวัฒน์แล้ว '+evN()+'/11 • พร้อม '+evRN()+' ตัว</div>';
body.appendChild(h);const g=document.createElement('div');g.className='eg';
CFG.UNITS.forEach(u=>{if(!u.evo)return;const st=S.units[u.id],ed=rdef(u.id,true);
const c=document.createElement('div');c.className='ecard panel rf'+(st.evolved?' done':'');
const r=document.createElement('div');r.className='erow';r.appendChild(port(u.key,68,!st.unlocked));
r.insertAdjacentHTML('beforeend','<div class="earr">➜</div>');const ep=port(ed.key,68,false);if(!st.evolved)ep.classList.add('elock');r.appendChild(ep);
c.appendChild(r);c.insertAdjacentHTML('beforeend','<div class="enm"><div class="n1">'+esc(u.name)+' (Lv.'+st.lv+')</div><div class="n2">'+esc(u.evo.name)+'</div></div>'+
'<div class="etr">'+esc(u.evo.pros)+'</div><div class="erq">'+(st.evolved?'✓ วิวัฒนาการแล้ว':(!st.unlocked?'🔒 ยังไม่ปลดล็อก':(st.lv<CFG.EVO_LV?('ต้องการ <b>Lv.'+CFG.EVO_LV+'</b> (ตอนนี้ Lv.'+st.lv+')'):('พร้อม! ใช้ <b>'+fmt(u.evo.cost)+'</b> แต้ม'))))+'</div>');
const b=document.createElement('button');b.className='btn btn-ink';
if(st.evolved){b.textContent='ร่างหมึกคลั่ง ✓';b.disabled=true}else{b.innerHTML=ic('evo',18)+' วิวัฒนาการ';b.disabled=!evReady(u.id)||S.souls<u.evo.cost;b.addEventListener('click',()=>doEvo(u.id))}
c.appendChild(b);g.appendChild(c)});body.appendChild(g)}
else if(campTab==='ga'){const lock=CFG.UNITS.filter(u=>u.id>=4&&!S.units[u.id].unlocked),tw=Object.values(CFG.GACHA.w).reduce((a,b)=>a+b,0);
const chips=CFG.UNITS.filter(u=>u.id>=4).map(u=>'<span class="rc" style="border-color:'+u.accent+'">'+esc(u.name.replace('ขี้ก้าง',''))+' <b style="color:'+u.accent+'">'+Math.round(CFG.GACHA.w[u.id]/tw*100)+'%</b> '+(CFG.GACHA.sum[u.id]==='gate'?'⛩️':'🪦')+'</span>').join('');
const pl=Math.max(1,CFG.GACHA.pity-S.stats.pity),w=document.createElement('div');w.className='gw panel rf';
const p=document.createElement('canvas');p.id='pot';p.width=320;p.height=320;p.getContext('2d').drawImage(SCN.pot.c,0,0,320,320);w.appendChild(p);
w.insertAdjacentHTML('beforeend','<h3 style="font-weight:800;font-size:1.3rem">หม้อกาชาหมึกวิญญาณ</h3>'+
'<div class="gr">ยิ่งพลังสูง ยิ่งสุ่มยาก • ตัวซ้ำคืน +'+CFG.GACHA.refund+' แต้ม<br>🪦 ลุกจากหลุมศพ • ⛩️ เดินออกจากประตูยมโลก<br><b style="color:var(--gd2)">เทพบรรพกาล ฟรีเมื่อด่าน 12</b> • <b style="color:#5b3fb0">ระดับ超越 ฟรีเมื่อด่าน 18</b></div>'+
'<div class="rr">'+chips+'</div><div class="pw"><div style="font-size:.84rem;font-weight:700">'+
(lock.length?('การันตีตัวใหม่ในอีก <b style="color:var(--rd)">'+pl+'</b> ครั้ง ('+S.stats.pity+'/'+CFG.GACHA.pity+')'):'ปลดล็อกครบทุกตัวแล้ว!')+
'</div><div class="pbar"><i style="width:'+(lock.length?(S.stats.pity/CFG.GACHA.pity*100):100)+'%"></i></div></div>'+
'<div class="gbs"><button id="r1" class="btn btn-amber">'+ic('soul',16)+' สุ่ม 1 ('+CFG.GACHA.cost+')</button><button id="r5" class="btn btn-red">'+ic('soul',16)+' สุ่ม 5 ('+CFG.GACHA.cost5+')</button></div>');
body.appendChild(w);$('r1').addEventListener('click',()=>doGacha(1));$('r5').addEventListener('click',()=>doGacha(5))}
else if(campTab==='bot'){const lv=S.bottleLv,mx=8,ok=botOK(),w=document.createElement('div');w.className='botw panel rf';w.appendChild(bottleArt(lv,164));
let pips='<div class="bpips">';for(let i=1;i<=mx;i++)pips+='<div class="bp2'+(i<=lv?' on':'')+(i>=4?' hot':'')+'">'+i+'</div>';pips+='</div>';
const inc2=CFG.ECON.income(lv),nx=Math.min(mx,lv+1),ni=CFG.ECON.income(nx);
w.insertAdjacentHTML('beforeend','<h3 style="font-weight:800;font-size:1.3rem">ขวดหมึกถาวร Lv.'+lv+(lv>=4?' ⚡':'')+'</h3>'+
'<p style="text-align:center;font-size:.86rem;color:var(--ink2);font-weight:500;max-width:460px">อัปด้วยแต้มวิญญาณแล้ว <b>ทุกด่านเริ่มที่เลเวลนี้ทันที</b></p>'+pips+
'<div class="sgrid2"><div class="sb'+(lv>=4?' hot':'')+'"><div class="sl">หมึก/วินาที</div><div class="sv">'+inc2.toFixed(1)+'</div>'+(lv<mx?'<div class="sn2">→ '+ni.toFixed(1)+'</div>':'<div class="sn2">สูงสุดแล้ว</div>')+'</div>'+
'<div class="sb"><div class="sl">เพดานเก็บหมึก</div><div class="sv">'+fmt(CFG.ECON.wallet(lv))+'</div>'+(lv<mx?'<div class="sn2">→ '+fmt(CFG.ECON.wallet(nx))+'</div>':'')+'</div></div>');
let tb='<div class="itab"><div class="ih"><span>เลเวล</span><span>หมึก/วิ</span><span>เพดาน</span></div>';
for(let i=1;i<=mx;i++)tb+='<div class="ir'+(i===lv?' cur':'')+(i>=4?' hot':'')+'"><span>'+i+(i>=4?' ⚡':'')+'</span><span class="iv">'+CFG.ECON.income(i).toFixed(1)+'</span><span>'+fmt(CFG.ECON.wallet(i))+'</span></div>';
w.insertAdjacentHTML('beforeend',tb+'</div><div class="note">⚡ Lv.4+ โหมดเร่งผลิต — Lv.8 = 88 หมึก/วิ</div>');
if(!ok)w.insertAdjacentHTML('beforeend','<div class="lock">🔒 ปลดล็อกหลังผ่านด่าน 3 (ผ่านแล้ว '+clearedN()+' ด่าน)</div>');
const btn=document.createElement('button');btn.className='btn btn-blue btn-big';
if(lv>=mx){btn.textContent='MAX Lv.8 แล้ว!';btn.disabled=true}else{btn.innerHTML=ic('soul',20)+' อัปเป็น Lv.'+nx+' ('+fmt(botCost(lv))+' แต้ม)';btn.disabled=!ok||S.souls<botCost(lv);btn.addEventListener('click',upBot)}
w.appendChild(btn);body.appendChild(w)}
else{const h=document.createElement('div');h.className='fh panel rf';
h.innerHTML='<div class="soon">เร็ว ๆ นี้ • เวอร์ชัน '+CFG.FASHION.ver+'</div><h3 style="font-weight:800;font-size:1.35rem;margin:0">'+ic('shirt',22)+' กาชาแฟชั่น</h3>'+
'<p style="font-size:.9rem;font-weight:500;color:var(--ink2);max-width:520px">ตู้กาชาใหม่สำหรับ <b>สกินเปลี่ยนลุคยูนิต</b> — <b>ไม่กระทบค่าพลัง</b></p>';
const nb=document.createElement('button');nb.className='btn'+(S.fashNotify?' btn-teal':'');nb.textContent=S.fashNotify?'✓ เปิดแจ้งเตือนไว้แล้ว':'แจ้งเตือนฉันเมื่อมา';
nb.addEventListener('click',()=>{S.fashNotify=!S.fashNotify;save();AU.play(S.fashNotify?'unlock':'click');toast(S.fashNotify?'จดไว้แล้ว!':'ปิดแจ้งเตือนแล้ว','info');rCamp()});
h.appendChild(nb);body.appendChild(h);const g=document.createElement('div');g.className='fg';
CFG.FASHION.items.forEach(it=>{const c=document.createElement('div');c.className='fc panel rf';
c.insertAdjacentHTML('beforeend','<span class="stag">v'+CFG.FASHION.ver+'</span>');if(SPR[it.unit])c.appendChild(portT(it.unit,88,it.tint));
c.insertAdjacentHTML('beforeend','<div class="fn">'+esc(it.name)+'</div><div class="fl">🔒 ยังไม่เปิด</div>');
c.addEventListener('click',()=>{AU.play('click');modal('<div class="bdet"><div data-p></div><h3 style="margin:0">'+esc(it.name)+'</h3><div class="bdd">'+esc(it.desc)+'</div><div class="chip c-vi">เปิดใน v'+CFG.FASHION.ver+'</div></div>',
{onMount:p=>{if(SPR[it.unit])p.querySelector('[data-p]').appendChild(portT(it.unit,144,it.tint))}})});g.appendChild(c)});body.appendChild(g)}
requestAnimationFrame(()=>rf(body))}
function doGacha(n){const res=gacha(n);if(!res)return;
const feat=res.slice().sort((a,b)=>U(b.id).rarity-U(a.id).rarity||b.id-a.id)[0],fu=U(feat.id),mode=CFG.GACHA.sum[fu.id]||'grave';
AU.play('gacha');let eng=null;
const m=modal('<div class="stop"><span class="chip '+(mode==='gate'?'c-red':'c-vi')+'">'+(mode==='gate'?'⛩️ ประตูยมโลกเปิด!':'🪦 หลุมศพกำลังขยับ…')+'</span><span class="chip c-gy">สุ่ม '+n+' ครั้ง</span></div>'+
'<div class="sumw"><canvas id="sumCv"></canvas><div class="shud"><span id="sumLab">'+(mode==='gate'?'มีบางอย่างเดินออกมาจากแสง…':'ดินกำลังแตกออก…')+'<small>'+(fu.overlord?'ระดับ超越 ปรากฏ!':(fu.mythical?'เทพบรรพกาลปรากฏ!':'ยูนิตใหม่กำลังมา'))+'</small></span><button id="sumSkip" class="btn btn-sm">ข้าม ▸</button></div></div>',
{dismissible:false,onClose:()=>{if(eng)eng.destroy()}});
const done=()=>{if(!modals.includes(m))return;let h='<h3>'+(mode==='gate'?'⛩️ ผลจากประตูยมโลก':'🪦 ผลจากหลุมศพ')+'</h3><div class="gres">';
res.forEach((r,i)=>{const u=U(r.id),f=(r===feat);
h+='<div class="gc panel rf'+(f?' feat':'')+'" style="animation-delay:'+(i*.09)+'s">'+(f?'<span class="ft">ตัวเด่น</span>':'')+'<div data-p="'+i+'"></div>'+
'<div style="font-size:.78rem;line-height:1.2;font-weight:700">'+esc(u.name)+'</div><div class="rar">'+'★'.repeat(u.rarity)+'</div>'+
(r.isNew?'<div class="nt">'+(r.guar?'การันตี! ใหม่!':'ใหม่!')+'</div>':'<div class="dt2">ซ้ำ +'+r.refund+' 💠</div>')+'</div>'});
h+='</div><div style="display:flex;justify-content:center;margin-top:12px"><button class="btn btn-red" data-ok>เยี่ยม!</button></div>';
m.p.innerHTML=h;m.dismissible=true;
res.forEach((r,i)=>{const el=m.p.querySelector('[data-p="'+i+'"]');if(el)el.appendChild(port(U(r.id).key,80))});
m.p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');m.close();rCamp()});
AU.play(res.some(r=>r.isNew)?'unlock':'coin');requestAnimationFrame(()=>rf(m.p))};
requestAnimationFrame(()=>{const c=m.p.querySelector('#sumCv');if(!c){done();return}
eng=runCine(c,fu,mode,done);const sk=m.p.querySelector('#sumSkip');if(sk)sk.addEventListener('click',()=>{AU.play('click');eng.skip()})})}
function rBook(){$('bkP').classList.toggle('on',bookTab==='P');$('bkE').classList.toggle('on',bookTab==='E');
const g=$('bookGrid');g.innerHTML='';let es=[];
if(bookTab==='P'){CFG.UNITS.forEach(u=>{es.push({key:u.key,name:u.name,known:S.units[u.id].unlocked,tag:u.overlord?'ระดับ超越':(u.mythical?'เทพบรรพกาล':'ร่าง 1'),unit:u});
if(u.evo)es.push({key:u.key+'_evo',name:u.evo.name,known:S.units[u.id].evolved,tag:'ร่างหมึกคลั่ง',unit:rdef(u.id,true),evoOf:u.id})})}
else es=[...Object.values(CFG.ENEMIES).map(e=>({key:e.key,name:e.name,known:!!S.seen[e.key],tag:'ผีทั่วไป',enemy:e})),
...Object.values(CFG.BOSSES).map(b=>({key:b.key,name:b.name,known:!!S.seen[b.key],tag:b.key==='eraserGod'?'บอสสุดท้าย':'บอส',enemy:b}))];
es.forEach(en=>{const c=document.createElement('div');c.className='bc panel rf'+(en.known?'':' mys');
if(en.evoOf&&en.known)c.insertAdjacentHTML('beforeend','<span class="etag">ร่าง 2 ⚡</span>');
if(en.unit&&en.unit.overlord&&en.known)c.insertAdjacentHTML('beforeend','<span class="otag">超越</span>');
else if(en.unit&&en.unit.mythical&&en.known)c.insertAdjacentHTML('beforeend','<span class="mtag">MYTHIC</span>');
c.appendChild(port(en.key,90,!en.known));
c.insertAdjacentHTML('beforeend','<div class="bn2">'+(en.known?esc(en.name):'???')+'</div><div class="bt">'+(en.known?en.tag:'ปริศนา')+'</div>');
c.addEventListener('click',()=>{AU.play('click');bookDetail(en)});g.appendChild(c)});requestAnimationFrame(()=>rf(g))}
function bookDetail(en){const d=en.unit||en.enemy;let h='<div class="bdet"><div data-p></div>';
if(en.known){h+='<h3 style="margin:0">'+esc(en.name)+'</h3><div class="bdd">'+esc(d.desc)+'</div><div class="bds">';
if(en.unit){const id=en.evoOf||d.id,st=S.units[id],m=1+CFG.LVM*(st.lv-1);
h+='<span>❤ HP: '+Math.round(d.hp*m)+'</span><span>⚔ ATK: '+Math.round(d.atk*m)+'</span><span>📏 ระยะ: '+d.range+'</span><span>👟 เร็ว: '+d.speed+'</span><span>🖋 ราคา: '+d.cost+'</span><span>⏱ ตีทุก: '+d.period+'s</span>'}
else h+='<span>❤ HP: '+fmt(d.hp)+'</span><span>⚔ ATK: '+d.atk+'</span><span>📏 ระยะ: '+d.range+'</span><span>👟 เร็ว: '+d.speed+'</span><span>💰 ค่าหัว: '+d.bounty+'</span><span>'+(d.boss?'👑 บอส':'ผีทั่วไป')+'</span>';
h+='</div><div class="bdp">จุดเด่น: '+esc(d.pros)+'</div><div class="bdc">จุดอ่อน: '+esc(d.cons)+'</div>';
if(en.unit&&!en.evoOf&&d.evo)h+='<div class="chip c-vi">ร่าง 2: '+esc(d.evo.name)+' • ปลดล็อก Lv.'+CFG.EVO_LV+'</div>'}
else h+='<h3 style="margin:0">???</h3><div class="bdd">'+(en.unit?'เงาปริศนา… สุ่มกาชา หรือผ่านด่าน 12/18 เพื่อรับยูนิตระดับสูง!':'ยังไม่เคยเผชิญหน้า… ออกไปรบแล้วมันจะโผล่มาเอง')+'</div>';
h+='</div>';modal(h,{onMount:p=>p.querySelector('[data-p]').appendChild(port(en.key,144,!en.known))})}
function openQuest(){qReset();const q=S.quests;
let h='<h3>ภารกิจรายวัน</h3><p style="text-align:center;font-size:.76rem;color:var(--gy);font-weight:500">รีเซ็ตเที่ยงคืนตามเวลาเครื่อง • '+today()+'</p><div class="mb">';
CFG.QUESTS.forEach((d,i)=>{const cur=Math.min(q[d.id]||0,d.goal),done=cur>=d.goal,cl=q.claimed[i];
h+='<div class="qr"><div class="qt"><span>'+esc(d.name)+'</span><span class="chip c-soul" style="font-size:.72rem">'+ic('soul',12)+' +'+d.rw+'</span></div>'+
'<div class="qbar"><i style="width:'+(cur/d.goal*100)+'%"></i></div><div class="qt"><span style="font-size:.78rem;color:var(--ink2)">'+cur+' / '+d.goal+'</span>'+
(cl?'<span class="chip c-teal" style="font-size:.72rem">รับแล้ว ✓</span>':'<button class="btn btn-sm '+(done?'btn-amber':'')+'" data-cl="'+i+'" '+(done?'':'disabled')+'>รับรางวัล</button>')+'</div></div>'});
const all=CFG.QUESTS.every((d,i)=>q.claimed[i]);
h+='<div class="qr qbonus"><div class="qt"><b>โบนัสใหญ่! ครบ 3 ภารกิจ</b><span class="chip c-red" style="font-size:.76rem">'+ic('soul',12)+' +'+CFG.QBONUS+'</span></div>'+
(q.bonus?'<span class="chip c-teal" style="font-size:.74rem;align-self:flex-start">รับแล้ว ✓</span>':'<button class="btn btn-red btn-sm" data-bonus '+(all?'':'disabled')+' style="align-self:flex-start">'+(all?'รับโบนัสใหญ่!':'ทำให้ครบก่อน')+'</button>')+'</div>';
h+='<div class="qr"><div class="qt"><span>'+ic('broom',15)+' สิทธิ์กวาดล้างวันนี้</span><span class="chip c-teal" style="font-size:.74rem">'+swLeft()+'/'+CFG.SWEEP_DAY+'</span></div></div>';
h+='<div class="qr"><div class="qt"><span>'+ic('gift',15)+' ของขวัญขอบคุณเบต้า</span><span class="chip '+(giftDone()?'c-teal':'c-gold')+'" style="font-size:.74rem">'+(giftDone()?'รับแล้ว ✓':'ยังไม่ได้เลือก')+'</span></div></div></div>';
modal(h,{onMount:(p,close)=>{p.querySelectorAll('[data-cl]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.cl,d=CFG.QUESTS[i];
if(S.quests[d.id]>=d.goal&&!S.quests.claimed[i]){S.quests.claimed[i]=true;addSouls(d.rw);AU.play('coin');toast('+'+d.rw+' แต้มวิญญาณ!','success');close();openQuest();badges()}}));
const bb=p.querySelector('[data-bonus]');if(bb)bb.addEventListener('click',()=>{if(CFG.QUESTS.every((d,i)=>S.quests.claimed[i])&&!S.quests.bonus){
S.quests.bonus=true;addSouls(CFG.QBONUS);AU.play('unlock');toast('โบนัสใหญ่ +'+CFG.QBONUS+'!','success');close();openQuest();badges()}})}})}
function openProfile(){let h='<h3>โปรไฟล์ &amp; ฉายา</h3><div class="mb"><div class="pstats">'+
'<div class="sb"><div class="sl">🗺️ ด่านที่ผ่าน</div><div class="sv">'+clearedN()+'/20</div></div>'+
'<div class="sb"><div class="sl">⚡ ร่างหมึกคลั่ง</div><div class="sv">'+evN()+'/11</div></div>'+
'<div class="sb"><div class="sl">🏆 ชนะสะสม</div><div class="sv">'+S.stats.wins+'</div></div>'+
'<div class="sb"><div class="sl">🎁 ของขวัญเบต้า</div><div class="sv">'+(giftDone()?'รับแล้ว':'ยังไม่รับ')+'</div></div></div>'+
'<div style="display:flex;gap:8px"><input id="nameIn" class="ninput" maxlength="16" value="'+esc(S.name)+'"><button id="dice" class="btn iconBtn">'+ic('dice')+'</button></div>'+
'<button id="saveName" class="btn btn-red btn-sm" style="align-self:center">บันทึกชื่อ</button><h3 style="font-size:1.05rem;margin-top:6px">ฉายาที่ปลดล็อก</h3>';
CFG.TITLES.forEach(t=>{const un=S.titles.includes(t.id),cur=S.title===t.id;
h+='<div class="trow2'+(un?'':' lk')+'"><div class="ti"><div class="tn">'+esc(t.name)+'</div><div class="tc">'+esc(t.cond)+'</div></div>'+
(cur?'<span class="chip c-red" style="font-size:.72rem">สวมอยู่</span>':un?'<button class="btn btn-sm" data-t="'+t.id+'">สวม</button>':'<span class="chip c-gy" style="font-size:.72rem">🔒</span>')+'</div>'});
h+='</div>';modal(h,{onMount:(p,close)=>{const f=['ก้าง','หมึก','พู่กัน','ซามูไร','ยันต์','งอบ','กระดาษ','รอยแยก'],l=['จอมโหด','สายบวก','โนเนม','เทพทรู','ไร้พ่าย','ข้ามมิติ'];
p.querySelector('#dice').addEventListener('click',()=>{p.querySelector('#nameIn').value=pick(f)+pick(l);AU.play('click')});
p.querySelector('#saveName').addEventListener('click',()=>{const v=p.querySelector('#nameIn').value.trim().slice(0,16);
if(!v){toast('ชื่อว่างไม่ได้!','warn');return}S.name=v;save();AU.play('upgrade');toast('บันทึกชื่อ “'+v+'” แล้ว!','success');rMenu()});
p.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{S.title=b.dataset.t;save();AU.play('unlock');toast('สวมฉายา “'+T(S.title).name+'”','success');close();rMenu()}))}})}
function openPatch(){modal('<h3>อัปเดต v'+APP_VERSION+'</h3><ul class="plist">'+
'<li><b>แยกโครงสร้างไฟล์ใหม่:</b> เกมถูกแยกเป็น 5 ไฟล์ (index.html / style.css / config.js / audio_fx.js / game.js) แก้ไขและอัปเดตทีละส่วนได้ง่ายขึ้นมาก</li>'+
'<li><b>ระบบตรวจอัปเดตฉลาดขึ้น:</b> เช็กเวอร์ชันจาก config.js โดยตรง แม่นยำและเบากว่าเดิม</li>'+
'<li>ระบบเลือกของขวัญ 4 แบบ จดหมายขอบคุณผู้ร่วมเทส และป้าย BETA ยังอยู่ครบ</li>'+
'<li>แก้บัคเล็กน้อยและปรับความเสถียร</li></ul>'+
'<p style="text-align:center;margin-top:12px;font-weight:800;font-style:italic;color:var(--rd)">— VR Disconnect</p>')}
function openReset(){modal('<h3 style="color:var(--rd)">⚠ รีเซ็ตเซฟ?</h3><p style="text-align:center;font-weight:500">ทุกอย่าง — ด่าน ยูนิต ฉายา แต้มวิญญาณ ของขวัญที่เลือกไว้ — จะหายหมดกู้ไม่ได้!</p><div class="ovb"><button class="btn" data-no>ยกเลิก</button><button class="btn btn-danger" data-y>ดำเนินการต่อ…</button></div>',
{onMount:(p,close)=>{p.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');close()});
p.querySelector('[data-y]').addEventListener('click',()=>{close();AU.play('error');
modal('<h3 style="color:var(--rd)">ยืนยันครั้งที่ 2/2</h3><p style="text-align:center;font-weight:500">กดแล้วลบทิ้งทั้งหมดทันที แน่ใจนะ?</p><div class="ovb"><button class="btn" data-n2>ยกเลิก</button><button class="btn btn-danger" data-y2>ลบทั้งหมด</button></div>',
{onMount:(p2,c2)=>{p2.querySelector('[data-n2]').addEventListener('click',()=>{AU.play('click');c2()});
p2.querySelector('[data-y2]').addEventListener('click',()=>{try{localStorage.removeItem(CFG.SAVE_KEY)}catch(e){}location.reload()})}})})}})}
function duelURL(){const p={v:4,n:S.name,t:S.title,c:clearedN(),u:S.deck.map(i=>({i,l:S.units[i].lv,e:S.units[i].evolved?1:0}))};
return location.href.split('?')[0].split('#')[0]+'?duel='+encodeURIComponent(b64e(JSON.stringify(p)))}
function parseDuel(){try{const raw=new URLSearchParams(location.search).get('duel');if(!raw)return null;
const p=JSON.parse(b64d(raw));if(!p||typeof p.n!=='string'||!Array.isArray(p.u)||!p.u.length)return null;
const us=p.u.slice(0,5).map(x=>({id:clamp(Math.floor(+x.i)||1,1,11),lv:clamp(Math.floor(+x.l)||1,1,CFG.MAXLV),e:!!x.e})).filter(x=>U(x.id));
us.forEach(x=>{if(x.e&&x.lv<CFG.EVO_LV)x.e=false});if(!us.length)return null;
return{name:p.n.trim().slice(0,24)||'เพื่อนปริศนา',title:T(p.t).id,cleared:clamp(Math.floor(+p.c||0),0,20),units:us}}catch(e){return null}}
function cleanURL(){try{history.replaceState(null,'',location.href.split('?')[0].split('#')[0])}catch(e){}}
function copyTxt(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(()=>true).catch(()=>fbCopy(t));return Promise.resolve(fbCopy(t))}
function fbCopy(t){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
function openDuel(){if(!S.deck.length){toast('จัดทีมก่อน!','warn');return}const url=duelURL();
modal('<h3>สร้างลิงก์ท้าดวล!</h3><p style="text-align:center;font-size:.86rem;font-weight:500">เพื่อนจะเจอกองทัพ เลเวล และร่างหมึกคลั่งของคุณทันที</p>'+
'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:4px"><span class="chip c-ink">ผ่าน '+clearedN()+'/20 ด่าน</span><span class="chip c-gold">ร่าง 2: '+evN()+' ตัว</span></div>'+
'<div class="du" data-team></div><div class="lbox">'+esc(url)+'</div><div style="display:flex;justify-content:center;margin-top:8px"><button class="btn btn-red btn-sm" data-copy>'+ic('link',15)+' คัดลอกอีกครั้ง</button></div>',
{onMount:p=>{const t=p.querySelector('[data-team]');S.deck.forEach(i=>{const u=AD(i),d=document.createElement('div');d.className='duu';
if(u.isEvo)d.insertAdjacentHTML('beforeend','<span class="de2">ร่าง 2</span>');d.appendChild(port(u.key,50));
d.insertAdjacentHTML('beforeend','<span>'+esc(u.name)+'</span><b>Lv.'+S.units[i].lv+'</b>');t.appendChild(d)});
p.querySelector('[data-copy]').addEventListener('click',()=>copyTxt(url).then(ok=>{toast(ok?'คัดลอกแล้ว!':'คัดลอกไม่สำเร็จ',ok?'success':'warn');AU.play(ok?'coin':'error')}))}});
copyTxt(url).then(ok=>toast(ok?'คัดลอกลิงก์ท้าดวลแล้ว!':'ลิงก์พร้อมแล้ว — กดคัดลอกได้เลย',ok?'success':'warn'))}
function recvDuel(f){const en=f.units.filter(u=>u.e).length;
modal('<div class="da"><div class="df">คำท้าดวลจาก: '+esc(f.name)+'<br>— ฉายา “'+esc(T(f.title).name)+'”!</div>'+
'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0"><span class="chip c-ink">ผ่าน '+f.cleared+'/20 ด่าน</span>'+(en?'<span class="chip c-vi">ร่างหมึกคลั่ง '+en+' ตัว</span>':'')+'</div>'+
'<div style="font-size:.98rem;color:var(--vi);font-weight:700;margin:6px 0">กองทัพที่ส่งมา:</div><div class="du" data-team></div>'+
'<div class="ovb"><button class="btn btn-red btn-big" data-ok>'+ic('sword',22)+' รับคำท้า!</button><button class="btn btn-sm" data-no>ไว้ก่อน</button></div></div>',
{dismissible:false,onMount:(p,close)=>{const t=p.querySelector('[data-team]');
f.units.forEach(x=>{const u=rdef(x.id,x.e),d=document.createElement('div');d.className='duu';
if(x.e)d.insertAdjacentHTML('beforeend','<span class="de2">ร่าง 2</span>');d.appendChild(port(u.key,50));
d.insertAdjacentHTML('beforeend','<span>'+esc(u.name)+'</span><b>Lv.'+x.lv+'</b>');t.appendChild(d)});
p.querySelector('[data-ok]').addEventListener('click',()=>{close();cleanURL();startBattle({duel:f})});
p.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');close();cleanURL();toast('ปฏิเสธคำท้าแล้ว','warn')});requestAnimationFrame(()=>rf(p))}});AU.play('siren')}
const inc=l=>CFG.ECON.income(l),wcap=l=>CFG.ECON.wallet(l),ucost=l=>CFG.ECON.up(l);
function mkUnit(side,def,lv,x){const m=1+CFG.LVM*(lv-1);
return{side,def,lv,x,y:rand(-14,14),hp:def.hp*m,maxHp:def.hp*m,atk:def.atk*m,speed:def.speed,range:def.range,period:def.period,scale:def.scale||1,
state:'move',st:0,atkCd:rand(.1,.4),slowT:0,stunT:0,freezeT:0,poisonT:0,poisonDps:0,kbV:0,flashT:0,hpBarT:0,poise:0,spawnT:.25,seed:rand(0,9),
hitPlan:[],atkDur:.5,curTgt:null,roared:false,roarT:0,enraged:false,dead:false,key:def.key,friend:!!def.__friend,free:!!def.__free,
sumT:def.summon?(def.summon.first||def.summon.every):0,drainT:def.inkDrain?def.inkDrain.every:0,waveT:def.laneWave?def.laneWave.every:0,
eraseT:def.erase?def.erase.every:0,quakeT:def.quake?def.quake.every:0,reapT:def.reap?def.reap.every:0,
blinkT:def.blink?def.blink.every*.5:0,strikeT:def.blinkStrike?2:0,allyT:def.summonAlly?def.summonAlly.every*.6:0}}
const autoOK=()=>!!(B&&B.opts&&B.opts.stage&&S.cleared[B.opts.stage]);
function autoBtnUpd(){const b=$('autoBtn');if(!b)return;const ok=autoOK(),on=!!(B&&B.auto);
b.disabled=!ok;b.classList.toggle('on',on);$('autoTag').textContent=!ok?'ล็อก':(on?'AUTO✓':'AUTO')}
function toggleAuto(){if(!B||B.ended)return;
if(!autoOK()){toast('AUTO ใช้ได้เฉพาะด่านที่ชนะแล้ว!','warn');AU.play('error');return}
if(TUT.on){toast('เรียนวิธีเล่นให้จบก่อน','warn');return}
B.auto=!B.auto;B.autoT=0;S.set.auto=B.auto;save();autoBtnUpd();AU.play(B.auto?'autoOn':'autoOff');
toast(B.auto?'🤖 AUTO เปิด — บอทจัดการให้':'ปิด AUTO แล้ว',B.auto?'success':'info')}
function autoThink(dt){B.autoT-=dt;if(B.autoT>0)return;B.autoT=CFG.AUTO.tick;
if(B.charge>=100)fireCannon('P');
if(B.inkLv<8){const c=ucost(B.inkLv);if(B.wallet>=c+CFG.AUTO.reserve)tryUp()}
if(B.players.length>=CFG.CAP)return;const rd=[];
B.deck.forEach((id,i)=>{const u=AD(id);if(B.cd[i]<=0&&B.wallet>=u.cost)rd.push({i,cost:u.cost})});
if(!rd.length)return;const few=B.players.length<4;rd.sort((a,b)=>few?a.cost-b.cost:b.cost-a.cost);
const pi=rd[0].i;trySpawn(pi);const btn=$('ub'+pi);if(btn){btn.classList.remove('af');void btn.offsetWidth;btn.classList.add('af')}}
function startBattle(opts){AU.ensure();const stage=opts.duel?null:CFG.STAGES[opts.stage-1];
if(!stage&&!opts.duel){toast('ไม่พบด่านที่เลือก','error');return}
let deck=S.deck.slice(0,5);const tut=!opts.duel&&opts.stage===1&&!S.tutDone;
if(tut)deck=[...new Set([1,2,3,...deck])].slice(0,5);if(!deck.length)deck=[1,2,3];
B={opts,stage,stageN:opts.stage||0,duel:opts.duel||null,deck,time:0,speed:S.set.speed,paused:false,tutPause:false,
ended:false,endT:0,shown:false,win:false,auto:false,autoT:0,wallet:CFG.ECON.start,inkLv:clamp(S.bottleLv,1,8),charge:0,cd:[0,0,0,0,0],
pHp:CFG.BASE_HP,pMax:CFG.BASE_HP,pFlash:0,eHp:opts.duel?CFG.DUEL.hp:stage.hp,eMax:opts.duel?CFG.DUEL.hp:stage.hp,eFlash:0,
players:[],enemies:[],proj:[],words:[],parts:[],decals:[],floats:[],beams:[],slams:[],rains:[],fx:[],petals:[],petalT:0,
shakeT:0,shakeAmp:0,speedT:0,speedSeed:1,brushWave:null,flashT:0,whiteT:0,
patterns:stage?stage.waves.map(w=>({...w,next:w.start})):[],surgeNext:CFG.SURGE,bossDone:false,bonus:0,kills:0,spawns:0,
aiWallet:CFG.DUEL.aiStart,aiLv:clamp(S.bottleLv,1,8),aiCd:{},aiT:0,aiCharge:0,seenToast:false,lastWord:0,bTimer:null,hud:{}};
B.auto=autoOK()&&!!S.set.auto&&!tut;
$('stag').textContent=opts.duel?('ท้าดวล! vs '+opts.duel.name):('ด่าน '+stage.n+' • '+stage.name);
$('pauseOv').classList.add('hidden');$('resOv').classList.add('hidden');$('banner').classList.remove('show','rage','rift');
$('pauseBtn').querySelector('use').setAttribute('href','#i-pause');
buildBar();show('battle');resize();$('spdTag').textContent='x'+B.speed;$('speedBtn').classList.toggle('fast',B.speed===2);autoBtnUpd();
if(matchMedia('(orientation:portrait)').matches&&'ontouchstart' in window){const h=$('rot');h.classList.remove('hidden');h.style.animation='none';void h.offsetWidth;h.style.animation='';setTimeout(()=>h.classList.add('hidden'),4200)}
musicState();
banner(opts.duel?('ศึกท้าดวล! vs '+opts.duel.name):('ด่าน '+stage.n+' — '+stage.name),
(opts.duel?'ฐานเพื่อนอยู่ฝั่งขวา ลุย!':(stage.rift?'ระวังมิติรอยแยก — ศัตรูวาร์ปข้ามแนวหน้าได้!':'บุกจากฐานซ้าย ยึดฐานผีฝั่งขวา!'))+' • ขวด Lv.'+B.inkLv,2200,stage&&stage.rift?'rift':'info');
if(!opts.duel&&!B.auto&&autoOK()&&!tut)setTimeout(()=>{if(B&&!B.auto)toast('ด่านนี้ผ่านแล้ว — กด AUTO ให้บอทฟาร์มแทนได้','info')},1600);
addWord(640,240,'เริ่ม!!','special');AU.play('siren');if(tut)tutStart()}
function exitBattle(){if(B&&B.bTimer)clearTimeout(B.bTimer);B=null;TUT.on=false;$('tut').classList.add('hidden');$('banner').classList.remove('show');nav('menu')}
function buildBar(){const r=$('urow');r.innerHTML='';
B.deck.forEach((id,i)=>{const u=AD(id),b=document.createElement('button');b.className='ubtn';b.id='ub'+i;
b.appendChild(port(u.key,52));b.insertAdjacentHTML('beforeend','<span class="uc2">'+ic('drop',11)+u.cost+'</span><span class="cdo"></span><span class="cdt"></span><span class="hk">'+(i+1)+'</span>'+(u.isEvo?'<span class="em">⚡</span>':''));
b.addEventListener('click',()=>trySpawn(i));r.appendChild(b)});
for(let i=B.deck.length;i<5;i++){const b=document.createElement('button');b.className='ubtn empty';b.id='ub'+i;b.textContent='?';b.disabled=true;r.appendChild(b)}
const p=$('upPips');p.innerHTML='';for(let i=0;i<8;i++){const s=document.createElement('span');s.className='pip';p.appendChild(s)}B.hud={}}
function trySpawn(i){if(!B||B.ended||B.paused)return;const id=B.deck[i];if(!id)return;
const u=AD(id),btn=$('ub'+i),fail=m=>{if(btn){btn.classList.remove('no');void btn.offsetWidth;btn.classList.add('no')}AU.play('error');if(m)toast(m,'warn')};
if(B.cd[i]>0){fail();return}if(B.wallet<u.cost){fail('หมึกไม่พอ!');return}
if(B.players.length>=CFG.CAP){fail('กองทัพเต็ม '+CFG.CAP+' ตัว!');return}
B.wallet-=u.cost;B.cd[i]=u.cd;B.players.push(mkUnit('P',u,S.units[id].lv,CFG.W.pS+rand(-8,8)));B.spawns++;
puff(CFG.W.pS,'ink',5);AU.play('spawn');qProg('spawns',1);S.stats.spawns++;tutNotify(u.proj||u.beam||u.rain?'ranged':'spawn:'+id)}
function tryUp(){if(!B||B.ended||B.paused)return;
if(B.inkLv>=8){if(!B.auto){toast('ขวดหมึก MAX แล้ว!','warn');AU.play('error')}return}
const c=ucost(B.inkLv);if(B.wallet<c){if(!B.auto){toast('หมึกไม่พออัปขวด (ต้องการ '+c+')','warn');AU.play('error')}return}
B.wallet-=c;B.inkLv++;addFloat(200,120,'ขวด Lv.'+B.inkLv+'!');
if(B.inkLv>=4){AU.play('boost');toast('⚡ ขวด Lv.'+B.inkLv+' ผลิต '+inc(B.inkLv).toFixed(1)+' หมึก/วิ','success')}else AU.play('upgrade');tutNotify('upgrade')}
function fireCannon(side){if(!B||B.ended)return;
if(side==='P'){if(B.charge<100){AU.play('error');return}B.charge=DBG.god?100:0;
B.enemies.forEach(e=>{if(e.dead)return;e.hp-=CFG.CAN.dmg;e.flashT=.15;e.hpBarT=2;
if(!e.def.kbImmune){e.kbV=CFG.CAN.kb;e.stunT=Math.max(e.stunT,CFG.CAN.stun)}if(e.hp<=0)kill(e)});
B.brushWave={t:0,dir:'P'};B.shakeT=.7;B.shakeAmp=14;B.speedT=.6;B.speedSeed=Math.floor(rand(1,999));B.flashT=.12;
addWord(640,260,'ปาดหมึกพิฆาต!!','special');AU.play('cannon');tutNotify('cannon')}
else{B.aiCharge=0;B.players.forEach(p=>{if(p.dead)return;p.hp-=CFG.CAN.ai;p.flashT=.15;p.hpBarT=2;
if(!p.def.kbImmune){p.kbV=-CFG.CAN.kb;p.stunT=Math.max(p.stunT,.5)}if(p.hp<=0)kill(p)});
B.brushWave={t:0,dir:'E'};B.shakeT=.5;B.shakeAmp=10;addWord(640,260,'ปาดหมึกพิฆาต!!','special');AU.play('cannon')}}
function spawnEnemy(key,o){o=o||{};const def=CFG.ENEMIES[key]||CFG.BOSSES[key];if(!def)return null;
const mult=def.boss?1:CFG.ESC(B.stageN||1),u=mkUnit('E',def,1,o.x!==undefined?o.x:CFG.W.eS+rand(-15,15));
u.hp=u.maxHp=def.hp*mult;u.atk=def.atk*mult;
if(o.elite){u.hp*=.5;u.maxHp*=.5;u.atk*=.55;u.scale*=.82}
B.enemies.push(u);puff(u.x,'ghost',5);
if(!S.seen[key]){S.seen[key]=true;save();if(!B.seenToast){B.seenToast=true;toast('บันทึกศัตรูใหม่ “'+def.name+'” ลงสมุดภาพ!','success')}}return u}
function spawnFriend(){const rd=B.duel.units.filter((u,i)=>(B.aiCd[i]||0)<=0&&B.aiWallet>=U(u.id).cost);
if(!rd.length||B.enemies.length>=CFG.CAP)return;
rd.sort((a,b)=>U(b.id).cost*(.6+Math.random()*.8)-U(a.id).cost*(.6+Math.random()*.8));
const ch=rd[0],d=rdef(ch.id,ch.e),i=B.duel.units.indexOf(ch),fd=Object.assign({},d,{__friend:true});
B.aiWallet-=d.cost;B.aiCd[i]=d.cd;const u=mkUnit('E',fd,ch.lv,CFG.W.eS+rand(-10,10));B.enemies.push(u);puff(u.x,'red',5);AU.play('spawn')}
function spawnAlly(owner){if(!B||B.players.length>=CFG.CAP)return;
const d=Object.assign({},U(1),{__free:true}),lv=Math.max(1,Math.min(CFG.MAXLV,owner.lv));
const u=mkUnit('P',d,lv,clamp(owner.x+rand(-30,30),150,1130));B.players.push(u);
B.fx.push({type:'circle',x:u.x,t:0,dur:.7});puff(u.x,'gold',10);addFloat(u.x,180,'เสกโล่ฟรี!');AU.play('summon')}
function aiThink(dt){B.aiWallet=Math.min(CFG.DUEL.aiCap,B.aiWallet+CFG.DUEL.aiInc(B.time,B.aiLv)*dt);
Object.keys(B.aiCd).forEach(k=>B.aiCd[k]=Math.max(0,B.aiCd[k]-dt));B.aiCharge=Math.min(100,B.aiCharge+CFG.CAN.rate*.8*dt);
B.aiT-=dt;if(B.aiT<=0){B.aiT=.6;if(B.aiLv<8&&B.aiWallet>ucost(B.aiLv)*2.3){B.aiWallet-=ucost(B.aiLv);B.aiLv++}
spawnFriend();if(B.aiCharge>=100&&B.players.length>=3)fireCannon('E')}}
function bossWave(){const ks=B.stage.boss;ks.forEach((k,i)=>spawnEnemy(k,{x:clamp(CFG.W.eS-i*55,140,1140)}));
banner('คำเตือน: ผีบอสปรากฏตัว!!',[...new Set(ks.map(k=>CFG.BOSSES[k].name))].join(' + '),2800,B.stage.rift?'rift':'danger');
AU.play('siren');AU.play(ks.includes('eraserGod')?'quake':(ks.includes('voidBrush')?'void':'roar'));
B.shakeT=Math.max(B.shakeT,.6);B.shakeAmp=ks.includes('eraserGod')?18:9}
function doRoar(u){u.roared=true;u.roarT=1.1;u.enraged=true;u.atk*=1.25;
B.players.forEach(p=>{if(!p.dead&&!p.def.kbImmune){p.kbV=-300;p.stunT=Math.max(p.stunT,.5)}});
for(let i=0;i<2;i++)spawnEnemy('ninja',{x:clamp(u.x+50+i*34,140,1140)});
banner('จักรพรรดิผีคำราม!!','กองทัพเราถูกผลักถอย + ผีเสริมทัพ!',2200,'danger');addWord(u.x,300,'เปรี้ยง!!','special');B.shakeT=.9;B.shakeAmp=16;AU.play('roar')}
function nearest(u,m){const foes=u.side==='P'?B.enemies:B.players,dir=u.side==='P'?1:-1;let t=null,best=1e9;
for(const f of foes){if(f.dead)continue;const d=(f.x-u.x)*dir;if(d>-34&&d<=u.range*(m||1)+f.scale*26&&d<best){best=d;t=f}}return t}
function backlineTarget(u){const foes=u.side==='P'?B.enemies:B.players;let best=null;
for(const f of foes){if(f.dead)continue;const ranged=!!(f.def.proj||f.def.beam||f.def.rain||f.def.summonAlly);
const score=(f.def.boss?1000:0)+(ranged?500:0)+(u.side==='P'?f.x:-f.x);if(!best||score>best.score)best={f,score}}return best?best.f:null}
function doBlink(u,to){const dir=u.side==='P'?1:-1;puff(u.x,'rift',10);B.fx.push({type:'rift',x:u.x,t:0,dur:.45});
u.x=clamp(to.x-dir*(u.range*.6+18),140,1140);puff(u.x,'rift',10);B.fx.push({type:'rift',x:u.x,t:0,dur:.45});
u.atkCd=Math.min(u.atkCd,.15);addWord(u.x,uTop(u),'วาร์ป!','major');AU.play('blink')}
function startAtk(u,t,rb){u.state='atk';u.st=0;u.atkCd=u.period;u.curTgt=t;u.atkDur=Math.min(.6,u.period*.75);
if(u.def.suicide){u.hitPlan=[{at:.5,boom:true,done:false}];u.atkDur=.62}
else if(u.def.rain)u.hitPlan=[{at:.25,rain:true,done:false}];
else if(u.def.beam)u.hitPlan=[{at:.18,beam:true,done:false}];
else if(u.def.proj)u.hitPlan=[{at:.14,proj:true,done:false}];
else if(u.def.combo){const n=u.def.combo;u.hitPlan=[];for(let i=0;i<n;i++)u.hitPlan.push({at:.08+i*.17,done:false});u.atkDur=.08+(n-1)*.17+.16}
else if(u.def.aoe)u.hitPlan=[{at:.2,aoe:true,done:false}];else u.hitPlan=[{at:.12,done:false}]}
const uTop=u=>Math.min(430,(SPR[u.key]?SPR[u.key].lh:200)*u.scale*CFG.W.k+30);
function healBase(u){if(u.side!=='P'||!u.def.baseHeal)return;const b=B.pHp;B.pHp=Math.min(B.pMax,B.pHp+u.def.baseHeal);
if(B.pHp>b&&Math.random()<.4)addFloat(CFG.W.pB,220,'+'+Math.round(B.pHp-b)+' ❤')}
function applyPoison(att,t){if(!att.def.poison||t.dead||t.def.statusImmune)return;
t.poisonT=Math.max(t.poisonT,att.def.poison.dur);t.poisonDps=Math.max(t.poisonDps,att.def.poison.dps);
if(Math.random()<.5){addWord(t.x,uTop(t),'พิษ!','minor');AU.play('poison')}}
function hit(u,h){const dir=u.side==='P'?1:-1,foes=u.side==='P'?B.enemies:B.players,bx=u.side==='P'?CFG.W.eB:CFG.W.pB;
const rb=(bx-u.x)*dir<=u.range+CFG.W.reach;
if(h.boom){const px=u.x+dir*16;foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-px)<=u.def.suicide.aoe)dmg(u,f,u.def.suicide.dmg,{heavy:true})});
puff(u.x,'ink',18);B.slams.push({x:u.x,t:0});addWord(u.x,150,'ตู้ม!!','major');AU.play('boom');
B.shakeT=Math.max(B.shakeT,.4);B.shakeAmp=Math.max(B.shakeAmp,9);kill(u,true);return}
if(h.rain){const t=(u.curTgt&&!u.curTgt.dead)?u.curTgt:nearest(u,1.2),px=t?t.x:clamp(u.x+dir*u.range*.7,60,1220);
B.rains.push({x:px,t:0,delay:.34,dur:1,aoe:u.def.aoe,dmg:u.atk,att:u,frz:u.def.freeze||0,done:false,side:u.side});
addWord(u.x,uTop(u),'ฝนหมึก!','ranged');AU.play('rain');healBase(u);return}
if(h.beam){B.beams.push({t:0,dur:.4,fromX:u.x,side:u.side});
foes.forEach(f=>{if(f.dead)return;dmg(u,f,u.atk,{heavy:true});
if(u.def.beamKb&&!f.dead&&!f.def.kbImmune){f.kbV=(u.side==='P'?1:-1)*260;f.stunT=Math.max(f.stunT,.35)}});
addWord(u.x,uTop(u),'เปรี้ยง!','major');AU.play('beam');healBase(u);return}
if(h.proj){const t=(u.curTgt&&!u.curTgt.dead)?u.curTgt:nearest(u,1.2);
B.proj.push({side:u.side,att:u,x:u.x+dir*20,yOff:uTop(u)*.55,tx:t?t.x:(rb?bx:u.x+dir*u.range),tgt:t,kind:u.def.proj,
dmg:u.atk,aoe:u.def.aoe||0,slow:u.def.slow||0,spd:u.def.proj==='lanefire'?300:(u.def.proj==='shell'?420:520),t:0,dead:false});
AU.play(u.def.proj==='arrow'?'arrow':(u.def.proj==='shell'?'shell':'cast'));addWord(u.x,uTop(u),pick(CFG.FX.r),'ranged');return}
if(h.aoe){const t=nearest(u,1.3),px=t?t.x:(rb?bx:u.x+dir*u.range*.6);let any=false;
foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-px)<=u.def.aoe){dmg(u,f,u.atk,{heavy:true});any=true;applyPoison(u,f)}});
if(!any&&rb)dmgBase(u.side==='P'?'E':'P',u.atk);B.slams.push({x:px,t:0});addWord(px,120,'ตู้ม!','major');AU.play('heavy');
B.shakeT=Math.max(B.shakeT,.25);B.shakeAmp=Math.max(B.shakeAmp,6);healBase(u);return}
const t=nearest(u,1.3);
if(!t){if(rb){dmgBase(u.side==='P'?'E':'P',u.atk);wordMin(u.x,140,pick(CFG.FX.n));AU.play('hit');healBase(u)}return}
let d=u.atk,crit=false;if(u.def.crit&&Math.random()<u.def.crit){crit=true;d*=u.def.critX}
dmg(u,t,d,{crit,heavy:crit});applyPoison(u,t);healBase(u)}
function dmg(att,t,d,o){o=o||{};if(t.dead)return;
if(t.def.dodge&&Math.random()<t.def.dodge){addWord(t.x,uTop(t),'เฟี้ยว!','minor');t.x+=(t.side==='P'?-1:1)*18;return}
if(t.def.armor&&!att.def.pierce)d*=t.def.armor;if(att.def.antiGhost&&t.def.isGhost)d*=att.def.antiGhost;
t.hp-=d;t.flashT=.12;t.hpBarT=2;
if(t.def.reflect&&att&&!att.dead&&att.side!==t.side){att.hp-=d*t.def.reflect;att.flashT=.1;att.hpBarT=1.6;
if(Math.random()<.28)addWord(att.x,uTop(att),'ปึก!','minor');if(att.hp<=0)kill(att)}
if(att.def.lifesteal&&!att.dead)att.hp=Math.min(att.maxHp,att.hp+d*att.def.lifesteal);
t.poise++;const pm=t.def.boss?CFG.POISE.boss:CFG.POISE.n;
if(t.poise>=pm&&!t.def.kbImmune){t.poise=0;t.kbV=(att.side==='P'?1:-1)*CFG.POISE.kb;t.stunT=Math.max(t.stunT,CFG.POISE.stun)}
const top=uTop(t);
if(o.crit||o.heavy){addWord(t.x,top,pick(CFG.FX.h),'major');AU.play('heavy')}
else if(!att.def.proj&&!att.def.beam){wordMin(t.x,top,pick(CFG.FX.n));AU.play('hit')}else AU.play('hit');
if(t.hp<=0)kill(t)}
function kill(t,noRw){if(t.dead)return;t.dead=true;
const col=t.friend?'red':(t.side==='E'?(t.def.look&&t.def.look.gold?'gold':(t.def.poison?'psn':(t.def.look&&t.def.look.rift?'rift':'ghost'))):'ink');
puff(t.x,col,t.def.boss?18:10);
B.decals.push({x:t.x,y:t.y,scale:rand(.7,1.2)*(t.def.boss?2:1),rot:rand(0,6),sp:'sp_'+col+Math.floor(rand(0,4)),a:.5,t:0});
if(B.decals.length>40)B.decals.shift();
if(t.side==='E'){if(!noRw){const b=t.def.bounty||Math.round((t.def.cost||100)*.12);
B.wallet=Math.min(wcap(B.inkLv),B.wallet+b);if(!DBG.god)B.charge=Math.min(100,B.charge+CFG.CAN.kill);
B.kills++;S.stats.kills++;qProg('kills',1);addFloat(t.x,uTop(t)*.7,'+'+b);
if(t.def.boss){B.bonus+=CFG.SOULS.boss;B.shakeT=Math.max(B.shakeT,.35);B.shakeAmp=Math.max(B.shakeAmp,8);addWord(t.x,uTop(t)+50,'ตู้ม!!','major')}}
addWord(t.x,uTop(t),pick(CFG.FX.d),'death')}
else{if(B.duel&&!t.free)B.aiWallet=Math.min(CFG.DUEL.aiCap,B.aiWallet+(t.def.cost||100)*.06);addWord(t.x,uTop(t),'สลาย!','minor')}
AU.play('death')}
function dmgBase(side,d){if(!B||B.ended)return;
if(side==='E'){B.eHp-=d;B.eFlash=.12;if(B.eHp<=0){B.eHp=0;endBattle(true)}}
else{if(DBG.god){B.pHp=B.pMax;B.pFlash=.08;return}B.pHp-=d;B.pFlash=.12;if(B.pHp<=0){B.pHp=0;endBattle(false)}}}
function endBattle(win){if(B.ended)return;B.ended=true;B.win=win;B.endT=0;B.auto=false;autoBtnUpd();
TUT.on=false;$('tut').classList.add('hidden');document.querySelectorAll('.tblock').forEach(b=>b.classList.remove('tblock'));
const bx=win?CFG.W.eB:CFG.W.pB;puff(bx,win?'red':'ink',26);B.shakeT=1;B.shakeAmp=18;B.flashT=.18;
addWord(bx,300,win?'ตู้ม!!':'เปรี้ยง!!','special');AU.play('cannon');AU.stopMusic();setTimeout(()=>AU.play(win?'win':'lose'),500)}
function showResult(){const win=B.win,duel=!!B.duel,p=$('resPanel');
const mm=String(Math.floor(B.time/60)).padStart(2,'0'),ss=String(Math.floor(B.time%60)).padStart(2,'0');let souls=0,lines=[];
if(win){const base=duel?CFG.SOULS.duel:CFG.SOULS.win(B.stageN),first=!duel&&!S.cleared[B.stageN];
souls=base*(first?2:1)+B.bonus;lines.push(['รางวัลฐานแตก','+'+base+(first?' ×2 ครั้งแรก!':'')]);
if(B.bonus)lines.push(['โบนัสปราบบอส','+'+B.bonus]);
if(!duel){const was=!S.cleared[B.stageN];S.cleared[B.stageN]=true;
if(was&&B.stageN<20)toast('ปลดล็อกด่าน '+(B.stageN+1)+'!','success');
if(was&&B.stageN===CFG.BOTTLE.unlock)toast('ปลดล็อก “ขวดหมึกถาวร” แล้ว!','success');
const gift=(sn,ids,label)=>{if(!was||B.stageN!==sn)return;const got=[];
ids.forEach(i=>{if(!S.units[i].unlocked){S.units[i].unlocked=true;got.push(U(i).name)}});if(!got.length)return;save();AU.play('unlock');
setTimeout(()=>modal('<h3>⚡ '+label+'</h3><div class="bdet"><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap" data-pp></div>'+
'<div class="bdd">'+got.map(esc).join(' + ')+' เข้าร่วมกองทัพคุณพร้อมใช้ทุกโหมด</div><div class="chip c-gold">ใส่เข้าทีมได้ที่หน้า “จัดทีม 5 ช่อง”</div></div>'+
'<div class="ovb"><button class="btn btn-red" data-ok>เยี่ยม!</button></div>',
{onMount:(m,cl)=>{const pp=m.p.querySelector('[data-pp]');ids.forEach(i=>pp.appendChild(port(U(i).key,86)));
m.p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');cl();reScreen()})}}),900)};
gift(CFG.MYTH_STAGE,[8,9],'เทพบรรพกาลตื่นขึ้น!');gift(CFG.OVER_STAGE,[10,11],'ระดับ超越 เปิดเผยว่าเขาเป็น…!');
if(was&&B.stageN===20)setTimeout(()=>toast('🏆 คุณลบพระเจ้าผู้ลบกระดาษได้ — สงครามหมึกจบสมบูรณ์!','success'),1200);
if(was)toast('ด่านนี้ใช้ AUTO & กวาดล้างได้แล้ว!','success')}
S.stats.wins++;qProg('wins',1)}
else{souls=Math.floor((duel?CFG.SOULS.duel:CFG.SOULS.win(B.stageN||1))*CFG.SOULS.pity);lines.push(['แต้มปลอบใจ','+'+souls])}
addSouls(souls);titles();save();
let h='<div class="ovt '+(win?'win':'lose')+'">'+(win?(duel?'ชนะเพื่อนขาดลอย!!':(B.stageN===20?'ปิดฉากสงครามกระดาษ!!':'ชัยชนะ!!')):'พ่ายแพ้…')+'</div>'+
'<p style="text-align:center;font-size:.86rem;color:var(--ink2);font-weight:500">'+(win?(duel?('กองทัพของ '+esc(B.duel.name)+' ล้มเหลว!'):'ฐานผีราบเป็นหน้ากลอง!'):'ฐานเราแตก… ลองจัดทีมใหม่หรืออัปเลเวลยูนิต!')+'</p>'+
'<div class="rs"><div class="rr2"><span>เวลาที่ใช้</span><b>'+mm+':'+ss+'</b></div><div class="rr2"><span>กำจัดผี</span><b>'+B.kills+' ตัว</b></div>'+
'<div class="rr2"><span>ปล่อยยูนิต</span><b>'+B.spawns+' ตัว</b></div>'+lines.map(l=>'<div class="rr2"><span>'+l[0]+'</span><b>'+l[1]+'</b></div>').join('')+'</div>'+
'<div class="soulB">'+ic('soul',20)+' +'+souls+' แต้มวิญญาณ</div><div class="ovb">';
if(win&&!duel&&B.stageN<20)h+='<button class="btn btn-red" data-next>ด่านต่อไป ▶</button>';
if(win&&!duel)h+='<button class="btn btn-teal" data-farm>'+ic('bot',18)+' ฟาร์มด่านนี้ด้วย AUTO</button>';
if(win&&duel)h+='<button class="btn btn-red" data-rev>'+ic('link',18)+' สร้างลิงก์แก้แค้น!</button>';
h+='<button class="btn" data-retry>เล่นซ้ำ</button><button class="btn" data-menu>'+ic('home',18)+' กลับเมนู</button></div>';
p.innerHTML=h;$('resOv').classList.remove('hidden');const ro=B.opts;
p.querySelector('[data-retry]').addEventListener('click',()=>{AU.play('click');startBattle(ro)});
p.querySelector('[data-menu]').addEventListener('click',exitBattle);
const nx=p.querySelector('[data-next]');if(nx)nx.addEventListener('click',()=>{AU.play('click');enterStage(B.stageN+1)});
const fa=p.querySelector('[data-farm]');if(fa)fa.addEventListener('click',()=>{S.set.auto=true;save();AU.play('autoOn');startBattle(ro)});
const rv=p.querySelector('[data-rev]');if(rv)rv.addEventListener('click',()=>{exitBattle();setTimeout(openDuel,400)});
requestAnimationFrame(()=>rf(p))}
function updUnit(u,dt){u.flashT=Math.max(0,u.flashT-dt);u.slowT=Math.max(0,u.slowT-dt);u.hpBarT=Math.max(0,u.hpBarT-dt);
u.freezeT=Math.max(0,u.freezeT-dt);if(u.spawnT>0)u.spawnT-=dt;
if(u.poisonT>0){u.poisonT-=dt;u.hp-=u.poisonDps*dt;u.hpBarT=Math.max(u.hpBarT,.6);
if(Math.random()<dt*3)puff(u.x,'psn',1);if(u.hp<=0){kill(u,u.side==='E');return}if(u.poisonT<=0)u.poisonDps=0}
if(u.kbV){u.x+=u.kbV*dt;u.kbV*=Math.max(0,1-7*dt);if(Math.abs(u.kbV)<8)u.kbV=0;u.x=clamp(u.x,140,1140)}
if(u.freezeT>0){u.state='hurt';return}if(u.stunT>0){u.stunT-=dt;u.state='hurt';return}
if(u.roarT>0){u.roarT-=dt;u.state='atk';u.st=.05;return}u.atkCd=Math.max(0,u.atkCd-dt);
if(u.def.roar&&!u.roared&&u.hp<u.maxHp*.5){doRoar(u);return}
if(u.def.summon){u.sumT-=dt;if(u.sumT<=0){u.sumT=u.def.summon.every;
for(let i=0;i<(u.def.summon.count||1);i++){const m=spawnEnemy(u.def.summon.key,{x:clamp(u.x+40+i*30,140,1140),elite:u.def.summon.elite});if(m)puff(m.x,'rift',8)}
banner('แม่ทัพเรียกกำลังเสริม!',CFG.ENEMIES[u.def.summon.key]?CFG.ENEMIES[u.def.summon.key].name+' ออกมาแล้ว!':'จักรพรรดิผีคืนชีพ!',2000,'rift');AU.play('roar')}}
if(u.def.summonAlly){u.allyT-=dt;if(u.allyT<=0){u.allyT=u.def.summonAlly.every;spawnAlly(u);addWord(u.x,uTop(u),'วาดวงเวทย์!','major')}}
if(u.def.blink){u.blinkT-=dt;if(u.blinkT<=0){u.blinkT=u.def.blink.every;const t=backlineTarget(u);if(t&&Math.abs(t.x-u.x)>90)doBlink(u,t)}}
if(u.def.blinkStrike){u.strikeT-=dt;if(u.strikeT<=0){u.strikeT=4.5;const t=backlineTarget(u);if(t&&Math.abs(t.x-u.x)>110)doBlink(u,t)}}
if(u.def.inkDrain){u.drainT-=dt;if(u.drainT<=0){u.drainT=u.def.inkDrain.every;const lost=Math.floor(B.wallet);B.wallet=0;
addWord(640,210,'หมึกถูกลบ!!','special');banner('The Void Brush ลบหมึก!','หยดหมึก '+fmt(lost)+' หายไปเกลี้ยงกระเป๋า!',2200,'rage');
AU.play('drain');B.shakeT=Math.max(B.shakeT,.7);B.shakeAmp=13;
const w=$('walBox');if(w){w.classList.remove('drained');void w.offsetWidth;w.classList.add('drained')}}}
if(u.def.laneWave){u.waveT-=dt;if(u.waveT<=0){u.waveT=u.def.laneWave.every;B.brushWave={t:0,dir:'E'};
B.players.forEach(p=>{if(p.dead)return;dmg(u,p,u.atk*(u.def.laneWave.dmgX||.8),{heavy:true});
if(!p.dead&&!p.def.kbImmune){p.kbV=-340;p.stunT=Math.max(p.stunT,.4)}});
addWord(640,250,'คลื่นกวาดเลน!!','special');banner('คลื่นพู่กันกวาดล้าง!','ทั้งเลนโดนกวาด — ตั้งแนวรับใหม่ด่วน!',2000,'rage');
AU.play('void');B.shakeT=Math.max(B.shakeT,.8);B.shakeAmp=15}}
if(u.def.reap){u.reapT-=dt;if(u.reapT<=0){u.reapT=u.def.reap.every;let n=0;
B.players.forEach(p=>{if(!p.dead&&p.hp/p.maxHp<u.def.reap.hpFrac){n++;kill(p,true);puff(p.x,'ghost',12)}});
if(n){addWord(640,230,'เกี่ยววิญญาณ!!','special');banner('เคียวเทพความตาย!','ยูนิตเลือดต่ำ '+n+' ตัวถูกเกี่ยวทิ้งทันที!',2200,'rage');AU.play('erase');B.shakeT=Math.max(B.shakeT,.6);B.shakeAmp=12}}}
if(u.def.erase){u.eraseT-=dt;if(u.eraseT<=0){u.eraseT=u.def.erase.every;let n=0;
B.players.forEach(p=>{if(!p.dead&&p.hp/p.maxHp<u.def.erase.hpFrac){n++;p.dead=true;puff(p.x,'white',14);
B.fx.push({type:'erase',x:p.x,t:0,dur:.6});addWord(p.x,uTop(p),'ถูกลบ!','major')}});
B.whiteT=.5;addWord(640,220,'ลบกระดาษ!!','special');banner('พระเจ้าผู้ลบกระดาษ!','ยูนิตเลือดต่ำกว่า 35% ถูกลบทิ้ง '+n+' ตัว!',2400,'rage');
AU.play('erase');B.shakeT=Math.max(B.shakeT,.7);B.shakeAmp=14}}
if(u.def.quake){u.quakeT-=dt;if(u.quakeT<=0){u.quakeT=u.def.quake.every;B.fx.push({type:'quake',x:u.x,t:0,dur:1});
B.players.forEach(p=>{if(p.dead)return;dmg(u,p,u.def.quake.dmg,{heavy:true});if(!p.dead&&!p.def.kbImmune){p.kbV=-260;p.stunT=Math.max(p.stunT,.3)}});
addWord(640,260,'คลื่นกระแทก!!','special');banner('แรงสั่นสะเทือนทั้งจอ!','ทุกตัวยูนิตโดนดาเมจ!',2200,'rage');
AU.play('quake');B.shakeT=1.1;B.shakeAmp=22;B.whiteT=.28}}
const dir=u.side==='P'?1:-1,bx=u.side==='P'?CFG.W.eB:CFG.W.pB,bd=(bx-u.x)*dir;
if(u.state==='atk'){u.st+=dt;for(const h of u.hitPlan)if(!h.done&&u.st>=h.at){h.done=true;hit(u,h)}if(u.st>=u.atkDur)u.state='move';return}
const t=nearest(u,1),rb=bd<=u.range+CFG.W.reach;
if(t||rb){if(u.atkCd<=0)startAtk(u,t,rb);else u.state='idle'}
else{const sf=u.slowT>0?.5:1;u.state='move';u.x+=dir*u.speed*sf*dt}}
function updProj(dt){for(const p of B.proj){p.t+=dt;const dir=p.side==='P'?1:-1;
if(p.tgt&&!p.tgt.dead)p.tx=p.tgt.x;p.x+=dir*p.spd*dt;
if((p.x-p.tx)*dir>=0||p.t>3.2){p.dead=true;
const foes=p.side==='P'?B.enemies:B.players,bx=p.side==='P'?CFG.W.eB:CFG.W.pB;
if(p.kind==='lanefire'){foes.forEach(f=>{if(!f.dead){dmg(p.att,f,p.dmg,{heavy:true});if(!f.def.slowImmune&&!f.def.statusImmune)f.slowT=2}});
addWord(p.tx,160,'เปรี้ยง!','major');puff(p.tx,'red',10);B.shakeT=Math.max(B.shakeT,.3);B.shakeAmp=Math.max(B.shakeAmp,7)}
else if(p.aoe){let any=false;foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-p.tx)<=p.aoe){dmg(p.att,f,p.dmg,{heavy:true});if(p.slow&&!f.def.slowImmune&&!f.def.statusImmune)f.slowT=p.slow;any=true}});
if(!any&&Math.abs(p.tx-bx)<120)dmgBase(p.side==='P'?'E':'P',p.dmg);
addWord(p.tx,140,'ตู้ม!','major');puff(p.tx,p.kind==='shell'?'ink':'ghost',9);B.slams.push({x:p.tx,t:0});AU.play('heavy');
B.shakeT=Math.max(B.shakeT,.2);B.shakeAmp=Math.max(B.shakeAmp,5)}
else{if(p.tgt&&!p.tgt.dead)dmg(p.att,p.tgt,p.dmg,{});
else{const n=foes.find(f=>!f.dead&&Math.abs(f.x-p.tx)<45);if(n)dmg(p.att,n,p.dmg,{});else if(Math.abs(p.tx-bx)<120)dmgBase(p.side==='P'?'E':'P',p.dmg)}
puff(p.tx,p.side==='P'?'ink':'ghost',3)}}}B.proj=B.proj.filter(p=>!p.dead)}
function updRains(dt){for(const r of B.rains){r.t+=dt;
if(!r.done&&r.t>=r.delay){r.done=true;const foes=r.side==='P'?B.enemies:B.players;let any=false;
foes.forEach(f=>{if(f.dead||Math.abs(f.x-r.x)>r.aoe)return;any=true;dmg(r.att,f,r.dmg,{heavy:true});
if(r.frz&&!f.dead&&!f.def.statusImmune)f.freezeT=Math.max(f.freezeT,r.frz)});
puff(r.x,'ice',12);B.slams.push({x:r.x,t:0});addWord(r.x,150,r.frz?'แช่แข็ง!':'ตู้ม!','major');
AU.play(r.frz?'freeze':'heavy');B.shakeT=Math.max(B.shakeT,.22);B.shakeAmp=Math.max(B.shakeAmp,6);
if(!any&&r.side==='P'&&Math.abs(r.x-CFG.W.eB)<130)dmgBase('E',r.dmg)}}B.rains=B.rains.filter(r=>r.t<r.dur)}
function update(sim,real){B.words=B.words.filter(w=>(w.t+=real)<w.dur);B.floats=B.floats.filter(f=>(f.t+=real)<f.dur);
B.parts=B.parts.filter(p=>{p.t+=real;p.x+=p.vx*real;p.yOff+=p.vy*real;p.vy+=380*real;p.rot+=p.vr*real;return p.t<p.dur});
B.decals.forEach(d=>{d.t+=real;d.a=Math.max(0,.5*(1-d.t/8))});B.decals=B.decals.filter(d=>d.a>.01);
B.beams=B.beams.filter(b=>(b.t+=real)<b.dur);B.slams=B.slams.filter(s=>(s.t+=real)<.45);B.fx=B.fx.filter(f=>(f.t+=real)<f.dur);
B.shakeT=Math.max(0,B.shakeT-real);B.speedT=Math.max(0,B.speedT-real);B.flashT=Math.max(0,B.flashT-real);
B.whiteT=Math.max(0,B.whiteT-real);B.pFlash=Math.max(0,B.pFlash-real);B.eFlash=Math.max(0,B.eFlash-real);
if(B.brushWave){B.brushWave.t+=real/.5;if(B.brushWave.t>=1)B.brushWave=null}
B.petalT-=real;if(B.petalT<=0){B.petalT=rand(.25,.6);if(B.petals.length<14)B.petals.push({x:rand(0,VW),y:-8,vx:rand(-34,-10),vy:rand(20,40),rot:rand(0,6),vr:rand(-2,2),size:rand(3.5,6.5),sw:rand(0,6),t:0})}
B.petals.forEach(p=>{p.t+=real;p.y+=p.vy*real;p.x+=(p.vx+Math.sin(p.t*2+p.sw)*14)*real;p.rot+=p.vr*real});B.petals=B.petals.filter(p=>p.y<VH+20);
if(B.ended){B.endT+=real;sim*=.35;if(B.endT>1.05&&!B.shown){B.shown=true;showResult()}}
if(DBG.god&&!B.ended){B.pHp=B.pMax;B.charge=100}if(sim<=0)return;B.time+=sim;
if(!B.ended){B.wallet=Math.min(wcap(B.inkLv),B.wallet+inc(B.inkLv)*sim);
if(!DBG.god)B.charge=Math.min(100,B.charge+CFG.CAN.rate*sim);
for(let i=0;i<5;i++)B.cd[i]=Math.max(0,B.cd[i]-sim);if(B.auto)autoThink(sim);
if(B.duel)aiThink(sim);else{const ramp=CFG.RAMP(B.time);
for(const p of B.patterns){let g=0;while(B.time>=p.next&&g++<8){spawnEnemy(p.id);p.next+=p.every*ramp}}
if(B.time>=B.surgeNext){B.surgeNext+=CFG.SURGE;for(let i=0;i<3;i++)spawnEnemy('ghost',{x:clamp(CFG.W.eS-i*28,140,1140)});banner('ระลอกผีบุก!','เตรียมรับแรงปะทะ','info',1500)}
if(!B.bossDone&&B.stage.boss.length&&B.eHp<=B.eMax*B.stage.bf){B.bossDone=true;bossWave()}}}
for(const u of B.players)if(!u.dead)updUnit(u,sim);for(const u of B.enemies)if(!u.dead)updUnit(u,sim);
updProj(sim);updRains(sim);B.players=B.players.filter(u=>!u.dead);B.enemies=B.enemies.filter(u=>!u.dead)}
function addWord(x,y,t,c){if(!B)return;const minor=(c==='minor'||c==='ranged');
if(B.words.length>=CFG.FX.max){if(minor)return;const i=B.words.findIndex(w=>w.c==='minor'||w.c==='ranged');B.words.splice(i>=0?i:0,1)}
B.words.push({x,y,t,c,tt:0,dur:c==='special'?1.3:(c==='major'?.9:.7),rot:rand(-.16,.16),size:c==='special'?58:(c==='major'?42:(c==='death'?30:28))})}
function wordMin(x,y,t){if(!B||B.time-B.lastWord<CFG.FX.gap)return;B.lastWord=B.time;addWord(x,y,t,'minor')}
function puff(x,col,n){if(!B)return;for(let i=0;i<n;i++)B.parts.push({x:x+rand(-14,14),yOff:rand(20,90),vx:rand(-130,130),vy:rand(-260,-40),
rot:rand(0,6),vr:rand(-6,6),size:rand(.3,.8),sp:'sp_'+col+Math.floor(rand(0,4)),t:0,dur:rand(.5,.9)});
if(B.parts.length>300)B.parts.splice(0,B.parts.length-300)}
function addFloat(x,y,t){if(!B)return;B.floats.push({x,y,t,tt:0,dur:.9});if(B.floats.length>20)B.floats.shift()}
function banner(t,s,d,tone){if(!B)return;const el=$('banner');$('bTitle').textContent=t;$('bSub').textContent=s||'';
el.classList.toggle('rage',tone==='rage');el.classList.toggle('rift',tone==='rift');
$('bTitle').style.color=tone==='danger'||tone==='rage'?'var(--rd)':(tone==='rift'?'#5b3fb0':(tone==='info'?'var(--ink)':'var(--am2)'));
el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
if(B.bTimer)clearTimeout(B.bTimer);B.bTimer=setTimeout(()=>el.classList.remove('show'),d||2600)}
function resize(){const w=$('cwrap');if(!w)return;const r=w.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);
VW=Math.max(50,r.width);VH=Math.max(50,r.height);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
cx.setTransform(DPR,0,0,DPR,0,0);SC=VW/CFG.W.w;GY=VH*.82}
function drawSpr(key,fr,x,y,k,flip){const s=SPR[key];if(!s)return null;const f=s.frames[fr]||s.frames.idle,w=s.lw*k,h=s.lh*k;
cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.drawImage(f,-w/2,-(s.lh-10)*k,w,h);cx.restore();return{w,h,f,s}}
function render(){cx.clearRect(0,0,VW,VH);const rift=B.stage&&B.stage.rift,sky=cx.createLinearGradient(0,0,0,GY);
if(rift){sky.addColorStop(0,'#3a2358');sky.addColorStop(.5,'#7b5cd6');sky.addColorStop(1,'#ffd0e0')}
else{sky.addColorStop(0,'#8fd0ec');sky.addColorStop(.55,'#cdeaf6');sky.addColorStop(1,'#ffedcf')}
cx.fillStyle=sky;cx.fillRect(0,0,VW,GY);cx.fillStyle=rift?'#d8c9e8':'#e9dcb6';cx.fillRect(0,GY,VW,VH-GY);
cx.fillStyle=rift?'#9a7ce8':'#8cc06e';cx.fillRect(0,GY-3,VW,8);
let sx=0,sy=0;if(B.shakeT>0){const a=B.shakeAmp*(B.shakeT/.7);sx=rand(-a,a);sy=rand(-a,a)}
cx.save();cx.translate(sx,sy);
let g=cx.createLinearGradient(0,0,VW*.42,0);g.addColorStop(0,'rgba(255,176,120,.1)');g.addColorStop(1,'rgba(255,176,120,0)');cx.fillStyle=g;cx.fillRect(0,0,VW*.42,VH);
g=cx.createLinearGradient(VW,0,VW*.58,0);g.addColorStop(0,'rgba(123,92,214,'+(rift?.28:.12)+')');g.addColorStop(1,'rgba(123,92,214,0)');cx.fillStyle=g;cx.fillRect(VW*.58,0,VW*.42,VH);
const sk=Math.max(SC,.4);cx.drawImage(SCN.sun.c,VW*.1,Math.max(8,VH*.04),150*sk,150*sk);
const ct=B.time*8;[[SCN.cl0,((ct*.6+100)%1500)-160,VH*.08],[SCN.cl1,((ct*.9+600)%1500)-160,VH*.18],[SCN.cl0,((ct*.45+1050)%1500)-160,VH*.05]].forEach(c=>{
cx.globalAlpha=.9;cx.drawImage(c[0].c,c[1]*SC,c[2],c[0].w*SC,c[0].h*SC);cx.globalAlpha=1});
const hs=Math.max(SC,.45);cx.drawImage(SCN.hills.c,0,GY-2-240*hs,VW,240*hs);
const sh=230*Math.max(SC,.45);cx.drawImage(SCN.strip.c,0,GY+12*Math.max(SC,.45)-sh,VW,sh);
if(rift){cx.save();cx.globalAlpha=.3;cx.strokeStyle='#ff8fb6';cx.lineWidth=2.4;
for(let i=0;i<4;i++){const x=(160+i*280)*SC;cx.beginPath();cx.moveTo(x,GY-VH*.4);cx.bezierCurveTo(x+22,GY-VH*.26,x-20,GY-VH*.14,x+8,GY);cx.stroke()}cx.restore()}
B.petals.forEach(p=>{cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=rift?'rgba(195,174,242,.85)':'rgba(255,164,196,.85)';
cx.beginPath();cx.ellipse(0,0,p.size,p.size*.6,0,0,Math.PI*2);cx.fill();cx.restore()});
B.decals.forEach(d=>{const s=SCN[d.sp];if(!s)return;cx.save();cx.globalAlpha=d.a;cx.translate(d.x*SC,GY+d.y*SC+4);cx.rotate(d.rot);
const z=48*d.scale*Math.max(SC,.4);cx.drawImage(s.c,-z/2,-z/3,z,z*.7);cx.restore()});
drawBase('P');drawBase('E');
B.slams.forEach(s=>{const k=Math.max(SC,.35),pr=s.t/.45,z=(60+pr*160)*k;cx.globalAlpha=1-pr;
cx.drawImage(SCN.slam.c,s.x*SC-z/2,GY-z*.18,z,z*.375);cx.globalAlpha=1});
[...B.players,...B.enemies].sort((a,b)=>a.y-b.y).forEach(drawUnit);
B.fx.forEach(f=>{const x=f.x*SC,pr=f.t/f.dur;
if(f.type==='rift'){cx.save();cx.globalAlpha=(1-pr)*.85;cx.strokeStyle='#c3aef2';cx.lineWidth=3;
cx.beginPath();cx.ellipse(x,GY-70*Math.max(SC,.4),12+pr*30,60*Math.max(SC,.4)*(1-pr*.4),0,0,Math.PI*2);cx.stroke();
cx.strokeStyle='#ff8fb6';cx.lineWidth=1.8;cx.beginPath();cx.moveTo(x,GY-140*Math.max(SC,.4));cx.lineTo(x,GY);cx.stroke();cx.restore()}
else if(f.type==='circle'){cx.save();cx.globalAlpha=(1-pr)*.9;cx.strokeStyle='#e0a828';cx.lineWidth=3;
cx.beginPath();cx.ellipse(x,GY,20+pr*60,8+pr*22,0,0,Math.PI*2);cx.stroke();cx.translate(x,GY-4);cx.rotate(pr*4);
cx.globalAlpha=(1-pr)*.6;const z=70*Math.max(SC,.4);cx.drawImage(SCN.ring3.c,-z/2,-z/2,z,z);cx.restore()}
else if(f.type==='erase'){cx.save();cx.globalAlpha=(1-pr)*.9;cx.fillStyle='#fdfaf2';
const w=70*Math.max(SC,.4),h=150*Math.max(SC,.4);cx.fillRect(x-w/2,GY-h*(1-pr*.3),w,h*(1-pr*.3));
cx.strokeStyle='#b9b2a4';cx.lineWidth=2;cx.strokeRect(x-w/2,GY-h*(1-pr*.3),w,h*(1-pr*.3));cx.restore()}
else if(f.type==='quake'){cx.save();cx.globalAlpha=(1-pr)*.8;cx.strokeStyle='#fdfaf2';cx.lineWidth=8*(1-pr)+2;
cx.beginPath();cx.ellipse(x,GY,pr*VW*1.2,pr*VH*.5,0,0,Math.PI*2);cx.stroke();cx.strokeStyle='#171512';cx.lineWidth=2;
cx.beginPath();cx.ellipse(x,GY,pr*VW*.9,pr*VH*.38,0,0,Math.PI*2);cx.stroke();cx.restore()}});
B.rains.forEach(r=>{const pr=clamp(r.t/r.delay,0,1),x=r.x*SC,w=r.aoe*SC;
cx.save();cx.globalAlpha=.55*(1-Math.max(0,(r.t-r.delay)/(r.dur-r.delay)));cx.strokeStyle='#7fd8ff';cx.lineWidth=2.4;cx.lineCap='round';
for(let i=0;i<9;i++){const px=x-w+(i/8)*w*2,top=-40+pr*(GY+40);cx.beginPath();cx.moveTo(px,top-46);cx.lineTo(px+4,top);cx.stroke()}cx.restore();
if(r.done){const p2=clamp((r.t-r.delay)/(r.dur-r.delay),0,1);cx.save();cx.globalAlpha=(1-p2)*.8;cx.strokeStyle='#a8e8ff';cx.lineWidth=4;
cx.beginPath();cx.ellipse(x,GY,w*(.4+p2*.8),14+p2*26,0,0,Math.PI*2);cx.stroke();cx.restore()}});
B.proj.forEach(p=>{const x=p.x*SC,y=GY-p.yOff*SC;cx.save();cx.translate(x,y);const dir=p.side==='P'?1:-1;
if(p.kind==='arrow'){cx.rotate(dir===1?0:Math.PI);cx.strokeStyle='#171512';cx.lineWidth=2.6;cx.lineCap='round';
cx.beginPath();cx.moveTo(-14,0);cx.lineTo(12,0);cx.stroke();cx.beginPath();cx.moveTo(12,0);cx.lineTo(5,-4);cx.moveTo(12,0);cx.lineTo(5,4);cx.stroke()}
else if(p.kind==='shell'){const r=10*Math.max(SC,.55);cx.rotate(p.t*9*dir);cx.fillStyle='#171512';cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();
cx.strokeStyle='#2f7d4f';cx.lineWidth=2.6;cx.beginPath();cx.arc(0,0,r+3,0,Math.PI*2);cx.stroke()}
else{const big=p.kind==='lanefire',r=(big?13:7)*Math.max(SC,.5),col=p.kind==='hex'?'#7b5cd6':(big?'#c22a18':'#2fa8a0');
cx.shadowColor=col;cx.shadowBlur=12;cx.fillStyle=col;cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.shadowBlur=0}cx.restore()});
B.beams.forEach(b=>{const k=Math.max(SC,.35),pr=b.t/b.dur,fx=b.fromX*SC,h=70*k*(1-pr*.5),y=GY-110*k-h/2;
cx.save();cx.globalAlpha=(1-pr)*.95;
if(b.side==='P'){const len=Math.max(1,VW-fx);cx.translate(fx+len,0);cx.scale(-1,1);cx.drawImage(SCN.beam.c,0,y,len,h)}
else cx.drawImage(SCN.beam.c,0,y,Math.max(1,fx),h);cx.restore()});
if(B.brushWave){const k=Math.max(SC,.4),pr=B.brushWave.t,w=1400*k,h=180*k,right=B.brushWave.dir==='P';
const x=right?lerp(-w-80,VW+80,pr):lerp(VW+80,-w-80,pr);cx.globalAlpha=.92;cx.drawImage(SCN.wave.c,x,GY-h*.82,w,h);
const bx=right?x+w-220*k:x+40;cx.save();cx.translate(bx+130*k,GY-h*.6);cx.rotate(right?.2:-.2);if(right)cx.scale(-1,1);
cx.drawImage(SCN.brush.c,-130*k,-80*k,260*k,160*k);cx.restore();cx.globalAlpha=1}
B.parts.forEach(p=>{const s=SCN[p.sp];if(!s)return;const z=48*p.size*Math.max(SC,.4);
cx.save();cx.globalAlpha=1-p.t/p.dur;cx.translate(p.x*SC,GY-p.yOff*SC);cx.rotate(p.rot);cx.drawImage(s.c,-z/2,-z/2,z,z);cx.restore()});
cx.textAlign='center';
B.floats.forEach(f=>{const pr=f.tt/f.dur;cx.globalAlpha=1-pr;cx.font='700 '+Math.round(15*Math.max(SC,.7))+'px '+CF;
cx.fillStyle='#3a3630';cx.fillText(f.t,f.x*SC,GY-(f.y+pr*36)*SC);cx.globalAlpha=1});
B.words.forEach(w=>{const pr=w.tt/w.dur;let sc=1;if(pr<.18)sc=1+Math.sin(pr/.18*Math.PI)*.35;
const a=pr>.7?(1-pr)/.3:1,z=w.size*Math.max(SC,.55)*sc;
cx.save();cx.translate(w.x*SC,GY-(w.y+pr*26)*SC);cx.rotate(w.rot);cx.globalAlpha=a;
cx.font='800 '+Math.round(z)+'px '+CF;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
if(w.c==='major'||w.c==='special'){cx.strokeStyle='#171512';cx.lineWidth=Math.max(5,z*.17);cx.strokeText(w.t,0,0);cx.fillStyle='#c22a18'}
else if(w.c==='death'){cx.strokeStyle='#f7f3e9';cx.lineWidth=4;cx.strokeText(w.t,0,0);cx.fillStyle='#7b5cd6'}
else{cx.strokeStyle='#fdfaf2';cx.lineWidth=Math.max(4,z*.2);cx.strokeText(w.t,0,0);cx.fillStyle='#171512'}
cx.fillText(w.t,0,0);cx.restore()});
if(B.speedT>0){const r=mulberry(B.speedSeed),a=B.speedT/.6;cx.save();cx.globalAlpha=a*.55;cx.strokeStyle='#171512';cx.lineCap='round';
for(let i=0;i<44;i++){const ang=r()*Math.PI*2,d=Math.max(VW,VH)*.55,len=(.25+r()*.45)*d;cx.lineWidth=1.5+r()*3;
cx.beginPath();cx.moveTo(VW/2+Math.cos(ang)*d,VH/2+Math.sin(ang)*d);cx.lineTo(VW/2+Math.cos(ang)*(d-len),VH/2+Math.sin(ang)*(d-len));cx.stroke()}cx.restore()}
cx.restore();
if(B.flashT>0){cx.fillStyle='rgba(255,253,246,'+(B.flashT/.18*.8)+')';cx.fillRect(0,0,VW,VH)}
if(B.whiteT>0){cx.fillStyle='rgba(253,250,242,'+(B.whiteT/.5*.75)+')';cx.fillRect(0,0,VW,VH)}
cx.strokeStyle='#171512';cx.lineWidth=4;const m=6,L=26;
[[m,m,1,1],[VW-m,m,-1,1],[m,VH-m,1,-1],[VW-m,VH-m,-1,-1]].forEach(c=>{cx.beginPath();cx.moveTo(c[0]+c[2]*L,c[1]);cx.lineTo(c[0],c[1]);cx.lineTo(c[0],c[1]+c[3]*L);cx.stroke()});
const bd=[];if(B.auto&&!B.ended)bd.push({t:'AUTO กำลังฟาร์ม',c:'#8fe0a8'});if(DBG.god)bd.push({t:'GOD MODE',c:'#ffd98a'});
bd.forEach((b,i)=>{const pw=132,ph=25,px=12,py=12+i*(ph+6);cx.save();cx.fillStyle='rgba(23,21,18,.86)';cx.fillRect(px,py,pw,ph);
cx.strokeStyle=b.c;cx.lineWidth=2.4;cx.strokeRect(px,py,pw,ph);const bl=.5+.5*Math.sin(B.time*6);
cx.fillStyle=b.c;cx.globalAlpha=.45+bl*.55;cx.beginPath();cx.arc(px+15,py+ph/2,5.4,0,Math.PI*2);cx.fill();cx.globalAlpha=1;
cx.font='800 13px '+CF;cx.fillStyle=b.c;cx.textAlign='left';cx.textBaseline='middle';cx.fillText(b.t,px+27,py+ph/2+1);cx.restore()})}
function drawUnit(u){const s=SPR[u.key];if(!s)return;let k=u.scale*CFG.W.k*Math.max(SC,.34);
const mh=VH*.78;if(s.lh*k>mh)k=mh/s.lh;const x=u.x*SC;let y=GY+u.y*SC;
if(u.def.float||((u.side==='E')&&!u.friend))y+=Math.sin(B.time*(u.def.float?2.6:3)+u.seed)*4*Math.max(SC,.5);
let fr='idle';if(u.state==='move')fr=(Math.floor(Math.abs(u.x)/22)%2===0)?'walk0':'walk1';
else if(u.state==='atk')fr=u.st<.13?'atk0':'atk1';else if(u.state==='hurt')fr='atk0';
if(u.spawnT>0){const t=1-u.spawnT/.25;k*=.5+.5*(1-Math.pow(1-t,3))}const flip=u.side==='E';
if(u.def.ring){const rc=(u.def.isEvo||u.def.ringGold)?SCN.ring3:SCN.ring,base=(u.def.isEvo||u.def.ringGold)?170:140;
const rk=k*(u.def.isEvo?1.3:1.15),rs=base*rk;cx.save();cx.translate(x,y-105*k);cx.rotate(B.time*(u.def.isEvo?1.9:1.4)+u.seed);
cx.globalAlpha=.85;cx.drawImage(rc.c,-rs/2,-rs/2,rs,rs);cx.restore()}
if(u.def.isEvo&&u.side==='P'){const a=150*k*(1+Math.sin(B.time*2.4+u.seed)*.05);
cx.save();cx.globalAlpha=.35;cx.drawImage(SCN.evoAura.c,x-a/2,y-90*k-a/2,a,a);cx.restore()}
if(u.def.boss){const a=220*k*(1+Math.sin(B.time*2+u.seed)*.06);cx.save();cx.globalAlpha=u.enraged?.95:.6;
cx.drawImage(SCN.aura.c,x-a/2,y-110*k-a/2,a,a);cx.restore()}
const info=drawSpr(u.key,fr,x,y,k,flip);if(!info)return;
const ov=(c,a)=>{cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.globalAlpha=a;
cx.drawImage(tint(info.f,c),-info.w/2,-(info.s.lh-10)*k,info.w,info.h);cx.restore()};
if(u.friend)ov('#c22a18',.3);if(u.slowT>0)ov('#2fa8a0',.4);if(u.freezeT>0)ov('#7fd8ff',.55);
if(u.poisonT>0)ov('#8ad06a',.35+.15*Math.sin(B.time*8));if(u.flashT>0)ov('#ffffff',u.flashT/.12*.85);
if(u.freezeT>0){cx.save();cx.globalAlpha=.7;cx.strokeStyle='#a8e8ff';cx.lineWidth=2;
for(let i=0;i<3;i++){const a=i/3*Math.PI*2+B.time;cx.beginPath();cx.moveTo(x+Math.cos(a)*16,y-info.h*.5+Math.sin(a)*16);
cx.lineTo(x+Math.cos(a)*24,y-info.h*.5+Math.sin(a)*24);cx.stroke()}cx.restore()}
if(u.free){cx.save();cx.globalAlpha=.75;cx.fillStyle='#e0a828';cx.font='800 '+Math.round(11*Math.max(SC,.6))+'px '+CF;
cx.textAlign='center';cx.fillText('ฟรี',x,y-info.h-8);cx.restore()}
if(u.friend){cx.save();cx.translate(x,y-info.h-6);cx.fillStyle='#c22a18';cx.strokeStyle='#171512';cx.lineWidth=1.5;
cx.beginPath();cx.moveTo(-7,0);cx.lineTo(7,0);cx.lineTo(0,8);cx.closePath();cx.fill();cx.stroke();cx.restore()}
if(u.hp<u.maxHp&&u.hpBarT>0){const w=36*Math.max(SC,.6),h=5,yy=y-info.h-4;cx.globalAlpha=Math.min(1,u.hpBarT);
cx.fillStyle='#171512';cx.fillRect(x-w/2-1,yy-1,w+2,h+2);cx.fillStyle=u.side==='P'?'#e8a020':'#7b5cd6';
cx.fillRect(x-w/2,yy,w*clamp(u.hp/u.maxHp,0,1),h);cx.globalAlpha=1}}
function drawBase(side){const isP=side==='P',bx=(isP?CFG.W.pB:CFG.W.eB)*SC,k=Math.max(SC,.34)*.85,rift=B.stage&&B.stage.rift;
const scn=isP?SCN.fort:(B.duel?SCN.fortD:(rift?SCN.pagodaR:SCN.pagoda)),w=scn.w*k,h=scn.h*k;
const hp=isP?B.pHp:B.eHp,max=isP?B.pMax:B.eMax,fl=isP?B.pFlash:B.eFlash;
cx.save();cx.translate(bx,GY);if(!isP)cx.scale(-1,1);cx.drawImage(scn.c,-w/2,-h+10*k,w,h);
if(hp<max*.5){cx.globalAlpha=.8;cx.drawImage(SCN.cracks.c,-w*.35,-h*.75,w*.7,h*.65);cx.globalAlpha=1}
if(fl>0){cx.globalAlpha=fl/.12*.7;cx.drawImage(tint(scn.c,'#fff'),-w/2,-h+10*k,w,h);cx.globalAlpha=1}cx.restore();
cx.save();cx.textAlign='center';cx.textBaseline='middle';cx.font='800 '+Math.max(11,15*Math.max(SC,.6))+'px '+CF;
if(isP){cx.fillStyle='#fff6ec';cx.fillText('ก้าง',bx-w/2+240*k,GY-h+56*k)}
else if(B.duel){cx.fillStyle='#fff6ec';cx.fillText('ท้า',bx+w/2-240*k,GY-h+56*k)}
else{cx.fillStyle=rift?'#ffe9b8':'#2c2440';cx.fillText('ผี',bx+w/2-64*k,GY-h+94*k)}cx.restore();
const bw=Math.min(220,VW*.3),bh=18,bcx=clamp(bx,bw/2+6,VW-bw/2-6),by=Math.max(46,GY-h-14);
cx.fillStyle='#fdfaf2';cx.fillRect(bcx-bw/2,by,bw,bh);cx.fillStyle=isP?'#171512':(rift?'#5b3fb0':'#6a5a8f');
cx.fillRect(bcx-bw/2+2,by+2,(bw-4)*clamp(hp/max,0,1),bh-4);cx.drawImage(SCN.barF.c,bcx-bw/2-2,by-3,bw+4,bh+6);
cx.font='700 '+Math.round(13*Math.max(SC,.8))+'px '+CF;cx.textAlign='center';cx.textBaseline='bottom';cx.lineJoin='round';
const nm=isP?(S.name+' • ฐานขี้ก้างแมน'):(B.duel?B.duel.name:(rift?'ฐานรอยแยกหมึก':'ฐานผีขี้ก้าง'));
cx.strokeStyle='#f7f3e9';cx.lineWidth=4;cx.strokeText(nm,bcx,by-4);cx.fillStyle='#171512';cx.fillText(nm,bcx,by-4);
cx.font='500 '+Math.round(11*Math.max(SC,.8))+'px '+CF;cx.fillStyle='#3a3630';cx.textBaseline='top';cx.fillText(fmt(hp)+' / '+fmt(max),bcx,by+bh+2)}
function hud(){const H=B.hud,w=Math.floor(B.wallet);
if(H.w!==w){H.w=w;$('walTxt').textContent=fmt(w)}
const cap=wcap(B.inkLv);if(H.cap!==cap){H.cap=cap;$('walCap').textContent='/ '+fmt(cap)}
if(H.lv!==B.inkLv){H.lv=B.inkLv;$('upLv').textContent='Lv.'+B.inkLv;
[...$('upPips').children].forEach((p,i)=>p.classList.toggle('on',i<B.inkLv));$('upCost').textContent=B.inkLv>=8?'MAX':ucost(B.inkLv);
const r=$('walRate');r.textContent='+'+inc(B.inkLv).toFixed(1)+'/วิ'+(B.inkLv>=4?' ⚡':'');r.classList.toggle('hot',B.inkLv>=4)}
const ud=B.inkLv>=8||B.wallet<ucost(B.inkLv);if(H.ud!==ud){H.ud=ud;$('upBtn').disabled=ud}
const ch=Math.floor(B.charge);if(H.ch!==ch){H.ch=ch;$('canPct').textContent=ch+'%';
$('canRing').style.background='conic-gradient(rgba(194,42,24,.55) '+ch+'%,rgba(23,21,18,.08) '+ch+'%)';$('canBtn').classList.toggle('ready',ch>=100)}
B.deck.forEach((id,i)=>{const b=$('ub'+i);if(!b)return;const u=U(id),cd=B.cd[i],pct=cd>0?Math.round(cd/u.cd*100):0;
if(H['c'+i]!==pct){H['c'+i]=pct;b.querySelector('.cdo').style.height=pct+'%'}
const t=cd>0?cd.toFixed(1):'';if(H['t'+i]!==t){H['t'+i]=t;b.querySelector('.cdt').textContent=t}
const cant=B.wallet<u.cost;if(H['a'+i]!==cant){H['a'+i]=cant;b.classList.toggle('cant',cant)}
const rd=cd<=0&&!cant;if(H['r'+i]!==rd){H['r'+i]=rd;b.classList.toggle('rdy',rd)}});
const tm=Math.floor(B.time);if(H.tm!==tm){H.tm=tm;$('ttxt').textContent=String(Math.floor(tm/60)).padStart(2,'0')+':'+String(tm%60).padStart(2,'0')}
if(H.k!==B.kills){H.k=B.kills;$('ktxt').querySelector('b').textContent=B.kills}
const tag=(B.auto?'🤖 ':'')+(B.duel?('ท้าดวล! vs '+B.duel.name):('ด่าน '+B.stageN+' • '+(B.stage?B.stage.name:'')));
if(H.tag!==tag){H.tag=tag;$('stag').textContent=tag}}
const TUT={on:false,step:0,steps:[
{tg:()=>$('ub0'),ev:'spawn:1',html:'<b class="imp">[สำคัญ!]</b> กดปุ่มปล่อย <b>“ขี้ก้างโล่กระดาษ”</b> เพื่อยันแนวหน้าไว้'},
{tg:()=>$('upBtn'),ev:'upgrade',html:'<b class="imp">[สำคัญ!]</b> กด <b>“อัปเกรดขวดหมึก”</b> มุมซ้ายล่าง เพื่อผลิตหมึกเร็วขึ้น',grant:()=>{B.wallet=Math.max(B.wallet,ucost(B.inkLv)+30)}},
{tg:()=>{const i=B.deck.indexOf(3);return $('ub'+(i>=0?i:2))},ev:'ranged',html:'สะสมหมึกแล้วปล่อย <b>ตัวโจมตีระยะไกล</b> มาช่วยยิงจากแนวหลัง',grant:()=>{B.wallet=Math.max(B.wallet,360)}},
{tg:()=>$('canBtn'),ev:'cannon',html:'<b class="imp">[สำคัญ!]</b> เกจ <b>“พู่กันพิฆาต”</b> เต็ม 100% เมื่อกดยิงจะกวาดและผลักผีทั้งฉาก!',grant:()=>{B.charge=100}}]};
function tutStart(){TUT.on=true;TUT.step=0;tutShow()}
function tutShow(){if(!B||!TUT.on)return;if(TUT.step===1&&B.inkLv>=8){TUT.step++;tutShow();return}
const s=TUT.steps[TUT.step];B.tutPause=true;if(s.grant)s.grant();$('tut').classList.remove('hidden');
$('tstep').textContent='ขั้นที่ '+(TUT.step+1)+'/4 • เกมหยุดชั่วคราว';$('ttext').innerHTML=s.html;
document.querySelectorAll('#bbar button,#speedBtn,#pauseBtn,#autoBtn').forEach(b=>b.classList.add('tblock'));
const t=s.tg();if(t)t.classList.remove('tblock');requestAnimationFrame(()=>{tutPos();rf($('tbub'))})}
function tutPos(){if(!TUT.on||!B)return;const t=TUT.steps[TUT.step].tg();if(!t)return;
const r=t.getBoundingClientRect(),p=7,s=$('tspot');s.style.left=(r.left-p)+'px';s.style.top=(r.top-p)+'px';
s.style.width=(r.width+p*2)+'px';s.style.height=(r.height+p*2)+'px';
const b=$('tbub'),bw=b.offsetWidth,bh=b.offsetHeight,cxp=r.left+r.width/2;
b.style.left=clamp(cxp-bw/2,8,window.innerWidth-bw-8)+'px';b.style.top=Math.max(8,r.top-p-bh-62)+'px';
const a=$('tarr');a.style.left=clamp(cxp-21,8,window.innerWidth-50)+'px';a.style.top=(r.top-p-56)+'px'}
function tutNotify(e){if(!TUT.on||!B)return;if(e!==TUT.steps[TUT.step].ev)return;TUT.step++;if(TUT.step>=TUT.steps.length)tutEnd(true);else tutShow()}
function tutEnd(done){TUT.on=false;if(B)B.tutPause=false;$('tut').classList.add('hidden');
document.querySelectorAll('.tblock').forEach(b=>b.classList.remove('tblock'));S.tutDone=true;save();
if(done){toast('จบการสอน! ลุยให้เต็มที่ ขี้ก้างแมน!','success');AU.play('unlock')}}
function muteBtn(){const b=$('muteBtn');b.classList.toggle('muted',S.set.muted);
$('mIcon').setAttribute('href',S.set.muted?'#i-mute':'#i-sound');b.title=S.set.muted?'เปิดเสียง (M)':'ปิดเสียง (M)'}
function pause(f){if(!B||B.ended||TUT.on)return;B.paused=f!==undefined?f:!B.paused;
$('pauseOv').classList.toggle('hidden',!B.paused);$('pauseBtn').querySelector('use').setAttribute('href',B.paused?'#i-play':'#i-pause');
if(B.paused)AU.stopMusic();else musicState();AU.play('click')}
function toggleSpd(){if(!B)return;B.speed=B.speed===1?2:1;S.set.speed=B.speed;save();
$('spdTag').textContent='x'+B.speed;$('speedBtn').classList.toggle('fast',B.speed===2);AU.play('click');toast('ความเร็วเกม x'+B.speed,'info')}
function setTab(t){campTab=t;AU.play('click');rCamp()}
const SEC={n:0,first:0};
function secretTap(){const now=performance.now();if(SEC.n===0||now-SEC.first>3000){SEC.n=0;SEC.first=now}
SEC.n++;if(SEC.n>=5){SEC.n=0;SEC.first=0;if(DBG.unlocked)openAdm();else adminGate()}}
function adminGate(){modal('<h3>'+ic('key',22)+' ยืนยันตัวตน</h3><p class="rhint">พื้นที่สำหรับผู้พัฒนาเกมเท่านั้น</p>'+
'<div class="rrow"><input id="apw" class="ninput" type="password" maxlength="24" placeholder="รหัสผ่าน" autocomplete="off"><button id="ago" class="btn btn-red">เข้าสู่ระบบ</button></div>',
{onMount:(p,close)=>{const i=p.querySelector('#apw'),go=()=>{if(String(i.value||'').trim().toLowerCase()===ADMIN_PASS){close();openAdm()}else close()};
p.querySelector('#ago').addEventListener('click',go);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});setTimeout(()=>i.focus(),120)}})}
function admPaint(){const b=$('admB');if(!b)return;const inB=!!B&&screen==='battle';
b.innerHTML='<div class="ast"><span class="'+(DBG.overlay?'on':'')+'">Overlay '+(DBG.overlay?'ON':'OFF')+'</span><span class="'+(DBG.god?'on':'')+'">God '+(DBG.god?'ON':'OFF')+'</span><span>FPS '+DBG.fps+'</span>'+
'<span>'+(inB?(B.duel?'Duel':'Stage '+B.stageN):screen)+'</span><span>💠 '+fmt(S.souls)+'</span><span>ผ่าน '+clearedN()+'/20</span><span>Err '+DBG.errN+'</span></div>'+
'<div class="ag"><button class="btn btn-sm '+(DBG.overlay?'btn-green':'btn-ink')+'" data-a="ov">'+ic('bug',15)+' Debug Overlay: '+(DBG.overlay?'ปิด':'เปิด')+'</button>'+
'<button class="btn btn-sm btn-amber" data-a="souls">'+ic('soul',15)+' เสกแต้มวิญญาณ +10,000</button>'+
'<button class="btn btn-sm btn-blue" data-a="ink" '+(inB?'':'disabled')+'>'+ic('drop',15)+' เสกหยดหมึกเต็มในฉาก</button>'+
'<button class="btn btn-sm btn-teal" data-a="unlock">'+ic('shield',15)+' ปลดล็อกด่าน 1-20 & ยูนิต 1-11</button>'+
'<button class="btn btn-sm btn-gold" data-a="lv">'+ic('evo',15)+' อัปเลเวลยูนิตทุกตัว +5</button>'+
'<button class="btn btn-sm btn-gold" data-a="gift">'+ic('gift',15)+' รีเซ็ตของขวัญเบต้า</button>'+
'<button class="btn btn-sm btn-violet" data-a="cut">'+ic('rift',15)+' รีเซ็ตคัทซีนด่าน 16</button>'+
'<button class="btn btn-sm '+(DBG.god?'btn-green':'btn-ink')+'" data-a="god">'+ic('shield',15)+' โหมดอมตะ: '+(DBG.god?'ปิด':'เปิด')+'</button>'+
'<button class="btn btn-sm btn-red" data-a="win" '+(inB?'':'disabled')+'>'+ic('play',15)+' ชนะด่านทันที</button>'+
'<button class="btn btn-sm btn-red" data-a="boss" '+(inB?'':'disabled')+'>'+ic('skull',15)+' เสกบอสประจำด่านทันที</button>'+
'<button class="btn btn-sm btn-teal" data-a="daily">'+ic('quest',15)+' รีเซ็ตภารกิจ & สิทธิ์กวาดล้าง</button></div>'+
'<p class="an">ลากแถบหัวเพื่อเลื่อน • กด “–” เพื่อย่อ</p>';
b.querySelectorAll('[data-a]').forEach(x=>x.addEventListener('click',()=>admAct(x.dataset.a)))}
function openAdm(){DBG.unlocked=true;$('adm').classList.remove('hidden');admPaint();AU.play('debug');toast('เปิดแผงควบคุมแอดมินแล้ว','success')}
function admAct(k){const inB=!!B&&screen==='battle';
switch(k){
case'ov':DBG.overlay=!DBG.overlay;$('dbg').classList.toggle('hidden',!DBG.overlay);AU.play('debug');break;
case'souls':addSouls(10000);AU.play('coin');toast('เสก +10,000 แต้มวิญญาณ','success');reScreen();break;
case'ink':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}B.wallet=wcap(B.inkLv);addFloat(200,150,'MAX INK!');AU.play('boost');break;
case'unlock':for(let i=1;i<=20;i++)S.cleared[i]=true;CFG.UNITS.forEach(u=>S.units[u.id].unlocked=true);
save();titles();badges();reScreen();AU.play('unlock');toast('ปลดล็อกด่าน 1-20 และยูนิต 11 ตัวแล้ว','success');break;
case'lv':CFG.UNITS.forEach(u=>{const s=S.units[u.id];s.lv=clamp(s.lv+5,1,CFG.MAXLV)});save();titles();badges();reScreen();AU.play('upgrade');toast('อัปเลเวลทุกตัว +5 แล้ว','success');break;
case'gift':S.gift='';S.thanksSeen=false;save();badges();reScreen();AU.play('giftopen');toast('รีเซ็ตของขวัญเบต้าแล้ว','success');break;
case'cut':S.intro16=false;S.cleared[16]=false;save();reScreen();AU.play('rift');toast('รีเซ็ตคัทซีนด่าน 16 แล้ว','success');break;
case'god':DBG.god=!DBG.god;if(DBG.god&&inB){B.pHp=B.pMax;B.charge=100}AU.play('debug');toast(DBG.god?'โหมดอมตะ เปิด':'ปิดโหมดอมตะ',DBG.god?'success':'info');break;
case'win':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}if(B.ended){toast('ฉากนี้จบแล้ว','warn');break}B.eHp=0;endBattle(true);break;
case'boss':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}
if(B.stage&&B.stage.boss.length){B.bossDone=true;bossWave()}else{spawnEnemy('eraserGod');banner('แอดมินเสกบอส!!','พระเจ้าผู้ลบกระดาษ',2400,'rage')}
AU.play('roar');toast('เสกบอสออกมาแล้ว','success');break;
case'daily':S.quests={date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false};S.sweep={date:today(),used:0};
save();badges();reScreen();AU.play('upgrade');toast('รีเซ็ตภารกิจ + สิทธิ์กวาดล้างแล้ว','success');break}admPaint()}
function admDrag(){const p=$('adm'),h=$('admH');let on=false,sx=0,sy=0,ox=0,oy=0;
h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=true;const r=p.getBoundingClientRect();
ox=r.left;oy=r.top;sx=e.clientX;sy=e.clientY;p.style.left=ox+'px';p.style.top=oy+'px';p.style.right='auto';
try{h.setPointerCapture(e.pointerId)}catch(_){}h.style.cursor='grabbing'});
h.addEventListener('pointermove',e=>{if(!on)return;p.style.left=clamp(ox+e.clientX-sx,4,Math.max(4,window.innerWidth-p.offsetWidth-4))+'px';
p.style.top=clamp(oy+e.clientY-sy,4,Math.max(4,window.innerHeight-44))+'px'});
const end=()=>{on=false;h.style.cursor='grab'};h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
$('admMin').addEventListener('click',()=>{const m=p.classList.toggle('mini');$('admMin').textContent=m?'+':'–';AU.play('click')});
$('admX').addEventListener('click',()=>{p.classList.add('hidden');AU.play('click')})}
function dbgScan(){const bad=[],chk=(n,v)=>{if(typeof v==='number'&&!isFinite(v))bad.push(n)};
chk('S.souls',S.souls);chk('S.bottleLv',S.bottleLv);
if(B){['time','wallet','charge','inkLv','pHp','eHp','speed'].forEach(k=>chk('B.'+k,B[k]));
let i=0;for(const u of B.players){if(i++>40)break;chk('P.x',u.x);chk('P.hp',u.hp);chk('P.atk',u.atk)}
i=0;for(const u of B.enemies){if(i++>40)break;chk('E.x',u.x);chk('E.hp',u.hp)}}
if(bad.length){DBG.err={m:'NaN/Infinity: '+[...new Set(bad)].slice(0,4).join(', '),l:'state'};DBG.errN++}}
function dbgPaint(){if(!DBG.overlay)return;const set=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t};
$('dFps').textContent='FPS '+DBG.fps;$('dFps').style.color=DBG.fps>=50?'#8fe0a8':(DBG.fps>=30?'#ffd98a':'#ff9b9b');
const inB=!!B&&screen==='battle';set('dSpd','x'+(B?B.speed:S.set.speed)+' / '+S.set.art);
set('dScn',inB?((B.duel?'duel':'stage '+B.stageN)+(B.ended?' END':'')):screen);
set('dU',inB?(B.players.length+' / '+B.enemies.length):'—');set('dFx',inB?(B.words.length+'/'+CFG.FX.max):'—');
set('dHp',inB?(Math.max(0,Math.round(B.pHp))+' vs '+Math.max(0,Math.round(B.eHp))):'—');
set('dInk',inB?(Math.floor(B.wallet)+'/'+wcap(B.inkLv)+' L'+B.inkLv):'—');
const bn=inB?B.enemies.filter(e=>e.def.boss&&!e.dead).length:0;
set('dBoss',inB?(Math.floor(B.charge)+'% / '+(bn?'boss×'+bn:(B.bossDone?'spawned':'wait'))):'—');
const ps=inB?B.players.filter(u=>u.poisonT>0).length+B.enemies.filter(u=>u.poisonT>0).length:0;
const bl=inB?B.players.filter(u=>u.def.blinkStrike).length+B.enemies.filter(u=>u.def.blink).length:0;
set('dSt',inB?(ps+' / '+bl):'—');set('dFl',(DBG.god?'ON':'OFF')+' / '+(inB&&B.auto?'ON':'OFF'));
set('dP',inB?(B.parts.length+'/'+B.proj.length+'/'+B.fx.length):'—');
const e=$('dErr');if(DBG.err){e.classList.remove('ok');e.textContent='⚠ '+DBG.err.m}else{e.classList.add('ok');e.textContent='ไม่พบ error / NaN'}}
function bind(){
$('muteBtn').addEventListener('click',()=>{AU.ensure();AU.setMuted(!S.set.muted);AU.play('click')});
$('artBtn').addEventListener('click',()=>{const i=CFG.ART.findIndex(a=>a.id===S.set.art);applyArt(CFG.ART[(i+1)%CFG.ART.length].id,true)});
document.querySelectorAll('#aseg .btn').forEach(b=>b.addEventListener('click',()=>applyArt(b.dataset.art,true)));
$('autoBtn').addEventListener('click',toggleAuto);$('speedBtn').addEventListener('click',toggleSpd);$('pauseBtn').addEventListener('click',()=>pause());
$('btnPlay').addEventListener('click',()=>nav('stages'));$('btnGift').addEventListener('click',()=>{AU.play('click');openGift()});
$('btnThanks').addEventListener('click',openThanks);$('btnDeck').addEventListener('click',()=>nav('deck'));
$('btnCamp').addEventListener('click',()=>{campTab='up';nav('camp')});$('btnEvo').addEventListener('click',()=>{campTab='evo';nav('camp')});
$('btnBook').addEventListener('click',()=>nav('book'));$('btnQuest').addEventListener('click',()=>{AU.play('click');openQuest()});
$('btnDuel').addEventListener('click',()=>{AU.play('click');openDuel()});$('btnPatch').addEventListener('click',()=>{AU.play('click');openPatch()});
$('btnUpd').addEventListener('click',()=>{AU.play('click');checkUpd(true)});
$('upGo').addEventListener('click',()=>{AU.play('click');location.replace(location.href.split('?')[0].split('#')[0]+'?r='+Date.now())});
$('upX').addEventListener('click',()=>{$('upBar').classList.add('hidden');AU.play('click')});
$('btnReset').addEventListener('click',()=>{AU.play('error');openReset()});$('pcard').addEventListener('click',()=>{AU.play('click');openProfile()});
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>nav('menu')));
$('tabUp').addEventListener('click',()=>setTab('up'));$('tabEvo').addEventListener('click',()=>setTab('evo'));
$('tabGa').addEventListener('click',()=>setTab('ga'));$('tabBot').addEventListener('click',()=>setTab('bot'));$('tabFa').addEventListener('click',()=>setTab('fa'));
$('bkP').addEventListener('click',()=>{bookTab='P';AU.play('click');rBook()});$('bkE').addEventListener('click',()=>{bookTab='E';AU.play('click');rBook()});
$('upBtn').addEventListener('click',tryUp);$('canBtn').addEventListener('click',()=>{if(B&&!B.paused)fireCannon('P')});
$('btnResume').addEventListener('click',()=>pause(false));$('btnRestart').addEventListener('click',()=>{const o=B.opts;pause(false);startBattle(o)});
$('btnQuit').addEventListener('click',()=>{pause(false);exitBattle()});$('tSkip').addEventListener('click',()=>{AU.play('click');tutEnd(false)});
['cred1','cred2','verChip'].forEach(id=>{const e=$(id);if(e)e.addEventListener('click',secretTap)});admDrag();
document.addEventListener('pointerdown',()=>{AU.ensure();if(!AU.muted&&AU.music.kind===null)musicState()},{passive:true});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){if(modals.length){closeTop();return}if(!$('cut').classList.contains('hidden'))return;
if(screen==='battle'&&B&&!B.ended&&!TUT.on)pause();return}
if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
if(!$('cut').classList.contains('hidden')){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('cutGo').click()}return}
if(e.key==='m'||e.key==='M'){AU.ensure();AU.setMuted(!S.set.muted);return}
if(e.key==='t'||e.key==='T'){const i=CFG.ART.findIndex(a=>a.id===S.set.art);applyArt(CFG.ART[(i+1)%CFG.ART.length].id,true);return}
if((e.key==='`'||e.key==='~')&&DBG.unlocked){openAdm();return}
if(screen!=='battle'||!B)return;if(e.key==='a'||e.key==='A'){toggleAuto();return}if(e.key==='p'||e.key==='P'){pause();return}
if(B.paused||B.ended)return;if(e.key>='1'&&e.key<='5')trySpawn(+e.key-1);
else if(e.key==='u'||e.key==='U')tryUp();else if(e.key===' '){e.preventDefault();fireCannon('P')}});
window.addEventListener('resize',()=>{resize();tutPos();rf(document)});
if(window.ResizeObserver)new ResizeObserver(()=>{resize();tutPos()}).observe($('cwrap'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(B&&!B.ended&&!B.paused&&!TUT.on)pause(true);save()}
else{checkUpd(false);swReset();if(screen==='stages')rStages()}});
window.addEventListener('beforeunload',()=>{try{localStorage.setItem(CFG.SAVE_KEY,JSON.stringify(S))}catch(e){}});
$('cwrap').addEventListener('contextmenu',e=>e.preventDefault());
AU.onMute=m=>{S.set.muted=m;save();if(!m)musicState();muteBtn()}}
function fallbackRender(err){if(!cx)return;cx.setTransform(DPR,0,0,DPR,0,0);
const g=cx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#2a2036');g.addColorStop(1,'#4a3557');cx.fillStyle=g;cx.fillRect(0,0,VW,VH);
cx.textAlign='center';cx.textBaseline='middle';cx.font='800 '+Math.round(Math.min(24,VW*.04))+'px '+CF;cx.fillStyle='#ffd98a';
cx.fillText('ฉากต่อสู้ขัดข้องชั่วคราว',VW/2,VH/2-20);cx.font='600 '+Math.round(Math.min(14,VW*.026))+'px '+CF;cx.fillStyle='#ff9b9b';
cx.fillText(String((err&&err.message)||err).slice(0,70),VW/2,VH/2+8);cx.fillStyle='#eafff2';cx.fillText('กด P → เริ่มด่านใหม่ ได้ทันที',VW/2,VH/2+32)}
let lastT=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
DBG.fr++;DBG.acc+=dt;if(DBG.acc>=.25){DBG.fps=Math.round(DBG.fr/DBG.acc);DBG.fr=0;DBG.acc=0}
if(B&&screen==='battle'){const sim=(B.paused||B.tutPause)?0:dt*B.speed;
try{update(sim,dt);render();hud();DBG.loop=0}
catch(err){DBG.loop++;if(DBG.loop<4||DBG.loop%120===0)derr('loop: '+((err&&err.message)||err),'battle');
if(DBG.loop===1){toast('ฉากต่อสู้ขัดข้อง — กด P → เริ่มใหม่ได้','error');AU.play('error')}try{fallbackRender(err)}catch(_){}}}
if(DBG.overlay){DBG.scan+=dt;if(DBG.scan>=.3){DBG.scan=0;try{dbgScan()}catch(_){}}try{dbgPaint()}catch(_){}}}
function titleSun(){const c=$('tsun'),rc=RC(c),o={stroke:'rgba(232,160,32,.22)',strokeWidth:3,roughness:2.4,seed:55};
for(let i=0;i<30;i++){const a=i/30*Math.PI*2;rc.line(300+Math.cos(a)*110,300+Math.sin(a)*110,300+Math.cos(a)*(240+(i%3)*26),300+Math.sin(a)*(240+(i%3)*26),o)}
rc.circle(300,300,200,{...o,stroke:'rgba(194,42,24,.18)'})}
async function boot(){cv=$('cv');cx=cv.getContext('2d');load();qReset();swReset();
vBump=!!(S.lastVer&&S.lastVer!==APP_VERSION);S.lastVer=APP_VERSION;save();AU.muted=S.set.muted;applyArt(S.set.art,false);
const msgs=['กำลังจุ่มพู่กัน…','กำลังรีดกระดาษมังงะ…','กำลังฉีกมิติรอยแยก…','กำลังห่อของขวัญขอบคุณ…','กำลังเรียกนักเดินทางข้ามมิติ…'];
try{await Promise.race([Promise.all([document.fonts.load('800 40px Sarabun'),document.fonts.load('700 16px Sarabun'),document.fonts.ready]),new Promise(r=>setTimeout(r,2400))])}catch(e){}
const tasks=[scenery,...bakeAll(),titleSun,sumArt];
for(let i=0;i<tasks.length;i++){tasks[i]();$('bbar2').style.width=Math.round((i+1)/tasks.length*100)+'%';
$('bmsg').textContent=msgs[Math.min(msgs.length-1,Math.floor(i/tasks.length*msgs.length))]+' ('+Math.round((i+1)/tasks.length*100)+'%)';if(i%3===0)await nf()}
if(!window.rough)toast('โหลด Rough.js ไม่ได้ — ใช้โหมดเส้นสำรอง (เล่นได้ตามปกติ)','warn');
bind();muteBtn();autoBtnUpd();$('spdTag').textContent='x'+S.set.speed;$('speedBtn').classList.toggle('fast',S.set.speed===2);
$('verChip').textContent='v'+APP_VERSION;titles();show('menu');resize();requestAnimationFrame(loop);
$('boot').classList.add('gone');setTimeout(()=>{const s=$('boot');if(s)s.remove()},600);
if(recovered)toast('ข้อมูลเซฟเสียหาย — กู้คืนค่าเริ่มต้นแล้ว','warn');
const f=parseDuel();
if(f)setTimeout(()=>recvDuel(f),500);
else{if(new URLSearchParams(location.search).get('duel')){toast('ลิงก์ท้าดวลไม่ถูกต้อง','error');cleanURL()}
if(!S.thanksSeen){S.thanksSeen=true;save();setTimeout(openThanks,700)}
else if(vBump)setTimeout(()=>toast('อัปเดต v'+APP_VERSION+' • แยกไฟล์เป็น 5 ส่วน แก้ไขง่ายขึ้น','info'),700)}
setInterval(()=>checkUpd(false),300000);setTimeout(()=>checkUpd(false),4000);
document.fonts.ready.then(()=>{try{scenery();titleSun();if(screen==='menu')rMenu()}catch(e){}})}
boot();
})();