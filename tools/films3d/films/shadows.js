import {THREE,PBR,V,TAU,lerp,smooth,seg,child,walk,shadowAll,label,project,woodTex,W,H} from '../core.js';
import {field,palm,roundTree,cloud,sunDisc} from '../props.js';

export default function(){
/* ---- shot 1: a day in the field — the Sun crosses the sky, shadows sweep and change length ---- */
const A=field();const s1=A.scene;
const kid=child();kid.position.set(0,0,0);kid.rotation.y=-.4;s1.add(kid);
const pole=shadowAll(new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.6,12),PBR(0x8a5a32,.8)));pole.position.set(-2.4,1.3,1.4);s1.add(pole);
const p1=palm(5.5,2);p1.position.set(4.5,0,-3);s1.add(p1);const t1=roundTree(1.8,2.2,4);t1.position.set(-6,0,-6);s1.add(t1);const t2=roundTree(1.4,2,9,0x5a9a3e);t2.position.set(9,0,-12);s1.add(t2);
[[-30,22,-70,1],[25,26,-80,2],[60,20,-60,3]].forEach(([x,y,z,sd])=>{const c=cloud(sd,2.2);c.position.set(x,y,z);s1.add(c)});
const sun=sunDisc();sun.scale.setScalar(14);s1.add(sun);
const cam1=new THREE.PerspectiveCamera(42,W/H,.1,500);
const sunAt=h=>{const k=(h-6)/12,az=k*Math.PI,el=Math.sin(k*Math.PI)*THREE.MathUtils.degToRad(66)+.05;return V(Math.cos(az)*Math.cos(el),Math.sin(el),-.35*Math.cos(el)).normalize()};
let hour=7;
const fmt=h=>{const H=Math.floor(h),m=Math.floor((h-H)*60/5)*5,h12=H%12||12;return `${h12}:${String(m).padStart(2,'0')} ${H<12?'AM':'PM'}`};
const shot1={d:24,scene:s1,camera:cam1,
 update(t){hour=lerp(6.6,17.4,t/24);const d=sunAt(hour);A.sun.position.copy(d).multiplyScalar(40);A.sun.target.position.set(0,0,0);
  const warm=1-Math.sin((hour-6)/12*Math.PI);A.sun.color.setHSL(.09,.6+warm*.3,.75-warm*.12);A.sun.intensity=1.6+1.6*Math.sin((hour-6)/12*Math.PI);
  sun.position.copy(d).multiplyScalar(300);
  const a=-.5+t*.035;cam1.position.set(Math.sin(a)*9.5,3.4+Math.sin(t*.2)*.2,Math.cos(a)*9.5);cam1.lookAt(-.6,.7,.3);
  kid.userData.L.aR.rotation.x=Math.sin(t*.8)*.08},
 labels(){label(fmt(hour),W-110,50,{size:26,bg:'rgba(20,18,60,.6)'})},
 caps:[[3.3,7.2,'সকালে সূর্য নিচে থাকে — তাই ছায়া লম্বা।','In the morning the Sun is low — so shadows are long.'],
       [7.4,10.6,'সূর্যের আলো সোজা পথে চলে। কিছু আলো আটকে দিলে পেছনে ছায়া হয়।','Sunlight travels in straight lines. When something blocks it, a shadow forms behind.'],
       [10.8,14.2,'দুপুরে সূর্য মাথার ওপরে — ছায়া সবচেয়ে ছোট।','At midday the Sun is high — shadows are shortest.'],
       [14.4,24,'বিকেলে ছায়া আবার লম্বা হয় — এবার উল্টো দিকে!','In the afternoon shadows grow long again — the other way!']]};

/* ---- shot 2: torch and a toy — closer to the light, bigger shadow ---- */
const s2=new THREE.Scene();s2.background=new THREE.Color(0x15131f);
s2.add(new THREE.HemisphereLight(0x8a86b8,0x2a2030,.25));
const wall=new THREE.Mesh(new THREE.PlaneGeometry(14,7),PBR(0xe8e0d0,.95));wall.position.set(0,3.5,-3);wall.receiveShadow=true;s2.add(wall);
const table=new THREE.Mesh(new THREE.BoxGeometry(12,.3,6),new THREE.MeshStandardMaterial({map:woodTex(),roughness:.7}));table.position.set(0,-.15,0);table.receiveShadow=true;s2.add(table);
const torch=new THREE.Group();{const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.18,1.3,20),PBR(0x2a4a8a,.4,{metalness:.3}));b.rotation.z=Math.PI/2;torch.add(b);const hd=new THREE.Mesh(new THREE.CylinderGeometry(.32,.22,.35,20),PBR(0xc0c4cc,.25,{metalness:.8}));hd.rotation.z=Math.PI/2;hd.position.x=.8;torch.add(hd);const gl=new THREE.Mesh(new THREE.CircleGeometry(.29,24),new THREE.MeshBasicMaterial({color:0xfff6d8}));gl.rotation.y=Math.PI/2;gl.position.x=.98;torch.add(gl)}
torch.position.set(-5,1.1,3.2);torch.lookAt(0,2,-3);torch.rotateY(-Math.PI/2);s2.add(torch);
const spot=new THREE.SpotLight(0xfff2d8,140,30,.62,.35,1.6);spot.position.set(-4.6,1.15,3.0);spot.target.position.set(0,2.4,-3);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0005;spot.shadow.radius=3;s2.add(spot,spot.target);
const toy=new THREE.Group();{const body=new THREE.Mesh(new THREE.SphereGeometry(.45,24,16),PBR(0xd8a050,.6));body.scale.set(1.3,.9,.8);body.position.y=.9;toy.add(body);const hump=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),PBR(0xd8a050,.6));hump.position.set(0,1.32,0);toy.add(hump);const neck=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,.7,10),PBR(0xd8a050,.6));neck.position.set(.62,1.25,0);neck.rotation.z=-.5;toy.add(neck);const head=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),PBR(0xd8a050,.6));head.scale.x=1.5;head.position.set(.85,1.55,0);toy.add(head);[[-.35,-.2],[-.35,.2],[.35,-.2],[.35,.2]].forEach(([x,z])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,.6,8),PBR(0xc08a40,.6));l.position.set(x,.3,z);toy.add(l)});shadowAll(toy)}
s2.add(toy);
const cam2=new THREE.PerspectiveCamera(45,W/H,.1,100);
const shot2={d:10,scene:s2,camera:cam2,
 update(t){const k=smooth(seg(t,1.2,4.6))-smooth(seg(t,6,9));const p=V(-1.2,0,-1.6).lerp(V(-3.6,.0,2.1),k);toy.position.copy(p);toy.lookAt(p.x+1,p.y,p.z+.3);toy.rotateY(-Math.PI/2);
  cam2.position.set(4.5,3.2,8.5);cam2.lookAt(-.6,1.8,-1)},
 caps:[[.4,5.2,'অন্ধকার ঘরে টর্চ জ্বালাও। খেলনাটা টর্চের কাছে আনলে ছায়া বড় হয়…','Shine a torch in a dark room. Bring the toy close to the torch and its shadow grows…'],
       [5.5,10,'…আর দূরে সরালে ছায়া ছোট হয়ে যায়।','…move it away and the shadow shrinks.']]};

/* ---- shot 3: glass lets light through, wood stops it ---- */
const B=field({fog:0xe6f0f6});const s3=B.scene;
const glass=new THREE.Mesh(new THREE.BoxGeometry(2,2.4,.08),new THREE.MeshPhysicalMaterial({color:0xdff4ff,roughness:.05,transmission:0,transparent:true,opacity:.28,metalness:0}));glass.position.set(-1.8,1.25,0);glass.castShadow=false;s3.add(glass);
const glassFrame=shadowAll(new THREE.Mesh(new THREE.BoxGeometry(2.1,.1,.12),PBR(0x8a8a8a,.5)));glassFrame.position.set(-1.8,.05,0);s3.add(glassFrame);
const board=shadowAll(new THREE.Mesh(new THREE.BoxGeometry(2,2.4,.12),new THREE.MeshStandardMaterial({map:woodTex('#a8763e','#7a4a22'),roughness:.8})));board.position.set(1.8,1.25,0);s3.add(board);
// faint shadow for glass: a light grey patch on the ground
const gsh=new THREE.Mesh(new THREE.PlaneGeometry(2,2.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.07,depthWrite:false}));s3.add(gsh);
const cam3=new THREE.PerspectiveCamera(42,W/H,.1,500);
const shot3={d:8,scene:s3,camera:cam3,
 update(t){const d=V(.35,.8,-.6).normalize();B.sun.position.copy(d).multiplyScalar(40);B.sun.intensity=3;gsh.position.set(-1.8-d.x/d.y*1.25,.01,-d.z/d.y*1.25);gsh.scale.set(1,1,1.4);
  const a=-.15+t*.03;cam3.position.set(Math.sin(a)*8.5,3.4,Math.cos(a)*8.5);cam3.lookAt(0,.6,1.4)},
 labels(){const [x1,y1]=project(V(-1.8,2.9,0),cam3),[x2,y2]=project(V(1.8,2.9,0),cam3);label('কাচ · glass',x1,y1,{size:22});label('কাঠ · wood',x2,y2,{size:22})},
 caps:[[.4,8,'কাচ স্বচ্ছ — আলো ভেদ করে যায়, ছায়া প্রায় হয় না। কাঠ অস্বচ্ছ — আলো আটকায়, গাঢ় ছায়া হয়।','Glass is clear — light passes through, so there is almost no shadow. Wood is opaque — it blocks light and makes a dark shadow.']]};

return {title:{bn:'ছায়া',en:'Light and Shadows'},shots:[shot1,shot2,shot3],
 ayat:[{refs:['25:45'],heading:'১ · সূর্য ছায়ার পথ দেখায় · The sun guides the shadow'},{refs:['25:46'],heading:'২ · ছায়া ধীরে ধীরে ছোট হয় · The shadow shrinks slowly'}]};
}
