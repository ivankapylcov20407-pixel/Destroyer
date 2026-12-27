// Barrel (Бочонок) — Pirate Barrel Tank agent module:
// - Primary Weapon: Twin alternating left/right pirate shotguns (2x solid angle = sqrt(2) cone radius, 1.5x damage per pellet!).
// - Secondary Weapon (slot 2): Revolver.
// - Q Ability (5 pts): Yellow Shield — reduces ALL incoming damage by 70% (takes 30% dmg) for 3.0 seconds!
// - E Ability (7 pts): Barrel Roll — curls into a rolling barrel and rolls 13 cells (13 m) forward;
//   any enemy hit along the path is STUNNED for 1.0 second (+60 impact dmg)!
import * as THREE from 'three';

export const BARREL_Q_COST = 5;        // Q: Barrel Roll (5 pts)
export const BARREL_ROLL_DIST = 13.0;  // Exact 13 cells!
export const BARREL_ROLL_DUR = 0.78;
export const BARREL_ROLL_STUN_SEC = 1.0; // Exact 1.0 s stun on enemies hit!
export const BARREL_ROLL_DMG = 60;
export const BARREL_ROLL_HIT_R = 1.65;
export const BARREL_ROLL_MAX_WATER_DIST = 96.0;
export const BARREL_ROLL_MAX_BOUNCES = 16;

// Specular wall reflection (angle of incidence = angle of reflection) for Barrel rolling over water!
export function reflectRollDir(dir, hitX, hitZ) {
  const out = dir.clone();
  out.y = 0;
  if (hitX && !hitZ) {
    out.x = -out.x;
  } else if (hitZ && !hitX) {
    out.z = -out.z;
  } else {
    out.x = -out.x;
    out.z = -out.z;
  }
  if (out.lengthSq() < 1e-6) out.set(0, 0, -1);
  else out.normalize();
  return out;
}

export const BARREL_E_COST = 7;        // E: Yellow Shield (7 pts)
export const BARREL_SHIELD_SEC = 3.0;
export const BARREL_SHIELD_DR = 0.70;  // 70% damage reduction -> takes 30% damage!

export const BARREL_ULT_COST = 9;              // X: Slow Puddle + 6 s Pink-Pulsing Rage Mode (9 pts)
export const BARREL_RAGE_SEC = 6.0;
export const BARREL_RAGE_MOVE_MUL = 1.35;      // +35% movement speed
export const BARREL_RAGE_RELOAD_SPEED_MUL = 1.25; // +25% reload speed (duration / 1.25)
export const BARREL_RAGE_RATE_MUL = 0.70;      // -30% delay between shots

export const BARREL_SHOTGUN_SPREAD_MUL = Math.SQRT2; // Exact 2x solid angle (Omega ~ theta^2)!
export const BARREL_SHOTGUN_PELLET_DMG_MUL = 1.2;    // -20% damage at all distances (1.5 * 0.8 = 1.2)!
export const BARREL_SHOTGUN_RATE_MS = 540;           // +0.2 s delay between shots (340 + 200 = 540 ms)!

function buildSinglePirateShotgun() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x627084, metalness: 0.72, roughness: 0.34 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.65, roughness: 0.42 });
  const wood = new THREE.MeshStandardMaterial({ color: 0xc2541c, metalness: 0.12, roughness: 0.64 });
  const goldGlow = new THREE.MeshStandardMaterial({ color: 0xffd633, emissive: 0xffa600, emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.3 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a841, metalness: 0.85, roughness: 0.24 });
  const shellRed = new THREE.MeshStandardMaterial({ color: 0xd92638, metalness: 0.15, roughness: 0.45 });
  const bore = new THREE.MeshBasicMaterial({ color: 0x090b10 });

  // Chunky orange-brown pirate wooden frame & grip with glowing yellow pommel (matches reference!)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.082, 0.14), wood);
  body.position.set(0, 0.0, -0.01);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.12, 0.072), wood);
  grip.position.set(0, -0.078, -0.045);
  grip.rotation.x = -0.34;
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), goldGlow);
  pommel.position.set(0, -0.128, -0.068);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), darkMetal);
  guard.position.set(0, -0.052, 0.015);
  guard.rotation.y = Math.PI / 2;
  g.add(body, grip, pommel, guard);

  // Hinged break-action barrel pivot at front of frame (breaks downward cleanly on reload!)
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.008, 0.055);
  g.add(barrelPivot);

  const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.095, 10), brass);
  hingePin.rotation.z = Math.PI / 2;
  barrelPivot.add(hingePin);

  // Twin side-by-side heavy pirate shotgun barrels pointing along +Z
  for (const s of [-1, 1]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 0.28, 12), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(s * 0.031, 0.038, 0.12);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.015, 10), bore);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(s * 0.031, 0.038, 0.262);
    barrelPivot.add(barrel, hole);
  }
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.06), darkMetal);
  band.position.set(0, 0.038, 0.04);
  barrelPivot.add(band);

  // Twin animated shotgun shells inside breech chambers (eject out & fresh ones slide in on reload!)
  const makeShell = (side) => {
    const sg = new THREE.Group();
    sg.position.set(side * 0.031, 0.038, 0.015);
    const tubeRed = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.068, 10), shellRed);
    tubeRed.rotation.x = Math.PI / 2;
    tubeRed.position.z = 0.02;
    const capBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.022, 10), brass);
    capBrass.rotation.x = Math.PI / 2;
    capBrass.position.z = -0.02;
    sg.add(tubeRed, capBrass);
    barrelPivot.add(sg);
    return sg;
  };
  const shells = [makeShell(-1), makeShell(1)];
  g.userData.barrelPivot = barrelPivot;
  g.userData.shells = shells;

  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = false;
      m.frustumCulled = false;
      m.raycast = () => {};
    }
  });
  return g;
}

export function buildBarrelDualShotgunsViewmodel() {
  const root = new THREE.Group();
  root.name = 'BarrelDualShotguns';

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-0.30, -0.24, -0.52);
  const leftGun = buildSinglePirateShotgun();
  leftGun.rotation.y = Math.PI;
  leftGun.scale.setScalar(1.02);
  leftPivot.add(leftGun);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(0.30, -0.24, -0.52);
  const rightGun = buildSinglePirateShotgun();
  rightGun.rotation.y = Math.PI;
  rightGun.scale.setScalar(1.02);
  rightPivot.add(rightGun);

  root.add(leftPivot, rightPivot);
  root.userData.leftPivot = leftPivot;
  root.userData.rightPivot = rightPivot;
  root.userData.leftGun = leftGun;
  root.userData.rightGun = rightGun;
  return root;
}

function buildRollingBarrelMesh() {
  const g = new THREE.Group();
  const wood = new THREE.MeshToonMaterial({ color: 0xc85a1c });
  const hoop = new THREE.MeshToonMaterial({ color: 0xb0bccd });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.05, 16), wood);
  cyl.rotation.z = Math.PI / 2;
  g.add(cyl);
  for (const xOff of [-0.32, 0.32]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.16, 16), hoop);
    band.rotation.z = Math.PI / 2;
    band.position.x = xOff;
    g.add(band);
  }
  g.traverse((m) => { if (m.isMesh) m.raycast = () => {}; });
  return g;
}

export function createBarrelAgent(o) {
  let shieldTime = 0;
  let rageTime = 0;
  let ragePhase = 0;
  let activeRoll = null; // { origin, dir, dist, moved, dur, age, hitSet }
  let dualSide = 0; // 0 = left, 1 = right
  const dualKick = [0, 0];

  // Yellow protective shield screen overlay (1P visual cue!)
  let shieldOverlay = null;
  let rageOverlay = null;
  if (typeof document !== 'undefined') {
    shieldOverlay = document.createElement('div');
    shieldOverlay.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:26;display:none;border:6px solid rgba(255,222,52,0.78);box-shadow:inset 0 0 65px rgba(255,204,24,0.34);transition:opacity 0.1s;';
    document.body.appendChild(shieldOverlay);

    rageOverlay = document.createElement('div');
    rageOverlay.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:25;display:none;border:7px solid rgba(255,72,186,0.78);box-shadow:inset 0 0 95px rgba(255,46,168,0.44);';
    document.body.appendChild(rageOverlay);
  }

  // 3D Yellow Shield dome following local player (and remote shields pool)
  const localShieldGroup = new THREE.Group();
  const shieldDomeMat = new THREE.MeshBasicMaterial({
    color: 0xffd829,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: 0xffe96b,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 16), shieldDomeMat);
  const shieldRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.22, 32), shieldRingMat);
  shieldRing.rotation.x = -Math.PI / 2;
  shieldRing.position.y = -0.82;
  localShieldGroup.add(shieldDome, shieldRing);
  localShieldGroup.visible = false;
  localShieldGroup.traverse((m) => (m.raycast = () => {}));
  o.scene.add(localShieldGroup);

  const remoteShields = []; // { remote, group, ring, time }
  const remoteRages = [];   // { remote, group, ring, cyl, cylMat, ringMat, savedMats, time, phase }
  const rollFx = [];        // { mesh, pos, dir, speed, age, dur }

  // 3D Pulsing Pink Rage Aura following local player
  const localRageGroup = new THREE.Group();
  const localRageCylMat = new THREE.MeshBasicMaterial({
    color: 0xff3cb4,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const localRageRingMat = new THREE.MeshBasicMaterial({
    color: 0xff7ae0,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const localRageCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.85, 20, 1, true), localRageCylMat);
  const localRageRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.32, 32), localRageRingMat);
  localRageRing.rotation.x = -Math.PI / 2;
  localRageRing.position.y = -0.82;
  localRageGroup.add(localRageCyl, localRageRing);
  localRageGroup.visible = false;
  localRageGroup.traverse((m) => (m.raycast = () => {}));
  o.scene.add(localRageGroup);

  function castRage() {
    if (!o.playerAlive()) return false;
    rageTime = BARREL_RAGE_SEC;
    ragePhase = 0;
    o.sound?.('berserkStart', null, 0.88);
    o.fx?.flash?.(o.camera.position.clone(), 0xff48b8, 2.8, 0.42);
    o.fx?.sparks?.(o.camera.position.clone().add(new THREE.Vector3(0, -0.4, 0)), null, 'bot', 18, 5.2);
    if (o.isMp?.()) {
      o.send?.({ t: 'barrelRage', dur: BARREL_RAGE_SEC });
    }
    return true;
  }

  function receiveRage(remote, dur = BARREL_RAGE_SEC) {
    if (!remote?.g) return;
    const existing = remoteRages.find((r) => r.remote === remote);
    if (existing) {
      existing.time = Math.max(existing.time, dur);
      return;
    }
    const g = new THREE.Group();
    const cylMat = localRageCylMat.clone();
    cylMat.opacity = 0.34;
    const ringMat = localRageRingMat.clone();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 1.95, 20, 1, true), cylMat);
    cyl.position.y = 0.98;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 1.24, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    g.add(cyl, ring);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);

    // Save original emissive of Barrel's body materials so we can pulse the entire avatar bright pink cleanly!
    const savedMats = [];
    const seen = new Set();
    remote.g.traverse((m) => {
      if (!m.isMesh || !m.material) return;
      const list = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of list) {
        if (!mat || !mat.emissive || seen.has(mat)) continue;
        seen.add(mat);
        savedMats.push({ mat, hex: mat.emissive.getHex(), intensity: mat.emissiveIntensity ?? 0 });
      }
    });
    remoteRages.push({ remote, group: g, ring, cyl, cylMat, ringMat, savedMats, time: dur, phase: 0 });
    o.sound?.('berserkStart', remote.g.position, 0.78);
  }

  function castShield() {
    if (!o.playerAlive()) return false;
    shieldTime = BARREL_SHIELD_SEC;
    o.sound?.('shieldUp', o.camera.position, 0.95);
    o.fx?.flash?.(o.camera.position.clone(), 0xffd829, 2.2, 0.35);
    if (o.isMp?.()) {
      o.send?.({ t: 'barrelShield', dur: BARREL_SHIELD_SEC });
    }
    o.notify?.('БОЧОНОК · ЖЁЛТЫЙ ЩИТ (−70% УРОНА · 3.0 С)!');
    return true;
  }

  function receiveShield(remote, dur = BARREL_SHIELD_SEC) {
    if (!remote?.g) return;
    const existing = remoteShields.find((s) => s.remote === remote);
    if (existing) {
      existing.time = Math.max(existing.time, dur);
      return;
    }
    const g = new THREE.Group();
    const dm = shieldDomeMat.clone();
    dm.opacity = 0.32;
    const rm = shieldRingMat.clone();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 20, 14), dm);
    dome.position.y = 0.95;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 28), rm);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.1;
    g.add(dome, ring);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    remoteShields.push({ remote, group: g, ring, time: dur });
  }

  function castRoll() {
    if (!o.playerAlive() || activeRoll) return false;
    const origin = new THREE.Vector3(o.camera.position.x, o.getJy ? o.getJy() : 0, o.camera.position.z);
    const dir = new THREE.Vector3();
    o.camera.getWorldDirection(dir);
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
    dir.normalize();

    activeRoll = {
      origin,
      dir,
      dist: BARREL_ROLL_DIST,
      moved: 0,
      dur: BARREL_ROLL_DUR,
      age: 0,
      bounces: 0,
      dryAfterWater: 0,
      hitSet: new Set(),
    };
    o.sound?.('neonSlide', origin, 1.0);
    o.fx?.sparks?.(origin.clone().add(new THREE.Vector3(0, 0.7, 0)), null, 'heal', 14, 4.5);
    if (o.isMp?.()) {
      o.send?.({ t: 'barrelRoll', dur: BARREL_ROLL_DUR, o: origin.toArray(), d: dir.toArray() });
    }
    o.notify?.('БОЧОНОК · ТАРАН НА 13 КЛЕТОК (СТАН 1 С)!');
    return true;
  }

  function receiveRoll(msg) {
    if (!msg || !Array.isArray(msg.o) || !Array.isArray(msg.d)) return;
    const pos = new THREE.Vector3(...msg.o);
    const dir = new THREE.Vector3(...msg.d).normalize();
    const mesh = buildRollingBarrelMesh();
    mesh.position.set(pos.x, pos.y + 0.65, pos.z);
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    o.scene.add(mesh);
    rollFx.push({ mesh, pos, dir, speed: BARREL_ROLL_DIST / BARREL_ROLL_DUR, age: 0, dur: BARREL_ROLL_DUR });
    o.sound?.('neonSlide', pos, 0.85);
  }

  function checkRollCollisions(r) {
    const myTeam = o.myTeam();
    const cx = o.camera.position.x;
    const cz = o.camera.position.z;
    const cy = o.getJy ? o.getJy() : 0;
    const hitDir = new THREE.Vector3(r.dir.x, 0.15, r.dir.z).normalize();

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam || r.hitSet.has(b)) continue;
      const bp = b.g.position;
      if (Math.hypot(bp.x - cx, bp.z - cz) <= BARREL_ROLL_HIT_R && Math.abs(bp.y - cy) <= 2.4) {
        r.hitSet.add(b);
        b.slowTime = Math.max(b.slowTime || 0, BARREL_ROLL_STUN_SEC);
        b.stunColor = 0xffd829;
        o.onTargetDisplaced?.(`bot_${b.index}`, bp.x, bp.z);
        o.damageBot?.(b, BARREL_ROLL_DMG, false, hitDir, o.camera.position.clone(), {
          weaponName: 'БОЧОНОК-ТАРАН',
          stun: BARREL_ROLL_STUN_SEC,
        });
        o.fx?.sparks?.(bp.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'bot', 14, 4.5);
      }
    }
    for (const rem of o.enemyRemotes?.() || []) {
      if (!rem?.alive || !rem.g || r.hitSet.has(rem)) continue;
      const rp = rem.g.position;
      if (Math.hypot(rp.x - cx, rp.z - cz) <= BARREL_ROLL_HIT_R && Math.abs(rp.y - cy) <= 2.4) {
        r.hitSet.add(rem);
        o.damageRemote?.(rem, BARREL_ROLL_DMG, {
          head: false,
          weaponName: 'БОЧОНОК-ТАРАН',
          stun: BARREL_ROLL_STUN_SEC,
          point: rp.clone(),
        });
        o.fx?.sparks?.(rp.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'bot', 14, 4.5);
      }
    }
  }

  function nextShotgunSide() {
    const s = dualSide;
    dualSide = 1 - dualSide;
    dualKick[s] = 1.0;
    return s;
  }

  function animateViewmodel(vm, dt, reloading = false, reloadU = 0) {
    if (!vm) return;
    dualKick[0] = Math.max(0, dualKick[0] - dt * 5.8);
    dualKick[1] = Math.max(0, dualKick[1] - dt * 5.8);
    const lp = vm.userData?.leftPivot;
    const rp = vm.userData?.rightPivot;
    const tiltReload = reloading ? Math.sin(Math.min(1, reloadU) * Math.PI) * 0.26 : 0;
    if (lp) {
      lp.position.set(-0.30, -0.24 + dualKick[0] * 0.03 - tiltReload * 0.08, -0.52 + dualKick[0] * 0.14);
      lp.rotation.set(dualKick[0] * 0.42 + tiltReload, 0, reloading ? -tiltReload * 0.65 : 0);
    }
    if (rp) {
      rp.position.set(0.30, -0.24 + dualKick[1] * 0.03 - tiltReload * 0.08, -0.52 + dualKick[1] * 0.14);
      rp.rotation.set(dualKick[1] * 0.42 + tiltReload, 0, reloading ? tiltReload * 0.65 : 0);
    }
    // Break-action reload on BOTH left & right pirate shotguns:
    // snap open -> eject spent shells -> slide fresh shells in -> snap barrels shut!
    for (const gun of [vm.userData?.leftGun, vm.userData?.rightGun]) {
      const bp = gun?.userData?.barrelPivot;
      const shells = gun?.userData?.shells;
      if (!bp || !shells) continue;
      if (reloading) {
        const u = Math.max(0, Math.min(1, reloadU));
        if (u < 0.18) {
          bp.rotation.x = -(u / 0.18) * 0.90;
          for (const sh of shells) { sh.visible = true; sh.position.y = 0.038; sh.position.z = 0.015; }
        } else if (u < 0.44) {
          bp.rotation.x = -0.90;
          const eu = (u - 0.18) / 0.26;
          for (const sh of shells) { sh.visible = true; sh.position.z = 0.015 - eu * 0.25; sh.position.y = 0.038 - eu * eu * 0.10; }
        } else if (u < 0.54) {
          bp.rotation.x = -0.90;
          for (const sh of shells) { sh.visible = false; }
        } else if (u < 0.80) {
          bp.rotation.x = -0.90;
          const iu = (u - 0.54) / 0.26;
          for (const sh of shells) { sh.visible = true; sh.position.z = -0.22 + iu * 0.235; sh.position.y = 0.075 - iu * 0.037; }
        } else {
          const cu = (u - 0.80) / 0.20;
          bp.rotation.x = -0.90 * (1 - cu);
          for (const sh of shells) { sh.visible = true; sh.position.y = 0.038; sh.position.z = 0.015; }
        }
      } else {
        bp.rotation.x = 0;
        for (const sh of shells) { sh.visible = true; sh.position.y = 0.038; sh.position.z = 0.015; }
      }
    }
  }

  function update(dt) {
    if (shieldTime > 0) {
      shieldTime = o.playerAlive() ? Math.max(0, shieldTime - dt) : 0;
    }
    const shieldOn = shieldTime > 0 && o.playerAlive();
    localShieldGroup.visible = shieldOn;
    if (shieldOn) {
      localShieldGroup.position.set(o.camera.position.x, (o.getJy ? o.getJy() : 0) + 1.0, o.camera.position.z);
      shieldRing.rotation.z += dt * 3.2;
      shieldDomeMat.opacity = 0.20 + Math.sin(performance.now() * 0.012) * 0.05;
    }
    if (shieldOverlay) {
      shieldOverlay.style.display = shieldOn ? 'block' : 'none';
      if (shieldOn) shieldOverlay.style.opacity = String(Math.min(1, shieldTime * 1.4));
    }

    // X Ultimate: 6 s Pink-Pulsing Rage Mode!
    if (rageTime > 0) {
      rageTime = o.playerAlive() ? Math.max(0, rageTime - dt) : 0;
      ragePhase += dt * 9.5;
    }
    const rageOn = rageTime > 0 && o.playerAlive();
    localRageGroup.visible = rageOn;
    if (rageOn) {
      const pulse = 0.5 + 0.5 * Math.sin(ragePhase);
      localRageGroup.position.set(o.camera.position.x, (o.getJy ? o.getJy() : 0) + 0.95, o.camera.position.z);
      localRageRing.rotation.z -= dt * 4.2;
      localRageRing.scale.setScalar(0.94 + pulse * 0.16);
      localRageCylMat.opacity = 0.14 + pulse * 0.24;
      localRageRingMat.opacity = 0.52 + pulse * 0.42;
      if (rageOverlay) {
        rageOverlay.style.display = 'block';
        const fade = Math.min(1, rageTime * 1.6);
        const op = (0.42 + pulse * 0.52) * fade;
        rageOverlay.style.opacity = String(op.toFixed(3));
        rageOverlay.style.boxShadow = `inset 0 0 ${Math.round(70 + pulse * 65)}px rgba(255,46,168,${(0.28 + pulse * 0.30).toFixed(2)})`;
      }
    } else if (rageOverlay) {
      rageOverlay.style.display = 'none';
    }

    // Active 13-cell Barrel Roll (can roll straight across water! If trajectory ends on water, keeps rolling
    // until reaching dry standable ground; if a wall blocks him while over water, bounces predictably with
    // angle of incidence = angle of reflection until reaching dry ground!)
    if (activeRoll) {
      if (!o.playerAlive()) {
        activeRoll = null;
      } else {
        activeRoll.age += dt;
        const speed = activeRoll.dist / activeRoll.dur;
        const wallBlocked = (x, z, y) =>
          typeof o.isWallBlocked === 'function'
            ? o.isWallBlocked(x, z, y)
            : (typeof o.isBlockedPos === 'function' ? o.isBlockedPos(x, z, y) : false);
        const onWater = (x, z) => (typeof o.isOnWater === 'function' ? !!o.isOnWater(x, z) : false);

        const curY = o.getJy ? o.getJy() : 0;
        const overWaterNow = onWater(o.camera.position.x, o.camera.position.z);
        const pastBaseDist = activeRoll.moved >= activeRoll.dist - 0.02;
        // If we haven't reached 13 cells yet, cap step to remaining base dist ONLY if not on water;
        // once on water past 13 cells, roll full speed until dry ground is reached!
        const stepTotal = (!pastBaseDist && !overWaterNow)
          ? Math.min(activeRoll.dist - activeRoll.moved, speed * dt)
          : speed * dt;
        const subSteps = Math.max(1, Math.ceil(stepTotal / 0.20));
        const subStep = stepTotal / subSteps;
        let stopped = false;

        for (let s = 0; s < subSteps; s++) {
          const cx = o.camera.position.x;
          const cz = o.camera.position.z;
          const nx = cx + activeRoll.dir.x * subStep;
          const nz = cz + activeRoll.dir.z * subStep;

          if (wallBlocked(nx, nz, curY)) {
            // ALWAYS bounce off ANY wall (on dry ground OR on water!) with predictable specular reflection
            // (angle of incidence = angle of reflection) and keep rolling until completing the full 13 m (and exiting water)!
            let hitX = wallBlocked(nx, cz, curY);
            let hitZ = wallBlocked(cx, nz, curY);
            if (!hitX && !hitZ) {
              const probe = Math.max(subStep * 1.5, 0.22);
              hitX = wallBlocked(cx + activeRoll.dir.x * probe, cz, curY);
              hitZ = wallBlocked(cx, cz + activeRoll.dir.z * probe, curY);
            }
            activeRoll.dir.copy(reflectRollDir(activeRoll.dir, hitX, hitZ));
            activeRoll.bounces = (activeRoll.bounces || 0) + 1;
            o.sound?.('gumBounce', o.camera.position, 0.85);
            o.fx?.sparks?.(new THREE.Vector3(cx, curY + 0.55, cz), null, 'wall', 10, 4.2);
            // Step slightly along reflected vector so we immediately clear the wall face
            const rx = cx + activeRoll.dir.x * (subStep * 0.5);
            const rz = cz + activeRoll.dir.z * (subStep * 0.5);
            if (!wallBlocked(rx, rz, curY)) {
              o.camera.position.x = rx;
              o.camera.position.z = rz;
              activeRoll.moved += subStep * 0.5;
            }
            if (activeRoll.bounces >= BARREL_ROLL_MAX_BOUNCES) {
              stopped = true;
              break;
            }
            continue;
          }

          o.camera.position.x = nx;
          o.camera.position.z = nz;
          activeRoll.moved += subStep;

          // Past the 13-cell roll distance: exit as soon as we reach valid dry ground (not water & not wall)!
          if (activeRoll.moved >= activeRoll.dist - 0.02 && !onWater(nx, nz)) {
            activeRoll.dryAfterWater = (activeRoll.dryAfterWater || 0) + subStep;
            // Roll just a tiny 0.12 m onto shore so standing foot radius is 100% dry & clear of water!
            if (!overWaterNow || activeRoll.dryAfterWater >= 0.12) {
              stopped = true;
              break;
            }
          }
          if (activeRoll.moved >= BARREL_ROLL_MAX_WATER_DIST) {
            stopped = true;
            break;
          }
        }

        checkRollCollisions(activeRoll);
        if (Math.random() < 0.72) {
          const splashKind = onWater(o.camera.position.x, o.camera.position.z) ? 'heal' : 'wall';
          o.fx?.sparks?.(
            new THREE.Vector3(o.camera.position.x, curY + 0.35, o.camera.position.z),
            null,
            splashKind,
            splashKind === 'heal' ? 4 : 2,
            splashKind === 'heal' ? 3.2 : 2.2,
          );
        }

        const stillOnWater = onWater(o.camera.position.x, o.camera.position.z);
        const safetyDone = activeRoll.moved >= BARREL_ROLL_MAX_WATER_DIST || activeRoll.bounces >= BARREL_ROLL_MAX_BOUNCES || activeRoll.age >= 6.0;
        if (safetyDone || (stopped && !stillOnWater) || (!stillOnWater && activeRoll.moved >= activeRoll.dist - 0.02)) {
          if (stillOnWater && typeof o.pushOutOfWater === 'function') {
            const safeDry = o.pushOutOfWater(o.camera.position.x, o.camera.position.z);
            if (safeDry) {
              o.camera.position.x = safeDry.x;
              o.camera.position.z = safeDry.z;
            }
          }
          activeRoll = null;
        }
      }
    }

    // Remote yellow shields
    for (let i = remoteShields.length - 1; i >= 0; i--) {
      const rs = remoteShields[i];
      rs.time -= dt;
      if (rs.time <= 0 || !rs.remote?.alive || !rs.remote.g) {
        o.scene.remove(rs.group);
        remoteShields.splice(i, 1);
        continue;
      }
      rs.group.position.copy(rs.remote.g.position);
      rs.ring.rotation.z += dt * 3.5;
    }

    // Remote pink-pulsing Rage auras & avatar tint!
    for (let i = remoteRages.length - 1; i >= 0; i--) {
      const rr = remoteRages[i];
      rr.time -= dt;
      rr.phase += dt * 9.5;
      if (rr.time <= 0 || !rr.remote?.alive || !rr.remote.g) {
        for (const s of rr.savedMats) {
          s.mat.emissive.setHex(s.hex);
          s.mat.emissiveIntensity = s.intensity;
        }
        o.scene.remove(rr.group);
        remoteRages.splice(i, 1);
        continue;
      }
      const pulse = 0.5 + 0.5 * Math.sin(rr.phase);
      rr.group.position.copy(rr.remote.g.position);
      rr.ring.rotation.z -= dt * 4.2;
      rr.ring.scale.setScalar(0.92 + pulse * 0.22);
      rr.cyl.scale.set(0.95 + pulse * 0.14, 1, 0.95 + pulse * 0.14);
      rr.cylMat.opacity = 0.18 + pulse * 0.34;
      rr.ringMat.opacity = 0.55 + pulse * 0.42;
      for (const s of rr.savedMats) {
        s.mat.emissive.setHex(0xff38b4);
        s.mat.emissiveIntensity = 0.25 + pulse * 0.95;
      }
    }

    // Remote rolling barrel visual
    for (let i = rollFx.length - 1; i >= 0; i--) {
      const rf = rollFx[i];
      rf.age += dt;
      rf.pos.addScaledVector(rf.dir, rf.speed * dt);
      rf.mesh.position.set(rf.pos.x, rf.pos.y + 0.65, rf.pos.z);
      rf.mesh.rotation.x += dt * 16;
      if (rf.age >= rf.dur) {
        o.scene.remove(rf.mesh);
        rollFx.splice(i, 1);
      }
    }
  }

  function reset() {
    shieldTime = 0;
    rageTime = 0;
    ragePhase = 0;
    activeRoll = null;
    localShieldGroup.visible = false;
    localRageGroup.visible = false;
    if (shieldOverlay) shieldOverlay.style.display = 'none';
    if (rageOverlay) rageOverlay.style.display = 'none';
    for (const rs of remoteShields) o.scene.remove(rs.group);
    remoteShields.length = 0;
    for (const rr of remoteRages) {
      for (const s of rr.savedMats) {
        s.mat.emissive.setHex(s.hex);
        s.mat.emissiveIntensity = s.intensity;
      }
      o.scene.remove(rr.group);
    }
    remoteRages.length = 0;
    for (const rf of rollFx) o.scene.remove(rf.mesh);
    rollFx.length = 0;
  }

  return {
    castShield,
    receiveShield,
    isShieldActive: () => shieldTime > 0,
    getShieldRemaining: () => shieldTime,
    damageMultiplier: () => (shieldTime > 0 ? 1 - BARREL_SHIELD_DR : 1),
    castRage,
    receiveRage,
    isRageActive: () => rageTime > 0,
    getRageRemaining: () => rageTime,
    getRagePulse: () => (rageTime > 0 ? 0.5 + 0.5 * Math.sin(ragePhase) : 0),
    rageMoveMultiplier: () => (rageTime > 0 ? BARREL_RAGE_MOVE_MUL : 1),
    rageReloadDurationMultiplier: () => (rageTime > 0 ? 1 / BARREL_RAGE_RELOAD_SPEED_MUL : 1),
    rageFireRateMultiplier: () => (rageTime > 0 ? BARREL_RAGE_RATE_MUL : 1),
    castRoll,
    receiveRoll,
    isRolling: () => !!activeRoll,
    nextShotgunSide,
    animateViewmodel,
    update,
    reset,
  };
}
