import * as THREE from 'three';
import {$,TAU,clamp,lang,playing,T,controls,bloom,toon,rnd,sky,pointsMat,stars,kid,mosque,palm,textSprite,hemi,dir,addLabel,flyTo,V,blip,svg,IC,icon,done,setCap,hint,setSlider,env,fovAdd,setPlay,down,boot} from '../engine/engine.js';
import {showInfo} from '../engine/info';
import '../engine/info-data';
/* ===== Star Map (constellations) ===== */
const B=(bn,en)=>({bn,en});
const D2R=Math.PI/180, LAT=23.8*D2R, R=90, EYE=V(0,1.6,0);
/* named stars: [key, RA hours, Dec deg, mag, colour] */
const ST={
 betel:[5.919,7.41,.5,'#ffad6b'],rigel:[5.242,-8.20,.1,'#cfe0ff'],bella:[5.419,6.35,1.6,'#dfe8ff'],saiph:[5.796,-9.67,2.1,'#dfe8ff'],alnitak:[5.679,-1.94,1.8,'#e6eeff'],alnilam:[5.604,-1.20,1.7,'#e6eeff'],mintaka:[5.533,-.30,2.2,'#e6eeff'],meissa:[5.585,9.93,3.4,'#e6eeff'],
 dubhe:[11.062,61.75,1.8,'#ffe2b0'],merak:[11.031,56.38,2.4,'#fff'],phecda:[11.897,53.69,2.4,'#fff'],megrez:[12.257,57.03,3.3,'#fff'],alioth:[12.900,55.96,1.8,'#fff'],mizar:[13.399,54.93,2.2,'#fff'],alkaid:[13.792,49.31,1.9,'#e6eeff'],
 polaris:[2.530,89.26,2.0,'#fff6d8'],
 caph:[.153,59.15,2.3,'#fff'],schedar:[.675,56.54,2.2,'#ffe2b0'],gcas:[.945,60.72,2.2,'#e6eeff'],ruchbah:[1.430,60.24,2.7,'#fff'],segin:[1.907,63.67,3.4,'#e6eeff'],
 sirius:[6.752,-16.72,-1.46,'#d8e6ff'],mirzam:[6.378,-17.96,2.0,'#e6eeff'],adhara:[6.977,-28.97,1.5,'#e6eeff'],wezen:[7.140,-26.39,1.8,'#fff6d8'],aludra:[7.402,-29.30,2.4,'#e6eeff'],
 aldeb:[4.599,16.51,.9,'#ffb070'],elnath:[5.438,28.61,1.65,'#e6eeff'],ztau:[5.627,21.14,3.0,'#e6eeff'],gtau:[4.330,15.63,3.6,'#ffe2b0'],dtau:[4.382,17.54,3.8,'#ffe2b0'],etau:[4.477,19.18,3.5,'#ffe2b0'],ttau:[4.479,15.87,3.4,'#fff'],
 alcyone:[3.791,24.11,2.9,'#dfe8ff'],atlas:[3.819,24.05,3.6,'#dfe8ff'],electra:[3.748,24.11,3.7,'#dfe8ff'],maia:[3.763,24.37,3.9,'#dfe8ff'],merope:[3.772,23.95,4.2,'#dfe8ff'],taygeta:[3.754,24.47,4.3,'#dfe8ff'],pleione:[3.819,24.14,5.0,'#dfe8ff'],
 regulus:[10.140,11.97,1.4,'#dfe8ff'],eleo:[10.122,16.76,3.5,'#fff'],algieba:[10.333,19.84,2.0,'#ffe2b0'],zleo:[10.278,23.42,3.4,'#fff'],muleo:[9.879,26.01,3.9,'#ffe2b0'],epsleo:[9.764,23.77,3.0,'#fff6d8'],zosma:[11.235,20.52,2.6,'#fff'],chertan:[11.237,15.43,3.3,'#fff'],denebola:[11.818,14.57,2.1,'#fff'],
 antares:[16.490,-26.43,1.0,'#ff7a5a'],graffias:[16.091,-19.81,2.6,'#e6eeff'],dsco:[16.006,-22.62,2.3,'#e6eeff'],pisco:[15.981,-26.11,2.9,'#e6eeff'],ssco:[16.353,-25.59,2.9,'#e6eeff'],tsco:[16.598,-28.22,2.8,'#e6eeff'],esco:[16.836,-34.29,2.3,'#ffe2b0'],musco:[16.864,-38.05,3.0,'#e6eeff'],zsco:[16.910,-42.36,3.6,'#ffe2b0'],etsco:[17.203,-43.24,3.3,'#fff'],thsco:[17.622,-43.00,1.9,'#fff6d8'],isco:[17.793,-40.13,3.0,'#fff'],ksco:[17.708,-39.03,2.4,'#e6eeff'],shaula:[17.560,-37.10,1.6,'#e6eeff'],
 deneb:[20.690,45.28,1.25,'#fff'],sadr:[20.370,40.26,2.2,'#fff6d8'],gienah:[20.770,33.97,2.5,'#ffe2b0'],dcyg:[19.750,45.13,2.9,'#e6eeff'],albireo:[19.512,27.96,3.1,'#ffd08a']};
const CON=[
 {k:'orion',n:B('কালপুরুষ (ওরিয়ন)','Orion'),ar:'الجبار',s:['betel','bella','meissa','mintaka','alnilam','alnitak','saiph','rigel'],l:[['meissa','betel'],['meissa','bella'],['betel','alnitak'],['bella','mintaka'],['mintaka','alnilam'],['alnilam','alnitak'],['alnitak','saiph'],['mintaka','rigel']],f:B('কালপুরুষ — এক শিকারির ছবি। মাঝখানে এক সারিতে তিনটি তারা — তার কোমরবন্ধ।','Orion — the hunter. Three stars in a row make his belt.')},
 {k:'uma',n:B('সপ্তর্ষিমণ্ডল','Big Dipper'),ar:'بنات نعش',s:['dubhe','merak','phecda','megrez','alioth','mizar','alkaid'],l:[['alkaid','mizar'],['mizar','alioth'],['alioth','megrez'],['megrez','dubhe'],['dubhe','merak'],['merak','phecda'],['phecda','megrez']],f:B('সপ্তর্ষিমণ্ডল — সাতটি তারা, দেখতে হাতলওয়ালা চামচের মতো।','The Big Dipper — seven stars shaped like a big spoon.')},
 {k:'cas',n:B('ক্যাসিওপিয়া','Cassiopeia'),ar:'ذات الكرسي',s:['caph','schedar','gcas','ruchbah','segin'],l:[['caph','schedar'],['schedar','gcas'],['gcas','ruchbah'],['ruchbah','segin']],f:B('ক্যাসিওপিয়া দেখতে ইংরেজি W অক্ষরের মতো।','Cassiopeia looks like the letter W.')},
 {k:'cma',n:B('বৃহৎ লুব্ধক','Canis Major'),ar:'الكلب الأكبر',s:['sirius','mirzam','wezen','adhara','aludra'],l:[['mirzam','sirius'],['sirius','wezen'],['wezen','adhara'],['wezen','aludra']],f:B('এর মধ্যে আছে লুব্ধক — রাতের আকাশের সবচেয়ে উজ্জ্বল তারা।','It holds Sirius — the brightest star in the night sky.')},
 {k:'tau',n:B('বৃষ (ষাঁড়)','Taurus'),ar:'الثور',s:['aldeb','elnath','ztau','gtau','dtau','etau','ttau'],l:[['gtau','dtau'],['dtau','etau'],['etau','elnath'],['gtau','ttau'],['ttau','aldeb'],['aldeb','ztau']],f:B('বৃষ — ষাঁড়ের মাথা। লাল চোখের মতো তারাটার নাম আলদেবারান।','Taurus — the bull\'s head. Its red eye is the star Aldebaran.')},
 {k:'leo',n:B('সিংহ','Leo'),ar:'الأسد',s:['regulus','eleo','algieba','zleo','muleo','epsleo','zosma','chertan','denebola'],l:[['regulus','eleo'],['eleo','algieba'],['algieba','zleo'],['zleo','muleo'],['muleo','epsleo'],['algieba','zosma'],['zosma','denebola'],['denebola','chertan'],['chertan','regulus'],['zosma','chertan']],f:B('সিংহ — বসে থাকা এক সিংহ। লেজের তারার নাম দেনেবোলা, মানে "সিংহের লেজ"।','Leo — a resting lion. The tail star Denebola means "the lion\'s tail".')},
 {k:'sco',n:B('বৃশ্চিক','Scorpius'),ar:'العقرب',s:['graffias','dsco','pisco','ssco','antares','tsco','esco','musco','zsco','etsco','thsco','isco','ksco','shaula'],l:[['graffias','dsco'],['dsco','pisco'],['dsco','ssco'],['ssco','antares'],['antares','tsco'],['tsco','esco'],['esco','musco'],['musco','zsco'],['zsco','etsco'],['etsco','thsco'],['thsco','isco'],['isco','ksco'],['ksco','shaula']],f:B('বৃশ্চিক — বিছার মতো বাঁকা লেজ। লাল তারা আন্তারেস হলো তার হৃদয়।','Scorpius — a scorpion with a curly tail. Red Antares is its heart.')},
 {k:'cyg',n:B('সিগনাস (রাজহাঁস)','Cygnus (Swan)'),ar:'الدجاجة',s:['deneb','sadr','gienah','dcyg','albireo'],l:[['deneb','sadr'],['sadr','albireo'],['dcyg','sadr'],['sadr','gienah']],f:B('সিগনাস — উড়ন্ত রাজহাঁস। লেজের তারার নাম দেনেব, মানে "লেজ"।','Cygnus — a flying swan. Its tail star Deneb means "tail".')}];
const NAMES={betel:B('বেটেলজিউস','Betelgeuse'),rigel:B('রিগেল','Rigel'),alnitak:B('আলনিতাক','Alnitak'),alnilam:B('আলনিলাম','Alnilam'),mintaka:B('মিনতাকা','Mintaka'),polaris:B('ধ্রুবতারা','Pole Star'),sirius:B('লুব্ধক (শি\'রা)','Sirius'),aldeb:B('আলদেবারান','Aldebaran'),antares:B('আন্তারেস','Antares'),deneb:B('দেনেব','Deneb'),regulus:B('রেগুলাস','Regulus'),denebola:B('দেনেবোলা','Denebola'),dubhe:B('দুবহে','Dubhe'),alcyone:B('কৃত্তিকা','Pleiades')};
const PLE=['alcyone','atlas','electra','maia','merope','taygeta','pleione'];
const G=new THREE.Group();
const keys=Object.keys(ST);const KI={};keys.forEach((k,i)=>KI[k]=i);
const named=new THREE.BufferGeometry();
const nStars=pointsMat(named,new Array(keys.length*3).fill(0),keys.map(k=>clamp(17-ST[k][2]*3.4,5,30)*(k==='sirius'?1.3:PLE.includes(k)?1.5:1)),keys.map(()=>rnd()*TAU),keys.flatMap(k=>{const c=new THREE.Color(ST[k][3]);return[c.r,c.g,c.b]}));G.add(nStars);
const BGN=1600,bgRA=[],bgDec=[];for(let i=0;i<BGN;i++){bgRA.push(rnd()*24);bgDec.push(Math.asin(rnd()*2-1)/D2R)}
const bgG=new THREE.BufferGeometry();const bgStars=pointsMat(bgG,new Array(BGN*3).fill(0),bgRA.map(()=>rnd()<.05?6:2.2+rnd()*2.6),bgRA.map(()=>rnd()*TAU),bgRA.flatMap(()=>{const c=new THREE.Color().setHSL(.6,.3,.75+rnd()*.25);return[c.r,c.g,c.b]}));G.add(bgStars);
// milky-way-ish glow band
const allSeg=[];CON.forEach(c=>c.l.forEach(([a,b])=>allSeg.push([c.k,a,b])));
const lineG=new THREE.BufferGeometry();lineG.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(allSeg.length*6),3));lineG.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(allSeg.length*6),3));
const lines=new THREE.LineSegments(lineG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85}));lines.frustumCulled=false;G.add(lines);
const pointer=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,0)]),new THREE.LineDashedMaterial({color:0xffffff,dashSize:2,gapSize:1.5,transparent:true,opacity:.8}));pointer.frustumCulled=false;G.add(pointer);
const anchors={};keys.forEach(k=>{const a=new THREE.Object3D();G.add(a);anchors[k]=a});
const pos={};
let LST=5.5,showCon={},lit={},litCon=null;
function horiz(raH,decD){const H=(LST-raH)*15*D2R,d=decD*D2R;const sa=Math.sin(LAT)*Math.sin(d)+Math.cos(LAT)*Math.cos(d)*Math.cos(H);const alt=Math.asin(sa);const az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(LAT)-Math.cos(d)*Math.sin(LAT)*Math.cos(H));return[az,alt]}
const dirV=(az,alt,r=1)=>V(Math.sin(az)*Math.cos(alt)*r,Math.sin(alt)*r,-Math.cos(az)*Math.cos(alt)*r);
function updSky(){const p=named.attributes.position.array;keys.forEach((k,i)=>{const[az,alt]=horiz(ST[k][0],ST[k][1]);const v=dirV(az,alt,R).add(EYE);pos[k]=v;p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z;anchors[k].position.copy(v)});named.attributes.position.needsUpdate=true;
 const q=bgG.attributes.position.array;for(let i=0;i<BGN;i++){const[az,alt]=horiz(bgRA[i],bgDec[i]);const v=dirV(az,alt,R+2);q[i*3]=v.x;q[i*3+1]=v.y+1.6;q[i*3+2]=v.z}bgG.attributes.position.needsUpdate=true;
 const lp=lineG.attributes.position.array,lc=lineG.attributes.color.array;const gold=new THREE.Color(1.2,.95,.4),soft=new THREE.Color(.45,.55,.85),off=new THREE.Color(0,0,0);
 allSeg.forEach(([ck,a,b],i)=>{const vis=showCon[ck]&&(litCon!==ck||(lit[a]&&lit[b]));const col=vis?(litCon===ck||showCon[ck]==='hi'?gold:soft):off;const A=pos[a],Bp=pos[b];lp.set([A.x,A.y,A.z,Bp.x,Bp.y,Bp.z],i*6);lc.set([col.r,col.g,col.b,col.r,col.g,col.b],i*6)});lineG.attributes.position.needsUpdate=true;lineG.attributes.color.needsUpdate=true;
 if(pointer.visible){pointer.geometry.setFromPoints([pos.merak,pos.dubhe,pos.polaris]);pointer.computeLineDistances()}
 labs.forEach(L=>{L.show=L.want&&anchors[L.k].position.y>2})}
/* ground & horizon */
const ground=new THREE.Mesh(new THREE.CircleGeometry(400,64).rotateX(-Math.PI/2),toon(0x113a2a));G.add(ground);
for(let i=0;i<26;i++){const a=i/26*TAU,r=70+rnd()*10;const h=new THREE.Mesh(new THREE.SphereGeometry(8+rnd()*10,16,8,0,TAU,0,Math.PI/2),toon(0x0c2c20));h.scale.y=.35+rnd()*.3;h.position.set(Math.sin(a)*r,-.5,-Math.cos(a)*r);G.add(h)}
const mq=mosque(2.4);mq.position.set(-16,0,-30);mq.rotation.y=.5;G.add(mq);
const pl1=palm(1.6);pl1.position.set(14,0,-26);G.add(pl1);const pl2=palm(1.3);pl2.position.set(24,0,20);G.add(pl2);const pl3=palm(1.4);pl3.position.set(-26,0,16);G.add(pl3);
const compass=[];
[[0,'উত্তর','North'],[90,'পূর্ব','East'],[180,'দক্ষিণ','South'],[270,'পশ্চিম','West']].forEach(([az,bn,en])=>{const sbn=textSprite(bn,{bg:'#fff8e8',col:'#1d1a4a',h:3.2}),sen=textSprite(en,{bg:'#fff8e8',col:'#1d1a4a',h:3.2});const p=dirV(az*D2R,.06,60);sbn.position.copy(p);sen.position.copy(p);sbn.userData.lang='bn';sen.userData.lang='en';G.add(sbn,sen);compass.push(sbn,sen)});
function syncCompass(){compass.forEach(s=>s.visible=s.userData.lang===lang)}
const kidS=kid(1.1,0x54b8ff);kidS.position.set(1.2,0,-3.2);kidS.rotation.set(-.35,-.4,0);G.add(kidS);
const labs=[];
function starLabel(k,t,cls=''){const L=addLabel(anchors[k],t||NAMES[k],cls,0,G);L.k=k;L.want=false;labs.push(L);return L}
const beltL=null;const LB={};Object.keys(NAMES).forEach(k=>LB[k]=starLabel(k,NAMES[k],'big'));LB.belt=starLabel('alnilam',B('কোমরবন্ধের ৩ তারা','The 3 belt stars'),'big');CON.forEach(c=>{const mid=c.s[Math.floor(c.s.length/2)];c.L=starLabel(c.k==='orion'?'meissa':c.k==='uma'?'megrez':c.k==='cas'?'gcas':c.k==='cma'?'wezen':c.k==='tau'?'elnath':c.k==='leo'?'zleo':c.k==='sco'?'tsco':'sadr',c.n)});
function want(list){labs.forEach(L=>L.want=false);list.forEach(L=>L.want=true)}
/* view helpers */
function look(azD,altD,d=1.6){const dv=dirV(azD*D2R,altD*D2R,1);flyTo(EYE.clone().sub(dv),EYE.clone(),d)}
function nearestStar(r,list,maxDeg=4){let best=null,bd=1e9;for(const k of list){const v=pos[k].clone().sub(r.ray.origin).normalize();const a=v.angleTo(r.ray.direction)/D2R;if(a<bd){bd=a;best=k}}return bd<maxDeg?best:null}
let spinRate=0,target=null;
const ENV={hemi:.55,hemiCol:0x8fa8ff,hemiGround:0x0a2018,dir:{pos:V(-20,30,10),i:.5,c:0x9fb2ff},top:'#141055',bot:'#2a2468',glow:.9,stars:false,minD:1,maxD:1,rotate:true,zoom:false,fovAdd:14,bloom:.9};
controls.rotateSpeed=-.35;
/* connect game */
function startConnect(ck){litCon=ck;lit={};showCon={[ck]:true};const c=CON.find(x=>x.k===ck);want([]);updSky();setCap({bn:'তারাগুলো একটা একটা করে ছোঁও — রেখা জুড়ে '+c.n.bn+' তৈরি হবে!',en:'Tap the stars one by one — lines will join to make '+c.n.en+'!'},true)}
function tapConnect(r){const c=CON.find(x=>x.k===litCon);const k=nearestStar(r,c.s,5);if(!k||lit[k])return;lit[k]=true;blip(480+Object.keys(lit).length*60,.18);updSky();
 if(c.s.every(s=>lit[s])){litCon=null;showCon={[c.k]:'hi'};blip(880,.3);c.L.want=true;updSky();setCap({bn:'শাবাশ! তুমি '+c.n.bn+' এঁকেছ! '+c.f.bn,en:'Well done! You drew '+c.n.en+'! '+c.f.en},true)}}
const monthN=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],monthE=['January','February','March','April','May','June','July','August','September','October','November','December'];
const lstOfMonth=m=>(((m-9.7)*2-3)%24+24)%24; // ~9pm local sidereal time; m=1..13
let monthV=1;
function inset(x,w,h){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#141055');g.addColorStop(1,'#2a2468');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffc531';x.font='800 54px "Baloo Da 2",sans-serif';x.textAlign='center';const m=Math.floor(monthV-1)%12;x.fillText(lang==='bn'?monthN[m]:monthE[m],w/2,h*.45);x.font='700 34px "Baloo Da 2",sans-serif';x.fillStyle='#fff';x.fillText(lang==='bn'?'রাত ৯টার আকাশ':'Sky at 9 pm',w/2,h*.72);return{big:'',sm:''}}

/* ---- lessons ---- */
const LIC={
 orion:'<svg viewBox="0 0 48 48"><g stroke="#ffc531" stroke-width="2"><path d="M14 8l-2 12 8 6 8-6-2-12M20 26l-6 14M28 20l6 18"/></g><g fill="#fff8e8" stroke="#1d1a4a" stroke-width="1.5"><circle cx="14" cy="8" r="3.5" fill="#ff9a5c"/><circle cx="26" cy="8" r="3"/><circle cx="20" cy="22" r="2.5"/><circle cx="24" cy="21" r="2.5"/><circle cx="16" cy="23" r="2.5"/><circle cx="14" cy="40" r="3"/><circle cx="34" cy="38" r="3.5" fill="#bcd8ff"/></g></svg>',
 pole:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="none" stroke="#54b8ff" stroke-width="2" stroke-dasharray="4 3"/><circle cx="24" cy="24" r="10" fill="none" stroke="#54b8ff" stroke-width="2" stroke-dasharray="4 3"/><path d="M24 15l2.5 6 6 .5-4.6 4 1.4 6L24 28l-5.3 3.5 1.4-6-4.6-4 6-.5z" fill="#ffc531" stroke="#1d1a4a" stroke-width="1.5"/></svg>',
 sirius:'<svg viewBox="0 0 48 48"><path d="M24 4l4 16 16 4-16 4-4 16-4-16-16-4 16-4z" fill="#d8e6ff" stroke="#1d1a4a" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="24" r="5" fill="#fff"/></svg>',
 names:'<svg viewBox="0 0 48 48"><rect x="6" y="8" width="36" height="32" rx="6" fill="#fff8e8" stroke="#1d1a4a" stroke-width="2.5"/><path d="M14 30c4 2 10 2 14-2M30 18a3 3 0 1 0 0 .1" stroke="#25c4a0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M36 10l1.5 3.5 3.5.3-2.7 2.3.8 3.6-3.1-2-3.1 2 .8-3.6-2.7-2.3 3.5-.3z" fill="#ffc531" stroke="#1d1a4a" stroke-width="1.2"/></svg>'
};
const L1={id:'orion',g:G,icon:LIC.orion,t:B('তারার ছবি — কালপুরুষ','Star Pictures — Orion'),env:ENV,
 home:()=>look(180,56),enter:()=>{LST=5.5;showCon={};litCon=null;pointer.visible=false;want([]);updSky();syncCompass()},
 steps:[
  {t:B('রাতের আকাশ দেখো — বাংলাদেশের শীতের রাত। কত তারা!','Look at the night sky — a winter night in Bangladesh. So many stars!'),go:()=>{showCon={};want([]);updSky();look(180,50)}},
  {t:B('অনেক আগে থেকে মানুষ কাছাকাছি তারাগুলো জুড়ে ছবি কল্পনা করত। এই ছবিগুলোকে বলে তারামণ্ডল।','Long ago, people joined nearby stars to imagine pictures. These star pictures are called constellations.'),go:()=>{showCon={orion:true,tau:true,cma:true};updSky();look(172,54)}},
  {t:B('এটা কালপুরুষ। মাঝখানে এক সারিতে তিনটি তারা — তার কোমরবন্ধ।','This is Orion. Three stars in a row in the middle make his belt.'),go:()=>{showCon={orion:'hi'};want([LB.belt]);updSky();look(180,58)}},
  {t:B('তারার রং আলাদা! বেটেলজিউস কমলা-লাল, আর রিগেল নীলচে-সাদা।','Stars have different colours! Betelgeuse is orange-red and Rigel is blue-white.'),go:()=>{want([LB.betel,LB.rigel]);updSky();look(180,58)}},
  {t:B('তারাগুলো আসলে অনেক দূরের বিশাল সূর্য। এত দূরে বলে এত ছোট দেখায়।','Stars are really huge suns, very far away. That is why they look so small.'),go:()=>{want([]);showCon={};updSky();look(150,30)}},
  {t:B('এবার তুমি কালপুরুষ আঁকো! প্রতিটি তারা ছুঁয়ে দাও।','Now you draw Orion! Tap each star.'),go:()=>{look(180,58);startConnect('orion')},hint:B('উজ্জ্বল তারাগুলো ছোঁও • টেনে আকাশ ঘোরাও','Tap the bright stars • drag to look around')}],
 onTap:r=>{if(litCon)tapConnect(r);else{const k=nearestStar(r,keys,3);if(k&&NAMES[k]){want([LB[k]]);updSky();blip(700);setCap(NAMES[k],true);showInfo(k)}}},
 update:()=>{},
 ayah:{ref:[[37,6]],sn:B('সূরা আস-সাফফাত','Surah As-Saffat'),ar:'إِنَّا زَيَّنَّا ٱلسَّمَآءَ ٱلدُّنۡيَا بِزِينَةٍ ٱلۡكَوَاكِبِ',bn:'নিশ্চয় আমি নিকটবর্তী আকাশকে তারকারাজির দ্বারা সুশোভিত করেছি।',en:'Indeed, We have adorned the nearest heaven with an adornment of stars.',think:B('আল্লাহ তারা দিয়ে আকাশকে সাজিয়েছেন — যেন ঝলমলে বাতি দিয়ে সাজানো ঘর!','Allah decorated the sky with stars — like a room lit with sparkling lights!')},
 quiz:[{q:B('তারার ছবিকে কী বলে?','What do we call a star picture?'),o:[[LIC.orion,B('তারামণ্ডল','Constellation'),1],[IC.moon,B('চাঁদ','Moon')],[IC.sun,B('সূর্য','Sun')]]},
       {q:B('কালপুরুষের কোমরবন্ধে কয়টি তারা?','How many stars are in Orion\'s belt?'),o:[[2,2],[3,3,1],[5,5]]}]};

const L2={id:'pole',g:G,icon:LIC.pole,t:B('ধ্রুবতারা — উত্তর দিক','The Pole Star Shows North'),env:ENV,
 home:()=>look(0,32),enter:()=>{LST=10.5;spinRate=0;showCon={uma:'hi',cas:true};pointer.visible=true;want([]);updSky();syncCompass()},
 slider:{l:IC.night,r:IC.star,bg:'linear-gradient(90deg,#141055,#3a2f8a 50%,#141055)',input:v=>{setPlay(false);spinRate=0;LST=(10.5+v*24)%24;updSky()},value:()=>(((LST-10.5)%24+24)%24)/24},
 steps:[
  {t:B('এবার উত্তর দিকে তাকাও। এই সাতটি তারা সপ্তর্ষিমণ্ডল — দেখতে বড় চামচের মতো।','Now look north. These seven stars are the Big Dipper — like a big spoon.'),go:()=>{spinRate=0;showCon={uma:'hi'};pointer.visible=false;want([CON[1].L]);updSky();look(10,38)}},
  {t:B('চামচের মুখের দুটি তারা ধরে সোজা এগিয়ে গেলে পাবে ধ্রুবতারা!','Follow the two stars at the end of the spoon in a straight line — and you reach the Pole Star!'),go:()=>{pointer.visible=true;want([LB.polaris,LB.dubhe]);updSky();look(4,30)}},
  {t:B('সারা রাত আকাশ ধীরে ধীরে ঘোরে। কিন্তু ধ্রুবতারা প্রায় একই জায়গায় থাকে — সবসময় উত্তরে।','The whole sky slowly turns during the night. But the Pole Star stays almost still — always in the north.'),go:()=>{showCon={uma:'hi',cas:true};want([LB.polaris,CON[2].L,CON[1].L]);setPlay(true);spinRate=1.6;look(0,28)}},
  {t:B('আরবরা ধ্রুবতারাকে বলত "আল-জাদি"। মরুভূমি আর সাগরে মানুষ এই তারা দেখে দিক চিনত।','Arab travellers called it al-Jadi. In deserts and at sea, people found their way by it.'),go:()=>{spinRate=.4;look(0,26)}},
  {t:B('এবার স্লাইডার টেনে রাত এগিয়ে নাও — দেখো আকাশ ধ্রুবতারার চারপাশে ঘোরে!','Now drag the slider to move through the night — watch the sky turn around the Pole Star!'),go:()=>{setPlay(false);spinRate=0;look(0,28)},hint:B('স্লাইডার টানো','Drag the slider')}],
 onTap:r=>{const k=nearestStar(r,['polaris','dubhe','merak'],4);if(k==='polaris'){blip(880,.3);want([LB.polaris]);updSky();setCap(B('ধ্রুবতারা! যেদিকে ধ্রুবতারা, সেদিকে উত্তর।','The Pole Star! Wherever it is, that way is North.'),true)}},
 update:(dt)=>{if(spinRate&&playing){LST=(LST+dt*spinRate)%24;updSky()}},
 ayah:{ref:[[16,16]],sn:B('সূরা আন-নাহল','Surah An-Nahl'),ar:'وَعَلَٰمَٰتٖۚ وَبِٱلنَّجۡمِ هُمۡ يَهۡتَدُونَ',bn:'এবং তিনি পথ নির্ণয়ক বহু চিহ্ন সৃষ্টি করেছেন, এবং তারকা দ্বারা ও মানুষ পথের নির্দেশ পায়।',en:'And landmarks. And by the stars they are [also] guided.',think:B('আল্লাহ তারা দিয়েছেন পথ চেনার জন্য। ধ্রুবতারা দেখে আমরা উত্তর চিনি।','Allah gave us the stars to find our way. The Pole Star shows us North.')},
 quiz:[{q:B('ধ্রুবতারা কোন দিকে থাকে?','Which direction is the Pole Star?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M40 12l10 24H30z" fill="#ff6b5b"/><path d="M40 68l10-24H30z" fill="#fff"/><text x="40" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">N</text>'),B('উত্তর','North'),1],[svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M68 40L44 50V30z" fill="#ff6b5b"/><path d="M12 40l24 10V30z" fill="#fff"/>'),B('পূর্ব','East')],[svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M40 68L30 44h20z" fill="#ff6b5b"/><path d="M40 12L30 36h20z" fill="#fff"/>'),B('দক্ষিণ','South')]]},
       {q:B('সপ্তর্ষিমণ্ডলে কয়টি তারা?','How many stars are in the Big Dipper?'),o:[[5,5],[7,7,1],[9,9]]}]};

const L3={id:'sirius',g:G,icon:LIC.sirius,t:B('সবচেয়ে উজ্জ্বল তারা — লুব্ধক','The Brightest Star — Sirius'),env:ENV,
 home:()=>look(188,50),enter:()=>{LST=6.9;spinRate=0;showCon={orion:'hi',cma:true};pointer.visible=false;want([]);updSky();syncCompass()},
 steps:[
  {t:B('আবার কালপুরুষকে খুঁজে নাও। তার কোমরবন্ধের তিন তারা দেখছ?','Find Orion again. Can you see the three stars of his belt?'),go:()=>{showCon={orion:'hi'};want([CON[0].L]);updSky();look(195,55)}},
  {t:B('কোমরবন্ধ বরাবর নিচে বাঁ দিকে চলো… এই যে সবচেয়ে ঝলমলে তারা — লুব্ধক!','Follow the belt down to the left… here is the brightest, most sparkling star — Sirius!'),go:()=>{showCon={orion:'hi',cma:'hi'};want([LB.sirius]);updSky();look(185,48)}},
  {t:B('রাতের আকাশে লুব্ধকের চেয়ে উজ্জ্বল কোনো তারা নেই। আরবিতে এর নাম আশ-শি\'রা।','No star in the night sky is brighter than Sirius. In Arabic its name is ash-Shi\'ra.'),go:()=>{look(180,46)}},
  {t:B('কুরআনে আল্লাহ এই তারার নাম নিয়েছেন — তিনিই শি\'রার রব!','In the Quran, Allah names this very star — He is the Lord of Sirius!'),go:()=>{look(180,46)}},
  {t:B('এবার খেলো: আকাশের সবচেয়ে উজ্জ্বল তারাটা খুঁজে ছুঁয়ে দাও!','Your turn: find and tap the brightest star in the sky!'),go:()=>{showCon={};want([]);updSky();look(188,50)},hint:B('সবচেয়ে উজ্জ্বল তারা ছোঁও','Tap the brightest star')}],
 onTap:r=>{const k=nearestStar(r,keys,4);if(!k)return;if(k==='sirius'){blip(880,.3);showCon={orion:'hi',cma:'hi'};want([LB.sirius]);updSky();setCap(B('ঠিক! এটাই লুব্ধক — সবচেয়ে উজ্জ্বল তারা।','Right! That is Sirius — the brightest star.'),true)}else{blip(300,.2,'triangle');setCap(B('এটা উজ্জ্বল, কিন্তু আরও উজ্জ্বল একটা আছে… কালপুরুষের নিচে বাঁয়ে খোঁজো!','That one is bright, but there is a brighter one… look down-left of Orion!'),true)}},
 ayah:{ref:[[53,49]],sn:B('সূরা আন-নাজম','Surah An-Najm'),ar:'وَأَنَّهُۥ هُوَ رَبُّ ٱلشِّعۡرَىٰ',bn:'তিনি শিরা নক্ষত্রের মালিক।',en:'And that it is He who is the Lord of Sirius.',think:B('সবচেয়ে উজ্জ্বল তারাও আল্লাহর সৃষ্টি। তাই আমরা তারাকে নয়, আল্লাহকেই ইবাদত করি।','Even the brightest star is made by Allah. So we worship Allah — never the stars.')},
 quiz:[{q:B('রাতের আকাশের সবচেয়ে উজ্জ্বল তারা কোনটি?','Which is the brightest star in the night sky?'),o:[[LIC.sirius,B('লুব্ধক','Sirius'),1],[LIC.pole,B('ধ্রুবতারা','Pole Star')]]},
       {q:B('কুরআনের কোন সূরায় লুব্ধকের নাম আছে?','Which surah names Sirius?'),o:[[IC.star,B('সূরা আন-নাজম','Surah An-Najm'),1],[IC.moon,B('সূরা আল-ফাতিহা','Surah Al-Fatiha')]]}]};

const ARN=[{k:'aldeb',ar:'الدبران',m:B('"অনুসরণকারী" — কৃত্তিকার পেছনে পেছনে চলে','"the follower" — it follows the Pleiades')},{k:'betel',ar:'يد الجوزاء',m:B('"আল-জাওযার হাত"','"the hand of al-Jawza"')},{k:'rigel',ar:'الرجل',m:B('"পা"','"the foot"')},{k:'alnilam',ar:'النظام',m:B('"মুক্তার মালা"','"the string of pearls"')},{k:'deneb',ar:'ذنب',m:B('"লেজ"','"the tail"')}];
const L4={id:'names',g:G,icon:LIC.names,t:B('তারার আরবি নাম','Star Names from Arabic'),env:ENV,
 home:()=>look(95,45),enter:()=>{LST=2.0;spinRate=0;monthV=1;showCon={tau:'hi',orion:true};pointer.visible=false;want([]);updSky();syncCompass();setInset(false)},leave:()=>setInset(false),
 steps:[
  {t:B('প্রায় ১০০০ বছর আগে মুসলিম জ্যোতির্বিজ্ঞানী আব্দুর রহমান আস-সুফি তারার বিখ্যাত বই লিখেছিলেন।','About 1,000 years ago, the Muslim astronomer Abd al-Rahman al-Sufi wrote a famous book about the stars.'),go:()=>{LST=2.0;showCon={tau:'hi',orion:true};want([]);updSky();look(95,45)}},
  {t:B('তাই আজও অনেক তারার নাম আরবি! যেমন আলদেবারান — মানে "অনুসরণকারী"।','That is why many star names are still Arabic today! Like Aldebaran — it means "the follower".'),go:()=>{want([LB.aldeb]);updSky();look(95,52)}},
  {t:B('আলদেবারানের সামনে ছোট্ট তারার ঝাঁক — কৃত্তিকা, আরবিতে আস-সুরাইয়া। গুনে দেখো, কয়টা দেখা যায়?','In front of Aldebaran is a little cluster — the Pleiades, al-Thurayya in Arabic. Count them — how many can you see?'),go:()=>{want([LB.alcyone]);updSky();look(86,60)}},
  {t:B('রিগেল মানে "পা", দেনেব মানে "লেজ"। ছবির কোন অংশে তারাটা আছে, নামেই বলে দেয়!','Rigel means "foot" and Deneb means "tail". The name tells you which part of the picture the star is in!'),go:()=>{want([LB.rigel,LB.betel]);showCon={orion:'hi'};updSky();look(100,32)}},
  {t:B('এবার পুরো আকাশ ঘুরে দেখো! মাস বদলাও — প্রতি মাসে রাত ৯টার আকাশ আলাদা। তারায় ছুঁলে নাম শুনবে।','Now explore the whole sky! Change the month — the 9 pm sky is different each month. Tap a star to hear its name.'),go:()=>{showCon=Object.fromEntries(CON.map(c=>[c.k,true]));want(CON.map(c=>c.L));setInset(true);updSky();look(120,40)},hint:B('মাস বদলাও • তারা ছোঁও','Change the month • tap a star')}],
 onTap:r=>{const k=nearestStar(r,keys,3.5);if(!k)return;const c=CON.find(c=>c.s.includes(k));const a=ARN.find(a=>a.k===k);blip(700);showInfo(k);if(c){showCon[c.k]='hi';updSky()}
  if(a)setCap({bn:NAMES[k].bn+' ('+a.ar+') — '+a.m.bn,en:NAMES[k].en+' ('+a.ar+') — '+a.m.en},true);else if(c)setCap({bn:c.n.bn+' — '+c.f.bn,en:c.n.en+' — '+c.f.en},true);else if(PLE.includes(k))setCap(B('কৃত্তিকা (আস-সুরাইয়া) — ছোট্ট তারার ঝাঁক।','The Pleiades (al-Thurayya) — a little cluster of stars.'),true);else if(NAMES[k])setCap(NAMES[k],true)},
 ayah:{ref:[[6,97]],sn:B('সূরা আল-আনআম','Surah Al-An\'am'),ar:'وَهُوَ ٱلَّذِي جَعَلَ لَكُمُ ٱلنُّجُومَ لِتَهۡتَدُواْ بِهَا فِي ظُلُمَٰتِ ٱلۡبَرِّ وَٱلۡبَحۡرِۗ قَدۡ فَصَّلۡنَا ٱلۡأٓيَٰتِ لِقَوۡمٖ يَعۡلَمُونَ',bn:'তিনিই তোমাদের জন্য নক্ষত্রপুঞ্জ সৃজন করেছেন যাতে তোমরা স্থল ও জলের অন্ধকারে পথ প্রাপ্ত হও। নিশ্চয় যারা জ্ঞানী তাদের জন্যে আমি নির্দেশনাবলী বিস্তারিত বর্ণনা করে দিয়েছি।',en:'And it is He who placed for you the stars that you may be guided by them through the darknesses of the land and sea. We have detailed the signs for a people who know.',think:B('মুসলিম বিজ্ঞানীরা তারা নিয়ে পড়াশোনা করেছেন, কারণ কুরআন আমাদের আল্লাহর নিদর্শন নিয়ে ভাবতে বলে।','Muslim scientists studied the stars because the Quran asks us to think about Allah\'s signs.')},
 quiz:[{q:B('আলদেবারান নামটা কোন ভাষার?','Which language does the name Aldebaran come from?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#25c4a0"/><text x="40" y="52" text-anchor="middle" font-size="34" font-family="Amiri,serif" fill="#fff">عربي</text>'),B('আরবি','Arabic'),1],[svg('<rect width="80" height="80" rx="18" fill="#54b8ff"/><text x="40" y="52" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">ABC</text>'),B('ইংরেজি','English')]]},
       {q:B('"দেনেব" মানে কী?','What does "Deneb" mean?'),o:[[svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M16 50c10-20 30-20 40-10 6 6 12 4 16-2-2 14-14 20-26 16-10-4-18-6-30-4z" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/>'),B('লেজ','Tail'),1],[svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M28 16h24v28l6 20H22l6-20z" fill="#f2c29b" stroke="#1d1a4a" stroke-width="3"/>'),B('হাত','Hand')]]}]};
function setInset(on){L4.inset=on?{h:B('কোন মাস?','Which month?'),draw:inset}:null;L4.slider=on?{l:IC.night,r:IC.star,bg:'linear-gradient(90deg,#141055,#3a6fd6 50%,#141055)',input:v=>{monthV=1+v*12;LST=lstOfMonth(monthV);updSky()},value:()=>(monthV-1)/12}:null;$('inset').style.display=on?'block':'none';if(on)$('insetH').textContent=T(L4.inset.h);setSlider(L4.slider)}
const APPX={lessons:[L1,L2,L3,L4],onLang:()=>syncCompass()};
updSky();boot(APPX);syncCompass();
