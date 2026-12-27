// Shared agent ability visuals and state. In multiplayer the host owns bot AI;
// smoke/mask casts are relayed as events, and bot confusion is included in snapshots.
import * as THREE from 'three';

export const SMOKE_RADIUS = 9.24; // -30% from 13.2 m (hollow dome!)
export const XRAY_RADIUS = SMOKE_RADIUS * 0.5;
export const SMOKE_SECONDS = 5.5; // Shortened from 8.5 s (full -8 s would be 0.5 s)
export const SMOKE_REVEAL_SECONDS = 1.0; // 1 s enemy reveal on entering or exiting Milli's smoke
export const SMOKE_WALL_MAX_LEN = 127.5; // 1.5x base-to-base length (85 m), clipped strictly to arena bounds [-35.4, 35.4].
export const SMOKE_WALL_SECONDS = 17; // -8 s from 25 s
export const SMOKE_WALL_DAMAGE = 50;
export const SMOKE_WALL_HEAL = 30;
export const SMOKE_WALL_HEAL_CD = 5;
export const GRAVITY_ORB_RADIUS = 6.5; // +1.5 m (5.0 -> 6.5 m)
export const GRAVITY_ORB_SPEED = 44.0; // Fast throw speed; horizontal throw from y=1.7 lands at 22.0 m!
export const GRAVITY_ORB_GRAVITY = 12.96; // Exact g so v=44 m/s horizontally from 1.7 m drops 1.62 m in 0.50 s (= 22.0 m)
export const GRAVITY_ARM_DELAY = 0.7; // 0.7 s warning delay after landing or hitting a wall before pull activates
export const GRAVITY_PULL_SPEED = 16.25; // Edge (6.5 m) reaches center in 0.40 s
export const GRAVITY_ACTIVE_DURATION = 0.70; // Fixed total duration: 0.40 s from edge + 0.30 s center hold (closer = longer hold!)
export const GRAVITY_MIN_SEP = 1.12; // Non-overlapping side-by-side separation when 2+ enemies are pulled together
export const LUX_FLASH_COST = 7;
export const LUX_FLASH_FUSE = 2.0;
export const LUX_FLASH_REDIRECT_RADIUS = 8.0; // Redirect within 8.0 m radius of flashbang!
export const LUX_FLASH_REDIRECT_FUSE = 0.25; // Detonates 0.25 s after reaching redirected target!
export const MASK_RADIUS = 17.6;
export const MASK_SECONDS = 20;

export function clipRayToArena(x0, z0, dx, dz, maxLen = SMOKE_WALL_MAX_LEN, bound = 35.4) {
  const sx = THREE.MathUtils.clamp(x0, -bound, bound);
  const sz = THREE.MathUtils.clamp(z0, -bound, bound);
  let tMax = maxLen;
  if (Math.abs(dx) > 1e-6) {
    const tx = dx > 0 ? (bound - sx) / dx : (-bound - sx) / dx;
    if (tx >= 0) tMax = Math.min(tMax, tx);
  }
  if (Math.abs(dz) > 1e-6) {
    const tz = dz > 0 ? (bound - sz) / dz : (-bound - sz) / dz;
    if (tz >= 0) tMax = Math.min(tMax, tz);
  }
  const len = Math.max(0, tMax);
  return { x0: sx, z0: sz, x1: sx + dx * len, z1: sz + dz * len, len };
}

function pointToSegDist2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const len2 = vx * vx + vz * vz;
  const t = len2 > 1e-8 ? THREE.MathUtils.clamp(((px - ax) * vx + (pz - az) * vz) / len2, 0, 1) : 0;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function segmentsCross2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const ccw = (p1x, p1z, p2x, p2z, p3x, p3z) => (p3z - p1z) * (p2x - p1x) > (p2z - p1z) * (p3x - p1x);
  return (ccw(ax, az, cx, cz, dx, dz) !== ccw(bx, bz, cx, cz, dx, dz)) &&
         (ccw(ax, az, bx, bz, cx, cz) !== ccw(ax, az, bx, bz, dx, dz));
}
const fill = (parent,geo,mat,pos,scale) => {const o=new THREE.Mesh(geo,mat);o.position.set(...pos);if(scale)o.scale.set(...scale);parent.add(o);return o;};
const inSphere = (a,b,r) => a.distanceToSquared(b) < r*r;
export function validAgentCast(hero, position, eye, limit=4) {
 return ['milli','6luX4'].includes(hero) && Array.isArray(position) && position.length===3 && position.every(Number.isFinite) &&
  Array.isArray(eye) && eye.length===3 && eye.every(Number.isFinite) &&
  Math.hypot(position[0]-eye[0],position[1]-eye[1],position[2]-eye[2]) <= limit;
}
function createSmokeTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,6,64,64,64);
 grad.addColorStop(0,'rgba(122,144,164,0.85)');grad.addColorStop(.5,'rgba(116,138,158,0.62)');grad.addColorStop(.82,'rgba(112,134,154,0.24)');grad.addColorStop(1,'rgba(112,134,154,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
// Exactly the same anonymous model/prop for every observer who has been disoriented.
export function pinkSilhouette(){
 const g=new THREE.Group();
 const pink=new THREE.MeshStandardMaterial({color:0xf6a6d1,emissive:0x5c1e48,emissiveIntensity:.25,roughness:.48});
 const bright=new THREE.MeshStandardMaterial({color:0xffd8eb,emissive:0x672850,emissiveIntensity:.18,roughness:.46});
 const dark=new THREE.MeshStandardMaterial({color:0xd86eb4,roughness:.58});
 fill(g,new THREE.CapsuleGeometry(.32,.62,6,18),pink,[0,1.09,0]);
 fill(g,new THREE.SphereGeometry(.27*.7,20,16),bright,[0,1.72,0]);
 fill(g,new THREE.SphereGeometry(.285*.7,18,12),pink,[0,1.81,-.03],[1,.65,1]);
 for(const s of [-1,1]){
  const arm=fill(g,new THREE.CapsuleGeometry(.12,.46,5,14),pink,[s*.39,1.16,.09]);arm.rotation.z=-s*.22;
  const leg=fill(g,new THREE.CapsuleGeometry(.14,.55,5,14),pink,[s*.175,.46,0]);leg.rotation.x=s*.1;
  fill(g,new THREE.SphereGeometry(.13,16,12),dark,[s*.17,.11,.08],[1,.52,1.35]);
 }
 const gun=fill(g,new THREE.CapsuleGeometry(.055,.54,6,16),bright,[.07,1.31,.45]);gun.rotation.x=Math.PI/2;
 fill(g,new THREE.CylinderGeometry(.036,.036,.16,12),pink,[.07,1.31,.75],[Math.PI/2,0,0]);
 fill(g,new THREE.CapsuleGeometry(.04,.14,5,12),dark,[.07,1.19,.34]);
 return g;
}
function xrayMarker(){
 const g=new THREE.Group();
 const cyan=new THREE.MeshBasicMaterial({color:0x54f9e8,transparent:true,opacity:.52,depthTest:false,depthWrite:false});
 const edge=new THREE.MeshBasicMaterial({color:0xb5fffa,transparent:true,opacity:.72,depthTest:false,depthWrite:false,wireframe:true});
 fill(g,new THREE.CapsuleGeometry(.34,.71,6,12),cyan,[0,1.1,0]);
 fill(g,new THREE.SphereGeometry(.28,14,12),cyan,[0,1.84,0]);
 fill(g,new THREE.CapsuleGeometry(.37,1.22,4,10),edge,[0,1.03,0]);
 for(const s of [-1,1])fill(g,new THREE.CapsuleGeometry(.13,.48,4,10),cyan,[s*.41,1.13,0]);
 g.traverse(o=>{o.renderOrder=3200;if(o.isMesh)o.raycast=()=>{};});g.visible=false;
 return g;
}
export function createSoloAgents({
  scene,
  camera,
  bots,
  remote = () => null,
  remotes = null,
  myTeam = () => 'blue',
  isMp = () => false,
  isGuest = () => false,
  solids = [],
  wallBlocked = () => false,
  isBlockedPos = () => false,
  fx = null,
  sound = null,
  send = () => {},
  playerAlive = () => true,
  hurtLocal = () => {},
  healLocal = () => {},
  pullLocal = () => {},
  damageBot = () => false,
  damageRemote = () => {},
  onSmokeReveal = null,
  onTargetDisplaced = null,
  onLuxFlashExplode = null,
  onWallSlow = () => {},
  onWallBoost = () => {},
}){
 const texture=createSmokeTexture();
 const outerSmokeGeo=new THREE.SphereGeometry(SMOKE_RADIUS,32,20);
 const innerSmokeGeo=new THREE.SphereGeometry(SMOKE_RADIUS*.995,32,20);
 const seamSmokeGeo=new THREE.SphereGeometry(SMOKE_RADIUS*1.03,28,16);
 const cameraSmokeMat=new THREE.MeshBasicMaterial({color:0x6d8397,transparent:true,opacity:0,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false});
 const cameraSmokeSphere=new THREE.Mesh(new THREE.SphereGeometry(1.15,16,12),cameraSmokeMat);
 cameraSmokeSphere.renderOrder=55;cameraSmokeSphere.visible=false;cameraSmokeSphere.frustumCulled=false;cameraSmokeSphere.raycast=()=>{};
 scene.add(cameraSmokeSphere);
 const smokes=new Map(), markers=[];
 const smokeReveals = new Map(); // target (bot or remote) -> remaining 1.0 s highlight timer on enter/exit
 const smokeWalls = [];
 const gravOrbs = [];
 const luxFlashes = [];
 let luxFlashSerial = 0;
 const gravVortexes = [];
 const gravPulls = [];
 const ray = new THREE.Raycaster();
 let milliWallHealCd = 0;
 let localMaskTime=0,playerConfusionTime=0,remoteConfusionTime=0;
 const status=document.createElement('div');
 status.className='agent-status';status.setAttribute('aria-live','polite');status.style.display='none';document.body.appendChild(status);
 const listRemotes = () => (remotes ? remotes() : (remote() ? [remote()] : []));
 function removeSmoke(team){
  const s=smokes.get(team);if(!s)return;
  scene.remove(s.cloud);for(const o of s.haze)o.material.dispose();smokes.delete(team);
 }
 function spawnSmoke(position,team){
  removeSmoke(team);
  const center=position.clone();center.y=Math.max(1.1,center.y-.5);
  const cloud=new THREE.Group(),haze=[];cloud.position.copy(center);
  // Dense volumetric smoke dome: opaque shell + interior smoke puffs (NOT hollow inside!).
  const outerShell=fill(cloud,outerSmokeGeo,new THREE.MeshBasicMaterial({color:0x70869a,transparent:true,opacity:1,side:THREE.FrontSide,depthWrite:true,fog:false}),[0,0,0]);
  outerShell.renderOrder=50;outerShell.userData.baseOpacity=1;outerShell.userData.solidShell=true;outerShell.raycast=()=>{};haze.push(outerShell);
  const innerShell=fill(cloud,innerSmokeGeo,new THREE.MeshBasicMaterial({color:0x70869a,transparent:true,opacity:1,side:THREE.BackSide,depthWrite:true,fog:false}),[0,0,0]);
  innerShell.renderOrder=50;innerShell.userData.baseOpacity=1;innerShell.userData.solidShell=true;innerShell.raycast=()=>{};haze.push(innerShell);
  const seamShell=fill(cloud,seamSmokeGeo,new THREE.MeshBasicMaterial({color:0x70869a,transparent:true,opacity:1,side:THREE.BackSide,depthWrite:false,fog:false}),[0,0,0]);
  seamShell.renderOrder=49;seamShell.userData.baseOpacity=1;seamShell.raycast=()=>{};haze.push(seamShell);
  // Surface rim puffs
  for(let i=0;i<72;i++){
   const a=i*2.39996323,yFrac=1-2*((i+.5)/72),ringR=Math.sqrt(Math.max(0,1-yFrac*yFrac));
   const rad=SMOKE_RADIUS*.99;
   const mat=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,opacity:.52,rotation:(i%17)*.19,color:0x7c92a6,fog:false});
   const sp=new THREE.Sprite(mat);sp.position.set(Math.cos(a)*ringR*rad,yFrac*rad,Math.sin(a)*ringR*rad);
   sp.scale.set(4.8,4.8,1);sp.renderOrder=51;sp.userData.baseOpacity=.52;sp.raycast=()=>{};cloud.add(sp);haze.push(sp);
  }
  // Interior volumetric puffs so Milli's smoke is thick & filled all the way through!
  for(let i=0;i<28;i++){
   const a=i*2.39996323+0.7,yFrac=1-2*((i+.5)/28),ringR=Math.sqrt(Math.max(0,1-yFrac*yFrac));
   const rad=SMOKE_RADIUS*(0.16+0.70*Math.cbrt((i+0.5)/28));
   const mat=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,opacity:.68,rotation:(i%13)*.27,color:0x73899e,fog:false});
   const sp=new THREE.Sprite(mat);sp.position.set(Math.cos(a)*ringR*rad,yFrac*rad,Math.sin(a)*ringR*rad);
   sp.scale.set(5.4,5.4,1);sp.renderOrder=51;sp.userData.baseOpacity=.68;sp.raycast=()=>{};cloud.add(sp);haze.push(sp);
  }
  // Initialize inside-smoke set so enemies entering OR exiting trigger a 1-second highlight!
  const insideSet = new Set();
  for (const b of bots) {
   if (b.alive && b.team !== team && inSphere(b.g.position, center, SMOKE_RADIUS)) {
    insideSet.add(b);
    if (team === myTeam()) {
     smokeReveals.set(b, SMOKE_REVEAL_SECONDS);
     onSmokeReveal?.(b, b.g, SMOKE_REVEAL_SECONDS);
    }
   }
  }
  for (const r of listRemotes()) {
   if (r?.alive && r.team !== team && inSphere(r.eye, center, SMOKE_RADIUS)) {
    insideSet.add(r);
    if (team === myTeam()) {
     smokeReveals.set(r, SMOKE_REVEAL_SECONDS);
     if (r.g) onSmokeReveal?.(r, r.g, SMOKE_REVEAL_SECONDS);
    }
   }
  }
  scene.add(cloud);smokes.set(team,{center,cloud,haze,insideSet,time:SMOKE_SECONDS});sound?.('smokePuff',center,0.9);return true;
 }
 function removeSmokeWall(i) {
  const w = smokeWalls[i];
  scene.remove(w.group);
  w.group.traverse((c) => { if (c.isMesh || c.isSprite) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
  smokeWalls.splice(i, 1);
 }

 function spawnSmokeWall(x0, z0, dx, dz, team, ownerIsLocal) {
  // Replace previous smoke wall of same team to keep performance crisp.
  for (let i = smokeWalls.length - 1; i >= 0; i--) {
   if (smokeWalls[i].team === team) removeSmokeWall(i);
  }
  const lenNorm = Math.hypot(dx, dz) || 1;
  const ndx = dx / lenNorm, ndz = dz / lenNorm;
  const seg = clipRayToArena(x0, z0, ndx, ndz, SMOKE_WALL_MAX_LEN, 35.4);
  if (seg.len < 0.8) return false;
  const group = new THREE.Group();
  const wallH = 7.2;
  const midX = (seg.x0 + seg.x1) * 0.5;
  const midZ = (seg.z0 + seg.z1) * 0.5;
  const yaw = Math.atan2(ndx, ndz);

  // Razor-flat opaque fog-immune vertical curtain (zero thickness!).
  const coreMat = new THREE.MeshBasicMaterial({
   color: 0x4b6875,
   transparent: false,
   opacity: 1.0,
   side: THREE.DoubleSide,
   depthWrite: true,
   depthTest: true,
   fog: false,
  });
  const core = new THREE.Mesh(new THREE.PlaneGeometry(seg.len, wallH), coreMat);
  core.position.set(midX, wallH * 0.5, midZ);
  core.rotation.y = yaw + Math.PI / 2;
  core.renderOrder = 1;
  core.raycast = () => {};
  group.add(core);

  // Ultra-thin glowing teal floor & top edge strips so the flat curtain is crisp from any angle.
  const trimMat = new THREE.MeshBasicMaterial({
   color: 0x5eead4,
   transparent: true,
   opacity: 0.65,
   side: THREE.DoubleSide,
   depthWrite: false,
   fog: false,
  });
  const trim = new THREE.Mesh(new THREE.PlaneGeometry(seg.len, 0.14), trimMat);
  trim.position.set(midX, 0.08, midZ);
  trim.rotation.y = yaw + Math.PI / 2;
  trim.raycast = () => {};
  group.add(trim);
  const topTrim = new THREE.Mesh(new THREE.PlaneGeometry(seg.len, 0.10), trimMat);
  topTrim.position.set(midX, wallH - 0.05, midZ);
  topTrim.rotation.y = yaw + Math.PI / 2;
  topTrim.raycast = () => {};
  group.add(topTrim);

  scene.add(group);
  smokeWalls.push({
   x0: seg.x0, z0: seg.z0, x1: seg.x1, z1: seg.z1, len: seg.len,
   team, ownerIsLocal, time: SMOKE_WALL_SECONDS, group, coreMat, trimMat,
   hitCd: new Map(),
  });
  sound?.('smokeWall', new THREE.Vector3(midX, 1.5, midZ), 0.95);
  return { x0: seg.x0, z0: seg.z0, dx: ndx, dz: ndz, len: seg.len };
 }

 function castSmokeWall() {
  const dir = camera.getWorldDirection(new THREE.Vector3());
  dir.y = 0;
  if (dir.lengthSq() < 1e-4) dir.set(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
  dir.normalize();
  const res = spawnSmokeWall(camera.position.x, camera.position.z, dir.x, dir.z, myTeam(), true);
  if (res && isMp()) send({ t: 'milliWall', x: res.x0, z: res.z0, dx: res.dx, dz: res.dz });
  return res;
 }

 function receiveSmokeWall(x, z, dx, dz, team) {
  return spawnSmokeWall(x, z, dx, dz, team, false);
 }

 function computeNonOverlappingSlots(center, normal, targets) {
  const n = targets.length;
  if (n === 0) return [];
  // Pull anchor slightly off a wall surface so players don't embed into the wall itself
  const anchorX = center.x + (normal ? normal.x * 0.48 : 0);
  const anchorZ = center.z + (normal ? normal.z * 0.48 : 0);
  if (n === 1) {
    const sx = isBlockedPos(anchorX, anchorZ, 0.2) ? center.x : anchorX;
    const sz = isBlockedPos(anchorX, anchorZ, 0.2) ? center.z : anchorZ;
    return [{ target: targets[0], tx: sx, tz: sz }];
  }
  // Sort by incoming angle around center so targets pull smoothly side-by-side without crossing!
  const withAng = targets.map((t) => ({
    target: t,
    ang: Math.atan2(t.z - anchorZ, t.x - anchorX),
  }));
  withAng.sort((a, b) => a.ang - b.ang);
  const slotR = Math.max(GRAVITY_MIN_SEP * 0.52, (GRAVITY_MIN_SEP * 0.54) / Math.sin(Math.PI / n));
  const baseAng = withAng[0].ang;
  return withAng.map((entry, idx) => {
    const a = baseAng + (idx * Math.PI * 2) / n;
    let tx = anchorX + Math.cos(a) * slotR;
    let tz = anchorZ + Math.sin(a) * slotR;
    if (isBlockedPos(tx, tz, 0.2)) {
      // Fallback: try stepping along the incoming direction toward center
      const d = Math.hypot(entry.target.x - anchorX, entry.target.z - anchorZ) || 1;
      tx = anchorX + ((entry.target.x - anchorX) / d) * slotR;
      tz = anchorZ + ((entry.target.z - anchorZ) / d) * slotR;
      if (isBlockedPos(tx, tz, 0.2)) {
        tx = anchorX;
        tz = anchorZ;
      }
    }
    return { target: entry.target, tx, tz };
  });
 }

 function activateGravityVortex(center, normal, team, ownerIsLocal) {
  const group = new THREE.Group();
  group.position.copy(center);
  const domeMat = new THREE.MeshBasicMaterial({
   color: 0xff6ec7,
   transparent: true,
   opacity: 0.24,
   side: THREE.DoubleSide,
   depthWrite: false,
   blending: THREE.AdditiveBlending,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(GRAVITY_ORB_RADIUS, 24, 16), domeMat);
  dome.raycast = () => {};
  const ringMat = new THREE.MeshBasicMaterial({
   color: 0xffb3e6,
   transparent: true,
   opacity: 0.85,
   side: THREE.DoubleSide,
   depthWrite: false,
   blending: THREE.AdditiveBlending,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(GRAVITY_ORB_RADIUS * 0.72, 0.08, 8, 32), ringMat);
  ring1.rotation.x = Math.PI / 2;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(GRAVITY_ORB_RADIUS * 0.42, 0.07, 8, 28), ringMat);
  ring2.rotation.y = Math.PI / 3;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe0f5 }));
  ring1.raycast = ring2.raycast = core.raycast = () => {};
  group.add(dome, ring1, ring2, core);
  scene.add(group);
  gravVortexes.push({ group, domeMat, ringMat, ring1, ring2, life: GRAVITY_ACTIVE_DURATION + 0.15, maxLife: GRAVITY_ACTIVE_DURATION + 0.15 });
  fx?.flash?.(center, 0xff6ec7, 2.5, 0.3);
  fx?.sparks?.(center, normal || null, 'heal', 20, 5);
  sound?.('luxGravity', center, 0.95);

  const losOrigin = center.clone().addScaledVector(normal || new THREE.Vector3(0, 1, 0), 0.16);
  const caught = [];

  for (const b of bots) {
   if (!b.alive || b.team === team) continue;
   const bEye = b.g.position.clone().add(new THREE.Vector3(0, 1.25, 0));
   if (bEye.distanceTo(center) > GRAVITY_ORB_RADIUS) continue;
   if (wallBlocked(losOrigin, bEye)) continue;
   caught.push({ kind: 'bot', bot: b, x: b.g.position.x, z: b.g.position.z });
  }
  const allRems = remotes ? remotes() : (remote() ? [remote()] : []);
  if (isMp() && ownerIsLocal) {
   for (const rem of allRems) {
    if (!rem?.alive || rem.invulnerable || rem.team === team) continue;
    if (rem.eye.distanceTo(center) <= GRAVITY_ORB_RADIUS && !wallBlocked(losOrigin, rem.eye)) {
     caught.push({ kind: 'remote', rem, x: rem.eye.x, z: rem.eye.z });
    }
   }
  }
  if (team !== myTeam() && playerAlive()) {
   const localMid = camera.position.clone().add(new THREE.Vector3(0, -0.45, 0));
   if (localMid.distanceTo(center) <= GRAVITY_ORB_RADIUS && !wallBlocked(losOrigin, camera.position)) {
    caught.push({ kind: 'local', x: camera.position.x, z: camera.position.z });
   }
  }

  const slots = computeNonOverlappingSlots(center, normal, caught);
  const multiCaught = caught.length >= 2;
  const pullBatch = [];

  for (const s of slots) {
   if (s.target.kind === 'bot') {
    const b = s.target.bot;
    onTargetDisplaced?.(`bot_${b.index}`, b.g.position.x, b.g.position.z);
    pullBatch.push({
     bot: b,
     tx: s.tx,
     tz: s.tz,
     active: true,
     arrived: false,
     stunnedPeer: false,
     time: GRAVITY_ACTIVE_DURATION,
    });
   } else if (s.target.kind === 'remote') {
    send({
     t: 'gravityPull',
     ...(s.target.rem.id ? { to: s.target.rem.id } : {}),
     cx: s.tx,
     cz: s.tz,
     dur: GRAVITY_ACTIVE_DURATION,
     speed: GRAVITY_PULL_SPEED,
     multi: multiCaught,
    });
   } else if (s.target.kind === 'local') {
    pullLocal(s.tx, s.tz, GRAVITY_ACTIVE_DURATION, GRAVITY_PULL_SPEED, multiCaught);
   }
  }
  if (pullBatch.length) {
   gravPulls.push({ items: pullBatch, cx: center.x, cz: center.z, multi: multiCaught, remaining: GRAVITY_ACTIVE_DURATION });
  }
 }

 function spawnGravityOrb(posArr, dirArr, team, ownerIsLocal) {
  const p = new THREE.Vector3(...posArr);
  const v = new THREE.Vector3(...dirArr).normalize().multiplyScalar(GRAVITY_ORB_SPEED);
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
   new THREE.SphereGeometry(0.24, 16, 12),
   new THREE.MeshBasicMaterial({ color: 0xff5ec4 }),
  );
  const halo = new THREE.Mesh(
   new THREE.SphereGeometry(0.36, 12, 8),
   new THREE.MeshBasicMaterial({ color: 0xffb3e6, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  // Arming preview ring (shown during the 0.7 s delay after landing / wall hit!)
  const warnMat = new THREE.MeshBasicMaterial({
   color: 0xff6ec7,
   transparent: true,
   opacity: 0.62,
   side: THREE.DoubleSide,
   depthWrite: false,
   blending: THREE.AdditiveBlending,
  });
  const warnRing = new THREE.Mesh(new THREE.RingGeometry(GRAVITY_ORB_RADIUS - 0.16, GRAVITY_ORB_RADIUS, 44), warnMat);
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.visible = false;
  outer.raycast = halo.raycast = warnRing.raycast = () => {};
  g.add(outer, halo, warnRing);
  g.position.copy(p);
  scene.add(g);
  gravOrbs.push({ p, v, team, ownerIsLocal, age: 0, phase: 'flying', armTimer: 0, hitNormal: new THREE.Vector3(0, 1, 0), mesh: g, warnRing, warnMat });
  sound?.('luxOrbThrow', p, 0.8);
  return true;
 }

 function castGravityOrb() {
  camera.updateMatrixWorld(true);
  const dir = camera.getWorldDirection(new THREE.Vector3()).normalize();
  const start = camera.position.clone().addScaledVector(dir, 0.65);
  spawnGravityOrb(start.toArray(), dir.toArray(), myTeam(), true);
  if (isMp()) send({ t: 'luxOrb', p: start.toArray(), d: dir.toArray() });
  return true;
 }

 function receiveGravityOrb(posArr, dirArr, team) {
  return spawnGravityOrb(posArr, dirArr, team, false);
 }

 // ── 6luX4 E: PINK REDIRECTABLE FLASHBANG (7 pts) ──
 // Detailed faceted dark-plum lattice cage grenade with glowing magenta inner glass canister, vented violet dome cap, and curved grenade spoon!
 // Throws forward -> detonates in 2.0 s automatically, OR press LMB while active to zip to cursor point (within 8.0 m of the flash) and detonate 0.25 s after arrival!
 function buildLuxFlashMesh() {
  const g = new THREE.Group();
  const cageMat = new THREE.MeshStandardMaterial({ color: 0x331c3f, roughness: 0.36, metalness: 0.62 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x4b3869, roughness: 0.38, metalness: 0.52 });
  const spoonMat = new THREE.MeshStandardMaterial({ color: 0x624d86, roughness: 0.32, metalness: 0.58 });
  const glassMat = new THREE.MeshBasicMaterial({
   color: 0xff3ee0,
   transparent: true,
   opacity: 0.88,
  });
  const plasmaMat = new THREE.MeshBasicMaterial({ color: 0xffe8ff });

  // Inner glowing pink canister + bright white-magenta plasma core
  const body = new THREE.Group();
  const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.11, 0.25, 16), glassMat);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.20, 12), plasmaMat);
  body.add(canister, core);

  // Dark-plum geometric octagonal lattice cage around the glowing canister (matches reference silhouette!)
  const botRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 6, 8), cageMat);
  botRing.rotation.x = Math.PI / 2;
  botRing.position.y = -0.13;
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.024, 6, 8), cageMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.13;
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.018, 6, 8), cageMat);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = 0.0;
  body.add(botRing, topRing, midRing);

  const strutGeo = new THREE.BoxGeometry(0.026, 0.29, 0.028);
  for (let k = 0; k < 6; k++) {
   const a = (k / 6) * Math.PI * 2;
   const strut = new THREE.Mesh(strutGeo, cageMat);
   strut.position.set(Math.cos(a) * 0.155, 0, Math.sin(a) * 0.155);
   strut.rotation.y = -a;
   strut.rotation.z = (k % 2 === 0 ? 1 : -1) * 0.28;
   body.add(strut);
  }

  // Vented dark-violet top dome cap + collar
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.125, 0.065, 12), capMat);
  cap.position.y = 0.165;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.065, 0.045, 10), capMat);
  head.position.y = 0.215;
  body.add(cap, head);

  // Curved purple-slate grenade spoon lever arching over the top and down one side!
  const spoonTop = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.12), spoonMat);
  spoonTop.position.set(0, 0.245, -0.02);
  const spoonArm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.25, 0.028), spoonMat);
  spoonArm.position.set(0, 0.115, -0.105);
  spoonArm.rotation.x = 0.22;
  const spoonTip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.09, 0.024), spoonMat);
  spoonTip.position.set(0, -0.02, -0.142);
  spoonTip.rotation.x = -0.14;
  body.add(spoonTop, spoonArm, spoonTip);

  body.scale.setScalar(1.22);

  // Glowing hot-pink aura + targeting ring + signature vertical magenta light beam
  const auraMat = new THREE.MeshBasicMaterial({
   color: 0xff46d4,
   transparent: true,
   opacity: 0.42,
   blending: THREE.AdditiveBlending,
   depthWrite: false,
  });
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), auraMat);
  const ringMat = new THREE.MeshBasicMaterial({
   color: 0xff8ce8,
   transparent: true,
   opacity: 0.78,
   side: THREE.DoubleSide,
   blending: THREE.AdditiveBlending,
   depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.34, 24), ringMat);
  const beamMat = new THREE.MeshBasicMaterial({
   color: 0xff3ec8,
   transparent: true,
   opacity: 0.52,
   blending: THREE.AdditiveBlending,
   depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 7.2, 8), beamMat);
  beam.position.y = -2.2;

  g.add(body, aura, ring, beam);
  g.traverse((m) => { m.raycast = () => {}; });
  return { g, body, auraMat, ringMat, beamMat, ring, aura, beam };
 }

 function spawnLuxFlash({ id, p, v, team, ownerIsLocal }) {
  if (luxFlashes.some((f) => f.id === id)) return null;
  const vis = buildLuxFlashMesh();
  const pos = new THREE.Vector3(...p);
  const vel = new THREE.Vector3(...v);
  vis.g.position.copy(pos);
  scene.add(vis.g);
  const item = {
   id,
   p: pos,
   v: vel,
   team,
   ownerIsLocal: !!ownerIsLocal,
   phase: 'thrown', // 'thrown' (2.0 s fuse) -> 'redirecting' (zip to target) -> 'primed' (0.5 s fuse)
   fuse: LUX_FLASH_FUSE,
   age: 0,
   landed: false,
   target: null,
   vis,
  };
  luxFlashes.push(item);
  sound?.('luxOrbThrow', pos, 0.82);
  return item;
 }

 function castLuxFlash() {
  camera.updateMatrixWorld(true);
  const dir = camera.getWorldDirection(new THREE.Vector3()).normalize();
  const start = camera.position.clone().addScaledVector(dir, 0.55);
  const vel = dir.clone().multiplyScalar(27.0).add(new THREE.Vector3(0, 4.4, 0));
  const id = `${myTeam()}-luxf-${Date.now()}-${luxFlashSerial++}`;
  spawnLuxFlash({ id, p: start.toArray(), v: vel.toArray(), team: myTeam(), ownerIsLocal: true });
  if (isMp()) send({ t: 'luxFlashSpawn', id, p: start.toArray(), v: vel.toArray() });
  return true;
 }

 function hasActiveLuxFlash() {
  return luxFlashes.some((f) => f.ownerIsLocal && f.phase === 'thrown');
 }

 function applyLuxFlashRedirect(f, targetVec) {
  if (!f || f.phase !== 'thrown') return false;
  f.phase = 'redirecting';
  f.target = targetVec.clone();
  f.v.set(0, 0, 0);
  f.landed = false;
  fx?.flash?.(f.p.clone(), 0xff52dc, 1.4, 0.16);
  fx?.sparks?.(f.p.clone(), null, 'heal', 10, 4.2);
  sound?.('luxOrbThrow', f.p, 0.9);
  return true;
 }

 function redirectLuxFlash() {
  const f = luxFlashes.find((item) => item.ownerIsLocal && item.phase === 'thrown');
  if (!f) return false;
  camera.updateMatrixWorld(true);
  const camPos = camera.position.clone();
  const fwd = camera.getWorldDirection(new THREE.Vector3()).normalize();
  const r = new THREE.Raycaster(camPos, fwd, 0, 48);
  const hits = solids.length ? r.intersectObjects(solids, false) : [];
  let rawAim;
  if (hits.length) {
   rawAim = hits[0].point.clone().addScaledVector(fwd, -0.22);
  } else {
   const dAlong = Math.max(18.0, f.p.distanceTo(camPos) + LUX_FLASH_REDIRECT_RADIUS);
   rawAim = camPos.clone().addScaledVector(fwd, dAlong);
  }
  // Clamp cursor destination strictly within 8.0 m radius of the flashbang's current position!
  const delta = rawAim.sub(f.p);
  const dist = delta.length();
  if (dist > LUX_FLASH_REDIRECT_RADIUS) {
   delta.multiplyScalar(LUX_FLASH_REDIRECT_RADIUS / dist);
  }
  let target = f.p.clone().add(delta);
  const stepLen = delta.length();
  if (stepLen > 0.05 && solids.length) {
   const wRay = new THREE.Raycaster(f.p, delta.clone().divideScalar(stepLen), 0, stepLen);
   const wHits = wRay.intersectObjects(solids, false);
   if (wHits.length) {
    target = wHits[0].point.clone().addScaledVector(delta.clone().divideScalar(stepLen), -0.22);
   }
  }
  target.y = Math.max(0.35, target.y);
  applyLuxFlashRedirect(f, target);
  if (isMp()) send({ t: 'luxFlashRedirect', id: f.id, target: target.toArray() });
  return true;
 }

 function receiveLuxFlashSpawn(msg, team) {
  if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.v) || !msg.id) return null;
  return spawnLuxFlash({ id: msg.id, p: msg.p, v: msg.v, team, ownerIsLocal: false });
 }

 function receiveLuxFlashRedirect(msg) {
  if (!msg || !msg.id || !Array.isArray(msg.target)) return false;
  const f = luxFlashes.find((item) => item.id === msg.id);
  if (!f) return false;
  return applyLuxFlashRedirect(f, new THREE.Vector3(...msg.target));
 }

 function removeLuxFlash(idx) {
  const f = luxFlashes[idx];
  scene.remove(f.vis.g);
  f.vis.g.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
  luxFlashes.splice(idx, 1);
 }

 function smoke(){return spawnSmoke(camera.position,myTeam());}
 function receiveSmoke(pos,team){return spawnSmoke(new THREE.Vector3(...pos),team);}
 function maskAt(origin,team){
  let count=0;const isHost=!isMp()||!isGuest();
  for(const b of bots){
   if(!b.alive||b.team===team||!inSphere(b.g.position,origin,MASK_RADIUS))continue;
   if(isHost){b.confusionTime=MASK_SECONDS;b.aggro=0;b.foeT=0;b.aimTime=0;b.repath=0;}
   else b.confusionTime=MASK_SECONDS; // guest preview until authoritative host snapshot arrives
   count++;
  }
  const other=remote();
  if(other?.alive&&other.team!==team&&inSphere(other.eye,origin,MASK_RADIUS)){
   if(team===myTeam())remoteConfusionTime=MASK_SECONDS;
   count++;
  }
  if(team!==myTeam()&&inSphere(camera.position,origin,MASK_RADIUS)){
   playerConfusionTime=MASK_SECONDS;
   count++;
  }
  if(count)sound?.('luxMask',origin,0.9);
  if(count&&team===myTeam())localMaskTime=MASK_SECONDS;
  return count || false;
 }
 function mask(){return maskAt(camera.position,myTeam());}
 function receiveMask(pos,team){return maskAt(new THREE.Vector3(...pos),team);}
 function obscure(from,to){
  for(const s of smokes.values()){
   // Dense smoke: only point-blank (< 2.6 m) inside the same smoke dome remains visible;
   // any longer sightline inside or crossing the smoke is obscured!
   const dFrom = from.distanceTo(s.center);
   const dTo = to.distanceTo(s.center);
   if (dFrom < SMOKE_RADIUS - 0.15 && dTo < SMOKE_RADIUS - 0.15 && from.distanceTo(to) < 2.6) continue;
   const delta=to.clone().sub(from),len2=delta.lengthSq();
   const t=len2?THREE.MathUtils.clamp(s.center.clone().sub(from).dot(delta)/len2,0,1):0;
   if(from.clone().addScaledVector(delta,t).distanceToSquared(s.center)<SMOKE_RADIUS*SMOKE_RADIUS)return true;
  }
  for(const w of smokeWalls){
   if(Math.min(from.y,to.y)>7.3)continue;
   if(segmentsCross2D(from.x,from.z,to.x,to.z,w.x0,w.z0,w.x1,w.z1))return true;
   if(pointToSegDist2D(from.x,from.z,w.x0,w.z0,w.x1,w.z1)<0.08||pointToSegDist2D(to.x,to.z,w.x0,w.z0,w.x1,w.z1)<0.08)return true;
  }
  return false;
 }
 function canXray(b){return !!(b?.alive&&b.team!==myTeam()&&(smokeReveals.get(b)||0)>0);}
 function canXrayRemote(){const r=remote();return !!(r?.alive&&r.team!==myTeam()&&(smokeReveals.get(r)||0)>0);}
 function setBotDisguise(b,on){
  if(on){
   if(!b.disguise){b.disguise=pinkSilhouette();b.disguise.traverse(o=>{if(o.isMesh){o.userData.botOwner=b;if(o.position.y>1.55)o.userData.isHead=true;}});b.g.add(b.disguise);}
   if(!b.disguiseStore)b.disguiseStore=new Map();
   for(const child of b.g.children)if(child!==b.disguise&&!b.disguiseStore.has(child)){b.disguiseStore.set(child,child.visible);child.visible=false;}
   b.disguise.visible=b.alive;
  }else{
   if(b.disguiseStore){for(const [child,wasVisible] of b.disguiseStore)if(child.parent===b.g)child.visible=wasVisible;b.disguiseStore.clear();}
   if(b.disguise)b.disguise.visible=false;
  }
 }
 function update(dt){
  for (const [k, t] of smokeReveals) {
   if (t - dt <= 0) smokeReveals.delete(k);
   else smokeReveals.set(k, t - dt);
  }
  let insideSmokeFade = 0;
  for(const [team,s] of smokes){
   s.time=Math.max(0,s.time-dt);
   if(s.time<=0){removeSmoke(team);continue;}
   const fade=Math.min(1,s.time/.6,(SMOKE_SECONDS-s.time+.15)/.4);
   if (playerAlive() && inSphere(camera.position, s.center, SMOKE_RADIUS - 0.08)) {
    insideSmokeFade = Math.max(insideSmokeFade, fade);
   }
   for(const o of s.haze){
    const base=o.userData.baseOpacity??(o.isSprite?.92:1);
    o.material.opacity=base*Math.max(0,fade);
    if(o.userData.solidShell)o.material.depthWrite=fade>=.98;
   }
   s.cloud.rotation.y+=dt*.013;
   // Track enemy players/bots entering OR exiting our team's Milli smoke -> reveal for 1.0 s!
   if (team === myTeam()) {
    for (const b of bots) {
     if (!b.alive || b.team === team) { s.insideSet.delete(b); continue; }
     const nowIn = inSphere(b.g.position, s.center, SMOKE_RADIUS);
     const wasIn = s.insideSet.has(b);
     if (nowIn !== wasIn) {
      if (nowIn) s.insideSet.add(b);
      else s.insideSet.delete(b);
      smokeReveals.set(b, SMOKE_REVEAL_SECONDS);
      onSmokeReveal?.(b, b.g, SMOKE_REVEAL_SECONDS);
     }
    }
    for (const r of listRemotes()) {
     if (!r?.alive || r.team === team) { s.insideSet.delete(r); continue; }
     const nowIn = inSphere(r.eye, s.center, SMOKE_RADIUS);
     const wasIn = s.insideSet.has(r);
     if (nowIn !== wasIn) {
      if (nowIn) s.insideSet.add(r);
      else s.insideSet.delete(r);
      smokeReveals.set(r, SMOKE_REVEAL_SECONDS);
      if (r.g) onSmokeReveal?.(r, r.g, SMOKE_REVEAL_SECONDS);
     }
    }
   }
  }
  if (insideSmokeFade > 0.01) {
   cameraSmokeSphere.visible = true;
   cameraSmokeSphere.position.copy(camera.position);
   cameraSmokeMat.opacity = 0.88 * insideSmokeFade;
  } else {
   cameraSmokeSphere.visible = false;
  }
  // Update Milli's flat arena-clipped smoke walls (17 s duration, 50 dmg + 2x slow 1 s to enemies, 2x speed 1 s to allies, +30 HP heal to Milli every 5 s).
  milliWallHealCd = Math.max(0, milliWallHealCd - dt);
  for (let i = smokeWalls.length - 1; i >= 0; i--) {
   const w = smokeWalls[i];
   w.time -= dt;
   if (w.time <= 0) { removeSmokeWall(i); continue; }
   const fade = Math.min(1, w.time / 0.85, (SMOKE_WALL_SECONDS - w.time + 0.15) / 0.25);
   const solid = fade >= 0.99;
   if (w.coreMat.transparent === solid) { w.coreMat.transparent = !solid; w.coreMat.needsUpdate = true; }
   w.coreMat.opacity = solid ? 1.0 : fade;
   w.coreMat.depthWrite = solid;
   w.trimMat.opacity = 0.65 * fade;
   for (const [k, cd] of w.hitCd) {
    if (cd - dt <= 0) w.hitCd.delete(k);
    else w.hitCd.set(k, cd - dt);
   }
   // Local player crossing smoke wall:
   if (playerAlive()) {
    const cp = camera.position;
    if (cp.y >= -0.4 && cp.y <= 7.3 && pointToSegDist2D(cp.x, cp.z, w.x0, w.z0, w.x1, w.z1) <= 0.85) {
     if (w.team === myTeam()) {
      onWallBoost(1.0);
      if (w.ownerIsLocal && milliWallHealCd <= 0) {
       milliWallHealCd = SMOKE_WALL_HEAL_CD;
       healLocal(SMOKE_WALL_HEAL);
      }
     } else {
      onWallSlow(1.0);
      if (!w.hitCd.has('local')) {
       w.hitCd.set('local', 1.2);
       hurtLocal(SMOKE_WALL_DAMAGE, 'smokewall');
      }
     }
    }
   }
   // Bots crossing smoke wall (host/owner authoritative): allies get 2x speed 1 s, enemies get 2x slow 1 s + 50 dmg
   if (!isMp() || !isGuest()) {
    for (const b of bots) {
     if (!b.alive) continue;
     const bp = b.g.position;
     if (bp.y >= -0.4 && bp.y <= 7.2 && pointToSegDist2D(bp.x, bp.z, w.x0, w.z0, w.x1, w.z1) <= 0.85) {
      if (b.team === w.team) {
       b.milliWallBoostTime = Math.max(b.milliWallBoostTime || 0, 1.0);
      } else {
       b.milliWallSlowTime = Math.max(b.milliWallSlowTime || 0, 1.0);
       if (!w.hitCd.has(b)) {
        w.hitCd.set(b, 1.2);
        if (w.ownerIsLocal) damageBot(b, SMOKE_WALL_DAMAGE, false, new THREE.Vector3(0, 1, 0), bp, { weaponName: 'ДЫМ. СТЕНА', dot: true });
       }
      }
     }
    }
   }
  }
  // Update 6luX4's gravity orbs: parabolic drop with mass (22 m horizontal throw!) -> 0.7 s arming delay on landing/wall hit -> fixed-duration pull & hold!
  for (let i = gravOrbs.length - 1; i >= 0; i--) {
   const orb = gravOrbs[i];
   orb.age += dt;
   if (orb.phase === 'armed') {
    orb.armTimer -= dt;
    const pulse = 1 + 0.16 * Math.sin(orb.age * 22);
    orb.mesh.children[0].scale.setScalar(pulse);
    if (orb.warnRing) {
     orb.warnRing.visible = true;
     orb.warnRing.rotation.z += dt * 4.5;
     const frac = Math.max(0, orb.armTimer / GRAVITY_ARM_DELAY);
     orb.warnRing.scale.setScalar(0.35 + 0.65 * frac);
     if (orb.warnMat) orb.warnMat.opacity = 0.45 + 0.45 * (1 - frac);
    }
    if (orb.armTimer <= 0) {
     const pt = orb.p.clone();
     const nrm = orb.hitNormal.clone();
     scene.remove(orb.mesh);
     orb.mesh.traverse((m) => { if (m.isMesh) { m.geometry?.dispose?.(); m.material?.dispose?.(); } });
     gravOrbs.splice(i, 1);
     activateGravityVortex(pt, nrm, orb.team, orb.ownerIsLocal);
    }
    continue;
   }
   if (orb.age > 6.0) {
    scene.remove(orb.mesh);
    orb.mesh.traverse((m) => { if (m.isMesh) { m.geometry?.dispose?.(); m.material?.dispose?.(); } });
    gravOrbs.splice(i, 1);
    continue;
   }
   // Mid-point gravity integration: horizontal throw from y=1.7 lands at EXACTLY 22.0 m!
   // NEVER activates in mid-air — only arms upon touching a solid surface (wall/floor/roof) or ground plane!
   const vyPrev = orb.v.y;
   orb.v.y -= GRAVITY_ORB_GRAVITY * dt;
   const stepVec = new THREE.Vector3(orb.v.x * dt, 0.5 * (vyPrev + orb.v.y) * dt, orb.v.z * dt);
   const stepLen = stepVec.length();
   const dir = stepLen > 1e-6 ? stepVec.clone().divideScalar(stepLen) : new THREE.Vector3(0, -1, 0);
   let hitPoint = null, hitNormal = new THREE.Vector3(0, 1, 0);
   if (solids.length) {
    ray.set(orb.p, dir);
    ray.far = stepLen + 0.16;
    const wh = ray.intersectObjects(solids, false)[0];
    ray.far = Infinity;
    if (wh) {
     hitPoint = wh.point.clone();
     if (wh.face) {
      hitNormal = wh.face.normal.clone().transformDirection(wh.object.matrixWorld).normalize();
      if (hitNormal.dot(dir) > 0) hitNormal.negate();
     } else {
      hitNormal = dir.clone().negate();
     }
    }
   }
   // Ground plane fallback (y = 0.08) so horizontal throw lands reliably even without floor mesh!
   if (!hitPoint && orb.p.y + stepVec.y <= 0.08) {
    const denom = Math.max(1e-5, orb.p.y - (orb.p.y + stepVec.y));
    const frac = THREE.MathUtils.clamp((orb.p.y - 0.08) / denom, 0, 1);
    hitPoint = orb.p.clone().addScaledVector(stepVec, frac);
    hitPoint.y = 0.08;
    hitNormal = new THREE.Vector3(0, 1, 0);
   }
   if (hitPoint) {
    // Enter 0.7 s armed phase right at impact point before activating pull!
    orb.p.copy(hitPoint);
    orb.v.set(0, 0, 0);
    orb.phase = 'armed';
    orb.armTimer = GRAVITY_ARM_DELAY;
    orb.hitNormal.copy(hitNormal);
    orb.mesh.position.copy(orb.p);
    if (orb.warnRing) {
     orb.warnRing.visible = true;
     orb.warnRing.position.set(0, Math.max(0.04, 0.08 - orb.p.y), 0);
    }
    fx?.flash?.(orb.p, 0xff7ae0, 1.4, 0.18);
    sound?.('click', orb.p, 0.8);
   } else {
    orb.p.add(stepVec);
    orb.mesh.position.copy(orb.p);
   }
  }
  // Update pink vortex fixed-duration pull & center hold + ZERO overlap separation!
  for (let i = gravPulls.length - 1; i >= 0; i--) {
   const batch = gravPulls[i];
   batch.remaining -= dt;
   let anyActive = false;
   for (const item of batch.items) {
    if (!item.active || !item.bot?.alive) { item.active = false; continue; }
    item.time -= dt;
    if (item.time <= 0) { item.active = false; continue; }
    const p = item.bot.g.position;
    const dx = item.tx - p.x, dz = item.tz - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.08) {
     const step = Math.min(dist, GRAVITY_PULL_SPEED * dt);
     const nx = p.x + (dx / dist) * step;
     const nz = p.z + (dz / dist) * step;
     if (isBlockedPos(nx, nz, p.y)) {
      // Wall collision -> stun & hold in place for remainder of fixed vortex duration!
      item.tx = p.x;
      item.tz = p.z;
      item.arrived = true;
      item.bot.slowTime = Math.max(item.bot.slowTime || 0, 4);
      item.bot.stunTime = Math.max(item.bot.stunTime || 0, Math.max(0.85, item.time));
      item.bot.stunColor = 0xff6ec7;
      fx?.sparks?.(p.clone().add(new THREE.Vector3(0, 1.2, 0)), null, 'heal', 14, 4.5);
     } else {
      p.x = nx;
      p.z = nz;
     }
    } else {
     // Reached center slot -> HOLD pinned at center for remaining fixed duration (0.30 s from edge, longer if started closer!)
     p.x = item.tx;
     p.z = item.tz;
     item.arrived = true;
     item.bot.stunTime = Math.max(item.bot.stunTime || 0, Math.min(item.time, 0.25));
     item.bot.stunColor = 0xff6ec7;
    }
    item.bot.repath = 0;
    anyActive = true;
   }
   // Pairwise non-overlapping separation & side-by-side stun when 2+ enemies are pulled into center!
   for (let a = 0; a < batch.items.length; a++) {
    const ia = batch.items[a];
    if (!ia.active || !ia.bot?.alive) continue;
    for (let b = a + 1; b < batch.items.length; b++) {
     const ib = batch.items[b];
     if (!ib.active || !ib.bot?.alive) continue;
     const pa = ia.bot.g.position, pb = ib.bot.g.position;
     const dx = pb.x - pa.x, dz = pb.z - pa.z;
     const d = Math.hypot(dx, dz);
     if (d < GRAVITY_MIN_SEP) {
      const ux = d > 1e-4 ? dx / d : Math.cos(a * 1.7 + b);
      const uz = d > 1e-4 ? dz / d : Math.sin(a * 1.7 + b);
      const push = (GRAVITY_MIN_SEP - d) * 0.5 + 0.01;
      const nax = pa.x - ux * push, naz = pa.z - uz * push;
      const nbx = pb.x + ux * push, nbz = pb.z + uz * push;
      if (!isBlockedPos(nax, naz, pa.y)) { pa.x = nax; pa.z = naz; }
      if (!isBlockedPos(nbx, nbz, pb.y)) { pb.x = nbx; pb.z = nbz; }
     }
     if (d < GRAVITY_MIN_SEP + 0.16 && (!ia.stunnedPeer || !ib.stunnedPeer)) {
      ia.stunnedPeer = true;
      ib.stunnedPeer = true;
      for (const bot of [ia.bot, ib.bot]) {
       bot.slowTime = Math.max(bot.slowTime || 0, 4);
       bot.stunTime = Math.max(bot.stunTime || 0, Math.max(0.85, batch.remaining));
       bot.stunColor = 0xff6ec7;
       fx?.sparks?.(bot.g.position.clone().add(new THREE.Vector3(0, 1.2, 0)), null, 'heal', 14, 4.5);
      }
     }
    }
    // Also never overlap with the local player if local player is near center!
    if (playerAlive()) {
     const pa = ia.bot.g.position;
     const dx = pa.x - camera.position.x, dz = pa.z - camera.position.z;
     const d = Math.hypot(dx, dz);
     if (d < GRAVITY_MIN_SEP) {
      const ux = d > 1e-4 ? dx / d : 1;
      const uz = d > 1e-4 ? dz / d : 0;
      const nax = camera.position.x + ux * GRAVITY_MIN_SEP;
      const naz = camera.position.z + uz * GRAVITY_MIN_SEP;
      if (!isBlockedPos(nax, naz, pa.y)) { pa.x = nax; pa.z = naz; }
     }
    }
   }
   if (!anyActive || batch.remaining <= 0) gravPulls.splice(i, 1);
  }
  for (let i = gravVortexes.length - 1; i >= 0; i--) {
   const v = gravVortexes[i];
   v.life -= dt;
   const u = 1 - Math.max(0, v.life) / v.maxLife;
   v.ring1.rotation.z += dt * 7;
   v.ring2.rotation.x += dt * 9;
   v.ring1.scale.setScalar(Math.max(0.15, 1 - u * 0.72));
   v.ring2.scale.setScalar(Math.max(0.15, 1 - u * 0.65));
   v.domeMat.opacity = 0.26 * (1 - u);
   v.ringMat.opacity = 0.88 * (1 - u);
   if (v.life <= 0) {
    scene.remove(v.group);
    v.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    gravVortexes.splice(i, 1);
   }
  }
  // Update 6luX4's E Pink Redirectable Flashbangs
  for (let i = luxFlashes.length - 1; i >= 0; i--) {
   const f = luxFlashes[i];
   f.age += dt;
   if (f.vis.body && !f.landed) {
    f.vis.body.rotation.y += dt * 4.5;
    f.vis.body.rotation.x += dt * 3.2;
   }
   f.vis.ring.lookAt(camera.position);
   f.vis.ring.rotation.z += dt * 5;
   if (f.phase === 'thrown') {
    f.fuse -= dt;
    if (!f.landed) {
     f.v.y -= 8.5 * dt;
     const step = f.v.clone().multiplyScalar(dt);
     const len = step.length();
     if (len > 1e-5) {
      const dir = step.clone().divideScalar(len);
      const r = new THREE.Raycaster(f.p, dir, 0, len + 0.14);
      const hits = solids.length ? r.intersectObjects(solids, false) : [];
      if (hits.length) {
       const h = hits[0];
       const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize() : dir.clone().negate();
       f.p.copy(h.point).addScaledVector(n, 0.18);
       const vn = f.v.dot(n);
       if (vn < 0) f.v.addScaledVector(n, -1.6 * vn);
       f.v.multiplyScalar(0.58);
       if (n.y > 0.6 && f.v.lengthSq() < 2.2) {
        f.landed = true;
        f.v.set(0, 0, 0);
        f.p.y = Math.max(f.p.y, 0.45);
       }
      } else {
       f.p.add(step);
      }
     }
     if (f.p.y < 0.45) { f.p.y = 0.45; f.v.set(0, 0, 0); f.landed = true; }
    }
    f.vis.g.position.copy(f.p);
    f.vis.beamMat.opacity = 0.36 + 0.18 * Math.sin(f.age * 12);
    f.vis.aura.scale.setScalar(1 + 0.14 * Math.sin(f.age * 10));
    if (f.fuse <= 0) {
     onLuxFlashExplode?.({ p: f.p.clone(), team: f.team, theme: 'lux' });
     removeLuxFlash(i);
    }
   } else if (f.phase === 'redirecting') {
    const toT = f.target.clone().sub(f.p);
    const dist = toT.length();
    const move = 26.0 * dt;
    if (dist <= move + 0.08) {
     f.p.copy(f.target);
     f.phase = 'primed';
     f.fuse = LUX_FLASH_REDIRECT_FUSE; // Exact 0.5 s fuse upon reaching redirected target!
     fx?.flash?.(f.p.clone(), 0xff46d4, 1.8, 0.2);
     fx?.sparks?.(f.p.clone(), null, 'heal', 14, 4.8);
    } else {
     f.p.addScaledVector(toT.divideScalar(dist), move);
     if (Math.random() < 0.7) fx?.sparks?.(f.p.clone(), null, 'heal', 2, 2.0);
    }
    f.vis.g.position.copy(f.p);
    f.vis.beamMat.opacity = 0.82;
    f.vis.aura.scale.setScalar(1.35);
   } else if (f.phase === 'primed') {
    f.fuse -= dt;
    const pulse = 1.2 + 0.45 * Math.sin(f.age * 28);
    f.vis.g.position.copy(f.p);
    f.vis.aura.scale.setScalar(pulse);
    f.vis.beamMat.opacity = 0.78 + 0.2 * Math.sin(f.age * 28);
    if (f.fuse <= 0) {
     onLuxFlashExplode?.({ p: f.p.clone(), team: f.team, theme: 'lux' });
     removeLuxFlash(i);
    }
   }
  }
  localMaskTime=Math.max(0,localMaskTime-dt);
  playerConfusionTime=Math.max(0,playerConfusionTime-dt);
  remoteConfusionTime=Math.max(0,remoteConfusionTime-dt);
  if(!remote()?.alive)remoteConfusionTime=0;
  let anyMasked=false;
  for(const b of bots){
   b.confusionTime=Math.max(0,(b.confusionTime||0)-dt);
   if(b.confusionTime>0&&b.alive)anyMasked=true;
  }
  const selfDisoriented=playerConfusionTime>0;
  if(!anyMasked)localMaskTime=0;
  // Solo: affected enemy bots are visible as pink props. Multiplayer: only the
  // affected player's client sees *every* participant (friend and foe) in that guise.
  for(const b of bots)setBotDisguise(b,b.alive&&(selfDisoriented||(!isMp()&&b.confusionTime>0)));
  remote()?.setDisguised?.(selfDisoriented);
  while(markers.length<bots.length+1){const m=xrayMarker();scene.add(m);markers.push(m);}
  for(let i=0;i<markers.length;i++){
   const b=bots[i],m=markers[i];
   m.visible=!!(b?canXray(b):i===bots.length&&canXrayRemote());
   if(m.visible)m.position.copy(b?b.g.position:remote().g.position);
  }
  if(selfDisoriented){status.style.display='block';status.className='agent-status mask';status.textContent=`РОЗОВАЯ ПУТАНИЦА · ${playerConfusionTime.toFixed(1)} С · ДРУЖЕСТВЕННЫЙ ОГОНЬ`;}
  else if(!isMp()&&anyMasked){status.style.display='block';status.className='agent-status mask';status.textContent=`6luX4 · РОЗОВАЯ ПУТАНИЦА · ${localMaskTime.toFixed(1)} С`;}
  else status.style.display='none';
 }
 function clearPersonal(){playerConfusionTime=0;remote()?.setDisguised?.(false);for(const b of bots)setBotDisguise(b,false);status.style.display='none';}
 function reset(){for(const team of [...smokes.keys()])removeSmoke(team);cameraSmokeSphere.visible=false;smokeReveals.clear();while(smokeWalls.length)removeSmokeWall(smokeWalls.length-1);while(gravOrbs.length){const o=gravOrbs.pop();scene.remove(o.mesh);}while(gravVortexes.length){const v=gravVortexes.pop();scene.remove(v.group);}while(luxFlashes.length)removeLuxFlash(luxFlashes.length-1);gravPulls.length=0;milliWallHealCd=0;localMaskTime=0;remoteConfusionTime=0;clearPersonal();for(const b of bots)b.confusionTime=0;for(const m of markers)m.visible=false;}
 return {smoke,receiveSmoke,castSmokeWall,receiveSmokeWall,castGravityOrb,receiveGravityOrb,throwGravityOrb:(p,d,team)=>spawnGravityOrb(p,d,team,false),castLuxFlash,hasActiveLuxFlash,redirectLuxFlash,receiveLuxFlashSpawn,receiveLuxFlashRedirect,mask,receiveMask,update,reset,clearPersonal,obscure,canXray,canXrayRemote,isDisoriented:()=>playerConfusionTime>0,isRemoteDisoriented:()=>remoteConfusionTime>0,
  inspect:()=>({smokeTime:smokes.get(myTeam())?.time||0,smokeWalls:smokeWalls.length,gravOrbs:gravOrbs.length,luxFlashes:luxFlashes.length,maskTime:localMaskTime,playerConfusionTime,smokeRadius:SMOKE_RADIUS,xrayRadius:XRAY_RADIUS,maskRadius:MASK_RADIUS,gravityRadius:GRAVITY_ORB_RADIUS,confused:bots.filter(b=>b.confusionTime>0).length,xrayCount:markers.filter(m=>m.visible).length})};
}
