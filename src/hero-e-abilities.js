// Unified E-abilities & reworked ultimates module for classic heroes:
// 1. Flare (jet) E (7 pts): 13 m forward dash in 0.7 s with vibrant orange wind vortex animation!
// 2. Reyn (soldier) X (10 pts): Blue opaque smoke cloud dealing 20 DPS to enemies inside (0 to Reyn & allies!).
// 3. Bastion (bastion) E (7 pts): Advancing impenetrable energy shield (5x char width = 4.0 m, 2x char height = 3.4 m).
// 4. Pulse (pulse) E (6 pts): Parabolic Medical Pill (up to 8 m like Alchemist/Baron; R = 2.5 m: -60 dmg to enemies, +60 HP to allies!).
// 5. Volt (volt) X (10 pts): Second Life (15 s golden floor ring — instant revive on death or forced return at 15 s, with 1.5 s return animation!).
import * as THREE from 'three';

export const FLARE_DASH_COST = 7;
export const FLARE_DASH_DIST = 19.5; // 1.5x longer (was 13.0 m)
export const FLARE_DASH_TIME = 0.7 / 1.5; // 1.5x faster dash & wind animation (~0.467 s)
export const FLARE_DASH_SPEED = FLARE_DASH_DIST / FLARE_DASH_TIME;

export const REYN_Q_COST = 6;
export const REYN_E_COST = 7;
export const REYN_SMOKE_COST = 10;
export const REYN_SMOKE_RADIUS = +(13.0 / 1.5).toFixed(2); // 1.5x smaller than 13.0 m (~8.67 m)
export const REYN_SMOKE_DURATION = 13.0;
export const REYN_SMOKE_DPS = 20;

export const BASTION_BARRIER_COST = 7;
export const BASTION_BARRIER_WIDTH = 4.0;   // Exact 5x character model width (5 * 0.80 m = 4.0 m)
export const BASTION_BARRIER_HEIGHT = 3.4;  // Exact 2x character model height (2 * 1.70 m = 3.4 m)
export const BASTION_BARRIER_SPEED = 3.6;   // Medium steady forward advance speed (m/s)
export const BASTION_BARRIER_DURATION = 10.0;

export const PULSE_PILL_COST = 6;
export const PULSE_PILL_MAX_RANGE = 16.0; // 2x farther throw range (was 8.0 m)
export const PULSE_PILL_RADIUS = 2.5;
export const PULSE_PILL_AMOUNT = 60;
export const PULSE_PILL_TTL = 26.0;

export const VOLT_ULT_COST = 10;
export const VOLT_SECOND_LIFE_TIME = 15.0;
export const VOLT_RETURN_ANIM_TIME = 1.5;

const PILL_GRAVITY = 18.0;
const SMOKE_GRAVITY = 16.0;
const UP = new THREE.Vector3(0, 1, 0);

// Glowing mint-white 3D medical capsule pill (for both 1st-person viewmodel & world pickup!)
function buildPillCapsuleMesh() {
  const g = new THREE.Group();
  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x32f0a0,
    emissive: 0x16b874,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.15,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4fffb,
    emissive: 0x7ff5cc,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.1,
  });
  const ringBandMat = new THREE.MeshBasicMaterial({ color: 0x154d38 });

  const body = new THREE.Group();
  const leftCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.16, 8, 14), greenMat);
  leftCap.rotation.z = Math.PI / 2;
  leftCap.position.x = -0.10;
  const rightCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.16, 8, 14), whiteMat);
  rightCap.rotation.z = Math.PI / 2;
  rightCap.position.x = 0.10;
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.015, 6, 18), ringBandMat);
  seam.rotation.y = Math.PI / 2;
  body.add(leftCap, rightCap, seam);
  body.position.y = 0.34;
  body.rotation.z = 0.28;

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x4de0a8,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(PULSE_PILL_RADIUS - 0.16, PULSE_PILL_RADIUS, 40), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  halo.visible = false;

  g.add(body, halo);
  g.userData.body = body;
  g.userData.halo = halo;
  g.traverse((m) => (m.raycast = () => {}));
  return g;
}

export function buildPulsePillViewmodel() {
  const g = new THREE.Group();
  g.name = 'PulsePillViewmodel';
  const pill = buildPillCapsuleMesh();
  pill.scale.setScalar(0.65);
  pill.position.set(0.02, -0.22, -0.02);
  g.add(pill);
  g.userData.body = pill.userData.body;
  g.traverse((m) => {
    if (m.isMesh) {
      m.frustumCulled = false;
      m.castShadow = false;
    }
  });
  return g;
}

export function computePillLobVelocity(start, target, g = PILL_GRAVITY) {
  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const dy = target.y - start.y;
  const horiz = Math.hypot(dx, dz);
  const flightTime = THREE.MathUtils.clamp(0.28 + horiz * 0.042, 0.26, 0.98);
  return {
    vx: dx / flightTime,
    vy: (dy + 0.5 * g * flightTime * flightTime) / flightTime,
    vz: dz / flightTime,
    flightTime,
  };
}

export function createHeroEAbilities(o) {
  const ray = new THREE.Raycaster();
  const vFwd = new THREE.Vector3();
  const vRight = new THREE.Vector3();
  const vTmp = new THREE.Vector3();

  // ── 1. FLARE E: 13 m Orange Wind Dash in 0.7 s ──
  let flareDash = null; // { dir, remaining, elapsed, trailTimer }
  const windStreaks = [];
  // 1st-person peripheral orange wind tunnel rig attached to camera!
  const fpWindRig = new THREE.Group();
  fpWindRig.visible = false;
  const fpWindLines = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 0.42 + (i % 3) * 0.14;
    const col = i % 2 === 0 ? 0xff8a1a : 0xffcc4d;
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const streak = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.024, 0.75, 6), mat);
    streak.rotation.x = Math.PI / 2;
    streak.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.65, -0.6 - (i % 4) * 0.35);
    streak.raycast = () => {};
    streak.frustumCulled = false;
    fpWindRig.add(streak);
    fpWindLines.push({ mesh: streak, mat, baseX: streak.position.x, baseY: streak.position.y, phase: (i / 16) });
  }
  o.camera.add(fpWindRig);

  function spawnWorldWindRibbon(pos, dir) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const yaw = Math.atan2(dir.x, dir.z);
    g.rotation.y = yaw;
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff8c1a,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.065, 6, 20), mat);
    const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.12, 1.8, 10, 1, true), mat);
    trail.rotation.x = Math.PI / 2;
    trail.position.z = -0.9;
    g.add(ring, trail);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    windStreaks.push({ g, mat, age: 0, dur: 0.38 / 1.5 });
  }

  function startFlareDash(preferredDir = null) {
    if (!o.playerAlive() || flareDash) return false;
    const dir = new THREE.Vector3();
    if (preferredDir && preferredDir.lengthSq() > 1e-4) {
      dir.set(preferredDir.x, 0, preferredDir.z).normalize();
    } else {
      o.camera.getWorldDirection(vFwd);
      dir.set(vFwd.x, 0, vFwd.z);
      if (dir.lengthSq() < 1e-4) dir.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
      else dir.normalize();
    }
    flareDash = { dir, remaining: FLARE_DASH_TIME, elapsed: 0, trailTimer: 0 };
    fpWindRig.visible = true;
    spawnWorldWindRibbon(o.camera.position.clone().add(new THREE.Vector3(0, -0.35, 0)), dir);
    o.sound?.('jetIgnite', null, 0.95);
    o.fx?.flash?.(o.camera.position.clone().addScaledVector(dir, 0.8), 0xff8c1a, 1.8, 0.22);
    if (o.isMp?.()) {
      o.send?.({ t: 'flareDash', p: o.camera.position.toArray(), d: dir.toArray() });
    }
    o.notify?.('ФЛЭЙР · ОРАНЖЕВЫЙ РЫВОК (19.5 М)!');
    return true;
  }

  function getFlareDashStep(dt) {
    if (!flareDash) return null;
    const stepT = Math.min(dt, flareDash.remaining);
    const dist = FLARE_DASH_SPEED * stepT;
    return { dx: flareDash.dir.x * dist, dz: flareDash.dir.z * dist };
  }

  function receiveFlareDash(msg) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.d)) return;
    const p = new THREE.Vector3(...msg.p);
    const d = new THREE.Vector3(...msg.d).normalize();
    for (let k = 0; k < 3; k++) {
      spawnWorldWindRibbon(p.clone().addScaledVector(d, k * 3.5), d);
    }
    o.sound?.('jetIgnite', p, 0.8);
  }

  // ── 2. REYN X: Blue Damage Smoke (20 DPS to enemies inside, 0 to Reyn & allies!) ──
  const smokeProjectiles = [];
  const blueSmokes = []; // { group, center, radius, life, team, tickAcc, puffs }
  const blueCamFog = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 10),
    new THREE.MeshBasicMaterial({
      color: 0x1655c7,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
    }),
  );
  blueCamFog.renderOrder = 66;
  blueCamFog.raycast = () => {};
  blueCamFog.frustumCulled = false;
  blueCamFog.visible = false;
  o.scene.add(blueCamFog);

  function spawnBlueSmokeCloud(center, team) {
    const group = new THREE.Group();
    group.position.copy(center);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1f72ff,
      emissive: 0x124ec2,
      emissiveIntensity: 0.72,
      roughness: 0.9,
      transparent: true,
      opacity: 0.96,
    });
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x4ca2ff,
      emissive: 0x1e6dff,
      emissiveIntensity: 0.55,
      roughness: 0.88,
      transparent: true,
      opacity: 0.88,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(REYN_SMOKE_RADIUS * 0.94, 22, 16), coreMat);
    dome.scale.set(1, 0.78, 1);
    dome.position.y = REYN_SMOKE_RADIUS * 0.34;
    group.add(dome);
    const puffs = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = REYN_SMOKE_RADIUS * (0.45 + (i % 3) * 0.16);
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(REYN_SMOKE_RADIUS * 0.34, 1), outerMat);
      puff.position.set(Math.cos(a) * r, 1.2 + (i % 3) * 1.15, Math.sin(a) * r);
      group.add(puff);
      puffs.push({ mesh: puff, baseY: puff.position.y, phase: i * 0.9 });
    }
    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(REYN_SMOKE_RADIUS - 0.25, REYN_SMOKE_RADIUS, 44),
      new THREE.MeshBasicMaterial({ color: 0x5cb3ff, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.08;
    group.add(baseRing);
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    o.sound?.('smokePuff', center, 0.95);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x2a7fff, 2.8, 0.32);

    blueSmokes.push({
      group,
      center: center.clone(),
      radius: REYN_SMOKE_RADIUS,
      life: REYN_SMOKE_DURATION,
      team,
      tickAcc: 0,
      puffs,
    });
  }

  function launchBlueSmokeCanister(startPos, vel, team) {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.30, 10),
      new THREE.MeshStandardMaterial({ color: 0x2a7fff, emissive: 0x1b66ff, emissiveIntensity: 0.9 }),
    );
    can.position.copy(startPos);
    can.raycast = () => {};
    o.scene.add(can);
    smokeProjectiles.push({ mesh: can, pos: startPos.clone(), vel: vel.clone(), team, age: 0 });
  }

  function castReynBlueSmoke() {
    if (!o.playerAlive()) return false;
    o.camera.getWorldDirection(vFwd);
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.75);
    start.y -= 0.1;
    const vel = vFwd.clone().multiplyScalar(22);
    vel.y += 4.2;
    const team = o.myTeam();
    launchBlueSmokeCanister(start, vel, team);
    o.sound?.('knife', null, 0.75);
    if (o.isMp?.()) {
      o.send?.({ t: 'reynBlueSmoke', p: start.toArray(), v: vel.toArray() });
    }
    o.notify?.('РЕЙН · СИНИЙ СМОГ (20 УР./С ВРАГАМ)!');
    return true;
  }

  function receiveReynBlueSmoke(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    launchBlueSmokeCanister(new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team);
  }

  function findBlueSmokeAt(point, team) {
    if (!point || !blueSmokes.length) return null;
    for (const s of blueSmokes) {
      if (team && s.team !== team) continue;
      const dx = point.x - s.center.x;
      const dz = point.z - s.center.z;
      const r = s.radius;
      if (dx * dx + dz * dz <= r * r && point.y >= s.center.y - 1.2 && point.y <= s.center.y + r + 1.6) {
        return s;
      }
    }
    return null;
  }

  function obscureBlueSmoke(from, to) {
    if (!blueSmokes.length || !from || !to) return false;
    for (const s of blueSmokes) {
      const c = s.center.clone().add(new THREE.Vector3(0, REYN_SMOKE_RADIUS * 0.35, 0));
      const r = s.radius;
      const delta = to.clone().sub(from);
      const len2 = delta.lengthSq();
      const t = len2 ? THREE.MathUtils.clamp(c.clone().sub(from).dot(delta) / len2, 0, 1) : 0;
      const closest = from.clone().addScaledVector(delta, t);
      if (closest.distanceToSquared(c) < r * r) {
        if (from.distanceToSquared(to) > 1.8 * 1.8) return true;
      }
    }
    return false;
  }

  // ── 3. BASTION E: Advancing Impenetrable Energy Barrier (5x width = 4.0 m, 2x height = 3.4 m) ──
  const barriers = []; // { group, pos, dir, right, team, life, hw, height, flashMat }

  function spawnBastionBarrier(startPos, fwdDir, team) {
    const dir = new THREE.Vector3(fwdDir.x, 0, fwdDir.z).normalize();
    const right = new THREE.Vector3().crossVectors(dir, UP).normalize();
    const g = new THREE.Group();
    g.position.copy(startPos);
    g.rotation.y = Math.atan2(dir.x, dir.z);

    const hw = BASTION_BARRIER_WIDTH * 0.5;
    const h = BASTION_BARRIER_HEIGHT;
    const col = team === 'blue' ? 0x38d9ff : 0xff5a6a;
    const accent = 0xffc845;

    const panelMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(BASTION_BARRIER_WIDTH, h), panelMat);
    panel.position.y = h * 0.5;
    g.add(panel);

    // Armored energy grid bars + glowing bronze-gold corner pylons
    const frameMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.75,
    });
    const gridMat = new THREE.MeshBasicMaterial({ color: 0xe6f9ff, transparent: true, opacity: 0.62 });
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, h + 0.12, 0.16), frameMat);
      post.position.set(sx * hw, h * 0.5, 0);
      g.add(post);
    }
    for (const py of [0.10, h - 0.06]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(BASTION_BARRIER_WIDTH + 0.18, 0.14, 0.16), frameMat);
      rail.position.set(0, py, 0);
      g.add(rail);
    }
    // Translucent internal hex/cross energy grid lines
    for (let k = -1; k <= 1; k++) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, h - 0.2, 0.04), gridMat);
      vBar.position.set(k * (hw * 0.5), h * 0.5, 0);
      g.add(vBar);
    }
    for (const gy of [h * 0.33, h * 0.66]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(BASTION_BARRIER_WIDTH - 0.2, 0.04, 0.04), gridMat);
      hBar.position.set(0, gy, 0);
      g.add(hBar);
    }

    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    o.sound?.('shieldUp', startPos, 0.95);
    barriers.push({
      group: g,
      pos: startPos.clone(),
      dir,
      right,
      team,
      life: BASTION_BARRIER_DURATION,
      hw,
      height: h,
      panelMat,
      hitFlash: 0,
    });
  }

  function castBastionBarrier() {
    if (!o.playerAlive()) return false;
    o.camera.getWorldDirection(vFwd);
    const dir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
    if (dir.lengthSq() < 1e-4) dir.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
    else dir.normalize();
    const sx = o.camera.position.x + dir.x * 2.2;
    const sz = o.camera.position.z + dir.z * 2.2;
    const sy = o.groundAt ? o.groundAt(sx, sz, o.getJy()) : 0;
    const startPos = new THREE.Vector3(sx, sy, sz);
    const team = o.myTeam();
    spawnBastionBarrier(startPos, dir, team);
    if (o.isMp?.()) {
      o.send?.({ t: 'bastionBarrier', p: startPos.toArray(), d: dir.toArray() });
    }
    o.notify?.('БАСТИОН · ПОДВИЖНЫЙ НЕПРОБИВАЕМЫЙ ЩИТ!');
    return true;
  }

  function receiveBastionBarrier(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.d)) return;
    spawnBastionBarrier(new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.d), team);
  }

  // Exact ray-vs-moving-barrier intersection: absorbs ALL bullets in BOTH directions (including Bastion & allies!).
  function blockedByBarrier(from, to, _shooterTeam) {
    if (!barriers.length || !from || !to) return null;
    const seg = vTmp.subVectors(to, from);
    let bestT = Infinity;
    let bestPt = null;
    let bestB = null;
    for (const b of barriers) {
      // Plane equation: (P - b.pos) · b.dir = 0
      const denom = seg.dot(b.dir);
      if (Math.abs(denom) < 1e-6) continue;
      const t = b.pos.clone().sub(from).dot(b.dir) / denom;
      if (t < 0 || t > 1 || t >= bestT) continue;
      const hit = from.clone().addScaledVector(seg, t);
      const localY = hit.y - b.pos.y;
      if (localY < -0.1 || localY > b.height + 0.1) continue;
      const localX = hit.clone().sub(b.pos).dot(b.right);
      if (Math.abs(localX) > b.hw + 0.12) continue;
      bestT = t;
      bestPt = hit;
      bestB = b;
    }
    if (bestB && bestPt) {
      bestB.hitFlash = 1.0;
      o.fx?.sparks?.(bestPt, null, 'heal', 8, 2.8);
    }
    return bestPt;
  }

  // ── 4. PULSE E: Parabolic Medical Pill (<= 8 m, R = 2.5 m: enemy -60 HP, ally +60 HP!) ──
  let pillAiming = false;
  const pillTarget = new THREE.Vector3();
  const pillAimGroup = new THREE.Group();
  pillAimGroup.visible = false;
  const ARC_PTS = 22;
  const pillArcGeo = new THREE.BufferGeometry();
  pillArcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC_PTS * 3), 3));
  const pillArcLine = new THREE.Line(
    pillArcGeo,
    new THREE.LineBasicMaterial({ color: 0x4de0a8, transparent: true, opacity: 0.92 }),
  );
  pillArcLine.frustumCulled = false;
  pillArcLine.raycast = () => {};
  pillAimGroup.add(pillArcLine);
  const pillRing = new THREE.Mesh(
    new THREE.RingGeometry(PULSE_PILL_RADIUS - 0.16, PULSE_PILL_RADIUS, 40),
    new THREE.MeshBasicMaterial({ color: 0x4de0a8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  pillRing.rotation.x = -Math.PI / 2;
  const pillFill = new THREE.Mesh(
    new THREE.CircleGeometry(PULSE_PILL_RADIUS - 0.16, 36),
    new THREE.MeshBasicMaterial({ color: 0x4de0a8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  pillFill.rotation.x = -Math.PI / 2;
  const pillRingGroup = new THREE.Group();
  pillRingGroup.add(pillRing, pillFill);
  pillRingGroup.traverse((m) => (m.raycast = () => {}));
  pillAimGroup.add(pillRingGroup);
  o.scene.add(pillAimGroup);

  const pills = []; // { id, team, local, mesh, pos, vel, landed, landAge, ttl }
  let pillSeq = 1;

  function computePillAimPoint() {
    o.camera.getWorldDirection(vFwd);
    const eye = o.camera.position;
    ray.set(eye, vFwd);
    ray.far = PULSE_PILL_MAX_RANGE;
    const solids = o.solids || [];
    const hits = solids.length ? ray.intersectObjects(solids, true) : [];
    let pt = null;
    if (hits.length) {
      const h = hits[0];
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
      if (n.y > 0.45) pt = h.point.clone();
      else {
        pt = h.point.clone().addScaledVector(n, 0.5);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 0.5) : 0;
      }
    } else if (vFwd.y < -0.04) {
      const tFloor = (0 - eye.y) / vFwd.y;
      if (tFloor > 0.3 && tFloor <= PULSE_PILL_MAX_RANGE) {
        pt = eye.clone().addScaledVector(vFwd, tFloor);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, 0.5) : 0;
      }
    }
    if (!pt) {
      const hDir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
      if (hDir.lengthSq() < 1e-4) hDir.set(0, 0, -1);
      else hDir.normalize();
      const range = THREE.MathUtils.clamp(9.0 + vFwd.y * 11.0, 1.5, PULSE_PILL_MAX_RANGE);
      pt = new THREE.Vector3(eye.x + hDir.x * range, 0, eye.z + hDir.z * range);
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, o.getJy() + 1.0) : 0;
    }
    const hdx = pt.x - eye.x, hdz = pt.z - eye.z;
    const hd = Math.hypot(hdx, hdz);
    if (hd > PULSE_PILL_MAX_RANGE) {
      const s = PULSE_PILL_MAX_RANGE / hd;
      pt.x = eye.x + hdx * s;
      pt.z = eye.z + hdz * s;
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 1.0) : 0;
    }
    return pt;
  }

  function updatePillAimPreview() {
    if (!pillAiming) {
      pillAimGroup.visible = false;
      return;
    }
    const target = computePillAimPoint();
    pillTarget.copy(target);
    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.55).addScaledVector(vRight, 0.20);
    start.y -= 0.16;
    const { vx, vy, vz, flightTime } = computePillLobVelocity(start, target);
    const arr = pillArcGeo.attributes.position.array;
    for (let i = 0; i < ARC_PTS; i++) {
      const t = (i / (ARC_PTS - 1)) * flightTime;
      arr[i * 3] = start.x + vx * t;
      arr[i * 3 + 1] = Math.max(0.08, start.y + vy * t - 0.5 * PILL_GRAVITY * t * t);
      arr[i * 3 + 2] = start.z + vz * t;
    }
    pillArcGeo.attributes.position.needsUpdate = true;
    pillRingGroup.position.set(target.x, target.y + 0.06, target.z);
    pillAimGroup.visible = true;
  }

  function startPillAim() {
    if (!o.playerAlive()) return false;
    pillAiming = true;
    updatePillAimPreview();
    return true;
  }

  function cancelPillAim() {
    pillAiming = false;
    pillAimGroup.visible = false;
  }

  function spawnPill(id, startPos, vel, team, local) {
    const mesh = buildPillCapsuleMesh();
    mesh.position.copy(startPos);
    o.scene.add(mesh);
    pills.push({ id, team, local, mesh, pos: startPos.clone(), vel: vel.clone(), landed: false, landAge: 0, ttl: PULSE_PILL_TTL });
  }

  function releasePillAim() {
    if (!pillAiming) return null;
    updatePillAimPreview();
    pillAiming = false;
    pillAimGroup.visible = false;
    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.55).addScaledVector(vRight, 0.20);
    start.y -= 0.16;
    const { vx, vy, vz } = computePillLobVelocity(start, pillTarget);
    const id = `${o.myId?.() || 'loc'}:pill:${pillSeq++}`;
    const team = o.myTeam();
    spawnPill(id, start, new THREE.Vector3(vx, vy, vz), team, true);
    o.sound?.('knife', null, 0.72);
    if (o.isMp?.()) {
      o.send?.({ t: 'pulsePillThrow', id, p: start.toArray(), v: [vx, vy, vz], team });
    }
    o.notify?.('ПУЛЬС · ПИЛЮЛЯ БРОШЕНА (R=2.5 М: ±60 HP)!');
    return { id, target: pillTarget.clone() };
  }

  function receivePillThrow(msg, team) {
    if (!msg || typeof msg.id !== 'string' || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    if (pills.some((p) => p.id === msg.id)) return;
    spawnPill(msg.id, new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team, false);
  }

  function throwPillFrom(startPos, targetPos, team) {
    const start = startPos.clone();
    const target = targetPos.clone();
    const { vx, vy, vz } = computePillLobVelocity(start, target);
    const id = `bot-${team}:pill:${pillSeq++}`;
    // Bot-thrown pills are NEVER owned by the local human player (local = false) so human teammates CAN pick them up!
    spawnPill(id, start, new THREE.Vector3(vx, vy, vz), team, false);
    o.sound?.('knife', start, 0.62);
    if (o.isMp?.()) {
      o.send?.({ t: 'pulsePillThrow', id, p: start.toArray(), v: [vx, vy, vz], team });
    }
    return id;
  }

  function receivePillPick(msg) {
    if (!msg || typeof msg.id !== 'string') return;
    const idx = pills.findIndex((p) => p.id === msg.id);
    if (idx >= 0) {
      o.scene.remove(pills[idx].mesh);
      pills.splice(idx, 1);
    }
  }

  // ── 5. VOLT X: Second Life (15 s Golden Ring + 1.5 s Return Animation!) ──
  let voltUlt = null; // { ringPos, yaw, timeLeft, group, arcs, returning, returnElapsed, returnFrom, restoreFullHp }
  const remoteVoltRings = [];

  function buildVoltRingMesh(pos) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd84a,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.22, 42), ringMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.08;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe878, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.06;
    const arcs = new THREE.Group();
    arcs.position.y = 0.35;
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.82 - i * 0.16, 0.032, 6, 28, Math.PI * 1.15),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff3a8 : 0xffc824, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = i * 2.1;
      arc.position.y = i * 0.32;
      arcs.add(arc);
    }
    g.add(outer, inner, arcs);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    return { g, arcs };
  }

  function clearVoltRing() {
    if (voltUlt?.group) o.scene.remove(voltUlt.group);
    voltUlt = null;
  }

  function castVoltSecondLife() {
    if (!o.playerAlive()) return false;
    clearVoltRing();
    const ringPos = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const { g, arcs } = buildVoltRingMesh(ringPos);
    voltUlt = {
      ringPos,
      yaw: o.camera.rotation.y,
      timeLeft: VOLT_SECOND_LIFE_TIME,
      group: g,
      arcs,
      returning: false,
      returnElapsed: 0,
      returnFrom: new THREE.Vector3(),
      restoreFullHp: false,
    };
    o.sound?.('voltBeacon', null, 1.0);
    o.fx?.flash?.(ringPos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xffd84a, 2.4, 0.3);
    if (o.isMp?.()) {
      o.send?.({ t: 'voltRing', p: ringPos.toArray() });
    }
    o.notify?.('ВОЛЬТ · ВТОРАЯ ЖИЗНЬ (15 С · ЖЁЛТОЕ КОЛЬЦО)!');
    return true;
  }

  function beginVoltReturn(fromDeath) {
    if (!voltUlt || voltUlt.returning) return false;
    voltUlt.returning = true;
    voltUlt.returnElapsed = 0;
    voltUlt.returnFrom.set(o.camera.position.x, o.getJy(), o.camera.position.z);
    voltUlt.restoreFullHp = !!fromDeath;
    o.sound?.('voltWarp', null, 1.0);
    o.fx?.flash?.(o.camera.position.clone(), 0xffd84a, 2.6, 0.32);
    o.notify?.(fromDeath ? 'ВОЛЬТ · ВОЗРОЖДЕНИЕ В КОЛЬЦЕ (1.5 С)!' : 'ВОЛЬТ · ВОЗВРАТ В КОЛЬЦО (1.5 С)!');
    return true;
  }

  // Called in hurtPlayer() when Volt reaches <= 0 HP: saves Volt from death & starts 1.5 s return!
  function interceptVoltDeath() {
    if (!voltUlt) return false;
    if (voltUlt.returning) return true; // Invulnerable during 1.5 s return animation!
    return beginVoltReturn(true);
  }

  function receiveVoltRing(msg) {
    if (!msg || !Array.isArray(msg.p)) return;
    const pos = new THREE.Vector3(...msg.p);
    const { g, arcs } = buildVoltRingMesh(pos);
    remoteVoltRings.push({ g, arcs, life: VOLT_SECOND_LIFE_TIME + VOLT_RETURN_ANIM_TIME });
  }

  function getVoltReturnState() {
    if (!voltUlt) return null;
    if (!voltUlt.returning) {
      return { active: true, returning: false, timeLeft: voltUlt.timeLeft };
    }
    const u = THREE.MathUtils.clamp(voltUlt.returnElapsed / VOLT_RETURN_ANIM_TIME, 0, 1);
    const ease = u * u * (3 - 2 * u);
    const pos = voltUlt.returnFrom.clone().lerp(voltUlt.ringPos, ease);
    pos.y += Math.sin(u * Math.PI) * 1.4;
    return {
      active: true,
      returning: true,
      u,
      pos,
      ringPos: voltUlt.ringPos,
      yaw: voltUlt.yaw,
      remaining: Math.max(0, VOLT_RETURN_ANIM_TIME - voltUlt.returnElapsed),
      restoreFullHp: voltUlt.restoreFullHp,
    };
  }

  // ── PER-FRAME UPDATE ──
  function update(dt) {
    const nowSec = performance.now() * 0.001;
    const myTeam = o.myTeam();

    // 1. Flare Orange Wind Dash
    if (flareDash) {
      flareDash.elapsed += dt;
      flareDash.remaining -= dt;
      flareDash.trailTimer -= dt;
      if (flareDash.trailTimer <= 0) {
        flareDash.trailTimer = 0.11 / 1.5;
        spawnWorldWindRibbon(o.camera.position.clone().add(new THREE.Vector3(0, -0.35, 0)), flareDash.dir);
      }
      // Animate peripheral orange wind streaks rushing backward past camera (1.5x faster)!
      for (const wl of fpWindLines) {
        const cyc = (nowSec * (5.2 * 1.5) + wl.phase) % 1;
        wl.mesh.position.z = -1.6 + cyc * 1.85;
        wl.mesh.position.x = wl.baseX * (1 + cyc * 0.35);
        wl.mesh.position.y = wl.baseY * (1 + cyc * 0.35);
        wl.mat.opacity = 0.85 * Math.sin(cyc * Math.PI);
      }
      if (flareDash.remaining <= 0 || !o.playerAlive()) {
        flareDash = null;
        fpWindRig.visible = false;
      }
    }
    for (let i = windStreaks.length - 1; i >= 0; i--) {
      const ws = windStreaks[i];
      ws.age += dt;
      const u = ws.age / ws.dur;
      if (u >= 1) {
        o.scene.remove(ws.g);
        windStreaks.splice(i, 1);
      } else {
        ws.g.scale.setScalar(1 + u * 0.9);
        ws.mat.opacity = 0.75 * (1 - u);
      }
    }

    // 2. Reyn Blue Damage Smoke projectiles & active clouds (20 DPS to enemies ONLY!)
    for (let i = smokeProjectiles.length - 1; i >= 0; i--) {
      const sp = smokeProjectiles[i];
      const prev = sp.pos.clone();
      sp.vel.y -= SMOKE_GRAVITY * dt;
      sp.pos.addScaledVector(sp.vel, dt);
      sp.age += dt;
      sp.mesh.position.copy(sp.pos);
      sp.mesh.rotation.x += dt * 9;

      let burst = sp.age >= 1.1;
      const solids = o.solids || [];
      const delta = sp.pos.clone().sub(prev);
      const len = delta.length();
      if (!burst && len > 0.001 && solids.length) {
        ray.set(prev, delta.divideScalar(len));
        ray.far = len + 0.1;
        const hits = ray.intersectObjects(solids, true);
        if (hits.length) {
          sp.pos.copy(hits[0].point);
          burst = true;
        }
      }
      const floorY = o.groundAt ? o.groundAt(sp.pos.x, sp.pos.z, sp.pos.y + 0.3) : 0;
      if (!burst && sp.pos.y <= floorY) {
        sp.pos.y = floorY;
        burst = true;
      }
      if (burst) {
        o.scene.remove(sp.mesh);
        smokeProjectiles.splice(i, 1);
        spawnBlueSmokeCloud(sp.pos, sp.team);
      }
    }

    let inBlueSmoke = false;
    for (let i = blueSmokes.length - 1; i >= 0; i--) {
      const s = blueSmokes[i];
      s.life -= dt;
      s.tickAcc += dt;
      for (const pf of s.puffs) {
        pf.mesh.position.y = pf.baseY + Math.sin(nowSec * 2.6 + pf.phase) * 0.18;
      }
      const r2 = s.radius * s.radius;
      const pEye = o.camera.position;
      const pDist2 = (pEye.x - s.center.x) ** 2 + (pEye.z - s.center.z) ** 2;
      const pInside = o.playerAlive() && pDist2 <= r2 && pEye.y >= s.center.y - 1.0 && pEye.y <= s.center.y + s.radius + 1.2;
      if (pInside) inBlueSmoke = true;

      // Exact 20 DPS = 10 dmg every 0.5 s tick (enemies ONLY; never Reyn or teammates!)
      if (s.tickAcc >= 0.5) {
        s.tickAcc -= 0.5;
        const tickDmg = REYN_SMOKE_DPS * 0.5; // 10 dmg per 0.5 s = exact 20 DPS!
        if (pInside && s.team !== myTeam) {
          o.hurtLocal?.(tickDmg, 'reyn_smoke');
        }
        if (!o.isGuest?.()) {
          for (const b of o.bots || []) {
            if (!b?.alive || b.team === s.team) continue;
            const by = b.g.position.y + (b.jumpY || 0);
            const bd2 = (b.g.position.x - s.center.x) ** 2 + (b.g.position.z - s.center.z) ** 2;
            if (bd2 <= r2 && by >= s.center.y - 1.0 && by <= s.center.y + s.radius + 1.0) {
              o.damageBot?.(b, tickDmg, false, new THREE.Vector3(0, 1, 0), s.center, { weaponName: 'СИНИЙ СМОГ', dot: true });
            }
          }
        }
      }
      if (s.life <= 0) {
        o.scene.remove(s.group);
        blueSmokes.splice(i, 1);
      }
    }
    if (inBlueSmoke && o.playerAlive()) {
      blueCamFog.visible = true;
      blueCamFog.position.copy(o.camera.position);
      blueCamFog.material.opacity = THREE.MathUtils.damp(blueCamFog.material.opacity, 0.90, 12, dt);
    } else if (blueCamFog.visible) {
      blueCamFog.position.copy(o.camera.position);
      blueCamFog.material.opacity = THREE.MathUtils.damp(blueCamFog.material.opacity, 0, 12, dt);
      if (blueCamFog.material.opacity < 0.02) {
        blueCamFog.visible = false;
        blueCamFog.material.opacity = 0;
      }
    }

    // 3. Bastion Advancing Energy Barriers (gliding forward at medium speed 3.6 m/s!)
    for (let i = barriers.length - 1; i >= 0; i--) {
      const b = barriers[i];
      b.life -= dt;
      const nx = b.pos.x + b.dir.x * BASTION_BARRIER_SPEED * dt;
      const nz = b.pos.z + b.dir.z * BASTION_BARRIER_SPEED * dt;
      if (Math.abs(nx) < 34.5 && Math.abs(nz) < 39.5) {
        b.pos.x = nx;
        b.pos.z = nz;
        if (o.groundAt) b.pos.y = Math.max(0, o.groundAt(nx, nz, b.pos.y + 0.6));
      }
      b.group.position.copy(b.pos);
      if (b.hitFlash > 0) {
        b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
        b.panelMat.opacity = 0.34 + b.hitFlash * 0.38;
      }
      if (b.life <= 0) {
        o.scene.remove(b.group);
        barriers.splice(i, 1);
      }
    }

    // 4. Pulse E Medical Pills (parabolic throw <= 8 m, R = 2.5 m: enemy -60, ally +60!)
    if (pillAiming) updatePillAimPreview();
    const rPill2 = PULSE_PILL_RADIUS * PULSE_PILL_RADIUS;
    for (let i = pills.length - 1; i >= 0; i--) {
      const p = pills[i];
      if (!p.landed) {
        const prev = p.pos.clone();
        p.vel.y -= PILL_GRAVITY * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.mesh.userData.body) p.mesh.userData.body.rotation.x += dt * 7;

        const solids = o.solids || [];
        const stepVec = p.pos.clone().sub(prev);
        const stepLen = stepVec.length();
        let landedHere = false;
        if (stepLen > 0.001 && solids.length) {
          ray.set(prev, stepVec.clone().divideScalar(stepLen));
          ray.far = stepLen + 0.1;
          const hits = ray.intersectObjects(solids, true);
          if (hits.length) {
            const h = hits[0];
            const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
            if (n.y > 0.45) {
              p.pos.copy(h.point);
              landedHere = true;
            } else {
              p.pos.copy(h.point).addScaledVector(n, 0.25);
              p.vel.x *= -0.25;
              p.vel.z *= -0.25;
            }
          }
        }
        const floorY = o.groundAt ? o.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.3) : 0;
        if (!landedHere && p.pos.y <= floorY) {
          p.pos.y = floorY;
          landedHere = true;
        }
        p.mesh.position.copy(p.pos);
        if (landedHere) {
          p.landed = true;
          p.landAge = 0;
          p.vel.set(0, 0, 0);
          if (p.mesh.userData.body) p.mesh.userData.body.rotation.set(0, 0, 0.28);
          if (p.mesh.userData.halo) p.mesh.userData.halo.visible = true;
          o.fx?.flash?.(p.pos.clone().add(new THREE.Vector3(0, 0.3, 0)), 0x4de0a8, 1.4, 0.2);
          o.sound?.('hit', p.pos, 0.42);
        }
        continue;
      }

      p.landAge += dt;
      p.ttl -= dt;
      if (p.mesh.userData.body) {
        p.mesh.userData.body.position.y = 0.34 + Math.sin(nowSec * 3.6 + i) * 0.08;
        p.mesh.userData.body.rotation.y += dt * 2.0;
      }

      let consumed = false;
      if (p.landAge >= 0.10) {
        // 1. Check local player within 2.5 m
        if (o.playerAlive()) {
          const dx = o.camera.position.x - p.pos.x;
          const dz = o.camera.position.z - p.pos.z;
          const dy = Math.abs(o.getJy() - p.pos.y);
          if (dx * dx + dz * dz <= rPill2 && dy <= 2.3) {
            if (p.team === myTeam) {
              // Pulse CANNOT pick up his own pill — only teammates (!p.local) or enemies can!
              if (!p.local && o.healLocal?.(PULSE_PILL_AMOUNT)) {
                consumed = true;
                o.fx?.flash?.(p.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0x4de0a8, 1.8, 0.25);
                o.notify?.('ПИЛЮЛЯ ПУЛЬСА · +60 HP!');
              }
            } else {
              // Enemy player eats pill -> -60 HP!
              consumed = true;
              o.hurtLocal?.(PULSE_PILL_AMOUNT, 'pulse_pill');
              o.fx?.flash?.(p.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xff4560, 1.8, 0.25);
              o.notify?.('ПИЛЮЛЯ ПУЛЬСА · -60 HP!');
            }
            if (consumed && o.isMp?.()) o.send?.({ t: 'pulsePillPick', id: p.id });
          }
        }
        // 2. Check bots within 2.5 m (authoritative on solo/host)
        if (!consumed && !o.isGuest?.()) {
          for (const b of o.bots || []) {
            if (!b?.alive) continue;
            const dx = b.g.position.x - p.pos.x;
            const dz = b.g.position.z - p.pos.z;
            const dy = Math.abs((b.g.position.y + (b.jumpY || 0)) - p.pos.y);
            if (dx * dx + dz * dz <= rPill2 && dy <= 2.3) {
              if (b.team === p.team) {
                const maxHp = b.maxHealth || 150;
                if (b.health < maxHp) {
                  o.healBot?.(b, PULSE_PILL_AMOUNT);
                  consumed = true;
                  o.fx?.flash?.(p.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0x4de0a8, 1.6, 0.22);
                }
              } else {
                o.damageBot?.(b, PULSE_PILL_AMOUNT, false, new THREE.Vector3(0, 1, 0), p.pos, { weaponName: 'ПИЛЮЛЯ ПУЛЬСА' });
                consumed = true;
                o.fx?.flash?.(p.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xff4560, 1.6, 0.22);
              }
              if (consumed) {
                if (o.isMp?.()) o.send?.({ t: 'pulsePillPick', id: p.id });
                break;
              }
            }
          }
        }
      }

      if (consumed || p.ttl <= 0) {
        o.scene.remove(p.mesh);
        pills.splice(i, 1);
      }
    }

    // 5. Volt X Second Life (15 s timer + 1.5 s animated return to golden ring!)
    if (voltUlt) {
      if (voltUlt.arcs) voltUlt.arcs.rotation.y += dt * (voltUlt.returning ? 9.0 : 2.8);
      if (!voltUlt.returning) {
        voltUlt.timeLeft -= dt;
        if (voltUlt.timeLeft <= 0) {
          beginVoltReturn(false);
        }
      } else {
        voltUlt.returnElapsed += dt;
        if (voltUlt.returnElapsed >= VOLT_RETURN_ANIM_TIME) {
          const finalPos = voltUlt.ringPos.clone();
          const finalYaw = voltUlt.yaw;
          const fullHp = voltUlt.restoreFullHp;
          clearVoltRing();
          o.onVoltReturnComplete?.(finalPos, finalYaw, fullHp);
        }
      }
    }
    for (let i = remoteVoltRings.length - 1; i >= 0; i--) {
      const rr = remoteVoltRings[i];
      rr.life -= dt;
      if (rr.arcs) rr.arcs.rotation.y += dt * 2.8;
      if (rr.life <= 0) {
        o.scene.remove(rr.g);
        remoteVoltRings.splice(i, 1);
      }
    }
  }

  function reset() {
    flareDash = null;
    fpWindRig.visible = false;
    for (const ws of windStreaks) o.scene.remove(ws.g);
    windStreaks.length = 0;
    for (const sp of smokeProjectiles) o.scene.remove(sp.mesh);
    smokeProjectiles.length = 0;
    for (const s of blueSmokes) o.scene.remove(s.group);
    blueSmokes.length = 0;
    blueCamFog.visible = false;
    blueCamFog.material.opacity = 0;
    for (const b of barriers) o.scene.remove(b.group);
    barriers.length = 0;
    cancelPillAim();
    for (const p of pills) o.scene.remove(p.mesh);
    pills.length = 0;
    clearVoltRing();
    for (const rr of remoteVoltRings) o.scene.remove(rr.g);
    remoteVoltRings.length = 0;
  }

  return {
    // Flare E
    startFlareDash,
    getFlareDashStep,
    isFlareDashing: () => !!flareDash,
    receiveFlareDash,
    // Reyn X
    castReynBlueSmoke,
    receiveReynBlueSmoke,
    obscureBlueSmoke,
    findBlueSmokeAt,
    getBlueSmokeCount: () => blueSmokes.length,
    // Bastion E
    castBastionBarrier,
    receiveBastionBarrier,
    blockedByBarrier,
    getBarrierCount: () => barriers.length,
    getBarriers: () => barriers,
    // Pulse E
    startPillAim,
    cancelPillAim,
    releasePillAim,
    throwPillFrom,
    isPillAiming: () => pillAiming,
    receivePillThrow,
    receivePillPick,
    getPillCount: () => pills.length,
    getPills: () => pills,
    // Volt X
    castVoltSecondLife,
    interceptVoltDeath,
    getVoltReturnState,
    receiveVoltRing,
    isVoltSecondLifeActive: () => !!voltUlt,
    isVoltReturning: () => !!(voltUlt && voltUlt.returning),
    clearVoltRing,
    // Lifecycle
    update,
    reset,
  };
}
