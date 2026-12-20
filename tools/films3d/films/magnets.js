import {THREE,PBR,V,TAU,lerp,smooth,seg,rng,shadowAll,label,project,woodTex,canvasTex,envMap,RoundedBoxGeometry,W,H} from '../core.js';

function studio(bg=0x2a2c3a){const s=new THREE.Scene();s.background=new THREE.Color(bg);s.environment=envMap();s.environmentIntensity=.55;
 s.add(new THREE.HemisphereLight(0xfff6ea,0x3a3a4a,.7));const L=new THREE.DirectionalLight(0xfff2e0,2.6);L.position.set(-3,9,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-7,right:7,top:7,bottom:-7});L.shadow.radius=4;L.shadow.bias=-.0004;s.add(L);
 const t=new THREE.Mesh(new THREE.BoxGeometry(24,.4,14),new THREE.MeshStandardMaterial({map:woodTex('#b08458','#7a5430'),roughness:.55}));t.position.y=-.2;t.receiveShadow=true;s.add(t);return s}
function labelTex(txt,bg){return canvasTex(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 86px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+4)})}
function barMagnet(len=3){const g=new THREE.Group();const h=len/2;
 const n=new THREE.Mesh(new RoundedBoxGeometry(h,.5,.8,3,.05),PBR(0xd8342c,.35,{metalness:.2}));n.position.x=h/2;g.add(n);
 const s=new THREE.Mesh(new RoundedBoxGeometry(h,.5,.8,3,.05),PBR(0x2f6fd8,.35,{metalness:.2}));s.position.x=-h/2;g.add(s);
 [[h*.75,'N',0xd8342c,'#d8342c'],[-h*.75,'S',0x2f6fd8,'#2f6fd8']].forEach(([x,l,c,bg])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),new THREE.MeshStandardMaterial({map:labelTex(l,bg),roughness:.5}));p.rotation.x=-Math.PI/2;p.position.set(x,.252,0);g.add(p)});
 shadowAll(g);g.position.y=.25;return g}
/* field of a bar magnet along x: two poles (+ at +a, − at −a) in the xz plane */
function field(x,z,a=1.2){const d1=V(x-a,0,z),d2=V(x+a,0,z);const r1=d1.length()**3+.05,r2=d2.length()**3+.05;return d1.multiplyScalar(1/r1).sub(d2.multiplyScalar(1/r2))}

export default function(){
/* ---- shot 1: iron filings reveal the field ---- */
const s1s=studio();const mag=barMagnet(3);s1s.add(mag);
const paper=new THREE.Mesh(new THREE.PlaneGeometry(11,6.5).rotateX(-Math.PI/2),PBR(0xf4efe4,.9));paper.position.y=.01;paper.receiveShadow=true;s1s.add(paper);
const N=2600,R=rng(5);const fil=new THREE.InstancedMesh(new THREE.BoxGeometry(.11,.018,.022),PBR(0x2a2a2e,.6,{metalness:.6}),N);fil.castShadow=true;s1s.add(fil);
const F=[];// trace field lines out of the N pole and lay filings along them
const inBox=(x,z)=>Math.abs(x)<5.3&&Math.abs(z)<3.1;const nearBar=(x,z)=>Math.abs(x)<1.62&&Math.abs(z)<.5;
for(const side of[1,-1])for(let li=0;li<44&&F.length<N;li++){const a=(li+.5)/44*TAU;let x=side*1.2+Math.cos(a)*.3,z=Math.sin(a)*.3;for(let st=0;st<220&&F.length<N;st++){let f=field(x,z);if(side<0)f.multiplyScalar(-1);const L=f.length();if(L<1e-6)break;f.multiplyScalar(.13/L);x+=f.x;z+=f.z;if(!inBox(x,z))break;if(nearBar(x,z))continue;if(st%2===0){const ff=field(x,z);F.push({x:x+(R()-.5)*.05,z:z+(R()-.5)*.05,ang:Math.atan2(-ff.z,ff.x),r0:R()*TAU,sx:(R()-.5)*10.6,sz:(R()-.5)*6.2,k:R()})}}}
while(F.length<N){let x,z;do{x=(R()-.5)*10.6;z=(R()-.5)*6.2}while(nearBar(x,z));const ff=field(x,z);F.push({x,z,ang:Math.atan2(-ff.z,ff.x),r0:R()*TAU,sx:x,sz:z,k:R()})}
const dummy=new THREE.Object3D();
function filings(k){F.forEach((f,i)=>{const kk=smooth(seg(k,f.k*.4,f.k*.4+.6));const ang=lerp(f.r0,f.ang+Math.round((f.r0-f.ang)/Math.PI)*Math.PI,kk);
  dummy.position.set(lerp(f.sx,f.x,kk),.03,lerp(f.sz,f.z,kk));dummy.rotation.set(0,ang,0);dummy.updateMatrix();fil.setMatrixAt(i,dummy.matrix)});fil.instanceMatrix.needsUpdate=true}
const cam1=new THREE.PerspectiveCamera(40,W/H,.1,100);
const s1={d:15,scene:s1s,camera:cam1,update(t){filings(seg(t,5,10.5));cam1.position.set(Math.sin(t*.03)*2,8.6-t*.08,6.2);cam1.lookAt(0,0,.3)},
 caps:[[3.3,7.4,'চুম্বকের দুই মাথা — উত্তর মেরু (N) আর দক্ষিণ মেরু (S)।','A magnet has two ends — a north pole (N) and a south pole (S).'],
       [7.6,15,'চারপাশে লোহার গুঁড়া ছিটালে চুম্বকের অদৃশ্য বলরেখা দেখা যায়!','Sprinkle iron filings around it and the magnet\'s invisible field lines appear!']]};

/* ---- shot 2: attract and repel ---- */
const s2s=studio(0x2c2a3a);const m1=barMagnet(2.6),m2=barMagnet(2.6);s2s.add(m1,m2);
const cam2=new THREE.PerspectiveCamera(40,W/H,.1,100);
const s2={d:11,scene:s2s,camera:cam2,update(t){m1.position.x=-2.2;// left magnet: N faces right
  if(t<5.5){const k=seg(t,1.4,2.4);m2.rotation.y=0;m2.position.x=lerp(3.8,.4,k*k);m2.position.z=0}
  else{m2.rotation.y=Math.PI;const a=smooth(seg(t,5.6,6.6)),b=smooth(seg(t,6.7,7.6));m2.position.x=lerp(4,1.25,a)+b*2.4;m2.position.z=Math.sin(b*Math.PI)*.25}
  cam2.position.set(0,4.6,6.4);cam2.lookAt(0,.2,0)},
 labels(t){const a=t<5.5?['আকর্ষণ! N ও S কাছে টানে','Attract! N and S pull together']:['বিকর্ষণ! N আর N দূরে ঠেলে','Repel! N and N push apart'];if(t>2.5&&t<5.4||t>6.8)label(`${a[0]} · ${a[1]}`,W/2,120,{size:26,col:'#ffe48a'})},
 caps:[[.4,5.4,'বিপরীত মেরু একে অপরকে টানে — খট করে জোড়া লাগে।','Opposite poles pull each other — they snap together.'],
       [5.6,11,'একই মেরু মুখোমুখি হলে একে অপরকে ঠেলে সরিয়ে দেয়।','Like poles facing each other push apart.']]};

/* ---- shot 3: what does a magnet pick up? ---- */
const s3s=studio(0x2a3036);const hm=barMagnet(2.4);hm.rotation.z=Math.PI/2;s3s.add(hm);
const things=[];
function nail(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1,10),PBR(0x8a8e94,.3,{metalness:1}));b.rotation.z=Math.PI/2;g.add(b);const h=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.04,16),PBR(0x8a8e94,.3,{metalness:1}));h.rotation.z=Math.PI/2;h.position.x=.5;g.add(h);return shadowAll(g)}
function clip(){const c=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,6,24),PBR(0xc8ccd2,.25,{metalness:1}));c.scale.set(1.6,1,1);c.rotation.x=Math.PI/2;return shadowAll(c)}
const items=[{o:nail(),x:-3.2,iron:true,lab:'লোহার পেরেক · iron nail'},{o:clip(),x:-1.6,iron:true,lab:'কাগজের ক্লিপ · paper clip'},{o:shadowAll(new THREE.Mesh(new RoundedBoxGeometry(.6,.3,.4,2,.04),new THREE.MeshStandardMaterial({map:woodTex(),roughness:.7}))),x:0,iron:false,lab:'কাঠ · wood'},
 {o:shadowAll(new THREE.Mesh(new THREE.SphereGeometry(.24,24,16),PBR(0x2fae6a,.3))),x:1.6,iron:false,lab:'প্লাস্টিক · plastic'},{o:shadowAll(new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.6,24),PBR(0xd8dce2,.2,{metalness:1}))),x:3.2,iron:false,lab:'অ্যালুমিনিয়াম · aluminium'}];
items.forEach(it=>{const y=it.o.geometry?.parameters?.height||.15;it.o.position.set(it.x,.16,0);s3s.add(it.o)});
const cam3=new THREE.PerspectiveCamera(40,W/H,.1,100);
const s3={d:11,scene:s3s,camera:cam3,update(t){const hx=lerp(-3.8,3.8,seg(t,.8,9.2));hm.position.set(hx,1.75+Math.sin(t*2)*.03,0);
  items.forEach(it=>{if(it.iron){const ta=.8+(it.x-.5+3.8)/7.6*8.4;const k=smooth(seg(t,ta,ta+.35));it.o.position.set(lerp(it.x,hx+(it.x<-2?0:.18),k),lerp(.16,it.x<-2?.5:.32,k),0);it.o.rotation.set(0,0,Math.PI/2*k)}else{it.o.position.set(it.x,.16,0)}});
  cam3.position.set(0,3.4,7.6);cam3.lookAt(0,.8,0)},
 labels(){items.forEach((it,i)=>{const [x,y]=project(V(it.x,-.05,.6),cam3);label(it.lab,x,y+(i%2)*26,{size:18,col:it.iron?'#ffe48a':'#ffffff'})})},
 caps:[[.4,5.8,'চুম্বক লোহা আর ইস্পাতকে টানে — পেরেক আর ক্লিপ লাফিয়ে উঠে লেগে যায়।','A magnet pulls iron and steel — the nail and the clip jump up and stick.'],
       [6,11,'কাঠ, প্লাস্টিক আর অ্যালুমিনিয়ামকে চুম্বক টানে না।','It does not pull wood, plastic or aluminium.']]};

/* ---- shot 4: the compass ---- */
const s4s=studio(0x262838);const comp=new THREE.Group();{const base=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.7,.3,64),PBR(0xb08a3a,.3,{metalness:.8}));comp.add(base);
 const face=new THREE.Mesh(new THREE.CircleGeometry(1.45,64).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:canvasTex(512,512,(x,w)=>{x.fillStyle='#fbf3df';x.fillRect(0,0,w,w);x.strokeStyle='#1d1a4a';x.lineWidth=3;for(let i=0;i<72;i++){const a=i/72*TAU,r1=w*.47,r2=i%9===0?w*.40:w*.44;x.beginPath();x.moveTo(w/2+Math.sin(a)*r1,w/2-Math.cos(a)*r1);x.lineTo(w/2+Math.sin(a)*r2,w/2-Math.cos(a)*r2);x.stroke()}x.fillStyle='#1d1a4a';x.font='bold 56px sans-serif';x.textAlign='center';x.textBaseline='middle';[['N',0],['E',1],['S',2],['W',3]].forEach(([l,k])=>{const a=k*Math.PI/2;x.fillStyle=l==='N'?'#c8202a':'#1d1a4a';x.fillText(l,w/2+Math.sin(a)*w*.32,w/2-Math.cos(a)*w*.32)})}),roughness:.6}));face.position.y=.16;comp.add(face);
 const glass=new THREE.Mesh(new THREE.CylinderGeometry(1.48,1.48,.05,64),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.12,roughness:0}));glass.position.y=.32;comp.add(glass)}
const needle=new THREE.Group();{const sh=new THREE.Shape();sh.moveTo(0,1.15);sh.lineTo(.12,0);sh.lineTo(0,-1.15);sh.lineTo(-.12,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false});g.rotateX(-Math.PI/2);
 const n=new THREE.Mesh(g,PBR(0xc8202a,.4));needle.add(n);const half=new THREE.Mesh(new THREE.ExtrudeGeometry((()=>{const q=new THREE.Shape();q.moveTo(.12,0);q.lineTo(0,-1.15);q.lineTo(-.12,0);q.closePath();return q})(),{depth:.045,bevelEnabled:false}).rotateX(-Math.PI/2),PBR(0xe8e8ee,.4));half.position.y=.002;needle.add(half);const pin=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.08,16),PBR(0xd8b04a,.3,{metalness:1}));needle.add(pin);needle.position.y=.2}
comp.add(needle);shadowAll(comp);comp.position.y=.18;s4s.add(comp);
const cam4=new THREE.PerspectiveCamera(40,W/H,.1,100);
const s4={d:9,scene:s4s,camera:cam4,update(t){comp.rotation.y=1.4*(smooth(seg(t,.3,2.2))-smooth(seg(t,5,7)));const target=-comp.rotation.y;needle.rotation.y=target+1.6*Math.exp(-1.1*t)*Math.cos(3.2*t);cam4.position.set(0,5.2,3.6);cam4.lookAt(0,.1,0)},
 caps:[[.4,4.8,'কম্পাসের কাঁটাও একটা ছোট্ট চুম্বক — পৃথিবী নিজেই এক বিশাল চুম্বক!','A compass needle is a tiny magnet — and the Earth itself is a giant magnet!'],
       [5,9,'তাই কাঁটা সবসময় উত্তর দেখায়। দিক চিনে কিবলাও খুঁজে পাওয়া যায়।','So the needle always points north. Knowing directions helps find the qibla too.']]};

return {title:{bn:'চুম্বক',en:'Magnets'},shots:[s1,s2,s3,s4],
 ayat:[{refs:['57:25'],heading:'১ · লোহা — প্রচণ্ড শক্তি ও মানুষের উপকার · Iron, of great strength'},{refs:['34:10'],heading:'২ · দাউদ (আ.)-এর হাতে নরম লোহা · Iron made soft for Prophet Dawud'}]};
}
