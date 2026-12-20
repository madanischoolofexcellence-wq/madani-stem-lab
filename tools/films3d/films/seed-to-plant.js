import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,canvasTex,skyDome,sunRig,envMap,grassTex,W,H} from '../core.js';
import {leafTex,palm,roundTree,cloud,sunDisc} from '../props.js';

export default function(){
const s=new THREE.Scene();const sky=skyDome('#5aa8e8','#e6f2fa');s.add(sky);s.fog=new THREE.Fog(0xdcecf8,30,120);s.environment=envMap();s.environmentIntensity=.3;
const rig=sunRig(s,{pos:V(8,14,10),i:2.6,box:10});
// soil cut-away "root viewer": the front face is like glass so we can see inside
const R=rng(3);
const soilFace=canvasTex(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a3c26');g.addColorStop(.35,'#6b4a30');g.addColorStop(.7,'#7a5a3e');g.addColorStop(1,'#8a6e52');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){x.fillStyle=['#4a3020','#7d5a3e','#3e2a1c','#9a7a5a'][(R()*4)|0];x.globalAlpha=.35+R()*.4;const s=1+R()*2.5;x.fillRect(R()*w,R()*h,s,s)}x.globalAlpha=1;
 for(let i=0;i<40;i++){const r=4+R()*12,cx=R()*w,cy=h*.2+R()*h*.8;const gg=x.createRadialGradient(cx-r*.3,cy-r*.3,1,cx,cy,r);gg.addColorStop(0,'#c8c0b4');gg.addColorStop(1,'#7a726a');x.fillStyle=gg;x.beginPath();x.ellipse(cx,cy,r,r*.7,R()*3,0,TAU);x.fill()}});
const SW=9,SH=4.2;
const face=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshStandardMaterial({map:soilFace,roughness:1}));face.position.set(0,-SH/2,0);s.add(face);
const block=new THREE.Mesh(new THREE.BoxGeometry(SW,SH,6),new THREE.MeshStandardMaterial({color:0x5a3c26,roughness:1}));block.position.set(0,-SH/2-.03,-3.01);s.add(block);
const top=new THREE.Mesh(new THREE.PlaneGeometry(SW,6).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:(()=>{const t=grassTex();t.repeat.set(2,1.4);return t})(),roughness:.95}));top.position.set(0,0,-3);top.receiveShadow=true;s.add(top);
const field=new THREE.Mesh(new THREE.PlaneGeometry(200,200).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:grassTex(),roughness:.95}));field.position.set(0,-.01,-106);field.receiveShadow=true;s.add(field);
const glass=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.08,envMapIntensity:1.5}));glass.position.set(0,-SH/2,.35);s.add(glass);
const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(SW,SH)),new THREE.LineBasicMaterial({color:0xbfd8e4}));frame.position.copy(glass.position);s.add(frame);
[[-10,-14,6,2],[12,-20,7,4]].forEach(([x,z,h,sd])=>{const p=palm(h,sd);p.position.set(x,0,z);s.add(p)});const tr=roundTree(2,2.4,7);tr.position.set(-4,0,-22);s.add(tr);
[[-30,22,-80,1],[30,26,-90,2]].forEach(([x,y,z,sd])=>{const c=cloud(sd,3);c.position.set(x,y,z);s.add(c)});
// wet patch spreading down
const wet=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(20,10,5,.55)');g.addColorStop(1,'rgba(20,10,5,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false}));wet.position.set(0,-.6,.03);s.add(wet);
// seed
const SY=-1.25;const seedG=new THREE.Group();const coatM=PBR(0x8a5a2e,.45);const half=sd=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.22,24,16,0,TAU,0,Math.PI/2),coatM);m.scale.set(1.5,1,.9);m.rotation.z=sd>0?0:Math.PI;return m};
const h1=half(1),h2=half(-1);seedG.add(h1,h2);seedG.position.set(0,SY,.12);s.add(seedG);
// root system (tubes that grow along their path)
const rootM=PBR(0xf0e6cc,.6);
function tube(pts,r,mat){const c=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(c,64,r,8,false);const m=new THREE.Mesh(g,mat);m.userData.n=g.index.count;g.setDrawRange(0,0);s.add(m);return m}
const grow=(m,k)=>m.geometry.setDrawRange(0,Math.floor(m.userData.n*Math.max(0,Math.min(1,k))/6)*6);
const main=tube([V(0,SY-.1,.12),V(.05,SY-.7,.12),V(-.1,SY-1.4,.12),V(.08,SY-2.1,.12),V(0,SY-2.8,.12)],.045,rootM);
const side=[];for(let i=0;i<9;i++){const y=SY-.6-i*.24,sd=i%2?1:-1,l=.6+R()*.7;side.push({m:tube([V(0,y,.12),V(sd*l*.4,y-.12,.12),V(sd*l*.8,y-.35-R()*.2,.12),V(sd*l,y-.55-R()*.3,.12)],.02,rootM),t0:4+i*.45})}
const stemM=PBR(0x7ab04a,.6);
const stem=tube([V(0,SY+.1,.12),V(-.15,SY+.6,.12),V(.05,-.2,.12),V(0,.4,.12),V(0,1.0,.12),V(.02,1.8,.12),V(0,2.6,.12)],.06,stemM);
const lt=leafTex();const leafM=new THREE.MeshStandardMaterial({map:lt,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.7});
function leaf(y,ang,size){const geo=new THREE.PlaneGeometry(.5,1,1,6);const p=geo.attributes.position;for(let k=0;k<p.count;k++){const yy=p.getY(k)+.5;p.setY(k,yy);p.setZ(k,-yy*yy*.25)}geo.computeVertexNormals();const m=new THREE.Mesh(geo,leafM);const g=new THREE.Group();g.add(m);m.rotation.x=-1.0;g.position.set(0,y,.12);g.rotation.y=ang;g.scale.setScalar(.001);g.userData.size=size;shadowAll(g);s.add(g);return g}
const coty=[leaf(.42,Math.PI/2,.9),leaf(.42,-Math.PI/2,.9)];coty.forEach(c=>{c.children[0].material=PBR(0x9ac45a,.6,{side:THREE.DoubleSide});c.children[0].geometry=new THREE.SphereGeometry(.35,16,10);c.children[0].scale.set(1,.25,.55);c.children[0].position.set(0,.08,.26);c.children[0].rotation.x=-.35;c.children[0].rotation.x=0});
const leaves=[[.9,0,1.7],[1.3,Math.PI,1.8],[1.75,Math.PI/2,1.9],[2.15,-Math.PI/2,1.7],[2.5,.6,1.4]].map(([y,a,sz])=>leaf(y,a,sz));
// rain
const rain=new THREE.Group();for(let i=0;i<180;i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.35,4),new THREE.MeshBasicMaterial({color:0xcfe4f4,transparent:true,opacity:.6}));d.userData={x:(R()-.5)*14,z:-R()*6+.2,ph:R()};rain.add(d)}s.add(rain);
const sun=sunDisc();sun.scale.setScalar(16);s.add(sun);
const cam=new THREE.PerspectiveCamera(40,W/H,.1,1200);
function state(T){// T = global time across the three shots (0..36)
 const rainOn=T>3&&T<10;rain.children.forEach(d=>{const u=d.userData;d.visible=rainOn;d.position.set(u.x,7-((T*9+u.ph*7)%7),u.z)});
 const w=smooth(seg(T,4.5,12));wet.scale.set(2+w*5,.8+w*3.2,1);wet.position.y=-.4-w*1.4;wet.material.opacity=w;
 const sw=1+smooth(seg(T,7,11))*.25;seedG.scale.setScalar(sw);const split=smooth(seg(T,14,15.5));h1.rotation.z=split*.35;h2.rotation.z=Math.PI-split*.35;
 grow(main,seg(T,15,22));side.forEach(r=>grow(r.m,seg(T,r.t0+15-4,r.t0+15-1.5)));
 grow(stem,lerp(0,.43,smooth(seg(T,18,24)))+lerp(0,.57,smooth(seg(T,26,34))));
 const cy=lerp(SY+.2,.42,smooth(seg(T,18,24)));coty.forEach((c,i)=>{c.position.y=cy+(T>24?0:0);c.scale.setScalar(Math.max(.001,smooth(seg(T,23,25.5))*c.userData.size))});
 leaves.forEach((l,i)=>l.scale.setScalar(Math.max(.001,smooth(seg(T,27+i*1.3,29+i*1.3))*l.userData.size)));
 const day=T>24?(T-24)/12:0;const d=V(Math.cos(.6+day*1.8),.9-Math.abs(day-.5)*.4,.6).normalize();rig.sun.position.copy(d).multiplyScalar(30);sun.position.copy(d).multiplyScalar(200);
 sky.userData.set(T>3&&T<11?'#7a8aa0':'#5aa8e8',T>3&&T<11?'#c8d0d8':'#e6f2fa');rig.sun.intensity=T>3&&T<11?1.2:2.6}
const s1={d:13,scene:s,camera:cam,update(t){state(t);cam.position.set(0,.2,8.6);cam.lookAt(0,-1,0)},
 labels(t){if(t>3){const [x,y]=project(V(0,SY,.2),cam);label('বীজ · seed',x+80,y,{size:20,alpha:Math.min(1,t-3)})}},
 caps:[[3.3,7.6,'মাটির নিচে একটা বীজ ঘুমিয়ে আছে। বৃষ্টি এলো…','A seed sleeps under the soil. Here comes the rain…'],
       [7.8,13,'…পানি চুঁইয়ে নিচে নামে। পানি, বাতাস আর একটু গরম পেয়ে বীজ ফুলে ওঠে।','…water soaks down. With water, air and warmth, the seed swells.']]};
const s2={d:12,scene:s,camera:cam,update(t){state(13+t);cam.position.set(Math.sin(t*.05)*1.2,-.4,6.4-t*.05);cam.lookAt(0,-1.2,0)},
 caps:[[.4,5.6,'বীজ ফেটে যায়! আগে শিকড় বের হয়ে নিচে নামে — পানি খুঁজতে।','The seed splits open! First the root grows down — looking for water.'],
       [5.8,12,'তারপর কাণ্ড ওপরে ওঠে, মাটি ফুঁড়ে আলোর দিকে।','Then the shoot grows up, breaking through the soil towards the light.']]};
const s3={d:11,scene:s,camera:cam,update(t){state(25+t);cam.position.set(1.6+t*.05,1.4,6.2);cam.lookAt(0,1.0,0)},
 caps:[[.4,5.6,'পাতা গজায়। পাতা সূর্যের আলো, পানি আর বাতাস দিয়ে গাছের খাবার বানায়।','Leaves grow. They use sunlight, water and air to make the plant\'s food.'],
       [5.8,11,'ছোট্ট বীজ থেকে নতুন চারা — আল্লাহ মৃত মাটি থেকে জীবন বের করেন।','From a tiny seed, a new plant — Allah brings life out of the soil.']]};
return {title:{bn:'বীজ থেকে চারা',en:'From Seed to Plant'},shots:[s1,s2,s3],
 ayat:[{refs:['6:95'],heading:'১ · বীজ ফাটিয়ে চারা · The seed splits open'},{refs:['80:25','80:26','80:27'],heading:'২ · পানি, মাটি আর অঙ্কুর · Water, soil and the sprout'}]};
}
