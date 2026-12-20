/* ===== Madani Light & Sound — shadows & salah times, mirrors, how we see, sound waves, echoes ===== */
import * as THREE from 'three';
import {TAU,lerp,clamp,ease,playing,T,bnD,toon,M,rnd,glowSprite,makeSun,kid,tree,mosque,addLabel,flyTo,portrait,V,blip,noise,svg,IC,setCap,tray,boot} from '../engine/engine.js';
import {addInfo,_B} from '../engine/info';
import '../engine/info-data';

const B=(bn,en)=>({bn,en});
const DAY={hemi:1,hemiCol:0xe6f4ff,hemiGround:0x6a8a5a,dir:{pos:V(10,18,12),i:2.1},top:'#5ab8ff',bot:'#e8f8ff',glow:0,stars:false,bloom:.3,minD:4,maxD:60,maxP:1.45};
const DARK={hemi:.35,hemiCol:0x8a96c8,hemiGround:0x2a2a4a,dir:{pos:V(6,10,8),i:.8},top:'#1d1a4a',bot:'#3a3470',glow:.2,stars:false,bloom:.6,minD:4,maxD:40};
const ICN=(c,p)=>`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="12" fill="${c}"/>${p}</svg>`;
const LIC={shadow:ICN('#ffb02e','<circle cx="14" cy="14" r="5" fill="#fff"/><rect x="22" y="14" width="4" height="20" fill="#1d1a4a"/><path d="M26 34l14 4H26z" fill="#1d1a4a" opacity=".5"/>'),
 mirror:ICN('#54b8ff','<path d="M8 34l14-14 14 14" stroke="#ff4b4b" stroke-width="3" fill="none"/><rect x="18" y="12" width="12" height="3" fill="#fff" transform="rotate(0)"/>'),
 see:ICN('#9a5ae8','<ellipse cx="24" cy="24" rx="15" ry="9" fill="#fff"/><circle cx="24" cy="24" r="5" fill="#1d1a4a"/>'),
 wave:ICN('#1fae6a','<path d="M6 24q5-12 10 0t10 0 10 0 10 0" stroke="#fff" stroke-width="3.5" fill="none"/>'),
 echo:ICN('#e84a6a','<path d="M10 24a6 6 0 0 1 6-6M6 24a10 10 0 0 1 10-10" stroke="#fff" stroke-width="3" fill="none"/><rect x="34" y="10" width="6" height="28" fill="#fff"/>')};

/* ---------- S1: shadows through the day ---------- */
const G1=new THREE.Group();
const ground1=M(new THREE.CylinderGeometry(14,14,.4,56),0xe8d9b0,1.02);ground1.position.y=-.2;G1.add(ground1);
const H1=3;const stick=M(new THREE.CylinderGeometry(.12,.12,H1,12),0x8a5a32,1.05);stick.position.y=H1/2;G1.add(stick);
const kid1=kid(2,0x2f8fe8);kid1.position.set(5,0,2);G1.add(kid1);
const shMat=new THREE.MeshBasicMaterial({color:0x1d1a4a,transparent:true,opacity:.45,depthWrite:false});
const mkShadow=(w)=>{const g=new THREE.PlaneGeometry(1,w);g.translate(.5,0,0);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,shMat);m.position.y=.02;return m};
const sh1=mkShadow(.24);G1.add(sh1);const sh2=mkShadow(.6);sh2.position.copy(kid1.position).setY(.025);G1.add(sh2);
for(let h=6;h<=18;h++){const a=(h-6)/12*Math.PI;const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.04,.5),new THREE.MeshBasicMaterial({color:0x8a7a5a}));m.position.set(-Math.cos(a)*5.6,.02,-Math.sin(a)*5.6);m.lookAt(0,.02,0);G1.add(m)}
const sun1=makeSun(1.4);G1.add(sun1);
const NOON=H1/Math.tan(65*Math.PI/180);
const asrRing1=new THREE.Mesh(new THREE.RingGeometry(H1+NOON-.08,H1+NOON+.08,64),new THREE.MeshBasicMaterial({color:0xffc531,side:THREE.DoubleSide}));asrRing1.rotation.x=-Math.PI/2;asrRing1.position.y=.03;G1.add(asrRing1);
const asrRing2=new THREE.Mesh(new THREE.RingGeometry(2*H1+NOON-.08,2*H1+NOON+.08,64),new THREE.MeshBasicMaterial({color:0xff8a3d,side:THREE.DoubleSide}));asrRing2.rotation.x=-Math.PI/2;asrRing2.position.y=.03;G1.add(asrRing2);
const ra=new THREE.Object3D();ra.position.set(0,.4,-(H1+NOON));G1.add(ra);const rL1=addLabel(ra,B('আসর (অধিকাংশ আলেম)','Asr (most scholars)'),'',0,G1);
const rb=new THREE.Object3D();rb.position.set(0,.4,-(2*H1+NOON));G1.add(rb);const rL2=addLabel(rb,B('আসর (হানাফি)','Asr (Hanafi)'),'',0,G1);
let hour1=8,auto1=false;
const sunDir=h=>{const a=(h-6)/12*Math.PI;const el=Math.sin(a)*Math.PI/180*65;return V(Math.cos(a)*Math.cos(el),Math.sin(el),.35*Math.cos(el)).normalize()};
function setHour(h){hour1=clamp(h,6.2,17.8);const d=sunDir(hour1);sun1.position.copy(d).multiplyScalar(18);const el=Math.asin(d.y);const len=Math.min(25,H1/Math.tan(Math.max(el,.05)));
 const ang=Math.atan2(-d.z,-d.x);[sh1,sh2].forEach((s,i)=>{const hh=i?2.6:H1;s.scale.x=Math.min(25,hh/Math.tan(Math.max(el,.05)));s.rotation.y=-ang})}
const noonLen=()=>{const d=sunDir(12);return H1/Math.tan(Math.asin(d.y))};
const hhmm=h=>{const H=Math.floor(h),m=Math.floor((h-H)*60/5)*5;const h12=H%12||12;return B(`${bnD(h12)}:${bnD(String(m).padStart(2,'0'))} ${H<12?'সকাল':H<15?'দুপুর':'বিকেল'}`,`${h12}:${String(m).padStart(2,'0')} ${H<12?'AM':'PM'}`)};
const L1={id:'shadow',g:G1,icon:LIC.shadow,t:B('ছায়া আর নামাজের সময়','Shadows and Salah Times'),env:DAY,
 home:()=>flyTo(portrait()?V(4,16,22):V(4,11,15),V(0,0,-1)),
 enter:()=>{setHour(8);auto1=false},
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#ff9a5c"/><circle cx="40" cy="56" r="12" fill="#ffe14a"/><path d="M8 56h64" stroke="#fff" stroke-width="4"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#ff7a5c"/><circle cx="40" cy="56" r="12" fill="#ffb02e"/><path d="M8 56h64" stroke="#fff" stroke-width="4"/>'),bg:'linear-gradient(90deg,#ff9a5c,#7fd0ff 50%,#ff7a5c)',input:v=>{auto1=false;setHour(6.2+v*11.6)},value:()=>(hour1-6.2)/11.6},
 inset:{h:B('ছায়া কত লম্বা?','How long is the shadow?'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const d=sunDir(hour1);const len=H1/Math.tan(Math.max(Math.asin(d.y),.05));const r=len/H1;x.fillStyle='#8a5a32';x.fillRect(20,h*.25,6,h*.4);x.fillStyle='#ffc531';x.fillRect(26,h*.62,Math.min(w-36,r*h*.4),7);
  const asr=r>=1+noonLen()/H1-.02&&hour1>12;return {big:hhmm(hour1),sm:B(`ছায়া লাঠির ${bnD(r.toFixed(1))} গুণ`+(hour1>12&&r>=2+noonLen()/H1-.02?' — আসর (হানাফি)':asr?' — আসর শুরু (অধিকাংশ আলেম)':''),`shadow is ${r.toFixed(1)} × the stick`+(hour1>12&&r>=2+noonLen()/H1-.02?' — Asr (Hanafi)':asr?' — Asr begins (most scholars)':''))}}},
 steps:[
  {t:B('আলো সোজা পথে চলে। পথে কিছু থাকলে আলো আটকে যায়, আর পেছনে অন্ধকার জায়গা হয় — সেটাই ছায়া!','Light travels in straight lines. When something blocks it, a dark patch forms behind — that is a shadow!'),go:()=>{setHour(9);L1.home()}},
  {t:B('সকালে সূর্য নিচে, তাই ছায়া লম্বা। দুপুরে সূর্য মাথার ওপরে, ছায়া সবচেয়ে ছোট। বিকেলে আবার লম্বা হয় — উল্টো দিকে!','In the morning the Sun is low, so shadows are long. At midday the Sun is high and shadows are shortest. In the afternoon they grow long again — the other way!'),go:()=>{auto1=true;setHour(6.5)}},
  {t:B('ছায়া সবচেয়ে ছোট হওয়ার পর যখন আবার বাড়তে শুরু করে, তখন যোহরের সময় শুরু হয়।','When the shadow has been at its shortest and starts to grow again, the time for Zuhr begins.'),go:()=>{auto1=false;setHour(12.3);flyTo(V(3,12,8),V(0,0,0))}},
  {t:B('ছায়া লাঠির সমান লম্বা হলে (দুপুরের ছায়া বাদে) অধিকাংশ আলেমের মতে আসর শুরু হয়, আর হানাফি মতে দ্বিগুণ হলে। হলুদ আর কমলা বৃত্ত দেখো!','When the shadow grows as long as the stick (beyond its midday length), Asr begins according to most scholars — and at twice the length in the Hanafi view. Watch the yellow and orange circles!'),go:()=>{setHour(15.6);flyTo(V(-6,12,10),V(-2,0,-1))}},
  {t:B('আগে ঘড়ি ছিল না, তাই মুসলিম বিজ্ঞানীরা ছায়া মেপে সূর্যঘড়ি বানাতেন — মসজিদের দেয়ালে সূর্যঘড়ি থাকত নামাজের সময় জানতে।','Before clocks, Muslim scientists measured shadows to build sundials — mosque walls often had sundials to show prayer times.'),go:()=>{auto1=true;L1.home()}},
  {t:B('এবার তুমি! স্লাইডার দিয়ে দিনের সময় বদলাও, ছায়া দেখো আর বলো কখন আসর।','Your turn! Change the time of day with the slider, watch the shadows and find when Asr begins.'),go:()=>{auto1=false;setHour(10);L1.home()},hint:B('স্লাইডার টানো','Drag the slider')}],
 update:(dt)=>{if(auto1&&playing){let h=hour1+dt*.9;if(h>17.8)h=6.2;setHour(h)}sun1.rotation.y+=dt*.1;rL1.show=rL2.show=true},
 ayah:{ref:[[25,45]],sn:B('সূরা আল-ফুরকান','Surah Al-Furqan'),ar:'أَلَمۡ تَرَ إِلَىٰ رَبِّكَ كَيۡفَ مَدَّ ٱلظِّلَّ وَلَوۡ شَآءَ لَجَعَلَهُۥ سَاكِنٗا ثُمَّ جَعَلۡنَا ٱلشَّمۡسَ عَلَيۡهِ دَلِيلٗا',bn:'তুমি কি তোমার পালনকর্তাকে দেখ না, তিনি কিভাবে ছায়াকে বিলম্বিত করেন? তিনি ইচ্ছা করলে একে স্থির রাখতে পারতেন। এরপর আমি সূর্যকে করেছি এর নির্দেশক।',en:'Have you not considered your Lord - how He extends the shadow, and if He willed, He could have made it stationary? Then We made the sun for it an indication.',think:B('ছায়া লম্বা হয়, ছোট হয় — সূর্য তার পথ দেখায়। এই নিয়মেই আমরা নামাজের সময় চিনি।','Shadows stretch and shrink, and the Sun guides them. By this same order we know our prayer times.')},
 quiz:[{q:B('দিনের কোন সময় ছায়া সবচেয়ে ছোট?','When is a shadow shortest?'),o:[[IC.sun,B('দুপুরে','At midday'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff9a5c"/><circle cx="40" cy="60" r="12" fill="#ffe14a"/>'),B('সকালে','In the early morning')]]},
       {q:B('ছায়া কেন হয়?','Why do shadows form?'),o:[[LIC.shadow,B('কিছু আলো আটকে দেয়','Something blocks the light'),1],[svg('<rect width="80" height="80" rx="18" fill="#2f8fe8"/><path d="M20 40h40" stroke="#fff" stroke-width="6"/>'),B('পানি ছড়ায়','Water spreads out')]]}]};

/* ---------- S2: mirrors and reflection (puzzle) ---------- */
const G2=new THREE.Group();
const CELL=2;const board2=M(new THREE.BoxGeometry(7*CELL,.3,5*CELL),0x2a2560,1.02);board2.position.y=-.15;G2.add(board2);
const gridMat=new THREE.LineBasicMaterial({color:0x4a4590});{const pts=[];for(let i=0;i<=7;i++)pts.push(V(-7+i*CELL,.01,-5),V(-7+i*CELL,.01,5));for(let j=0;j<=5;j++)pts.push(V(-7,.01,-5+j*CELL),V(7,.01,-5+j*CELL));G2.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),gridMat))}
const cpos=(c,r)=>V(-7+CELL/2+c*CELL,.6,-5+CELL/2+r*CELL);
const laser=new THREE.Group();{const b=M(new THREE.BoxGeometry(1.2,.7,.7),0xe84a3a,1.05);laser.add(b);const n=M(new THREE.CylinderGeometry(.15,.15,.5,10),0x1d1a4a,0);n.rotation.z=Math.PI/2;n.position.x=.7;laser.add(n)}G2.add(laser);
const target=new THREE.Group();{const t=M(new THREE.CylinderGeometry(.6,.6,.2,24),0xffffff,1.05);t.rotation.x=Math.PI/2;target.add(t);const t2=M(new THREE.CylinderGeometry(.35,.35,.22,24),0xe84a3a,1.05);t2.rotation.x=Math.PI/2;target.add(t2)}G2.add(target);
const tGlow=glowSprite('rgba(255,220,90,1)',4);target.add(tGlow);
const beamMat=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,.4,.3)});const beam=new THREE.Group();G2.add(beam);
const LV2=[{L:[0,2],T:[6,0],M:[[4,2,0],[4,0,1]],t:B('ধাঁধা ১: লাল আলোটা নিশানায় পৌঁছাও। আয়নায় ছুঁয়ে ঘোরাও!','Puzzle 1: get the red beam to the target. Tap a mirror to turn it!')},{L:[0,4],T:[6,1],M:[[3,4,1],[3,1,1],[5,3,0],[1,1,1]],t:B('ধাঁধা ২: এবার চারটা আয়না! কোনগুলো কাজে লাগবে?','Puzzle 2: four mirrors now! Which ones do you need?')}];
let lv2=0,mirrors=[],won2=false;
function loadLv2(i){lv2=i;won2=false;mirrors.forEach(m=>G2.remove(m.o));mirrors=[];const L=LV2[i];laser.position.copy(cpos(L.L[0],L.L[1]));target.position.copy(cpos(L.T[0],L.T[1]));target.rotation.y=-Math.PI/2;
 L.M.forEach(([c,r,o])=>{const g=new THREE.Group();const base=M(new THREE.CylinderGeometry(.5,.5,.2,20),0x8a96c8,1.05);base.position.y=-.5;g.add(base);const glass=new THREE.Mesh(new THREE.BoxGeometry(1.6,1,.08),new THREE.MeshStandardMaterial({color:0xbfe6ff,emissive:0x3a6a9a,metalness:.2,roughness:.15}));g.add(glass);g.position.copy(cpos(c,r));const m={o:g,c,r,s:o?0:1};g.traverse(x=>x.userData.mirror=m);mirrors.push(m);G2.add(g);orient(m)});trace()}
function orient(m){m.o.rotation.y=m.s?Math.PI/4:-Math.PI/4}
function trace(){beam.clear();const L=LV2[lv2];let c=L.L[0],r=L.L[1],dc=1,dr=0;let p=cpos(c,r).add(V(.7,0,0));let hit=false;
 for(let n=0;n<40;n++){c+=dc;r+=dr;if(c<0||c>6||r<0||r>4){const end=cpos(c,r);seg(p,end);break}
  if(c===L.T[0]&&r===L.T[1]){seg(p,cpos(c,r));hit=true;break}
  const m=mirrors.find(m=>m.c===c&&m.r===r);if(m){const q=cpos(c,r);seg(p,q);p=q;// s=1: "\" style, s=0: "/" style (in board x,z)
   if(m.s){[dc,dr]=[-dr,-dc]}else{[dc,dr]=[dr,dc]}}}
 tGlow.material.opacity=hit?1:.1;if(hit&&!won2){won2=true;blip(880,.15);setTimeout(()=>blip(1175,.25),140);setCap(B('শাবাশ! আলো আয়নায় বাউন্স করে নিশানায় পৌঁছেছে।','Well done! The light bounced off the mirrors and hit the target.'),true)}}
function seg(a,b){const len=a.distanceTo(b);if(len<.01)return;const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,len,8),beamMat);m.position.copy(a).lerp(b,.5);m.lookAt(b);m.rotateX(Math.PI/2);beam.add(m)}
const L2={id:'mirror',g:G2,icon:LIC.mirror,t:B('আয়না আর আলোর প্রতিফলন','Mirrors and Reflection'),env:{...DARK,minD:6,maxD:40},
 home:()=>flyTo(portrait()?V(0,20,14):V(0,14,10),V(0,0,0)),
 enter:()=>loadLv2(0),
 onTap:r=>{const h=r.intersectObject(G2,true).find(h=>h.object.userData.mirror);if(!h)return false;const m=h.object.userData.mirror;m.s=1-m.s;orient(m);blip(560);trace();return true},
 steps:[
  {t:B('আলো কোনো মসৃণ চকচকে জিনিসে পড়লে ফিরে আসে — একে বলে প্রতিফলন। আয়নায় আমরা নিজেদের দেখি এজন্যই।','When light hits a smooth shiny surface it bounces back — this is reflection. That is why we see ourselves in a mirror.'),go:()=>{loadLv2(0);L2.home()}},
  {t:B('আলো যে কোণে আয়নায় পড়ে, ঠিক সেই কোণেই ফিরে যায় — বলের মতো দেয়ালে লেগে ফেরা!','Light leaves a mirror at the same angle it arrives — like a ball bouncing off a wall!'),go:()=>flyTo(V(4,10,8),V(2,0,0))},
  {t:B('চাঁদের নিজের আলো নেই — চাঁদ সূর্যের আলো প্রতিফলিত করে। তাই কুরআনে সূর্যকে বলা হয়েছে উজ্জ্বল আলো আর চাঁদকে "নূর"।','The Moon has no light of its own — it reflects sunlight. That is why the Quran calls the Sun a shining light and the Moon "nur", a reflected light.'),go:()=>L2.home()},
  {t:LV2[0].t,go:()=>{loadLv2(0);L2.home()},hint:B('আয়নায় ট্যাপ করো','Tap a mirror')},
  {t:LV2[1].t,go:()=>{loadLv2(1);L2.home()},hint:B('আয়নায় ট্যাপ করো','Tap a mirror')}],
 update:(dt,t)=>{tGlow.scale.setScalar(3+Math.sin(t*6)*.4)},
 ayah:{ref:[[10,5]],sn:B('সূরা ইউনুস','Surah Yunus'),ar:'هُوَ ٱلَّذِي جَعَلَ ٱلشَّمۡسَ ضِيَآءٗ وَٱلۡقَمَرَ نُورٗا وَقَدَّرَهُۥ مَنَازِلَ لِتَعۡلَمُواْ عَدَدَ ٱلسِّنِينَ وَٱلۡحِسَابَۚ مَا خَلَقَ ٱللَّهُ ذَٰلِكَ إِلَّا بِٱلۡحَقِّۚ يُفَصِّلُ ٱلۡأٓيَٰتِ لِقَوۡمٖ يَعۡلَمُونَ',bn:'তিনিই সে মহান সত্তা, যিনি বানিয়েছেন সুর্যকে উজ্জল আলোকময়, আর চন্দ্রকে স্নিগ্ধ আলো বিতরণকারীরূপে এবং অতঃপর নির্ধারিত করেছেন এর জন্য মনযিল সমূহ, যাতে করে তোমরা চিনতে পার বছরগুলোর সংখ্যা ও হিসাব। আল্লাহ এই সমস্ত কিছু এমনিতেই সৃষ্টি করেননি, কিন্তু যথার্থতার সাথে। তিনি প্রকাশ করেন লক্ষণসমূহ সে সমস্ত লোকের জন্য যাদের জ্ঞান আছে।',en:'It is He who made the sun a shining light and the moon a derived light and determined for it phases - that you may know the number of years and account [of time]. Allah has not created this except in truth. He details the signs for a people who know.',think:B('সূর্য নিজে আলো দেয়, চাঁদ সেই আলো ফিরিয়ে দেয় — আয়নার মতো! আল্লাহ সব কিছু ঠিক মাপে বানিয়েছেন।','The Sun makes its own light, and the Moon reflects it back — like a mirror! Allah made everything in perfect measure.')},
 quiz:[{q:B('চাঁদ আলো পায় কোথা থেকে?','Where does the Moon\'s light come from?'),o:[[IC.sun,B('সূর্য থেকে, প্রতিফলিত হয়ে','From the Sun, reflected'),1],[IC.moon,B('নিজেই জ্বলে','It shines by itself')]]},
       {q:B('আলো মসৃণ চকচকে জিনিসে পড়ে ফিরে আসাকে কী বলে?','What is it called when light bounces off a shiny surface?'),o:[[LIC.mirror,B('প্রতিফলন','Reflection'),1],[LIC.shadow,B('ছায়া','Shadow')]]}]};

/* ---------- S3: how we see — and Ibn al-Haytham's camera ---------- */
const G3=new THREE.Group();
const table3=M(new THREE.BoxGeometry(18,.4,8),0xc98b5a,1.02);table3.position.y=-.2;G3.add(table3);
const lamp=new THREE.Group();{const st=M(new THREE.CylinderGeometry(.1,.1,3,8),0x9aa6b8,1.05);st.position.y=1.5;lamp.add(st);const sh=M(new THREE.ConeGeometry(.7,.8,20,1,true),0xffc531,1.05);sh.position.set(0,3,0);sh.rotation.z=Math.PI;lamp.add(sh);const bulb=glowSprite('rgba(255,240,170,1)',3);bulb.position.y=2.8;lamp.add(bulb)}lamp.position.set(-7,0,-1);G3.add(lamp);
const apple=M(new THREE.SphereGeometry(.7,24,16),0xe84a3a,1.06);apple.position.set(-2,.7,1);G3.add(apple);const leaf3=M(new THREE.SphereGeometry(.2,10,8),0x3fa85a,0);leaf3.scale.set(1,.3,.6);leaf3.position.set(-1.85,1.5,1);G3.add(leaf3);
const eye3=new THREE.Group();{const w=M(new THREE.SphereGeometry(.7,24,16),0xffffff,1.05);eye3.add(w);const ir=new THREE.Mesh(new THREE.CircleGeometry(.32,24),toon(0x3a8ae8));ir.position.x=-.69;ir.rotation.y=-Math.PI/2;eye3.add(ir);const pp=new THREE.Mesh(new THREE.CircleGeometry(.15,20),new THREE.MeshBasicMaterial({color:0x111111}));pp.position.x=-.7;pp.rotation.y=-Math.PI/2;eye3.add(pp)}eye3.position.set(2.5,1.5,1);G3.add(eye3);
const rays=[...Array(24)].map((_,i)=>{const s=glowSprite('rgba(255,230,120,1)',.35);s.userData.k=i/24;G3.add(s);return s});
let wrongIdea=false;
// camera obscura box
const box=new THREE.Group();{const bm=new THREE.MeshStandardMaterial({color:0x2a2a3a,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});const b=new THREE.Mesh(new THREE.BoxGeometry(3,2.4,2.4),bm);box.add(b);const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2),new THREE.MeshBasicMaterial({color:0xfff8e8,side:THREE.DoubleSide}));screen.position.x=1.48;screen.rotation.y=Math.PI/2;box.add(screen);const hole=new THREE.Mesh(new THREE.CircleGeometry(.08,12),new THREE.MeshBasicMaterial({color:0xffffff}));hole.position.x=-1.51;hole.rotation.y=-Math.PI/2;box.add(hole)}
box.position.set(4.5,1.2,-2.4);G3.add(box);
const tree3=tree(1.3);tree3.position.set(-4,0,-2.6);G3.add(tree3);
const flipTree=tree(.5);flipTree.scale.set(.5,-.5,.5);flipTree.rotation.y=Math.PI/2;flipTree.position.set(5.95,1.95,-2.4);G3.add(flipTree);
const boxA=new THREE.Object3D();boxA.position.set(4.5,3.2,-2.4);G3.add(boxA);const boxL=addLabel(boxA,B('ছিদ্রওয়ালা অন্ধকার বাক্স — উল্টো ছবি!','Dark box with a pinhole — an upside-down picture!'),'',0,G3);boxL.show=false;
const L3={id:'see',g:G3,icon:LIC.see,t:B('আমরা কীভাবে দেখি','How We See'),env:{...DAY,top:'#c8d8f0',bot:'#fff6ea'},
 home:()=>flyTo(portrait()?V(0,10,20):V(0,7,15),V(-1,1,-.5)),
 enter:()=>{wrongIdea=false;boxL.show=false},
 infoTap:r=>r.intersectObject(box,true).length||r.intersectObject(flipTree,true).length?'l_camera':r.intersectObject(eye3,true).length?'l_eye':null,
 steps:[
  {t:B('অন্ধকারে আমরা কিছু দেখি না কেন? কারণ দেখার জন্য আলো লাগে!','Why can\'t we see in the dark? Because we need light to see!'),go:()=>{wrongIdea=false;L3.home()}},
  {t:B('অনেক আগে মানুষ ভাবত চোখ থেকে আলো বেরিয়ে জিনিসে পড়ে। এটা ভুল ধারণা ছিল!','Long ago people thought light shot out of our eyes onto things. That idea was wrong!'),go:()=>{wrongIdea=true}},
  {t:B('প্রায় ১,০০০ বছর আগে মুসলিম বিজ্ঞানী ইবনুল হাইসাম পরীক্ষা করে দেখালেন — আলো বাতি থেকে জিনিসে পড়ে, তারপর প্রতিফলিত হয়ে আমাদের চোখে ঢোকে। তখনই আমরা দেখি!','About 1,000 years ago the Muslim scientist Ibn al-Haytham showed with experiments that light goes from a lamp to an object, bounces off it and enters our eyes. That is how we see!'),go:()=>{wrongIdea=false;flyTo(V(-1,5,9),V(-1,1.2,.5))}},
  {t:B('ইবনুল হাইসাম একটা অন্ধকার ঘরের দেয়ালে ছোট্ট ছিদ্র করে দেখলেন, বাইরের দৃশ্য ভেতরের দেয়ালে উল্টো হয়ে পড়ে! একে বলে ক্যামেরা অবস্কিউরা — আজকের ক্যামেরার পূর্বপুরুষ।','Ibn al-Haytham made a tiny hole in the wall of a dark room and saw the outside scene appear upside-down on the inside wall! This is the camera obscura — the great-grandparent of today\'s cameras.'),go:()=>{boxL.show=true;flyTo(portrait()?V(0,6,12):V(0,4.5,8),V(.5,1.5,-2.4))}},
  {t:B('পরীক্ষা করে সত্য খোঁজার এই পদ্ধতিই বিজ্ঞানের মূল। তাই অনেকে ইবনুল হাইসামকে বলেন প্রথম সত্যিকারের বিজ্ঞানী!','Finding the truth by testing ideas is the heart of science. That is why many call Ibn al-Haytham the first true scientist!'),go:()=>{boxL.show=true;L3.home()},hint:B('চোখ বা বাক্সে ট্যাপ করো','Tap the eye or the box')}],
 update:(dt,t)=>{const a=lamp.position.clone().add(V(0,2.8,0)),b=apple.position,c=eye3.position;
  rays.forEach(s=>{s.userData.k=(s.userData.k+dt*.35*(playing?1:0))%1;const k=s.userData.k;if(wrongIdea){s.position.lerpVectors(c,b,k);s.material.color.set(0xff6b6b)}else{if(k<.5)s.position.lerpVectors(a,b,k*2);else s.position.lerpVectors(b,c,(k-.5)*2);s.material.color.set(0xffe680)}});
  eye3.rotation.y=Math.sin(t*.8)*.15},
 ayah:{ref:[[24,35]],sn:B('সূরা আন-নূর','Surah An-Nur'),ar:'ٱللَّهُ نُورُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِۚ مَثَلُ نُورِهِۦ كَمِشۡكَوٰةٖ فِيهَا مِصۡبَاحٌۖ ٱلۡمِصۡبَاحُ فِي زُجَاجَةٍۖ ٱلزُّجَاجَةُ كَأَنَّهَا كَوۡكَبٞ دُرِّيّٞ يُوقَدُ مِن شَجَرَةٖ مُّبَٰرَكَةٖ زَيۡتُونَةٖ لَّا شَرۡقِيَّةٖ وَلَا غَرۡبِيَّةٖ يَكَادُ زَيۡتُهَا يُضِيٓءُ وَلَوۡ لَمۡ تَمۡسَسۡهُ نَارٞۚ نُّورٌ عَلَىٰ نُورٖۚ يَهۡدِي ٱللَّهُ لِنُورِهِۦ مَن يَشَآءُۚ وَيَضۡرِبُ ٱللَّهُ ٱلۡأَمۡثَٰلَ لِلنَّاسِۗ وَٱللَّهُ بِكُلِّ شَيۡءٍ عَلِيمٞ',bn:'আল্লাহ নভোমন্ডল ও ভূমন্ডলের জ্যোতি, তাঁর জ্যোতির উদাহরণ যেন একটি কুলঙ্গি, যাতে আছে একটি প্রদীপ, প্রদীপটি একটি কাঁচপাত্রে স্থাপিত, কাঁচপাত্রটি উজ্জ্বল নক্ষত্র সদৃশ্য। তাতে পুতঃপবিত্র যয়তুন বৃক্ষের তৈল প্রজ্বলিত হয়, যা পূর্বমুখী নয় এবং পশ্চিমমুখীও নয়। অগ্নি স্পর্শ না করলেও তার তৈল যেন আলোকিত হওয়ার নিকটবর্তী। জ্যোতির উপর জ্যোতি। আল্লাহ যাকে ইচ্ছা পথ দেখান তাঁর জ্যোতির দিকে। আল্লাহ মানুষের জন্যে দৃষ্টান্তসমূহ বর্ণনা করেন এবং আল্লাহ সব বিষয়ে জ্ঞাত।',en:'Allah is the Light of the heavens and the earth. The example of His light is like a niche within which is a lamp, the lamp is within glass, the glass as if it were a pearly [white] star lit from [the oil of] a blessed olive tree, neither of the east nor of the west, whose oil would almost glow even if untouched by fire. Light upon light. Allah guides to His light whom He wills. And Allah presents examples for the people, and Allah is Knowing of all things.',think:B('চোখ দেখতে আলো লাগে, আর হৃদয় সঠিক পথ দেখতে লাগে আল্লাহর হেদায়েতের আলো।','Our eyes need light to see, and our hearts need the light of Allah\'s guidance to find the right path.')},
 quiz:[{q:B('আমরা কীভাবে দেখি?','How do we see?'),o:[[LIC.see,B('আলো জিনিসে পড়ে চোখে ঢোকে','Light bounces off things into our eyes'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff6b6b"/><ellipse cx="24" cy="40" rx="12" ry="8" fill="#fff"/><path d="M38 40h30" stroke="#fff" stroke-width="5"/>'),B('চোখ থেকে আলো বের হয়','Light shoots out of our eyes')]]},
       {q:B('ক্যামেরা অবস্কিউরায় ছবি কেমন দেখায়?','How does the picture look in a camera obscura?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#2a2a3a"/><path d="M40 66l-14-22h28z" fill="#3fa85a"/><rect x="37" y="14" width="6" height="30" fill="#8a5a32"/>'),B('উল্টো','Upside-down'),1],[svg('<rect width="80" height="80" rx="18" fill="#2a2a3a"/><path d="M40 14l-14 22h28z" fill="#3fa85a"/><rect x="37" y="36" width="6" height="30" fill="#8a5a32"/>'),B('সোজা','The right way up')]]}]};

/* ---------- S4: sound waves ---------- */
const G4=new THREE.Group();
const desk4=M(new THREE.BoxGeometry(6,.4,4),0xc98b5a,1.02);desk4.position.set(-5,1.5,0);G4.add(desk4);[[-7.6,-1.6],[-2.4,-1.6],[-7.6,1.6],[-2.4,1.6]].forEach(([x,z])=>{const l=M(new THREE.BoxGeometry(.3,1.5,.3),0xa8744a,1.02);l.position.set(x,.75,z);G4.add(l)});
const ruler=M(new THREE.BoxGeometry(3.2,.06,.6),0xffc531,1.06);const rulerPiv=new THREE.Group();rulerPiv.position.set(-2.6,1.75,0);ruler.position.x=1.4;rulerPiv.add(ruler);G4.add(rulerPiv);
const hand4=M(new THREE.BoxGeometry(.9,.35,.8),0xe8b48a,1.05);hand4.position.set(-3.1,1.9,0);G4.add(hand4);
const floor4=M(new THREE.CylinderGeometry(14,14,.3,48),0xe8dcc8,1.02);floor4.position.y=-.15;G4.add(floor4);
const kid4=kid(2,0x57c46a);kid4.position.set(7,0,0);kid4.rotation.y=-Math.PI/2;G4.add(kid4);
const RINGS=12;const rings4=[...Array(RINGS)].map((_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,TAU,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x7fd0ff,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,wireframe:true}));m.position.set(0,1.75,0);m.rotation.z=-Math.PI/2;m.userData.k=i/RINGS;G4.add(m);return m});
let loud4=.5,pitch4=.4,vib4=0;
function twang(){vib4=1;const f=lerp(180,900,pitch4);blip(f,.5,'triangle',.03+loud4*.1)}
const L4={id:'sound',g:G4,icon:LIC.wave,t:B('শব্দের ঢেউ','Sound Waves'),env:{...DAY,top:'#ffe6c8',bot:'#fff6ea'},
 home:()=>flyTo(portrait()?V(-1,7,16):V(1,5,14),V(-1,1.6,0)),
 enter:()=>{vib4=0},
 onTap:r=>{if(r.intersectObject(ruler,false).length){twang();return true}return false},
 infoTap:r=>r.intersectObject(kid4,true).length?'l_ear':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><path d="M8 40q8-6 16 0t16 0 16 0 16 0" stroke="#1d1a4a" stroke-width="4" fill="none"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#1fae6a"/><path d="M8 40q8-26 16 0t16 0 16 0 16 0" stroke="#fff" stroke-width="4" fill="none"/>'),bg:'linear-gradient(90deg,#7fd0ff,#1fae6a)',input:v=>{loud4=v;twang();setCap(v>.7?B('জোরে কাঁপালে ঢেউ বড় — শব্দ জোরে!','A big shake makes big waves — a loud sound!'):v<.3?B('আস্তে কাঁপালে ঢেউ ছোট — শব্দ আস্তে।','A small shake makes small waves — a soft sound.'):B('মাঝারি শব্দ।','A medium sound.'))},value:()=>loud4},
 inset:{h:B('শব্দের ঢেউ','The sound wave'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);x.strokeStyle='#7fd0ff';x.lineWidth=3;x.beginPath();const A=h*.32*(.2+loud4*.8)*Math.max(.15,vib4),f=2+pitch4*8;for(let i=0;i<=w;i+=2){const y=h*.45+Math.sin(i/w*TAU*f+performance.now()/90)*A;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke();
  return {big:pitch4>.6?B('উঁচু সুর (চিকন শব্দ)','High pitch (squeaky)'):pitch4<.3?B('নিচু সুর (মোটা শব্দ)','Low pitch (deep)'):B('মাঝারি সুর','Medium pitch'),sm:B('বড় ঢেউ = জোরে • ঘন ঢেউ = উঁচু','tall waves = loud • close waves = high')}}},
 steps:[
  {t:B('শব্দ তৈরি হয় কাঁপুনি থেকে! টেবিলের কিনারে স্কেলটাকে টোকা দাও — দেখো কেমন কাঁপছে।','Sound is made by vibrations! Flick the ruler on the edge of the table — see how it shakes.'),go:()=>{L4.home();setTimeout(twang,500)}},
  {t:B('কাঁপুনি বাতাসকে ঠেলে দেয়, আর বাতাসে ঢেউয়ের মতো ছড়িয়ে আমাদের কানে পৌঁছায়। নীল গম্বুজগুলো শব্দের ঢেউ।','The vibration pushes the air, and it spreads through the air like waves until it reaches our ears. The blue domes are sound waves.'),go:()=>{twang();flyTo(V(2,8,12),V(1,1.6,0))}},
  {t:B('জোরে কাঁপালে বড় ঢেউ — শব্দ জোরে। ঘন ঘন কাঁপলে উঁচু সুর, ধীরে কাঁপলে নিচু সুর।','A big shake makes big waves — a loud sound. Fast shaking makes a high pitch; slow shaking makes a low pitch.'),go:()=>{pitch4=.8;twang();setTimeout(()=>{pitch4=.15;twang()},900)}},
  {t:B('শব্দ চলতে বাতাস, পানি বা কঠিন কিছু লাগে। মহাকাশে বাতাস নেই, তাই সেখানে কোনো শব্দ শোনা যায় না!','Sound needs air, water or something solid to travel through. Space has no air, so no sound can be heard there!'),go:()=>L4.home()},
  {t:B('কুরআন আমাদের নরম স্বরে কথা বলতে শেখায়। এবার তুমি! স্কেলে টোকা দাও, স্লাইডার দিয়ে জোর বদলাও, নিচের বোতামে সুর বদলাও।','The Quran teaches us to speak with a gentle voice. Your turn! Flick the ruler, change the loudness with the slider, and the pitch with the buttons.'),go:()=>{L4.home();tray([{ic:svg('<rect width="80" height="80" rx="18" fill="#1d1a4a"/><path d="M8 40q12-20 24 0t24 0 24 0" stroke="#fff" stroke-width="4" fill="none"/>'),t:B('নিচু সুর','Low pitch'),on:()=>{pitch4=.15;twang()}},{ic:svg('<rect width="80" height="80" rx="18" fill="#9a5ae8"/><path d="M8 40q4-20 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0" stroke="#fff" stroke-width="4" fill="none"/>'),t:B('উঁচু সুর','High pitch'),on:()=>{pitch4=.85;twang()}},{ic:LIC.wave,t:B('টোকা দাও','Flick'),on:twang}])},keepTray:true,hint:B('স্কেলে ট্যাপ করো','Tap the ruler')}],
 update:(dt,t)=>{vib4=Math.max(0,vib4-dt*.7);rulerPiv.rotation.z=Math.sin(t*lerp(30,90,pitch4))*.25*vib4*(.3+loud4);
  rings4.forEach(m=>{m.userData.k=(m.userData.k+dt*.35)%1;const k=m.userData.k;m.scale.setScalar(.5+k*9);m.material.opacity=vib4*(1-k)*(.15+loud4*.4)})},
 ayah:{ref:[[31,19]],sn:B('সূরা লুকমান','Surah Luqman'),ar:'وَٱقۡصِدۡ فِي مَشۡيِكَ وَٱغۡضُضۡ مِن صَوۡتِكَۚ إِنَّ أَنكَرَ ٱلۡأَصۡوَٰتِ لَصَوۡتُ ٱلۡحَمِيرِ',bn:'পদচারণায় মধ্যবর্তিতা অবলম্বন কর এবং কন্ঠস্বর নীচু কর। নিঃসন্দেহে গাধার স্বরই সর্বাপেক্ষা অপ্রীতিকর।',en:'And be moderate in your pace and lower your voice; indeed, the most disagreeable of sounds is the voice of donkeys.',think:B('লুকমান (আ.) তাঁর ছেলেকে নরম স্বরে কথা বলতে উপদেশ দিয়েছিলেন। আমরাও চিৎকার না করে সুন্দর করে কথা বলি।','Luqman advised his son to speak gently. We too speak kindly instead of shouting.')},
 quiz:[{q:B('শব্দ কী থেকে তৈরি হয়?','What makes a sound?'),o:[[LIC.wave,B('কাঁপুনি','Vibrations'),1],[IC.sun,B('আলো','Light')]]},
       {q:B('মহাকাশে কি শব্দ শোনা যায়?','Can you hear sound in space?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#1d1a4a"/><path d="M24 24l32 32M56 24L24 56" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>'),B('না — বাতাস নেই','No — there is no air'),1],[svg('<rect width="80" height="80" rx="18" fill="#1fae6a"/><path d="M22 42l12 12 24-26" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>'),B('হ্যাঁ, খুব জোরে','Yes, very loud')]]}]};

/* ---------- S5: echoes ---------- */
const G5=new THREE.Group();
const valley=M(new THREE.BoxGeometry(60,.4,16),0x8fd46a,1.02);valley.position.y=-.2;G5.add(valley);
const cliff=M(new THREE.BoxGeometry(4,9,8),0x9a8a7a,1.03,{flatShading:true});G5.add(cliff);
const kid5=kid(2,0xe84a6a);kid5.position.set(-20,0,0);kid5.rotation.y=Math.PI/2;G5.add(kid5);
const call5=new THREE.Object3D();call5.position.set(-20,4.6,0);G5.add(call5);const callL=addLabel(call5,B('আসসালামু আলাইকুম!','Assalamu alaikum!'),'big',0,G5);callL.show=false;
const wave5=new THREE.Mesh(new THREE.TorusGeometry(1.3,.14,6,40,Math.PI),new THREE.MeshBasicMaterial({color:0x7fd0ff,transparent:true}));wave5.rotation.y=Math.PI/2;G5.add(wave5);wave5.visible=false;
let dist5=170,t5=-1,echoed=false;
function placeCliff(){const x=-20+lerp(8,36,(dist5-50)/450)+2;cliff.position.set(x,4.5,0)}
function shout(){t5=0;echoed=false;wave5.visible=true;callL.show=true;blip(520,.25,'sine',.08);setTimeout(()=>callL.show=false,1200)}
const travel=()=>2*dist5/343;
const L5={id:'echo',g:G5,icon:LIC.echo,t:B('প্রতিধ্বনি','Echoes'),env:{...DAY,minD:8,maxD:80},
 home:()=>flyTo(portrait()?V(-6,12,56):V(-6,9,40),V(-6,3,0)),
 enter:()=>{dist5=170;placeCliff();t5=-1},
 infoTap:r=>r.intersectObject(cliff,false).length?'l_echo':null,
 slider:{l:svg('<rect width="80" height="80" rx="18" fill="#8fd46a"/><rect x="40" y="16" width="12" height="50" fill="#9a8a7a"/><circle cx="26" cy="50" r="6" fill="#e84a6a"/>'),r:svg('<rect width="80" height="80" rx="18" fill="#8fd46a"/><rect x="62" y="16" width="12" height="50" fill="#9a8a7a"/><circle cx="12" cy="50" r="6" fill="#e84a6a"/>'),bg:'linear-gradient(90deg,#8fd46a,#9a8a7a)',input:v=>{dist5=Math.round(50+v*450);placeCliff();setCap(B(`পাহাড় ${bnD(dist5)} মিটার দূরে। প্রতিধ্বনি ফিরতে লাগবে প্রায় ${bnD(travel().toFixed(1))} সেকেন্ড।`,`The cliff is ${dist5} m away. The echo takes about ${travel().toFixed(1)} seconds to come back.`))},value:()=>(dist5-50)/450},
 inset:{h:B('প্রতিধ্বনির সময়','Echo time'),draw:(x,w,h)=>{x.fillStyle='#14104a';x.fillRect(0,0,w,h);const k=t5<0?0:Math.min(1,t5/travel());x.fillStyle='#ffffff33';x.fillRect(14,h*.42,w-28,12);x.fillStyle='#7fd0ff';x.fillRect(14,h*.42,(w-28)*k,12);return {big:B(`${bnD(travel().toFixed(1))} সেকেন্ড`,`${travel().toFixed(1)} seconds`),sm:B('শব্দ: সেকেন্ডে ৩৪৩ মিটার','sound: 343 m per second')}}},
 steps:[
  {t:B('পাহাড় বা বড় দেয়ালের দিকে জোরে ডাক দিলে একটু পরে নিজের ডাক আবার শোনা যায় — একে বলে প্রতিধ্বনি!','Shout towards a cliff or a big wall, and a moment later you hear your own voice again — that is an echo!'),go:()=>{L5.home();setTimeout(shout,700)}},
  {t:B('শব্দের ঢেউ পাহাড়ে লেগে ফিরে আসে — ঠিক আলো আয়নায় যেমন ফেরে। বাতাসে শব্দ চলে সেকেন্ডে প্রায় ৩৪৩ মিটার।','The sound wave hits the cliff and bounces back — just as light bounces off a mirror. In air, sound travels about 343 metres every second.'),go:()=>{shout();flyTo(portrait()?V(-10,12,50):V(-10,9,36),V(-10,3,0))}},
  {t:B('পাহাড় যত দূরে, প্রতিধ্বনি তত দেরিতে আসে। খুব কাছে হলে প্রতিধ্বনি আলাদা করে শোনাই যায় না।','The farther the cliff, the later the echo. If it is very close, you can\'t hear the echo separately at all.'),go:()=>{dist5=420;placeCliff();L5.home();setTimeout(shout,600)}},
  {t:B('বাদুড় আর ডলফিন প্রতিধ্বনি দিয়ে "দেখে"! তারা শব্দ ছুড়ে, ফেরত আসা প্রতিধ্বনি শুনে অন্ধকারেও পথ আর খাবার খুঁজে পায়। জাহাজও এভাবে সাগরের গভীরতা মাপে।','Bats and dolphins "see" with echoes! They send out sounds and listen to the echoes to find their way and food, even in the dark. Ships measure the depth of the sea this way too.'),go:()=>L5.home()},
  {t:B('এবার তুমি! স্লাইডার দিয়ে পাহাড় সরাও, তারপর "ডাক দাও" চাপো — প্রতিধ্বনি কখন আসে?','Your turn! Move the cliff with the slider, then press "Call out" — when does the echo come?'),go:()=>{L5.home();tray([{ic:LIC.echo,t:B('ডাক দাও','Call out'),on:shout}],0)},keepTray:true,hint:B('স্লাইডার টানো • বোতাম চাপো','Drag the slider • press the button')}],
 update:(dt)=>{if(t5<0||!playing)return;t5+=dt;const T2=travel(),k=t5/T2;const x0=-19,x1=cliff.position.x-2;
  if(k<.5){wave5.position.set(lerp(x0,x1,k*2),2,0);wave5.rotation.y=Math.PI/2;wave5.scale.setScalar(1+k*4)}else if(k<1){wave5.position.set(lerp(x1,x0,(k-.5)*2),2,0);wave5.rotation.y=-Math.PI/2;wave5.scale.setScalar(3-(k-.5)*2)}
  else{if(!echoed){echoed=true;blip(520,.25,'sine',.035);setCap(B(`প্রতিধ্বনি! ${bnD(T2.toFixed(1))} সেকেন্ড লাগল — শব্দ পাহাড়ে গিয়ে আবার ফিরে এসেছে।`,`Echo! It took ${T2.toFixed(1)} seconds — the sound went to the cliff and came back.`),true)}wave5.visible=false;t5=-1}},
 ayah:{ref:[[67,13]],sn:B('সূরা আল-মুলক','Surah Al-Mulk'),ar:'وَأَسِرُّواْ قَوۡلَكُمۡ أَوِ ٱجۡهَرُواْ بِهِۦٓۖ إِنَّهُۥ عَلِيمُۢ بِذَاتِ ٱلصُّدُورِ',bn:'তোমরা তোমাদের কথা গোপনে বল অথবা প্রকাশ্যে বল, তিনি তো অন্তরের বিষয়াদি সম্পর্কে সম্যক অবগত।',en:'And conceal your speech or publicize it; indeed, He is Knowing of that within the breasts.',think:B('আমাদের ডাক পাহাড়ে লেগে ফিরে আসে — কিন্তু আল্লাহ আমাদের মনের কথাও জানেন, না বললেও।','Our voice bounces back from the cliff — but Allah knows even what is in our hearts, unspoken.')},
 quiz:[{q:B('প্রতিধ্বনি কেন হয়?','Why does an echo happen?'),o:[[LIC.echo,B('শব্দ বাধায় লেগে ফিরে আসে','Sound bounces back off something'),1],[IC.sun,B('সূর্য শব্দ বানায়','The Sun makes sound')]]},
       {q:B('কোন প্রাণী প্রতিধ্বনি দিয়ে পথ খোঁজে?','Which animal finds its way with echoes?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#1d1a4a"/><path d="M40 34c-6-10-20-10-28 0 8 0 10 6 14 10 4-4 8-6 14-6 6 0 10 2 14 6 4-4 6-10 14-10-8-10-22-10-28 0z" fill="#9a8aaa"/>'),B('বাদুড়','The bat'),1],[svg('<rect width="80" height="80" rx="18" fill="#ffe14a"/><circle cx="40" cy="44" r="16" fill="#fff"/>'),B('মুরগি','The hen')]]}]};

/* ---------- info cards ---------- */
const rw=(lb,le,vb,ve,w)=>[_B(lb,le),_B(vb,ve),w];
addInfo({
 l_eye:{t:_B('চোখ কীভাবে দেখে','How the eye sees'),sub:_B('আলো ঢুকলেই দেখা','Seeing starts when light comes in'),c:'#54b8ff',c2:'#1d1a4a',rows:[rw('আলো ঢোকে','Light enters through','মণি (পিউপিল)','the pupil'),rw('ছবি পড়ে','The picture lands on','রেটিনা — চোখের পেছনের পর্দা','the retina — the screen at the back',1)],did:_B('রেটিনায় ছবিটা আসলে উল্টো পড়ে — মস্তিষ্ক সোজা করে নেয়!','The picture on the retina is really upside-down — the brain turns it the right way up!')},
 l_camera:{t:_B('ক্যামেরা অবস্কিউরা','Camera obscura'),sub:_B('"অন্ধকার ঘর"','"Dark room"'),c:'#2a2a3a',c2:'#9a5ae8',rows:[rw('কে ব্যাখ্যা করেন','Explained by','ইবনুল হাইসাম (৯৬৫–১০৪০ খ্রি.)','Ibn al-Haytham (965–1040 CE)',1),rw('বই','Book','কিতাব আল-মানাজির (আলোকবিজ্ঞানের বই)','Kitab al-Manazir (Book of Optics)',1)],did:_B('তুমিও বানাতে পারো: জুতার বাক্সে সূঁচের ছিদ্র করো, উল্টো দিকে কাগজ লাগাও!','You can make one: poke a pinhole in a shoebox and tape paper on the other end!')},
 l_ear:{t:_B('কান কীভাবে শোনে','How the ear hears'),sub:_B('কাঁপুনি থেকে শব্দ','From shaking to sound'),c:'#ffc531',c2:'#b07a10',rows:[rw('প্রথমে কাঁপে','First to shake','কানের পর্দা','the eardrum'),rw('তারপর','Then','ছোট্ট তিনটা হাড় কাঁপুনি বাড়ায়','three tiny bones pass the shaking on',1)],did:_B('আমরা শুনতে না পেলেও কুকুর আর বাদুড় খুব উঁচু সুরের শব্দ শুনতে পায়।','Dogs and bats can hear very high sounds that we cannot.')},
 l_echo:{t:_B('প্রতিধ্বনি','Echo'),sub:_B('ফিরে আসা শব্দ','Sound that comes back'),c:'#e84a6a',c2:'#6a2a3a',rows:[rw('শব্দের গতি (বাতাসে)','Speed of sound in air','সেকেন্ডে প্রায় ৩৪৩ মিটার','about 343 m every second',1),rw('পানিতে','In water','সেকেন্ডে প্রায় ১,৫০০ মিটার','about 1,500 m every second',1)],did:_B('শব্দ পানিতে বাতাসের চেয়ে চার গুণেরও বেশি দ্রুত চলে — তিমি অনেক দূর থেকে একে অপরকে ডাকতে পারে।','Sound travels over four times faster in water than in air — whales can call to each other from far away.')}});
boot({lessons:[L1,L2,L3,L4,L5]});
