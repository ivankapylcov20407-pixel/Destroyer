import * as THREE from 'three';
export const transitDuration = distance => THREE.MathUtils.clamp(distance / 42, .22, .7);
export function createVoltOrb() {
 const orb=new THREE.Group();orb.name='VoltTransitOrb';
 for(const [r,color,opacity] of [[.36,0xfff3b0,1],[.52,0xffcc36,.35],[.69,0xffd84a,.12]]){
  const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,12),new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,blending:opacity<1?THREE.AdditiveBlending:THREE.NormalBlending}));orb.add(m);
 }
 for(let i=0;i<2;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.58,.027,5,32),new THREE.MeshBasicMaterial({color:0xfff9dc}));ring.rotation.set(i?Math.PI/2:.7,.4,0);orb.add(ring);}
 orb.traverse(o=>{o.raycast=()=>{}});return orb;
}
export function disposeVoltOrb(orb){orb?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});}
