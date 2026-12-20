import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,woodTex,canvasTex,envMap,child,starField,W,H} from '../core.js';
import {field,palm,roundTree,cloud} from '../props.js';

function room(bg=0x30323e){const s=new THREE.Scene();s.background=new THREE.Color(bg);s.environment=envMap();s.environmentIntensity=.5;s.add(new THREE.HemisphereLight(0xfff6ea,0x3a3a4a,.8));
 const L=new THREE.DirectionalLight(0xfff2e0,2.4);L.position.set(-4,9,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-8,right:8,top:8,bottom:-8});L.shadow.radius=4;L.shadow.bias=-.0004;s.add(L);return s}

export default function(){
/* ---- shot 1: a vibrating ruler pushes the air ---- */
const s=room();
const desk=shadowAll(new THREE.Mesh(new THREE.BoxGeometry(5,.3,4),new THREE.MeshStandardMaterial({map:woodTex('#b08458','#7a5430'),roughness:.55})));desk.position.set(-3.5,1.6,0);s.add(desk);
const leg=x=>{const l=shadowAll(new THREE.Mesh(new THREE.BoxGeometry(.25,1.6,.25),PBR(0x6a4a30,.7)));l.position.set(x,.8,1.6);s.add(l)};leg(-5.7);leg(-1.3);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2),PBR(0x8a8478,.9));floor.receiveShadow=true;s.add(floor);
const rulerPiv=new THREE.Group();rulerPiv.position.set(-1.2,1.78,0);s.add(rulerPiv);
const ruler=shadowAll(new THREE.Mesh(new THREE.BoxGeometry(3,.04,.5),new THREE.MeshStandardMaterial({map:canvasTex(512,64,(x,w,h)=>{x.fillStyle='#f2c84a';x.fillRect(0,0,w,h);x.fillStyle='#3a2a10';for(let i=0;i<=60;i++){const L=i%10===0?28:i%5===0?18:10;x.fillRect(i*w/60,0,2,L)}}),roughness:.5})));ruler.position.x=.9;rulerPiv.add(ruler);
const hand=shadowAll(new THREE.Mesh(new THREE.CapsuleGeometry(.22,.5,6,12),PBR(0xe2b48c,.6)));hand.rotation.z=Math.PI/2;hand.position.set(-1.9,2.05,0);s.add(hand);
// air particles: a grid that shows a pressure wave travelling away from the ruler tip
const AX=46,AY=9,AZ=3;const n=AX*AY*AZ;const air=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6),PBR(0x9ad8ff,.4,{emissive:0x1a4a6a}),n);s.add(air);
const base=[];for(let i=0;i<AX;i++)for(let j=0;j<AY;j++)for(let k=0;k<AZ;k++)base.push(V(1.9+i*.17,.9+j*.22,-.4+k*.4));
const dm=new THREE.Object3D();
function airWave(t,t0,amp){base.forEach((b,i)=>{const x=b.x-1.9;const ph=(t-t0)*7-x*4.2;const on=t>t0&&ph>0?Math.exp(-x*.08):0;const dx=on*amp*Math.sin(ph);dm.position.set(b.x+dx,b.y,b.z);dm.updateMatrix();air.setMatrixAt(i,dm.matrix);const c=.5+.5*Math.cos(ph)*on*(amp>0?1:0);air.setColorAt(i,new THREE.Color().setHSL(.56,.7,.35+.35*Math.max(0,Math.cos(ph))*on))});air.instanceMatrix.needsUpdate=true;if(air.instanceColor)air.instanceColor.needsUpdate=true}
const cam=new THREE.PerspectiveCamera(40,W/H,.1,200);
const s1={d:14,scene:s,camera:cam,update(t){const T0=3.6;const v=t>T0?Math.exp(-(t-T0)*.45)*Math.sin((t-T0)*42)*.22:-.18*smooth(seg(t,2.6,3.5));rulerPiv.rotation.z=v;
  airWave(t,T0,.11*Math.min(1,Math.exp(-(t-T0)*.12)));cam.position.set(2.6+Math.sin(t*.04)*.6,3.0,10.2);cam.lookAt(3.0,1.5,0)},
 labels(t){if(t>7){const [x,y]=project(V(5.6,3.2,0),cam);label('বাতাসের কণা ঢেউ হয়ে ছোটে · air particles pass the wave on',x,y,{size:19,alpha:Math.min(1,t-7)})}},
 caps:[[3.3,7.4,'স্কেলটা টেনে ছেড়ে দাও — এটা দ্রুত কাঁপতে থাকে। কাঁপুনি থেকেই শব্দ হয়!','Pull the ruler and let go — it shakes very fast. Sound is made by vibrations!'],
       [7.6,14,'কাঁপুনি পাশের বাতাসকে ঠেলে, সেই বাতাস পরেরটাকে — এভাবে শব্দের ঢেউ ছড়িয়ে পড়ে।','The vibration pushes the air next to it, which pushes the next air — a sound wave spreads out.']]};

/* ---- shot 2: from a mouth to an ear; soft and loud ---- */
const F=field({fog:0xdcecf8});const v=F.scene;const a=child();a.position.set(-3,0,0);a.rotation.y=0;v.add(a);const b=child({kurta:0xe8eef6});b.position.set(3.2,0,0);b.rotation.y=Math.PI;v.add(b);
[[-8,-8,6,2],[9,-10,6.5,4]].forEach(([x,z,h,sd])=>{const p=palm(h,sd);p.position.set(x,0,z);v.add(p)});
const rings=[];for(let i=0;i<8;i++){const r=new THREE.Mesh(new THREE.SphereGeometry(1,32,16,0,TAU,0,Math.PI),new THREE.MeshBasicMaterial({color:0x7fd0ff,transparent:true,opacity:0,wireframe:true,depthWrite:false}));r.rotation.z=-Math.PI/2;r.position.set(-2.7,1.75,0);v.add(r);rings.push(r)}
const vcam=new THREE.PerspectiveCamera(40,W/H,.1,500);
const s2={d:12,scene:v,camera:vcam,update(t){F.sun.position.set(10,20,12);const loud=t>6.2;rings.forEach((r,i)=>{const t0=(loud?6.5:.8)+i*.28;const k=t-t0;const life=2.2;const on=k>0&&k<life&&(loud||t<6.2);r.visible=on;if(!on)return;r.scale.setScalar(.2+k*2.9);r.material.opacity=(1-k/life)*(loud?.85:.35);r.material.color.set(loud?0xff8a6a:0x7fd0ff)});
  b.userData.L.aL.rotation.x=loud&&t>7.4?-1.2*smooth(seg(t,7.4,7.8)):0;b.userData.L.aR.rotation.x=loud&&t>7.4?1.2*smooth(seg(t,7.4,7.8)):0;
  vcam.position.set(0,2.6,9.5);vcam.lookAt(0,1.5,0)},
 labels(t){const [x,y]=project(V(3.2,2.4,0),vcam);if(t>2&&t<6)label('কান শোনে · the ear hears',x,y,{size:20});if(t>7.2)label('উফ! খুব জোরে · Ouch! Too loud',x,y,{size:22,col:'#ffb0a0'})},
 caps:[[.4,6,'কথা বললে গলা কাঁপে। শব্দের ঢেউ বাতাসে ভেসে কানে পৌঁছায়, কানের পর্দা কাঁপে — আমরা শুনি।','When we speak, our throat vibrates. The waves travel through the air to an ear; the eardrum shakes — and we hear.'],
       [6.2,12,'চিৎকার করলে ঢেউ অনেক বড় হয় — কানে কষ্ট দেয়। তাই নরম স্বরে কথা বলি।','Shouting makes huge waves that hurt the ears. So we speak gently.']]};

/* ---- shot 3: lightning first, thunder later ---- */
const G=field({top:'#3a4258',bottom:'#8a94a4',fog:0x707a88});const st=G.scene;G.sun.intensity=.5;G.hemi.intensity=.4;
for(let i=0;i<6;i++){const c=cloud(i+11,5);c.position.set(-60+i*24,34+(i%2)*4,-120);c.traverse(o=>{if(o.isMesh)o.material=PBR(0x4a5262,1)});st.add(c)}
const bolt=new THREE.Group();{const R=rng(17);let p=V(12,32,-118);for(let i=0;i<14;i++){const q=p.clone().add(V((R()-.5)*4,-2.4,(R()-.5)*1));const m=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,p.distanceTo(q),6),new THREE.MeshBasicMaterial({color:0xf0f4ff}));m.position.copy(p).lerp(q,.5);m.lookAt(q);m.rotateX(Math.PI/2);bolt.add(m);p=q}}st.add(bolt);
const flash=new THREE.PointLight(0xdfe8ff,0,400,1);flash.position.set(12,20,-100);st.add(flash);
const kid=child();kid.position.set(-6,0,4);kid.rotation.y=1.7;st.add(kid);
const thunder=[];for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.SphereGeometry(1,40,20),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0,wireframe:true,depthWrite:false}));r.position.set(12,8,-112);st.add(r);thunder.push(r)}
const tcam=new THREE.PerspectiveCamera(48,W/H,.1,600);
const TF=1.4;const s3={d:11,scene:st,camera:tcam,update(t){const f=t>TF&&t<TF+.35;bolt.visible=f;flash.intensity=f?9000:0;G.sky.userData.set(f?'#c8d4ec':'#3a4258',f?'#e8ecf4':'#8a94a4');
  thunder.forEach((r,i)=>{const k=t-TF-i*.12;const on=k>0&&k<6.5;r.visible=on;if(on){r.scale.setScalar(k*19);r.material.opacity=.25*(1-k/6.5)}});tcam.position.set(-4,2.4,10);tcam.lookAt(6,10,-100)},
 labels(t){if(t>TF){const sec=Math.min(Math.floor(t-TF),6);label(`${'০১২৩৪৫৬'[sec]} সেকেন্ড · ${sec} s`,W-140,60,{size:30,col:'#ffe08a'})}},
 caps:[[.4,5.4,'বিদ্যুৎ চমকানো আমরা সাথে সাথে দেখি, কিন্তু মেঘের গর্জন আসে পরে…','We see the lightning at once, but the thunder comes later…'],
       [5.6,11,'…কারণ আলো খুব দ্রুত, আর শব্দ চলে সেকেন্ডে প্রায় ৩৪৩ মিটার। ৩ সেকেন্ড গুনলে ঝড় প্রায় ১ কিমি দূরে।','…because light is very fast, while sound travels about 343 m each second. Count 3 seconds and the storm is about 1 km away.']]};

/* ---- shot 4: no air, no sound ---- */
const m=new THREE.Scene();m.background=new THREE.Color(0x000000);m.add(starField(2000,300,3));m.add(new THREE.HemisphereLight(0x8890b0,0x202020,.25));const ms=new THREE.DirectionalLight(0xffffff,3);ms.position.set(10,8,6);ms.castShadow=true;ms.shadow.mapSize.set(2048,2048);Object.assign(ms.shadow.camera,{left:-12,right:12,top:12,bottom:-12});m.add(ms);
const lunar=(()=>{const g=new THREE.PlaneGeometry(80,80,120,120).rotateX(-Math.PI/2);const R=rng(2),p=g.attributes.position;const cr=[...Array(18)].map(()=>[(R()-.5)*40,(R()-.5)*40,1+R()*3]);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=Math.sin(x*.3)*.15+Math.cos(z*.25)*.15;cr.forEach(([cx,cz,r])=>{const d=Math.hypot(x-cx,z-cz)/r;if(d<1.3)h+=d<1?-.5*(1-d*d):.25*(1.3-d)/.3});p.setY(i,h)}g.computeVertexNormals();const mm=new THREE.Mesh(g,PBR(0x9a9894,1));mm.receiveShadow=true;return mm})();m.add(lunar);
const earth=new THREE.Mesh(new THREE.SphereGeometry(6,48,32),new THREE.MeshStandardMaterial({map:new THREE.TextureLoader().load('/app/src/assets/earth.webp'),roughness:.8}));earth.material.map.colorSpace=THREE.SRGBColorSpace;earth.position.set(-30,24,-90);m.add(earth);
const rock=shadowAll(new THREE.Mesh(new THREE.DodecahedronGeometry(.6,1),PBR(0x7a7874,.95)));m.add(rock);
const dust=[];const dr=rng(5);for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),PBR(0xb8b4ac,1));d.userData={a:dr()*TAU,v:1+dr()*2,u:1+dr()*1.5};m.add(d);dust.push(d)}
const mcam=new THREE.PerspectiveCamera(44,W/H,.1,500);
const s4={d:8,scene:m,camera:mcam,update(t){const tf=2.2;const y=t<tf?6-4.9*.166*(t*t)*1.3:.4;rock.position.set(0,Math.max(.4,6-.8*t*t),0);rock.rotation.set(t*.7,t,0);const k=t-Math.sqrt(5.6/.8);
  dust.forEach(d=>{const u=d.userData;d.visible=k>0;if(k>0){d.position.set(Math.cos(u.a)*u.v*k,Math.max(0,u.u*k-.27*k*k),Math.sin(u.a)*u.v*k)}});mcam.position.set(4,2.2,7);mcam.lookAt(-2,2,-6)},
 caps:[[.4,8,'চাঁদে বা মহাকাশে বাতাস নেই — শব্দের ঢেউ বয়ে নেওয়ার কিছু নেই। তাই পাথর পড়লেও কোনো শব্দ হয় না!','On the Moon and in space there is no air to carry sound waves. A rock can crash down — without a sound!']]};

return {title:{bn:'শব্দ',en:'How Sound Works'},shots:[s1,s2,s3,s4],
 sfx:[[3.6,'twang'],[1.4+26,'crackle'],[1.4+26+5.6,'thunder']],
 ayat:[{refs:['31:19'],heading:'লুকমানের উপদেশ: নরম স্বর · Luqman\'s advice about our voices'}]};
}
