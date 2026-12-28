// Panda (Панда) — Spirit Shaman agent module:
// - Primary Weapon (Hands -> Blue Spirit Sphere, slot 2):
//   * First-person hands held forward; LMB thrusts hands and launches a glowing blue spirit sphere
//     matching Ice Mage's primary sphere size (r = 0.22, hitRadius = 0.78).
// - E Ability (7 pts — Портальные ямы / Burrow Portals):
//   * Digs a pit in front of Panda and a 2nd linked portal pit ~11 m ahead.
//   * Stepping into either pit teleports smoothly to the other pit (1.4 s cooldown).
//   * If an obstacle occupies the target spot for pit 2 (ignoring players & bushes), pit 2 automatically
//     shifts to the nearest clear ground either just behind or just in front of that obstacle!
// - X Ultimate (9 pts — Призыв Медведя / Giant Panda Bear):
//   * Summons the giant Panda Bear (750 HP, 35 s) that charges the nearest enemy and strikes with its
//     giant paw once per second (95 dmg).
import * as THREE from 'three';
import { buildPandaBearMesh } from './agent-heroes.js';

export const PANDA_ORB_DMG = 95;
export const PANDA_ORB_HEAD_DMG = 145;
export const PANDA_ORB_SPEED = 32.0;
export const PANDA_ORB_MAX_DIST = 51.0;       // +5 m flight distance (46 -> 51 m)
export const PANDA_ORB_RADIUS = 0.22 * 1.2;   // +20% visual radius (0.264)
export const PANDA_ORB_HIT_RADIUS = 0.78 * 1.2; // +20% hit radius (0.936)
export const PANDA_ORB_RATE_MS = 420;
export const PANDA_ORB_CAP = 8;

export const PANDA_Q_COST = 5;
export const PANDA_Q_DURATION = 6.0;          // 6 s bear yellow shield (-50% dmg) + Panda +20% speed & 50% lifesteal
export const PANDA_BEAR_SHIELD_DMG_MUL = 0.5;
export const PANDA_Q_SPEED_MUL = 1.2;
export const PANDA_Q_LIFESTEAL_RATIO = 0.5;

export const PANDA_E_COST = 7;
export const PANDA_PORTAL_DIST = 26.0;        // +4 m portal throw distance (22 -> 26 m)
export const PANDA_PORTAL_RADIUS = 1.25;
export const PANDA_PORTAL_CHARGE_SEC = 1.5;   // 1.5 s activation with rising portal beam effect
export const PANDA_PORTAL_COOLDOWN = 1.6;

export const PANDA_ULT_COST = 9;
export const PANDA_BEAR_HP = 750;
export const PANDA_BEAR_LIFETIME = 35.0;
export const PANDA_BEAR_SPEED = 5.8;
export const PANDA_BEAR_DMG = 95;
export const PANDA_BEAR_ATTACK_CD = 1.0;      // Strikes with paw once per second!
export const PANDA_BEAR_REACH = 2.45;

// ── First-person hands viewmodel (both hands held forward ready to launch blue spirit spheres!) ──
export function buildPandaHandsViewmodel() {
  const root = new THREE.Group();
  root.name = 'PandaHandsViewmodel';

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99462, roughness: 0.58 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0xecd6ad, roughness: 0.72 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0x1d2028, roughness: 0.85 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe62424, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfac828, roughness: 0.35, metalness: 0.45 });

  const makeArm = (side) => {
    const arm = new THREE.Group();
    // Forearm extending forward along -Z
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.34, 10), skinMat);
    forearm.rotation.x = Math.PI / 2;
    forearm.position.set(0, -0.02, 0.14);
    arm.add(forearm);

    // Subtle red/black panda-hood sleeve cuff near camera base
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.07, 10), furMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.025, 0.29);
    arm.add(cuff);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 6, 14), side < 0 ? goldMat : redMat);
    trim.position.set(0, -0.025, 0.255);
    arm.add(trim);

    // Beige wrist bandage on left wrist (matching reference!)
    if (side < 0) {
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.055, 10), wrapMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(0, -0.015, 0.03);
      arm.add(wrap);
    }

    // Open palm + curled expressive fingers facing forward
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.078, 0.058), skinMat);
    palm.position.set(0, 0.0, -0.045);
    palm.rotation.set(0.18, side * -0.22, side * 0.15);
    arm.add(palm);

    for (let i = 0; i < 4; i++) {
      const fx = (-0.033 + i * 0.022) * (side < 0 ? 1 : -1);
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.042, 4, 6), skinMat);
      finger.rotation.x = Math.PI * 0.42;
      finger.position.set(fx, 0.022 - Math.abs(i - 1.5) * 0.004, -0.088);
      arm.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.036, 4, 6), skinMat);
    thumb.rotation.set(0.7, 0, side * 0.75);
    thumb.position.set(side * -0.052, -0.006, -0.062);
    arm.add(thumb);

    arm.position.set(side * 0.24, -0.21, -0.44);
    arm.userData.basePos = arm.position.clone();
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  root.add(leftArm, rightArm);

  // Subtle glowing blue spirit charge floating between Panda's palms
  const chargeMat = new THREE.MeshBasicMaterial({
    color: 0x38b6ff,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const chargeCore = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), chargeMat);
  chargeCore.position.set(0, -0.18, -0.56);
  root.add(chargeCore);

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.frustumCulled = false;
      o.raycast = () => {};
    }
  });
  root.userData = { leftArm, rightArm, chargeCore, chargeMat };
  return root;
}

export function animatePandaHandsViewmodel(vm, state, nowSec) {
  if (!vm?.userData?.leftArm) return;
  const { leftArm, rightArm, chargeCore, chargeMat } = vm.userData;
  const cast = state?.castAnim || 0;      // 1 -> 0 thrust forward on sphere launch
  const dig = state?.digAnim || 0;        // 1 -> 0 downward scoop on E portal dig
  const summon = state?.summonAnim || 0;  // 1 -> 0 wide push on X bear summon
  const moveBob = state?.moving ? Math.sin(nowSec * 9.5) * 0.014 : Math.sin(nowSec * 2.4) * 0.005;

  const thrustZ = -Math.sin(cast * Math.PI) * 0.14 - Math.sin(summon * Math.PI) * 0.12;
  const spreadX = Math.sin(summon * Math.PI) * 0.08 - Math.sin(cast * Math.PI) * 0.04;
  const digY = -Math.sin(dig * Math.PI) * 0.14;

  for (const [arm, side] of [[leftArm, -1], [rightArm, 1]]) {
    const bp = arm.userData.basePos;
    arm.position.set(
      bp.x + side * spreadX,
      bp.y + moveBob * side + digY + Math.sin(cast * Math.PI) * 0.03,
      bp.z + thrustZ,
    );
    arm.rotation.set(
      -Math.sin(cast * Math.PI) * 0.22 - Math.sin(dig * Math.PI) * 0.55,
      side * (-0.12 + Math.sin(cast * Math.PI) * 0.18),
      side * (0.06 - Math.sin(summon * Math.PI) * 0.25),
    );
  }

  const pulse = 0.88 + 0.18 * Math.sin(nowSec * 7.0) + cast * 0.9 + summon * 1.1;
  chargeCore.scale.setScalar(pulse);
  chargeCore.position.set(0, -0.18 + moveBob * 0.5 + digY * 0.5, -0.56 + thrustZ * 0.8);
  chargeMat.opacity = Math.min(0.95, 0.36 + cast * 0.55 + summon * 0.55);
}

// ── Blue Spirit Sphere mesh (+20% larger than Ice Mage's snowball: r = 0.264!) ──
function buildBlueSpiritOrbMesh() {
  const r = PANDA_ORB_RADIUS;
  const g = new THREE.Group();

  const coreMat = new THREE.MeshBasicMaterial({ color: 0x8be2ff });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), coreMat);
  core.raycast = () => {};
  g.add(core);

  const shellMat = new THREE.MeshBasicMaterial({
    color: 0x1d8cff,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(r * 1.38, 14, 10), shellMat);
  shell.raycast = () => {};
  g.add(shell);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x4cc9ff,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.48, 0.024, 6, 20), ringMat);
  ring.raycast = () => {};
  g.add(ring);

  g.userData = { core, shell, ring, coreMat, shellMat, ringMat };
  return g;
}

// ── Dug Portal Pit mesh (dark hole + dirt rim clods + swirling blue spirit vortex!) ──
function buildPortalPitMesh(isExit = false) {
  const g = new THREE.Group();
  g.name = isExit ? 'PandaPortalExit' : 'PandaPortalEntry';

  // Dark dug earth hole disc
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x050914, side: THREE.DoubleSide });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.02, 24), holeMat);
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = 0.03;
  hole.raycast = () => {};
  g.add(hole);

  // Swirling blue portal vortex inner disc
  const vortexMat = new THREE.MeshBasicMaterial({
    color: isExit ? 0x38bdf8 : 0x2563eb,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vortex = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.92, 24), vortexMat);
  vortex.rotation.x = -Math.PI / 2;
  vortex.position.y = 0.045;
  vortex.raycast = () => {};
  g.add(vortex);

  // Glowing outer energy rim
  const rimMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 8, 28), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.06;
  rim.raycast = () => {};
  g.add(rim);

  // Portal-style activation ring & rising vertical energy beam (matches Bounty teleporters during 1.5 s charge!)
  const pulseRingMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.65, 28), pulseRingMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.16;
  pulseRing.raycast = () => {};
  g.add(pulseRing);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 3.8, 18, 1, true), beamMat);
  beamMesh.position.y = 1.95;
  beamMesh.raycast = () => {};
  g.add(beamMesh);

  // Raised upturned brown dirt clods around the dug pit rim
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.95 });
  const dirtDarkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e16, roughness: 0.98 });
  const clodGeo = new THREE.DodecahedronGeometry(0.18, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.14;
    const rad = 1.08 + (i % 3) * 0.06;
    const clod = new THREE.Mesh(clodGeo, i % 2 ? dirtMat : dirtDarkMat);
    clod.position.set(Math.cos(a) * rad, 0.08 + (i % 2) * 0.04, Math.sin(a) * rad);
    clod.scale.set(1.15, 0.65 + (i % 3) * 0.15, 1.05);
    clod.rotation.set(i * 0.7, a, i * 0.4);
    clod.raycast = () => {};
    g.add(clod);
  }

  g.userData = { vortex, rim, vortexMat, rimMat, pulseRing, pulseRingMat, beamMesh, beamMat };
  return g;
}

export function createPandaAgent(o) {
  const root = new THREE.Group();
  root.name = 'PandaAgentGroup';
  root.userData.keepInAllModes = true;
  o.scene.add(root);

  const orbs = [];
  const bursts = [];
  let portalPair = null; // { a: {x,y,z,mesh}, b: {x,y,z,mesh} }
  let portalTimer = 0;
  let portalCooldown = 0;
  let bear = null;       // { mesh, pos, yaw, hp, maxHp, life, attackCd, swipeAnim, swipeSide, walkPhase, hpFg, hitBox, shieldMesh, ownerTeam, isRemote }
  let bearShieldTime = 0; // Yellow shield on Bear (-50% dmg for 6 s)
  let qBuffTime = 0;      // Panda +20% speed & 50% lifesteal (6 s)

  let castAnim = 0;
  let digAnim = 0;
  let summonAnim = 0;
  const ray = new THREE.Raycaster();
  const _tmp = new THREE.Vector3();
  const _dir = new THREE.Vector3();

  function getArenaBounds() {
    const b = o.getArenaBounds?.();
    if (b && Number.isFinite(b.halfW) && Number.isFinite(b.halfL)) return b;
    return { halfW: 34, halfL: 40 };
  }

  // Checks if a floor pit/summon spot is free of static solid obstacles (players & bushes are ignored!).
  function isSpotClearOfObstacles(x, z, margin = 0.92) {
    const { halfW, halfL } = getArenaBounds();
    if (Math.abs(x) > halfW - margin - 0.3 || Math.abs(z) > halfL - margin - 0.3) return false;
    const cols = o.getColliders?.() || [];
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      if (!c) continue;
      const y0 = c.y0 ?? 0;
      const y1 = c.y1 ?? 2.8;
      // Ignore flat floor plates and high overhead roofs
      if (y1 <= 0.25 || y0 >= 2.2) continue;
      // Solid obstacle or water blocks pit placement (bushes are NOT in colliders, so pits CAN spawn in bushes!)
      if (Math.abs(x - c.x) < c.hw + margin && Math.abs(z - c.z) < c.hd + margin) {
        return false;
      }
    }
    return true;
  }

  // Finds the ideal clear spot for Pit 2: if target spot at PANDA_PORTAL_DIST is blocked by an obstacle,
  // searches symmetrically JUST PAST (behind) or JUST BEFORE (in front of) that obstacle!
  function findClearSecondPit(ax, az, dirX, dirZ) {
    const idealX = ax + dirX * PANDA_PORTAL_DIST;
    const idealZ = az + dirZ * PANDA_PORTAL_DIST;
    if (isSpotClearOfObstacles(idealX, idealZ, 0.92)) {
      return { x: idealX, z: idealZ };
    }
    // Search outward (past the obstacle) and inward (in front of the obstacle), picking the closest valid spot!
    for (let delta = 0.75; delta <= 16.0; delta += 0.75) {
      const beyondDist = PANDA_PORTAL_DIST + delta;
      const bx = ax + dirX * beyondDist;
      const bz = az + dirZ * beyondDist;
      if (isSpotClearOfObstacles(bx, bz, 0.92)) {
        return { x: bx, z: bz };
      }
      const beforeDist = PANDA_PORTAL_DIST - delta;
      if (beforeDist >= 3.5) {
        const fx = ax + dirX * beforeDist;
        const fz = az + dirZ * beforeDist;
        if (isSpotClearOfObstacles(fx, fz, 0.92)) {
          return { x: fx, z: fz };
        }
      }
    }
    // Slight lateral nudge fallback if a long corridor is aligned
    const perpX = -dirZ, perpZ = dirX;
    for (const lat of [1.6, -1.6, 2.8, -2.8]) {
      const lx = idealX + perpX * lat;
      const lz = idealZ + perpZ * lat;
      if (isSpotClearOfObstacles(lx, lz, 0.92)) return { x: lx, z: lz };
    }
    return null;
  }

  function spawnBlueBurst(pos, radius = 1.6, color = 0x38b6ff) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.42, 20), mat);
    ring.position.copy(pos);
    ring.lookAt(o.camera.position);
    ring.raycast = () => {};
    root.add(ring);
    bursts.push({ ring, mat, radius, life: 0.30, maxLife: 0.30 });
  }

  // ── 1. PRIMARY ATTACK: Launch Blue Spirit Sphere (Ice Mage orb size) ──
  function firePrimary() {
    castAnim = 1.0;
    o.camera.updateMatrixWorld(true);
    const dir = new THREE.Vector3();
    o.camera.getWorldDirection(dir);
    const origin = o.camera.position.clone().addScaledVector(dir, 0.85);
    origin.y -= 0.10;

    const mesh = buildBlueSpiritOrbMesh();
    mesh.position.copy(origin);
    root.add(mesh);

    orbs.push({
      mesh,
      p: origin.clone(),
      dir: dir.clone().normalize(),
      traveled: 0,
      hitRadius: PANDA_ORB_HIT_RADIUS,
      hitEntities: new Set(),
      ownerTeam: o.myTeam(),
      isRemote: false,
    });
    o.sound?.('luxOrbThrow', null, 0.95);
    if (o.isMp?.()) {
      o.send?.({
        t: 'pandaOrb',
        p: [Number(origin.x.toFixed(2)), Number(origin.y.toFixed(2)), Number(origin.z.toFixed(2))],
        d: [Number(dir.x.toFixed(3)), Number(dir.y.toFixed(3)), Number(dir.z.toFixed(3))],
      });
    }
    return true;
  }

  function spawnRemoteOrb(posArr, dirArr, team) {
    if (!Array.isArray(posArr) || !Array.isArray(dirArr)) return;
    const p = new THREE.Vector3(posArr[0] || 0, posArr[1] || 1.4, posArr[2] || 0);
    const dir = new THREE.Vector3(dirArr[0] || 0, dirArr[1] || 0, dirArr[2] || -1).normalize();
    const mesh = buildBlueSpiritOrbMesh();
    mesh.position.copy(p);
    root.add(mesh);
    orbs.push({
      mesh,
      p,
      dir,
      traveled: 0,
      hitRadius: PANDA_ORB_HIT_RADIUS,
      hitEntities: new Set(),
      ownerTeam: team || 'red',
      isRemote: true,
    });
    o.sound?.('luxOrbThrow', p, 0.72);
  }

  // ── 2. E ABILITY: Dig 2 Linked Portal Pits ──
  function clearPortals() {
    portalTimer = 0;
    if (!portalPair) return;
    root.remove(portalPair.a.mesh);
    root.remove(portalPair.b.mesh);
    portalPair = null;
  }

  function placePortals(ax, az, bx, bz) {
    clearPortals();
    const ay = Math.max(0, o.groundAt?.(ax, az, 0) ?? 0);
    const by = Math.max(0, o.groundAt?.(bx, bz, 0) ?? 0);
    const meshA = buildPortalPitMesh(false);
    meshA.position.set(ax, ay, az);
    const meshB = buildPortalPitMesh(true);
    meshB.position.set(bx, by, bz);
    root.add(meshA, meshB);
    portalPair = {
      a: { x: ax, y: ay, z: az, mesh: meshA },
      b: { x: bx, y: by, z: bz, mesh: meshB },
    };
    spawnBlueBurst(new THREE.Vector3(ax, ay + 0.35, az), 2.1, 0x38bdf8);
    spawnBlueBurst(new THREE.Vector3(bx, by + 0.35, bz), 2.1, 0x38bdf8);
  }

  function castPortalPits() {
    digAnim = 1.0;
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    else fwd.normalize();

    // Pit 1 right in front of Panda (1.6 m ahead, falling back to player's feet if wall is right in front)
    let ax = o.camera.position.x + fwd.x * 1.6;
    let az = o.camera.position.z + fwd.z * 1.6;
    if (!isSpotClearOfObstacles(ax, az, 0.72)) {
      ax = o.camera.position.x;
      az = o.camera.position.z;
    }

    const pit2 = findClearSecondPit(ax, az, fwd.x, fwd.z);
    if (!pit2) {
      o.notify?.('НЕТ МЕСТА ДЛЯ ВТОРОЙ ЯМЫ-ПОРТАЛА!');
      return false;
    }

    placePortals(ax, az, pit2.x, pit2.z);
    portalCooldown = 0.65; // Brief grace delay so you don't immediately teleport on cast
    o.sound?.('voltBeacon', null, 1.0);
    o.sound?.('tesakSlam', new THREE.Vector3(ax, 0.3, az), 0.38);
    o.notify?.('ПАНДА · ЯМЫ-ПОРТАЛЫ ВЫКОПАНЫ (ПОСТОЯННЫ ДО НОВОГО ПРИМЕНЕНИЯ)!');
    if (o.isMp?.()) {
      o.send?.({
        t: 'pandaPortal',
        a: [Number(ax.toFixed(2)), Number(az.toFixed(2))],
        b: [Number(pit2.x.toFixed(2)), Number(pit2.z.toFixed(2))],
      });
    }
    return true;
  }

  // ── 3. X ULTIMATE: Summon Giant Panda Bear (chases nearest enemy, swipes 1/sec!) ──
  function clearBear() {
    if (!bear) return;
    root.remove(bear.mesh);
    bear = null;
  }

  function spawnBearAt(x, z, team, isRemote = false) {
    clearBear();
    const y = Math.max(0, o.groundAt?.(x, z, 0) ?? 0);
    const mesh = buildPandaBearMesh();
    mesh.position.set(x, y, z);

    // Floating 3D HP bar above Bear's head
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x10141e, side: THREE.DoubleSide }),
    );
    hpBg.position.set(0, 2.58, 0);
    hpBg.raycast = () => {};
    const hpFg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.19, 0.095),
      new THREE.MeshBasicMaterial({ color: team === o.myTeam() ? 0x38bdf8 : 0xff4d6d, side: THREE.DoubleSide }),
    );
    hpFg.position.set(0, 0, 0.01);
    hpFg.raycast = () => {};
    hpBg.add(hpFg);
    mesh.add(hpBg);

    // Invisible hitbox proxy so enemy shots/melee can damage the bear
    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.80, 2.25, 10),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitBox.position.set(0, 1.12, 0);
    hitBox.userData.pandaBearHitbox = true;
    mesh.add(hitBox);

    // Yellow protective shield dome around Bear (visible during Q for 6 s!)
    const shieldGroup = new THREE.Group();
    const shieldSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd633, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    shieldSphere.position.y = 1.15;
    const shieldWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.45, 1),
      new THREE.MeshBasicMaterial({ color: 0xfff08a, wireframe: true, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    shieldWire.position.y = 1.15;
    const shieldRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.48, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe047, transparent: true, opacity: 0.80, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    shieldRing.rotation.x = -Math.PI / 2;
    shieldRing.position.y = 0.08;
    shieldGroup.add(shieldSphere, shieldWire, shieldRing);
    shieldGroup.traverse((m) => (m.raycast = () => {}));
    shieldGroup.visible = false;
    mesh.add(shieldGroup);

    root.add(mesh);
    bear = {
      mesh,
      hpBg,
      hpFg,
      hitBox,
      shieldMesh: shieldGroup,
      shieldSphere,
      shieldWire,
      shieldRing,
      pos: new THREE.Vector3(x, y, z),
      yaw: 0,
      hp: PANDA_BEAR_HP,
      maxHp: PANDA_BEAR_HP,
      life: PANDA_BEAR_LIFETIME,
      attackCd: 0.25,
      swipeAnim: 0,
      swipeSide: 1,
      walkPhase: 0,
      path: [],
      pathTimer: 0,
      ownerTeam: team,
      isRemote,
    };
    spawnBlueBurst(new THREE.Vector3(x, y + 0.9, z), 3.0, 0x38bdf8);
    o.fx?.sparks?.(new THREE.Vector3(x, y + 0.9, z), null, 'heal', 16, 5.5);
  }

  function castSummonBear() {
    summonAnim = 1.0;
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    else fwd.normalize();

    let sx = o.camera.position.x + fwd.x * 3.0;
    let sz = o.camera.position.z + fwd.z * 3.0;
    if (!isSpotClearOfObstacles(sx, sz, 0.85)) {
      sx = o.camera.position.x + fwd.x * 1.4;
      sz = o.camera.position.z + fwd.z * 1.4;
      if (!isSpotClearOfObstacles(sx, sz, 0.7)) {
        sx = o.camera.position.x;
        sz = o.camera.position.z;
      }
    }

    spawnBearAt(sx, sz, o.myTeam(), false);
    o.sound?.('necroSummon', null, 0.95);
    o.sound?.('tesakSlam', new THREE.Vector3(sx, 0.4, sz), 0.55);
    o.notify?.('ПАНДА · МЕДВЕДЬ ПРИЗВАН (750 HP · УДАР ЛАПОЙ 1/С)!');
    if (o.isMp?.()) {
      o.send?.({ t: 'pandaBear', p: [Number(sx.toFixed(2)), Number(sz.toFixed(2))] });
    }
    return true;
  }

  function getTargetMeshes() {
    if (!bear || bear.hp <= 0) return [];
    // Only enemies should target this bear
    if (bear.ownerTeam === o.myTeam() && !o.friendlyFire?.()) return [];
    return [bear.hitBox];
  }

  function castQBuff() {
    qBuffTime = PANDA_Q_DURATION;
    const hasBear = !!(bear && bear.hp > 0);
    if (hasBear) {
      bearShieldTime = PANDA_Q_DURATION;
      if (bear.shieldMesh) bear.shieldMesh.visible = true;
      spawnBlueBurst(bear.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 3.1, 0xffd633);
      o.notify?.('ПАНДА · ЩИТ МЕДВЕДЯ (−50% УРОНА) + СКОР. +20% + ВАМПИРИЗМ 50% (6 С)!');
    } else {
      o.notify?.('ПАНДА · СКОРОСТЬ +20% + ВАМПИРИЗМ 50% (6 С)!');
    }
    o.sound?.('heal', null, 0.85);
    if (o.isMp?.() && hasBear) {
      o.send?.({ t: 'pandaQ', dur: PANDA_Q_DURATION });
    }
    return true;
  }

  function applyBearDamage(dmg) {
    if (!bear || bear.hp <= 0) return false;
    const effDmg = (Number(dmg) || 0) * (bearShieldTime > 0 ? PANDA_BEAR_SHIELD_DMG_MUL : 1.0);
    bear.hp = Math.max(0, bear.hp - effDmg);
    const frac = Math.max(0.001, bear.hp / bear.maxHp);
    bear.hpFg.scale.x = frac;
    bear.hpFg.position.x = -(1 - frac) * 0.595;
    o.fx?.sparks?.(bear.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), null, bearShieldTime > 0 ? 'heal' : 'bot', 8, 4.2);
    if (bear.hp <= 0) {
      spawnBlueBurst(bear.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 2.5, 0x38bdf8);
      o.sound?.('death', bear.pos, 0.8);
      clearBear();
      bearShieldTime = 0;
    }
    return true;
  }

  function bearTargetForBot(botTeam) {
    if (!bear || bear.hp <= 0) return null;
    if (bear.ownerTeam === botTeam && !o.friendlyFire?.()) return null;
    return { pos: bear.pos.clone().add(new THREE.Vector3(0, 1.15, 0)), bear };
  }

  function damageTarget(obj, dmg) {
    if (!bear || !obj || !obj.userData?.pandaBearHitbox) return false;
    return applyBearDamage(dmg);
  }

  // ── UPDATE LOOP ──
  function update(dt) {
    castAnim = Math.max(0, castAnim - dt * 4.2);
    digAnim = Math.max(0, digAnim - dt * 2.8);
    summonAnim = Math.max(0, summonAnim - dt * 2.4);
    portalCooldown = Math.max(0, portalCooldown - dt);
    if (bearShieldTime > 0) bearShieldTime = Math.max(0, bearShieldTime - dt);
    if (qBuffTime > 0) qBuffTime = Math.max(0, qBuffTime - dt);
    const nowSec = performance.now() * 0.001;

    // 1. Update Blue Spirit Spheres
    const solids = o.solids || [];
    const bots = o.bots || [];
    const remotes = o.enemyRemotes?.() || [];
    const gens = o.generators || [];
    for (let i = orbs.length - 1; i >= 0; i--) {
      const orb = orbs[i];
      const step = PANDA_ORB_SPEED * dt;
      const nextP = orb.p.clone().addScaledVector(orb.dir, step);

      // Wall collision check (IGNORE Showdown power-cube boxes so spheres fly straight through consecutive crates!)
      let hitWall = false;
      if (solids.length) {
        ray.set(orb.p, orb.dir);
        ray.far = step + 0.28;
        const wHits = ray.intersectObjects(solids, true);
        let wallHit = null;
        for (let hi = 0; hi < wHits.length; hi++) {
          let cur = wHits[hi].object;
          let isCrate = false;
          while (cur) {
            if (cur.userData?.sdBox) { isCrate = true; break; }
            cur = cur.parent;
          }
          if (!isCrate) { wallHit = wHits[hi]; break; }
        }
        if (wallHit) {
          hitWall = true;
          spawnBlueBurst(wallHit.point, 1.4, 0x38b6ff);
          o.fx?.sparks?.(wallHit.point, null, 'wall', 7, 4.0);
        }
      }
      if (hitWall || orb.traveled + step >= PANDA_ORB_MAX_DIST) {
        root.remove(orb.mesh);
        orbs.splice(i, 1);
        continue;
      }

      // Piercing enemy & crate hit check (sphere continues flying through enemies AND Showdown boxes until wall or max range!)
      if (!orb.isRemote) {
        if (!orb.hitEntities) orb.hitEntities = new Set();
        for (const b of bots) {
          if (!b.alive || orb.hitEntities.has(b)) continue;
          if (b.team === orb.ownerTeam && !o.friendlyFire?.()) continue;
          const bPos = _tmp.set(b.g.position.x, b.g.position.y + 1.05, b.g.position.z);
          if (bPos.distanceTo(nextP) <= orb.hitRadius + 0.42) {
            orb.hitEntities.add(b);
            const headPos = new THREE.Vector3(b.g.position.x, b.g.position.y + 1.56, b.g.position.z);
            const isHead = headPos.distanceTo(nextP) <= 0.56;
            const dmg = isHead ? PANDA_ORB_HEAD_DMG : PANDA_ORB_DMG;
            const killed = o.damageBot?.(b, dmg, isHead, orb.dir, orb.p, { weapon: 27, point: nextP.clone() });
            o.onHit?.(!!killed);
            spawnBlueBurst(nextP, 1.75, 0x38b6ff);
            o.fx?.sparks?.(nextP, null, 'bot', 10, 4.8);
          }
        }
        if (o.isMp?.()) {
          for (const r of remotes) {
            if (!r || !r.alive || r.invulnerable || !r.eye) continue;
            const rKey = r.id || r;
            if (orb.hitEntities.has(rKey)) continue;
            const rBody = _tmp.set(r.eye.x, r.eye.y - 0.5, r.eye.z);
            if (rBody.distanceTo(nextP) <= orb.hitRadius + 0.45) {
              orb.hitEntities.add(rKey);
              const isHead = r.eye.distanceTo(nextP) <= 0.52;
              const dmg = isHead ? PANDA_ORB_HEAD_DMG : PANDA_ORB_DMG;
              o.send?.({
                t: 'dmg',
                ...(r.id ? { to: r.id } : {}),
                n: dmg,
                by: 'player',
                kf: o.killMeta?.({ head: isHead, weapon: 27, point: nextP.clone() }),
              });
              if (qBuffTime > 0) o.onLifesteal?.(dmg * PANDA_Q_LIFESTEAL_RATIO);
              o.onHit?.(false);
              spawnBlueBurst(nextP, 1.75, 0x38b6ff);
            }
          }
        }
        const sdBoxes = o.getSdBoxes?.() || [];
        for (const box of sdBoxes) {
          if (!box || box.hp <= 0 || orb.hitEntities.has(box)) continue;
          const bx = box.x ?? box.mesh?.position?.x ?? 0;
          const bz = box.z ?? box.mesh?.position?.z ?? 0;
          // Segment-to-center distance so fast spheres never skip over a crate and ALWAYS hit each consecutive crate once!
          const sdx = nextP.x - orb.p.x, sdz = nextP.z - orb.p.z;
          const segLenSq = sdx * sdx + sdz * sdz;
          const t = segLenSq > 1e-6 ? Math.max(0, Math.min(1, ((bx - orb.p.x) * sdx + (bz - orb.p.z) * sdz) / segLenSq)) : 1;
          const cx = orb.p.x + sdx * t, cz = orb.p.z + sdz * t;
          const cy = orb.p.y + (nextP.y - orb.p.y) * t;
          if (Math.hypot(cx - bx, cz - bz) <= orb.hitRadius + 0.98 && cy >= -0.2 && cy <= 2.35) {
            orb.hitEntities.add(box);
            o.damageSdBox?.(box, PANDA_ORB_DMG);
            o.onHit?.(false);
            spawnBlueBurst(new THREE.Vector3(cx, cy, cz), 1.65, 0x38b6ff);
            o.fx?.sparks?.(new THREE.Vector3(cx, cy, cz), null, 'wall', 8, 4.5);
          }
        }
        for (const gen of gens) {
          if (!gen || gen.health <= 0 || !gen.g || orb.hitEntities.has(gen)) continue;
          const gp = gen.g.position;
          if (gp.distanceTo(nextP) <= orb.hitRadius + 0.65) {
            orb.hitEntities.add(gen);
            o.damageGen?.(gen, PANDA_ORB_DMG);
            o.fx?.batteryHit?.(nextP);
            spawnBlueBurst(nextP, 1.65, 0x38b6ff);
          }
        }
      }

      orb.p.copy(nextP);
      orb.traveled += step;
      orb.mesh.position.copy(orb.p);
      orb.mesh.userData.ring.rotation.x += dt * 7.5;
      orb.mesh.userData.ring.rotation.y += dt * 5.2;
      orb.mesh.userData.core.rotation.y += dt * 4.0;
    }

    // 2. Update Portal Pits (E) — permanent until recast; 1.5 s portal beam activation effect before teleporting!
    if (portalPair) {
      const pads = [portalPair.a, portalPair.b];
      const onPad = (px, pz, py, pad) =>
        Math.hypot(px - pad.x, pz - pad.z) <= PANDA_PORTAL_RADIUS && Math.abs(py - pad.y) <= 1.5;

      const aliveNow = !!o.playerAlive?.();
      const px = o.camera.position.x;
      const pz = o.camera.position.z;
      const py = o.getJy?.() ?? 0;
      const standingOnA = aliveNow && onPad(px, pz, py, portalPair.a);
      const standingOnB = aliveNow && onPad(px, pz, py, portalPair.b);

      if (portalTimer <= 0 && portalCooldown <= 0 && (standingOnA || standingOnB)) {
        portalTimer = PANDA_PORTAL_CHARGE_SEC;
        o.sound?.('scan', new THREE.Vector3(portalPair.a.x, portalPair.a.y + 1, portalPair.a.z), 0.78);
        o.sound?.('scan', new THREE.Vector3(portalPair.b.x, portalPair.b.y + 1, portalPair.b.z), 0.78);
      }

      if (portalTimer > 0) {
        portalTimer = Math.max(0, portalTimer - dt);
        const prog = 1 - portalTimer / PANDA_PORTAL_CHARGE_SEC;
        for (const p of pads) {
          const ud = p.mesh.userData;
          ud.vortex.rotation.z += dt * (4.5 + prog * 9.0);
          ud.vortexMat.opacity = 0.85;
          ud.rimMat.opacity = 1.0;
          ud.pulseRingMat.opacity = 0.55 + 0.45 * Math.sin(nowSec * 16);
          ud.pulseRing.scale.setScalar(0.85 + prog * 0.45);
          ud.beamMat.opacity = 0.24 + prog * 0.48;
          ud.beamMesh.rotation.y += dt * 4.5;
        }
        if (portalTimer <= 0) {
          portalCooldown = PANDA_PORTAL_COOLDOWN;
          if (standingOnA) {
            o.teleportPlayer?.(portalPair.b.x, portalPair.b.z, portalPair.b.y);
          } else if (standingOnB) {
            o.teleportPlayer?.(portalPair.a.x, portalPair.a.z, portalPair.a.y);
          }
          for (const p of pads) {
            o.fx?.flash?.(new THREE.Vector3(p.x, p.y + 1.1, p.z), 0x38bdf8, 3.2, 0.35);
            spawnBlueBurst(new THREE.Vector3(p.x, p.y + 0.7, p.z), 2.4, 0x7dd3fc);
            o.sound?.('voltWarp', new THREE.Vector3(p.x, p.y + 1.0, p.z), 0.85);
            p.mesh.userData.pulseRingMat.opacity = 0;
            p.mesh.userData.beamMat.opacity = 0;
          }
        }
      } else {
        for (const p of pads) {
          const ud = p.mesh.userData;
          ud.vortex.rotation.z += dt * 3.4;
          ud.vortexMat.opacity = portalCooldown > 0 ? 0.38 : 0.72;
          ud.rimMat.opacity = portalCooldown > 0 ? 0.45 : 0.85;
          ud.pulseRingMat.opacity = 0;
          ud.beamMat.opacity = 0;
        }
      }
    }

    // 3. Update Giant Panda Bear (X) — uses A* pathfinding around walls to chase nearest enemy & swipes paw 1/sec!
    if (bear) {
      bear.life -= dt;
      if (bear.life <= 0 || bear.hp <= 0) {
        clearBear();
      } else {
        bear.attackCd = Math.max(0, bear.attackCd - dt);
        bear.swipeAnim = Math.max(0, bear.swipeAnim - dt * 3.2);
        bear.pathTimer = Math.max(0, (bear.pathTimer || 0) - dt);
        bear.hpBg.lookAt(o.camera.position);
        if (bear.shieldMesh) {
          bear.shieldMesh.visible = bearShieldTime > 0;
          if (bear.shieldMesh.visible) {
            bear.shieldWire.rotation.y += dt * 1.9;
            bear.shieldWire.rotation.x += dt * 0.7;
            bear.shieldSphere.material.opacity = 0.22 + 0.10 * Math.sin(nowSec * 10);
            bear.shieldRing.rotation.z -= dt * 2.5;
          }
        }

        // Find nearest living enemy (bots + enemy remotes)
        let target = null;
        let bestDist = Infinity;
        for (const b of bots) {
          if (!b.alive) continue;
          if (b.team === bear.ownerTeam && !o.friendlyFire?.()) continue;
          const d = Math.hypot(b.g.position.x - bear.pos.x, b.g.position.z - bear.pos.z);
          if (d < bestDist) {
            bestDist = d;
            target = { kind: 'bot', obj: b, x: b.g.position.x, y: b.g.position.y, z: b.g.position.z };
          }
        }
        if (o.isMp?.()) {
          for (const r of remotes) {
            if (!r || !r.alive || r.invulnerable || !r.eye) continue;
            const d = Math.hypot(r.eye.x - bear.pos.x, r.eye.z - bear.pos.z);
            if (d < bestDist) {
              bestDist = d;
              target = { kind: 'remote', obj: r, x: r.eye.x, y: r.eye.y - 1.5, z: r.eye.z };
            }
          }
        }

        let moving = false;
        if (target) {
          const dxTarget = target.x - bear.pos.x;
          const dzTarget = target.z - bear.pos.z;
          const distToTarget = Math.hypot(dxTarget, dzTarget) || 0.001;

          // Recompute A* path around walls every 0.35 s when chasing
          if (distToTarget > PANDA_BEAR_REACH * 0.85 && bear.pathTimer <= 0 && o.findPath) {
            bear.pathTimer = 0.35;
            const computed = o.findPath(bear.pos, new THREE.Vector3(target.x, 0, target.z));
            bear.path = Array.isArray(computed) ? computed : [];
          }

          // Advance through A* waypoints cleanly
          while (bear.path.length > 0 && Math.hypot(bear.path[0].x - bear.pos.x, bear.path[0].z - bear.pos.z) < 0.95) {
            bear.path.shift();
          }
          const steerGoal = (bear.path.length > 0 && distToTarget > 2.6) ? bear.path[0] : target;
          const dx = steerGoal.x - bear.pos.x;
          const dz = steerGoal.z - bear.pos.z;
          const dist = Math.hypot(dx, dz) || 0.001;

          const wantYaw = distToTarget <= PANDA_BEAR_REACH ? Math.atan2(dxTarget, dzTarget) : Math.atan2(dx, dz);
          let diff = wantYaw - bear.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          bear.yaw += diff * Math.min(1, dt * 9.5);

          if (distToTarget > PANDA_BEAR_REACH * 0.78) {
            moving = true;
            const step = PANDA_BEAR_SPEED * dt;
            const nx = bear.pos.x + (dx / dist) * step;
            const nz = bear.pos.z + (dz / dist) * step;
            if (isSpotClearOfObstacles(nx, nz, 0.56)) {
              bear.pos.x = nx;
              bear.pos.z = nz;
            } else if (isSpotClearOfObstacles(nx, bear.pos.z, 0.56)) {
              bear.pos.x = nx;
            } else if (isSpotClearOfObstacles(bear.pos.x, nz, 0.56)) {
              bear.pos.z = nz;
            } else {
              // Force immediate re-path if blocked on a tight corner
              bear.pathTimer = 0;
              const px = -dz / dist, pz = dx / dist;
              if (isSpotClearOfObstacles(bear.pos.x + px * step, bear.pos.z + pz * step, 0.56)) {
                bear.pos.x += px * step;
                bear.pos.z += pz * step;
              } else if (isSpotClearOfObstacles(bear.pos.x - px * step, bear.pos.z - pz * step, 0.56)) {
                bear.pos.x -= px * step;
                bear.pos.z -= pz * step;
              }
            }
          }

          // Strike with giant paw ONCE PER SECOND when within melee reach!
          if (!bear.isRemote && distToTarget <= PANDA_BEAR_REACH && bear.attackCd <= 0) {
            bear.attackCd = PANDA_BEAR_ATTACK_CD;
            bear.swipeAnim = 1.0;
            bear.swipeSide *= -1;
            const hitPt = new THREE.Vector3(target.x, (target.y || 0) + 1.05, target.z);
            _dir.set(dxTarget / distToTarget, 0, dzTarget / distToTarget);
            if (target.kind === 'bot') {
              const killed = o.damageBot?.(target.obj, PANDA_BEAR_DMG, false, _dir, bear.pos, { weapon: 27, point: hitPt });
              o.onHit?.(!!killed);
            } else if (target.kind === 'remote') {
              o.send?.({
                t: 'dmg',
                ...(target.obj.id ? { to: target.obj.id } : {}),
                n: PANDA_BEAR_DMG,
                by: 'player',
                kf: o.killMeta?.({ head: false, weapon: 27, point: hitPt }),
              });
              if (qBuffTime > 0) o.onLifesteal?.(PANDA_BEAR_DMG * PANDA_Q_LIFESTEAL_RATIO);
              o.onHit?.(false);
            }
            o.sound?.('batHitBody', hitPt, 0.85);
            o.fx?.sparks?.(hitPt, null, 'bot', 10, 4.8);
          }
        }

        bear.pos.y = Math.max(0, o.groundAt?.(bear.pos.x, bear.pos.z, bear.pos.y) ?? 0);
        bear.mesh.position.copy(bear.pos);
        bear.mesh.rotation.y = bear.yaw;

        // Animate Bear lumbering walk + heavy paw swipe!
        const ud = bear.mesh.userData;
        if (moving) bear.walkPhase += dt * 8.5;
        const swing = moving ? Math.sin(bear.walkPhase) * 0.45 : Math.sin(nowSec * 2.2) * 0.06;
        ud.leftLeg.rotation.x = swing;
        ud.rightLeg.rotation.x = -swing;
        ud.torso.rotation.z = moving ? Math.sin(bear.walkPhase) * 0.055 : 0;

        const swipeArc = Math.sin(bear.swipeAnim * Math.PI);
        if (bear.swipeAnim > 0) {
          if (bear.swipeSide > 0) {
            ud.rightArm.rotation.x = -1.65 * swipeArc;
            ud.rightArm.rotation.y = 0.55 * swipeArc;
            ud.leftArm.rotation.x = -swing * 0.4;
          } else {
            ud.leftArm.rotation.x = -1.65 * swipeArc;
            ud.leftArm.rotation.y = -0.55 * swipeArc;
            ud.rightArm.rotation.x = swing * 0.4;
          }
        } else {
          ud.leftArm.rotation.x = -swing * 0.55;
          ud.rightArm.rotation.x = swing * 0.55;
          ud.leftArm.rotation.y = 0;
          ud.rightArm.rotation.y = 0;
        }
      }
    }

    // 4. Update expanding blue impact bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        root.remove(b.ring);
        b.ring.geometry.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
      } else {
        const u = 1 - b.life / b.maxLife;
        b.ring.scale.setScalar(0.35 + u * b.radius);
        b.mat.opacity = 0.85 * (1 - u);
        b.ring.lookAt(o.camera.position);
      }
    }
  }

  function reset() {
    for (const orb of orbs) root.remove(orb.mesh);
    orbs.length = 0;
    for (const b of bursts) {
      root.remove(b.ring);
      b.ring.geometry.dispose();
      b.mat.dispose();
    }
    bursts.length = 0;
    clearPortals();
    clearBear();
    portalCooldown = 0;
    bearShieldTime = 0;
    qBuffTime = 0;
    castAnim = 0;
    digAnim = 0;
    summonAnim = 0;
  }

  function receive(m, team) {
    if (!m) return;
    if (m.t === 'pandaOrb') spawnRemoteOrb(m.p, m.d, team);
    else if (m.t === 'pandaPortal' && Array.isArray(m.a) && Array.isArray(m.b)) placePortals(m.a[0], m.a[1], m.b[0], m.b[1]);
    else if (m.t === 'pandaBear' && Array.isArray(m.p)) spawnBearAt(m.p[0], m.p[1], team || 'red', true);
    else if (m.t === 'pandaQ') {
      bearShieldTime = Math.min(10, Math.max(0.5, Number(m.dur) || PANDA_Q_DURATION));
      if (bear?.shieldMesh) bear.shieldMesh.visible = true;
    }
  }

  return {
    firePrimary,
    castQBuff,
    castPortalPits,
    castSummonBear,
    update,
    reset,
    receive,
    getTargetMeshes,
    damageTarget,
    damageBear: applyBearDamage,
    bearTargetForBot,
    getViewState: () => ({ castAnim, digAnim, summonAnim }),
    hasActiveBear: () => !!bear && bear.hp > 0,
    hasActivePortals: () => !!portalPair,
    isQBuffActive: () => qBuffTime > 0,
    qBuffTimeLeft: () => Math.max(0, qBuffTime),
    bearShieldTimeLeft: () => Math.max(0, bearShieldTime),
    bearTimeLeft: () => (bear ? Math.max(0, bear.life) : 0),
    portalTimeLeft: () => 0,
  };
}
