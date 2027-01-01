// Brock ("БРОК" / Rocketeer) — Rocket Launcher agent module:
// - Primary Weapon (Slot 3: 4-Barrel Rocket Launcher, 4 rockets):
//   * Speed = +25% faster than Toy Blaster balls (56 * 1.25 = 70.0 m/s), max flight = 27.0 m.
//   * Hitbox matches Dual Pistols (0.27 m) and is +20% wider horizontally (0.324 m).
//   * On hitting any wall, floor, box, enemy, or reaching 27.0 m: explodes in a 2.0 m blast sphere
//     AND ALWAYS leaves a ground-level 2.0 m fire puddle for 3.0 s dealing 40 HP/s!
// - E Ability (5 pts, "Ракетный прыжок"): blasts directly beneath his feet like Dinoded's dynamite,
//   launching him into the air (7 m peak + horizontal flight boost) with zero self-damage!
// - Q Ability (7 pts, "Мегаракета"): loads an oversized Mega-Rocket (1.5x radius/hitbox, +25% speed = 87.5 m/s,
//   1.5x blast sphere = 3.0 m, 1.5x fire puddle = 3.0 m) that DESTROYS walls inside its blast radius!
// - X Ultimate (9 pts, "Ракетный дождь"): hold LMB to aim a Dinoded-style 3D parabolic arc + 7-cell radius
//   ground zone; release LMB to rain 34 lobbed rockets over 4.0 s guaranteeing 100% coverage of every point!
import * as THREE from 'three';
import { computeBlastImpulse } from './dinoded-agent.js';

export const BROCK_ROCKET_SPEED = 56.0 * 1.25 * 1.12; // 78.4 m/s (+25% over Toy Blaster, then +12%!)
export const BROCK_ROCKET_RANGE = 33.0;             // Exact 33 m flight range
export const BROCK_ROCKET_HIT_H = 0.27;             // Same base hitbox as Dual Pistols (DUAL_ORB_RADIUS = 0.27 m)
export const BROCK_ROCKET_HIT_W = 0.27 * 1.2;       // +20% wider horizontal hitbox (0.324 m)
export const BROCK_ROCKET_DMG = 120;
export const BROCK_BLAST_R = 2.0;                   // 2.0 m explosion sphere radius
export const BROCK_FIRE_R = 2.0;                    // 2.0 m fire puddle radius
export const BROCK_FIRE_DUR = 3.0;                  // 3.0 s fire puddle lifetime
export const BROCK_FIRE_DPS = 40.0;                 // 40 HP/s fire puddle burn
export const BROCK_RATE_MS = 580;
export const BROCK_CAP = 5;                         // 5 rockets in magazine

export const BROCK_Q_COST = 7;                      // Mega-Rocket (7 pts)
export const BROCK_MEGA_SCALE = 1.5 * 1.2;          // 1.8x (+20% larger!): rocket, blast (3.6 m), wall break (3.6 m), fire puddle (3.6 m)
export const BROCK_MEGA_SPEED = BROCK_ROCKET_SPEED * 1.25; // 98.0 m/s (+25% faster than normal rocket, +12% over previous 87.5 m/s!)
export const BROCK_MEGA_DMG = 165;
export const BROCK_MEGA_KNOCKBACK_MUL = 0.8;        // 20% weaker knockback than Dinoded's dynamite (0.80x computeBlastImpulse!)

export const BROCK_E_COST = 5;                      // Rocket Jump (5 pts)
export const BROCK_E_FUSE = 0.4;                    // 0.4 s invisible Dinoded-style charge under feet before blasting!
export const BROCK_E_JUMP_FORCE = 1.5;              // 1.5x stronger rocket jump impulse!
export const BROCK_E_JUMP_VY = Math.sqrt(2 * 16.0 * 7.0) * BROCK_E_JUMP_FORCE;
export const BROCK_E_HORIZ_BOOST = 9.5 * BROCK_E_JUMP_FORCE;
export const BROCK_E_BLAST_R = 4.5;                 // Matches Dinoded stick radius (4.5 m) so running for 0.4 s still launches strongly horizontally!
export const BROCK_E_DMG = 80;

export const BROCK_ULT_COST = 9;                    // Rocket Rain (9 pts)
export const BROCK_ULT_RADIUS = 7.0;                // 7-cell radius zone (14 m diameter!)
export const BROCK_ULT_RANGE = 29.0;                // Max targeting range
export const BROCK_ULT_DURATION = 3.0;              // 3.0 s continuous lobbed rocket barrage from launcher!
export const BROCK_ULT_ROCKET_R = 4.4;              // 2x larger blast radius per ult rocket (4.4 m!)
export const BROCK_ULT_ROCKET_DMG = 80;

const ULT_GRAVITY = 36.0;
const UP_AXIS = new THREE.Vector3(0, 1, 0);
const DOWN_AXIS = new THREE.Vector3(0, -1, 0);

// Deterministic 100%-coverage optimal pattern for R = 7.0 m with 2x blast radius r = 4.4 m!
// 1 center + 8 outer ring = 9 rockets total (nearly 4x fewer than 34!), mathematically guaranteeing
// every single point inside radius 7.0 m lies within <= 3.95 m (< 4.4 m blast radius) of >= 1 rocket!
export function generateRocketRainOffsets(radius = BROCK_ULT_RADIUS, seed = 1) {
  let s = (Math.floor(seed * 9973) || 1337) >>> 0;
  const rng = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pts = [{ dx: (rng() - 0.5) * 0.34, dz: (rng() - 0.5) * 0.34 }];
  const outerCount = 8;
  const ringR = radius * 0.57; // ~3.99 m -> worst boundary distance <= 3.93 m < 4.4 m!
  const basePhase = rng() * Math.PI * 2;
  for (let i = 0; i < outerCount; i++) {
    const a = basePhase + (i / outerCount) * Math.PI * 2 + (rng() - 0.5) * 0.11;
    const rr = ringR + (rng() - 0.5) * 0.30;
    pts.push({ dx: Math.cos(a) * rr, dz: Math.sin(a) * rr });
  }
  // Fisher-Yates shuffle so the 9 big rockets rain organically across the whole 7-cell zone!
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp;
  }
  return pts;
}

let firePoolTex = null;
let flameBladeTex = null;
function getFirePoolTexture() {
  if (firePoolTex || typeof document === 'undefined') return firePoolTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(64, 64, 5, 64, 64, 64);
  grad.addColorStop(0.0, 'rgba(255, 246, 176, 0.96)');
  grad.addColorStop(0.32, 'rgba(255, 146, 26, 0.90)');
  grad.addColorStop(0.68, 'rgba(224, 52, 14, 0.78)');
  grad.addColorStop(0.90, 'rgba(92, 20, 8, 0.45)');
  grad.addColorStop(1.0, 'rgba(24, 6, 2, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  firePoolTex = new THREE.CanvasTexture(c);
  firePoolTex.colorSpace = THREE.SRGBColorSpace;
  return firePoolTex;
}
function getFlameBladeTexture() {
  if (flameBladeTex || typeof document === 'undefined') return flameBladeTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(32, 96, 4, 32, 74, 54);
  grad.addColorStop(0.0, 'rgba(255, 255, 224, 1)');
  grad.addColorStop(0.40, 'rgba(255, 175, 42, 0.92)');
  grad.addColorStop(0.76, 'rgba(235, 58, 14, 0.55)');
  grad.addColorStop(1.0, 'rgba(180, 20, 0, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 128);
  flameBladeTex = new THREE.CanvasTexture(c);
  flameBladeTex.colorSpace = THREE.SRGBColorSpace;
  return flameBladeTex;
}

// Shared pooled rocket geometries/materials for buttery 60+ FPS even during 34-rocket Ultimate!
let sharedRocketAssets = null;
function getRocketAssets() {
  if (sharedRocketAssets) return sharedRocketAssets;
  sharedRocketAssets = {
    bodyGeo: new THREE.CylinderGeometry(0.11, 0.125, 0.54, 10),
    noseGeo: new THREE.ConeGeometry(0.115, 0.24, 10),
    finGeo: new THREE.BoxGeometry(0.28, 0.16, 0.028),
    flameGeo: new THREE.ConeGeometry(0.11, 0.40, 8),
    ringGeo: new THREE.RingGeometry(0.84, 1.0, 28),
    blastGeo: new THREE.SphereGeometry(1, 18, 14),
    coreGeo: new THREE.SphereGeometry(0.62, 14, 10),
    puddleGeo: new THREE.CircleGeometry(1, 28),
    flamePlaneGeo: new THREE.PlaneGeometry(0.52, 0.96),
    bodyMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.45 }),
    noseMat: new THREE.MeshStandardMaterial({ color: 0xe62946, emissive: 0x701020, emissiveIntensity: 0.35, roughness: 0.28 }),
    megaBodyMat: new THREE.MeshStandardMaterial({ color: 0xff8c1a, emissive: 0xff4500, emissiveIntensity: 0.95, roughness: 0.22 }),
    megaNoseMat: new THREE.MeshStandardMaterial({ color: 0xffe047, emissive: 0xffae00, emissiveIntensity: 1.1, roughness: 0.2 }),
    finMat: new THREE.MeshStandardMaterial({ color: 0x263452, roughness: 0.45 }),
    flameMat: new THREE.MeshBasicMaterial({ color: 0xffd147, transparent: true, opacity: 0.92, toneMapped: false }),
    megaFlameMat: new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0.96, toneMapped: false }),
  };
  sharedRocketAssets.bodyGeo.rotateX(Math.PI / 2);
  sharedRocketAssets.noseGeo.rotateX(Math.PI / 2);
  sharedRocketAssets.flameGeo.rotateX(-Math.PI / 2);
  sharedRocketAssets.ringGeo.rotateX(-Math.PI / 2);
  sharedRocketAssets.puddleGeo.rotateX(-Math.PI / 2);
  return sharedRocketAssets;
}

function buildRocketMesh(mega = false) {
  const a = getRocketAssets();
  const g = new THREE.Group();
  const body = new THREE.Mesh(a.bodyGeo, mega ? a.megaBodyMat : a.bodyMat);
  const nose = new THREE.Mesh(a.noseGeo, mega ? a.megaNoseMat : a.noseMat);
  nose.position.z = 0.38;
  const fin1 = new THREE.Mesh(a.finGeo, a.finMat);
  fin1.position.z = -0.22;
  const fin2 = new THREE.Mesh(a.finGeo, a.finMat);
  fin2.position.z = -0.22;
  fin2.rotation.z = Math.PI / 2;
  const flame = new THREE.Mesh(a.flameGeo, mega ? a.megaFlameMat : a.flameMat);
  flame.position.z = -0.44;
  g.add(body, nose, fin1, fin2, flame);
  g.scale.setScalar(mega ? BROCK_MEGA_SCALE : 1.0);
  g.traverse((m) => (m.raycast = () => {}));
  g.userData.flame = flame;
  return g;
}

export function createBrockAgent(o) {
  const rockets = [];     // Straight rockets (primary & Q Mega-Rocket)
  const ultRockets = [];  // Lobbed high-arc rockets from X Ultimate
  const barrages = [];    // Active 4.0 s Rocket Rain spawners
  const puddles = [];     // Ground-level 3.0 s fire puddles (40 DPS)
  const blasts = [];      // Expanding fiery blast spheres
  const jumpCharges = []; // E Ability invisible 0.4 s delayed Dyna-Jump charges dropped beneath feet!

  let megaArmed = false;
  let ultPrepared = false; // Pressed X -> ready to hold LMB to aim
  let ultAiming = false;   // Holding LMB -> live 3D parabolic projection + 7-cell target ring!
  let ultSeq = 1;

  const ray = new THREE.Raycaster();
  const downRay = new THREE.Raycaster();
  const tmpV = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const aimStart = new THREE.Vector3();
  const aimTarget = new THREE.Vector3();

  // ── Live 3D Dinoded-style Aiming Projection for X Ultimate (7-cell radius!) ──
  const projGroup = new THREE.Group();
  projGroup.visible = false;
  o.scene.add(projGroup);
  const ARC_DOTS = 24;
  const arcDots = [];
  const arcDotGeo = new THREE.SphereGeometry(0.11, 8, 6);
  const arcDotMat = new THREE.MeshBasicMaterial({ color: 0xff7b29, transparent: true, opacity: 0.92, toneMapped: false });
  for (let i = 0; i < ARC_DOTS; i++) {
    const dot = new THREE.Mesh(arcDotGeo, arcDotMat);
    dot.raycast = () => {};
    projGroup.add(dot);
    arcDots.push(dot);
  }
  const targetMarker = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.955, 1.0, 48),
    new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
  );
  outerRing.rotation.x = -Math.PI / 2;
  const midRing = new THREE.Mesh(
    new THREE.RingGeometry(0.49, 0.52, 36),
    new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
  );
  midRing.rotation.x = -Math.PI / 2;
  const fillDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: 0xff4518, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }),
  );
  fillDisc.rotation.x = -Math.PI / 2;
  outerRing.raycast = midRing.raycast = fillDisc.raycast = () => {};
  targetMarker.add(outerRing, midRing, fillDisc);
  targetMarker.scale.setScalar(BROCK_ULT_RADIUS);
  projGroup.add(targetMarker);

  function getSolidRaycastTargets() {
    const src = o.solids || [];
    const out = [];
    for (let i = 0; i < src.length; i++) {
      const m = src[i];
      if (!m || m.userData?.oneWayBarrier || m.material?.visible === false) continue;
      out.push(m);
    }
    return out;
  }

  function sampleGroundY(x, z, refY = 6) {
    downRay.set(new THREE.Vector3(x, Math.max(refY + 4, 8), z), DOWN_AXIS);
    downRay.far = Math.max(24, refY + 14);
    const hit = downRay.intersectObjects(getSolidRaycastTargets(), false)[0];
    if (hit) return hit.point.y;
    return Math.max(0, o.groundAt?.(x, z, 0) ?? 0);
  }

  // Drop straight down from actual explosion height so a wall-hit fire puddle ALWAYS sits on the floor
  // (works BOTH above ground AND inside the Batteries underground tunnel where y < 0!).
  function sampleFloorBelow(x, y, z) {
    const startY = y + 0.08;
    downRay.set(new THREE.Vector3(x, startY, z), DOWN_AXIS);
    downRay.far = 18;
    const hit = downRay.intersectObjects(o.solids || [], false)[0];
    if (hit) return hit.point.y;
    const raw = o.groundAtRaw ? o.groundAtRaw(x, z, y) : (o.groundAt?.(x, z, Math.max(0, y)) ?? 0);
    return Number.isFinite(raw) ? raw : 0;
  }

  function computeUltLobVelocity(start, target) {
    const dx = target.x - start.x, dz = target.z - start.z;
    const hDist = Math.hypot(dx, dz);
    const flightTime = THREE.MathUtils.clamp(0.78 + hDist * 0.020, 0.78, 1.28);
    const vx = dx / flightTime;
    const vz = dz / flightTime;
    const vy = (target.y - start.y + 0.5 * ULT_GRAVITY * flightTime * flightTime) / flightTime;
    return { v: new THREE.Vector3(vx, vy, vz), flightTime };
  }

  function computeUltAimPoint() {
    const camPos = o.camera.position;
    const camDir = new THREE.Vector3();
    o.camera.getWorldDirection(camDir);
    const footY = Math.max(0, camPos.y - 1.7);
    const playerBase = new THREE.Vector3(camPos.x, footY, camPos.z);

    ray.set(camPos, camDir);
    ray.far = BROCK_ULT_RANGE + 6;
    const hits = ray.intersectObjects(getSolidRaycastTargets(), false);
    let pt = null;
    if (hits.length > 0 && hits[0].distance >= 1.2) {
      const h = hits[0];
      const hd = Math.hypot(h.point.x - playerBase.x, h.point.z - playerBase.z);
      if (hd <= BROCK_ULT_RANGE) {
        pt = new THREE.Vector3(h.point.x, sampleGroundY(h.point.x, h.point.z, h.point.y), h.point.z);
      }
    }
    if (!pt) {
      const pitch = Math.asin(THREE.MathUtils.clamp(camDir.y, -0.99, 0.99));
      const desiredDist = THREE.MathUtils.clamp(
        pitch < -0.04 ? Math.min(BROCK_ULT_RANGE, (camPos.y - footY) / Math.max(0.08, -Math.tan(pitch))) : BROCK_ULT_RANGE * (0.72 + Math.max(0, pitch) * 0.45),
        2.5,
        BROCK_ULT_RANGE,
      );
      const flat = new THREE.Vector3(camDir.x, 0, camDir.z);
      if (flat.lengthSq() < 1e-5) flat.set(0, 0, -1); else flat.normalize();
      const tx = camPos.x + flat.x * desiredDist;
      const tz = camPos.z + flat.z * desiredDist;
      pt = new THREE.Vector3(tx, sampleGroundY(tx, tz, footY + 4), tz);
    }
    const ddx = pt.x - playerBase.x, ddz = pt.z - playerBase.z;
    const hd = Math.hypot(ddx, ddz);
    if (hd > BROCK_ULT_RANGE) {
      const k = BROCK_ULT_RANGE / hd;
      pt.x = playerBase.x + ddx * k;
      pt.z = playerBase.z + ddz * k;
      pt.y = sampleGroundY(pt.x, pt.z, pt.y + 4);
    }
    aimStart.copy(camPos).add(new THREE.Vector3(0, -0.15, 0));
    aimTarget.copy(pt);
    return { start: aimStart, target: aimTarget };
  }

  function updateUltProjection() {
    if (!ultAiming) {
      projGroup.visible = false;
      return;
    }
    const { start, target } = computeUltAimPoint();
    const { v, flightTime } = computeUltLobVelocity(start, target);
    projGroup.visible = true;
    for (let i = 0; i < ARC_DOTS; i++) {
      const frac = (i + 1) / (ARC_DOTS + 1);
      const t = frac * flightTime;
      arcDots[i].position.set(
        start.x + v.x * t,
        start.y + v.y * t - 0.5 * ULT_GRAVITY * t * t,
        start.z + v.z * t,
      );
    }
    targetMarker.position.set(target.x, Math.max(0.06, target.y + 0.08), target.z);
  }

  function spawnBlastFx(pos, radius, isMega = false) {
    const a = getRocketAssets();
    const g = new THREE.Group();
    g.position.copy(pos);
    const outerMat = new THREE.MeshBasicMaterial({
      color: isMega ? 0xff3b00 : 0xff6b1a,
      transparent: true,
      opacity: isMega ? 0.88 : 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: isMega ? 0xffffff : 0xffe066,
      transparent: true,
      opacity: isMega ? 0.98 : 0.92,
      depthWrite: false,
      toneMapped: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: isMega ? 0xffe047 : 0xff922b,
      transparent: true,
      opacity: isMega ? 0.95 : 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const outer = new THREE.Mesh(a.blastGeo, outerMat);
    const core = new THREE.Mesh(a.coreGeo, coreMat);
    const ring = new THREE.Mesh(a.ringGeo, ringMat);
    ring.position.y = Math.max(0.06 - pos.y, -0.35);
    outer.raycast = core.raycast = ring.raycast = () => {};
    g.add(outer, core, ring);

    // Extra heavy Mega-Rocket shockwave dome, secondary crimson pressure ring & fiery vertical column!
    let smokeDome = null, smokeMat = null, ring2 = null, ring2Mat = null, plume = null, plumeMat = null;
    if (isMega) {
      smokeMat = new THREE.MeshBasicMaterial({
        color: 0x5c1808,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      smokeDome = new THREE.Mesh(a.blastGeo, smokeMat);
      ring2Mat = new THREE.MeshBasicMaterial({
        color: 0xff4518,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      ring2 = new THREE.Mesh(a.ringGeo, ring2Mat);
      ring2.position.y = ring.position.y + 0.14;
      plumeMat = new THREE.MeshBasicMaterial({
        color: 0xffa028,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      plume = new THREE.Mesh(a.coreGeo, plumeMat);
      plume.scale.set(0.65, 1.9, 0.65);
      plume.position.y = radius * 0.35;
      smokeDome.raycast = ring2.raycast = plume.raycast = () => {};
      g.add(smokeDome, ring2, plume);
      o.fx?.flash?.(pos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xff6218, 4.8, 0.55);
    }

    o.scene.add(g);
    blasts.push({
      g, outer, core, ring, outerMat, coreMat, ringMat,
      smokeDome, smokeMat, ring2, ring2Mat, plume, plumeMat,
      isMega, radius, age: 0, dur: isMega ? 0.68 : 0.34,
    });
  }

  function spawnFirePuddle(x, y, z, radius, duration, team, ownerIsLocal, isUlt = false) {
    const a = getRocketAssets();
    const g = new THREE.Group();
    const gy = y + 0.04;
    g.position.set(x, gy, z);
    const discMat = new THREE.MeshBasicMaterial({
      map: getFirePoolTexture(),
      color: 0xff8c2a,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const disc = new THREE.Mesh(a.puddleGeo, discMat);
    disc.scale.setScalar(radius);
    disc.raycast = () => {};
    g.add(disc);

    // Animated low flame tongues sitting right on the ground puddle
    const flames = [];
    const fTex = getFlameBladeTexture();
    const fMat = new THREE.MeshBasicMaterial({
      map: fTex,
      color: 0xffb347,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const fCount = isUlt ? 3 : (radius > 2.4 ? 7 : 5);
    for (let i = 0; i < fCount; i++) {
      const ang = (i / fCount) * Math.PI * 2 + (i % 2) * 0.4;
      const dist = radius * (0.25 + ((i * 37) % 10) * 0.055);
      const fm = new THREE.Mesh(a.flamePlaneGeo, fMat);
      fm.position.set(Math.cos(ang) * dist, 0.36, Math.sin(ang) * dist);
      fm.rotation.y = ang;
      fm.raycast = () => {};
      g.add(fm);
      flames.push({ m: fm, phase: i * 1.4 });
    }
    o.scene.add(g);
    puddles.push({
      g, discMat, fMat, flames,
      x, y: gy, z, radius,
      age: 0, dur: duration,
      team, ownerIsLocal,
      dpsAcc: 0,
    });
  }

  function applyBlastDamage(pos, radius, dmg, { team, ownerIsLocal, weaponLabel = 'РАКЕТНИЦА', knockback = 0, megaKnockback = false }) {
    const isLocalOwner = !!ownerIsLocal;
    if (isLocalOwner) {
      o.damageBushesInRadius?.(pos, radius, dmg, true);
      o.damageSdBoxesInRadius?.(pos, radius, dmg, true);
      let hitAny = false;
      for (const b of o.bots || []) {
        if (!b.alive || (b.team === team && !o.isDisoriented?.())) continue;
        const bp = b.g.position;
        const botFootY = bp.y + (b.jumpY || 0);
        const dist = Math.hypot(bp.x - pos.x, bp.z - pos.z);
        const dy = Math.abs((botFootY + 0.9) - pos.y);
        if (dist <= radius + 0.55 && dy <= radius + 1.1) {
          const dVec = new THREE.Vector3(bp.x - pos.x, 0.3, bp.z - pos.z).normalize();
          const kb = megaKnockback
            ? computeBlastImpulse(pos, radius + 0.65, BROCK_MEGA_KNOCKBACK_MUL, bp.x, botFootY, bp.z)
            : null;
          if (kb && !o.isGuest?.()) o.applyBotBlastImpulse?.(b, kb);
          o.damageBot?.(b, dmg, false, dVec, pos, { weapon: weaponLabel, hitFeedback: true, kb });
          hitAny = true;
        }
      }
      if (o.isMp?.()) {
        for (const r of o.enemyRemotes?.() || []) {
          if (!r?.alive || r.invulnerable) continue;
          const rp = r.g ? r.g.position : r.eye;
          if (!rp) continue;
          const dist = Math.hypot(rp.x - pos.x, rp.z - pos.z);
          const dy = Math.abs((rp.y + 0.85) - pos.y);
          if (dist <= radius + 0.55 && dy <= radius + 1.1) {
            const kb = megaKnockback
              ? computeBlastImpulse(pos, radius + 0.65, BROCK_MEGA_KNOCKBACK_MUL, rp.x, Math.max(0, rp.y), rp.z)
              : null;
            o.damageRemote?.(r, dmg, { weapon: weaponLabel, hitFeedback: true, kb });
            hitAny = true;
          }
        }
      }
      for (const gen of o.generators || []) {
        if (!gen || gen.health <= 0 || gen.enemy !== (team === 'blue')) continue;
        const gp = gen.g?.position;
        if (!gp) continue;
        if (Math.hypot(gp.x - pos.x, gp.z - pos.z) <= radius + 0.95 && Math.abs((gp.y + 0.65) - pos.y) <= radius + 1.65) {
          o.damageGen?.(gen, dmg);
          hitAny = true;
        }
      }
      if (hitAny && o.fx) o.fx.sparks(pos, null, 'bot', 8, 4.5);
    } else if (!o.isMp?.() && team !== o.myTeam?.() && o.playerAlive?.()) {
      // In MP, the authoritative owner already sends `{ t: 'dmg' }` via o.damageRemote — never double-apply locally!
      // Enemy rocket hitting local player (zero self-damage for own team!)
      const cp = o.camera.position;
      const dist = Math.hypot(cp.x - pos.x, cp.z - pos.z);
      const dy = Math.abs((cp.y - 0.85) - pos.y);
      if (dist <= radius + 0.48 && dy <= radius + 1.15) {
        o.hurtLocal?.(dmg, 'brock_rocket');
        if (megaKnockback) {
          const footY = Math.max(0, cp.y - 1.7);
          const kb = computeBlastImpulse(pos, radius + 0.65, BROCK_MEGA_KNOCKBACK_MUL, cp.x, footY, cp.z);
          if (kb) o.launchPlayer?.(kb.vx, kb.vy, kb.vz);
        } else if (knockback > 0) {
          const kx = cp.x - pos.x, kz = cp.z - pos.z;
          const kl = Math.hypot(kx, kz) || 1;
          o.launchPlayer?.((kx / kl) * knockback, 5.2, (kz / kl) * knockback);
        }
      }
    }
  }

  function detonateRocket(pos, { mega = false, team, ownerIsLocal, isUlt = false, dir = null }) {
    const blastR = isUlt ? BROCK_ULT_ROCKET_R : (mega ? BROCK_BLAST_R * BROCK_MEGA_SCALE : BROCK_BLAST_R);
    const fireR = mega ? BROCK_FIRE_R * BROCK_MEGA_SCALE : BROCK_FIRE_R;
    const dmg = isUlt ? BROCK_ULT_ROCKET_DMG : (mega ? BROCK_MEGA_DMG : BROCK_ROCKET_DMG);

    spawnBlastFx(pos, blastR, mega);
    if (mega) {
      o.fx?.sparks?.(pos, null, 'boom', 38, 10.5);
      o.fx?.sparks?.(pos.clone().add(new THREE.Vector3(0, 0.5, 0)), null, 'wall', 20, 8.2);
      o.sound?.('megaRocketBoom', pos, 1.0);
    } else {
      o.fx?.sparks?.(pos, null, 'boom', isUlt ? 18 : 16, isUlt ? 7.2 : 5.2);
      o.sound?.('boom', pos, isUlt ? 0.72 : 0.78);
    }

    // Mega-Rocket AND X Ultimate rockets destroy walls AND bushes inside their blast radius across ALL maps!
    // Only the local owner triggers wall/bush destruction and broadcasts exact authoritative coordinates (zero double-break drift in MP!)
    if ((mega || isUlt) && ownerIsLocal) {
      o.onDestroyWalls?.(pos, blastR, true);
      o.damageBushesInRadius?.(pos, blastR, 9999, true);
    }

    applyBlastDamage(pos, blastR, dmg, {
      team,
      ownerIsLocal,
      weaponLabel: mega ? 'МЕГАРАКЕТА' : isUlt ? 'РАКЕТНЫЙ ДОЖДЬ' : 'РАКЕТНИЦА',
      megaKnockback: mega,
    });

    // Regular, Mega, AND Ultimate rockets ALL leave a ground-level fire puddle (3 s, 40 HP/s)!
    const px = dir ? pos.x - dir.x * 0.25 : pos.x;
    const pz = dir ? pos.z - dir.z * 0.25 : pos.z;
    const gy = sampleFloorBelow(px, pos.y, pz);
    spawnFirePuddle(px, gy, pz, isUlt ? BROCK_FIRE_R : fireR, BROCK_FIRE_DUR, team, ownerIsLocal, isUlt);
  }

  function spawnStraightRocket({ pos, dir, mega = false, team, ownerIsLocal }) {
    const mesh = buildRocketMesh(mega);
    const d = dir.clone().normalize();
    mesh.position.copy(pos);
    mesh.lookAt(pos.clone().add(d));
    o.scene.add(mesh);
    const scale = mega ? BROCK_MEGA_SCALE : 1.0;
    rockets.push({
      mesh,
      p: pos.clone(),
      dir: d,
      speed: mega ? BROCK_MEGA_SPEED : BROCK_ROCKET_SPEED,
      traveled: 0,
      maxDist: BROCK_ROCKET_RANGE,
      hitW: BROCK_ROCKET_HIT_W * scale,
      hitH: BROCK_ROCKET_HIT_H * scale,
      mega,
      team,
      ownerIsLocal,
      age: 0,
    });
  }

  function fireRocket() {
    const isMega = megaArmed;
    if (isMega) {
      megaArmed = false;
      o.onConsumeQ?.();
    }
    const camPos = o.camera.position.clone();
    const dir = new THREE.Vector3();
    o.camera.getWorldDirection(dir).normalize();
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 1);
    const start = camPos.clone().addScaledVector(right, 0.24).addScaledVector(up, -0.10).addScaledVector(dir, 0.55);
    const team = o.myTeam?.() || 'blue';

    spawnStraightRocket({ pos: start, dir, mega: isMega, team, ownerIsLocal: true });
    o.sound?.(isMega ? 'megaRocketLaunch' : 'missileLaunch', null, isMega ? 1.0 : 0.76);
    if (o.isMp?.()) {
      o.send?.({
        t: 'brockRocket',
        p: start.toArray().map((n) => Number(n.toFixed(2))),
        d: dir.toArray().map((n) => Number(n.toFixed(3))),
        mega: isMega ? 1 : 0,
      });
    }
    return { mega: isMega };
  }

  function receiveRocket(m, senderTeam) {
    if (!m || !Array.isArray(m.p) || !Array.isArray(m.d)) return;
    const pos = new THREE.Vector3(Number(m.p[0]) || 0, Number(m.p[1]) || 1.4, Number(m.p[2]) || 0);
    const dir = new THREE.Vector3(Number(m.d[0]) || 0, Number(m.d[1]) || 0, Number(m.d[2]) || -1);
    const mega = !!m.mega;
    spawnStraightRocket({ pos, dir, mega, team: senderTeam || 'red', ownerIsLocal: false });
    o.sound?.(mega ? 'megaRocketLaunch' : 'missileLaunch', pos, mega ? 0.96 : 0.72);
  }

  function armMegaRocket() {
    if (megaArmed) return false;
    megaArmed = true;
    o.sound?.('bolt', null, 0.9);
    o.notify?.('МЕГАРАКЕТА ЗАРЯЖЕНА · ЛКМ — РАЗРУШИТЕЛЬНЫЙ ВЫСТРЕЛ!');
    return true;
  }

  function detonateJumpCharge(jc) {
    const blastPos = jc.pos;
    spawnBlastFx(blastPos, 3.2, false);
    o.fx?.sparks?.(blastPos, null, 'boom', 20, 6.2);
    o.sound?.('boom', jc.ownerIsLocal ? null : blastPos, jc.ownerIsLocal ? 0.92 : 0.85);

    // Exact Dinoded Dyna-Jump impulse based on Brock's position AFTER the 0.4 s fuse!
    // - Stood still directly over drop point (horiz < 0.35 m) -> launches STRICTLY STRAIGHT UP!
    // - Moved fast during the 0.4 s fuse -> launches strongly horizontally in movement direction!
    if (jc.ownerIsLocal && o.playerAlive?.()) {
      const footY = o.getJy ? o.getJy() : Math.max(0, o.camera.position.y - 1.7);
      const imp = computeBlastImpulse(blastPos, BROCK_E_BLAST_R, BROCK_E_JUMP_FORCE, o.camera.position.x, footY, o.camera.position.z);
      if (imp) o.launchPlayer?.(imp.vx, imp.vy, imp.vz);
    }

    applyBlastDamage(blastPos, 3.2, BROCK_E_DMG, {
      team: jc.team,
      ownerIsLocal: jc.ownerIsLocal,
      weaponLabel: 'РАКЕТНЫЙ ПРЫЖОК',
      knockback: 7.5,
    });
  }

  // E Ability (5 pts): Rocket Jump — drops an invisible Dinoded-style charge beneath Brock's feet (0.4 s fuse)!
  // Stand still -> straight vertical boost; move fast during the 0.4 s -> strong horizontal launch!
  function castRocketJump() {
    const camPos = o.camera.position;
    const footY = o.getJy ? o.getJy() : Math.max(0, camPos.y - 1.7);
    const blastPos = new THREE.Vector3(camPos.x, footY + 0.12, camPos.z);
    const team = o.myTeam?.() || 'blue';

    jumpCharges.push({ pos: blastPos, fuse: BROCK_E_FUSE, team, ownerIsLocal: true });
    o.sound?.('fragPin', null, 0.72);
    if (o.isMp?.()) {
      o.send?.({ t: 'brockJump', p: blastPos.toArray().map((n) => Number(n.toFixed(2))), fuse: BROCK_E_FUSE });
    }
    return true;
  }

  function receiveJump(m, senderTeam) {
    if (!m || !Array.isArray(m.p)) return;
    const pos = new THREE.Vector3(Number(m.p[0]) || 0, Number(m.p[1]) || 0.2, Number(m.p[2]) || 0);
    const fuse = Number.isFinite(m.fuse) ? Math.max(0, Number(m.fuse)) : BROCK_E_FUSE;
    if (fuse <= 0.01) {
      detonateJumpCharge({ pos, fuse: 0, team: senderTeam || 'red', ownerIsLocal: false });
    } else {
      jumpCharges.push({ pos, fuse, team: senderTeam || 'red', ownerIsLocal: false });
    }
  }

  // X Ultimate (9 pts): Prepare -> Hold LMB to aim 7-cell zone -> Release LMB for 4.0 s full-coverage rocket rain!
  function prepareUlt() {
    ultPrepared = true;
    ultAiming = false;
    projGroup.visible = false;
    o.sound?.('bolt', null, 0.78);
    o.notify?.('РАКЕТНЫЙ ДОЖДЬ · ЗАЖМИТЕ ЛКМ ДЛЯ ПРИЦЕЛА (R = 7 КЛЕТОК)!');
    return true;
  }

  function startUltAim() {
    if (!ultPrepared) return false;
    ultAiming = true;
    updateUltProjection();
    return true;
  }

  function cancelUlt() {
    ultPrepared = false;
    ultAiming = false;
    projGroup.visible = false;
  }

  function launchBarrage({ target, originFn, team, ownerIsLocal, seed }) {
    const offsets = generateRocketRainOffsets(BROCK_ULT_RADIUS, seed);
    barrages.push({
      target: target.clone(),
      originFn,
      team,
      ownerIsLocal,
      offsets,
      index: 0,
      elapsed: 0,
      dur: BROCK_ULT_DURATION,
      // Keep a live ground warning ring visible under the barrage for 4.0 s!
      ringMesh: (() => {
        const rm = new THREE.Mesh(
          new THREE.RingGeometry(BROCK_ULT_RADIUS - 0.28, BROCK_ULT_RADIUS, 48),
          new THREE.MeshBasicMaterial({
            color: team === o.myTeam?.() ? 0xffaa2b : 0xff3348,
            transparent: true,
            opacity: 0.75,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        rm.rotation.x = -Math.PI / 2;
        rm.position.set(target.x, Math.max(0.06, target.y + 0.08), target.z);
        rm.raycast = () => {};
        o.scene.add(rm);
        return rm;
      })(),
    });
  }

  function computeLocalLauncherMuzzle(barrelIdx = 0) {
    o.camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 1);
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd).normalize();
    const bx = (barrelIdx % 2 === 0 ? -1 : 1) * 0.048;
    const by = (barrelIdx % 4 < 2 ? 1 : -1) * 0.048;
    return o.camera.position.clone()
      .addScaledVector(right, 0.30 + bx)
      .addScaledVector(up, -0.11 + by)
      .addScaledVector(fwd, 0.72);
  }

  function releaseUltAim() {
    if (!ultAiming) return false;
    const { target } = computeUltAimPoint();
    ultAiming = false;
    ultPrepared = false;
    projGroup.visible = false;
    const seed = ultSeq++;
    const team = o.myTeam?.() || 'blue';
    const fixedOrigin = computeLocalLauncherMuzzle(0);
    launchBarrage({
      target,
      originFn: (idx = 0) => (o.playerAlive?.() ? computeLocalLauncherMuzzle(idx) : fixedOrigin.clone()),
      team,
      ownerIsLocal: true,
      seed,
    });
    o.onConsumeUlt?.();
    o.sound?.('missileLaunch', null, 0.95);
    if (o.isMp?.()) {
      o.send?.({
        t: 'brockUlt',
        p: fixedOrigin.toArray().map((n) => Number(n.toFixed(2))),
        e: target.toArray().map((n) => Number(n.toFixed(2))),
        seed,
      });
    }
    return true;
  }

  function receiveUlt(m, senderTeam, senderRemote = null) {
    if (!m || !Array.isArray(m.e)) return;
    const originFallback = Array.isArray(m.p)
      ? new THREE.Vector3(Number(m.p[0]) || 0, Number(m.p[1]) || 1.6, Number(m.p[2]) || 0)
      : new THREE.Vector3(0, 2, 0);
    const target = new THREE.Vector3(Number(m.e[0]) || 0, Number(m.e[1]) || 0, Number(m.e[2]) || 0);
    launchBarrage({
      target,
      originFn: () => {
        if (senderRemote?.alive && senderRemote.g) {
          const gp = senderRemote.g.position;
          const ry = senderRemote.g.rotation.y || 0;
          const fx = Math.sin(ry), fz = Math.cos(ry);
          const rx = -fz, rz = fx;
          return new THREE.Vector3(gp.x + rx * 0.36 + fx * 0.65, gp.y + 1.55, gp.z + rz * 0.36 + fz * 0.65);
        }
        return originFallback.clone();
      },
      team: senderTeam || 'red',
      ownerIsLocal: false,
      seed: Number(m.seed) || 1,
    });
    o.sound?.('missileLaunch', originFallback, 0.88);
  }

  function checkStraightRocketEntityHit(rk, p0, p1) {
    const seg = new THREE.Line3(p0, p1);
    const checkTarget = (cx, cy, cz, bodyR, halfH) => {
      tmpV.set(cx, cy, cz);
      const closest = new THREE.Vector3();
      seg.closestPointToPoint(tmpV, true, closest);
      const hDist = Math.hypot(closest.x - cx, closest.z - cz);
      const vDist = Math.abs(closest.y - cy);
      if (hDist <= bodyR + rk.hitW && vDist <= halfH + rk.hitH) return closest;
      return null;
    };
    if (rk.ownerIsLocal) {
      for (const b of o.bots || []) {
        if (!b.alive || (b.team === rk.team && !o.isDisoriented?.())) continue;
        const bp = b.g.position;
        const hit = checkTarget(bp.x, bp.y + (b.jumpY || 0) + 0.95, bp.z, 0.42, 0.95);
        if (hit) return hit;
      }
      if (o.isMp?.()) {
        for (const r of o.enemyRemotes?.() || []) {
          if (!r?.alive || r.invulnerable) continue;
          const rp = r.g ? r.g.position : r.eye;
          if (!rp) continue;
          const hit = checkTarget(rp.x, rp.y + 0.95, rp.z, 0.42, 0.95);
          if (hit) return hit;
        }
      }
    } else if (rk.team !== o.myTeam?.() && o.playerAlive?.()) {
      const cp = o.camera.position;
      const hit = checkTarget(cp.x, cp.y - 0.85, cp.z, 0.42, 0.95);
      if (hit) return hit;
    }
    return null;
  }

  function update(dt) {
    if (ultAiming) {
      if (!o.playerAlive?.()) cancelUlt();
      else updateUltProjection();
    }

    // 0. Tick E Ability invisible 0.4 s Dyna-Jump charges!
    for (let i = jumpCharges.length - 1; i >= 0; i--) {
      const jc = jumpCharges[i];
      jc.fuse -= dt;
      if (jc.fuse <= 0) {
        jumpCharges.splice(i, 1);
        detonateJumpCharge(jc);
      }
    }

    // 1. Update straight rockets (primary + Q Mega-Rocket)
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.age += dt;
      const rem = Math.max(0, rk.maxDist - rk.traveled);
      const step = Math.min(rk.speed * dt, rem);
      const nextP = rk.p.clone().addScaledVector(rk.dir, step);

      let hitPos = null;
      // Check solid walls / floors / Showdown boxes
      if (step > 1e-4) {
        ray.set(rk.p, rk.dir);
        ray.far = step + 0.12;
        const wh = ray.intersectObjects(o.solids || [], false)[0];
        ray.far = Infinity;
        if (wh) hitPos = wh.point.clone();
      }
      // Check enemy hit with wider rocket hitbox (unless wall was closer)
      const entHit = checkStraightRocketEntityHit(rk, rk.p, hitPos || nextP);
      if (entHit && (!hitPos || entHit.distanceToSquared(rk.p) <= hitPos.distanceToSquared(rk.p))) {
        hitPos = entHit;
      }
      // Floor clamp check (respects Batteries underground tunnel where floorY = -4.0!)
      const minFloorY = o.groundAtRaw ? o.groundAtRaw(nextP.x, nextP.z, rk.p.y) : 0;
      if (!hitPos && nextP.y <= minFloorY + 0.08) {
        hitPos = nextP.clone();
        hitPos.y = minFloorY + 0.08;
      }

      rk.traveled += step;
      if (hitPos || rk.traveled >= rk.maxDist - 1e-3 || rk.age > 3.0) {
        const boomPt = hitPos || nextP;
        o.scene.remove(rk.mesh);
        rockets.splice(i, 1);
        detonateRocket(boomPt, { mega: rk.mega, team: rk.team, ownerIsLocal: rk.ownerIsLocal, isUlt: false, dir: rk.dir });
      } else {
        rk.p.copy(nextP);
        rk.mesh.position.copy(rk.p);
        const f = rk.mesh.userData.flame;
        if (f) f.scale.setScalar(0.85 + Math.sin(rk.age * 55) * 0.22);
      }
    }

    // 2. Update active 4.0 s Rocket Rain barrages (spawning lobbed rockets evenly to cover 100% of 7-cell zone!)
    for (let i = barrages.length - 1; i >= 0; i--) {
      const br = barrages[i];
      br.elapsed += dt;
      const total = br.offsets.length;
      const shouldHave = Math.min(total, Math.floor((br.elapsed / br.dur) * total) + 1);
      // Stop launching new rockets if caster died (already-airborne rockets finish their arcs!)
      const casterDead = br.ownerIsLocal && !o.playerAlive?.();
      if (!casterDead) {
        while (br.index < shouldHave) {
          const shotIdx = br.index;
          const off = br.offsets[br.index++];
          const tx = br.target.x + off.dx;
          const tz = br.target.z + off.dz;
          // Keep landing height near the aimed ring height so one rocket offset doesn't snap onto a tall overhead roof!
          const sampledY = sampleGroundY(tx, tz, br.target.y);
          const ty = Math.abs(sampledY - br.target.y) <= 3.2 ? sampledY : br.target.y;
          const land = new THREE.Vector3(tx, ty + 0.08, tz);
          const start = br.originFn(shotIdx);
          const { v, flightTime } = computeUltLobVelocity(start, land);
          const mesh = buildRocketMesh(false);
          mesh.scale.setScalar(1.35);
          mesh.position.copy(start);
          o.scene.add(mesh);
          ultRockets.push({
            mesh,
            p: start,
            v,
            land,
            flightTime,
            team: br.team,
            ownerIsLocal: br.ownerIsLocal,
            age: 0,
            maxAge: flightTime + 0.15,
          });
          o.sound?.('missileLaunch', start, 0.54);
          if (br.ownerIsLocal) o.onUltRocketFired?.(start, shotIdx);
        }
      }
      if (br.ringMesh) {
        br.ringMesh.material.opacity = 0.45 + 0.28 * Math.sin(br.elapsed * 10);
      }
      if (br.elapsed >= br.dur + 1.5 || (casterDead && br.index >= 0 && br.elapsed > 0.2 && ultRockets.length === 0)) {
        if (br.ringMesh) {
          o.scene.remove(br.ringMesh);
          br.ringMesh.geometry.dispose();
          br.ringMesh.material.dispose();
        }
        barrages.splice(i, 1);
      }
    }

    // 3. Update airborne lobbed Ultimate rockets
    for (let i = ultRockets.length - 1; i >= 0; i--) {
      const ur = ultRockets[i];
      ur.age += dt;
      const prevP = ur.p.clone();
      ur.v.y -= ULT_GRAVITY * dt;
      ur.p.addScaledVector(ur.v, dt);
      ur.mesh.position.copy(ur.p);
      tmpV.copy(ur.p).add(ur.v);
      ur.mesh.lookAt(tmpV);

      let hitPos = null;
      const segVec = ur.p.clone().sub(prevP);
      const segLen = segVec.length();
      // Only test real solid impacts when DESCENDING close to the target spot (never hit invisible barriers, ceilings, or walls on the way up!).
      const ft = ur.flightTime || 0.8;
      if (segLen > 1e-4 && ur.v.y < 0 && ur.age >= ft * 0.72) {
        ray.set(prevP, segVec.divideScalar(segLen));
        ray.far = segLen + 0.1;
        const wh = ray.intersectObjects(getSolidRaycastTargets(), false)[0];
        ray.far = Infinity;
        if (wh && Math.hypot(wh.point.x - ur.land.x, wh.point.z - ur.land.z) <= 2.2) hitPos = wh.point.clone();
      }
      // Check ground landing ONLY while descending (so shooting upward onto a roof/tower NEVER explodes on frame 1!).
      if (!hitPos && ((ur.v.y <= 0 && ur.p.y <= ur.land.y && ur.age >= ft * 0.5) || ur.age >= ur.maxAge)) {
        hitPos = ur.land.clone();
      }
      if (hitPos) {
        o.scene.remove(ur.mesh);
        ultRockets.splice(i, 1);
        detonateRocket(hitPos, { mega: false, team: ur.team, ownerIsLocal: ur.ownerIsLocal, isUlt: true });
      }
    }

    // 4. Update expanding blast spheres (including multi-layered Mega-Rocket detonation)
    for (let i = blasts.length - 1; i >= 0; i--) {
      const bl = blasts[i];
      bl.age += dt;
      const u = Math.min(1, bl.age / bl.dur);
      const sc = bl.radius * (0.28 + 0.85 * Math.sin(u * Math.PI * 0.5));
      bl.outer.scale.setScalar(sc);
      bl.core.scale.setScalar(sc * (1 - u * 0.45));
      bl.ring.scale.setScalar(bl.radius * (0.4 + u * (bl.isMega ? 1.45 : 0.85)));
      bl.outerMat.opacity = (1 - u) * (bl.isMega ? 0.88 : 0.78);
      bl.coreMat.opacity = Math.pow(1 - u, bl.isMega ? 1.5 : 1) * (bl.isMega ? 0.98 : 0.92);
      bl.ringMat.opacity = (1 - u) * (bl.isMega ? 0.95 : 0.82);
      if (bl.isMega) {
        if (bl.smokeDome) {
          bl.smokeDome.scale.setScalar(bl.radius * (0.45 + u * 0.92));
          bl.smokeDome.position.y = u * bl.radius * 0.42;
          bl.smokeMat.opacity = Math.sin(Math.min(1, u * 3) * Math.PI * 0.5) * (1 - u) * 0.62;
        }
        if (bl.ring2) {
          bl.ring2.scale.setScalar(bl.radius * (0.3 + u * 1.9));
          bl.ring2Mat.opacity = Math.pow(1 - u, 1.2) * 0.88;
        }
        if (bl.plume) {
          bl.plume.scale.set(bl.radius * (0.42 + u * 0.35), bl.radius * (0.6 + Math.sin(u * Math.PI * 0.65) * 1.15), bl.radius * (0.42 + u * 0.35));
          bl.plume.position.y = bl.radius * (0.25 + u * 0.65);
          bl.plumeMat.opacity = Math.pow(1 - u, 1.3) * 0.82;
        }
      }
      if (bl.age >= bl.dur) {
        o.scene.remove(bl.g);
        bl.outerMat.dispose();
        bl.coreMat.dispose();
        bl.ringMat.dispose();
        bl.smokeMat?.dispose();
        bl.ring2Mat?.dispose();
        bl.plumeMat?.dispose();
        blasts.splice(i, 1);
      }
    }

    // 5. Update ground-level 3.0 s fire puddles (40 HP/s!)
    const camPos = o.camera?.position;
    for (let i = puddles.length - 1; i >= 0; i--) {
      const pd = puddles[i];
      pd.age += dt;
      const fade = pd.age > pd.dur - 0.5 ? Math.max(0, (pd.dur - pd.age) / 0.5) : 1;
      pd.discMat.opacity = 0.85 * fade * (0.90 + 0.10 * Math.sin(pd.age * 16));
      pd.fMat.opacity = 0.82 * fade;
      for (const fl of pd.flames) {
        const flick = 0.72 + 0.38 * Math.sin(pd.age * 18 + fl.phase);
        fl.m.scale.set(0.85 + 0.2 * Math.cos(pd.age * 14 + fl.phase), flick * fade, 1);
        if (camPos) fl.m.lookAt(camPos.x, pd.y + 0.36, camPos.z);
      }
      // Tick 40 HP/s burn damage in crisp 0.2 s intervals (8 dmg per 0.2 s = exact 40 HP/s)
      pd.dpsAcc += dt;
      if (pd.dpsAcc >= 0.2) {
        const tickDt = pd.dpsAcc;
        pd.dpsAcc = 0;
        const tickDmg = BROCK_FIRE_DPS * tickDt;
        if (pd.ownerIsLocal) {
          for (const b of o.bots || []) {
            if (!b.alive || (b.team === pd.team && !o.isDisoriented?.())) continue;
            const bp = b.g.position;
            if (Math.hypot(bp.x - pd.x, bp.z - pd.z) <= pd.radius + 0.35 && Math.abs(bp.y - pd.y) < 1.8) {
              o.damageBot?.(b, tickDmg, false, UP_AXIS, new THREE.Vector3(pd.x, pd.y, pd.z), { weapon: 'ОГОНЬ БРОКА', hitFeedback: true });
            }
          }
          if (o.isMp?.()) {
            for (const r of o.enemyRemotes?.() || []) {
              if (!r?.alive || r.invulnerable) continue;
              const rp = r.g ? r.g.position : r.eye;
              if (!rp) continue;
              if (Math.hypot(rp.x - pd.x, rp.z - pd.z) <= pd.radius + 0.35 && Math.abs(rp.y - pd.y) < 2.2) {
                o.damageRemote?.(r, tickDmg, { weapon: 'ОГОНЬ БРОКА', hitFeedback: false });
              }
            }
          }
        } else if (!o.isMp?.() && pd.team !== o.myTeam?.() && o.playerAlive?.() && camPos) {
          // In MP, the puddle owner sends authoritative burn damage via o.damageRemote — never double-apply!
          const footY = o.getJy ? o.getJy() : Math.max(0, camPos.y - 1.7);
          if (Math.hypot(camPos.x - pd.x, camPos.z - pd.z) <= pd.radius + 0.35 && Math.abs(footY - pd.y) < 1.8) {
            o.hurtLocal?.(tickDmg, 'brock_fire');
          }
        }
      }
      if (pd.age >= pd.dur) {
        o.scene.remove(pd.g);
        pd.discMat.dispose();
        pd.fMat.dispose();
        puddles.splice(i, 1);
      }
    }
  }

  function reset() {
    megaArmed = false;
    cancelUlt();
    for (const rk of rockets) o.scene.remove(rk.mesh);
    rockets.length = 0;
    for (const ur of ultRockets) o.scene.remove(ur.mesh);
    ultRockets.length = 0;
    for (const br of barrages) {
      if (br.ringMesh) { o.scene.remove(br.ringMesh); br.ringMesh.geometry.dispose(); br.ringMesh.material.dispose(); }
    }
    barrages.length = 0;
    for (const pd of puddles) { o.scene.remove(pd.g); pd.discMat.dispose(); pd.fMat.dispose(); }
    puddles.length = 0;
    for (const bl of blasts) { o.scene.remove(bl.g); bl.outerMat.dispose(); bl.coreMat.dispose(); bl.ringMat.dispose(); bl.smokeMat?.dispose(); bl.ring2Mat?.dispose(); bl.plumeMat?.dispose(); }
    blasts.length = 0;
    jumpCharges.length = 0;
  }

  return {
    fireRocket,
    receiveRocket,
    armMegaRocket,
    isMegaArmed: () => megaArmed,
    cancelMega: () => { megaArmed = false; },
    castRocketJump,
    receiveJump,
    prepareUlt,
    isUltPrepared: () => ultPrepared,
    startUltAim,
    isUltAiming: () => ultAiming,
    isUltBarraging: () => barrages.some((br) => br.ownerIsLocal && br.elapsed < br.dur && br.index <= br.offsets.length && o.playerAlive?.()),
    releaseUltAim,
    cancelUlt,
    receiveUlt,
    update,
    reset,
    getFireZones: () => puddles.map((pd) => ({ x: pd.x, z: pd.z, r: pd.radius, team: pd.team })),
    getState: () => ({
      megaArmed,
      ultPrepared,
      ultAiming,
      rockets: rockets.length,
      ultRockets: ultRockets.length,
      barrages: barrages.length,
      puddles: puddles.length,
    }),
  };
}
