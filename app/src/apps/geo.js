import * as THREE from 'three';
import {$,TAU,lerp,clamp,ease,playing,T,bnD,canvas,scene,bloom,mkGrad,grad,toon,M,rnd,skyMat,sky,stars,glowSprite,makeSun,atmo,imgTex,ll,standOn,kid,mosque,palm,tree,cloud,boat,hemi,dir,labels,addLabel,flyTo,portrait,V,blip,noise,svg,IC,icon,SI,CUR,done,setCap,hint,tray,env,down,pickIn,clock,boot} from '../engine/engine.js';
import {showInfo,hideInfo} from '../engine/info';
import contUrl from '../assets/cont.webp';
import '../engine/info-data';
/* ===== World Explorer (geography) ===== */
const B=(bn,en)=>({bn,en});
const LIC={
 globe:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#2f8fe8" stroke="#1d1a4a" stroke-width="2.5"/><path d="M12 18c6-4 10 1 7 5s-7 3-8 8M28 10c5 1 9 6 8 11-4-1-5 4-9 3s-4-8 1-14zM28 34c4-1 6 1 4 5-3 1-5 0-4-5z" fill="#ffc93c"/></svg>',
 land:'<svg viewBox="0 0 48 48"><path d="M3 40l13-24 8 12 6-8 15 20z" fill="#57c46a" stroke="#1d1a4a" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 16l-4 7 4-2 3 3z" fill="#fff"/><path d="M3 42h42" stroke="#54b8ff" stroke-width="4"/></svg>',
 river:'<svg viewBox="0 0 48 48"><path d="M6 8l10-4 6 6" fill="none" stroke="#fff" stroke-width="3"/><path d="M14 8c-2 10 12 10 8 20s8 10 8 16" fill="none" stroke="#54b8ff" stroke-width="5" stroke-linecap="round"/><path d="M30 44c4-6 10-6 14-4" fill="none" stroke="#2a6fd6" stroke-width="5" stroke-linecap="round"/></svg>',
 season:'<svg viewBox="0 0 48 48"><circle cx="16" cy="16" r="8" fill="#ffc531" stroke="#1d1a4a" stroke-width="2"/><path d="M24 22a8 8 0 0 1 16 2h2a5 5 0 0 1 0 10H22a6 6 0 0 1 2-12z" fill="#fff" stroke="#1d1a4a" stroke-width="2"/><path d="M27 38l-2 5M33 38l-2 5M39 38l-2 5" stroke="#54b8ff" stroke-width="2.5" stroke-linecap="round"/></svg>'
};
const DAY={hemi:1.05,hemiCol:0xdff0ff,hemiGround:0x5a7a4a,dir:{pos:V(12,22,14),i:2.2},top:'#4aa8ff',bot:'#cfeeff',glow:0,stars:false,bloom:.35,exposure:1.0};

/* ---------- L1: continents & oceans ---------- */
const G1=new THREE.Group();
const contTex=imgTex(contUrl);
const globe=M(new THREE.SphereGeometry(5,96,64),toon(0xffffff,contTex,{gradientMap:mkGrad([150,215,255])}),1.025);globe.userData.pick=true;G1.add(globe);
const gAt=atmo(5.6,'#7fc4ff');gAt.raycast=()=>{};G1.add(gAt);
let pickCanvas=null;{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;c.getContext('2d').drawImage(im,0,0,512,256);pickCanvas=c.getContext('2d')};im.src=contUrl}
const CONT=[
 {k:'asia',c:[255,201,60],n:B('এশিয়া','Asia'),at:[45,90],f:B('এশিয়া সবচেয়ে বড় মহাদেশ। আমাদের বাংলাদেশ এখানে। মক্কা আর মদিনাও এশিয়ায়!','Asia is the biggest continent. Bangladesh is here — and so are Makkah and Madinah!')},
 {k:'africa',c:[255,138,61],n:B('আফ্রিকা','Africa'),at:[5,20],f:B('আফ্রিকায় হাতি, জিরাফ আর সিংহ থাকে। এখানে বিশাল সাহারা মরুভূমি।','Africa has elephants, giraffes and lions. The huge Sahara desert is here.')},
 {k:'europe',c:[169,139,255],n:B('ইউরোপ','Europe'),at:[52,15],f:B('ইউরোপ ছোট মহাদেশ, কিন্তু এখানে অনেক দেশ।','Europe is a small continent with many countries.')},
 {k:'nam',c:[255,107,147],n:B('উত্তর আমেরিকা','North America'),at:[45,-100],f:B('উত্তর আমেরিকায় বড় বড় বন আর বরফে ঢাকা জায়গা আছে।','North America has big forests and icy lands in the north.')},
 {k:'sam',c:[63,207,127],n:B('দক্ষিণ আমেরিকা','South America'),at:[-15,-60],f:B('দক্ষিণ আমেরিকায় আছে আমাজন — পৃথিবীর সবচেয়ে বড় বৃষ্টি-বন।','South America has the Amazon — the biggest rainforest in the world.')},
 {k:'oce',c:[47,208,200],n:B('অস্ট্রেলিয়া','Australia'),at:[-25,134],f:B('অস্ট্রেলিয়ায় ক্যাঙ্গারু লাফিয়ে লাফিয়ে চলে!','In Australia, kangaroos hop around!')},
 {k:'ant',c:[244,248,255],n:B('অ্যান্টার্কটিকা','Antarctica'),at:[-80,30],f:B('অ্যান্টার্কটিকা সবচেয়ে ঠান্ডা — পুরোটা বরফে ঢাকা। এখানে পেঙ্গুইন থাকে।','Antarctica is the coldest — all covered in ice. Penguins live here.')}];
const OCE=[
 {k:'pacific',n:B('প্রশান্ত মহাসাগর','Pacific Ocean'),at:[0,-150],f:B('প্রশান্ত মহাসাগর সবচেয়ে বড় আর সবচেয়ে গভীর মহাসাগর।','The Pacific is the biggest and deepest ocean.')},
 {k:'atlantic',n:B('আটলান্টিক মহাসাগর','Atlantic Ocean'),at:[10,-35],f:B('আটলান্টিক দ্বিতীয় বড় মহাসাগর।','The Atlantic is the second biggest ocean.')},
 {k:'indian',n:B('ভারত মহাসাগর','Indian Ocean'),at:[-20,78],f:B('ভারত মহাসাগর আমাদের সবচেয়ে কাছের। বঙ্গোপসাগর এরই অংশ।','The Indian Ocean is closest to us. The Bay of Bengal is part of it.')},
 {k:'arctic',n:B('উত্তর মহাসাগর','Arctic Ocean'),at:[85,0],f:B('উত্তর মহাসাগর খুব ঠান্ডা, উপরে বরফ ভাসে।','The Arctic Ocean is very cold, with ice floating on top.')},
 {k:'southern',n:B('দক্ষিণ মহাসাগর','Southern Ocean'),at:[-63,-120],f:B('দক্ষিণ মহাসাগর অ্যান্টার্কটিকাকে ঘিরে আছে।','The Southern Ocean goes all around Antarctica.')}];
function oceanAt(lat,lon){if(lat<-60)return'southern';if(lat>66)return'arctic';if((lon>=20&&lon<=100&&lat<30)||(lon>100&&lon<=147&&lat<-10))return'indian';if(lon>100||(lon<=-70&&lat<10)||(lon<=-85))return'pacific';return'atlantic'}
const anchors1=[];[...CONT,...OCE].forEach(o=>{const a=new THREE.Object3D();a.position.copy(ll(o.at[0],o.at[1],5.25));globe.add(a);o.a=a;o.L=addLabel(a,o.n,'',0,G1);o.L.show=false;o.L.face=globe});
const bdPin=new THREE.Group();{const s=M(new THREE.SphereGeometry(.16,16,12),0xff4d4d,1.1);s.position.y=.35;const st=M(new THREE.CylinderGeometry(.03,.03,.35,6),0x1d1a4a,0);st.position.y=.17;bdPin.add(s,st)}standOn(bdPin,globe,ll(23.7,90.4,5));const bdL=addLabel(bdPin,B('বাংলাদেশ','Bangladesh'),'big',0,G1);bdL.face=globe;
const kaaba=new THREE.Group();{const k=M(new THREE.BoxGeometry(.26,.26,.26),0x1a1a1a,1.12);k.position.y=.13;const band=new THREE.Mesh(new THREE.BoxGeometry(.27,.035,.27),toon(0xffc531));band.position.y=.2;kaaba.add(k,band)}standOn(kaaba,globe,ll(21.42,39.83,5));const mkL=addLabel(kaaba,B('মক্কা — কাবা','Makkah — the Kaaba'),'big',0,G1);mkL.face=globe;
// qibla arc
const qPts=[];{const a=ll(23.7,90.4,1).normalize(),b=ll(21.42,39.83,1).normalize();const ang=a.angleTo(b);for(let i=0;i<=60;i++){const t=i/60;const v=a.clone().multiplyScalar(Math.sin((1-t)*ang)).add(b.clone().multiplyScalar(Math.sin(t*ang))).divideScalar(Math.sin(ang));v.setLength(5.05+Math.sin(t*Math.PI)*.9);qPts.push(v)}}
const qibla=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(qPts),80,.05,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.2,.3)}));qibla.visible=false;globe.add(qibla);
const qDot=glowSprite('rgba(255,220,120,1)',.7);qibla.add(qDot);
let spin1=true,quest=null,qT=0;
function faceGlobe(lat,lon,dist=16){const v=ll(lat,lon,1).applyQuaternion(globe.quaternion).normalize();flyTo(v.multiplyScalar(dist).add(V(0,lat>60?2:0,0)),V(0,0,0))}
function showOnly(list){[...CONT,...OCE].forEach(o=>o.L.show=list.includes(o))}
function tapGlobe(r){const h=r.intersectObject(globe,false)[0];if(!h)return;const uv=h.uv;const lon=uv.x*360-180,lat=uv.y*180-90;let hit=null;
 if(pickCanvas){const d=pickCanvas.getImageData(Math.floor(uv.x*511),Math.floor((1-uv.y)*255),1,1).data;let best=1e9;for(const c of CONT){const e=(c.c[0]-d[0])**2+(c.c[1]-d[1])**2+(c.c[2]-d[2])**2;if(e<best){best=e;hit=c}}if(best>2600)hit=null;if(d[2]>180&&d[0]<120)hit=null}
 if(!hit)hit=OCE.find(o=>o.k===oceanAt(lat,lon));
 spin1=false;o1Show(hit)}
function o1Show(o){[...CONT,...OCE].forEach(x=>x.L.show=x===o);o.L.el.classList.add('big');blip(700);
 if(quest){if(o===quest){blip(880,.3);setCap({bn:'শাবাশ! তুমি '+o.n.bn+' খুঁজে পেয়েছ!',en:'Well done! You found '+o.n.en+'!'},true);quest=null;setTimeout(newQuest,2600);return}else{setCap({bn:'এটা '+o.n.bn+'। আবার খোঁজো: '+quest.n.bn,en:'That is '+o.n.en+'. Keep looking for: '+quest.n.en},true);return}}
 setCap({bn:o.n.bn+' — '+o.f.bn,en:o.n.en+' — '+o.f.en},true);showInfo(o.k)}
function newQuest(){const all=[...CONT,...OCE];let q;do{q=all[Math.floor(Math.random()*all.length)]}while(q===quest);quest=q;showOnly([]);setCap({bn:'খুঁজে বের করো: '+q.n.bn+'! গ্লোব ঘুরিয়ে ছুঁয়ে দাও।',en:'Find: '+q.n.en+'! Turn the globe and tap it.'},true)}
const L1={id:'world',g:G1,icon:LIC.globe,t:B('মহাদেশ ও মহাসাগর','Continents & Oceans'),
 env:{hemi:.75,dir:{pos:V(14,10,18),i:2.2},bloom:.5,minD:8,maxD:40},
 home:()=>flyTo(portrait()?V(0,4,26):V(0,3,17),V(0,0,0)),
 enter:()=>{spin1=true;quest=null;qibla.visible=false;showOnly([])},
 steps:[
  {t:B('এটা আমাদের পৃথিবী। নীল জায়গা হলো পানি, আর রঙিন জায়গা হলো স্থল। দেখো, পানি অনেক বেশি!','This is our Earth. Blue is water and the colours are land. Look — there is much more water!'),go:()=>{spin1=true;showOnly([]);L1.home()}},
  {t:B('বড় বড় স্থলভাগের নাম মহাদেশ। পৃথিবীতে ৭টি মহাদেশ আছে।','The big pieces of land are called continents. Earth has 7 continents.'),go:()=>{spin1=true;showOnly(CONT)}},
  {t:B('আমরা থাকি এশিয়ায়। এই যে লাল জায়গা — বাংলাদেশ!','We live in Asia. The red spot is Bangladesh!'),go:()=>{spin1=false;showOnly([CONT[0]]);faceGlobe(24,90,14)}},
  {t:B('আর এই কালো ঘরটা কাবা, মক্কায়। বাংলাদেশ থেকে আমরা পশ্চিম দিকে কাবার দিকে মুখ করে নামাজ পড়ি — এটাই কিবলা।','And this black house is the Kaaba in Makkah. From Bangladesh we face west, towards the Kaaba, to pray — that is the qibla.'),go:()=>{spin1=false;qibla.visible=true;qT=0;showOnly([]);faceGlobe(26,65,13)}},
  {t:B('বিশাল পানির জায়গার নাম মহাসাগর। ৫টি মহাসাগর আছে। বঙ্গোপসাগর ভারত মহাসাগরের অংশ।','The huge areas of water are oceans. There are 5 oceans. The Bay of Bengal is part of the Indian Ocean.'),go:()=>{spin1=true;qibla.visible=false;showOnly(OCE);L1.home()}},
  {t:B('এবার তুমি খেলো! গ্লোবে ছুঁয়ে নাম শোনো — অথবা "খুঁজে বের করো" খেলাটা খেলো।','Your turn! Tap the globe to hear names — or play "Find it!"'),go:()=>{spin1=true;showOnly([]);L1.home();tray([{ic:IC.earth,t:B('খুঁজে বের করো!','Find it!'),on:newQuest},{ic:IC.star,t:B('শুধু ঘুরে দেখি','Just explore'),on:()=>{quest=null;showOnly([]);setCap(L1.steps[5].t)}}])},keepTray:true,hint:B('গ্লোবে ট্যাপ করো • আঙুল দিয়ে ঘোরাও','Tap the globe • drag to turn')}],
 onTap:r=>tapGlobe(r),
 update:(dt,t)=>{if(spin1&&playing)globe.rotation.y+=dt*.12;if(qibla.visible){qT=(qT+dt*.35)%1;qDot.position.copy(qPts[Math.floor(qT*60)])}},
 ayah:{ref:[[49,13]],sn:B('সূরা আল-হুজুরাত','Surah Al-Hujurat'),ar:'يَـٰٓأَيُّهَا ٱلنَّاسُ إِنَّا خَلَقۡنَٰكُم مِّن ذَكَرٖ وَأُنثَىٰ وَجَعَلۡنَٰكُمۡ شُعُوبٗا وَقَبَآئِلَ لِتَعَارَفُوٓاْۚ إِنَّ أَكۡرَمَكُمۡ عِندَ ٱللَّهِ أَتۡقَىٰكُمۡۚ إِنَّ ٱللَّهَ عَلِيمٌ خَبِيرٞ',bn:'হে মানব, আমি তোমাদেরকে এক পুরুষ ও এক নারী থেকে সৃষ্টি করেছি এবং তোমাদেরকে বিভিন্ন জাতি ও গোত্রে বিভক্ত করেছি, যাতে তোমরা পরস্পরে পরিচিতি হও। নিশ্চয় আল্লাহর কাছে সে-ই সর্বাধিক সম্ভ্রান্ত যে সর্বাধিক পরহেযগার। নিশ্চয় আল্লাহ সর্বজ্ঞ, সবকিছুর খবর রাখেন।',en:'O mankind, indeed We have created you from male and female and made you peoples and tribes that you may know one another. Indeed, the most noble of you in the sight of Allah is the most righteous of you. Indeed, Allah is Knowing and Acquainted.',think:B('সব মহাদেশে মানুষ থাকে — নানা ভাষা, নানা রং। আল্লাহর কাছে সবচেয়ে ভালো সে, যে সবচেয়ে বেশি ভালো কাজ করে।','People live on every continent — many languages, many colours. To Allah, the best person is the one who is most mindful of Him.')},
 quiz:[{q:B('আমরা কোন মহাদেশে থাকি?','Which continent do we live in?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2a6fd6"/><path d="M14 30c14-14 36-14 52-4 6 8 2 20-8 22-10 4-14 14-26 10S6 40 14 30z" fill="#ffc93c" stroke="#1d1a4a" stroke-width="3"/><circle cx="50" cy="40" r="4" fill="#ff4d4d"/>'),B('এশিয়া','Asia'),1],[svg('<rect width="80" height="80" rx="18" fill="#2a6fd6"/><path d="M26 14c18-4 34 6 32 22-2 14-10 18-12 32-8 2-10-10-14-18-6-4-16-6-14-18 0-8 2-14 8-18z" fill="#ff8a3d" stroke="#1d1a4a" stroke-width="3"/>'),B('আফ্রিকা','Africa')],[svg('<rect width="80" height="80" rx="18" fill="#2a6fd6"/><path d="M8 56c10-14 44-18 64-6v18H8z" fill="#f4f8ff" stroke="#1d1a4a" stroke-width="3"/>'),B('অ্যান্টার্কটিকা','Antarctica')]]},
       {q:B('পৃথিবীতে কোনটা বেশি?','What is there more of on Earth?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2a6fd6"/><path d="M10 50q15-10 30 0t30 0" stroke="#bfe6ff" stroke-width="5" fill="none"/>'),B('পানি','Water'),1],[svg('<rect width="80" height="80" rx="18" fill="#57c46a"/><path d="M8 60l20-30 12 16 10-12 22 26z" fill="#8a5a32" stroke="#1d1a4a" stroke-width="3"/>'),B('স্থল','Land')]]}]};

/* ---------- L2: landforms diorama ---------- */
const G2=new THREE.Group();
const H2=(x,z)=>{let h=.9;const g=(cx,cz,s,a)=>a*Math.exp(-((x-cx)**2+(z-cz)**2)/(2*s*s));
 h+=g(-9,-7,3.2,7.5)+g(-4.5,-9.5,2.6,5)+g(-12,-2,2.5,3.2)+g(5,-7,2.4,2.2)+g(8,-4,1.8,1.4);
 h-=Math.max(0,(z-5))*.55; // slope to sea
 h-=g(-1,-1,1.6,1.3); // lake bowl
 const rz=z,rx=-6+ (z+8)*.55+Math.sin(z*.6)*1.2;h-=.9*Math.exp(-((x-rx)**2)/(.6))*(z>-7?1:0); // river channel
 h+=g(13,12,2.2,2.6)+g(13.5,12.5,1,1.2); // island
 if(x>8&&z<3&&z>-9)h+=.25*Math.sin(x*2.2)*Math.sin(z*1.7)+.2; // dunes
 return h};
const TER=new THREE.PlaneGeometry(40,34,160,136);TER.rotateX(-Math.PI/2);
{const p=TER.attributes.position,col=[];const C=c=>new THREE.Color(c);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H2(x,z);p.setY(i,h);let c;
 const desert=x>8.5&&z<2.5&&z>-9.5;
 if(h<.05)c=C('#e8d29a');else if(h<.35)c=C('#f2dfa6');else if(desert)c=C('#f0c46a');else if(h<2.2)c=C('#6fd36a');else if(h<4.2)c=C('#3fa85a');else if(h<6.2)c=C('#9a8a7a');else c=C('#ffffff');
 col.push(c.r,c.g,c.b)}TER.setAttribute('color',new THREE.Float32BufferAttribute(col,3));TER.computeVertexNormals()}
const terrain=new THREE.Mesh(TER,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:mkGrad([120,190,255]),flatShading:false}));G2.add(terrain);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(120,120,1,1).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({color:0x2f8fe8,gradientMap:grad,transparent:true,opacity:.88}));sea.position.y=.12;G2.add(sea);
const lake=new THREE.Mesh(new THREE.CircleGeometry(1.9,40).rotateX(-Math.PI/2),toon(0x3aa0f0));lake.position.set(-1,H2(-1,-1)+.55,-1);G2.add(lake);
{const pts=[];for(let z=-6.5;z<=6;z+=.4){const x=-6+(z+8)*.55+Math.sin(z*.6)*1.2;pts.push(V(x,Math.max(.2,H2(x,z)+.32),z))}const cur=new THREE.CatmullRomCurve3(pts);const tube=new THREE.Mesh(new THREE.TubeGeometry(cur,80,.42,8),toon(0x3aa0f0));tube.scale.y=.25;tube.position.y=.25;G2.add(tube)}
for(let i=0;i<22;i++){const x=-14+rnd()*6,z=2+rnd()*4;const t=tree(.55+rnd()*.3,0x2aa860);t.position.set(x,H2(x,z),z);G2.add(t)}
for(let i=0;i<5;i++){const p=palm(.4);const a=i*1.3;p.position.set(13+Math.cos(a)*1.4,H2(13,12)+.4,12+Math.sin(a)*1.4);G2.add(p)}
const mq2=mosque(.55);mq2.position.set(2,H2(2,2),2);mq2.rotation.y=-.4;G2.add(mq2);
const boat2=boat(.5);boat2.position.set(6,.2,11);G2.add(boat2);
for(let i=0;i<4;i++){const c=cloud(.9);c.position.set(-14+i*9,10+rnd()*2,-12+rnd()*6);G2.add(c)}
const LF=[
 {k:'mountain',p:V(-9,8.6,-7),n:B('পর্বত','Mountain'),f:B('পর্বত অনেক উঁচু — চূড়ায় বরফ জমে থাকে।','A mountain is very tall — its top can be covered in snow.')},
 {k:'hill',p:V(5,3.3,-7),n:B('পাহাড়','Hill'),f:B('পাহাড় পর্বতের চেয়ে ছোট আর গোলগাল। বাংলাদেশের সিলেট আর চট্টগ্রামে পাহাড় আছে।','A hill is smaller and rounder than a mountain. Bangladesh has hills in Sylhet and Chattogram.')},
 {k:'valley',p:V(-6.8,3.2,-8.5),n:B('উপত্যকা','Valley'),f:B('দুই পর্বতের মাঝের নিচু জায়গার নাম উপত্যকা।','A valley is the low land between mountains.')},
 {k:'plain',p:V(2,1.4,1),n:B('সমভূমি','Plain'),f:B('সমভূমি একদম সমান। বাংলাদেশের বেশিরভাগ জায়গাই সমভূমি — ধান চাষের জন্য দারুণ!','A plain is flat land. Most of Bangladesh is a plain — great for growing rice!')},
 {k:'river',p:V(-3.4,1.2,0),n:B('নদী','River'),f:B('নদী পাহাড় থেকে নেমে সাগরের দিকে বয়ে যায়।','A river flows down from the mountains to the sea.')},
 {k:'lake',p:V(-1,1.5,-1),n:B('হ্রদ','Lake'),f:B('হ্রদ হলো চারপাশে স্থল ঘেরা বড় পানির জায়গা।','A lake is water with land all around it.')},
 {k:'sea',p:V(4,.4,13),n:B('সাগর','Sea'),f:B('সাগরের পানি লবণাক্ত। ঢেউ এসে সৈকতে পড়ে।','Sea water is salty. Waves come up onto the beach.')},
 {k:'island',p:V(13,3.6,12),n:B('দ্বীপ','Island'),f:B('দ্বীপের চারপাশে পানি। বাংলাদেশের সেন্ট মার্টিন একটি দ্বীপ।','An island has water all around it. St. Martin\'s in Bangladesh is an island.')},
 {k:'desert',p:V(12,1.6,-4),n:B('মরুভূমি','Desert'),f:B('মরুভূমিতে বৃষ্টি খুব কম হয়, চারদিকে বালি আর বালি।','A desert gets very little rain — sand everywhere.')},
 {k:'forest',p:V(-11,2.4,4),n:B('বন','Forest'),f:B('বনে অনেক গাছ একসাথে থাকে — পাখি আর প্রাণীদের ঘর।','A forest has lots of trees together — a home for birds and animals.')}];
LF.forEach(o=>{const a=new THREE.Object3D();a.position.copy(o.p);G2.add(a);o.a=a;o.L=addLabel(a,o.n,'',0,G2)});
const fly2=(o,d=9)=>{const off=V(4,5,9).normalize().multiplyScalar(d);flyTo(o.p.clone().add(off),o.p)};
let quest2=null;
function tap2(r){const h=r.intersectObjects([terrain,sea,lake],false)[0];if(!h)return;let best=null,bd=1e9;for(const o of LF){const d=o.p.distanceTo(h.point)-(o.k==='sea'?6:o.k==='mountain'?3:0);if(d<bd){bd=d;best=o}}if(!best||bd>5)return;LF.forEach(o=>o.L.el.classList.toggle('big',o===best));blip(700);
 if(quest2){if(best===quest2){blip(880,.3);setCap({bn:'শাবাশ! এটাই '+best.n.bn+'!',en:'Yes! That is the '+best.n.en+'!'},true);quest2=null;setTimeout(()=>{newQ2()},2400)}else setCap({bn:'এটা '+best.n.bn+'। খোঁজো: '+quest2.n.bn,en:'That is a '+best.n.en+'. Look for: '+quest2.n.en},true);return}
 setCap({bn:best.n.bn+' — '+best.f.bn,en:best.n.en+' — '+best.f.en},true);showInfo(best.k)}
function newQ2(){let q;do{q=LF[Math.floor(Math.random()*LF.length)]}while(q===quest2);quest2=q;LF.forEach(o=>o.L.show=false);setCap({bn:'খুঁজে বের করো: '+q.n.bn+'!',en:'Find the '+q.n.en+'!'},true)}
const L2={id:'land',g:G2,icon:LIC.land,t:B('স্থল আর পানির রূপ','Shapes of Land & Water'),
 env:{...DAY,minD:6,maxD:55,maxP:1.45},
 home:()=>flyTo(portrait()?V(2,30,40):V(2,17,28),V(0,1,1)),
 enter:()=>{quest2=null;scene.fog=new THREE.FogExp2(0xcfeeff,.012);LF.forEach(o=>{o.L.show=true;o.L.el.classList.remove('big')})},leave:()=>{scene.fog=null},
 steps:[
  {t:B('আমাদের পৃথিবীর স্থল নানা রকম — কোথাও উঁচু, কোথাও সমান। আর পানিও নানা রকম!','Earth\'s land has many shapes — high places and flat places. Water has many shapes too!'),go:()=>L2.home()},
  {t:B('পর্বত অনেক উঁচু, চূড়ায় সাদা বরফ। পর্বতের চেয়ে ছোট আর গোল হলো পাহাড়।','Mountains are very tall with white snow on top. Hills are smaller and rounder.'),go:()=>fly2(LF[0],16)},
  {t:B('সমভূমি একদম সমান জায়গা। বাংলাদেশের বেশিরভাগ জায়গাই সমভূমি।','A plain is flat land. Most of Bangladesh is a plain.'),go:()=>fly2(LF[3],10)},
  {t:B('নদী পাহাড় থেকে সাগরে বয়ে যায়। হ্রদের চারপাশে থাকে স্থল।','A river flows from the hills to the sea. A lake has land all around it.'),go:()=>fly2(LF[5],11)},
  {t:B('দ্বীপের চারপাশে থাকে পানি। আর এই হলুদ বালির দেশ — মরুভূমি।','An island has water all around it. And this yellow sandy land is a desert.'),go:()=>fly2(LF[7],12)},
  {t:B('এবার তুমি ছুঁয়ে দেখো! অথবা "খুঁজে বের করো" খেলো।','Now tap to explore! Or play "Find it!"'),go:()=>{L2.home();tray([{ic:IC.star,t:B('খুঁজে বের করো!','Find it!'),on:newQ2},{ic:IC.day,t:B('নাম দেখাও','Show names'),on:()=>{quest2=null;LF.forEach(o=>o.L.show=true)}}])},keepTray:true,hint:B('ছবিতে ট্যাপ করো','Tap the picture')}],
 onTap:r=>tap2(r),
 update:(dt,t)=>{boat2.position.x=6+Math.sin(t*.3)*3;boat2.rotation.z=Math.sin(t*1.4)*.06;sea.position.y=.12+Math.sin(t)*.03},
 ayah:{ref:[[78,6],[78,7]],sn:B('সূরা আন-নাবা','Surah An-Naba'),ar:'أَلَمۡ نَجۡعَلِ ٱلۡأَرۡضَ مِهَٰدٗا ۝ وَٱلۡجِبَالَ أَوۡتَادٗا',bn:'আমি কি করিনি ভূমিকে বিছানা, এবং পর্বতমালাকে পেরেক?',en:'Have We not made the earth a resting place, and the mountains as stakes?',think:B('আল্লাহ পৃথিবীকে আমাদের জন্য বিছানার মতো আরামের করেছেন, আর পর্বতগুলো যেন খুঁটি।','Allah made the earth comfortable for us like a bed, and the mountains like tent pegs.')},
 quiz:[{q:B('চারপাশে পানি — এটা কী?','Water all around it — what is it?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><ellipse cx="40" cy="48" rx="22" ry="10" fill="#f2dfa6" stroke="#1d1a4a" stroke-width="3"/><path d="M40 46V24" stroke="#8a5a32" stroke-width="4"/><path d="M40 24l-12 6M40 24l12 6M40 24l-6 10M40 24l6 10" stroke="#2eb86a" stroke-width="5" stroke-linecap="round"/>'),B('দ্বীপ','Island'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M6 66l22-40 12 18 10-14 24 36z" fill="#9a8a7a" stroke="#1d1a4a" stroke-width="3"/><path d="M28 26l-6 11 6-3 5 4z" fill="#fff"/>'),B('পর্বত','Mountain')],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M0 50h80v30H0z" fill="#6fd36a"/><path d="M0 50h80" stroke="#1d1a4a" stroke-width="3"/>'),B('সমভূমি','Plain')]]},
       {q:B('কোনটা সবচেয়ে উঁচু?','Which is the tallest?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M0 70q40-30 80 0z" fill="#3fa85a" stroke="#1d1a4a" stroke-width="3"/>'),B('পাহাড়','Hill')],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M6 72L40 10l34 62z" fill="#9a8a7a" stroke="#1d1a4a" stroke-width="3"/><path d="M40 10l-9 17 9-4 8 5z" fill="#fff"/>'),B('পর্বত','Mountain'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M0 56h80v24H0z" fill="#6fd36a" stroke="#1d1a4a" stroke-width="3"/>'),B('সমভূমি','Plain')]]}]};

/* ---------- L3: a river's journey, mountain to sea ---------- */
const G3=new THREE.Group();
const _hh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(_hh(xi,yi),_hh(xi+1,yi),u),lerp(_hh(xi,yi+1),_hh(xi+1,yi+1),u),v)};
const fbm=(x,y,o=5)=>{let a=0,f=1,s=.5,t=0;for(let i=0;i<o;i++){a+=s*vn(x*f+i*7.1,y*f-i*3.3);t+=s;f*=2.03;s*=.5}return a/t};
const ridgeN=(x,y)=>{let a=0,f=1,s=.5,t=0;for(let i=0;i<5;i++){a+=s*Math.pow(1-Math.abs(vn(x*f+i*5.7,y*f+i*1.9)*2-1),2);t+=s;f*=2.1;s*=.5}return a/t};
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const PZ=(z,x=0)=>.55+7.6*sst(-6,-27,z)+2.7*sst(-9.3,-10.6,z)-1.9*sst(23.5-Math.abs(x)*.32,29-Math.abs(x)*.3,z);
const H0=(x,z)=>{const m=sst(-7,-21,z);let h=PZ(z,x)+m*ridgeN(x*.11+3,z*.11)*10.5*(.45+.55*sst(2,16,Math.abs(x)));
 h+=(1-m)*(fbm(x*.13,z*.13,4)-.5)*.9*sst(16,4,z);h+=sst(17,34,Math.abs(x))*(2.4+3*fbm(x*.1,z*.1,4))*sst(14,4,z);return h};
function mkRiver(pts,w0,w1,n){const c=new THREE.CatmullRomCurve3(pts.map(([x,z])=>V(x,0,z)),false,'centripetal');const S=[];for(let i=0;i<=n;i++){const u=i/n;const p=c.getPoint(u);S.push({x:p.x,z:p.z,u,w:lerp(w0,w1,sst(0,1,u))})}return {c,S,w0,w1,n}}
const RV={
 main:mkRiver([[-3,-31],[-1.5,-25],[1.2,-19],[1.5,-15],[0,-11.5],[.4,-8],[3,-4.5],[-1.5,-.5],[-6,3.5],[-4.5,7.5],[2,9.5],[5,12.5],[2.5,15.5],[.8,20],[.3,25],[0,32]],.32,1.35,440),
 t1:mkRiver([[-17,-31],[-13,-25],[-7,-19.5],[-1.5,-16.6],[1.4,-15.6]],.2,.38,140),
 t2:mkRiver([[16,-30],[12,-24],[6,-19],[2.6,-16.4],[1.5,-15.4]],.2,.38,140),
 t3:mkRiver([[30,-7],[22,-3],[15,2],[10,6.5],[6,10.5],[4.4,12]],.45,.85,170),
 d1:mkRiver([[1.6,19],[-2.5,22],[-6.5,25.5],[-9,30]],.55,.7,90),
 d2:mkRiver([[1.6,19],[5,22.5],[8,26],[10,30.5]],.55,.7,90)};
const RVL=Object.values(RV);
// bucket grid for fast distance lookup
const BK=new Map(),bk=(i,j)=>i*1000+j;
RVL.forEach(R=>R.S.forEach(s=>{const ci=Math.floor(s.x/2),cj=Math.floor(s.z/2);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const k=bk(ci+a,cj+b);let L=BK.get(k);if(!L)BK.set(k,L=[]);L.push(s)}}));
let wetW=1;
function carveAt(x,z){const L=BK.get(bk(Math.floor(x/2),Math.floor(z/2)));let best=1e9,bs=null;if(L)for(const s of L){const d=Math.hypot(x-s.x,z-s.z)-s.w;if(d<best){best=d;bs=s}}return {d:best,s:bs}}
function terrH(x,z){const h0=H0(x,z);const c=carveAt(x,z);if(!c.s)return {h:h0,t:1};const bed=PZ(c.s.z,c.s.x)-.42;const t=sst(-.15,2.2+c.s.w*1.4,c.d);return {h:lerp(Math.min(bed,h0),h0,t),t}}
const TER3=new THREE.PlaneGeometry(84,66,230,180);TER3.rotateX(-Math.PI/2);
const tInfo=[];{const p=TER3.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-2;p.setZ(i,z);const r=terrH(x,z);p.setY(i,r.h);tInfo.push(r.t)}TER3.computeVertexNormals();
 const n=TER3.attributes.normal,col=[],c=new THREE.Color(),tmp=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i),ny=n.getY(i),t=tInfo[i],nz=fbm(x*.3,z*.3,3);
  if(h<-.08)c.set('#cdbb86');else if(h<.3&&z>18)c.set('#ecdca4');
  else{c.set(nz>.5?'#63c45c':'#4fae52');if(z>-6&&z<15)c.lerp(tmp.set('#9ad86c'),.45*sst(2,-.2,h-.6));
   if(z>17)c.lerp(tmp.set('#2e7d4a'),.7*sst(17,19,z));
   if(h>3.2)c.lerp(tmp.set('#6f9a62'),sst(3.2,6,h));
   if(ny<.82&&h>1.6)c.lerp(tmp.set('#8a7d70'),sst(.82,.6,ny));
   if(h>7.2+nz*2.2&&ny>.55)c.lerp(tmp.set('#f6f9ff'),sst(7.2+nz*2.2,8+nz*2.2,h));
   if(t<.55&&h>-.08)c.lerp(tmp.set('#bfae86'),(1-t/.55)*.7)}
  col.push(c.r,c.g,c.b)}
 TER3.setAttribute('color',new THREE.Float32BufferAttribute(col,3))}
const ter3=new THREE.Mesh(TER3,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}));ter3.userData.pick=true;G3.add(ter3);
// water shader
const WVS=`attribute float steep;varying vec2 vUv;varying float vS;varying vec3 vW;void main(){vUv=uv;vS=steep;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const WN=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const riverMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},spd:{value:1},mud:{value:0}},vertexShader:WVS,fragmentShader:WN+`uniform float t,spd,mud;varying vec2 vUv;varying float vS;varying vec3 vW;
void main(){float e=abs(vUv.x-.5)*2.;vec2 q=vec2(vUv.x*3.,vUv.y*1.6-t*spd);float r=n1(q*2.)*.6+n1(q*5.+3.)*.4;
vec3 deep=mix(vec3(.01,.08,.3),vec3(.22,.15,.06),mud),lite=mix(vec3(.05,.3,.62),vec3(.4,.3,.14),mud);
vec3 c=mix(deep,lite,smoothstep(.15,1.,e)*.65+r*.25);
float st=smoothstep(.7,.95,n1(vec2(vUv.x*9.,vUv.y*5.-t*spd*1.7)));c=mix(c,vec3(.85,.95,1.),st*.22);
float sp=step(.985,h1(floor(vec2(vUv.x*40.,vUv.y*30.-t*spd*6.))))*.6;c+=sp;
float foam=smoothstep(.86,1.,e)*(.25+.45*n1(q*7.))+clamp(vS*1.3,0.,1.)*(.6+.4*n1(vec2(vUv.x*12.,vUv.y*14.-t*spd*4.)));
c=mix(c,vec3(1.),clamp(foam,0.,1.)*.85);gl_FragColor=vec4(c,.94);}`});
const seaMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:WVS,fragmentShader:WN+`uniform float t;varying vec2 vUv;varying float vS;varying vec3 vW;
void main(){float sh=smoothstep(34.,22.,vW.z)*(1.-smoothstep(30.,44.,abs(vW.x)));vec2 q=vW.xz*.25;float w=n1(q+vec2(t*.15,t*.1))*.55+n1(q*2.3-vec2(t*.2,0.))*.45;
vec3 c=mix(vec3(.01,.07,.26),vec3(.02,.28,.4),sh);c=mix(c,vec3(.3,.55,.75),smoothstep(.65,.92,w)*.35);
float crest=smoothstep(.93,1.,sin(vW.z*1.6-t*1.4+n1(q*3.)*3.)*.5+.5)*sh*.35;c=mix(c,vec3(1.),crest);
c+=step(.996,h1(floor(vW.xz*3.+floor(t*3.))))*.25;gl_FragColor=vec4(c,.95);}`});
const sea3=new THREE.Mesh(new THREE.PlaneGeometry(180,90).rotateX(-Math.PI/2),seaMat);sea3.position.set(0,-.06,64);sea3.geometry.setAttribute('steep',new THREE.Float32BufferAttribute(new Float32Array(sea3.geometry.attributes.position.count),1));G3.add(sea3);
function ribbon(R,ws){const S=R.S.filter((s,i,A)=>i<2||PZ(A[i-1].z,A[i-1].x)>.08),pos=[],uv=[],st=[],idx=[];let L=0;for(let i=0;i<S.length;i++){const s=S[i],a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
  if(i>0)L+=Math.hypot(s.x-S[i-1].x,s.z-S[i-1].z);const y=Math.max(PZ(s.z,s.x)-.2,-.02),ya=PZ(a.z,a.x),yb=PZ(b.z,b.x);const steep=s.z>12?0:Math.abs(yb-ya)/Math.max(.01,Math.hypot(b.x-a.x,b.z-a.z));
  const w=s.w*ws;pos.push(s.x-tz*w,y,s.z+tx*w,s.x+tz*w,y,s.z-tx*w);uv.push(0,L/3,1,L/3);st.push(steep,steep);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('steep',new THREE.Float32BufferAttribute(st,1));g.setIndex(idx);return g}
const rib3=RVL.map(R=>{const m=new THREE.Mesh(ribbon(R,1),riverMat);m.renderOrder=2;G3.add(m);return m});
function setRibbons(ws){RVL.forEach((R,i)=>{rib3[i].geometry.dispose();rib3[i].geometry=ribbon(R,ws)})}
// waterfall mist
const mist3=[];for(let i=0;i<9;i++){const s=glowSprite('rgba(255,255,255,.75)',1.4+rnd()*1.2);s.userData.ph=rnd()*TAU;G3.add(s);mist3.push(s)}
const fallP=RV.main.c.getPoint(.36);
// trees (instanced)
const TREEN=1100,trG=new THREE.ConeGeometry(.42,1.25,7);trG.translate(0,.95,0);const tkG=new THREE.CylinderGeometry(.07,.1,.45,5);tkG.translate(0,.22,0);
const trees3=new THREE.InstancedMesh(trG,new THREE.MeshStandardMaterial({roughness:.9}),TREEN),trunks3=new THREE.InstancedMesh(tkG,new THREE.MeshStandardMaterial({color:0x7a5236,roughness:1}),TREEN);
const blobG=new THREE.IcosahedronGeometry(.55,1);blobG.translate(0,.55,0);const mang3=new THREE.InstancedMesh(blobG,new THREE.MeshStandardMaterial({roughness:.9}),420);
{const m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),pp=new THREE.Vector3(),c=new THREE.Color();let n=0,mn=0,tries=0;
 while((n<TREEN||mn<420)&&tries++<40000){const x=-40+rnd()*80,z=-26+rnd()*50;const r=terrH(x,z);if(r.t<.9||r.h<.25)continue;
  if(z>17&&Math.abs(x)<17){if(mn>=420)continue;const s=.7+rnd()*.6;m.compose(pp.set(x,r.h-.1,z),q,sc.set(s,s*.8,s));mang3.setMatrixAt(mn,m);mang3.setColorAt(mn,c.setHSL(.36+rnd()*.05,.55,.24+rnd()*.08));mn++;continue}
  if(n>=TREEN||r.h>6.6||(z>-6&&rnd()<.6)||(Math.abs(z+10)<3&&Math.abs(x)<5))continue;const g=fbm(x*.18,z*.18,3);if(g<.42&&z<-6)continue;const s=.55+rnd()*.6;m.compose(pp.set(x,r.h-.05,z),q,sc.set(s,s,s));trees3.setMatrixAt(n,m);trunks3.setMatrixAt(n,m);trees3.setColorAt(n,c.setHSL(.3+rnd()*.07,.5+rnd()*.2,.26+rnd()*.12));n++}
 trees3.count=n;trunks3.count=n;mang3.count=mn}
G3.add(trees3,trunks3,mang3);
// villages, mosque, boats, birds, clouds, rain
const vil3=mosque(.55);{const r=terrH(-10,8);vil3.position.set(-10,r.h,8)}G3.add(vil3);
[[-12,6],[-9,10.5],[9,4],[11,6.5],[-13,10]].forEach(([x,z],i)=>{const hut=new THREE.Group();const b=M(new THREE.BoxGeometry(.7,.5,.6),[0xf2d9a6,0xe8c48a,0xffe0b0][i%3],1.06);b.position.y=.25;const rf=M(new THREE.ConeGeometry(.6,.5,4),0xc0583a,1.06);rf.position.y=.75;rf.rotation.y=Math.PI/4;hut.add(b,rf);const r=terrH(x,z);hut.position.set(x,r.h,z);hut.rotation.y=rnd()*3;G3.add(hut)});
const boats3=[0,1,2].map(i=>{const b=boat(.42,[0xd9643a,0xffc531,0x54b8ff][i]);G3.add(b);return b});
const birds3=[];for(let i=0;i<7;i++){const b=new THREE.Group();const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.55,0,.12,-.5,0,-.08],3));wg.computeVertexNormals();const mt=new THREE.MeshBasicMaterial({color:0x2a2440,side:THREE.DoubleSide});
 const l=new THREE.Mesh(wg,mt),r=new THREE.Mesh(wg,mt);r.scale.x=-1;b.add(l,r);b.userData={l,r,ph:rnd()*TAU,R:6+rnd()*6,cx:-6+rnd()*14,cz:-6+rnd()*12,y:8+rnd()*4,sp:.25+rnd()*.2};G3.add(b);birds3.push(b)}
const clouds3=[];for(let i=0;i<7;i++){const c=cloud(1.5+rnd()*.6,0xffffff);c.position.set(-34+i*11,13+rnd()*3,-24+rnd()*10);G3.add(c);clouds3.push(c)}
const rainG=new THREE.BufferGeometry();{const a=new Float32Array(1400*3);for(let i=0;i<1400;i++){a[i*3]=-30+rnd()*60;a[i*3+1]=rnd()*14;a[i*3+2]=-30+rnd()*22}rainG.setAttribute('position',new THREE.BufferAttribute(a,3))}
const rain3=new THREE.Points(rainG,new THREE.PointsMaterial({color:0xd8efff,size:.12,transparent:true,opacity:.8}));rain3.frustumCulled=false;G3.add(rain3);
const flood3=new THREE.Mesh(new THREE.PlaneGeometry(70,22).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x8a7a52,transparent:true,opacity:0,depthWrite:false}));flood3.position.set(0,.6,5);G3.add(flood3);
// the travelling water drop (and the water cycle)
const drop3=glowSprite('rgba(120,220,255,1)',1.5);const dropCore=M(new THREE.SphereGeometry(.22,16,12),0x7fd8ff,1.15);drop3.add(dropCore);G3.add(drop3);const dropL=addLabel(drop3,B('পানির ফোঁটা','Water drop'),'',0,G3);
let dropC=0,cycleOn=false;
function dropPos(c,out){if(c<1){const p=RV.main.c.getPoint(c);out.set(p.x,Math.max(PZ(p.z,p.x)-.05,0)+.35,p.z)}else{const k=c-1;if(k<.25){const p=RV.main.c.getPoint(1);out.set(p.x,lerp(.3,14,ease(k/.25)),p.z)}else if(k<.75){out.set(lerp(0,-3,(k-.25)/.5),14+Math.sin((k-.25)/.5*Math.PI)*1.5,lerp(27,-30,(k-.25)/.5))}else{out.set(-3,lerp(14,10.8,(k-.75)/.25),-31)}}return out}
// labels
const lab3=(x,y,z,t,c='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);G3.add(a);const L=addLabel(a,t,c,0,G3);L.show=false;return L};
const LB3={snow:lab3(-2,12.5,-28,B('বরফে ঢাকা চূড়া','Snowy peaks')),join:lab3(1.4,8.6,-16,B('ছোট ধারা মিলে বড় নদী','Streams join into a river')),fall:lab3(0,6.2,-10.2,B('জলপ্রপাত','Waterfall'),'big'),
 bend:lab3(-5.5,2.2,4,B('নদীর বাঁক','River bend')),join2:lab3(17,2.4,0,B('আরেক নদী এসে মিশল','Another river joins')),delta:lab3(2,1.8,23,B('ব-দ্বীপ','Delta'),'big'),mang:lab3(-9,2,23,B('ম্যানগ্রোভ বন','Mangrove forest')),sea:lab3(0,1.4,36,B('সাগর','The sea'),'big')};
const showL3=ks=>Object.entries(LB3).forEach(([k,L])=>L.show=ks.includes(k));
let wet=.5;
function setWet(v){const rb=Math.abs(v-(setWet.last??-1))>.03;wet=v;if(rb){setWet.last=v;setRibbons(.72+v*.62)}
 rain3.visible=v>.45;rain3.material.opacity=clamp((v-.45)*2,0,.85);clouds3.forEach((c,i)=>{c.visible=v>.22||i%3===0;c.children.forEach(m=>m.material&&m.material.color&&m.material.color.set(new THREE.Color('#ffffff').lerp(new THREE.Color('#9aa6b8'),clamp((v-.4)*1.6,0,1))))});
 flood3.material.opacity=clamp((v-.82)*4,0,.55);riverMat.uniforms.mud.value=clamp((v-.55)*1.6,0,.75);
 skyMat.uniforms.top.value.set(new THREE.Color('#6fbaff').lerp(new THREE.Color('#7a869e'),clamp(v-.35,0,1)*1.1));skyMat.uniforms.bot.value.set(new THREE.Color('#eaf6ff').lerp(new THREE.Color('#b7c0cf'),clamp(v-.35,0,1)*1.1));
 if(scene.fog)scene.fog.color.set(new THREE.Color('#dcefff').lerp(new THREE.Color('#aeb8c8'),clamp(v-.35,0,1)))}
const ZONES=[[-99,-20,B('পাহাড়ের চূড়ায় বরফ আর বৃষ্টি — এখান থেকেই নদীর পানির শুরু।','Snow and rain on the mountain tops — this is where river water begins.')],[-20,-12,B('পাহাড়ের ঢালে ছোট ছোট ধারা নেমে এসে একসাথে মিশে নদী হয়।','Little streams run down the slopes and join to make a river.')],[-12,-8,B('জলপ্রপাত — খাড়া পাহাড় থেকে নদী লাফিয়ে নিচে পড়ছে!','A waterfall — the river jumps down a steep cliff!')],[-8,16,B('সমতলে নদী ধীরে চলে আর এঁকেবেঁকে বাঁক নেয়। নদীর পাশের মাটি খুব উর্বর — ধান ভালো হয়।','On the flat land the river slows down and bends. The soil beside it is very rich — rice grows well.')],[16,27,B('ব-দ্বীপ — নদীর বয়ে আনা মাটি জমে তৈরি নতুন জমি। এখানে ম্যানগ্রোভ বন।','The delta — new land made from soil the river carried. Mangrove forests grow here.')],[27,99,B('নদী শেষে সাগরে মেশে। সূর্যের তাপে সাগরের পানি বাষ্প হয়ে মেঘ হয়, আবার পাহাড়ে বৃষ্টি হয়ে ফেরে।','At the end the river meets the sea. The sun turns sea water into vapour, clouds form, and it rains on the mountains again.')]];
function tap3(r){const h=r.intersectObject(ter3,false)[0]||r.intersectObject(sea3,false)[0];if(!h)return;const z=h.point.z;const zi=ZONES.findIndex(q=>z>=q[0]&&z<q[1]);if(zi>=0){blip(700);setCap(ZONES[zi][2],true);showInfo(['rz_snow','rz_join','rz_fall','rz_plain','rz_delta','rz_sea'][zi])}}
const L3={id:'rivers',g:G3,icon:LIC.river,t:B('নদীর যাত্রা — পাহাড় থেকে সাগর','A River\'s Journey — Mountain to Sea'),
 env:{hemi:.9,hemiCol:0xe6f4ff,hemiGround:0x5a7a4a,dir:{pos:V(-24,30,14),i:2.4,c:0xfff2dc},top:'#6fbaff',bot:'#eaf6ff',glow:0,stars:false,bloom:.28,minD:5,maxD:85,maxP:1.42},
 home:()=>flyTo(portrait()?V(0,40,58):V(0,24,44),V(0,2,-3)),
 enter:()=>{scene.fog=new THREE.FogExp2(0xdcefff,.0055);setWet(.5);cycleOn=false;dropC=0;showL3([])},leave:()=>{scene.fog=null},
 slider:{l:IC.day,r:svg('<rect width="80" height="80" rx="18" fill="#6b7a96"/><path d="M20 38a12 12 0 0 1 24-2 9 9 0 0 1 16 6 8 8 0 0 1-4 14H24a9 9 0 0 1-4-18z" fill="#fff"/><path d="M28 62l-3 8M40 62l-3 8M52 62l-3 8" stroke="#bfe6ff" stroke-width="4" stroke-linecap="round"/>'),bg:'linear-gradient(90deg,#ffd84d,#7fd0ff 50%,#6b7a96)',input:v=>{setWet(v);setCap(v>.82?B('বর্ষার ঢল! নদী উপচে পড়েছে — বন্যা। ঘোলা পানি অনেক মাটি বয়ে আনছে।','Monsoon floods! The river spills over its banks. The muddy water carries lots of soil.'):v>.6?B('বর্ষাকাল! অনেক বৃষ্টি — নদী চওড়া আর দ্রুত।','Rainy season! Lots of rain — the river is wide and fast.'):v<.3?B('শুকনো মৌসুম। বৃষ্টি কম — নদী সরু আর শান্ত।','Dry season. Little rain — the river is thin and calm.'):B('মাঝামাঝি সময় — নদী স্বাভাবিক।','In between — the river is normal.'))},value:()=>wet},
 steps:[
  {t:B('নদী কোথা থেকে আসে? চলো এক ফোঁটা পানির সাথে পাহাড়ের চূড়া থেকে সাগর পর্যন্ত যাই!','Where does a river come from? Let\'s follow one drop of water from the mountain top all the way to the sea!'),go:()=>{showL3([]);cycleOn=false;dropC=0;L3.home()}},
  {t:B('উঁচু পাহাড়ের চূড়ায় বরফ জমে আর বৃষ্টি পড়ে। বরফ গলা পানি আর বৃষ্টির পানি ঢাল বেয়ে নিচে নামে।','Snow piles up and rain falls on the high mountain tops. Melted snow and rain water run down the slopes.'),go:()=>{showL3(['snow']);cycleOn=false;dropC=0;flyTo(V(12,17,-12),V(-1,8.5,-25))}},
  {t:B('ছোট ছোট ধারা একসাথে মিশে বড় হতে থাকে — এভাবেই নদীর জন্ম! যে ছোট নদী বড় নদীতে মেশে তাকে বলে উপনদী।','Little streams join together and grow bigger — that is how a river is born! A small river that joins a bigger one is called a tributary.'),go:()=>{showL3(['join']);cycleOn=false;dropC=.12;flyTo(V(9,13,-6),V(1,6.5,-17))}},
  {t:B('খাড়া পাহাড়ের কিনারায় এসে নদী নিচে লাফিয়ে পড়ে — এটা জলপ্রপাত। কী সুন্দর সাদা ফেনা!','At the edge of a steep cliff the river jumps down — a waterfall! Look at the white foam.'),go:()=>{showL3(['fall']);cycleOn=false;dropC=.3;flyTo(V(7,6.5,-3),V(0,3.6,-10.5))}},
  {t:B('সমতলে এসে নদী ধীরে চলে আর সাপের মতো এঁকেবেঁকে বাঁক নেয়। অন্য নদীও এসে মেশে — যেমন বাংলাদেশে পদ্মা, যমুনা আর মেঘনা মিলেছে।','On flat land the river slows down and bends like a snake. Other rivers join it — just like the Padma, Jamuna and Meghna meet in Bangladesh.'),go:()=>{showL3(['bend','join2']);cycleOn=false;dropC=.55;flyTo(V(16,11,15),V(1,.8,4))}},
  {t:B('নদী পাহাড় থেকে মাটি বয়ে আনে। সাগরের কাছে সেই মাটি জমে নতুন জমি হয় — ব-দ্বীপ। বাংলাদেশ পৃথিবীর সবচেয়ে বড় ব-দ্বীপ, আর এখানেই সুন্দরবন!','The river carries soil from the mountains. Near the sea the soil settles and makes new land — a delta. Bangladesh is the biggest delta in the world, and the Sundarbans grows here!'),go:()=>{showL3(['delta','mang']);cycleOn=false;dropC=.86;flyTo(V(3,14,40),V(0,0,23))}},
  {t:B('শেষে নদী সাগরে মেশে। সূর্যের তাপে পানি বাষ্প হয়ে উপরে ওঠে, মেঘ হয়ে পাহাড়ে ফিরে যায়, আবার বৃষ্টি হয়। ফোঁটাটার যাত্রা দেখো — এটাই পানিচক্র!','At last the river meets the sea. The sun\'s heat lifts the water up as vapour, it becomes clouds, goes back to the mountains and rains again. Watch the drop\'s journey — this is the water cycle!'),go:()=>{showL3(['sea','snow']);cycleOn=true;dropC=.9;flyTo(portrait()?V(-46,26,22):V(-38,20,12),V(0,4,-3))}},
  {t:B('এবার তুমি! স্লাইডার টেনে শুকনো মৌসুম থেকে বর্ষা বানাও। যেকোনো জায়গায় ছুঁয়ে জানো সেখানে কী হয়।','Your turn! Drag the slider from dry season to monsoon. Tap anywhere to learn what happens there.'),go:()=>{showL3([]);cycleOn=true;L3.home()},hint:B('স্লাইডার টানো • যেকোনো জায়গায় ট্যাপ করো','Drag the slider • tap anywhere')}],
 onTap:r=>tap3(r),
 update:(dt,t)=>{riverMat.uniforms.t.value=t;riverMat.uniforms.spd.value=.7+wet*.9;seaMat.uniforms.t.value=t;
  if(playing){const u=dropC%1.3;const slow=u<.33?1:u<1?.55:1.1;dropC+=dt*.035*slow*(cycleOn?1:.6);if(!cycleOn&&dropC>=1)dropC=1}
  dropPos(cycleOn?dropC%1.3:Math.min(dropC,1),drop3.position);dropCore.scale.setScalar(1+.12*Math.sin(t*5));dropL.show=true;
  mist3.forEach((s,i)=>{const k=(t*.35+s.userData.ph)%1;s.position.set(fallP.x+Math.sin(s.userData.ph*3)*1.2,lerp(2.9,5.2,k),fallP.z+.6+Math.cos(s.userData.ph*2)*.8);s.material.opacity=(1-k)*.55*(.6+wet*.6)});
  boats3.forEach((b,i)=>{const u=.5+((t*.008+i*.14)%.42);const p=RV.main.c.getPoint(u),q=RV.main.c.getPoint(Math.min(1,u+.004));b.position.set(p.x+(i-1)*.35,Math.max(PZ(p.z,p.x)-.18,0)+.05,p.z);b.lookAt(q.x,b.position.y,q.z);b.rotateY(-Math.PI/2)});
  birds3.forEach(b=>{const d=b.userData,a=t*d.sp+d.ph;b.position.set(d.cx+Math.cos(a)*d.R,d.y+Math.sin(a*2)*.4,d.cz+Math.sin(a)*d.R);b.rotation.y=-a;const f=Math.sin(t*8+d.ph)*.6;d.l.rotation.z=f;d.r.rotation.z=-f});
  if(rain3.visible){const a=rainG.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=dt*18;if(a[i]<0)a[i]=14}rainG.attributes.position.needsUpdate=true}
  clouds3.forEach((c,i)=>c.position.x=-40+((i*11+t*.5)%80))},
 ayah:{ref:[[16,15]],sn:B('সূরা আন-নাহল','Surah An-Nahl'),ar:'وَأَلۡقَىٰ فِي ٱلۡأَرۡضِ رَوَٰسِيَ أَن تَمِيدَ بِكُمۡ وَأَنۡهَٰرٗا وَسُبُلٗا لَّعَلَّكُمۡ تَهۡتَدُونَ',bn:'এবং তিনি পৃথিবীর উপর বোঝা রেখেছেন যে, কখনো যেন তা তোমাদেরকে নিয়ে হেলে-দুলে না পড়ে এবং নদী ও পথ তৈরী করেছেন, যাতে তোমরা পথ প্রদর্শিত হও।',en:'And He has cast into the earth firmly set mountains, lest it shift with you, and [made] rivers and roads, that you may be guided.',think:B('পর্বত থেকে নদী, নদী থেকে সাগর, সাগর থেকে মেঘ, মেঘ থেকে আবার বৃষ্টি — আল্লাহ সব কত সুন্দর করে সাজিয়েছেন!','Mountains to rivers, rivers to the sea, the sea to clouds, and clouds to rain again — how beautifully Allah has arranged it all!')},
 quiz:[{q:B('নদীর পানি কোন দিকে যায়?','Which way does river water flow?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M8 20l22 6 10 20 32 14" fill="none" stroke="#2a6fd6" stroke-width="7" stroke-linecap="round"/><path d="M58 50l14 10-16 4" fill="#2a6fd6"/><path d="M0 66h80v14H0z" fill="#2f8fe8"/>'),B('সাগরের দিকে','To the sea'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M8 62l30-10 10-22 24-10" fill="none" stroke="#2a6fd6" stroke-width="7" stroke-linecap="round"/><path d="M62 14l12 4-10 10" fill="#2a6fd6"/><path d="M50 30l12-18 14 18z" fill="#9a8a7a"/>'),B('পর্বতের দিকে','Up the mountain')]]},
       {q:B('নদীর বয়ে আনা মাটি জমে সাগরের কাছে কী তৈরি হয়?','What does the river\'s soil make near the sea?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M40 6v26" stroke="#7fd0ff" stroke-width="7"/><path d="M40 30L14 74h52z" fill="#57c46a" stroke="#1d1a4a" stroke-width="3"/><path d="M40 32l-14 40M40 32v40M40 32l14 40" stroke="#7fd0ff" stroke-width="3"/>'),B('ব-দ্বীপ','A delta'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M6 70L40 12l34 58z" fill="#9a8a7a" stroke="#1d1a4a" stroke-width="3"/><path d="M30 30l10-18 10 18-10-4z" fill="#fff"/>'),B('পর্বত','A mountain')],[svg('<rect width="80" height="80" rx="18" fill="#f0c46a"/><path d="M0 56q20-12 40 0t40 0v24H0z" fill="#e0a84a"/>'),B('মরুভূমি','A desert')]]}]};

/* ---------- L4: six seasons ---------- */
const G4=new THREE.Group();
const ground4=new THREE.Mesh(new THREE.CircleGeometry(40,64).rotateX(-Math.PI/2),toon(0x6fd36a));G4.add(ground4);
const field=new THREE.Mesh(new THREE.PlaneGeometry(14,8,28,16).rotateX(-Math.PI/2),toon(0x8fe36a));field.position.set(6,.03,1);G4.add(field);
const crops=new THREE.InstancedMesh(new THREE.ConeGeometry(.12,.55,5),toon(0xffffff),320);{const m=new THREE.Matrix4();let i=0;for(let a=0;a<20;a++)for(let b=0;b<16;b++){m.makeTranslation(-.6+6-6.5+a*.68,.28,1-3.6+b*.48);crops.setMatrixAt(i++,m)}crops.count=i}crops.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(320*3),3);G4.add(crops);
const pond=new THREE.Mesh(new THREE.CircleGeometry(3.4,40).rotateX(-Math.PI/2),toon(0x3aa0f0));pond.position.set(-6,.05,3);G4.add(pond);
const house=new THREE.Group();{const w=M(new THREE.BoxGeometry(3,1.8,2.2),0xe9c28a,1.04);w.position.y=.9;const r=M(new THREE.ConeGeometry(2.6,1.6,4),0xb5562e,1.04);r.position.y=2.6;r.rotation.y=Math.PI/4;r.scale.z=.85;const d=new THREE.Mesh(new THREE.PlaneGeometry(.7,1.1),toon(0x7a4a2a));d.position.set(0,.6,1.11);house.add(w,r,d)}house.position.set(-4,0,-4);G4.add(house);
const mq4=mosque(.9);mq4.position.set(4,0,-7);G4.add(mq4);
const trees4=[[-10,-2],[-9,5],[1,-6],[11,-5],[-1,6.5],[12,6]].map(([x,z],i)=>{const t=tree(1+rnd()*.4,0x2eb86a);t.position.set(x,0,z);G4.add(t);return t});
const mango=new THREE.Group();trees4.slice(0,3).forEach(t=>{for(let i=0;i<6;i++){const f=M(new THREE.SphereGeometry(.17,10,8),0xffb020,1.1);f.scale.y=1.3;f.position.set(t.position.x+(rnd()-.5)*1.6,t.position.y+1.3+rnd()*1.2*(t.scale.x),t.position.z+.8);mango.add(f)}});G4.add(mango);
const blossoms=new THREE.Group();trees4.forEach(t=>{for(let i=0;i<10;i++){const f=M(new THREE.SphereGeometry(.13,8,6),0xff3d5a,0);f.position.set(t.position.x+(rnd()-.5)*2,1.6*t.scale.x+(rnd()-.2)*1.2,t.position.z+(rnd()-.5)*2);blossoms.add(f)}});G4.add(blossoms);
const kash=new THREE.Group();for(let i=0;i<26;i++){const g=new THREE.Group();const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.2,4),toon(0x7aa860));st.position.y=.6;const pl=M(new THREE.ConeGeometry(.16,.7,6),0xffffff,1.1);pl.position.y=1.3;pl.rotation.x=Math.PI;g.add(st,pl);g.position.set(-9.5+rnd()*7,0,.5+rnd()*1.8);g.rotation.z=(rnd()-.5)*.4;kash.add(g)}G4.add(kash);
const datePalm=palm(.8);datePalm.position.set(-8.5,0,-6);G4.add(datePalm);const pot=M(new THREE.SphereGeometry(.22,12,10),0xa05a2c,1.1);pot.position.set(-8.4,2.1,-5.75);G4.add(pot);
const boat4=boat(.45);boat4.position.set(-6,.1,3);G4.add(boat4);
const kid4=kid(.9,0x54b8ff);kid4.position.set(-1.5,0,2.6);G4.add(kid4);
const sun4=makeSun(1.6);sun4.position.set(14,14,-20);G4.add(sun4);
const clouds4=[];for(let i=0;i<7;i++){const c=cloud(1.2+rnd()*.6);c.position.set(-18+i*6,9+rnd()*3,-14+rnd()*6);G4.add(c);clouds4.push(c)}
const rainG4=new THREE.BufferGeometry();{const a=new Float32Array(1400*3);for(let i=0;i<1400;i++){a[i*3]=-16+rnd()*32;a[i*3+1]=rnd()*12;a[i*3+2]=-12+rnd()*22}rainG4.setAttribute('position',new THREE.BufferAttribute(a,3))}
const rain4=new THREE.Points(rainG4,new THREE.PointsMaterial({color:0xcfeaff,size:.12,transparent:true,opacity:.85}));rain4.frustumCulled=false;G4.add(rain4);
const SEA=[
 {k:'grishmo',n:B('গ্রীষ্ম','Summer'),m:B('বৈশাখ–জ্যৈষ্ঠ','Boishakh–Joishtho'),f:B('গ্রীষ্মকাল — খুব গরম! আম, কাঁঠাল আর লিচু পাকে।','Summer — very hot! Mangoes, jackfruit and lychees ripen.'),sky:['#5fb8ff','#fff3c4'],field:0xc9d86a,crop:0x9ccf5a,clouds:1,fog:0,rain:0,mango:1,ic:IC.sun},
 {k:'borsha',n:B('বর্ষা','Rainy season'),m:B('আষাঢ়–শ্রাবণ','Asharh–Srabon'),f:B('বর্ষাকাল — ঝমঝম বৃষ্টি! পুকুর আর নদী পানিতে ভরে যায়, কদম ফুল ফোটে।','Rainy season — rain, rain, rain! Ponds and rivers fill up and kadam flowers bloom.'),sky:['#6b7a96','#a7b3c6'],field:0x4fbf6a,crop:0x3faa55,clouds:7,fog:.02,rain:1,ic:svg('<rect width="80" height="80" rx="18" fill="#6b7a96"/><path d="M20 38a12 12 0 0 1 24-2 9 9 0 0 1 16 6 8 8 0 0 1-4 14H24a9 9 0 0 1-4-18z" fill="#fff"/><path d="M28 62l-3 8M40 62l-3 8M52 62l-3 8" stroke="#bfe6ff" stroke-width="4" stroke-linecap="round"/>')},
 {k:'shorot',n:B('শরৎ','Autumn'),m:B('ভাদ্র–আশ্বিন','Bhadro–Ashwin'),f:B('শরৎকাল — নীল আকাশে সাদা মেঘ ভাসে, নদীর ধারে সাদা কাশফুল দোলে।','Autumn — white clouds float in a blue sky, and white kash flowers sway by the water.'),sky:['#3d9cff','#d8f0ff'],field:0x6fd36a,crop:0x5cc45a,clouds:5,fog:0,rain:0,kash:1,ic:svg('<rect width="80" height="80" rx="18" fill="#3d9cff"/><path d="M14 34a10 10 0 0 1 20-2 8 8 0 0 1 12 8H14z" fill="#fff"/><path d="M50 70V40M58 70V44M42 70V46" stroke="#7aa860" stroke-width="3"/><path d="M50 40l-5-12 5 4 5-4zM58 44l-5-12 5 4 5-4zM42 46l-5-12 5 4 5-4z" fill="#fff"/>')},
 {k:'hemonto',n:B('হেমন্ত','Late autumn'),m:B('কার্তিক–অগ্রহায়ণ','Kartik–Ogrohayon'),f:B('হেমন্তকাল — মাঠে সোনালি ধান পাকে। কৃষকরা ধান কাটেন, ঘরে ঘরে নবান্ন।','Late autumn — golden rice ripens in the fields. Farmers harvest the rice.'),sky:['#58aef5','#ffe9c4'],field:0xd9b24a,crop:0xffc531,clouds:2,fog:.008,rain:0,ic:svg('<rect width="80" height="80" rx="18" fill="#58aef5"/><path d="M0 50h80v30H0z" fill="#d9b24a"/>'+[12,26,40,54,68].map(x=>`<path d="M${x} 66V40" stroke="#b88a1a" stroke-width="3"/><ellipse cx="${x+3}" cy="40" rx="4" ry="9" fill="#ffc531"/>`).join(''))},
 {k:'sheet',n:B('শীত','Winter'),m:B('পৌষ–মাঘ','Poush–Magh'),f:B('শীতকাল — কুয়াশা আর ঠান্ডা! হলুদ সরিষা ফুল, খেজুরের রস আর পিঠা।','Winter — fog and cold! Yellow mustard flowers, date-palm juice and pitha cakes.'),sky:['#9fb6cc','#e6edf2'],field:0xffe14a,crop:0xffe14a,clouds:1,fog:.045,rain:0,date:1,ic:svg('<rect width="80" height="80" rx="18" fill="#9fb6cc"/><path d="M0 54h80v26H0z" fill="#ffe14a"/><path d="M8 30h50M18 40h56M4 20h40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')},
 {k:'bosonto',n:B('বসন্ত','Spring'),m:B('ফাল্গুন–চৈত্র','Falgun–Choitro'),f:B('বসন্তকাল — গাছে গাছে লাল শিমুল আর পলাশ ফুল, কোকিল ডাকে।','Spring — red shimul and palash flowers on the trees, and the cuckoo sings.'),sky:['#4aa8ff','#ffe6f0'],field:0x7ddc6a,crop:0x6fd36a,clouds:3,fog:0,rain:0,bloom:1,ic:svg('<rect width="80" height="80" rx="18" fill="#ffe6f0"/>'+[[24,30],[50,24],[40,50],[60,52],[20,56]].map(([x,y])=>`<g fill="#ff3d5a" stroke="#1d1a4a" stroke-width="2">${[0,1,2,3,4].map(k=>`<circle cx="${x+7*Math.cos(k*1.257)}" cy="${y+7*Math.sin(k*1.257)}" r="5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="4" fill="#ffc531"/>`).join(''))}];
let si4=0,season=SEA[0];
function setSeason(i){si4=i;const s=SEA[i];season=s;skyMat.uniforms.top.value.set(s.sky[0]);skyMat.uniforms.bot.value.set(s.sky[1]);field.material.color.set(s.field);const c=new THREE.Color(s.crop);for(let k=0;k<crops.count;k++)crops.setColorAt(k,c);crops.instanceColor.needsUpdate=true;
 clouds4.forEach((cl,k)=>{cl.visible=k<s.clouds;cl.children.forEach(m=>m.material.color.set(s.rain?0x9aa3b5:0xffffff))});scene.fog=s.fog?new THREE.FogExp2(new THREE.Color(s.sky[1]),s.fog):null;rain4.visible=!!s.rain;mango.visible=!!s.mango;kash.visible=!!s.kash;blossoms.visible=!!s.bloom;pot.visible=!!s.date;
 pond.scale.setScalar(s.rain?1.25:s.k==='grishmo'?.8:1);boat4.visible=!!s.rain||s.k==='shorot';sun4.visible=!s.rain;dir.intensity=s.rain?1.1:s.fog>.03?1.4:2.2;hemi.intensity=s.rain?.8:1.05;
 trees4.forEach(t=>t.userData.leaves.forEach(l=>l.material.color.set(s.k==='sheet'?0x4f9a5a:s.k==='grishmo'?0x3fae55:0x2eb86a)));
 if(s.rain)noise(2.5,2500,1500,.05,'highpass')}
const L4={infoTap:r=>r.intersectObject(G4,true).length?SEA[si4??0]?.k:null,id:'seasons',g:G4,icon:LIC.season,t:B('বাংলাদেশের ছয় ঋতু','Six Seasons of Bangladesh'),
 env:{...DAY,minD:6,maxD:40,maxP:1.42},
 home:()=>flyTo(portrait()?V(0,15,30):V(0,9,20),V(1,1.5,0)),
 enter:()=>setSeason(0),leave:()=>{scene.fog=null},
 steps:[
  {t:B('বাংলাদেশে বছরে ছয়টি ঋতু — একে বলে ষড়ঋতু। প্রতিটি ঋতু দুই মাস।','Bangladesh has six seasons in a year. Each season lasts two months.'),go:()=>{setSeason(0);L4.home()}},
  {t:SEA[0].f,go:()=>{setSeason(0);flyTo(V(-3,5,8),V(-6,2,-3))}},
  {t:SEA[1].f,go:()=>{setSeason(1);flyTo(V(-2,5,12),V(-6,0,2))}},
  {t:B('শরতে সাদা মেঘ আর কাশফুল। হেমন্তে মাঠে সোনালি ধান।','Autumn brings white clouds and kash flowers. Late autumn brings golden rice.'),go:()=>{setSeason(2);flyTo(V(-2,4,10),V(-6,1,1));setTimeout(()=>{if(CUR===L4&&SI===3){setSeason(3);flyTo(V(10,6,12),V(6,0,1))}},4200)}},
  {t:B('শীতে কুয়াশা আর খেজুরের রস। বসন্তে লাল ফুলে গাছ সেজে ওঠে।','Winter brings fog and date-palm juice. In spring the trees are full of red flowers.'),go:()=>{setSeason(4);flyTo(V(-5,4,2),V(-8.5,2,-6));setTimeout(()=>{if(CUR===L4&&SI===4){setSeason(5);L4.home()}},4200)}},
  {t:B('এবার তুমি ঋতু বদলাও! নিচের বোতামে চাপ দাও।','Now you change the season! Press the buttons below.'),go:()=>{L4.home();tray(SEA.map((s,i)=>({ic:s.ic,t:s.n,on:()=>{setSeason(i);showInfo(s.k);setCap({bn:s.n.bn+' ('+s.m.bn+') — '+s.f.bn,en:s.n.en+' ('+s.m.en+') — '+s.f.en},true)}})),si4)},keepTray:true}],
 update:(dt,t)=>{if(rain4.visible){const a=rainG4.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=dt*18;if(a[i]<0)a[i]=12}rainG4.attributes.position.needsUpdate=true}
  clouds4.forEach((c,i)=>c.position.x=-20+((i*6+t*.5)%40));kash.children.forEach((k,i)=>k.rotation.z=Math.sin(t*1.5+i)*.12);boat4.position.x=-6+Math.sin(t*.4)*1.5;kid4.rotation.y=Math.sin(t*.5)*.4},
 ayah:{ref:[[50,9]],sn:B('সূরা ক্বাফ','Surah Qaf'),ar:'وَنَزَّلۡنَا مِنَ ٱلسَّمَآءِ مَآءٗ مُّبَٰرَكٗا فَأَنۢبَتۡنَا بِهِۦ جَنَّـٰتٖ وَحَبَّ ٱلۡحَصِيدِ',bn:'আমি আকাশ থেকে কল্যাণময় বৃষ্টি বর্ষণ করি এবং তদ্বারা বাগান ও শস্য উদগত করি, যেগুলোর ফসল আহরণ করা হয়।',en:'And We have sent down blessed rain from the sky and made grow thereby gardens and grain from the harvest.',think:B('বর্ষার বৃষ্টি থেকেই হেমন্তে সোনালি ধান হয়। বৃষ্টি আল্লাহর রহমত — আলহামদুলিল্লাহ!','The rain of the rainy season grows the golden rice of late autumn. Rain is a mercy from Allah — Alhamdulillah!')},
 quiz:[{q:B('বাংলাদেশে কয়টি ঋতু?','How many seasons does Bangladesh have?'),o:[[4,4],[6,6,1],[2,2]]},
       {q:B('কোন ঋতুতে সবচেয়ে বেশি বৃষ্টি হয়?','Which season has the most rain?'),o:[[SEA[1].ic,SEA[1].n,1],[SEA[4].ic,SEA[4].n],[SEA[0].ic,SEA[0].n]]}]};

/* ---------- new icons ---------- */
LIC.grid='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#2f8fe8" stroke="#1d1a4a" stroke-width="2.5"/><ellipse cx="24" cy="24" rx="8" ry="18" fill="none" stroke="#fff" stroke-width="2"/><path d="M6 24h36" stroke="#ffc531" stroke-width="3"/><path d="M9 15h30M9 33h30" stroke="#fff" stroke-width="2"/></svg>';
LIC.clock='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#fff8e8" stroke="#1d1a4a" stroke-width="2.5"/><path d="M24 24V12M24 24l8 5" stroke="#1d1a4a" stroke-width="3" stroke-linecap="round"/><path d="M24 6a18 18 0 0 1 0 36z" fill="#1d1a4a" opacity=".18"/><circle cx="24" cy="24" r="2.5" fill="#ff6b5b"/></svg>';
LIC.make='<svg viewBox="0 0 48 48"><path d="M4 30l12-14 8 8 6-6 14 12v12H4z" fill="#57c46a" stroke="#1d1a4a" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 34h40M4 39h40" stroke="#a8744a" stroke-width="3"/><path d="M4 44h40" stroke="#ff7a3a" stroke-width="3"/></svg>';
const SPACE_G={hemi:.55,dir:{pos:V(16,8,14),i:2.4},top:'#141a5a',bot:'#05041a',glow:.4,stars:true,bloom:.5};
function gridGlobe(r){const g=new THREE.Group();const mat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.42});
 for(let la=-75;la<=75;la+=15){if(la===0)continue;const pts=[];for(let lo=-180;lo<=180;lo+=4)pts.push(ll(la,lo,r));g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat))}
 for(let lo=-180;lo<180;lo+=15){if(lo===0)continue;const pts=[];for(let la=-90;la<=90;la+=4)pts.push(ll(la,lo,r));g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat))}return g}
function latTube(lat,r,col,rad=.045){const pts=[];for(let lo=-180;lo<=180;lo+=3)pts.push(ll(lat,lo,r));return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,rad,6,true),new THREE.MeshBasicMaterial({color:col}))}
function lonTube(lon,r,col,rad=.045){const pts=[];for(let la=-90;la<=90;la+=3)pts.push(ll(la,lon,r));return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,rad,6),new THREE.MeshBasicMaterial({color:col}))}
function pin(col){const g=new THREE.Group();const s=M(new THREE.SphereGeometry(.15,16,12),col,1.12);s.position.y=.34;const st=M(new THREE.CylinderGeometry(.03,.03,.34,6),0x1d1a4a,0);st.position.y=.17;g.add(s,st);return g}
const degTxt=(lat,lon)=>{const a=Math.round(Math.abs(lat)),o=Math.round(Math.abs(lon));return B(`অক্ষাংশ ${bnD(a)}° ${lat>=0?'উত্তর':'দক্ষিণ'}, দ্রাঘিমাংশ ${bnD(o)}° ${lon>=0?'পূর্ব':'পশ্চিম'}`,`Latitude ${a}° ${lat>=0?'N':'S'}, longitude ${o}° ${lon>=0?'E':'W'}`)};
const PLACES=[[23.8,90.4,B('ঢাকা','Dhaka'),'c_dhaka'],[21.4,39.8,B('মক্কা','Makkah'),'c_makkah'],[24.5,39.6,B('মদিনা','Madinah'),'c_madinah'],[51.5,-.1,B('লন্ডন','London'),'c_london'],[30,31.2,B('কায়রো','Cairo')],[41,29,B('ইস্তাম্বুল','Istanbul')],[3.1,101.7,B('কুয়ালালামপুর','Kuala Lumpur')],[-6.2,106.8,B('জাকার্তা','Jakarta')],[35.7,139.7,B('টোকিও','Tokyo'),'c_tokyo'],[40.7,-74,B('নিউ ইয়র্ক','New York'),'c_newyork'],[-33.9,151.2,B('সিডনি','Sydney')],[-23.5,-46.6,B('সাও পাওলো','São Paulo')],[28.6,77.2,B('দিল্লি','Delhi')],[39.9,116.4,B('বেইজিং','Beijing')],[-1.3,36.8,B('নাইরোবি','Nairobi')]];

/* ---------- LL: latitude & longitude ---------- */
const GL=new THREE.Group();
const globeL=M(new THREE.SphereGeometry(5,96,64),toon(0xffffff,contTex,{gradientMap:mkGrad([150,215,255])}),1.02);globeL.userData.pick=true;GL.add(globeL);
const atL=atmo(5.6,'#7fc4ff');atL.raycast=()=>{};GL.add(atL);
const gridL=gridGlobe(5.03);globeL.add(gridL);
const eqL=latTube(0,5.04,new THREE.Color(1.5,1.1,.2),.06);globeL.add(eqL);
const trL=new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(121)].map((_,i)=>ll(23.44,-180+i*3,5.045))),new THREE.LineDashedMaterial({color:0xff8a3d,dashSize:.22,gapSize:.14}));trL.computeLineDistances();globeL.add(trL);
const pmL=lonTube(0,5.04,new THREE.Color(1.4,.3,.3),.05);globeL.add(pmL);
const latRing=latTube(0,5.08,new THREE.Color(.4,1.4,1.2),.07);globeL.add(latRing);const merRing=lonTube(0,5.08,new THREE.Color(1.2,.5,1.5),.07);globeL.add(merRing);
const anc=(lat,lon,r=5.3)=>{const a=new THREE.Object3D();a.position.copy(ll(lat,lon,r));globeL.add(a);return a};
const labL=(a,t,c='')=>{const L=addLabel(a,t,c,0,GL);L.face=globeL;L.show=false;return L};
const LLb={eq:labL(anc(0,60),B('বিষুবরেখা ০°','Equator 0°'),'big'),tr:labL(anc(23.44,75),B('কর্কটক্রান্তি রেখা','Tropic of Cancer')),pm:labL(anc(35,0),B('মূল মধ্যরেখা ০° (গ্রিনিচ)','Prime meridian 0° (Greenwich)')),np:labL(anc(90,0,5.4),B('উত্তর মেরু ৯০°','North Pole 90°'),'big'),sp:labL(anc(-90,0,5.4),B('দক্ষিণ মেরু ৯০°','South Pole 90°'))};
const latA=anc(0,90,5.35),merA=anc(20,0,5.35);const latLab=labL(latA,''),merLab=labL(merA,'');
const dhP=pin(0xff4d4d);standOn(dhP,globeL,ll(23.8,90.4,5));const dhL2=addLabel(dhP,B('ঢাকা ২৩.৮° উ, ৯০.৪° পূ','Dhaka 23.8°N, 90.4°E'),'big',0,GL);dhL2.face=globeL;dhL2.show=false;
const mkP=new THREE.Group();{const k=M(new THREE.BoxGeometry(.24,.24,.24),0x1a1a1a,1.12);k.position.y=.12;const band=new THREE.Mesh(new THREE.BoxGeometry(.25,.03,.25),toon(0xffc531));band.position.y=.18;mkP.add(k,band)}standOn(mkP,globeL,ll(21.42,39.83,5));const mkL2=addLabel(mkP,B('মক্কা ২১.৪° উ, ৩৯.৮° পূ','Makkah 21.4°N, 39.8°E'),'big',0,GL);mkL2.face=globeL;mkL2.show=false;
const tapP=pin(0x54b8ff);tapP.visible=false;globeL.add(tapP);const tapL=addLabel(tapP,'','',0,GL);tapL.face=globeL;
let spinL=true,latAnim=0,merAnim=0;
function setLatRing(la){latRing.geometry.dispose();const pts=[];for(let lo=-180;lo<=180;lo+=3)pts.push(ll(la,lo,5.08));latRing.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,.07,6,true);latA.position.copy(ll(la,90,5.4));latLab.text=B(`${bnD(Math.round(Math.abs(la)))}° ${la>=0?'উত্তর':'দক্ষিণ'}`,`${Math.round(Math.abs(la))}° ${la>=0?'N':'S'}`)}
function setMerRing(lo){merRing.rotation.y=0;merRing.geometry.dispose();const pts=[];for(let la=-90;la<=90;la+=3)pts.push(ll(la,lo,5.08));merRing.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.07,6);merA.position.copy(ll(20,lo,5.4));merLab.text=B(`${bnD(Math.round(Math.abs(lo)))}° ${lo>=0?'পূর্ব':'পশ্চিম'}`,`${Math.round(Math.abs(lo))}° ${lo>=0?'E':'W'}`)}
function faceL(lat,lon,dist=15){const v=ll(lat,lon,1).applyQuaternion(globeL.quaternion).normalize();flyTo(v.multiplyScalar(dist),V(0,0,0))}
function showLL(o={}){Object.entries(LLb).forEach(([k,L])=>L.show=!!o[k]);eqL.visible=o.eqLine!==false;trL.visible=!!o.trLine;pmL.visible=o.pmLine!==false;latRing.visible=latLab.show=!!o.lat;merRing.visible=merLab.show=!!o.mer;dhL2.show=!!o.dh;mkL2.show=!!o.mk;if(!o.keepTap){tapP.visible=false;tapL.show=false}}
function nearPlace(lat,lon){let best=null,bd=9;for(const p of PLACES){const d=Math.hypot(p[0]-lat,(p[1]-lon)*Math.cos(lat*Math.PI/180));if(d<bd){bd=d;best=p}}return best}
function goLL(lat,lon,name,key){if(key)setTimeout(()=>showInfo(key),900);spinL=false;tapP.visible=true;standOn(tapP,globeL,ll(lat,lon,5));tapL.text=degTxt(lat,lon);tapL.show=true;faceL(lat,lon,15);blip(760);const d=degTxt(lat,lon);setCap(name?{bn:name.bn+' — '+d.bn,en:name.en+' — '+d.en}:d,true)}
function tapLL(r){const h=r.intersectObject(globeL,false)[0];if(!h)return;const lon=h.uv.x*360-180,lat=h.uv.y*180-90;spinL=false;tapP.visible=true;standOn(tapP,globeL,ll(lat,lon,5));tapL.text=degTxt(lat,lon);tapL.show=true;blip(760);
 const d=degTxt(lat,lon),np=Math.abs(lat)>80?(lat>0?B('উত্তর মেরু','the North Pole'):B('দক্ষিণ মেরু','the South Pole')):null,pl=nearPlace(lat,lon);
 const extra=np?{bn:' এটা '+np.bn+'র কাছে!',en:' This is near '+np.en+'!'}:pl?{bn:' কাছেই আছে '+pl[2].bn+'।',en:' Near '+pl[2].en+'.'}:Math.abs(lat)<8?{bn:' বিষুবরেখার কাছে — এখানে সারা বছর গরম।',en:' Near the equator — hot all year.'}:{bn:'',en:''};
 setCap({bn:d.bn+'।'+extra.bn,en:d.en+'.'+extra.en},true);if(pl&&pl[3])showInfo(pl[3]);else if(Math.abs(lat)>80)hideInfo()}
const LL={id:'latlong',g:GL,icon:LIC.grid,t:B('অক্ষাংশ ও দ্রাঘিমাংশ','Latitude & Longitude'),
 env:{...SPACE_G,minD:8,maxD:40},
 home:()=>flyTo(portrait()?V(0,4,26):V(0,3,17),V(0,0,0)),
 enter:()=>{spinL=true;latAnim=0;merAnim=0;showLL({});globeL.rotation.y=0},
 steps:[
  {t:B('পৃথিবীতে কোনো জায়গা খুঁজে পেতে আমরা গ্লোবের গায়ে কাল্পনিক রেখার জাল আঁকি — ঠিক মাছ ধরার জালের মতো!','To find any place on Earth, we draw a net of imaginary lines on the globe — just like a fishing net!'),go:()=>{spinL=true;showLL({});LL.home()}},
  {t:B('ঠিক মাঝখান দিয়ে পৃথিবীকে ঘিরে আছে বিষুবরেখা — ০°। এটা পৃথিবীকে উত্তর আর দক্ষিণ দুই ভাগ করে। বিষুবরেখার কাছে সারা বছর গরম।','Around the middle goes the equator — 0°. It cuts Earth into a north half and a south half. Near the equator it is hot all year.'),go:()=>{spinL=true;showLL({eq:1});flyTo(V(0,2,16),V(0,0,0))}},
  {t:B('বিষুবরেখার সমান্তরালে পূর্ব-পশ্চিমে যে রেখাগুলো, সেগুলো অক্ষরেখা। উত্তরে গুনতে গুনতে মেরুতে গিয়ে হয় ৯০°। এটাই অক্ষাংশ।','Lines that run east–west, parallel to the equator, are lines of latitude. Count up going north until 90° at the pole. That number is the latitude.'),go:()=>{spinL=true;latAnim=1;showLL({lat:1,np:1});flyTo(V(4,9,14),V(0,0,0))}},
  {t:B('আর উত্তর মেরু থেকে দক্ষিণ মেরু পর্যন্ত যে রেখাগুলো, সেগুলো দ্রাঘিমারেখা। লন্ডনের গ্রিনিচ দিয়ে যায় ০°, পূর্বে-পশ্চিমে ১৮০° পর্যন্ত। এটাই দ্রাঘিমাংশ।','Lines that run from the North Pole to the South Pole are lines of longitude. 0° goes through Greenwich in London, up to 180° east or west. That number is the longitude.'),go:()=>{spinL=false;merAnim=1;showLL({mer:1,pm:1});faceL(25,10,15)}},
  {t:B('ঢাকা আছে ২৩.৮° উত্তর আর ৯০.৪° পূর্বে। দেখো, কর্কটক্রান্তি রেখা বাংলাদেশের ঠিক মাঝখান দিয়ে গেছে!','Dhaka is at 23.8° north and 90.4° east. Look — the Tropic of Cancer goes right through the middle of Bangladesh!'),go:()=>{spinL=false;showLL({dh:1,tr:1,trLine:1});faceL(24,90,12)}},
  {t:B('মক্কা আছে ২১.৪° উত্তর আর ৩৯.৮° পূর্বে। আল-বিরুনীর মতো মুসলিম বিজ্ঞানীরা অক্ষাংশ-দ্রাঘিমাংশ হিসাব করে দূর দেশ থেকে কিবলার দিক বের করতেন।','Makkah is at 21.4° north and 39.8° east. Muslim scientists like al-Biruni used latitude and longitude to work out the qibla direction from faraway lands.'),go:()=>{spinL=false;showLL({mk:1,dh:1});faceL(23,62,14)}},
  {t:B('এবার তুমি! গ্লোবের যেকোনো জায়গায় ছুঁয়ে দাও — তার অক্ষাংশ আর দ্রাঘিমাংশ দেখো। নিচের বোতামে বিখ্যাত জায়গায় যাও।','Your turn! Tap anywhere on the globe to see its latitude and longitude. Use the buttons to jump to famous places.'),
   go:()=>{spinL=false;showLL({});LL.home();tray([{ic:LIC.globe,t:B('ঢাকা','Dhaka'),on:()=>goLL(23.8,90.4,B('ঢাকা','Dhaka'),'c_dhaka')},{ic:LIC.globe,t:B('মক্কা','Makkah'),on:()=>goLL(21.4,39.8,B('মক্কা','Makkah'),'c_makkah')},{ic:LIC.grid,t:B('বিষুবরেখা','Equator'),on:()=>goLL(0,20,B('বিষুবরেখা','The equator'))},{ic:LIC.grid,t:B('উত্তর মেরু','North Pole'),on:()=>goLL(89,0,B('উত্তর মেরু','The North Pole'))},{ic:LIC.grid,t:B('গ্রিনিচ','Greenwich'),on:()=>goLL(51.5,0,B('গ্রিনিচ, লন্ডন','Greenwich, London'),'c_london')}])},keepTray:true,hint:B('গ্লোবে ট্যাপ করো • ঘোরাও','Tap the globe • drag to turn')}],
 onTap:r=>tapLL(r),
 update:(dt,t)=>{if(spinL&&playing)globeL.rotation.y+=dt*.1;
  if(latRing.visible&&playing){latAnim=(latAnim+dt*.11)%2;const k=latAnim<1?latAnim:2-latAnim;const la=Math.round(ease(k)*90);if(la!==setLatRing.l){setLatRing.l=la;setLatRing(la)}}
  if(merRing.visible&&playing){merAnim=(merAnim+dt*.08)%2;const k=merAnim<1?merAnim:2-merAnim;const lo=Math.round(-90+ease(k)*180);if(lo!==setMerRing.l){setMerRing.l=lo;setMerRing(lo)}}},
 ayah:{ref:[[2,115]],sn:B('সূরা আল-বাকারা','Surah Al-Baqarah'),ar:'وَلِلَّهِ ٱلۡمَشۡرِقُ وَٱلۡمَغۡرِبُۚ فَأَيۡنَمَا تُوَلُّواْ فَثَمَّ وَجۡهُ ٱللَّهِۚ إِنَّ ٱللَّهَ وَٰسِعٌ عَلِيمٞ',bn:'পূর্ব ও পশ্চিম আল্লারই। অতএব, তোমরা যেদিকেই মুখ ফেরাও, সেদিকেই আল্লাহ বিরাজমান। নিশ্চয় আল্লাহ সর্বব্যাপী, সর্বজ্ঞ।',en:'And to Allah belongs the east and the west. So wherever you [might] turn, there is the Face of Allah. Indeed, Allah is all-Encompassing and Knowing.',think:B('পূর্ব-পশ্চিম, উত্তর-দক্ষিণ — পৃথিবীর সব দিক আল্লাহর। আমরা যেখানেই থাকি, তিনি আমাদের দেখেন।','East and west, north and south — every direction belongs to Allah. Wherever we are, He sees us.')},
 quiz:[{q:B('পৃথিবীর মাঝখান দিয়ে যাওয়া রেখার নাম কী?','What is the line around the middle of Earth called?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#141a5a"/><circle cx="40" cy="40" r="28" fill="#2f8fe8"/><path d="M12 40h56" stroke="#ffc531" stroke-width="6"/>'),B('বিষুবরেখা','The equator'),1],[svg('<rect width="80" height="80" rx="18" fill="#141a5a"/><circle cx="40" cy="40" r="28" fill="#2f8fe8"/><path d="M40 12v56" stroke="#ff5b5b" stroke-width="6"/>'),B('মূল মধ্যরেখা','The prime meridian')]]},
       {q:B('উত্তর মেরুর অক্ষাংশ কত?','What is the latitude of the North Pole?'),o:[[0,B('০°','0°')],[90,B('৯০°','90°'),1],[180,B('১৮০°','180°')]]}]};

/* ---------- LT: time zones ---------- */
const GT=new THREE.Group();
const globeT=M(new THREE.SphereGeometry(5,96,64),toon(0xffffff,contTex,{gradientMap:mkGrad([40,120,255])}),1.02);globeT.userData.pick=true;GT.add(globeT);
const atT=atmo(5.6,'#7fc4ff');atT.raycast=()=>{};GT.add(atT);
const bandsT=new THREE.Group();for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(5.035,6,24,(i/24)*TAU,TAU/24,.02,Math.PI-.04),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(i/24,.85,.6),transparent:true,opacity:.3,depthWrite:false}));m.rotation.y=-Math.PI/2;bandsT.add(m)}globeT.add(bandsT);
const sunT=makeSun(2.2);sunT.position.set(34,0,0);GT.add(sunT);
const dawnT=new THREE.Mesh(new THREE.TorusGeometry(5.09,.07,8,90,Math.PI),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.1,.3)}));dawnT.rotation.y=Math.PI/2;dawnT.rotation.z=Math.PI/2;GT.add(dawnT);
const dawnA=new THREE.Object3D();dawnA.position.set(0,0,5.6);GT.add(dawnA);const dawnL=addLabel(dawnA,B('এখানে এখন ফজর','Fajr is happening here'),'big',0,GT);dawnL.show=false;
const CITY=[{k:'c_dhaka',n:B('ঢাকা','Dhaka'),lat:23.8,lon:90.4,z:6,c:0xff4d4d},{k:'c_makkah',n:B('মক্কা','Makkah'),lat:21.4,lon:39.8,z:3,c:0x1a1a1a},{k:'c_london',n:B('লন্ডন','London'),lat:51.5,lon:-.1,z:0,c:0x54b8ff},{k:'c_newyork',n:B('নিউ ইয়র্ক','New York'),lat:40.7,lon:-74,z:-5,c:0x57c46a},{k:'c_tokyo',n:B('টোকিও','Tokyo'),lat:35.7,lon:139.7,z:9,c:0xffc531}];
CITY.forEach(c=>{const p=pin(c.c);p.userData.pick=true;p.userData.city=c;standOn(p,globeT,ll(c.lat,c.lon,5));c.p=p;c.L=addLabel(p,c.n,'',0,GT);c.L.face=globeT});
let utc=6,autoT=true;
const hm=h=>{h=((h%24)+24)%24;const H=Math.floor(h),m=Math.floor((h-H)*60/5)*5;return [H,m]};
const partBn=H=>H<4?'রাত':H<6?'ভোর':H<12?'সকাল':H<15?'দুপুর':H<18?'বিকেল':H<19?'সন্ধ্যা':'রাত';
const partEn=H=>H<12?'AM':'PM';
const tStr=h=>{const [H,m]=hm(h);const h12=H%12||12,mm=String(m).padStart(2,'0');return B(`${partBn(H)} ${bnD(h12)}:${bnD(mm)}`,`${h12}:${mm} ${partEn(H)}`)};
function setUTC(v){utc=((v%24)+24)%24;const lonS=(12-utc)*15;const p=(lonS+180)/360*TAU;globeT.rotation.y=Math.PI-p}
function tapT(r){const p=pickIn(CITY.map(c=>c.p));if(!p)return;const c=p.obj.userData.city;const s=tStr(utc+c.z);blip(760);setCap({bn:c.n.bn+'-এ এখন '+s.bn+'।',en:'In '+c.n.en+' it is now '+s.en+'.'},true);showInfo(c.k)}
function drawClocks(x,w,h){x.clearRect(0,0,w,h);const n=CITY.length,cw=w/n,R=Math.min(cw*.36,h*.3);
 CITY.forEach((c,i)=>{const cx=cw*(i+.5),cy=h*.42;const [H,m]=hm(utc+c.z);const day=H>=6&&H<18;x.fillStyle=day?'#fff3c4':'#22285e';x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle='#1d1a4a';x.stroke();
  const col=day?'#1d1a4a':'#fff8e8';x.strokeStyle=col;x.lineCap='round';const ha=((H%12)+m/60)/12*TAU-Math.PI/2,ma=m/60*TAU-Math.PI/2;
  x.lineWidth=4;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(ha)*R*.5,cy+Math.sin(ha)*R*.5);x.stroke();x.lineWidth=2.5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(ma)*R*.78,cy+Math.sin(ma)*R*.78);x.stroke();
  x.fillStyle='#ff6b5b';x.beginPath();x.arc(cx,cy,3,0,TAU);x.fill();x.fillStyle='#1d1a4a';x.font=`700 ${Math.round(Math.min(15,cw*.2))}px "Baloo Da 2",sans-serif`;x.textAlign='center';x.fillText(T(c.n),cx,h*.88)});
 const d=tStr(utc+6);return {big:{bn:'ঢাকা: '+d.bn,en:'Dhaka: '+d.en},sm:B('প্রতি ১৫° = ১ ঘণ্টা','Every 15° = 1 hour')}}
const LT={id:'time',g:GT,icon:LIC.clock,t:B('সময়ের হিসাব — টাইম জোন','Telling Time Around the World'),
 env:{...SPACE_G,hemi:.12,dir:{pos:V(40,0,0),i:3},minD:8,maxD:40},
 home:()=>flyTo(portrait()?V(6,10,26):V(5,7,16),V(0,0,0)),
 enter:()=>{autoT=true;setUTC(6);bandsT.visible=false;dawnT.visible=false;dawnL.show=false},
 inset:{h:B('পৃথিবীর ঘড়ি','World clocks'),draw:drawClocks},
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#22285e"/><path d="M50 20a22 22 0 1 0 12 36 18 18 0 0 1-12-36z" fill="#fff3c4"/>'),r:IC.sun,bg:'linear-gradient(90deg,#22285e,#ff9a5c 25%,#ffd84d 50%,#ff9a5c 75%,#22285e)',input:v=>{autoT=false;setUTC(v*24)},value:()=>utc/24},
 steps:[
  {t:B('পৃথিবী লাটিমের মতো ঘোরে — একবার পুরো ঘুরতে ২৪ ঘণ্টা লাগে। সূর্যের দিকে যে পাশ, সেখানে দিন; উল্টো পাশে রাত।','Earth spins like a top — one full turn takes 24 hours. The side facing the Sun has day; the other side has night.'),go:()=>{autoT=true;bandsT.visible=false;dawnT.visible=false;dawnL.show=false;LT.home()}},
  {t:B('পৃথিবী গোল — চারপাশে ৩৬০°। ২৪ ঘণ্টায় ৩৬০° ঘোরে, তাহলে ১ ঘণ্টায় ৩৬০ ÷ ২৪ = ১৫°! প্রতিটা রঙিন ফালি ১ ঘণ্টার সমান।','Earth is round — 360° all the way around. It turns 360° in 24 hours, so in 1 hour it turns 360 ÷ 24 = 15°! Each coloured slice is one hour.'),go:()=>{autoT=true;bandsT.visible=true;dawnT.visible=false;flyTo(V(0,16,10),V(0,0,0))}},
  {t:B('পৃথিবী পশ্চিম থেকে পূর্বে ঘোরে, তাই পূর্বের দেশে সূর্য আগে ওঠে। ঢাকা মক্কার চেয়ে প্রায় ৫০° পূর্বে — ৫০ ÷ ১৫ ≈ ৩ ঘণ্টা। তাই ঢাকায় দুপুর ১২টা হলে মক্কায় সকাল ৯টা!','Earth turns from west to east, so the Sun rises first in the east. Dhaka is about 50° east of Makkah — 50 ÷ 15 ≈ 3 hours. So when it is 12 noon in Dhaka, it is 9 in the morning in Makkah!'),go:()=>{autoT=false;setUTC(6);bandsT.visible=true;flyTo(V(9,6,12),V(0,1,0))}},
  {t:B('হিসাব করো! ঢাকায় এখন রাত ৯টা। মক্কায় কয়টা বাজে?','Work it out! It is 9 at night in Dhaka. What time is it in Makkah?'),go:()=>{autoT=false;setUTC(15);bandsT.visible=true;
   const ans=ok=>()=>{if(ok){blip(880,.3);setCap(B('ঠিক! ৯ − ৩ = ৬। মক্কায় এখন সন্ধ্যা ৬টা — মাগরিবের সময়ের কাছাকাছি।','Right! 9 − 3 = 6. It is 6 in the evening in Makkah — close to Maghrib time.'),true)}else{blip(300,.2,'triangle');setCap(B('আবার ভাবো — মক্কা ঢাকার ৩ ঘণ্টা পেছনে।','Think again — Makkah is 3 hours behind Dhaka.'),true)}};
   tray([{ic:LIC.clock,t:B('সন্ধ্যা ৬টা','6 PM'),on:ans(1)},{ic:LIC.clock,t:B('রাত ১২টা','12 midnight'),on:ans(0)},{ic:LIC.clock,t:B('রাত ৯টা','9 PM'),on:ans(0)}])},keepTray:true},
  {t:B('মজার কথা: পৃথিবী ঘুরছে বলে কোথাও না কোথাও সবসময় ভোর হচ্ছে — সোনালি রেখাটা দেখো। তাই পৃথিবীর কোথাও না কোথাও সবসময় ফজরের আজান হচ্ছে!','Fun fact: because Earth keeps turning, it is always dawn somewhere — watch the golden line. So somewhere on Earth, the Fajr adhan is always being called!'),go:()=>{autoT=true;bandsT.visible=false;dawnT.visible=true;dawnL.show=true;flyTo(portrait()?V(-6,8,24):V(-5,6,15),V(0,0,0))}},
  {t:B('এবার তুমি! স্লাইডার টেনে পৃথিবী ঘোরাও আর ঘড়িগুলো দেখো। কোনো শহরের পিনে ছুঁলে সেখানকার সময় শুনবে।','Your turn! Drag the slider to turn the Earth and watch the clocks. Tap a city pin to hear its time.'),go:()=>{autoT=false;bandsT.visible=false;dawnT.visible=false;dawnL.show=false;LT.home()},hint:B('স্লাইডার টানো • শহরে ট্যাপ করো','Drag the slider • tap a city')}],
 onTap:r=>tapT(r),
 update:(dt,t)=>{if(autoT&&playing)setUTC(utc+dt*.9);sunT.userData.core&&(sunT.userData.core.rotation.y+=dt*.05)},
 ayah:{ref:[[36,37]],sn:B('সূরা ইয়াসীন','Surah Ya-Sin'),ar:'وَءَايَةٞ لَّهُمُ ٱلَّيۡلُ نَسۡلَخُ مِنۡهُ ٱلنَّهَارَ فَإِذَا هُم مُّظۡلِمُونَ',bn:'তাদের জন্যে এক নিদর্শন রাত্রি, আমি তা থেকে দিনকে অপসারিত করি, তখনই তারা অন্ধকারে থেকে যায়।',en:'And a sign for them is the night. We remove from it [the light of] day, so they are [left] in darkness.',think:B('দিন আর রাত পালা করে আসে — একটুও দেরি হয় না। আল্লাহর এই নিখুঁত ঘড়ি দেখেই আমরা নামাজের সময় হিসাব করি।','Day and night take turns and are never late. We use Allah\'s perfect clock to work out our salah times.')},
 quiz:[{q:B('পৃথিবী ১ ঘণ্টায় কত ডিগ্রি ঘোরে?','How many degrees does Earth turn in 1 hour?'),o:[[15,B('১৫°','15°'),1],[24,B('২৪°','24°')],[60,B('৬০°','60°')]]},
       {q:B('ঢাকায় দুপুর ১২টা হলে মক্কায় কয়টা?','When it is 12 noon in Dhaka, what time is it in Makkah?'),o:[[9,B('সকাল ৯টা','9 AM'),1],[3,B('বিকেল ৩টা','3 PM')],[12,B('দুপুর ১২টা','12 noon')]]}]};

/* ---------- LG: how land is made ---------- */
const GG=new THREE.Group();
const BW=28,BD=18,NX=140,NZ=90;
const landG=new THREE.PlaneGeometry(BW,BD,NX,NZ);landG.rotateX(-Math.PI/2);landG.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(landG.attributes.position.count*3),3));
const land=new THREE.Mesh(landG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));GG.add(land);
const WR=26;const mkWall=(n)=>{const g=new THREE.PlaneGeometry(1,1,n,WR);g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3));return g};
const wallF=new THREE.Mesh(mkWall(NX),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));GG.add(wallF);
const wallR=new THREE.Mesh(mkWall(NZ),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));GG.add(wallR);
const seaG=new THREE.Mesh(new THREE.BoxGeometry(BW,1,BD),new THREE.MeshStandardMaterial({color:0x1866d0,emissive:0x0a2a60,transparent:true,opacity:.72,roughness:.35,depthWrite:false}));GG.add(seaG);
const LAY=['#8a5a3a','#d9a066','#c07a4a','#ecc890','#a8744a','#d4b080','#9c6b4a','#e0b276'].map(c=>new THREE.Color(c));const MAG=new THREE.Color('#ff7a3a');
let gMode=0,gK=0,gAuto=false;
function hG(x,z,k,mode){if(mode===0){const r=Math.exp(-Math.pow(x/(2.2+1.2*k),2));return .6+(fbm(x*.3,z*.3,3)-.5)*.3+k*r*(4.6+3.2*ridgeN(z*.22+4,x*.25))}
 if(mode===1){const r=Math.hypot(x,z);let h=-2.6+(fbm(x*.25,z*.25,3)-.5)*.6;const cone=Math.pow(Math.max(0,1-r/(5+2.2*k)),1.35);h+=k*9.2*cone;h-=k*1.4*Math.exp(-Math.pow(r/1.1,2));return h}
 let h=z<-3?1.1+(fbm(x*.3,z*.3,3)-.5)*.3:lerp(1.1,-1.8,sst(-3,3,z));const fz=z+3,ang=Math.atan2(x,fz),rr=Math.hypot(x,fz);
 if(fz>0){const reach=1+11*k;const fan=sst(reach,reach-2.5,rr)*sst(1.15,.7,Math.abs(ang));h=Math.max(h,lerp(h,.45+(fbm(x*.5,z*.5,3)-.5)*.18,fan))}
 const ch=[-.62,0,.62].map(a=>Math.abs(Math.sin(ang-a))*rr).reduce((a,b)=>Math.min(a,b));if(fz>0&&rr<1+11*k)h=Math.min(h,lerp(-.25,h,sst(.25,.7,ch)));if(z<-2.6)h=Math.min(h,lerp(-.3,h,sst(.35,.9,Math.abs(x))));return h}
function colG(c,x,z,h,k,mode){if(mode===1){if(h<-.05)c.set('#4a3a36').lerp(new THREE.Color('#2a2422'),.3);else if(h<.35)c.set('#ecdca4');else{c.set('#3c302c');const g=clamp((k-.7)/.3,0,1);c.lerp(new THREE.Color(fbm(x,z,2)>.5?'#57c46a':'#3fa85a'),g*sst(.4,1.2,h)*(h<4.5?1:.3))}if(k<.92&&Math.hypot(x,z)<1.5&&h>0)c.lerp(MAG,.8);return}
 if(mode===0){c.set(fbm(x*.4,z*.4,2)>.5?'#63c45c':'#4fae52');if(x>0)c.lerp(new THREE.Color('#9ad86c'),.25);if(h>2.6)c.lerp(new THREE.Color('#8a7d70'),sst(2.6,4,h));if(h>5.2)c.lerp(new THREE.Color('#f6f9ff'),sst(5.2,6,h));return}
 if(h<-.05)c.set('#b8a27a');else if(h<.4&&z>-3)c.set('#7ea85a').lerp(new THREE.Color('#c8b48a'),.35);else c.set('#57b85a')}
function wallCol(c,top,y,mode){if(y<-4.3&&mode!==1){c.copy(MAG);return}c.copy(LAY[((Math.floor((top-y)/.62)%LAY.length)+LAY.length)%LAY.length])}
function buildG(){const k=gK,mode=gMode,p=landG.attributes.position,col=landG.attributes.color,c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hG(x,z,k,mode);p.setY(i,h);colG(c,x,z,h,k,mode);col.setXYZ(i,c.r,c.g,c.b)}p.needsUpdate=true;col.needsUpdate=true;landG.computeVertexNormals();
 const doWall=(m,n,fx)=>{const g=m.geometry,P=g.attributes.position,C=g.attributes.color;for(let j=0;j<=WR;j++)for(let i=0;i<=n;i++){const idx=j*(n+1)+i,s=i/n;const [x,z]=fx(s);const top=hG(x,z,k,mode);const y=lerp(top,-5,j/WR);P.setXYZ(idx,x,y,z);wallCol(c,top,y,mode);
   if(mode===1&&Math.hypot(x,z)<.9&&k<.92)c.lerp(MAG,.9);C.setXYZ(idx,c.r,c.g,c.b)}P.needsUpdate=true;C.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()};
 doWall(wallF,NX,s=>[-BW/2+s*BW,BD/2]);doWall(wallR,NZ,s=>[BW/2,BD/2-s*BD]);
 seaG.visible=mode!==0;seaG.scale.y=5;seaG.position.y=-2.5+.02;lavaG.visible=mode===1&&k>.03&&k<.93;if(lavaG.visible)lavaG.position.y=hG(0,0,k,1)+.6;
 palmsG.forEach((p,i)=>{p.visible=mode===1&&k>.86+i*.02;if(p.visible){const a=i*2.1,r=3.2+i%2;const x=Math.cos(a)*r,z=Math.sin(a)*r;p.position.set(x,hG(x,z,k,1),z)}});
 arrowsG.forEach((a,i)=>{a.visible=mode===0;a.position.x=(i?1:-1)*(10-k*3.5)});gYears()}
const lavaG=glowSprite('rgba(255,140,60,1)',4);GG.add(lavaG);
const lavaP=[];for(let i=0;i<40;i++){const s=M(new THREE.SphereGeometry(.12,8,6),0xff6a2a,0);s.material=new THREE.MeshBasicMaterial({color:new THREE.Color(2,.7,.2)});s.userData={v:V(0,0,0),t:rnd()*2};lavaG.add(s);lavaP.push(s)}
const palmsG=[0,1,2,3,4].map(()=>{const p=palm(.5);GG.add(p);return p});
const arrowsG=[0,1].map(i=>{const g=new THREE.Group();const sh=M(new THREE.CylinderGeometry(.35,.35,3,12),0xffc531,1.08);sh.rotation.z=Math.PI/2;const hd=M(new THREE.ConeGeometry(.8,1.4,16),0xffc531,1.08);hd.rotation.z=i?Math.PI/2:-Math.PI/2;hd.position.x=i?-2:2;g.add(sh,hd);g.position.set(0,2.5,BD/2+1.2);GG.add(g);return g});
const sedG=new THREE.BufferGeometry();{const a=new Float32Array(160*3);sedG.setAttribute('position',new THREE.BufferAttribute(a,3))}const sedP=new THREE.Points(sedG,new THREE.PointsMaterial({color:0x8a5a32,size:.22}));sedP.frustumCulled=false;GG.add(sedP);const sedT=[...Array(160)].map(()=>({t:rnd(),c:Math.floor(rnd()*3)}));
const yrsTxt=()=>{const max=[5e7,1e6,1e4][gMode],v=gK*max;if(gMode===0){const c=v/1e7;return B(`প্রায় ${bnD(c.toFixed(1))} কোটি বছর`,`about ${Math.round(v/1e6)} million years`)}if(gMode===1){const l=v/1e5;return B(`প্রায় ${bnD(l.toFixed(1))} লক্ষ বছর`,`about ${(v/1e6).toFixed(2)} million years`)}return B(`প্রায় ${bnD(Math.round(v/100)*100)} বছর`,`about ${Math.round(v/100)*100} years`)};
function gYears(){}
function setGMode(m,k=0,auto=false){gMode=m;gK=k;gAuto=auto;buildG()}
const GNAME=[B('পর্বত তৈরি','Making mountains'),B('আগ্নেয় দ্বীপ','Volcano island'),B('নদীর ব-দ্বীপ','River delta')];
const LG={id:'landmake',g:GG,icon:LIC.make,t:B('জমি কীভাবে তৈরি হয়','How Land Is Made'),
 env:{...DAY,minD:10,maxD:70,maxP:1.45},
 home:()=>flyTo(portrait()?V(22,26,44):V(18,17,30),V(0,0,0)),
 enter:()=>{setGMode(0,0)},
 inset:{h:B('সময় পেরিয়েছে','Time passed'),draw:(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#ffffff33';x.fillRect(12,h*.42,w-24,14);x.fillStyle=['#ffc531','#ff7a3a','#54b8ff'][gMode];x.fillRect(12,h*.42,(w-24)*gK,14);x.strokeStyle='#1d1a4a';x.lineWidth=2;x.strokeRect(12,h*.42,w-24,14);return {big:yrsTxt(),sm:GNAME[gMode]}}},
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M8 58h64" stroke="#57c46a" stroke-width="10"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M6 66l22-36 10 14 10-20 26 42z" fill="#8a7d70" stroke="#1d1a4a" stroke-width="3"/><path d="M38 44l10-20 6 10-6-2z" fill="#fff"/>'),bg:'linear-gradient(90deg,#9ad86c,#ffc531 50%,#ff7a3a)',input:v=>{gAuto=false;gK=v;buildG()},value:()=>gK},
 steps:[
  {t:B('আমাদের পায়ের নিচের মাটি অনেক স্তরে সাজানো — ঠিক কেকের মতো! পাশে তাকাও, রঙিন স্তরগুলো দেখো। একদম নিচে আছে গরম গলিত পাথর।','The ground under our feet is made of many layers — just like a cake! Look at the side and see the coloured layers. Right at the bottom is hot melted rock.'),go:()=>{setGMode(0,0);flyTo(V(6,6,26),V(0,-1,6))}},
  {t:B('পৃথিবীর উপরের শক্ত খোলসটা কয়েকটা বিশাল টুকরোয় ভাগ করা — এদের বলে প্লেট। প্লেটগুলো খুব খুব ধীরে নড়ে, নখ যত ধীরে বাড়ে প্রায় তত ধীরে!','Earth\'s hard outer shell is broken into a few giant pieces called plates. The plates move very, very slowly — about as slowly as your fingernails grow!'),go:()=>{setGMode(0,.05);LG.home()}},
  {t:B('দুটো প্লেট যখন একে অন্যকে ধাক্কা দেয়, মাঝখানের মাটি ভাঁজ হয়ে উপরে উঠে যায় — এভাবেই পর্বত তৈরি হয়! হিমালয় পর্বত এভাবেই তৈরি হয়েছে।','When two plates push into each other, the land in the middle folds and rises up — that is how mountains are made! The Himalaya mountains were made this way.'),go:()=>{setGMode(0,0,true);flyTo(V(14,13,24),V(0,1.5,0))}},
  {t:B('সাগরের তলায় আগ্নেয়গিরি থেকে গরম গলিত পাথর — লাভা — বের হয়। লাভা ঠান্ডা হয়ে জমতে জমতে একসময় পানির উপরে উঠে দ্বীপ হয়ে যায়। তারপর গাছ জন্মায়!','Under the sea, a volcano pushes out hot melted rock called lava. The lava cools and piles up until one day it rises above the water as an island. Then plants grow!'),go:()=>{setGMode(1,0,true);flyTo(V(14,12,24),V(0,1,0))}},
  {t:B('নদী পাহাড় থেকে মাটি আর বালু বয়ে আনে। সাগরে পৌঁছে সেই মাটি জমে জমে নতুন জমি তৈরি হয় — ব-দ্বীপ। আমাদের বাংলাদেশের বেশিরভাগ জমি এভাবেই তৈরি!','Rivers carry mud and sand down from the mountains. At the sea the mud settles and builds new land — a delta. Most of our Bangladesh was made this way!'),go:()=>{setGMode(2,0,true);flyTo(V(10,15,22),V(0,0,2))}},
  {t:B('এসব হতে হাজার হাজার, এমনকি লাখ লাখ বছর লাগে। এবার তুমি! একটা বেছে নাও আর স্লাইডার টেনে সময় এগিয়ে নাও।','All this takes thousands, even millions of years. Your turn! Pick one and drag the slider to move time forward.'),
   go:()=>{setGMode(0,.6);LG.home();tray([{ic:LIC.make,t:GNAME[0],on:()=>setGMode(0,0,true)},{ic:LIC.land,t:GNAME[1],on:()=>setGMode(1,0,true)},{ic:LIC.river,t:GNAME[2],on:()=>setGMode(2,0,true)}],0)},keepTray:true,hint:B('বেছে নাও • স্লাইডার টানো','Pick one • drag the slider')}],
 update:(dt,t)=>{if(gAuto&&playing&&gK<1){gK=Math.min(1,gK+dt*.11);buildG()}
  if(lavaG.visible){lavaG.material.opacity=.7+.3*Math.sin(t*9);lavaP.forEach(s=>{const d=s.userData;d.t+=dt;if(d.t>1.4||s.position.y<-1){d.t=0;s.position.set(0,0,0);d.v.set((rnd()-.5)*3,4+rnd()*3,(rnd()-.5)*3)}d.v.y-=dt*9;s.position.addScaledVector(d.v,dt)})}
  sedP.visible=gMode===2&&gK<1&&gK>0;if(sedP.visible){const a=sedG.attributes.position.array;sedT.forEach((s,i)=>{s.t+=dt*.25;if(s.t>1){s.t=0;s.c=Math.floor(rnd()*3)}const ang=[-.62,0,.62][s.c],L=1+11*gK;let x,z;if(s.t<.4){x=0;z=lerp(-9,-3,s.t/.4)}else{const r=(s.t-.4)/.6*L;x=Math.sin(ang)*r;z=-3+Math.cos(ang)*r}a[i*3]=x+(rnd()-.5)*.2;a[i*3+1]=Math.max(hG(x,z,gK,2),0)+.12;a[i*3+2]=z});sedG.attributes.position.needsUpdate=true}},
 ayah:{ref:[[13,3]],sn:B('সূরা আর-রা\'দ','Surah Ar-Ra\'d'),ar:'وَهُوَ ٱلَّذِي مَدَّ ٱلۡأَرۡضَ وَجَعَلَ فِيهَا رَوَٰسِيَ وَأَنۡهَٰرٗاۖ وَمِن كُلِّ ٱلثَّمَرَٰتِ جَعَلَ فِيهَا زَوۡجَيۡنِ ٱثۡنَيۡنِۖ يُغۡشِي ٱلَّيۡلَ ٱلنَّهَارَۚ إِنَّ فِي ذَٰلِكَ لَأٓيَٰتٖ لِّقَوۡمٖ يَتَفَكَّرُونَ',bn:'তিনিই ভুমন্ডলকে বিস্তৃত করেছেন এবং তাতে পাহাড় পর্বত ও নদ-নদী স্থাপন করেছেন এবং প্রত্যেক ফলের মধ্যে দু’দু প্রকার সৃষ্টি করে রেখেছেন। তিনি দিনকে রাত্রি দ্বারা আবৃত করেন। এতে তাদের জন্যে নিদর্শণ রয়েছে, যারা চিন্তা করে।',en:'And it is He who spread the earth and placed therein firmly set mountains and rivers; and from all of the fruits He made therein two mates; He causes the night to cover the day. Indeed in that are signs for a people who give thought.',think:B('পর্বত, দ্বীপ আর নদীর জমি — আল্লাহ ধীরে ধীরে, নিখুঁতভাবে পৃথিবীকে আমাদের থাকার মতো করে বিছিয়ে দিয়েছেন।','Mountains, islands and river land — Allah spread out the earth slowly and perfectly so that we can live on it.')},
 quiz:[{q:B('দুটো প্লেট ধাক্কা খেলে কী তৈরি হয়?','What forms when two plates push together?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M6 70L40 14l34 56z" fill="#8a7d70" stroke="#1d1a4a" stroke-width="3"/><path d="M30 30l10-16 10 16-10-4z" fill="#fff"/>'),B('পর্বত','Mountains'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M0 50q20-8 40 0t40 0v30H0z" fill="#2f8fe8"/>'),B('সাগর','A sea')]]},
       {q:B('বাংলাদেশের বেশিরভাগ জমি কীভাবে তৈরি?','How was most of Bangladesh\'s land made?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M40 6v26" stroke="#7fd0ff" stroke-width="7"/><path d="M40 30L14 74h52z" fill="#57c46a" stroke="#1d1a4a" stroke-width="3"/>'),B('নদীর মাটি জমে','From river mud'),1],[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M14 74l20-44h12l20 44z" fill="#3c302c" stroke="#1d1a4a" stroke-width="3"/><circle cx="40" cy="22" r="8" fill="#ff7a3a"/>'),B('আগ্নেয়গিরি থেকে','From a volcano')]]}]};

boot({lessons:[L1,LL,LT,LG,L2,L3,L4]});
