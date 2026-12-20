import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,canvasTex,starField,child,W,H} from '../core.js';
import {field,palm,sunDisc} from '../props.js';

const earthTex=new THREE.TextureLoader().load('/app/src/assets/earth.webp');earthTex.colorSpace=THREE.SRGBColorSpace;
function moonTex(){const R=rng(21);return canvasTex(512,256,(x,w,h)=>{x.fillStyle='#b8b6b0';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle='rgba(90,90,96,.35)';x.beginPath();x.ellipse(R()*w,h*.2+R()*h*.6,20+R()*60,14+R()*40,R()*3,0,TAU);x.fill()}for(let i=0;i<220;i++){const r=1+R()*7,cx=R()*w,cy=R()*h;x.fillStyle='rgba(70,70,70,.3)';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.strokeStyle='rgba(235,235,230,.35)';x.lineWidth=1;x.beginPath();x.arc(cx-r*.2,cy-r*.2,r,Math.PI,1.6*Math.PI);x.stroke()}})}
const PH=[[0,'নতুন চাঁদ','New moon'],[.07,'হিলাল (বাঁকা চাঁদ)','Crescent (hilal)'],[.25,'অর্ধেক চাঁদ','First quarter'],[.37,'বড় হচ্ছে','Waxing gibbous'],[.5,'পূর্ণিমা','Full moon'],[.63,'ছোট হচ্ছে','Waning gibbous'],[.75,'আবার অর্ধেক','Last quarter'],[.88,'শেষ বাঁকা চাঁদ','Waning crescent'],[1,'নতুন চাঁদ','New moon']];
const phaseName=f=>{let best=PH[0],d=9;PH.forEach(p=>{const dd=Math.abs(p[0]-f);if(dd<d){d=dd;best=p}});return best};

export default async function(){
await new Promise(r=>{if(earthTex.image)r();else earthTex.onUpdate=r;setTimeout(r,3000)});
/* ---- orbit view ---- */
const s=new THREE.Scene();s.background=new THREE.Color(0x02030a);s.add(starField(2200,300,6));
const earth=new THREE.Mesh(new THREE.SphereGeometry(1.4,64,48),new THREE.MeshStandardMaterial({map:earthTex,roughness:.85}));s.add(earth);
const mt=moonTex();const moon=new THREE.Mesh(new THREE.SphereGeometry(.5,64,48),new THREE.MeshStandardMaterial({map:mt,roughness:.95}));s.add(moon);
const orbit=new THREE.Mesh(new THREE.RingGeometry(5.98,6.02,128).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x5a6aa8,transparent:true,opacity:.5,side:THREE.DoubleSide}));s.add(orbit);
const sunL=new THREE.DirectionalLight(0xffffff,3.4);sunL.position.set(40,0,0);s.add(sunL);s.add(new THREE.AmbientLight(0x334466,.06));
const sunS=sunDisc();sunS.scale.setScalar(30);sunS.position.set(90,0,0);s.add(sunS);
// sun-ray arrows
const rays=new THREE.Group();for(let i=0;i<5;i++){const a=new THREE.ArrowHelper(V(-1,0,0),V(12,0,-4+i*2),2.4,0xffd86a,.5,.3);rays.add(a)}s.add(rays);
const cam=new THREE.PerspectiveCamera(40,W/H,.1,1000);
const ecam=new THREE.PerspectiveCamera(19,1,.1,100);   // "from Earth" view of the Moon
let f=0;const setMoon=fr=>{f=((fr%1)+1)%1;const a=Math.PI+f*TAU;moon.position.set(Math.cos(a)*6,0,-Math.sin(a)*6);moon.rotation.y=a+Math.PI/2};
// new moon (f=0) sits between Earth and Sun? Sun is at +x, so new moon is at +x: a = 0. Use a=f*TAU.
const setMoon2=fr=>{f=((fr%1)+1)%1;const a=f*TAU;moon.position.set(Math.cos(a)*6,0,-Math.sin(a)*6);moon.rotation.y=a+Math.PI}
const INS={x:W-330,y:36,w:290,h:290};
function renderPiP(r){r.setScissorTest(false);r.setViewport(0,0,W,H);r.render(s,cam);
 ecam.position.set(0,0,0);ecam.lookAt(moon.position);ecam.position.copy(moon.position.clone().normalize().multiplyScalar(1.6));ecam.lookAt(moon.position);
 orbit.visible=false;rays.visible=false;r.setScissorTest(true);r.setScissor(INS.x,H-INS.y-INS.h,INS.w,INS.h);r.setViewport(INS.x,H-INS.y-INS.h,INS.w,INS.h);r.setClearColor(0x05060f,1);r.clear();r.render(s,ecam);r.setScissorTest(false);r.setViewport(0,0,W,H);orbit.visible=true;rays.visible=true}
const s1={d:14,scene:s,camera:cam,update(t){setMoon2(.18+t*.012);earth.rotation.y=t*.4;cam.position.set(-3,9.5-t*.1,11);cam.lookAt(1,0,0)},
 labels(){const [x,y]=project(V(12,0,-5.2),cam);label('সূর্যের আলো → · sunlight',x,y-22,{size:20,col:'#ffe48a'});const [mx,my]=project(moon.position.clone().add(V(0,.9,0)),cam);label('চাঁদ · Moon',mx,my,{size:20});const [ex,ey]=project(V(0,1.9,0),cam);label('পৃথিবী · Earth',ex,ey,{size:20})},
 caps:[[3.3,8.6,'চাঁদের নিজের আলো নেই — সূর্যের আলো পড়ে চাঁদ ঝকঝক করে।','The Moon has no light of its own — it shines because sunlight falls on it.'],
       [8.8,14,'চাঁদের ঠিক অর্ধেক সবসময় আলোকিত — যেদিকে সূর্য।','Exactly half of the Moon is always lit — the half facing the Sun.']]};
const s2={d:16,scene:s,camera:cam,render:renderPiP,update(t){setMoon2(t/16);earth.rotation.y=t*.4;cam.position.set(-6.5,10,9.5);cam.lookAt(1.2,0,.4)},
 labels(t){const n=phaseName(f);cxFrame(INS);label('পৃথিবী থেকে দেখা · seen from Earth',INS.x+INS.w/2,INS.y+INS.h+22,{size:18});label(`${n[1]} · ${n[2]}`,INS.x+INS.w/2,INS.y+INS.h+58,{size:22,col:'#ffe48a'});
  const [mx,my]=project(moon.position.clone().add(V(0,.9,0)),cam);label('চাঁদ · Moon',mx,my,{size:18})},
 caps:[[.4,5.6,'চাঁদ প্রায় সাড়ে ২৯ দিনে পৃথিবীকে একবার ঘুরে আসে।','The Moon goes around the Earth about once every 29½ days.'],
       [5.8,11,'পৃথিবী থেকে আলোকিত অংশের যতটা দেখি, চাঁদের আকার তেমন দেখায়: বাঁকা, অর্ধেক, তারপর পূর্ণিমা…','We see as much of the lit half as faces us: a crescent, half, then full…'],
       [11.2,16,'…তারপর আবার ছোট হতে হতে নতুন চাঁদ।','…then it shrinks again back to a new moon.']]};
function cxFrame(r){const c=document.querySelector('canvas:last-of-type');const x=c.getContext('2d');x.save();x.strokeStyle='#ffc531';x.lineWidth=4;x.strokeRect(r.x,r.y,r.w,r.h);x.restore()}

/* ---- evening: looking for the hilal ---- */
const F=field({top:'#1a2350',bottom:'#e89a5a',fog:0x6a5a6a});const v=F.scene;F.sun.intensity=.5;F.sun.color.set(0xff9a5a);F.sun.position.set(-30,3,-30);F.hemi.intensity=.22;F.hemi.color.set(0x8a7aa8);F.ground.material.color.set(0x6a7068);
const stars=starField(1200,250,13);stars.material.opacity=.0;v.add(stars);
const mosque=new THREE.Group();{const m=PBR(0x2a2438,.9);const b=new THREE.Mesh(new THREE.BoxGeometry(6,3,4),m);b.position.y=1.5;mosque.add(b);const d=new THREE.Mesh(new THREE.SphereGeometry(1.8,32,16,0,TAU,0,Math.PI/2),m);d.position.y=3;mosque.add(d);[-3.6,3.6].forEach(x=>{const mi=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,6,16),m);mi.position.set(x,3,0);mosque.add(mi);const c=new THREE.Mesh(new THREE.ConeGeometry(.4,1,16),m);c.position.set(x,6.5,0);mosque.add(c)})}
mosque.position.set(6,0,-26);v.add(mosque);
[[-12,-20,6,3],[-6,-24,5,5],[16,-22,6.5,7]].forEach(([x,z,h,sd])=>{const p=palm(h,sd);p.position.set(x,0,z);p.traverse(o=>{if(o.isMesh)o.material=PBR(0x1e1a2a,.9)});v.add(p)});
const hilal=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,w*.18,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,240,200,.25)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,w,w);x.fillStyle='#fff6dc';x.beginPath();x.arc(w/2,w/2,w*.2,0,TAU);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(w/2+w*.045,w/2-w*.03,w*.2,0,TAU);x.fill()}),transparent:true,depthWrite:false,fog:false}));
hilal.scale.setScalar(9);hilal.position.set(-14,14,-90);v.add(hilal);
const kid=child();kid.position.set(-1.2,0,2);kid.rotation.y=1.85;v.add(kid);const kid2=child({kurta:0xe8eef6});kid2.position.set(.4,0,2.4);kid2.rotation.y=1.75;kid2.scale.setScalar(.85);v.add(kid2);
const vcam=new THREE.PerspectiveCamera(46,W/H,.1,500);
const s3={d:11,scene:v,camera:vcam,update(t){const k=t/11;F.sky.userData.set('#141a40',`rgb(${(230-k*120)|0},${(150-k*60)|0},${(90-k*20)|0})`);stars.material.opacity=k*.8;
  kid.userData.L.aR.rotation.x=0;kid.userData.L.aR.rotation.z=-2.4*smooth(seg(t,2.5,3.5));vcam.position.set(3.2,1.6,7.5);vcam.lookAt(-4,5.5,-30)},
 caps:[[.4,5.6,'সূর্য ডোবার পর পশ্চিম আকাশে খোঁজো — সরু বাঁকা চাঁদ, হিলাল!','After sunset, look low in the western sky — a thin curved moon, the hilal!'],
       [5.8,11,'হিলাল দেখে হিজরি মাস শুরু হয় — রমজান, ঈদ, হজের হিসাবও চাঁদ দিয়ে।','Seeing the hilal starts each Hijri month — Ramadan, Eid and Hajj are timed by the Moon.']]};

return {title:{bn:'চাঁদের কলা',en:'Phases of the Moon'},shots:[s1,s2,s3],
 ayat:[{refs:['36:39'],heading:'১ · চাঁদের মনযিল · The phases of the moon'},{refs:['2:189'],heading:'২ · নতুন চাঁদ সময় চেনায় · The crescents mark time'}]};
}
