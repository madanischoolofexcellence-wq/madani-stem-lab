import {recite,stopRecite,QARI} from './recite';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {installCamCtl} from './camctl.js';
import {initInfo,showInfo,hideInfo,infoRerender} from './info';
/* ===== Madani Kids 3D engine (shared) ===== */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const KEY='mse-'+(window.APPKEY||'k3');
let lang='bn'; try{lang=localStorage.getItem('mse-sky-lang')||'bn'}catch(e){}
let voiceOn=true, labelsOn=true, playing=true;
const T=o=>o==null?'':typeof o==='string'?o:typeof o==='number'?bnNum(o):(o[lang]||o.en);
const bnD=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const bnNum=n=>lang==='bn'?bnD(n):String(n);

const canvas=$('gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(e){$('loadT').textContent='এই ডিভাইসে 3D চালু নেই। This device cannot show 3D.';throw e}
const lowEnd=(navigator.hardwareConcurrency||4)<=4&&/Android|iPhone|iPad/.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio,lowEnd?1.5:2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,.1,2000);
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;controls.rotateSpeed=.7;
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.75,.5,.85);
composer.addPass(bloom);composer.addPass(new OutputPass());

const mkGrad=a=>{const d=new Uint8Array(a.flatMap(v=>[v,v,v,255]));const t=new THREE.DataTexture(d,a.length,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t};
const grad=mkGrad([80,160,255]), gradN=mkGrad([14,150,255]);
const toon=(color,map,extra={})=>new THREE.MeshToonMaterial({color,map:map||null,gradientMap:grad,...extra});
const outlineMat=new THREE.MeshBasicMaterial({color:0x14113a,side:THREE.BackSide});
function outline(mesh,s=1.045){const o=new THREE.Mesh(mesh.geometry,outlineMat);o.scale.setScalar(s);o.raycast=()=>{};mesh.add(o);return mesh}
const M=(geo,col,ol=1.05,extra)=>{const m=new THREE.Mesh(geo,typeof col==='object'&&col.isMaterial?col:toon(col,null,extra));if(ol)outline(m,ol);return m};
function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const rnd=(s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296))(11);
function blobs(x,w,n,col,rmin,rmax,a){x.fillStyle=col;x.globalAlpha=a;for(let i=0;i<n;i++){const r=rmin+rnd()*(rmax-rmin),px=rnd()*w,py=rnd()*x.canvas.height;for(const o of[-w,0,w]){x.beginPath();x.ellipse(px+o,py,r,r*.8,0,0,TAU);x.fill()}}x.globalAlpha=1}

/* sky dome + stars */
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color('#1a1060')},bot:{value:new THREE.Color('#05041a')},glow:{value:.6}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform float glow;varying vec3 vP;void main(){float t=smoothstep(-.6,.8,vP.y);vec3 c=mix(bot,top,t);c+=vec3(.25,.05,.35)*pow(max(0.,1.-abs(vP.y+.05)*2.2),3.)*glow;gl_FragColor=vec4(c,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),skyMat);scene.add(sky);
function starField(n,R,minY=-1,sz=1){const g=new THREE.BufferGeometry(),p=[],s=[],ph=[],c=[];const col=[new THREE.Color('#ffffff'),new THREE.Color('#ffe9a8'),new THREE.Color('#bcd8ff'),new THREE.Color('#ffc2e0')];
 while(p.length<n*3){const v=new THREE.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1);if(v.length()>1||v.length()<.1)continue;v.normalize();if(v.y<minY)continue;v.multiplyScalar(R);p.push(v.x,v.y,v.z);s.push((rnd()<.06?6+rnd()*4:1.6+rnd()*2.6)*sz);ph.push(rnd()*TAU);const cc=col[Math.floor(rnd()*4)];c.push(cc.r,cc.g,cc.b)}
 return pointsMat(g,p,s,ph,c)}
function pointsMat(g,p,s,ph,c){g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('size',new THREE.Float32BufferAttribute(s,1));g.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},pr:{value:renderer.getPixelRatio()},fade:{value:1}},
  vertexShader:'attribute float size;attribute float ph;attribute vec3 color;uniform float t;uniform float pr;varying float vA;varying vec3 vC;void main(){vC=color;vA=.6+.4*sin(t*1.7+ph);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*pr*(.75+.25*vA);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float fade;varying float vA;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,.0,d);float x=max(0.,1.-abs(q.x)*9.)*max(0.,1.-abs(q.y)*1.6)+max(0.,1.-abs(q.y)*9.)*max(0.,1.-abs(q.x)*1.6);gl_FragColor=vec4(vC*(a*a+x*.6),(a*a+x*.5)*vA*fade);}'});
 const P=new THREE.Points(g,m);P.frustumCulled=false;twinklers.push(m);return P}
const twinklers=[];
const stars=starField(2400,700);scene.add(stars);
function glowSprite(col,size){const t=ctex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,col);g.addColorStop(.25,col.replace(/[\d.]+\)$/,'.45)'));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(size);s.raycast=()=>{};return s}
const sunTex=()=>ctex(512,256,(x,w,h)=>{x.fillStyle='#ffb21f';x.fillRect(0,0,w,h);blobs(x,w,160,'#ff7a00',8,26,.35);blobs(x,w,160,'#fff0a0',5,16,.4)});
function makeSun(r){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.MeshBasicMaterial({map:sunTex(),color:new THREE.Color(1.9,1.45,.75)}));g.add(m);g.add(glowSprite('rgba(255,190,60,1)',r*5.5));g.userData.core=m;g.userData.r=r;return g}
function atmo(r,col){return new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,side:THREE.BackSide,depthWrite:false,uniforms:{c:{value:new THREE.Color(col)}},vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.2);gl_FragColor=vec4(c,f*.9);}'}))}
function imgTex(src){const t=new THREE.TextureLoader().load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function ll(lat,lon,r){const u=(lon+180)/360,v=(90-lat)/180,p=u*TAU,t=v*Math.PI;return new THREE.Vector3(-r*Math.cos(p)*Math.sin(t),r*Math.cos(t),r*Math.sin(p)*Math.sin(t))}
function standOn(obj,parent,v){obj.position.copy(v);obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());parent.add(obj);return obj}
function kid(scale=1,col=0xff6b5b){const g=new THREE.Group();const body=M(new THREE.CapsuleGeometry(.28,.45,6,12),col,1.08);body.position.y=.55;const head=M(new THREE.SphereGeometry(.27,20,14),0xf2c29b,1.08);head.position.y=1.15;const cap=new THREE.Mesh(new THREE.SphereGeometry(.28,20,10,0,TAU,0,Math.PI/2),toon(0xd9d4ea));cap.position.y=1.17;g.add(body,head,cap);g.scale.setScalar(scale);g.userData.body=body;return g}
function mosque(s=1){const g=new THREE.Group();const w=0xfff3d6,gr=0x25c4a0;const b=M(new THREE.BoxGeometry(1.6,.9,1.1),w,1.04);b.position.y=.45;const d=M(new THREE.SphereGeometry(.55,24,12,0,TAU,0,Math.PI/2),gr);d.position.y=.9;const mn=M(new THREE.CylinderGeometry(.12,.14,1.9,12),w,1.08);mn.position.set(.95,.95,0);const mt=new THREE.Mesh(new THREE.ConeGeometry(.17,.35,12),toon(gr));mt.position.set(.95,2.05,0);const cr=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,20,4.2),toon(0xffc531));cr.position.set(0,1.62,0);g.add(b,d,mn,mt,cr);g.scale.setScalar(s);return g}
function palm(s=1){const g=new THREE.Group();const tr=M(new THREE.CylinderGeometry(.12,.2,3,8),0x8a5a32,1.1);tr.position.y=1.5;tr.rotation.z=.12;g.add(tr);for(let i=0;i<6;i++){const l=M(new THREE.ConeGeometry(.35,2.2,6),0x2eb86a,1.06);l.position.set(Math.cos(i)*.8,3,Math.sin(i)*.8);l.rotation.set(Math.sin(i)*1.4,0,-Math.cos(i)*1.4);g.add(l)}g.scale.setScalar(s);return g}
function tree(s=1,col=0x2eb86a){const g=new THREE.Group();const tr=M(new THREE.CylinderGeometry(.14,.22,1.4,8),0x8a5a32,1.1);tr.position.y=.7;const c1=M(new THREE.IcosahedronGeometry(.9,1),col,1.05,{flatShading:true});c1.position.y=1.9;const c2=M(new THREE.IcosahedronGeometry(.65,1),col,1.05,{flatShading:true});c2.position.set(.5,1.6,.2);g.add(tr,c1,c2);g.scale.setScalar(s);g.userData.leaves=[c1,c2];return g}
function cloud(s=1,col=0xffffff){const g=new THREE.Group();[[0,0,0,1],[.9,-.1,0,.75],[-.9,-.15,0,.7],[.4,.35,.1,.7]].forEach(([x,y,z,r])=>{const m=M(new THREE.SphereGeometry(r,16,12),col,1.06);m.position.set(x,y,z);g.add(m)});g.scale.setScalar(s);return g}
function boat(s=1,col=0xd9643a){const g=new THREE.Group();const h=M(new THREE.CylinderGeometry(.5,.35,2.4,12,1,false,0,Math.PI),col,1.06);h.rotation.set(0,0,Math.PI/2);h.rotation.x=Math.PI;h.scale.set(1,1,.8);g.add(h);const mast=M(new THREE.CylinderGeometry(.04,.04,1.8,6),0x8a5a32,1.2);mast.position.y=.9;g.add(mast);const sail=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.2),toon(0xfff3d6,null,{side:THREE.DoubleSide}));sail.position.set(.45,1.05,0);g.add(sail);g.scale.setScalar(s);return g}
function textSprite(text,opt={}){const fs=opt.fs||64,pad=18;const c=document.createElement('canvas'),x=c.getContext('2d');x.font=`800 ${fs}px "Baloo Da 2",sans-serif`;const w=Math.ceil(x.measureText(text).width)+pad*2;c.width=w;c.height=fs*1.5;x.font=`800 ${fs}px "Baloo Da 2",sans-serif`;if(opt.bg){x.fillStyle=opt.bg;x.beginPath();x.roundRect(0,0,w,c.height,c.height/2);x.fill()}x.fillStyle=opt.col||'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,c.height*.55);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));const h=opt.h||1;s.scale.set(h*w/c.height,h,1);return s}

/* lights */
const hemi=new THREE.HemisphereLight(0x9fb7ff,0x221a55,.55);scene.add(hemi);
const dir=new THREE.DirectionalLight(0xfff4dc,2.6);dir.position.set(10,20,10);scene.add(dir);scene.add(dir.target);
const pt=new THREE.PointLight(0xfff2d0,3.2,0,0);scene.add(pt);

/* labels */
const labelsEl=$('labels');const labels=[];
function addLabel(obj,text,cls='',dy=1.3,group){const el=document.createElement('div');el.className='lab '+cls;labelsEl.appendChild(el);const L={el,obj,text,dy,group,show:true};labels.push(L);return L}
const _v=new THREE.Vector3(),_c=new THREE.Vector3();
function updateLabels(){const w=innerWidth,h=innerHeight;for(const L of labels){let vis=labelsOn&&L.show&&L.group.visible&&L.obj.visible;let p=L.obj.parent;while(vis&&p){if(!p.visible)vis=false;p=p.parent}if(!vis){L.el.style.display='none';continue}L.obj.getWorldPosition(_v);if(L.face){const c=L.face.getWorldPosition(_c);if(_v.clone().sub(c).dot(camera.position.clone().sub(_v))<0){L.el.style.display='none';continue}}const r=L.obj.userData.r||0;_v.y+=r*L.dy+.15;_v.project(camera);if(_v.z>1||Math.abs(_v.x)>1.2||Math.abs(_v.y)>1.2){L.el.style.display='none';continue}L.el.style.display='';const tx=T(L.text);if(L.el.textContent!==tx)L.el.textContent=tx;L.el.style.left=(_v.x*.5+.5)*w+'px';L.el.style.top=(-_v.y*.5+.5)*h+'px'}}

/* camera */
let fly=null,upView=null;
function flyTo(pos,target,dur=1.6){fly={p0:camera.position.clone(),t0:controls.target.clone(),p1:pos.clone(),t1:target.clone(),k:0,dur}}
function stepCam(dt){if(fly){fly.k=Math.min(1,fly.k+dt/fly.dur);const e=ease(fly.k);camera.position.lerpVectors(fly.p0,fly.p1,e);controls.target.lerpVectors(fly.t0,fly.t1,e);if(fly.k>=1)fly=null}}
const portrait=()=>innerWidth<innerHeight;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* sound: soft blips only */
let ac=null;function blip(f=660,d=.12,type='sine',v=.08){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*1.5,ac.currentTime+d);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function noise(dur=.8,f0=300,f1=1800,v=.12,type='bandpass'){try{ac=ac||new AudioContext();const n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=ac.createBufferSource();s.buffer=b;const f=ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,ac.currentTime);f.frequency.exponentialRampToValueAtTime(f1,ac.currentTime+dur*.9);const g=ac.createGain();g.gain.value=v;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}}
const thud=()=>{blip(110,.18,'sine',.2)},splash=()=>noise(.6,1800,400,.14,'lowpass'),whoosh=()=>noise(.9,300,1800);

/* voice */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}
function say(text){try{speechSynthesis.cancel();if(!voiceOn||!text)return;const want=lang==='bn'?'bn':'en';const v=voices.find(v=>v.lang.toLowerCase().startsWith(want+'-bd'))||voices.find(v=>v.lang.toLowerCase().startsWith(want));if(!v)return;const u=new SpeechSynthesisUtterance(String(text).replace(/[‹›—]/g,' '));u.voice=v;u.lang=v.lang;u.rate=lang==='bn'?.92:.95;u.pitch=1.1;speechSynthesis.speak(u)}catch(e){}}

/* icons (80x80) */
const svg=b=>`<svg viewBox="0 0 80 80">${b}</svg>`;
const IC={
 sun:svg('<g stroke="#ff9d00" stroke-width="5" stroke-linecap="round">'+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return`<line x1="${40+26*Math.cos(a)}" y1="${40+26*Math.sin(a)}" x2="${40+35*Math.cos(a)}" y2="${40+35*Math.sin(a)}"/>`}).join('')+'</g><circle cx="40" cy="40" r="19" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/>'),
 moon:svg('<path d="M52 12a28 28 0 1 0 14 46A24 24 0 0 1 52 12z" fill="#ffe27a" stroke="#1d1a4a" stroke-width="3"/>'),
 star:svg('<path d="M40 8l9 21 23 2-17 15 5 23-20-12-20 12 5-23L8 31l23-2z" fill="#ffc531" stroke="#1d1a4a" stroke-width="3" stroke-linejoin="round"/>'),
 night:svg('<rect width="80" height="80" rx="18" fill="#26206b"/><path d="M46 18a16 16 0 1 0 8 28 14 14 0 0 1-8-28z" fill="#ffe27a"/><circle cx="18" cy="20" r="2" fill="#fff"/><circle cx="62" cy="14" r="2" fill="#fff"/><path d="M0 62q20-10 40 0t40 0v18H0z" fill="#1f6b4a"/>'),
 day:svg('<rect width="80" height="80" rx="18" fill="#7fd0ff"/><circle cx="40" cy="36" r="14" fill="#ffc531" stroke="#1d1a4a" stroke-width="3"/><path d="M0 62q20-10 40 0t40 0v18H0z" fill="#57c46a"/>'),
 earth:svg('<circle cx="40" cy="40" r="30" fill="#2f8fe8" stroke="#1d1a4a" stroke-width="3"/><path d="M22 28c8-6 14 2 10 8s-10 4-12 12c-2 6-8-6-6-12M48 18c8 2 14 10 12 18-6-2-8 6-14 4s-6-12 2-22zM46 56c6-2 10 2 6 8-4 2-8 0-6-8z" fill="#57c46a"/>'),
 n:k=>svg(`<rect width="80" height="80" rx="18" fill="#26206b"/>${Array.from({length:k},(_,i)=>`<circle cx="${14+(i%5)*13}" cy="${22+Math.floor(i/5)*16}" r="4.5" fill="#ffe27a"/>`).join('')}<text x="40" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${bnNum(k)}</text>`)
};
const icon=k=>typeof k==='string'&&k.startsWith('<svg')?k:typeof k==='number'?IC.n(k):(IC[k]||IC.star);

/* ===== UI flow ===== */
let APP=null,LESSONS=[],LI=0,SI=0,CUR=null;let done={};try{done=JSON.parse(localStorage.getItem(KEY+'-done')||'{}')}catch(e){}
function saveDone(){try{localStorage.setItem(KEY+'-done',JSON.stringify(done))}catch(e){}}
function renderRail(){$('rail').innerHTML=LESSONS.map((l,i)=>`<button class="lsn" data-i="${i}" aria-current="${i===LI}" aria-label="${T(l.t)}">${l.icon}${done[l.id]?'<b>★</b>':''}<span class="tip">${T(l.t)}</span></button>`).join('');$('stars').textContent='★'.repeat(Object.keys(done).filter(k=>LESSONS.some(l=>l.id===k)).length)}
$('rail').addEventListener('click',e=>{const b=e.target.closest('.lsn');if(b){blip(520);openLesson(+b.dataset.i)}});
function setCap(text,speak){$('capT').textContent=T(text);if(speak)say(T(text))}
function hint(t){const h=$('hint');h.textContent=T(t);h.style.opacity=1;clearTimeout(hint.k);hint.k=setTimeout(()=>h.style.opacity=0,5000)}
function tray(items,sel){const el=$('tray');if(!items||!items.length){el.style.display='none';el.innerHTML='';return}el.style.display='flex';el.innerHTML=items.map((it,i)=>`<button class="chip" data-i="${i}" aria-pressed="${sel===i}">${it.ic?icon(it.ic):''}<span>${T(it.t)}</span></button>`).join('');el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{blip(560);el.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');items[+b.dataset.i].on()})}
function renderCap(){const L=CUR,s=L.steps[SI];setCap(s.t,true);
 $('dots').innerHTML=L.steps.map((_,i)=>`<i class="${i<SI?'done':i===SI?'on':''}"></i>`).join('');
 $('backBtn').style.visibility=SI>0?'visible':'hidden';$('nextBtn').textContent=SI<L.steps.length-1?(lang==='bn'?'পরের ›':'Next ›'):(lang==='bn'?'আয়াত দেখি ›':'See the ayah ›');
 if(s.hint)hint(s.hint)}
function goStep(i){upView=null;camera.up.set(0,1,0);controls.enabled=true;SI=clamp(i,0,CUR.steps.length-1);const s=CUR.steps[SI];if(!s.keepTray)tray(null);CUR.onStep&&CUR.onStep(s);s.go&&s.go();renderCap()}
function setSlider(conf){const sl=$('slider');if(!conf){sl.style.display='none';return}sl.style.display='flex';$('sL').outerHTML=`<svg id="sL" viewBox="0 0 80 80">${icon(conf.l).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;$('sR').outerHTML=`<svg id="sR" viewBox="0 0 80 80">${icon(conf.r).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;$('rng').style.background=conf.bg||'linear-gradient(90deg,#26206b,#fff4c2 50%,#26206b)'}
function env(e={}){hemi.intensity=e.hemi??.55;hemi.color.set(e.hemiCol??0x9fb7ff);hemi.groundColor.set(e.hemiGround??0x221a55);
 dir.visible=e.dir!==false;if(e.dir){dir.position.copy(e.dir.pos||V(10,20,10));dir.target.position.copy(e.dir.tgt||V(0,0,0));dir.intensity=e.dir.i??2.6;dir.color.set(e.dir.c??0xfff4dc)}else if(e.dir===undefined){dir.position.set(10,20,10);dir.target.position.set(0,0,0);dir.intensity=2.4;dir.color.set(0xfff4dc)}
 pt.visible=!!e.pt;if(e.pt){pt.position.copy(e.pt.pos||V(0,0,0));pt.intensity=e.pt.i??3.2}
 skyMat.uniforms.top.value.set(e.top||'#1a1060');skyMat.uniforms.bot.value.set(e.bot||'#05041a');skyMat.uniforms.glow.value=e.glow??.6;stars.visible=e.stars!==false;
 controls.minDistance=e.minD??3;controls.maxDistance=e.maxD??80;controls.minPolarAngle=e.minP??0;controls.maxPolarAngle=e.maxP??Math.PI;controls.enableRotate=e.rotate!==false;controls.enableZoom=e.zoom!==false;
 bloom.strength=e.bloom??.75;renderer.toneMappingExposure=e.exposure??1.05;fovAdd=e.fovAdd||0;resize()}
let fovAdd=0;
function openLesson(i){hideInfo&&hideInfo();if(CUR&&CUR.leave)CUR.leave();LI=i;SI=0;CUR=LESSONS[i];LESSONS.forEach(l=>l.g.visible=false);CUR.g.visible=true;$('lt').textContent=T(CUR.t);renderRail();tray(null);
 env(CUR.env);controls.enabled=true;
 const inset=$('inset');inset.style.display=CUR.inset?'block':'none';if(CUR.inset)$('insetH').textContent=T(CUR.inset.h);
 setSlider(CUR.slider);if(CUR.enter)CUR.enter();goStep(0)}
$('nextBtn').onclick=()=>{blip(600);if(SI<CUR.steps.length-1)goStep(SI+1);else showAyah()};
$('backBtn').onclick=()=>{blip(420);goStep(SI-1)};
$('sayBtn').onclick=()=>say($('capT').textContent);
$('inset').onclick=()=>$('inset').classList.toggle(innerWidth<=700?'open':'mini');
$('homeBtn').onclick=()=>{blip(480);upView=null;camera.up.set(0,1,0);controls.enabled=true;CUR.home()};
$('labelBtn').onclick=e=>{labelsOn=!labelsOn;e.currentTarget.setAttribute('aria-pressed',labelsOn)};
function syncPlay(){$('playBtn').setAttribute('aria-pressed',playing);$('pp').setAttribute('d',playing?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5l11 7-11 7z')}
const setPlay=p=>{playing=p;syncPlay()};
$('playBtn').onclick=()=>{setPlay(!playing);blip(500)};
$('voiceBtn').onclick=e=>{voiceOn=!voiceOn;e.currentTarget.setAttribute('aria-pressed',voiceOn);if(!voiceOn)try{speechSynthesis.cancel()}catch(x){}};
$('langBtn').onclick=()=>{lang=lang==='bn'?'en':'bn';try{localStorage.setItem('mse-sky-lang',lang)}catch(e){}applyLang();openLesson(LI);if($('ov').style.display==='grid')closeCard()};
function applyLang(){infoRerender&&infoRerender();try{dispatchEvent(new Event('mse-lang'))}catch(e){}document.documentElement.lang=lang;$('langBtn').textContent=lang==='bn'?'EN':'বাং';if(APP.onLang)APP.onLang()}
$('rng').addEventListener('input',e=>{if(CUR.slider&&CUR.slider.input)CUR.slider.input(e.target.value/1000)});
function openCard(html){$('card').innerHTML=html;$('ov').style.display='grid';$('card').querySelector('button')?.focus()}
function closeCard(){stopRecite();$('ov').style.display='none'}
function showAyah(){const a=CUR.ayah;blip(760,.25);const ref=a.ref.map(([s,v])=>`${bnNum(s)}:${bnNum(v)}`).join(', ');
 openCard(`<h2>${lang==='bn'?'কুরআন থেকে':'From the Quran'}</h2><span class="ref">${T(a.sn)} ${ref}</span><div class="ar">${a.ar}</div><button class="qari" id="cQari"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span id="cQariT"></span></button><div class="tr">${lang==='bn'?a.bn:a.en}</div>${lang==='bn'?`<div class="tr en">${a.en}</div>`:''}<div class="think">${T(a.think)}</div><div class="src">${lang==='bn'?'বাংলা অনুবাদ: মুহিউদ্দীন খান • English: Saheeh International':'Bangla: Muhiuddin Khan • English: Saheeh International'}</div><div id="cardBtns"><button class="cb" id="cBack">‹ ${lang==='bn'?'ফিরে যাই':'Back'}</button><button class="cb ic" id="cSay" aria-label="Listen"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/></svg></button><button class="cb go" id="cNext">${lang==='bn'?'খেলা শুরু ›':'Quiz time ›'}</button></div>`);
 const qT=st=>{const e=$('cQariT');if(e)e.textContent=st==='on'?(lang==='bn'?'তিলাওয়াত চলছে — থামাও':'Reciting — tap to stop'):st==='err'?(lang==='bn'?'তিলাওয়াত শুনতে ইন্টারনেট লাগবে':'Recitation needs internet'):(lang==='bn'?'তিলাওয়াত শুনি — ':'Listen — ')+T(QARI)};
 let qOn=false;const qPlay=()=>{if(qOn){stopRecite();qOn=false;qT();return}speechSynthesis.cancel();qOn=true;qT('on');recite(a.ref,(p,err)=>{if(p)return;qOn=false;qT(err?'err':'');if(!err)say((lang==='bn'?a.bn:a.en)+'. '+T(a.think))})};
 qT();$('cQari').onclick=qPlay;if(voiceOn)qPlay();else say((lang==='bn'?a.bn:a.en)+'. '+T(a.think));
 $('cBack').onclick=closeCard;$('cSay').onclick=()=>{stopRecite();say(lang==='bn'?a.bn:a.en)};$('cNext').onclick=()=>{stopRecite();showQuiz(0,0)}}
function showQuiz(qi,score){const Q=CUR.quiz[qi];
 const opts=Q.o.map(([ic,lab,ok])=>`<button class="opt" data-ok="${ok?1:0}">${icon(ic)}<span>${typeof lab==='number'?'':T(lab)}</span></button>`).join('');
 openCard(`<h2>${T(Q.q)}</h2><div class="sm" style="opacity:.6">${lang==='bn'?'প্রশ্ন':'Question'} ${bnNum(qi+1)}/${bnNum(CUR.quiz.length)}</div><div class="opts">${opts}</div>`);say(T(Q.q));
 let tries=0;$('card').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.dataset.ok==='1'){b.classList.add('ok');blip(880,.25);say(lang==='bn'?'শাবাশ! ঠিক হয়েছে!':'Well done! That is right!');const sc=score+(tries===0?1:0);setTimeout(()=>qi+1<CUR.quiz.length?showQuiz(qi+1,sc):showDone(sc),1100)}else{tries++;b.classList.add('no');blip(220,.2,'triangle');say(lang==='bn'?'আবার চেষ্টা করো!':'Try again!');setTimeout(()=>b.classList.remove('no'),500)}})}
function showDone(sc){done[CUR.id]=1;saveDone();renderRail();const nx=(LI+1)%LESSONS.length;
 openCard(`<div class="bigstar">${'★'.repeat(sc+1)}</div><h2>${lang==='bn'?'মাশাআল্লাহ! তুমি পেরেছ!':'MashaAllah! You did it!'}</h2><p class="tr">${lang==='bn'?'তুমি একটি নতুন তারা পেলে।':'You earned a new star.'}</p><div id="cardBtns"><button class="cb" id="cAgain">${lang==='bn'?'আবার খেলি':'Play again'}</button><button class="cb go" id="cNx">${T(LESSONS[nx].t)} ›</button></div>`);
 say(lang==='bn'?'মাশাআল্লাহ! তুমি পেরেছ!':'MashaAllah! You did it!');blip(660,.15);setTimeout(()=>blip(880,.2),160);setTimeout(()=>blip(1100,.3),330);
 $('cAgain').onclick=()=>{closeCard();openLesson(LI)};$('cNx').onclick=()=>{closeCard();openLesson(nx)}}
$('ov').addEventListener('click',e=>{if(e.target.id==='ov')closeCard()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeCard();if($('ov').style.display==='grid')return;if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')$('nextBtn').click();if(e.key==='ArrowLeft'&&SI>0)$('backBtn').click()});

/* pointer */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null,dragging=false;
function setNdc(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera)}
function pickIn(list){const h=ray.intersectObjects(list,true);if(!h.length)return null;let o=h[0].object;while(o&&!o.userData.pick)o=o.parent;return o?{obj:o,hit:h[0]}:null}
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};setNdc(e);if(CUR.onDown&&CUR.onDown(ray)){dragging=true;controls.enabled=false;try{canvas.setPointerCapture(e.pointerId)}catch(x){}}});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;setNdc(e);CUR.onMove&&CUR.onMove(ray)});
addEventListener('pointerup',e=>{if(dragging){dragging=false;controls.enabled=true;CUR.onUp&&CUR.onUp();down=null;return}if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>8||e.target!==canvas)return;setNdc(e);if(CUR.infoTap){const k=CUR.infoTap(ray);if(k&&showInfo&&showInfo(k))return}CUR.onTap&&CUR.onTap(ray)});

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);bloom.resolution.set(w/2,h/2);camera.aspect=w/h;camera.fov=(w<h?62:45)+fovAdd;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
const clock=new THREE.Clock();let el=0;let insetK=0;
function frame(){const dt=Math.min(clock.getDelta(),.05);el+=dt;for(const m of twinklers)m.uniforms.t.value=el;
 if(CUR.update)CUR.update(dt,el);
 if(CUR.inset&&(insetK+=dt)>.08){insetK=0;const c=$('insetC');const r=CUR.inset.draw(c.getContext('2d'),c.width,c.height)||{};$('insetBig').textContent=T(r.big);$('insetSm').textContent=T(r.sm)}
 if(CUR.slider&&CUR.slider.value&&document.activeElement!==$('rng'))$('rng').value=Math.round(CUR.slider.value()*1000);
 stepCam(dt);if(!fly&&!CUR.noControls)controls.update();if(upView){camera.up.lerp(upView,.08).normalize();camera.lookAt(controls.target)}else if(fly||CUR.noControls)camera.lookAt(controls.target);
 composer.render();updateLabels();requestAnimationFrame(frame)}
function boot(app){APP=app;LESSONS=app.lessons;LESSONS.forEach(l=>{if(!l.g.parent)scene.add(l.g)});applyLang();resize();
 let start=0;try{const h=location.hash.slice(1);const k=LESSONS.findIndex(l=>l.id===h);if(k>=0)start=k}catch(e){}
 camera.position.set(0,40,70);controls.target.set(0,0,0);openLesson(start);
 requestAnimationFrame(()=>{frame();setTimeout(()=>{$('load').style.display='none'},300)});
 window.__k3={LESSONS,openLesson,goStep,showAyah,showQuiz,get CUR(){return CUR},app};}

initInfo(()=>lang);
installCamCtl(THREE,controls,camera);
export {$,TAU,lerp,clamp,ease,KEY,lang,voiceOn,labelsOn,playing,T,bnD,bnNum,canvas,renderer,lowEnd,scene,camera,controls,composer,bloom,mkGrad,grad,gradN,toon,outlineMat,outline,M,ctex,rnd,blobs,skyMat,sky,starField,pointsMat,twinklers,stars,glowSprite,sunTex,makeSun,atmo,imgTex,ll,standOn,kid,mosque,palm,tree,cloud,boat,textSprite,hemi,dir,pt,labelsEl,labels,addLabel,_v,_c,updateLabels,fly,upView,flyTo,stepCam,portrait,V,ac,blip,noise,thud,splash,whoosh,voices,loadV,say,svg,IC,icon,APP,LESSONS,LI,SI,CUR,done,saveDone,renderRail,setCap,hint,tray,renderCap,goStep,setSlider,env,fovAdd,openLesson,syncPlay,setPlay,applyLang,openCard,closeCard,showAyah,showQuiz,showDone,ray,ndc,down,dragging,setNdc,pickIn,resize,clock,el,insetK,frame,boot};
