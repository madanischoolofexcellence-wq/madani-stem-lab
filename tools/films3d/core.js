/* Madani STEM Lab — 3D film renderer core.
   A film is a list of shots; every frame is a pure function of time t, so frames can be rendered one by one
   (headless) and encoded with ffmpeg. Captions, title and ayah cards are drawn on a 2D canvas over the 3D frame. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {AYAT} from './ayat.js';
export {THREE,RoundedBoxGeometry};

export const W=1280,H=720,FPS=30;
export const TAU=Math.PI*2;
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
export const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);            // 0..1 progress of t between a and b
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(seed=1){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

/* ---------- renderer ---------- */
export const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const comp=document.createElement('canvas');comp.width=W;comp.height=H;const cx=comp.getContext('2d');
document.body.appendChild(comp);

/* ---------- materials & textures ---------- */
export const PBR=(color,rough=.8,extra={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0,...extra});
export function canvasTex(w,h,draw,repeat){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat)}return t}
export function noiseTex(base,spots,n=2500,size=256,repeat=8,seed=3){const r=rng(seed);return canvasTex(size,size,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=spots[(r()*spots.length)|0];x.globalAlpha=.25+r()*.5;const s=1+r()*3;x.fillRect(r()*w,r()*h,s,s*(1+r()*2))}x.globalAlpha=1},repeat)}
export const grassTex=()=>noiseTex('#6f9a4a',['#7fae56','#5e8a3c','#8cba62','#557d36','#9ac46e'],7000,256,14,5);
export const soilTex=()=>noiseTex('#6b4a32',['#5a3c28','#7d5a3e','#4a3020','#8a6a4a','#3e2a1c'],6000,256,4,7);
export const woodTex=(c1='#b4824e',c2='#8a5a32')=>canvasTex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);const r=rng(9);for(let i=0;i<40;i++){x.strokeStyle=c2;x.globalAlpha=.25+r()*.35;x.lineWidth=1+r()*2;x.beginPath();const y=r()*h;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*w/8,y+Math.sin(k+i)*4+r()*3);x.stroke()}x.globalAlpha=1});

/* ---------- sky dome ---------- */
export function skyDome(top='#5aa8e8',bottom='#dcefff',r=400){const tex=canvasTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(.55,bottom);g.addColorStop(1,bottom);x.fillStyle=g;x.fillRect(0,0,w,h)});
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,16),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,depthWrite:false,fog:false}));m.userData.set=(t,b)=>{const c=tex.image.getContext('2d');const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,t);g.addColorStop(.55,b);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,4,256);tex.needsUpdate=true};return m}
export function starField(n=1500,r=300,seed=11){const R=rng(seed),p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*TAU,c=R()*2-1,s=Math.sqrt(1-c*c);p[i*3]=Math.cos(a)*s*r;p[i*3+1]=c*r;p[i*3+2]=Math.sin(a)*s*r}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));return new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,transparent:true,fog:false}))}

/* ---------- light rig ---------- */
export function sunRig(scene,{pos=V(12,20,10),i=2.6,hemi=.75,col=0xfff4e0,box=14,map=2048}={}){const hl=new THREE.HemisphereLight(0xdfefff,0x5a6a4a,hemi);scene.add(hl);
 const d=new THREE.DirectionalLight(col,i);d.position.copy(pos);d.castShadow=true;d.shadow.mapSize.set(map,map);const c=d.shadow.camera;c.left=-box;c.right=box;c.top=box;c.bottom=-box;c.near=.5;c.far=120;d.shadow.bias=-.0004;d.shadow.normalBias=.03;d.shadow.radius=5;scene.add(d,d.target);return {hemi:hl,sun:d}}
export const shadowAll=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};

/* ---------- faceless child (white kurta, tupi) ---------- */
export function child({kurta=0xf4f2ec,pants=0x6f8fa8,cap=0xffffff,skin=0xe2b48c,scale=1}={}){const g=new THREE.Group(),L={};const sk=PBR(skin,.6),ku=PBR(kurta,.9),pa=PBR(pants,.85),sh=PBR(0x5a4a3a,.6),cp=PBR(cap,.95);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.6,8,20),ku);torso.position.y=1.12;g.add(torso);
 const hem=new THREE.Mesh(new THREE.CylinderGeometry(.32,.4,.5,24),ku);hem.position.y=.8;g.add(hem);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,32,24),sk);head.position.y=1.82;g.add(head);
 const tupi=new THREE.Mesh(new THREE.SphereGeometry(.28,32,12,0,TAU,0,Math.PI*.42),cp);tupi.position.y=1.85;g.add(tupi);
 const leg=s=>{const q=new THREE.Group();q.position.set(0,.62,s*.13);const l=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.38,4,10),pa);l.position.y=-.28;q.add(l);const f=new THREE.Mesh(new RoundedBoxGeometry(.28,.11,.15,2,.04),sh);f.position.set(.06,-.56,0);q.add(f);g.add(q);return q};
 const arm=s=>{const q=new THREE.Group();q.position.set(0,1.42,s*.36);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.4,4,10),ku);a.position.y=-.26;q.add(a);const h=new THREE.Mesh(new THREE.SphereGeometry(.08,12,10),sk);h.position.y=-.52;q.add(h);g.add(q);return q};
 L.lL=leg(-1);L.lR=leg(1);L.aL=arm(-1);L.aR=arm(1);L.head=head;g.userData.L=L;g.scale.setScalar(scale);shadowAll(g);return g}
export function walk(k,g,amp=.6){const L=g.userData.L,a=Math.sin(k*TAU)*amp;L.lL.rotation.z=a;L.lR.rotation.z=-a;L.aL.rotation.z=-a*.8;L.aR.rotation.z=a*.8}

/* ---------- 2D overlay: fonts, captions, title, ayah cards ---------- */
const BN="'Baloo Da 2'",AR="'Amiri'";
export async function loadFonts(){const F=[[BN,'/app/public/fonts/baloo-da-2-bengali-700-normal.woff2','700'],[BN,'/app/public/fonts/baloo-da-2-latin-700-normal.woff2','700'],[BN,'/app/public/fonts/baloo-da-2-bengali-500-normal.woff2','500'],[BN,'/app/public/fonts/baloo-da-2-latin-500-normal.woff2','500'],[AR,'/app/public/fonts/amiri-arabic-400-normal.woff2','400'],[AR,'/app/public/fonts/amiri-latin-400-normal.woff2','400']];
 for(const[f,u,w]of F){const ff=new FontFace(f.replace(/'/g,''),`url(${u})`,{weight:w});await ff.load();document.fonts.add(ff)}}
function rrect(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function wrapLines(text,font,maxW,rtl){cx.font=font;const words=text.split(' '),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(cx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines}
export function caption(bn,en,alpha=1){if(alpha<=0)return;cx.save();cx.globalAlpha=alpha;const fb=`700 34px ${BN}`,fe=`500 23px ${BN}`;const lb=wrapLines(bn,fb,1040),le=wrapLines(en,fe,1040);
 cx.font=fb;let w=Math.max(...lb.map(l=>cx.measureText(l).width));cx.font=fe;w=Math.max(w,...le.map(l=>cx.measureText(l).width));const h=lb.length*44+le.length*30+26;const x=(W-w)/2-28,y=H-28-h;
 cx.fillStyle='rgba(20,18,60,.78)';rrect(x,y,w+56,h,22);cx.fill();cx.textAlign='center';cx.textBaseline='top';cx.fillStyle='#ffffff';cx.font=fb;lb.forEach((l,i)=>cx.fillText(l,W/2,y+12+i*44));cx.fillStyle='#d6d2f6';cx.font=fe;le.forEach((l,i)=>cx.fillText(l,W/2,y+16+lb.length*44+i*30));cx.restore()}
export function titleCard(bn,en,alpha){if(alpha<=0)return;cx.save();cx.globalAlpha=alpha;cx.fillStyle='rgba(20,18,60,.55)';cx.fillRect(0,0,W,H);cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#ffc531';cx.font=`700 84px ${BN}`;cx.fillText(bn,W/2,H/2-40);cx.fillStyle='#ffffff';cx.font=`500 40px ${BN}`;cx.fillText(en,W/2,H/2+40);cx.fillStyle='#c9c4ee';cx.font=`500 22px ${BN}`;cx.fillText('Madani STEM Lab · Little Madanians',W/2,60);cx.restore()}
export function label(text,x,y,{size=24,col='#fff',bg='rgba(20,18,60,.7)',alpha=1}={}){if(alpha<=0)return;cx.save();cx.globalAlpha=alpha;cx.font=`700 ${size}px ${BN}`;const w=cx.measureText(text).width;cx.fillStyle=bg;rrect(x-w/2-12,y-size*.75,w+24,size*1.5,size*.75);cx.fill();cx.fillStyle=col;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,x,y+2);cx.restore()}
export function project(v,camera){const p=v.clone().project(camera);return [(p.x+1)/2*W,(1-p.y)/2*H,p.z<1]}
const BNSN={35:'সূরা ফাতির',21:'সূরা আল-আম্বিয়া',36:'সূরা ইয়াসীন',57:'সূরা আল-হাদীদ',34:'সূরা সাবা',2:'সূরা আল-বাকারা',6:'সূরা আল-আনআম',80:'সূরা আবাসা',25:'সূরা আল-ফুরকান',42:'সূরা আশ-শূরা',31:'সূরা লুকমান'};
const bnd=s=>String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
export function ayahCard(refs,k,heading){/* refs: ['80:25','80:26','80:27'] shown as one card */const A=refs.map(r=>AYAT[r]);const [s]=refs[0].split(':');const vs=refs.map(r=>r.split(':')[1]);const refTxt=`${s}:${vs[0]}${vs.length>1?'–'+vs[vs.length-1]:''}`;
 const a=smooth(k*6)*smooth((1-k)*8);cx.save();const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141048');g.addColorStop(1,'#0a0826');cx.fillStyle=g;cx.fillRect(0,0,W,H);cx.globalAlpha=a;
 const ar=A.map(x=>x.ar).join(' ۝ '),en=A.map(x=>x.en.replace(/[\s.]+$/,'')+'.').join(' ');
 let afs=46;let al;for(;afs>=28;afs-=2){al=wrapLines(ar,`400 ${afs}px ${AR}`,1000);if(al.length*afs*1.75<300)break}
 const el=wrapLines('“'+en+'”',`500 24px ${BN}`,980);const ch=88+al.length*afs*1.75+22+el.length*34+64;const cw=1120,x0=(W-cw)/2,y0=Math.max(70,(H-ch)/2+14);
 cx.fillStyle='#ffc531';cx.font=`700 26px ${BN}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('কুরআন থেকে · From the Quran',W/2,y0-30);
 cx.shadowColor='rgba(0,0,0,.45)';cx.shadowBlur=24;cx.fillStyle='#fbf3df';rrect(x0,y0,cw,ch,26);cx.fill();cx.shadowBlur=0;cx.strokeStyle='#e0b24a';cx.lineWidth=3;cx.stroke();
 cx.fillStyle='#b07a10';cx.font=`700 22px ${BN}`;cx.fillText(heading||'',W/2,y0+32);
 cx.fillStyle='#1f5a4a';cx.font=`400 ${afs}px ${AR}`;cx.direction='rtl';al.forEach((l,i)=>cx.fillText(l,W/2,y0+88+afs*.9+i*afs*1.75));cx.direction='ltr';
 const ey=y0+88+al.length*afs*1.75+22;cx.fillStyle='#1d1a4a';cx.font=`500 24px ${BN}`;el.forEach((l,i)=>cx.fillText(l,W/2,ey+i*34));
 cx.fillStyle='#8a5a10';cx.font=`700 22px ${BN}`;cx.fillText(`${A[0].sn} ${refTxt} · ${BNSN[s]||''} ${bnd(refTxt)}`,W/2,y0+ch-28);
 cx.fillStyle='#8a86b8';cx.font=`500 16px ${BN}`;cx.fillText('Recitation: Sheikh Mahmoud Khalil al-Husary · English: Saheeh International',W/2,H-22);cx.restore()}

/* ---------- film runner ---------- */
/* film = {title:{bn,en}, shots:[{d, scene, camera, update(t,dt), caps:[[t0,t1,bn,en]], labels(t)}], ayat:[{refs,heading}], cardDur} */
export function makeFilm(film){const CARD=film.cardDur||7.5;let T=0;const plan=[];
 film.shots.forEach(s=>{plan.push({type:'shot',s,t0:T,t1:T+s.d});T+=s.d});
 const cues=[];film.ayat.forEach(a=>{plan.push({type:'card',a,t0:T,t1:T+CARD});cues.push(+(T+1.0).toFixed(2));T+=CARD});
 const total=T;
 function frame(i){const t=i/FPS;const p=plan.find(p=>t>=p.t0&&t<p.t1)||plan[plan.length-1];cx.clearRect(0,0,W,H);
  if(p.type==='shot'){const s=p.s,lt=t-p.t0;s.update&&s.update(lt,s.d);if(s.render)s.render(renderer);else renderer.render(s.scene,s.camera);cx.drawImage(renderer.domElement,0,0);
   s.labels&&s.labels(lt);
   (s.caps||[]).forEach(([a,b,bn,en])=>{if(lt>=a&&lt<b)caption(bn,en,Math.min(1,(lt-a)/.35,(b-lt)/.35))});
   if(p===plan[0])titleCard(film.title.bn,film.title.en,lt<2.6?1:1-seg(lt,2.6,3.2));
   const fade=Math.min(seg(lt,0,.4),seg(s.d-lt,0,.4));if(fade<1){cx.fillStyle=`rgba(10,8,38,${1-fade})`;cx.fillRect(0,0,W,H)}}
  else ayahCard(p.a.refs,(t-p.t0)/(p.t1-p.t0),p.a.heading);
  return comp.toDataURL('image/jpeg',.9)}
 return {frame,total,frames:Math.round(total*FPS),cues}}
/* soft studio reflections for metal/glass (built once) */
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
let _env=null;export function envMap(){if(!_env){const pm=new THREE.PMREMGenerator(renderer);_env=pm.fromScene(new RoomEnvironment(),.04).texture}return _env}
