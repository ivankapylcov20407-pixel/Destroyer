import * as THREE from 'three';
export function buildPulseRifle(){
 const root=new THREE.Group();root.name='Sentinel20';
 const dark=new THREE.MeshStandardMaterial({color:0x213442,roughness:.55,metalness:.4}),white=new THREE.MeshStandardMaterial({color:0xe5ede9,roughness:.5,metalness:.25}),green=new THREE.MeshStandardMaterial({color:0x43cda2,roughness:.45,metalness:.2});
 const box=(g,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
 box(root,.13,.15,.42,0,0,.02,white);box(root,.115,.12,.28,0,-.015,-.31,green);box(root,.065,.19,.09,0,-.14,-.12,dark).rotation.x=-.18;box(root,.12,.13,.24,0,.005,.32,dark);
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.38,12),white);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.035,.55);root.add(barrel);
 box(root,.03,.025,.32,0,.10,.02,dark);for(const x of [-.045,.045])box(root,.016,.10,.025,x,.15,-.035,green);box(root,.106,.016,.025,0,.20,-.035,green);
 const mag=new THREE.Group();mag.name='Magazine';mag.position.set(0,-.15,.08);root.add(mag);box(mag,.07,.16,.10,0,-.05,0,dark);box(mag,.08,.022,.11,0,-.14,0,green);
 for(const side of [-1,1]){box(root,.015,.025,.10,side*.071,.015,-.01,green);box(root,.015,.07,.025,side*.072,.015,-.01,green);}
 root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;}});return root;
}
