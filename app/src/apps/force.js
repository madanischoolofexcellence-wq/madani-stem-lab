import * as THREE from 'three';
import {$,TAU,lerp,clamp,T,bnD,bnNum,bloom,grad,toon,outline,M,rnd,skyMat,sky,starField,stars,kid,tree,cloud,boat,textSprite,hemi,dir,flyTo,portrait,V,blip,noise,thud,splash,whoosh,svg,IC,icon,SI,CUR,setCap,hint,tray,env,down,pickIn,boot} from '../engine/engine.js';
import '../engine/info-data';
/* ===== Force Lab (physics) ===== */
const B=(bn,en)=>({bn,en});
const DAY={hemi:1.05,hemiCol:0xdff0ff,hemiGround:0x5a7a4a,dir:{pos:V(10,22,14),i:2.1},top:'#4aa8ff',bot:'#cfeeff',glow:0,stars:false,bloom:.3,exposure:1.0,minD:5,maxD:40,maxP:1.45};
function grassGround(g,r=60,col=0x6fd36a){const m=new THREE.Mesh(new THREE.CircleGeometry(r,48).rotateX(-Math.PI/2),toon(col));g.add(m);for(let i=0;i<8;i++){const t=tree(1+rnd()*.6);const a=i/8*TAU+rnd()*.3,d=24+rnd()*10;t.position.set(Math.cos(a)*d,0,Math.sin(a)*d-6);g.add(t)}for(let i=0;i<4;i++){const c=cloud(1.4);c.position.set(-24+i*16,14+rnd()*4,-30);g.add(c)}return m}
function arrow(col=0xff6b5b){const g=new THREE.Group();const s=M(new THREE.CylinderGeometry(.16,.16,1,12),col,1.12);s.rotation.z=Math.PI/2;s.position.x=.5;const h=M(new THREE.ConeGeometry(.38,.7,16),col,1.08);h.rotation.z=-Math.PI/2;h.position.x=1.3;g.add(s,h);g.userData.shaft=s;g.userData.head=h;g.visible=false;return g}
function setArrow(a,len,dirSign){a.visible=len>0;a.userData.shaft.scale.y=len;a.userData.shaft.position.x=len/2;a.userData.head.position.x=len+.3;a.scale.x=dirSign}
function flag(col,txt){const g=new THREE.Group();const p=M(new THREE.CylinderGeometry(.04,.04,1.4,6),0x5a4a3a,1.2);p.position.y=.7;const f=new THREE.Mesh(new THREE.PlaneGeometry(.6,.4),toon(col,null,{side:THREE.DoubleSide}));f.position.set(.3,1.2,0);g.add(p,f);if(txt){const s=textSprite(txt,{bg:'#fff8e8',col:'#1d1a4a',h:.42});s.position.set(0,1.7,0);g.add(s)}return g}
const LIC={
 push:'<svg viewBox="0 0 48 48"><rect x="22" y="18" width="20" height="14" rx="3" fill="#25c4a0" stroke="#1d1a4a" stroke-width="2.5"/><circle cx="27" cy="35" r="3.5" fill="#1d1a4a"/><circle cx="37" cy="35" r="3.5" fill="#1d1a4a"/><path d="M4 25h12" stroke="#ff6b5b" stroke-width="4" stroke-linecap="round"/><path d="M14 19l6 6-6 6z" fill="#ff6b5b"/></svg>',
 fall:'<svg viewBox="0 0 48 48"><circle cx="16" cy="12" r="6" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="2"/><path d="M32 8c6 4 6 12 0 18-3-6-3-12 0-18z" fill="#fff8e8" stroke="#1d1a4a" stroke-width="2"/><path d="M16 22v14M12 32l4 5 4-5M32 30v8M28 34l4 5 4-5" stroke="#54b8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M4 44h40" stroke="#fff8e8" stroke-width="3"/></svg>',
 slide:'<svg viewBox="0 0 48 48"><path d="M4 12l28 22h12" fill="none" stroke="#7fd0ff" stroke-width="5" stroke-linecap="round"/><path d="M4 12l28 22h12" fill="none" stroke="#fff8e8" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="12" y="13" width="10" height="7" rx="2" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="2" transform="rotate(38 17 16)"/></svg>',
 seesaw:'<svg viewBox="0 0 48 48"><path d="M4 30l40-10" stroke="#ffc531" stroke-width="5" stroke-linecap="round"/><path d="M24 26l-6 14h12z" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="2"/><circle cx="10" cy="22" r="6" fill="#9aa3b5" stroke="#1d1a4a" stroke-width="2"/><circle cx="38" cy="12" r="4" fill="#ffb020" stroke="#1d1a4a" stroke-width="2"/></svg>',
 float:'<svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="32" rx="4" fill="#bfe6ff" stroke="#1d1a4a" stroke-width="2.5"/><path d="M6 22h36v16a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#3aa0f0"/><rect x="12" y="16" width="10" height="8" rx="1.5" fill="#d9a05a" stroke="#1d1a4a" stroke-width="2"/><circle cx="32" cy="36" r="4.5" fill="#8a8a96" stroke="#1d1a4a" stroke-width="2"/></svg>'
};

/* ---------- F1: push & pull ---------- */
const G1=new THREE.Group();grassGround(G1);
const track=new THREE.Mesh(new THREE.BoxGeometry(34,.2,3.2),toon(0xe0b07a));track.position.set(4,.1,0);G1.add(track);
for(let i=0;i<=16;i++){const t=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,3.2),toon(0x9a6a3a));t.position.set(-10+i*2,.21,0);G1.add(t);if(i%2===0&&i>0){const s=textSprite(bnD(i/2),{col:'#1d1a4a',h:.7});s.userData.n=i/2;s.position.set(-10+i*2,.6,1.9);G1.add(s)}}
const cart=new THREE.Group();{const body=M(new THREE.BoxGeometry(1.8,.8,1.3),0x25c4a0,1.05);body.position.y=.75;cart.add(body);[[-.6,.6],[.6,.6],[-.6,-.6],[.6,-.6]].forEach(([x,z])=>{const w=M(new THREE.CylinderGeometry(.28,.28,.2,16),0x1d1a4a,1.05);w.rotation.x=Math.PI/2;w.position.set(x,.3,z);cart.add(w);(cart.userData.w=cart.userData.w||[]).push(w)});const handle=M(new THREE.TorusGeometry(.25,.06,8,16,Math.PI),0xff6b5b,1.1);handle.position.set(-1,.9,0);handle.rotation.z=Math.PI/2;cart.add(handle)}
const bricks=new THREE.Group();for(let i=0;i<3;i++){const b=M(new THREE.BoxGeometry(.7,.35,.5),0xb5562e,1.06);b.position.set(-.35+i%2*.7,1.35+Math.floor(i/2)*.36,i===2?0:(i?.2:-.2));bricks.add(b)}bricks.visible=false;cart.add(bricks);
const rope=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1,6),toon(0xc9a06a));rope.rotation.z=Math.PI/2;rope.visible=false;G1.add(rope);
cart.position.set(-6,.2,0);G1.add(cart);
const kid1=kid(1.1,0xff6b5b);kid1.position.set(-10,.2,0);kid1.rotation.y=Math.PI/2;G1.add(kid1);
const arr1=arrow();arr1.position.set(-9.5,1.4,0);G1.add(arr1);
const flags1=new THREE.Group();G1.add(flags1);
let cv=0,heavy=false,arrT=0,lastKind=null,moved=false;
function push(kind){const m=heavy?2.2:1;const imp=kind==='small'?4.2:kind==='big'?9:-7;if(kind==='pull'){rope.visible=true}else rope.visible=false;
 if(kind!=='pull'&&cart.position.x>10){cart.position.x=-6}if(kind==='pull'&&cart.position.x<-5){cart.position.x=6}
 cv=imp/m;arrT=1.1;lastKind=kind;moved=true;setArrow(arr1,kind==='big'?2.6:kind==='small'?1.1:2,kind==='pull'?-1:1);arr1.position.set(kind==='pull'?cart.position.x-1.2:cart.position.x-3.6,1.6,0);
 kid1.position.x=kind==='pull'?cart.position.x-3.4:cart.position.x-1.6;whoosh();
 setCap(kind==='small'?B('আলতো ধাক্কা — গাড়ি একটু দূর গেল।','A small push — the cart moves a little.'):kind==='big'?B('জোরে ধাক্কা — গাড়ি অনেক দূর গেল!','A big push — the cart goes far!'):B('টান দিলে গাড়ি আমাদের দিকে আসে।','A pull brings the cart towards us.'),true)}
const T1=[{ic:LIC.push,t:B('আলতো ধাক্কা','Small push'),on:()=>push('small')},{ic:svg('<rect width="80" height="80" rx="18" fill="#ff6b5b"/><path d="M10 40h40" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M46 22l22 18-22 18z" fill="#fff"/>'),t:B('জোরে ধাক্কা','Big push'),on:()=>push('big')},{ic:svg('<rect width="80" height="80" rx="18" fill="#54b8ff"/><path d="M70 40H30" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M34 26L14 40l20 14z" fill="#fff"/>'),t:B('টানো','Pull'),on:()=>push('pull')},{ic:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><rect x="14" y="40" width="24" height="14" fill="#b5562e" stroke="#1d1a4a" stroke-width="3"/><rect x="42" y="40" width="24" height="14" fill="#b5562e" stroke="#1d1a4a" stroke-width="3"/><rect x="28" y="24" width="24" height="14" fill="#b5562e" stroke="#1d1a4a" stroke-width="3"/>'),t:B('ভারী / হালকা','Heavy / light'),on:()=>{heavy=!heavy;bricks.visible=heavy;blip(300);setCap(heavy?B('গাড়িতে ইট রাখলাম — এখন গাড়ি ভারী।','Bricks added — the cart is heavy now.'):B('ইট সরালাম — গাড়ি আবার হালকা।','Bricks off — the cart is light again.'),true)}},{ic:IC.star,t:B('আবার শুরু','Reset'),on:()=>{cart.position.x=-6;cv=0;flags1.clear()}}];
const F1={id:'push',g:G1,icon:LIC.push,t:B('ধাক্কা আর টান','Push and Pull'),env:DAY,
 home:()=>flyTo(portrait()?V(0,11,32):V(-1,7,19),V(-1,1,0)),
 enter:()=>{cart.position.x=-6;cv=0;heavy=false;bricks.visible=false;flags1.clear()},
 steps:[
  {t:B('কোনো কিছু নড়াতে হলে ধাক্কা দিতে হয় অথবা টানতে হয়। ধাক্কা আর টানকে বলে বল।','To move something, we push it or pull it. A push or a pull is called a force.'),go:()=>{F1.enter();F1.home()}},
  {t:B('আলতো ধাক্কা দিলাম — গাড়ি একটু গেল।','A small push — the cart goes a little way.'),go:()=>{cart.position.x=-6;push('small')}},
  {t:B('এবার জোরে ধাক্কা — গাড়ি অনেক দূরে গেল! বড় ধাক্কা, বড় নড়াচড়া।','Now a big push — the cart goes far! A bigger push makes a bigger move.'),go:()=>{cart.position.x=-6;push('big')}},
  {t:B('টান দিলে জিনিস আমাদের দিকে আসে। ধাক্কা দূরে পাঠায়, টান কাছে আনে।','A pull brings things towards us. A push sends them away; a pull brings them close.'),go:()=>{cart.position.x=8;push('pull')}},
  {t:B('গাড়ি ভারী হলে, একই ধাক্কায় কম দূর যায়।','When the cart is heavy, the same push moves it less far.'),go:()=>{heavy=true;bricks.visible=true;cart.position.x=-6;push('big')}},
  {t:B('এবার তুমি পরীক্ষা করো! নিচের বোতাম দিয়ে ধাক্কা দাও, টানো, ভারী বানাও।','Now you experiment! Use the buttons to push, pull and make it heavy.'),go:()=>{heavy=false;bricks.visible=false;cart.position.x=-6;cv=0;flags1.clear();tray(T1)},keepTray:true}],
 update:(dt,t)=>{if(cv){const s=Math.sign(cv);cv-=s*dt*2.4;if(Math.sign(cv)!==s){cv=0;if(moved){moved=false;const f=flag(lastKind==='small'?0x54b8ff:lastKind==='big'?0xff6b5b:0x25c4a0);f.position.set(cart.position.x,.2,-1.9);flags1.add(f);if(flags1.children.length>6)flags1.remove(flags1.children[0])}}
   cart.position.x=clamp(cart.position.x+cv*dt,-9,19);cart.userData.w.forEach(w=>w.rotation.y-=cv*dt/.28);if(rope.visible){const a=cart.position.x-1.15,b=kid1.position.x;rope.scale.y=Math.max(.01,a-b);rope.position.set((a+b)/2,.95,0)}}
  if(arrT>0){arrT-=dt;if(arrT<=0)arr1.visible=false}
  if(lastKind==='pull'&&cv)kid1.position.x=Math.min(kid1.position.x,cart.position.x-3.4);kid1.userData.body.rotation.z=cv?(lastKind==='pull'?-.25:.25):0},
 ayah:{ref:[[54,49]],sn:B('সূরা আল-ক্বামার','Surah Al-Qamar'),ar:'إِنَّا كُلَّ شَيۡءٍ خَلَقۡنَٰهُ بِقَدَرٖ',bn:'আমি প্রত্যেক বস্তুকে পরিমিতরূপে সৃষ্টি করেছি।',en:'Indeed, all things We created with predestination.',think:B('আল্লাহ সবকিছু ঠিক মাপে সৃষ্টি করেছেন। তাই ধাক্কা যত বড়, নড়াচড়াও তত বড় — সবসময় একই নিয়মে!','Allah created everything with a perfect measure. So a bigger push always makes a bigger move — the same rule every time!')},
 quiz:[{q:B('কোন ধাক্কায় গাড়ি বেশি দূর যাবে?','Which push sends the cart further?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#fff"/><path d="M10 40h22" stroke="#54b8ff" stroke-width="6" stroke-linecap="round"/><path d="M30 32l10 8-10 8z" fill="#54b8ff"/><rect x="46" y="30" width="24" height="18" rx="4" fill="#25c4a0" stroke="#1d1a4a" stroke-width="3"/>'),B('আলতো ধাক্কা','Small push')],[svg('<rect width="80" height="80" rx="18" fill="#fff"/><path d="M6 40h34" stroke="#ff6b5b" stroke-width="12" stroke-linecap="round"/><path d="M36 24l16 16-16 16z" fill="#ff6b5b"/><rect x="54" y="30" width="22" height="18" rx="4" fill="#25c4a0" stroke="#1d1a4a" stroke-width="3"/>'),B('জোরে ধাক্কা','Big push'),1]]},
       {q:B('দরজা নিজের দিকে খুলতে কী করি?','How do we open a door towards us?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#54b8ff"/><path d="M70 40H30" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M34 26L14 40l20 14z" fill="#fff"/>'),B('টানি','Pull'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff6b5b"/><path d="M10 40h40" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M46 26l20 14-20 14z" fill="#fff"/>'),B('ধাক্কা দিই','Push')]]}]};

/* ---------- F2: falling (Earth vs Moon) ---------- */
const G2=new THREE.Group();
const gEarth=new THREE.Group(),gMoon=new THREE.Group();G2.add(gEarth,gMoon);grassGround(gEarth);
const moonGround=new THREE.Mesh(new THREE.CircleGeometry(60,48).rotateX(-Math.PI/2),toon(0xb8b6c6));gMoon.add(moonGround);
for(let i=0;i<14;i++){const r=.6+rnd()*1.8;const c=new THREE.Mesh(new THREE.TorusGeometry(r,.18,6,20),toon(0x9a98aa));c.rotation.x=Math.PI/2;c.position.set(-18+rnd()*36,.05,-16+rnd()*14);gMoon.add(c)}
const earthInSky=M(new THREE.SphereGeometry(2.2,32,24),toon(0x2f8fe8),1.04);earthInSky.position.set(-10,14,-30);gMoon.add(earthInSky);
const moonStars=starField(800,300,.05);gMoon.add(moonStars);
const tower=new THREE.Group();{const p=M(new THREE.BoxGeometry(.5,6,.5),0xfff3d6,1.05);p.position.set(-2.2,3,0);const sh=M(new THREE.BoxGeometry(4.4,.25,1.4),0xffc531,1.05);sh.position.set(0,6.1,0);tower.add(p,sh)}G2.add(tower);
const ball=M(new THREE.SphereGeometry(.42,24,16),0xff6b5b,1.06);const feather=new THREE.Group();{const vane=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),toon(0xfff8e8));vane.scale.set(.35,1,.08);const q=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.2,6),toon(0xc9a06a));feather.add(vane,q);outline(vane,1.12)}
G2.add(ball,feather);
const kid2=kid(1.2,0x54b8ff);kid2.position.set(3.6,0,1.6);G2.add(kid2);
const helmet=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),new THREE.MeshToonMaterial({color:0xdfefff,transparent:true,opacity:.45,gradientMap:grad}));helmet.position.y=1.15;kid2.add(helmet);
const timerS=textSprite('',{h:.8});let onMoon=false,dropT=-1,fb={y:0,v:0},ff={y:0,v:0},landB=-1,landF=-1;
const SHELF=6.4;
function resetDrop(){ball.position.set(-.9,SHELF+.4,0);feather.position.set(.9,SHELF+.55,0);feather.rotation.set(0,0,0);fb={y:SHELF+.4,v:0};ff={y:SHELF+.55,v:0};dropT=-1;landB=landF=-1}
function setWorld(m){onMoon=m;gEarth.visible=!m;gMoon.visible=m;helmet.visible=m;resetDrop();
 if(m){skyMat.uniforms.top.value.set('#05041a');skyMat.uniforms.bot.value.set('#141238');hemi.intensity=.8;dir.intensity=2.6}else{skyMat.uniforms.top.value.set('#4aa8ff');skyMat.uniforms.bot.value.set('#cfeeff');hemi.intensity=1.05;dir.intensity=2.1}}
function drop(){resetDrop();dropT=0;blip(500);}
const T2=[{ic:IC.earth,t:B('পৃথিবী','Earth'),on:()=>{setWorld(false);setCap(B('আমরা পৃথিবীতে। এখানে বাতাস আছে।','We are on Earth. There is air here.'),true)}},{ic:svg('<rect width="80" height="80" rx="18" fill="#141238"/><circle cx="40" cy="40" r="24" fill="#d9d6e6" stroke="#1d1a4a" stroke-width="3"/><circle cx="32" cy="34" r="5" fill="#b8b6c6"/><circle cx="48" cy="48" r="4" fill="#b8b6c6"/>'),t:B('চাঁদ','Moon'),on:()=>{setWorld(true);setCap(B('আমরা চাঁদে! এখানে কোনো বাতাস নেই।','We are on the Moon! There is no air here.'),true)}},{ic:svg('<rect width="80" height="80" rx="18" fill="#ff6b5b"/><path d="M40 14v40M26 42l14 16 14-16" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),t:B('ছেড়ে দাও!','Drop!'),on:drop}];
const F2={id:'fall',g:G2,icon:LIC.fall,t:B('পতন — পৃথিবী আর চাঁদে','Falling — on Earth and the Moon'),env:DAY,
 home:()=>flyTo(portrait()?V(1,6,18):V(1,4.5,12),V(0,3.2,0)),
 enter:()=>setWorld(false),leave:()=>{},
 steps:[
  {t:B('হাত থেকে কিছু ছেড়ে দিলে সেটা নিচে পড়ে। পৃথিবী সবকিছুকে নিচের দিকে টানে — এর নাম মাধ্যাকর্ষণ।','When you let go of something, it falls down. Earth pulls everything down — this pull is called gravity.'),go:()=>{setWorld(false);resetDrop();F2.home()}},
  {t:B('একটা ভারী বল আর একটা হালকা পালক একসাথে ছাড়লাম। কোনটা আগে পড়বে?','Let\'s drop a heavy ball and a light feather together. Which lands first?'),go:()=>{setWorld(false);drop()}},
  {t:B('বল আগে পড়ল! পালক ধীরে নামে, কারণ বাতাস পালককে ঠেলে ধরে রাখে।','The ball lands first! The feather floats down slowly because the air holds it back.'),go:()=>{setWorld(false);drop()}},
  {t:B('চাঁদে কোনো বাতাস নেই। ১৯৭১ সালে নভোচারী ডেভিড স্কট চাঁদে একটা হাতুড়ি আর পালক একসাথে ছেড়েছিলেন…','There is no air on the Moon. In 1971, astronaut David Scott dropped a hammer and a feather together on the Moon…'),go:()=>{setWorld(true);resetDrop();F2.home()}},
  {t:B('…আর দুটোই একসাথে মাটিতে পড়ল! বাতাস না থাকলে ভারী-হালকা সব একসাথে পড়ে। চাঁদে সবকিছু ধীরে পড়ে।','…and both landed at the same time! Without air, heavy and light things fall together. On the Moon everything falls more slowly.'),go:()=>{setWorld(true);drop()}},
  {t:B('এবার তুমি পরীক্ষা করো! পৃথিবী বা চাঁদ বেছে নাও, তারপর ছেড়ে দাও।','Now you try! Choose Earth or the Moon, then drop.'),go:()=>{setWorld(false);tray(T2)},keepTray:true}],
 update:(dt,t)=>{if(dropT<0)return;dropT+=dt;const g=onMoon?1.62*1.4:9.8*1.4;
  if(fb.y>.42){fb.v+=g*dt;fb.y=Math.max(.42,fb.y-fb.v*dt);if(fb.y<=.42&&landB<0){landB=dropT;thud()}}
  if(ff.y>.1){if(onMoon){ff.v+=g*dt}else{ff.v+=g*dt;ff.v=Math.min(ff.v,1.1)}ff.y=Math.max(.1,ff.y-ff.v*dt);if(ff.y<=.1&&landF<0){landF=dropT;blip(900,.08,'sine',.04)}}
  ball.position.y=fb.y;feather.position.y=ff.y;feather.position.x=.9+(onMoon?0:Math.sin(dropT*3)*.5);feather.rotation.z=onMoon?0:Math.sin(dropT*3)*.6;feather.rotation.x=ff.y<=.1?Math.PI/2:0;
  if(landB>0&&landF>0&&dropT<99){dropT=99;const same=Math.abs(landB-landF)<.15;hint(same?B('দুটো একসাথে পড়ল!','They landed together!'):B('বল আগে পড়ল!','The ball landed first!'))}},
 ayah:{ref:[[13,2]],sn:B('সূরা আর-রা\'দ','Surah Ar-Ra\'d'),ar:'ٱللَّهُ ٱلَّذِي رَفَعَ ٱلسَّمَٰوَٰتِ بِغَيۡرِ عَمَدٖ تَرَوۡنَهَاۖ ثُمَّ ٱسۡتَوَىٰ عَلَى ٱلۡعَرۡشِۖ وَسَخَّرَ ٱلشَّمۡسَ وَٱلۡقَمَرَۖ كُلّٞ يَجۡرِي لِأَجَلٖ مُّسَمّٗىۚ يُدَبِّرُ ٱلۡأَمۡرَ يُفَصِّلُ ٱلۡأٓيَٰتِ لَعَلَّكُم بِلِقَآءِ رَبِّكُمۡ تُوقِنُونَ',bn:'আল্লাহ, যিনি উর্ধ্বদেশে স্থাপন করেছেন আকাশমন্ডলীকে স্তম্ভ ব্যতীত। তোমরা সেগুলো দেখ। অতঃপর তিনি আরশের উপর অধিষ্ঠিত হয়েছেন। এবং সূর্য ও চন্দ্রকে কর্মে নিয়োজিত করেছেন। প্রত্যেকে নির্দিষ্ট সময় মোতাবেক আবর্তন করে। তিনি সকল বিষয় পরিচালনা করেন, নিদর্শনসমূহ প্রকাশ করেন, যাতে তোমরা স্বীয় পালনকর্তার সাথে সাক্ষাত সম্বন্ধে নিশ্চিত বিশ্বাসী হও।',en:'It is Allah who erected the heavens without pillars that you [can] see; then He established Himself above the Throne and made subject the sun and the moon, each running [its course] for a specified term. He arranges [each] matter; He details the signs that you may, of the meeting with your Lord, be certain.',think:B('কোনো খুঁটি ছাড়াই আকাশ, সূর্য আর চাঁদ — সব আল্লাহর নিয়মে চলে। মাধ্যাকর্ষণও আল্লাহর এক নিয়ম।','The sky, the Sun and the Moon need no pillars — they all follow Allah\'s rules. Gravity is one of His rules.')},
 quiz:[{q:B('পৃথিবীতে কোনটা আগে পড়বে?','On Earth, which lands first?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#fff"/><circle cx="40" cy="40" r="20" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="3"/>'),B('বল','Ball'),1],[svg('<rect width="80" height="80" rx="18" fill="#fff"/><path d="M40 12c14 10 14 34 0 56-14-22-14-46 0-56z" fill="#fff8e8" stroke="#1d1a4a" stroke-width="3"/><path d="M40 16v52" stroke="#c9a06a" stroke-width="2"/>'),B('পালক','Feather')]]},
       {q:B('কোন জায়গায় বাতাস নেই?','Where is there no air?'),o:[[IC.earth,B('পৃথিবী','Earth')],[svg('<rect width="80" height="80" rx="18" fill="#141238"/><circle cx="40" cy="40" r="24" fill="#d9d6e6" stroke="#1d1a4a" stroke-width="3"/>'),B('চাঁদ','Moon'),1]]}]};

/* ---------- F3: slippery & rough ---------- */
const G3=new THREE.Group();grassGround(G3);
const SURF=[{k:'ice',n:B('বরফ','Ice'),c:0xbfe9ff,mu:.03,ic:svg('<rect width="80" height="80" rx="18" fill="#bfe9ff"/><path d="M14 30l20-8M40 50l22-8M20 60l14-6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')},{k:'wood',n:B('কাঠ','Wood'),c:0xe0b07a,mu:.12,ic:svg('<rect width="80" height="80" rx="18" fill="#e0b07a"/><path d="M0 26q40-8 80 0M0 46q40-8 80 0M0 64q40-8 80 0" stroke="#b5803a" stroke-width="3" fill="none"/>')},{k:'grass',n:B('ঘাস','Grass'),c:0x4fbf5a,mu:.28,ic:svg('<rect width="80" height="80" rx="18" fill="#4fbf5a"/>'+[10,22,34,46,58,70].map(x=>`<path d="M${x} 66l-4-20M${x} 66l4-22" stroke="#2a8a3a" stroke-width="3"/>`).join(''))},{k:'sand',n:B('বালি','Sand'),c:0xf0c46a,mu:.5,ic:svg('<rect width="80" height="80" rx="18" fill="#f0c46a"/>'+Array.from({length:24},(_,i)=>`<circle cx="${8+(i*29)%66}" cy="${10+(i*17)%62}" r="2" fill="#c9963a"/>`).join(''))}];
const ANG=.42,RL=7,RH=RL*Math.sin(ANG),RX=RL*Math.cos(ANG);
const ramp=new THREE.Mesh(new THREE.BoxGeometry(RL,.3,2.6),toon(0xe0b07a));ramp.position.set(-RX/2-8,RH/2,0);ramp.rotation.z=-ANG;G3.add(ramp);
const rampLeg=M(new THREE.BoxGeometry(.4,RH,2.2),0xfff3d6,1.04);rampLeg.position.set(-RX-8,RH/2,0);G3.add(rampLeg);
const runway=new THREE.Mesh(new THREE.BoxGeometry(26,.3,2.6),toon(0xe0b07a));runway.position.set(5,.15,0);G3.add(runway);
const sled=new THREE.Group();{const b=M(new THREE.BoxGeometry(1.1,.4,.9),0xff6b5b,1.06);b.position.y=.35;const r1=M(new THREE.BoxGeometry(1.3,.08,.1),0x1d1a4a,0);r1.position.set(0,.1,.35);const r2=r1.clone();r2.position.z=-.35;const k=kid(.55,0x54b8ff);k.position.set(-.1,.5,0);sled.add(b,r1,r2,k)}G3.add(sled);
const flags3=new THREE.Group();G3.add(flags3);
let surf=SURF[1],sS=0,sV=0,sliding=false;
function setSurf(s){surf=s;ramp.material.color.set(s.c);runway.material.color.set(s.c);resetSled()}
function resetSled(){sS=0;sV=0;sliding=false;placeSled()}
function placeSled(){if(sS<RL){const x=-8-RX+sS*Math.cos(ANG),y=RH-sS*Math.sin(ANG)+.15;sled.position.set(x,y+.15,0);sled.rotation.z=-ANG}else{sled.position.set(-8+(sS-RL),.3,0);sled.rotation.z=0}}
function go3(){resetSled();sliding=true;noise(1.2,surf.k==='ice'?3000:800,surf.k==='ice'?2500:300,.05,'bandpass')}
const T3=SURF.map(s=>({ic:s.ic,t:s.n,on:()=>{setSurf(s);setTimeout(go3,350)}}));
const F3={id:'friction',g:G3,icon:LIC.slide,t:B('পিচ্ছিল আর খসখসে','Slippery and Rough'),env:DAY,
 home:()=>flyTo(portrait()?V(0,13,36):V(0,9,23),V(0,1.5,0)),
 enter:()=>{flags3.clear();setSurf(SURF[1])},
 steps:[
  {t:B('আমাদের বন্ধু স্লেজে চড়ে ঢাল বেয়ে নামবে। নিচের রাস্তা কেমন, তার ওপর নির্ভর করে সে কতদূর যাবে!','Our friend will slide down the ramp on a sled. How far it goes depends on the ground!'),go:()=>{flags3.clear();setSurf(SURF[1]);F3.home()}},
  {t:B('বরফ খুব পিচ্ছিল — স্লেজ অনেক দূর চলে গেল!','Ice is very slippery — the sled goes a long way!'),go:()=>{setSurf(SURF[0]);go3()}},
  {t:B('বালি খসখসে — স্লেজ তাড়াতাড়ি থেমে গেল।','Sand is rough — the sled stops quickly.'),go:()=>{setSurf(SURF[3]);go3()}},
  {t:B('খসখসে জিনিস চলাকে আটকে দেয় — একে বলে ঘর্ষণ। জুতার তলা খসখসে, যাতে আমরা পিছলে না পড়ি!','Rough things hold movement back — this is called friction. Shoe soles are rough so we don\'t slip!'),go:()=>{setSurf(SURF[2]);go3()}},
  {t:B('বৃষ্টিতে রাস্তা পিচ্ছিল হয়, তাই সাবধানে হাঁটতে হয়।','Rain makes roads slippery, so we walk carefully.'),go:()=>{setSurf(SURF[1]);go3()}},
  {t:B('এবার তুমি রাস্তা বেছে নাও! কোনটায় সবচেয়ে দূরে যায়?','Now you choose the ground! Which one goes furthest?'),go:()=>{flags3.clear();setSurf(SURF[1]);F3.home();tray(T3)},keepTray:true}],
 update:(dt)=>{if(!sliding)return;const g=9.8;if(sS<RL){sV+=g*(Math.sin(ANG)-surf.mu*Math.cos(ANG))*dt}else{sV-=g*surf.mu*dt*1.6}
  if(sV<=0&&sS>=RL){sV=0;sliding=false;const f=flag(surf.c,T(surf.n));f.position.set(sled.position.x,.3,-1.5);flags3.children.filter(c=>c.userData.k===surf.k).forEach(c=>flags3.remove(c));f.userData.k=surf.k;flags3.add(f);blip(600)}
  sS+=Math.max(0,sV)*dt;if(sS-RL>25){sS=RL+25;sliding=false}placeSled()},
 ayah:{ref:[[25,2]],sn:B('সূরা আল-ফুরকান','Surah Al-Furqan'),ar:'ٱلَّذِي لَهُۥ مُلۡكُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ وَلَمۡ يَتَّخِذۡ وَلَدٗا وَلَمۡ يَكُن لَّهُۥ شَرِيكٞ فِي ٱلۡمُلۡكِ وَخَلَقَ كُلَّ شَيۡءٖ فَقَدَّرَهُۥ تَقۡدِيرٗا',bn:'তিনি হলেন যাঁর রয়েছে নভোমন্ডল ও ভূমন্ডলের রাজত্ব। তিনি কোন সন্তান গ্রহণ করেননি। রাজত্বে তাঁর কোন অংশীদার নেই। তিনি প্রত্যেক বস্তু সৃষ্টি করেছেন, অতঃপর তাকে শোধিত করেছেন পরিমিতভাবে।',en:'He to whom belongs the dominion of the heavens and the earth and who has not taken a son and has not had a partner in dominion and has created each thing and determined it with [precise] determination.',think:B('বরফ পিচ্ছিল, বালি খসখসে — আল্লাহ প্রতিটি জিনিসকে তার নিজের গুণ দিয়ে ঠিক মাপে বানিয়েছেন।','Ice is slippery and sand is rough — Allah made each thing with its own qualities, in just the right measure.')},
 quiz:[{q:B('কোনটার ওপর স্লেজ সবচেয়ে দূরে যাবে?','On which will the sled go furthest?'),o:[[SURF[0].ic,SURF[0].n,1],[SURF[3].ic,SURF[3].n],[SURF[2].ic,SURF[2].n]]},
       {q:B('জুতার তলা খসখসে কেন?','Why are shoe soles rough?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#fff"/><path d="M12 50c0-12 10-16 20-16l14-12h12v28z" fill="#54b8ff" stroke="#1d1a4a" stroke-width="3"/><path d="M12 56h46" stroke="#1d1a4a" stroke-width="6" stroke-dasharray="4 3"/>'),B('যাতে পিছলে না পড়ি','So we don\'t slip'),1],[IC.star,B('সুন্দর দেখাতে','To look pretty')]]}]};

/* ---------- F4: seesaw ---------- */
const G4=new THREE.Group();grassGround(G4);
const fulcrum=M(new THREE.ConeGeometry(.9,1.6,4),0xff6b5b,1.04);fulcrum.position.y=.8;fulcrum.rotation.y=Math.PI/4;G4.add(fulcrum);
const plank=new THREE.Group();plank.position.y=1.65;G4.add(plank);
const board=M(new THREE.BoxGeometry(10.4,.28,1.6),0xffc531,1.03);plank.add(board);
const SLOT=[-4,-3,-2,-1,1,2,3,4];const slots=[];SLOT.forEach(d=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.06,24),toon(0xfff8e8,null,{transparent:true,opacity:.85}));m.position.set(d*1.18,.17,0);m.userData={pick:true,slot:d};plank.add(m);slots.push(m);const s=textSprite(bnD(Math.abs(d)),{col:'#1d1a4a',h:.5});s.position.set(d*1.18,.24,.62);plank.add(s)});
function animal(kind){const g=new THREE.Group();const S={cat:[.55,0xffa040],dog:[.75,0xb5803a],sheep:[.95,0xfff8f0],ele:[1.35,0x9aa3b5]}[kind];const[s,c]=S;
 const body=M(new THREE.SphereGeometry(.6,20,14),c,1.06);body.scale.set(1.25,.9,.85);body.position.y=.75;g.add(body);const head=M(new THREE.SphereGeometry(.38,18,12),c,1.07);head.position.set(.72,1.15,0);g.add(head);
 [[.42,.32],[-.42,.32],[.42,-.32],[-.42,-.32]].forEach(([x,z])=>{const l=M(new THREE.CylinderGeometry(.11,.11,.5,8),c,1.1);l.position.set(x,.25,z);g.add(l)});
 [.14,-.14].forEach(z=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),toon(0x1d1a4a));e.position.set(1.02,1.24,z);g.add(e)});
 if(kind==='cat'){[.14,-.14].forEach(z=>{const ear=M(new THREE.ConeGeometry(.1,.22,4),c,1.1);ear.position.set(.68,1.5,z);g.add(ear)});const t=M(new THREE.CylinderGeometry(.05,.05,.8,6),c,1.1);t.position.set(-.85,1.1,0);t.rotation.z=.6;g.add(t)}
 if(kind==='dog'){[.24,-.24].forEach(z=>{const ear=M(new THREE.SphereGeometry(.14,10,8),0x7a4a2a,1.1);ear.scale.set(.6,1.4,.4);ear.position.set(.6,1.15,z);g.add(ear)});const n=M(new THREE.SphereGeometry(.16,10,8),c,1.1);n.position.set(1.05,1.08,0);g.add(n)}
 if(kind==='sheep'){for(let i=0;i<7;i++){const f=M(new THREE.SphereGeometry(.28,10,8),0xffffff,1.08);f.position.set(-.5+i*.17,1.05+Math.sin(i)*.1,(i%2-.5)*.35);g.add(f)}head.material=toon(0x3a3a4a)}
 if(kind==='ele'){const tr=M(new THREE.CylinderGeometry(.09,.14,.7,8),c,1.1);tr.position.set(1.06,.85,0);tr.rotation.z=-.3;g.add(tr);[.36,-.36].forEach(z=>{const ear=M(new THREE.SphereGeometry(.3,12,8),0x8a93a5,1.06);ear.scale.set(.25,1,.9);ear.position.set(.55,1.2,z*1.1);g.add(ear)})}
 g.scale.setScalar(s);g.userData.kind=kind;return g}
const W={cat:1,dog:2,sheep:3,ele:4};const AN={cat:B('বিড়াল','Cat'),dog:B('কুকুর','Dog'),sheep:B('ভেড়া','Sheep'),ele:B('হাতি','Elephant')};
const onPlank={};let selA='cat',ang=0;
function place(d,kind){if(onPlank[d]){plank.remove(onPlank[d]);delete onPlank[d]}if(kind){const a=animal(kind);a.position.set(d*1.18,.15,0);a.rotation.y=d<0?0:Math.PI;plank.add(a);onPlank[d]=a}}
function torque(){let t=0;for(const d in onPlank)t+=W[onPlank[d].userData.kind]*(+d);return t}
function clearPlank(){for(const d in onPlank)place(d,null)}
let balancedSaid=false;
function checkBal(){const t=torque();const L=Object.keys(onPlank).some(d=>d<0),Rr=Object.keys(onPlank).some(d=>d>0);if(t===0&&L&&Rr){if(!balancedSaid){balancedSaid=true;blip(880,.3);setTimeout(()=>blip(1100,.3),150);setCap(B('মাশাআল্লাহ! সিসো সমান হয়েছে — দুই দিক সমান সমান!','MashaAllah! The seesaw is balanced — both sides are equal!'),true)}}else balancedSaid=false}
const T4=['cat','dog','sheep','ele'].map(k=>({ic:svg(`<rect width="80" height="80" rx="18" fill="#fff8e8"/><ellipse cx="38" cy="46" rx="${10+W[k]*4}" ry="${7+W[k]*3}" fill="${{cat:'#ffa040',dog:'#b5803a',sheep:'#eee',ele:'#9aa3b5'}[k]}" stroke="#1d1a4a" stroke-width="3"/><circle cx="${48+W[k]*4}" cy="${34-W[k]}" r="${6+W[k]*1.5}" fill="${{cat:'#ffa040',dog:'#b5803a',sheep:'#3a3a4a',ele:'#9aa3b5'}[k]}" stroke="#1d1a4a" stroke-width="3"/><text x="16" y="24" font-size="16" font-weight="800" fill="#ff6b5b">${bnNum(W[k])}</text>`),t:AN[k],on:()=>{selA=k;hint(B('এবার সিসোর একটা ঘরে ছোঁও','Now tap a spot on the seesaw'))}}));
T4.push({ic:IC.star,t:B('সব সরাও','Clear'),on:()=>{clearPlank();setCap(B('সব নামিয়ে দিলাম। আবার চেষ্টা করো!','All cleared. Try again!'))}});
const F4={id:'seesaw',g:G4,icon:LIC.seesaw,t:B('সিসো — সমান ভার','Seesaw — Balance'),env:DAY,
 home:()=>flyTo(portrait()?V(0,9,20):V(0,5.5,13),V(0,1.6,0)),
 enter:()=>{clearPlank();ang=0},
 steps:[
  {t:B('এটা সিসো। মাঝখানের খুঁটির দুই পাশে দুটো দিক।','This is a seesaw. It has two sides, one on each side of the middle.'),go:()=>{clearPlank();F4.home()}},
  {t:B('এক পাশে ভারী হাতি বসলে, সেই পাশ নিচে নেমে যায়।','When a heavy elephant sits on one side, that side goes down.'),go:()=>{clearPlank();place(-2,'ele')}},
  {t:B('দুই পাশে একই রকম দুটো কুকুর, একই দূরত্বে — সিসো সমান!','Two dogs, the same distance from the middle — the seesaw is balanced!'),go:()=>{clearPlank();place(-2,'dog');place(2,'dog')}},
  {t:B('মজার ব্যাপার: হালকা বিড়াল অনেক দূরে বসলে, ভারী হাতিকেও সমান করতে পারে!','Here is a surprise: a light cat sitting far away can balance a heavy elephant!'),go:()=>{clearPlank();place(-1,'ele');place(4,'cat')}},
  {t:B('দাঁড়িপাল্লাও এভাবে কাজ করে। দোকানে ঠিক ওজন দেওয়া খুব জরুরি — কখনো কম দেব না!','A weighing scale works like this too. Giving the right weight in a shop is very important — never give less!'),go:()=>{clearPlank();place(-3,'sheep');place(3,'sheep')}},
  {t:B('এবার তুমি সিসো সমান করো! একটা প্রাণী বেছে নাও, তারপর সিসোর ঘরে ছোঁও। হাতি বসে আছে — তাকে সমান করো!','Now you balance it! Pick an animal, then tap a spot on the seesaw. The elephant is waiting — balance it!'),go:()=>{clearPlank();place(-2,'ele');tray(T4,0);selA='cat'},keepTray:true,hint:B('প্রাণী বেছে নাও • সিসোর ঘরে ছোঁও','Pick an animal • tap a spot')}],
 onTap:r=>{const p=pickIn(slots);if(!p)return;const d=p.obj.userData.slot;if(onPlank[d]&&onPlank[d].userData.kind===selA)place(d,null);else place(d,selA);blip(520+W[selA]*60)},
 update:(dt)=>{const t=torque();const want=clamp(-t*.045,-.26,.26);ang=lerp(ang,want,Math.min(1,dt*3));plank.rotation.z=ang;if(Math.abs(ang-want)<.005)checkBal()},
 ayah:{ref:[[55,7],[55,8],[55,9]],sn:B('সূরা আর-রহমান','Surah Ar-Rahman'),ar:'وَٱلسَّمَآءَ رَفَعَهَا وَوَضَعَ ٱلۡمِيزَانَ ۝ أَلَّا تَطۡغَوۡاْ فِي ٱلۡمِيزَانِ ۝ وَأَقِيمُواْ ٱلۡوَزۡنَ بِٱلۡقِسۡطِ وَلَا تُخۡسِرُواْ ٱلۡمِيزَانَ',bn:'তিনি আকাশকে করেছেন সমুন্নত এবং স্থাপন করেছেন তুলাদন্ড। যাতে তোমরা সীমালংঘন না কর তুলাদন্ডে। তোমরা ন্যায্য ওজন কায়েম কর এবং ওজনে কম দিয়ো না।',en:'And the heaven He raised and imposed the balance, that you not transgress within the balance. And establish weight in justice and do not make deficient the balance.',think:B('আল্লাহ সবকিছুতে ভারসাম্য দিয়েছেন। আমরাও সবসময় ন্যায্য থাকব, ওজনে কখনো কম দেব না।','Allah put balance in everything. We will always be fair, and never give short weight.')},
 quiz:[{q:B('সিসোর কোন পাশ নিচে নামবে?','Which side of the seesaw goes down?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="40" r="22" fill="#9aa3b5" stroke="#1d1a4a" stroke-width="3"/><path d="M30 46q10 8 20 0" stroke="#1d1a4a" stroke-width="3" fill="none"/>'),B('হাতির পাশ','The elephant\'s side'),1],[svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="44" r="12" fill="#ffa040" stroke="#1d1a4a" stroke-width="3"/>'),B('বিড়ালের পাশ','The cat\'s side')]]},
       {q:B('দোকানে ওজন দেওয়ার সময় আমরা কী করব?','When we weigh things in a shop, what should we do?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#e3fbf3"/><path d="M40 16v44M16 26h48" stroke="#1d1a4a" stroke-width="4"/><path d="M16 26l-8 18h16zM64 26l-8 18h16z" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/>'),B('ঠিক ওজন দেব','Give the right weight'),1],[svg('<rect width="80" height="80" rx="18" fill="#fff0ee"/><path d="M40 16v44M14 18l52 16" stroke="#1d1a4a" stroke-width="4"/><path d="M14 18l-8 18h16zM66 34l-8 18h16z" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="3"/>'),B('কম দেব','Give less')]]}]};

/* ---------- F5: float or sink ---------- */
const G5=new THREE.Group();grassGround(G5);
const table=M(new THREE.BoxGeometry(9,.4,5),0xb5803a,1.03);table.position.y=1.8;G5.add(table);[[-4,-2],[4,-2],[-4,2],[4,2]].forEach(([x,z])=>{const l=M(new THREE.BoxGeometry(.3,1.8,.3),0xb5803a,1.08);l.position.set(x,.9,z);G5.add(l)});
const TANK={w:6,h:4,d:3.2,y:2};
const glass=new THREE.Mesh(new THREE.BoxGeometry(TANK.w,TANK.h,TANK.d),new THREE.MeshToonMaterial({color:0xdff4ff,transparent:true,opacity:.18,gradientMap:grad,depthWrite:false}));glass.position.y=TANK.y+TANK.h/2;G5.add(glass);
const edges=new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry),new THREE.LineBasicMaterial({color:0x1d1a4a}));glass.add(edges);
const WL=TANK.y+TANK.h*.68;
const water=new THREE.Mesh(new THREE.BoxGeometry(TANK.w-.1,WL-TANK.y,TANK.d-.1),new THREE.MeshToonMaterial({color:0x3aa0f0,transparent:true,opacity:.55,gradientMap:grad,depthWrite:false}));water.position.y=TANK.y+(WL-TANK.y)/2;G5.add(water);
const ITEMS=[
 {k:'wood',n:B('কাঠ','Wood block'),fl:1,mk:()=>M(new THREE.BoxGeometry(.8,.5,.6),0xd9a05a,1.06)},
 {k:'stone',n:B('পাথর','Stone'),fl:0,mk:()=>M(new THREE.DodecahedronGeometry(.4,0),0x8a8a96,1.06,{flatShading:true})},
 {k:'apple',n:B('আপেল','Apple'),fl:1,mk:()=>{const g=M(new THREE.SphereGeometry(.38,16,12),0xff3d3d,1.06);const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.2,6),toon(0x6a4a2a));s.position.y=.42;g.add(s);return g}},
 {k:'coin',n:B('কয়েন','Coin'),fl:0,mk:()=>M(new THREE.CylinderGeometry(.35,.35,.08,24),0xffc531,1.08)},
 {k:'ball',n:B('প্লাস্টিকের বল','Plastic ball'),fl:1,mk:()=>M(new THREE.SphereGeometry(.42,20,14),0x54b8ff,1.06)},
 {k:'key',n:B('চাবি','Key'),fl:0,mk:()=>{const g=M(new THREE.TorusGeometry(.18,.06,8,16),0x9aa3b5,1.1);const b=M(new THREE.BoxGeometry(.6,.08,.08),0x9aa3b5,1.1);b.position.x=.45;g.add(b);return g}},
 {k:'leaf',n:B('পাতা','Leaf'),fl:1,mk:()=>{const m=M(new THREE.SphereGeometry(.4,12,8),0x3fbf5a,1.08);m.scale.set(1,.12,.55);return m}},
 {k:'clayball',n:B('মাটির দলা','Clay ball'),fl:0,mk:()=>M(new THREE.SphereGeometry(.38,16,12),0xa05a2c,1.06)},
 {k:'claybowl',n:B('মাটির নৌকা','Clay boat'),fl:1,mk:()=>{const m=M(new THREE.SphereGeometry(.55,20,10,0,TAU,Math.PI/2,Math.PI/2),toon(0xa05a2c,null,{side:THREE.DoubleSide}),1.05);m.scale.y=.7;return m}}];
let inTank=[];
function addItem(it){if(inTank.length>=6){G5.remove(inTank[0].o);inTank.shift()}const o=it.mk();o.position.set(-2.2+inTank.length*.9,WL+2.6,(rnd()-.5)*1);G5.add(o);inTank.push({it,o,v:0,in:false,t:0});blip(500)}
const ICi={wood:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><rect x="18" y="26" width="44" height="28" rx="3" fill="#d9a05a" stroke="#1d1a4a" stroke-width="3"/>'),stone:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><path d="M20 52l6-22 20-8 16 14-4 20-22 6z" fill="#8a8a96" stroke="#1d1a4a" stroke-width="3"/>'),apple:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="44" r="20" fill="#ff3d3d" stroke="#1d1a4a" stroke-width="3"/><path d="M40 24v-8" stroke="#6a4a2a" stroke-width="4"/>'),coin:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="40" r="20" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/><text x="40" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b88a1a">৳</text>'),ball:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="40" r="20" fill="#54b8ff" stroke="#1d1a4a" stroke-width="3"/><path d="M22 34q18 8 36 0" stroke="#fff" stroke-width="4" fill="none"/>'),key:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="26" cy="40" r="10" fill="none" stroke="#9aa3b5" stroke-width="6"/><path d="M36 40h30M58 40v8M50 40v6" stroke="#9aa3b5" stroke-width="6"/>'),leaf:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><path d="M14 56C20 24 50 16 66 20 62 44 40 62 14 56z" fill="#3fbf5a" stroke="#1d1a4a" stroke-width="3"/>'),clayball:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><circle cx="40" cy="42" r="18" fill="#a05a2c" stroke="#1d1a4a" stroke-width="3"/>'),claybowl:svg('<rect width="80" height="80" rx="18" fill="#fff8e8"/><path d="M14 36h52c0 14-12 24-26 24S14 50 14 36z" fill="#a05a2c" stroke="#1d1a4a" stroke-width="3"/>')};
const T5=ITEMS.map(it=>({ic:ICi[it.k],t:it.n,on:()=>addItem(it)}));
const F5={id:'float',g:G5,icon:LIC.float,t:B('ভাসে না ডোবে?','Float or Sink?'),env:DAY,
 home:()=>flyTo(portrait()?V(0,8,17):V(0,6,11),V(0,3.6,0)),
 enter:()=>{inTank.forEach(x=>G5.remove(x.o));inTank=[]},
 steps:[
  {t:B('এই পানির পাত্রে আমরা নানা জিনিস ফেলব। কোনটা ভাসবে, কোনটা ডুববে?','We will drop different things into this tank of water. Which will float and which will sink?'),go:()=>{F5.enter();F5.home()}},
  {t:B('কাঠ পানিতে ভাসে!','Wood floats on water!'),go:()=>{F5.enter();addItem(ITEMS[0])}},
  {t:B('পাথর ডুবে যায় — একদম তলায়।','A stone sinks — right to the bottom.'),go:()=>{addItem(ITEMS[1])}},
  {t:B('জাদু দেখো: মাটির দলা ডুবে যায়, কিন্তু একই মাটি নৌকার মতো বানালে ভাসে! বড় বড় লোহার জাহাজও এভাবে ভাসে।','Watch this: a clay ball sinks, but the same clay shaped like a boat floats! Big iron ships float this way too.'),go:()=>{F5.enter();addItem(ITEMS[7]);setTimeout(()=>{if(CUR===F5&&SI===3)addItem(ITEMS[8])},1400)}},
  {t:B('এবার তুমি পরীক্ষা করো! আগে আন্দাজ করো, তারপর জিনিসটা ফেলো।','Now you test! Guess first, then drop the thing in.'),go:()=>{F5.enter();tray(T5)},keepTray:true,hint:B('একটা জিনিস বেছে নাও','Choose a thing')}],
 update:(dt,t)=>{for(const x of inTank){x.t+=dt;const o=x.o;const bottom=TANK.y+.35;
  if(!x.in){x.v+=9.8*dt;o.position.y-=x.v*dt;if(o.position.y<WL){x.in=true;x.v*=.3;splash();setCap({bn:x.it.n.bn+' — '+(x.it.fl?'ভাসছে!':'ডুবে গেল!'),en:x.it.n.en+' — '+(x.it.fl?'it floats!':'it sinks!')},true)}continue}
  if(x.it.fl){const target=WL-.12+Math.sin(t*2+x.t)*.05;x.v+=(o.position.y-target)*14*dt;x.v*=Math.pow(.05,dt);o.position.y-=x.v*dt;o.rotation.z=Math.sin(t*1.5+x.t)*.08}
  else{x.v=lerp(x.v,1.2,dt*2);o.position.y=Math.max(bottom,o.position.y-x.v*dt)}}},
 ayah:{ref:[[17,66]],sn:B('সূরা আল-ইসরা','Surah Al-Isra'),ar:'رَّبُّكُمُ ٱلَّذِي يُزۡجِي لَكُمُ ٱلۡفُلۡكَ فِي ٱلۡبَحۡرِ لِتَبۡتَغُواْ مِن فَضۡلِهِۦٓۚ إِنَّهُۥ كَانَ بِكُمۡ رَحِيمٗا',bn:'তোমাদের পালনকর্তা তিনিই, যিনি তোমাদের জন্যে সমুদ্রে জলযান চালনা করেন, যাতে তোমরা তার অনুগ্রহ অন্বেষন করতে পারো। নিঃ সন্দেহে তিনি তোমাদের প্রতি পরম দয়ালূ।',en:'It is your Lord who drives the ship for you through the sea that you may seek of His bounty. Indeed, He is ever, to you, Merciful.',think:B('পানি জাহাজকে ভাসিয়ে রাখে — এটা আল্লাহর দয়া। তাই নৌকায় চড়ে মানুষ মাছ ধরে, দূর দেশে যায়।','Water holds ships up — this is Allah\'s mercy. That is how people fish and travel to faraway lands by boat.')},
 quiz:[{q:B('কোনটা পানিতে ভাসবে?','Which one will float?'),o:[[ICi.wood,B('কাঠ','Wood'),1],[ICi.stone,B('পাথর','Stone')],[ICi.key,B('চাবি','Key')]]},
       {q:B('মাটি কোন আকারে ভাসে?','Which clay shape floats?'),o:[[ICi.clayball,B('দলা','Ball')],[ICi.claybowl,B('নৌকা','Boat'),1]]}]};

boot({lessons:[F1,F2,F3,F4,F5]});
