import {recite,stopRecite,QARI} from '../engine/recite';
import earthUrl from '../assets/earth.webp';
import {initInfo,showInfo,hideInfo} from '../engine/info';
import '../engine/info-data';
import {installCamCtl} from '../engine/camctl.js';

import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
{
const $=id=>document.getElementById(id);
const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let lang='bn'; try{lang=localStorage.getItem('mse-sky-lang')||'bn'}catch(e){}
let voiceOn=true, labelsOn=true, playing=true;
const T=o=>typeof o==='string'?o:(o[lang]||o.en);
initInfo(()=>lang);
const bnNum=n=>lang==='bn'?String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(n);

/* ---------- renderer ---------- */
const canvas=$('gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(e){$('loadT').textContent='এই ডিভাইসে 3D চালু নেই। This device cannot show 3D.';throw e}
const lowEnd=(navigator.hardwareConcurrency||4)<=4 && /Android|iPhone|iPad/.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio,lowEnd?1.5:2));
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,.1,2000);
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;controls.rotateSpeed=.7;
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.85,.55,.82);
composer.addPass(bloom);composer.addPass(new OutputPass());

/* ---------- shared look: toon + outline ---------- */
const grad=(()=>{const d=new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const gradN=(()=>{const d=new Uint8Array([14,14,22,255,150,150,150,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const toon=(color,map,extra={})=>new THREE.MeshToonMaterial({color,map:map||null,gradientMap:grad,...extra});
const outlineMat=new THREE.MeshBasicMaterial({color:0x14113a,side:THREE.BackSide});
function outline(mesh,s=1.045){const o=new THREE.Mesh(mesh.geometry,outlineMat);o.scale.setScalar(s);o.raycast=()=>{};mesh.add(o);return mesh}
function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const rnd=(s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296))(7);
function blobs(x,w,n,col,rmin,rmax,a){x.fillStyle=col;x.globalAlpha=a;for(let i=0;i<n;i++){const r=rmin+rnd()*(rmax-rmin),px=rnd()*w,py=rnd()*x.canvas.height;for(const o of[-w,0,w]){x.beginPath();x.ellipse(px+o,py,r,r*.8,0,0,TAU);x.fill()}}x.globalAlpha=1}
const TX={
 rock:(b,s1,s2)=>ctex(512,256,(x,w,h)=>{x.fillStyle=b;x.fillRect(0,0,w,h);blobs(x,w,60,s1,6,30,.45);blobs(x,w,120,s2,2,9,.5)}),
 bands:cols=>ctex(512,256,(x,w,h)=>{let y=0;while(y<h){const bh=8+rnd()*26;x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.fillRect(0,y,w,bh);y+=bh}x.globalAlpha=.25;for(let i=0;i<40;i++){x.strokeStyle=cols[i%cols.length];x.lineWidth=2+rnd()*5;const yy=rnd()*h;x.beginPath();for(let xx=0;xx<=w;xx+=8)x.lineTo(xx,yy+Math.sin(xx*.03+i)*4);x.stroke()}x.globalAlpha=1}),
 smooth:(a,b)=>ctex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);x.fillStyle=g;x.fillRect(0,0,w,h)}),
 moon:()=>ctex(1024,512,(x,w,h)=>{x.fillStyle='#d9d6e6';x.fillRect(0,0,w,h);blobs(x,w,14,'#a9a5bd',40,110,.55);for(let i=0;i<220;i++){const r=3+rnd()*rnd()*28,px=rnd()*w,py=rnd()*h;x.globalAlpha=.5;x.fillStyle='#8f8aa6';x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.fillStyle='#f3f1fa';x.globalAlpha=.6;x.beginPath();x.arc(px-r*.18,py-r*.18,r*.7,0,TAU);x.fill()}x.globalAlpha=1}),
 sun:()=>ctex(512,256,(x,w,h)=>{x.fillStyle='#ffb21f';x.fillRect(0,0,w,h);blobs(x,w,160,'#ff7a00',8,26,.35);blobs(x,w,160,'#fff0a0',5,16,.4)})
};
const earthTex=new THREE.TextureLoader().load(earthUrl);earthTex.colorSpace=THREE.SRGBColorSpace;earthTex.anisotropy=8;
const cloudTex=ctex(1024,512,(x,w,h)=>{for(let i=0;i<70;i++){const px=rnd()*w,py=h*.15+rnd()*h*.7,n=4+rnd()*6;for(let k=0;k<n;k++){x.fillStyle='rgba(255,255,255,.75)';x.beginPath();for(const o of[-w,0,w]){x.moveTo(px+o+k*14+20,py);x.ellipse(px+o+k*14,py+(rnd()-.5)*10,12+rnd()*14,7+rnd()*8,0,0,TAU)}x.fill()}}});

/* ---------- sky: gradient dome + twinkling stars ---------- */
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color('#1a1060')},bot:{value:new THREE.Color('#05041a')}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float t=smoothstep(-.6,.8,vP.y);vec3 c=mix(bot,top,t);c+=vec3(.25,.05,.35)*pow(max(0.,1.-abs(vP.y+.05)*2.2),3.)*.6;gl_FragColor=vec4(c,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),skyMat);scene.add(sky);
function starField(n,R,minY=-1){const g=new THREE.BufferGeometry(),p=[],s=[],ph=[],c=[];const col=[new THREE.Color('#ffffff'),new THREE.Color('#ffe9a8'),new THREE.Color('#bcd8ff'),new THREE.Color('#ffc2e0')];
 while(p.length<n*3){const v=new THREE.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1);if(v.length()>1||v.length()<.1)continue;v.normalize();if(v.y<minY)continue;v.multiplyScalar(R);p.push(v.x,v.y,v.z);s.push(rnd()<.08?7+rnd()*5:2+rnd()*3.2);ph.push(rnd()*TAU);const cc=col[Math.floor(rnd()*4)];c.push(cc.r,cc.g,cc.b)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('size',new THREE.Float32BufferAttribute(s,1));g.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},pr:{value:renderer.getPixelRatio()},fade:{value:1}},
  vertexShader:'attribute float size;attribute float ph;attribute vec3 color;uniform float t;uniform float pr;varying float vA;varying vec3 vC;void main(){vC=color;vA=.55+.45*sin(t*1.7+ph);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*pr*(.7+.3*vA);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float fade;varying float vA;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,.0,d);float x=max(0.,1.-abs(q.x)*9.)*max(0.,1.-abs(q.y)*1.6)+max(0.,1.-abs(q.y)*9.)*max(0.,1.-abs(q.x)*1.6);gl_FragColor=vec4(vC*(a*a+x*.6),(a*a+x*.5)*vA*fade);}'});
 return new THREE.Points(g,m)}
const stars=starField(2600,700);scene.add(stars);

function glowSprite(col,size){const t=ctex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,col);g.addColorStop(.25,col.replace(/[\d.]+\)$/,'.45)'));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(size);s.raycast=()=>{};return s}
function makeSun(r){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.MeshBasicMaterial({map:TX.sun(),color:new THREE.Color(1.9,1.45,.75)}));g.add(m);g.add(glowSprite('rgba(255,190,60,1)',r*5.5));g.add(glowSprite('rgba(255,120,40,1)',r*9));g.userData.core=m;return g}
function atmo(r,col){return new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,side:THREE.BackSide,depthWrite:false,uniforms:{c:{value:new THREE.Color(col)}},vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.2);gl_FragColor=vec4(c,f*.9);}'}))}
function makeEarth(r,night){const e=new THREE.Mesh(new THREE.SphereGeometry(r,64,48),toon(0xffffff,earthTex,night?{gradientMap:gradN}:{}));outline(e,1.035);const cl=new THREE.Mesh(new THREE.SphereGeometry(r*1.02,48,32),toon(0xffffff,cloudTex,{transparent:true,opacity:.75,depthWrite:false,...(night?{gradientMap:gradN}:{})}));cl.raycast=()=>{};e.add(cl);e.userData.clouds=cl;const a=atmo(r*1.12,'#5fb4ff');a.raycast=()=>{};e.add(a);return e}
function ll(lat,lon,r){const u=(lon+180)/360,v=(90-lat)/180,p=u*TAU,t=v*Math.PI;return new THREE.Vector3(-r*Math.cos(p)*Math.sin(t),r*Math.cos(t),r*Math.sin(p)*Math.sin(t))}
function kid(scale=1,col=0xff6b5b){const g=new THREE.Group();const body=outline(new THREE.Mesh(new THREE.CapsuleGeometry(.28,.45,6,12),toon(col)),1.08);body.position.y=.55;const head=outline(new THREE.Mesh(new THREE.SphereGeometry(.27,20,14),toon(0xf2c29b)),1.08);head.position.y=1.15;const cap=new THREE.Mesh(new THREE.SphereGeometry(.28,20,10,0,TAU,0,Math.PI/2),toon(0xd9d4ea));cap.position.y=1.17;g.add(body,head,cap);g.scale.setScalar(scale);return g}
function mosque(s=1){const g=new THREE.Group();const w=toon(0xfff3d6),gr=toon(0x25c4a0),gold=toon(0xffc531);const b=outline(new THREE.Mesh(new THREE.BoxGeometry(1.6,.9,1.1),w),1.04);b.position.y=.45;const d=outline(new THREE.Mesh(new THREE.SphereGeometry(.55,24,12,0,TAU,0,Math.PI/2),gr),1.05);d.position.y=.9;const mn=outline(new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,1.9,12),w),1.08);mn.position.set(.95,.95,0);const mt=new THREE.Mesh(new THREE.ConeGeometry(.17,.35,12),gr);mt.position.set(.95,2.05,0);const cr=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,20,4.2),gold);cr.position.set(0,1.62,0);const cr2=cr.clone();cr2.position.set(.95,2.38,0);cr2.scale.setScalar(.7);g.add(b,d,mn,mt,cr,cr2);g.scale.setScalar(s);return g}

/* ---------- lighting rigs ---------- */
const hemi=new THREE.HemisphereLight(0x9fb7ff,0x221a55,.55);scene.add(hemi);
const sunPoint=new THREE.PointLight(0xfff2d0,3.2,0,0);scene.add(sunPoint);
const dir=new THREE.DirectionalLight(0xfff4dc,3);scene.add(dir);scene.add(dir.target);

/* ---------- labels ---------- */
const labelsEl=$('labels');const labels=[];
function addLabel(obj,text,cls='',dy=1.3,group){const el=document.createElement('div');el.className='lab '+cls;labelsEl.appendChild(el);const L={el,obj,text,dy,group,show:true};labels.push(L);return L}
const _v=new THREE.Vector3();
function updateLabels(){const w=innerWidth,h=innerHeight;for(const L of labels){const vis=labelsOn&&L.show&&L.group.visible;if(!vis){L.el.style.display='none';continue}L.obj.getWorldPosition(_v);const r=L.obj.userData.r||0;_v.y+=r*L.dy+.2;_v.project(camera);if(_v.z>1){L.el.style.display='none';continue}L.el.style.display='';L.el.textContent=T(L.text);L.el.style.left=(_v.x*.5+.5)*w+'px';L.el.style.top=(-_v.y*.5+.5)*h+'px'}}

/* ---------- camera fly ---------- */
let fly=null,upView=null;const camT=new THREE.Vector3();
function flyTo(pos,target,dur=1.6){fly={p0:camera.position.clone(),t0:controls.target.clone(),p1:pos.clone(),t1:target.clone(),k:0,dur}}
let follow=null;
function stepCam(dt){if(fly){fly.k=Math.min(1,fly.k+dt/fly.dur);const e=ease(fly.k);camera.position.lerpVectors(fly.p0,fly.p1,e);controls.target.lerpVectors(fly.t0,fly.t1,e);if(fly.k>=1)fly=null}}

/* ---------- sound (soft UI blips, no music) ---------- */
let ac=null;function blip(f=660,d=.12,type='sine',v=.08){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*1.5,ac.currentTime+d);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function whoosh(){try{ac=ac||new AudioContext();const n=ac.sampleRate*.9,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=ac.createBufferSource();s.buffer=b;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(300,ac.currentTime);f.frequency.exponentialRampToValueAtTime(1800,ac.currentTime+.8);const g=ac.createGain();g.gain.value=.12;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}}

/* ---------- voice ---------- */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}
function say(text){try{speechSynthesis.cancel();if(!voiceOn)return;const want=lang==='bn'?'bn':'en';const v=voices.find(v=>v.lang.toLowerCase().startsWith(want+'-bd'))||voices.find(v=>v.lang.toLowerCase().startsWith(want));if(!v)return;const u=new SpeechSynthesisUtterance(text.replace(/[‹›]/g,''));u.voice=v;u.lang=v.lang;u.rate=lang==='bn'?.92:.95;u.pitch=1.1;speechSynthesis.speak(u)}catch(e){}}

/* ---------- icons ---------- */
const IC={
 sun:'<svg viewBox="0 0 80 80"><g stroke="#ff9d00" stroke-width="5" stroke-linecap="round">'+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return`<line x1="${40+26*Math.cos(a)}" y1="${40+26*Math.sin(a)}" x2="${40+35*Math.cos(a)}" y2="${40+35*Math.sin(a)}"/>`}).join('')+'</g><circle cx="40" cy="40" r="19" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/></svg>',
 moon:'<svg viewBox="0 0 80 80"><path d="M52 12a28 28 0 1 0 14 46A24 24 0 0 1 52 12z" fill="#ffe27a" stroke="#1d1a4a" stroke-width="3"/></svg>',
 hilal:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#26206b"/><path d="M47 16a24 24 0 1 0 0 48 26 26 0 0 1 0-48z" fill="#ffe27a"/><circle cx="62" cy="20" r="2" fill="#fff"/><circle cx="18" cy="60" r="1.6" fill="#fff"/></svg>',
 full:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#26206b"/><circle cx="40" cy="40" r="24" fill="#fff4c2" stroke="#1d1a4a" stroke-width="3"/><circle cx="33" cy="34" r="5" fill="#e9dca0"/><circle cx="47" cy="47" r="4" fill="#e9dca0"/></svg>',
 earth:'<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" fill="#2f8fe8" stroke="#1d1a4a" stroke-width="3"/><path d="M22 28c8-6 14 2 10 8s-10 4-12 12c-2 6-8-6-6-12M48 18c8 2 14 10 12 18-6-2-8 6-14 4s-6-12 2-22zM46 56c6-2 10 2 6 8-4 2-8 0-6-8z" fill="#57c46a"/></svg>',
 mars:'<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="26" fill="#e0603a" stroke="#1d1a4a" stroke-width="3"/><circle cx="32" cy="34" r="6" fill="#b84122"/><circle cx="50" cy="50" r="4" fill="#b84122"/></svg>',
 jup:'<svg viewBox="0 0 80 80"><clipPath id="jc"><circle cx="40" cy="40" r="30"/></clipPath><g clip-path="url(#jc)"><rect width="80" height="80" fill="#e8c49a"/><rect y="24" width="80" height="8" fill="#c58b5a"/><rect y="42" width="80" height="10" fill="#b77444"/><ellipse cx="50" cy="48" rx="7" ry="4" fill="#d0553a"/></g><circle cx="40" cy="40" r="30" fill="none" stroke="#1d1a4a" stroke-width="3"/></svg>',
 day:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#7fd0ff"/><circle cx="40" cy="36" r="14" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/><path d="M0 62q20-10 40 0t40 0v18H0z" fill="#57c46a"/></svg>',
 night:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#26206b"/><path d="M46 18a16 16 0 1 0 8 28 14 14 0 0 1-8-28z" fill="#ffe27a"/><circle cx="18" cy="20" r="2" fill="#fff"/><circle cx="62" cy="14" r="2" fill="#fff"/><circle cx="60" cy="40" r="1.5" fill="#fff"/><path d="M0 62q20-10 40 0t40 0v18H0z" fill="#1f6b4a"/></svg>',
 dusk:'<svg viewBox="0 0 80 80"><defs><linearGradient id="dk" x2="0" y2="1"><stop offset="0" stop-color="#5b3c9e"/><stop offset="1" stop-color="#ff9a5c"/></linearGradient></defs><rect width="80" height="80" rx="18" fill="url(#dk)"/><path d="M24 60a16 16 0 0 1 32 0z" fill="#ffc531"/><path d="M0 60h80v20H0z" fill="#2e7a4f"/></svg>',
 dawn:'<svg viewBox="0 0 80 80"><defs><linearGradient id="dw" x2="0" y2="1"><stop offset="0" stop-color="#1b2a6b"/><stop offset="1" stop-color="#ffb37a"/></linearGradient></defs><rect width="80" height="80" rx="18" fill="url(#dw)"/><path d="M0 60h80v20H0z" fill="#2e7a4f"/><circle cx="60" cy="18" r="2" fill="#fff"/></svg>',
 noon:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#7fd0ff"/><circle cx="40" cy="20" r="11" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/><path d="M0 60h80v20H0z" fill="#57c46a"/></svg>',
 star:'<svg viewBox="0 0 80 80"><path d="M40 8l9 21 23 2-17 15 5 23-20-12-20 12 5-23L8 31l23-2z" fill="#ffc531" stroke="#1d1a4a" stroke-width="3" stroke-linejoin="round"/></svg>',
 lamp:'<svg viewBox="0 0 80 80"><path d="M20 50h40l-6 14H26z" fill="#c58b5a" stroke="#1d1a4a" stroke-width="3"/><path d="M40 16c8 12 10 18 0 30-10-12-8-18 0-30z" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/></svg>',
 n:k=>`<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#26206b"/>${Array.from({length:k},(_,i)=>`<circle cx="${14+(i%5)*13}" cy="${26+Math.floor(i/5)*18}" r="4.5" fill="#ffe27a"/>`).join('')}<text x="40" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${bnNum(k)}</text></svg>`
};
const LIC={
 sun:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="8" fill="#ffc531" stroke="#1d1a4a" stroke-width="2.5"/><ellipse cx="24" cy="24" rx="20" ry="8" fill="none" stroke="#54b8ff" stroke-width="2.5" transform="rotate(-20 24 24)"/><circle cx="41" cy="18" r="3.5" fill="#ff6b5b" stroke="#1d1a4a" stroke-width="2"/></svg>',
 day:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#1b2a6b" stroke="#1d1a4a" stroke-width="2.5"/><path d="M24 8a16 16 0 0 1 0 32z" fill="#54b8ff"/><path d="M28 16c5 0 6 6 2 8s-4 6-2 8" fill="none" stroke="#57c46a" stroke-width="4" stroke-linecap="round"/></svg>',
 moon:'<svg viewBox="0 0 48 48"><path d="M30 8a17 17 0 1 0 10 28A15 15 0 0 1 30 8z" fill="#ffe27a" stroke="#1d1a4a" stroke-width="2.5"/></svg>',
 stars:'<svg viewBox="0 0 48 48"><path d="M8 34l9-5 9 3 7-7 9 1" fill="none" stroke="#ffc531" stroke-width="2" stroke-dasharray="3 3"/><g fill="#ffc531" stroke="#1d1a4a" stroke-width="1.5"><circle cx="8" cy="34" r="3.5"/><circle cx="17" cy="29" r="3"/><circle cx="26" cy="32" r="3"/><circle cx="33" cy="25" r="3.5"/><circle cx="42" cy="26" r="3"/></g><path d="M24 6l2.5 5.5 6 .6-4.5 4 1.3 6L24 19l-5.3 3.1 1.3-6-4.5-4 6-.6z" fill="#fff8e8" stroke="#1d1a4a" stroke-width="1.5"/></svg>'
};

/* ============ LESSON 1: SOLAR SYSTEM ============ */
const L1=new THREE.Group();scene.add(L1);
const sun1=makeSun(3.4);L1.add(sun1);sun1.userData.r=3.4;
const PL=[
 {k:'mercury',n:{bn:'বুধ',en:'Mercury'},r:.45,d:6.5,sp:1.6,tex:TX.rock('#a89c94','#7d716b','#d1c7bf'),f:{bn:'বুধ সূর্যের সবচেয়ে কাছের আর সবচেয়ে ছোট গ্রহ।',en:'Mercury is the closest planet to the Sun, and the smallest.'}},
 {k:'venus',n:{bn:'শুক্র',en:'Venus'},r:.8,d:9,sp:1.2,tex:TX.bands(['#f2cf8a','#e3b56a','#f7e1ae','#d9a45c']),f:{bn:'শুক্র সবচেয়ে গরম গ্রহ। সন্ধ্যায় এটিকে উজ্জ্বল তারার মতো দেখায়।',en:'Venus is the hottest planet. In the evening it shines like a bright star.'}},
 {k:'earth',n:{bn:'পৃথিবী',en:'Earth'},r:.9,d:12,sp:1,earth:true,f:{bn:'পৃথিবী আমাদের বাড়ি! এখানে পানি, বাতাস, গাছপালা আর আমরা আছি।',en:'Earth is our home! It has water, air, plants — and us.'}},
 {k:'mars',n:{bn:'মঙ্গল',en:'Mars'},r:.62,d:15,sp:.8,tex:TX.rock('#d9643a','#9c3a1e','#f09a6a'),f:{bn:'মঙ্গল লাল গ্রহ। এর মাটি লাল ধুলোয় ভরা।',en:'Mars is the red planet. Its ground is covered in red dust.'}},
 {k:'jupiter',n:{bn:'বৃহস্পতি',en:'Jupiter'},r:2.1,d:20.5,sp:.45,tex:TX.bands(['#e8c49a','#c58b5a','#f3dcc0','#b77444','#ddb07e']),f:{bn:'বৃহস্পতি সবচেয়ে বড় গ্রহ। এর ভেতরে ১০০০টির বেশি পৃথিবী এঁটে যাবে!',en:'Jupiter is the biggest planet. More than 1,000 Earths could fit inside it!'}},
 {k:'saturn',n:{bn:'শনি',en:'Saturn'},r:1.75,d:26.5,sp:.33,tex:TX.bands(['#f3dba6','#e0c07e','#f8e9c4','#cfa964']),ring:true,f:{bn:'শনির চারপাশে বরফ আর পাথরের সুন্দর বলয় আছে।',en:'Saturn has beautiful rings made of ice and rock.'}},
 {k:'uranus',n:{bn:'ইউরেনাস',en:'Uranus'},r:1.2,d:31.5,sp:.24,tex:TX.smooth('#8fe3e8','#b8f2f2'),tilt:1.7,f:{bn:'ইউরেনাস কাত হয়ে গড়িয়ে গড়িয়ে ঘোরে।',en:'Uranus spins lying on its side, like a rolling ball.'}},
 {k:'neptune',n:{bn:'নেপচুন',en:'Neptune'},r:1.15,d:36,sp:.18,tex:TX.smooth('#2f62e0','#5a8cff'),f:{bn:'নেপচুন সবচেয়ে দূরের গ্রহ। সেখানে খুব জোরে বাতাস বয়।',en:'Neptune is the farthest planet. Very strong winds blow there.'}}
];
const pick1=[];
PL.forEach((p,i)=>{const pivot=new THREE.Group();pivot.rotation.y=rnd()*TAU;L1.add(pivot);let m;
 if(p.earth){m=makeEarth(p.r)}else{m=outline(new THREE.Mesh(new THREE.SphereGeometry(p.r,48,32),toon(0xffffff,p.tex)),1.05)}
 m.position.x=p.d;m.userData={...m.userData,p,r:p.r};if(p.tilt)m.rotation.z=p.tilt;pivot.add(m);
 if(p.ring){const rg=new THREE.RingGeometry(p.r*1.35,p.r*2.3,96);const pos=rg.attributes.position,uv=rg.attributes.uv;for(let j=0;j<pos.count;j++){const v=new THREE.Vector3().fromBufferAttribute(pos,j);uv.setXY(j,(v.length()-p.r*1.35)/(p.r*.95),.5)}const rt=ctex(256,8,(x,w,h)=>{for(let k=0;k<w;k++){const a=.35+.6*Math.abs(Math.sin(k*.11))*(k%37<4?.2:1);x.fillStyle=`rgba(${230-k*.2|0},${205-k*.25|0},${150-k*.2|0},${a})`;x.fillRect(k,0,1,h)}});const ring=new THREE.Mesh(rg,new THREE.MeshToonMaterial({map:rt,gradientMap:grad,side:THREE.DoubleSide,transparent:true,depthWrite:false}));ring.rotation.x=-Math.PI/2+.45;ring.raycast=()=>{};m.add(ring)}
 const orb=new THREE.Mesh(new THREE.RingGeometry(p.d-.035,p.d+.035,160),new THREE.MeshBasicMaterial({color:0xbfc8ff,transparent:true,opacity:.28,side:THREE.DoubleSide}));orb.rotation.x=-Math.PI/2;orb.raycast=()=>{};L1.add(orb);p.orb=orb;p.d0=p.d;p.sp0=p.sp;
 p.mesh=m;p.pivot=pivot;pick1.push(m);addLabel(m,p.n,'',1,L1)});
addLabel(sun1,{bn:'সূর্য',en:'Sun'},'big',1,L1);pick1.push(sun1.userData.core);sun1.userData.core.userData={p:{k:'sun',n:{bn:'সূর্য',en:'Sun'},f:{bn:'সূর্য একটি তারা। এটা এত বড় যে এর ভেতরে ১০ লক্ষের বেশি পৃথিবী এঁটে যাবে!',en:'The Sun is a star. It is so big that over a million Earths could fit inside!'}},r:3.4};
/* rocket */
const rocket=new THREE.Group();{const w=toon(0xfff8e8),r=toon(0xff6b5b),b=toon(0x54b8ff);const body=outline(new THREE.Mesh(new THREE.CapsuleGeometry(.22,.6,8,16),w),1.08);const nose=outline(new THREE.Mesh(new THREE.ConeGeometry(.22,.35,16),r),1.08);nose.position.y=.62;const win=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),b);win.position.set(0,.18,.2);rocket.add(body,nose,win);for(let i=0;i<3;i++){const f=outline(new THREE.Mesh(new THREE.BoxGeometry(.05,.28,.22),r),1.1);const a=i*TAU/3;f.position.set(Math.sin(a)*.22,-.35,Math.cos(a)*.22);f.rotation.y=a;rocket.add(f)}const fl=glowSprite('rgba(255,170,60,1)',1.1);fl.position.y=-.65;rocket.add(fl);rocket.userData.fl=fl;rocket.scale.setScalar(1.3)}
L1.add(rocket);rocket.position.set(0,6,16);
let rk={mode:'idle',k:0,from:new THREE.Vector3(),ctrl:new THREE.Vector3(),tgt:null,ang:0};
const trailG=new THREE.BufferGeometry();const TRN=40;trailG.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(TRN*3),3));const trail=new THREE.Points(trailG,new THREE.PointsMaterial({color:0xffc86b,size:.45,map:ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,200,120,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));trail.frustumCulled=false;L1.add(trail);let trI=0;
function rocketTo(m){rk.mode='fly';rk.k=0;rk.from.copy(rocket.position);rk.tgt=m;const tp=m.getWorldPosition(new THREE.Vector3());rk.ctrl.copy(rk.from).add(tp).multiplyScalar(.5);rk.ctrl.y+=8;whoosh()}
const _a=new THREE.Vector3(),_b=new THREE.Vector3();
function updRocket(dt,t){const tp=rk.tgt?rk.tgt.getWorldPosition(_a):null;
 if(rk.mode==='fly'){rk.k=Math.min(1,rk.k+dt/1.8);const e=ease(rk.k);const end=_b.copy(tp).add(new THREE.Vector3(0,rk.tgt.userData.r+.9,0));const p=new THREE.Vector3().copy(rk.from).multiplyScalar((1-e)*(1-e)).addScaledVector(rk.ctrl,2*(1-e)*e).addScaledVector(end,e*e);const d=p.clone().sub(rocket.position);rocket.position.copy(p);if(d.lengthSq()>1e-6){rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}if(rk.k>=1){rk.mode='orbit';rk.ang=0}}
 else if(rk.mode==='orbit'){rk.ang+=dt*1.4;const R=rk.tgt.userData.r+1;const p=new THREE.Vector3(Math.cos(rk.ang)*R,.4*Math.sin(rk.ang*2),Math.sin(rk.ang)*R).add(tp);const d=p.clone().sub(rocket.position);rocket.position.copy(p);if(d.lengthSq()>1e-8)rocket.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),.3)}
 else{rocket.position.y=6+Math.sin(t*1.5)*.3;rocket.rotation.z=Math.sin(t)*.15}
 rocket.userData.fl.scale.setScalar((rk.mode==='fly'?1.6:.9)+Math.sin(t*30)*.15);
 const arr=trailG.attributes.position.array;const tail=rocket.localToWorld(new THREE.Vector3(0,-.6,0));arr[trI*3]=tail.x+(Math.random()-.5)*.15;arr[trI*3+1]=tail.y+(Math.random()-.5)*.15;arr[trI*3+2]=tail.z+(Math.random()-.5)*.15;trI=(trI+1)%TRN;trailG.attributes.position.needsUpdate=true}
let speed1=1, focus1=null;
function focusPlanet(m){delete m.userData.last;if(ssGeo){ssGeo=false;ssClear();orbRings.forEach(r=>r.visible=true);L1.position.set(0,0,0)}focus1=m;ssBar();rocketTo(m);const p=m.userData.p;showFact(p);}

/* ---- solar system options: speed, paths, view, centre ---- */
let ssTrail=false,ssGeo=false,ssView='tilt';
const TRL=420,ssTr=PL.map(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(TRL*3),3));const c=new THREE.Color(p.k==='earth'?0x5fb8ff:p.k==='mars'?0xff7a4a:p.k==='venus'?0xffd27a:0xc9c2ff);
 const ln=new THREE.Line(g,new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.85}));ln.frustumCulled=false;ln.visible=false;scene.add(ln);return {ln,g,n:0}});
const sunTr=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(TRL*3),3));const ln=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd84d,transparent:true,opacity:.9}));ln.frustumCulled=false;ln.visible=false;scene.add(ln);return {ln,g,n:0}})();
let ssAcc=0;
function ssClear(){[...ssTr,sunTr].forEach(t=>{t.n=0;t.g.setDrawRange(0,0)})}
function ssPush(t,v){const a=t.g.attributes.position.array;if(t.n<TRL){a.set([v.x,v.y+.02,v.z],t.n*3);t.n++}else{a.copyWithin(0,3);a.set([v.x,v.y+.02,v.z],(TRL-1)*3)}t.g.setDrawRange(0,t.n);t.g.attributes.position.needsUpdate=true}
const orbRings=[];L1.children.forEach(c=>{if(c.geometry&&c.geometry.type==='RingGeometry')orbRings.push(c)});
function ssUpdate(dt){
 if(ssGeo){const e=PL[2].mesh.getWorldPosition(new THREE.Vector3()).sub(L1.position);L1.position.copy(e).negate()}else L1.position.set(0,0,0);
 const vis=ssTrail&&LI===0;ssTr.forEach((t,i)=>t.ln.visible=vis&&!(ssGeo&&i===2));sunTr.ln.visible=vis&&ssGeo;
 if(!vis||!playing)return;ssAcc+=dt;if(ssAcc<.03)return;ssAcc=0;
 PL.forEach((p,i)=>{if(!(ssGeo&&i===2))ssPush(ssTr[i],p.mesh.getWorldPosition(new THREE.Vector3()))});if(ssGeo)ssPush(sunTr,sun1.getWorldPosition(new THREE.Vector3()))}
function ssSet(o){if('sp' in o)speed1=o.sp;if('tr' in o){ssTrail=o.tr;ssClear()}if('geo' in o&&o.geo!==ssGeo){if(ssScale!=='easy'&&o.geo)applyScale('easy');ssGeo=o.geo;ssClear();orbRings.forEach(r=>r.visible=!ssGeo);focus1=null;if(LI===0){ssView=ssView||'tilt';ssCam()}}
 if('view' in o){ssView=o.view;ssCam()}ssBar()}
function ssCam(){focus1=null;controls.minDistance=3;const t=new THREE.Vector3(0,0,0);const far=ssGeo?1.25:1;
 if(ssView==='top')flyTo(new THREE.Vector3(0,(portrait()?95:62)*far,.01),t);else if(ssView==='side')flyTo(new THREE.Vector3(0,3,(portrait()?92:56)*far),t);else flyTo(portrait()?new THREE.Vector3(0,60*far,70*far):new THREE.Vector3(0,26*far,46*far),t)}
function ssBar(){const b=$('ss');b.style.display=LI===0?'flex':'none';if(LI!==0)return;const B=(on,lab,fn)=>`<button class="${on?'on':''}" onclick="${fn}">${lab}</button>`;const t=(bn,en)=>lang==='bn'?bn:en;
 b.innerHTML=`<div class="g">${B(speed1<.6,t('ধীরে','Slow'),'__ss({sp:.35})')}${B(speed1>=.6&&speed1<2,t('স্বাভাবিক','Normal'),'__ss({sp:1})')}${B(speed1>=2,t('দ্রুত','Fast'),'__ss({sp:4})')}</div>`
 +`<div class="g">${B(ssTrail,t('পথ দেখাও','Show paths'),'__ss({tr:'+!ssTrail+'})')}</div>`
 +`<div class="g">${B(ssView==='top',t('ওপর থেকে','Top'),"__ss({view:'top'})")}${B(ssView==='tilt',t('কোণ থেকে','Angle'),"__ss({view:'tilt'})")}${B(ssView==='side',t('পাশ থেকে','Side'),"__ss({view:'side'})")}</div>`
 +`<div class="g">${B(ssScale==='easy',t('সহজ মাপ','Easy view'),"__ss({scale:'easy'})")}${B(ssScale==='size',t('আসল আকার','Real sizes'),"__ss({scale:'size'})")}${B(ssScale==='dist',t('আসল দূরত্ব','Real distances'),"__ss({scale:'dist'})")}</div>`
 +`<div class="g">${B(!ssGeo,t('সূর্য মাঝে','Sun in middle'),'__ss({geo:false})')}${B(ssGeo,t('পৃথিবী মাঝে','Earth in middle'),'__ss({geo:true})')}</div>`}
window.__ss=o=>{blip(560);if(o.scale){applyScale(o.scale);return}ssSet(o)};
/* ---- scale modes: easy / real sizes / real distances ---- */
const REAL={mercury:[2440,.387,.241],venus:[6052,.723,.615],earth:[6371,1,1],mars:[3390,1.524,1.881],jupiter:[69911,5.203,11.86],saturn:[58232,9.537,29.46],uranus:[25362,19.19,84.01],neptune:[24622,30.07,164.8]};
let ssScale='easy';
function applyScale(m){ssScale=m;focus1=null;if(ssGeo){ssGeo=false;L1.position.set(0,0,0)}ssClear();
 if(m==='easy'){PL.forEach(p=>{p.mesh.scale.setScalar(1);p.mesh.position.x=p.d0;p.mesh.userData.r=p.r;p.sp=p.sp0;p.orb.scale.setScalar(1);p.orb.visible=true});sun1.scale.setScalar(1);sun1.userData.r=3.4;controls.maxDistance=110;controls.minDistance=3;ssView='tilt';ssCam();
  setCap(T({bn:'সহজ দেখা: আকার আর দূরত্ব ছোট-বড় করে দেখানো, যাতে সব একসাথে দেখা যায়। আসল মাপ দেখতে ওপরের বোতাম চাপো।',en:'Easy view: sizes and distances are squeezed so everything fits on screen. Press the buttons on top to see real scale.'}),true)}
 else if(m==='size'){const k=.3/6371;const sr=696340*k;sun1.scale.setScalar(sr/3.4);sun1.userData.r=sr;let x=sr+3;
  PL.forEach(p=>{const R=REAL[p.k][0]*k;p.mesh.scale.setScalar(R/p.r);p.mesh.userData.r=R;x+=R;p.pivot.rotation.y=0;p.mesh.position.x=x;x+=R+(p.k==='saturn'?R*1.4:1.6);p.sp=0;p.orb.visible=false});
  controls.maxDistance=260;controls.minDistance=.5;focus1=null;flyTo(portrait()?new THREE.Vector3(52,10,95):new THREE.Vector3(50,8,52),new THREE.Vector3(48,0,0));
  setCap(T({bn:'আসল আকার: সূর্য আর গ্রহগুলোর আকার ঠিক মাপমতো! সূর্যের পাশে পৃথিবী একটা ছোট্ট দানার মতো। (দূরত্ব এখানে মাপমতো নয় — পাশাপাশি সাজানো।)',en:'Real sizes: the Sun and planets are drawn to the same scale! Next to the Sun, Earth is like a tiny seed. (Distances are not to scale here — they are lined up side by side.)'}),true)}
 else{const AU=5,ek=.35/6371;sun1.scale.setScalar(1.6/3.4);sun1.userData.r=1.6;
  PL.forEach(p=>{const [R,a,P]=REAL[p.k];const r=Math.max(.12,R*ek*(R>20000?.45:1));p.mesh.scale.setScalar(r/p.r);p.mesh.userData.r=r;p.mesh.position.x=a*AU;p.orb.scale.setScalar(a*AU/p.d0);p.orb.visible=true;p.sp=p.sp0*(0)+1/P*1.0});
  controls.maxDistance=640;controls.minDistance=1;focus1=null;flyTo(new THREE.Vector3(0,portrait()?540:370,.01),new THREE.Vector3(0,0,0));
  setCap(T({bn:'আসল দূরত্ব: গ্রহগুলো সূর্য থেকে ঠিক মাপমতো দূরে, আর আসল গতিতে ঘুরছে! দেখো, বাইরের গ্রহগুলো কত দূরে আর কত ধীরে। (গ্রহগুলোকে বড় করে আঁকা হয়েছে — আসল মাপে এরা এত ছোট যে দেখাই যেত না।)',en:'Real distances: the planets are at their true distances from the Sun and move at their true speeds! See how far and slow the outer planets are. (Planets are drawn bigger — at true size they would be too tiny to see.)'}),true)}
 ssBar()}

const L1home=()=>{focus1=null;controls.minDistance=3;ssView='tilt';ssCam();ssBar()};
const portrait=()=>innerWidth<innerHeight;

/* ============ LESSON 2: DAY & NIGHT ============ */
const L2=new THREE.Group();scene.add(L2);
const earth2=makeEarth(4,true);L2.add(earth2);earth2.userData.r=4;
const sun2=makeSun(3);sun2.position.set(22,0,0);L2.add(sun2);sun2.userData.r=3;
const BD=ll(22.2,90.4,4);
const kid2=kid(.6,0xff6b5b);kid2.position.copy(BD);kid2.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),BD.clone().normalize());earth2.add(kid2);
const mq2=mosque(.4);const mqp=ll(29,90.4,4);mq2.position.copy(mqp);mq2.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),mqp.clone().normalize());earth2.add(mq2);
const bdLab=new THREE.Object3D();bdLab.position.copy(ll(23.8,90.4,4.9));earth2.add(bdLab);addLabel(bdLab,{bn:'বাংলাদেশ',en:'Bangladesh'},'big',0,L2);
addLabel(sun2,{bn:'সূర্য',en:'Sun'},'big',1,L2);
/* sunlight arrows */
for(let i=-2;i<=2;i++){const a=new THREE.ArrowHelper(new THREE.Vector3(-1,0,0),new THREE.Vector3(16.5,i*1.6,0),8,0xffd24d,1,.7);a.line.material.transparent=true;a.line.material.opacity=.6;L2.add(a)}
let tod=12; // local solar hours in Bangladesh
const SAL=[{a:4.6,b:6,k:'fajr',n:{bn:'ফজর',en:'Fajr'},s:{bn:'ভোর — সূর্য ওঠার আগে',en:'Dawn — before sunrise'}},{a:6,b:12,k:'morn',n:{bn:'সকাল',en:'Morning'},s:{bn:'সূর্য উঠে উপরে উঠছে',en:'The Sun is rising higher'}},{a:12,b:15.6,k:'dhuhr',n:{bn:'যোহর',en:'Dhuhr'},s:{bn:'দুপুর — সূর্য সবচেয়ে উপরে',en:'Midday — the Sun is highest'}},{a:15.6,b:18,k:'asr',n:{bn:'আসর',en:'Asr'},s:{bn:'বিকেল — ছায়া লম্বা হচ্ছে',en:'Afternoon — shadows grow long'}},{a:18,b:19.3,k:'maghrib',n:{bn:'মাগরিব',en:'Maghrib'},s:{bn:'সূর্য ডুবে গেল',en:'The Sun has just set'}},{a:19.3,b:28.6,k:'isha',n:{bn:'এশা',en:'Isha'},s:{bn:'রাত — আকাশে তারা',en:'Night — stars in the sky'}}];
const salah=t=>{const tt=t<4.6?t+24:t;return SAL.find(s=>tt>=s.a&&tt<s.b)};
function setTod(t){tod=(t+24)%24;earth2.rotation.y=-Math.PI/2+(tod-12)*Math.PI/12}

/* ============ LESSON 3: MOON PHASES ============ */
const L3=new THREE.Group();scene.add(L3);
const earth3=makeEarth(2.2,true);L3.add(earth3);earth3.userData.r=2.2;
const sun3=makeSun(3);sun3.position.set(36,0,0);L3.add(sun3);
const moonOrbit=new THREE.Mesh(new THREE.RingGeometry(7.45,7.55,160),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,side:THREE.DoubleSide}));moonOrbit.rotation.x=-Math.PI/2;moonOrbit.raycast=()=>{};L3.add(moonOrbit);
const moon3=outline(new THREE.Mesh(new THREE.SphereGeometry(.95,48,32),toon(0xffffff,TX.moon(),{gradientMap:gradN})),1.05);moon3.userData.r=.95;L3.add(moon3);
const moonHalo=new THREE.Mesh(new THREE.RingGeometry(1.25,1.45,48),new THREE.MeshBasicMaterial({color:0xffc531,transparent:true,opacity:.9,side:THREE.DoubleSide}));moonHalo.raycast=()=>{};L3.add(moonHalo);
addLabel(moon3,{bn:'চাঁদ',en:'Moon'},'',1,L3);addLabel(earth3,{bn:'পৃথিবী',en:'Earth'},'',1,L3);addLabel(sun3,{bn:'সূর্য',en:'Sun'},'big',1,L3);
for(let i=-1;i<=1;i++){const a=new THREE.ArrowHelper(new THREE.Vector3(-1,0,0),new THREE.Vector3(24,i*2,0),6,0xffd24d,1,.7);L3.add(a)}
let mAng=Math.PI*.35;const SYN=29.53;
function setMoon(a){mAng=(a%TAU+TAU)%TAU;moon3.position.set(7.5*Math.cos(mAng),0,-7.5*Math.sin(mAng));moonHalo.position.copy(moon3.position);moon3.rotation.y=mAng+Math.PI}
const PH=[{a:0,n:{bn:'অমাবস্যা — চাঁদ দেখা যায় না',en:'New moon — we cannot see it'}},{a:.04,n:{bn:'হিলাল — নতুন সরু চাঁদ!',en:'Hilal — the thin new moon!'}},{a:.2,n:{bn:'চাঁদ বড় হচ্ছে',en:'Growing crescent'}},{a:.23,n:{bn:'আধখানা চাঁদ',en:'Half moon'}},{a:.29,n:{bn:'প্রায় গোল চাঁদ',en:'Almost full'}},{a:.46,n:{bn:'পূর্ণিমা — গোল চাঁদ!',en:'Full moon — round and bright!'}},{a:.55,n:{bn:'চাঁদ ছোট হচ্ছে',en:'Shrinking moon'}},{a:.72,n:{bn:'আধখানা চাঁদ',en:'Half moon'}},{a:.78,n:{bn:'ছোট হতে হতে সরু চাঁদ',en:'Shrinking crescent'}},{a:.88,n:{bn:'পুরোনো খেজুর ডালের মতো সরু!',en:'Thin like an old date stalk!'}},{a:.97,n:{bn:'অমাবস্যা — চাঁদ দেখা যায় না',en:'New moon — we cannot see it'}}];
function phaseName(f){let r=PH[0];for(const p of PH)if(f>=p.a)r=p;return r.n}
function drawMoonInset(){const c=$('insetC'),x=c.getContext('2d'),w=c.width,h=c.height;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14104a');g.addColorStop(1,'#2c2470');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,'+(.3+((i*37)%7)/10)+')';x.fillRect((i*97)%w,(i*53)%(h-60),2,2)}
 x.fillStyle='#1f5f3e';x.beginPath();x.moveTo(0,h);x.lineTo(0,h-34);x.quadraticCurveTo(w*.3,h-56,w*.55,h-36);x.quadraticCurveTo(w*.8,h-20,w,h-40);x.lineTo(w,h);x.fill();
 const cx=w/2,cy=h*.44,R=74;const f=mAng/TAU;const k=(1-Math.cos(mAng))/2;
 x.fillStyle='#3a3470';x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
 x.save();x.beginPath();x.arc(cx,cy,R,0,TAU);x.clip();x.fillStyle='#fff4c2';
 const wax=f<.5;const ex=R*Math.abs(Math.cos(mAng));x.beginPath();
 if(wax){x.arc(cx,cy,R,-Math.PI/2,Math.PI/2,false);x.ellipse(cx,cy,ex,R,0,Math.PI/2,-Math.PI/2,k<.5)}else{x.arc(cx,cy,R,Math.PI/2,-Math.PI/2,false);x.ellipse(cx,cy,ex,R,0,-Math.PI/2,Math.PI/2,k<.5)}
 x.fill();x.fillStyle='rgba(200,190,150,.45)';[[-20,-18,13],[22,10,10],[-6,28,8],[30,-30,7]].forEach(([a,b,r])=>{x.beginPath();x.arc(cx+a,cy+b,r,0,TAU);x.fill()});x.restore();
 x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=3;x.beginPath();x.arc(cx,cy,R,0,TAU);x.stroke();
 const day=Math.max(1,Math.round(f*SYN));$('insetBig').textContent=T(phaseName(f));$('insetSm').textContent=(lang==='bn'?'আরবি মাসের প্রায় ':'About day ')+bnNum(day)+(lang==='bn'?' তারিখ':' of the Hijri month')}

/* ============ LESSON 4: STARS ============ */
const L4=new THREE.Group();scene.add(L4);
function skyDir(az,alt,R=80){const a=az*Math.PI/180,b=alt*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(b)*R,Math.sin(b)*R,-Math.cos(a)*Math.cos(b)*R)}

const ground=new THREE.Mesh(new THREE.CircleGeometry(260,64),toon(0x1f6b4a));ground.rotation.x=-Math.PI/2;L4.add(ground);[[-40,-70,22,.25],[30,-90,30,.2],[-5,-120,40,.18],[70,-60,18,.3]].forEach(([x,z,r,h])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,12,0,TAU,0,Math.PI/2),toon(0x175a3d));m.scale.y=h;m.position.set(x,0,z);L4.add(m)});
const hill=outline(new THREE.Mesh(new THREE.SphereGeometry(8,32,16,0,TAU,0,Math.PI/2),toon(0x2a8a57)),1.01);hill.scale.set(1.6,.35,1);hill.position.set(-14,0,-20);L4.add(hill);
const mq4=mosque(2.2);mq4.position.copy(skyDir(-6,0,26));mq4.position.y=.3;mq4.rotation.y=.2;L4.add(mq4);
function palm(x,z,s){const g=new THREE.Group();const tr=outline(new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,3,8),toon(0x8a5a32)),1.1);tr.position.y=1.5;tr.rotation.z=.12;g.add(tr);for(let i=0;i<6;i++){const l=outline(new THREE.Mesh(new THREE.ConeGeometry(.35,2.2,6),toon(0x2eb86a)),1.06);l.position.set(Math.cos(i)*.8,3,Math.sin(i)*.8);l.rotation.set(Math.sin(i)*1.4,0,-Math.cos(i)*1.4);g.add(l)}g.position.set(x,.4,z);g.scale.setScalar(s);return g}
L4.add(palm(-9,-16,1.3),palm(12,-22,1.6),palm(-14,-22,1.1),palm(20,-26,1.4));
const kid4=kid(1.2,0x54b8ff);kid4.position.set(2.6,.4,-6);kid4.rotation.set(-.3,.4,0);L4.add(kid4);
const fire=glowSprite('rgba(255,200,120,1)',7);fire.position.copy(mq4.position);fire.position.y=1.4;fire.position.z+=1.6;L4.add(fire);
const DIP=[[0,0],[1.05,0],[1.3,1.25],[.3,1.4],[.08,2.45],[-.16,3.35],[.35,4.45]];
const DIPn=[{bn:'১',en:'1'}];const dipStars=[];const dipG=new THREE.Group();L4.add(dipG);
const starTex=ctex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.2,'#fff3c4');g.addColorStop(.45,'rgba(255,220,120,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.beginPath();x.moveTo(64,6);x.lineTo(64,122);x.moveTo(6,64);x.lineTo(122,64);x.stroke()});
DIP.forEach(([u,v],i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,color:0xbfd4ff,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));s.position.copy(skyDir(20+u*4.5,21+v*4.5));s.scale.setScalar(5.5);s.userData={i,r:0};dipG.add(s);dipStars.push(s);const L=addLabel(s,{bn:bnNumF(i+1),en:String(i+1)},'n',0,L4);L.show=false;s.userData.L=L});
function bnNumF(n){return String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])}
const polaris=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,color:0xffffff,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));polaris.position.copy(skyDir(0,21));polaris.scale.setScalar(7);L4.add(polaris);const polL=addLabel(polaris,{bn:'ধ্রুবতারা — উত্তর দিক',en:'Pole Star — North'},'big',0,L4);polL.show=false;
const dipLineG=new THREE.BufferGeometry();dipLineG.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(21),3));dipLineG.setDrawRange(0,0);const dipLine=new THREE.Line(dipLineG,new THREE.LineBasicMaterial({color:0xffc531,transparent:true,opacity:.9}));L4.add(dipLine);
const pointer=new THREE.Line(new THREE.BufferGeometry().setFromPoints([dipStars[1].position,dipStars[0].position,polaris.position]),new THREE.LineDashedMaterial({color:0xffffff,dashSize:2,gapSize:1.5,transparent:true,opacity:.7}));pointer.computeLineDistances();pointer.visible=false;L4.add(pointer);
const stars4=starField(900,85,.05);L4.add(stars4);
let dipDone=0;
function resetDipper(){dipDone=0;dipLineG.setDrawRange(0,0);dipStars.forEach(s=>{s.material.color.set(0xbfd4ff);s.userData.L.show=false;s.scale.setScalar(5.5)});pointer.visible=false;polL.show=false}
function tapDipStar(s){if(s.userData.i!==dipDone){blip(260,.15,'triangle');hint(lang==='bn'?`${bnNumF(dipDone+1)} নম্বর তারাটা খুঁজে বের করো`:`Find star number ${dipDone+1}`);flashStar(dipStars[dipDone]);return}
 s.material.color.set(0xffc531);s.userData.L.show=true;s.scale.setScalar(7);const a=dipLineG.attributes.position.array;a.set([s.position.x,s.position.y,s.position.z],dipDone*3);dipDone++;dipLineG.setDrawRange(0,dipDone);dipLineG.attributes.position.needsUpdate=true;blip(500+dipDone*70,.18);say(lang==='bn'?bnNumF(dipDone):String(dipDone));
 if(dipDone===7){setTimeout(()=>{blip(880,.3);pointer.visible=true;polL.show=true;setCap(lang==='bn'?'শাবাশ! তুমি সপ্তর্ষিমণ্ডল এঁকেছ। প্রথম দুটি তারা থেকে সোজা গেলে ধ্রুবতারা — সে সবসময় উত্তরে থাকে।':'Well done! You drew the Big Dipper. Follow the first two stars and you reach the Pole Star — it always shows North.',true)},500)}}
let flashT=0,flashS=null;function flashStar(s){flashS=s;flashT=1.2}

/* ============ LESSON DATA ============ */
const LESSONS=[
{id:'solar',g:L1,icon:LIC.sun,t:{bn:'আমাদের সৌরজগৎ',en:'Our Sun and Planets'},
 home:()=>{L1home()},
 steps:[
  {t:{bn:'আসসালামু আলাইকুম! আমরা Little Madanians! চলো আকাশে ঘুরে আসি! মাঝখানের এই উজ্জ্বল গোলটা হলো সূর্য।',en:'Assalamu alaikum! We are the Little Madanians! Let\'s fly into space! The bright ball in the middle is the Sun.'},go:()=>{flyTo(new THREE.Vector3(0,8,16),new THREE.Vector3(0,0,0))}},
  {t:{bn:'সূর্য একটি তারা। সূর্য আমাদের আলো আর উষ্ণতা দেয়।',en:'The Sun is a star. It gives us light and warmth.'},go:()=>{flyTo(new THREE.Vector3(3,4,10),new THREE.Vector3(0,0,0))}},
  {t:{bn:'সূর্যের চারপাশে ৮টি গ্রহ ঘোরে। প্রত্যেকে নিজের পথে চলে — কেউ কারো সাথে ধাক্কা খায় না।',en:'8 planets go around the Sun. Each one moves on its own path — they never bump into each other.'},go:()=>{L1home()}},
  {t:{bn:'দেখো, সূর্য মাঝখানে স্থির, আর পৃথিবীসহ সব গ্রহ সূর্যের চারপাশে ঘুরছে। একে বলে সূর্যকেন্দ্রিক মডেল। রঙিন রেখাগুলো প্রত্যেক গ্রহের পথ।',en:'Look — the Sun stays in the middle and all the planets, Earth too, go around it. This is the Sun-centred (heliocentric) model. The coloured lines are each planet\'s path.'},go:()=>{ssSet({geo:false,tr:true,sp:2.5,view:'top'})},hint:{bn:'ওপরের বোতাম দিয়ে গতি, পথ আর দেখার দিক বদলাও',en:'Use the buttons on top to change speed, paths and view'}},
  {t:{bn:'এবার পৃথিবীকে মাঝখানে রাখি — যেন আমরা পৃথিবী থেকে দেখছি। সূর্য আমাদের চারপাশে ঘোরে মনে হয়, আর মঙ্গল মাঝে মাঝে উল্টো দিকে প্যাঁচ খায়!',en:'Now let\'s keep Earth in the middle — as if we watch from Earth. The Sun seems to go around us, and Mars sometimes makes a backwards loop!'},go:()=>{ssSet({geo:true,tr:true,sp:4,view:'top'})}},
  {t:{bn:'আসল মাপে দেখি! সূর্য এত বড় যে এর ভেতরে ১০ লক্ষের বেশি পৃথিবী এঁটে যাবে। পাশে সাজানো গ্রহগুলো দেখো — পৃথিবী কত্ত ছোট!',en:'Let\'s see real sizes! The Sun is so big that over a million Earths would fit inside. Look at the planets lined up beside it — how tiny Earth is!'},go:()=>{applyScale('size')},keepScale:1},
  {t:{bn:'এবার আসল দূরত্ব! আলো সূর্য থেকে পৃথিবীতে আসতে ৮ মিনিট লাগে, কিন্তু নেপচুনে যেতে লাগে ৪ ঘণ্টা! বাইরের গ্রহগুলো কত ধীরে ঘোরে দেখো।',en:'Now real distances! Light takes 8 minutes to reach Earth from the Sun, but 4 hours to reach Neptune! See how slowly the outer planets move.'},go:()=>{applyScale('dist');ssSet({tr:true,sp:4})},keepScale:1},
  {t:{bn:'অনেক আগে মানুষ ভাবত পৃথিবীই মাঝখানে। দামেস্কের মুসলিম জ্যোতির্বিদ ইবনুল শাতির গ্রহের পথের খুব নিখুঁত হিসাব বানিয়েছিলেন, পরে কোপার্নিকাসও একই হিসাব ব্যবহার করেন। এখন আমরা নিশ্চিত জানি — সূর্যই মাঝখানে।',en:'Long ago people thought Earth was in the middle. Ibn al-Shatir, a Muslim astronomer in Damascus, worked out very exact maths for the planets\' paths, and Copernicus later used the same maths. Now we know for sure — the Sun is in the middle.'},go:()=>{ssSet({geo:false,tr:true,sp:1,view:'tilt'})}},
  {t:{bn:'এটা পৃথিবী — আমাদের বাড়ি! এখানে পানি, বাতাস আর গাছপালা আছে।',en:'This is Earth — our home! It has water, air and plants.'},go:()=>focusPlanet(PL[2].mesh),silentFact:true},
  {t:{bn:'বৃহস্পতি সবচেয়ে বড় গ্রহ। শনির চারপাশে সুন্দর বলয় আছে।',en:'Jupiter is the biggest planet. Saturn has beautiful rings.'},go:()=>focusPlanet(PL[5].mesh),silentFact:true},
  {t:{bn:'এবার তুমি খেলো! যেকোনো গ্রহে ছুঁয়ে দাও — রকেট তোমাকে সেখানে নিয়ে যাবে।',en:'Your turn! Tap any planet — the rocket will take you there.'},go:()=>{L1home()},hint:{bn:'গ্রহে ট্যাপ করো • আঙুল দিয়ে ঘোরাও',en:'Tap a planet • drag to turn'}}
 ],
 ayah:{s:21,v:33,sn:{bn:'সূরা আল-আম্বিয়া',en:'Surah Al-Anbiya'},ar:'وَهُوَ ٱلَّذِي خَلَقَ ٱلَّيۡلَ وَٱلنَّهَارَ وَٱلشَّمۡسَ وَٱلۡقَمَرَۖ كُلّٞ فِي فَلَكٖ يَسۡبَحُونَ',bn:'তিনিই সৃষ্টি করেছেন রাত্রি ও দিন এবং সূর্য ও চন্দ্র। সবাই আপন আপন কক্ষপথে বিচরণ করে।',en:'And it is He who created the night and the day and the sun and the moon; all [heavenly bodies] in an orbit are swimming.',think:{bn:'আল্লাহ সবকিছুকে নিজের পথে চালান। তাই গ্রহগুলো কখনো পথ হারায় না। সুবহানাল্লাহ!',en:'Allah keeps everything on its own path, so the planets never get lost. SubhanAllah!'}},
 quiz:[{q:{bn:'কোনটি আমাদের বাড়ি?',en:'Which one is our home?'},o:[['earth',{bn:'পৃথিবী',en:'Earth'},1],['mars',{bn:'মঙ্গল',en:'Mars'}],['jup',{bn:'বৃহস্পতি',en:'Jupiter'}]]},
       {q:{bn:'কোনটি একটি তারা?',en:'Which one is a star?'},o:[['moon',{bn:'চাঁদ',en:'Moon'}],['sun',{bn:'সূর্য',en:'Sun'},1],['earth',{bn:'পৃথিবী',en:'Earth'}]]}]},
{id:'daynight',g:L2,icon:LIC.day,t:{bn:'দিন ও রাত',en:'Day and Night'},
 home:()=>portrait()?flyTo(new THREE.Vector3(5,9,40),new THREE.Vector3(5,0,0)):flyTo(new THREE.Vector3(9,6,23),new THREE.Vector3(9,0,0)),
 steps:[
  {t:{bn:'পৃথিবী লাটিমের মতো ঘুরছে। একবার পুরো ঘুরতে লাগে একদিন — ২৪ ঘণ্টা।',en:'Earth spins like a spinning top. One full turn takes one day — 24 hours.'},go:()=>{playing=true;syncPlay();LESSONS[1].home()}},
  {t:{bn:'পৃথিবীর যে দিক সূর্যের দিকে, সেখানে দিন। ঝলমলে আলো!',en:'The side of Earth facing the Sun has day. Bright and sunny!'},go:()=>{playing=false;syncPlay();setTod(12);flyTo(new THREE.Vector3(14,4,8),new THREE.Vector3(0,0,0))}},
  {t:{bn:'আর যে দিক সূর্যের উল্টো দিকে, সেখানে রাত। রাত চাঁদের জন্য হয় না — পৃথিবী ঘুরে সূর্য থেকে মুখ ফিরিয়ে নেয়।',en:'The side facing away from the Sun has night. Night does not come from the Moon — Earth turns away from the Sun.'},go:()=>{setTod(0);flyTo(new THREE.Vector3(-14,4,6),new THREE.Vector3(0,0,0))}},
  {t:{bn:'এই যে বাংলাদেশ! দেখো, আমাদের ছোট্ট বন্ধু আর মসজিদ এখানে।',en:'Here is Bangladesh! See our little friend and the masjid.'},go:()=>{playing=false;syncPlay();setTod(9);earth2.updateMatrixWorld(true);const w=earth2.localToWorld(BD.clone());const n=w.clone().normalize();const sd=new THREE.Vector3().crossVectors(n,new THREE.Vector3(0,1,0)).normalize();upView=n;controls.enabled=false;flyTo(w.clone().addScaledVector(n,2.5).addScaledVector(sd,-5.6),w.clone().addScaledVector(n,1.2))}},
  {t:{bn:'সূর্য আকাশের কোথায় আছে, তা দেখে আমরা নামাজের সময় চিনি — ফজর, যোহর, আসর, মাগরিব আর এশা।',en:'Where the Sun is in our sky tells us the time for salah — Fajr, Dhuhr, Asr, Maghrib and Isha.'},go:()=>{playing=true;syncPlay();LESSONS[1].home()}},
  {t:{bn:'এবার তুমি পৃথিবী ঘোরাও! নিচের স্লাইডার টানো। দেখো তো, কখন কোন নামাজ?',en:'Now you spin Earth! Drag the slider. Which salah time is it?'},go:()=>{playing=false;syncPlay();LESSONS[1].home()},hint:{bn:'স্লাইডার টেনে সময় বদলাও',en:'Drag the slider to change the time'}}
 ],
 slider:{l:IC.night,r:IC.day},
 ayah:{s:3,v:190,sn:{bn:'সূরা আলে ইমরান',en:'Surah Ali \'Imran'},ar:'إِنَّ فِي خَلۡقِ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ وَٱخۡتِلَٰفِ ٱلَّيۡلِ وَٱلنَّهَارِ لَأٓيَٰتٖ لِّأُوْلِي ٱلۡأَلۡبَٰبِ',bn:'নিশ্চয় আসমান ও যমীন সৃষ্টিতে এবং রাত্রি ও দিনের আবর্তনে নিদর্শন রয়েছে বোধ সম্পন্ন লোকদের জন্যে।',en:'Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.',think:{bn:'দিন আর রাত পালা করে আসে — এটা আল্লাহর নিদর্শন। প্রতিদিন পাঁচবার নামাজে আমরা আল্লাহকে মনে করি।',en:'Day and night take turns — a sign from Allah. Five times a day, in salah, we remember Him.'}},
 quiz:[{q:{bn:'পৃথিবীর যে দিক সূর্যের দিকে, সেখানে কী?',en:'What is on the side of Earth facing the Sun?'},o:[['day',{bn:'দিন',en:'Day'},1],['night',{bn:'রাত',en:'Night'}]]},
       {q:{bn:'সূর্য ডুবে গেলে কোন নামাজ?',en:'Which salah comes when the Sun sets?'},o:[['dawn',{bn:'ফজর',en:'Fajr'}],['noon',{bn:'যোহর',en:'Dhuhr'}],['dusk',{bn:'মাগরিব',en:'Maghrib'},1]]}]},
{id:'moon',g:L3,icon:LIC.moon,t:{bn:'চাঁদের নানা রূপ',en:'The Moon\'s Shapes'},
 home:()=>portrait()?flyTo(new THREE.Vector3(0,24,20),new THREE.Vector3(0,0,1)):flyTo(new THREE.Vector3(2,13,14),new THREE.Vector3(2,0,0)),
 steps:[
  {t:{bn:'চাঁদ পৃথিবীর চারপাশে ঘোরে। একবার ঘুরে আসতে প্রায় এক মাস লাগে।',en:'The Moon goes around Earth. One trip takes about one month.'},go:()=>{playing=true;syncPlay();LESSONS[2].home()}},
  {t:{bn:'চাঁদের নিজের আলো নেই। সূর্যের আলো চাঁদে পড়ে, তাই চাঁদ ঝলমল করে।',en:'The Moon has no light of its own. Sunlight falls on it, so it shines.'},go:()=>{playing=false;syncPlay();setMoon(Math.PI*.6);flyTo(new THREE.Vector3(-4,5,5),moon3.position.clone())}},
  {t:{bn:'চাঁদের অর্ধেক সবসময় আলোয় থাকে। কিন্তু পৃথিবী থেকে আমরা কতটুকু দেখি, তা প্রতিদিন বদলায়।',en:'Half of the Moon is always lit. But how much of it we see from Earth changes every day.'},go:()=>{playing=true;syncPlay();LESSONS[2].home()}},
  {t:{bn:'সরু নতুন চাঁদের নাম হিলাল। হিলাল দেখে নতুন আরবি মাস শুরু হয় — যেমন রমজান আর ঈদ!',en:'The thin new moon is called the hilal. Seeing it starts a new Hijri month — like Ramadan and Eid!'},go:()=>{playing=false;syncPlay();setMoon(TAU*.075);LESSONS[2].home()}},
  {t:{bn:'মাসের মাঝখানে পূর্ণিমা — চাঁদ পুরো গোল! অনেক মুসলিম ১৩, ১৪ আর ১৫ তারিখে রোজা রাখেন।',en:'In the middle of the month comes the full moon — perfectly round! Many Muslims fast on the 13th, 14th and 15th.'},go:()=>{setMoon(Math.PI);LESSONS[2].home()}},
  {t:{bn:'এবার তুমি চাঁদটা টেনে পৃথিবীর চারপাশে ঘোরাও। ডানের ছবিতে দেখো, আমরা কেমন চাঁদ দেখি!',en:'Now drag the Moon around Earth. Watch the picture to see the Moon we see!'},go:()=>{playing=false;syncPlay();LESSONS[2].home()},hint:{bn:'হলুদ বৃত্তের চাঁদটা টানো',en:'Drag the Moon in the yellow ring'}}
 ],
 slider:{l:IC.hilal,r:IC.full},
 ayah:{s:36,v:39,sn:{bn:'সূরা ইয়াসীন',en:'Surah Ya-Sin'},ar:'وَٱلۡقَمَرَ قَدَّرۡنَٰهُ مَنَازِلَ حَتَّىٰ عَادَ كَٱلۡعُرۡجُونِ ٱلۡقَدِيمِ',bn:'চন্দ্রের জন্যে আমি বিভিন্ন মনযিল নির্ধারিত করেছি। অবশেষে সে পুরাতন খর্জুর শাখার অনুরূপ হয়ে যায়।',en:'And the moon — We have determined for it phases, until it returns [appearing] like the old date stalk.',think:{bn:'মাসের শেষে চাঁদ বাঁকা, সরু খেজুরের ডালের মতো হয়ে যায় — ঠিক যেমন তুমি দেখলে!',en:'At the end of the month the Moon becomes thin and curved like an old date stalk — just as you saw!'}},
 quiz:[{q:{bn:'নতুন মাসের প্রথম সরু চাঁদকে কী বলে?',en:'What do we call the first thin moon of a new month?'},o:[['hilal',{bn:'হিলাল',en:'Hilal'},1],['full',{bn:'পূর্ণিমা',en:'Full moon'}],['sun',{bn:'সূর্য',en:'Sun'}]]},
       {q:{bn:'চাঁদ আলো পায় কোথা থেকে?',en:'Where does the Moon get its light?'},o:[['lamp',{bn:'প্রদীপ',en:'A lamp'}],['sun',{bn:'সূর্য',en:'The Sun'},1],['star',{bn:'নিজে থেকে',en:'Itself'}]]}]},
{id:'stars',g:L4,icon:LIC.stars,t:{bn:'তারার আকাশ',en:'The Starry Sky'},
 home:()=>flyTo(new THREE.Vector3(0,2.2,4),skyDir(10,15,44).add(new THREE.Vector3(0,2.2,4))),
 steps:[
  {t:{bn:'রাত হয়েছে। মাথার উপরে তাকাও — কত্ত তারা!',en:'It is night. Look up — so many stars!'},go:()=>{resetDipper();LESSONS[3].home()}},
  {t:{bn:'দিনের বেলাও আকাশে তারা থাকে। কিন্তু সূর্যের আলো এত উজ্জ্বল যে তখন তারা দেখা যায় না।',en:'Stars are in the sky in the daytime too. But sunlight is so bright that we cannot see them then.'},go:()=>{}},
  {t:{bn:'প্রতিটি তারা আসলে একটি সূর্য — অনেক অনেক দূরে, তাই এত ছোট দেখায়।',en:'Each star is really a sun — very, very far away, so it looks tiny.'},go:()=>{}},
  {t:{bn:'কিছু তারা মিলে ছবি বানায়। এই ৭টি তারার নাম সপ্তর্ষিমণ্ডল।',en:'Some stars make a picture together. These 7 stars are called the Big Dipper.'},go:()=>{flyTo(new THREE.Vector3(0,2.2,4),skyDir(16,26,44).add(new THREE.Vector3(0,2.2,4)));flashStar(dipStars[0])}},
  {t:{bn:'আগের দিনে নাবিক আর মরুভূমির পথিকেরা তারা দেখে পথ চিনতেন।',en:'Long ago, sailors and desert travellers found their way by the stars.'},go:()=>LESSONS[3].home()},
  {t:{bn:'এবার তুমি আঁকো! ১ থেকে ৭ পর্যন্ত তারা ছুঁয়ে সপ্তর্ষিমণ্ডল বানাও।',en:'Your turn! Tap the stars from 1 to 7 to draw the Big Dipper.'},go:()=>{resetDipper();flyTo(new THREE.Vector3(0,2.2,4),skyDir(16,26,44).add(new THREE.Vector3(0,2.2,4)));flashStar(dipStars[0])},hint:{bn:'বড় তারাগুলো ছোঁও — প্রথমটা জ্বলছে',en:'Tap the big stars — the first one is blinking'}}
 ],
 ayah:{s:6,v:97,sn:{bn:'সূরা আল-আনআম',en:'Surah Al-An\'am'},ar:'وَهُوَ ٱلَّذِي جَعَلَ لَكُمُ ٱلنُّجُومَ لِتَهۡتَدُواْ بِهَا فِي ظُلُمَٰتِ ٱلۡبَرِّ وَٱلۡبَحۡرِۗ قَدۡ فَصَّلۡنَا ٱلۡأٓيَٰتِ لِقَوۡمٖ يَعۡلَمُونَ',bn:'তিনিই তোমাদের জন্য নক্ষত্রপুঞ্জ সৃজন করেছেন যাতে তোমরা স্থল ও জলের অন্ধকারে পথ প্রাপ্ত হও। নিশ্চয় যারা জ্ঞানী তাদের জন্যে আমি নির্দেশনাবলী বিস্তারিত বর্ণনা করে দিয়েছি।',en:'And it is He who placed for you the stars that you may be guided by them through the darknesses of the land and sea. We have detailed the signs for a people who know.',think:{bn:'আল্লাহ তারা দিয়েছেন পথ দেখানোর জন্য — যেমন ধ্রুবতারা উত্তর দিক দেখায়।',en:'Allah gave us the stars to guide us — like the Pole Star showing North.'}},
 quiz:[{q:{bn:'কখন আমরা তারা দেখতে পাই?',en:'When can we see the stars?'},o:[['night',{bn:'রাতে',en:'At night'},1],['day',{bn:'দিনে',en:'In the day'}]]},
       {q:{bn:'সপ্তর্ষিমণ্ডলে কয়টি তারা?',en:'How many stars are in the Big Dipper?'},o:[['n5',5],['n7',7,1],['n9',9]]}]}
];

/* ============ UI FLOW ============ */
let LI=0,SI=0;let done={};try{done=JSON.parse(localStorage.getItem('mse-sky-done')||'{}')}catch(e){}
function saveDone(){try{localStorage.setItem('mse-sky-done',JSON.stringify(done))}catch(e){}}
function renderRail(){$('rail').innerHTML=LESSONS.map((l,i)=>`<button class="lsn" data-i="${i}" aria-current="${i===LI}" aria-label="${T(l.t)}">${l.icon}${done[l.id]?'<b>★</b>':''}<span class="tip">${T(l.t)}</span></button>`).join('');
 $('stars').textContent='★'.repeat(Object.keys(done).length)}
$('rail').addEventListener('click',e=>{const b=e.target.closest('.lsn');if(b){blip(520);openLesson(+b.dataset.i)}});
function setCap(text,speak){$('capT').textContent=text;if(speak)say(text)}
function hint(t){const h=$('hint');h.textContent=t;h.style.opacity=1;clearTimeout(hint.k);hint.k=setTimeout(()=>h.style.opacity=0,5000)}
function showFact(p){setCap(T(p.n)+' — '+T(p.f),true);blip(700)}
function renderCap(){const L=LESSONS[LI],s=L.steps[SI];setCap(T(s.t),true);
 $('dots').innerHTML=L.steps.map((_,i)=>`<i class="${i<SI?'done':i===SI?'on':''}"></i>`).join('');
 $('backBtn').style.visibility=SI>0?'visible':'hidden';$('nextBtn').textContent=SI<L.steps.length-1?(lang==='bn'?'পরের ›':'Next ›'):(lang==='bn'?'আয়াত দেখি ›':'See the ayah ›');
 if(s.hint)hint(T(s.hint))}
function goStep(i){upView=null;camera.up.set(0,1,0);controls.enabled=true;const L=LESSONS[LI];SI=clamp(i,0,L.steps.length-1);if(LI===0&&ssScale!=='easy'&&!L.steps[SI].keepScale){ssScale='easy';PL.forEach(p=>{p.mesh.scale.setScalar(1);p.mesh.position.x=p.d0;p.mesh.userData.r=p.r;p.sp=p.sp0;p.orb.scale.setScalar(1);p.orb.visible=true});sun1.scale.setScalar(1);sun1.userData.r=3.4;controls.maxDistance=110;controls.minDistance=3;ssBar()}L.steps[SI].go&&L.steps[SI].go();renderCap()}
function openLesson(i){hideInfo();LI=i;SI=0;LESSONS.forEach((l,k)=>l.g.visible=k===i);const L=LESSONS[i];$('lt').textContent=T(L.t);renderRail();
 resize();controls.enabled=true;controls.minDistance=i===3?.1:3;controls.maxDistance=i===0?110:40;
 if(i===3){controls.minPolarAngle=.2;controls.maxPolarAngle=1.75;}else{controls.minPolarAngle=0;controls.maxPolarAngle=Math.PI}
 sunPoint.visible=i===0;dir.visible=i===1||i===2;hemi.intensity=i===0?.5:i===3?1.1:.06;
 if(i===1){dir.position.set(40,0,0);dir.target.position.set(0,0,0)}if(i===2){dir.position.set(40,0,0);dir.target.position.set(0,0,0)}if(i===3){dir.visible=true;dir.intensity=.8;dir.color.set(0x9fb2ff);dir.position.set(-10,20,10)}else{dir.intensity=i===1?2.2:3;dir.color.set(0xfff4dc)}
 skyMat.uniforms.top.value.set(i===3?'#24207a':'#1a1060');stars.visible=i!==3;
 $('inset').style.display=(i===1||i===2)?'block':'none';$('insetH').textContent=i===1?(lang==='bn'?'বাংলাদেশের আকাশ':'Sky over Bangladesh'):(lang==='bn'?'পৃথিবী থেকে আমরা দেখি':'What we see from Earth');
 const sl=$('slider');sl.style.display=L.slider?'flex':'none';if(L.slider){$('sL').outerHTML=`<svg id="sL" viewBox="0 0 80 80">${L.slider.l.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;$('sR').outerHTML=`<svg id="sR" viewBox="0 0 80 80">${L.slider.r.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;$('rng').style.background=i===1?'linear-gradient(90deg,#1b2a6b,#ff9a5c 22%,#ffd84d 50%,#ff9a5c 76%,#1b2a6b)':'linear-gradient(90deg,#26206b,#fff4c2 50%,#26206b)'}
 if(i===3)resetDipper();
 if(i!==0&&ssScale!=='easy')applyScale('easy');if(i!==0){ssGeo=false;ssTrail=false;L1.position.set(0,0,0);orbRings.forEach(r=>r.visible=true)}ssBar();
 goStep(0)}
$('nextBtn').onclick=()=>{blip(600);const L=LESSONS[LI];if(SI<L.steps.length-1)goStep(SI+1);else showAyah()};
$('backBtn').onclick=()=>{blip(420);goStep(SI-1)};
$('sayBtn').onclick=()=>say($('capT').textContent);
$('homeBtn').onclick=()=>{blip(480);focus1=null;upView=null;camera.up.set(0,1,0);controls.enabled=true;LESSONS[LI].home()};
installCamCtl(THREE,controls,camera);
$('labelBtn').onclick=e=>{labelsOn=!labelsOn;e.currentTarget.setAttribute('aria-pressed',labelsOn)};
function syncPlay(){$('playBtn').setAttribute('aria-pressed',playing);$('pp').setAttribute('d',playing?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5l11 7-11 7z')}
$('playBtn').onclick=()=>{playing=!playing;syncPlay();blip(500)};
$('voiceBtn').onclick=e=>{voiceOn=!voiceOn;e.currentTarget.setAttribute('aria-pressed',voiceOn);if(!voiceOn)try{speechSynthesis.cancel()}catch(x){}};
$('langBtn').onclick=()=>{lang=lang==='bn'?'en':'bn';try{localStorage.setItem('mse-sky-lang',lang)}catch(e){}applyLang();renderRail();$('lt').textContent=T(LESSONS[LI].t);openLesson(LI);if($('ov').style.display==='grid')closeCard()};
function applyLang(){document.documentElement.lang=lang;$('langBtn').textContent=lang==='bn'?'EN':'বাং'}
$('rng').addEventListener('input',e=>{const v=e.target.value/1000;if(LI===1){playing=false;syncPlay();setTod(v*24)}else if(LI===2){playing=false;syncPlay();setMoon(v*TAU)}});

/* ayah + quiz cards */
function openCard(html){$('card').innerHTML=html;$('ov').style.display='grid';$('card').querySelector('button')?.focus()}
function closeCard(){stopRecite();$('ov').style.display='none'}
function showAyah(){const a=LESSONS[LI].ayah;blip(760,.25);
 openCard(`<h2>${lang==='bn'?'কুরআন থেকে':'From the Quran'}</h2><span class="ref">${T(a.sn)} ${bnNum(a.s)}:${bnNum(a.v)}</span><div class="ar">${a.ar}</div><button class="qari" id="cQari"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span id="cQariT"></span></button><div class="tr">${lang==='bn'?a.bn:a.en}</div>${lang==='bn'?`<div class="tr en">${a.en}</div>`:''}<div class="think">${T(a.think)}</div><div class="src">${lang==='bn'?'বাংলা অনুবাদ: মুহিউদ্দীন খান • English: Saheeh International':'Bangla: Muhiuddin Khan • English: Saheeh International'}</div><div id="cardBtns"><button class="cb" id="cBack">‹ ${lang==='bn'?'ফিরে যাই':'Back'}</button><button class="cb ic" id="cSay" aria-label="Listen"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/></svg></button><button class="cb go" id="cNext">${lang==='bn'?'খেলা শুরু ›':'Quiz time ›'}</button></div>`);
 const qT=st=>{const e=$('cQariT');if(e)e.textContent=st==='on'?(lang==='bn'?'তিলাওয়াত চলছে — থামাও':'Reciting — tap to stop'):st==='err'?(lang==='bn'?'তিলাওয়াত শুনতে ইন্টারনেট লাগবে':'Recitation needs internet'):(lang==='bn'?'তিলাওয়াত শুনি — ':'Listen — ')+T(QARI)};
 let qOn=false;const qPlay=()=>{if(qOn){stopRecite();qOn=false;qT();return}speechSynthesis.cancel();qOn=true;qT('on');recite([[a.s,a.v]],(p,err)=>{if(p)return;qOn=false;qT(err?'err':'');if(!err)say((lang==='bn'?a.bn:a.en)+' '+T(a.think))})};
 qT();$('cQari').onclick=qPlay;if(voiceOn)qPlay();else say((lang==='bn'?a.bn:a.en)+' '+T(a.think));
 $('cBack').onclick=closeCard;$('cSay').onclick=()=>{stopRecite();say(lang==='bn'?a.bn:a.en)};$('cNext').onclick=()=>{stopRecite();showQuiz(0,0)}}
function showQuiz(qi,score){const L=LESSONS[LI],Q=L.quiz[qi];
 const opts=Q.o.map(([ic,lab,ok],j)=>{const isN=ic[0]==='n'&&ic.length<4&&typeof lab==='number';const svg=isN?IC.n(lab):IC[ic];const text=isN?'':T(lab);return`<button class="opt" data-ok="${ok?1:0}" data-j="${j}">${svg}<span>${text}</span></button>`}).join('');
 openCard(`<h2>${T(Q.q)}</h2><div class="sm" style="opacity:.6">${lang==='bn'?'প্রশ্ন':'Question'} ${bnNum(qi+1)}/${bnNum(L.quiz.length)}</div><div class="opts">${opts}</div>`);say(T(Q.q));
 let tries=0;$('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.dataset.ok==='1'){b.classList.add('ok');blip(880,.25);say(lang==='bn'?'শাবাশ! ঠিক হয়েছে!':'Well done! That is right!');const sc=score+(tries===0?1:0);setTimeout(()=>qi+1<L.quiz.length?showQuiz(qi+1,sc):showDone(sc),1100)}else{tries++;b.classList.add('no');blip(220,.2,'triangle');say(lang==='bn'?'আবার চেষ্টা করো!':'Try again!');setTimeout(()=>b.classList.remove('no'),500)}})}
function showDone(sc){const L=LESSONS[LI];done[L.id]=1;saveDone();renderRail();const nx=(LI+1)%LESSONS.length;
 openCard(`<div class="bigstar">${'★'.repeat(sc+1)}</div><h2>${lang==='bn'?'মাশাআল্লাহ! তুমি পেরেছ!':'MashaAllah! You did it!'}</h2><p class="tr">${lang==='bn'?'তুমি একটি নতুন তারা পেলে।':'You earned a new star.'}</p><div id="cardBtns"><button class="cb" id="cAgain">${lang==='bn'?'আবার খেলি':'Play again'}</button><button class="cb go" id="cNx">${T(LESSONS[nx].t)} ›</button></div>`);
 say(lang==='bn'?'মাশাআল্লাহ! তুমি পেরেছ!':'MashaAllah! You did it!');blip(660,.15);setTimeout(()=>blip(880,.2),160);setTimeout(()=>blip(1100,.3),330);
 $('cAgain').onclick=()=>{closeCard();openLesson(LI)};$('cNx').onclick=()=>{closeCard();openLesson(nx)}}
$('ov').addEventListener('click',e=>{if(e.target.id==='ov')closeCard()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeCard();if($('ov').style.display==='grid')return;if(e.key==='ArrowRight')$('nextBtn').click();if(e.key==='ArrowLeft'&&SI>0)$('backBtn').click()});

/* pointer: tap planets / stars, drag moon */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null,dragMoon=false;const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setNdc(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera)}
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};setNdc(e);if(LI===2){const h=ray.intersectObjects([moon3,moonHalo],false);if(h.length||ray.ray.distanceToPoint(moon3.position)<2){dragMoon=true;controls.enabled=false;playing=false;syncPlay()}}});
canvas.addEventListener('pointermove',e=>{if(!dragMoon)return;setNdc(e);const p=new THREE.Vector3();if(ray.ray.intersectPlane(plane,p)){setMoon(Math.atan2(-p.z,p.x))}});
addEventListener('pointerup',e=>{if(dragMoon){dragMoon=false;controls.enabled=true;blip(600);return}if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>8||e.target!==canvas)return;setNdc(e);
 if(LI===0){const h=ray.intersectObjects(pick1,false);if(h.length){let o=h[0].object;while(o&&!o.userData.p)o=o.parent;if(o){if(o.userData.p.k==='sun'){showFact(o.userData.p);flyTo(new THREE.Vector3(3,4,10),new THREE.Vector3(0,0,0));focus1=null}else focusPlanet(o);showInfo(o.userData.p.k)}}}
 if(LI===3){let best=null,bd=1e9;for(const s of dipStars){const d=ray.ray.distanceToPoint(s.position);if(d<bd){bd=d;best=s}}if(best&&bd<4.5)tapDipStar(best)}});

/* skybox inset for day/night */
function drawSkyInset(){const c=$('insetC'),x=c.getContext('2d'),w=c.width,h=c.height;const t=tod;const alt=-Math.cos(t/24*TAU);const dayK=clamp(alt*3+.25,0,1),duskK=clamp(1-Math.abs(alt)*5,0,1);
 const top=new THREE.Color('#0b0a35').lerp(new THREE.Color('#3aa7ff'),dayK),bot=new THREE.Color('#1a1660').lerp(new THREE.Color('#bfe8ff'),dayK).lerp(new THREE.Color('#ff9a5c'),duskK*.8);
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#'+top.getHexString());g.addColorStop(1,'#'+bot.getHexString());x.fillStyle=g;x.fillRect(0,0,w,h);
 if(dayK<.6){x.globalAlpha=1-dayK/.6;for(let i=0;i<45;i++){x.fillStyle='#fff';x.fillRect((i*97)%w,(i*53)%(h-70),2.5,2.5)}x.globalAlpha=1}
 const sx=w*(.5+.42*Math.sin((t-12)/12*Math.PI)),sy=h-60-(h-90)*alt;if(alt>-.25){x.fillStyle='#ffc531';x.strokeStyle='#1d1a4a';x.lineWidth=3;x.beginPath();x.arc(sx,sy,22,0,TAU);x.fill();x.stroke()}
 x.fillStyle=dayK>.3?'#57c46a':'#1f5f3e';x.beginPath();x.moveTo(0,h);x.lineTo(0,h-50);x.quadraticCurveTo(w*.35,h-70,w*.6,h-52);x.quadraticCurveTo(w*.85,h-38,w,h-55);x.lineTo(w,h);x.fill();
 const mx=w*.68,my=h-62;x.fillStyle=dayK>.3?'#fff3d6':'#c9c2a8';x.fillRect(mx-28,my,56,28);x.fillStyle=dayK>.3?'#25c4a0':'#1a8a70';x.beginPath();x.arc(mx,my,18,Math.PI,0);x.fill();x.fillStyle=dayK>.3?'#fff3d6':'#c9c2a8';x.fillRect(mx+30,my-34,8,62);
 x.fillStyle='#ff6b5b';x.fillRect(w*.3-8,h-58,16,24);x.fillStyle='#f2c29b';x.beginPath();x.arc(w*.3,h-66,9,0,TAU);x.fill();
 const s=salah(t);$('insetBig').textContent=T(s.n);$('insetSm').textContent=T(s.s)}

/* ---------- resize + loop ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);bloom.resolution.set(w/2,h/2);camera.aspect=w/h;camera.fov=(w<h?62:45)+(LI===3?12:0);camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const clock=new THREE.Clock();let el=0;let insetK=0;
function frame(){const dt=Math.min(clock.getDelta(),.05);el+=dt;
 stars.material.uniforms.t.value=el;stars4.material.uniforms.t.value=el;
 if(LI===0){const sp=playing?speed1*(focus1?.25:1):0;PL.forEach(p=>{p.pivot.rotation.y+=dt*.12*p.sp*sp;p.mesh.rotation.y+=dt*.6});sun1.userData.core.rotation.y+=dt*.05;
  if(focus1&&!fly){const wp=focus1.getWorldPosition(new THREE.Vector3());const ud=focus1.userData;if(!ud.last){ud.last=wp.clone();controls.target.copy(wp)}const d=wp.clone().sub(ud.last);camera.position.add(d);controls.target.add(d);ud.last.copy(wp);controls.minDistance=ud.r*1.6}
  else if(focus1&&fly){fly.t1.copy(focus1.getWorldPosition(new THREE.Vector3()));const dirv=new THREE.Vector3(0,.45,1).normalize().multiplyScalar(focus1.userData.r*4.2+2);fly.p1.copy(fly.t1).add(dirv)}
  updRocket(dt,el)}
 ssUpdate(dt);
 if(LI===1){if(playing)setTod(tod+dt*1.2);earth2.userData.clouds.rotation.y+=dt*.02;if((insetK+=dt)>.08){insetK=0;drawSkyInset();if(document.activeElement!==$('rng'))$('rng').value=Math.round(tod/24*1000)}}
 if(LI===2){if(playing)setMoon(mAng+dt*.25);earth3.rotation.y+=dt*.3;moonHalo.lookAt(camera.position);moonHalo.material.opacity=.55+.35*Math.sin(el*4);if((insetK+=dt)>.08){insetK=0;drawMoonInset();if(document.activeElement!==$('rng'))$('rng').value=Math.round(mAng/TAU*1000)}}
 if(LI===3){fire.material.opacity=.6+.25*Math.sin(el*9)+.1*Math.sin(el*23);if(flashT>0&&flashS){flashT-=dt;flashS.scale.setScalar(5.5+3*Math.abs(Math.sin(el*8)))}else if(flashS&&dipDone<=flashS.userData.i){flashS.scale.setScalar(5.5);flashS=null}
  if(LI===3&&dipDone<7&&SI===LESSONS[3].steps.length-1&&!flashS)flashStar(dipStars[dipDone]);}
 stepCam(dt);if(!fly||LI!==0)controls.update();if(upView){camera.up.lerp(upView,.08).normalize();camera.lookAt(controls.target)}
 composer.render();updateLabels();requestAnimationFrame(frame)}
applyLang();setTod(12);setMoon(mAng);openLesson(0);
camera.position.set(0,60,90);controls.target.set(0,0,0);
requestAnimationFrame(()=>{frame();setTimeout(()=>{$('load').style.display='none'},300)});
window.__sky={ssSet,focusPlanet,PL,get cam(){return {d:camera.position.distanceTo(controls.target),min:controls.minDistance}},LESSONS,openLesson,goStep,showAyah,showQuiz,setTod,setMoon,get LI(){return LI},tapDipStar,dipStars,setLang:l=>{lang=l;applyLang();openLesson(LI)}};
}
{const e=document.getElementById('inset');if(e)e.addEventListener('click',()=>{if(innerWidth<=700)e.classList.toggle('open')})}
