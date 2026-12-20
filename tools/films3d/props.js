/* Shared props for the 3D films: outdoor field, trees, sun, clouds. */
import {THREE,PBR,TAU,rng,V,grassTex,canvasTex,shadowAll,skyDome,sunRig,envMap} from './core.js';

export function leafTex(){return canvasTex(128,256,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#3f7a2e');g.addColorStop(.5,'#62a043');g.addColorStop(1,'#3f7a2e');x.fillStyle=g;x.beginPath();x.moveTo(w/2,0);x.quadraticCurveTo(w,h*.45,w/2,h);x.quadraticCurveTo(0,h*.45,w/2,0);x.fill();x.strokeStyle='#2f5a22';x.lineWidth=3;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke()})}
export function palm(h=5,seed=1){const R=rng(seed),g=new THREE.Group();const bark=PBR(0x8a6a4a,.95);
 const n=10;let p=V(0,0,0);const lean=(R()-.5)*.25;for(let i=0;i<n;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.16-i*.006,.2-i*.006,h/n,10),bark);const q=V(Math.sin(lean)*i*h/n*.25,(i+.5)*h/n,0);s.position.copy(q);s.rotation.z=-lean*.3;g.add(s);p=q}
 const top=V(p.x,h,0);const lt=leafTex();lt.colorSpace=THREE.SRGBColorSpace;const lm=new THREE.MeshStandardMaterial({map:lt,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
 for(let i=0;i<9;i++){const geo=new THREE.PlaneGeometry(.7,2.8,1,8);const pos=geo.attributes.position;for(let k=0;k<pos.count;k++){const y=pos.getY(k)+1.4;pos.setZ(k,-y*y*.12);pos.setY(k,y)}geo.computeVertexNormals();
  const f=new THREE.Mesh(geo,lm);f.position.copy(top);f.rotation.set(-Math.PI/2+.5+R()*.3,0,0);const piv=new THREE.Group();piv.position.copy(top);f.position.set(0,0,0);piv.add(f);piv.rotation.y=i/9*TAU+R()*.3;g.add(piv)}
 return shadowAll(g)}
export function roundTree(r=1.6,h=2.4,seed=2,col=0x4f8a36){const R=rng(seed),g=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,h,10),PBR(0x6a4a32,.95));tr.position.y=h/2;g.add(tr);
 for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*(.55+R()*.35),2),PBR(new THREE.Color(col).offsetHSL((R()-.5)*.03,0,(R()-.5)*.08),.85,{flatShading:true}));m.position.set((R()-.5)*r,h+r*.5+(R()-.3)*r*.6,(R()-.5)*r);g.add(m)}return shadowAll(g)}
export function cloud(seed=3,s=1){const R=rng(seed),g=new THREE.Group();const m=PBR(0xffffff,1,{emissive:0x8a96b0,emissiveIntensity:.25});for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(1+R()*.8,16,12),m);b.position.set((i-2.5)*1.3,R()*.6,(R()-.5)*1);b.scale.y=.7;g.add(b)}g.scale.setScalar(s);return g}
export function sunDisc(size=6){const t=canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.18,'rgba(255,245,200,1)');g.addColorStop(.3,'rgba(255,220,140,.5)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});return new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,fog:false,transparent:true,blending:THREE.AdditiveBlending}))}
/** Outdoor field: grass ground, sky dome, fog, sun rig. */
export function field({top='#5aa8e8',bottom='#e2f1ff',fog=0xdcecf8,size=200}={}){const scene=new THREE.Scene();const sky=skyDome(top,bottom);scene.add(sky);scene.fog=new THREE.Fog(fog,40,160);
 const gt=grassTex();const ground=new THREE.Mesh(new THREE.PlaneGeometry(size,size).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:gt,roughness:.95}));ground.receiveShadow=true;scene.add(ground);
 const rig=sunRig(scene);scene.environment=envMap();scene.environmentIntensity=.35;return {scene,sky,ground,...rig}}
/** Water surface with gentle moving waves; call .userData.tick(t). */
export function waterPlane(w=40,d=40,seg=64,{color=0x3f8fb8,opacity=.88,amp=.05,rough=.15}={}){const geo=new THREE.PlaneGeometry(w,d,seg,seg).rotateX(-Math.PI/2);const base=Float32Array.from(geo.attributes.position.array);
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.1,transparent:opacity<1,opacity}));m.receiveShadow=true;
 m.userData.tick=t=>{const P=geo.attributes.position.array;for(let i=0;i<P.length;i+=3){const x=base[i],z=base[i+2];P[i+1]=Math.sin(x*.6+t*1.3)*amp+Math.cos(z*.5+t*1.1)*amp+Math.sin((x+z)*1.3+t*2.1)*amp*.35}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()};return m}
/** Splash droplets: returns group with .userData.at(t) for time since impact. */
export function splash(n=40,seed=5,col=0xcfeaff){const R=rng(seed),g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:col,roughness:.1,transparent:true,opacity:.85});const geo=new THREE.SphereGeometry(.05,8,6);const D=[];for(let i=0;i<n;i++){const s=new THREE.Mesh(geo,m);const a=R()*TAU,sp=.8+R()*1.6;D.push({s,v:V(Math.cos(a)*sp*.6,2+R()*2.5,Math.sin(a)*sp*.6)});g.add(s)}
 const ring=new THREE.Mesh(new THREE.RingGeometry(.2,.28,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));g.add(ring);
 g.userData.at=t=>{const on=t>=0&&t<1.6;g.visible=on;if(!on)return;D.forEach(({s,v})=>{s.position.set(v.x*t,v.y*t-4.9*t*t,v.z*t);s.visible=s.position.y>-.05});ring.scale.setScalar(1+t*5);ring.material.opacity=.6*(1-t/1.6)};return g}
