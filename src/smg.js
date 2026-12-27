import * as THREE from 'three';
export function buildSmg(){
 const g=new THREE.Group();g.name='Vikhr35';
 const dark=new THREE.MeshStandardMaterial({color:0x1a2538,roughness:.6,metalness:.35}),purple=new THREE.MeshStandardMaterial({color:0x8750c9,roughness:.5,metalness:.25}),steel=new THREE.MeshStandardMaterial({color:0xc7c9dd,roughness:.4,metalness:.6});
 const box=(parent,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 box(g,.14,.15,.34,0,0,.02,dark);box(g,.145,.10,.24,0,.015,-.25,purple);box(g,.065,.19,.085,0,-.14,-.09,dark).rotation.x=-.16;
 box(g,.105,.10,.18,0,0,.27,purple);box(g,.03,.025,.23,0,.10,.02,steel);
 for(const z of [-.1,.23]){box(g,.014,.05,.025,-.035,.115,z,dark);box(g,.014,.05,.025,.035,.115,z,dark);}
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.25,12),steel);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.025,.39);g.add(barrel);
 const mag=new THREE.Group();mag.name='Magazine';mag.position.set(0,-.14,.08);g.add(mag);box(mag,.065,.24,.08,0,-.08,0,dark);box(mag,.074,.025,.09,0,-.205,0,purple);
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});return g;
}
