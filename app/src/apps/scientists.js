/* ===== Madani Muslim Scientists — al-Khwarizmi, al-Biruni, Mariam al-Ijliya, al-Jazari, Fatima al-Fihri & Ibn Sina ===== */
import * as THREE from 'three';
import {TAU,lerp,clamp,playing,T,bnD,toon,M,glowSprite,kid,mosque,palm,addLabel,flyTo,portrait,V,blip,thud,svg,IC,setCap,tray,textSprite,boot} from '../engine/engine.js';
import {addInfo,_B} from '../engine/info';
import '../engine/info-data';

const B=(bn,en)=>({bn,en});
const DAY={hemi:1,hemiCol:0xfff2dc,hemiGround:0x8a6a4a,dir:{pos:V(10,18,12),i:2},top:'#7cc4ff',bot:'#fff3dc',glow:0,stars:false,bloom:.3,minD:4,maxD:60,maxP:1.45};
const NIGHT={hemi:.45,hemiCol:0x8a96c8,hemiGround:0x2a2a4a,dir:{pos:V(6,10,8),i:1.1},top:'#0b0a2a',bot:'#2a2660',glow:.25,stars:true,bloom:.7,minD:4,maxD:40};
const ICN=(c,p)=>`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="12" fill="${c}"/>${p}</svg>`;
const SIC={alg:ICN('#9a5ae8','<path d="M10 30h28M24 14v16" stroke="#fff" stroke-width="3"/><rect x="9" y="30" width="10" height="6" fill="#ffc531"/><rect x="29" y="30" width="10" height="6" fill="#ffc531"/>'),
 earth:ICN('#2f8fe8','<circle cx="24" cy="30" r="13" fill="#3fa85a"/><path d="M24 17l-4-8h8z" fill="#8a6a4a"/>'),
 astro:ICN('#b07a10','<circle cx="24" cy="26" r="13" fill="#ffc531" stroke="#fff" stroke-width="2"/><circle cx="24" cy="26" r="7" fill="none" stroke="#fff" stroke-width="2"/><circle cx="24" cy="10" r="3" fill="none" stroke="#fff" stroke-width="2"/>'),
 clock:ICN('#1fae6a','<rect x="12" y="22" width="24" height="16" rx="3" fill="#7fd0ff"/><path d="M18 22a6 5 0 0 1 12 0" fill="#fff"/><circle cx="24" cy="12" r="4" fill="#ffc531"/>'),
 book:ICN('#e84a6a','<path d="M10 14h12v22H10zM26 14h12v22H26z" fill="#fff"/><path d="M24 12v26" stroke="#ffc531" stroke-width="3"/>')};
const person=(col)=>{const k=kid(1.7,col);return k};

/* ---------- M1: al-Khwarizmi and the balance (al-jabr) ---------- */
const G1=new THREE.Group();
const floor1=M(new THREE.CylinderGeometry(12,12,.4,48),0xe8d6b0,1.02);floor1.position.y=-.2;G1.add(floor1);
const stand=M(new THREE.CylinderGeometry(.25,.4,4,12),0x8a5a32,1.05);stand.position.y=2;G1.add(stand);
const beamP=new THREE.Group();beamP.position.y=4.1;G1.add(beamP);
const beam1=M(new THREE.BoxGeometry(9,.25,.4),0xb07a10,1.04);beamP.add(beam1);
const pans=[-1,1].map(sd=>{const hang=new THREE.Group();hang.position.x=sd*4.2;beamP.add(hang);const ln=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2,6),new THREE.MeshBasicMaterial({color:0x5a4a3a}));ln.position.y=-1;hang.add(ln);
 const pan=M(new THREE.CylinderGeometry(1.5,1.2,.25,28),0xffc531,1.04);pan.position.y=-2.1;hang.add(pan);const stack=new THREE.Group();stack.position.y=-1.95;hang.add(stack);return {hang,stack}});
const wMat=toon(0xff8a3d),xMat=toon(0x9a5ae8);
const qTex=textSprite('x',{fs:80,col:'#fff',h:.55});
const EQ=[{x:1,l:3,r:7,v:4},{x:2,l:2,r:8,v:3}];
let eq={x:1,l:3,r:7,v:4},eqI=0,solved1=false,tilt1=0;
function fill(stack,nx,nw){stack.clear();let i=0;const put=(o)=>{const row=Math.floor(i/3),col=i%3;o.position.set((col-1)*.82,.36+row*.72,0);stack.add(o);i++};
 for(let k=0;k<nx;k++){const g=new THREE.Group();g.add(M(new THREE.BoxGeometry(.7,.7,.7),xMat,1.06));const s=qTex.clone();s.position.z=.37;g.add(s);put(g)}
 for(let k=0;k<nw;k++)put(M(new THREE.BoxGeometry(.6,.6,.6),wMat,1.06))}
function render1(){fill(pans[0].stack,eq.x,eq.l);fill(pans[1].stack,0,eq.r)}
function loadEq(i){eqI=i;eq={...EQ[i]};solved1=false;render1()}
const lhs=()=>eq.x*eq.v+eq.l;
function op(kind){if(solved1)return;
 if(kind==='both'){if(eq.l<1||eq.r<1){blip(220,.2);setCap(B('একপাশে আর ওজন নেই!','One side has no weights left!'));return}eq.l--;eq.r--;blip(620)}
 else if(kind==='half'){if(eq.x%2||eq.l%2||eq.r%2||eq.x<2){blip(220,.2);setCap(B('এখন দুই ভাগ করা যাবে না — আগে অন্য কাজটা করো।','You can\'t halve this yet — do the other step first.'));return}eq.x/=2;eq.l/=2;eq.r/=2;blip(740)}
 else if(kind==='left'){if(eq.l<1)return;eq.l--;blip(300,.2);setCap(B('উফ! শুধু একপাশ থেকে সরালে দাঁড়িপাল্লা হেলে যায়। দুই পাশে একই কাজ করতে হবে!','Oops! Taking from one side only tips the balance. Do the same to both sides!'))}
 render1();
 if(eq.x===1&&eq.l===0&&lhs()===eq.r){solved1=true;pans[0].stack.children[0].children[1].material=new THREE.SpriteMaterial({map:textSprite(String(eq.v),{fs:80,col:'#fff'}).material.map});
  blip(880,.15);setTimeout(()=>blip(1175,.25),140);setCap(B(`শাবাশ! x = ${bnD(eq.v)}। দুই পাশে একই কাজ করে আমরা অজানা সংখ্যাটা খুঁজে পেলাম — এটাই আল-জাবর!`,`Well done! x = ${eq.v}. By doing the same thing to both sides we found the unknown number — that is al-jabr!`),true)}}
const eqStr=()=>{const xs=eq.x===1?'x':`${eq.x}x`;return eq.l?`${xs} + ${eq.l} = ${eq.r}`:`${xs} = ${eq.r}`};
const opTray=()=>tray([{ic:SIC.alg,t:B('দুই পাশ থেকে ১টা সরাও','Take 1 from both sides'),on:()=>op('both')},{ic:svg('<rect width="80" height="80" rx="18" fill="#1fae6a"/><path d="M40 14v52M18 40h44" stroke="#fff" stroke-width="6"/>'),t:B('দুই পাশ অর্ধেক করো','Halve both sides'),on:()=>op('half')},{ic:svg('<rect width="80" height="80" rx="18" fill="#ff6b6b"/><rect x="14" y="44" width="20" height="14" fill="#fff"/>'),t:B('শুধু বাম থেকে সরাও','Take from the left only'),on:()=>op('left')},{ic:IC.reset||SIC.alg,t:B('আবার শুরু','Start again'),on:()=>loadEq(eqI)}])
const sage1=person(0x2a6ab0);sage1.position.set(-6.5,0,3);sage1.rotation.y=.6;G1.add(sage1);
const L1={id:'khwarizmi',g:G1,icon:SIC.alg,t:B('আল-খাওয়ারিজমি ও দাঁড়িপাল্লা','Al-Khwarizmi and the Balance'),env:DAY,
 home:()=>flyTo(portrait()?V(0,6,20):V(0,5,14),V(0,2.6,0)),
 enter:()=>loadEq(0),
 infoTap:r=>r.intersectObject(sage1,true).length?'m_khwarizmi':null,
 inset:{h:B('সমীকরণ','The equation'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font=`800 ${Math.round(h*.3)}px "Baloo Da 2",sans-serif`;x.textAlign='center';x.fillText(solved1?`x = ${eq.v}`:eqStr(),w/2,h*.6);return {big:solved1?B('মিলে গেছে!','Solved!'):B('x কত?','What is x?'),sm:B('বেগুনি বাক্স = x • কমলা = ১','purple box = x • orange = 1')}}},
 steps:[
  {t:B('প্রায় ১,২০০ বছর আগে বাগদাদের "বায়তুল হিকমাহ" (জ্ঞানের ঘর)-এ কাজ করতেন মুসলিম গণিতবিদ মুহাম্মাদ ইবনে মুসা আল-খাওয়ারিজমি।','About 1,200 years ago the Muslim mathematician Muhammad ibn Musa al-Khwarizmi worked in Baghdad\'s "House of Wisdom".'),go:()=>{loadEq(0);L1.home()}},
  {t:B('তিনি "আল-জাবর" নামে একটা বই লেখেন — সেখান থেকেই এসেছে "অ্যালজেব্রা" (বীজগণিত)। আর তাঁর নামের ল্যাটিন রূপ থেকে এসেছে "অ্যালগরিদম" — ধাপে ধাপে কাজের নিয়ম!','He wrote a book about "al-jabr" — that gave us the word "algebra". And the Latin form of his name gave us "algorithm" — step-by-step instructions!'),go:()=>flyTo(V(-3,4,10),V(-4,2,1))},
  {t:B('দাঁড়িপাল্লা সমান থাকলে দুই পাশের ওজন সমান। বাম পাশে একটা অজানা বাক্স x আর ৩টা ওজন, ডান পাশে ৭টা। x কত? দুই পাশ থেকে একসাথে সরাও!','When the balance is level, both sides weigh the same. The left has a mystery box x and 3 weights; the right has 7. What is x? Take weights from both sides together!'),go:()=>{loadEq(0);L1.home();opTray()},keepTray:true,hint:B('নিচের বোতাম চাপো','Press the buttons below')},
  {t:B('আরেকটা! দুইটা x আর ২টা ওজন = ৮টা ওজন। আগে দুই পাশ থেকে সরাও, তারপর অর্ধেক করো।','Another one! Two x boxes and 2 weights = 8 weights. First take from both sides, then halve both sides.'),go:()=>{loadEq(1);L1.home();opTray()},keepTray:true,hint:B('নিচের বোতাম চাপো','Press the buttons below')},
  {t:B('আল-খাওয়ারিজমির বই ০ থেকে ৯ পর্যন্ত অঙ্ক আর শূন্য (০) দিয়ে হিসাব করা সারা পৃথিবীতে ছড়িয়ে দিতে সাহায্য করে। কুরআন আমাদের ন্যায্য ওজন দিতে বলে — গণিতও শেখায় সমতা!','Al-Khwarizmi\'s books helped spread counting with the digits 0 to 9, including zero, around the world. The Quran tells us to weigh fairly — and maths teaches balance too!'),go:()=>{L1.home()}}],
 update:(dt)=>{const d=clamp((lhs()-eq.r)*.06,-.32,.32);tilt1=lerp(tilt1,d,Math.min(1,dt*4));beamP.rotation.z=tilt1;pans.forEach(p=>p.hang.rotation.z=-tilt1)},
 ayah:{ref:[[55,9]],sn:B('সূরা আর-রহমান','Surah Ar-Rahman'),ar:'وَأَقِيمُواْ ٱلۡوَزۡنَ بِٱلۡقِسۡطِ وَلَا تُخۡسِرُواْ ٱلۡمِيزَانَ',bn:'তোমরা ন্যায্য ওজন কায়েম কর এবং ওজনে কম দিয়ো না।',en:'And establish weight in justice and do not make deficient the balance.',think:B('দাঁড়িপাল্লার দুই পাশ সমান রাখাই অ্যালজেব্রার মূল কথা — আর আল্লাহ আমাদের সব কাজে ন্যায্য থাকতে বলেছেন।','Keeping both sides of the balance equal is the heart of algebra — and Allah tells us to be fair in everything we do.')},
 quiz:[{q:B('"অ্যালগরিদম" শব্দটা কার নাম থেকে এসেছে?','Whose name gave us the word "algorithm"?'),o:[[SIC.alg,B('আল-খাওয়ারিজমি','Al-Khwarizmi'),1],[SIC.earth,B('আল-বিরুনি','Al-Biruni')]]},
       {q:B('x + ২ = ৫ হলে x কত?','If x + 2 = 5, what is x?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#9a5ae8"/><text x="40" y="54" font-size="38" text-anchor="middle" fill="#fff" font-weight="800">3</text>'),B('৩','3'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff8a3d"/><text x="40" y="54" font-size="38" text-anchor="middle" fill="#fff" font-weight="800">7</text>'),B('৭','7')]]}]};

/* ---------- M2: al-Biruni measures the Earth ---------- */
const G2=new THREE.Group();
const R2=5;const earth2=M(new THREE.SphereGeometry(R2,48,32),0x3fa85a,1.01);G2.add(earth2);
const sea2=new THREE.Mesh(new THREE.SphereGeometry(R2*1.003,48,32,0,TAU,Math.PI*.55,Math.PI*.45),toon(0x2f8fe8));G2.add(sea2);
const mtn=M(new THREE.ConeGeometry(1,1,6),0x8a6a4a,1.04,{flatShading:true});G2.add(mtn);
const climber=kid(.35,0xe84a6a);G2.add(climber);
const cyl=new THREE.CylinderGeometry(1,1,1,8);const mk=(c)=>{const m=new THREE.Mesh(cyl,new THREE.MeshBasicMaterial({color:c}));G2.add(m);return m};
const sight=mk(0xffe14a),flat=mk(0xffffff),rad1=mk(0xff8a3d),rad2=mk(0xff8a3d);
function tube(m,a,b,r=.045){m.position.copy(a).lerp(b,.5);m.scale.set(r,a.distanceTo(b),r);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
const hz=glowSprite('rgba(255,230,90,1)',.8);G2.add(hz);
const angA=new THREE.Object3D();G2.add(angA);const angL=addLabel(angA,B('ঝুঁকে পড়ার কোণ','dip angle'),'',0,G2);
const rA=new THREE.Object3D();G2.add(rA);const rL=addLabel(rA,B('পৃথিবীর ব্যাসার্ধ','Earth\'s radius'),'',0,G2);
let h2=1.2,show2=0;
function set2(h){h2=clamp(h,.3,3);const P=V(0,R2+h2,0);mtn.scale.set(.9+h2*.3,h2,.9+h2*.3);mtn.position.y=R2+h2/2-.05;climber.position.set(0,R2+h2-.02,0);
 const phi=Math.acos(R2/(R2+h2));const Tp=V(R2*Math.sin(phi),R2*Math.cos(phi),0);const far=P.clone().add(Tp.clone().sub(P).multiplyScalar(1.25));
 tube(sight,P,far);tube(flat,P,V(far.x+1,R2+h2,0));tube(rad1,V(0,0,0),P);tube(rad2,V(0,0,0),Tp);hz.position.copy(Tp);
 angA.position.set(P.x+2.2,P.y-.25,0);rA.position.copy(Tp).multiplyScalar(.5).add(V(.3,0,.2))}
const dipDeg=()=>Math.acos(R2/(R2+h2))*180/Math.PI;
const L2={id:'biruni',g:G2,icon:SIC.earth,t:B('আল-বিরুনি পৃথিবী মাপলেন','Al-Biruni Measures the Earth'),env:{...DAY,top:'#20306a',bot:'#7cc4ff'},
 home:()=>flyTo(portrait()?V(3,6,26):V(3,5.5,18),V(2,4,0)),
 enter:()=>set2(1.2),
 infoTap:r=>r.intersectObject(climber,true).length||r.intersectObject(mtn,false).length?'m_biruni':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#3fa85a"/><path d="M40 52l-12 14h24z" fill="#8a6a4a"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#3fa85a"/><path d="M40 16l-22 50h44z" fill="#8a6a4a"/>'),bg:'linear-gradient(90deg,#3fa85a,#8a6a4a)',input:v=>set2(.3+v*2.7),value:()=>(h2-.3)/2.7},
 inset:{h:B('ছবিটা বড় করে আঁকা','Drawn much bigger than real'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);x.strokeStyle='#ffe14a';x.lineWidth=3;x.beginPath();x.moveTo(16,h*.3);x.lineTo(w-16,h*.3);x.stroke();const a=Math.min(.6,dipDeg()*Math.PI/180);x.strokeStyle='#ff8a3d';x.beginPath();x.moveTo(16,h*.3);x.lineTo(16+(w-32)*Math.cos(a),h*.3+(w-32)*Math.sin(a));x.stroke();
  return {big:B(`কোণ ≈ ${bnD(dipDeg().toFixed(0))}°`,`angle ≈ ${dipDeg().toFixed(0)}°`),sm:B('আসল কোণ ছিল আধা ডিগ্রিরও কম!','His real angle was less than half a degree!')}}},
 steps:[
  {t:B('প্রায় ১,০০০ বছর আগে আল-বিরুনি ভাবলেন — পুরো পৃথিবী না ঘুরেই কি পৃথিবীর মাপ বের করা যায়?','About 1,000 years ago al-Biruni wondered — can we find the size of the whole Earth without travelling around it?'),go:()=>{set2(1.2);L2.home()}},
  {t:B('প্রথমে তিনি সমভূমি থেকে কোণ মেপে ত্রিভুজের হিসাবে একটা পাহাড়ের উচ্চতা বের করলেন।','First he found the height of a mountain by measuring angles from the plain and using triangles.'),go:()=>flyTo(V(-2,7.5,9),V(0,6,0))},
  {t:B('তারপর পাহাড়ের চূড়া থেকে দিগন্ত দেখলেন। পৃথিবী গোল, তাই দিগন্ত সোজা সমান রেখার একটু নিচে দেখা যায় — এই ছোট্ট কোণটা তিনি মাপলেন।','Then from the top he looked at the horizon. Because the Earth is round, the horizon sits a little below the flat line — he measured that tiny angle.'),go:()=>{show2=1;flyTo(V(4,8,10),V(2.5,5.5,0))}},
  {t:B('পাহাড়ের উচ্চতা আর সেই কোণ দিয়ে ত্রিভুজের হিসাবে তিনি পৃথিবীর ব্যাসার্ধ পেলেন প্রায় ৬,৩৪০ কিমি। আজকের মাপ ৬,৩৭১ কিমি — মাত্র প্রায় ৩০ কিমি পার্থক্য!','From the mountain\'s height and that angle, triangle maths gave him Earth\'s radius: about 6,340 km. Today\'s value is 6,371 km — only about 30 km different!'),go:()=>L2.home()},
  {t:B('এবার তুমি! স্লাইডার দিয়ে পাহাড় উঁচু-নিচু করো। পাহাড় যত উঁচু, কোণ তত বড় — কিন্তু পৃথিবীর মাপ একই থাকে।','Your turn! Make the mountain taller or shorter with the slider. The taller the mountain, the bigger the angle — but the Earth stays the same size.'),go:()=>L2.home(),hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt)=>{if(playing)earth2.rotation.y+=dt*.05},
 ayah:{ref:[[3,190]],sn:B('সূরা আলে ইমরান','Surah Ali \'Imran'),ar:'إِنَّ فِي خَلۡقِ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ وَٱخۡتِلَٰفِ ٱلَّيۡلِ وَٱلنَّهَارِ لَأٓيَٰتٖ لِّأُوْلِي ٱلۡأَلۡبَٰبِ',bn:'নিশ্চয় আসমান ও যমীন সৃষ্টিতে এবং রাত্রি ও দিনের আবর্তনে নিদর্শন রয়েছে বোধ সম্পন্ন লোকদের জন্যে।',en:'Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.',think:B('আল-বিরুনি আকাশ আর পৃথিবী নিয়ে ভাবতেন, মাপতেন — যারা চিন্তা করে, তাদের জন্য সৃষ্টিতে আছে নিদর্শন।','Al-Biruni thought about and measured the heavens and the Earth — creation is full of signs for people who think.')},
 quiz:[{q:B('আল-বিরুনি পৃথিবীর মাপ বের করতে কী ব্যবহার করেছিলেন?','What did al-Biruni use to find the size of the Earth?'),o:[[SIC.earth,B('একটা পাহাড় আর কোণের হিসাব','A mountain and angle maths'),1],[svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M14 50h52l-8 10H22z" fill="#8a5a32"/>'),B('জাহাজে পুরো পৃথিবী ঘুরে','Sailing around the world')]]},
       {q:B('পৃথিবী গোল বলে চূড়া থেকে দিগন্ত কোথায় দেখা যায়?','Because the Earth is round, where is the horizon from a mountain top?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M10 30h60" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/><path d="M10 30l60 14" stroke="#ffe14a" stroke-width="5"/>'),B('সমান রেখার একটু নিচে','A little below the flat line'),1],[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M10 50h60" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/><path d="M10 50l60 -14" stroke="#ffe14a" stroke-width="5"/>'),B('সমান রেখার ওপরে','Above the flat line')]]}]};

/* ---------- M3: Mariam al-Ijliya and the astrolabe ---------- */
const G3=new THREE.Group();
const ground3=M(new THREE.CylinderGeometry(10,10,.3,40),0x3a3470,1.02);ground3.position.y=-.15;G3.add(ground3);
const astro=new THREE.Group();astro.position.set(0,3.6,0);G3.add(astro);
const brass=0xd9a441;
const mater=M(new THREE.CylinderGeometry(2.6,2.6,.22,64),brass,1.03);mater.rotation.x=Math.PI/2;astro.add(mater);
const plate=new THREE.Mesh(new THREE.CircleGeometry(2.3,64),toon(0xf3d68a));plate.position.z=.115;astro.add(plate);
{for(let i=1;i<=5;i++){const r=i*.42;const c=new THREE.Mesh(new THREE.RingGeometry(r-.02,r+.02,64),new THREE.MeshBasicMaterial({color:0x8a5a10}));c.position.z=.12;astro.add(c)}for(let i=0;i<24;i++){const a=i/24*TAU;const t=new THREE.Mesh(new THREE.BoxGeometry(.04,.25,.01),new THREE.MeshBasicMaterial({color:0x5a3a10}));t.position.set(Math.sin(a)*2.45,Math.cos(a)*2.45,.12);t.rotation.z=-a;astro.add(t)}}
const throne=M(new THREE.TorusGeometry(.4,.1,10,24),brass,1.06);throne.position.y=2.95;astro.add(throne);
const rete=new THREE.Group();rete.position.z=.2;astro.add(rete);
{const ec=new THREE.Mesh(new THREE.TorusGeometry(1.35,.07,8,64),toon(0xb07a10));ec.position.y=.5;rete.add(ec);const rim=new THREE.Mesh(new THREE.TorusGeometry(2.25,.08,8,64),toon(0xb07a10));rete.add(rim);
 for(let i=0;i<6;i++){const a=i/6*TAU;const s=new THREE.Mesh(new THREE.BoxGeometry(.07,2.2,.05),toon(0xb07a10));s.position.set(Math.sin(a)*1.1,Math.cos(a)*1.1,0);s.rotation.z=-a;rete.add(s)}}
const STARS3=[[B('লুব্ধক','Sirius'),.4,1.8],[B('ভেগা','Vega'),2.1,1.5],[B('আলতাইর','Altair'),3.4,1.3],[B('আলদেবারান','Aldebaran'),4.8,1.9]];
const pointers=STARS3.map(([nm,a,r])=>{const p=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,4),toon(0xfff3c4));p.position.set(Math.sin(a)*r,Math.cos(a)*r,.05);p.rotation.z=-a+Math.PI;rete.add(p);const gl=glowSprite('rgba(255,240,170,1)',.6);gl.position.copy(p.position);rete.add(gl);const L=addLabel(p,nm,'',.5,G3);L.show=false;return L});
const alid=M(new THREE.BoxGeometry(5,.22,.06),0x8a5a10,1.04);alid.position.z=-.16;astro.add(alid);
const maker=person(0x6a4ab0);maker.position.set(-4.2,0,1.2);maker.rotation.y=.8;G3.add(maker);
const shelf=new THREE.Group();for(let i=0;i<3;i++){const d=M(new THREE.CylinderGeometry(.45,.45,.1,24),brass,1.06);d.rotation.x=Math.PI/2;d.position.set(4+i*1.1,.6+((i%2)*.1),.5);shelf.add(d)}const tbl=M(new THREE.BoxGeometry(4,.2,1.6),0x8a5a32,1.03);tbl.position.set(5.1,.1,.5);shelf.add(tbl);G3.add(shelf);
let hr3=21,spin3=false;
const setHr=h=>{hr3=((h-18)%12+12)%12+18;rete.rotation.z=-(hr3-18)/24*TAU};
const L3={id:'astrolabe',g:G3,icon:SIC.astro,t:B('মারইয়াম আল-ইজলিয়া ও অ্যাস্ট্রোল্যাব','Mariam al-Ijliya and the Astrolabe'),env:NIGHT,
 home:()=>flyTo(portrait()?V(0,4.5,16):V(0,4,11),V(0,3.2,0)),
 enter:()=>{setHr(21);spin3=false;pointers.forEach(p=>p.show=false)},
 infoTap:r=>r.intersectObject(maker,true).length?'m_mariam':r.intersectObject(astro,true).length?'m_astrolabe':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#2a2660"/><circle cx="40" cy="40" r="14" fill="#ffc531"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#0b0a2a"/><path d="M48 24a16 16 0 1 0 0 32 12 12 0 1 1 0-32z" fill="#fff3c4"/>'),bg:'linear-gradient(90deg,#2a2660,#0b0a2a)',input:v=>{spin3=false;setHr(18+v*11.99)},value:()=>(hr3-18)/12},
 inset:{h:B('রাতের সময়','Time of night'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const cx=w/2,cy=h*.45,r=h*.3;x.strokeStyle='#ffc531';x.lineWidth=3;x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke();const a=(hr3%12)/12*TAU;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.sin(a)*r*.8,cy-Math.cos(a)*r*.8);x.stroke();
  const H=Math.floor(hr3)%24,mm=Math.floor((hr3%1)*60/10)*10,h12=H%12||12;return {big:B(`রাত ${bnD(h12)}:${bnD(String(mm).padStart(2,'0'))}`,`${h12}:${String(mm).padStart(2,'0')} ${H<12?'AM':'PM'}`),sm:B('তারা দেখে সময় বলা','telling time from the stars')}}},
 steps:[
  {t:B('প্রায় ১,১০০ বছর আগে সিরিয়ার আলেপ্পো শহরে থাকতেন মারইয়াম আল-ইজলিয়া। তিনি বাবার কাছে শিখে অ্যাস্ট্রোল্যাব বানাতেন — এত সুন্দর যে শাসক সাইফুদ্দৌলা তাঁকে কাজে রাখেন।','About 1,100 years ago, in the city of Aleppo in Syria, lived Mariam al-Ijliya. She learned from her father to make astrolabes — so well that the ruler Sayf al-Dawla employed her.'),go:()=>{setHr(21);L3.home()}},
  {t:B('অ্যাস্ট্রোল্যাব হলো হাতে ধরা আকাশের মানচিত্র! ওপরের জালির মতো অংশে উজ্জ্বল তারার জন্য কাঁটা আছে — আকাশ যেমন ঘোরে, এটাও তেমন ঘোরে।','An astrolabe is a map of the sky you can hold! The lacy top part has pointers for bright stars, and it turns just as the sky turns.'),go:()=>{pointers.forEach(p=>p.show=true);spin3=true;flyTo(V(1,4,7),V(0,3.6,0))}},
  {t:B('পেছনের দণ্ড দিয়ে কোনো তারার উচ্চতা মাপলে জানা যায় রাতের সময়, দিক, নামাজের সময় আর কিবলার দিক।','Measure a star\'s height with the sighting rule on the back, and you can find the time at night, directions, prayer times and the direction of the qibla.'),go:()=>{spin3=false;flyTo(V(-6,4.5,4),V(0,3.6,0))}},
  {t:B('আজ মহাকাশের একটা গ্রহাণুর নাম তাঁর নামে রাখা হয়েছে: "৭০৬০ আল-ইজলিয়া"।','Today an asteroid in space is named after her: "7060 Al-\'Ijliya".'),go:()=>{spin3=true;L3.home()}},
  {t:B('এবার তুমি! স্লাইডার দিয়ে জালিটা ঘোরাও — তারাগুলো আকাশে কোথায় যাবে দেখো। মানুষ বা অ্যাস্ট্রোল্যাবে ট্যাপ করো।','Your turn! Turn the rete with the slider — see where the stars move in the sky. Tap the person or the astrolabe.'),go:()=>{spin3=false;pointers.forEach(p=>p.show=true);L3.home()},hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt)=>{if(spin3&&playing)setHr(hr3+dt*.6);astro.rotation.y=Math.sin(performance.now()/3000)*.12},
 ayah:{ref:[[6,97]],sn:B('সূরা আল-আনআম','Surah Al-An\'am'),ar:'وَهُوَ ٱلَّذِي جَعَلَ لَكُمُ ٱلنُّجُومَ لِتَهۡتَدُواْ بِهَا فِي ظُلُمَٰتِ ٱلۡبَرِّ وَٱلۡبَحۡرِۗ قَدۡ فَصَّلۡنَا ٱلۡأٓيَٰتِ لِقَوۡمٖ يَعۡلَمُونَ',bn:'তিনিই তোমাদের জন্য নক্ষত্রপুঞ্জ সৃজন করেছেন যাতে তোমরা স্থল ও জলের অন্ধকারে পথ প্রাপ্ত হও। নিশ্চয় যারা জ্ঞানী তাদের জন্যে আমি নির্দেশনাবলী বিস্তারিত বর্ণনা করে দিয়েছি।',en:'And it is He who placed for you the stars that you may be guided by them through the darknesses of the land and sea. We have detailed the signs for a people who know.',think:B('আল্লাহ তারা বানিয়েছেন পথ দেখানোর জন্য — মারইয়ামের অ্যাস্ট্রোল্যাব সেই তারা দেখে পথ আর সময় খুঁজতে সাহায্য করত।','Allah made the stars to guide us — Mariam\'s astrolabes helped people use those stars to find their way and the time.')},
 quiz:[{q:B('অ্যাস্ট্রোল্যাব দিয়ে কী জানা যায়?','What can an astrolabe tell you?'),o:[[SIC.astro,B('তারা দেখে সময় আর দিক','The time and direction from the stars'),1],[IC.sun,B('কাল বৃষ্টি হবে কি না','Whether it will rain tomorrow')]]},
       {q:B('মারইয়াম আল-ইজলিয়া কোন শহরে কাজ করতেন?','In which city did Mariam al-Ijliya work?'),o:[[SIC.book,B('আলেপ্পো','Aleppo'),1],[SIC.earth,B('ঢাকা','Dhaka')]]}]};

/* ---------- M4: al-Jazari's water clock ---------- */
const G4=new THREE.Group();
const floor4=M(new THREE.CylinderGeometry(12,12,.4,48),0xe8d6b0,1.02);floor4.position.y=-.2;G4.add(floor4);
const ele=new THREE.Group();G4.add(ele);
{const gray=0x9aa0b4;const body=M(new THREE.BoxGeometry(4.2,2.2,2.2),gray,1.03);body.material.transparent=true;body.material.opacity=.28;body.material.depthWrite=false;body.position.y=2.2;ele.add(body);[[-1.6,-.8],[1.6,-.8],[-1.6,.8],[1.6,.8]].forEach(([x,z])=>{const l=M(new THREE.CylinderGeometry(.38,.42,1.3,12),gray,1.04);l.position.set(x,.65,z);ele.add(l)});
 const head=M(new THREE.SphereGeometry(.95,20,14),gray,1.04);head.position.set(2.5,2.7,0);ele.add(head);const trunk=M(new THREE.CylinderGeometry(.18,.3,1.7,10),gray,1.05);trunk.position.set(3.1,1.7,0);trunk.rotation.z=.25;ele.add(trunk);
 [-1,1].forEach(s=>{const ear=M(new THREE.CircleGeometry(.65,16),gray,0);ear.position.set(2.2,2.9,s*.9);ear.rotation.y=s*.4;ele.add(ear)});
 const rug=M(new THREE.BoxGeometry(3,.12,2.3),0xe84a3a,1.03);rug.position.y=3.35;ele.add(rug)}
const tankMat=new THREE.MeshStandardMaterial({color:0x7fd0ff,transparent:true,opacity:.35,depthWrite:false});
const tank=new THREE.Mesh(new THREE.BoxGeometry(3,1.6,1.6),tankMat);tank.position.set(-.3,2.2,0);ele.add(tank);
const water4=new THREE.Mesh(new THREE.BoxGeometry(2.9,1.1,1.5),new THREE.MeshStandardMaterial({color:0x2f8fe8,transparent:true,opacity:.55,depthWrite:false}));water4.position.set(-.3,1.95,0);ele.add(water4);
const bowl=M(new THREE.SphereGeometry(.55,20,10,0,TAU,Math.PI/2,Math.PI/2),0xffc531,1.05);bowl.material=toon(0xffc531);bowl.material.side=THREE.DoubleSide;ele.add(bowl);
const fillW=new THREE.Mesh(new THREE.CircleGeometry(.5,20),new THREE.MeshBasicMaterial({color:0x2f8fe8}));fillW.rotation.x=-Math.PI/2;bowl.add(fillW);
const str=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x5a3a10}));ele.add(str);
const tower=new THREE.Group();tower.position.set(0,3.4,0);ele.add(tower);
{const t=M(new THREE.CylinderGeometry(.9,1,2.2,16),0xfff3d6,1.04);t.position.y=1.1;tower.add(t);const d=M(new THREE.SphereGeometry(.95,20,10,0,TAU,0,Math.PI/2),0x25c4a0,1.04);d.position.y=2.2;tower.add(d)}
const balls=[...Array(6)].map((_,i)=>{const b=M(new THREE.SphereGeometry(.18,14,10),0xb07a10,1.08);b.position.set(-.5+i*.2,3.6,1);ele.add(b);return b});
const chute=M(new THREE.BoxGeometry(.2,.06,2.6),0x8a5a32,1.04);chute.position.set(-1.2,2.4,2.3);chute.rotation.x=.5;ele.add(chute);
const cup=M(new THREE.CylinderGeometry(.35,.25,.4,16,1,true),0x5a3a10,1.05);cup.position.set(-1.2,.25,3.6);ele.add(cup);
let sink=0,hole4=.5,dropI=0,dropT=-1,dropped=0;
const sinkRate=()=>lerp(.06,.4,hole4);
function rel(){if(dropI>=balls.length){balls.forEach((b,i)=>{b.position.set(-.5+i*.2,3.6,1)});dropI=0}dropT=0;dropped++}
const L4={id:'jazari',g:G4,icon:SIC.clock,t:B('আল-জাজারির পানি-ঘড়ি','Al-Jazari\'s Water Clock'),env:DAY,
 home:()=>flyTo(portrait()?V(3,6,17):V(3,5,12),V(0,2.4,0)),
 enter:()=>{sink=0;dropI=0;dropT=-1;dropped=0;balls.forEach((b,i)=>b.position.set(-.5+i*.2,3.6,1))},
 infoTap:r=>r.intersectObject(ele,true).length?'m_jazari':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><circle cx="40" cy="40" r="5" fill="#1d1a4a"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><circle cx="40" cy="40" r="16" fill="#1d1a4a"/>'),bg:'linear-gradient(90deg,#7fd0ff,#2f8fe8)',input:v=>{hole4=v;setCap(B(`ছিদ্র ${v>.66?'বড়':v<.33?'ছোট':'মাঝারি'} — বাটি ডুবতে লাগবে প্রায় ${bnD(Math.round(30*.5/Math.max(.05,lerp(.1,.9,v))*.9))} মিনিট (আসল ঘড়িতে)।`,`The hole is ${v>.66?'big':v<.33?'small':'medium'} — the bowl takes about ${Math.round(30*.5/Math.max(.05,lerp(.1,.9,v))*.9)} minutes to sink (in a real clock).`))},value:()=>hole4},
 inset:{h:B('বাটিতে পানি','Water in the bowl'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);x.fillStyle='#ffffff22';x.fillRect(14,h*.42,w-28,14);x.fillStyle='#2f8fe8';x.fillRect(14,h*.42,(w-28)*sink,14);return {big:B(`${bnD(Math.round(sink*100))}% ভরা`,`${Math.round(sink*100)}% full`),sm:B(`বল পড়েছে: ${bnD(dropped)}`,`balls dropped: ${dropped}`)}}},
 steps:[
  {t:B('প্রায় ৮০০ বছর আগে প্রকৌশলী আল-জাজারি (১১৩৬–১২০৬) একটা বই লেখেন — প্রায় ৫০টা চমৎকার যন্ত্রের ছবি আর বানানোর নিয়মসহ।','About 800 years ago the engineer al-Jazari (1136–1206) wrote a book with drawings and building instructions for about 50 amazing machines.'),go:()=>L4.home()},
  {t:B('এটা তাঁর বিখ্যাত হাতি-ঘড়ি! হাতির পেটের ভেতর পানির ট্যাংকে একটা বাটি ভাসে। বাটির তলায় ছোট্ট ছিদ্র — পানি ঢুকে বাটি আস্তে আস্তে ডোবে।','This is his famous elephant clock! Inside the elephant a bowl floats in a water tank. It has a tiny hole in the bottom — water seeps in and the bowl slowly sinks.'),go:()=>flyTo(portrait()?V(2,5,13):V(2,4.2,9.5),V(-.3,2.2,0))},
  {t:B('আসল ঘড়িতে বাটি পুরো ডুবতে লাগত আধা ঘণ্টা। ডুবলে সুতা টান দেয় — ওপরে থেকে একটা বল গড়িয়ে পড়ে শব্দ করে: আধা ঘণ্টা পার হলো! তারপর বাটি আবার ভেসে ওঠে।','In the real clock the bowl took half an hour to sink. Then it pulled a string — a ball rolled down from the top and made a sound: half an hour has passed! Then the bowl floated up again.'),go:()=>{sink=.8;flyTo(V(-2,4,8),V(-.8,2.4,1))}},
  {t:B('আল-জাজারি পানি তোলার পাম্পও বানিয়েছিলেন, যেখানে ঘুরন্ত চাকা ও দণ্ড দিয়ে ঘোরাকে সামনে-পেছনের চলায় বদলানো হতো — আজকের অনেক যন্ত্রেও এমন কৌশল আছে।','Al-Jazari also built water pumps that used a turning wheel and rods to change round-and-round motion into back-and-forth motion — a trick many machines still use today.'),go:()=>L4.home()},
  {t:B('এবার তুমি! স্লাইডার দিয়ে ছিদ্র বড়-ছোট করো। ছিদ্র বড় হলে বাটি তাড়াতাড়ি ডোবে — সময় কমে যায়।','Your turn! Make the hole bigger or smaller with the slider. A bigger hole sinks the bowl faster — so the time gets shorter.'),go:()=>L4.home(),hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt)=>{if(!playing)return;sink+=dt*sinkRate()*.35;if(sink>=1){sink=0;rel()}
  const by=2.45-sink*.75;bowl.position.set(-.3,by,0);fillW.position.y=-.5+sink*.45;fillW.scale.setScalar(.3+sink*.7);
  str.geometry.setFromPoints([bowl.position.clone().add(V(0,.05,0)),V(-.3,3.4,0)]);
  if(dropT>=0){dropT+=dt;const bl=balls[dropI];const k=Math.min(1,dropT/1.4);const P0=V(-.5+dropI*.2,3.6,1),P1=V(-1.2,3.2,1.2),P2=V(-1.2,1.9,3.4),P3=V(-1.2,.4,3.6);if(k<.2)bl.position.lerpVectors(P0,P1,k/.2);else if(k<.75)bl.position.lerpVectors(P1,P2,(k-.2)/.55);else bl.position.lerpVectors(P2,P3,(k-.75)/.25);
   if(k>=1){thud&&thud();blip(330,.35,'sine',.06);dropT=-1;dropI++}}},
 ayah:{ref:[[16,8]],sn:B('সূরা আন-নাহল','Surah An-Nahl'),ar:'وَٱلۡخَيۡلَ وَٱلۡبِغَالَ وَٱلۡحَمِيرَ لِتَرۡكَبُوهَا وَزِينَةٗۚ وَيَخۡلُقُ مَا لَا تَعۡلَمُونَ',bn:'তোমাদের আরোহণের জন্যে এবং শোভার জন্যে তিনি ঘোড়া, খচ্চর ও গাধা সৃষ্টি করেছেন। আর তিনি এমন জিনিস সৃষ্টি করেন যা তোমরা জান না।',en:'And [He created] the horses, mules and donkeys for you to ride and [as] adornment. And He creates that which you do not know.',think:B('আগে মানুষ চড়ত ঘোড়া-গাধায়; আজ আছে গাড়ি, বিমান — আল্লাহ এমন অনেক কিছু সৃষ্টি করেন যা আগে কেউ জানত না।','People once rode horses and donkeys; today we have cars and planes — Allah creates many things people did not know before.')},
 quiz:[{q:B('হাতি-ঘড়িতে বাটি কেন ডোবে?','Why does the bowl sink in the elephant clock?'),o:[[SIC.clock,B('ছোট্ট ছিদ্র দিয়ে পানি ঢোকে','Water seeps in through a tiny hole'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff6b6b"/><path d="M22 58l18-36 18 36z" fill="#fff"/>'),B('কেউ ধাক্কা দেয়','Someone pushes it')]]},
       {q:B('ছিদ্র বড় করলে কী হবে?','What happens if the hole is bigger?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M20 40h30M40 28l14 12-14 12" stroke="#fff" stroke-width="6" fill="none"/>'),B('বাটি তাড়াতাড়ি ডুববে','The bowl sinks faster'),1],[svg('<rect width="80" height="80" rx="18" fill="#9aa0b4"/><circle cx="40" cy="40" r="16" fill="none" stroke="#fff" stroke-width="5"/>'),B('কিছুই বদলাবে না','Nothing changes')]]}]};

/* ---------- M5: seekers of knowledge — Fatima al-Fihri, Ibn Sina and a timeline ---------- */
const G5=new THREE.Group();
const ground5=M(new THREE.BoxGeometry(34,.4,18),0xe8d6b0,1.02);ground5.position.set(0,-.2,1.5);G5.add(ground5);
const path5=M(new THREE.BoxGeometry(30,.05,1.4),0xc9a46a,0);path5.position.y=.03;G5.add(path5);
const qar=mosque(2.6);qar.position.set(-12,0,-4);G5.add(qar);
{const roof=0x1f8a5a;[-1,1].forEach(s=>{const r=M(new THREE.CylinderGeometry(0,1.4,1,4),roof,1.03);r.rotation.y=Math.PI/4;r.position.set(-12+s*2.6,2.9,-4);G5.add(r);const w=M(new THREE.BoxGeometry(1.9,2.4,2.8),0xfff3d6,1.03);w.position.set(-12+s*2.6,1.2,-4);G5.add(w)})}
const p1=palm(1.1);p1.position.set(-6.5,0,-4.5);G5.add(p1);
const qA=new THREE.Object3D();qA.position.set(-12,6.5,-4);G5.add(qA);addLabel(qA,B('আল-কারাউইয়িন, ফেজ (৮৫৯ খ্রি.)','Al-Qarawiyyin, Fez (859 CE)'),'big',0,G5);
const TL=[['m_khwarizmi',820,0x9a5ae8,B('আল-খাওয়ারিজমি','Al-Khwarizmi')],['m_fihri',859,0x1f8a5a,B('ফাতিমা আল-ফিহরি','Fatima al-Fihri')],['m_mariam',950,0xb07a10,B('মারইয়াম আল-ইজলিয়া','Mariam al-Ijliya')],['m_haytham',1015,0x54b8ff,B('ইবনুল হাইসাম','Ibn al-Haytham')],['m_sina',1025,0xe84a6a,B('ইবনে সিনা','Ibn Sina')],['m_biruni',1035,0x2f8fe8,B('আল-বিরুনি','Al-Biruni')],['m_jazari',1206,0x1fae6a,B('আল-জাজারি','Al-Jazari')]];
const yx=y=>lerp(-13,14,(y-800)/420);
const books=TL.map(([key,yr,col,nm],i)=>{const g=new THREE.Group();g.position.set(yx(yr),0,1.6+(i%3)*1.8);const ped=M(new THREE.CylinderGeometry(.45,.55,1,12),0xfff3d6,1.04);ped.position.y=.5;g.add(ped);
 const bk=M(new THREE.BoxGeometry(.9,.25,.7),col,1.06);bk.position.y=1.15;g.add(bk);const pg=new THREE.Mesh(new THREE.BoxGeometry(.85,.18,.62),toon(0xffffff));pg.position.set(.03,1.15,0);g.add(pg);
 const gl=glowSprite('rgba(255,230,120,1)',1.6);gl.position.y=1.4;gl.material.opacity=.5;g.add(gl);g.traverse(o=>o.userData.key=key);G5.add(g);const L=addLabel(g,nm,'',1.9,G5);return {g,bk,key,L}});
const ticks=[800,900,1000,1100,1200].map(y=>{const t=textSprite(String(y),{fs:56,col:'#5a3a10',h:.45});t.position.set(yx(y),.35,-.2);G5.add(t);return t});void ticks;
const seeker=kid(1.2,0x57c46a);seeker.position.set(-13,0,.4);G5.add(seeker);
let walk5=-1;
const L5={id:'seekers',g:G5,icon:SIC.book,t:B('জ্ঞানের সন্ধানে','Seekers of Knowledge'),env:DAY,
 home:()=>flyTo(portrait()?V(1,24,42):V(1,14,25),V(1,1,2)),
 enter:()=>{walk5=-1;seeker.position.x=-13},
 infoTap:r=>{const h=r.intersectObject(G5,true).find(h=>h.object.userData.key);if(h){blip(620);return h.object.userData.key}return r.intersectObject(qar,true).length?'m_fihri':null},
 steps:[
  {t:B('ফাতিমা আল-ফিহরি পরিবারের সাথে তিউনিসিয়ার কাইরুয়ান থেকে মরক্কোর ফেজ শহরে আসেন। বাবার রেখে যাওয়া সম্পদ দিয়ে তিনি ৮৫৯ সালে আল-কারাউইয়িন মসজিদ বানান।','Fatima al-Fihri moved with her family from Kairouan in Tunisia to Fez in Morocco. With the wealth her father left her, she built the al-Qarawiyyin mosque in 859.'),go:()=>flyTo(portrait()?V(-8,8,16):V(-8,6,11),V(-12,2,-4))},
  {t:B('মসজিদটা ধীরে ধীরে জ্ঞানচর্চার বড় কেন্দ্র হয়ে ওঠে। ইউনেস্কো আর গিনেস রেকর্ডস বলে — এটা পৃথিবীর সবচেয়ে পুরোনো শিক্ষাপ্রতিষ্ঠান, যা আজও চলছে!','The mosque grew into a great centre of learning. UNESCO and Guinness World Records call it the oldest existing educational institution in the world that is still running today!'),go:()=>flyTo(V(-10,4,9),V(-12,3,-4))},
  {t:B('ইবনে সিনা (৯৮০–১০৩৭) চিকিৎসাবিজ্ঞানের বিশাল বই "আল-কানুন ফিত-তিব্ব" লেখেন। ইউরোপের বিশ্ববিদ্যালয়ে শত শত বছর এই বই পড়ানো হয়েছে।','Ibn Sina (980–1037) wrote a huge book of medicine, "al-Qanun fi al-Tibb" (the Canon of Medicine). Universities in Europe taught from it for hundreds of years.'),go:()=>{const b=books[4].g.position;flyTo(V(b.x+1,4,b.z+6),V(b.x,1.2,b.z))}},
  {t:B('এই সময়রেখায় হাঁটো! এই বিজ্ঞানীরা আগে কুরআন শিখেছিলেন, আর বিজ্ঞানকে দেখতেন আল্লাহর সৃষ্টি বোঝার পথ হিসেবে।','Walk along the timeline! These scientists learned the Quran first, and saw science as a way to understand Allah\'s creation.'),go:()=>{walk5=0;L5.home()}},
  {t:B('এবার তুমি! প্রতিটা বইয়ে ট্যাপ করে বিজ্ঞানীদের সম্পর্কে জানো। আর দোয়া করো: "রব্বি যিদনি ইলমা" — হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।','Your turn! Tap each book to learn about the scientists. And make the dua: "Rabbi zidni ilma" — My Lord, increase me in knowledge.'),go:()=>{walk5=-1;L5.home()},hint:B('বইয়ে ট্যাপ করো','Tap a book')}],
 update:(dt,t)=>{books.forEach((b,i)=>{b.bk.rotation.y=Math.sin(t*.8+i)*.25});if(walk5>=0&&playing){walk5+=dt*.12;if(walk5>1)walk5=0;seeker.position.x=lerp(-13,14,walk5);seeker.rotation.y=Math.PI/2;seeker.position.y=Math.abs(Math.sin(t*8))*.08}},
 ayah:{ref:[[20,114]],sn:B('সূরা ত্ব-হা','Surah Taha'),ar:'فَتَعَٰلَى ٱللَّهُ ٱلۡمَلِكُ ٱلۡحَقُّۗ وَلَا تَعۡجَلۡ بِٱلۡقُرۡءَانِ مِن قَبۡلِ أَن يُقۡضَىٰٓ إِلَيۡكَ وَحۡيُهُۥۖ وَقُل رَّبِّ زِدۡنِي عِلۡمٗا',bn:'সত্যিকার অধীশ্বর আল্লাহ মহান। আপনার প্রতি আল্লাহর ওহী সম্পুর্ণ হওয়ার পূর্বে আপনি কোরআন গ্রহণের ব্যপারে তাড়াহুড়া করবেন না এবং বলুনঃ হে আমার পালনকর্তা, আমার জ্ঞান বৃদ্ধি করুন।',en:'So high [above all] is Allah, the Sovereign, the Truth. And, [O Muhammad], do not hasten with [recitation of] the Qur\'an before its revelation is completed to you, and say, "My Lord, increase me in knowledge.',think:B('আল্লাহ নিজেই আমাদের শিখিয়েছেন জ্ঞান বাড়ানোর দোয়া করতে। আমরাও শিখতে থাকি — দ্বীন আর দুনিয়ার উপকারী জ্ঞান।','Allah Himself taught us to pray for more knowledge. So we keep learning — useful knowledge for this life and the next.')},
 quiz:[{q:B('আল-কারাউইয়িন কে প্রতিষ্ঠা করেন?','Who founded al-Qarawiyyin?'),o:[[SIC.book,B('ফাতিমা আল-ফিহরি','Fatima al-Fihri'),1],[SIC.clock,B('আল-জাজারি','Al-Jazari')]]},
       {q:B('ইবনে সিনার বিখ্যাত বই কোন বিষয়ে?','What is Ibn Sina\'s famous book about?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#e84a6a"/><path d="M40 20v40M20 40h40" stroke="#fff" stroke-width="10"/>'),B('চিকিৎসা','Medicine'),1],[SIC.astro,B('তারা','Stars')]]}]};

/* ---------- info cards ---------- */
const rw=(lb,le,vb,ve,w)=>[_B(lb,le),_B(vb,ve),w];
const card=(t,sub,c,c2,rows,did)=>({t,sub,c,c2,rows,did});
addInfo({
 m_khwarizmi:card(_B('আল-খাওয়ারিজমি','Al-Khwarizmi'),_B('গণিতবিদ ও জ্যোতির্বিদ','Mathematician and astronomer'),'#9a5ae8','#3a1a6a',[rw('সময়','Lived','প্রায় ৭৮০–৮৫০ খ্রি.','about 780–850 CE'),rw('কোথায়','Where','বায়তুল হিকমাহ, বাগদাদ','House of Wisdom, Baghdad',1),rw('বিখ্যাত বই','Famous book','আল-জাবর ওয়াল-মুকাবালা','al-Jabr wal-Muqabala',1)],_B('"অ্যালজেব্রা" আর "অ্যালগরিদম" — দুটো শব্দই তাঁর থেকে এসেছে!','Both "algebra" and "algorithm" come from him!')),
 m_biruni:card(_B('আল-বিরুনি','Al-Biruni'),_B('জ্ঞানের অনেক শাখার পণ্ডিত','Scholar of many sciences'),'#2f8fe8','#0b2a5a',[rw('সময়','Lived','৯৭৩–১০৪৮ খ্রি.','973–1048 CE'),rw('জন্ম','Born in','খাওয়ারিজম (আজকের উজবেকিস্তান)','Khwarazm (today\'s Uzbekistan)',1),rw('পৃথিবীর ব্যাসার্ধ','Earth\'s radius','প্রায় ৬,৩৪০ কিমি (আজ: ৬,৩৭১ কিমি)','about 6,340 km (today: 6,371 km)',1)],_B('তিনি ভারত নিয়ে একটা বিশাল বই লিখেছিলেন — সেখানকার ভাষা শিখে।','He wrote a huge book about India — after learning its language.')),
 m_mariam:card(_B('মারইয়াম আল-ইজলিয়া','Mariam al-Ijliya'),_B('অ্যাস্ট্রোল্যাব নির্মাতা','Astrolabe maker'),'#b07a10','#4a3008',[rw('সময়','Lived','খ্রিস্টীয় দশম শতাব্দী','10th century CE'),rw('কোথায়','Where','আলেপ্পো, সিরিয়া','Aleppo, Syria'),rw('কার কাছে শিখেছেন','Learned from','তাঁর বাবা, যিনিও অ্যাস্ট্রোল্যাব বানাতেন','her father, also an astrolabe maker',1)],_B('গ্রহাণু "৭০৬০ আল-ইজলিয়া" তাঁর নামে।','The asteroid "7060 Al-\'Ijliya" is named after her.')),
 m_astrolabe:card(_B('অ্যাস্ট্রোল্যাব','Astrolabe'),_B('হাতে ধরা আকাশের মানচিত্র','A sky map you can hold'),'#d9a441','#5a3a10',[rw('কাজ','Used for','সময়, দিক, নামাজের সময়, কিবলা','time, direction, prayer times, qibla',1),rw('ওপরের জালি','Lacy top part','রিট — তারার কাঁটা','the rete — star pointers',1)],_B('মুসলিম অ্যাস্ট্রোল্যাব নির্মাতারা প্রায়ই নামাজের সময় আর কিবলা খোঁজার দাগ যোগ করতেন।','Muslim astrolabe makers often added markings for prayer times and the qibla.')),
 m_jazari:card(_B('আল-জাজারি','Al-Jazari'),_B('প্রকৌশলী ও উদ্ভাবক','Engineer and inventor'),'#1fae6a','#0a4a2a',[rw('সময়','Lived','১১৩৬–১২০৬ খ্রি.','1136–1206 CE'),rw('কোথায়','Where','দিয়ারবাকির (আজকের তুরস্ক)','Diyarbakır (today\'s Türkiye)',1),rw('বই','Book','চমৎকার যন্ত্রের জ্ঞানের বই (১২০৬)','Book of Knowledge of Ingenious Mechanical Devices (1206)',1)],_B('তাঁর বইয়ে প্রতিটা যন্ত্র কীভাবে বানাতে হয় তা ছবি এঁকে বোঝানো আছে।','His book explains how to build every machine, with drawings.')),
 m_fihri:card(_B('ফাতিমা আল-ফিহরি','Fatima al-Fihri'),_B('আল-কারাউইয়িনের প্রতিষ্ঠাতা','Founder of al-Qarawiyyin'),'#1f8a5a','#0a3a2a',[rw('এসেছিলেন','Came from','কাইরুয়ান, তিউনিসিয়া','Kairouan, Tunisia'),rw('প্রতিষ্ঠা','Founded','৮৫৯ খ্রি., ফেজ, মরক্কো','859 CE, Fez, Morocco',1)],_B('আল-কারাউইয়িনকে বলা হয় পৃথিবীর সবচেয়ে পুরোনো চালু শিক্ষাপ্রতিষ্ঠান।','Al-Qarawiyyin is called the oldest educational institution in the world that is still running.')),
 m_sina:card(_B('ইবনে সিনা','Ibn Sina'),_B('চিকিৎসক ও দার্শনিক','Physician and philosopher'),'#e84a6a','#5a1a2a',[rw('সময়','Lived','৯৮০–১০৩৭ খ্রি.','980–1037 CE'),rw('জন্ম','Born near','বুখারা (আজকের উজবেকিস্তান)','Bukhara (today\'s Uzbekistan)',1),rw('বিখ্যাত বই','Famous book','আল-কানুন ফিত-তিব্ব','The Canon of Medicine',1)],_B('তিনি ছোটবেলায়ই পুরো কুরআন মুখস্থ করেছিলেন।','He memorised the whole Quran as a child.')),
 m_haytham:card(_B('ইবনুল হাইসাম','Ibn al-Haytham'),_B('আলোকবিজ্ঞানের জনক','Father of optics'),'#54b8ff','#1d1a4a',[rw('সময়','Lived','৯৬৫–১০৪০ খ্রি.','965–1040 CE'),rw('কোথায়','Where','বসরা ও কায়রো','Basra and Cairo'),rw('বই','Book','কিতাব আল-মানাজির','Book of Optics',1)],_B('পরীক্ষা করে সত্য যাচাই — এই পদ্ধতির জন্য তাঁকে অনেকে প্রথম সত্যিকারের বিজ্ঞানী বলেন।','Because he tested ideas with experiments, many call him the first true scientist.'))});
boot({lessons:[L1,L2,L3,L4,L5]});
