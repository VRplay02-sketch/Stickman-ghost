(function(){'use strict';
const C=window.CFG,F=C.FONT,$=i=>document.getElementById(i);
const cl=window.clamp,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>Math.floor(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,s)=>'<svg viewBox="0 0 24 24" style="width:'+(s||18)+'px;height:'+(s||18)+'px"><use href="#i-'+n+'"/></svg>';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nf=()=>new Promise(r=>requestAnimationFrame(r));
function sr(s){let t=s>>>0;return function(){t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
const U=id=>C.UNITS.find(u=>u.id===id),TTL=id=>C.TITLES.find(t=>t.id===id)||C.TITLES[0],GIFT=id=>C.GIFTS.find(g=>g.id===id);
const inc=l=>C.ECON.rate(l),wcap=l=>C.ECON.cap(l),ucost=l=>C.ECON.up(l);
const ERRS=[];
function errBar(m){const s=String(m&&m.message?m.message:m);ERRS.push(s);
let b=$('errbar');if(!b){b=document.createElement('div');b.id='errbar';document.body.appendChild(b)}
b.textContent='ข้อผิดพลาดที่ตรวจพบ (ถ่ายจอส่งผู้พัฒนาได้):\n'+ERRS.slice(-4).join('\n');try{console.error(s)}catch(e){}}
window.addEventListener('error',e=>errBar((e.message||'error')+' @'+(e.filename?String(e.filename).split('/').pop():'inline')+(e.lineno?':'+e.lineno:'')));
window.addEventListener('unhandledrejection',e=>errBar('promise: '+((e.reason&&e.reason.message)||e.reason)));
function safe(l,fn){try{return fn()}catch(e){errBar(l+' → '+(e&&e.message||e));return undefined}}
const AUTO_MODES=[
{id:'eco',n:'เร่งเศรษฐกิจ',short:'เร่งขวด',share:.28,desc:'อัปขวดหมึกก่อน ปล่อยตัวถูกถี่ เหมาะกับด่านต้นที่อยากปั้นรายได้ไว'},
{id:'balanced',n:'สมดุล',short:'สมดุล',share:.58,desc:'ปันรายได้ส่วนหนึ่งเก็บให้ตัวใหญ่ตามลำดับทีม ที่เหลือเลี้ยงแนวหน้า — ทุกตัวได้ออก'},
{id:'heavy',n:'ทุ่มตัวใหญ่',short:'ตัวใหญ่',share:.82,desc:'เทรายได้เกือบทั้งหมดให้ตัวแพงสุดในทีม เหมาะกับด่านท้ายที่ศัตรูเกราะหนา'}];
const AM=id=>AUTO_MODES.find(m=>m.id===id)||AUTO_MODES[1];

let S=null,warned=false,flashT=null,saveT=null,verBump=false;
function fresh(){const u={};C.UNITS.forEach(x=>u[x.id]={lv:1,unlocked:x.id<=3,evolved:false});
return{name:'ขี้ก้างโนเนม',title:'rookie',titles:['rookie','beta'],souls:200,units:u,deck:[1,2,3],cleared:{},seen:{},cuts:{},
quests:{date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false},
set:{mute:false,speed:1,art:'blend',auto:false,autoMode:'balanced'},stats:{wins:0,kills:0,spawns:0,rolls:0,pity:0,sweeps:0},
bottle:1,tut:false,gift:'',letterSeen:false,lastVer:'',sweep:{date:today(),used:0}}}
function sanitize(r){const d=fresh();if(!r||typeof r!=='object')return d;
try{if(typeof r.name==='string'&&r.name.trim())d.name=r.name.trim().slice(0,16);
if(typeof r.souls==='number'&&isFinite(r.souls))d.souls=cl(Math.floor(r.souls),0,9999999);
if(r.units)C.UNITS.forEach(u=>{const x=r.units[u.id];if(x&&typeof x==='object'){
d.units[u.id].lv=cl(Math.floor(Number(x.lv)||1),1,C.MAXLV);
d.units[u.id].unlocked=u.id<=3||!!x.unlocked;
d.units[u.id].evolved=!!x.evolved&&d.units[u.id].unlocked&&d.units[u.id].lv>=C.EVOLV}});
if(Array.isArray(r.deck))d.deck=[...new Set(r.deck.filter(i=>U(i)&&d.units[i].unlocked))].slice(0,5);
if(!d.deck.length)d.deck=[1,2,3];
if(r.cleared)for(let i=1;i<=C.MAXSTAGE;i++)if(r.cleared[i])d.cleared[i]=true;
if(d.cleared[12]){d.units[8].unlocked=true;d.units[9].unlocked=true}
if(d.cleared[18]){d.units[10].unlocked=true;d.units[11].unlocked=true}
if(r.seen)[...Object.keys(C.FOES),...Object.keys(C.BOSSES)].forEach(k=>{if(r.seen[k])d.seen[k]=true});
if(r.cuts)C.CUTS.forEach(c=>{if(r.cuts[c.id])d.cuts[c.id]=true});
if(r.intro16)d.cuts.rift16=true;if(r.intro21)d.cuts.gate21=true;
C.CUTS.forEach(c=>{if(d.cleared[c.stage])d.cuts[c.id]=true});
const keep=['rookie','beta','hunter','collector','kingbane','immortal','trueform','sweeper','mythic','riftwalker','overlord','paperkeeper','seasurvivor','sovereignbane'];
const oldMap={betatester:'beta',brushmage:'collector',overlordbane:'kingbane',overlordrank:'overlord',voidslayer:'paperkeeper'};
if(Array.isArray(r.titles)){const mp=r.titles.map(t=>oldMap[t]||t).filter(t=>keep.includes(t));d.titles=[...new Set(['rookie','beta',...mp])]}
const wt=oldMap[r.title]||r.title;if(d.titles.includes(wt))d.title=wt;
if(r.quests&&r.quests.date===today()){['kills','spawns','wins'].forEach(k=>d.quests[k]=cl(Math.floor(Number(r.quests[k])||0),0,9999));
if(Array.isArray(r.quests.claimed))d.quests.claimed=[0,1,2].map(i=>!!r.quests.claimed[i]);d.quests.bonus=!!r.quests.bonus}
if(r.set){d.set.mute=!!r.set.mute||!!r.set.muted;d.set.speed=r.set.speed===2?2:1;d.set.auto=!!r.set.auto;
if(C.ARTS.some(a=>a.id===r.set.art))d.set.art=r.set.art;
if(AUTO_MODES.some(m=>m.id===r.set.autoMode))d.set.autoMode=r.set.autoMode}
if(r.stats){['wins','kills','spawns','rolls','sweeps'].forEach(k=>d.stats[k]=cl(Math.floor(Number(r.stats[k])||0),0,999999));
d.stats.pity=cl(Math.floor(Number(r.stats.pity)||0),0,C.GA.pity)}
d.bottle=cl(Math.floor(Number(r.bottle)||Number(r.bottleLv)||1),1,8);
d.tut=!!r.tut||!!r.tutDone;
if(typeof r.gift==='string'&&GIFT(r.gift))d.gift=r.gift;
d.letterSeen=!!r.letterSeen||!!r.thanksSeen;
if(typeof r.lastVer==='string')d.lastVer=r.lastVer.slice(0,16);
if(r.sweep&&r.sweep.date===today())d.sweep.used=cl(Math.floor(Number(r.sweep.used)||0),0,C.SWEEP)}catch(e){return fresh()}
return d}
function load(){try{const r=localStorage.getItem(C.KEY);S=r?sanitize(JSON.parse(r)):fresh()}catch(e){S=fresh()}}
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(C.KEY,JSON.stringify(S));
const c=$('saveChip'),t=$('saveTxt');if(c&&t){c.classList.add('c-green');t.textContent='บันทึกแล้ว';
clearTimeout(flashT);flashT=setTimeout(()=>{c.classList.remove('c-green');t.textContent='เซฟอัตโนมัติ'},1300)}}
catch(e){if(!warned){warned=true;toast('บันทึกไม่ได้ (พื้นที่เก็บข้อมูลถูกปิด?)','warn')}}},120)}
function qReset(){if(!S.quests||S.quests.date!==today()){S.quests={date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false};save()}}
function swReset(){if(!S.sweep||S.sweep.date!==today()){S.sweep={date:today(),used:0};save()}}
const swLeft=()=>{swReset();return Math.max(0,C.SWEEP-(S.sweep.used||0))};
const clearedN=()=>Object.keys(S.cleared).filter(k=>S.cleared[k]).length;
const cutN=()=>C.CUTS.filter(c=>S.cuts[c.id]).length;
const evoN=()=>Object.values(S.units).filter(u=>u.evolved).length;
const evoOK=id=>{const s=S.units[id];return !!(s&&s.unlocked&&s.lv>=C.EVOLV&&!s.evolved&&U(id).ev)};
const evoOKN=()=>C.UNITS.filter(u=>evoOK(u.id)).length;
function addSouls(n){S.souls=cl(S.souls+n,0,9999999);save()}
function qAdd(id,n){qReset();S.quests[id]=(S.quests[id]||0)+n;save();badges()}
function qClaimable(){qReset();const q=S.quests;return C.QUESTS.some((d,i)=>q[d.id]>=d.goal&&!q.claimed[i])||(C.QUESTS.every((d,i)=>q.claimed[i])&&!q.bonus)}
function checkTitles(){C.TITLES.forEach(t=>{if(!S.titles.includes(t.id)&&t.f(S)){S.titles.push(t.id);save();toast('ปลดล็อกฉายาใหม่: '+t.n,'good');AU.play('unlock')}})}
function badges(){$('questBadge').classList.toggle('hide',!qClaimable());$('evoBadge').classList.toggle('hide',evoOKN()===0);
$('giftBadge').classList.toggle('hide',!!S.gift);$('cutBadge').classList.toggle('hide',cutN()>=C.CUTS.length)}
const dcache=new Map();
function resolve(id,ev){const k=id+(ev?'e':'b');if(dcache.has(k))return dcache.get(k);const b=U(id);if(!b)return null;let d=b;
if(ev&&b.ev){const e=b.ev;d=Object.assign({},b,e,{key:b.key+'_evo',id:b.id,evoOf:b.id,isEvo:true,n:e.n,role:e.role,cost:b.cost,cd:b.cd,
hp:Math.round(b.hp*(e.hpX||1)),atk:Math.round(b.atk*(e.atkX||1)),spd:Math.round(b.spd*(e.spdX||1)),
per:+(b.per*(e.perX||1)).toFixed(2),rng:Math.round(b.rng*(e.rngX||1)),sc:e.sc||b.sc,sw:e.sw||b.sw,acc:e.acc||b.acc,wp:e.wp||b.wp,
star:5,tier:b.tier,look:Object.assign({},b.look||{},e.look||{})});
delete d.hpX;delete d.atkX;delete d.spdX;delete d.perX;delete d.rngX;delete d.ev}
dcache.set(k,d);return d}
const aDef=id=>resolve(id,!!(S&&S.units[id]&&S.units[id].evolved));

class Brush{constructor(c){this.x=c.getContext('2d')}
r(o){return sr((o&&o.seed)||7)}
st(o){const x=this.x;x.strokeStyle=(o&&o.stroke)||'#16130f';x.lineWidth=(o&&o.strokeWidth)||2;x.lineCap='round';x.lineJoin='round'}
jl(a,b,c,d,o,r){const x=this.x,j=((o&&o.roughness)||1.5)*1.2;for(let p=0;p<2;p++){x.beginPath();x.moveTo(a+(r()-.5)*j,b+(r()-.5)*j);
x.quadraticCurveTo((a+c)/2+(r()-.5)*j*2,(b+d)/2+(r()-.5)*j*2,c+(r()-.5)*j,d+(r()-.5)*j);x.stroke()}}
fl(p,o){if(!o||!o.fill)return;const x=this.x;x.save();x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));
x.closePath();x.globalAlpha=o.fillStyle==='solid'?.95:.28;x.fillStyle=o.fill;x.fill();x.restore()}
line(a,b,c,d,o){this.st(o);this.jl(a,b,c,d,o,this.r(o))}
rect(x,y,w,h,o){this.st(o);const r=this.r(o);this.fl([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],o);
this.jl(x,y,x+w,y,o,r);this.jl(x+w,y,x+w,y+h,o,r);this.jl(x+w,y+h,x,y+h,o,r);this.jl(x,y+h,x,y,o,r)}
poly(p,o){this.st(o);const r=this.r(o);this.fl(p,o);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];this.jl(a[0],a[1],b[0],b[1],o,r)}}
circle(cx,cy,d,o){this.st(o);const r=this.r(o),rad=d/2,p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
p.push([cx+Math.cos(a)*rad*(1+(r()-.5)*.05),cy+Math.sin(a)*rad*(1+(r()-.5)*.05)])}this.fl(p,o);const x=this.x;
for(let k=0;k<2;k++){x.beginPath();p.forEach((q,i)=>{const jx=q[0]+(r()-.5)*1.5,jy=q[1]+(r()-.5)*1.5;i?x.lineTo(jx,jy):x.moveTo(jx,jy)});x.closePath();x.stroke()}}
ellipse(cx,cy,w,h,o){this.st(o);const r=this.r(o),p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
p.push([cx+Math.cos(a)*w/2*(1+(r()-.5)*.05),cy+Math.sin(a)*h/2*(1+(r()-.5)*.05)])}this.fl(p,o);const x=this.x;
x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.stroke()}
curve(p,o){this.st(o);const x=this.x,r=this.r(o),j=(o&&o.roughness)||1.5;for(let k=0;k<2;k++){x.beginPath();
x.moveTo(p[0][0]+(r()-.5)*j,p[0][1]+(r()-.5)*j);
for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;x.quadraticCurveTo(p[i][0]+(r()-.5)*j,p[i][1]+(r()-.5)*j,mx,my)}
const l=p[p.length-1];x.lineTo(l[0]+(r()-.5)*j,l[1]+(r()-.5)*j);x.stroke()}}
arc(cx,cy,w,h,s,e,closed,o){this.st(o);const r=this.r(o),p=[];for(let i=0;i<=14;i++){const a=s+(e-s)*i/14;
p.push([cx+Math.cos(a)*w/2*(1+(r()-.5)*.04),cy+Math.sin(a)*h/2*(1+(r()-.5)*.04)])}if(closed)this.fl(p,o);const x=this.x;
x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(closed)x.closePath();x.stroke()}}
function RC(cv){let rc=null;
try{if(window.rough&&typeof window.rough.canvas==='function')rc=window.rough.canvas(cv)}catch(e){rc=null}
if(!rc)return new Brush(cv);
try{if(typeof rc.poly!=='function'&&typeof rc.polygon==='function')rc.poly=function(p,o){return rc.polygon(p,o)};
if(typeof rc.rect!=='function'&&typeof rc.rectangle==='function')rc.rect=function(x,y,w,h,o){return rc.rectangle(x,y,w,h,o)}}catch(e){}
const need=['line','rect','poly','circle','ellipse','curve','arc'],miss=need.filter(k=>typeof rc[k]!=='function');
if(miss.length){const fb=new Brush(cv);miss.forEach(k=>{rc[k]=function(){return fb[k].apply(fb,arguments)}})}
return rc}

const SPR={},tints=new Map();
const POSE={idle:{bob:0,lean:0,lL:[.14,.04],lR:[-.14,-.04],aL:[-.28,-.18],aR:[.28,.18],w:.55},
walk0:{bob:0,lean:2,lL:[.55,-.45],lR:[-.5,.25],aL:[-.5,-.2],aR:[.5,.2],w:.45},
walk1:{bob:3,lean:2,lL:[.08,-.35],lR:[-.1,.3],aL:[-.15,-.1],aR:[.18,.12],w:.5},
atk0:{bob:1,lean:-6,lL:[.4,-.3],lR:[-.42,.1],aL:[-.7,-.4],aR:[-2.4,-.4],w:-2.1},
atk1:{bob:2,lean:7,lL:[.62,-.28],lR:[-.5,.3],aL:[.5,.3],aR:[1.35,.15],w:.12,arc:true}};
function limb(rc,x,y,a1,a2,l1,l2,o){const jx=x+Math.sin(a1)*l1,jy=y+Math.cos(a1)*l1,ex=jx+Math.sin(a1+a2)*l2,ey=jy+Math.cos(a1+a2)*l2;
rc.line(x,y,jx,jy,o);rc.line(jx,jy,ex,ey,o);return[ex,ey]}
function drawBeast(rc,x,o,pose,sd){const P=POSE[pose],cx=o.lw/2,sw=o.sw||5,ab=o.look.abyss;
const s={stroke:ab?'#ff6a44':'#2a1420',strokeWidth:sw,roughness:2.2,bowing:2.4,seed:sd};
const dark=ab?'#1c0a10':'#120a14',crest=ab?'#ff3a24':'#8d1a10';
x.save();x.translate(P.lean*.7,P.bob*.8);x.shadowColor=ab?'rgba(255,106,68,.6)':'rgba(141,26,16,.5)';x.shadowBlur=12;
for(let i=0;i<4;i++){const y=196-i*30,w=150-i*22;rc.curve([[cx-w/2,y],[cx-w/4,y-16],[cx,y-4],[cx+w/4,y-18],[cx+w/2,y]],{...s,strokeWidth:sw*(1-i*.14),seed:sd+i*7})}
x.shadowBlur=0;rc.poly([[cx-72,200],[cx-48,150],[cx-20,178],[cx+6,140],[cx+34,176],[cx+62,146],[cx+78,200]],{...s,fill:dark,fillStyle:'solid'});
rc.curve([[cx-70,196],[cx-30,168],[cx+10,190],[cx+50,164],[cx+76,196]],{...s,stroke:crest,strokeWidth:3.4,seed:sd+40});
rc.circle(cx-4,104,62,{...s,fill:dark,fillStyle:'solid'});
rc.circle(cx-18,98,13,{...s,stroke:crest,fill:'#ff6a44',fillStyle:'solid',strokeWidth:2.4});
rc.circle(cx+14,98,13,{...s,stroke:crest,fill:'#ff6a44',fillStyle:'solid',strokeWidth:2.4});
rc.curve([[cx-20,124],[cx-6,134],[cx+8,124],[cx+20,132]],{...s,stroke:crest,strokeWidth:3});
for(let i=0;i<5;i++){const a=-1.9+i*.42;rc.curve([[cx+Math.cos(a)*34,104+Math.sin(a)*34],[cx+Math.cos(a)*58,104+Math.sin(a)*58],[cx+Math.cos(a)*74,104+Math.sin(a)*74-8]],{...s,strokeWidth:3,seed:sd+50+i})}
if(o.look.crown)rc.poly([[cx-26,74],[cx-20,44],[cx-8,64],[cx-2,38],[cx+10,64],[cx+22,44],[cx+28,74]],{...s,stroke:crest,fill:'#ff6a44',fillStyle:'hachure',hachureGap:3});
const ar=pose.indexOf('atk')===0?1:.3;
rc.curve([[cx+56,150],[cx+96,140-Math.sin(ar)*36],[cx+124,158-Math.sin(ar)*54]],{...s,strokeWidth:sw*.9,seed:sd+70});
rc.curve([[cx-56,150],[cx-96,146],[cx-122,166]],{...s,strokeWidth:sw*.9,seed:sd+71});
if(pose==='atk1')rc.arc(cx+40,160,200,200,-.8,.8,false,{...s,stroke:crest,strokeWidth:4.4,seed:sd+72});x.restore()}
function drawKing(rc,x,o,pose,sd){const P=POSE[pose],cx=o.lw/2,sw=o.sw||4.8,ab=o.look.abyss;
const s={stroke:ab?'#ff6a44':'#2a0d12',strokeWidth:sw,roughness:1.7,bowing:1.8,seed:sd};
const plate=ab?'#5a1018':'#3a1218',trim=ab?'#ff3a24':'#c8281a';
x.save();x.translate(P.lean*.6,P.bob*.6);
if(o.look.cape)rc.poly([[cx-4,86],[cx-46,168],[cx-20,176],[cx+16,166]],{...s,fill:'#1c0a10',fillStyle:'hachure',hachureGap:5});
x.shadowColor='rgba(200,40,26,.5)';x.shadowBlur=10;
rc.poly([[cx-30,92],[cx+30,92],[cx+40,168],[cx,196],[cx-40,168]],{...s,fill:plate,fillStyle:'solid'});x.shadowBlur=0;
for(let i=0;i<4;i++)rc.line(cx-28+i*2,104+i*18,cx+28-i*2,104+i*18,{...s,stroke:trim,strokeWidth:2.4});
rc.poly([[cx-42,96],[cx-14,84],[cx-10,110],[cx-38,118]],{...s,fill:trim,fillStyle:'solid',strokeWidth:2.6});
rc.poly([[cx+14,84],[cx+42,96],[cx+38,118],[cx+10,110]],{...s,fill:trim,fillStyle:'solid',strokeWidth:2.6});
rc.circle(cx,62,46,{...s,fill:'#140a10',fillStyle:'solid'});
rc.poly([[cx-26,54],[cx+26,54],[cx+20,30],[cx-20,30]],{...s,fill:plate,fillStyle:'solid'});
rc.circle(cx-11,62,9,{...s,stroke:trim,fill:'#ff6a44',fillStyle:'solid',strokeWidth:2});
rc.circle(cx+11,62,9,{...s,stroke:trim,fill:'#ff6a44',fillStyle:'solid',strokeWidth:2});
if(o.look.crown)rc.poly([[cx-24,30],[cx-16,8],[cx-4,24],[cx+4,4],[cx+16,24],[cx+24,30]],{...s,stroke:trim,fill:'#ff6a44',fillStyle:'hachure',hachureGap:3});
for(let i=0;i<3;i++)rc.curve([[cx-34+i*34,196],[cx-30+i*34,214],[cx-38+i*34,232]],{...s,strokeWidth:3.4,seed:sd+20+i});
const ar=pose.indexOf('atk')===0?1.15:.45;
rc.curve([[cx+38,116],[cx+74,110-Math.sin(ar)*30],[cx+104,120-Math.sin(ar)*46]],{...s,strokeWidth:sw*.85,seed:sd+30});
rc.circle(cx+112,116-Math.sin(ar)*48,20,{...s,stroke:trim,fill:'#1c0a10',fillStyle:'solid',strokeWidth:3});
rc.curve([[cx-38,116],[cx-72,124],[cx-96,144]],{...s,strokeWidth:sw*.85,seed:sd+31});
if(pose==='atk1')rc.arc(cx+50,130,180,180,-.7,.7,false,{...s,stroke:trim,strokeWidth:4,seed:sd+32});x.restore()}
function drawTitan(rc,x,o,pose,sd){const P=POSE[pose],cx=o.lw/2,sw=o.sw||6,base=o.look.base,ab=o.look.abyss;
const light=base==='eraser',sov=base==='sovereign';
const body=light?(ab?'#ffd6cc':'#fdfaf2'):(sov?'#140a10':'#0d0a12');
const band=light?(ab?'#5a0f16':'#2c2830'):(sov?'#5a1018':'#2a2030');
const line=sov?'#ff6a44':(ab?'#3a0d12':(light?'#16130f':'#0d0a12'));
const acc=sov?'#e0a422':(ab?'#ff6a44':(light?'#c8281a':'#e0a422'));
const s={stroke:line,strokeWidth:sw,roughness:1.9,bowing:2,seed:sd};
x.save();x.translate(P.lean*.5,P.bob*.5);x.shadowColor=ab||sov?'rgba(255,60,40,.55)':'rgba(224,164,34,.45)';x.shadowBlur=16;
rc.circle(cx,132,sov?248:216,{...s,stroke:acc,strokeWidth:3,roughness:2.8,seed:sd+1});x.shadowBlur=0;
for(let i=0;i<(sov?7:5);i++){const px=cx-84+i*28;rc.curve([[px,214],[px+(i%2?12:-12),238],[px+(i%2?-6:6),258]],{...s,strokeWidth:4.2,seed:sd+10+i})}
if(light){rc.rect(cx-58,96,116,116,{...s,fill:body,fillStyle:'solid'});rc.rect(cx-58,96,116,34,{...s,fill:band,fillStyle:'solid'});
rc.rect(cx-46,150,92,52,{...s,fill:'#f0ece0',fillStyle:'hachure',hachureGap:6});
rc.circle(cx-20,112,13,{...s,fill:'#c8281a',fillStyle:'solid',strokeWidth:2});rc.circle(cx+20,112,13,{...s,fill:'#c8281a',fillStyle:'solid',strokeWidth:2});
rc.circle(cx,66,52,{...s,fill:body,fillStyle:'solid'});
rc.circle(cx-11,62,7,{...s,fill:'#16130f',fillStyle:'solid',strokeWidth:1.4});rc.circle(cx+11,62,7,{...s,fill:'#16130f',fillStyle:'solid',strokeWidth:1.4});
rc.poly([[cx-26,44],[cx-18,20],[cx-6,38],[cx+6,18],[cx+18,38],[cx+26,44]],{...s,fill:band,fillStyle:'solid'})}
else{rc.poly(sov?[[cx-64,110],[cx+64,110],[cx+82,198],[cx+34,244],[cx-34,244],[cx-82,198]]:[[cx-40,92],[cx+40,92],[cx+62,168],[cx+30,228],[cx,246],[cx-30,228],[cx-62,168]],{...s,fill:body,fillStyle:'solid'});
for(let i=0;i<5;i++)rc.curve([[cx-56,120+i*24],[cx,132+i*24],[cx+56,120+i*24]],{...s,stroke:acc,strokeWidth:2.4,seed:sd+40+i});
rc.circle(cx,150,72,{...s,fill:'#07050a',fillStyle:'solid'});rc.circle(cx,150,52,{...s,stroke:acc,strokeWidth:3.2});
rc.poly([[cx-16,150],[cx,122],[cx+16,150],[cx,180]],{...s,stroke:'#c8281a',fill:'#c8281a',fillStyle:'solid',strokeWidth:2.2});
rc.circle(cx,64,sov?66:52,{...s,fill:body,fillStyle:'solid'});
rc.circle(cx-16,62,11,{...s,fill:'#ff3a24',fillStyle:'solid',strokeWidth:2});rc.circle(cx+16,62,11,{...s,fill:'#ff3a24',fillStyle:'solid',strokeWidth:2});
rc.poly([[cx-40,22],[cx-28,-8],[cx-12,14],[cx,-14],[cx+12,14],[cx+28,-8],[cx+40,22]],{...s,stroke:acc,fill:acc,fillStyle:'hachure',hachureGap:3});
if(sov){rc.poly([[cx-78,106],[cx-30,86],[cx-24,130],[cx-72,144]],{...s,fill:'#5a1018',fillStyle:'solid',strokeWidth:3.2});
rc.poly([[cx+30,86],[cx+78,106],[cx+72,144],[cx+24,130]],{...s,fill:'#5a1018',fillStyle:'solid',strokeWidth:3.2})}}
const ar=pose.indexOf('atk')===0?1.15:.4;
rc.curve([[cx+56,140],[cx+108,128-Math.sin(ar)*46],[cx+146,138-Math.sin(ar)*70]],{...s,strokeWidth:sw*.85,seed:sd+60});
rc.circle(cx+152,134-Math.sin(ar)*72,22,{...s,fill:band,fillStyle:'solid',strokeWidth:3});
rc.curve([[cx-56,140],[cx-108,150],[cx-146,172]],{...s,strokeWidth:sw*.85,seed:sd+61});
if(pose==='atk1')rc.arc(cx+56,150,240,240,-.9,.9,false,{...s,stroke:acc,strokeWidth:4.6,seed:sd+62});x.restore()}
function fighter(rc,x,o,pose,sd){const L=o.look||{};
if(L.base==='beast')return drawBeast(rc,x,o,pose,sd);
if(L.base==='king')return drawKing(rc,x,o,pose,sd);
if(L.base==='eraser'||L.base==='void'||L.base==='sovereign')return drawTitan(rc,x,o,pose,sd);
const P=POSE[pose],cx=o.lw/2,sw=o.sw||3.2,ab=L.abyss;
const col=ab?'#3a0d12':(o.color||'#16130f'),acc=ab?'#ff6a44':(o.acc||'#2c66c8');
const s={stroke:col,strokeWidth:sw,roughness:1.6,bowing:1.6,seed:sd},oF={...s,fill:ab?'#ffd6cc':'#fff8ec',fillStyle:'solid'};
const tall=L.base==='pret',headY=(tall?46:62)+P.bob,headX=cx+P.lean,hipY=tall?178:128,shY=(tall?70:88)+P.bob,bT=(tall?60:79)+P.bob;
x.save();if(o.glow){x.shadowColor=o.glow;x.shadowBlur=9}
if(L.rift){x.save();x.globalAlpha=.55;for(let i=0;i<3;i++)rc.curve([[cx-40+i*36,bT-10],[cx-30+i*36,bT+30],[cx-44+i*36,bT+64]],{...s,stroke:'#8f6ede',strokeWidth:2.6,seed:sd+90+i});x.restore()}
if(L.cloak||L.cape)rc.poly([[cx-2+P.lean,84],[cx-40,150],[cx-24,158],[cx-30,172],[cx+14,158]],{...s,fill:L.cloak?'#3a2f52':(ab?'#3a0d12':'#8d1a10'),fillStyle:'hachure',hachureGap:5});
if(L.phantom)rc.poly([[cx-24,bT-4],[cx+24,bT-4],[cx+34,hipY+34],[cx+10,hipY+18],[cx-10,hipY+30],[cx-34,hipY+22]],{...s,fill:ab?'#2a0a10':'#1b1420',fillStyle:'solid'});
if(L.ride){rc.line(cx-58,hipY+56,cx+44,hipY+48,{...s,stroke:'#8b5a2b',strokeWidth:12});
rc.rect(cx+40,hipY+40,20,22,{...s,fill:'#e0a422',fillStyle:'solid'});
rc.poly([[cx+58,hipY+40],[cx+96,hipY+32],[cx+100,hipY+54],[cx+58,hipY+62]],{...s,fill:'#16130f',fillStyle:'solid'})}
if(o.ghost||tall||L.phantom){rc.curve([[cx,hipY],[cx-9,hipY+22],[cx+7,hipY+38],[cx-12,hipY+54]],s);
rc.curve([[cx+7,hipY],[cx+2,hipY+18],[cx+14,hipY+32],[cx+4,hipY+48]],{...s,strokeWidth:sw*.7})}
else if(L.robe){rc.poly([[cx-2,bT+14],[cx-24,hipY+34],[cx+24,hipY+34]],{...s,fill:L.author?'#f0c860':(o.evolved?'#ffdd93':'#f5d98a'),fillStyle:'hachure',hachureGap:6});
rc.curve([[cx-8,hipY+34],[cx-12,hipY+46],[cx-4,hipY+52]],{...s,strokeWidth:sw*.7});rc.curve([[cx+8,hipY+34],[cx+12,hipY+46],[cx+4,hipY+52]],{...s,strokeWidth:sw*.7})}
else{limb(rc,cx,hipY,P.lL[0],P.lL[1],26,26,s);limb(rc,cx,hipY,P.lR[0],P.lR[1],26,26,s)}
rc.line(headX,bT,cx,hipY,s);
if(!o.ghost&&!L.robe&&!tall&&!L.phantom)rc.poly([[cx-13,bT+10],[cx+13,bT+10],[cx+17,bT+44],[cx-17,bT+44]],{stroke:col,strokeWidth:sw*.75,fill:acc,fillStyle:'hachure',hachureGap:4,seed:sd+1});
if(L.plate)rc.rect(cx-15,bT+12,30,26,{...s,fill:ab?'#5a1018':(L.gold?'#f0c860':'#b9c8d6'),fillStyle:'hachure',hachureGap:4});
const shX=cx+P.lean*.7;let aL=P.aL;
if(o.wp==='shield'||o.wp==='shield2')aL=[.55,.35];
if(o.wp==='club2')aL=[.9,.25];if(o.wp==='katana2')aL=[.7,.3];
if(o.wp==='beam2'&&pose.indexOf('atk')===0)aL=[1.3,.1];
if(o.wp==='ride')aL=pose.indexOf('atk')===0?[1.15,.2]:[.5,.3];
if(o.wp==='rift')aL=pose.indexOf('atk')===0?[1,.2]:[.45,.25];
if(o.wp==='quill')aL=[.8,.3];
const hL=limb(rc,shX,shY,aL[0],aL[1],22,20,s),hR=limb(rc,shX,shY,P.aR[0],P.aR[1],22,20,s);
if(o.evolved||L.author){const cc=L.author?'#e0a422':acc;
rc.curve([[headX-20,headY-14],[headX-11,headY-42],[headX-2,headY-24],[headX+7,headY-46],[headX+18,headY-14]],{...s,stroke:cc,strokeWidth:3.2,seed:sd+21})}
if(L.base==='skull'){rc.circle(headX,headY,46,L.gold?{...s,fill:'#f7e3a8',fillStyle:'solid'}:oF);
const ey=(L.redEyes||L.gold||ab)?'#c8281a':'#2c2440';
rc.circle(headX-9,headY-3,10,{...s,fill:ey,fillStyle:'solid',strokeWidth:1.5});rc.circle(headX+9,headY-3,10,{...s,fill:ey,fillStyle:'solid',strokeWidth:1.5});
rc.line(headX-9,headY+17,headX+9,headY+17,{...s,strokeWidth:2})}
else{const hd=tall?26:((o.evolved||L.author)?37:34);rc.circle(headX,headY,hd,oF);
if(L.phantom){rc.poly([[headX-22,headY-6],[headX+22,headY-6],[headX+16,headY-30],[headX-16,headY-30]],{...s,fill:'#1b1420',fillStyle:'solid'});
rc.circle(headX-7,headY,8,{...s,stroke:'#ff5a3c',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.4});rc.circle(headX+7,headY,8,{...s,stroke:'#ff5a3c',fill:'#ff5a3c',fillStyle:'solid',strokeWidth:1.4})}
else if(L.band){rc.rect(headX-hd/2,headY-6,hd,10,{...s,fill:'#2c2440',fillStyle:'solid',strokeWidth:1.5})}
else if(o.ghost){const ey=(L.redEyes||ab)?'#c8281a':'#2c2440';
rc.circle(headX-6,headY-2,7,{...s,fill:ey,fillStyle:'solid',strokeWidth:1.2});rc.circle(headX+6,headY-2,7,{...s,fill:ey,fillStyle:'solid',strokeWidth:1.2});
rc.curve([[headX-6,headY+8],[headX-2,headY+11],[headX+2,headY+7],[headX+6,headY+10]],{...s,strokeWidth:1.6})}
else{const ey=(o.evolved||L.author)?(L.author?'#a8760c':'#c8281a'):'#16130f';
rc.circle(headX-5,headY-2,3.6,{...s,fill:ey,fillStyle:'solid',strokeWidth:1});rc.circle(headX+6,headY-2,3.6,{...s,fill:ey,fillStyle:'solid',strokeWidth:1});
rc.line(headX-3,headY+8,headX+7,headY+7,{...s,strokeWidth:1.8})}}
if(L.chimera){const hx=headX+30,hy=headY+10;rc.circle(hx,hy,28,oF);
rc.circle(hx-5,hy-2,6,{...s,fill:'#8ad06a',fillStyle:'solid',strokeWidth:1.2});rc.circle(hx+6,hy-2,6,{...s,fill:'#8ad06a',fillStyle:'solid',strokeWidth:1.2});
rc.line(headX+14,headY+16,hx-10,hy+6,{...s,strokeWidth:sw*.8})}
if(o.hat==='band')rc.rect(headX-16,headY-16,32,8,{...s,fill:acc,fillStyle:'solid',strokeWidth:2});
if(o.hat==='talisman')rc.rect(headX-7,headY-26,14,20,{...s,stroke:'#8d1a10',fill:'#c8281a',fillStyle:'solid',strokeWidth:2});
if(o.hat==='hat'){rc.poly([[headX-27,headY-10],[headX+27,headY-10],[headX,headY-36]],{...s,fill:'#f0e2b6',fillStyle:'hachure',hachureGap:4});rc.line(headX-29,headY-9,headX+29,headY-9,{...s,strokeWidth:3.4})}
if(L.base==='witch')rc.poly([[headX-20,headY-12],[headX+20,headY-12],[headX+5,headY-48]],{...s,fill:'#b39ddb',fillStyle:'hachure',hachureGap:4});
if(L.crown)rc.poly([[headX-16,headY-16],[headX-16,headY-32],[headX-8,headY-21],[headX,headY-36],[headX+8,headY-21],[headX+16,headY-32],[headX+16,headY-16]],{...s,stroke:ab?'#ff6a44':'#8d1a10',fill:ab?'#ff3a24':'#c8281a',fillStyle:'hachure',hachureGap:3});
if(L.author)rc.poly([[headX-18,headY-18],[headX-10,headY-40],[headX,headY-24],[headX+10,headY-40],[headX+18,headY-18]],{...s,stroke:'#a8760c',fill:'#e0a422',fillStyle:'hachure',hachureGap:3});
if(o.scarf)rc.curve([[headX-8,headY+16],[headX-24,headY+22],[headX-36,headY+14]],{...s,stroke:L.rift?'#8f6ede':'#c8281a',strokeWidth:2.8});
if(o.evolved||L.author){const cc=L.author?'#e0a422':acc;
rc.poly([[shX-21,shY-4],[shX-7,shY-11],[shX-5,shY+7],[shX-19,shY+9]],{...s,fill:cc,fillStyle:'solid',strokeWidth:2.4});
rc.poly([[shX+7,shY-11],[shX+21,shY-4],[shX+19,shY+9],[shX+5,shY+7]],{...s,fill:cc,fillStyle:'solid',strokeWidth:2.4})}
x.save();x.translate(hR[0],hR[1]);x.rotate(P.w);const w={...s,seed:sd+3};
switch(o.wp){
case'club':rc.poly([[0,-4],[40,-9],[48,0],[40,9],[0,4]],{...w,fill:acc,fillStyle:'hachure',hachureGap:3});break;
case'club2':rc.poly([[0,-5],[42,-11],[52,0],[42,11],[0,5]],{...w,fill:acc,fillStyle:'hachure',hachureGap:3});break;
case'cannon':rc.poly([[0,-9],[46,-13],[54,-6],[54,6],[46,13],[0,9]],{...w,fill:'#2f2a24',fillStyle:'hachure',hachureGap:4});rc.circle(56,0,20,{...w,stroke:acc,strokeWidth:3.4});break;
case'bow':rc.arc(6,0,52,52,-1.15,1.15,false,{...w,stroke:acc,strokeWidth:3.4});rc.line(16,-24,16,24,{...w,strokeWidth:1.6});
if(pose.indexOf('atk')===0)rc.line(-6,0,32,0,{...w,strokeWidth:2.4});break;
case'ride':rc.line(-6,4,30,-14,{...w,stroke:'#8b5a2b',strokeWidth:6});rc.poly([[38,-22],[58,-30],[60,-12],[38,-6]],{...w,fill:'#16130f',fillStyle:'solid'});break;
case'rift':rc.line(0,0,52,-6,{...w,strokeWidth:5});rc.line(8,-7,8,7,{...w,stroke:acc,strokeWidth:3});
rc.curve([[16,-8],[32,-16],[48,-10],[58,-20]],{...w,stroke:'#c6b0f4',strokeWidth:2.6,seed:sd+85});break;
case'quill':rc.line(0,6,44,-30,{...w,stroke:'#2c2830',strokeWidth:7});rc.poly([[44,-30],[62,-46],[56,-24]],{...w,fill:'#e0a422',fillStyle:'solid',strokeWidth:2});break;
case'sword':rc.line(0,0,34,0,{...w,strokeWidth:4});rc.line(6,-5,6,5,{...w,stroke:acc,strokeWidth:2.4});break;
case'sword2':rc.line(0,0,42,0,{...w,strokeWidth:4.6});rc.line(6,-6,6,6,{...w,stroke:acc,strokeWidth:2.8});break;
case'katana':rc.curve([[0,0],[26,-3],[50,-8]],{...w,strokeWidth:3.8});rc.line(5,-6,5,6,{...w,stroke:acc,strokeWidth:2.6});break;
case'katana2':rc.curve([[0,0],[30,-4],[58,-11]],{...w,strokeWidth:4.4});rc.line(6,-7,6,7,{...w,stroke:acc,strokeWidth:3});break;
case'fists':rc.circle(0,0,15,{...w,fill:'#fff8ec',fillStyle:'solid',strokeWidth:4});break;
case'scythe':rc.line(-14,8,74,-20,{...w,stroke:ab?'#ff6a44':'#4a3b6f',strokeWidth:4});rc.arc(74,-6,56,56,-2.4,-.4,false,{...w,strokeWidth:5});break;
case'beam':rc.circle(6,0,10,{...w,stroke:'#e0a422',strokeWidth:2.6});break;
case'beam2':rc.circle(6,0,16,{...w,stroke:'#ffd76a',strokeWidth:3.4});break}
x.restore();
if(o.wp==='shield'||o.wp==='shield2'){const sx=hL[0],sy=hL[1];
if(o.wp==='shield2'){rc.rect(sx-12,sy-34,34,62,{...s,fill:'#2c3550',fillStyle:'hachure',hachureGap:4,seed:sd+6});rc.rect(sx-2,sy-28,32,56,{...s,fill:'#fff8ec',fillStyle:'solid',seed:sd+5})}
else rc.rect(sx-4,sy-27,30,54,{...s,fill:'#fff8ec',fillStyle:'solid',seed:sd+5})}
if(o.wp==='club2'){x.save();x.translate(hL[0],hL[1]);x.rotate(P.w+.5);rc.poly([[0,-4],[34,-8],[42,0],[34,8],[0,4]],{...s,fill:acc,fillStyle:'hachure',hachureGap:3,seed:sd+7});x.restore()}
if(o.wp==='katana2'){x.save();x.translate(hL[0],hL[1]);x.rotate(P.w+.9);rc.curve([[0,0],[18,-2],[32,-6]],{...s,strokeWidth:3.2,seed:sd+8});x.restore()}
if(o.wp==='fists')rc.circle(hL[0],hL[1],15,{...s,fill:'#fff8ec',fillStyle:'solid',strokeWidth:4});
if(P.arc)rc.arc(cx+16,95,110,110,-.7,.75,false,{...s,strokeWidth:2.2,stroke:o.heavy?'#c8281a':col});
x.restore()}
function bake(key,o){const lw=o.lw||200,lh=o.lh||200,res=o.res||1.5,fr={};let i=0;
for(const p of ['idle','walk0','walk1','atk0','atk1']){const c=document.createElement('canvas');c.width=lw*res;c.height=lh*res;
const x=c.getContext('2d');x.scale(res,res);
try{fighter(RC(c),x,{...o,lw,lh},p,11+i*7)}catch(e){errBar('วาด '+key+'/'+p+' → '+(e&&e.message||e))}
fr[p]=c;i++}SPR[key]={fr,lw,lh}}
function tint(src,col){const k=src.__id||(src.__id='t'+Math.random().toString(36).slice(2)),ck=k+col;
if(tints.has(ck))return tints.get(ck);const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
const x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);tints.set(ck,c);return c}
function port(key,size,sil){const c=document.createElement('canvas');c.width=size*2;c.height=size*2;c.style.width=size+'px';c.style.height=size+'px';
const x=c.getContext('2d'),s=SPR[key];if(!s)return c;const f=s.fr.idle,k=(size*2-10)/Math.max(s.lw,s.lh),w=s.lw*k,h=s.lh*k;
x.drawImage(sil?tint(f,'#16130f'):f,(size*2-w)/2,(size*2-h)/2,w,h);return c}
const SCN={};
function bk(n,w,h,fn,res){res=res||1.5;const c=document.createElement('canvas');c.width=w*res;c.height=h*res;
const x=c.getContext('2d');x.scale(res,res);fn(RC(c),x);SCN[n]={c,w,h}}
function fort(rc,x,duel){const o={stroke:'#16130f',strokeWidth:3.5,roughness:1.8,bowing:2,seed:21};
rc.rect(30,170,220,110,{...o,fill:'#fdf6e3',fillStyle:'hachure',hachureGap:7});
for(let i=0;i<5;i++)rc.rect(34+i*44,150,28,24,{...o,fill:'#fdf6e3',fillStyle:'solid'});
rc.rect(85,80,110,95,{...o,fill:'#fdf6e3',fillStyle:'hachure',hachureGap:8});
rc.poly([[70,85],[210,85],[140,38]],{...o,fill:'#c8281a',fillStyle:'hachure',hachureGap:4});
rc.arc(140,280,70,92,Math.PI,Math.PI*2,true,{...o,fill:'#3a2c22',fillStyle:'solid'});
rc.line(215,28,215,95,{...o,strokeWidth:3});rc.poly([[215,30],[270,44],[215,60]],{...o,fill:duel?'#6b4bb8':'#d8503a',fillStyle:'solid'})}
function tower(rc,x,mode){const ab=mode==='abyss',rf=mode==='rift';
const o={stroke:ab?'#8d1a10':(rf?'#4c3195':'#6a5a8f'),strokeWidth:3.5,roughness:1.8,bowing:2,seed:33};
x.shadowColor=ab?'rgba(255,60,40,.6)':'rgba(107,75,184,.6)';x.shadowBlur=10;
const roof=ab?'#5a1018':(rf?'#4c3195':'#6b4bb8'),wall=ab?'#2a1420':'#efeaf6';
rc.rect(50,200,180,80,{...o,fill:wall,fillStyle:'hachure',hachureGap:7});
rc.poly([[30,205],[250,205],[225,172],[55,172]],{...o,fill:roof,fillStyle:'hachure',hachureGap:5});
rc.rect(75,120,130,55,{...o,fill:wall,fillStyle:'hachure',hachureGap:8});
rc.poly([[52,125],[228,125],[205,95],[75,95]],{...o,fill:roof,fillStyle:'hachure',hachureGap:5});
rc.rect(100,52,80,46,{...o,fill:wall,fillStyle:'hachure',hachureGap:8});
rc.poly([[80,57],[200,57],[140,22]],{...o,fill:roof,fillStyle:'hachure',hachureGap:4});
rc.circle(140,150,40,{...o,fill:ab?'#140a10':'#fdfaf2',fillStyle:'solid'});
const eye=ab?'#ff6a44':'#2c2440';rc.circle(132,146,8,{...o,fill:eye,fillStyle:'solid',strokeWidth:1.4});rc.circle(148,146,8,{...o,fill:eye,fillStyle:'solid',strokeWidth:1.4});
x.shadowBlur=0}
function buildScenery(){
bk('fort',280,300,(r,c)=>fort(r,c,false));bk('fortD',280,300,(r,c)=>fort(r,c,true));
bk('tower',280,300,(r,c)=>tower(r,c,''));bk('towerR',280,300,(r,c)=>tower(r,c,'rift'));bk('towerA',280,300,(r,c)=>tower(r,c,'abyss'));
bk('cracks',200,200,r=>{const o={stroke:'rgba(22,19,15,.6)',strokeWidth:2.6,roughness:2.4,seed:5};
r.curve([[30,20],[60,70],[45,120],[80,170]],o);r.curve([[120,10],[100,60],[140,110],[120,180]],o)});
bk('bar',240,26,r=>r.rect(2,2,236,22,{stroke:'#16130f',strokeWidth:2.6,roughness:1.6,seed:9}));
bk('cloud',220,90,r=>{const o={stroke:'rgba(127,182,217,.75)',strokeWidth:2.4,roughness:2,seed:14,fill:'#fff',fillStyle:'solid'};
r.ellipse(70,55,110,44,o);r.ellipse(130,45,100,50,o);r.ellipse(165,60,80,34,o)});
bk('sun',150,150,r=>{const o={stroke:'rgba(224,164,34,.6)',strokeWidth:2.6,roughness:2,seed:27};
r.circle(75,75,54,{...o,fill:'rgba(255,221,147,.5)',fillStyle:'solid'});
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;r.line(75+Math.cos(a)*36,75+Math.sin(a)*36,75+Math.cos(a)*62,75+Math.sin(a)*62,o)}});
bk('hills',1280,240,r=>{r.ellipse(230,260,560,200,{stroke:'#6f9e57',strokeWidth:3,fill:'#b7dd9a',fillStyle:'hachure',hachureGap:9,roughness:2.4,seed:61});
r.ellipse(700,270,760,180,{stroke:'#7fae67',strokeWidth:2.6,fill:'#cfe8b4',fillStyle:'hachure',hachureGap:10,roughness:2.4,seed:62})},1);
bk('hillsA',1280,240,r=>{r.ellipse(230,260,560,200,{stroke:'#5a1018',strokeWidth:3,fill:'#2a1420',fillStyle:'hachure',hachureGap:9,roughness:2.6,seed:61});
r.ellipse(700,270,760,180,{stroke:'#8d1a10',strokeWidth:2.6,fill:'#1c0a10',fillStyle:'hachure',hachureGap:10,roughness:2.6,seed:62})},1);
bk('ground',1280,230,r=>{const G={stroke:'#5aa45a',strokeWidth:2.4,roughness:2.2,seed:41};
r.line(0,208,1280,208,{stroke:'#4a3b2a',strokeWidth:3.2,roughness:2,seed:40});
for(let i=0;i<26;i++){const x=30+i*50;r.line(x,208,x-4,196,G);r.line(x,208,x+5,197,G)}
const T={stroke:'#c8281a',strokeWidth:4,roughness:1.8,seed:44};r.line(90,208,90,120,T);r.line(160,208,160,120,T);
r.line(74,132,176,132,{...T,strokeWidth:3.4});r.curve([[70,116],[125,108],[180,116]],{...T,strokeWidth:5});
r.curve([[300,208],[306,150],[296,112]],{stroke:'#8b5a2b',strokeWidth:5,roughness:2,seed:45});
const P={stroke:'#e88aa8',strokeWidth:2.4,fill:'#ffc2d6',fillStyle:'hachure',hachureGap:5,roughness:2.4,seed:46};
r.ellipse(300,92,120,66,P);r.ellipse(256,116,80,50,P);
const V={stroke:'#6a5a8f',strokeWidth:2.6,roughness:2.2,seed:48,fill:'#ddd6ee',fillStyle:'hachure',hachureGap:6};
r.rect(960,150,40,58,V);r.rect(1040,165,34,43,V);r.rect(1130,158,38,50,V)},1);
bk('groundA',1280,230,r=>{const o={stroke:'#8d1a10',strokeWidth:2.6,roughness:2.6,seed:81};
r.line(0,208,1280,208,{stroke:'#ff6a44',strokeWidth:3,roughness:2.4,seed:80});
for(let i=0;i<30;i++){const x=20+i*43;r.curve([[x,208],[x+6,190],[x-4,174]],{...o,strokeWidth:2.2,seed:82+i})}
for(let i=0;i<7;i++){const x=110+i*170;r.poly([[x,208],[x+16,168],[x+30,208]],{...o,fill:'#1c0a10',fillStyle:'solid',strokeWidth:2.6,seed:120+i})}},1);
bk('wave',1400,180,r=>{const rr=sr(77),p=[[0,180]];for(let x=0;x<=1400;x+=70)p.push([x,30+rr()*60]);p.push([1400,180]);
r.poly(p,{stroke:'#16130f',strokeWidth:4,fill:'#16130f',fillStyle:'solid',roughness:2.4,seed:77});
r.curve([[0,50],[300,30],[700,55],[1100,28],[1400,50]],{stroke:'#c8281a',strokeWidth:4,roughness:2.4,seed:79})},1);
bk('brush',260,160,r=>{const o={stroke:'#16130f',strokeWidth:4,roughness:1.8,seed:83};
r.line(200,30,110,90,{...o,stroke:'#8b5a2b',strokeWidth:12});r.rect(96,74,34,34,{...o,fill:'#e0a422',fillStyle:'solid'});
r.poly([[100,80],[60,96],[18,128],[44,132],[96,110]],{...o,fill:'#16130f',fillStyle:'solid'})});
bk('beam',700,70,r=>{const rr=sr(91),p=[[0,35]];
for(let x=0;x<=700;x+=50){const t=x/700;p.push([x,35-(4+t*24)*(.7+rr()*.6)])}
for(let x=700;x>=0;x-=50){const t=x/700;p.push([x,35+(4+t*24)*(.7+rr()*.6)])}
r.poly(p,{stroke:'#16130f',strokeWidth:3,fill:'#16130f',fillStyle:'solid',roughness:2,seed:91});
r.line(0,35,700,35,{stroke:'#c8281a',strokeWidth:5,roughness:2.4,seed:92})},1);
bk('ring',140,140,r=>{const o={stroke:'#16130f',strokeWidth:3,roughness:2,seed:95};r.circle(70,70,112,o);r.circle(70,70,88,{...o,strokeWidth:1.8});
for(let i=0;i<8;i++){const a=i/8*Math.PI*2;r.line(70+Math.cos(a)*46,70+Math.sin(a)*46,70+Math.cos(a)*58,70+Math.sin(a)*58,{...o,stroke:i%3===0?'#c8281a':'#e0a422',strokeWidth:3.4})}});
bk('aura',200,200,(r,c)=>{const g=c.createRadialGradient(100,100,10,100,100,98);
g.addColorStop(0,'rgba(200,40,26,.3)');g.addColorStop(.6,'rgba(107,75,184,.15)');g.addColorStop(1,'rgba(107,75,184,0)');c.fillStyle=g;c.fillRect(0,0,200,200)},1);
bk('auraA',200,200,(r,c)=>{const g=c.createRadialGradient(100,100,10,100,100,98);
g.addColorStop(0,'rgba(255,60,40,.38)');g.addColorStop(.6,'rgba(141,26,16,.2)');g.addColorStop(1,'rgba(141,26,16,0)');c.fillStyle=g;c.fillRect(0,0,200,200)},1);
bk('slam',160,60,r=>{r.ellipse(80,30,140,44,{stroke:'#16130f',strokeWidth:4,roughness:2.6,seed:97});
r.ellipse(80,30,100,28,{stroke:'#c8281a',strokeWidth:2.6,roughness:2.6,seed:98})},1);
const cols={ink:'#16130f',ghost:'#6b4bb8',red:'#8d1a10',gold:'#e0a422',ice:'#5ec8e8',white:'#fdfaf2',abyss:'#ff6a44',psn:'#8ad06a'};
for(const cn of Object.keys(cols))for(let v=0;v<4;v++)bk('sp_'+cn+v,48,48,r=>{const rr=sr(100+v*13),p=[];
for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rad=8+rr()*13;p.push([24+Math.cos(a)*rad,24+Math.sin(a)*rad])}
r.poly(p,{stroke:cols[cn],strokeWidth:2,fill:cols[cn],fillStyle:'solid',roughness:2.6,seed:100+v})},1);
bk('pot',180,180,(r,c)=>{const o={stroke:'#16130f',strokeWidth:3.6,roughness:1.8,seed:120};
r.poly([[70,30],[110,30],[104,58],[130,80],[136,130],[120,158],[60,158],[44,130],[50,80],[76,58]],{...o,fill:'#fdf6e3',fillStyle:'solid'});
r.rect(72,16,36,18,{...o,fill:'#6b4bb8',fillStyle:'hachure',hachureGap:3});r.circle(90,120,26,{...o,fill:'#16130f',fillStyle:'hachure',hachureGap:3});
c.font='800 20px '+F;c.fillStyle='#c8281a';c.textAlign='center';c.fillText('กาชา',90,146)})}
function bottleArt(lv,size){const c=document.createElement('canvas');c.width=size*2;c.height=size*2;c.style.width=size+'px';c.style.height=size+'px';
const x=c.getContext('2d');x.scale(2,2);x.scale(size/200,size/200);const rc=RC(c);
const o={stroke:'#16130f',strokeWidth:3.6,roughness:1.7,bowing:1.6,seed:131};
const body=[[78,64],[122,64],[116,90],[146,112],[152,182],[130,206],[70,206],[48,182],[54,112],[84,90]];
const t=cl(lv/8,0,1),top=206-110*t,hot=lv>=4;
x.save();x.beginPath();body.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip();
const g=x.createLinearGradient(0,top,0,206);
if(hot){g.addColorStop(0,'#e0a422');g.addColorStop(.5,'#8d1a10');g.addColorStop(1,'#16130f')}else{g.addColorStop(0,'#6a5a9f');g.addColorStop(1,'#16130f')}
x.fillStyle=g;x.fillRect(40,top,120,210-top);x.restore();rc.poly(body,o);
rc.rect(80,34,40,30,{...o,fill:hot?'#c8281a':'#2c66c8',fillStyle:'hachure',hachureGap:3});
x.font='800 26px '+F;x.fillStyle='#ffe6b4';x.textAlign='center';x.fillText('Lv.'+lv,100,188);return c}
function bakeAll(){const t=[];
C.UNITS.forEach(u=>{t.push(()=>bake(u.key,{lw:200,lh:200,sw:u.sw,color:'#16130f',acc:u.acc,wp:u.wp,hat:u.hat,scarf:u.scarf,look:u.look||{robe:u.robe},heavy:u.star>=3}));
if(u.ev)t.push(()=>{const d=resolve(u.id,true);bake(d.key,{lw:200,lh:200,sw:d.sw,color:'#16130f',acc:d.acc,wp:d.wp,hat:d.hat,scarf:d.scarf,look:d.look,evolved:true,heavy:true})})});
Object.values(C.FOES).forEach(e=>{const L=e.look;t.push(()=>bake(e.key,{lw:200,lh:L.base==='pret'?280:200,sw:e.sw,
color:L.gold?'#a8760c':(L.abyss?'#3a0d12':'#5c4a8f'),acc:L.abyss?'#ff6a44':(L.gold?'#e0a422':(L.base==='skull'?'#8fa3b5':'#8a5fd0')),
glow:L.abyss?'rgba(255,106,68,.7)':'rgba(107,75,184,.7)',ghost:true,wp:L.wp||'none',look:L}))});
Object.values(C.BOSSES).forEach(b=>{const L=b.look,big=L.base==='eraser'||L.base==='void'||L.base==='sovereign';
t.push(()=>bake(b.key,{lw:big?280:240,lh:big?280:(L.base==='pret'?300:220),res:2,sw:b.sw,
color:L.abyss?'#3a0d12':'#4d3f78',acc:b.acc||'#8a5fd0',glow:L.abyss?'rgba(255,60,40,.7)':'rgba(107,75,184,.8)',
ghost:false,wp:L.scythe?'scythe':'none',look:L,heavy:true}))});return t}

let screen='menu',B=null,wiping=false,campTab='up',bookTab='P',sweepT=null;
let cv,cx,VW=0,VH=0,SC=1,GY=0,DPR=1;const modals=[];
function toast(m,k){const e=document.createElement('div');e.className='tst'+(k?' '+k:'');e.textContent=m;
$('toast').appendChild(e);setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),320)},2600);
while($('toast').children.length>4)$('toast').firstChild.remove()}
function modal(html,opt){opt=opt||{};const sc=document.createElement('div');sc.className='msc';
const p=document.createElement('div');p.className='mp';
p.innerHTML=(opt.fixed?'':'<button class="btn b-sm mx">'+ic('x',15)+'</button>')+html;
sc.appendChild(p);$('modal').appendChild(sc);$('modal').classList.add('on');
const en={sc,p,fixed:!!opt.fixed};modals.push(en);
const close=()=>{const i=modals.indexOf(en);if(i<0)return;modals.splice(i,1);sc.remove();
if(!modals.length)$('modal').classList.remove('on');if(opt.onClose)opt.onClose()};en.close=close;
if(!en.fixed){p.querySelector('.mx').addEventListener('click',()=>{AU.play('click');close()});
sc.addEventListener('pointerdown',e=>{if(e.target===sc)close()})}
if(opt.mount)safe('modal',()=>opt.mount(p,close));return en}
function closeTop(){const m=modals[modals.length-1];if(m&&!m.fixed)m.close()}
const SCREENS={menu:rMenu,stages:rStages,deck:rDeck,camp:rCamp,book:rBook};
function refreshScreen(){safe('screen',()=>{if(SCREENS[screen])SCREENS[screen]()})}
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.remove('on'));
const el=$('s-'+id);if(el)el.classList.add('on');screen=id;
safe('screen:'+id,()=>{if(SCREENS[id])SCREENS[id]()});
['spd','pause','auto'].forEach(k=>$(k).classList.toggle('hide',id!=='battle'));
if(id==='battle'){paintAuto();buildAutoStrip()}else removeAutoStrip();
safe('music',musicState)}
function nav(id){if(wiping)return;wiping=true;AU.play('click');$('wipe').classList.add('on');
setTimeout(()=>{show(id);setTimeout(()=>{$('wipe').classList.remove('on');wiping=false},80)},300)}
function musicState(){if(AU.mute)return;
if(screen==='battle'&&B&&!B.ended&&!B.paused)AU.startMusic(B.stage&&B.stage.abyss?'abyss':'battle');
else if(screen==='battle')AU.stopMusic();else AU.startMusic('menu')}
function applyArt(id,ann){if(!C.ARTS.some(a=>a.id===id))id='blend';S.set.art=id;save();document.body.dataset.art=id;
$('artTag').textContent=C.ARTS.find(x=>x.id===id).t;
document.querySelectorAll('#artSeg .btn').forEach(b=>b.classList.toggle('on',b.dataset.art===id));
if(ann){toast('โทนภาพ: '+C.ARTS.find(x=>x.id===id).n);AU.play('click')}}
function paintMute(){const b=$('mute');b.classList.toggle('off',S.set.mute);
$('muteIcon').setAttribute('href',S.set.mute?'#i-mute':'#i-sound')}
function upUnit(id){const u=S.units[id];if(!u||!u.unlocked||u.lv>=C.MAXLV)return;const c=C.UPSOUL(u.lv);
if(S.souls<c){toast('แต้มวิญญาณไม่พอ! ไปชนะด่านหรือกวาดล้างเพิ่ม','warn');AU.play('error');return}
S.souls-=c;u.lv++;save();AU.play('upgrade');checkTitles();badges();
if(u.lv===C.EVOLV&&U(id).ev)toast(U(id).n+' ถึง Lv.10 — วิวัฒนาการได้แล้ว!','good');else toast(U(id).n+' → Lv.'+u.lv,'good');rCamp()}
function bottleUp(){if(!S.cleared[3]){toast('ผ่านด่าน 3 ก่อน ถึงจะอัปขวดหมึกถาวรได้','warn');AU.play('error');return}
if(S.bottle>=8){toast('ขวดหมึก MAX แล้ว','warn');return}const c=C.BOTCOST(S.bottle);
if(S.souls<c){toast('แต้มวิญญาณไม่พอ (ต้องการ '+fmt(c)+')','warn');AU.play('error');return}
S.souls-=c;S.bottle++;save();AU.play(S.bottle>=4?'boost':'upgrade');toast('ขวดหมึก → Lv.'+S.bottle,'good');rCamp()}
function rollGacha(n){const cost=n===5?C.GA.cost5:C.GA.cost*n;
if(S.souls<cost){toast('แต้มวิญญาณไม่พอ (ต้องการ '+cost+')','warn');AU.play('error');return null}
S.souls-=cost;const res=[];
for(let i=0;i<n;i++){let got,guar=false;const locked=C.UNITS.filter(u=>u.id>=4&&!S.units[u.id].unlocked);
if(locked.length&&S.stats.pity>=C.GA.pity-1){got=pick(locked);guar=true}
else{const pool=[];Object.entries(C.GA.w).forEach(([id,w])=>{for(let k=0;k<w;k++)pool.push(+id)});got=U(pick(pool))}
const isNew=!S.units[got.id].unlocked;
if(isNew){S.units[got.id].unlocked=true;S.stats.pity=0}else{S.stats.pity=Math.min(C.GA.pity-1,S.stats.pity+1);S.souls+=C.GA.refund}
S.stats.rolls++;res.push({id:got.id,isNew,refund:isNew?0:C.GA.refund,guar})}
save();checkTitles();badges();return res}
function doGacha(n){const res=rollGacha(n);if(!res)return;AU.play('gacha');
const feat=res.slice().sort((a,b)=>U(b.id).star-U(a.id).star||b.id-a.id)[0];
let h='<h3>ผลจากหม้อกาชา</h3><div class="gres">';
res.forEach((r,i)=>{const u=U(r.id),f=(r===feat);
h+='<div class="gc'+(f?' feat':'')+'" style="animation-delay:'+(i*.09)+'s">'+(f?'<span class="ft">ตัวเด่น</span>':'')+
'<div data-p="'+i+'"></div><div style="font-size:.76rem;line-height:1.2;font-weight:700;text-align:center">'+esc(u.n)+'</div>'+
'<div class="stars">'+'★'.repeat(u.star)+'</div>'+
(r.isNew?'<div class="new">'+(r.guar?'การันตี! ใหม่!':'ใหม่!')+'</div>':'<div class="dupe">ซ้ำ +'+r.refund+'</div>')+'</div>'});
h+='</div><div class="ovb"><button class="btn b-red" data-ok>เยี่ยม!</button></div>';
modal(h,{mount:(p,close)=>{res.forEach((r,i)=>{const el=p.querySelector('[data-p="'+i+'"]');if(el)el.appendChild(port(U(r.id).key,78))});
p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');close();rCamp()});AU.play(res.some(r=>r.isNew)?'unlock':'coin')}})}
function ensureSprite(d,evolved){if(!d||SPR[d.key])return;
bake(d.key,{lw:200,lh:200,sw:d.sw,color:'#16130f',acc:d.acc,wp:d.wp,hat:d.hat,scarf:d.scarf,look:d.look||{},evolved:!!evolved,heavy:true})}
function doEvolve(id){const b=U(id),st=S.units[id];if(!b||!b.ev)return;
if(!st.unlocked){toast('ต้องปลดล็อกยูนิตนี้ก่อน','warn');return}
if(st.evolved){toast('เป็นร่างหมึกคลั่งแล้ว','warn');return}
if(st.lv<C.EVOLV){toast('ต้องอัปถึง Lv.'+C.EVOLV+' ก่อน (ตอนนี้ Lv.'+st.lv+')','warn');AU.play('error');return}
if(S.souls<b.ev.cost){toast('แต้มวิญญาณไม่พอ (ต้องการ '+fmt(b.ev.cost)+')','warn');AU.play('error');return}
const ed=resolve(id,true);S.souls-=b.ev.cost;st.evolved=true;dcache.delete(id+'e');ensureSprite(ed,true);
save();checkTitles();badges();AU.play('evolve');
modal('<h3>วิวัฒนาการสำเร็จ!</h3><div class="detail"><div data-p></div>'+
'<div style="font-weight:800;font-size:1.08rem;color:var(--red2)">'+esc(ed.n)+'</div><div class="desc">'+esc(b.ev.d)+'</div>'+
'<div class="pro">จุดเด่นใหม่: '+esc(b.ev.pro)+'</div><div class="con">แลกมาด้วย: '+esc(b.ev.con)+'</div>'+
'<div class="dstat"><span>HP '+b.hp+' → <b>'+ed.hp+'</b></span><span>ATK '+b.atk+' → <b>'+ed.atk+'</b></span></div>'+
'<div class="chip c-ink">ใช้ร่างนี้ทันทีทุกโหมด</div></div><div class="ovb"><button class="btn b-red" data-ok>เยี่ยม!</button></div>',
{mount:(p,close)=>{p.querySelector('[data-p]').appendChild(port(ed.key,142));
p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');close();refreshScreen()})}})}
function rMenu(){$('pName').textContent=S.name;$('pTitle').textContent=TTL(S.title).n;$('pSouls').textContent=fmt(S.souls);
$('pBot').textContent='Lv.'+S.bottle;$('pCut').textContent=cutN()+'/'+C.CUTS.length;$('ver').textContent='v'+APP_VERSION;
const gd=!!S.gift;$('bGift').style.filter=gd?'saturate(.7)':'';
$('giftTxt').textContent=gd?('ของขวัญเบต้า: '+GIFT(S.gift).n):'เลือกของขวัญขอบคุณผู้ร่วมเทส';
const av=$('av');av.innerHTML='';const fe=S.deck.find(i=>S.units[i].evolved);const key=fe?aDef(fe).key:'shield';
if(SPR[key])av.appendChild(port(key,56));
const tm=$('pTeam');tm.innerHTML='';S.deck.forEach(i=>{const k=aDef(i).key;if(SPR[k])tm.appendChild(port(k,30))});
document.querySelectorAll('#artSeg .btn').forEach(b=>b.classList.toggle('on',b.dataset.art===S.set.art));badges();
const fl=$('figL'),fr=$('figR');[fl,fr].forEach(c=>c.getContext('2d').clearRect(0,0,c.width,c.height));
if(SPR[key])fl.getContext('2d').drawImage(SPR[key].fr.walk0,0,0,120,120);
if(SPR.leviathan){const x=fr.getContext('2d');x.save();x.translate(120,0);x.scale(-1,1);x.drawImage(SPR.leviathan.fr.walk0,0,0,120,120);x.restore()}}
function rStages(){swReset();$('stSouls').textContent=fmt(S.souls);$('stBot').textContent='Lv.'+S.bottle;
const left=swLeft();$('swLeft').textContent=left+'/'+C.SWEEP;const list=$('stageList');list.innerHTML='';
[{t:'ภาคมนุษย์ • ด่าน 1–10',s:'พื้นฐานสงครามหมึก',a:1,b:10},
{t:'บทที่ 1: มิติรอยแยกหมึก • ด่าน 11–20',s:'ศัตรูระดับพระเจ้า',a:11,b:20},
{t:'บทที่ 2: ทะเลหมึกคลั่ง • ด่าน 21–30',s:'ยากกว่าบทแรก 2.5–4 เท่า',a:21,b:30,abyss:true}].forEach(z=>{
const h=document.createElement('div');h.className='zone'+(z.abyss?' abyss':'');
h.innerHTML='<span class="zn">'+z.t+'</span><span class="ln"></span><span class="zt">'+z.s+'</span>';list.appendChild(h);
const g=document.createElement('div');g.className='sgrid';
C.STAGES.filter(s=>s.n>=z.a&&s.n<=z.b).forEach(st=>{
const open=st.n===1||!!S.cleared[st.n-1],done=!!S.cleared[st.n];
const bn=st.boss.map(k=>S.seen[k]?C.BOSSES[k].n:'???').join(' + ');
const c=document.createElement('div');c.className='st'+(open?'':' lock')+(done?' done':'')+(st.abyss?' abyss':(st.rift?' rift':''));
let ft='<span class="sk">'+'☠'.repeat(Math.min(5,Math.ceil(st.n/6)))+'</span>'+
'<span class="chip c-gold" style="font-size:.68rem">'+ic('soul',12)+' +'+C.SOUL.win(st.n)+(done?'':' x2')+'</span>'+
'<span class="chip '+(done?'c-teal':open?'c-red':'c-gray')+'" style="font-size:.68rem">'+(done?'ผ่านแล้ว':open?'พร้อมลุย':'ล็อก')+'</span>';
if(done)ft+='<button class="btn b-teal sw" data-sw="'+st.n+'" '+(left<=0?'disabled':'')+'>'+ic('broom',12)+' กวาดล้าง</button>';
else if(st.cut)ft+='<span class="chip c-violet" style="font-size:.64rem;padding:1px 6px">คัทซีน</span>';
c.innerHTML='<div class="row"><div class="no">'+st.n+'</div><div class="tx"><div class="nm">'+esc(st.name)+'</div><div class="sub">'+esc(st.sub)+'</div></div></div>'+
'<div class="bs">'+(st.boss.length?('บอส: '+esc(bn)):'ไม่มีบอส')+'</div><div class="ft">'+ft+'</div>';
c.addEventListener('click',()=>{if(!open){toast('ผ่านด่าน '+(st.n-1)+' ก่อน','warn');AU.play('error');return}enterStage(st.n)});
const sb=c.querySelector('[data-sw]');if(sb)sb.addEventListener('click',e=>{e.stopPropagation();doSweep(st.n)});
g.appendChild(c)});list.appendChild(g)})}
function rDeck(){const sl=$('slots');sl.innerHTML='';
for(let i=0;i<5;i++){const id=S.deck[i],d=document.createElement('div');
if(id){const u=aDef(id);d.className='slot';if(SPR[u.key])d.appendChild(port(u.key,52));
d.insertAdjacentHTML('beforeend','<div class="n">'+esc(u.n)+'</div><div class="l">Lv.'+S.units[id].lv+(u.isEvo?' ⚡':'')+'</div>');
d.addEventListener('click',()=>{S.deck.splice(i,1);save();AU.play('click');rDeck()})}
else{d.className='slot empty';d.textContent='ว่าง'}sl.appendChild(d)}
const g=$('roster');g.innerHTML='';
C.UNITS.forEach(u=>{const st=S.units[u.id],open=st.unlocked,d=aDef(u.id);
const c=document.createElement('div');c.className='uc'+(S.deck.includes(u.id)?' pick':'')+(open?'':' lock');
if(st.evolved)c.insertAdjacentHTML('beforeend','<span class="tg evo">ร่าง 2</span>');
if(u.tier)c.insertAdjacentHTML('beforeend','<span class="tg '+(u.tier==='over'?'over':'myth')+'">'+C.TIER[u.tier]+'</span>');
if(SPR[d.key])c.appendChild(port(d.key,70,!open));
const how=u.tier==='over'?'กาชา หรือผ่านด่าน 18':(u.tier==='myth'?'กาชา หรือผ่านด่าน 12':'สุ่มกาชาเพื่อปลดล็อก');
c.insertAdjacentHTML('beforeend','<div class="n">'+(open?esc(d.n):'???')+'</div><div class="stars">'+'★'.repeat(d.star)+'</div>'+
'<div class="m">'+(open?('Lv.'+st.lv+' • หมึก '+d.cost):how)+'</div><div class="r">'+(open?esc(d.role):'ยังไม่ปลดล็อก')+'</div>');
c.addEventListener('click',()=>{if(!open){toast('ต้องสุ่มกาชา หรือผ่านด่าน '+(u.tier==='over'?18:12),'warn');AU.play('error');return}
const ix=S.deck.indexOf(u.id);if(ix>=0){S.deck.splice(ix,1);AU.play('click')}
else if(S.deck.length>=5){toast('ทีมเต็ม 5 ช่องแล้ว','warn');AU.play('error');return}
else{S.deck.push(u.id);AU.play('spawn')}save();rDeck()});g.appendChild(c)});
const note=document.createElement('div');note.className='warn';note.style.width='100%';
note.innerHTML='กลยุทธ์ AUTO ตอนนี้: <b>'+esc(AM(S.set.autoMode).n)+'</b> — '+esc(AM(S.set.autoMode).desc)+' (เปลี่ยนได้ในฉากต่อสู้)';
g.appendChild(note)}
function setCampTab(t){campTab=t;AU.play('click');rCamp()}
function rCamp(){$('cpSouls').textContent=fmt(S.souls);
[['tabUp','up'],['tabEvo','evo'],['tabGa','ga'],['tabBot','bot']].forEach(([id,t])=>$(id).classList.toggle('on',campTab===t));
const body=$('campBody');body.innerHTML='';
if(campTab==='up'){const w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:11px';
C.UNITS.forEach(u=>{const st=S.units[u.id],open=st.unlocked,d=aDef(u.id);
const c=document.createElement('div');c.className='upc';if(SPR[d.key])c.appendChild(port(d.key,64,!open));
const m=1+C.LVM*(st.lv-1),nm=1+C.LVM*st.lv,inf=document.createElement('div');inf.className='i';
inf.innerHTML='<div style="font-size:.94rem;font-weight:800">'+(open?esc(d.n):'???')+' <span class="stars">'+'★'.repeat(d.star)+'</span></div>'+
(open?('<div class="lvbar"><i style="width:'+(st.lv/C.MAXLV*100)+'%"></i></div><div class="s">Lv.'+st.lv+(st.lv>=C.MAXLV?' (MAX)':' → '+(st.lv+1))+
' • HP '+Math.round(d.hp*m)+(st.lv<C.MAXLV?(' → '+Math.round(d.hp*nm)):'')+' • ATK '+Math.round(d.atk*m)+(st.lv<C.MAXLV?(' → '+Math.round(d.atk*nm)):'')+'</div>')
:'<div class="s">'+(u.tier==='over'?'ปลดล็อกฟรีเมื่อผ่านด่าน 18':(u.tier==='myth'?'ปลดล็อกฟรีเมื่อผ่านด่าน 12':'สุ่มกาชาเพื่อปลดล็อก'))+'</div>');
c.appendChild(inf);const bs=document.createElement('div');bs.className='bs';
if(open){const b=document.createElement('button');b.className='btn b-sm b-gold';
if(st.lv>=C.MAXLV){b.textContent='MAX แล้ว';b.disabled=true}
else{b.innerHTML=ic('soul',14)+' อัป ('+C.UPSOUL(st.lv)+')';b.disabled=S.souls<C.UPSOUL(st.lv);b.addEventListener('click',()=>upUnit(u.id))}bs.appendChild(b);
if(st.lv>=C.EVOLV&&!st.evolved&&u.ev){const e=document.createElement('button');e.className='btn b-sm b-ink';
e.innerHTML=ic('evo',14)+' วิวัฒน์ ('+fmt(u.ev.cost)+')';e.disabled=S.souls<u.ev.cost;e.addEventListener('click',()=>doEvolve(u.id));bs.appendChild(e)}}
else{const b=document.createElement('button');b.className='btn b-sm';b.textContent='ไปกาชา';b.addEventListener('click',()=>setCampTab('ga'));bs.appendChild(b)}
c.appendChild(bs);w.appendChild(c)});body.appendChild(w)}
else if(campTab==='evo'){const h=document.createElement('div');h.className='ehd';
h.innerHTML='<h3>'+ic('evo',22)+' วิวัฒนาการร่างหมึกคลั่ง</h3><p style="font-size:.86rem;font-weight:600;color:#d8cdf0;max-width:540px">อัปยูนิตถึง <b>Lv.'+C.EVOLV+'</b> แล้วใช้แต้มวิญญาณปลุกร่างที่สอง — รูปร่าง ลายเส้น และความสามารถเปลี่ยนถาวร ทุกโหมด</p><div class="chip c-ink">วิวัฒน์แล้ว '+evoN()+'/'+C.UNITS.length+' • พร้อม '+evoOKN()+' ตัว</div>';
body.appendChild(h);const g=document.createElement('div');g.className='egrid';
C.UNITS.forEach(u=>{if(!u.ev)return;const st=S.units[u.id],ed=resolve(u.id,true);
const c=document.createElement('div');c.className='ec'+(st.evolved?' done':'');
const r=document.createElement('div');r.className='rr';if(SPR[u.key])r.appendChild(port(u.key,64,!st.unlocked));
r.insertAdjacentHTML('beforeend','<div class="ar">➜</div>');const ep=port(ed.key,64,false);if(!st.evolved)ep.classList.add('dim');r.appendChild(ep);c.appendChild(r);
c.insertAdjacentHTML('beforeend','<div class="nm"><div class="a">'+esc(u.n)+' (Lv.'+st.lv+')</div><div class="b">'+esc(u.ev.n)+'</div></div>'+
'<div class="tr">'+esc(u.ev.pro)+'</div><div class="rq">'+(st.evolved?'วิวัฒนาการแล้ว':(!st.unlocked?'ยังไม่ปลดล็อก':
(st.lv<C.EVOLV?('ต้องการ <b>Lv.'+C.EVOLV+'</b> (ตอนนี้ Lv.'+st.lv+')'):('พร้อม! ใช้ <b>'+fmt(u.ev.cost)+'</b> แต้ม'))))+'</div>');
const b=document.createElement('button');b.className='btn b-ink';
if(st.evolved){b.textContent='ร่างหมึกคลั่งแล้ว';b.disabled=true}
else{b.innerHTML=ic('evo',18)+' วิวัฒนาการ';b.disabled=!evoOK(u.id)||S.souls<u.ev.cost;b.addEventListener('click',()=>doEvolve(u.id))}
c.appendChild(b);g.appendChild(c)});body.appendChild(g)}
else if(campTab==='ga'){const locked=C.UNITS.filter(u=>u.id>=4&&!S.units[u.id].unlocked);
const tw=Object.values(C.GA.w).reduce((a,b)=>a+b,0);
const chips=C.UNITS.filter(u=>u.id>=4).map(u=>'<span class="rate" style="border-color:'+u.acc+'">'+esc(u.n.replace('ขี้ก้าง',''))+' <b style="color:'+u.acc+'">'+Math.round(C.GA.w[u.id]/tw*100)+'%</b></span>').join('');
const pl=Math.max(1,C.GA.pity-S.stats.pity),w=document.createElement('div');w.className='gacha';
const p=document.createElement('canvas');p.id='pot';p.width=300;p.height=300;if(SCN.pot)p.getContext('2d').drawImage(SCN.pot.c,0,0,300,300);w.appendChild(p);
w.insertAdjacentHTML('beforeend','<h3 style="font-size:1.25rem;font-weight:800">หม้อกาชาหมึกวิญญาณ</h3><p class="hint">ยิ่งพลังสูง ยิ่งสุ่มยาก • ตัวซ้ำคืน +'+C.GA.refund+' แต้ม<br><b style="color:var(--gold2)">บรรพกาล ฟรีเมื่อด่าน 12</b> • <b style="color:#4c3195">เหนือเทพ ฟรีเมื่อด่าน 18</b></p><div class="rates">'+chips+'</div><div class="pity">'+(locked.length?('การันตีตัวใหม่ในอีก <b style="color:var(--red)">'+pl+'</b> ครั้ง ('+S.stats.pity+'/'+C.GA.pity+')'):'ปลดล็อกครบทุกตัวแล้ว')+'<div class="pbar"><i style="width:'+(locked.length?(S.stats.pity/C.GA.pity*100):100)+'%"></i></div></div><div class="gbtns"><button id="r1" class="btn b-gold">'+ic('soul',16)+' สุ่ม 1 ('+C.GA.cost+')</button><button id="r5" class="btn b-red">'+ic('soul',16)+' สุ่ม 5 ('+C.GA.cost5+')</button></div>');
body.appendChild(w);$('r1').addEventListener('click',()=>doGacha(1));$('r5').addEventListener('click',()=>doGacha(5))}
else{const lv=S.bottle,ok=!!S.cleared[3],w=document.createElement('div');w.className='botw';w.appendChild(bottleArt(lv,158));
let pips='<div class="pips">';for(let i=1;i<=8;i++)pips+='<div class="pip'+(i<=lv?' on':'')+(i>=4?' hot':'')+'">'+i+'</div>';pips+='</div>';
const i2=inc(lv),nx=Math.min(8,lv+1),ni=inc(nx);
w.insertAdjacentHTML('beforeend','<h3 style="font-size:1.25rem;font-weight:800">ขวดหมึกถาวร Lv.'+lv+(lv>=4?' ⚡':'')+'</h3><p class="hint" style="max-width:450px">อัปด้วยแต้มวิญญาณแล้ว <b>ทุกด่านเริ่มที่เลเวลนี้ทันที</b> — Lv.8 ผลิต 110 หมึก/วิ เก็บได้ 6,700</p>'+pips+'<div class="two"><div class="stat'+(lv>=4?' hot':'')+'"><div class="l">หมึก/วินาที</div><div class="v">'+i2.toFixed(1)+'</div>'+(lv<8?'<div class="n">→ '+ni.toFixed(1)+'</div>':'<div class="n">สูงสุดแล้ว</div>')+'</div><div class="stat"><div class="l">เพดานเก็บหมึก</div><div class="v">'+fmt(wcap(lv))+'</div>'+(lv<8?'<div class="n">→ '+fmt(wcap(nx))+'</div>':'')+'</div></div>');
let tb='<div class="itab"><div class="h"><span>เลเวล</span><span>หมึก/วิ</span><span>เพดาน</span></div>';
for(let i=1;i<=8;i++)tb+='<div class="r'+(i===lv?' cur':'')+(i>=4?' hot':'')+'"><span>'+i+'</span><b>'+inc(i).toFixed(1)+'</b><span>'+fmt(wcap(i))+'</span></div>';
w.insertAdjacentHTML('beforeend',tb+'</div><div class="warn">Lv.3 เก็บได้ 3,200 — ซื้อตัวแพงสุด 2,600 ได้แล้ว • Lv.8 เก็บ 6,700 สำรองได้ 2 ตัว</div>');
if(!ok)w.insertAdjacentHTML('beforeend','<div class="lockmsg">ปลดล็อกหลังผ่านด่าน 3 (ผ่านแล้ว '+clearedN()+' ด่าน)</div>');
const btn=document.createElement('button');btn.className='btn b-blue b-big';
if(lv>=8){btn.textContent='MAX Lv.8 แล้ว';btn.disabled=true}
else{btn.innerHTML=ic('soul',20)+' อัปเป็น Lv.'+nx+' ('+fmt(C.BOTCOST(lv))+' แต้ม)';btn.disabled=!ok||S.souls<C.BOTCOST(lv);btn.addEventListener('click',bottleUp)}
w.appendChild(btn);body.appendChild(w)}}
function setBookTab(t){bookTab=t;AU.play('click');rBook()}
function rBook(){[['tabP','P'],['tabE','E'],['tabCut','C']].forEach(([id,t])=>$(id).classList.toggle('on',bookTab===t));
const body=$('bookBody');body.innerHTML='';
if(bookTab==='C'){$('bkCount').textContent='คัทซีน '+cutN()+'/'+C.CUTS.length;
if(window.CUT)safe('gallery',()=>window.CUT.gallery(body));
else body.innerHTML='<div class="pnl" style="text-align:center"><b>ไม่พบไฟล์ cutscenes.js</b><br><span style="font-size:.86rem;color:var(--ink2)">อัปไฟล์นี้ขึ้นไปด้วยแล้วหอจดหมายเหตุจะทำงาน</span></div>';return}
let es=[];
if(bookTab==='P'){C.UNITS.forEach(u=>{es.push({key:u.key,n:u.n,known:S.units[u.id].unlocked,tag:u.tier?('ระดับ'+C.TIER[u.tier]):'ร่าง 1',unit:u});
if(u.ev)es.push({key:u.key+'_evo',n:u.ev.n,known:S.units[u.id].evolved,tag:'ร่างหมึกคลั่ง',unit:resolve(u.id,true),evoOf:u.id})})}
else{es=Object.values(C.FOES).map(e=>({key:e.key,n:e.n,known:!!S.seen[e.key],tag:e.abyss?'ทะเลหมึกคลั่ง':'ผีทั่วไป',foe:e}));
es=es.concat(Object.values(C.BOSSES).map(b=>({key:b.key,n:b.n,known:!!S.seen[b.key],tag:b.abyss?'ทะเลหมึกคลั่ง':'บอส',foe:b})))}
$('bkCount').textContent='บันทึกแล้ว '+es.filter(e=>e.known).length+'/'+es.length;
const g=document.createElement('div');g.className='bgrid';
es.forEach(en=>{const c=document.createElement('div');c.className='bc'+(en.known?'':' mys');
if(en.evoOf&&en.known)c.insertAdjacentHTML('beforeend','<span class="tg evo">ร่าง 2</span>');
if(en.unit&&en.unit.tier&&en.known)c.insertAdjacentHTML('beforeend','<span class="tg '+(en.unit.tier==='over'?'over':'myth')+'">'+C.TIER[en.unit.tier]+'</span>');
if(SPR[en.key])c.appendChild(port(en.key,86,!en.known));
c.insertAdjacentHTML('beforeend','<div class="n">'+(en.known?esc(en.n):'???')+'</div><div class="t">'+(en.known?esc(en.tag):'ปริศนา')+'</div>');
c.addEventListener('click',()=>{AU.play('click');bookDetail(en)});g.appendChild(c)});body.appendChild(g)}
function bookDetail(en){const d=en.unit||en.foe;let h='<div class="detail"><div data-p></div>';
if(en.known){h+='<h3 style="margin:0">'+esc(en.n)+'</h3><div class="desc">'+esc(d.d)+'</div><div class="dstat">';
if(en.unit){const id=en.evoOf||d.id,st=S.units[id],m=1+C.LVM*(st.lv-1);
h+='<span>HP: '+Math.round(d.hp*m)+'</span><span>ATK: '+Math.round(d.atk*m)+'</span><span>ระยะ: '+d.rng+'</span><span>เร็ว: '+d.spd+'</span><span>ราคา: '+d.cost+'</span><span>ตีทุก: '+d.per+' วิ</span>'}
else h+='<span>HP: '+fmt(d.hp)+'</span><span>ATK: '+d.atk+'</span><span>ระยะ: '+d.rng+'</span><span>เร็ว: '+d.spd+'</span><span>ค่าหัว: '+d.bounty+'</span><span>'+(d.boss?'บอส':'ผีทั่วไป')+'</span>';
h+='</div><div class="pro">จุดเด่น: '+esc(d.pro)+'</div><div class="con">จุดอ่อน: '+esc(d.con)+'</div>';
if(en.unit&&!en.evoOf&&d.ev)h+='<div class="chip c-violet">ร่าง 2: '+esc(d.ev.n)+' • ปลดล็อก Lv.'+C.EVOLV+'</div>'}
else h+='<h3 style="margin:0">???</h3><div class="desc">'+(en.unit?'เงาปริศนา… สุ่มกาชา หรือผ่านด่าน 12/18 เพื่อรับยูนิตระดับสูง':'ยังไม่เคยเผชิญหน้า… ออกไปรบแล้วมันจะโผล่มาเอง')+'</div>';
h+='</div>';modal(h,{mount:p=>{const el=p.querySelector('[data-p]');if(SPR[en.key])el.appendChild(port(en.key,140,!en.known))}})}
function openLetter(){AU.play('click');
modal('<h3>'+ic('quest',21)+' ถึงผู้ร่วมเทสเบต้าทุกคน</h3><div class="mb"><div class="letter"><h4>ขอบคุณจริง ๆ นะ</h4><p>เกมนี้ยังเป็น <b>เวอร์ชันเบต้า</b> — ยังมีบั๊ก ยังมีด่านที่ยังไม่สมดุล และยังมีอีกหลายอย่างที่ทีมอยากทำให้ดีกว่านี้ แต่ที่มันมีวันนี้ได้ เพราะพวกนายเข้ามาเล่นจริง ๆ กดจริง ๆ แพ้จริง ๆ แล้วบอกกลับมาว่าตรงไหนมันพัง</p><p>ทุกรอบที่นายลองใหม่ ทุกรอบที่นายเจอจอค้างแล้วไม่ปิดเกมหนี ทุกครั้งที่นายบอกว่า “ตรงนี้มันไม่แฟร์” — มันคือข้อมูลที่หาซื้อไม่ได้จริง ๆ ทีมเล็ก ๆ ทีมนี้จำทุกคนที่เข้ามาช่วยเทสไว้</p><p><b>ขอบคุณที่ใจเย็นกับเกมที่ยังไม่เสร็จ</b> ของขวัญชิ้นเล็ก ๆ ในกล่องนี้เป็นคำขอบคุณจากทีม เลือกได้ตามสไตล์การเล่นของนายเลย</p><div class="sg">— ทีมพัฒนา VR Disconnect</div></div><div class="dev">'+ic('hammer',21)+'<div><b>เวอร์ชันจริงกำลังอยู่ในช่วงพัฒนา</b><br>ทุกอย่างที่เรียนรู้จากเบต้านี้จะติดไปด้วย</div></div><div class="ovb"><button class="btn b-gold" data-gift>'+ic('gift',18)+(S.gift?'ดูของขวัญที่เลือกไว้':'เลือกของขวัญขอบคุณ')+'</button><button class="btn" data-close>ปิด</button></div></div>',
{mount:(p,close)=>{p.querySelector('[data-gift]').addEventListener('click',()=>{close();openGift()});
p.querySelector('[data-close]').addEventListener('click',()=>{AU.play('click');close()})}})}
function giftCard(g,claimed){const sel=claimed===g.id,dim=claimed&&!sel;
return '<div class="gift'+(sel?' sel':'')+(dim?' dim':'')+'">'+(sel?'<span class="pk">เลือกไว้แล้ว</span>':'')+
'<div class="top"><div class="ic" style="color:'+g.acc+'">'+ic(g.icon,22)+'</div><div><div class="n">'+esc(g.n)+'</div><span class="t" style="background:'+g.acc+';color:#16130f">'+esc(g.tag)+'</span></div></div><div class="d">'+esc(g.d)+'</div><ul class="glist">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+(claimed?'<button class="btn b-sm" disabled>'+(sel?'รับไปแล้ว':'ไม่ได้เลือก')+'</button>':'<button class="btn b-sm b-gold" data-pick="'+g.id+'">'+ic('gift',14)+' เลือกของขวัญนี้</button>')+'</div>'}
function openGift(){const claimed=S.gift;
const head=claimed?'<div class="ok" style="margin-bottom:10px"><div class="t">รับของขวัญแล้ว</div><div class="b">นายเลือก “'+esc(GIFT(claimed).n)+'” — ของเข้าทีมเรียบร้อยแล้ว ขอบคุณที่ช่วยเทสนะ</div></div>':'<p class="hint" style="margin-bottom:10px">ของขวัญขอบคุณผู้ร่วมเทสเบต้า • <b style="color:var(--red2)">เลือกได้ 1 กล่อง ครั้งเดียวต่อเซฟ</b></p>';
modal('<h3>'+ic('gift',21)+' เลือกของขวัญขอบคุณ</h3>'+head+'<div class="ggrid">'+C.GIFTS.map(g=>giftCard(g,claimed)).join('')+'</div><div class="ovb"><button class="btn" data-close>ปิด</button></div>',
{mount:(p,close)=>{p.querySelector('[data-close]').addEventListener('click',()=>{AU.play('click');close()});
p.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{const g=GIFT(b.dataset.pick);if(!g||S.gift)return;AU.play('click');
modal('<h3>ยืนยันเลือกกล่องนี้?</h3><div class="detail"><div style="font-weight:800;font-size:1.08rem">'+esc(g.n)+'</div><ul class="glist" style="text-align:left">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul><div class="chip c-red">เลือกได้ครั้งเดียว เปลี่ยนทีหลังไม่ได้</div></div><div class="ovb"><button class="btn b-gold" data-yes>ยืนยัน รับของขวัญนี้</button><button class="btn" data-no>กลับไปดูกล่องอื่น</button></div>',
{mount:(p2,c2)=>{p2.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');c2()});
p2.querySelector('[data-yes]').addEventListener('click',()=>{c2();close();claimGift(g.id)})}})}))}})}
function claimGift(id){const g=GIFT(id);if(!g||S.gift)return;S.gift=id;
if(g.souls)addSouls(g.souls);if(g.units)g.units.forEach(i=>{if(S.units[i])S.units[i].unlocked=true});
if(g.bottle)S.bottle=cl(S.bottle+g.bottle,1,8);save();checkTitles();badges();refreshScreen();AU.play('gift');
modal('<h3>ได้รับแล้ว! ขอบคุณอีกครั้งนะ</h3><div class="detail"><div style="font-weight:800;font-size:1.12rem;color:var(--red2)">'+esc(g.n)+'</div><ul class="glist" style="text-align:left">'+g.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul><div class="desc">ของทั้งหมดเข้าเซฟให้แล้ว — ยูนิตใหม่ใส่ทีมได้ที่หน้า “จัดทีม 5 ช่อง”</div></div><div class="ovb"><button class="btn b-red" data-ok>ลุยต่อ!</button></div>',
{mount:(p,close)=>p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');close()})})}
function doSweep(n){swReset();if(!S.cleared[n]){toast('ต้องผ่านด่านนี้ก่อน','warn');AU.play('error');return}
if(swLeft()<=0){toast('สิทธิ์กวาดล้างหมดวันนี้ รีเซ็ตเที่ยงคืน','warn');AU.play('error');return}
const v=C.SOUL.win(n);S.sweep.used=cl((S.sweep.used||0)+1,0,C.SWEEP);S.stats.sweeps++;addSouls(v);checkTitles();save();AU.play('sweep');
const el=$('swpop');$('swVal').textContent='+'+fmt(v)+' แต้มวิญญาณ';const lf=swLeft();
$('swSub').textContent='สิทธิ์คงเหลือ '+lf+'/'+C.SWEEP+(lf===0?' • พรุ่งนี้รีเซ็ตใหม่':'');
el.classList.remove('hide');const c=el.querySelector('.spc');c.style.animation='none';void c.offsetWidth;c.style.animation='';
clearTimeout(sweepT);sweepT=setTimeout(()=>el.classList.add('hide'),1750);rStages();badges()}
function openQuests(){qReset();const q=S.quests;
let h='<h3>ภารกิจรายวัน</h3><p class="hint">รีเซ็ตเที่ยงคืนตามเวลาเครื่อง • '+today()+'</p><div class="mb">';
C.QUESTS.forEach((d,i)=>{const cur=Math.min(q[d.id]||0,d.goal),done=cur>=d.goal,c2=q.claimed[i];
h+='<div class="qr"><div class="t"><span>'+esc(d.n)+'</span><span class="chip c-gold" style="font-size:.7rem">'+ic('soul',12)+' +'+d.rw+'</span></div><div class="qbar"><i style="width:'+(cur/d.goal*100)+'%"></i></div><div class="t"><span style="font-size:.76rem;color:var(--ink2)">'+cur+' / '+d.goal+'</span>'+(c2?'<span class="chip c-teal" style="font-size:.7rem">รับแล้ว</span>':'<button class="btn b-sm '+(done?'b-gold':'')+'" data-cl="'+i+'" '+(done?'':'disabled')+'>รับรางวัล</button>')+'</div></div>'});
const all=C.QUESTS.every((d,i)=>q.claimed[i]);
h+='<div class="qr bonus"><div class="t"><b>โบนัสใหญ่! ครบ 3 ภารกิจ</b><span class="chip c-red" style="font-size:.74rem">'+ic('soul',12)+' +'+C.QBONUS+'</span></div>'+(q.bonus?'<span class="chip c-teal" style="font-size:.72rem;align-self:flex-start">รับแล้ว</span>':'<button class="btn b-red b-sm" data-bonus '+(all?'':'disabled')+' style="align-self:flex-start">'+(all?'รับโบนัสใหญ่':'ทำให้ครบก่อน')+'</button>')+'</div>';
h+='<div class="qr"><div class="t"><span>'+ic('broom',15)+' สิทธิ์กวาดล้างวันนี้</span><span class="chip c-teal" style="font-size:.72rem">'+swLeft()+'/'+C.SWEEP+'</span></div></div>';
h+='<div class="qr"><div class="t"><span>'+ic('film',15)+' คัทซีนที่ปลดล็อก</span><span class="chip c-violet" style="font-size:.72rem">'+cutN()+'/'+C.CUTS.length+'</span></div></div></div>';
modal(h,{mount:(p,close)=>{p.querySelectorAll('[data-cl]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.cl,d=C.QUESTS[i];
if(S.quests[d.id]>=d.goal&&!S.quests.claimed[i]){S.quests.claimed[i]=true;addSouls(d.rw);AU.play('coin');toast('+'+d.rw+' แต้มวิญญาณ','good');close();openQuests();badges()}}));
const bb=p.querySelector('[data-bonus]');if(bb)bb.addEventListener('click',()=>{if(C.QUESTS.every((d,i)=>S.quests.claimed[i])&&!S.quests.bonus){
S.quests.bonus=true;addSouls(C.QBONUS);AU.play('unlock');toast('โบนัสใหญ่ +'+C.QBONUS,'good');close();openQuests();badges()}})}})}
function openProfile(){let h='<h3>โปรไฟล์ &amp; ฉายา</h3><div class="mb"><div class="two" style="width:100%;grid-template-columns:repeat(auto-fit,minmax(106px,1fr))"><div class="stat"><div class="l">ด่านที่ผ่าน</div><div class="v">'+clearedN()+'/'+C.MAXSTAGE+'</div></div><div class="stat"><div class="l">ร่างหมึกคลั่ง</div><div class="v">'+evoN()+'/'+C.UNITS.length+'</div></div><div class="stat"><div class="l">ชนะสะสม</div><div class="v">'+S.stats.wins+'</div></div><div class="stat"><div class="l">คัทซีน</div><div class="v">'+cutN()+'/'+C.CUTS.length+'</div></div></div><div style="display:flex;gap:8px"><input id="nameIn" class="inp" maxlength="16" value="'+esc(S.name)+'"><button id="dice" class="btn ib">'+ic('dice')+'</button></div><button id="saveName" class="btn b-red b-sm" style="align-self:center">บันทึกชื่อ</button><h3 style="font-size:1.03rem;margin-top:5px">ฉายาที่ปลดล็อก</h3>';
C.TITLES.forEach(t=>{const open=S.titles.includes(t.id),cur=S.title===t.id;
h+='<div class="tr'+(open?'':' lk')+'"><div class="i"><div class="n">'+esc(t.n)+'</div><div class="c">'+esc(t.c)+'</div></div>'+(cur?'<span class="chip c-red" style="font-size:.7rem">สวมอยู่</span>':open?'<button class="btn b-sm" data-t="'+t.id+'">สวม</button>':'<span class="chip c-gray" style="font-size:.7rem">ล็อก</span>')+'</div>'});
h+='</div>';modal(h,{mount:(p,close)=>{const fa=['ก้าง','หมึก','พู่กัน','ซามูไร','ยันต์','งอบ','กระดาษ','ทะเล'],la=['จอมโหด','สายบวก','โนเนม','ไร้พ่าย','ข้ามมิติ','รอดชีวิต'];
p.querySelector('#dice').addEventListener('click',()=>{p.querySelector('#nameIn').value=pick(fa)+pick(la);AU.play('click')});
p.querySelector('#saveName').addEventListener('click',()=>{const v=p.querySelector('#nameIn').value.trim().slice(0,16);
if(!v){toast('ชื่อว่างไม่ได้','warn');return}S.name=v;save();AU.play('upgrade');toast('บันทึกชื่อแล้ว','good');rMenu()});
p.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{S.title=b.dataset.t;save();AU.play('unlock');toast('สวมฉายา '+TTL(S.title).n,'good');close();rMenu()}))}})}
function openPatch(){modal('<h3>อัปเดต v'+APP_VERSION+'</h3><ul class="plist"><li><b>ปรับสมดุลเศรษฐกิจ:</b> ขวด Lv.8 ผลิต <b>110 หมึก/วิ</b> เก็บได้ <b>6,700</b> — ตัวแพง 2,600 ออกทุก 24 วินาที และเหลือถังพอสำรองตัวที่สอง</li><li><b>แก้ถังเล็กซื้อตัวแพงไม่ได้:</b> ขวด Lv.3 เก็บได้ 3,200 แล้ว จากเดิม 2,050 ที่ซื้อตัว 2,600 ไม่ได้เลยทั้งที่ปลดล็อกแล้ว</li><li><b>คูลดาวน์ตัวแพงลดลง:</b> ราคาเท่าเดิมแต่ลงแล้วได้ใช้ถี่ขึ้น 20–25%</li><li><b>AUTO ปันรายได้:</b> กันส่วนหนึ่งเก็บให้ตัวเป้าหมาย ที่เหลือเลี้ยงแนวหน้า — ตัวใหญ่ในทีมได้ออกครบทุกตัว</li><li><b>เลือกกลยุทธ์ AUTO 3 แบบ:</b> เร่งขวด / สมดุล / ตัวใหญ่ — ปุ่มในฉากต่อสู้ หรือกด Z วน จำค่าลงเซฟ</li><li><b>ด่าน 21–30 ทะเลหมึกคลั่ง:</b> ศัตรูแกร่ง 2.5–4 เท่า คัทซีนอลังการก่อนด่าน 21 และหอจดหมายเหตุรับชมย้อนหลัง</li></ul><p style="text-align:center;margin-top:11px;font-weight:800;font-style:italic;color:var(--red)">— VR Disconnect</p>')}
function openReset(){modal('<h3 style="color:var(--red)">รีเซ็ตเซฟ?</h3><p class="hint">ทุกอย่าง — ด่าน ยูนิต ฉายา แต้ม ของขวัญ และคัทซีนที่ปลดล็อก — จะหายหมด กู้ไม่ได้</p><div class="ovb"><button class="btn" data-no>ยกเลิก</button><button class="btn b-danger" data-y>ดำเนินการต่อ…</button></div>',
{mount:(p,close)=>{p.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');close()});
p.querySelector('[data-y]').addEventListener('click',()=>{close();AU.play('error');
modal('<h3 style="color:var(--red)">ยืนยันครั้งที่ 2/2</h3><p class="hint">กดแล้วลบทิ้งทั้งหมดทันที แน่ใจนะ?</p><div class="ovb"><button class="btn" data-n2>ยกเลิก</button><button class="btn b-danger" data-y2>ลบทั้งหมด</button></div>',
{mount:(p2,c2)=>{p2.querySelector('[data-n2]').addEventListener('click',()=>{AU.play('click');c2()});
p2.querySelector('[data-y2]').addEventListener('click',()=>{try{localStorage.removeItem(C.KEY)}catch(e){}location.reload()})}})})}})}
function duelURL(){const p={v:11,n:S.name,t:S.title,c:clearedN(),u:S.deck.map(i=>({i,l:S.units[i].lv,e:S.units[i].evolved?1:0}))};
const b=new TextEncoder().encode(JSON.stringify(p));let x='';for(let i=0;i<b.length;i++)x+=String.fromCharCode(b[i]);
return location.href.split('?')[0].split('#')[0]+'?duel='+encodeURIComponent(btoa(x))}
function parseDuel(){try{const raw=new URLSearchParams(location.search).get('duel');if(!raw)return null;
const bin=atob(raw),arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
const p=JSON.parse(new TextDecoder().decode(arr));
if(!p||typeof p.n!=='string'||!Array.isArray(p.u)||!p.u.length)return null;
const us=p.u.slice(0,5).map(x=>({id:cl(Math.floor(+x.i)||1,1,11),lv:cl(Math.floor(+x.l)||1,1,C.MAXLV),e:!!x.e})).filter(x=>U(x.id));
us.forEach(x=>{if(x.e&&x.lv<C.EVOLV)x.e=false});if(!us.length)return null;
return{name:p.n.trim().slice(0,24)||'เพื่อนปริศนา',title:TTL(p.t).id,cleared:cl(Math.floor(+p.c||0),0,C.MAXSTAGE),units:us}}catch(e){return null}}
function cleanURL(){try{history.replaceState(null,'',location.href.split('?')[0].split('#')[0])}catch(e){}}
function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(()=>true).catch(()=>fbCopy(t));return Promise.resolve(fbCopy(t))}
function fbCopy(t){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
function openDuel(){if(!S.deck.length){toast('จัดทีมก่อน','warn');return}const url=duelURL();
modal('<h3>สร้างลิงก์ท้าดวล!</h3><p class="hint">เพื่อนจะเจอกองทัพ เลเวล และร่างหมึกคลั่งของคุณทันที</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:4px"><span class="chip c-ink">ผ่าน '+clearedN()+'/'+C.MAXSTAGE+' ด่าน</span><span class="chip c-gold">ร่าง 2: '+evoN()+' ตัว</span></div><div class="duel" data-team></div><div class="link">'+esc(url)+'</div><div style="display:flex;justify-content:center;margin-top:8px"><button class="btn b-red b-sm" data-copy>'+ic('link',15)+' คัดลอกอีกครั้ง</button></div>',
{mount:p=>{const t=p.querySelector('[data-team]');S.deck.forEach(i=>{const u=aDef(i),d=document.createElement('div');d.className='du';
if(u.isEvo)d.insertAdjacentHTML('beforeend','<i>ร่าง 2</i>');if(SPR[u.key])d.appendChild(port(u.key,48));
d.insertAdjacentHTML('beforeend','<span>'+esc(u.n)+'</span><b>Lv.'+S.units[i].lv+'</b>');t.appendChild(d)});
p.querySelector('[data-copy]').addEventListener('click',()=>copyText(url).then(ok=>{toast(ok?'คัดลอกแล้ว':'คัดลอกไม่สำเร็จ',ok?'good':'warn');AU.play(ok?'coin':'error')}))}});
copyText(url).then(ok=>toast(ok?'คัดลอกลิงก์ท้าดวลแล้ว':'ลิงก์พร้อมแล้ว — กดคัดลอกได้เลย',ok?'good':'warn'))}
function receiveDuel(f){const en=f.units.filter(u=>u.e).length;
modal('<div style="text-align:center"><div style="font-weight:800;font-size:clamp(1.15rem,5vw,1.7rem);color:var(--red);line-height:1.35">คำท้าดวลจาก: '+esc(f.name)+'<br>— ฉายา “'+esc(TTL(f.title).n)+'”</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0"><span class="chip c-ink">ผ่าน '+f.cleared+'/'+C.MAXSTAGE+' ด่าน</span>'+(en?'<span class="chip c-violet">ร่างหมึกคลั่ง '+en+' ตัว</span>':'')+'</div><div style="font-size:.96rem;color:var(--violet);font-weight:700;margin:6px 0">กองทัพที่ส่งมา:</div><div class="duel" data-team></div><div class="ovb"><button class="btn b-red b-big" data-ok>'+ic('sword',22)+' รับคำท้า!</button><button class="btn b-sm" data-no>ไว้ก่อน</button></div></div>',
{fixed:true,mount:(p,close)=>{const t=p.querySelector('[data-team]');
f.units.forEach(x=>{const u=resolve(x.id,x.e),d=document.createElement('div');d.className='du';
if(x.e)d.insertAdjacentHTML('beforeend','<i>ร่าง 2</i>');ensureSprite(u,x.e);if(SPR[u.key])d.appendChild(port(u.key,48));
d.insertAdjacentHTML('beforeend','<span>'+esc(u.n)+'</span><b>Lv.'+x.lv+'</b>');t.appendChild(d)});
p.querySelector('[data-ok]').addEventListener('click',()=>{close();cleanURL();startBattle({duel:f})});
p.querySelector('[data-no]').addEventListener('click',()=>{AU.play('click');close();cleanURL();toast('ปฏิเสธคำท้าแล้ว','warn')})}});AU.play('siren')}
function enterStage(n){const st=C.STAGES[n-1];if(!st)return;
if(st.cut&&!S.cleared[n]&&!S.cuts[st.cut]&&window.CUT){window.CUT.play(st.cut,()=>startBattle({stage:n}),false);return}
startBattle({stage:n})}
function mkUnit(side,def,lv,x){const m=1+C.LVM*(lv-1);
return{side,def,lv,x,y:rnd(-14,14),hp:def.hp*m,maxHp:def.hp*m,atk:def.atk*m,spd:def.spd,rng:def.rng,per:def.per,sc:def.sc||1,key:def.key,
state:'move',st:0,atkCd:rnd(.1,.4),slowT:0,stunT:0,freezeT:0,sinkT:0,poisonT:0,poisonDps:0,kbV:0,flashT:0,hpBarT:0,poise:0,spawnT:.25,
seed:rnd(0,9),hitPlan:[],atkDur:.5,target:null,roared:false,roarT:0,enraged:false,dead:false,friend:!!def.__friend,free:!!def.__free,
sumT:def.summon?(def.summon.first||def.summon.every):0,drainT:def.inkDrain||0,waveT:def.laneWave?def.laneWave.every:0,
eraseT:def.erase?def.erase.every:0,quakeT:def.quake?def.quake.every:0,reapT:def.reap?def.reap.every:0,purgeT:def.purge?def.purge.every:0,
foeBlinkT:def.foeBlink?def.foeBlink*.5:0,blinkT:def.blink?2:0,allyT:def.ally?def.ally.every*.6:0,domainShown:false}}
const autoOK=()=>!!(B&&B.opts&&B.opts.stage&&S.cleared[B.opts.stage]);
function paintAuto(){const b=$('auto');if(!b)return;const ok=autoOK(),on=!!(B&&B.auto);
b.disabled=!ok;b.classList.toggle('on',on);$('autoTag').textContent='AUTO'}
function toggleAuto(){if(!B||B.ended)return;
if(!autoOK()){toast('AUTO ใช้ได้เฉพาะด่านที่ชนะแล้ว','warn');AU.play('error');return}
if(TUT.on){toast('เรียนวิธีเล่นให้จบก่อน','warn');return}
B.auto=!B.auto;B.autoT=0;B.bank=0;S.set.auto=B.auto;save();paintAuto();buildAutoStrip();AU.play(B.auto?'autoOn':'autoOff');
toast(B.auto?'AUTO เปิด — กลยุทธ์ '+AM(B.autoMode).n:'ปิด AUTO แล้ว',B.auto?'good':'')}
function setAutoMode(id){if(!AUTO_MODES.some(m=>m.id===id))return;
S.set.autoMode=id;if(B){B.autoMode=id;B.bank=0}save();AU.play('upgrade');
toast('กลยุทธ์ AUTO: '+AM(id).n,'good');paintAutoStrip();if(screen==='deck')rDeck()}
function removeAutoStrip(){const e=$('autoStrip');if(e)e.remove()}
function buildAutoStrip(){removeAutoStrip();
if(screen!=='battle'||!B||!autoOK())return;
const bar=$('bbar');if(!bar)return;
const w=document.createElement('div');w.id='autoStrip';
w.innerHTML='<span class="lb">กลยุทธ์ AUTO</span>'+
AUTO_MODES.map(m=>'<button type="button" data-am="'+m.id+'" title="'+esc(m.desc)+'">'+esc(m.short)+'</button>').join('')+
'<div id="autoInfo"><span id="autoGoal">—</span><span id="autoTrack"><i id="autoBar"></i></span></div>';
const urow=$('urow');bar.insertBefore(w,urow||null);
w.querySelectorAll('[data-am]').forEach(b=>b.addEventListener('click',()=>setAutoMode(b.dataset.am)));
paintAutoStrip()}
function paintAutoStrip(){const w=$('autoStrip');if(!w||!B)return;
const on=!!B.auto;
w.querySelectorAll('[data-am]').forEach(b=>{b.classList.toggle('on',b.dataset.am===B.autoMode);b.classList.toggle('off',!on)});
const g=$('autoGoal'),bar=$('autoBar');if(!g||!bar)return;
if(!on){g.textContent='AUTO ปิดอยู่ — กดปุ่ม AUTO มุมขวาบนเพื่อเริ่มฟาร์ม';bar.style.width='0';return}
const t=B.autoTarget;
if(!t){g.textContent='กำลังประเมินทีม…';bar.style.width='0';return}
g.innerHTML='กำลังเก็บให้ <b style="color:var(--red2)">'+esc(t.u.n)+'</b> — '+fmt(Math.min(B.wallet,t.cost))+' / '+fmt(t.cost)+' หมึก';
bar.style.width=cl(B.wallet/t.cost*100,0,100).toFixed(1)+'%'}
function autoPlan(){const out=[];B.deck.forEach((id,i)=>{const u=aDef(id);if(u)out.push({i,id,u,cd:B.cd[i],cost:u.cost})});return out}
function autoThink(dt){B.autoT-=dt;if(B.autoT>0)return;B.autoT=.18;
if(B.charge>=100)fireCannon('P');
const plan=autoPlan();if(!plan.length){B.autoTarget=null;return}
const mode=AM(B.autoMode),cap=wcap(B.inkLv),alive=B.players.length;
if(B.autoRot>=plan.length)B.autoRot=0;
let target;
if(B.autoMode==='heavy'){const s=plan.slice().sort((a,b)=>b.cost-a.cost);target=s.find(t=>t.cd<=0)||s[0]}
else if(B.autoMode==='eco'){const s=plan.slice().sort((a,b)=>a.cost-b.cost);target=s.find(t=>t.cd<=0)||s[0]}
else{let g=0;while(g++<plan.length&&plan[B.autoRot].cd>0)B.autoRot=(B.autoRot+1)%plan.length;target=plan[B.autoRot]}
B.autoTarget=target;
B.bank=cl((B.bank||0)+inc(B.inkLv)*mode.share*dt,0,target.cost);
const spendable=B.wallet-B.bank;
if(B.inkLv<8){const c=ucost(B.inkLv);
if(B.autoMode==='eco'){if(B.wallet>=c+40)tryUpgrade(true)}
else if(spendable>=c||B.wallet>=cap*.94)tryUpgrade(true)}
if(alive>=C.CAP)return;
if(target.cd<=0&&B.wallet>=target.cost){trySpawn(target.i);B.bank=Math.max(0,B.bank-target.cost);
if(B.autoMode==='balanced')B.autoRot=(B.autoRot+1)%plan.length;return}
const ready=plan.filter(t=>t.cd<=0&&B.wallet>=t.cost);
const floor=B.autoMode==='heavy'?2:3;
if(alive<floor&&ready.length){ready.sort((a,b)=>a.cost-b.cost);const p=ready[0];trySpawn(p.i);B.bank=Math.max(0,B.bank-p.cost);return}
if(B.wallet>=cap*.98&&ready.length){ready.sort((a,b)=>b.cost-a.cost);const p=ready[0];trySpawn(p.i);B.bank=Math.max(0,B.bank-p.cost);
if(B.autoMode==='balanced')B.autoRot=(B.autoRot+1)%plan.length;return}
const ok=ready.filter(t=>t.cost<=spendable);
if(ok.length){ok.sort((a,b)=>b.cost-a.cost);trySpawn(ok[0].i)}}
function startBattle(opts){AU.init();const stage=opts.duel?null:C.STAGES[opts.stage-1];
if(!stage&&!opts.duel){toast('ไม่พบด่านที่เลือก','bad');return}
let deck=S.deck.slice(0,5);const tut=!opts.duel&&opts.stage===1&&!S.tut;
if(tut)deck=[...new Set([1,2,3,...deck])].slice(0,5);if(!deck.length)deck=[1,2,3];
B={opts,stage,stageN:opts.stage||0,duel:opts.duel||null,deck,time:0,speed:S.set.speed,paused:false,tutPause:false,ended:false,endT:0,shown:false,win:false,
auto:false,autoT:0,autoRot:0,bank:0,autoMode:S.set.autoMode||'balanced',autoTarget:null,
wallet:C.ECON.start,inkLv:cl(S.bottle,1,8),charge:0,cd:[0,0,0,0,0],pHp:C.BASEHP,pMax:C.BASEHP,pFlash:0,
eHp:opts.duel?4800:stage.hp,eMax:opts.duel?4800:stage.hp,eFlash:0,players:[],enemies:[],proj:[],words:[],parts:[],decals:[],floats:[],beams:[],slams:[],rains:[],fx:[],
shakeT:0,shakeAmp:0,speedT:0,speedSeed:1,brushWave:null,flashT:0,whiteT:0,domainT:0,
patterns:stage?stage.waves.map(w=>({...w,next:w.start})):[],surgeNext:40,bossDone:false,bonus:0,kills:0,spawns:0,
aiWallet:250,aiLv:cl(S.bottle,1,8),aiCd:{},aiT:0,aiCharge:0,seenToast:false,lastWord:0,bTimer:null,hud:{}};
B.auto=autoOK()&&!!S.set.auto&&!tut;
$('bname').textContent=opts.duel?('ท้าดวล! vs '+opts.duel.name):('ด่าน '+stage.n+' • '+stage.name);
$('pauseOv').classList.add('hide');$('resOv').classList.add('hide');$('banner').classList.remove('on','abyss','rift');
$('pause').querySelector('use').setAttribute('href','#i-pause');
buildBar();show('battle');resize();$('spdTag').textContent='x'+B.speed;$('spd').classList.toggle('fast',B.speed===2);paintAuto();
if(matchMedia('(orientation:portrait)').matches&&'ontouchstart' in window){const h=$('rot');h.classList.remove('hide');setTimeout(()=>h.classList.add('hide'),4200)}
musicState();
banner(opts.duel?('ศึกท้าดวล! vs '+opts.duel.name):('ด่าน '+stage.n+' — '+stage.name),
(opts.duel?'ฐานเพื่อนอยู่ฝั่งขวา ลุย!':(stage.abyss?'ทะเลหมึกคลั่ง — ศัตรูแกร่งกว่าบทแรกหลายเท่า!':(stage.rift?'ระวังมิติรอยแยก — ศัตรูวาร์ปข้ามแนวหน้าได้':'บุกจากฐานซ้าย ยึดฐานผีฝั่งขวา!')))+' • ขวด Lv.'+B.inkLv,2400,
stage&&stage.abyss?'abyss':(stage&&stage.rift?'rift':''));
addWord(640,240,'เริ่ม!!','special');AU.play('siren');if(tut)tutStart()}
function exitBattle(){if(B&&B.bTimer)clearTimeout(B.bTimer);B=null;TUT.on=false;removeAutoStrip();$('tut').classList.add('hide');$('banner').classList.remove('on');nav('menu')}
function buildBar(){const r=$('urow');r.innerHTML='';
B.deck.forEach((id,i)=>{const u=aDef(id),b=document.createElement('button');b.className='ub';b.id='ub'+i;
ensureSprite(u,u.isEvo);if(SPR[u.key])b.appendChild(port(u.key,50));
b.insertAdjacentHTML('beforeend','<span class="c">'+ic('drop',11)+u.cost+'</span><span class="cd"></span><span class="ct"></span><span class="hk">'+(i+1)+'</span>'+(u.isEvo?'<span class="em">⚡</span>':''));
b.addEventListener('click',()=>trySpawn(i));r.appendChild(b)});
for(let i=B.deck.length;i<5;i++){const b=document.createElement('button');b.className='ub empty';b.id='ub'+i;b.textContent='?';b.disabled=true;r.appendChild(b)}
const p=$('upPips');p.innerHTML='';for(let i=0;i<8;i++)p.appendChild(document.createElement('i'));B.hud={}}
function trySpawn(i){if(!B||B.ended||B.paused)return;const id=B.deck[i];if(!id)return;const u=aDef(id),btn=$('ub'+i);
const fail=m=>{if(btn){btn.classList.remove('shake');void btn.offsetWidth;btn.classList.add('shake')}AU.play('error');if(m)toast(m,'warn')};
if(B.cd[i]>0){fail();return}if(B.wallet<u.cost){fail('หมึกไม่พอ!');return}
if(B.players.length>=C.CAP){fail('กองทัพเต็ม '+C.CAP+' ตัว!');return}
B.wallet-=u.cost;B.cd[i]=u.cd;B.players.push(mkUnit('P',u,S.units[id].lv,C.W.pS+rnd(-8,8)));B.spawns++;
puff(C.W.pS,'ink',5);AU.play('spawn');qAdd('spawns',1);S.stats.spawns++;
if(btn){btn.classList.remove('flash');void btn.offsetWidth;btn.classList.add('flash')}
tutNotify(u.proj||u.beam||u.rain?'ranged':'spawn:'+id)}
function tryUpgrade(quiet){if(!B||B.ended||B.paused)return;
if(B.inkLv>=8){if(!quiet&&!B.auto){toast('ขวดหมึก MAX แล้ว','warn');AU.play('error')}return}
const c=ucost(B.inkLv);if(B.wallet<c){if(!quiet&&!B.auto){toast('หมึกไม่พออัปขวด (ต้องการ '+c+')','warn');AU.play('error')}return}
B.wallet-=c;B.inkLv++;addFloat(200,120,'ขวด Lv.'+B.inkLv);
if(B.inkLv>=4){AU.play('boost');if(!quiet)toast('ขวด Lv.'+B.inkLv+' ผลิต '+inc(B.inkLv).toFixed(1)+' หมึก/วิ','good')}else AU.play('upgrade');
tutNotify('upgrade')}
function fireCannon(side){if(!B||B.ended)return;
if(side==='P'){if(B.charge<100){AU.play('error');return}B.charge=0;
B.enemies.forEach(e=>{if(e.dead)return;const d=C.CAN.dmg*(e.def.cannonRes?1-e.def.cannonRes:1);e.hp-=d;e.flashT=.15;e.hpBarT=2;
if(e.def.cannonRes)addWord(e.x,uTop(e),'ดูดซับ!','minor');
if(!e.def.kbImmune){e.kbV=C.CAN.kb;e.stunT=Math.max(e.stunT,C.CAN.stun)}if(e.hp<=0)killUnit(e)});
B.brushWave={t:0,dir:'P'};B.shakeT=.7;B.shakeAmp=14;B.speedT=.6;B.speedSeed=Math.floor(rnd(1,999));B.flashT=.12;
addWord(640,260,'ปาดหมึกพิฆาต!!','special');AU.play('cannon');tutNotify('cannon')}
else{B.aiCharge=0;B.players.forEach(p=>{if(p.dead)return;p.hp-=240;p.flashT=.15;p.hpBarT=2;
if(!p.def.kbImmune){p.kbV=-C.CAN.kb;p.stunT=Math.max(p.stunT,.5)}if(p.hp<=0)killUnit(p)});
B.brushWave={t:0,dir:'E'};B.shakeT=.5;B.shakeAmp=10;addWord(640,260,'ปาดหมึกพิฆาต!!','special');AU.play('cannon')}}
function spawnFoe(key,o){o=o||{};const def=C.FOES[key]||C.BOSSES[key];if(!def)return null;
const mult=def.boss?1:C.ESC(B.stageN||1),u=mkUnit('E',def,1,o.x!==undefined?o.x:C.W.eS+rnd(-15,15));
u.hp=u.maxHp=def.hp*mult;u.atk=def.atk*mult;
if(o.elite){u.hp*=.5;u.maxHp*=.5;u.atk*=.55;u.sc*=.82}
B.enemies.push(u);puff(u.x,def.abyss?'abyss':'ghost',5);
if(!S.seen[key]){S.seen[key]=true;save();if(!B.seenToast){B.seenToast=true;toast('บันทึกศัตรูใหม่ “'+def.n+'” ลงสมุดภาพ','good')}}return u}
function spawnFriend(){const rd=B.duel.units.filter((u,i)=>(B.aiCd[i]||0)<=0&&B.aiWallet>=U(u.id).cost);
if(!rd.length||B.enemies.length>=C.CAP)return;
rd.sort((a,b)=>U(b.id).cost*(.6+Math.random()*.8)-U(a.id).cost*(.6+Math.random()*.8));
const ch=rd[0],d=resolve(ch.id,ch.e),i=B.duel.units.indexOf(ch);ensureSprite(d,ch.e);
B.aiWallet-=d.cost;B.aiCd[i]=d.cd;const u=mkUnit('E',Object.assign({},d,{__friend:true}),ch.lv,C.W.eS+rnd(-10,10));
B.enemies.push(u);puff(u.x,'red',5);AU.play('spawn')}
function spawnAlly(owner){if(!B||B.players.length>=C.CAP)return;
const d=Object.assign({},U(1),{__free:true}),u=mkUnit('P',d,Math.max(1,Math.min(C.MAXLV,owner.lv)),cl(owner.x+rnd(-30,30),150,1130));
B.players.push(u);B.fx.push({type:'circle',x:u.x,t:0,dur:.7});puff(u.x,'gold',10);addFloat(u.x,180,'เสกโล่ฟรี!');AU.play('summon')}
function aiThink(dt){B.aiWallet=Math.min(6700,B.aiWallet+(inc(B.aiLv)*.9+Math.min(10,B.time*.04))*dt);
Object.keys(B.aiCd).forEach(k=>B.aiCd[k]=Math.max(0,B.aiCd[k]-dt));B.aiCharge=Math.min(100,B.aiCharge+C.CAN.rate*.8*dt);
B.aiT-=dt;if(B.aiT<=0){B.aiT=.6;if(B.aiLv<8&&B.aiWallet>ucost(B.aiLv)*2.3){B.aiWallet-=ucost(B.aiLv);B.aiLv++}
spawnFriend();if(B.aiCharge>=100&&B.players.length>=3)fireCannon('E')}}
function bossWave(){const ks=B.stage.boss;ks.forEach((k,i)=>spawnFoe(k,{x:cl(C.W.eS-i*55,140,1140)}));
banner('คำเตือน: ผีบอสปรากฏตัว!!',[...new Set(ks.map(k=>C.BOSSES[k].n))].join(' + '),3000,B.stage.abyss?'abyss':(B.stage.rift?'rift':''));
AU.play('siren');AU.play(ks.includes('inkSovereign')?'domain':(B.stage.abyss?'waveCrash':'roar'));
B.shakeT=Math.max(B.shakeT,.7);B.shakeAmp=B.stage.abyss?20:9}
function doRoar(u){u.roared=true;u.roarT=1.1;u.enraged=true;u.atk*=1.25;
B.players.forEach(p=>{if(!p.dead&&!p.def.kbImmune){p.kbV=-300;p.stunT=Math.max(p.stunT,.5)}});
for(let i=0;i<2;i++)spawnFoe('ninja',{x:cl(u.x+50+i*34,140,1140)});
banner('จักรพรรดิผีคำราม!!','กองทัพเราถูกผลักถอย + ผีเสริมทัพ!',2200,'');addWord(u.x,300,'เปรี้ยง!!','special');B.shakeT=.9;B.shakeAmp=16;AU.play('roar')}
function nearest(u,m){const foes=u.side==='P'?B.enemies:B.players,dir=u.side==='P'?1:-1;let t=null,best=1e9;
for(const f of foes){if(f.dead)continue;const d=(f.x-u.x)*dir;if(d>-34&&d<=u.rng*(m||1)+f.sc*26&&d<best){best=d;t=f}}return t}
function backTarget(u){const foes=u.side==='P'?B.enemies:B.players;let best=null;
for(const f of foes){if(f.dead)continue;const ranged=!!(f.def.proj||f.def.beam||f.def.rain||f.def.ally);
const score=(f.def.boss?1000:0)+(ranged?500:0)+(u.side==='P'?f.x:-f.x);if(!best||score>best.score)best={f,score}}return best?best.f:null}
function doBlink(u,to){const dir=u.side==='P'?1:-1;puff(u.x,'ghost',8);
u.x=cl(to.x-dir*(u.rng*.6+18),140,1140);puff(u.x,'ghost',8);
u.atkCd=Math.min(u.atkCd,.15);addWord(u.x,uTop(u),'วาร์ป!','major');AU.play('blink')}
function startAtk(u,t){u.state='atk';u.st=0;u.atkCd=u.per;u.target=t;u.atkDur=Math.min(.6,u.per*.75);
if(u.def.suicide){u.hitPlan=[{at:.5,boom:true,done:false}];u.atkDur=.62}
else if(u.def.rain)u.hitPlan=[{at:.25,rain:true,done:false}];
else if(u.def.beam)u.hitPlan=[{at:.18,beam:true,done:false}];
else if(u.def.proj)u.hitPlan=[{at:.14,proj:true,done:false}];
else if(u.def.combo){const n=u.def.combo;u.hitPlan=[];for(let i=0;i<n;i++)u.hitPlan.push({at:.08+i*.17,done:false});u.atkDur=.08+(n-1)*.17+.16}
else if(u.def.aoe)u.hitPlan=[{at:.2,aoe:true,done:false}];else u.hitPlan=[{at:.12,done:false}]}
const uTop=u=>Math.min(430,(SPR[u.key]?SPR[u.key].lh:200)*u.sc*C.W.k+30);
function healBase(u){if(u.side!=='P'||!u.def.baseHeal)return;const b=B.pHp;B.pHp=Math.min(B.pMax,B.pHp+u.def.baseHeal);
if(B.pHp>b&&Math.random()<.4)addFloat(C.W.pB,220,'+'+Math.round(B.pHp-b))}
function applyPoison(a,t){if(!a.def.poison||t.dead||t.def.statusImmune)return;
t.poisonT=Math.max(t.poisonT,a.def.poison.dur);t.poisonDps=Math.max(t.poisonDps,a.def.poison.dps);
if(Math.random()<.5){addWord(t.x,uTop(t),'พิษ!','minor');AU.play('poison')}}
function applySink(a,t){if(!a.def.sink||t.dead||t.def.statusImmune)return;const f=t.sinkT<=0;
t.sinkT=Math.max(t.sinkT,a.def.sink);if(f){addWord(t.x,uTop(t),'จมหมึก!','major');AU.play('sink');puff(t.x,'abyss',4)}}
function doHit(u,h){const dir=u.side==='P'?1:-1,foes=u.side==='P'?B.enemies:B.players,bx=u.side==='P'?C.W.eB:C.W.pB,rb=(bx-u.x)*dir<=u.rng+C.W.reach;
if(h.boom){const px=u.x+dir*16;foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-px)<=u.def.suicide.aoe)dealDmg(u,f,u.def.suicide.dmg,{heavy:true})});
puff(u.x,'ink',18);B.slams.push({x:u.x,t:0});addWord(u.x,150,'ตู้ม!!','major');AU.play('heavy');killUnit(u,true);return}
if(h.rain){const t=(u.target&&!u.target.dead)?u.target:nearest(u,1.2),px=t?t.x:cl(u.x+dir*u.rng*.7,60,1220);
B.rains.push({x:px,t:0,delay:.34,dur:1,aoe:u.def.aoe,dmg:u.atk,att:u,frz:u.def.freeze||0,done:false,side:u.side});
addWord(u.x,uTop(u),'ฝนหมึก!','ranged');AU.play('rain');healBase(u);return}
if(h.beam){B.beams.push({t:0,dur:.4,fromX:u.x,side:u.side});
foes.forEach(f=>{if(f.dead)return;dealDmg(u,f,u.atk,{heavy:true});
if(u.def.beamKb&&!f.dead&&!f.def.kbImmune){f.kbV=(u.side==='P'?1:-1)*260;f.stunT=Math.max(f.stunT,.35)}});
addWord(u.x,uTop(u),'เปรี้ยง!','major');AU.play('beam');healBase(u);return}
if(h.proj){const t=u.def.pierceFront?(backTarget(u)||nearest(u,1.2)):((u.target&&!u.target.dead)?u.target:nearest(u,1.2));
B.proj.push({side:u.side,att:u,x:u.x+dir*20,yOff:uTop(u)*.55,tx:t?t.x:(rb?bx:u.x+dir*u.rng),tgt:t,kind:u.def.proj,dmg:u.atk,
aoe:u.def.aoe||0,slow:u.def.slow||0,spd:u.def.proj==='lanefire'?300:(u.def.proj==='shell'?420:(u.def.proj==='abyss'?460:520)),t:0,dead:false});
AU.play(u.def.proj==='arrow'?'arrow':(u.def.proj==='abyss'?'abyssShot':'cast'));addWord(u.x,uTop(u),pick(C.FXW.r),'ranged');return}
if(h.aoe){const t=nearest(u,1.3),px=t?t.x:(rb?bx:u.x+dir*u.rng*.6);let any=false;
foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-px)<=u.def.aoe){dealDmg(u,f,u.atk,{heavy:true});any=true;applyPoison(u,f);applySink(u,f)}});
if(!any&&rb)damageBase(u.side==='P'?'E':'P',u.atk);B.slams.push({x:px,t:0});
addWord(px,120,u.def.sink?'ซัด!!':'ตู้ม!','major');AU.play(u.def.sink?'waveCrash':'heavy');
B.shakeT=Math.max(B.shakeT,.25);B.shakeAmp=Math.max(B.shakeAmp,6);healBase(u);return}
const t=nearest(u,1.3);
if(!t){if(rb){damageBase(u.side==='P'?'E':'P',u.atk);wordMin(u.x,140,pick(C.FXW.n));AU.play('hit');healBase(u)}return}
let d=u.atk,crit=false;if(u.def.crit&&Math.random()<u.def.crit){crit=true;d*=u.def.critX}
dealDmg(u,t,d,{crit,heavy:crit});applyPoison(u,t);applySink(u,t);healBase(u)}
function dealDmg(a,t,d,o){o=o||{};if(t.dead)return;
if(t.def.dodge&&Math.random()<t.def.dodge){addWord(t.x,uTop(t),'เฟี้ยว!','minor');t.x+=(t.side==='P'?-1:1)*18;return}
if(t.def.armor&&!a.def.pierce)d*=t.def.armor;if(a.def.antiGhost&&t.def.ghost)d*=a.def.antiGhost;
t.hp-=d;t.flashT=.12;t.hpBarT=2;
if(t.def.reflect&&a&&!a.dead&&a.side!==t.side){a.hp-=d*t.def.reflect;a.flashT=.1;a.hpBarT=1.6;if(a.hp<=0)killUnit(a)}
if(a.def.leech&&!a.dead)a.hp=Math.min(a.maxHp,a.hp+d*a.def.leech);
t.poise++;if(t.poise>=(t.def.boss?9:3)&&!t.def.kbImmune){t.poise=0;t.kbV=(a.side==='P'?1:-1)*170;t.stunT=Math.max(t.stunT,.22)}
const top=uTop(t);
if(o.crit||o.heavy){addWord(t.x,top,pick(C.FXW.h),'major');AU.play('heavy')}
else if(!a.def.proj&&!a.def.beam){wordMin(t.x,top,pick(C.FXW.n));AU.play('hit')}else AU.play('hit');
if(t.hp<=0)killUnit(t)}
function killUnit(t,noRw){if(t.dead)return;t.dead=true;
const col=t.friend?'red':(t.side==='E'?(t.def.abyss?'abyss':(t.def.poison?'psn':(t.def.look&&t.def.look.gold?'gold':'ghost'))):'ink');
puff(t.x,col,t.def.boss?18:10);
B.decals.push({x:t.x,y:t.y,sc:rnd(.7,1.2)*(t.def.boss?2:1),rot:rnd(0,6),sp:'sp_'+col+Math.floor(rnd(0,4)),a:.5,t:0});
if(B.decals.length>40)B.decals.shift();
if(t.side==='E'){if(!noRw){const b=t.def.bounty||Math.round((t.def.cost||100)*.12);
B.wallet=Math.min(wcap(B.inkLv),B.wallet+b);B.charge=Math.min(100,B.charge+C.CAN.kill);
B.kills++;S.stats.kills++;qAdd('kills',1);addFloat(t.x,uTop(t)*.7,'+'+b);
if(t.def.boss){B.bonus+=C.SOUL.boss;B.shakeT=Math.max(B.shakeT,.35);B.shakeAmp=Math.max(B.shakeAmp,8)}}
addWord(t.x,uTop(t),pick(C.FXW.d),'death')}
else{if(B.duel&&!t.free)B.aiWallet=Math.min(6700,B.aiWallet+(t.def.cost||100)*.06);addWord(t.x,uTop(t),'สลาย!','minor')}
AU.play('death')}
function damageBase(side,d){if(!B||B.ended)return;
if(side==='E'){B.eHp-=d;B.eFlash=.12;if(B.eHp<=0){B.eHp=0;endBattle(true)}}
else{B.pHp-=d;B.pFlash=.12;if(B.pHp<=0){B.pHp=0;endBattle(false)}}}
function endBattle(win){if(B.ended)return;B.ended=true;B.win=win;B.endT=0;B.auto=false;paintAuto();paintAutoStrip();
TUT.on=false;$('tut').classList.add('hide');document.querySelectorAll('.block').forEach(b=>b.classList.remove('block'));
puff(win?C.W.eB:C.W.pB,win?'red':'ink',26);B.shakeT=1;B.shakeAmp=18;B.flashT=.18;
addWord(win?C.W.eB:C.W.pB,300,win?'ตู้ม!!':'เปรี้ยง!!','special');AU.play('cannon');AU.stopMusic();setTimeout(()=>AU.play(win?'win':'lose'),500)}
function showResult(){const win=B.win,duel=!!B.duel,p=$('resPnl');
const mm=String(Math.floor(B.time/60)).padStart(2,'0'),ss=String(Math.floor(B.time%60)).padStart(2,'0');let souls=0,lines=[];
if(win){const base=duel?C.SOUL.duel:C.SOUL.win(B.stageN),first=!duel&&!S.cleared[B.stageN];
souls=base*(first?2:1)+B.bonus;lines.push(['รางวัลฐานแตก','+'+base+(first?' ×2 ครั้งแรก':'')]);
if(B.bonus)lines.push(['โบนัสปราบบอส','+'+B.bonus]);
if(!duel){const was=!S.cleared[B.stageN];S.cleared[B.stageN]=true;
if(was&&B.stageN<C.MAXSTAGE)toast('ปลดล็อกด่าน '+(B.stageN+1),'good');
if(was&&B.stageN===3)toast('ปลดล็อกขวดหมึกถาวรแล้ว','good');
const gift=(sn,ids,label)=>{if(!was||B.stageN!==sn)return;const got=[];
ids.forEach(i=>{if(!S.units[i].unlocked){S.units[i].unlocked=true;got.push(U(i).n)}});if(!got.length)return;save();AU.play('unlock');
setTimeout(()=>modal('<h3>'+label+'</h3><div class="detail"><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap" data-pp></div><div class="desc">'+got.map(esc).join(' + ')+' เข้าร่วมกองทัพคุณพร้อมใช้ทุกโหมด</div></div><div class="ovb"><button class="btn b-red" data-ok>เยี่ยม!</button></div>',
{mount:(m,c2)=>{const pp=m.p.querySelector('[data-pp]');ids.forEach(i=>{if(SPR[U(i).key])pp.appendChild(port(U(i).key,84))});
m.p.querySelector('[data-ok]').addEventListener('click',()=>{AU.play('click');c2();refreshScreen()})}}),900)};
gift(12,[8,9],'ยูนิตบรรพกาลตื่นขึ้น!');gift(18,[10,11],'ยูนิตเหนือเทพเข้าร่วม!');
if(was&&B.stageN===20)setTimeout(()=>toast('จบบทที่ 1 — ประตูสู่ทะเลหมึกคลั่งเปิดแล้ว','good'),1200);
if(was&&B.stageN===30)setTimeout(()=>toast('คุณพิชิตราชันย์ผู้คุมกฎแห่งทะเลหมึกได้!','good'),1200);
if(was)toast('ด่านนี้ใช้ AUTO และกวาดล้างได้แล้ว','good')}
S.stats.wins++;qAdd('wins',1)}
else{souls=Math.floor((duel?C.SOUL.duel:C.SOUL.win(B.stageN||1))*C.SOUL.pity);lines.push(['แต้มปลอบใจ','+'+souls])}
addSouls(souls);checkTitles();save();
let h='<div class="ovt '+(win?'win':'lose')+'">'+(win?(duel?'ชนะเพื่อนขาดลอย!!':(B.stageN===30?'พิชิตรามันย์ทะเลหมึก!!':'ชัยชนะ!!')):'พ่ายแพ้…')+'</div><p class="hint">'+(win?'ฐานผีราบเป็นหน้ากลอง!':'ฐานเราแตก… ลองจัดทีมใหม่ อัปเลเวลยูนิต หรือใช้ตัวเลือดหนาต้านอาณาเขต')+'</p><div class="rows"><div class="r"><span>เวลาที่ใช้</span><b>'+mm+':'+ss+'</b></div><div class="r"><span>กำจัดผี</span><b>'+B.kills+' ตัว</b></div><div class="r"><span>ปล่อยยูนิต</span><b>'+B.spawns+' ตัว</b></div>'+lines.map(l=>'<div class="r"><span>'+l[0]+'</span><b>'+l[1]+'</b></div>').join('')+'</div><div class="souls">'+ic('soul',20)+' +'+souls+' แต้มวิญญาณ</div><div class="ovb">';
if(win&&!duel&&B.stageN<C.MAXSTAGE)h+='<button class="btn b-red" data-next>ด่านต่อไป ▶</button>';
if(win&&!duel)h+='<button class="btn b-teal" data-farm>'+ic('bot',18)+' ฟาร์มด่านนี้ด้วย AUTO</button>';
h+='<button class="btn" data-retry>เล่นซ้ำ</button><button class="btn" data-menu>'+ic('home',18)+' กลับเมนู</button></div>';
p.innerHTML=h;$('resOv').classList.remove('hide');const ro=B.opts;
p.querySelector('[data-retry]').addEventListener('click',()=>{AU.play('click');startBattle(ro)});
p.querySelector('[data-menu]').addEventListener('click',exitBattle);
const nx=p.querySelector('[data-next]');if(nx)nx.addEventListener('click',()=>{AU.play('click');enterStage(B.stageN+1)});
const fa=p.querySelector('[data-farm]');if(fa)fa.addEventListener('click',()=>{S.set.auto=true;save();AU.play('autoOn');startBattle(ro)})}
function updUnit(u,dt){u.flashT=Math.max(0,u.flashT-dt);u.slowT=Math.max(0,u.slowT-dt);u.hpBarT=Math.max(0,u.hpBarT-dt);
u.freezeT=Math.max(0,u.freezeT-dt);u.sinkT=Math.max(0,u.sinkT-dt);if(u.spawnT>0)u.spawnT-=dt;
const sink=u.sinkT>0?.5:1;
if(u.poisonT>0){u.poisonT-=dt;u.hp-=u.poisonDps*dt;u.hpBarT=Math.max(u.hpBarT,.6);
if(Math.random()<dt*3)puff(u.x,'psn',1);if(u.hp<=0){killUnit(u,u.side==='E');return}if(u.poisonT<=0)u.poisonDps=0}
if(u.sinkT>0&&Math.random()<dt*2)puff(u.x,'abyss',1);
if(u.kbV){u.x+=u.kbV*dt;u.kbV*=Math.max(0,1-7*dt);if(Math.abs(u.kbV)<8)u.kbV=0;u.x=cl(u.x,140,1140)}
if(u.freezeT>0){u.state='hurt';return}if(u.stunT>0){u.stunT-=dt;u.state='hurt';return}
if(u.roarT>0){u.roarT-=dt;u.state='atk';u.st=.05;return}
u.atkCd=Math.max(0,u.atkCd-dt*sink);
if(u.def.roar&&!u.roared&&u.hp<u.maxHp*.5){doRoar(u);return}
if(u.def.domain){if(!u.domainShown){u.domainShown=true;B.domainT=1;
banner('อาณาเขตทะเลหมึกกางออก!','ยูนิตฝั่งเราเลือดลดต่อเนื่อง '+u.def.domain.dps+' ต่อวินาที จนกว่าจะล้มราชันย์!',3000,'abyss');
AU.play('domain');B.shakeT=Math.max(B.shakeT,.8);B.shakeAmp=16}B.domainT=1;
B.players.forEach(p=>{if(p.dead)return;p.hp-=u.def.domain.dps*dt;p.hpBarT=Math.max(p.hpBarT,.6);if(p.hp<=0)killUnit(p,true)})}
if(u.def.summon){u.sumT-=dt;if(u.sumT<=0){u.sumT=u.def.summon.every;
for(let i=0;i<(u.def.summon.count||1);i++){const m=spawnFoe(u.def.summon.key,{x:cl(u.x+40+i*34,140,1140),elite:u.def.summon.elite});if(m)puff(m.x,'abyss',8)}
banner('กำลังเสริมจากทะเลหมึก!',u.def.summon.msg||'ศัตรูใหม่ปรากฏตัว!',2200,B.stage&&B.stage.abyss?'abyss':'rift');AU.play('roar')}}
if(u.def.ally){u.allyT-=dt;if(u.allyT<=0){u.allyT=u.def.ally.every;spawnAlly(u);addWord(u.x,uTop(u),'วาดวงเวทย์!','major')}}
if(u.def.foeBlink){u.foeBlinkT-=dt;if(u.foeBlinkT<=0){u.foeBlinkT=u.def.foeBlink;const t=backTarget(u);if(t&&Math.abs(t.x-u.x)>90)doBlink(u,t)}}
if(u.def.blink){u.blinkT-=dt;if(u.blinkT<=0){u.blinkT=4.5;const t=backTarget(u);if(t&&Math.abs(t.x-u.x)>110)doBlink(u,t)}}
if(u.def.purge){u.purgeT-=dt;if(u.purgeT<=0){u.purgeT=u.def.purge.every;let n=0;
B.players.forEach(p=>{if(!p.dead&&(p.sc||1)<=u.def.purge.maxSc){n++;killUnit(p,true);puff(p.x,'abyss',12)}});
B.brushWave={t:0,dir:'E'};addWord(640,240,'คลื่นกวาดล้าง!!','special');
banner('จอมพลปล่อยคลื่นหมึก!','ยูนิตตัวเล็ก '+n+' ตัวถูกกวาดทิ้ง — ใช้ตัวใหญ่ยืนแนว!',2600,'abyss');AU.play('purge');B.shakeT=Math.max(B.shakeT,.9);B.shakeAmp=18}}
if(u.def.inkDrain){u.drainT-=dt;if(u.drainT<=0){u.drainT=u.def.inkDrain;const lost=Math.floor(B.wallet);B.wallet=0;B.bank=0;
addWord(640,210,'หมึกถูกลบ!!','special');banner('มหาเทพลบหมึก!','หยดหมึก '+fmt(lost)+' หายไปเกลี้ยงกระเป๋า!',2200,'');AU.play('drain');
const w=$('wallet');if(w){w.classList.remove('zap');void w.offsetWidth;w.classList.add('zap')}}}
if(u.def.laneWave){u.waveT-=dt;if(u.waveT<=0){u.waveT=u.def.laneWave.every;B.brushWave={t:0,dir:'E'};
B.players.forEach(p=>{if(p.dead)return;dealDmg(u,p,u.atk*(u.def.laneWave.mul||.8),{heavy:true});
if(!p.dead&&!p.def.kbImmune){p.kbV=-340;p.stunT=Math.max(p.stunT,.4)}});
addWord(640,250,'คลื่นกวาดเลน!!','special');banner('คลื่นพู่กันกวาดล้าง!','ทั้งเลนโดนกวาด — ตั้งแนวรับใหม่ด่วน!',2000,'');AU.play('waveCrash')}}
if(u.def.reap){u.reapT-=dt;if(u.reapT<=0){u.reapT=u.def.reap.every;let n=0;
B.players.forEach(p=>{if(!p.dead&&p.hp/p.maxHp<u.def.reap.frac){n++;killUnit(p,true);puff(p.x,'ghost',12)}});
if(n){addWord(640,230,'เกี่ยววิญญาณ!!','special');banner('เคียวเทพความตาย!','ยูนิตเลือดต่ำ '+n+' ตัวถูกเกี่ยวทิ้งทันที!',2200,'');AU.play('erase')}}}
if(u.def.erase){u.eraseT-=dt;if(u.eraseT<=0){u.eraseT=u.def.erase.every;let n=0;
B.players.forEach(p=>{if(!p.dead&&p.hp/p.maxHp<u.def.erase.frac){n++;p.dead=true;puff(p.x,'white',14);addWord(p.x,uTop(p),'ถูกลบ!','major')}});
B.whiteT=.5;addWord(640,220,'ลบกระดาษ!!','special');
banner('พระเจ้าผู้ลบกระดาษลงมือ!','ยูนิตเลือดต่ำกว่า '+Math.round(u.def.erase.frac*100)+'% ถูกลบทิ้ง '+n+' ตัว!',2400,'');AU.play('erase')}}
if(u.def.quake){u.quakeT-=dt;if(u.quakeT<=0){u.quakeT=u.def.quake.every;
B.players.forEach(p=>{if(p.dead)return;dealDmg(u,p,u.def.quake.dmg,{heavy:true});if(!p.dead&&!p.def.kbImmune){p.kbV=-260;p.stunT=Math.max(p.stunT,.3)}});
addWord(640,260,'คลื่นกระแทก!!','special');banner('แรงสั่นสะเทือนทั้งจอ!','ทุกตัวยูนิตโดนดาเมจ!',2200,'');AU.play('quake');B.shakeT=1.1;B.shakeAmp=22;B.whiteT=.28}}
const dir=u.side==='P'?1:-1,bx=u.side==='P'?C.W.eB:C.W.pB,bd=(bx-u.x)*dir;
if(u.state==='atk'){u.st+=dt*sink;for(const h of u.hitPlan)if(!h.done&&u.st>=h.at){h.done=true;doHit(u,h)}
if(u.st>=u.atkDur)u.state='move';return}
const t=nearest(u,1),rb=bd<=u.rng+C.W.reach;
if(t||rb){if(u.atkCd<=0)startAtk(u,t);else u.state='idle'}
else{u.state='move';u.x+=dir*u.spd*(u.slowT>0?.5:1)*sink*dt}}
function updProj(dt){for(const p of B.proj){p.t+=dt;const dir=p.side==='P'?1:-1;
if(p.tgt&&!p.tgt.dead)p.tx=p.tgt.x;p.x+=dir*p.spd*dt;
if((p.x-p.tx)*dir>=0||p.t>3.2){p.dead=true;
const foes=p.side==='P'?B.enemies:B.players,bx=p.side==='P'?C.W.eB:C.W.pB;
if(p.kind==='lanefire'){foes.forEach(f=>{if(!f.dead){dealDmg(p.att,f,p.dmg,{heavy:true});if(!f.def.slowImmune&&!f.def.statusImmune)f.slowT=2}});
addWord(p.tx,160,'เปรี้ยง!','major');puff(p.tx,'red',10)}
else if(p.aoe){let any=false;foes.forEach(f=>{if(!f.dead&&Math.abs(f.x-p.tx)<=p.aoe){dealDmg(p.att,f,p.dmg,{heavy:true});
if(p.slow&&!f.def.slowImmune&&!f.def.statusImmune)f.slowT=p.slow;any=true}});
if(!any&&Math.abs(p.tx-bx)<120)damageBase(p.side==='P'?'E':'P',p.dmg);
addWord(p.tx,140,'ตู้ม!','major');puff(p.tx,'ink',9);B.slams.push({x:p.tx,t:0});AU.play('heavy')}
else{if(p.tgt&&!p.tgt.dead)dealDmg(p.att,p.tgt,p.dmg,{});
else{const n=foes.find(f=>!f.dead&&Math.abs(f.x-p.tx)<45);if(n)dealDmg(p.att,n,p.dmg,{});
else if(Math.abs(p.tx-bx)<120)damageBase(p.side==='P'?'E':'P',p.dmg)}
puff(p.tx,p.kind==='abyss'?'abyss':(p.side==='P'?'ink':'ghost'),3)}}}
B.proj=B.proj.filter(p=>!p.dead)}
function updRains(dt){for(const r of B.rains){r.t+=dt;
if(!r.done&&r.t>=r.delay){r.done=true;const foes=r.side==='P'?B.enemies:B.players;let any=false;
foes.forEach(f=>{if(f.dead||Math.abs(f.x-r.x)>r.aoe)return;any=true;dealDmg(r.att,f,r.dmg,{heavy:true});
if(r.frz&&!f.dead&&!f.def.statusImmune)f.freezeT=Math.max(f.freezeT,r.frz)});
puff(r.x,'ice',12);B.slams.push({x:r.x,t:0});addWord(r.x,150,r.frz?'แช่แข็ง!':'ตู้ม!','major');AU.play(r.frz?'freeze':'heavy');
if(!any&&r.side==='P'&&Math.abs(r.x-C.W.eB)<130)damageBase('E',r.dmg)}}
B.rains=B.rains.filter(r=>r.t<r.dur)}
function update(sim,real){B.words=B.words.filter(w=>(w.t+=real)<w.dur);B.floats=B.floats.filter(f=>(f.t+=real)<f.dur);
B.parts=B.parts.filter(p=>{p.t+=real;p.x+=p.vx*real;p.yOff+=p.vy*real;p.vy+=380*real;p.rot+=p.vr*real;return p.t<p.dur});
B.decals.forEach(d=>{d.t+=real;d.a=Math.max(0,.5*(1-d.t/8))});B.decals=B.decals.filter(d=>d.a>.01);
B.beams=B.beams.filter(b=>(b.t+=real)<b.dur);B.slams=B.slams.filter(s=>(s.t+=real)<.45);B.fx=B.fx.filter(f=>(f.t+=real)<f.dur);
B.shakeT=Math.max(0,B.shakeT-real);B.speedT=Math.max(0,B.speedT-real);B.flashT=Math.max(0,B.flashT-real);
B.whiteT=Math.max(0,B.whiteT-real);B.domainT=Math.max(0,B.domainT-real);B.pFlash=Math.max(0,B.pFlash-real);B.eFlash=Math.max(0,B.eFlash-real);
if(B.brushWave){B.brushWave.t+=real/.5;if(B.brushWave.t>=1)B.brushWave=null}
if(B.ended){B.endT+=real;sim*=.35;if(B.endT>1.05&&!B.shown){B.shown=true;showResult()}}
if(sim<=0)return;B.time+=sim;
if(!B.ended){B.wallet=Math.min(wcap(B.inkLv),B.wallet+inc(B.inkLv)*sim);B.charge=Math.min(100,B.charge+C.CAN.rate*sim);
for(let i=0;i<5;i++)B.cd[i]=Math.max(0,B.cd[i]-sim);
if(B.auto)autoThink(sim);
if(B.duel)aiThink(sim);
else{const ramp=Math.max(.55,1-B.time/300)*(B.stage.abyss?.72:1);
for(const p of B.patterns){let g=0;while(B.time>=p.next&&g++<8){spawnFoe(p.id);p.next+=p.every*ramp}}
if(B.time>=B.surgeNext){B.surgeNext+=40;const n=B.stage.abyss?4:3;
for(let i=0;i<n;i++)spawnFoe(B.stage.abyss?'leviathan':'ghost',{x:cl(C.W.eS-i*28,140,1140)});
banner(B.stage.abyss?'คลื่นหมึกซัดระลอกใหญ่!':'ระลอกผีบุก!',B.stage.abyss?'อสูรคลื่นบุกเพิ่ม 4 ตัว':'เตรียมรับแรงปะทะ',1600,'')}
if(!B.bossDone&&B.stage.boss.length&&B.eHp<=B.eMax*B.stage.bf){B.bossDone=true;bossWave()}}}
for(const u of B.players)if(!u.dead)updUnit(u,sim);
for(const u of B.enemies)if(!u.dead)updUnit(u,sim);
updProj(sim);updRains(sim);B.players=B.players.filter(u=>!u.dead);B.enemies=B.enemies.filter(u=>!u.dead)}
function addWord(x,y,t,c){if(!B)return;const minor=(c==='minor'||c==='ranged');
if(B.words.length>=8){if(minor)return;const i=B.words.findIndex(w=>w.c==='minor'||w.c==='ranged');B.words.splice(i>=0?i:0,1)}
B.words.push({x,y,t,c,tt:0,dur:c==='special'?1.3:(c==='major'?.9:.7),rot:rnd(-.16,.16),size:c==='special'?58:(c==='major'?42:(c==='death'?30:28))})}
function wordMin(x,y,t){if(!B||B.time-B.lastWord<.18)return;B.lastWord=B.time;addWord(x,y,t,'minor')}
function puff(x,col,n){if(!B)return;for(let i=0;i<n;i++)B.parts.push({x:x+rnd(-14,14),yOff:rnd(20,90),vx:rnd(-130,130),vy:rnd(-260,-40),
rot:rnd(0,6),vr:rnd(-6,6),size:rnd(.3,.8),sp:'sp_'+col+Math.floor(rnd(0,4)),t:0,dur:rnd(.5,.9)});
if(B.parts.length>260)B.parts.splice(0,B.parts.length-260)}
function addFloat(x,y,t){if(!B)return;B.floats.push({x,y,t,tt:0,dur:.9});if(B.floats.length>20)B.floats.shift()}
function banner(t,s,d,tone){if(!B)return;const el=$('banner');$('bt').textContent=t;$('bs').textContent=s||'';
el.classList.toggle('abyss',tone==='abyss');el.classList.toggle('rift',tone==='rift');
$('bt').style.color=tone==='abyss'?'#ff9c88':(tone==='rift'?'#4c3195':'var(--red)');
el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
if(B.bTimer)clearTimeout(B.bTimer);B.bTimer=setTimeout(()=>el.classList.remove('on'),d||2600)}
function resize(){const w=$('cwrap');if(!w)return;const r=w.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);
VW=Math.max(50,r.width);VH=Math.max(50,r.height);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
cx.setTransform(DPR,0,0,DPR,0,0);SC=VW/C.W.w;GY=VH*.82}
function drawSea(t){const L=[{y:.06,a:12,f:.010,s:.9,c:'#3a1420',cr:'#8d1a10'},{y:.13,a:16,f:.008,s:1.25,c:'#2a0f18',cr:'#c8281a'},{y:.22,a:20,f:.006,s:1.6,c:'#1a0810',cr:'#ff6a44'}];
L.forEach((l,li)=>{const base=GY+VH*l.y,pts=[];
for(let x=-20;x<=VW+20;x+=18)pts.push([x,base+Math.sin(x*l.f+t*l.s+li)*l.a+Math.sin(x*l.f*2.3+t*l.s*1.7)*l.a*.4]);
cx.save();cx.beginPath();cx.moveTo(-20,VH+20);pts.forEach(p=>cx.lineTo(p[0],p[1]));cx.lineTo(VW+20,VH+20);cx.closePath();
cx.fillStyle=l.c;cx.globalAlpha=.92;cx.fill();cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));
cx.strokeStyle=l.cr;cx.lineWidth=2.4;cx.globalAlpha=.75;cx.stroke();cx.restore()})}
function render(){cx.clearRect(0,0,VW,VH);const rift=B.stage&&B.stage.rift,ab=B.stage&&B.stage.abyss;
const sky=cx.createLinearGradient(0,0,0,GY);
if(ab){sky.addColorStop(0,'#1a0810');sky.addColorStop(.45,'#5a1018');sky.addColorStop(1,'#ff6a44')}
else if(rift){sky.addColorStop(0,'#3a2358');sky.addColorStop(.5,'#6b4bb8');sky.addColorStop(1,'#ffd0e0')}
else{sky.addColorStop(0,'#8fd0ec');sky.addColorStop(.55,'#cfeaf6');sky.addColorStop(1,'#ffedcf')}
cx.fillStyle=sky;cx.fillRect(0,0,VW,GY);cx.fillStyle=ab?'#1a0810':(rift?'#d8c9e8':'#e9dcb6');cx.fillRect(0,GY,VW,VH-GY);
cx.fillStyle=ab?'#ff6a44':(rift?'#8f6ede':'#8cc06e');cx.fillRect(0,GY-3,VW,8);
let sx=0,sy=0;if(B.shakeT>0){const a=B.shakeAmp*(B.shakeT/.7);sx=rnd(-a,a);sy=rnd(-a,a)}
cx.save();cx.translate(sx,sy);
const sk=Math.max(SC,.4);cx.globalAlpha=ab?.5:1;if(SCN.sun)cx.drawImage(SCN.sun.c,VW*.1,Math.max(8,VH*.04),150*sk,150*sk);cx.globalAlpha=1;
const ct=B.time*8;if(SCN.cloud)[[.6,100,.08],[.9,600,.18],[.45,1050,.05]].forEach(c=>{
cx.globalAlpha=ab?.35:.9;cx.drawImage(SCN.cloud.c,(((ct*c[0]+c[1])%1500)-160)*SC,VH*c[2],SCN.cloud.w*SC,SCN.cloud.h*SC);cx.globalAlpha=1});
const hs=Math.max(SC,.45),hills=ab?SCN.hillsA:SCN.hills;if(hills)cx.drawImage(hills.c,0,GY-2-240*hs,VW,240*hs);
const sh=230*Math.max(SC,.45),gr=ab?SCN.groundA:SCN.ground;if(gr)cx.drawImage(gr.c,0,GY+12*Math.max(SC,.45)-sh,VW,sh);
if(ab)drawSea(B.time);
B.decals.forEach(d=>{const s=SCN[d.sp];if(!s)return;cx.save();cx.globalAlpha=d.a;cx.translate(d.x*SC,GY+d.y*SC+4);cx.rotate(d.rot);
const z=48*d.sc*Math.max(SC,.4);cx.drawImage(s.c,-z/2,-z/3,z,z*.7);cx.restore()});
drawBase('P');drawBase('E');
B.slams.forEach(s=>{const k=Math.max(SC,.35),pr=s.t/.45,z=(60+pr*160)*k;cx.globalAlpha=1-pr;
if(SCN.slam)cx.drawImage(SCN.slam.c,s.x*SC-z/2,GY-z*.18,z,z*.375);cx.globalAlpha=1});
[...B.players,...B.enemies].sort((a,b)=>a.y-b.y).forEach(u=>{try{drawUnit(u)}catch(e){}});
B.fx.forEach(f=>{const x=f.x*SC,pr=f.t/f.dur;
if(f.type==='circle'){cx.save();cx.globalAlpha=(1-pr)*.9;cx.strokeStyle='#e0a422';cx.lineWidth=3;
cx.beginPath();cx.ellipse(x,GY,20+pr*60,8+pr*22,0,0,Math.PI*2);cx.stroke();cx.restore()}});
B.rains.forEach(r=>{const pr=cl(r.t/r.delay,0,1),x=r.x*SC,w=r.aoe*SC;
cx.save();cx.globalAlpha=.55*(1-Math.max(0,(r.t-r.delay)/(r.dur-r.delay)));cx.strokeStyle='#5ec8e8';cx.lineWidth=2.4;cx.lineCap='round';
for(let i=0;i<9;i++){const px=x-w+(i/8)*w*2,top=-40+pr*(GY+40);cx.beginPath();cx.moveTo(px,top-46);cx.lineTo(px+4,top);cx.stroke()}cx.restore();
if(r.done){const p2=cl((r.t-r.delay)/(r.dur-r.delay),0,1);cx.save();cx.globalAlpha=(1-p2)*.8;cx.strokeStyle='#a8e8ff';cx.lineWidth=4;
cx.beginPath();cx.ellipse(x,GY,w*(.4+p2*.8),14+p2*26,0,0,Math.PI*2);cx.stroke();cx.restore()}});
B.proj.forEach(p=>{const x=p.x*SC,y=GY-p.yOff*SC;cx.save();cx.translate(x,y);const dir=p.side==='P'?1:-1;
if(p.kind==='arrow'){cx.rotate(dir===1?0:Math.PI);cx.strokeStyle='#16130f';cx.lineWidth=2.6;cx.lineCap='round';
cx.beginPath();cx.moveTo(-14,0);cx.lineTo(12,0);cx.stroke()}
else if(p.kind==='shell'){const r=10*Math.max(SC,.55);cx.rotate(p.t*9*dir);cx.fillStyle='#16130f';cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill()}
else{const big=p.kind==='lanefire',a2=p.kind==='abyss',r=(big||a2?13:7)*Math.max(SC,.5);
const col=a2?'#ff6a44':(p.kind==='hex'?'#6b4bb8':(big?'#c8281a':'#1f9c94'));
cx.shadowColor=col;cx.shadowBlur=12;cx.fillStyle=col;cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.shadowBlur=0}cx.restore()});
B.beams.forEach(b=>{if(!SCN.beam)return;const k=Math.max(SC,.35),pr=b.t/b.dur,fx=b.fromX*SC,h=70*k*(1-pr*.5),y=GY-110*k-h/2;
cx.save();cx.globalAlpha=(1-pr)*.95;
if(b.side==='P'){const len=Math.max(1,VW-fx);cx.translate(fx+len,0);cx.scale(-1,1);cx.drawImage(SCN.beam.c,0,y,len,h)}
else cx.drawImage(SCN.beam.c,0,y,Math.max(1,fx),h);cx.restore()});
if(B.brushWave&&SCN.wave&&SCN.brush){const k=Math.max(SC,.4),pr=B.brushWave.t,w=1400*k,h=180*k,right=B.brushWave.dir==='P';
const x=right?lerp(-w-80,VW+80,pr):lerp(VW+80,-w-80,pr);cx.globalAlpha=.92;cx.drawImage(SCN.wave.c,x,GY-h*.82,w,h);
const bx=right?x+w-220*k:x+40;cx.save();cx.translate(bx+130*k,GY-h*.6);cx.rotate(right?.2:-.2);if(right)cx.scale(-1,1);
cx.drawImage(SCN.brush.c,-130*k,-80*k,260*k,160*k);cx.restore();cx.globalAlpha=1}
B.parts.forEach(p=>{const s=SCN[p.sp];if(!s)return;const z=48*p.size*Math.max(SC,.4);
cx.save();cx.globalAlpha=1-p.t/p.dur;cx.translate(p.x*SC,GY-p.yOff*SC);cx.rotate(p.rot);cx.drawImage(s.c,-z/2,-z/2,z,z);cx.restore()});
cx.textAlign='center';
B.floats.forEach(f=>{const pr=f.tt/f.dur;cx.globalAlpha=1-pr;cx.font='700 '+Math.round(15*Math.max(SC,.7))+'px '+F;
cx.fillStyle=ab?'#ffd6cc':'#3b352d';cx.fillText(f.t,f.x*SC,GY-(f.y+pr*36)*SC);cx.globalAlpha=1});
B.words.forEach(w=>{const pr=w.tt/w.dur;let sc=1;if(pr<.18)sc=1+Math.sin(pr/.18*Math.PI)*.35;
const a=pr>.7?(1-pr)/.3:1,z=w.size*Math.max(SC,.55)*sc;
cx.save();cx.translate(w.x*SC,GY-(w.y+pr*26)*SC);cx.rotate(w.rot);cx.globalAlpha=a;
cx.font='800 '+Math.round(z)+'px '+F;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
if(w.c==='major'||w.c==='special'){cx.strokeStyle='#16130f';cx.lineWidth=Math.max(5,z*.17);cx.strokeText(w.t,0,0);cx.fillStyle=ab?'#ff6a44':'#c8281a'}
else if(w.c==='death'){cx.strokeStyle='#f6f1e6';cx.lineWidth=4;cx.strokeText(w.t,0,0);cx.fillStyle='#6b4bb8'}
else{cx.strokeStyle='#fdfaf2';cx.lineWidth=Math.max(4,z*.2);cx.strokeText(w.t,0,0);cx.fillStyle='#16130f'}
cx.fillText(w.t,0,0);cx.restore()});
if(B.speedT>0){const r=sr(B.speedSeed),a=B.speedT/.6;cx.save();cx.globalAlpha=a*.5;cx.strokeStyle='#16130f';cx.lineCap='round';
for(let i=0;i<40;i++){const ang=r()*Math.PI*2,d=Math.max(VW,VH)*.55,len=(.25+r()*.45)*d;cx.lineWidth=1.5+r()*3;
cx.beginPath();cx.moveTo(VW/2+Math.cos(ang)*d,VH/2+Math.sin(ang)*d);cx.lineTo(VW/2+Math.cos(ang)*(d-len),VH/2+Math.sin(ang)*(d-len));cx.stroke()}cx.restore()}
cx.restore();
if(B.domainT>0){cx.fillStyle='rgba(200,40,26,'+(.1+.05*Math.sin(B.time*3))+')';cx.fillRect(0,0,VW,VH);
cx.save();cx.globalAlpha=.5;cx.strokeStyle='#ff6a44';cx.lineWidth=3;cx.setLineDash([14,10]);cx.strokeRect(10,10,VW-20,VH-20);cx.setLineDash([]);
cx.font='800 '+Math.round(13*Math.max(SC,.7))+'px '+F;cx.fillStyle='#ff9c88';cx.textAlign='center';cx.textBaseline='top';
cx.fillText('อาณาเขตทะเลหมึก — เลือดลดต่อเนื่อง',VW/2,VH-30);cx.restore()}
if(B.flashT>0){cx.fillStyle='rgba(255,253,246,'+(B.flashT/.18*.8)+')';cx.fillRect(0,0,VW,VH)}
if(B.whiteT>0){cx.fillStyle='rgba(253,250,242,'+(B.whiteT/.5*.75)+')';cx.fillRect(0,0,VW,VH)}
cx.strokeStyle=ab?'#8d1a10':'#16130f';cx.lineWidth=4;const m=6,L=26;
[[m,m,1,1],[VW-m,m,-1,1],[m,VH-m,1,-1],[VW-m,VH-m,-1,-1]].forEach(c=>{cx.beginPath();cx.moveTo(c[0]+c[2]*L,c[1]);cx.lineTo(c[0],c[1]);cx.lineTo(c[0],c[1]+c[3]*L);cx.stroke()});
if(B.auto&&!B.ended){cx.save();cx.fillStyle='rgba(22,19,15,.86)';cx.fillRect(12,12,168,25);cx.strokeStyle='#8fdc9f';cx.lineWidth=2.4;cx.strokeRect(12,12,168,25);
cx.font='800 13px '+F;cx.fillStyle='#8fdc9f';cx.textAlign='left';cx.textBaseline='middle';
cx.fillText('AUTO • '+AM(B.autoMode).short,24,25);cx.restore()}}
function drawUnit(u){const s=SPR[u.key];if(!s)return;let k=u.sc*C.W.k*Math.max(SC,.34);
const mh=VH*.8;if(s.lh*k>mh)k=mh/s.lh;const x=u.x*SC;let y=GY+u.y*SC;
if(u.def.float||(u.side==='E'&&!u.friend))y+=Math.sin(B.time*(u.def.float?2.6:3)+u.seed)*4*Math.max(SC,.5);
let fr='idle';if(u.state==='move')fr=(Math.floor(Math.abs(u.x)/22)%2===0)?'walk0':'walk1';
else if(u.state==='atk')fr=u.st<.13?'atk0':'atk1';else if(u.state==='hurt')fr='atk0';
if(u.spawnT>0)k*=.5+.5*(1-Math.pow(1-(1-u.spawnT/.25),3));
const flip=u.side==='E';
if(u.def.ring&&SCN.ring){const rs=140*k*1.15;cx.save();cx.translate(x,y-105*k);cx.rotate(B.time*1.4+u.seed);
cx.globalAlpha=.8;cx.drawImage(SCN.ring.c,-rs/2,-rs/2,rs,rs);cx.restore()}
if(u.def.boss&&SCN.aura){const a=220*k*(1+Math.sin(B.time*2+u.seed)*.06);cx.save();cx.globalAlpha=u.enraged?.95:.6;
cx.drawImage((u.def.abyss?SCN.auraA:SCN.aura).c,x-a/2,y-110*k-a/2,a,a);cx.restore()}
const sp=s.fr[fr]||s.fr.idle,w=s.lw*k,h=s.lh*k;
cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.drawImage(sp,-w/2,-(s.lh-10)*k,w,h);cx.restore();
const ov=(c,a)=>{cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.globalAlpha=a;cx.drawImage(tint(sp,c),-w/2,-(s.lh-10)*k,w,h);cx.restore()};
if(u.friend)ov('#c8281a',.3);if(u.slowT>0)ov('#1f9c94',.4);if(u.freezeT>0)ov('#5ec8e8',.55);
if(u.poisonT>0)ov('#8ad06a',.35+.15*Math.sin(B.time*8));if(u.sinkT>0)ov('#2a1420',.5);
if(u.flashT>0)ov('#ffffff',u.flashT/.12*.85);
if(u.sinkT>0){cx.save();cx.font='800 '+Math.round(10*Math.max(SC,.6))+'px '+F;cx.fillStyle='#ff9c88';cx.textAlign='center';cx.fillText('จมหมึก',x,y-h-16);cx.restore()}
if(u.hp<u.maxHp&&u.hpBarT>0){const bw=36*Math.max(SC,.6),bh=5,yy=y-h-4;cx.globalAlpha=Math.min(1,u.hpBarT);
cx.fillStyle='#16130f';cx.fillRect(x-bw/2-1,yy-1,bw+2,bh+2);cx.fillStyle=u.side==='P'?'#e0a422':'#ff6a44';
cx.fillRect(x-bw/2,yy,bw*cl(u.hp/u.maxHp,0,1),bh);cx.globalAlpha=1}}
function drawBase(side){const isP=side==='P',bx=(isP?C.W.pB:C.W.eB)*SC,k=Math.max(SC,.34)*.85;
const rift=B.stage&&B.stage.rift,ab=B.stage&&B.stage.abyss;
const scn=isP?SCN.fort:(B.duel?SCN.fortD:(ab?SCN.towerA:(rift?SCN.towerR:SCN.tower)));if(!scn)return;
const w=scn.w*k,h=scn.h*k,hp=isP?B.pHp:B.eHp,max=isP?B.pMax:B.eMax,fl=isP?B.pFlash:B.eFlash;
cx.save();cx.translate(bx,GY);if(!isP)cx.scale(-1,1);cx.drawImage(scn.c,-w/2,-h+10*k,w,h);
if(hp<max*.5&&SCN.cracks){cx.globalAlpha=.8;cx.drawImage(SCN.cracks.c,-w*.35,-h*.75,w*.7,h*.65);cx.globalAlpha=1}
if(fl>0){cx.globalAlpha=fl/.12*.7;cx.drawImage(tint(scn.c,'#fff'),-w/2,-h+10*k,w,h);cx.globalAlpha=1}cx.restore();
const bw=Math.min(220,VW*.3),bh=18,bcx=cl(bx,bw/2+6,VW-bw/2-6),by=Math.max(46,GY-h-14);
cx.fillStyle='#fdfaf2';cx.fillRect(bcx-bw/2,by,bw,bh);cx.fillStyle=isP?'#16130f':(ab?'#8d1a10':(rift?'#4c3195':'#6a5a8f'));
cx.fillRect(bcx-bw/2+2,by+2,(bw-4)*cl(hp/max,0,1),bh-4);if(SCN.bar)cx.drawImage(SCN.bar.c,bcx-bw/2-2,by-3,bw+4,bh+6);
cx.font='700 '+Math.round(13*Math.max(SC,.8))+'px '+F;cx.textAlign='center';cx.textBaseline='bottom';cx.lineJoin='round';
const nm=isP?(S.name+' • ฐานขี้ก้างแมน'):(B.duel?B.duel.name:(ab?'ฐานทะเลหมึกคลั่ง':(rift?'ฐานรอยแยกหมึก':'ฐานผีขี้ก้าง')));
cx.strokeStyle=ab?'#1a0810':'#f6f1e6';cx.lineWidth=4;cx.strokeText(nm,bcx,by-4);cx.fillStyle=ab?'#ffd6cc':'#16130f';cx.fillText(nm,bcx,by-4);
cx.font='600 '+Math.round(11*Math.max(SC,.8))+'px '+F;cx.fillStyle=ab?'#ff9c88':'#3b352d';cx.textBaseline='top';cx.fillText(fmt(hp)+' / '+fmt(max),bcx,by+bh+2)}
function hud(){const H=B.hud,w=Math.floor(B.wallet);
if(H.w!==w){H.w=w;$('wAmt').textContent=fmt(w)}
const cap=wcap(B.inkLv);if(H.cap!==cap){H.cap=cap;$('wCap').textContent='/ '+fmt(cap)}
if(H.lv!==B.inkLv){H.lv=B.inkLv;$('upLv').textContent='Lv.'+B.inkLv;
[...$('upPips').children].forEach((p,i)=>p.classList.toggle('on',i<B.inkLv));$('upCost').textContent=B.inkLv>=8?'MAX':ucost(B.inkLv);
const r=$('wRate');r.textContent='+'+inc(B.inkLv).toFixed(1)+'/วิ'+(B.inkLv>=4?' ⚡':'');r.classList.toggle('hot',B.inkLv>=4)}
const ud=B.inkLv>=8||B.wallet<ucost(B.inkLv);if(H.ud!==ud){H.ud=ud;$('upBtn').disabled=ud}
const ch=Math.floor(B.charge);if(H.ch!==ch){H.ch=ch;$('canPct').textContent=ch+'%';
$('canRing').style.background='conic-gradient(rgba(200,40,26,.55) '+ch+'%,rgba(22,19,15,.08) '+ch+'%)';$('canBtn').classList.toggle('rdy',ch>=100)}
B.deck.forEach((id,i)=>{const b=$('ub'+i);if(!b)return;const u=U(id),cd=B.cd[i],pct=cd>0?Math.round(cd/u.cd*100):0;
if(H['c'+i]!==pct){H['c'+i]=pct;b.querySelector('.cd').style.height=pct+'%'}
const t=cd>0?cd.toFixed(1):'';if(H['t'+i]!==t){H['t'+i]=t;b.querySelector('.ct').textContent=t}
const cant=B.wallet<u.cost;if(H['a'+i]!==cant){H['a'+i]=cant;b.classList.toggle('no',cant)}
const rd=cd<=0&&!cant;if(H['r'+i]!==rd){H['r'+i]=rd;b.classList.toggle('rdy',rd)}
const want=!!(B.auto&&B.autoTarget&&B.autoTarget.i===i);
if(H['w'+i]!==want){H['w'+i]=want;b.style.outline=want?'3px solid var(--gold)':'';b.style.outlineOffset=want?'2px':''}});
const tm=Math.floor(B.time);if(H.tm!==tm){H.tm=tm;$('btime').textContent=String(Math.floor(tm/60)).padStart(2,'0')+':'+String(tm%60).padStart(2,'0')}
if(H.k!==B.kills){H.k=B.kills;$('bkill').querySelector('b').textContent=B.kills}
const tag=(B.auto?'AUTO • ':'')+(B.duel?('ท้าดวล! vs '+B.duel.name):('ด่าน '+B.stageN+' • '+(B.stage?B.stage.name:'')));
if(H.tag!==tag){H.tag=tag;$('bname').textContent=tag}
paintAutoStrip()}
const TUT={on:false,step:0,steps:[
{tg:()=>$('ub0'),ev:'spawn:1',html:'<b>[สำคัญ!]</b> กดปุ่มปล่อย <b>ขี้ก้างโล่กระดาษ</b> เพื่อยันแนวหน้าไว้'},
{tg:()=>$('upBtn'),ev:'upgrade',html:'<b>[สำคัญ!]</b> กด <b>อัปเกรดขวดหมึก</b> มุมซ้ายล่าง เพื่อผลิตหมึกเร็วขึ้น',grant:()=>{B.wallet=Math.max(B.wallet,ucost(B.inkLv)+30)}},
{tg:()=>{const i=B.deck.indexOf(3);return $('ub'+(i>=0?i:2))},ev:'ranged',html:'สะสมหมึกแล้วปล่อย <b>ตัวโจมตีระยะไกล</b> มาช่วยยิงจากแนวหลัง',grant:()=>{B.wallet=Math.max(B.wallet,360)}},
{tg:()=>$('canBtn'),ev:'cannon',html:'<b>[สำคัญ!]</b> เกจ <b>พู่กันพิฆาต</b> เต็ม 100% เมื่อกดยิงจะกวาดและผลักผีทั้งฉาก',grant:()=>{B.charge=100}}]};
function tutStart(){TUT.on=true;TUT.step=0;tutShow()}
function tutShow(){if(!B||!TUT.on)return;if(TUT.step===1&&B.inkLv>=8){TUT.step++;tutShow();return}
const s=TUT.steps[TUT.step];B.tutPause=true;if(s.grant)s.grant();$('tut').classList.remove('hide');
$('tStep').textContent='ขั้นที่ '+(TUT.step+1)+'/4 • เกมหยุดชั่วคราว';$('ttx').innerHTML=s.html;
document.querySelectorAll('#bbar button,#spd,#pause,#auto').forEach(b=>b.classList.add('block'));
const t=s.tg();if(t)t.classList.remove('block');requestAnimationFrame(tutPos)}
function tutPos(){if(!TUT.on||!B)return;const t=TUT.steps[TUT.step].tg();if(!t)return;
const r=t.getBoundingClientRect(),p=7,s=$('spot');s.style.left=(r.left-p)+'px';s.style.top=(r.top-p)+'px';
s.style.width=(r.width+p*2)+'px';s.style.height=(r.height+p*2)+'px';
const b=$('bub'),bw=b.offsetWidth,bh=b.offsetHeight,cxp=r.left+r.width/2;
b.style.left=cl(cxp-bw/2,8,window.innerWidth-bw-8)+'px';b.style.top=Math.max(8,r.top-p-bh-18)+'px'}
function tutNotify(e){if(!TUT.on||!B)return;if(e!==TUT.steps[TUT.step].ev)return;TUT.step++;if(TUT.step>=TUT.steps.length)tutEnd(true);else tutShow()}
function tutEnd(done){TUT.on=false;if(B)B.tutPause=false;$('tut').classList.add('hide');
document.querySelectorAll('.block').forEach(b=>b.classList.remove('block'));S.tut=true;save();
if(done){toast('จบการสอน! ลุยให้เต็มที่ ขี้ก้างแมน','good');AU.play('unlock')}}
const DEV={open:false},SEC={n:0,first:0};
function secretTap(){const now=performance.now();if(SEC.n===0||now-SEC.first>3000){SEC.n=0;SEC.first=now}
SEC.n++;if(SEC.n>=5){SEC.n=0;SEC.first=0;if(DEV.open)openDev();else devGate()}}
function devGate(){modal('<h3>'+ic('key',21)+' ยืนยันตัวตน</h3><p class="hint">พื้นที่สำหรับผู้พัฒนาเกมเท่านั้น</p><div style="display:flex;gap:8px"><input id="pw" class="inp" type="password" maxlength="24" placeholder="รหัสผ่าน" autocomplete="off"><button id="go" class="btn b-red">เข้าสู่ระบบ</button></div>',
{mount:(p,close)=>{const i=p.querySelector('#pw');const go=()=>{if(String(i.value||'').trim().toLowerCase()===ADMIN_PASS){close();openDev()}else close()};
p.querySelector('#go').addEventListener('click',go);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});setTimeout(()=>i.focus(),120)}})}
function paintDev(){const b=$('admB');if(!b)return;const inB=!!B&&screen==='battle';
b.innerHTML='<div class="ag"><button class="btn b-sm b-gold" data-a="souls">'+ic('soul',15)+' เสกแต้มวิญญาณ +10,000</button><button class="btn b-sm b-blue" data-a="ink" '+(inB?'':'disabled')+'>'+ic('drop',15)+' เติมหมึกเต็มในฉาก</button><button class="btn b-sm b-teal" data-a="unlock">'+ic('shield',15)+' ปลดล็อกด่าน 1-30 และยูนิตทั้งหมด</button><button class="btn b-sm b-violet" data-a="cuts">'+ic('film',15)+' ปลดล็อกคัทซีนทั้งหมด</button><button class="btn b-sm b-gold" data-a="lv">'+ic('evo',15)+' อัปเลเวลยูนิตทุกตัว +5</button><button class="btn b-sm b-gold" data-a="gift">'+ic('gift',15)+' รีเซ็ตของขวัญเบต้า</button><button class="btn b-sm b-red" data-a="win" '+(inB?'':'disabled')+'>'+ic('play',15)+' ชนะด่านทันที</button><button class="btn b-sm b-red" data-a="boss" '+(inB?'':'disabled')+'>'+ic('skull',15)+' เสกบอสประจำด่าน</button><button class="btn b-sm b-teal" data-a="daily">'+ic('quest',15)+' รีเซ็ตภารกิจและกวาดล้าง</button></div><p class="an">ลากแถบหัวเพื่อเลื่อน • กด “–” เพื่อย่อ</p>';
b.querySelectorAll('[data-a]').forEach(x=>x.addEventListener('click',()=>devAct(x.dataset.a)))}
function openDev(){DEV.open=true;$('adm').classList.remove('hide');paintDev();AU.play('unlock');toast('เปิดแผงผู้พัฒนาแล้ว','good')}
function devAct(k){const inB=!!B&&screen==='battle';
switch(k){case'souls':addSouls(10000);AU.play('coin');toast('เสก +10,000 แต้มวิญญาณ','good');refreshScreen();break;
case'ink':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}B.wallet=wcap(B.inkLv);AU.play('boost');break;
case'unlock':for(let i=1;i<=C.MAXSTAGE;i++)S.cleared[i]=true;C.UNITS.forEach(u=>S.units[u.id].unlocked=true);C.CUTS.forEach(c=>S.cuts[c.id]=true);
save();checkTitles();badges();refreshScreen();AU.play('unlock');toast('ปลดล็อกด่าน 1-30 ยูนิต 11 ตัว และคัทซีนทั้งหมดแล้ว','good');break;
case'cuts':C.CUTS.forEach(c=>S.cuts[c.id]=true);save();badges();refreshScreen();AU.play('reveal');toast('ปลดล็อกคัทซีนทั้งหมด — ดูย้อนหลังได้ในหอจดหมายเหตุ','good');break;
case'lv':C.UNITS.forEach(u=>{const s=S.units[u.id];s.lv=cl(s.lv+5,1,C.MAXLV)});save();checkTitles();badges();refreshScreen();AU.play('upgrade');toast('อัปเลเวลทุกตัว +5 แล้ว','good');break;
case'gift':S.gift='';S.letterSeen=false;save();badges();refreshScreen();AU.play('gift');toast('รีเซ็ตของขวัญเบต้าแล้ว','good');break;
case'win':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}if(B.ended){toast('ฉากนี้จบแล้ว','warn');break}B.eHp=0;endBattle(true);break;
case'boss':if(!inB){toast('ต้องอยู่ในฉากต่อสู้','warn');break}
if(B.stage&&B.stage.boss.length){B.bossDone=true;bossWave()}else{spawnFoe('inkSovereign');banner('เสกบอสทดสอบ!!','ราชันย์ผู้คุมกฎแห่งทะเลหมึก',2600,'abyss')}
AU.play('roar');toast('เสกบอสออกมาแล้ว','good');break;
case'daily':S.quests={date:today(),kills:0,spawns:0,wins:0,claimed:[false,false,false],bonus:false};S.sweep={date:today(),used:0};
save();badges();refreshScreen();AU.play('upgrade');toast('รีเซ็ตภารกิจและสิทธิ์กวาดล้างแล้ว','good');break}paintDev()}
function devDrag(){const p=$('adm'),h=$('admH');let on=false,sx=0,sy=0,ox=0,oy=0;
h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=true;const r=p.getBoundingClientRect();
ox=r.left;oy=r.top;sx=e.clientX;sy=e.clientY;p.style.left=ox+'px';p.style.top=oy+'px';p.style.right='auto';
try{h.setPointerCapture(e.pointerId)}catch(_){}h.style.cursor='grabbing'});
h.addEventListener('pointermove',e=>{if(!on)return;p.style.left=cl(ox+e.clientX-sx,4,Math.max(4,window.innerWidth-p.offsetWidth-4))+'px';
p.style.top=cl(oy+e.clientY-sy,4,Math.max(4,window.innerHeight-44))+'px'});
const end=()=>{on=false;h.style.cursor='grab'};h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
$('admMin').addEventListener('click',()=>{const m=p.classList.toggle('mini');$('admMin').textContent=m?'+':'–';AU.play('click')});
$('admX').addEventListener('click',()=>{p.classList.add('hide');AU.play('click')})}
function pause(f){if(!B||B.ended||TUT.on)return;B.paused=f!==undefined?f:!B.paused;
$('pauseOv').classList.toggle('hide',!B.paused);$('pause').querySelector('use').setAttribute('href',B.paused?'#i-play':'#i-pause');
if(B.paused)AU.stopMusic();else musicState();AU.play('click')}
function toggleSpeed(){if(!B)return;B.speed=B.speed===1?2:1;S.set.speed=B.speed;save();
$('spdTag').textContent='x'+B.speed;$('spd').classList.toggle('fast',B.speed===2);AU.play('click');toast('ความเร็วเกม x'+B.speed)}
function bind(){
$('mute').addEventListener('click',()=>{AU.init();AU.setMute(!S.set.mute);AU.play('click')});
$('art').addEventListener('click',()=>{const i=C.ARTS.findIndex(a=>a.id===S.set.art);applyArt(C.ARTS[(i+1)%C.ARTS.length].id,true)});
document.querySelectorAll('#artSeg .btn').forEach(b=>b.addEventListener('click',()=>applyArt(b.dataset.art,true)));
$('auto').addEventListener('click',toggleAuto);$('spd').addEventListener('click',toggleSpeed);$('pause').addEventListener('click',()=>pause());
$('play').addEventListener('click',()=>nav('stages'));$('bGift').addEventListener('click',()=>{AU.play('click');openGift()});
$('bLetter').addEventListener('click',openLetter);$('bDeck').addEventListener('click',()=>nav('deck'));
$('bCamp').addEventListener('click',()=>{campTab='up';nav('camp')});$('bEvo').addEventListener('click',()=>{campTab='evo';nav('camp')});
$('bBook').addEventListener('click',()=>nav('book'));$('bQuest').addEventListener('click',()=>{AU.play('click');openQuests()});
$('bDuel').addEventListener('click',()=>{AU.play('click');openDuel()});$('bPatch').addEventListener('click',()=>{AU.play('click');openPatch()});
$('bReset').addEventListener('click',()=>{AU.play('error');openReset()});$('prof').addEventListener('click',()=>{AU.play('click');openProfile()});
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>nav('menu')));
$('tabUp').addEventListener('click',()=>setCampTab('up'));$('tabEvo').addEventListener('click',()=>setCampTab('evo'));
$('tabGa').addEventListener('click',()=>setCampTab('ga'));$('tabBot').addEventListener('click',()=>setCampTab('bot'));
$('tabP').addEventListener('click',()=>setBookTab('P'));$('tabE').addEventListener('click',()=>setBookTab('E'));$('tabCut').addEventListener('click',()=>setBookTab('C'));
$('upBtn').addEventListener('click',()=>tryUpgrade());
$('canBtn').addEventListener('click',()=>{if(B&&!B.paused)fireCannon('P')});
$('bResume').addEventListener('click',()=>pause(false));$('bRestart').addEventListener('click',()=>{const o=B.opts;pause(false);startBattle(o)});
$('bQuit').addEventListener('click',()=>{pause(false);exitBattle()});$('tSkip').addEventListener('click',()=>{AU.play('click');tutEnd(false)});
['cred1','cred2','ver'].forEach(id=>{const e=$(id);if(e)e.addEventListener('click',secretTap)});devDrag();
document.addEventListener('pointerdown',()=>{AU.init();if(!AU.mute&&AU.music.kind===null)musicState()},{passive:true});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){if(modals.length){closeTop();return}if(!$('cut').classList.contains('hide'))return;
if(screen==='battle'&&B&&!B.ended&&!TUT.on)pause();return}
if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
if(!$('cut').classList.contains('hide')){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('cutgo').click()}return}
if(e.key==='m'||e.key==='M'){AU.init();AU.setMute(!S.set.mute);return}
if(e.key==='t'||e.key==='T'){const i=C.ARTS.findIndex(a=>a.id===S.set.art);applyArt(C.ARTS[(i+1)%C.ARTS.length].id,true);return}
if((e.key==='`'||e.key==='~')&&DEV.open){openDev();return}
if(screen!=='battle'||!B)return;
if(e.key==='a'||e.key==='A'){toggleAuto();return}
if(e.key==='p'||e.key==='P'){pause();return}
if(e.key==='z'||e.key==='Z'){const i=AUTO_MODES.findIndex(m=>m.id===(B.autoMode||'balanced'));setAutoMode(AUTO_MODES[(i+1)%AUTO_MODES.length].id);return}
if(B.paused||B.ended)return;
if(e.key>='1'&&e.key<='5')trySpawn(+e.key-1);
else if(e.key==='u'||e.key==='U')tryUpgrade();
else if(e.key===' '){e.preventDefault();fireCannon('P')}});
window.addEventListener('resize',()=>{resize();tutPos()});
if(window.ResizeObserver)new ResizeObserver(()=>{resize();tutPos()}).observe($('cwrap'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(B&&!B.ended&&!B.paused&&!TUT.on)pause(true);save()}
else{swReset();if(screen==='stages')rStages()}});
window.addEventListener('beforeunload',()=>{try{localStorage.setItem(C.KEY,JSON.stringify(S))}catch(e){}});
$('cwrap').addEventListener('contextmenu',e=>e.preventDefault());
AU.onMute=m=>{S.set.mute=m;save();if(!m)musicState();paintMute()}}
let lastT=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
if(B&&screen==='battle'){const sim=(B.paused||B.tutPause)?0:dt*B.speed;
try{update(sim,dt);render();hud()}catch(err){errBar('loop → '+(err&&err.message||err));
cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#2a2036';cx.fillRect(0,0,VW,VH);
cx.textAlign='center';cx.textBaseline='middle';cx.font='800 20px '+F;cx.fillStyle='#ffdd93';
cx.fillText('ฉากต่อสู้ขัดข้องชั่วคราว',VW/2,VH/2-14);cx.font='600 13px '+F;cx.fillStyle='#eafff2';
cx.fillText('กด P แล้วเริ่มด่านใหม่ได้ทันที',VW/2,VH/2+16)}}}
function titleSun(){const c=$('sun'),rc=RC(c),o={stroke:'rgba(224,164,34,.22)',strokeWidth:3,roughness:2.4,seed:55};
for(let i=0;i<30;i++){const a=i/30*Math.PI*2;rc.line(300+Math.cos(a)*110,300+Math.sin(a)*110,300+Math.cos(a)*(240+(i%3)*26),300+Math.sin(a)*(240+(i%3)*26),o)}
rc.circle(300,300,200,{...o,stroke:'rgba(200,40,26,.18)'})}
function endBoot(){const b=$('boot');if(b){b.classList.add('gone');setTimeout(()=>{if(b.parentNode)b.remove()},600)}}
async function boot(){
setTimeout(endBoot,12000);
cv=$('cv');cx=cv.getContext('2d');load();qReset();swReset();
verBump=!!(S.lastVer&&S.lastVer!==APP_VERSION);S.lastVer=APP_VERSION;save();AU.mute=S.set.mute;
safe('art',()=>applyArt(S.set.art,false));
const msgs=['กำลังจุ่มพู่กัน…','กำลังรีดกระดาษมังงะ…','กำลังฉีกมิติรอยแยก…','กำลังปลุกทะเลหมึกคลั่ง…','กำลังเรียกราชันย์ผู้คุมกฎ…'];
try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))])}catch(e){}
const tasks=[buildScenery,...bakeAll(),titleSun];
for(let i=0;i<tasks.length;i++){try{tasks[i]()}catch(e){errBar('วาดรูป['+i+'] → '+(e&&e.message||e))}
const bar=$('bootbar'),msg=$('bootmsg');
if(bar)bar.style.width=Math.round((i+1)/tasks.length*100)+'%';
if(msg)msg.textContent=msgs[Math.min(msgs.length-1,Math.floor(i/tasks.length*msgs.length))]+' ('+Math.round((i+1)/tasks.length*100)+'%)';
if(i%4===0)await nf()}
safe('KK',()=>{window.KK={RC,SPR,SCN,tint,port,bake,getS:()=>S,save,refresh:refreshScreen,F}});
safe('bind',bind);safe('paint',()=>{paintMute();paintAuto()});
$('spdTag').textContent='x'+S.set.speed;$('spd').classList.toggle('fast',S.set.speed===2);$('ver').textContent='v'+APP_VERSION;
safe('titles',checkTitles);safe('show',()=>show('menu'));
if(!document.querySelector('.scr.on'))$('s-menu').classList.add('on');
safe('resize',resize);requestAnimationFrame(loop);endBoot();
if(!window.CUT)errBar('ไม่พบ cutscenes.js — คัทซีนและหอจดหมายเหตุจะใช้ไม่ได้');
const f=parseDuel();
if(f)setTimeout(()=>receiveDuel(f),500);
else{if(new URLSearchParams(location.search).get('duel')){toast('ลิงก์ท้าดวลไม่ถูกต้อง','bad');cleanURL()}
if(!S.letterSeen){S.letterSeen=true;save();setTimeout(openLetter,700)}
else if(verBump)setTimeout(()=>toast('อัปเดต v'+APP_VERSION+' • ขวด Lv.8 = 110 หมึก/วิ เก็บได้ 6,700','good'),700)}}
boot().catch(e=>{errBar('boot → '+(e&&e.message||e));endBoot();try{show('menu')}catch(_){}});
})();