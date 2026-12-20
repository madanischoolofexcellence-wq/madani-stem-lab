/* camera helpers: zoom buttons and gentler controls (used by every 3D page) */
/** @param {typeof import('three')} THREE @param {any} controls @param {any} camera */
export function installCamCtl(THREE,controls,camera){const C=(v,a,b)=>Math.max(a,Math.min(b,v));
controls.rotateSpeed=.95;controls.zoomSpeed=1.3;controls.dampingFactor=.1;
try{controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_ROTATE}}catch(e){}
window.zoomBy=f=>{const off=camera.position.clone().sub(controls.target);off.setLength(C(off.length()*f,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(off);controls.update()};
const hold=(id,f)=>{const b=document.getElementById(id);if(!b)return;let iv=null;const stop=()=>{clearInterval(iv);iv=null};b.addEventListener('pointerdown',e=>{e.preventDefault();window.zoomBy(f);stop();iv=setInterval(()=>window.zoomBy(Math.pow(f,.35)),40)});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stop))};
hold('zinBtn',.85);hold('zoutBtn',1/.85);}
