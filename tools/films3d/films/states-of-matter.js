import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,woodTex,canvasTex,envMap,RoundedBoxGeometry,W,H} from '../core.js';

const puffTex=()=>canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.5,'rgba(240,244,250,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});

export default function(){
/* ---- kitchen: ice → water → steam ---- */
const s=new THREE.Scene();s.background=new THREE.Color(0x7f9a9c);s.environment=envMap();s.environmentIntensity=.6;
s.add(new THREE.HemisphereLight(0xfff6ea,0x6a5a4a,.8));const L=new THREE.DirectionalLight(0xfff0dc,2.2);L.position.set(-4,8,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-6,right:6,top:6,bottom:-6});L.shadow.radius=4;L.shadow.bias=-.0004;s.add(L);
const tile=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#7f9a9c';x.fillRect(0,0,w,h);x.strokeStyle='#6a8486';x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.stroke();x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke()}},5);
const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.MeshStandardMaterial({map:tile,roughness:.4}));wall.position.set(0,5,-3);wall.receiveShadow=true;s.add(wall);
const counter=new THREE.Mesh(new THREE.BoxGeometry(30,.4,6),new THREE.MeshStandardMaterial({map:woodTex('#9a6a3e','#6a4222'),roughness:.6}));counter.position.y=-.2;counter.receiveShadow=true;s.add(counter);
const stove=shadowAll(new THREE.Mesh(new RoundedBoxGeometry(3.2,.35,2.2,3,.08),PBR(0x2a2a2e,.35,{metalness:.5})));stove.position.y=.18;s.add(stove);
const burner=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.12,24),PBR(0x111111,.5,{metalness:.6}));burner.position.y=.41;s.add(burner);
const flames=new THREE.Group();for(let i=0;i<16;i++){const a=i/16*TAU;const f=new THREE.Mesh(new THREE.ConeGeometry(.07,.32,8),new THREE.MeshBasicMaterial({color:0x5aa0ff,transparent:true,opacity:.85}));f.position.set(Math.cos(a)*.48,.6,Math.sin(a)*.48);flames.add(f)}s.add(flames);
const fl=new THREE.PointLight(0x6aa8ff,0,3);fl.position.y=.7;s.add(fl);
const pts=[V(0,0,0)].map(()=>0);const prof=[];for(let i=0;i<=12;i++){const y=i/12*1.3;prof.push(new THREE.Vector2(i===0?0.001:1.05+(i===12?.06:0),y))}prof.unshift(new THREE.Vector2(0,0));
const potM=new THREE.MeshStandardMaterial({color:0xd8dce2,metalness:1,roughness:.25,side:THREE.DoubleSide});
const pot=shadowAll(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(1,0),new THREE.Vector2(1.05,.05),new THREE.Vector2(1.05,1.0),new THREE.Vector2(1.12,1.02)],48),potM));pot.position.y=.47;s.add(pot);
[-1,1].forEach(sd=>{const h=shadowAll(new THREE.Mesh(new THREE.TorusGeometry(.18,.04,8,16,Math.PI),PBR(0x222222,.5)));h.position.set(sd*1.18,1.3,0);h.rotation.set(0,Math.PI/2,sd*Math.PI/2);s.add(h)});
const water=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,1,40),new THREE.MeshStandardMaterial({color:0x4aa0d0,roughness:.08,transparent:true,opacity:.85}));s.add(water);
const R=rng(7);const ice=[];const iceM=new THREE.MeshPhysicalMaterial({color:0xe8f6ff,roughness:.12,transmission:0,transparent:true,opacity:.75,clearcoat:1});
for(let i=0;i<9;i++){const c=shadowAll(new THREE.Mesh(new RoundedBoxGeometry(.42,.42,.42,3,.08),iceM));c.userData.p=V((R()-.5)*1.2,.65+((i/3)|0)*.3,(R()-.5)*1.2);c.userData.r=V(R()*3,R()*3,R()*3);c.userData.k=.85+R()*.3;s.add(c);ice.push(c)}
const bub=[];for(let i=0;i<60;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.03+R()*.04,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.7}));b.userData={x:(R()-.5)*1.7,z:(R()-.5)*1.7,ph:R(),sp:.6+R()*.8};s.add(b);bub.push(b)}
const pt=puffTex();const steam=[];for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,transparent:true,depthWrite:false,opacity:0}));sp.userData={x:(R()-.5)*1.4,z:(R()-.5)*1.2,ph:R(),dr:(R()-.5)*.6};s.add(sp);steam.push(sp)}
const cam=new THREE.PerspectiveCamera(40,W/H,.1,100);
function kitchen(t,{melt,boil,camT}){flames.children.forEach((f,i)=>{f.scale.y=.85+.3*Math.sin(t*20+i*1.7);});fl.intensity=4;
 const lvl=.12+melt*.62;water.scale.y=lvl;water.position.y=.5+lvl/2;water.visible=melt>.02;
 ice.forEach(c=>{const k=clamp01(1-melt*c.userData.k);c.visible=k>.05;c.scale.setScalar(Math.max(.01,k));const p=c.userData.p;c.position.set(p.x,Math.max(.5+lvl-.12,Math.min(p.y,.6+lvl*.7)),p.z);c.rotation.set(c.userData.r.x,c.userData.r.y+t*.05,c.userData.r.z)});
 bub.forEach(b=>{const u=b.userData;const ph=(t*u.sp+u.ph)%1;b.visible=boil>0&&ph<boil*1.2;b.position.set(u.x*(.6+.4*Math.sin(t+u.ph*6)),.52+ph*lvl,u.z);});
 water.material.color.setHSL(.56,.55,.55+boil*.05);
 steam.forEach(sp=>{const u=sp.userData;const ph=(t*.25+u.ph)%1;sp.position.set(u.x+u.dr*ph*2+Math.sin(t+u.ph*9)*.2,.5+lvl+ph*3.2,u.z+ph*.4);sp.scale.setScalar(.5+ph*1.8);sp.material.opacity=boil*.8*Math.sin(ph*Math.PI)});}
const clamp01=x=>Math.max(0,Math.min(1,x));
const s1={d:17,scene:s,camera:cam,update(t){const melt=smooth(seg(t,3.5,10));const boil=smooth(seg(t,10.5,13.5));kitchen(t,{melt,boil});
  cam.position.set(Math.sin(t*.04-.3)*3.4,4.6-t*.03,3.9);cam.lookAt(0,.8,0)},
 caps:[[3.3,6.5,'বরফ হলো কঠিন পদার্থ — এর নিজের আকার আছে।','Ice is a solid — it keeps its own shape.'],
       [6.7,10.4,'তাপ দিলে বরফ গলে পানি হয় — তরল, যে পাত্রে রাখো সেই আকার নেয়।','Heat melts the ice into water — a liquid that takes the shape of its pot.'],
       [10.6,17,'আরও তাপে পানি ফোটে আর বাষ্প হয়ে উড়ে যায় — এটা বায়বীয় (গ্যাস)।','More heat makes the water boil and rise as steam — a gas.']]};

/* ---- particle view: solid, liquid, gas ---- */
const p=new THREE.Scene();p.background=new THREE.Color(0x16143a);p.environment=envMap();p.environmentIntensity=.5;p.add(new THREE.HemisphereLight(0xffffff,0x404060,1.2));const pl=new THREE.DirectionalLight(0xffffff,1.6);pl.position.set(3,6,8);p.add(pl);
const boxes=[-4.2,0,4.2].map((x,i)=>{const g=new THREE.Group();g.position.x=x;const b=new THREE.Mesh(new THREE.BoxGeometry(3.2,3.2,3.2),new THREE.MeshPhysicalMaterial({color:0xdfefff,transparent:true,opacity:.12,roughness:.1,side:THREE.DoubleSide,depthWrite:false}));g.add(b);g.add(new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry),new THREE.LineBasicMaterial({color:0x9ab8e8})));p.add(g);return g});
const mol=new THREE.SphereGeometry(.2,20,14);const cols=[0x9ad8ff,0x3a9ae0,0xd8e4f0];const parts=[[],[],[]];const R2=rng(3);
for(let i=0;i<27;i++){const m=new THREE.Mesh(mol,PBR(cols[0],.25));m.userData.h=V((i%3-1)*.62,(((i/3)|0)%3-1)*.62,(((i/9)|0)-1)*.62);boxes[0].add(m);parts[0].push(m)}
for(let i=0;i<27;i++){const m=new THREE.Mesh(mol,PBR(cols[1],.2));m.userData={x:(R2()-.5)*2.4,y:-1.3+R2()*1.1,z:(R2()-.5)*2.4,ph:R2()*TAU,sp:.6+R2()};boxes[1].add(m);parts[1].push(m)}
for(let i=0;i<14;i++){const m=new THREE.Mesh(mol,PBR(cols[2],.3));m.userData={p:V((R2()-.5)*2.6,(R2()-.5)*2.6,(R2()-.5)*2.6),v:V(R2()-.5,R2()-.5,R2()-.5).normalize().multiplyScalar(2.2)};boxes[2].add(m);parts[2].push(m)}
const bounce=(x,v,t)=>{const L=2.6,span=x+v*t+L/2;const m=((span%(2*L))+2*L)%(2*L);return (m<L?m:2*L-m)-L/2};
const pcam=new THREE.PerspectiveCamera(40,W/H,.1,100);
const s2={d:13,scene:p,camera:pcam,update(t){parts[0].forEach((m,i)=>{const h=m.userData.h;m.position.set(h.x+Math.sin(t*14+i)*.035,h.y+Math.cos(t*13+i*2)*.035,h.z+Math.sin(t*12+i*3)*.035)});
  parts[1].forEach(m=>{const u=m.userData;m.position.set(clampX(u.x+Math.sin(t*u.sp+u.ph)*.5),u.y+Math.sin(t*u.sp*1.3+u.ph)*.12,clampX(u.z+Math.cos(t*u.sp*.9+u.ph)*.5))});
  parts[2].forEach(m=>{const u=m.userData;m.position.set(bounce(u.p.x,u.v.x,t),bounce(u.p.y,u.v.y,t),bounce(u.p.z,u.v.z,t))});
  boxes.forEach((b,i)=>b.rotation.y=Math.sin(t*.2+i)*.25);pcam.position.set(0,2.2,12.5);pcam.lookAt(0,0,0)},
 labels(){[['বরফ · কঠিন','ice · solid'],['পানি · তরল','water · liquid'],['বাষ্প · বায়বীয়','steam · gas']].forEach(([b,e],i)=>{const [x,y]=project(V(-4.2+i*4.2,2.3,0),pcam);label(b+' · '+e,x,y,{size:22})})},
 caps:[[.4,4.6,'কঠিনে কণাগুলো শক্ত করে সারি বেঁধে থাকে, শুধু একটু কাঁপে।','In a solid, the tiny particles hold tight in rows and only jiggle.'],
       [4.8,8.8,'তরলে কণাগুলো কাছাকাছি থাকে, কিন্তু একে অপরের পাশ দিয়ে গড়িয়ে চলে।','In a liquid they stay close but slide past each other.'],
       [9,13,'বায়বীয় অবস্থায় কণাগুলো অনেক দূরে দূরে, দ্রুত ছুটে বেড়ায়।','In a gas they are far apart and zoom around fast.']]};
const clampX=x=>Math.max(-1.3,Math.min(1.3,x));

/* ---- steam meets a cold lid: drops form again ---- */
const lid=shadowAll(new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.06,48),new THREE.MeshStandardMaterial({color:0xd8dce2,metalness:1,roughness:.2})));lid.position.set(.2,2.9,0);lid.rotation.z=.18;
const drops=[];for(let i=0;i<22;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),new THREE.MeshPhysicalMaterial({color:0xcfeaff,roughness:.02,transparent:true,opacity:.85}));d.userData={x:(R()-.5)*1.8,z:(R()-.5)*1.6,t0:R()*5,g:.5+R()*.6};drops.push(d)}
const s3={d:10,scene:s,camera:cam,update(t){if(!lid.parent){s.add(lid);drops.forEach(d=>s.add(d))}kitchen(t+20,{melt:1,boil:1});
  drops.forEach(d=>{const u=d.userData;const k=((t-u.t0)%5+5)%5;const yLid=2.87+(u.x-.2)*Math.tan(.18);const grow=Math.min(1,k/2.5);if(k<2.5){d.position.set(u.x,yLid-.05-grow*.03,u.z);d.scale.setScalar(.4+grow*.9)}else{const f=k-2.5;d.position.set(u.x,yLid-.08-4.9*f*f,u.z);d.visible=d.position.y>1.1}if(k<2.5)d.visible=true});
  cam.position.set(3.4,2.4,4.8);cam.lookAt(.2,2.2,0)},
 caps:[[.4,5,'বাষ্প ঠান্ডা ঢাকনায় লাগলে আবার ছোট ছোট পানির ফোঁটা হয়…','When steam touches the cold lid, it turns back into little drops of water…'],
       [5.2,10,'…মেঘ থেকে বৃষ্টিও এভাবেই হয়। একই পানি — তিন রূপে!','…that is how clouds make rain. The same water — in three forms!']]};
// lid/drops only in shot 3
const s1u=s1.update,s2u=s2.update;s1.update=(t,d)=>{if(lid.parent){s.remove(lid);drops.forEach(x=>s.remove(x))}s1u(t,d)};

return {title:{bn:'বরফ, পানি, বাষ্প',en:'Ice, Water, Steam'},shots:[s1,s2,s3],
 ayat:[{refs:['21:30'],heading:'পানি থেকে প্রাণ · Life from water'}]};
}
