// Batch 2 of E-abilities & reworked X ultimates:
// 1. Nova X (10 pts): 20 m radius / 60 deg floor sector -> after 2.0 s:
//    - Enemies inside: launched upward + 3.0 s stun + 3.0 s concussion ear-ringing!
//    - Teammates inside: launched upward + 3.0 s concussion ear-ringing (NO stun)!
// 2. Neon X (9 pts): 10.0 s infinite-length laser beam from 2 outstretched fingers on right hand
//    - 40 dmg every 0.5 s straight along crosshair (2x headshot = 80 dmg)!
// 3. Echo Q (6 pts): Electric Shock Arrow from Echo's bow -> explodes on any surface in a 7.0 m sphere for 120 dmg!
// 4. Engineer X (10 pts): Parabolic stealth mine (<= 10 m like Alchemist/Baron):
//    - Builds for 2.0 s (visible from any distance while building)
//    - Once armed: hidden from enemies unless < 3.0 m away; stepping on it -> tall upward explosion & 200 dmg!
//    - Shooting it detonates it in a 3.0 m radius (so shooting from >3 m safely clears it with 0 dmg to distant enemies!)
// 5. Milli X (10 pts): Pulls all enemies within 12.0 m by 6.0 m closer to Milli (12 m -> 6 m, 8 m -> 2 m)!
import * as THREE from 'three';

export const NOVA_SECTOR_COST = 10;
export const NOVA_SECTOR_RADIUS = 20.0;
export const NOVA_SECTOR_ANGLE_DEG = 60.0;
export const NOVA_SECTOR_HALF_RAD = THREE.MathUtils.degToRad(NOVA_SECTOR_ANGLE_DEG * 0.5);
export const NOVA_SECTOR_DELAY = 2.0;
export const NOVA_SECTOR_STUN = 3.0;
export const NOVA_SECTOR_DEAF = 3.0;
export const NOVA_SECTOR_LAUNCH_VY = 11.5;

export const NEON_LASER_COST = 9;
export const NEON_LASER_DURATION = 10.0;
export const NEON_LASER_TICK = 0.15;
export const NEON_LASER_DMG = 40;
export const NEON_LASER_HEAD_MUL = 2;
export const NEON_LASER_MAX_RANGE = 260;

export const ECHO_SHOCK_COST = 6;
export const ECHO_SHOCK_RADIUS = 7.0;
export const ECHO_SHOCK_DMG = 120;
export const ECHO_SHOCK_SPEED = 42.0;
export const ECHO_SHOCK_GRAVITY = 7.5;

export const ENG_MINE_COST = 10;
export const ENG_MINE_MAX_RANGE = 10.0;
export const ENG_MINE_BUILD_TIME = 2.0;
export const ENG_MINE_DETECT_RADIUS = 3.0;
export const ENG_MINE_TRIGGER_RADIUS = 1.6;
export const ENG_MINE_BLAST_RADIUS = 3.0;
export const ENG_MINE_DMG = 200;
const MINE_GRAVITY = 18.0;

export const MILLI_PULL_COST = 9;
export const MILLI_PULL_RADIUS = 16.0;
export const MILLI_PULL_DIST = 7.2;
export const MILLI_PULL_MIN_STOP = 1.1;
export const MILLI_PULL_DURATION = 0.42;
export const MILLI_SLAM_RADIUS = 5.0;
export const MILLI_SLAM_DMG = 60;
export const MILLI_SLAM_KNOCKBACK = 6.0;
export const MILLI_SLAM_PUSH_DUR = 0.34;

const UP = new THREE.Vector3(0, 1, 0);
const CENTER_NDC = new THREE.Vector2(0, 0);

function isVisibleInScene(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

// Pure geometry helpers (exported for unit tests!)
export function isPointInSector(origin, dir, px, pz, radius = NOVA_SECTOR_RADIUS, halfRad = NOVA_SECTOR_HALF_RAD) {
  const dx = px - origin.x;
  const dz = pz - origin.z;
  const distSq = dx * dx + dz * dz;
  if (distSq > radius * radius) return false;
  if (distSq < 0.0004) return true;
  const dist = Math.sqrt(distSq);
  const dLen = Math.hypot(dir.x, dir.z) || 1;
  const dot = (dx * dir.x + dz * dir.z) / (dist * dLen);
  return dot >= Math.cos(halfRad) - 1e-5;
}

export function computeMilliPullTarget(milliPos, enemyPos, radius = MILLI_PULL_RADIUS, pullDist = MILLI_PULL_DIST, minStop = MILLI_PULL_MIN_STOP) {
  const dx = enemyPos.x - milliPos.x;
  const dz = enemyPos.z - milliPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist > radius) return null;
  if (dist <= minStop) return { x: enemyPos.x, z: enemyPos.z, moved: 0, finalDist: dist };
  const step = Math.min(pullDist, dist - minStop);
  const finalDist = dist - step;
  const ratio = finalDist / dist;
  return {
    x: milliPos.x + dx * ratio,
    z: milliPos.z + dz * ratio,
    moved: step,
    finalDist,
  };
}

export function computeMineLobVelocity(start, target, g = MINE_GRAVITY) {
  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const dy = target.y - start.y;
  const horiz = Math.hypot(dx, dz);
  const flightTime = THREE.MathUtils.clamp(0.30 + horiz * 0.044, 0.28, 0.78);
  return {
    vx: dx / flightTime,
    vy: (dy + 0.5 * g * flightTime * flightTime) / flightTime,
    vz: dz / flightTime,
    flightTime,
  };
}

// ── 1st-person Viewmodel: Neon's outstretched right hand with 2 glowing electric fingers! ──
export function buildNeonFingerViewmodel() {
  const g = new THREE.Group();
  g.name = 'NeonFingerViewmodel';
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x132b3a, roughness: 0.42, metalness: 0.35 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x1a566b, emissive: 0x0b3a4a, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.25 });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0x38f8ff });
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xd8ffff });

  // Outstretched forearm + wrist cuff
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.34, 10), gloveMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0.0, -0.02, 0.16);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 8, 18), neonMat);
  cuff.position.set(0.0, -0.02, 0.02);

  // Palm
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.13), skinMat);
  palm.position.set(0.0, -0.015, -0.05);
  const palmStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.09), neonMat);
  palmStrip.position.set(0.0, 0.024, -0.05);

  // Two extended fingers (index & middle) pointing straight forward along -Z!
  const indexFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.115, 6, 10), skinMat);
  indexFinger.rotation.x = Math.PI / 2;
  indexFinger.position.set(-0.021, 0.008, -0.175);
  const middleFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.125, 6, 10), skinMat);
  middleFinger.rotation.x = Math.PI / 2;
  middleFinger.position.set(0.019, 0.010, -0.18);

  // Curled ring/pinky/thumb
  const curled = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.055), gloveMat);
  curled.position.set(0.045, -0.035, -0.10);
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.06, 6, 8), gloveMat);
  thumb.rotation.set(0.5, 0, -0.7);
  thumb.position.set(-0.052, -0.022, -0.09);

  // Glowing electric arcs/cores at the tips of the two outstretched fingers
  const tipGroup = new THREE.Group();
  tipGroup.position.set(-0.001, 0.009, -0.255);
  const tipCore = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), tipMat);
  const tipRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.009, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0x38f8ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  tipGroup.add(tipCore, tipRing);

  g.add(arm, cuff, palm, palmStrip, indexFinger, middleFinger, curled, thumb, tipGroup);
  g.position.set(0.22, -0.18, -0.44);
  g.userData.tipGroup = tipGroup;
  g.userData.tipRing = tipRing;
  g.traverse((m) => {
    if (m.isMesh) {
      m.frustumCulled = false;
      m.castShadow = false;
      m.raycast = () => {};
    }
  });
  return g;
}

// ── 1st-person Viewmodel: Engineer's stealth landmine held in hand ──
function buildMineCoreMesh() {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.55 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0xf4b650, roughness: 0.35, metalness: 0.45 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3b4f });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.14, 16), baseMat);
  disc.position.y = 0.07;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.08, 12), armorMat);
  plate.position.y = 0.16;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), ledMat);
  led.position.y = 0.22;
  g.add(disc, plate, led);
  g.userData.led = led;
  return g;
}

export function buildEngineerMineViewmodel() {
  const g = new THREE.Group();
  g.name = 'EngineerMineViewmodel';
  const mine = buildMineCoreMesh();
  mine.scale.setScalar(0.48);
  mine.rotation.set(0.35, 0.2, -0.15);
  mine.position.set(0.02, -0.12, -0.02);
  g.add(mine);
  g.position.set(0.22, -0.16, -0.52);
  g.userData.led = mine.userData.led;
  g.traverse((m) => {
    if (m.isMesh) {
      m.frustumCulled = false;
      m.castShadow = false;
      m.raycast = () => {};
    }
  });
  return g;
}

export function createHeroEAbilities2(o) {
  const ray = new THREE.Raycaster();
  const sectors = [];
  const shockArrows = [];
  const shockBlasts = [];
  const mines = [];
  const mineBlasts = [];
  const pullFx = [];
  const slamFx = [];
  const pendingMilliSlams = [];
  const botPulls = [];
  const remoteLaserBeams = [];

  // ── Neon X: 10 s 2-finger continuous infinite laser state ──
  let neonLaser = null; // { timeLeft, tickAcc }
  const localBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38f8ff,
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const localCoreMat = new THREE.MeshBasicMaterial({
    color: 0xeaffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const localBeamOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8, 1, true), localBeamMat);
  const localBeamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 6, 1, true), localCoreMat);
  localBeamOuter.raycast = () => {};
  localBeamCore.raycast = () => {};
  localBeamOuter.frustumCulled = false;
  localBeamCore.frustumCulled = false;
  localBeamOuter.visible = false;
  localBeamCore.visible = false;
  o.scene.add(localBeamOuter, localBeamCore);

  // ── Engineer X: Parabolic mine aim preview (same feel as Alchemist/Baron ult, <= 10 m!) ──
  let mineAiming = false;
  const mineAimTarget = new THREE.Vector3();
  const mineArcPoints = [];
  for (let i = 0; i < 24; i++) mineArcPoints.push(new THREE.Vector3());
  const mineArcGeo = new THREE.BufferGeometry().setFromPoints(mineArcPoints);
  const mineArcLine = new THREE.Line(
    mineArcGeo,
    new THREE.LineBasicMaterial({ color: 0xf4b650, transparent: true, opacity: 0.92 }),
  );
  mineArcLine.visible = false;
  mineArcLine.raycast = () => {};
  o.scene.add(mineArcLine);

  const mineAimRing = new THREE.Mesh(
    new THREE.RingGeometry(ENG_MINE_BLAST_RADIUS - 0.16, ENG_MINE_BLAST_RADIUS, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffa834,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  mineAimRing.rotation.x = -Math.PI / 2;
  mineAimRing.visible = false;
  mineAimRing.raycast = () => {};
  o.scene.add(mineAimRing);

  let seq = 1;

  // =====================================================================
  // 1. NOVA X — SEISMIC SECTOR (20 m radius, 60 deg angle, 2.0 s delay)
  // =====================================================================
  function spawnNovaSector(origin, dir, team, isLocalCaster) {
    const hDir = new THREE.Vector3(dir.x, 0, dir.z);
    if (hDir.lengthSq() < 1e-6) hDir.set(0, 0, -1);
    hDir.normalize();
    const yaw = Math.atan2(hDir.x, hDir.z);

    const g = new THREE.Group();
    g.position.set(origin.x, origin.y + 0.08, origin.z);
    g.rotation.y = yaw;

    // Base glowing translucent 60-degree wedge (radius 20 m) oriented along +Z in local space!
    const wedgeGeo = new THREE.CircleGeometry(NOVA_SECTOR_RADIUS, 28, Math.PI / 2 - NOVA_SECTOR_HALF_RAD, NOVA_SECTOR_HALF_RAD * 2);
    const wedgeMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const wedge = new THREE.Mesh(wedgeGeo, wedgeMat);
    wedge.rotation.x = -Math.PI / 2;
    // Rotate Z so local +X/+Y maps cleanly onto local +Z forward!
    wedge.rotation.z = -Math.PI;

    // Expanding countdown fill wave (scales 0.02 -> 1.0 over 2.0 s)
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const fillWedge = new THREE.Mesh(wedgeGeo.clone(), fillMat);
    fillWedge.rotation.x = -Math.PI / 2;
    fillWedge.rotation.z = -Math.PI;
    fillWedge.position.y = 0.02;
    fillWedge.scale.setScalar(0.02);

    // Crisp sector outline (2 side rays + outer arc)
    const outlinePts = [new THREE.Vector3(0, 0.04, 0)];
    const segs = 24;
    for (let i = 0; i <= segs; i++) {
      const a = -NOVA_SECTOR_HALF_RAD + (i / segs) * (NOVA_SECTOR_HALF_RAD * 2);
      outlinePts.push(new THREE.Vector3(Math.sin(a) * NOVA_SECTOR_RADIUS, 0.04, Math.cos(a) * NOVA_SECTOR_RADIUS));
    }
    outlinePts.push(new THREE.Vector3(0, 0.04, 0));
    const outline = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(outlinePts),
      new THREE.LineBasicMaterial({ color: 0xe9d5ff, transparent: true, opacity: 0.95 }),
    );

    g.add(wedge, fillWedge, outline);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);

    sectors.push({
      origin: origin.clone(),
      dir: hDir,
      team,
      isLocalCaster,
      age: 0,
      detonated: false,
      fadeAge: 0,
      group: g,
      wedgeMat,
      fillWedge,
      fillMat,
      outline,
    });
    o.sound?.('novaPulse', origin, 0.72);
  }

  function castNovaSector() {
    if (!o.playerAlive()) return false;
    const origin = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const dir = new THREE.Vector3(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y)).normalize();
    const team = o.myTeam();
    spawnNovaSector(origin, dir, team, true);
    if (o.isMp?.()) {
      o.send?.({ t: 'novaSector', o: origin.toArray(), d: dir.toArray() });
    }
    o.notify?.('НОВА · СЕЙСМИЧЕСКИЙ СЕКТОР (20 М / 60° · 2.0 С)!');
    return true;
  }

  function receiveNovaSector(msg, team) {
    if (!msg || !Array.isArray(msg.o) || !Array.isArray(msg.d)) return;
    spawnNovaSector(new THREE.Vector3(...msg.o), new THREE.Vector3(...msg.d), team, false);
  }

  function detonateNovaSector(s) {
    s.detonated = true;
    o.sound?.('novaPulse', s.origin, 1.15);
    // Visual purple eruption pillars across the sector
    for (let r = 4; r <= 18; r += 4.5) {
      for (const frac of [-0.65, 0, 0.65]) {
        const a = Math.atan2(s.dir.x, s.dir.z) + frac * NOVA_SECTOR_HALF_RAD;
        const px = s.origin.x + Math.sin(a) * r;
        const pz = s.origin.z + Math.cos(a) * r;
        o.fx?.sparks?.(new THREE.Vector3(px, s.origin.y + 0.5, pz), null, 'bot', 8, 5.5);
      }
    }
    const myTeam = o.myTeam();

    // 1. Check local player (if NOT the caster themselves!)
    if (!s.isLocalCaster && o.playerAlive()) {
      const pPos = o.camera.position;
      if (isPointInSector(s.origin, s.dir, pPos.x, pPos.z) && Math.abs(o.getJy() - s.origin.y) <= 4.5) {
        const isAlly = s.team === myTeam;
        o.onNovaSectorHit?.({
          launchVy: NOVA_SECTOR_LAUNCH_VY,
          stun: isAlly ? 0 : NOVA_SECTOR_STUN,
          deaf: NOVA_SECTOR_DEAF,
          ally: isAlly,
        });
      }
    }

    // 2. Check all bots (solo or host)
    if (!o.isGuest?.()) {
      for (const b of o.bots || []) {
        if (!b?.alive) continue;
        const bx = b.g.position.x, bz = b.g.position.z;
        const by = b.g.position.y + (b.jumpY || 0);
        if (!isPointInSector(s.origin, s.dir, bx, bz) || Math.abs(by - s.origin.y) > 4.5) continue;
        const isAlly = b.team === s.team;
        // Drop Destraball ball BEFORE launching bot upward!
        o.onTargetDisplaced?.(`bot_${b.index}`, bx, bz);
        // Both enemies and teammates are launched upward; ONLY enemies receive 3 s stun!
        b.jumpVy = Math.max(b.jumpVy || 0, NOVA_SECTOR_LAUNCH_VY);
        if (!isAlly) {
          b.slowTime = Math.max(b.slowTime || 0, NOVA_SECTOR_STUN);
          b.stunColor = 0xba8cff;
        }
      }
    }

    // 3. Notify remote players in MP (if we are the caster)
    if (s.isLocalCaster && o.isMp?.()) {
      for (const r of o.getAllRemotes?.() || []) {
        if (!r?.alive || !r.g) continue;
        const rx = r.g.position.x, rz = r.g.position.z;
        if (!isPointInSector(s.origin, s.dir, rx, rz)) continue;
        const isAlly = r.team === s.team;
        o.send?.({
          t: 'novaSectorHit',
          to: r.id,
          launchVy: NOVA_SECTOR_LAUNCH_VY,
          stun: isAlly ? 0 : NOVA_SECTOR_STUN,
          deaf: NOVA_SECTOR_DEAF,
          ally: isAlly,
        });
      }
    }
  }

  // =====================================================================
  // 2. NEON X — 10 s INFINITE-LENGTH TWO-FINGER LASER (40 dmg / 0.5 s, 2x head)
  // =====================================================================
  function startNeonLaser() {
    if (!o.playerAlive()) return false;
    neonLaser = { timeLeft: NEON_LASER_DURATION, tickAcc: NEON_LASER_TICK }; // Immediate first tick!
    localBeamOuter.visible = true;
    localBeamCore.visible = true;
    o.sound?.('neonLaserTick', null, 1.0);
    o.notify?.('NEON · ЛАЗЕР ИЗ ПАЛЬЦЕВ (10 С · 40 УР. / 0.15 С · ×2 В ГОЛОВУ)!');
    return true;
  }

  function stopNeonLaser() {
    neonLaser = null;
    localBeamOuter.visible = false;
    localBeamCore.visible = false;
  }

  function positionBeamCylinder(mesh, start, end) {
    const delta = end.clone().sub(start);
    const len = Math.max(0.05, delta.length());
    mesh.position.copy(start).addScaledVector(delta, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(UP, delta.divideScalar(len));
  }

  function fireNeonLaserTrace(applyDamage) {
    o.camera.updateMatrixWorld(true);
    // Exact zero-width ray straight through the center of the crosshair (NO beam width, NO wall piercing!)
    ray.setFromCamera(CENTER_NDC, o.camera);
    const from = ray.ray.origin.clone();
    const dir = ray.ray.direction.clone().normalize();
    // Visual beam starts from the two outstretched fingertips on the right hand!
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 1);
    const tipStart = from.clone().addScaledVector(right, 0.21).addScaledVector(up, -0.155).addScaledVector(dir, 0.68);

    const endDefault = from.clone().addScaledVector(dir, NEON_LASER_MAX_RANGE);
    let end = endDefault.clone();

    const myTeam = o.myTeam();
    // Respect Bastion's moving impenetrable barrier!
    const barHit = o.blockedByBarrier?.(from, endDefault, myTeam) || null;
    const barDist = barHit ? barHit.distanceTo(from) : Infinity;

    const solids = o.solids || [];
    const enemyBots = (o.bots || []).filter((b) => b?.alive && b.team !== myTeam);
    for (const b of enemyBots) b.g?.updateMatrixWorld?.(true);
    const remoteMeshes = o.isMp?.() ? (o.hittableRemoteMeshes?.() || []) : [];
    for (const rm of remoteMeshes) rm?.updateMatrixWorld?.(true);
    const extraTargets = o.getExtraLaserTargets?.() || [];
    const mineTargets = mineMeshes(myTeam);

    const targets = [
      ...solids,
      ...mineTargets,
      ...extraTargets,
      ...enemyBots.map((b) => b.g),
      ...remoteMeshes,
    ];

    ray.far = NEON_LASER_MAX_RANGE;
    const hits = ray.intersectObjects(targets, true);
    ray.far = Infinity;

    let hitHandled = false;
    for (const h of hits) {
      if (!isVisibleInScene(h.object)) continue;
      if (h.distance >= barDist) {
        end = barHit;
        hitHandled = true;
        if (applyDamage) o.fx?.sparks?.(barHit, null, 'heal', 8, 3.5);
        break;
      }
      if (h.object.userData?.necroShield) {
        end = h.point;
        hitHandled = true;
        if (applyDamage) o.fx?.sparks?.(h.point, null, 'heal', 8, 3.5);
        break;
      }
      if (h.object.userData?.engMine) {
        end = h.point;
        hitHandled = true;
        if (applyDamage) damageMine(h.object.userData.engMine, NEON_LASER_DMG);
        break;
      }
      const extraHit = applyDamage ? o.handleExtraLaserHit?.(h.object, NEON_LASER_DMG, h.point) : o.isExtraLaserObject?.(h.object);
      if (extraHit) {
        end = h.point;
        hitHandled = true;
        break;
      }
      if (o.isMp?.() && o.isRemoteMesh?.(h.object)) {
        const rem = o.remoteOfMesh?.(h.object);
        if (!rem || !rem.alive || rem.invulnerable || rem.team === myTeam) continue;
        end = h.point;
        hitHandled = true;
        if (applyDamage) {
          const head = !!h.object.userData?.isHead;
          const dmg = head ? NEON_LASER_DMG * NEON_LASER_HEAD_MUL : NEON_LASER_DMG;
          o.damageRemote?.(rem, dmg, { head, weaponName: 'ЛАЗЕР НЕОН', point: h.point });
          o.fx?.sparks?.(h.point, null, 'bot', 12, 4.5);
        }
        break;
      }
      const b = o.botOf?.(h.object);
      if (b) {
        if (!b.alive || b.team === myTeam) continue;
        end = h.point;
        hitHandled = true;
        if (applyDamage) {
          const head = !!h.object.userData?.isHead || h.object === b.head;
          const dmg = head ? NEON_LASER_DMG * NEON_LASER_HEAD_MUL : NEON_LASER_DMG;
          o.damageBot?.(b, dmg, head, dir, from, { weaponName: 'ЛАЗЕР НЕОН' });
          o.fx?.sparks?.(h.point, null, 'bot', 12, 4.5);
        }
        break;
      }
      // Wall / solid surface hit — laser stops completely, zero wall penetration!
      end = h.point;
      hitHandled = true;
      if (applyDamage) {
        if (h.object?.userData?.sdBox) {
          o.damageSdBox?.(h.object.userData.sdBox, NEON_LASER_DMG);
          o.sound?.('hitmark');
        }
        o.fx?.sparks?.(h.point, null, 'wall', 8, 3.2);
      }
      break;
    }
    if (!hitHandled && barHit) {
      end = barHit;
      if (applyDamage) o.fx?.sparks?.(barHit, null, 'heal', 8, 3.5);
    }

    positionBeamCylinder(localBeamOuter, tipStart, end);
    positionBeamCylinder(localBeamCore, tipStart, end);

    if (applyDamage) {
      o.onBushSegment?.(from, end, NEON_LASER_DMG);
      o.sound?.('neonLaserTick', null, 0.72);
      if (o.isMp?.()) {
        o.send?.({ t: 'neonLaserBeam', f: tipStart.toArray(), e: end.toArray() });
      }
    }
  }

  function receiveNeonLaserBeam(msg) {
    if (!msg || !Array.isArray(msg.f) || !Array.isArray(msg.e)) return;
    const f = new THREE.Vector3(...msg.f);
    const e = new THREE.Vector3(...msg.e);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38f8ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8, 1, true), mat);
    mesh.raycast = () => {};
    positionBeamCylinder(mesh, f, e);
    o.scene.add(mesh);
    remoteLaserBeams.push({ mesh, mat, life: 0.45 });
    o.sound?.('neonLaserTick', f, 0.55);
  }

  // =====================================================================
  // 3. ECHO Q — ELECTRIC SHOCK ARROW (from Bow, 7.0 m sphere = 120 dmg!)
  // =====================================================================
  function spawnShockArrow(pos, vel, team, isLocal) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8),
      new THREE.MeshBasicMaterial({ color: 0xb8f6ff }),
    );
    shaft.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.22, 8),
      new THREE.MeshBasicMaterial({ color: 0x38d9ff }),
    );
    head.rotation.x = -Math.PI / 2;
    head.position.z = -0.46;
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    glow.position.z = -0.4;
    g.add(shaft, head, glow);
    g.position.copy(pos);
    g.lookAt(pos.clone().add(vel));
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);

    shockArrows.push({ pos: pos.clone(), vel: vel.clone(), team, isLocal, age: 0, mesh: g });
  }

  function fireEchoShockArrow() {
    if (!o.playerAlive()) return false;
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.75);
    const vel = dir.multiplyScalar(ECHO_SHOCK_SPEED);
    vel.y += 1.4;
    spawnShockArrow(start, vel, o.myTeam(), true);
    o.sound?.('echoBowFire', null, 0.72); // 20% quieter Shock Arrow cast
    if (o.isMp?.()) {
      o.send?.({ t: 'echoShock', p: start.toArray(), v: vel.toArray() });
    }
    o.notify?.('ЭХО · ШОКОВАЯ СТРЕЛА!');
    return true;
  }

  function receiveEchoShockArrow(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    spawnShockArrow(new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team, false);
    o.sound?.('echoBowFire', new THREE.Vector3(...msg.p), 0.60);
  }

  function detonateShockArrow(center, team, isLocal) {
    o.sound?.('shockArrowBlast', center, 0.8);
    o.fx?.flash?.(center, 0x38d9ff, 3.6, 0.36);
    o.fx?.sparks?.(center, null, 'bot', 34, 9.5);

    // Expanding 7.0 m electric shock sphere visual!
    const sphMat = new THREE.MeshBasicMaterial({
      color: 0x38d9ff,
      transparent: true,
      opacity: 0.42,
      wireframe: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sph = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), sphMat);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd8fcff,
      transparent: true,
      opacity: 0.78,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), wireMat);
    const bg = new THREE.Group();
    bg.position.copy(center);
    bg.add(sph, wire);
    bg.traverse((m) => (m.raycast = () => {}));
    o.scene.add(bg);
    shockBlasts.push({ group: bg, sphMat, wireMat, age: 0, dur: 0.55 });
    o.onBushBlast?.(center, ECHO_SHOCK_RADIUS, ECHO_SHOCK_DMG);

    const r2 = ECHO_SHOCK_RADIUS * ECHO_SHOCK_RADIUS;
    const myTeam = o.myTeam();

    // Damage enemy local player in 7 m 3D sphere
    if (team !== myTeam && o.playerAlive()) {
      const pCenter = o.camera.position.clone().add(new THREE.Vector3(0, -0.5, 0));
      if (pCenter.distanceToSquared(center) <= r2) {
        o.hurtLocal?.(ECHO_SHOCK_DMG, 'echo_shock');
      }
    }

    // Damage enemy bots in 7 m 3D sphere
    if (isLocal || !o.isGuest?.()) {
      for (const b of o.bots || []) {
        if (!b?.alive || b.team === team) continue;
        const bCenter = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 0.95, b.g.position.z);
        if (bCenter.distanceToSquared(center) <= r2) {
          const dir = bCenter.clone().sub(center).normalize();
          o.damageBot?.(b, ECHO_SHOCK_DMG, false, dir, center, { weaponName: 'ШОКОВАЯ СТРЕЛА' });
        }
      }
    }

    // Damage enemy remote players in MP (caster-authoritative)
    if (isLocal && o.isMp?.()) {
      for (const r of o.enemyRemotes?.() || []) {
        if (!r?.alive || r.invulnerable || !r.eye) continue;
        const rCenter = r.eye.clone().add(new THREE.Vector3(0, -0.5, 0));
        if (rCenter.distanceToSquared(center) <= r2) {
          o.damageRemote?.(r, ECHO_SHOCK_DMG, { head: false, weaponName: 'ШОКОВАЯ СТРЕЛА', point: center });
        }
      }
    }
  }

  // =====================================================================
  // 4. ENGINEER X — STEALTH LANDMINE (parabolic <= 10 m, 2 s build, <3 m reveal, 200 dmg!)
  // =====================================================================
  function updateMineAimPreview() {
    if (!mineAiming) return;
    o.camera.updateMatrixWorld(true);
    const from = o.camera.position.clone();
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();

    let hitPt = null;
    if (dir.y < -0.04) {
      const tFloor = (o.getJy() - from.y) / dir.y;
      if (tFloor > 0 && tFloor <= ENG_MINE_MAX_RANGE * 2.5) {
        hitPt = from.clone().addScaledVector(dir, tFloor);
      }
    }
    if (!hitPt) hitPt = from.clone().addScaledVector(dir, ENG_MINE_MAX_RANGE);

    const dx = hitPt.x - from.x;
    const dz = hitPt.z - from.z;
    const horiz = Math.hypot(dx, dz);
    if (horiz > ENG_MINE_MAX_RANGE) {
      const scale = ENG_MINE_MAX_RANGE / horiz;
      hitPt.x = from.x + dx * scale;
      hitPt.z = from.z + dz * scale;
    }
    const groundY = o.groundAt ? o.groundAt(hitPt.x, hitPt.z, o.getJy() + 1.0) : 0;
    hitPt.y = groundY;
    mineAimTarget.copy(hitPt);

    const start = from.clone().addScaledVector(dir, 0.55);
    start.y -= 0.12;
    const { vx, vy, vz, flightTime } = computeMineLobVelocity(start, hitPt, MINE_GRAVITY);
    const posAttr = mineArcGeo.attributes.position;
    const count = posAttr.count;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * flightTime;
      posAttr.setXYZ(i, start.x + vx * t, start.y + vy * t - 0.5 * MINE_GRAVITY * t * t, start.z + vz * t);
    }
    posAttr.needsUpdate = true;
    mineArcLine.visible = true;
    mineAimRing.position.set(hitPt.x, groundY + 0.06, hitPt.z);
    mineAimRing.visible = true;
  }

  function startMineAim() {
    if (!o.playerAlive()) return false;
    mineAiming = true;
    updateMineAimPreview();
    return true;
  }

  function cancelMineAim() {
    mineAiming = false;
    mineArcLine.visible = false;
    mineAimRing.visible = false;
  }

  function spawnMineObject(id, start, vel, team, isLocal) {
    const g = new THREE.Group();
    const core = buildMineCoreMesh();

    // Tall construction hologram visible from ANY distance during the 2.0 s build phase!
    const buildBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffb830,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.42, 4.6, 12, 1, true), beamMat);
    beam.position.y = 2.3;
    const holoRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.92, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    );
    holoRing.rotation.x = -Math.PI / 2;
    holoRing.position.y = 0.08;
    buildBeacon.add(beam, holoRing);
    buildBeacon.visible = false;
    buildBeacon.traverse((m) => (m.raycast = () => {}));

    // Invisible shootable hitbox cylinder (tagged userData.engMine!)
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.40, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitMesh.position.y = 0.20;

    // Subtle 3 m indicator ring visible to teammates (and enemies once < 3 m)
    const warnRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.52, 20),
      new THREE.MeshBasicMaterial({ color: team === o.myTeam() ? 0x4de0a8 : 0xff3b4f, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
    );
    warnRing.rotation.x = -Math.PI / 2;
    warnRing.position.y = 0.04;
    warnRing.raycast = () => {};

    core.traverse((m) => (m.raycast = () => {}));
    g.add(core, buildBeacon, warnRing, hitMesh);
    g.position.copy(start);
    o.scene.add(g);

    const mine = {
      id,
      pos: start.clone(),
      vel: vel.clone(),
      team,
      isLocal,
      landed: false,
      buildT: 0,
      armed: false,
      hp: 40,
      dead: false,
      group: g,
      core,
      buildBeacon,
      beamMat,
      holoRing,
      hitMesh,
    };
    hitMesh.userData.engMine = mine;
    mines.push(mine);
    return mine;
  }

  function releaseMineAim() {
    if (!mineAiming) return false;
    updateMineAimPreview();
    cancelMineAim();
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    start.y -= 0.12;
    const { vx, vy, vz } = computeMineLobVelocity(start, mineAimTarget, MINE_GRAVITY);
    const id = `mine_${Date.now()}_${seq++}`;
    spawnMineObject(id, start, new THREE.Vector3(vx, vy, vz), o.myTeam(), true);
    o.sound?.('turretThrow', start, 0.9);
    if (o.isMp?.()) {
      o.send?.({ t: 'engMineThrow', id, p: start.toArray(), v: [vx, vy, vz] });
    }
    o.notify?.('ИНЖЕНЕР · МИНА УСТАНОВЛЕНА (СТРОЙКА 2.0 С)!');
    return true;
  }

  function receiveMineThrow(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    spawnMineObject(msg.id || `rm_${seq++}`, new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team, false);
  }

  function spawnUpwardMineExplosion(center) {
    o.sound?.('mineBlast', center, 1.05);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff6e20, 4.2, 0.45);
    o.fx?.sparks?.(center.clone().add(new THREE.Vector3(0, 0.4, 0)), null, 'battery', 44, 11.5);

    const g = new THREE.Group();
    g.position.copy(center);

    // Tall blazing upward blast pillar!
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0xff6b1a,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.65, 8.2, 16, 1, true), pillarMat);
    pillar.position.y = 4.1;

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfff0a8,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.85, 7.6, 12, 1, true), coreMat);
    core.position.y = 3.8;

    // Rising concentric fire shockwave rings shooting upward!
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xffe478 : 0xff5a1a,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.45, 0.12, 8, 28), rMat);
      rMesh.rotation.x = Math.PI / 2;
      rMesh.position.y = 0.25 + i * 0.4;
      g.add(rMesh);
      rings.push({ mesh: rMesh, mat: rMat, speed: 7.5 + i * 3.8 });
    }

    // Rising fiery debris chunks shooting upward
    const embers = [];
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xffc842 });
    for (let i = 0; i < 14; i++) {
      const em = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), emberMat);
      const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 3.0;
      em.position.set(Math.cos(ang) * 0.4, 0.2, Math.sin(ang) * 0.4);
      g.add(em);
      embers.push({ mesh: em, vx: Math.cos(ang) * spd, vy: 10.5 + Math.random() * 7.5, vz: Math.sin(ang) * spd });
    }

    g.add(pillar, core);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    mineBlasts.push({ group: g, pillar, pillarMat, core, coreMat, rings, embers, age: 0, dur: 0.85 });
  }

  function detonateMine(mine, byShot = false, fromNet = false) {
    if (!mine || mine.dead) return;
    mine.dead = true;
    o.scene.remove(mine.group);
    const idx = mines.indexOf(mine);
    if (idx !== -1) mines.splice(idx, 1);

    spawnUpwardMineExplosion(mine.pos);
    o.onBushBlast?.(mine.pos, ENG_MINE_BLAST_RADIUS, ENG_MINE_DMG);

    if (!fromNet && o.isMp?.()) {
      o.send?.({ t: 'engMineBoom', id: mine.id, byShot });
    }

    const r2 = ENG_MINE_BLAST_RADIUS * ENG_MINE_BLAST_RADIUS;
    const myTeam = o.myTeam();

    // Blast damages enemies within 3.0 m radius (if enemy shot it from >3 m away, they take 0 dmg!)
    if (mine.team !== myTeam && o.playerAlive()) {
      const dx = o.camera.position.x - mine.pos.x;
      const dz = o.camera.position.z - mine.pos.z;
      const dy = Math.abs(o.getJy() - mine.pos.y);
      if (dx * dx + dz * dz <= r2 && dy <= 3.2) {
        o.hurtLocal?.(ENG_MINE_DMG, 'eng_mine');
      }
    }

    if (!o.isGuest?.()) {
      for (const b of o.bots || []) {
        if (!b?.alive || b.team === mine.team) continue;
        const dx = b.g.position.x - mine.pos.x;
        const dz = b.g.position.z - mine.pos.z;
        const dy = Math.abs((b.g.position.y + (b.jumpY || 0)) - mine.pos.y);
        if (dx * dx + dz * dz <= r2 && dy <= 3.2) {
          o.onTargetDisplaced?.(`bot_${b.index}`, b.g.position.x, b.g.position.z);
          b.jumpVy = Math.max(b.jumpVy || 0, 9.0);
          o.damageBot?.(b, ENG_MINE_DMG, false, new THREE.Vector3(0, 1, 0), mine.pos, { weaponName: 'МИНА ИНЖЕНЕРА' });
        }
      }
    }

    if (mine.isLocal && o.isMp?.()) {
      for (const r of o.enemyRemotes?.() || []) {
        if (!r?.alive || r.invulnerable || !r.g) continue;
        const dx = r.g.position.x - mine.pos.x;
        const dz = r.g.position.z - mine.pos.z;
        if (dx * dx + dz * dz <= r2) {
          o.damageRemote?.(r, ENG_MINE_DMG, { head: false, weaponName: 'МИНА ИНЖЕНЕРА', point: mine.pos });
        }
      }
    }
  }

  function damageMine(mine, dmg) {
    if (!mine || mine.dead || !Number.isFinite(dmg) || dmg <= 0) return false;
    // Any shot hitting an enemy mine triggers immediate 3 m detonation!
    detonateMine(mine, true, false);
    return true;
  }

  function receiveMineBoom(msg) {
    if (!msg?.id) return;
    const m = mines.find((x) => x.id === msg.id);
    if (m) detonateMine(m, !!msg.byShot, true);
  }

  function mineMeshes(shooterTeam) {
    // Allow shooting enemy mines that have landed (building OR armed!)
    return mines.filter((m) => !m.dead && m.landed && m.team !== shooterTeam).map((m) => m.hitMesh);
  }

  // =====================================================================
  // 5. MILLI X — MAGNETIC PULL (all enemies within 12.0 m pulled 6.0 m closer!)
  // =====================================================================
  function spawnPullVisual(center, pulledPoints) {
    const g = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x67dbc8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(MILLI_PULL_RADIUS - 0.35, MILLI_PULL_RADIUS, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(center.x, center.y + 0.14, center.z);
    g.add(ring);

    for (const pt of pulledPoints) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(center.x, center.y + 1.0, center.z),
        new THREE.Vector3(pt.x, pt.y + 1.0, pt.z),
      ]);
      const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xaefcf0, transparent: true, opacity: 0.92 }));
      g.add(l);
    }
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    pullFx.push({ group: g, ring, ringMat, age: 0, dur: 0.55 });
  }

  function spawnSlamVisual(center) {
    const g = new THREE.Group();
    g.position.set(center.x, center.y + 0.16, center.z);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x7efce8,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, MILLI_SLAM_RADIUS, 44), ringMat);
    ring.rotation.x = -Math.PI / 2;
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x38d8c4,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(MILLI_SLAM_RADIUS, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
    g.add(ring, dome);
    g.scale.setScalar(0.15);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    slamFx.push({ group: g, ringMat, domeMat, age: 0, dur: 0.48 });
  }

  function triggerMilliPostPullSlam(team) {
    if (!o.playerAlive()) return;
    const center = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const r2 = MILLI_SLAM_RADIUS * MILLI_SLAM_RADIUS;
    let hitCount = 0;

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === team) continue;
      const dx = b.g.position.x - center.x;
      const dz = b.g.position.z - center.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > r2) continue;
      hitCount++;
      const dist = Math.sqrt(d2);
      const nx = dist > 1e-4 ? dx / dist : 1;
      const nz = dist > 1e-4 ? dz / dist : 0;
      const pushX = b.g.position.x + nx * MILLI_SLAM_KNOCKBACK;
      const pushZ = b.g.position.z + nz * MILLI_SLAM_KNOCKBACK;
      if (!o.isGuest?.()) {
        o.damageBot?.(b, MILLI_SLAM_DMG, false, new THREE.Vector3(nx, 0.35, nz).normalize(), b.g.position.clone(), {
          weaponName: 'ГРАВИ-УДАР MILLI',
          dot: true,
        });
        if (b.alive) {
          o.onTargetDisplaced?.(`bot_${b.index}`, b.g.position.x, b.g.position.z);
          botPulls.push({
            bot: b,
            fromX: b.g.position.x,
            fromZ: b.g.position.z,
            toX: pushX,
            toZ: pushZ,
            age: 0,
            dur: MILLI_SLAM_PUSH_DUR,
          });
        }
      }
    }

    if (o.isMp?.()) {
      for (const r of o.enemyRemotes?.() || []) {
        if (!r?.alive || !r.g) continue;
        const dx = r.g.position.x - center.x;
        const dz = r.g.position.z - center.z;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        hitCount++;
        const dist = Math.sqrt(d2);
        const nx = dist > 1e-4 ? dx / dist : 1;
        const nz = dist > 1e-4 ? dz / dist : 0;
        const pushX = r.g.position.x + nx * MILLI_SLAM_KNOCKBACK;
        const pushZ = r.g.position.z + nz * MILLI_SLAM_KNOCKBACK;
        o.damageRemote?.(r, MILLI_SLAM_DMG, { head: false, weaponName: 'ГРАВИ-УДАР MILLI', point: center });
        o.send?.({ t: 'milliPullTo', to: r.id, x: pushX, z: pushZ, dur: MILLI_SLAM_PUSH_DUR });
      }
      o.send?.({ t: 'milliSlamFx', c: center.toArray() });
    }

    spawnSlamVisual(center);
    o.sound?.('milliPull', center, 1.0);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 0.9, 0)), 0x7efce8, 3.2, 0.3);
    if (hitCount > 0) {
      o.notify?.(`milli · ГРАВИ-УДАР: ${hitCount} ВРАГ. (-${MILLI_SLAM_DMG} HP, ОТБРОС 6 М)!`);
    }
  }

  function receiveMilliSlamFx(msg) {
    if (!msg || !Array.isArray(msg.c)) return;
    const c = new THREE.Vector3(...msg.c);
    spawnSlamVisual(c);
    o.sound?.('milliPull', c, 0.85);
  }

  function castMilliPull() {
    if (!o.playerAlive()) return false;
    const center = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const myTeam = o.myTeam();
    const pulledPoints = [];
    let pulledCount = 0;

    // Pull enemy bots within 16 m by 7.2 m closer to Milli!
    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam) continue;
      const target = computeMilliPullTarget(center, b.g.position);
      if (!target) continue;
      pulledPoints.push(b.g.position.clone());
      pulledCount++;
      if (!o.isGuest?.()) {
        o.onTargetDisplaced?.(`bot_${b.index}`, b.g.position.x, b.g.position.z);
        botPulls.push({
          bot: b,
          fromX: b.g.position.x,
          fromZ: b.g.position.z,
          toX: target.x,
          toZ: target.z,
          age: 0,
          dur: MILLI_PULL_DURATION,
        });
      }
    }

    // Pull enemy remote players in MP within 16 m by 7.2 m closer to Milli!
    if (o.isMp?.()) {
      for (const r of o.enemyRemotes?.() || []) {
        if (!r?.alive || !r.g) continue;
        const target = computeMilliPullTarget(center, r.g.position);
        if (!target) continue;
        pulledPoints.push(r.g.position.clone());
        pulledCount++;
        o.send?.({ t: 'milliPullTo', to: r.id, x: target.x, z: target.z, dur: MILLI_PULL_DURATION });
      }
      o.send?.({ t: 'milliPullFx', c: center.toArray(), pts: pulledPoints.map((p) => p.toArray()) });
    }

    // Queue post-pull 5 m slam (60 dmg + 6 m outward knockback from Milli)!
    pendingMilliSlams.push({ age: 0, delay: MILLI_PULL_DURATION, team: myTeam });

    spawnPullVisual(center, pulledPoints);
    o.sound?.('milliPull', center, 1.0);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x67dbc8, 2.8, 0.35);
    o.notify?.(pulledCount > 0 ? `milli · ПРИТЯНУТО ВРАГОВ: ${pulledCount} (НА 7.2 М)!` : 'milli · ГРАВИ-ПРИТЯЖЕНИЕ (R=16 М)!');
    return true;
  }

  function receiveMilliPullFx(msg) {
    if (!msg || !Array.isArray(msg.c)) return;
    const c = new THREE.Vector3(...msg.c);
    const pts = Array.isArray(msg.pts) ? msg.pts.map((a) => new THREE.Vector3(...a)) : [];
    spawnPullVisual(c, pts);
    o.sound?.('milliPull', c, 0.85);
  }

  // =====================================================================
  // PER-FRAME UPDATE
  // =====================================================================
  function update(dt) {
    const nowSec = performance.now() * 0.001;
    const myTeam = o.myTeam();

    // 1. Nova X Seismic Sectors
    for (let i = sectors.length - 1; i >= 0; i--) {
      const s = sectors[i];
      if (!s.detonated) {
        s.age += dt;
        const u = Math.min(1, s.age / NOVA_SECTOR_DELAY);
        s.fillWedge.scale.setScalar(Math.max(0.02, u));
        s.fillMat.opacity = 0.25 + 0.45 * u;
        if (s.age >= NOVA_SECTOR_DELAY) {
          detonateNovaSector(s);
        }
      } else {
        s.fadeAge += dt;
        const f = Math.min(1, s.fadeAge / 0.45);
        s.wedgeMat.opacity = 0.24 * (1 - f);
        s.fillMat.opacity = 0.70 * (1 - f);
        s.outline.material.opacity = 0.95 * (1 - f);
        if (f >= 1) {
          o.scene.remove(s.group);
          sectors.splice(i, 1);
        }
      }
    }

    // 2. Neon X 10 s 2-finger continuous laser
    if (neonLaser) {
      if (!o.playerAlive()) {
        stopNeonLaser();
      } else {
        neonLaser.timeLeft -= dt;
        neonLaser.tickAcc += dt;
        const doTick = neonLaser.tickAcc >= NEON_LASER_TICK;
        if (doTick) neonLaser.tickAcc -= NEON_LASER_TICK;
        fireNeonLaserTrace(doTick);
        const pulse = 0.8 + Math.sin(nowSec * 42) * 0.2;
        localBeamMat.opacity = 0.78 * pulse;
        if (neonLaser.timeLeft <= 0) {
          stopNeonLaser();
        }
      }
    }
    for (let i = remoteLaserBeams.length - 1; i >= 0; i--) {
      const rb = remoteLaserBeams[i];
      rb.life -= dt;
      rb.mat.opacity = Math.max(0, (rb.life / 0.45) * 0.85);
      if (rb.life <= 0) {
        o.scene.remove(rb.mesh);
        remoteLaserBeams.splice(i, 1);
      }
    }

    // 3. Echo Q Electric Shock Arrows & 7 m blast spheres
    for (let i = shockArrows.length - 1; i >= 0; i--) {
      const a = shockArrows[i];
      const prev = a.pos.clone();
      a.vel.y -= ECHO_SHOCK_GRAVITY * dt;
      a.pos.addScaledVector(a.vel, dt);
      a.age += dt;
      a.mesh.position.copy(a.pos);
      if (a.vel.lengthSq() > 0.01) a.mesh.lookAt(a.pos.clone().add(a.vel));

      let hitPos = null;
      const step = a.pos.clone().sub(prev);
      const len = step.length();
      if (len > 0.001) {
        const dirN = step.clone().divideScalar(len);
        const barHit = o.blockedByBarrier?.(prev, a.pos, a.team);
        if (barHit) {
          hitPos = barHit;
        } else {
          const solids = o.solids || [];
          const enemyBots = (o.bots || []).filter((b) => b?.alive && b.team !== a.team);
          const targets = [...solids, ...enemyBots.map((b) => b.g)];
          ray.set(prev, dirN);
          ray.far = len + 0.15;
          const hits = ray.intersectObjects(targets, true);
          ray.far = Infinity;
          if (hits.length) hitPos = hits[0].point.clone();
        }
      }
      const floorY = o.groundAt ? o.groundAt(a.pos.x, a.pos.z, a.pos.y + 0.3) : 0;
      if (!hitPos && a.pos.y <= floorY) {
        hitPos = new THREE.Vector3(a.pos.x, floorY, a.pos.z);
      }
      if (!hitPos && a.age >= 4.0) hitPos = a.pos.clone();

      if (hitPos) {
        o.scene.remove(a.mesh);
        shockArrows.splice(i, 1);
        detonateShockArrow(hitPos, a.team, a.isLocal);
      }
    }
    for (let i = shockBlasts.length - 1; i >= 0; i--) {
      const sb = shockBlasts[i];
      sb.age += dt;
      const u = Math.min(1, sb.age / sb.dur);
      const rad = ECHO_SHOCK_RADIUS * Math.min(1, u * 2.4);
      sb.group.scale.setScalar(Math.max(0.2, rad));
      sb.group.rotation.y += dt * 4.5;
      sb.sphMat.opacity = 0.42 * (1 - u);
      sb.wireMat.opacity = 0.78 * (1 - u);
      if (u >= 1) {
        o.scene.remove(sb.group);
        shockBlasts.splice(i, 1);
      }
    }

    // 4. Engineer X Stealth Mines & upward explosions
    if (mineAiming) updateMineAimPreview();
    const trigR2 = ENG_MINE_TRIGGER_RADIUS * ENG_MINE_TRIGGER_RADIUS;
    for (let i = mines.length - 1; i >= 0; i--) {
      const m = mines[i];
      if (m.dead) { mines.splice(i, 1); continue; }

      if (!m.landed) {
        const prev = m.pos.clone();
        m.vel.y -= MINE_GRAVITY * dt;
        m.pos.addScaledVector(m.vel, dt);
        const step = m.pos.clone().sub(prev);
        const len = step.length();
        let landedHere = false;
        if (len > 0.001 && (o.solids || []).length) {
          ray.set(prev, step.clone().divideScalar(len));
          ray.far = len + 0.1;
          const hits = ray.intersectObjects(o.solids, true);
          ray.far = Infinity;
          if (hits.length) {
            const h = hits[0];
            const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
            if (n.y > 0.45) {
              m.pos.copy(h.point);
              landedHere = true;
            } else {
              m.pos.copy(h.point).addScaledVector(n, 0.24);
              m.vel.x *= -0.25;
              m.vel.z *= -0.25;
            }
          }
        }
        const floorY = o.groundAt ? o.groundAt(m.pos.x, m.pos.z, m.pos.y + 0.3) : 0;
        if (!landedHere && m.pos.y <= floorY) {
          m.pos.y = floorY;
          landedHere = true;
        }
        m.group.position.copy(m.pos);
        if (landedHere) {
          m.landed = true;
          m.vel.set(0, 0, 0);
          m.buildBeacon.visible = true;
          m.core.scale.set(1, 0.1, 1);
          o.sound?.('stationBuild', m.pos, 0.72);
        }
        continue;
      }

      if (!m.armed) {
        // 2.0 s construction phase: ALWAYS visible from ANY distance!
        m.buildT += dt;
        const u = Math.min(1, m.buildT / ENG_MINE_BUILD_TIME);
        m.group.visible = true;
        m.core.scale.set(1, 0.15 + 0.85 * u, 1);
        m.holoRing.scale.setScalar(1.3 - 0.6 * u);
        m.beamMat.opacity = 0.62 * (1 - u * 0.4);
        if (m.buildT >= ENG_MINE_BUILD_TIME) {
          m.armed = true;
          m.core.scale.set(1, 1, 1);
          m.buildBeacon.visible = false;
        }
        continue;
      }

      // Armed stealth visibility: visible to allies always, to enemies ONLY when < 3.0 m away!
      const isEnemyView = m.team !== myTeam;
      if (isEnemyView) {
        const distToLocal = Math.hypot(o.camera.position.x - m.pos.x, o.camera.position.z - m.pos.z);
        m.group.visible = distToLocal < ENG_MINE_DETECT_RADIUS;
      } else {
        m.group.visible = true;
      }
      if (m.core.userData.led) {
        m.core.userData.led.scale.setScalar(0.85 + Math.sin(nowSec * 9 + i) * 0.25);
      }

      // Trigger check: enemy steps on armed mine (<= 1.6 m)
      let triggered = false;
      if (isEnemyView && o.playerAlive()) {
        const dx = o.camera.position.x - m.pos.x;
        const dz = o.camera.position.z - m.pos.z;
        const dy = Math.abs(o.getJy() - m.pos.y);
        if (dx * dx + dz * dz <= trigR2 && dy <= 2.0) triggered = true;
      }
      if (!triggered && !o.isGuest?.()) {
        for (const b of o.bots || []) {
          if (!b?.alive || b.team === m.team) continue;
          const dx = b.g.position.x - m.pos.x;
          const dz = b.g.position.z - m.pos.z;
          const dy = Math.abs((b.g.position.y + (b.jumpY || 0)) - m.pos.y);
          if (dx * dx + dz * dz <= trigR2 && dy <= 2.0) {
            triggered = true;
            break;
          }
        }
      }
      if (triggered) {
        detonateMine(m, false, false);
      }
    }

    for (let i = mineBlasts.length - 1; i >= 0; i--) {
      const mb = mineBlasts[i];
      mb.age += dt;
      const u = Math.min(1, mb.age / mb.dur);
      const growY = Math.min(1.35, 0.2 + u * 2.6);
      const wide = 1 + u * 0.85;
      mb.pillar.scale.set(wide, growY, wide);
      mb.pillarMat.opacity = 0.88 * Math.pow(1 - u, 1.2);
      mb.core.scale.set(wide * 0.8, growY * 1.05, wide * 0.8);
      mb.coreMat.opacity = 0.96 * Math.pow(1 - u, 1.5);
      for (const r of mb.rings) {
        r.mesh.position.y += r.speed * dt;
        r.mesh.scale.setScalar(1 + u * 1.9);
        r.mat.opacity = 0.9 * (1 - u);
      }
      for (const e of mb.embers) {
        e.vy -= 18 * dt;
        e.mesh.position.x += e.vx * dt;
        e.mesh.position.y = Math.max(0.05, e.mesh.position.y + e.vy * dt);
        e.mesh.position.z += e.vz * dt;
        e.mesh.rotation.x += dt * 8;
        e.mesh.rotation.z += dt * 6;
      }
      if (u >= 1) {
        o.scene.remove(mb.group);
        mineBlasts.splice(i, 1);
      }
    }

    // 5. Milli X Pull animations, post-pull slam & bot movement
    for (let i = pendingMilliSlams.length - 1; i >= 0; i--) {
      const ps = pendingMilliSlams[i];
      ps.age += dt;
      if (ps.age >= ps.delay) {
        pendingMilliSlams.splice(i, 1);
        triggerMilliPostPullSlam(ps.team);
      }
    }
    for (let i = botPulls.length - 1; i >= 0; i--) {
      const bp = botPulls[i];
      bp.age += dt;
      if (!bp.bot?.alive) {
        botPulls.splice(i, 1);
        continue;
      }
      const u = Math.min(1, bp.age / bp.dur);
      const ease = 1 - (1 - u) * (1 - u);
      const nx = THREE.MathUtils.lerp(bp.fromX, bp.toX, ease);
      const nz = THREE.MathUtils.lerp(bp.fromZ, bp.toZ, ease);
      if (!o.isBlockedBotPos || !o.isBlockedBotPos(nx, nz, bp.bot.g.position.y)) {
        bp.bot.g.position.x = nx;
        bp.bot.g.position.z = nz;
      }
      if (u >= 1) botPulls.splice(i, 1);
    }
    for (let i = pullFx.length - 1; i >= 0; i--) {
      const pf = pullFx[i];
      pf.age += dt;
      const u = Math.min(1, pf.age / pf.dur);
      // Ring implodes inward toward Milli!
      pf.ring.scale.setScalar(Math.max(0.08, 1 - u * 0.85));
      pf.ringMat.opacity = 0.88 * (1 - u);
      if (u >= 1) {
        o.scene.remove(pf.group);
        pullFx.splice(i, 1);
      }
    }
    for (let i = slamFx.length - 1; i >= 0; i--) {
      const sf = slamFx[i];
      sf.age += dt;
      const u = Math.min(1, sf.age / sf.dur);
      sf.group.scale.setScalar(0.15 + 0.95 * Math.min(1, u * 1.9));
      sf.ringMat.opacity = 0.92 * (1 - u);
      sf.domeMat.opacity = 0.36 * (1 - u);
      if (u >= 1) {
        o.scene.remove(sf.group);
        slamFx.splice(i, 1);
      }
    }
  }

  function reset() {
    for (const s of sectors) o.scene.remove(s.group);
    sectors.length = 0;
    stopNeonLaser();
    for (const rb of remoteLaserBeams) o.scene.remove(rb.mesh);
    remoteLaserBeams.length = 0;
    for (const a of shockArrows) o.scene.remove(a.mesh);
    shockArrows.length = 0;
    for (const sb of shockBlasts) o.scene.remove(sb.group);
    shockBlasts.length = 0;
    cancelMineAim();
    for (const m of mines) o.scene.remove(m.group);
    mines.length = 0;
    for (const mb of mineBlasts) o.scene.remove(mb.group);
    mineBlasts.length = 0;
    for (const pf of pullFx) o.scene.remove(pf.group);
    pullFx.length = 0;
    for (const sf of slamFx) o.scene.remove(sf.group);
    slamFx.length = 0;
    pendingMilliSlams.length = 0;
    botPulls.length = 0;
  }

  return {
    // Nova X
    castNovaSector,
    receiveNovaSector,
    getSectorCount: () => sectors.length,
    // Neon X
    startNeonLaser,
    stopNeonLaser,
    receiveNeonLaserBeam,
    isNeonLaserActive: () => !!neonLaser,
    getNeonLaserRemaining: () => (neonLaser ? Math.max(0, neonLaser.timeLeft) : 0),
    // Echo Q
    fireEchoShockArrow,
    receiveEchoShockArrow,
    getShockArrowCount: () => shockArrows.length,
    // Engineer X
    startMineAim,
    cancelMineAim,
    releaseMineAim,
    isMineAiming: () => mineAiming,
    receiveMineThrow,
    receiveMineBoom,
    damageMine,
    mineMeshes,
    getMineCount: () => mines.length,
    getMines: () => mines,
    // Milli X
    castMilliPull,
    receiveMilliPullFx,
    receiveMilliSlamFx,
    // Lifecycle
    update,
    reset,
  };
}
