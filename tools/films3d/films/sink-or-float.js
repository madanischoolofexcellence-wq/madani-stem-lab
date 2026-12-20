import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,woodTex,canvasTex,envMap,RoundedBoxGeometry,W,H} from '../core.js';
import {field,palm,roundTree,cloud,waterPlane,splash} from '../props.js';

/* ---------- objects ---------- */
function stone(){const g=new THREE.IcosahedronGeometry(.3,3);const R=rng(4),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));v.multiplyScalar(1+(R()-.5)*.18);p.setXYZ(i,v.x,v.y*.75,v.z)}g.computeVertexNormals();return shadowAll(new THREE.Mesh(g,PBR(0x7a7670,.9)))}
function block(){return shadowAll(new THREE.Mesh(new RoundedBoxGeometry(.8,.36,.5,3,.04),new THREE.MeshStandardMaterial({map:woodTex(),roughness:.75})))}
function apple(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.28,32,24),PBR(0xc8202a,.35));b.scale.y=.9;g.add(b);const st=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.16,6),PBR(0x5a3a1a,.8));st.position.y=.3;g.add(st);const lf=new THREE.Mesh(new THREE.SphereGeometry(.08,10,6),PBR(0x4a8a2e,.6));lf.scale.set(1.6,.2,.7);lf.position.set(.09,.33,0);g.add(lf);return shadowAll(g)}
const steel=()=>new THREE.MeshStandardMaterial({color:0xd8dce2,metalness:1,roughness:.22});
function spoon(){const g=new THREE.Group();const bowl=new THREE.Mesh(new THREE.SphereGeometry(.16,20,12),steel());bowl.scale.set(1.4,.35,1);bowl.position.x=.42;g.add(bowl);const h=new THREE.Mesh(new THREE.BoxGeometry(.75,.03,.07),steel());h.position.x=-.1;g.add(h);return shadowAll(g)}
function ball(){const t=canvasTex(256,128,(x,w,h)=>{const c=['#f08a24','#ffffff','#2f8fe8','#ffffff'];for(let i=0;i<8;i++){x.fillStyle=c[i%4];x.fillRect(i*w/8,0,w/8+1,h)}});return shadowAll(new THREE.Mesh(new THREE.SphereGeometry(.3,32,24),new THREE.MeshStandardMaterial({map:t,roughness:.35})))}
function steelBowl(){const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push(new THREE.Vector2(Math.sin(a)*.5+.001,-Math.cos(a)*.32))}pts.push(new THREE.Vector2(.53,0));const m=steel();m.side=THREE.DoubleSide;return shadowAll(new THREE.Mesh(new THREE.LatheGeometry(pts,40),m))}

export default function(){
/* ---- tank on a veranda ---- */
const s=new THREE.Scene();s.background=new THREE.Color(0x9fb4a8);s.environment=envMap();s.environmentIntensity=.5;
s.add(new THREE.HemisphereLight(0xf2f6ff,0x8a7a6a,.9));const sun=new THREE.DirectionalLight(0xfff2e0,2.4);sun.position.set(6,10,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.bias=-.0004;sun.shadow.radius=4;s.add(sun);
const tiles=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#d8c8b0';x.fillRect(0,0,w,h);x.strokeStyle='#b8a890';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.stroke();x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke()}},6);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tiles,roughness:.6}));floor.receiveShadow=true;s.add(floor);
const back=new THREE.Mesh(new THREE.PlaneGeometry(40,12),PBR(0x9fb4a8,.9));back.position.set(0,6,-6);back.receiveShadow=true;s.add(back);
const TW=4.8,TH=2.6,TD=2.2,WL=2.05;
const glassM=new THREE.MeshPhysicalMaterial({color:0xeaf6ff,roughness:.04,metalness:0,transparent:true,opacity:.18,envMapIntensity:1.2,side:THREE.DoubleSide,depthWrite:false});
const tank=new THREE.Mesh(new THREE.BoxGeometry(TW,TH,TD),glassM);tank.position.y=TH/2;s.add(tank);
const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(TW,TH,TD)),new THREE.LineBasicMaterial({color:0xbfd8e4,transparent:true,opacity:.8}));edges.position.copy(tank.position);s.add(edges);
const waterBody=new THREE.Mesh(new THREE.BoxGeometry(TW-.06,WL-.04,TD-.06),new THREE.MeshStandardMaterial({color:0x2f8fc8,transparent:true,opacity:.42,roughness:.1,depthWrite:false}));waterBody.position.y=WL/2;s.add(waterBody);
const surf=waterPlane(TW-.06,TD-.06,40,{color:0x6fc0e0,opacity:.55,amp:.012,rough:.05});surf.position.y=WL;s.add(surf);
const cam=new THREE.PerspectiveCamera(40,W/H,.1,100);
const items=[];
function drop(obj,x,t0,kind,{floatY=WL-.05,rest=.32,spin=0,label:lab}){const sp=splash(36,t0*10|0);sp.position.set(x,WL,0);s.add(sp,obj);items.push({obj,x,t0,kind,floatY,rest,spin,sp,lab})}
function placeItems(t){items.forEach(it=>{const dt=t-it.t0;const o=it.obj;if(dt<-0.9){o.visible=false;it.sp.visible=false;return}o.visible=true;
 const top=3.9,fallT=Math.sqrt((top-WL)/4.9);let y,rz=it.spin*Math.max(0,dt);
 if(dt<0)y=top+(-dt)*.0; else if(dt<fallT)y=top-4.9*dt*dt; else{const u=dt-fallT;if(it.kind==='float'){y=it.floatY-.38*Math.exp(-2.6*u)*Math.cos(5.5*u)+Math.sin(u*1.7+it.x)*.015;rz=it.spin*fallT*Math.exp(-u)}else{y=Math.max(it.rest,WL-.3-u*(.9+u*.15));rz=it.spin*fallT}}
 o.position.set(it.x,y,0);o.rotation.z=rz;it.sp.userData.at(dt-fallT)})}
function itemLabels(t,cam){items.slice(0,3).forEach((it,i)=>{const dt=t-it.t0;if(dt<1.2||!it.lab)return;const [x,y]=project(V(it.x,TH+.3+(i%2)*.45,0),cam);label(it.lab,x,y,{size:21,alpha:Math.min(1,(dt-1.2)/.4)})})}
const A_=[stone(),block(),apple()],B_=[spoon(),ball(),steelBowl()];
drop(A_[0],-1.5,2.2,'sink',{rest:.24,spin:.6,label:'পাথর ডোবে · stone sinks'});
drop(A_[1],0,6.4,'float',{floatY:WL-.06,spin:-.3,label:'কাঠ ভাসে · wood floats'});
drop(A_[2],1.5,9.4,'float',{floatY:WL-.1,spin:.2,label:'আপেল ভাসে · apple floats'});
const s1={d:14,scene:s,camera:cam,update(t){A_.forEach(o=>o.visible=true);B_.forEach(o=>o.visible=false);surf.userData.tick(t);placeItems(t);items.slice(3).forEach(it=>{it.obj.visible=false;it.sp.visible=false});cam.position.set(Math.sin(t*.03-.2)*7.8,3.6,7.6);cam.lookAt(0,1.4,0)},
 labels(t){itemLabels(t,cam)},
 caps:[[3.3,6.3,'পানিতে কিছু জিনিস ভাসে, কিছু ডোবে। চলো পরীক্ষা করি!','Some things float in water and some sink. Let\'s test!'],
       [6.5,9.3,'পাথর ডুবে যায় — নিজের মাপের তুলনায় এটা খুব ভারী।','The stone sinks — it is very heavy for its size.'],
       [9.5,14,'কাঠ আর আপেল ভাসে — পানি নিচ থেকে এদের ওপরে ঠেলে রাখে।','Wood and the apple float — the water pushes them up from below.']]};
// second round in the same tank, starting fresh
const it2=[];function drop2(obj,x,t0,kind,o){const n=items.length;drop(obj,x,t0,kind,o);it2.push(items[n])}
drop2(B_[0],-1.5,1.0,'sink',{rest:.08,spin:1.1,label:'স্টিলের চামচ ডোবে · steel spoon sinks'});
drop2(B_[1],0,3.6,'float',{floatY:WL+.12,spin:0,label:'প্লাস্টিকের বল ভাসে · ball floats'});
drop2(B_[2],1.5,6.6,'float',{floatY:WL+.06,spin:0,label:'স্টিলের বাটি ভাসে! · steel bowl floats!'});
const s2={d:12,scene:s,camera:cam,update(t){A_.forEach(o=>o.visible=false);items.slice(0,3).forEach(it=>it.sp.visible=false);surf.userData.tick(t+14);
  it2.forEach(it=>{const dt=t-it.t0;const o=it.obj;const top=3.9,fallT=Math.sqrt((top-WL)/4.9);if(dt<-0.9){o.visible=false;it.sp.visible=false;return}o.visible=true;let y,rz=0;
   if(dt<0)y=top;else if(dt<fallT)y=top-4.9*dt*dt;else{const u=dt-fallT;if(it.kind==='float')y=it.floatY-.34*Math.exp(-2.6*u)*Math.cos(5.5*u)+Math.sin(u*1.7+it.x)*.015;else{y=Math.max(it.rest,WL-.3-u*(1.2+u*.2));rz=Math.min(1.4,u*.9)}}
   o.position.set(it.x,y,0);o.rotation.z=rz;it.sp.userData.at(dt-fallT)});
  cam.position.set(Math.sin(t*.03+.2)*7.6,3.4,7.4);cam.lookAt(0,1.3,0)},
 labels(t){it2.forEach((it,i)=>{const dt=t-it.t0;if(dt<1.2)return;const [x,y]=project(V(it.x,TH+.3+(i%2)*.45,0),cam);label(it.lab,x,y,{size:20,alpha:Math.min(1,(dt-1.2)/.4)})})},
 caps:[[.4,6.6,'স্টিলের চামচ ডুবে যায়…','The steel spoon sinks…'],[6.8,12,'…কিন্তু স্টিলের বাটি ভাসে! চওড়া আকারে বেশি পানি সরায়, তাই পানিও বেশি জোরে ওপরে ঠেলে।','…but a steel bowl floats! Its wide shape pushes away more water, so the water pushes it up harder.']]};

/* ---- river with a nouka and a big ship ---- */
const F=field({top:'#4f9ee0',bottom:'#e6f2fa',fog:0xd8e8f0});const r=F.scene;F.ground.position.y=.6;
const river=waterPlane(240,26,90,{color:0x3d7f98,opacity:1,amp:.07,rough:.12});river.position.y=.2;r.add(river);
const bed=new THREE.Mesh(new THREE.PlaneGeometry(240,26).rotateX(-Math.PI/2),PBR(0x4a5a3a,1));bed.position.y=-.6;r.add(bed);
// cut the ground where the river is: two banks instead
F.ground.visible=false;[-1,1].forEach(sd=>{const b=new THREE.Mesh(new THREE.BoxGeometry(240,1.2,60),new THREE.MeshStandardMaterial({map:F.ground.material.map,roughness:.95}));b.position.set(0,.0,sd*(13+30));b.receiveShadow=true;r.add(b)});
for(let i=0;i<12;i++){const p=palm(4+(i%3),i+3);p.position.set(-50+i*9+(i%2)*3,.6,-15-(i%3)*3);r.add(p)}
for(let i=0;i<6;i++){const t=roundTree(1.6,2,i+20);t.position.set(-40+i*15,.6,-24);r.add(t)}
[[-40,26,-90,4],[30,30,-100,6],[80,24,-80,7]].forEach(([x,y,z,sd])=>{const c=cloud(sd,3);c.position.set(x,y,z);r.add(c)});
function nouka(){const g=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(-3,.7);sh.quadraticCurveTo(-2.2,-.1,0,-.2);sh.quadraticCurveTo(2.2,-.1,3,.7);sh.lineTo(2.6,.6);sh.quadraticCurveTo(0,.05,-2.6,.6);sh.lineTo(-3,.7);
 const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:woodTex('#6a4628','#3e2814'),roughness:.8,side:THREE.DoubleSide}));hull.position.z=-.65;g.add(hull);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(4.6,.06,1.2),new THREE.MeshStandardMaterial({map:woodTex('#8a5a32','#5a3a1a'),roughness:.8}));deck.position.y=.35;g.add(deck);
 const roof=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,1.8,20,1,true,0,Math.PI),PBR(0xb89a5a,.95,{side:THREE.DoubleSide}));roof.rotation.z=Math.PI/2;roof.position.set(-.2,.4,0);g.add(roof);return shadowAll(g)}
const boat=nouka();r.add(boat);
function ship(){const g=new THREE.Group();const hull=new THREE.Mesh(new RoundedBoxGeometry(16,2.2,3.6,3,.5),PBR(0x2a3a5a,.6));hull.position.y=.4;g.add(hull);const stripe=new THREE.Mesh(new THREE.BoxGeometry(16.05,.3,3.65),PBR(0xc0302a,.6));stripe.position.y=-.35;g.add(stripe);
 const c1=new THREE.Mesh(new RoundedBoxGeometry(6,1.6,3,2,.2),PBR(0xf2f2ee,.6));c1.position.set(-3,2.3,0);g.add(c1);const c2=new THREE.Mesh(new RoundedBoxGeometry(4,1.2,2.6,2,.2),PBR(0xf2f2ee,.6));c2.position.set(-3,3.6,0);g.add(c2);
 const fun=new THREE.Mesh(new THREE.CylinderGeometry(.4,.45,1.6,16),PBR(0xd8a040,.5));fun.position.set(-3,4.9,0);g.add(fun);for(let i=0;i<6;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(.5,.35,.05),PBR(0x2a4a6a,.2,{metalness:.4}));w.position.set(-5.5+i*1,2.4,1.52);g.add(w)}
 for(let i=0;i<3;i++){const ct=new THREE.Mesh(new THREE.BoxGeometry(2.2,1,2.6),PBR([0x2f8fe8,0x1fae6a,0xe8a83a][i],.7));ct.position.set(2+i*2.3,2,0);g.add(ct)}return shadowAll(g)}
const big=ship();r.add(big);
const cam3=new THREE.PerspectiveCamera(42,W/H,.1,600);
const s3={d:10,scene:r,camera:cam3,update(t){river.userData.tick(t);F.sun.position.set(30,40,25);F.sun.intensity=2.8;
  boat.position.set(-6+t*.5,.2+Math.sin(t*1.6)*.06,1.5);boat.rotation.set(Math.sin(t*1.3)*.03,0,Math.sin(t*1.1)*.04);
  big.position.set(18-t*.9,.15+Math.sin(t*.9)*.03,-5);big.rotation.z=Math.sin(t*.7)*.01;
  cam3.position.set(-10+t*.35,3.2,14);cam3.lookAt(2+t*.2,1.2,-1)},
 caps:[[.4,5.4,'তাই কাঠের নৌকা ভাসে — আর লোহার বিশাল জাহাজও!','So a wooden nouka floats — and so does a giant iron ship!'],[5.6,10,'জাহাজের চওড়া খোল অনেক পানি সরায়, আর পানি তাকে ওপরে ধরে রাখে।','Its wide hull pushes away lots of water, and the water holds it up.']]};

return {title:{bn:'ভাসে না ডোবে?',en:'Sink or Float?'},shots:[s1,s2,s3],
 ayat:[{refs:['42:32'],heading:'১ · সাগরে জাহাজ · Ships on the sea'},{refs:['42:33'],heading:'২ · পানির ওপর থেমে থাকা · Resting on the water'}]};
}
