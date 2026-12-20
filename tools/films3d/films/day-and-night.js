import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,canvasTex,starField,envMap,RoundedBoxGeometry,W,H} from '../core.js';
import {field,palm,roundTree,sunDisc} from '../props.js';

const earthTex=new THREE.TextureLoader().load('/app/src/assets/earth.webp');earthTex.colorSpace=THREE.SRGBColorSpace;earthTex.anisotropy=8;
function latLon(lat,lon,r){const phi=(lon+180)/360*TAU,th=(90-lat)*Math.PI/180;return V(-Math.cos(phi)*Math.sin(th)*r,Math.cos(th)*r,Math.sin(phi)*Math.sin(th)*r)}

export default async function(){
await new Promise(r=>{if(earthTex.image)r();else earthTex.onUpdate=r;setTimeout(r,3000)});
/* ---- space: the spinning Earth ---- */
const s=new THREE.Scene();s.background=new THREE.Color(0x02030a);s.add(starField(2500,300,4));
const earth=new THREE.Group();s.add(earth);
const globe=new THREE.Mesh(new THREE.SphereGeometry(3,96,64),new THREE.MeshStandardMaterial({map:earthTex,roughness:.85,metalness:0}));earth.add(globe);
const atm=new THREE.Mesh(new THREE.SphereGeometry(3.09,64,48),new THREE.MeshBasicMaterial({color:0x6aaeff,transparent:true,opacity:.14,side:THREE.BackSide}));s.add(atm);
earth.rotation.z=THREE.MathUtils.degToRad(23.4);
const pin=new THREE.Group();{const p=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),new THREE.MeshBasicMaterial({color:0xffd24a}));pin.add(p);const ring=new THREE.Mesh(new THREE.RingGeometry(.1,.14,32),new THREE.MeshBasicMaterial({color:0xffd24a,side:THREE.DoubleSide}));pin.add(ring);pin.userData.ring=ring}
const dhaka=latLon(23.8,90.4,3.02);pin.position.copy(dhaka);pin.lookAt(dhaka.clone().multiplyScalar(2));globe.add(pin);
const sunL=new THREE.DirectionalLight(0xffffff,3.2);sunL.position.set(-30,0,8);s.add(sunL);s.add(new THREE.AmbientLight(0x223355,.12));
const sunS=sunDisc();sunS.scale.setScalar(26);sunS.position.set(-60,0,16);s.add(sunS);
const cam=new THREE.PerspectiveCamera(38,W/H,.1,1000);
const pinWorld=()=>pin.getWorldPosition(V(0,0,0));
const dayPart=()=>{const p=pinWorld().normalize(),sd=sunL.position.clone().normalize();const c=p.dot(sd);return c};
const partName=()=>{const c=dayPart();const p=pinWorld(),sd=sunL.position.clone().normalize();const ahead=V(0,1,0).cross(p).normalize().dot(sd);if(c>.75)return['দুপুর','Midday'];if(c>.05)return ahead>0?['সকাল','Morning']:['বিকেল','Afternoon'];if(c>-.12)return ahead>0?['ভোর','Sunrise']:['সন্ধ্যা','Sunset'];return['রাত','Night']};
let spin=0;
const s1={d:14,scene:s,camera:cam,update(t){spin=-1.2+t*.32;globe.rotation.y=spin;cam.position.set(2+Math.sin(t*.05)*2,3.2,13-t*.15);cam.lookAt(-.5,0,0);pin.userData.ring.scale.setScalar(1+.3*Math.sin(t*5))},
 labels(t){const [x,y,ok]=project(pinWorld(),cam);const vis=pinWorld().clone().sub(cam.position).dot(pinWorld())<0;if(vis&&t>3.2){const [b,e]=partName();label(`ঢাকা · Dhaka — ${b} · ${e}`,x+10,y-34,{size:20})}},
 caps:[[3.3,8.6,'পৃথিবী লাটিমের মতো নিজের অক্ষে ঘোরে — প্রায় ২৪ ঘণ্টায় একবার।','The Earth spins like a top — once in about 24 hours.'],
       [8.8,14,'যে অর্ধেক সূর্যের দিকে থাকে সেখানে দিন, অন্য অর্ধেকে রাত।','The half facing the Sun has day; the other half has night.']]};
const s2={d:11,scene:s,camera:cam,update(t){spin=-2.1+t*.5;globe.rotation.y=spin;const p=pinWorld();const dir=p.clone().normalize();cam.position.copy(dir.multiplyScalar(9).add(V(0,2.2,0)));cam.lookAt(0,0,0);pin.userData.ring.scale.setScalar(1+.3*Math.sin(t*5))},
 labels(t){const [x,y]=project(pinWorld(),cam);const [b,e]=partName();label(`ঢাকা: ${b} · Dhaka: ${e}`,x,y-40,{size:24,bg:'rgba(20,18,60,.8)'})},
 caps:[[.4,11,'ঢাকার দিকে চোখ রাখো: পৃথিবী ঘুরতে ঘুরতে ঢাকা সূর্যের দিকে এলে ভোর আর দুপুর, দূরে গেলে সন্ধ্যা আর রাত।','Watch Dhaka: as the Earth turns, Dhaka faces the Sun for morning and midday, then turns away for evening and night.']]};

/* ---- village: the day fades into night ---- */
const F=field({top:'#5aa8e8',bottom:'#e6f2fa',fog:0xd6e4ee});const v=F.scene;
const stars=starField(1800,250,9);stars.material.opacity=0;v.add(stars);
const house=new THREE.Group();{const wall=new THREE.Mesh(new RoundedBoxGeometry(4,2.2,3,2,.05),PBR(0xd8c8a8,.9));wall.position.y=1.1;house.add(wall);
 const tin=canvasTex(128,128,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#9aa4ac':'#b8c0c6';x.fillRect(i*w/16,0,w/16+1,h)}},2);
 [-1,1].forEach(sd=>{const r=new THREE.Mesh(new THREE.BoxGeometry(4.6,.06,2),new THREE.MeshStandardMaterial({map:tin,metalness:.6,roughness:.45}));r.position.set(0,2.65,sd*.82);r.rotation.x=sd*.5;house.add(r)});
 const door=new THREE.Mesh(new THREE.BoxGeometry(.8,1.5,.05),PBR(0x6a4628,.8));door.position.set(-.8,.75,1.52);house.add(door);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(.9,.7),new THREE.MeshStandardMaterial({color:0x2a3440,emissive:0xffb24a,emissiveIntensity:0}));win.position.set(.9,1.3,1.53);house.add(win);house.userData.win=win;shadowAll(house)}
house.position.set(1,0,-2);v.add(house);
const lamp=new THREE.PointLight(0xffb24a,0,8,1.6);lamp.position.set(1.9,1.3,0);v.add(lamp);
[[-4,-4,5.5,1],[5.5,-5,6,2],[-7,-9,5,3]].forEach(([x,z,h,sd])=>{const p=palm(h,sd);p.position.set(x,0,z);v.add(p)});const tr=roundTree(1.7,2.2,8);tr.position.set(8,0,-7);v.add(tr);
const vsun=sunDisc();vsun.scale.setScalar(26);v.add(vsun);
const moon=new THREE.Mesh(new THREE.SphereGeometry(4,32,24),new THREE.MeshBasicMaterial({color:0xf4f0e0,fog:false}));v.add(moon);
const kid=(await import('../core.js')).child();kid.position.set(-1.5,0,1.5);kid.rotation.y=-2.3;v.add(kid);
const vcam=new THREE.PerspectiveCamera(42,W/H,.1,500);
const C=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
const s3={d:12,scene:v,camera:vcam,update(t){const k=t/12;const el=lerp(.55,-.35,smooth(k));const dir=V(-Math.cos(el)*.9,Math.sin(el),-.45).normalize();
  F.sun.position.copy(dir).multiplyScalar(40);vsun.position.copy(dir).multiplyScalar(260);const day=clamp01((el+.08)/.4);
  F.sun.intensity=3*day;F.sun.color.copy(C(0xff8a4a,0xfff4e0,clamp01(el*3)));F.hemi.intensity=.12+.7*day;
  const top=C(0x0a1030,0x5aa8e8,day).getStyle(),bot=C(0x2a2450,C(0xffa860,0xe6f2fa,clamp01(el*2.5)).getHex(),clamp01(day*1.6)).getStyle();F.sky.userData.set(top,bot);v.fog.color.copy(C(0x1a1a3a,0xd6e4ee,day));
  stars.material.opacity=clamp01(1-day*2.2);moon.position.set(60,lerp(-10,60,smooth(seg(k,.55,1))),-200);
  house.userData.win.material.emissiveIntensity=clamp01((.3-day)*4)*2.2;lamp.intensity=clamp01((.3-day)*4)*6;
  vcam.position.set(-3+t*.15,2.2,9);vcam.lookAt(0,2.6,-6)},
 caps:[[.4,6,'সূর্য আসলে এক জায়গায় — আমরাই ঘুরছি। তাই মনে হয় সূর্য ডুবে যাচ্ছে।','The Sun stays put — it is we who turn. That is why the Sun seems to set.'],
       [6.2,12,'সন্ধ্যা নামে, তারপর রাত — তারা আর চাঁদ দেখা যায়। দিন কাজের জন্য, রাত বিশ্রামের জন্য।','Evening falls, then night — stars and the Moon appear. Day is for work, night is for rest.']]};
const clamp01=x=>Math.max(0,Math.min(1,x));
return {title:{bn:'দিন ও রাত',en:'Day and Night'},shots:[s1,s2,s3],
 ayat:[{refs:['21:33'],heading:'১ · রাত, দিন, সূর্য আর চাঁদ · Night, day, sun and moon'},{refs:['36:37'],heading:'২ · দিনের পরে রাত · Night follows the day'},{refs:['36:40'],heading:'৩ · সবাই নিজ কক্ষপথে · Everything in its orbit'}]};
}
