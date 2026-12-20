import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,woodTex,canvasTex,envMap,child,RoundedBoxGeometry,W,H} from '../core.js';
import {field,palm,roundTree,cloud,sunDisc} from '../props.js';

const SPEC=['#ff2a2a','#ff8a1a','#ffe01a','#2ad84a','#1a8aff','#3a3aff','#9a3aff'];
const NAMES=[['লাল','red'],['কমলা','orange'],['হলুদ','yellow'],['সবুজ','green'],['নীল','blue'],['আসমানি','indigo'],['বেগুনি','violet']];
const glowMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function beam(a,b,w,mat){const d=b.clone().sub(a);const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.scale.set(d.length(),w,1);m.rotation.z=Math.atan2(d.y,d.x);return m}

export default function(){
/* ---- prism in a dark room ---- */
const s=new THREE.Scene();s.background=new THREE.Color(0x0e0d18);s.environment=envMap();s.environmentIntensity=.25;s.add(new THREE.HemisphereLight(0x8a86b8,0x1a1820,.25));
const wall=new THREE.Mesh(new THREE.PlaneGeometry(10,6),PBR(0xe8e4dc,.95));wall.position.set(6.2,1.2,0);wall.rotation.y=-Math.PI/2;s.add(wall);
const table=new THREE.Mesh(new THREE.BoxGeometry(16,.3,6),new THREE.MeshStandardMaterial({map:woodTex('#6a4a2e','#4a2e1a'),roughness:.6}));table.position.y=-1.15;s.add(table);
const prism=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1.6,3),new THREE.MeshPhysicalMaterial({color:0xeaf6ff,roughness:.02,metalness:0,transparent:true,opacity:.35,clearcoat:1,envMapIntensity:2}));prism.rotation.x=Math.PI/2;prism.rotation.y=Math.PI/2;prism.position.set(0,-.25,0);s.add(prism);
const pe=new THREE.LineSegments(new THREE.EdgesGeometry(prism.geometry),new THREE.LineBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.7}));pe.rotation.copy(prism.rotation);pe.position.copy(prism.position);s.add(pe);
const white=beam(V(-7,1.6,0),V(-.35,-.15,0),.14,glowMat(0xffffff));s.add(white);
const fan=new THREE.Group();SPEC.forEach((c,i)=>{const end=V(6.15,-1.2+(6-i)*.42,0);const b=beam(V(.3,-.3,0),end,.13,glowMat(c));fan.add(b)});s.add(fan);
const spot=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.9),new THREE.MeshBasicMaterial({map:canvasTex(256,32,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);SPEC.slice().reverse().forEach((c,i)=>g.addColorStop(i/6,c));x.fillStyle=g;x.fillRect(0,0,w,h)}),transparent:true,opacity:.95}));spot.position.set(6.17,.06,0);spot.rotation.y=-Math.PI/2;spot.rotation.z=Math.PI/2;s.add(spot);
const winGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshBasicMaterial({color:0xfff6e0}));winGlow.position.set(-7.4,1.7,0);winGlow.rotation.y=Math.PI/2;s.add(winGlow);
const cam=new THREE.PerspectiveCamera(42,W/H,.1,100);
const s1={d:14,scene:s,camera:cam,update(t){const k=smooth(seg(t,3.6,5.2));white.material.opacity=.9*smooth(seg(t,1.6,3.2));
  fan.children.forEach(b=>b.material.opacity=.85*k);spot.material.opacity=k;cam.position.set(-1.5+Math.sin(t*.05)*1.2,1.8,9.4);cam.lookAt(.6,.1,0)},
 labels(t){if(t>6)NAMES.forEach(([b,e],i)=>{if(i%2)return;const [x,y]=project(V(6.1,-1.2+(6-i)*.42,.2),cam);label(`${b} · ${e}`,x-70,y,{size:17,col:SPEC[i],bg:'rgba(10,8,30,.75)',alpha:Math.min(1,t-6)})})},
 caps:[[3.3,7.4,'জানালা দিয়ে আসা সাদা আলো কাচের প্রিজমে পড়ল…','White light from the window falls on a glass prism…'],
       [7.6,14,'…আর ভাগ হয়ে গেল সাত রঙে! সাদা আলো আসলে সব রঙের মিশেল।','…and splits into seven colours! White light is really a mix of all colours.']]};

/* ---- rainbow after rain ---- */
const F=field({top:'#6a8aa8',bottom:'#d8e4ec',fog:0xc8d6e0});const r=F.scene;F.sun.position.set(-10,14,30);F.sun.intensity=2.6;
const rbT=canvasTex(8,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');SPEC.forEach((c,i)=>g.addColorStop(.18+i*.1,c));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const rb=new THREE.Mesh(new THREE.RingGeometry(44,52,128,1,0,Math.PI),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{map:{value:rbT},op:{value:0}},
 vertexShader:'varying vec2 vUv;varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D map;uniform float op;varying vec3 vP;void main(){float r=(length(vP.xy)-44.)/8.;vec4 c=texture2D(map,vec2(.5,r));gl_FragColor=vec4(c.rgb*c.a*op*.8,1.);}'}));
rb.position.set(0,-8,-90);r.add(rb);
[[-12,-14,6,2],[10,-18,7,4],[-22,-28,6,6],[22,-26,6,8]].forEach(([x,z,h,sd])=>{const p=palm(h,sd);p.position.set(x,0,z);r.add(p)});[[-4,-30,11],[14,-40,12]].forEach(([x,z,sd])=>{const t=roundTree(2.2,2.6,sd);t.position.set(x,0,z);r.add(t)});
[[-40,30,-110,3],[30,34,-120,5]].forEach(([x,y,z,sd])=>{const c=cloud(sd,4);c.position.set(x,y,z);c.traverse(o=>{if(o.isMesh)o.material=PBR(0x9aa4b0,1)});r.add(c)});
const kid=child();kid.position.set(0,0,4);kid.rotation.y=Math.PI/2;r.add(kid);
const drops=new THREE.Group();const dr=rng(9);for(let i=0;i<260;i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.5,4),new THREE.MeshBasicMaterial({color:0xcfe0f0,transparent:true,opacity:.5}));d.userData={x:(dr()-.5)*40,z:-5-dr()*40,ph:dr()};drops.add(d)}r.add(drops);
const rcam=new THREE.PerspectiveCamera(50,W/H,.1,600);
const s2={d:11,scene:r,camera:rcam,update(t){rb.material.uniforms.op.value=smooth(seg(t,2,5));drops.children.forEach(d=>{const u=d.userData;const y=14-((t*14+u.ph*14)%14);d.position.set(u.x,y,u.z);d.visible=t<5.5});
  F.sky.userData.set(new THREE.Color(0x6a8aa8).lerp(new THREE.Color(0x4a9ae0),seg(t,3,7)).getStyle(),'#dde8f0');rcam.position.set(0,2.6,11);rcam.lookAt(0,9,-40)},
 caps:[[.4,5.6,'বৃষ্টির পর সূর্য পেছনে রেখে আকাশে তাকাও…','After the rain, stand with the Sun behind you and look at the sky…'],
       [5.8,11,'…রংধনু! প্রতিটা বৃষ্টির ফোঁটা ছোট্ট প্রিজমের মতো সূর্যের আলো ভাগ করে।','…a rainbow! Every raindrop splits sunlight like a tiny prism.']]};

/* ---- why an apple is red ---- */
const f=new THREE.Scene();f.background=new THREE.Color(0x2c2a34);f.environment=envMap();f.environmentIntensity=.6;f.add(new THREE.HemisphereLight(0xffffff,0x444455,.8));const fl=new THREE.DirectionalLight(0xfff6ea,2.4);fl.position.set(-4,8,5);fl.castShadow=true;fl.shadow.mapSize.set(2048,2048);Object.assign(fl.shadow.camera,{left:-5,right:5,top:5,bottom:-5});fl.shadow.radius=4;f.add(fl);
const tb=new THREE.Mesh(new THREE.BoxGeometry(14,.3,7),new THREE.MeshStandardMaterial({map:woodTex('#c49a6a','#8a6040'),roughness:.55}));tb.position.y=-.15;tb.receiveShadow=true;f.add(tb);
const plate=shadowAll(new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.3,.12,48),PBR(0xf4f2ee,.3)));plate.position.y=.06;f.add(plate);
const apple=new THREE.Group();{const b=new THREE.Mesh(new THREE.SphereGeometry(.55,40,30),PBR(0xc41c24,.32));b.scale.y=.9;apple.add(b);const st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.3,8),PBR(0x5a3a1a,.8));st.position.y=.55;apple.add(st);shadowAll(apple)}apple.position.set(-.9,.6,.2);f.add(apple);
const banana=shadowAll(new THREE.Mesh(new THREE.TorusGeometry(1,.17,16,40,Math.PI*.7),PBR(0xf2d040,.45)));banana.rotation.set(Math.PI/2,0,.6);banana.position.set(.9,.3,-.4);f.add(banana);
const orange=shadowAll(new THREE.Mesh(new THREE.SphereGeometry(.45,32,24),PBR(0xf08a20,.6)));orange.position.set(.7,.55,.9);f.add(orange);
const grapes=new THREE.Group();const gr=rng(3);for(let i=0;i<14;i++){const g=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),PBR(0x5a2a6a,.25));g.position.set((gr()-.5)*.5,.2+(i/14)*.4*(gr()+.5),(gr()-.5)*.5);grapes.add(g)}shadowAll(grapes);grapes.position.set(-.3,.1,-1.2);f.add(grapes);
const guava=shadowAll(new THREE.Mesh(new THREE.SphereGeometry(.4,32,24),PBR(0x8ac040,.5)));guava.scale.set(1,1.15,1);guava.position.set(-1.9,.5,-.6);f.add(guava);
const inW=beam(V(-5,4,0),V(-1.3,.9,0),.08,glowMat(0xffffff));const outR=beam(V(-1.3,.9,0),V(-.2,3.4,0),.08,glowMat(0xff2a2a));inW.position.z=.2;outR.position.z=.2;f.add(inW,outR);
const fcam=new THREE.PerspectiveCamera(38,W/H,.1,100);
const s3={d:11,scene:f,camera:fcam,update(t){inW.material.opacity=.85*smooth(seg(t,1,2));outR.material.opacity=.85*smooth(seg(t,2.2,3.2));fcam.position.set(Math.sin(t*.05)*1.5,3.4,6.8);fcam.lookAt(0,.6,0)},
 labels(t){if(t>2.6){const [x,y]=project(V(-.2,3.5,0),fcam);label('লাল আলো ফেরত আসে · red light bounces back',x,y-10,{size:19,col:'#ff8a8a',alpha:Math.min(1,t-2.6)})}},
 caps:[[.4,6,'আপেল লাল দেখায় কারণ এটা আলোর শুধু লাল অংশ ফেরত পাঠায়, বাকি রং শুষে নেয়।','An apple looks red because it sends back only the red part of light and soaks up the rest.'],
       [6.2,11,'কলা হলুদ, আঙুর বেগুনি, পেয়ারা সবুজ — প্রতিটা ফল নিজের রং ফেরত দেয়।','A banana is yellow, grapes purple, a guava green — each fruit sends back its own colour.']]};

/* ---- mountains with streaks of colour ---- */
const M=field({top:'#5aa0e0',bottom:'#e8f0f6',fog:0xd8e4ee});const m=M.scene;M.sun.position.set(20,30,25);M.sun.intensity=2.8;
// layered rocky hills: a height field coloured in bands (white, red, black) like real rock strata
const BANDS=[0xf0ece4,0xc4553c,0x2e2a2c,0xe2d2b8,0xa8402e,0xf4f2ec,0x3a3436,0xcc6a48].map(c=>new THREE.Color(c));
function hills(){const g=new THREE.PlaneGeometry(260,120,220,110).rotateX(-Math.PI/2);const p=g.attributes.position;const col=new Float32Array(p.count*3);const R=rng(11);
 const n2=(x,z)=>Math.sin(x*.045)*Math.cos(z*.06)+.5*Math.sin(x*.11+z*.07)+.25*Math.sin(x*.27-z*.19)+.12*Math.sin(x*.61+z*.53);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const back=Math.max(0,(-z-10)/60);let h=Math.max(0,(n2(x,z)+1.1))*16*back*back+back*6;const cliff=Math.pow(Math.max(0,Math.sin(x*.05+1.3)),3)*14*back;h+=cliff;p.setY(i,h);
  const band=Math.floor((h+Math.sin(x*.2)*.5+n2(x*1.5,z)*.4)/1.3);const c=h<1.4?new THREE.Color(0x7a9a50).lerp(new THREE.Color(0xc8b48a),Math.min(1,h/1.4)):BANDS[((band%BANDS.length)+BANDS.length)%BANDS.length].clone();const v=.86+R()*.14;c.multiplyScalar(v);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));m.receiveShadow=true;m.castShadow=true;return m}
const hl=hills();hl.position.z=-40;m.add(hl);M.ground.position.y=-.05;
const mcam=new THREE.PerspectiveCamera(44,W/H,.1,800);
const s4={d:9,scene:m,camera:mcam,update(t){M.sun.position.set(40,35,30);mcam.position.set(-14+t*1.2,4.5,8);mcam.lookAt(-6+t*1.2,12,-70)},
 caps:[[.4,9,'পাহাড়েও সাদা, লাল আর কালো রঙের স্তর — আল্লাহর সৃষ্টিতে রঙের মেলা!','Even mountains have streaks of white, red and black — a festival of colour in Allah\'s creation!']]};

return {title:{bn:'রঙের ভুবন',en:'A World of Colours'},shots:[s1,s2,s3,s4],
 ayat:[{refs:['35:27'],heading:'নানা রঙের ফল আর পাহাড় · Fruits and mountains of many colours'}]};
}
