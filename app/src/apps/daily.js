/* ===== Madani Physics in Daily Life — tube-well, electricity at home, boats, levers, bicycle & rickshaw ===== */
import * as THREE from 'three';
import {TAU,lerp,clamp,ease,playing,bnD,toon,M,rnd,glowSprite,kid,tree,palm,addLabel,flyTo,portrait,V,blip,thud,splash,svg,setCap,tray,boot} from '../engine/engine.js';
import {addInfo,_B} from '../engine/info';
import '../engine/info-data';

const B=(bn,en)=>({bn,en});
const DAY={hemi:1.05,hemiCol:0xeaf4ff,hemiGround:0x7a8a5a,dir:{pos:V(-10,18,12),i:2.1},top:'#8cc8ee',bot:'#f2f7f0',glow:0,stars:false,bloom:.15,minD:4,maxD:60,maxP:1.45};
const ROOM={hemi:1,hemiCol:0xfff4e6,hemiGround:0x8a7a6a,dir:{pos:V(6,14,10),i:1.6},top:'#e9dcc8',bot:'#fbf6ee',glow:0,stars:false,bloom:.2,minD:4,maxD:40,maxP:1.45};
const ICN=(c,p)=>`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="12" fill="${c}"/>${p}</svg>`;
const LIC={
 well:ICN('#2f8f6a','<rect x="20" y="12" width="8" height="26" rx="2" fill="#fff"/><path d="M24 14L40 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M20 22h-8v4" stroke="#fff" stroke-width="4" fill="none"/><circle cx="12" cy="33" r="3" fill="#7fd0ff"/>'),
 bulb:ICN('#e0a030','<circle cx="24" cy="20" r="10" fill="#fff6c8"/><rect x="19" y="29" width="10" height="8" rx="2" fill="#fff"/><path d="M24 6v-2M10 20H8M40 20h-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
 boat:ICN('#2f7fc8','<path d="M8 28h32l-5 9H13z" fill="#fff"/><path d="M24 26V8l11 16z" fill="#ffe7a8"/><path d="M6 40q6-4 12 0t12 0 12 0" stroke="#bfe6ff" stroke-width="3" fill="none"/>'),
 lever:ICN('#8a5ac8','<path d="M6 30L42 20" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M20 26l5 12h-10z" fill="#ffc531"/><rect x="34" y="10" width="9" height="9" rx="2" fill="#ffe7a8"/>'),
 bike:ICN('#d0604a','<circle cx="13" cy="30" r="8" fill="none" stroke="#fff" stroke-width="3"/><circle cx="35" cy="30" r="8" fill="none" stroke="#fff" stroke-width="3"/><path d="M13 30l8-12h10l4 12M21 18l4 12h-6" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>')};
const chip=(c,txt)=>svg(`<rect width="80" height="80" rx="18" fill="${c}"/><text x="40" y="52" font-size="30" text-anchor="middle" fill="#fff" font-weight="800">${txt}</text>`);
{const st=document.createElement('style');st.textContent='body.trayup #tray{bottom:calc(var(--capH,80px) + 82px)}@media(max-width:700px){body.trayup #tray{bottom:calc(var(--capH,80px) + 66px)}}';document.head.appendChild(st)}
const trayUp=s=>document.body.classList.toggle('trayup',!!(s&&s.keepTray));
const ground=(w,d,c=0x9cc97c)=>{const g=M(new THREE.BoxGeometry(w,.4,d),c,1.02);g.position.y=-.2;return g};

/* ---------- D1: the tube-well (চাপকল) ---------- */
const G1=new THREE.Group();
// a cutaway block of earth so children can see the pipe going down to the water underground
const soil=new THREE.Group();G1.add(soil);
[[0,-1.5,0xb98a5a],[0,-3.5,0xa0784a],[0,-5.5,0x8a6a42]].forEach(([x,y,c])=>{const b=M(new THREE.BoxGeometry(14,2,3.6),c,0);b.position.set(x,y,-2.2);soil.add(b)});
const aquifer=new THREE.Mesh(new THREE.BoxGeometry(14,1.6,5),toon(0x4a9ad8));aquifer.position.set(0,-7.3,-1.5);soil.add(aquifer);
const grass1=M(new THREE.BoxGeometry(14,.25,3.6),0x9cc97c,1.02);grass1.position.set(0,-.12,-2.2);const grass1b=M(new THREE.BoxGeometry(14,.12,3),0x9cc97c,1.02);grass1b.position.set(0,-.06,1.1);soil.add(grass1b);soil.add(grass1);
const cut1=new THREE.Mesh(new THREE.PlaneGeometry(14,8.2),new THREE.MeshBasicMaterial({color:0x5a3a22,transparent:true,opacity:.18}));cut1.position.set(0,-4.1,-.39);soil.add(cut1);
const wtA=new THREE.Object3D();wtA.position.set(4.8,-6.4,1);G1.add(wtA);addLabel(wtA,B('মাটির নিচের পানি','Water under the ground'),'',0,G1);
const slab=M(new THREE.CylinderGeometry(1.6,1.7,.3,28),0xd8d2c4,1.03);slab.position.y=.15;G1.add(slab);
const ironC=0x2f7f5a;
const pumpBody=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,2.8,24,1,true),new THREE.MeshStandardMaterial({color:ironC,roughness:.6,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));pumpBody.position.y=1.7;G1.add(pumpBody);
const cap1=M(new THREE.CylinderGeometry(.5,.5,.18,24),ironC,1.04);cap1.position.y=3.15;G1.add(cap1);
const spout=M(new THREE.CylinderGeometry(.12,.14,1.1,12),ironC,1.05);spout.rotation.z=Math.PI/2;spout.position.set(-.95,2.2,0);G1.add(spout);
const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,7.4,16,1,true),new THREE.MeshStandardMaterial({color:0x9aa6b8,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false}));pipe.position.y=-3.4;G1.add(pipe);
const pivot1=new THREE.Group();pivot1.position.set(.5,3.35,0);G1.add(pivot1);
const handle=M(new THREE.BoxGeometry(3.6,.16,.16),ironC,1.05);handle.position.x=1.8;pivot1.add(handle);
const grip=M(new THREE.CylinderGeometry(.13,.13,.5,12),0x8a5a32,1.05);grip.rotation.x=Math.PI/2;grip.position.x=3.5;pivot1.add(grip);
const rod=M(new THREE.CylinderGeometry(.05,.05,1.6,8),0xb8c0c8,1.05);G1.add(rod);
const piston=M(new THREE.CylinderGeometry(.38,.38,.18,24),0x5a5a6a,1.04);G1.add(piston);
const pFlap=new THREE.Mesh(new THREE.CircleGeometry(.17,16),toon(0xffc531));pFlap.rotation.x=-Math.PI/2;piston.add(pFlap);pFlap.position.y=.1;
const footV=new THREE.Mesh(new THREE.CircleGeometry(.2,16),toon(0xff8a3d));footV.rotation.x=-Math.PI/2;footV.position.y=.35;G1.add(footV);
const waterCol=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1,12),new THREE.MeshStandardMaterial({color:0x3a8ad8,transparent:true,opacity:.85}));G1.add(waterCol);
const waterTop=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1,20),new THREE.MeshStandardMaterial({color:0x3a8ad8,transparent:true,opacity:.75}));G1.add(waterTop);
const bucket=new THREE.Group();{const b=new THREE.Mesh(new THREE.CylinderGeometry(.42,.32,.6,20,1,true),new THREE.MeshStandardMaterial({color:0x9aa6b8,metalness:.3,roughness:.4,side:THREE.DoubleSide}));b.position.y=.3;bucket.add(b);const bt=M(new THREE.CircleGeometry(.32,20),0x9aa6b8,0);bt.rotation.x=-Math.PI/2;bt.position.y=.01;bucket.add(bt)}bucket.position.set(-1.55,.3,0);G1.add(bucket);
const bWater=new THREE.Mesh(new THREE.CylinderGeometry(.36,.33,1,20),new THREE.MeshStandardMaterial({color:0x3a8ad8,transparent:true,opacity:.85}));bucket.add(bWater);
const stream=[...Array(14)].map(()=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0x7fc4ff}));d.visible=false;G1.add(d);return d});
const kid1=kid(1.25,0x4a9e78);kid1.position.set(4.6,.3,.4);kid1.rotation.y=-Math.PI/2;G1.add(kid1);
const arrows=[...Array(6)].map((_,i)=>{const a=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));a.position.set(-5+i*2,-6.6,.6);G1.add(a);return a});
const pA=new THREE.Object3D();pA.position.set(.5,3.75,0);G1.add(pA);const pL=addLabel(pA,B('ভরকেন্দ্র (পিভট)','Pivot'),'',0,G1);pL.show=false;
const vA=new THREE.Object3D();vA.position.set(.9,.4,.5);G1.add(vA);const vL=addLabel(vA,B('একমুখী ভাল্ভ','One-way valve'),'',0,G1);vL.show=false;
let stroke1=-1,lvl1=0,fill1=0,pumps1=0,auto1=0,show1=false;
const BASE_W=-6.5,TOP_W=2.2;
function pump1(){if(stroke1>=0)return;stroke1=0;pumps1++;blip(300,.08,'triangle',.04)}
const D1={id:'tubewell',g:G1,icon:LIC.well,t:B('চাপকল কীভাবে পানি তোলে','How a Tube-well Lifts Water'),env:{...DAY,minD:5},
 home:()=>flyTo(portrait()?V(2,2,22):V(2,1.5,15),V(.5,-1.6,0)),
 enter:()=>{lvl1=0;fill1=0;pumps1=0;stroke1=-1;auto1=0;pL.show=vL.show=false},
 onTap:r=>{if(r.intersectObject(pivot1,true).length||r.intersectObject(kid1,true).length){pump1();return true}return false},
 infoTap:r=>r.intersectObject(pumpBody,false).length||r.intersectObject(piston,false).length?'d_tubewell':null,
 inset:{h:B('পানি কতদূর উঠল?','How high is the water?'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);x.fillStyle='#ffffff22';x.fillRect(w*.42,h*.1,w*.16,h*.62);x.fillStyle='#3a8ad8';const k=lvl1;x.fillRect(w*.42,h*.1+h*.62*(1-k),w*.16,h*.62*k);x.fillStyle='#ffc531';x.fillRect(w*.38,h*.1,w*.24,3);
  return {big:lvl1>=1?B(`বালতি ${bnD(Math.round(fill1*100))}% ভরা`,`Bucket ${Math.round(fill1*100)}% full`):B(`চাপ: ${bnD(pumps1)} বার`,`Pumps: ${pumps1}`),sm:B('হাতল চাপো বা বাচ্চার ওপর ট্যাপ করো','press the handle or tap the child')}}},
 steps:[
  {t:B('চাপকলের হাতল চাপলে মাটির অনেক নিচ থেকে পানি উঠে আসে! চলো ভেতরে কী হয় দেখি — মাটি কেটে দেখানো হয়েছে।','Push the handle of a tube-well and water comes up from deep under the ground! Let\'s look inside — the ground is cut open so we can see.'),go:()=>{auto1=0;D1.home()}},
  {t:B('হাতলটা একটা লিভার। ভরকেন্দ্র পাম্পের কাছে, আর তুমি চাপো অনেক দূরের মাথায় — তাই অল্প জোরে চাপলেই ভেতরের পিস্টন বড় জোরে ওপরে ওঠে।','The handle is a lever. The pivot is close to the pump and you push at the far end — so a small push lifts the piston inside with a big force.'),go:()=>{pL.show=true;auto1=1;flyTo(V(3,4.5,8),V(1.5,3,0))}},
  {t:B('পিস্টন ওপরে উঠলে নিচের জায়গায় বাতাসের চাপ কমে যায়। তখন বাইরের বাতাস মাটির নিচের পানিকে চাপ দিয়ে পাইপ বেয়ে ওপরে ঠেলে দেয়!','When the piston rises, the air pressure below it drops. Then the air outside presses on the underground water and pushes it up the pipe!'),go:()=>{pL.show=false;auto1=1;flyTo(portrait()?V(3,-1,18):V(3,-1.5,12),V(0,-3,0))}},
  {t:B('দুটো ছোট্ট দরজা আছে — একমুখী ভাল্ভ, যা শুধু ওপরের দিকে খোলে। হাতল নামালে পানি পিস্টনের ভাল্ভ দিয়ে ওপরে চলে যায়, পরের চাপে নল দিয়ে বেরিয়ে আসে।','There are two tiny doors — one-way valves that open only upwards. On the down-stroke, water slips up through the piston\'s valve; the next push lifts it out of the spout.'),go:()=>{vL.show=true;auto1=1;flyTo(V(2.2,2.4,4.6),V(0,1.2,0))}},
  {t:B('বাতাসের চাপ পানিকে বড়জোর প্রায় ১০ মিটার ঠেলে তুলতে পারে, আসলে ৭–৮ মিটার। শুকনো মৌসুমে পানির স্তর আরও নিচে নামলে সাধারণ চাপকলে পানি ওঠে না — তাই পানি অপচয় করব না।','Air pressure can push water up at most about 10 metres — in practice 7–8 metres. In the dry season, when the water underground sinks lower, ordinary tube-wells stop giving water — so we never waste water.'),go:()=>{vL.show=false;auto1=0;flyTo(portrait()?V(2,-2,22):V(2,-2.5,15),V(0,-3.5,0))}},
  {t:B('এবার তুমি! হাতল চেপে চেপে বালতি ভরো।','Your turn! Keep pumping to fill the bucket.'),go:()=>{auto1=0;D1.home();tray([{ic:LIC.well,t:B('চাপ দাও','Pump'),on:pump1}],0)},keepTray:true,hint:B('"চাপ দাও" চাপো','Press "Pump"')}],
 update:(dt,t)=>{if(playing&&auto1&&stroke1<0)pump1();
  let ang=-.05;if(stroke1>=0){stroke1+=dt*1.4;const k=Math.min(1,stroke1);ang=-.05-Math.sin(k*Math.PI)*.42;const up=Math.sin(k*Math.PI);
   if(k<.5){footV.rotation.x=-Math.PI/2+up*.9;pFlap.rotation.x=-Math.PI/2}else{footV.rotation.x=-Math.PI/2;pFlap.rotation.x=-Math.PI/2-up*.9}
   if(k>=1){stroke1=-1;if(lvl1<1)lvl1=Math.min(1,lvl1+.25);else{fill1=Math.min(1,fill1+.12);if(fill1>=1&&!show1){show1=true;blip(880,.15);setCap(B('মাশাআল্লাহ! বালতি ভরে গেছে।','MashaAllah! The bucket is full.'),true)}}}}
  pivot1.rotation.z=lerp(pivot1.rotation.z,ang,Math.min(1,dt*14));
  const py=1.3-pivot1.rotation.z*2.0;piston.position.y=py;rod.position.y=py+.85;
  const top=BASE_W+(TOP_W-BASE_W)*lvl1;const pipeTop=.3;const wc=Math.min(top,pipeTop);waterCol.scale.y=Math.max(.01,wc-BASE_W);waterCol.position.y=(wc+BASE_W)/2;
  const above=Math.max(0,Math.min(top,py-.1)-.32);waterTop.visible=above>.02;waterTop.scale.y=Math.max(.01,above);waterTop.position.y=.32+above/2;
  const flowing=lvl1>=1&&stroke1>=0&&stroke1>.5;stream.forEach((d,i)=>{d.visible=flowing;if(flowing){const k=((t*2+i/14)%1);d.position.set(-1.5-k*.05,2.1-k*1.6,0)}});
  bWater.scale.y=Math.max(.01,fill1*.5);bWater.position.y=.03+fill1*.25;bWater.visible=fill1>0;
  arrows.forEach((a,i)=>{a.visible=stroke1>=0&&stroke1<.5;a.position.y=-6.6+Math.sin(t*6+i)*.08});
  kid1.position.y=.3-Math.max(0,-pivot1.rotation.z-.05)*.25},
 ayah:{ref:[[67,30]],sn:B('সূরা আল-মুলক','Surah Al-Mulk'),ar:'قُلۡ أَرَءَيۡتُمۡ إِنۡ أَصۡبَحَ مَآؤُكُمۡ غَوۡرٗا فَمَن يَأۡتِيكُم بِمَآءٖ مَّعِينِۭ',bn:'বলুন, তোমরা ভেবে দেখেছ কি, যদি তোমাদের পানি ভূগর্ভের গভীরে চলে যায়, তবে কে তোমাদেরকে সরবরাহ করবে পানির স্রোতধারা',en:'Say, "Have you considered: if your water was to become sunken [into the earth], then who could bring you flowing water?"',think:B('মাটির নিচের পানি আল্লাহর এক বড় নিয়ামত। পানি যদি আরও নিচে চলে যেত, কেউ তা তুলে আনতে পারত না — তাই প্রতিটি ফোঁটার কদর করি।','The water under the ground is a great blessing from Allah. If it sank far away, no one could bring it back — so we value every drop.')},
 quiz:[{q:B('চাপকলে পানিকে ওপরে ঠেলে দেয় কে?','In a tube-well, what pushes the water up?'),o:[[LIC.well,B('বাতাসের চাপ','Air pressure'),1],[chip('#e84a6a','?'),B('পানি নিজে নিজে ওঠে','Water climbs by itself')]]},
       {q:B('লম্বা হাতল কেন?','Why is the handle long?'),o:[[LIC.lever,B('অল্প জোরে বেশি কাজ (লিভার)','Less push, more force (a lever)'),1],[chip('#9aa6b8','✦'),B('শুধু সুন্দর দেখাতে','Just to look nice')]]}]};

/* ---------- D2: electricity at home ---------- */
const G2=new THREE.Group();
const floor2=M(new THREE.BoxGeometry(16,.3,10),0xd8c8b0,1.02);floor2.position.y=-.15;G2.add(floor2);
const wall2=M(new THREE.BoxGeometry(16,8,.3),0xf2e8d8,1.02);wall2.position.set(0,4,-5);G2.add(wall2);
const table=M(new THREE.BoxGeometry(11,.3,4.6),0xa8744a,1.03);table.position.set(0,2,0);G2.add(table);
[[-5,-2],[5,-2],[-5,2],[5,2]].forEach(([x,z])=>{const l=M(new THREE.BoxGeometry(.3,2,.3),0x8a5a32,1.02);l.position.set(x,1,z);G2.add(l)});
const TY=2.15;
// circuit path (a rectangle on the table): battery left, switch front, bulb right, fan back
const PATH=[V(-4,TY,1.2),V(4,TY,1.2),V(4,TY,-1.4),V(-4,TY,-1.4)];
const wireMat=toon(0xd84a3a);
for(let i=0;i<4;i++){const a=PATH[i],b=PATH[(i+1)%4];const len=a.distanceTo(b);const w=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,len,8),wireMat);w.position.copy(a).lerp(b,.5);w.position.y+=.06;w.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());G2.add(w)}
const battery=new THREE.Group();{const c=M(new THREE.CylinderGeometry(.45,.45,1.6,24),0x2a2a3a,1.04);c.rotation.x=Math.PI/2;battery.add(c);const band=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.5,24),toon(0xffc531));band.rotation.x=Math.PI/2;band.position.z=-.4;battery.add(band);const t=M(new THREE.CylinderGeometry(.15,.15,.15,12),0xc0c0c8,1.05);t.rotation.x=Math.PI/2;t.position.z=-.87;battery.add(t)}battery.position.set(-4,TY+.45,-.1);G2.add(battery);
const swBase=M(new THREE.BoxGeometry(1,.2,.7),0xf4f2ec,1.04);swBase.position.set(0,TY+.1,1.2);G2.add(swBase);
const swArm=new THREE.Group();swArm.position.set(-.35,TY+.25,1.2);G2.add(swArm);const swBar=M(new THREE.BoxGeometry(.8,.08,.12),0xc87a3a,1.05);swBar.position.x=.4;swArm.add(swBar);
const bulbG=new THREE.Group();bulbG.position.set(4,TY,-.1);G2.add(bulbG);
const socket=M(new THREE.CylinderGeometry(.25,.3,.4,16),0x6a6a72,1.04);socket.position.y=.2;bulbG.add(socket);
const glass=new THREE.Mesh(new THREE.SphereGeometry(.5,24,18),new THREE.MeshStandardMaterial({color:0xfff6dc,transparent:true,opacity:.55,emissive:0xffd060,emissiveIntensity:0}));glass.position.y=.85;bulbG.add(glass);
const bulbGlow=glowSprite('rgba(255,220,120,1)',2.4);bulbGlow.position.y=.85;bulbG.add(bulbGlow);
const bLight=new THREE.PointLight(0xffd080,0,12);bLight.position.y=1.2;bulbG.add(bLight);
const fanG=new THREE.Group();fanG.position.set(0,TY,-1.4);G2.add(fanG);
{const st=M(new THREE.CylinderGeometry(.08,.12,1.2,10),0x5a6a7a,1.04);st.position.y=.6;fanG.add(st);const mt=M(new THREE.CylinderGeometry(.28,.28,.4,16),0x5a6a7a,1.04);mt.rotation.x=Math.PI/2;mt.position.y=1.3;fanG.add(mt)}
const blades=new THREE.Group();blades.position.set(0,1.3,.25);fanG.add(blades);for(let i=0;i<3;i++){const b=M(new THREE.BoxGeometry(.22,.9,.04),0x8ab8d8,1.04);b.position.y=.48;const h=new THREE.Group();h.rotation.z=i*TAU/3;h.add(b);blades.add(h)}
const electrons=[...Array(28)].map((_,i)=>{const s=glowSprite('rgba(120,200,255,1)',.35);s.userData.k=i/28;G2.add(s);return s});
const perim=(()=>{let L=0;const segs=PATH.map((a,i)=>{const b=PATH[(i+1)%4];const l=a.distanceTo(b);L+=l;return [a,b,l]});return {segs,L}})();
function onPath(k){let d=k*perim.L;for(const [a,b,l] of perim.segs){if(d<=l)return a.clone().lerp(b,d/l).add(V(0,.12,0));d-=l}return PATH[0].clone()}
const hand=new THREE.Group();{const h=M(new THREE.SphereGeometry(.35,16,12),0xe8bd96,1.05);h.scale.set(1.3,.6,1);hand.add(h)}hand.position.set(1.6,TY+2.4,1.2);hand.visible=false;G2.add(hand);
const drops=[...Array(6)].map((_,i)=>{const d=M(new THREE.SphereGeometry(.07,8,6),0x7fc4ff,0);d.position.set(1.3+i*.12,TY+2.2,1.2);hand.add(d);d.position.set(-.3+i*.12,-.2,0);return d});void drops;
const warn=new THREE.Object3D();warn.position.set(1.6,TY+3.4,1.2);G2.add(warn);const warnL=addLabel(warn,B('⚠ ভেজা হাতে কখনো না!','⚠ Never with wet hands!'),'big',0,G2);warnL.show=false;
const bA=new THREE.Object3D();bA.position.set(-4,TY+1.3,-.1);G2.add(bA);addLabel(bA,B('ব্যাটারি','Battery'),'',0,G2);
const sA=new THREE.Object3D();sA.position.set(0,TY+.8,1.6);G2.add(sA);addLabel(sA,B('সুইচ','Switch'),'',0,G2);
let swOn=false,watt=60,flow2=0;
function setSw(on){swOn=on;blip(on?700:400,.08);setCap(on?B('সুইচ চালু — পথ পুরো হলো! বাল্ব জ্বলছে, পাখা ঘুরছে।','Switch on — the path is complete! The bulb shines and the fan spins.'):B('সুইচ বন্ধ — পথ ভেঙে গেল, সব থেমে গেল।','Switch off — the path is broken, everything stops.'))}
const D2={id:'electric',g:G2,icon:LIC.bulb,t:B('ঘরের বিদ্যুৎ','Electricity at Home'),env:ROOM,
 home:()=>flyTo(portrait()?V(0,11,15):V(0,8,10),V(0,2.4,0)),
 enter:()=>{swOn=false;watt=60;hand.visible=false;warnL.show=false},
 onTap:r=>{if(r.intersectObject(swBase,false).length||r.intersectObject(swArm,true).length){setSw(!swOn);return true}return false},
 infoTap:r=>r.intersectObject(bulbG,true).length?'d_bulb':r.intersectObject(battery,true).length?'d_circuit':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#c87a3a"/><circle cx="40" cy="36" r="16" fill="#ffd060"/><rect x="33" y="52" width="14" height="10" fill="#fff"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#2f8f6a"/><circle cx="40" cy="36" r="16" fill="#fff"/><rect x="33" y="52" width="14" height="10" fill="#fff"/><text x="40" y="42" font-size="14" text-anchor="middle" fill="#2f8f6a" font-weight="800">LED</text>'),bg:'linear-gradient(90deg,#c87a3a,#2f8f6a)',input:v=>{watt=Math.round(lerp(60,9,v))},value:()=>(60-watt)/51},
 inset:{h:B('মাসে কত বিদ্যুৎ?','Electricity in a month'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const u=watt*5*30/1000;x.fillStyle='#ffffff22';x.fillRect(14,h*.4,w-28,14);x.fillStyle=watt>30?'#ff8a3d':'#3ad08a';x.fillRect(14,h*.4,(w-28)*u/9,14);
  return {big:B(`${bnD(watt)} ওয়াট বাল্ব → মাসে ${bnD(u.toFixed(1))} ইউনিট`,`${watt} W bulb → ${u.toFixed(1)} units a month`),sm:B('দিনে ৫ ঘণ্টা জ্বললে','if it is on 5 hours a day')}}},
 onStep:trayUp,leave:()=>trayUp(null),
 steps:[
  {t:B('বিদ্যুৎ চলার জন্য একটা পুরো গোল পথ লাগে — একে বলে সার্কিট: ব্যাটারি থেকে তার দিয়ে বাল্ব আর পাখা, তারপর আবার ব্যাটারিতে।','Electricity needs a complete loop to flow — a circuit: from the battery, through wires to the bulb and the fan, and back to the battery.'),go:()=>{setSw(false);D2.home()}},
  {t:B('সুইচ চালু করলে পথ জোড়া লাগে — বাল্ব জ্বলে, পাখা ঘোরে। বন্ধ করলে পথ ভাঙে, সব থেমে যায়। সুইচে ট্যাপ করে দেখো!','Switch on and the path joins up — the bulb shines and the fan turns. Switch off and the path breaks, so everything stops. Tap the switch!'),go:()=>{setSw(true);flyTo(portrait()?V(2,7,11):V(2,5.5,8.5),V(1.2,2.4,0))},hint:B('সুইচে ট্যাপ করো','Tap the switch')},
  {t:B('তারের ভেতরে তামা — তাতে ছোট্ট ইলেকট্রন চলে (নীল বিন্দুগুলো)। বাইরে প্লাস্টিকের আবরণ বিদ্যুৎ আটকে রাখে, যাতে আমরা নিরাপদ থাকি।','Inside the wire is copper, where tiny electrons move (the blue dots). The plastic outside does not let electricity through, so it keeps us safe.'),go:()=>{setSw(true);flyTo(V(-2.5,4,4),V(-2,2.2,1.2))}},
  {t:B('সাবধান! ভেজা হাতে কখনো সুইচ বা প্লাগ ধরবে না — পানি দিয়ে বিদ্যুৎ শরীরে চলে আসতে পারে। সকেটে কিছু ঢোকাবে না, সমস্যা হলে বড়দের ডাকো।','Careful! Never touch a switch or plug with wet hands — electricity can pass through water into your body. Never push things into a socket; call an adult if something is wrong.'),go:()=>{hand.visible=true;warnL.show=true;flyTo(V(3,6,8),V(1,3,1))}},
  {t:B('বিদ্যুৎ বাঁচাও: ৯ ওয়াটের এলইডি বাল্ব প্রায় ৬০ ওয়াটের পুরোনো বাল্বের সমান আলো দেয়! ঘর ছাড়ার সময় বাতি-পাখা বন্ধ করো।','Save electricity: a 9-watt LED bulb gives about as much light as an old 60-watt bulb! Switch off lights and fans when you leave a room.'),go:()=>{hand.visible=false;warnL.show=false;setSw(true);D2.home()}},
  {t:B('এবার তুমি! সুইচে ট্যাপ করো আর স্লাইডার দিয়ে বাল্ব বদলাও — কত বিদ্যুৎ বাঁচে দেখো।','Your turn! Tap the switch and change the bulb with the slider — see how much electricity you save.'),go:()=>{hand.visible=false;warnL.show=false;D2.home();tray([{ic:LIC.bulb,t:B('সুইচ চালু/বন্ধ','Switch on/off'),on:()=>setSw(!swOn)}],-1)},keepTray:true,hint:B('সুইচ আর স্লাইডার','Switch and slider')}],
 update:(dt,t)=>{swArm.rotation.z=lerp(swArm.rotation.z,swOn?0:.6,Math.min(1,dt*12));flow2=lerp(flow2,swOn?1:0,Math.min(1,dt*4));
  const bright=flow2*(watt>30?1:.95);glass.material.emissiveIntensity=bright*1.6;bulbGlow.material.opacity=bright;bLight.intensity=bright*6;
  if(playing)blades.rotation.z-=dt*flow2*14;
  electrons.forEach(e=>{if(playing)e.userData.k=(e.userData.k+dt*.12*flow2)%1;e.position.copy(onPath(e.userData.k));e.material.opacity=.35+flow2*.65});
  if(hand.visible)hand.position.y=TY+2.4+Math.sin(t*2)*.08},
 ayah:{ref:[[13,12]],sn:B('সূরা আর-রা\'দ','Surah Ar-Ra\'d'),ar:'هُوَ ٱلَّذِي يُرِيكُمُ ٱلۡبَرۡقَ خَوۡفٗا وَطَمَعٗا وَيُنشِئُ ٱلسَّحَابَ ٱلثِّقَالَ',bn:'তিনিই তোমাদেরকে বিদ্যুৎ দেখান ভয়ের জন্যে এবং আশার জন্যে এবং উক্ষিত করেন ঘন মেঘমালা।',en:'It is He who shows you lightening, [causing] fear and aspiration, and generates the heavy clouds.',think:B('আকাশের বিদ্যুৎ চমক আসলে প্রকৃতির বিশাল বিদ্যুৎ। আল্লাহ সেই একই শক্তিকে মানুষের কাজে লাগানোর জ্ঞান দিয়েছেন — আমরা তা সাবধানে আর হিসাব করে ব্যবহার করি।','Lightning in the sky is nature\'s giant electricity. Allah has given people the knowledge to use that same power — we use it carefully and without waste.')},
 quiz:[{q:B('বাল্ব জ্বলতে কী লাগে?','What does a bulb need to light up?'),o:[[LIC.bulb,B('পুরো গোল পথ (সার্কিট)','A complete loop (circuit)'),1],[chip('#9aa6b8','½'),B('অর্ধেক তার','Half a wire')]]},
       {q:B('ভেজা হাতে সুইচ ধরা যাবে?','Can you touch a switch with wet hands?'),o:[[chip('#e84a6a','✕'),B('না, কখনো না','No, never'),1],[chip('#3ad08a','✓'),B('হ্যাঁ','Yes')]]}]};

/* ---------- D3: boats on the river ---------- */
const G3=new THREE.Group();
const bankL=M(new THREE.BoxGeometry(40,1.2,8),0x9cc97c,1.02);bankL.position.set(0,-.2,-12);G3.add(bankL);
const riverBed=M(new THREE.BoxGeometry(40,.4,24),0x8a7a5a,0);riverBed.position.set(0,-4.2,0);G3.add(riverBed);
const river=new THREE.Mesh(new THREE.BoxGeometry(40,4,16),new THREE.MeshStandardMaterial({color:0x4a9ac8,transparent:true,opacity:.55,roughness:.2,depthWrite:false}));river.position.set(0,-2,0);G3.add(river);
[-14,-8,9,15].forEach(x=>{const p=palm(.9+rnd()*.3);p.position.set(x,.4,-12+rnd()*2);G3.add(p)});
const boat=new THREE.Group();G3.add(boat);
const hullShape=new THREE.Shape();hullShape.moveTo(-3,1);hullShape.quadraticCurveTo(-3.6,1.2,-3.9,1.6);hullShape.lineTo(-3.2,1.6);hullShape.lineTo(3.2,1.6);hullShape.lineTo(3.9,1.6);hullShape.quadraticCurveTo(3.6,1.2,3,1);hullShape.quadraticCurveTo(2,0,0,0);hullShape.quadraticCurveTo(-2,0,-3,1);
const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape,{depth:2.2,bevelEnabled:false}),toon(0x8a5a32));hull.position.z=-1.1;boat.add(hull);
const deck=M(new THREE.BoxGeometry(6.4,.1,2.2),0xb88a5a,1.02);deck.position.y=1.25;boat.add(deck);
const mast=M(new THREE.CylinderGeometry(.07,.08,4.2,8),0x6a4a2a,1.04);mast.position.set(.4,3.3,0);boat.add(mast);
const sail=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3,8,8),new THREE.MeshStandardMaterial({color:0xf3e6c8,side:THREE.DoubleSide,roughness:.9}));sail.position.set(.4+1.25,3.4,0);boat.add(sail);const sailP=Float32Array.from(sail.geometry.attributes.position.array);
const crates=[...Array(10)].map((_,i)=>{const c=M(new THREE.BoxGeometry(.7,.6,.7),i%2?0xc8a060:0xb89050,1.04);c.position.set(-2.6+(i%5)*1.05,1.62+Math.floor(i/5)*.62,i<5?-.45:.45);c.visible=false;boat.add(c);return c});
const LINE=new THREE.Mesh(new THREE.BoxGeometry(7.2,.06,2.3),new THREE.MeshBasicMaterial({color:0xffffff}));LINE.position.y=1.0;boat.add(LINE);
const lA=new THREE.Object3D();lA.position.set(-3.9,1,1.2);boat.add(lA);const lineL=addLabel(lA,B('নিরাপদ সীমার দাগ','Safe-load line'),'',0,G3);lineL.show=false;
const steelBall=new THREE.Mesh(new THREE.SphereGeometry(.55,24,18),new THREE.MeshStandardMaterial({color:0x9aa6b8,metalness:.7,roughness:.3}));G3.add(steelBall);
const steelBowl=new THREE.Mesh(new THREE.SphereGeometry(1.1,32,16,0,TAU,Math.PI/2,Math.PI/2),new THREE.MeshStandardMaterial({color:0x9aa6b8,metalness:.7,roughness:.3,side:THREE.DoubleSide}));G3.add(steelBowl);
const ballA=new THREE.Object3D();G3.add(ballA);const ballL=addLabel(ballA,B('লোহার বল — ডোবে','Steel ball — sinks'),'',0,G3);
const bowlA=new THREE.Object3D();G3.add(bowlA);const bowlL=addLabel(bowlA,B('লোহার বাটি — ভাসে','Steel bowl — floats'),'',0,G3);
const ripples=[...Array(10)].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.03,6,40),new THREE.MeshBasicMaterial({color:0xeaf6fa,transparent:true,opacity:.5}));r.rotation.x=Math.PI/2;r.position.set((rnd()-.5)*30,.02,(rnd()-.5)*12);r.userData.p=rnd();G3.add(r);return r});
let load3=.3,wind3=0,compare3=false,sinkT=0,ballT=0;
const CAP=8;// crates the boat can carry safely
const nCr=()=>Math.round(load3*10);
const D3={id:'boats',g:G3,icon:LIC.boat,t:B('নদীর নৌকা কেন ভাসে','Why Boats Float'),env:DAY,
 home:()=>flyTo(portrait()?V(2,6,24):V(2,4.5,16),V(0,1,0)),
 enter:()=>{load3=.3;wind3=0;compare3=false;sinkT=0;ballT=0;lineL.show=false},
 infoTap:r=>r.intersectObject(boat,true).length?'d_float':r.intersectObject(steelBall,false).length||r.intersectObject(steelBowl,false).length?'d_float':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#4a9ac8"/><path d="M14 44h52l-8 12H22z" fill="#fff"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#c8604a"/><path d="M14 44h52l-8 12H22z" fill="#fff"/><rect x="20" y="22" width="12" height="12" fill="#ffe7a8"/><rect x="34" y="22" width="12" height="12" fill="#ffe7a8"/><rect x="48" y="22" width="12" height="12" fill="#ffe7a8"/><rect x="27" y="10" width="12" height="12" fill="#ffe7a8"/>'),bg:'linear-gradient(90deg,#4a9ac8,#c8604a)',input:v=>{load3=v;if(nCr()<=CAP)sinkT=0},value:()=>load3},
 inset:{h:B('নৌকায় ভার','Load on the boat'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const n=nCr();for(let i=0;i<10;i++){x.fillStyle=i<n?(i<CAP?'#ffc531':'#ff4b4b'):'#ffffff22';x.fillRect(12+i*(w-24)/10,h*.38,(w-24)/10-4,18)}
  return {big:n>CAP?B(`${bnD(n)} বস্তা — অতিরিক্ত! ডুবছে!`,`${n} sacks — overloaded! Sinking!`):B(`${bnD(n)} বস্তা — নিরাপদ`,`${n} sacks — safe`),sm:B(`নিরাপদ সীমা: ${bnD(CAP)} বস্তা`,`safe limit: ${CAP} sacks`)}}},
 steps:[
  {t:B('লোহার তৈরি বিশাল লঞ্চ পানিতে ভাসে, অথচ ছোট্ট একটা লোহার পেরেক ডুবে যায়! কেন?','A huge steel launch floats, yet a tiny steel nail sinks! Why?'),go:()=>{compare3=false;load3=.3;D3.home()}},
  {t:B('নৌকা পানিকে সরিয়ে জায়গা নেয়, আর পানি নৌকাকে ওপরের দিকে ঠেলে দেয়। নৌকা যত পানি সরায়, তার ওজন নৌকার ওজনের সমান হলেই নৌকা ভাসে — প্রায় ২,২০০ বছর আগে আর্কিমিডিস এটা বুঝেছিলেন।','A boat pushes water out of the way, and the water pushes the boat up. It floats when the water it pushes aside weighs as much as the boat — Archimedes worked this out about 2,200 years ago.'),go:()=>{flyTo(V(5,1.5,10),V(0,0,0))}},
  {t:B('মাল তুললে নৌকা পানিতে আরও নিচে বসে — বেশি পানি সরিয়ে বেশি ভার ধরে রাখে। কিন্তু সাদা দাগ পানির নিচে গেলে বিপদ! অতিরিক্ত মাল তুললে পানি ঢুকে নৌকা ডুবে যায়।','Add cargo and the boat sits lower — it pushes aside more water to hold more weight. But when the white line goes under water, danger! Overload it and water rushes in and it sinks.'),go:()=>{lineL.show=true;load3=.6;D3.home()}},
  {t:B('একই লোহা: গোল বল ডুবে যায়, কিন্তু বাটির আকার দিলে ভাসে — কারণ বাটি অনেক বেশি পানি সরায়। জাহাজ এভাবেই বানানো হয়।','The same steel: a solid ball sinks, but shaped like a bowl it floats — because the bowl pushes aside much more water. That is how ships are built.'),go:()=>{lineL.show=false;compare3=true;ballT=0;flyTo(portrait()?V(-7,5,22):V(-7,4,16),V(-7.5,0,4))}},
  {t:B('পালতোলা নৌকায় বাতাস পালে ধাক্কা দিয়ে নৌকা চালায় — হাজার হাজার বছর ধরে মাঝিরা বাতাসের শক্তি কাজে লাগাচ্ছেন। লঞ্চে চড়লে লাইফ জ্যাকেট পরো, আর অতিরিক্ত ভিড়ের লঞ্চে উঠবে না।','On a sailing boat, the wind pushes the sail and moves the boat — boatmen have used wind power for thousands of years. Wear a life jacket on a launch, and never board an overcrowded one.'),go:()=>{compare3=false;wind3=1;load3=.3;flyTo(V(9,5,14),V(1,2,0))}},
  {t:B('এবার তুমি! স্লাইডার দিয়ে বস্তা তোলো — কখন নৌকা বিপদে পড়ে দেখো।','Your turn! Load sacks with the slider — see when the boat is in danger.'),go:()=>{wind3=.4;compare3=false;load3=.4;sinkT=0;lineL.show=true;D3.home()},hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt,t)=>{const n=nCr();crates.forEach((c,i)=>c.visible=i<n);
  const over=n>CAP;if(over&&playing)sinkT=Math.min(1,sinkT+dt*.35);if(!over)sinkT=Math.max(0,sinkT-dt);
  const draft=.35+n*.07;boat.position.set(boat.position.x,-draft-sinkT*3.2+Math.sin(t*1.3)*.05,0);boat.rotation.z=Math.sin(t*.9)*.025+sinkT*.25;boat.rotation.x=Math.sin(t*1.1)*.02;
  if(sinkT>.05&&sinkT<.07)splash&&splash();
  if(playing)boat.position.x=clamp(boat.position.x+dt*wind3*.4,-4,6);if(wind3===0)boat.position.x=lerp(boat.position.x,0,dt);
  const P=sail.geometry.attributes.position.array;for(let i=0;i<P.length;i+=3){const u=(sailP[i]+1.2)/2.4;P[i+2]=Math.sin(u*Math.PI)*(.15+wind3*.5)+Math.sin(t*3+sailP[i+1])*.03}sail.geometry.attributes.position.needsUpdate=true;sail.geometry.computeVertexNormals();
  steelBall.visible=steelBowl.visible=compare3;ballL.show=bowlL.show=compare3;
  if(compare3){if(playing)ballT=Math.min(1,ballT+dt*.5);steelBall.position.set(-10,lerp(1.5,-3.45,ease(ballT)),5);steelBowl.position.set(-5,lerp(1.5,.45,ease(Math.min(1,ballT*1.6)))+Math.sin(t*1.5)*.04,5);ballA.position.set(-10,2.2,5);bowlA.position.set(-5,2.2,5)}
  ripples.forEach(r=>{r.userData.p=(r.userData.p+dt*.2)%1;r.scale.setScalar(.3+r.userData.p*2);r.material.opacity=.5*(1-r.userData.p)})},
 ayah:{ref:[[42,32]],sn:B('সূরা আশ-শূরা','Surah Ash-Shuraa'),ar:'وَمِنۡ ءَايَٰتِهِ ٱلۡجَوَارِ فِي ٱلۡبَحۡرِ كَٱلۡأَعۡلَٰمِ',bn:'সমুদ্রে ভাসমান পর্বতসম জাহাজসমূহ তাঁর অন্যতম নিদর্শন।',en:'And of His signs are the ships in the sea, like mountains.',think:B('পাহাড়ের মতো জাহাজ সমুদ্রে ভাসে — পানির এই ঠেলে তোলার নিয়ম আল্লাহরই বানানো। প্রতিটি নৌকা তাঁর নিদর্শন।','Ships like mountains float on the sea — the rule that water pushes things up was made by Allah. Every boat is one of His signs.')},
 quiz:[{q:B('একই লোহার কোনটা ভাসবে?','Which steel object will float?'),o:[[chip('#9aa6b8','◡'),B('বাটির আকারের লোহা','A steel bowl shape'),1],[chip('#5a6a7a','●'),B('নিরেট লোহার বল','A solid steel ball')]]},
       {q:B('নৌকায় অতিরিক্ত মাল তুললে কী হয়?','What happens if a boat is overloaded?'),o:[[LIC.boat,B('পানি ঢুকে ডুবে যেতে পারে','Water can come in and it can sink'),1],[chip('#3ad08a','↑'),B('আরও দ্রুত ভাসে','It floats higher')]]}]};

/* ---------- D4: levers everywhere ---------- */
const G4=new THREE.Group();
G4.add(ground(22,12));
const LEN=8;// plank length in scene units (= 4 m)
const fulcrum=M(new THREE.ConeGeometry(.55,1,3),0x8a6a4a,1.04);fulcrum.position.y=.5;G4.add(fulcrum);
const plankP=new THREE.Group();plankP.position.y=1.05;G4.add(plankP);
const plank=M(new THREE.BoxGeometry(LEN,.18,.6),0xc8a060,1.03);plankP.add(plank);
const sack=new THREE.Group();{const s=M(new THREE.SphereGeometry(.75,20,14),0xe8dcc0,1.04);s.scale.set(1,1.15,.85);s.position.y=.85;sack.add(s);const tie=M(new THREE.CylinderGeometry(.12,.2,.35,10),0xc8b890,1.04);tie.position.y=1.8;sack.add(tie)}plankP.add(sack);
const sackA=new THREE.Object3D();sackA.position.y=2.3;sack.add(sackA);addLabel(sackA,B('চালের বস্তা ৫০ কেজি','Rice sack 50 kg'),'',0,G4);
const kid4=kid(1.3,0xd0604a);G4.add(kid4);
const pushA=new THREE.Object3D();G4.add(pushA);const pushL=addLabel(pushA,B('',''),'big',0,G4);
// everyday levers: scissors and a door
const scissors=new THREE.Group();{const m=toon(0x9aa6b8);[1,-1].forEach(s=>{const b=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(2.2,.06,.22),m);blade.position.x=1.1;b.add(blade);const loop=new THREE.Mesh(new THREE.TorusGeometry(.32,.07,8,20),toon(s>0?0xe84a6a:0x2f8fe8));loop.position.x=-.9;loop.rotation.x=Math.PI/2;b.add(loop);const arm=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.14),toon(s>0?0xe84a6a:0x2f8fe8));arm.position.x=-.4;b.add(arm);b.userData.s=s;b.position.y=s*.04;scissors.add(b)});const sc=M(new THREE.CylinderGeometry(.08,.08,.2,10),0xffc531,0);scissors.add(sc)}
scissors.position.set(-7,2.2,2);scissors.rotation.x=.9;G4.add(scissors);
const scA=new THREE.Object3D();scA.position.set(-7,3.1,2);G4.add(scA);const scL=addLabel(scA,B('কাঁচি — মাঝখানে পিভট','Scissors — pivot in the middle'),'',0,G4);
const doorF=new THREE.Group();doorF.position.set(6.5,0,-3);G4.add(doorF);{const fr=M(new THREE.BoxGeometry(.25,4.4,.3),0x8a5a32,1.03);fr.position.set(-1.25,2.2,0);doorF.add(fr);const fr2=fr.clone();fr2.position.x=1.25;doorF.add(fr2);const top=M(new THREE.BoxGeometry(2.75,.25,.3),0x8a5a32,1.03);top.position.y=4.4;doorF.add(top)}
const doorH=new THREE.Group();doorH.position.set(-1.1,0,0);doorF.add(doorH);const door=M(new THREE.BoxGeometry(2.2,4.1,.12),0xd8b080,1.03);door.position.set(1.1,2.08,0);doorH.add(door);const knob=M(new THREE.SphereGeometry(.1,12,8),0xffc531,1.05);knob.position.set(2,2,.12);doorH.add(knob);
const dA=new THREE.Object3D();dA.position.set(6.5,4.9,-3);G4.add(dA);const doorL=addLabel(dA,B('দরজা — কবজা হলো পিভট','Door — the hinge is the pivot'),'',0,G4);
let piv4=.5,show4=false,doorT=0,doorMode=0;
const effort=()=>{const a=piv4*LEN/2+.2,b=LEN-a;return 50*a/b};// load arm a (sack at the left end), effort arm b
function place4(){const xf=-LEN/2+piv4*LEN/2+.2;fulcrum.position.x=xf;plankP.position.x=xf;plank.position.x=-xf;sack.position.set(-LEN/2-xf+.3,.09,0);const e=effort();const can=e<=25;const tgt=can?-.18:0.18;
 plankP.userData.tgt=tgt;const kx=LEN/2-.3;kid4.position.set(kx,0,.9);kid4.rotation.y=-Math.PI/2;pushA.position.set(kx-1.5,3.4,.9);pushL.text=B(`দরকার ${bnD(Math.round(e))} কেজির সমান জোর`,`Needs a push of ${Math.round(e)} kg`);}
const D4={id:'levers',g:G4,icon:LIC.lever,t:B('চারপাশে লিভার','Levers Everywhere'),env:DAY,
 home:()=>flyTo(portrait()?V(0,6,22):V(0,4.5,15),V(0,1.5,0)),
 enter:()=>{piv4=.5;show4=false;scissors.visible=doorF.visible=false;scL.show=doorL.show=false;place4()},
 infoTap:r=>r.intersectObject(scissors,true).length?'d_scissors':r.intersectObject(doorF,true).length?'d_door':r.intersectObject(plankP,true).length||r.intersectObject(fulcrum,false).length?'d_lever':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#8a5ac8"/><path d="M8 44h64" stroke="#fff" stroke-width="6"/><path d="M20 48l6 14H14z" fill="#ffc531"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#8a5ac8"/><path d="M8 44h64" stroke="#fff" stroke-width="6"/><path d="M54 48l6 14H48z" fill="#ffc531"/>'),bg:'linear-gradient(90deg,#8a5ac8,#c8a0e8)',input:v=>{piv4=clamp(1-v,0,1);place4()},value:()=>1-piv4},
 inset:{h:B('ভার × দূরত্ব = জোর × দূরত্ব','Load × distance = Effort × distance'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const a=piv4*LEN/2+.2,b=LEN-a;x.fillStyle='#c8a060';x.fillRect(12,h*.45,w-24,8);const fx=12+(w-24)*a/LEN;x.fillStyle='#ffc531';x.beginPath();x.moveTo(fx,h*.5);x.lineTo(fx-9,h*.7);x.lineTo(fx+9,h*.7);x.fill();
  const e=effort();return {big:B(`জোর লাগবে: ${bnD(Math.round(e))} কেজির সমান`,`Push needed: ${Math.round(e)} kg`),sm:e<=25?B('শিশু পারবে!','The child can do it!'):B('খুব ভারী — পিভট বস্তার কাছে নাও','Too heavy — move the pivot towards the sack')}}},
 steps:[
  {t:B('লিভার মানে একটা শক্ত দণ্ড আর একটা ঠেকা (পিভট)। এই শিশু ৫০ কেজির চালের বস্তা তুলতে চায় — পারবে?','A lever is a strong bar and a point it turns on (the pivot). This child wants to lift a 50 kg rice sack — can she do it?'),go:()=>{piv4=1;place4();D4.home()}},
  {t:B('পিভট বস্তার কাছে সরাও — এবার শিশুর দিকটা অনেক লম্বা, তাই অল্প জোরেই বস্তা ওঠে! নিয়ম: ভার × তার দূরত্ব = জোর × তার দূরত্ব।','Move the pivot near the sack — now the child\'s side is much longer, so a small push lifts it! The rule: load × its distance = effort × its distance.'),go:()=>{piv4=.1;place4();flyTo(V(2,3.5,11),V(0,1.2,0))}},
  {t:B('কাঁচিও লিভার — মাঝের স্ক্রুটা পিভট। শক্ত কার্ডবোর্ড স্ক্রুর কাছে রেখে কাটলে সহজ হয়, কারণ তখন তোমার হাতের দিকটা লম্বা।','Scissors are levers too — the screw in the middle is the pivot. Thick card is easier to cut close to the screw, because then your side is the longer one.'),go:()=>{scissors.visible=true;scL.show=true;flyTo(V(-7,4,7),V(-7,2,2))}},
  {t:B('দরজার কবজা হলো পিভট। হাতল কবজা থেকে দূরে থাকে, তাই সহজে খোলে। কবজার কাছে ধাক্কা দিলে অনেক বেশি জোর লাগে — চেষ্টা করে দেখো!','A door\'s hinge is its pivot. The handle is far from the hinge, so the door opens easily. Push near the hinge and it takes much more force — try it!'),go:()=>{doorF.visible=true;doorL.show=true;doorT=0;flyTo(portrait()?V(9,4.5,9):V(9,4,6.5),V(6.5,2.2,-3))}},
  {t:B('নেইল কাটার, চাপকলের হাতল, ঢেঁকি, সিঁড়ির নিচে রাখা শাবল — সবই লিভার! প্রায় ২,২০০ বছর আগে আর্কিমিডিস বলেছিলেন, ঠিক জায়গায় পিভট পেলে লিভার দিয়ে বিশাল ভার তোলা যায়।','Nail clippers, the tube-well handle, the dheki rice pounder, a crowbar — all levers! About 2,200 years ago Archimedes said that with the right pivot, a lever can lift enormous loads.'),go:()=>{D4.home()}},
  {t:B('এবার তুমি! স্লাইডার দিয়ে পিভট সরাও — কোথায় রাখলে শিশু বস্তা তুলতে পারে?','Your turn! Move the pivot with the slider — where must it be for the child to lift the sack?'),go:()=>{piv4=.9;place4();D4.home()},hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt,t)=>{const tgt=plankP.userData.tgt??0;plankP.rotation.z=lerp(plankP.rotation.z,tgt,Math.min(1,dt*3));pushL.show=true;
  const can=effort()<=25;kid4.position.y=can?Math.max(0,Math.sin(t*3))*.04:0;
  if(can&&!show4&&Math.abs(plankP.rotation.z-tgt)<.02){show4=true;blip(880,.12)}if(!can)show4=false;
  scissors.children.forEach(b=>{if(b.userData.s)b.rotation.y=b.userData.s*(.15+Math.sin(t*2)*.12)});
  if(doorF.visible&&playing){doorT+=dt;doorH.rotation.y=-Math.max(0,Math.sin(doorT*.8))*1.1}},
 ayah:{ref:[[57,25]],sn:B('সূরা আল-হাদীদ','Surah Al-Hadid'),ar:'لَقَدۡ أَرۡسَلۡنَا رُسُلَنَا بِٱلۡبَيِّنَٰتِ وَأَنزَلۡنَا مَعَهُمُ ٱلۡكِتَٰبَ وَٱلۡمِيزَانَ لِيَقُومَ ٱلنَّاسُ بِٱلۡقِسۡطِۖ وَأَنزَلۡنَا ٱلۡحَدِيدَ فِيهِ بَأۡسٞ شَدِيدٞ وَمَنَٰفِعُ لِلنَّاسِ وَلِيَعۡلَمَ ٱللَّهُ مَن يَنصُرُهُۥ وَرُسُلَهُۥ بِٱلۡغَيۡبِۚ إِنَّ ٱللَّهَ قَوِيٌّ عَزِيزٞ',bn:'আমি আমার রসূলগণকে সুস্পষ্ট নিদর্শনসহ প্রেরণ করেছি এবং তাঁদের সাথে অবতীর্ণ করেছি কিতাব ও ন্যায়নীতি, যাতে মানুষ ইনসাফ প্রতিষ্ঠা করে। আর আমি নাযিল করেছি লৌহ, যাতে আছে প্রচন্ড রণশক্তি এবং মানুষের বহুবিধ উপকার। এটা এজন্যে যে, আল্লাহ জেনে নিবেন কে না দেখে তাঁকে ও তাঁর রসূলগণকে সাহায্য করে। আল্লাহ শক্তিধর, পরাক্রমশালী।',en:'We have already sent Our messengers with clear evidences and sent down with them the Scripture and the balance that the people may maintain [their affairs] in justice. And We sent down iron, wherein is great military might and benefits for the people, and so that Allah may make evident those who support Him and His messengers unseen. Indeed, Allah is Powerful and Exalted in Might.',think:B('আল্লাহ লোহায় রেখেছেন প্রচণ্ড শক্তি আর মানুষের জন্য উপকার। লোহার শাবল, কাঁচি, চাপকল — সবই সেই উপকারের অংশ।','Allah placed great strength and benefits for people in iron. Iron crowbars, scissors and tube-wells are all part of those benefits.')},
 quiz:[{q:B('ভারী বস্তা সহজে তুলতে পিভট কোথায় রাখবে?','To lift a heavy sack easily, where should the pivot go?'),o:[[LIC.lever,B('বস্তার কাছে','Near the sack'),1],[chip('#9aa6b8','→'),B('আমার হাতের কাছে','Near my hands')]]},
       {q:B('দরজার পিভট কোনটা?','What is the pivot of a door?'),o:[[chip('#8a5a32','▮'),B('কবজা','The hinge'),1],[chip('#ffc531','●'),B('হাতল','The handle')]]}]};

/* ---------- D5: bicycle & rickshaw ---------- */
const G5=new THREE.Group();
const road=M(new THREE.BoxGeometry(60,.3,5),0x5a5a62,1.01);road.position.y=-.15;G5.add(road);
const verge=M(new THREE.BoxGeometry(60,.25,10),0x9cc97c,1.01);verge.position.set(0,-.2,-7.5);G5.add(verge);
const dashes=[...Array(16)].map((_,i)=>{const d=new THREE.Mesh(new THREE.BoxGeometry(1.4,.02,.15),new THREE.MeshBasicMaterial({color:0xffffff}));d.position.set(-30+i*4,.02,0);G5.add(d);return d});
const puddle=new THREE.Mesh(new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x8ab8d8,roughness:.05,transparent:true,opacity:.7}));puddle.scale.set(14,1,2);puddle.position.set(0,.03,.8);puddle.visible=false;G5.add(puddle);
[-18,-9,8,17].forEach(x=>{const tr=tree(1);tr.position.set(x,0,-8);G5.add(tr)});
const bike=new THREE.Group();G5.add(bike);
const WR=1.0;
function wheel(){const g=new THREE.Group();const tyre=new THREE.Mesh(new THREE.TorusGeometry(WR,.1,10,40),toon(0x2a2a30));g.add(tyre);const tread=new THREE.Mesh(new THREE.TorusGeometry(WR+.08,.035,6,40),toon(0x444448));g.add(tread);for(let i=0;i<12;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,WR*2,4),toon(0xc0c0c8));s.rotation.z=i*Math.PI/12;g.add(s)}const hub=M(new THREE.CylinderGeometry(.09,.09,.2,10),0x9aa6b8,0);hub.rotation.x=Math.PI/2;g.add(hub);return g}
const wB=wheel(),wF=wheel();wB.position.set(-1.6,WR,0);wF.position.set(1.6,WR,0);bike.add(wB,wF);
const fm=toon(0xd0604a);const bar=(a,b,r=.05)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),8),fm);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());bike.add(m);return m};
const BB=V(0,WR,0),SEAT=V(-.5,2.4,0),HEAD=V(1.2,2.5,0);bar(V(-1.6,WR,0),BB);bar(BB,SEAT);bar(SEAT,V(-1.6,WR,0));bar(BB,HEAD);bar(SEAT.clone().add(V(.1,-.1,0)),HEAD);bar(HEAD,V(1.6,WR,0));
const saddle=M(new THREE.BoxGeometry(.6,.1,.26),0x2a2a30,1.04);saddle.position.copy(SEAT).add(V(0,.08,0));bike.add(saddle);
const hb=M(new THREE.CylinderGeometry(.04,.04,.9,8),0x9aa6b8,1.04);hb.rotation.x=Math.PI/2;hb.position.copy(HEAD).add(V(.05,.2,0));bike.add(hb);
const front=new THREE.Group();front.position.copy(BB);front.position.z=.2;bike.add(front);
const back=new THREE.Group();back.position.set(-1.6,WR,.2);bike.add(back);
const gear=(teeth,r,col)=>{const g=new THREE.Group();const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.06,Math.max(24,teeth*2)),toon(col));d.rotation.x=Math.PI/2;g.add(d);for(let i=0;i<teeth;i++){const t=new THREE.Mesh(new THREE.BoxGeometry(.05,.08,.06),toon(col));const a=i/teeth*TAU;t.position.set(Math.cos(a)*(r+.03),Math.sin(a)*(r+.03),0);t.rotation.z=a;g.add(t)}return g};
const chainring=gear(44,.42,0xc0c0c8);front.add(chainring);
let rearG=gear(16,.16,0xffc531);back.add(rearG);
const crank=new THREE.Group();front.add(crank);{const c1=M(new THREE.BoxGeometry(.08,.6,.06),0x5a5a62,0);c1.position.y=-.3;crank.add(c1);const p1=M(new THREE.BoxGeometry(.3,.06,.2),0x2a2a30,0);p1.position.y=-.6;crank.add(p1)}
const chainDots=[...Array(40)].map(()=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0x3a3a42}));bike.add(d);return d});
const brakeA=new THREE.Object3D();brakeA.position.set(1.6,2.3,0);bike.add(brakeA);const brakeL=addLabel(brakeA,B('ব্রেক প্যাড','Brake pads'),'',0,G5);brakeL.show=false;
const pads=[1,-1].map(s=>{const p=M(new THREE.BoxGeometry(.3,.12,.08),0x2a2a30,0);p.position.set(1.6+s*.0,WR+WR*.98,s*.14);bike.add(p);return p});
const rider=kid(1.15,0x4a8fc4);rider.position.copy(SEAT).add(V(-.1,-.45,0));bike.add(rider);
const rickshaw=new THREE.Group();{const hood=new THREE.Mesh(new THREE.SphereGeometry(1.3,20,12,0,Math.PI,0,Math.PI/2),toon(0xe84a6a));hood.rotation.y=-Math.PI/2;hood.position.set(-4.4,2.2,0);rickshaw.add(hood);const seat=M(new THREE.BoxGeometry(1.4,.3,1.6),0x2f8fe8,1.03);seat.position.set(-4.2,1.6,0);rickshaw.add(seat);[-1,1].forEach(s=>{const w=wheel();w.scale.setScalar(.95);w.position.set(-4.2,.95,s*.95);rickshaw.add(w)});const link=M(new THREE.BoxGeometry(2.4,.08,.08),0x5a5a62,0);link.position.set(-2.7,1,0);rickshaw.add(link);const art=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({color:0xffc531,side:THREE.DoubleSide}));art.position.set(-5.1,1.3,0);art.rotation.y=Math.PI/2;rickshaw.add(art)}rickshaw.visible=false;bike.add(rickshaw);
let rearT=16,speed5=0,mode5='ride',brakeD=0,wet=false,stopX=0,stopDist=0;
const ratio=()=>44/rearT;
function setRear(t){rearT=Math.round(t);back.remove(rearG);rearG=gear(rearT,.16*rearT/16,0xffc531);back.add(rearG)}
function chainPath(k){const r1=.45,r2=.16*rearT/16+.03,c1=V(0,WR,.2),c2=V(-1.6,WR,.2);const L1=Math.PI*r1,L2=Math.PI*r2,S=1.6;const tot=L1+L2+2*S;let d=k*tot;
 if(d<S)return V(lerp(c2.x,c1.x,d/S),lerp(c2.y+r2,c1.y+r1,d/S),.2);d-=S;if(d<L1){const a=Math.PI/2-d/r1;return V(c1.x+Math.cos(a)*r1,c1.y+Math.sin(a)*r1,.2)}d-=L1;if(d<S)return V(lerp(c1.x,c2.x,d/S),lerp(c1.y-r1,c2.y-r2,d/S),.2);d-=S;const a=-Math.PI/2-d/r2;return V(c2.x+Math.cos(a)*r2,c2.y+Math.sin(a)*r2,.2)}
let chainK=0;
function brake(w){wet=w;puddle.visible=w;mode5='brake';speed5=4;stopX=bike.position.x;brakeD=0;blip(220,.25,'sawtooth',.04)}
const D5={id:'bicycle',g:G5,icon:LIC.bike,t:B('সাইকেল আর রিকশা','Bicycle and Rickshaw'),env:DAY,
 home:()=>flyTo(portrait()?V(0,3.5,14):V(0,3,10),V(0,1.6,0)),
 enter:()=>{setRear(16);mode5='ride';speed5=2;bike.position.x=0;wet=false;puddle.visible=false;rickshaw.visible=false;brakeL.show=false},
 infoTap:r=>r.intersectObject(front,true).length||r.intersectObject(back,true).length?'d_gears':r.intersectObject(wF,true).length||r.intersectObject(wB,true).length?'d_brakes':r.intersectObject(rickshaw,true).length?'d_rickshaw':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#d0604a"/><circle cx="40" cy="40" r="10" fill="#ffc531"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#d0604a"/><circle cx="40" cy="40" r="24" fill="#ffc531"/>'),bg:'linear-gradient(90deg,#d0604a,#f0a080)',input:v=>{setRear(lerp(11,34,v))},value:()=>(rearT-11)/23},
 inset:{h:B('এক প্যাডেলে কত দূর?','How far in one pedal turn?'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const rr=ratio(),m=rr*2.1;x.fillStyle='#ffc531';x.fillRect(12,h*.42,Math.min(w-24,(w-24)*m/8.5),14);
  if(mode5==='brake')return {big:B(`থামতে লাগল ~${bnD(stopDist.toFixed(1))} মিটার`,`Stopped in ~${stopDist.toFixed(1)} m`),sm:wet?B('ভেজা রাস্তা — ঘর্ষণ কম','wet road — less friction'):B('শুকনো রাস্তা — ঘর্ষণ বেশি','dry road — more friction')};
  return {big:B(`চাকা ঘোরে ${bnD(rr.toFixed(2))} বার → ${bnD(m.toFixed(1))} মিটার`,`Wheel turns ${rr.toFixed(2)}× → ${m.toFixed(1)} m`),sm:B(`সামনে ৪৪ দাঁত, পেছনে ${bnD(rearT)} দাঁত`,`44 teeth in front, ${rearT} at the back`)}}},
 onStep:trayUp,leave:()=>trayUp(null),
 steps:[
  {t:B('প্যাডেল ঘোরালে সামনের বড় গিয়ার ঘোরে, চেইন টেনে পেছনের ছোট গিয়ার আর চাকা ঘোরায়।','Turning the pedals turns the big front gear; the chain pulls the small back gear and turns the wheel.'),go:()=>{mode5='ride';speed5=2;rickshaw.visible=false;D5.home()}},
  {t:B('সামনে ৪৪ দাঁত, পেছনে ১৬ দাঁত হলে এক প্যাডেলে চাকা ঘোরে ২.৭৫ বার — প্রায় ৬ মিটার! পেছনের গিয়ার বড় হলে প্যাডেল হালকা হয় (চড়াইয়ে সুবিধা), কিন্তু ধীরে চলে।','With 44 teeth in front and 16 at the back, one pedal turn spins the wheel 2.75 times — almost 6 metres! A bigger back gear makes pedalling lighter (good for hills) but slower.'),go:()=>{setRear(16);mode5='ride';flyTo(portrait()?V(-.4,2.4,8.5):V(-.4,2.2,6.5),V(-.5,1.3,0))}},
  {t:B('ব্রেক চাপলে রাবারের প্যাড চাকাকে চেপে ধরে — ঘর্ষণ গতিকে তাপে বদলে দেয়, তাই প্যাড গরম হয়।','Squeeze the brake and rubber pads grip the wheel — friction turns the motion into heat, so the pads get warm.'),go:()=>{brakeL.show=true;brake(false);flyTo(V(3,3,6),V(1.5,1.6,0))}},
  {t:B('ভেজা রাস্তায় ঘর্ষণ কম, তাই থামতে প্রায় দ্বিগুণ দূরত্ব লাগে! বৃষ্টিতে ধীরে চালাও। টায়ারের খাঁজ পানি সরিয়ে দেয়, যাতে টায়ার রাস্তা আঁকড়ে ধরে।','On a wet road there is less friction, so stopping takes about twice as far! Ride slowly in the rain. Tyre grooves squeeze the water away so the tyre can grip.'),go:()=>{brakeL.show=false;brake(true);D5.home()}},
  {t:B('রিকশাতেও একই চেইন আর গিয়ার — একজন চালক দুজন যাত্রী টেনে নেন! বাংলাদেশের রাস্তায় লাখ লাখ রিকশা চলে।','A rickshaw uses the same chain and gears — one puller carries two passengers! Hundreds of thousands of rickshaws run on Bangladesh\'s roads.'),go:()=>{rickshaw.visible=true;mode5='ride';speed5=1.5;flyTo(portrait()?V(-2,4,17):V(-2,3.5,12),V(-2,1.5,0))}},
  {t:B('এবার তুমি! স্লাইডার দিয়ে পেছনের গিয়ার বদলাও, আর শুকনো বা ভেজা রাস্তায় ব্রেক চেপে দেখো।','Your turn! Change the back gear with the slider, and try braking on a dry or a wet road.'),go:()=>{rickshaw.visible=false;mode5='ride';speed5=2;D5.home();tray([{ic:chip('#5a5a62','☀'),t:B('শুকনো রাস্তায় ব্রেক','Brake on dry road'),on:()=>brake(false)},{ic:chip('#4a9ac8','☂'),t:B('ভেজা রাস্তায় ব্রেক','Brake on wet road'),on:()=>brake(true)},{ic:LIC.bike,t:B('আবার চালাও','Ride again'),on:()=>{mode5='ride';speed5=2;bike.position.x=0;puddle.visible=false}}],-1)},keepTray:true,hint:B('স্লাইডার আর বোতাম','Slider and buttons')}],
 update:(dt)=>{if(!playing)return;
  if(mode5==='brake'){const decel=wet?2.4:4.8;// m/s² (scene units ≈ m)
   speed5=Math.max(0,speed5-decel*dt);bike.position.x+=speed5*dt*.6;stopDist=(bike.position.x-stopX)/.6;pads.forEach(p=>p.material.color.set(speed5>0?0xff6a3a:0x2a2a30));if(speed5===0&&brakeD===0){brakeD=1;thud&&thud()}}
  else{bike.position.x=0}
  const v=mode5==='brake'?speed5:speed5;const wa=v*dt/WR;wB.rotation.z-=wa;wF.rotation.z-=wa;rearG.rotation.z-=wa;const pa=wa/ratio();chainring.rotation.z-=pa;crank.rotation.z-=pa;
  chainK=(chainK+pa*.45/(TAU*.45)*.5)%1;chainDots.forEach((d,i)=>d.position.copy(chainPath((chainK+i/40)%1)));
  dashes.forEach(d=>{d.position.x-=(mode5==='ride'?v:0)*dt*.6;if(d.position.x<-30)d.position.x+=64});
  rider.rotation.x=0},
 ayah:{ref:[[16,8]],sn:B('সূরা আন-নাহল','Surah An-Nahl'),ar:'وَٱلۡخَيۡلَ وَٱلۡبِغَالَ وَٱلۡحَمِيرَ لِتَرۡكَبُوهَا وَزِينَةٗۚ وَيَخۡلُقُ مَا لَا تَعۡلَمُونَ',bn:'তোমাদের আরোহণের জন্যে এবং শোভার জন্যে তিনি ঘোড়া, খচ্চর ও গাধা সৃষ্টি করেছেন। আর তিনি এমন জিনিস সৃষ্টি করেন যা তোমরা জান না।',en:'And [He created] the horses, mules and donkeys for you to ride and [as] adornment. And He creates that which you do not know.',think:B('আগে মানুষ ঘোড়া-গাধায় চড়ত; আজ সাইকেল, রিকশা, গাড়ি — আল্লাহ এমন অনেক কিছু সৃষ্টি করেন যা আগে মানুষ জানত না।','People once rode horses and donkeys; today there are bicycles, rickshaws and cars — Allah creates many things that people did not know before.')},
 quiz:[{q:B('ভেজা রাস্তায় থামতে কেমন দূরত্ব লাগে?','On a wet road, how far does it take to stop?'),o:[[chip('#4a9ac8','↔'),B('অনেক বেশি','Much farther'),1],[chip('#5a5a62','·'),B('একই','The same')]]},
       {q:B('চড়াইয়ে ওঠা সহজ হয় কোন গিয়ারে?','Which back gear makes climbing a hill easier?'),o:[[chip('#ffc531','●'),B('বড় গিয়ার','A big gear'),1],[chip('#ffc531','·'),B('ছোট গিয়ার','A small gear')]]}]};

/* ---------- info cards ---------- */
const rw=(lb,le,vb,ve,w)=>[_B(lb,le),_B(vb,ve),w];
const card=(t,sub,c,c2,rows,did)=>({t,sub,c,c2,rows,did});
addInfo({
 d_tubewell:card(_B('চাপকল (হ্যান্ড পাম্প)','Tube-well hand pump'),_B('লিভার + বাতাসের চাপ','A lever + air pressure'),'#2f7f5a','#0a3a2a',[rw('পানি তোলে','Lifts water by','বাতাসের চাপে','air pressure'),rw('সর্বোচ্চ উচ্চতা','Highest lift','প্রায় ১০ মিটার (বাস্তবে ৭–৮ মি)','about 10 m (7–8 m in practice)',1)],_B('গভীর নলকূপে পাম্প পানির নিচে বসানো থাকে — তাই অনেক গভীর থেকেও পানি তুলতে পারে।','Deep tube-wells put the pump down under the water, so they can lift water from much deeper.')),
 d_circuit:card(_B('বৈদ্যুতিক সার্কিট','Electric circuit'),_B('বিদ্যুতের গোল পথ','A loop for electricity'),'#c87a3a','#4a2a0a',[rw('পরিবাহী','Conductors','তামা, লোহা, পানি','copper, iron, water'),rw('অপরিবাহী','Insulators','প্লাস্টিক, রাবার, শুকনো কাঠ','plastic, rubber, dry wood',1),rw('বাংলাদেশে ঘরের বিদ্যুৎ','Home supply in Bangladesh','২২০ ভোল্ট','220 volts')],_B('ঘরের ২২০ ভোল্ট বিদ্যুৎ খুব বিপজ্জনক — শুধু বড়রা আর মিস্ত্রিরাই এতে হাত দেবেন।','Home electricity at 220 volts is dangerous — only adults and electricians should work on it.')),
 d_bulb:card(_B('বাল্ব','Light bulb'),_B('পুরোনো বনাম এলইডি','Old vs LED'),'#e0a030','#5a3a0a',[rw('পুরোনো বাল্ব','Old bulb','৬০ ওয়াট — বেশিরভাগ তাপ হয়ে যায়','60 W — most becomes heat',1),rw('এলইডি','LED','প্রায় ৯ ওয়াটে একই আলো','same light at about 9 W',1)],_B('১ ইউনিট মানে ১,০০০ ওয়াট এক ঘণ্টা চলা।','1 unit means 1,000 watts used for one hour.')),
 d_float:card(_B('ভেসে থাকা','Floating'),_B('আর্কিমিডিসের নীতি','Archimedes\' principle'),'#2f7fc8','#0a2a5a',[rw('কখন ভাসে','Floats when','সরানো পানির ওজন = বস্তুর ওজন','weight of water pushed aside = its own weight',1),rw('আবিষ্কার','Found by','আর্কিমিডিস, প্রায় ২,২০০ বছর আগে','Archimedes, about 2,200 years ago',1)],_B('নোনা পানিতে জিনিস একটু বেশি ভাসে, কারণ নোনা পানি ভারী।','Things float a little higher in salty sea water, because it is heavier.')),
 d_lever:card(_B('লিভার','Lever'),_B('দণ্ড + পিভট','A bar and a pivot'),'#8a5ac8','#2a1a5a',[rw('নিয়ম','Rule','ভার × দূরত্ব = জোর × দূরত্ব','load × distance = effort × distance',1),rw('উদাহরণ','Examples','ঢেঁকি, শাবল, সি-স, চাপকলের হাতল','dheki, crowbar, seesaw, tube-well handle',1)],_B('ঢেঁকিও একটা লিভার — পা দিয়ে ছোট দিকে চাপ দিলে লম্বা দিকের মুগুর ওঠে।','The dheki is a lever too — pressing the short end with your foot lifts the long pounding end.')),
 d_scissors:card(_B('কাঁচি','Scissors'),_B('দুটো লিভার একসাথে','Two levers together'),'#9aa6b8','#3a3a4a',[rw('পিভট','Pivot','মাঝের স্ক্রু','the screw in the middle')],_B('শক্ত জিনিস স্ক্রুর কাছে রেখে কাটো — সহজ হবে।','Cut tough things close to the screw — it is easier.')),
 d_door:card(_B('দরজা','Door'),_B('কবজাই পিভট','The hinge is the pivot'),'#d8b080','#5a3a1a',[rw('সহজে খোলে','Opens easily when pushed','কবজা থেকে দূরে','far from the hinge')],_B('এজন্যই হাতল সবসময় কবজার উল্টো দিকে থাকে।','That is why the handle is always on the side away from the hinge.')),
 d_gears:card(_B('গিয়ার আর চেইন','Gears and chain'),_B('ঘোরা বাড়ায় বা কমায়','Speed up or make it easier'),'#d0604a','#5a1a0a',[rw('এক প্যাডেলে','One pedal turn','চাকা ঘোরে সামনের দাঁত ÷ পেছনের দাঁত বার','the wheel turns front teeth ÷ back teeth times',1)],_B('সাইকেলের চেইনের ধারণা থেকেই অনেক যন্ত্রে শক্তি এক চাকা থেকে আরেক চাকায় পাঠানো হয়।','Many machines use chains like a bicycle\'s to pass power from one wheel to another.')),
 d_brakes:card(_B('ব্রেক আর টায়ার','Brakes and tyres'),_B('ঘর্ষণের খেলা','All about friction'),'#5a5a62','#1a1a2a',[rw('ভেজা রাস্তায়','On a wet road','থামতে প্রায় দ্বিগুণ দূরত্ব','about twice the stopping distance',1),rw('টায়ারের খাঁজ','Tyre grooves','পানি সরিয়ে আঁকড়ে ধরে','push water away to grip',1)],_B('ব্রেক চাপলে গতির শক্তি তাপ হয়ে যায় — শক্তি হারায় না, রূপ বদলায়।','When you brake, the energy of motion turns into heat — energy is not lost, it changes form.')),
 d_rickshaw:card(_B('রিকশা','Rickshaw'),_B('তিন চাকার সাইকেল-গাড়ি','A three-wheeled cycle cart'),'#e84a6a','#5a1a2a',[rw('চালায়','Powered by','মানুষের পায়ের জোর, চেইন আর গিয়ার','human legs, chain and gears',1)],_B('রিকশার পেছনের রঙিন ছবি — রিকশা আর্ট — বাংলাদেশের নিজস্ব লোকশিল্প; ২০২৩ সালে ইউনেস্কো একে স্বীকৃতি দেয়।','The colourful paintings on rickshaws — rickshaw art — are a Bangladeshi folk art, recognised by UNESCO in 2023.'))});

boot({lessons:[D1,D2,D3,D4,D5]});
