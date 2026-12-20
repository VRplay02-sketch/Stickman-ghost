/* ตัวเชื่อมชื่อคำสั่งวาด: ทำให้ Rough.js ของจริงรองรับชื่อสั้นที่เกมใช้
   ต้องโหลดหลัง rough.js แต่ก่อน game.js — แก้ปัญหา rc.poly / rc.rect is not a function */
(function(){'use strict';
function alias(o){
 if(!o||o.__kkAlias)return o;
 try{Object.defineProperty(o,'__kkAlias',{value:true,enumerable:false})}catch(e){o.__kkAlias=true}
 if(typeof o.poly!=='function'&&typeof o.polygon==='function')o.poly=function(p,opt){return o.polygon(p,opt)};
 if(typeof o.rect!=='function'&&typeof o.rectangle==='function')o.rect=function(x,y,w,h,opt){return o.rectangle(x,y,w,h,opt)};
 if(typeof o.polygon!=='function'&&typeof o.poly==='function')o.polygon=function(p,opt){return o.poly(p,opt)};
 if(typeof o.rectangle!=='function'&&typeof o.rect==='function')o.rectangle=function(x,y,w,h,opt){return o.rect(x,y,w,h,opt)};
 return o}

function fallback(cv){
 const x=cv.getContext('2d');
 let seed=7;
 const rng=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 function style(o){x.strokeStyle=(o&&o.stroke)||'#16130f';x.lineWidth=(o&&o.strokeWidth)||2;x.lineCap='round';x.lineJoin='round'}
 function fill(p,o){if(!o||!o.fill)return;x.save();x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));
  x.closePath();x.globalAlpha=o.fillStyle==='solid'?.95:.28;x.fillStyle=o.fill;x.fill();x.restore()}
 function jl(a,b,c,d,o){const j=((o&&o.roughness)||1.5)*1.2;
  for(let k=0;k<2;k++){x.beginPath();x.moveTo(a+(rng()-.5)*j,b+(rng()-.5)*j);
   x.quadraticCurveTo((a+c)/2+(rng()-.5)*j*2,(b+d)/2+(rng()-.5)*j*2,c+(rng()-.5)*j,d+(rng()-.5)*j);x.stroke()}}
 const api={
  line(a,b,c,d,o){seed=(o&&o.seed)||7;style(o);jl(a,b,c,d,o)},
  rect(a,b,w,h,o){seed=(o&&o.seed)||7;style(o);fill([[a,b],[a+w,b],[a+w,b+h],[a,b+h]],o);
   jl(a,b,a+w,b,o);jl(a+w,b,a+w,b+h,o);jl(a+w,b+h,a,b+h,o);jl(a,b+h,a,b,o)},
  poly(p,o){seed=(o&&o.seed)||7;style(o);fill(p,o);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];jl(a[0],a[1],b[0],b[1],o)}},
  circle(cx,cy,d,o){seed=(o&&o.seed)||7;style(o);const r=d/2,p=[];
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2;p.push([cx+Math.cos(a)*r*(1+(rng()-.5)*.05),cy+Math.sin(a)*r*(1+(rng()-.5)*.05)])}
   fill(p,o);for(let k=0;k<2;k++){x.beginPath();p.forEach((q,i)=>{const jx=q[0]+(rng()-.5)*1.5,jy=q[1]+(rng()-.5)*1.5;
    i?x.lineTo(jx,jy):x.moveTo(jx,jy)});x.closePath();x.stroke()}},
  ellipse(cx,cy,w,h,o){seed=(o&&o.seed)||7;style(o);const p=[];
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2;p.push([cx+Math.cos(a)*w/2*(1+(rng()-.5)*.05),cy+Math.sin(a)*h/2*(1+(rng()-.5)*.05)])}
   fill(p,o);x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.stroke()},
  curve(p,o){seed=(o&&o.seed)||7;style(o);const j=(o&&o.roughness)||1.5;
   for(let k=0;k<2;k++){x.beginPath();x.moveTo(p[0][0]+(rng()-.5)*j,p[0][1]+(rng()-.5)*j);
    for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;
     x.quadraticCurveTo(p[i][0]+(rng()-.5)*j,p[i][1]+(rng()-.5)*j,mx,my)}
    const l=p[p.length-1];x.lineTo(l[0]+(rng()-.5)*j,l[1]+(rng()-.5)*j);x.stroke()}},
  arc(cx,cy,w,h,s,e,closed,o){seed=(o&&o.seed)||7;style(o);const p=[];
   for(let i=0;i<=14;i++){const a=s+(e-s)*i/14;p.push([cx+Math.cos(a)*w/2*(1+(rng()-.5)*.04),cy+Math.sin(a)*h/2*(1+(rng()-.5)*.04)])}
   if(closed)fill(p,o);x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(closed)x.closePath();x.stroke()}
 };
 api.polygon=api.poly;api.rectangle=api.rect;
 return api}

function wrapCanvas(cv){
 let rc=null;
 try{if(window.rough&&typeof window.rough.canvas==='function')rc=window.rough.canvas(cv)}catch(e){rc=null}
 if(!rc)return fallback(cv);
 alias(rc);
 const need=['line','rect','poly','circle','ellipse','curve','arc'];
 const missing=need.filter(k=>typeof rc[k]!=='function');
 if(!missing.length)return rc;
 const fb=fallback(cv);
 missing.forEach(k=>{rc[k]=function(){return fb[k].apply(fb,arguments)}});
 if(typeof rc.polygon!=='function')rc.polygon=rc.poly;
 if(typeof rc.rectangle!=='function')rc.rectangle=rc.rect;
 return rc}

function install(){
 if(!window.rough||window.rough.__kkWrapped)return;
 const orig=window.rough.canvas;
 if(typeof orig!=='function')return;
 window.rough.canvas=function(cv){return wrapCanvas(cv)};
 try{Object.defineProperty(window.rough,'__kkWrapped',{value:true,enumerable:false})}catch(e){window.rough.__kkWrapped=true}}

install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
window.addEventListener('load',install);
window.KKROUGHALIAS={alias,wrapCanvas,fallback,install};
})();