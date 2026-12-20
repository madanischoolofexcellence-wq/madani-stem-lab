import * as THREE from 'three';
import {$,TAU,lerp,ease,lang,playing,T,bnD,bloom,outline,M,rnd,sky,stars,mosque,palm,cloud,hemi,dir,renderer,flyTo,portrait,V,blip,splash,svg,icon,done,setCap,env,down,boot} from '../engine/engine.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import '../engine/info-data';
/* ===== Madani Little Coders 3D — guide Little Madanian with code blocks ===== */
const B=(bn,en)=>({bn,en});
const DAYC={hemi:.95,hemiCol:0xf4f1e8,hemiGround:0x9aa88a,dir:{pos:V(9,18,11),i:2.1},top:'#9fcfe8',bot:'#f1f6f2',glow:0,stars:false,bloom:.08,minD:8,maxD:46,maxP:1.5};
/* soft, realistic look: standard (PBR) materials, rounded tiles, real shadows */
const PBR=(color,r=.85,extra={})=>new THREE.MeshStandardMaterial({color,roughness:r,metalness:0,...extra});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if(dir){dir.castShadow=true;dir.shadow.mapSize.set(1024,1024);const sc=dir.shadow.camera;sc.left=-16;sc.right=16;sc.top=16;sc.bottom=-16;sc.near=1;sc.far=60;dir.shadow.bias=-.0008;dir.shadow.normalBias=.02;dir.shadow.radius=4}
const sm=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};
/* ---- UI ---- */
const cst=document.createElement('style');cst.textContent=`
#cbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--capH,80px) + 16px);width:min(760px,calc(100vw - 16px));z-index:6;display:none;flex-direction:column;gap:7px}
#cprog{display:flex;align-items:center;gap:5px;min-height:62px;background:#fbf8f1f2;border-radius:20px;padding:6px 8px;box-shadow:0 5px 0 #0005;overflow-x:auto;scrollbar-width:none}
#cprog::-webkit-scrollbar{display:none}
#cprog .ph{color:#8a7f9a;font-weight:700;font-size:15px;padding:0 8px}
#cpal{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}#cpal::-webkit-scrollbar{display:none}
.cb3{flex:none;display:flex;align-items:center;gap:4px;border:0;border-radius:14px;padding:5px 9px 3px 5px;font:800 15px 'Baloo Da 2',sans-serif;color:#fff;box-shadow:0 4px 0 #0004;cursor:pointer;min-height:46px}
.cb3 svg{width:32px;height:32px;flex:none}
.cb3.mv{background:#4a8fc4}.cb3.tn{background:#8a7cc4}.cb3.jp{background:#d99a52}.cb3.pk{background:#4a9e78}.cb3.lp{background:#c97088}.cb3.le{background:#a26478}
.cb3{transition:transform .18s ease,box-shadow .18s ease}.cb3:active{transform:translateY(2px);box-shadow:0 2px 0 #0004}.cb3.on{outline:4px solid #f3d27a;transform:translateY(-3px)}
.cb3.in{margin-left:10px}
#cprog .cb3{min-height:48px;padding:3px 7px 1px 3px}#cprog .cb3 span{display:none}
.cgo{flex:none;border:0;border-radius:999px;font:800 17px 'Baloo Da 2',sans-serif;min-height:46px;padding:4px 16px 2px;cursor:pointer;box-shadow:0 4px 0 #0005}
.cgo.run{background:#f3d27a;color:#2a2a3a}.cgo.rst{background:#1d1a4acc;color:#fff;border:2px solid #fff4}.cgo.clr{background:#fff;color:#1d1a4a}
#cinfo{position:fixed;top:112px;left:50%;transform:translateX(-50%);background:#1d1a4acc;color:#fff;border-radius:999px;padding:4px 14px 2px;font-weight:800;z-index:5;display:none;white-space:nowrap}
@media(max-width:700px){#tools{top:112px!important;bottom:auto!important;transform:none!important}#cbar{bottom:calc(var(--capH,80px) + 10px)}.cb3{min-height:42px;font-size:13.5px;padding:4px 7px 2px 4px}.cb3 svg{width:28px;height:28px}#cprog{min-height:56px}#cinfo{top:108px;bottom:auto;font-size:13px;padding:3px 12px 1px}.cgo{min-height:42px;padding:3px 12px 1px;font-size:15px}}`;
document.head.appendChild(cst);
const cbar=document.createElement('div');cbar.id='cbar';cbar.innerHTML='<div id="cprog"></div><div id="cpal"></div>';document.body.appendChild(cbar);
const cinfo=document.createElement('div');cinfo.id='cinfo';document.body.appendChild(cinfo);
const BI={F:'<svg viewBox="0 0 40 40"><path d="M8 20h18M20 11l9 9-9 9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 L:'<svg viewBox="0 0 40 40"><path d="M28 30V18a6 6 0 0 0-6-6H11M17 5l-7 7 7 7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 R:'<svg viewBox="0 0 40 40"><path d="M12 30V18a6 6 0 0 1 6-6h11M23 5l7 7-7 7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 J:'<svg viewBox="0 0 40 40"><path d="M6 30q14-26 28 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M28 24l6 6 2-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 P:'<svg viewBox="0 0 40 40"><path d="M20 6c6 0 9 6 9 13s-4 15-9 15-9-8-9-15 3-13 9-13z" fill="#7a3a1a" stroke="#fff" stroke-width="3"/><path d="M20 6c1-3 4-4 6-3" stroke="#fff" stroke-width="3" fill="none"/></svg>',
 S:'<svg viewBox="0 0 40 40"><path d="M30 14a11 11 0 1 0 2 9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M33 6v9h-9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 E:'<svg viewBox="0 0 40 40"><path d="M10 12v16h20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const BN={F:B('সামনে যাও','Forward'),L:B('বামে ঘোরো','Turn left'),R:B('ডানে ঘোরো','Turn right'),J:B('লাফ দাও','Jump'),P:B('খেজুর তোলো','Pick up'),S:B('বারবার','Repeat'),E:B('শেষ','End')};
const CLS={F:'mv',L:'tn',R:'tn',J:'jp',P:'pk',S:'lp',E:'le'};
let prog=[],running=false,runIx=-1,lv=null,palette='FLR',loopN=3;
function blockEl(b,i,inProg,depth){const e=document.createElement('button');e.className='cb3 '+CLS[b.k]+(depth&&inProg?' in':'');e.innerHTML=BI[b.k]+'<span>'+T(BN[b.k])+(b.k==='S'?' ×'+(b.n||loopN):'')+'</span>'+(b.k==='S'&&inProg?'<b style="font-size:16px">×'+b.n+'</b>':'');e.setAttribute('aria-label',T(BN[b.k])+(b.k==='S'?' '+(b.n||loopN):''));return e}
function renderProg(){const p=$('cprog');p.innerHTML='';if(!prog.length){p.innerHTML='<span class="ph">'+T(B('নিচের ব্লকে চাপ দিয়ে কোড বানাও →','Tap the blocks below to build your code →'))+'</span>'}let d=0;prog.forEach((b,i)=>{if(b.k==='E')d=Math.max(0,d-1);const e=blockEl(b,i,true,d);if(i===runIx)e.classList.add('on');e.onclick=()=>{if(running)return;if(b.k==='S'){b.n=b.n>=9?2:b.n+1;blip(700);renderProg();return}prog.splice(i,1);blip(380);renderProg()};p.appendChild(e);if(b.k==='S')d++});
 const lim=lv&&lv.max;cinfo.style.display=lv?'block':'none';if(lv)cinfo.textContent=T(B(`ব্লক: ${bnD(prog.length)}`+(lim?` / সর্বোচ্চ ${bnD(lim)}`:'')+`  •  খেজুর: ${bnD(got)}/${bnD(need)}`,`Blocks: ${prog.length}`+(lim?` / max ${lim}`:'')+`  •  Dates: ${got}/${need}`));p.scrollLeft=p.scrollWidth}
function renderPal(){const p=$('cpal');p.innerHTML='';[...palette].forEach(k=>{const e=blockEl({k,n:loopN},0,false,0);e.onclick=()=>{if(running)return;if(lv&&lv.max&&prog.length>=lv.max){blip(200,.2,'triangle');setCap(B('এই ধাঁধায় এর বেশি ব্লক রাখা যাবে না — "বারবার" ব্লক দিয়ে ছোট করো!','No more blocks allowed here — use the "Repeat" block to make it shorter!'),true);return}prog.push({k,n:k==='S'?loopN:0});blip(620);renderProg()};p.appendChild(e)});
 const go=document.createElement('button');go.className='cgo run';go.textContent=T(B('▶ চালাও','▶ Run'));go.onclick=()=>run();const rs=document.createElement('button');rs.className='cgo rst';rs.textContent=T(B('↺ আবার','↺ Reset'));rs.onclick=()=>{stopRun();resetLevel()};const cl=document.createElement('button');cl.className='cgo clr';cl.textContent=T(B('মুছে ফেলো','Clear'));cl.onclick=()=>{if(running)return;prog=[];renderProg()};p.append(go,rs,cl)}
/* ---- world ---- */
const GW=new THREE.Group();
const seaGeo=new THREE.PlaneGeometry(130,130,80,80).rotateX(-Math.PI/2);const sea=new THREE.Mesh(seaGeo,new THREE.MeshStandardMaterial({color:0x6fb7d4,roughness:.22,metalness:.05,transparent:true,opacity:.94}));sea.position.y=-.35;sea.receiveShadow=true;GW.add(sea);const seaY=Float32Array.from(seaGeo.attributes.position.array);
const waves=[];for(let i=0;i<26;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(.6+rnd()*.6,.05,6,24,Math.PI),new THREE.MeshBasicMaterial({color:0xeaf6fa,transparent:true,opacity:.5}));w.rotation.x=-Math.PI/2;const a=rnd()*TAU,r=12+rnd()*20;w.position.set(Math.cos(a)*r,-.3,Math.sin(a)*r);w.userData.ph=rnd()*TAU;GW.add(w);waves.push(w)}
for(let i=0;i<5;i++){const c=cloud(1.3+rnd()*.5);c.position.set(-20+i*10,9+rnd()*3,-16-rnd()*8);GW.add(c)}
const board=new THREE.Group();GW.add(board);
const TS=2;let grid=[],W=0,H=0,dates=[],goal=null,got=0,need=0;
// Little Madanian — a faceless child in a white kurta and tupi, with a backpack so you can tell which way they face
const bindu=new THREE.Group();const limbs={};{const skin=PBR(0xe8bd96,.7),kurta=PBR(0xf4f2ec,.9),pants=PBR(0x6f8fa8,.85),shoe=PBR(0x5a4a3a,.6),bag=PBR(0x5f9f7a,.8),cap=PBR(0xffffff,.95);
 const fig=new THREE.Group();fig.scale.setScalar(.62);bindu.add(fig);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.62,8,20),kurta);torso.position.y=1.18;fig.add(torso);
 const hem=new THREE.Mesh(new THREE.CylinderGeometry(.36,.42,.5,24),kurta);hem.position.y=.86;fig.add(hem);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.3,32,24),skin);head.position.y=1.92;fig.add(head);
 const tupi=new THREE.Mesh(new THREE.SphereGeometry(.31,32,12,0,TAU,0,Math.PI*.42),cap);tupi.position.y=1.95;fig.add(tupi);
 const pack=new THREE.Mesh(new RoundedBoxGeometry(.26,.5,.44,3,.08),bag);pack.position.set(-.36,1.22,0);fig.add(pack);
 const legG=s=>{const g=new THREE.Group();g.position.set(0,.66,s*.15);const l=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.4,4,10),pants);l.position.y=-.3;g.add(l);const f=new THREE.Mesh(new RoundedBoxGeometry(.3,.12,.16,2,.05),shoe);f.position.set(.07,-.6,0);g.add(f);fig.add(g);return g};
 const armG=s=>{const g=new THREE.Group();g.position.set(0,1.5,s*.4);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,4,10),kurta);a.position.y=-.27;g.add(a);const h=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),skin);h.position.y=-.55;g.add(h);fig.add(g);return g};
 limbs.lL=legG(-1);limbs.lR=legG(1);limbs.aL=armG(-1);limbs.aR=armG(1);limbs.fig=fig;sm(bindu)}
// a soft arrow on the ground shows the way Little Madanian is facing
const faceArrow=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(.55,0),new THREE.Vector2(.25,.22),new THREE.Vector2(.25,-.22)])).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,depthWrite:false}));faceArrow.position.y=.02;bindu.add(faceArrow);
function stride(k,amp=.6){const a=Math.sin(k*Math.PI*2)*amp;limbs.lL.rotation.z=a;limbs.lR.rotation.z=-a;limbs.aL.rotation.z=-a*.8;limbs.aR.rotation.z=a*.8}
const shadowB=new THREE.Mesh(new THREE.CircleGeometry(.45,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2a3a3a,transparent:true,opacity:.12,depthWrite:false}));GW.add(shadowB);
bindu.scale.setScalar(1.25);GW.add(bindu);
const bState={c:0,r:0,d:0,h:0};
const sparks=[];function burst(p,col=0xffc531,n=18){for(let i=0;i<n;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshBasicMaterial({color:col}));s.position.copy(p);s.userData={v:V((rnd()-.5)*4,2+rnd()*3,(rnd()-.5)*4),l:1};GW.add(s);sparks.push(s)}}
function confetti(){const p=bindu.position.clone().add(V(0,1.5,0));[0xffc531,0xff6b5b,0x54b8ff,0x1fae6a,0xb48aff].forEach(c=>burst(p,c,14))}
function tileH(c,r){const ch=grid[r]?.[c];if(!ch||ch==='.')return null;return 'hE'.includes(ch)?1:0}
function wpos(c,r,h){return V((c-(W-1)/2)*TS,h*.8,(r-(H-1)/2)*TS)}
function buildBoard(L){board.clear();grid=L.map;H=grid.length;W=Math.max(...grid.map(r=>r.length));dates=[];goal=null;got=0;need=0;
 const grass=[0x9cc97c,0x91bf72],dirt=0xc9a27a;
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){const ch=grid[r][c]||'.';if(ch==='.')continue;const h=tileH(c,r);const p=wpos(c,r,h);
  const col=new THREE.Mesh(new RoundedBoxGeometry(TS*.94,.6+h*.8,TS*.94,3,.08),PBR(dirt,.95));col.castShadow=col.receiveShadow=true;col.position.set(p.x,(h*.8-.6)/2+.0,p.z);board.add(col);
  const top=new THREE.Mesh(new RoundedBoxGeometry(TS*.96,.2,TS*.96,3,.07),PBR(grass[(r+c)%2],.9));top.receiveShadow=true;top.position.set(p.x,h*.8+.05,p.z);board.add(top);
  if(ch==='D'||ch==='E'){const d=new THREE.Group();const fr=new THREE.Mesh(new THREE.SphereGeometry(.22,24,16),PBR(0x6a3418,.35));fr.castShadow=true;fr.scale.y=1.5;d.add(fr);const st=M(new THREE.CylinderGeometry(.03,.03,.2,6),0x3a6a2a,0);st.position.y=.36;d.add(st);d.position.set(p.x,h*.8+.75,p.z);d.userData={c,r,got:false};board.add(d);dates.push(d);need++}
  if(ch==='F'){const g=new THREE.Group();const m=sm(mosque(.32));g.add(m);const ring=new THREE.Mesh(new THREE.TorusGeometry(.9,.07,8,40),new THREE.MeshBasicMaterial({color:0xf3d27a}));ring.rotation.x=-Math.PI/2;ring.position.y=.2;g.add(ring);g.position.set(p.x,h*.8+.14,p.z);board.add(g);goal={c,r,g,ring}}
  if(ch==='g'&&rnd()<.25&&!(c===L.s[0]&&r===L.s[1])){}}
 // decoration around the island
 for(let i=0;i<10;i++){const a=i/10*TAU+rnd()*.3,R=Math.max(W,H)*TS*.5+3+rnd()*3;const isl=new THREE.Mesh(new THREE.CylinderGeometry(.7+rnd()*.6,1+rnd()*.6,.5,24),PBR(0xeedcb0,.95));isl.receiveShadow=true;isl.position.set(Math.cos(a)*R,-.2,Math.sin(a)*R);board.add(isl);if(rnd()<.7){const pm=sm(palm(.5+rnd()*.3));pm.position.set(isl.position.x,.05,isl.position.z);board.add(pm)}}}
function placeBindu(){const p=wpos(bState.c,bState.r,bState.h);bindu.position.set(p.x,p.y+.14,p.z);bindu.rotation.set(0,-bState.d*Math.PI/2,0);bindu.scale.setScalar(1.25);bindu.visible=true}
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
function resetLevel(){if(!lv)return;buildBoard(lv);bState.c=lv.s[0];bState.r=lv.s[1];bState.d=lv.s[2];bState.h=tileH(bState.c,bState.r)||0;placeBindu();runIx=-1;renderProg()}
/* ---- animation queue ---- */
let anim=null;const SPEED={v:1};
function tween(dur,fn){return new Promise(res=>{anim={t:0,dur:dur/SPEED.v,fn,res}})}
function stopRun(){running=false;anim=null;runIx=-1}
async function moveTo(c,r,h,jump){const a=bindu.position.clone(),b=wpos(c,r,h).add(V(0,.14,0));await tween(jump?.7:.55,k=>{const e=k*k*(3-2*k);bindu.position.lerpVectors(a,b,e);bindu.position.y+=jump?Math.sin(k*Math.PI)*1.4:Math.abs(Math.sin(k*Math.PI*2))*.08;if(jump){const c=Math.sin(k*Math.PI);limbs.lL.rotation.z=limbs.lR.rotation.z=-c*.5;limbs.aL.rotation.z=limbs.aR.rotation.z=c*1.2}else stride(k)});stride(0,0);blip(jump?520:440,.06)}
async function bump(){const a=bindu.position.clone(),[dx,dz]=DIRS[bState.d];await tween(.35,k=>{bindu.position.set(a.x+dx*Math.sin(k*Math.PI)*.35,a.y,a.z+dz*Math.sin(k*Math.PI)*.35)});blip(180,.18,'square',.05)}
async function fall(c,r){const a=bindu.position.clone(),b=wpos(c,r,0);b.y=-.3;await tween(.45,k=>{bindu.position.lerpVectors(a,b,k);bindu.position.y+=Math.sin(k*Math.PI)*.6});splash();await tween(.6,k=>{bindu.position.y=-.3-k*1.4;bindu.rotation.z=k*.6})}
async function turn(dd){const a=bindu.rotation.y,b=a-dd*Math.PI/2;bState.d=(bState.d+dd+4)%4;await tween(.38,k=>{bindu.rotation.y=lerp(a,b,ease(k));stride(k*.5,.25)});stride(0,0);blip(560,.05)}
function flat(p){const out=[];const st=[];for(const b of p){if(b.k==='S'){st.push({n:b.n,body:[]});continue}if(b.k==='E'){if(st.length){const L=st.pop();const rep=[];for(let i=0;i<L.n;i++)rep.push(...L.body);(st.length?st[st.length-1].body:out).push(...rep)}continue}const ref={k:b.k,ix:p.indexOf(b)};(st.length?st[st.length-1].body:out).push(ref)}while(st.length){const L=st.pop();const rep=[];for(let i=0;i<L.n;i++)rep.push(...L.body);(st.length?st[st.length-1].body:out).push(...rep)}return out}
async function run(){if(running||!prog.length)return;resetLevel();running=true;const steps=flat(prog);setCap(B('Little Madanian তোমার কোড মেনে চলছে…','Little Madanian is following your code…'));
 for(const s of steps){if(!running)return;runIx=s.ix;renderProg();
  if(s.k==='L')await turn(-1);else if(s.k==='R')await turn(1);
  else if(s.k==='P'){const d=dates.find(d=>d.userData.c===bState.c&&d.userData.r===bState.r&&!d.userData.got);if(d){d.userData.got=true;got++;blip(880,.12);const p0=d.position.clone();burst(p0);await tween(.4,k=>{d.position.y=p0.y+k*1.2;d.scale.setScalar(1-k)});d.visible=false;renderProg()}else{await bump();return fail(B('এখানে কোনো খেজুর নেই!','There is no date here!'))}}
  else{const [dx,dz]=DIRS[bState.d];const nc=bState.c+dx,nr=bState.r+dz,th=tileH(nc,nr);
   if(th===null){await fall(nc,nr);return fail(B('ঝপাৎ! Little Madanian পানিতে পড়ে গেল। আবার চেষ্টা করো!','Splash! Little Madanian fell in the water. Try again!'))}
   if(s.k==='F'&&th!==bState.h){await bump();return fail(th>bState.h?B('উঁচু ধাপ! এখানে "লাফ দাও" লাগবে।','A high step! You need "Jump" here.'):B('নিচু ধাপ — এখানে "লাফ দাও" ব্যবহার করো।','A step down — use "Jump" here.'))}
   if(s.k==='J'&&th===bState.h){await moveTo(nc,nr,th,true)}else await moveTo(nc,nr,th,s.k==='J');bState.c=nc;bState.r=nr;bState.h=th}
  await tween(.08,()=>{})}
 runIx=-1;running=false;renderProg();
 const atGoal=goal&&bState.c===goal.c&&bState.r===goal.r;
 if(lv.free){if(need&&got===need){confetti();setCap(B('দারুণ! সব খেজুর তোলা হয়েছে! আরও কোড লিখে দেখো।','Great! You collected every date! Try writing more code.'),true)}else setCap(B(`খেজুর: ${bnD(got)}/${bnD(need)} — আরও কোড লেখো!`,`Dates: ${got}/${need} — write more code!`))}else if(atGoal&&got===need){win()}else{fail(atGoal?B('মসজিদে পৌঁছেছ, কিন্তু সব খেজুর তোলা হয়নি!','You reached the mosque, but some dates are left!'):B('প্রায় হয়েছে! Little Madanian এখনো মসজিদে পৌঁছায়নি।','Nearly! Little Madanian has not reached the mosque yet.'))}}
function fail(msg){running=false;runIx=-1;renderProg();setCap(msg,true);blip(250,.25,'triangle')}
function win(){confetti();blip(660,.12);setTimeout(()=>blip(880,.12),130);setTimeout(()=>blip(1100,.25),260);
 const n=prog.length,stars=n<=lv.best?3:n<=lv.best+2?2:1;try{const k='mse-code-'+lv.id;const old=+localStorage.getItem(k)||0;if(stars>old)localStorage.setItem(k,stars)}catch(e){}
 setCap(B(`মাশাআল্লাহ! ধাঁধা শেষ — ${'⭐'.repeat(stars)} ${stars<3?`(${bnD(lv.best)}টা ব্লকে করা যায়!)`:''} "পরের" চাপো।`,`MashaAllah! Puzzle solved — ${'⭐'.repeat(stars)} ${stars<3?`(it can be done in ${lv.best} blocks!)`:''} Press "Next".`),true)}
/* ---- levels ---- */
const LV={
 a1:{id:'a1',map:['SggF'],s:[0,0,0],best:3,pal:'F',t:B('Little Madanian-কে মসজিদে নিয়ে যাও! "সামনে যাও" ব্লকে তিনবার চাপো, তারপর "চালাও"।','Take Little Madanian to the mosque! Tap "Forward" three times, then "Run".')},
 a2:{id:'a2',map:['SgDgF'],s:[0,0,0],best:5,pal:'FP',t:B('পথে একটা খেজুর আছে। খেজুরের ওপর গিয়ে "খেজুর তোলো" দাও, তারপর মসজিদে যাও।','There is a date on the way. Stand on it, use "Pick up", then go to the mosque.')},
 a3:{id:'a3',map:['Sgg.','..g.','..F.'],s:[0,0,0],best:5,pal:'FLR',t:B('পথ বাঁক নিয়েছে! কোন দিকে ঘুরবে? Little Madanian-এর মুখ যেদিকে, সেদিক থেকে ভাবো।','The path turns! Which way? Think from the way Little Madanian is facing.')},
 b1:{id:'b1',map:['Sg..','.gg.','..gF'],s:[0,0,0],best:9,pal:'FLR',t:B('আঁকাবাঁকা সিঁড়ি পথ! ডানে-বামে মিলিয়ে ঘোরো।','A zig-zag staircase path! Mix right and left turns.')},
 b2:{id:'b2',map:['SgDg','...g','..Fg'],s:[0,0,0],best:9,pal:'FLRP',t:B('খেজুর তোলো, তারপর ঘুরে ঘুরে মসজিদে যাও।','Pick the date, then turn your way to the mosque.')},
 b3:{id:'b3',map:['.gF','.g.','Sg.'],s:[0,2,0],best:6,pal:'FLR',t:B('এবার Little Madanian নিচ থেকে শুরু করছে। ওপরে যেতে কোন দিকে ঘুরবে?','Now Little Madanian starts at the bottom. Which way to turn to go up?')},
 c1:{id:'c1',map:['SghgF'],s:[0,0,0],best:4,pal:'FJ',t:B('উঁচু ধাপ! ধাপে উঠতে আর নামতে "লাফ দাও" ব্লক লাগে।','A high step! Use "Jump" to go up and down a step.')},
 c2:{id:'c2',map:['SghE','...F'],s:[0,0,0],best:6,pal:'FLRJP',t:B('খেজুরটা টিলার ওপরে! লাফিয়ে ওঠো, খেজুর তোলো, তারপর লাফিয়ে নামো মসজিদে।','The date is on top of the hill! Jump up, pick it, then jump down to the mosque.')},
 c3:{id:'c3',map:['Sghhg','....g','Fggg.'],s:[0,0,0],best:12,pal:'FLRJ',t:B('টিলা পেরিয়ে লম্বা পথ। কোথায় লাফ, কোথায় হাঁটা — ভেবে দেখো!','A long path over hills. Where to jump, where to walk — think it through!')},
 d1:{id:'d1',map:['SggggggF'],s:[0,0,0],best:3,max:3,pal:'FSE',t:B('মাত্র ৩টা ব্লক! "বারবার" ব্লক দিয়ে "সামনে যাও" ৭ বার করাও। "বারবার" ব্লকে চাপলে সংখ্যা বদলায়।','Only 3 blocks! Use "Repeat" to do "Forward" 7 times. Tap the Repeat block to change its number.')},
 d2:{id:'d2',map:['SDDDDF'],s:[0,0,0],best:5,max:6,pal:'FPSE',t:B('প্রতিটা ঘরে খেজুর! "সামনে যাও + খেজুর তোলো" ৪ বার করো, তারপর আরেক পা।','A date on every square! Repeat "Forward + Pick up" 4 times, then one more step.')},
 d3:{id:'d3',map:['Sg...','.gg..','..gg.','...gF'],s:[0,0,0],best:7,max:8,pal:'FLRSE',t:B('সিঁড়ির একই নকশা বারবার! নকশাটা খুঁজে "বারবার" দিয়ে ছোট কোড লেখো।','The same staircase pattern again and again! Find the pattern and write short code with "Repeat".')},
 f1:{id:'f1',map:['gggggg','gDggDg','gghhgg','gDhEgg','ggggDg','Sggggg'],s:[0,5,3],best:99,pal:'FLRJPSE',free:true,t:B('নিজের মতো খেলো! খেজুর সংগ্রহ করো, টিলায় চড়ো — যা খুশি কোড লেখো।','Free play! Collect dates, climb hills — write any code you like.')}};
LV.c3.map=['Sghhg','....g','Fgggg'];
function loadLevel(L){stopRun();lv=L;palette=L.pal;prog=[];resetLevel();renderPal();renderProg();cbar.style.display='flex';flyTo(camFor(),V(0,0,0))}
function camFor(){const S=Math.max(W,H)*TS;return portrait()?V(S*.2,S*1.45+7,S*1.1+9):V(S*.28,S*.5+5.5,S*.62+6.5)}
const lvStep=(L,extra={})=>({t:L.t,go:()=>loadLevel(L),...extra});
const mk=(id,icon,title,ids,ayah,quiz,intro)=>({id,g:GW,icon,t:title,env:DAYC,noControls:false,
 home:()=>flyTo(camFor(),V(0,0,0)),enter:()=>{cbar.style.display='flex'},leave:()=>{stopRun();cbar.style.display='none';cinfo.style.display='none'},
 steps:[intro,...ids.map(i=>lvStep(LV[i]))],update:upd,ayah,quiz});
function upd(dt,t){if(anim){anim.t+=dt;const k=Math.min(1,anim.t/anim.dur);anim.fn(k);if(k>=1){const r=anim.res;anim=null;r()}}
 shadowB.position.set(bindu.position.x,Math.max(-.33,bindu.position.y>0?(tileH(bState.c,bState.r)??-1)*.8+.15:-.33),bindu.position.z);
 dates.forEach(d=>{if(!d.userData.got){d.rotation.y+=dt*1.5;d.position.y+=Math.sin(t*2+d.userData.c)*.003}});if(goal)goal.ring.scale.setScalar(1+.08*Math.sin(t*4));
 waves.forEach(w=>{w.material.opacity=.2+.25*Math.sin(t*1.2+w.userData.ph)});
 {const P=seaGeo.attributes.position.array;for(let i=0;i<P.length;i+=3){const x=seaY[i],z=seaY[i+2];P[i+1]=Math.sin(x*.35+t*1.1)*.06+Math.cos(z*.4+t*.9)*.06}seaGeo.attributes.position.needsUpdate=true;if(((t*10)|0)%3===0)seaGeo.computeVertexNormals()}
 if(!running&&!anim&&limbs.fig){limbs.fig.position.y=Math.sin(t*2.2)*.01;limbs.aL.rotation.z=Math.sin(t*1.6)*.05;limbs.aR.rotation.z=-Math.sin(t*1.6)*.05}
 for(const s of[...sparks]){const u=s.userData;u.l-=dt;u.v.y-=dt*8;s.position.addScaledVector(u.v,dt);s.rotation.x+=dt*5;if(u.l<=0){GW.remove(s);sparks.splice(sparks.indexOf(s),1)}}}
const ICN=(c,p)=>`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="12" fill="${c}"/>${p}</svg>`;
const AY1={ref:[[96,1]],sn:B('সূরা আল-আলাক','Surah Al-\'Alaq'),ar:'ٱقۡرَأۡ بِٱسۡمِ رَبِّكَ ٱلَّذِي خَلَقَ',bn:'পাঠ করুন আপনার পালনকর্তার নামে যিনি সৃষ্টি করেছেন',en:'Recite in the name of your Lord who created',think:B('শেখা শুরু করি আল্লাহর নামে। প্রতিটা কোডের শুরুতে "বিসমিল্লাহ" বলি!','We begin learning in Allah\'s name. Say "Bismillah" before you code!')};
const AY2={ref:[[94,5],[94,6]],sn:B('সূরা আশ-শারহ','Surah Ash-Sharh'),ar:'فَإِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا ۝ إِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرٗا',bn:'নিশ্চয় কষ্টের সাথে স্বস্তি রয়েছে। নিশ্চয় কষ্টের সাথে স্বস্তি রয়েছে।',en:'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.',think:B('ধাঁধা কঠিন লাগলে হাল ছেড়ো না — চেষ্টা করলে সহজ হয়ে যায়!','If a puzzle feels hard, don\'t give up — keep trying and it gets easier!')};
const AY3={ref:[[96,4],[96,5]],sn:B('সূরা আল-আলাক','Surah Al-\'Alaq'),ar:'ٱلَّذِي عَلَّمَ بِٱلۡقَلَمِ ۝ عَلَّمَ ٱلۡإِنسَٰنَ مَا لَمۡ يَعۡلَمۡ',bn:'যিনি কলমের সাহায্যে শিক্ষা দিয়েছেন, শিক্ষা দিয়েছেন মানুষকে যা সে জানত না।',en:'Who taught by the pen, taught man that which he knew not.',think:B('কোড লেখাও এক রকম লেখা। আল্লাহ আমাদের লিখতে আর নতুন জিনিস শিখতে শিখিয়েছেন।','Writing code is a kind of writing. Allah taught us to write and to learn new things.')};
const AY4={ref:[[67,3]],sn:B('সূরা আল-মুলক','Surah Al-Mulk'),ar:'ٱلَّذِي خَلَقَ سَبۡعَ سَمَٰوَٰتٖ طِبَاقٗاۖ مَّا تَرَىٰ فِي خَلۡقِ ٱلرَّحۡمَٰنِ مِن تَفَٰوُتٖۖ فَٱرۡجِعِ ٱلۡبَصَرَ هَلۡ تَرَىٰ مِن فُطُورٖ',bn:'তিনি সপ্ত আকাশ স্তরে স্তরে সৃষ্টি করেছেন। তুমি করুণাময় আল্লাহ তা’আলার সৃষ্টিতে কোন তফাত দেখতে পাবে না। আবার দৃষ্টিফেরাও; কোন ফাটল দেখতে পাও কি',en:'[And] who created seven heavens in layers. You do not see in the creation of the Most Merciful any inconsistency. So return [your] vision [to the sky]; do you see any breaks?',think:B('আল্লাহর সৃষ্টিতে সুন্দর নিয়ম আর নকশা বারবার ফিরে আসে — দিন-রাত, ঋতু, তারা। "বারবার" ব্লক আমাদের সেই নকশা খুঁজতে শেখায়।','Allah\'s creation is full of patterns that repeat — day and night, seasons, stars. The Repeat block teaches us to spot patterns.')};
const Q=(q,o)=>({q,o});
const W1=mk('w1',ICN('#2f8fe8',BI.F.replace('<svg viewBox="0 0 40 40">','<g transform="translate(4 4)">').replace('</svg>','</g>')),B('প্রথম পা — ধাপে ধাপে','First Steps — One by One'),['a1','a2','a3'],AY1,
 [Q(B('Little Madanian-কে মুখ যেদিকে সেদিকে এক ঘর নিতে কোন ব্লক?','Which block moves Little Madanian one square the way it faces?'),[[BI.F.replace('#fff','#2f8fe8').replace('#fff','#2f8fe8'),B('সামনে যাও','Forward'),1],[BI.R.replace(/#fff/g,'#9a5ae8'),B('ডানে ঘোরো','Turn right')]])],
 {t:B('আসসালামু আলাইকুম! কম্পিউটার নিজে কিছু বোঝে না — আমরা ধাপে ধাপে নির্দেশ দিই। একে বলে কোড। চলো Little Madanian-কে কোড দিয়ে চালাই!','Assalamu alaikum! A computer can\'t think for itself — we give it step-by-step instructions. That is called code. Let\'s guide Little Madanian with code!'),go:()=>{loadLevel(LV.a1)}});
const W2=mk('w2',ICN('#9a5ae8',BI.R.replace('<svg viewBox="0 0 40 40">','<g transform="translate(4 4)">').replace('</svg>','</g>')),B('ডানে-বামে ঘোরা','Turning Left and Right'),['b1','b2','b3'],AY2,
 [Q(B('Little Madanian-এর মুখ উত্তরে। "ডানে ঘোরো" দিলে কোন দিকে মুখ হবে?','Little Madanian faces north. After "Turn right", which way does it face?'),[[svg('<rect width="80" height="80" rx="18" fill="#9a5ae8"/><path d="M20 40h40M48 28l12 12-12 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>'),B('পূর্বে','East'),1],[svg('<rect width="80" height="80" rx="18" fill="#9a5ae8"/><path d="M60 40H20M32 28L20 40l12 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>'),B('পশ্চিমে','West')]])],
 {t:B('ঘোরার সময় মনে রাখো — ডান-বাম হয় Little Madanian-এর নিজের মুখের দিক থেকে, তোমার দিক থেকে নয়!','When turning, remember — right and left are from Little Madanian\'s point of view, not yours!'),go:()=>loadLevel(LV.b1)});
const W3=mk('w3',ICN('#f08a24',BI.J.replace('<svg viewBox="0 0 40 40">','<g transform="translate(4 4)">').replace('</svg>','</g>')),B('লাফিয়ে টিলায়','Jumping Hills'),['c1','c2','c3'],AY3,
 [Q(B('উঁচু ধাপে উঠতে কোন ব্লক লাগে?','Which block climbs a high step?'),[[BI.J.replace(/#fff/g,'#f08a24'),B('লাফ দাও','Jump'),1],[BI.F.replace(/#fff/g,'#2f8fe8'),B('সামনে যাও','Forward')]])],
 {t:B('দ্বীপে টিলা আছে! হেঁটে টিলায় ওঠা যায় না — লাফ দিতে হয়।','The island has hills! You can\'t walk up a hill — you have to jump.'),go:()=>loadLevel(LV.c1)});
const W4=mk('w4',ICN('#e84a6a',BI.S.replace('<svg viewBox="0 0 40 40">','<g transform="translate(4 4)">').replace('</svg>','</g>')),B('বারবার করো — লুপ','Repeat It — Loops'),['d1','d2','d3'],AY4,
 [Q(B('"সামনে যাও" ৫ বার লিখার সবচেয়ে ছোট উপায় কী?','What is the shortest way to write "Forward" 5 times?'),[[BI.S.replace(/#fff/g,'#e84a6a'),B('বারবার ×৫','Repeat ×5'),1],[BI.F.replace(/#fff/g,'#2f8fe8'),B('৫টা আলাদা ব্লক','5 separate blocks')]])],
 {t:B('একই কাজ বারবার? প্রোগ্রামাররা তখন "লুপ" ব্যবহার করে। "বারবার ×৩" দিয়ে শুরু, তারপর যে ব্লকগুলো বারবার হবে, শেষে "শেষ" ব্লক।','Doing the same thing again and again? Programmers use a "loop". Put "Repeat ×3", then the blocks to repeat, then "End".'),go:()=>loadLevel(LV.d1)});
const W5=mk('w5',ICN('#1fae6a','<path d="M14 32l8-14 6 8 4-5 6 11z" fill="#fff"/><circle cx="34" cy="15" r="4" fill="#ffc531"/>'),B('নিজের মতো খেলো','Free Play'),['f1'],AY3,
 [Q(B('কোডে ভুল হলে কী করবে?','What do you do when your code has a mistake?'),[[svg('<rect width="80" height="80" rx="18" fill="#1fae6a"/><path d="M24 42l10 10 22-24" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),B('খুঁজে ঠিক করে আবার চালাব','Find it, fix it, run again'),1],[svg('<rect width="80" height="80" rx="18" fill="#ff6b5b"/><path d="M26 26l28 28M54 26L26 54" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'),B('খেলা বন্ধ করে দেব','Stop playing')]])],
 {t:B('বড় দ্বীপ! যত খুশি খেজুর তোলো আর টিলায় চড়ো। ভুল হলে ঘাবড়াবে না — প্রোগ্রামাররা একে বলে "বাগ", খুঁজে ঠিক করাই মজা!','A big island! Collect as many dates as you like and climb the hills. Mistakes are fine — programmers call them "bugs", and fixing them is the fun part!'),go:()=>loadLevel(LV.f1)});
addEventListener('mse-lang',()=>{renderPal();renderProg()});
window.__code={set:a=>{prog=a.map(x=>typeof x==='string'?{k:x,n:0}:x);renderProg()},run:()=>run(),state:()=>({c:bState.c,r:bState.r,got,need,running,cap:document.getElementById('capT')?.textContent})};
boot({lessons:[W1,W2,W3,W4,W5]});
