/* ===== Cosmos, part 2: other galaxies, how big is it (one by one), light from the past ===== */
import * as THREE from 'three';
import {TAU,lerp,clamp,ease,playing,T,bnD,toon,ctex,rnd,glowSprite,makeSun,imgTex,atmo,addLabel,flyTo,portrait,V,blip,svg,IC,setCap,tray} from '../engine/engine.js';
import {addInfo,_B} from '../engine/info';
import earthUrl from '../assets/earth.webp';

const B=(bn,en)=>({bn,en});
const SPACE={hemi:.35,dir:false,top:'#0b0830',bot:'#020210',glow:.25,stars:true,bloom:.8,minD:2,maxD:1600};
const DOT=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
function pts(n,fill,size=1){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);fill(p,c,n);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
 return new THREE.Points(g,new THREE.PointsMaterial({size,map:DOT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}))}
const col=new THREE.Color();
/* galaxy builders — R is the galaxy's radius in scene units */
function spiral(R,n,{arms=2,hue=.6,bar=0,tilt=0}={}){const g=new THREE.Group();g.add(pts(n,(p,c)=>{for(let i=0;i<n;i++){let x,y,z;if(rnd()<.22){const r=Math.pow(rnd(),1.7)*R*.22;const a=rnd()*TAU,ph=Math.acos(rnd()*2-1);x=r*Math.sin(ph)*Math.cos(a)*(1+bar*1.8);z=r*Math.sin(ph)*Math.sin(a);y=r*Math.cos(ph)*.5;col.setHSL(.1,.7,.6+rnd()*.25)}
 else{const arm=Math.floor(rnd()*arms),d=R*(.15+Math.pow(rnd(),.8)*.85),a=arm*TAU/arms+Math.log(d/(R*.12))*2.1+(rnd()-.5)*.5;x=Math.cos(a)*d+(rnd()-.5)*R*.06;z=Math.sin(a)*d+(rnd()-.5)*R*.06;y=(rnd()-.5)*R*.03;col.setHSL(hue+(rnd()-.5)*.08,.6,.55+rnd()*.3)}
 p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;c[i*3]=col.r*.5;c[i*3+1]=col.g*.5;c[i*3+2]=col.b*.5}},R*.035));g.add(glowSprite('rgba(255,225,170,.8)',R*.7));g.rotation.x=tilt;return g}
function elliptical(R,n){const g=new THREE.Group();g.add(pts(n,(p,c)=>{for(let i=0;i<n;i++){const r=Math.pow(rnd(),2.2)*R,a=rnd()*TAU,ph=Math.acos(rnd()*2-1);p[i*3]=r*Math.sin(ph)*Math.cos(a);p[i*3+1]=r*Math.cos(ph)*.75;p[i*3+2]=r*Math.sin(ph)*Math.sin(a)*.9;col.setHSL(.07+rnd()*.04,.7,.55+rnd()*.2);c[i*3]=col.r*.45;c[i*3+1]=col.g*.45;c[i*3+2]=col.b*.45}},R*.04));g.add(glowSprite('rgba(255,200,140,.9)',R*1.1));return g}
function irregular(R,n){const g=new THREE.Group();const cl=[...Array(7)].map(()=>V((rnd()-.5)*R*1.2,(rnd()-.5)*R*.3,(rnd()-.5)*R*.8));g.add(pts(n,(p,c)=>{for(let i=0;i<n;i++){const k=cl[i%cl.length],r=Math.pow(rnd(),1.4)*R*.45,a=rnd()*TAU,ph=Math.acos(rnd()*2-1);p[i*3]=k.x+r*Math.sin(ph)*Math.cos(a);p[i*3+1]=k.y+r*Math.cos(ph)*.4;p[i*3+2]=k.z+r*Math.sin(ph)*Math.sin(a);col.setHSL(rnd()<.25?.92:.6,.6,.6+rnd()*.25);c[i*3]=col.r*.5;c[i*3+1]=col.g*.5;c[i*3+2]=col.b*.5}},R*.05));return g}
const ICN=(c,p)=>`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="12" fill="${c}"/>${p}</svg>`;
const LIC={gal:ICN('#2a2660','<ellipse cx="18" cy="20" rx="9" ry="4" fill="#bcd8ff"/><ellipse cx="32" cy="30" rx="7" ry="5" fill="#ffc08a"/><circle cx="34" cy="14" r="3" fill="#fff"/>'),
 size:ICN('#5a3aa8','<circle cx="12" cy="30" r="3" fill="#fff"/><circle cx="21" cy="28" r="5" fill="#7fd0ff"/><circle cx="34" cy="24" r="10" fill="#ffc531"/>'),
 light:ICN('#0b0a2a','<circle cx="36" cy="14" r="5" fill="#fff3c4"/><path d="M33 17L12 34" stroke="#ffe14a" stroke-width="3" stroke-dasharray="4 3"/><circle cx="11" cy="35" r="5" fill="#2f8fe8"/>')};

/* ---------- CG: galaxies ---------- */
// 1 scene unit = 2,000 light-years, so sizes are to scale with each other (distances between them are not).
const GG=new THREE.Group();
const GX=[
 {k:'g_lmc',nm:B('বৃহৎ ম্যাজেলানিক মেঘ','Large Magellanic Cloud'),R:8,make:()=>irregular(8,5000),x:-150},
 {k:'g_tri',nm:B('ট্রায়াঙ্গুলাম ছায়াপথ','Triangulum Galaxy'),R:15,make:()=>spiral(15,9000,{arms:2,hue:.62,tilt:.5}),x:-115},
 {k:'milkyway',nm:B('আমাদের মিল্কিওয়ে','Our Milky Way'),R:25,make:()=>spiral(25,16000,{arms:4,hue:.6,bar:.6,tilt:.35}),x:-60},
 {k:'g_andromeda',nm:B('অ্যান্ড্রোমিডা','Andromeda'),R:55,make:()=>spiral(55,26000,{arms:2,hue:.6,tilt:1.15}),x:40},
 {k:'g_m87',nm:B('এম৮৭ (ডিম্বাকার)','M87 (elliptical)'),R:30,make:()=>elliptical(30,14000),x:150}];
const gObjs=GX.map(o=>{const g=o.make();g.position.set(o.x,0,0);g.traverse(m=>m.userData.key=o.k);GG.add(g);const a=new THREE.Object3D();a.position.set(o.x,-o.R*.55-4,0);GG.add(a);o.L=addLabel(a,o.nm,'',0,GG);return g});
const ic=elliptical(300,30000);ic.position.set(520,0,-120);ic.visible=false;ic.traverse(m=>m.userData.key='g_ic1101');GG.add(ic);
const icA=new THREE.Object3D();icA.position.set(520,-200,-120);GG.add(icA);const icL=addLabel(icA,B('আইসি ১১০১ — জানা সবচেয়ে বড়গুলোর একটি','IC 1101 — one of the biggest known'),'big',0,GG);icL.show=false;
// far-away background galaxies: tiny smudges in every direction
const farG=pts(2600,(p,c,n)=>{for(let i=0;i<n;i++){const d=700+rnd()*500,a=rnd()*TAU,ph=Math.acos(rnd()*2-1);p[i*3]=d*Math.sin(ph)*Math.cos(a);p[i*3+1]=d*Math.cos(ph);p[i*3+2]=d*Math.sin(ph)*Math.sin(a);col.setHSL(rnd()<.5?.08:.6,.5,.65);c[i*3]=col.r*.6;c[i*3+1]=col.g*.6;c[i*3+2]=col.b*.6}},7);GG.add(farG);
let ggSpin=.05;
const CG={id:'galaxies',g:GG,icon:LIC.gal,t:B('অসংখ্য ছায়াপথ','So Many Galaxies'),env:SPACE,
 home:()=>flyTo(portrait()?V(0,140,420):V(0,90,260),V(0,0,0),2.4),
 enter:()=>{ic.visible=false;icL.show=false},
 infoTap:r=>{const h=r.intersectObject(GG,true).find(h=>h.object.userData.key&&h.object.visible&&h.object!==farG);return h?h.object.userData.key:null},
 steps:[
  {t:B('আমাদের মিল্কিওয়ে একাই নয়! মহাবিশ্বে শত শত বিলিয়ন ছায়াপথ আছে — বিজ্ঞানীদের হিসাবে হয়তো ২ ট্রিলিয়নও। পেছনের প্রতিটা ঝাপসা বিন্দু একেকটা ছায়াপথ!','Our Milky Way is not alone! The universe has hundreds of billions of galaxies — scientists think maybe even 2 trillion. Every faint smudge in the back is a whole galaxy!'),go:()=>{ic.visible=false;icL.show=false;flyTo(portrait()?V(0,260,700):V(0,180,520),V(0,0,0),2.6)}},
  {t:B('ছায়াপথের নানা আকার: সর্পিল (ঘূর্ণির মতো বাহু), ডিম্বাকার (ডিমের মতো গোল, পুরোনো লালচে তারা) আর অনিয়মিত (নির্দিষ্ট আকার নেই)।','Galaxies come in different shapes: spiral (curly arms), elliptical (egg-shaped, full of old reddish stars) and irregular (no clear shape).'),go:()=>flyTo(V(150,50,110),V(150,0,0),2.2)},
  {t:B('বৃহৎ ম্যাজেলানিক মেঘ আমাদের ছায়াপথের চারপাশে ঘোরা একটা ছোট্ট অনিয়মিত ছায়াপথ — প্রায় ১,৬০,০০০ আলোকবর্ষ দূরে।','The Large Magellanic Cloud is a small irregular galaxy that circles our own — about 160,000 light-years away.'),go:()=>flyTo(V(-150,25,45),V(-150,0,0),2.2)},
  {t:B('অ্যান্ড্রোমিডা আমাদের সবচেয়ে কাছের বড় ছায়াপথ — ২৫ লক্ষ আলোকবর্ষ দূরে, আর আমাদের চেয়ে প্রায় দ্বিগুণ চওড়া। এটা ধীরে ধীরে আমাদের দিকে আসছে!','Andromeda is the nearest big galaxy — 2.5 million light-years away and about twice as wide as ours. It is slowly coming towards us!'),go:()=>flyTo(V(40,70,150),V(40,0,0),2.2)},
  {t:B('এখানে সব ছায়াপথ মাপে মাপে আঁকা (মাঝের দূরত্ব নয়)। ম্যাজেলানিক মেঘ, ট্রায়াঙ্গুলাম, মিল্কিওয়ে, অ্যান্ড্রোমিডা, এম৮৭ — পাশাপাশি তুলনা করো।','Here every galaxy is drawn to the same scale (the gaps between them are not). Compare the Magellanic Cloud, Triangulum, the Milky Way, Andromeda and M87 side by side.'),go:()=>{ic.visible=false;icL.show=false;CG.home()}},
  {t:B('এবার দেখো আইসি ১১০১ — জানা সবচেয়ে বড় ছায়াপথগুলোর একটি, মিল্কিওয়ের চেয়ে ১০ গুণেরও বেশি চওড়া!','Now look at IC 1101 — one of the biggest galaxies known, more than 10 times as wide as the Milky Way!'),go:()=>{ic.visible=true;icL.show=true;flyTo(portrait()?V(250,500,1150):V(250,330,820),V(250,0,-60),2.6)}},
  {t:B('এবার তুমি! যেকোনো ছায়াপথে ট্যাপ করে তার তথ্য দেখো।','Your turn! Tap any galaxy to see its card.'),go:()=>{ic.visible=true;icL.show=true;flyTo(portrait()?V(250,500,1150):V(250,330,820),V(250,0,-60),2.2)},hint:B('ছায়াপথে ট্যাপ করো','Tap a galaxy')}],
 update:(dt)=>{if(!playing)return;gObjs.forEach((g,i)=>{g.children[0].rotation.y+=dt*ggSpin*(i%2?1:-1)});ic.children[0].rotation.y+=dt*.01},
 ayah:{ref:[[37,6]],sn:B('সূরা আস-সাফফাত','Surah As-Saffat'),ar:'إِنَّا زَيَّنَّا ٱلسَّمَآءَ ٱلدُّنۡيَا بِزِينَةٍ ٱلۡكَوَاكِبِ',bn:'নিশ্চয় আমি নিকটবর্তী আকাশকে তারকারাজির দ্বারা সুশোভিত করেছি।',en:'Indeed, We have adorned the nearest heaven with an adornment of stars.',think:B('আমরা যে তারা দেখি সবই আমাদের নিজের ছায়াপথের। এর বাইরে আছে আরও অগণিত ছায়াপথ — আল্লাহর সৃষ্টি কত বিশাল!','Every star we see at night belongs to our own galaxy. Beyond it are countless more galaxies — how vast is Allah\'s creation!')},
 quiz:[{q:B('মহাবিশ্বে কয়টা ছায়াপথ?','How many galaxies are in the universe?'),o:[[LIC.gal,B('শত শত বিলিয়ন বা আরও বেশি','Hundreds of billions or more'),1],[IC.sun,B('শুধু একটা','Just one')]]},
       {q:B('আমাদের সবচেয়ে কাছের বড় ছায়াপথ কোনটা?','Which is the nearest big galaxy to us?'),o:[[LIC.gal,B('অ্যান্ড্রোমিডা','Andromeda'),1],[IC.moon,B('চাঁদ','The Moon')]]}]};

/* ---------- CZ: how big is it? one by one ---------- */
const GZ=new THREE.Group();const ZR=new THREE.Group();GZ.add(ZR);{const l=new THREE.DirectionalLight(0xffffff,2.4);l.position.set(-6,4,9);GZ.add(l);GZ.add(new THREE.AmbientLight(0x8890b0,.5))}
const LY=9.461e12;
const jupTex=ctex(256,128,(x,w,h)=>{const b=['#d8b48a','#c48a5a','#efd9b8','#b8784a','#e8cfa8','#a86a3a','#f2e2c8','#c89a6a'];for(let i=0;i<16;i++){x.fillStyle=b[i%b.length];x.fillRect(0,i*h/16,w,h/16+1)}x.fillStyle='#c0543a';x.beginPath();x.ellipse(w*.65,h*.62,18,9,0,0,TAU);x.fill()});
const moonTex=ctex(256,128,(x,w,h)=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(${rnd()<.5?60:200},${rnd()<.5?60:200},${rnd()<.5?60:200},.12)`;x.beginPath();x.arc(rnd()*w,rnd()*h,2+rnd()*12,0,TAU);x.fill()}});
const ball=(tex,c)=>new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshStandardMaterial({map:tex||null,color:c||0xffffff,roughness:.9}));
const starBall=(c,glow)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(1,40,28),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.12)})));const s=glowSprite(glow,4.5);g.add(s);return g};
const sunG=makeSun(1);
const earthG=new THREE.Group();earthG.add(ball(imgTex(earthUrl)));earthG.add(atmo(1.03,0x7fc4ff));
const solarG=new THREE.Group();{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.004,6,128),new THREE.MeshBasicMaterial({color:0x7fb0ff}));r.rotation.x=Math.PI/2;solarG.add(r);[.013,.024,.033,.05,.173,.318,.638,1].forEach(k=>{const o=new THREE.Mesh(new THREE.TorusGeometry(k,.003,4,96),new THREE.MeshBasicMaterial({color:0x5a6aa8,transparent:true,opacity:.6}));o.rotation.x=Math.PI/2;solarG.add(o)});solarG.add(glowSprite('rgba(255,210,120,1)',.08))}
const mwG=spiral(1,14000,{arms:4,hue:.6,bar:.6,tilt:.5});mwG.children[0].material.size=.08;
const uniG=pts(9000,(p,c,n)=>{for(let i=0;i<n;i++){const r=Math.cbrt(rnd()),a=rnd()*TAU,ph=Math.acos(rnd()*2-1);const fil=Math.sin(a*5)*Math.sin(ph*7)>.2?1:.35;p[i*3]=r*Math.sin(ph)*Math.cos(a);p[i*3+1]=r*Math.cos(ph);p[i*3+2]=r*Math.sin(ph)*Math.sin(a);col.setHSL(.6+rnd()*.3,.5,.5+rnd()*.3);c[i*3]=col.r*fil*.6;c[i*3+1]=col.g*fil*.6;c[i*3+2]=col.b*fil*.6}},.05);
// d = diameter in km
const ZB=[
 {nm:B('চাঁদ','The Moon'),d:3474,o:ball(moonTex),k:'z_moon',v:B('৩,৪৭৪ কিমি','3,474 km')},
 {nm:B('পৃথিবী','Earth'),d:12742,o:earthG,k:'z_earth',v:B('১২,৭৪২ কিমি — চাঁদের প্রায় ৪ গুণ','12,742 km — about 4 Moons wide')},
 {nm:B('বৃহস্পতি','Jupiter'),d:139820,o:ball(jupTex),k:'z_jupiter',v:B('১,৩৯,৮২০ কিমি — ১১টা পৃথিবী পাশাপাশি','139,820 km — 11 Earths side by side')},
 {nm:B('সূর্য','The Sun'),d:1392700,o:sunG,k:'z_sun',v:B('১৩ লক্ষ ৯২ হাজার কিমি — ১০৯টা পৃথিবী পাশাপাশি','1.39 million km — 109 Earths side by side')},
 {nm:B('লুব্ধক (সিরিয়াস)','Sirius'),d:1392700*1.71,o:starBall(0xcfe0ff,'rgba(190,215,255,1)'),k:'z_sirius',v:B('সূর্যের ১.৭ গুণ চওড়া','1.7 times as wide as the Sun')},
 {nm:B('স্বাতী (আর্কটুরাস)','Arcturus'),d:1392700*25.4,o:starBall(0xffb070,'rgba(255,170,90,1)'),k:'z_arcturus',v:B('সূর্যের প্রায় ২৫ গুণ চওড়া','about 25 times as wide as the Sun')},
 {nm:B('রাইজেল','Rigel'),d:1392700*79,o:starBall(0xa8c8ff,'rgba(150,190,255,1)'),k:'z_rigel',v:B('সূর্যের প্রায় ৮০ গুণ চওড়া','about 80 times as wide as the Sun')},
 {nm:B('আর্দ্রা (বেটেলজিউস)','Betelgeuse'),d:1392700*764,o:starBall(0xff7050,'rgba(255,100,70,1)'),k:'z_betelgeuse',v:B('সূর্যের প্রায় ৭০০–১,০০০ গুণ চওড়া','about 700–1,000 times as wide as the Sun')},
 {nm:B('সৌরজগৎ (নেপচুন পর্যন্ত)','The Solar System (to Neptune)'),d:9.0e9,o:solarG,k:'z_solar',v:B('প্রায় ৯০০ কোটি কিমি','about 9 billion km')},
 {nm:B('মিল্কিওয়ে ছায়াপথ','The Milky Way'),d:1e5*LY,o:mwG,k:'milkyway',v:B('প্রায় ১ লক্ষ আলোকবর্ষ','about 100,000 light-years')},
 {nm:B('দৃশ্যমান মহাবিশ্ব','The observable universe'),d:9.3e10*LY,o:(()=>{const g=new THREE.Group();g.add(uniG);return g})(),k:'z_universe',v:B('প্রায় ৯,৩০০ কোটি আলোকবর্ষ','about 93 billion light-years')}];
ZB.forEach((z,i)=>{const h=new THREE.Group();h.add(z.o);ZR.add(h);z.h=h;h.traverse(m=>m.userData.key=z.k);const a=new THREE.Object3D();h.add(a);z.a=a;z.L=addLabel(a,z.nm,'',0,GZ);z.L.show=false;void i});
let zc=0,zTarget=0,zFrom=0,zT=1;
const ZDISP=3;
function layoutZ(c){const i0=Math.floor(c),f=c-i0,i1=Math.min(ZB.length-1,i0+1);const lc=lerp(Math.log(ZB[i0].d),Math.log(ZB[i1].d),ease(f));const sc=ZDISP/Math.exp(lc);
 let x=0;const xs=[];ZB.forEach((z,i)=>{const r=z.d/2*sc;if(i>0)x+=ZB[i-1].d/2*sc*1.25+r*1.25;xs.push(x)});
 const curX=lerp(xs[i0],xs[i1],ease(f));
 ZB.forEach((z,i)=>{const r=z.d/2*sc;const vis=i<=Math.ceil(c-1e-6)&&r>.002&&r<400;z.h.visible=vis;z.h.scale.setScalar(Math.max(r,1e-6));z.h.position.set(xs[i]-curX,0,0);
  z.a.position.set(0,i===ZB.length-1||i===9||i===8?-1.15:-1.35,0);z.L.show=vis&&(r>.08||i===Math.round(c)-1);
  if(!vis&&i<c&&r<=.002){z.L.show=false}})}
const markPrev=glowSprite('rgba(255,240,170,1)',.5);GZ.add(markPrev);
const markA=new THREE.Object3D();GZ.add(markA);const markL=addLabel(markA,B('','') ,'',0,GZ);markL.show=false;
function goZ(i){zFrom=zc;zTarget=clamp(i,0,ZB.length-1);zT=0;blip(500+i*40,.12)}
const CZ={id:'howbig',g:GZ,icon:LIC.size,t:B('কত বড়? একে একে তুলনা','How Big Is It? One by One'),env:{...SPACE,minD:2,maxD:60},
 home:()=>flyTo(portrait()?V(-2,2,17):V(-2.5,1.5,11.5),V(-1.6,0,0)),
 enter:()=>{zc=0;zTarget=0;zT=1;layoutZ(0)},
 infoTap:r=>{const h=r.intersectObject(ZR,true).find(h=>h.object.userData.key&&h.object.parent&&h.object.parent.visible!==false&&h.object.type!=='Sprite');return h?h.object.userData.key:null},
 inset:{h:B('এখন দেখছ','Now showing'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const i=Math.round(zc);const n=ZB.length;for(let k=0;k<n;k++){x.fillStyle=k<=i?'#ffc531':'#ffffff33';x.beginPath();x.arc(14+k*(w-28)/(n-1),h*.5,k===i?7:4,0,TAU);x.fill()}return {big:ZB[i].nm,sm:ZB[i].v}}},
 steps:[
  {t:B('চলো একে একে মহাকাশের জিনিসগুলো মাপি! শুরু করি চাঁদ দিয়ে — চওড়ায় ৩,৪৭৪ কিমি।','Let\'s measure space one thing at a time! We start with the Moon — 3,474 km across.'),go:()=>{goZ(0);CZ.home()}},
  {t:B('পৃথিবী চাঁদের প্রায় ৪ গুণ চওড়া।','Earth is about 4 times as wide as the Moon.'),go:()=>goZ(1)},
  {t:B('বৃহস্পতি সবচেয়ে বড় গ্রহ — ১১টা পৃথিবী পাশাপাশি রাখা যায়!','Jupiter is the biggest planet — 11 Earths fit across it!'),go:()=>goZ(2)},
  {t:B('সূর্য ১০৯টা পৃথিবীর সমান চওড়া। ফাঁপা হলে ভেতরে প্রায় ১৩ লক্ষ পৃথিবী ঢুকে যেত!','The Sun is 109 Earths wide. If it were hollow, about 1.3 million Earths could fit inside!'),go:()=>goZ(3)},
  {t:B('রাতের আকাশের সবচেয়ে উজ্জ্বল তারা লুব্ধক — সূর্যের চেয়ে একটু বড়।','Sirius, the brightest star in the night sky, is a little bigger than the Sun.'),go:()=>goZ(4)},
  {t:B('স্বাতী (আর্কটুরাস) একটা কমলা দানব তারা — সূর্যের প্রায় ২৫ গুণ চওড়া। এখন সূর্য একটা ছোট্ট বিন্দু!','Arcturus is an orange giant — about 25 times as wide as the Sun. Now the Sun is a tiny dot!'),go:()=>goZ(5)},
  {t:B('রাইজেল, কালপুরুষের নীল-সাদা উজ্জ্বল তারা — সূর্যের প্রায় ৮০ গুণ।','Rigel, the bright blue-white star in Orion — about 80 times the Sun.'),go:()=>goZ(6)},
  {t:B('আর্দ্রা (বেটেলজিউস) একটা লাল মহাদানব! সূর্যের জায়গায় রাখলে বুধ, শুক্র, পৃথিবী আর মঙ্গলকেও গিলে ফেলত।','Betelgeuse is a red supergiant! Put in the Sun\'s place, it would swallow Mercury, Venus, Earth and Mars.'),go:()=>goZ(7)},
  {t:B('পুরো সৌরজগৎ, নেপচুন পর্যন্ত — প্রায় ৯০০ কোটি কিমি। আর্দ্রাও এখানে ছোট্ট!','The whole Solar System, out to Neptune — about 9 billion km. Even Betelgeuse looks small now!'),go:()=>goZ(8)},
  {t:B('মিল্কিওয়ে — প্রায় ১ লক্ষ আলোকবর্ষ চওড়া। পুরো সৌরজগৎ এখানে এত ছোট যে দেখাই যায় না!','The Milky Way — about 100,000 light-years across. The whole Solar System is far too small to see here!'),go:()=>goZ(9)},
  {t:B('দৃশ্যমান মহাবিশ্ব — প্রায় ৯,৩০০ কোটি আলোকবর্ষ চওড়া, ছায়াপথ দিয়ে বোনা জালের মতো। আর এটা শুধু যতটুকু আমরা দেখতে পাই!','The observable universe — about 93 billion light-years across, woven like a web of galaxies. And that is only the part we can see!'),go:()=>goZ(10)},
  {t:B('এবার তুমি! নিচের বোতামে আগে-পিছে যাও আর যেকোনোটায় ট্যাপ করো।','Your turn! Step back and forth with the buttons and tap any object.'),go:()=>{goZ(3);CZ.home()},keepTray:false,hint:B('‹ › বোতাম চাপো','Use the ‹ › buttons')}],
 update:(dt)=>{if(zT<1){zT=Math.min(1,zT+dt/2.4);zc=lerp(zFrom,zTarget,zT)}layoutZ(zc);
  const i=Math.round(zc);const prev=i>0?ZB[i-1]:null;if(prev&&!prev.h.visible&&zT>=1){markPrev.visible=true;markPrev.position.set(prev.h.position.x,0,0);markA.position.copy(markPrev.position).add(V(0,-.5,0));markL.text=B(`${prev.nm.bn} এখানে — এত ছোট যে দেখা যায় না`,`${prev.nm.en} is here — too small to see`);markL.show=true}else{markPrev.visible=false;markL.show=false}
  ZB.forEach(z=>{if(z.o.rotation)z.o.rotation.y+=dt*.15})},
 ayah:{ref:[[40,57]],sn:B('সূরা গাফির','Surah Ghafir'),ar:'لَخَلۡقُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ أَكۡبَرُ مِنۡ خَلۡقِ ٱلنَّاسِ وَلَٰكِنَّ أَكۡثَرَ ٱلنَّاسِ لَا يَعۡلَمُونَ',bn:'মানুষের সৃষ্টি অপেক্ষা নভোমন্ডল ও ভূ-মন্ডলের সৃষ্টি কঠিনতর। কিন্তু অধিকাংশ মানুষ বোঝে না।',en:'The creation of the heavens and earth is greater than the creation of mankind, but most of the people do not know.',think:B('চাঁদ থেকে পুরো মহাবিশ্ব — প্রতিটা ধাপে আমরা আরও ছোট হয়ে যাই। আল্লাহর সৃষ্টির বিশালতা ভাবলে মন বিনয়ী হয়।','From the Moon to the whole universe — at every step we become smaller. Thinking about the vastness of Allah\'s creation makes us humble.')},
 quiz:[{q:B('সূর্য কয়টা পৃথিবীর সমান চওড়া?','How many Earths wide is the Sun?'),o:[[IC.sun,B('১০৯টা','109'),1],[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><text x="40" y="54" font-size="36" text-anchor="middle" fill="#fff" font-weight="800">2</text>'),B('২টা','2')]]},
       {q:B('কোনটা সবচেয়ে বড়?','Which is the biggest?'),o:[[LIC.gal,B('মিল্কিওয়ে','The Milky Way'),1],[IC.sun,B('সূর্য','The Sun')],[svg('<rect width="80" height="80" rx="18" fill="#ff7050"/><circle cx="40" cy="40" r="22" fill="#ffb0a0"/>'),B('আর্দ্রা','Betelgeuse')]]}]};
const zTray=()=>tray([{ic:svg('<rect width="80" height="80" rx="18" fill="#2a2660"/><path d="M48 20L28 40l20 20" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>'),t:B('ছোট','Smaller'),on:()=>goZ(Math.round(zTarget)-1)},{ic:svg('<rect width="80" height="80" rx="18" fill="#5a3aa8"/><path d="M32 20l20 20-20 20" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>'),t:B('বড়','Bigger'),on:()=>goZ(Math.round(zTarget)+1)}],0);
CZ.steps[CZ.steps.length-1].go=()=>{goZ(3);CZ.home();zTray()};CZ.steps[CZ.steps.length-1].keepTray=true;

/* ---------- CL: light from the past ---------- */
const GL=new THREE.Group();{const l=new THREE.DirectionalLight(0xffffff,2.2);l.position.set(6,3,8);GL.add(l)}
// distance axis: x = 5 * log10(light-travel time in seconds)
const YR=3.156e7;
const LS=[
 {nm:B('চাঁদ','The Moon'),s:1.28,ago:B('১.৩ সেকেন্ড আগে','1.3 seconds ago'),dist:B('৩,৮৪,৪০০ কিমি','384,400 km'),mk:()=>{const m=ball(moonTex);m.scale.setScalar(.7);return m}},
 {nm:B('সূর্য','The Sun'),s:499,ago:B('৮ মিনিট ২০ সেকেন্ড আগে','8 minutes 20 seconds ago'),dist:B('১৫ কোটি কিমি','150 million km'),mk:()=>{const s=makeSun(1.1);return s}},
 {nm:B('প্রক্সিমা সেন্টরি (সবচেয়ে কাছের তারা)','Proxima Centauri (nearest star)'),s:4.24*YR,ago:B('৪.২ বছর আগে','4.2 years ago'),dist:B('৪.২ আলোকবর্ষ','4.2 light-years'),mk:()=>starBall(0xff8a6a,'rgba(255,120,90,1)')},
 {nm:B('লুব্ধক (সিরিয়াস)','Sirius'),s:8.6*YR,ago:B('৮.৬ বছর আগে','8.6 years ago'),dist:B('৮.৬ আলোকবর্ষ','8.6 light-years'),mk:()=>{const s=starBall(0xcfe0ff,'rgba(190,215,255,1)');s.scale.setScalar(1.2);return s}},
 {nm:B('অ্যান্ড্রোমিডা ছায়াপথ','Andromeda Galaxy'),s:2.5e6*YR,ago:B('২৫ লক্ষ বছর আগে','2.5 million years ago'),dist:B('২৫ লক্ষ আলোকবর্ষ','2.5 million light-years'),mk:()=>spiral(3.2,6000,{arms:2,tilt:1.1})},
 {nm:B('জানা সবচেয়ে দূরের ছায়াপথগুলো','The farthest galaxies we know'),s:1.35e10*YR,ago:B('প্রায় ১,৩৫০ কোটি বছর আগে — মহাবিশ্ব তখন শিশু!','about 13.5 billion years ago — when the universe was a baby!'),dist:B('জেমস ওয়েব টেলিস্কোপে দেখা','seen by the James Webb telescope'),mk:()=>{const g=irregular(2.2,2500);g.children[0].material.color=new THREE.Color(1.3,.55,.4);return g}}];
const LX=s=>5*Math.log10(s);
const earthL=new THREE.Group();earthL.add(ball(imgTex(earthUrl)));earthL.add(atmo(1.03,0x7fc4ff));earthL.position.set(-3,0,0);GL.add(earthL);
const eA=new THREE.Object3D();eA.position.set(-3,-1.6,0);GL.add(eA);addLabel(eA,B('আমরা এখানে','We are here'),'big',0,GL);
LS.forEach(o=>{const g=o.mk();g.position.set(LX(o.s),0,0);GL.add(g);o.g=g;const a=new THREE.Object3D();a.position.set(LX(o.s),LS.indexOf(o)%2?2.6:-2.4,0);GL.add(a);o.L=addLabel(a,o.nm,'',0,GL)});
const axis=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,LX(LS[5].s)+3,8),new THREE.MeshBasicMaterial({color:0x3a3a7a}));axis.rotation.z=Math.PI/2;axis.position.x=(LX(LS[5].s)-3)/2;GL.add(axis);
const photon=glowSprite('rgba(255,240,150,1)',1.4);GL.add(photon);const trail=[...Array(14)].map((_,i)=>{const s=glowSprite('rgba(255,220,120,1)',1-i*.06);s.material.opacity=.6-i*.04;GL.add(s);return s});
const lapRing=new THREE.Mesh(new THREE.TorusGeometry(1.25,.025,8,80),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.4}));lapRing.position.copy(earthL.position);GL.add(lapRing);
const lap=glowSprite('rgba(255,240,150,1)',.6);GL.add(lap);
let lsel=1,lp=1,lapOn=false,laps=0;
function sendLight(i){lsel=clamp(i,0,LS.length-1);lp=0;blip(880,.1)}
const CL={id:'lightpast',g:GL,icon:LIC.light,t:B('আলো: অতীতের বার্তা','Light: Messages from the Past'),env:{...SPACE,minD:3,maxD:160},
 home:()=>flyTo(portrait()?V(36,30,120):V(36,20,82),V(36,0,0),2.4),
 enter:()=>{lapOn=false;sendLight(1)},
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><circle cx="40" cy="40" r="14" fill="#7fd0ff"/>'),r:LIC.gal,bg:'linear-gradient(90deg,#2f8fe8,#5a3aa8,#0b0a2a)',input:v=>{const i=Math.round(v*(LS.length-1));if(i!==lsel||lp>=1){sendLight(i)}},value:()=>lsel/(LS.length-1)},
 inset:{h:B('এই আলো রওনা দিয়েছিল…','This light set off…'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const o=LS[lsel];x.fillStyle='#ffffff22';x.fillRect(12,h*.45,w-24,10);x.fillStyle='#ffe14a';x.fillRect(12,h*.45,(w-24)*Math.min(1,lp),10);return {big:o.ago,sm:B(`${o.nm.bn} • ${o.dist.bn}`,`${o.nm.en} • ${o.dist.en}`)}}},
 steps:[
  {t:B('আলো সবচেয়ে দ্রুত চলে — প্রতি সেকেন্ডে ৩ লক্ষ কিমি! এক সেকেন্ডে পৃথিবীর চারপাশে প্রায় সাড়ে ৭ বার ঘুরে আসতে পারত।','Light is the fastest thing there is — 300,000 km every second! In one second it could go around the Earth about 7½ times.'),go:()=>{lapOn=true;laps=0;flyTo(V(-3,3,6),V(-3,0,0))}},
  {t:B('চাঁদের আলো আমাদের কাছে আসতে ১.৩ সেকেন্ড লাগে, সূর্যের আলো ৮ মিনিট ২০ সেকেন্ড। মানে আমরা সূর্যকে দেখি ৮ মিনিট আগে সে যেমন ছিল!','Moonlight takes 1.3 seconds to reach us, sunlight 8 minutes 20 seconds. So we see the Sun as it was 8 minutes ago!'),go:()=>{lapOn=false;sendLight(1);flyTo(V(4,6,22),V(3,0,0))}},
  {t:B('তারারা এত দূরে যে দূরত্ব মাপি "আলোকবর্ষে" — আলো এক বছরে যতদূর যায়, প্রায় ৯.৫ লক্ষ কোটি কিমি। লুব্ধকের যে আলো আজ দেখছ, সেটা রওনা দিয়েছিল ৮.৬ বছর আগে।','Stars are so far away that we measure in "light-years" — how far light goes in one year, about 9.5 trillion km. The light you see from Sirius today set off 8.6 years ago.'),go:()=>{sendLight(3);flyTo(V(30,10,40),V(32,0,0))}},
  {t:B('অ্যান্ড্রোমিডার আলো রওনা দিয়েছিল ২৫ লক্ষ বছর আগে। আমরা দেখি সে তখন যেমন ছিল — এখনকার নয়!','Andromeda\'s light set off 2.5 million years ago. We see it as it was then — not as it is now!'),go:()=>{sendLight(4);flyTo(V(62,10,34),V(64,0,0))}},
  {t:B('জেমস ওয়েব টেলিস্কোপ এমন ছায়াপথ দেখেছে যাদের আলো প্রায় ১,৩৫০ কোটি বছর আগে রওনা দিয়েছিল — মহাবিশ্ব তখন খুব নতুন। যত দূরে দেখি, তত অতীতে দেখি — তত তরুণ মহাবিশ্ব!','The James Webb telescope has seen galaxies whose light set off about 13.5 billion years ago, when the universe was very young. The farther we look, the further back in time we see — the younger the universe!'),go:()=>{sendLight(5);flyTo(V(76,8,30),V(84,0,0))}},
  {t:B('তাই রাতের আকাশ যেন একটা টাইম মেশিন! এবার তুমি — স্লাইডার দিয়ে কিছু বেছে নাও আর তার আলো আমাদের কাছে আসতে দেখো।','So the night sky is like a time machine! Your turn — pick something with the slider and watch its light travel to us.'),go:()=>{sendLight(2);CL.home()},hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt,t)=>{lapRing.visible=lap.visible=lapOn;if(lapOn){const a=t*TAU*1.5;lap.position.set(-3+Math.cos(a)*1.25,Math.sin(a)*1.25,0)}
  if(playing&&lp<1)lp=Math.min(1,lp+dt/3.2);const o=LS[lsel];const x0=LX(o.s),x1=-1.8;const k=ease(lp);const px=lerp(x0,x1,k);photon.position.set(px,0,0);photon.visible=lp<1&&!lapOn;
  trail.forEach((s,i)=>{const kk=ease(Math.max(0,lp-i*.012));s.position.set(lerp(x0,x1,kk),0,0);s.visible=photon.visible});
  if(lp>=1&&photon.userData.done!==lsel){photon.userData.done=lsel;setCap(B(`পৌঁছে গেছে! এই আলো রওনা দিয়েছিল ${o.ago.bn}।`,`It has arrived! This light set off ${o.ago.en}.`),true)}if(lp<1)photon.userData.done=-1;
  earthL.rotation.y+=dt*.2;LS.forEach(o=>{o.g.rotation.y+=dt*.1})},
 ayah:{ref:[[86,1],[86,2],[86,3]],sn:B('সূরা আত-তারিক','Surah At-Tariq'),ar:'وَٱلسَّمَآءِ وَٱلطَّارِقِ ۝ وَمَآ أَدۡرَىٰكَ مَا ٱلطَّارِقُ ۝ ٱلنَّجۡمُ ٱلثَّاقِبُ',bn:'শপথ আকাশের এবং রাত্রিতে আগমনকারীর। আপনি জানেন, যে রাত্রিতে আসে সেটা কি সেটা এক উজ্জ্বল নক্ষত্র।',en:'By the sky and the night comer. And what can make you know what is the night comer? It is the piercing star.',think:B('তারার আলো অন্ধকার ভেদ করে লক্ষ কোটি বছর পথ চলে আমাদের চোখে পৌঁছায় — আল্লাহর এক বিস্ময়কর নিদর্শন।','Starlight pierces the darkness and travels for ages to reach our eyes — one of Allah\'s amazing signs.')},
 quiz:[{q:B('সূর্যের আলো পৃথিবীতে আসতে কত সময় লাগে?','How long does sunlight take to reach Earth?'),o:[[IC.sun,B('প্রায় ৮ মিনিট','About 8 minutes'),1],[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><text x="40" y="52" font-size="26" text-anchor="middle" fill="#fff" font-weight="800">0 s</text>'),B('সাথে সাথেই','No time at all')]]},
       {q:B('খুব দূরের ছায়াপথ দেখলে আমরা কী দেখি?','When we look at a very far galaxy, what do we see?'),o:[[LIC.light,B('অনেক আগে সে যেমন ছিল','How it looked long ago'),1],[IC.moon,B('এই মুহূর্তে সে যেমন','How it looks right now')]]}]};

/* ---------- cards ---------- */
const rw=(lb,le,vb,ve,w)=>[_B(lb,le),_B(vb,ve),w];
const card=(t,sub,c,c2,rows,did)=>({t,sub,c,c2,rows,did});
addInfo({
 g_lmc:card(_B('বৃহৎ ম্যাজেলানিক মেঘ','Large Magellanic Cloud'),_B('আমাদের সঙ্গী ছায়াপথ','A companion galaxy'),'#5a7ad8','#1a2a6a',[rw('ধরন','Type','অনিয়মিত','Irregular'),rw('দূরত্ব','Distance','প্রায় ১,৬০,০০০ আলোকবর্ষ','about 160,000 light-years',1),rw('চওড়া','Width','প্রায় ৩২,০০০ আলোকবর্ষ','about 32,000 light-years',1)],_B('দক্ষিণ গোলার্ধ থেকে খালি চোখে ঝাপসা মেঘের মতো দেখা যায়।','From the southern half of the Earth you can see it with your eyes, like a faint cloud.')),
 g_tri:card(_B('ট্রায়াঙ্গুলাম ছায়াপথ','Triangulum Galaxy'),_B('এম৩৩','M33'),'#5a8ad8','#1a2a6a',[rw('ধরন','Type','সর্পিল','Spiral'),rw('দূরত্ব','Distance','প্রায় ২৭ লক্ষ আলোকবর্ষ','about 2.7 million light-years',1),rw('চওড়া','Width','প্রায় ৬০,০০০ আলোকবর্ষ','about 60,000 light-years',1)],_B('আমাদের দলের (লোকাল গ্রুপ) তৃতীয় বড় ছায়াপথ।','The third-largest galaxy in our Local Group.')),
 g_andromeda:card(_B('অ্যান্ড্রোমিডা','Andromeda'),_B('এম৩১ — সবচেয়ে কাছের বড় ছায়াপথ','M31 — the nearest big galaxy'),'#7a6ad8','#2a1a6a',[rw('ধরন','Type','সর্পিল','Spiral'),rw('দূরত্ব','Distance','২৫ লক্ষ আলোকবর্ষ','2.5 million light-years',1),rw('চওড়া','Width','প্রায় ২ লক্ষ আলোকবর্ষ','about 200,000 light-years',1)],_B('খুব অন্ধকার আকাশে খালি চোখেই ঝাপসা দাগের মতো দেখা যায় — খালি চোখে দেখা সবচেয়ে দূরের জিনিসগুলোর একটি।','On a very dark night you can see it with your eyes as a faint smudge — one of the farthest things you can see without a telescope.')),
 g_m87:card(_B('এম৮৭','M87'),_B('বিশাল ডিম্বাকার ছায়াপথ','A giant elliptical galaxy'),'#d88a4a','#5a2a0a',[rw('ধরন','Type','ডিম্বাকার','Elliptical'),rw('দূরত্ব','Distance','প্রায় ৫ কোটি ৩০ লক্ষ আলোকবর্ষ','about 53 million light-years',1)],_B('এর কেন্দ্রের কৃষ্ণগহ্বরের ছবিই ২০১৯ সালে প্রথম তোলা হয়।','The black hole at its centre was the first one ever photographed, in 2019.')),
 g_ic1101:card(_B('আইসি ১১০১','IC 1101'),_B('জানা সবচেয়ে বড় ছায়াপথগুলোর একটি','One of the largest galaxies known'),'#d8a04a','#5a3a0a',[rw('ধরন','Type','বিশাল ডিম্বাকার/লেন্সাকার','Giant elliptical/lenticular',1),rw('দূরত্ব','Distance','১০০ কোটি আলোকবর্ষেরও বেশি','over 1 billion light-years',1),rw('চওড়া','Width','মিল্কিওয়ের ১০ গুণেরও বেশি','over 10 times the Milky Way',1)],_B('বিজ্ঞানীরা এর ঠিক মাপ নিয়ে এখনো গবেষণা করছেন।','Scientists are still working out its exact size.')),
 z_moon:card(_B('চাঁদ','The Moon'),_B('পৃথিবীর উপগ্রহ','Earth\'s moon'),'#9a9a9a','#3a3a3a',[rw('চওড়া','Width','৩,৪৭৪ কিমি','3,474 km')],_B('চাঁদে পৃথিবীর মতো বাতাস নেই।','The Moon has no air like Earth.')),
 z_earth:card(_B('পৃথিবী','Earth'),_B('আমাদের বাড়ি','Our home'),'#2f8fe8','#0b2a5a',[rw('চওড়া','Width','১২,৭৪২ কিমি','12,742 km')],_B('জানা গ্রহগুলোর মধ্যে শুধু পৃথিবীতেই প্রাণ আছে।','Earth is the only planet known to have life.')),
 z_jupiter:card(_B('বৃহস্পতি','Jupiter'),_B('সবচেয়ে বড় গ্রহ','The biggest planet'),'#c48a5a','#5a3010',[rw('চওড়া','Width','১,৩৯,৮২০ কিমি','139,820 km')],_B('লাল দাগটা একটা ঝড়, যা পৃথিবীর চেয়েও বড়!','The red spot is a storm bigger than Earth!')),
 z_sun:card(_B('সূর্য','The Sun'),_B('আমাদের তারা','Our star'),'#ffb02e','#8a4a0a',[rw('চওড়া','Width','১৩ লক্ষ ৯২ হাজার কিমি','1.39 million km')],_B('সৌরজগতের মোট ভরের ৯৯.৮% সূর্যের।','The Sun holds 99.8% of all the mass in the Solar System.')),
 z_sirius:card(_B('লুব্ধক','Sirius'),_B('রাতের আকাশের উজ্জ্বলতম তারা','Brightest star of the night sky'),'#9ab8ff','#1a2a6a',[rw('দূরত্ব','Distance','৮.৬ আলোকবর্ষ','8.6 light-years'),rw('চওড়া','Width','সূর্যের ১.৭ গুণ','1.7 × the Sun')],_B('কুরআনে সূরা নাজমে (৫৩:৪৯) "শি\'রা" নামে এর উল্লেখ আছে।','The Quran mentions it by name, "ash-Shi\'ra", in Surah An-Najm (53:49).')),
 z_arcturus:card(_B('স্বাতী (আর্কটুরাস)','Arcturus'),_B('কমলা দানব তারা','An orange giant'),'#ff9a5a','#6a2a0a',[rw('দূরত্ব','Distance','প্রায় ৩৭ আলোকবর্ষ','about 37 light-years'),rw('চওড়া','Width','সূর্যের প্রায় ২৫ গুণ','about 25 × the Sun')],_B('আরবিতে এর নাম আস-সিমাক আর-রামিহ।','In Arabic it is called as-Simak ar-Ramih.')),
 z_rigel:card(_B('রাইজেল','Rigel'),_B('কালপুরুষের পায়ের তারা','The foot of Orion'),'#7aa8ff','#1a2a6a',[rw('চওড়া','Width','সূর্যের প্রায় ৮০ গুণ','about 80 × the Sun')],_B('নামটা আরবি "রিজল" (পা) থেকে এসেছে।','Its name comes from the Arabic "rijl", meaning foot.')),
 z_betelgeuse:card(_B('আর্দ্রা (বেটেলজিউস)','Betelgeuse'),_B('লাল মহাদানব','A red supergiant'),'#ff6a4a','#6a1a0a',[rw('দূরত্ব','Distance','প্রায় ৫০০–৭০০ আলোকবর্ষ','about 500–700 light-years',1),rw('চওড়া','Width','সূর্যের প্রায় ৭০০–১,০০০ গুণ','about 700–1,000 × the Sun',1)],_B('নামটা আরবি "ইয়াদ আল-জাওযা" থেকে এসেছে।','Its name comes from the Arabic "Yad al-Jawza".')),
 z_solar:card(_B('সৌরজগৎ','The Solar System'),_B('সূর্য আর তার পরিবার','The Sun and its family'),'#5a6aa8','#1a1a4a',[rw('নেপচুন পর্যন্ত চওড়া','Width to Neptune','প্রায় ৯০০ কোটি কিমি','about 9 billion km',1)],_B('নেপচুন থেকে সূর্যের আলো আসতে ৪ ঘণ্টারও বেশি লাগে।','Sunlight takes over 4 hours to reach Neptune.')),
 z_universe:card(_B('দৃশ্যমান মহাবিশ্ব','The observable universe'),_B('যতটুকু আমরা দেখতে পাই','All that we can see'),'#5a3aa8','#1a0a4a',[rw('চওড়া','Width','প্রায় ৯,৩০০ কোটি আলোকবর্ষ','about 93 billion light-years',1)],_B('মহাবিশ্ব প্রসারিত হচ্ছে, তাই এটা ১,৩৮০ কোটি বছরের আলোর পথের চেয়েও বড়।','The universe is expanding, so it is wider than 13.8 billion light-years.'))});

export {CG,CZ,CL};
