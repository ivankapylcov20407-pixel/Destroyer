// Visual-only level dressing: no solids, colliders, raycasts, or pathing changes.
// Efficient instanced rounded stones, grass and soft-leaved trees replace the plain boxy ambience.
import * as THREE from 'three';
const moss=new THREE.MeshStandardMaterial({color:0x53745f,roughness:1});
const blade=new THREE.MeshStandardMaterial({color:0x779c7d,roughness:1,side:THREE.DoubleSide});
const stone=new THREE.MeshStandardMaterial({color:0x889fa4,roughness:.93});
const bark=new THREE.MeshStandardMaterial({color:0x425b62,roughness:.93});
const glowBlue=new THREE.MeshStandardMaterial({color:0x86e6df,emissive:0x37c9bc,emissiveIntensity:1.4,roughness:.23});
const glowPink=new THREE.MeshStandardMaterial({color:0xffb2c9,emissive:0xc94483,emissiveIntensity:1.1,roughness:.28});
function add(scene,g,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.raycast=()=>{};m.receiveShadow=true;scene.add(m);return m;}
const rand=(k)=>{const v=Math.sin(k*127.1+23.24)*43758.5453;return v-Math.floor(v);};
export function installSceneryDetail(scene){
 const ico=new THREE.IcosahedronGeometry(1,1),sphere=new THREE.SphereGeometry(1,14,10),stem=new THREE.CylinderGeometry(.12,.2,1,9),
 pin=new THREE.ConeGeometry(.43,1.25,9), leaves=new THREE.SphereGeometry(1,14,10);
 const dummy=new THREE.Object3D();
 const stoneInstances=new THREE.InstancedMesh(ico,stone,96);stoneInstances.raycast=()=>{};
 for(let i=0;i<96;i++){
  const side=i%2?-1:1,x=side*(29.6+rand(i)*4.1),z=-34+rand(i*7+9)*68;
  const scale=.17+rand(i*31+17)*.45;
  dummy.position.set(x,scale*.12,z);dummy.rotation.set(rand(i+1),rand(i+2)*6.28,rand(i+3)*.2);dummy.scale.set(scale,scale*(.35+rand(i*13)),scale*1.2);dummy.updateMatrix();stoneInstances.setMatrixAt(i,dummy.matrix);
 }
 scene.add(stoneInstances);
 const grass=new THREE.InstancedMesh(pin,blade,320);grass.raycast=()=>{};
 for(let i=0;i<320;i++){
  // Along boundaries and low grassy borders; away from central firefights and ladders.
  const x=(i%4<2?-1:1)*(27.4+rand(i+41)*6),z=-34+rand(i*6+29)*68;
  const height=.2+rand(i*13+3)*.38;
  dummy.position.set(x,height*.47,z);dummy.rotation.set(0,rand(i*19)*6.28,(rand(i*21)-.5)*.35);dummy.scale.set(.35+rand(i*9)*.3,height,.3);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
 }scene.add(grass);
 const leafA=new THREE.InstancedMesh(leaves,moss,28),leafB=new THREE.InstancedMesh(leaves,blade,56),trunks=new THREE.InstancedMesh(stem,bark,28);
 let ia=0,ib=0;
 for(const m of [leafA,leafB,trunks])m.raycast=()=>{};
 for(let i=0;i<28;i++){
  const x=(i%2?-1:1)*(34.5+rand(i*9)*1.7),z=-34+(Math.floor(i/2)+.5)*5.25;
  const tall=2.3+rand(i*37)*1.4;
  dummy.position.set(x,tall*.50,z);dummy.scale.set(1,tall,1);dummy.rotation.set(0,rand(i*47)*6,0);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
  for(let j=0;j<3;j++){
   const ix=i*3+j,m=j%2?leafA:leafB;
   dummy.position.set(x+Math.sin(j*2.4+i)*.38,tall*(.75+j*.13),z+Math.cos(j*2.4+i)*.3);
   dummy.rotation.set(.13,rand(ix)*6.28,-.1);dummy.scale.set(.8+(j%2)*.2,.56+rand(ix*7)*.2,.8);dummy.updateMatrix();m.setMatrixAt(j%2?ia++:ib++,dummy.matrix);
  }
 }
 scene.add(trunks,leafA,leafB);
 // Arched cyber-greenhouse rooftop ribs and softly rounded canopies.
 const arcGeo=new THREE.TorusGeometry(3.2,.065,8,32,Math.PI);
 const canopyMat=new THREE.MeshStandardMaterial({color:0x435c6b,roughness:.55,metalness:.3,transparent:true,opacity:.6,side:THREE.DoubleSide});
 for(const x of [-26,26])for(const z of [-19,19]){
  const tint=z>0?glowPink:glowBlue;
  for(const shift of [-3,0,3]){
   const arc=new THREE.Mesh(arcGeo,tint);
   arc.position.set(x+shift,3.55,z);arc.rotation.set(0,Math.PI/2,0);arc.matrixAutoUpdate=false;arc.updateMatrix();arc.raycast=()=>{};scene.add(arc);
  }
  add(scene,sphere,canopyMat,x,3.58,z,2.7,.23,2.7);
  add(scene,sphere,tint,x,3.91,z,.19,.19,.19);
 }
 // Ornamental river reeds (decorative walkway rings removed).
 const reeds=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.045,.34,3,8),blade,110);reeds.raycast=()=>{};
 for(let i=0;i<110;i++){
  const x=-32+rand(i*3)*64,z=(i%2?1:-1)*(2.85+rand(i*5)*.18),h=.25+rand(i*37)*.22;
  dummy.position.set(x,-.2+h,z);dummy.scale.set(.65,h*1.8,.65);dummy.rotation.set(.08,rand(i*11)*6,(rand(i*7)-.5)*.5);dummy.updateMatrix();reeds.setMatrixAt(i,dummy.matrix);
 }scene.add(reeds);
 for(const m of [stoneInstances,grass,trunks,leafA,leafB,reeds]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.matrixAutoUpdate=false;m.updateMatrix();}
 return {plants:320,rocks:96,trees:28};
}
