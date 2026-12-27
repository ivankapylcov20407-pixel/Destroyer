// Alchemist ("АЛХИМИК") support/controller kit:
// - Primary (Alchemist Staff): fires elongated green droplets at Necromancer speed (56 m/s) with 1.5x cooldown (600 ms).
//   * Enemy hit -> 3 ticks x 45 dmg over 5.0 s (135 total dmg).
//   * Ally hit -> 3 ticks x 25 HP heal over 5.0 s (75 total HP).
// - Q (6 pts): Razor-Thin Steerable Curved Green Smoke Wall (16 m length, unfurls over 2.0 s; steer left/right with mouse!).
//   * Opaque ultra-thin green smog blocks all vision; passable by players & bots.
//   * Ally / Alchemist passes through -> 3 ticks x 25 HP heal over 5.0 s (4.0 s cooldown between wall heals!).
//   * Enemy passes through -> 3 ticks x 25 dmg over 5.0 s.
// - X (8 pts): Throw Random Alchemical Potion (DinoDed-style parabolic aim up to 10.0 m; self or teammate picks up & drinks for 23.0 s!):
//   1. 'speed' (Зелье Скорости): movement speed x2 for 23 s
//   2. 'fury'  (Зелье Ярости):   fire rate x2 & reload speed x2 for 23 s
//   3. 'iron'  (Зелье Железной Кожи): +50 shield for 23 s
import * as THREE from 'three';

export const ALCH_DROP_SPEED = 56.0 * 1.5;    // 1.5x faster alchemical droplets (84 m/s!)
export const ALCH_DROP_MAX_DIST = 85.0;       // Exact same max range as Necromancer staff
export const ALCH_FIRE_RATE_MS = 600;         // Exact 1.5x Necromancer's 400 ms cooldown!
export const ALCH_DOT_TICKS = 3;
export const ALCH_DOT_DURATION = 5.0;         // 3 ticks spanning 5.0 s (at 0.0 s, 2.5 s, 5.0 s)
export const ALCH_TICK_INTERVAL = ALCH_DOT_DURATION / (ALCH_DOT_TICKS - 1); // 2.5 s
export const ALCH_ENEMY_TICK_DMG = 40;        // 3 x 40 = 120 dmg over 5 s
export const ALCH_HEADSHOT_BONUS_DMG = 60;    // +60 instant bonus headshot damage on enemy headshots!
export const ALCH_ALLY_TICK_HEAL = 25;        // 3 x 25 = 75 HP over 5 s

export const ALCH_WALL_COST = 6;
export const ALCH_WALL_LENGTH = 16.0 * 1.2;          // +20% length -> 19.2 m!
export const ALCH_WALL_BUILD_SPEED = 8.0 * 1.2 * 1.5; // x1.5 faster unfurl speed -> 14.4 m/s!
export const ALCH_WALL_BUILD_TIME = ALCH_WALL_LENGTH / ALCH_WALL_BUILD_SPEED; // 1.333 s

export const ALCH_E_POTION_COST = 7;
export const ALCH_E_POTION_MAX_RANGE = 9.0;          // Max 9.0 m DinoDed-style parabolic throw!
export const ALCH_E_POTION_RADIUS = 8.0;             // Exact 8.0 m instant blast/heal radius!
export const ALCH_E_POTION_DMG = 200;                // Instant 200 damage to enemies in 8 m!
export const ALCH_E_POTION_HEAL = 150;               // Instant +150 HP heal to allies & self in 8 m!
export const ALCH_WALL_HEIGHT = 4.2;          // Tall opaque smog curtain
export const ALCH_WALL_THICKNESS = 0.09;      // Ultra-thin green smoke curtain!
export const ALCH_WALL_HALF_THICK = 0.24;     // Crisp thin pass-through & inside-smog margin
export const ALCH_WALL_STAY_TIME = 12.0;      // Stays active 12 s after unfurl (14 s total)
export const ALCH_WALL_HEAL_COOLDOWN = 4.0;   // Exact 4.0 s cooldown between wall heals!
export const ALCH_WALL_ENEMY_TICK_DMG = 25;   // 3 x 25 = 75 dmg over 5 s
export const ALCH_WALL_ALLY_TICK_HEAL = 25;   // 3 x 25 = 75 HP over 5 s

export const ALCH_ULT_COST = 8;
export const ALCH_POTION_MAX_RANGE = 10.0;    // Max 10.0 m parabolic lob range (like DinoDed sticks!)
export const ALCH_POTION_DURATION = 23.0;     // All 3 potions last exact 23.0 seconds!
export const ALCH_POTION_SPEED_MUL = 1.7;     // Speed potion: movement speed x1.7!
export const ALCH_POTION_FURY_MUL = 1.7;      // Fury potion: fire rate x1.7 & reload speed x1.7!
export const ALCH_POTION_IRON_SHIELD = 50;    // Iron Skin potion grants +50 shield!
export const ALCH_POTION_SPLASH_RADIUS = 4.0; // Landing splash radius = 4.0 m!
export const ALCH_POTION_SPLASH_DMG = 70;     // Landing deals 70 dmg to enemies in 4.0 m radius!
export const ALCH_POTION_PICKUP_RADIUS = 1.65;
export const ALCH_POTION_GROUND_TTL = 26.0;
export const ALCH_POTION_TYPES = ['speed', 'fury', 'iron'];
export const ALCH_POTION_META = {
  speed: { name: 'ЗЕЛЬЕ СКОРОСТИ', short: 'СКОРОСТЬ ×1.7', color: 0x2ee8ff, desc: 'скорость ×1.7' },
  fury:  { name: 'ЗЕЛЬЕ ЯРОСТИ',   short: 'ЯРОСТЬ ×1.7',   color: 0xff4d2e, desc: 'огонь и перез. ×1.7' },
  iron:  { name: 'ЗЕЛЬЕ ЖЕЛЕЗНОЙ КОЖИ', short: 'ЖЕЛЕЗНАЯ КОЖА', color: 0xffc838, desc: '+50 щит' },
};

const POTION_GRAVITY = 18.0;
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function segsIntersect2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const ccw = (p1x, p1z, p2x, p2z, p3x, p3z) => (p3z - p1z) * (p2x - p1x) > (p2z - p1z) * (p3x - p1x);
  return ccw(ax, az, cx, cz, dx, dz) !== ccw(bx, bz, cx, cz, dx, dz) && ccw(ax, az, bx, bz, cx, cz) !== ccw(ax, az, bx, bz, dx, dz);
}

function pointSegDistSq2D(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
  const t = THREE.MathUtils.clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  const cx = ax + t * dx;
  const cz = az + t * dz;
  return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
}

// Elongated green alchemical droplet projectile (NOT a sphere — sleek teardrop/spindle oriented along velocity!)
function buildDropletMesh() {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({ color: 0x26f26b });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xe2ffad });
  const trailMat = new THREE.MeshBasicMaterial({
    color: 0x19d45a,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), outerMat);
  head.scale.set(0.74, 0.74, 1.45);
  head.position.z = 0.08;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.54, 10), outerMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = -0.22;
  const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 4, 8), coreMat);
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.02;
  const wake = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.72, 8), trailMat);
  wake.rotation.x = -Math.PI / 2;
  wake.position.z = -0.26;
  g.add(head, tail, core, wake);
  g.traverse((m) => (m.raycast = () => {}));
  return g;
}

// Glowing 3D glass alchemical potion flask (for thrown & ground pickups!)
function buildPotionFlaskMesh(kind = 'speed') {
  const col = ALCH_POTION_META[kind]?.color ?? 0x2ee8ff;
  const g = new THREE.Group();
  const liquidMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 1.15,
    roughness: 0.14,
    metalness: 0.18,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe8f7ff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.25,
  });
  const corkMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.8 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xc9a354, roughness: 0.3, metalness: 0.8 });

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), liquidMat);
  bulb.position.y = 0.22;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), glassMat);
  shell.position.y = 0.22;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 10), glassMat);
  neck.position.y = 0.44;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 6, 14), rimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.48;
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.09, 10), corkMat);
  cork.position.y = 0.54;

  // Ground pickup halo ring (shown once landed!)
  const haloMat = new THREE.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.76, 28), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.04;
  halo.visible = false;

  const bottle = new THREE.Group();
  bottle.add(bulb, shell, neck, collar, cork);
  g.add(bottle, halo);
  g.userData.bottle = bottle;
  g.userData.halo = halo;
  g.userData.haloMat = haloMat;
  g.traverse((m) => (m.raycast = () => {}));
  return g;
}

// First-person held potion flask viewmodel while aiming Ultimate X!
export function buildAlchPotionViewmodel() {
  const g = new THREE.Group();
  g.name = 'AlchPotionViewmodel';
  const flask = buildPotionFlaskMesh('speed');
  flask.scale.setScalar(0.75);
  flask.position.set(0.02, -0.18, -0.02);
  g.add(flask);
  // Swirling mystery elixir core (cycles subtly between cyan / orange / gold while held!)
  const swirlMat = new THREE.MeshBasicMaterial({ color: 0x5effb0, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, 8, 22), swirlMat);
  swirl.position.set(0.02, -0.02, -0.02);
  swirl.rotation.x = Math.PI / 3;
  g.add(swirl);
  g.userData.swirl = swirl;
  g.userData.swirlMat = swirlMat;
  g.traverse((m) => {
    if (m.isMesh) {
      m.frustumCulled = false;
      m.castShadow = false;
    }
  });
  return g;
}

export function computePotionLobVelocity(start, target, g = POTION_GRAVITY) {
  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const dy = target.y - start.y;
  const horiz = Math.hypot(dx, dz);
  const flightTime = THREE.MathUtils.clamp(0.32 + horiz * 0.045, 0.30, 0.80);
  return {
    vx: dx / flightTime,
    vy: (dy + 0.5 * g * flightTime * flightTime) / flightTime,
    vz: dz / flightTime,
    flightTime,
  };
}

export function createAlchemistAgent(o) {
  const ray = new THREE.Raycaster();
  const vFwd = new THREE.Vector3();
  const vRight = new THREE.Vector3();

  // Shared materials for the razor-thin opaque green smog wall
  const smogCoreMat = new THREE.MeshStandardMaterial({
    color: 0x137a3e,
    emissive: 0x0e6b35,
    emissiveIntensity: 0.65,
    roughness: 0.92,
    metalness: 0.0,
  });
  const smogPuffMat = new THREE.MeshStandardMaterial({
    color: 0x24c762,
    emissive: 0x178c43,
    emissiveIntensity: 0.55,
    roughness: 0.88,
    metalness: 0.0,
  });
  const smogGlowMat = new THREE.MeshBasicMaterial({
    color: 0x5eff8d,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Volumetric camera fog sphere whenever the local player steps INSIDE an Alchemist green smoke wall!
  const cameraFogSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 10),
    new THREE.MeshBasicMaterial({
      color: 0x136e38,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
    }),
  );
  cameraFogSphere.renderOrder = 65;
  cameraFogSphere.raycast = () => {};
  cameraFogSphere.frustumCulled = false;
  cameraFogSphere.visible = false;
  o.scene.add(cameraFogSphere);

  // Ultimate X (10 m) & E Burst Potion (9 m, R=8 m) DinoDed-style parabolic aim preview!
  let ultAiming = false;
  let eAiming = false;
  const ultTarget = new THREE.Vector3();
  const aimGroup = new THREE.Group();
  aimGroup.visible = false;
  const ARC_PTS = 24;
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC_PTS * 3), 3));
  const arcLine = new THREE.Line(
    arcGeo,
    new THREE.LineBasicMaterial({ color: 0x4df59c, transparent: true, opacity: 0.92 }),
  );
  arcLine.frustumCulled = false;
  arcLine.raycast = () => {};
  aimGroup.add(arcLine);

  const ringGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.96, 32),
    new THREE.MeshBasicMaterial({ color: 0x4df59c, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  outerRing.rotation.x = -Math.PI / 2;
  const fillDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 28),
    new THREE.MeshBasicMaterial({ color: 0x4df59c, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  fillDisc.rotation.x = -Math.PI / 2;
  ringGroup.add(outerRing, fillDisc);
  ringGroup.traverse((m) => (m.raycast = () => {}));
  aimGroup.add(ringGroup);
  o.scene.add(aimGroup);

  const droplets = []; // { mesh, pos, prevPos, dir, traveled, team, local }
  const walls = [];    // { group, pts, y, team, local, building, buildElapsed, length, heading, lastCamYaw, life, cooldowns, puffs, segMeshes }
  const effects = [];  // { kind:'dmg'|'heal', targetKind, ref, perTick, ticksLeft, timer, interval, weaponName, dir, fromPos }
  const potions = [];  // { id, kind, team, local, mesh, pos, vel, landed, landAge, ttl }
  const ePotions = []; // Flying E instant burst/heal potions (9 m throw, 8 m radius, 200 dmg / +150 heal!)
  const splashRings = []; // Expanding potion landing splash VFX
  let potionSeq = 1;

  function spawnSplashRing(pos, color, maxRadius = ALCH_POTION_SPLASH_RADIUS) {
    const rMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.0, 36), rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.12, pos.z);
    ring.raycast = () => {};
    o.scene.add(ring);
    splashRings.push({ mesh: ring, mat: rMat, age: 0, dur: maxRadius > 5 ? 0.52 : 0.42, maxRadius });
  }

  // ── DoT / HoT TICK SCHEDULER (3 ticks over 5.0 s: at 0.0 s, 2.5 s, 5.0 s!) ──
  function applyOneTick(ef) {
    if (ef.targetKind === 'bot') {
      const b = ef.ref;
      if (!b?.alive) return false;
      const bPos = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 1.0, b.g.position.z);
      if (ef.kind === 'dmg') {
        o.damageBot?.(b, ef.perTick, false, ef.dir || new THREE.Vector3(0, 0, -1), ef.fromPos || bPos, {
          weaponName: ef.weaponName || 'ПОСОХ АЛХИМИКА',
          dot: true,
        });
        o.fx?.sparks?.(bPos, null, 'heal', 8, 2.4);
      } else {
        o.healBot?.(b, ef.perTick);
        o.fx?.sparks?.(bPos, null, 'heal', 10, 2.6);
      }
      return true;
    }
    if (ef.targetKind === 'local') {
      if (!o.playerAlive()) return false;
      if (ef.kind === 'dmg') {
        o.hurtLocal?.(ef.perTick, ef.weaponName === 'ЗЕЛЁНЫЙ СМОГ' ? 'alch_smoke' : 'alch_poison');
      } else {
        o.healLocal?.(ef.perTick);
      }
      return true;
    }
    if (ef.targetKind === 'remote') {
      const r = ef.ref;
      if (!r?.alive) return false;
      if (ef.kind === 'dmg') {
        o.damageRemote?.(r, ef.perTick, ef.weaponName || 'ПОСОХ АЛХИМИКА');
      } else {
        o.healRemote?.(r, ef.perTick);
      }
      return true;
    }
    return false;
  }

  function addTimedEffect({ kind, targetKind, ref = null, perTick, ticks = ALCH_DOT_TICKS, duration = ALCH_DOT_DURATION, weaponName = 'ПОСОХ АЛХИМИКА', dir = null, fromPos = null }) {
    const interval = ticks > 1 ? duration / (ticks - 1) : duration;
    const ef = {
      kind,
      targetKind,
      ref,
      perTick,
      ticksLeft: ticks,
      timer: 0,
      interval,
      weaponName,
      dir: dir ? dir.clone() : null,
      fromPos: fromPos ? fromPos.clone() : null,
    };
    const ok = applyOneTick(ef);
    ef.ticksLeft -= 1;
    if (ok && ef.ticksLeft > 0) {
      ef.timer = interval;
      effects.push(ef);
    }
  }

  // ── PRIMARY: ELONGATED GREEN DROPLET (56 m/s, enemy 3×45 dmg / 5 s, ally 3×25 HP / 5 s) ──
  function spawnDroplet(startPos, dir, team, local) {
    const mesh = buildDropletMesh();
    mesh.position.copy(startPos);
    mesh.quaternion.setFromUnitVectors(Z_AXIS, dir);
    o.scene.add(mesh);
    droplets.push({
      mesh,
      pos: startPos.clone(),
      prevPos: startPos.clone(),
      dir: dir.clone().normalize(),
      traveled: 0,
      team,
      local,
    });
  }

  function firePrimary() {
    if (!o.playerAlive()) return false;
    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const eye = o.camera.position;
    const start = eye.clone().addScaledVector(vFwd, 0.72).addScaledVector(vRight, 0.22);
    start.y -= 0.14;

    ray.set(eye, vFwd);
    ray.far = ALCH_DROP_MAX_DIST;
    const hits = (o.solids || []).length ? ray.intersectObjects(o.solids, true) : [];
    const aimPt = hits.length && hits[0].distance > 1.2 ? hits[0].point : eye.clone().addScaledVector(vFwd, 60);
    const dir = aimPt.clone().sub(start).normalize();
    const team = o.myTeam();

    spawnDroplet(start, dir, team, true);
    o.fx?.flash?.(start, 0x32f56b, 0.85, 0.1);
    o.sound?.('necroOrb', null, 0.72);
    if (o.isMp?.()) {
      o.send?.({ t: 'alchDrop', p: start.toArray(), d: dir.toArray() });
    }
    return true;
  }

  function receiveDroplet(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.d)) return;
    spawnDroplet(new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.d).normalize(), team, false);
  }

  // ── Q: RAZOR-THIN STEERABLE CURVED GREEN SMOKE WALL (16 m, 2.0 s unfurl, 4.0 s heal CD!) ──
  function appendWallSegment(wall, x0, z0, x1, z1) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.04) return;
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const yaw = Math.atan2(dx, dz);

    const segGroup = new THREE.Group();
    segGroup.position.set(mx, wall.y, mz);
    segGroup.rotation.y = yaw;

    // Razor-thin opaque green smog curtain (0.09 m thick!)
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(ALCH_WALL_THICKNESS, ALCH_WALL_HEIGHT, segLen + 0.08),
      smogCoreMat,
    );
    slab.position.y = ALCH_WALL_HEIGHT * 0.5;
    segGroup.add(slab);

    // Subtle flat wisps along top crest & glowing thin base line
    const puffCount = Math.max(1, Math.round(segLen * 1.3));
    for (let i = 0; i < puffCount; i++) {
      const f = puffCount > 1 ? i / (puffCount - 1) - 0.5 : 0;
      const pz = f * segLen;
      const topPuff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), smogPuffMat);
      topPuff.position.set(0, ALCH_WALL_HEIGHT - 0.06 + (i % 3) * 0.08, pz);
      topPuff.scale.set(0.24, 0.55, 1.15);
      segGroup.add(topPuff);
      wall.puffs.push({ mesh: topPuff, baseY: topPuff.position.y, phase: wall.puffs.length * 1.1 });
    }
    const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, segLen + 0.06), smogGlowMat);
    baseGlow.position.set(0, 0.09, 0);
    segGroup.add(baseGlow);

    segGroup.scale.y = 0.08;
    segGroup.traverse((m) => (m.raycast = () => {}));
    wall.group.add(segGroup);
    wall.segMeshes.push({ group: segGroup, grow: 0.08 });
  }

  function createWallFromPoints(pts, y, team, local) {
    const group = new THREE.Group();
    o.scene.add(group);
    const wall = {
      group,
      pts: pts.map((p) => ({ x: p.x, z: p.z })),
      y,
      team,
      local,
      building: false,
      buildElapsed: ALCH_WALL_BUILD_TIME,
      length: ALCH_WALL_LENGTH,
      heading: 0,
      lastCamYaw: 0,
      life: ALCH_WALL_STAY_TIME,
      cooldowns: new Map(),
      puffs: [],
      segMeshes: [],
      sentFinal: true,
    };
    for (let i = 1; i < wall.pts.length; i++) {
      appendWallSegment(wall, wall.pts[i - 1].x, wall.pts[i - 1].z, wall.pts[i].x, wall.pts[i].z);
    }
    walls.push(wall);
    return wall;
  }

  function castSmokeWall() {
    if (!o.playerAlive()) return false;
    o.camera.getWorldDirection(vFwd);
    const hFwd = new THREE.Vector3(vFwd.x, 0, vFwd.z);
    if (hFwd.lengthSq() < 1e-4) hFwd.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
    else hFwd.normalize();

    const startX = o.camera.position.x + hFwd.x * 1.4;
    const startZ = o.camera.position.z + hFwd.z * 1.4;
    const baseY = o.groundAt ? o.groundAt(startX, startZ, o.getJy()) : 0;
    const heading = Math.atan2(hFwd.x, hFwd.z);

    const group = new THREE.Group();
    o.scene.add(group);
    const wall = {
      group,
      pts: [{ x: startX, z: startZ }],
      y: baseY,
      team: o.myTeam(),
      local: true,
      building: true,
      buildElapsed: 0,
      length: 0,
      heading,
      lastCamYaw: o.camera.rotation.y,
      life: ALCH_WALL_STAY_TIME,
      cooldowns: new Map(),
      puffs: [],
      segMeshes: [],
      sentFinal: false,
    };
    walls.push(wall);
    o.sound?.('heal', null, 0.78);
    o.notify?.('АЛХИМИК · ТОНКАЯ СТЕНА СМОГА (ПОВОРАЧИВАЙТЕ МЫШЬ · 1.3 С)');
    return true;
  }

  function receiveSmokeWall(msg, team) {
    if (!msg || !Array.isArray(msg.pts) || msg.pts.length < 2) return;
    const pts = msg.pts.map(([x, z]) => ({ x, z }));
    createWallFromPoints(pts, Number.isFinite(msg.y) ? msg.y : 0, team, false);
  }

  function receiveEffect(msg) {
    if (!msg || !o.playerAlive()) return;
    const kind = msg.kind === 'heal' ? 'heal' : 'dmg';
    const perTick = THREE.MathUtils.clamp(Number(msg.perTick) || 25, 1, 100);
    const ticks = THREE.MathUtils.clamp(Math.round(Number(msg.ticks) || ALCH_DOT_TICKS), 1, 6);
    const duration = THREE.MathUtils.clamp(Number(msg.dur) || ALCH_DOT_DURATION, 0.5, 10);
    addTimedEffect({ kind, targetKind: 'local', perTick, ticks, duration, weaponName: msg.weapon || 'ПОСОХ АЛХИМИКА' });
  }

  // ── ULTIMATE X (10 M) & E BURST POTION (9 M, R=8 M): PARABOLIC AIM & THROW ──
  function computePotionAimPoint(maxRange = ALCH_POTION_MAX_RANGE) {
    o.camera.getWorldDirection(vFwd);
    const eye = o.camera.position;
    ray.set(eye, vFwd);
    ray.far = maxRange;
    const solids = o.solids || [];
    const hits = solids.length ? ray.intersectObjects(solids, true) : [];
    let pt = null;
    if (hits.length) {
      const h = hits[0];
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
      if (n.y > 0.45) {
        pt = h.point.clone();
      } else {
        pt = h.point.clone().addScaledVector(n, 0.55);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 0.5) : 0;
      }
    } else if (vFwd.y < -0.04) {
      const tFloor = (0 - eye.y) / vFwd.y;
      if (tFloor > 0.4 && tFloor <= maxRange) {
        pt = eye.clone().addScaledVector(vFwd, tFloor);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, 0.5) : 0;
      }
    }
    if (!pt) {
      const hDir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
      if (hDir.lengthSq() < 0.001) hDir.set(0, 0, -1);
      else hDir.normalize();
      const pitchClamp = THREE.MathUtils.clamp(vFwd.y, -0.7, 0.6);
      const range = THREE.MathUtils.clamp(5.5 + pitchClamp * 7.5, 1.2, maxRange);
      pt = new THREE.Vector3(eye.x + hDir.x * range, 0, eye.z + hDir.z * range);
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, o.getJy() + 1.0) : 0;
    }
    const hdx = pt.x - eye.x;
    const hdz = pt.z - eye.z;
    const hd = Math.hypot(hdx, hdz);
    if (hd > maxRange) {
      const s = maxRange / hd;
      pt.x = eye.x + hdx * s;
      pt.z = eye.z + hdz * s;
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 1.0) : 0;
    }
    return pt;
  }

  function updateUltAimPreview() {
    if (!ultAiming && !eAiming) {
      aimGroup.visible = false;
      return;
    }
    const isE = eAiming;
    const maxRange = isE ? ALCH_E_POTION_MAX_RANGE : ALCH_POTION_MAX_RANGE;
    const target = computePotionAimPoint(maxRange);
    ultTarget.copy(target);
    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.55).addScaledVector(vRight, 0.20);
    start.y -= 0.16;
    const { vx, vy, vz, flightTime } = computePotionLobVelocity(start, target);
    const arr = arcGeo.attributes.position.array;
    for (let i = 0; i < ARC_PTS; i++) {
      const t = (i / (ARC_PTS - 1)) * flightTime;
      arr[i * 3] = start.x + vx * t;
      arr[i * 3 + 1] = Math.max(0.08, start.y + vy * t - 0.5 * POTION_GRAVITY * t * t);
      arr[i * 3 + 2] = start.z + vz * t;
    }
    arcGeo.attributes.position.needsUpdate = true;
    ringGroup.position.set(target.x, target.y + 0.06, target.z);
    // For E potion show exact 8.0 m splash radius; for X potion show 1.0 m landing ring!
    ringGroup.scale.setScalar(isE ? ALCH_E_POTION_RADIUS / 0.96 : 1.0);
    const colHex = isE ? 0x38ff8c : 0x4df59c;
    outerRing.material.color.setHex(colHex);
    fillDisc.material.color.setHex(colHex);
    fillDisc.material.opacity = isE ? 0.14 : 0.22;
    aimGroup.visible = true;
  }

  function startUltAim() {
    if (!o.playerAlive()) return false;
    eAiming = false;
    ultAiming = true;
    updateUltAimPreview();
    return true;
  }

  function cancelUltAim() {
    ultAiming = false;
    if (!eAiming) aimGroup.visible = false;
  }

  function startEAim() {
    if (!o.playerAlive()) return false;
    ultAiming = false;
    eAiming = true;
    updateUltAimPreview();
    return true;
  }

  function cancelEAim() {
    eAiming = false;
    if (!ultAiming) aimGroup.visible = false;
  }

  function spawnEPotion(startPos, vel, team, local = false) {
    const mesh = buildPotionFlaskMesh('iron');
    // Emerald-gold luminous burst flask tint
    mesh.traverse((c) => {
      if (c.isMesh && c.material?.emissive && c.material.emissiveIntensity > 0.5) {
        c.material = c.material.clone();
        c.material.color.setHex(0x38ff8c);
        c.material.emissive.setHex(0x22e074);
      }
    });
    mesh.position.copy(startPos);
    o.scene.add(mesh);
    ePotions.push({ team, local, mesh, pos: startPos.clone(), vel: vel.clone() });
  }

  function releaseEAim() {
    if (!eAiming) return null;
    updateUltAimPreview();
    eAiming = false;
    aimGroup.visible = false;

    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.55).addScaledVector(vRight, 0.20);
    start.y -= 0.16;
    const { vx, vy, vz } = computePotionLobVelocity(start, ultTarget);
    const team = o.myTeam();

    spawnEPotion(start, new THREE.Vector3(vx, vy, vz), team, true);
    o.sound?.('knife', null, 0.78);
    if (o.isMp?.()) {
      o.send?.({ t: 'alchEPotionThrow', p: start.toArray(), v: [vx, vy, vz] });
    }
    o.notify?.('АЛХИМИК · ВЗРЫВНОЕ ЗЕЛЬЕ (R=8 М · 200 УР. / +150 HP)!');
    return { target: ultTarget.clone() };
  }

  function receiveEPotionThrow(msg, team) {
    if (!msg || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    spawnEPotion(new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team, false);
  }

  function detonateEPotion(ep) {
    const origin = ep.pos.clone().add(new THREE.Vector3(0, 0.35, 0));
    spawnSplashRing(ep.pos, 0x38ff8c, ALCH_E_POTION_RADIUS);
    spawnSplashRing(ep.pos, 0xffe066, ALCH_E_POTION_RADIUS * 0.65);
    o.fx?.flash?.(origin, 0x38ff8c, 3.6, 0.35);
    o.fx?.sparks?.(origin, null, 'heal', 26, 6.2);
    o.sound?.('molotovBreak', origin, 0.95);

    const myTeamNow = o.myTeam();
    // 1. Heal local player (+150 HP) if Alchemist himself OR teammate is within 8.0 m!
    if (o.playerAlive() && ep.team === myTeamNow) {
      const pPos = new THREE.Vector3(o.camera.position.x, o.getJy() + 0.9, o.camera.position.z);
      if (pPos.distanceTo(origin) <= ALCH_E_POTION_RADIUS) {
        o.healLocal?.(ALCH_E_POTION_HEAL);
      }
    }

    // 2. Authoritative damage & allied bot/remote healing (owner applies damage/heals!)
    if (ep.local) {
      for (const b of o.bots || []) {
        if (!b?.alive) continue;
        const bCenter = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 0.9, b.g.position.z);
        if (bCenter.distanceTo(origin) > ALCH_E_POTION_RADIUS) continue;
        if (b.team === ep.team) {
          o.healBot?.(b, ALCH_E_POTION_HEAL);
          o.fx?.sparks?.(bCenter, null, 'heal', 14, 3.4);
        } else {
          const dir = bCenter.clone().sub(origin).normalize();
          o.damageBot?.(b, ALCH_E_POTION_DMG, false, dir, origin, { weaponName: 'ВЗРЫВНОЕ ЗЕЛЬЕ' });
        }
      }
      for (const r of o.remotes?.() || []) {
        if (!r?.alive || !r.g) continue;
        const rCenter = new THREE.Vector3(r.g.position.x, r.g.position.y + 0.9, r.g.position.z);
        if (rCenter.distanceTo(origin) > ALCH_E_POTION_RADIUS) continue;
        if (r.team === ep.team) {
          o.healRemote?.(r, ALCH_E_POTION_HEAL);
        } else if (!r.invulnerable) {
          o.damageRemote?.(r, ALCH_E_POTION_DMG, 'ВЗРЫВНОЕ ЗЕЛЬЕ', false);
        }
      }
      for (const gen of o.generators || []) {
        if (!gen || gen.health <= 0 || !gen.g) continue;
        if (gen.enemy !== (ep.team === 'blue')) continue;
        const gPos = new THREE.Vector3();
        gen.g.getWorldPosition(gPos);
        if (gPos.distanceTo(origin) <= ALCH_E_POTION_RADIUS + 0.6) {
          o.damageGenerator?.(gen, ALCH_E_POTION_DMG);
        }
      }
      o.damageSdBoxesInRadius?.(origin, ALCH_E_POTION_RADIUS, ALCH_E_POTION_DMG);
    }
  }

  function spawnPotion(id, kind, startPos, vel, team, local = false) {
    const validKind = ALCH_POTION_TYPES.includes(kind) ? kind : 'speed';
    const mesh = buildPotionFlaskMesh(validKind);
    mesh.position.copy(startPos);
    o.scene.add(mesh);
    potions.push({
      id,
      kind: validKind,
      team,
      local,
      mesh,
      pos: startPos.clone(),
      vel: vel.clone(),
      landed: false,
      landAge: 0,
      ttl: ALCH_POTION_GROUND_TTL,
    });
  }

  function releaseUltAim(forcedKind = null) {
    if (!ultAiming) return null;
    updateUltAimPreview();
    ultAiming = false;
    aimGroup.visible = false;

    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, UP).normalize();
    const start = o.camera.position.clone().addScaledVector(vFwd, 0.55).addScaledVector(vRight, 0.20);
    start.y -= 0.16;
    const { vx, vy, vz } = computePotionLobVelocity(start, ultTarget);
    // Strict equal 1/3 probability for each of the 3 potions!
    const kind = forcedKind && ALCH_POTION_TYPES.includes(forcedKind)
      ? forcedKind
      : ALCH_POTION_TYPES[Math.floor(Math.random() * ALCH_POTION_TYPES.length)];
    const id = `${o.myId?.() || 'loc'}:${potionSeq++}`;
    const team = o.myTeam();

    spawnPotion(id, kind, start, new THREE.Vector3(vx, vy, vz), team, true);
    o.sound?.('knife', null, 0.72);
    if (o.isMp?.()) {
      o.send?.({ t: 'alchPotionThrow', id, kind, p: start.toArray(), v: [vx, vy, vz] });
    }
    const meta = ALCH_POTION_META[kind];
    o.notify?.(`АЛХИМИК · БРОШЕНО ${meta.name} (${meta.desc} · 23 С)!`);
    return { id, kind, target: ultTarget.clone() };
  }

  function receivePotionThrow(msg, team) {
    if (!msg || typeof msg.id !== 'string' || !Array.isArray(msg.p) || !Array.isArray(msg.v)) return;
    if (potions.some((pt) => pt.id === msg.id)) return;
    spawnPotion(msg.id, msg.kind, new THREE.Vector3(...msg.p), new THREE.Vector3(...msg.v), team, false);
  }

  function receivePotionPick(msg) {
    if (!msg || typeof msg.id !== 'string') return;
    const idx = potions.findIndex((pt) => pt.id === msg.id);
    if (idx >= 0) {
      o.scene.remove(potions[idx].mesh);
      potions.splice(idx, 1);
    }
  }

  // ── VISION OBSCURATION (100% opaque razor-thin green smog) ──
  function obscure(from, to) {
    if (!walls.length || !from || !to) return false;
    const minY = Math.min(from.y, to.y);
    for (const w of walls) {
      if (w.pts.length < 2) continue;
      if (minY > w.y + ALCH_WALL_HEIGHT) continue;
      for (let i = 1; i < w.pts.length; i++) {
        const a = w.pts[i - 1];
        const b = w.pts[i];
        if (segsIntersect2D(from.x, from.z, to.x, to.z, a.x, a.z, b.x, b.z)) return true;
        if (
          pointSegDistSq2D(from.x, from.z, a.x, a.z, b.x, b.z) < ALCH_WALL_HALF_THICK * ALCH_WALL_HALF_THICK ||
          pointSegDistSq2D(to.x, to.z, a.x, a.z, b.x, b.z) < ALCH_WALL_HALF_THICK * ALCH_WALL_HALF_THICK
        ) {
          if (from.distanceToSquared(to) > 1.4 * 1.4) return true;
        }
      }
    }
    return false;
  }

  function isPointInWall(w, px, py, pz) {
    if (w.pts.length < 2) return false;
    if (py < w.y - 0.5 || py > w.y + ALCH_WALL_HEIGHT + 0.3) return false;
    const r2 = ALCH_WALL_HALF_THICK * ALCH_WALL_HALF_THICK;
    for (let i = 1; i < w.pts.length; i++) {
      const a = w.pts[i - 1];
      const b = w.pts[i];
      if (pointSegDistSq2D(px, pz, a.x, a.z, b.x, b.z) <= r2) return true;
    }
    return false;
  }

  function tryTriggerWallPass(w, key, isAlly, targetKind, ref) {
    const cd = w.cooldowns.get(key) || 0;
    if (cd > 0) return;
    // Exact 4.0 s cooldown between wall heals; 5.0 s for enemy poison!
    w.cooldowns.set(key, isAlly ? ALCH_WALL_HEAL_COOLDOWN : ALCH_DOT_DURATION);
    if (isAlly) {
      addTimedEffect({
        kind: 'heal',
        targetKind,
        ref,
        perTick: ALCH_WALL_ALLY_TICK_HEAL,
        ticks: ALCH_DOT_TICKS,
        duration: ALCH_DOT_DURATION,
        weaponName: 'ЗЕЛЁНЫЙ СМОГ',
      });
    } else {
      addTimedEffect({
        kind: 'dmg',
        targetKind,
        ref,
        perTick: ALCH_WALL_ENEMY_TICK_DMG,
        ticks: ALCH_DOT_TICKS,
        duration: ALCH_DOT_DURATION,
        weaponName: 'ЗЕЛЁНЫЙ СМОГ',
      });
    }
  }

  // ── PER-FRAME UPDATE ──
  function update(dt) {
    if (ultAiming || eAiming) updateUltAimPreview();

    // 1. Update flying elongated green droplets
    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.prevPos.copy(d.pos);
      const step = ALCH_DROP_SPEED * dt;
      d.pos.addScaledVector(d.dir, step);
      d.traveled += step;
      d.mesh.position.copy(d.pos);

      let expired = d.traveled >= ALCH_DROP_MAX_DIST;
      let wallDist = Infinity;
      let wallSdBox = null;
      let wallPt = null;
      const solids = o.solids || [];
      if (!expired && solids.length) {
        ray.set(d.prevPos, d.dir);
        ray.far = step + 0.05;
        const hits = ray.intersectObjects(solids, true);
        if (hits.length) {
          wallDist = hits[0].distance;
          wallPt = hits[0].point;
          if (hits[0].object?.userData?.sdBox) wallSdBox = hits[0].object.userData.sdBox;
        }
      }

      if (d.local && !expired) {
        let hitTarget = null;
        let bestDist = wallDist;

        for (const b of o.bots || []) {
          if (!b?.alive) continue;
          const isAlly = b.team === d.team;
          const baseY = b.g.position.y + (b.jumpY || 0);
          if (!isAlly) {
            // Check enemy HEAD sphere first for +70 instant headshot bonus (matches Necromancer staff head geometry!)
            const bHead = new THREE.Vector3(b.g.position.x, baseY + 1.55, b.g.position.z);
            const toH = bHead.clone().sub(d.prevPos);
            const projH = THREE.MathUtils.clamp(toH.dot(d.dir), 0, step);
            const closestH = d.prevPos.clone().addScaledVector(d.dir, projH);
            if (closestH.distanceTo(bHead) <= 0.46 && projH < bestDist) {
              bestDist = projH;
              hitTarget = { kind: 'bot', ref: b, point: closestH, isAlly: false, head: true };
            }
          }
          const bCenter = new THREE.Vector3(b.g.position.x, baseY + 0.94, b.g.position.z);
          const toB = bCenter.clone().sub(d.prevPos);
          const proj = THREE.MathUtils.clamp(toB.dot(d.dir), 0, step);
          const closest = d.prevPos.clone().addScaledVector(d.dir, proj);
          const hitR = isAlly ? 0.78 : 0.62;
          if (closest.distanceTo(bCenter) <= hitR && proj < bestDist) {
            bestDist = proj;
            hitTarget = { kind: 'bot', ref: b, point: closest, isAlly, head: false };
          }
        }
        for (const r of o.remotes?.() || []) {
          if (!r?.alive || !r.g) continue;
          const isAlly = r.team === d.team;
          if (!isAlly && r.invulnerable) continue;
          if (!isAlly) {
            const rHead = r.eye ? r.eye.clone() : new THREE.Vector3(r.g.position.x, r.g.position.y + 1.55, r.g.position.z);
            const toH = rHead.clone().sub(d.prevPos);
            const projH = THREE.MathUtils.clamp(toH.dot(d.dir), 0, step);
            const closestH = d.prevPos.clone().addScaledVector(d.dir, projH);
            if (closestH.distanceTo(rHead) <= 0.46 && projH < bestDist) {
              bestDist = projH;
              hitTarget = { kind: 'remote', ref: r, point: closestH, isAlly: false, head: true };
            }
          }
          const rCenter = new THREE.Vector3(r.g.position.x, r.g.position.y + 0.94, r.g.position.z);
          const toR = rCenter.clone().sub(d.prevPos);
          const proj = THREE.MathUtils.clamp(toR.dot(d.dir), 0, step);
          const closest = d.prevPos.clone().addScaledVector(d.dir, proj);
          const hitR = isAlly ? 0.82 : 0.64;
          if (closest.distanceTo(rCenter) <= hitR && proj < bestDist) {
            bestDist = proj;
            hitTarget = { kind: 'remote', ref: r, point: closest, isAlly, head: false };
          }
        }
        if (!hitTarget) {
          for (const gen of o.generators || []) {
            if (!gen || gen.health <= 0 || !gen.g) continue;
            if (gen.enemy !== (d.team === 'blue')) continue;
            const gPos = new THREE.Vector3();
            gen.g.getWorldPosition(gPos);
            gPos.y += 1.0;
            const toG = gPos.clone().sub(d.prevPos);
            const proj = THREE.MathUtils.clamp(toG.dot(d.dir), 0, step);
            const closest = d.prevPos.clone().addScaledVector(d.dir, proj);
            if (closest.distanceTo(gPos) <= 1.05 && proj < bestDist) {
              bestDist = proj;
              hitTarget = { kind: 'gen', ref: gen, point: closest, isAlly: false, head: false };
            }
          }
        }

        if (hitTarget) {
          expired = true;
          o.fx?.flash?.(hitTarget.point, hitTarget.head ? 0xffe44d : hitTarget.isAlly ? 0x6bff92 : 0x22e868, hitTarget.head ? 1.5 : 1.15, 0.16);
          o.fx?.sparks?.(hitTarget.point, null, 'heal', hitTarget.head ? 16 : 12, 3.2);
          if (hitTarget.kind === 'bot') {
            if (!hitTarget.isAlly && hitTarget.head) {
              // Extra +70 headshot bonus damage on top of the 3x45 poison ticks!
              o.damageBot?.(hitTarget.ref, ALCH_HEADSHOT_BONUS_DMG, true, d.dir, d.prevPos, {
                weaponName: 'ПОСОХ АЛХИМИКА',
              });
            }
            if (hitTarget.ref.alive) {
              addTimedEffect({
                kind: hitTarget.isAlly ? 'heal' : 'dmg',
                targetKind: 'bot',
                ref: hitTarget.ref,
                perTick: hitTarget.isAlly ? ALCH_ALLY_TICK_HEAL : ALCH_ENEMY_TICK_DMG,
                ticks: ALCH_DOT_TICKS,
                duration: ALCH_DOT_DURATION,
                weaponName: 'ПОСОХ АЛХИМИКА',
                dir: d.dir,
                fromPos: d.prevPos,
              });
            }
            o.sound?.(hitTarget.isAlly ? 'heal' : 'hit', null, hitTarget.head ? 0.85 : 0.55);
          } else if (hitTarget.kind === 'remote') {
            if (!hitTarget.isAlly && hitTarget.head) {
              o.damageRemote?.(hitTarget.ref, ALCH_HEADSHOT_BONUS_DMG, 'ПОСОХ АЛХИМИКА', true);
            }
            if (o.isMp?.()) {
              o.send?.({
                t: 'alchEffect',
                to: hitTarget.ref.id,
                kind: hitTarget.isAlly ? 'heal' : 'dmg',
                perTick: hitTarget.isAlly ? ALCH_ALLY_TICK_HEAL : ALCH_ENEMY_TICK_DMG,
                ticks: ALCH_DOT_TICKS,
                dur: ALCH_DOT_DURATION,
                weapon: 'ПОСОХ АЛХИМИКА',
              });
            }
            o.sound?.(hitTarget.isAlly ? 'heal' : 'hit', null, hitTarget.head ? 0.85 : 0.55);
          } else if (hitTarget.kind === 'gen') {
            o.damageGenerator?.(hitTarget.ref, ALCH_ENEMY_TICK_DMG * ALCH_DOT_TICKS);
            o.sound?.('hit', null, 0.55);
          }
        }
      }

      if (!expired && wallDist < Infinity) {
        if (d.local && wallSdBox) {
          o.damageSdBox?.(wallSdBox, ALCH_ENEMY_TICK_DMG * ALCH_DOT_TICKS);
          o.sound?.('hitmark');
          if (wallPt) o.fx?.flash?.(wallPt, 0x22e868, 1.15, 0.16);
        }
        expired = true;
        const hitP = d.prevPos.clone().addScaledVector(d.dir, wallDist);
        o.fx?.flash?.(hitP, 0x26f26b, 0.75, 0.12);
      }

      if (expired) {
        o.scene.remove(d.mesh);
        droplets.splice(i, 1);
      }
    }

    // 2. Update razor-thin curved green smoke walls
    let playerInsideAnyWall = false;
    const nowSec = performance.now() * 0.001;
    const myTeam = o.myTeam();

    for (let i = walls.length - 1; i >= 0; i--) {
      const w = walls[i];
      for (const [k, rem] of w.cooldowns.entries()) {
        if (rem - dt <= 0) w.cooldowns.delete(k);
        else w.cooldowns.set(k, rem - dt);
      }

      if (w.building) {
        w.buildElapsed += dt;
        if (w.local && o.playerAlive()) {
          const curYaw = o.camera.rotation.y;
          const dYaw = wrapAngle(curYaw - w.lastCamYaw);
          w.lastCamYaw = curYaw;
          const clampedTurn = THREE.MathUtils.clamp(dYaw * 1.45, -3.2 * dt, 3.2 * dt);
          w.heading += clampedTurn;
        }
        const targetLen = Math.min(ALCH_WALL_LENGTH, (w.buildElapsed / ALCH_WALL_BUILD_TIME) * ALCH_WALL_LENGTH);
        const stepSize = 0.5;
        while (w.length + 0.01 < targetLen) {
          const ds = Math.min(stepSize, targetLen - w.length);
          const last = w.pts[w.pts.length - 1];
          const nx = last.x + Math.sin(w.heading) * ds;
          const nz = last.z + Math.cos(w.heading) * ds;
          w.pts.push({ x: nx, z: nz });
          appendWallSegment(w, last.x, last.z, nx, nz);
          w.length += ds;
        }
        if (w.buildElapsed >= ALCH_WALL_BUILD_TIME || w.length >= ALCH_WALL_LENGTH - 0.01) {
          w.building = false;
          if (w.local && !w.sentFinal && o.isMp?.()) {
            w.sentFinal = true;
            o.send?.({
              t: 'alchWall',
              pts: w.pts.map((p) => [Number(p.x.toFixed(2)), Number(p.z.toFixed(2))]),
              y: Number(w.y.toFixed(2)),
            });
          }
        }
      } else {
        w.life -= dt;
      }

      for (const sm of w.segMeshes) {
        if (sm.grow < 1) {
          sm.grow = Math.min(1, sm.grow + dt * 4.2);
          sm.group.scale.y = sm.grow;
        }
      }
      for (const pf of w.puffs) {
        pf.mesh.position.y = pf.baseY + Math.sin(nowSec * 2.4 + pf.phase) * 0.10;
      }

      if (o.playerAlive()) {
        const px = o.camera.position.x;
        const py = o.getJy() + 1.0;
        const pz = o.camera.position.z;
        if (isPointInWall(w, px, py, pz)) {
          playerInsideAnyWall = true;
          tryTriggerWallPass(w, 'local', w.team === myTeam, 'local', null);
        }
      }

      if (!o.isGuest?.()) {
        for (const b of o.bots || []) {
          if (!b?.alive) continue;
          const by = b.g.position.y + (b.jumpY || 0) + 1.0;
          if (isPointInWall(w, b.g.position.x, by, b.g.position.z)) {
            const bKey = `bot:${b.index ?? b.id ?? ''}`;
            tryTriggerWallPass(w, bKey, b.team === w.team, 'bot', b);
          }
        }
      }

      if (!w.building && w.life <= 0) {
        o.scene.remove(w.group);
        walls.splice(i, 1);
      }
    }

    if (playerInsideAnyWall && o.playerAlive()) {
      cameraFogSphere.visible = true;
      cameraFogSphere.position.copy(o.camera.position);
      cameraFogSphere.material.opacity = THREE.MathUtils.damp(cameraFogSphere.material.opacity, 0.94, 14, dt);
    } else if (cameraFogSphere.visible) {
      cameraFogSphere.position.copy(o.camera.position);
      cameraFogSphere.material.opacity = THREE.MathUtils.damp(cameraFogSphere.material.opacity, 0, 14, dt);
      if (cameraFogSphere.material.opacity < 0.02) {
        cameraFogSphere.visible = false;
        cameraFogSphere.material.opacity = 0;
      }
    }

    // 3. Update thrown & ground ultimate potions (self OR allied pickup -> 23 s buff!)
    const rPick2 = ALCH_POTION_PICKUP_RADIUS * ALCH_POTION_PICKUP_RADIUS;
    for (let i = potions.length - 1; i >= 0; i--) {
      const pt = potions[i];
      if (!pt.landed) {
        const prev = pt.pos.clone();
        pt.vel.y -= POTION_GRAVITY * dt;
        pt.pos.addScaledVector(pt.vel, dt);
        const bottle = pt.mesh.userData.bottle;
        if (bottle) bottle.rotation.x += dt * 7.5;

        const solids = o.solids || [];
        const stepVec = pt.pos.clone().sub(prev);
        const stepLen = stepVec.length();
        let landedHere = false;
        if (stepLen > 0.001 && solids.length) {
          ray.set(prev, stepVec.clone().divideScalar(stepLen));
          ray.far = stepLen + 0.12;
          const hits = ray.intersectObjects(solids, true);
          if (hits.length) {
            const h = hits[0];
            const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
            if (n.y > 0.45) {
              pt.pos.copy(h.point);
              landedHere = true;
            } else {
              // Bounce softly off vertical walls and settle cleanly on ground
              pt.pos.copy(h.point).addScaledVector(n, 0.25);
              pt.vel.x *= -0.25;
              pt.vel.z *= -0.25;
            }
          }
        }
        const floorY = o.groundAt ? o.groundAt(pt.pos.x, pt.pos.z, pt.pos.y + 0.3) : 0;
        if (!landedHere && pt.pos.y <= floorY) {
          pt.pos.y = floorY;
          landedHere = true;
        }
        pt.mesh.position.copy(pt.pos);
        if (landedHere) {
          pt.landed = true;
          pt.landAge = 0;
          pt.vel.set(0, 0, 0);
          if (bottle) bottle.rotation.set(0, 0, 0);
          if (pt.mesh.userData.halo) pt.mesh.userData.halo.visible = true;
          const pCol = ALCH_POTION_META[pt.kind].color;
          spawnSplashRing(pt.pos, pCol);
          o.fx?.flash?.(pt.pos.clone().add(new THREE.Vector3(0, 0.35, 0)), pCol, 2.0, 0.24);
          o.sound?.('explosion', pt.pos, 0.48);

          // Deal 70 splash damage to all enemies within 4.0 m radius of the potion landing spot!
          if (pt.local) {
            const origin = pt.pos.clone().add(new THREE.Vector3(0, 0.4, 0));
            for (const b of o.bots || []) {
              if (!b?.alive || b.team === pt.team) continue;
              const bCenter = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 0.9, b.g.position.z);
              if (bCenter.distanceTo(origin) <= ALCH_POTION_SPLASH_RADIUS) {
                const dir = bCenter.clone().sub(origin).normalize();
                o.damageBot?.(b, ALCH_POTION_SPLASH_DMG, false, dir, origin, { weaponName: 'ЗЕЛЬЕ АЛХИМИКА' });
              }
            }
            for (const r of o.remotes?.() || []) {
              if (!r?.alive || r.invulnerable || r.team === pt.team || !r.g) continue;
              const rCenter = new THREE.Vector3(r.g.position.x, r.g.position.y + 0.9, r.g.position.z);
              if (rCenter.distanceTo(origin) <= ALCH_POTION_SPLASH_RADIUS) {
                o.damageRemote?.(r, ALCH_POTION_SPLASH_DMG, 'ЗЕЛЬЕ АЛХИМИКА', false);
              }
            }
            for (const gen of o.generators || []) {
              if (!gen || gen.health <= 0 || !gen.g) continue;
              if (gen.enemy !== (pt.team === 'blue')) continue;
              const gPos = new THREE.Vector3();
              gen.g.getWorldPosition(gPos);
              if (gPos.distanceTo(origin) <= ALCH_POTION_SPLASH_RADIUS + 0.6) {
                o.damageGenerator?.(gen, ALCH_POTION_SPLASH_DMG);
              }
            }
            o.damageSdBoxesInRadius?.(origin, ALCH_POTION_SPLASH_RADIUS, ALCH_POTION_SPLASH_DMG);
          }
        }
        continue;
      }

      pt.landAge += dt;
      pt.ttl -= dt;
      const bottle = pt.mesh.userData.bottle;
      if (bottle) {
        bottle.position.y = Math.sin(nowSec * 3.8 + i) * 0.08;
        bottle.rotation.y += dt * 1.9;
      }
      if (pt.mesh.userData.halo) {
        const s = 0.92 + Math.sin(nowSec * 5 + i) * 0.1;
        pt.mesh.userData.halo.scale.setScalar(s);
      }

      let picked = false;
      if (pt.landAge >= 0.10) {
        // 1. Check local player pickup (Alchemist himself OR allied teammate!)
        if (o.playerAlive() && pt.team === myTeam) {
          const dx = o.camera.position.x - pt.pos.x;
          const dz = o.camera.position.z - pt.pos.z;
          const dy = Math.abs(o.getJy() - pt.pos.y);
          if (dx * dx + dz * dz <= rPick2 && dy <= 2.2) {
            picked = true;
            o.onDrinkPotion?.(pt.kind, ALCH_POTION_DURATION);
            o.fx?.flash?.(pt.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), ALCH_POTION_META[pt.kind].color, 1.9, 0.25);
            if (o.isMp?.()) o.send?.({ t: 'alchPotionPick', id: pt.id });
          }
        }
        // 2. Check allied bot pickup (on solo/host)
        if (!picked && !o.isGuest?.()) {
          for (const b of o.bots || []) {
            if (!b?.alive || b.team !== pt.team) continue;
            const dx = b.g.position.x - pt.pos.x;
            const dz = b.g.position.z - pt.pos.z;
            const dy = Math.abs((b.g.position.y + (b.jumpY || 0)) - pt.pos.y);
            if (dx * dx + dz * dz <= rPick2 && dy <= 2.2) {
              picked = true;
              o.onBotDrinkPotion?.(b, pt.kind, ALCH_POTION_DURATION);
              o.fx?.flash?.(pt.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), ALCH_POTION_META[pt.kind].color, 1.9, 0.25);
              if (o.isMp?.()) o.send?.({ t: 'alchPotionPick', id: pt.id });
              break;
            }
          }
        }
      }

      if (picked || pt.ttl <= 0) {
        o.scene.remove(pt.mesh);
        potions.splice(i, 1);
      }
    }

    // 3b. Update flying E instant burst/heal potions (max 9 m throw, R = 8 m, 200 dmg / +150 heal!)
    for (let i = ePotions.length - 1; i >= 0; i--) {
      const ep = ePotions[i];
      const prev = ep.pos.clone();
      ep.vel.y -= POTION_GRAVITY * dt;
      ep.pos.addScaledVector(ep.vel, dt);
      const bottle = ep.mesh.userData.bottle;
      if (bottle) bottle.rotation.x += dt * 9.0;

      const solids = o.solids || [];
      const stepVec = ep.pos.clone().sub(prev);
      const stepLen = stepVec.length();
      let landedHere = false;
      if (stepLen > 0.001 && solids.length) {
        ray.set(prev, stepVec.clone().divideScalar(stepLen));
        ray.far = stepLen + 0.12;
        const hits = ray.intersectObjects(solids, true);
        if (hits.length) {
          const h = hits[0];
          const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP;
          if (n.y > 0.45) {
            ep.pos.copy(h.point);
            landedHere = true;
          } else {
            ep.pos.copy(h.point).addScaledVector(n, 0.22);
            ep.vel.x *= -0.25;
            ep.vel.z *= -0.25;
          }
        }
      }
      const floorY = o.groundAt ? o.groundAt(ep.pos.x, ep.pos.z, ep.pos.y + 0.3) : 0;
      if (!landedHere && ep.pos.y <= floorY) {
        ep.pos.y = floorY;
        landedHere = true;
      }
      ep.mesh.position.copy(ep.pos);
      if (landedHere) {
        detonateEPotion(ep);
        o.scene.remove(ep.mesh);
        ePotions.splice(i, 1);
      }
    }

    // 4. Update expanding potion landing splash rings
    for (let i = splashRings.length - 1; i >= 0; i--) {
      const sr = splashRings[i];
      sr.age += dt;
      const u = sr.age / sr.dur;
      if (u >= 1) {
        o.scene.remove(sr.mesh);
        splashRings.splice(i, 1);
        continue;
      }
      const ease = 1 - (1 - u) * (1 - u);
      sr.mesh.scale.setScalar(0.35 + ease * (sr.maxRadius || ALCH_POTION_SPLASH_RADIUS));
      sr.mat.opacity = 0.88 * (1 - u);
    }

    // 5. Process active DoT / HoT tick timers
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      ef.timer -= dt;
      if (ef.timer <= 0) {
        const ok = applyOneTick(ef);
        ef.ticksLeft -= 1;
        if (!ok || ef.ticksLeft <= 0) {
          effects.splice(i, 1);
        } else {
          ef.timer += ef.interval;
        }
      }
    }
  }

  function onOwnerDied() {
    cancelUltAim();
    cancelEAim();
    for (const w of walls) {
      if (w.local && w.building) {
        w.building = false;
        if (!w.sentFinal && o.isMp?.() && w.pts.length >= 2) {
          w.sentFinal = true;
          o.send?.({
            t: 'alchWall',
            pts: w.pts.map((p) => [Number(p.x.toFixed(2)), Number(p.z.toFixed(2))]),
            y: Number(w.y.toFixed(2)),
          });
        }
      }
    }
  }

  function reset() {
    cancelUltAim();
    cancelEAim();
    for (const d of droplets) o.scene.remove(d.mesh);
    droplets.length = 0;
    for (const w of walls) o.scene.remove(w.group);
    walls.length = 0;
    for (const pt of potions) o.scene.remove(pt.mesh);
    potions.length = 0;
    for (const ep of ePotions) o.scene.remove(ep.mesh);
    ePotions.length = 0;
    for (const sr of splashRings) o.scene.remove(sr.mesh);
    splashRings.length = 0;
    effects.length = 0;
    cameraFogSphere.visible = false;
    cameraFogSphere.material.opacity = 0;
  }

  return {
    firePrimary,
    receiveDroplet,
    castSmokeWall,
    receiveSmokeWall,
    receiveEffect,
    startUltAim,
    cancelUltAim,
    releaseUltAim,
    isUltAiming: () => ultAiming,
    startEAim,
    cancelEAim,
    releaseEAim,
    isEAiming: () => eAiming,
    receiveEPotionThrow,
    receivePotionThrow,
    receivePotionPick,
    obscure,
    isSteeringWall: () => walls.some((w) => w.local && w.building),
    getWallCount: () => walls.length,
    getWalls: () => walls,
    getPotionCount: () => potions.length,
    getPotions: () => potions,
    getDropletCount: () => droplets.length,
    getActiveEffectCount: () => effects.length,
    onOwnerDied,
    update,
    reset,
  };
}
