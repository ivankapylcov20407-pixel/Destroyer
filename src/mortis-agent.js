// Mortis (Мортис) — Vampire Shovel Assassin agent module:
// - Primary Weapon (Shovel): LMB swings shovel & dashes 5 m forward, dealing 80 dmg in a 2 m wide x 5 m long x 2 m tall box!
//   * If an enemy is in direct line of sight & front view, normal LMB automatically dashes toward the nearest visible enemy!
// - Q Ability (5 pts): Empowered 10 m dash forward with 1.5x damage (120 dmg) in the 2 m x 10 m x 2 m corridor!
// - E Ability (7 pts): Shadow Teleport up to 10 m toward cursor floor target; shows floor marker while aiming, LMB confirms ->
//   1.0 s teleport channel (free camera rotation; emerges facing final look direction) with organic non-pixelated spatial audio!
// - X Ultimate (8 pts): Bat Swarm — requires at least one enemy in direct LOS within 10 m; releases a swarm of bats in a
//   4 m wide x 11 m long corridor dealing 150 dmg to every enemy inside and healing Mortis +150 HP per enemy damaged!
import * as THREE from 'three';

export const MORTIS_DASH_DIST = 5.5;
export const MORTIS_DASH_DMG = 100;
export const MORTIS_DASH_DUR = 0.24;
export const MORTIS_DASH_HALF_W = 1.0; // ±1 m lateral (2 m total width)
export const MORTIS_DASH_HEIGHT = 2.0;
export const MORTIS_RATE_MS = 380;
export const MORTIS_SWING_DUR = 0.30;
export const MORTIS_SHOVEL_MAX = 4;      // 4 equal shovel dash segments
export const MORTIS_SHOVEL_REGEN = 0.64; // 20% slower recovery (0.64 segments/s = 1.56 s per segment)

export const MORTIS_Q_COST = 5;
export const MORTIS_Q_DIST = 12.5;
export const MORTIS_Q_DMG_MUL = 1.5; // 100 * 1.5 = 150 dmg
export const MORTIS_Q_DUR = 0.38;

export const MORTIS_SPIN_COST = 7;
export const MORTIS_SPIN_RADIUS = 6.0;
export const MORTIS_SPIN_DMG = 120;
export const MORTIS_SPIN_DUR = 0.44;
const MORTIS_TP_MAX_RANGE = 20.0;
const MORTIS_TP_CHANNEL_SEC = 0.7;

export const MORTIS_ULT_COST = 8;
export const MORTIS_ULT_DETECT_RANGE = 10.0;
export const MORTIS_ULT_WIDTH = 4.0;
export const MORTIS_ULT_LENGTH = 11.0;
export const MORTIS_ULT_DMG = 150;
export const MORTIS_ULT_HEAL = 150;

const UP = new THREE.Vector3(0, 1, 0);

function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    emissive: opts.emissive ?? (opts.e ? color : 0x000000),
    emissiveIntensity: opts.e || 0,
  });
}

// Pure geometry helper: checks if point (px, py, pz) is inside the oriented 3D box/parallelogram
// starting at `origin`, extending `length` along horizontal unit `dir`, `±halfWidth` sideways, and `height` vertically.
export function isPointInMortisBox(origin, dir, px, py, pz, length, halfWidth, height = 2.2) {
  const dx = px - origin.x;
  const dz = pz - origin.z;
  const fwd = dx * dir.x + dz * dir.z;
  if (fwd < -0.55 || fwd > length + 0.45) return false;
  const rightX = -dir.z;
  const rightZ = dir.x;
  const lat = Math.abs(dx * rightX + dz * rightZ);
  if (lat > halfWidth + 0.38) return false;
  const dy = py - origin.y;
  if (dy < -0.65 || dy > height + 0.45) return false;
  return true;
}

// Detailed 3D Mortis Shovel with curved wooden handle, glowing golden bat-lantern on the back hook,
// and spiky steel spade blade on the front (matches reference artwork!).
export function buildMortisShovel() {
  const g = new THREE.Group();
  g.name = 'MortisShovel';

  const wood = toonMat(0x8c4b1f);
  const darkMetal = toonMat(0x27232f);
  const bladeSteel = toonMat(0x7d8fa8);
  const bladeEdge = toonMat(0xa5b7cf);
  const lanternGlow = toonMat(0xffcc28, { e: 1.35, emissive: 0xff9e10 });

  // Main wooden shaft oriented along +Z (blade forward at +Z, lantern hook at -Z)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.35, 10), wood);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0, 0.08);
  g.add(shaft);

  // Curved wooden shepherd's crook at the back end (-Z)
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.030, 8, 14, Math.PI * 1.2), wood);
  hook.rotation.y = Math.PI / 2;
  hook.position.set(0, -0.06, -0.60);
  g.add(hook);

  // Dark iron ring + glowing yellow pumpkin/bat lantern hanging below the hook!
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 12), darkMetal);
  ring.position.set(0, -0.17, -0.64);
  g.add(ring);

  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0, -0.31, -0.64);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), lanternGlow);
  globe.scale.set(1.05, 0.92, 1.05);
  lanternGroup.add(globe);
  // Bat-wing hood framing the lantern
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.11, 8), darkMetal);
  hood.position.set(0, 0.09, 0);
  lanternGroup.add(hood);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.03), darkMetal);
    wing.position.set(s * 0.13, 0.01, 0);
    wing.rotation.z = s * -0.38;
    lanternGroup.add(wing);
  }
  g.add(lanternGroup);
  g.userData.lantern = lanternGroup;

  // Metal collar + large wide steel spade blade at the front (+Z) with side spikes
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.14, 10), darkMetal);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0, 0.72);
  g.add(collar);

  const bladeMain = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.036, 0.36), bladeSteel);
  bladeMain.position.set(0, 0, 0.94);
  g.add(bladeMain);

  const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 4), bladeEdge);
  bladeTip.rotation.x = Math.PI / 2;
  bladeTip.rotation.z = Math.PI / 4;
  bladeTip.scale.set(1.0, 1.0, 0.22);
  bladeTip.position.set(0, 0, 1.22);
  g.add(bladeTip);

  for (const s of [-1, 1]) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 5), bladeEdge);
    spike.rotation.z = s * -Math.PI / 2;
    spike.position.set(s * 0.20, 0, 0.96);
    g.add(spike);
  }

  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = false;
      m.raycast = () => {};
    }
  });
  return g;
}

export function buildMortisShovelViewmodel() {
  const pivot = new THREE.Group();
  pivot.name = 'MortisShovelPivot';
  pivot.rotation.order = 'YXZ';
  const shovel = buildMortisShovel();
  shovel.scale.setScalar(0.56);
  // Orient blade forward-left in 1st-person view so both blade and glowing bat-lantern are visible!
  shovel.rotation.set(0.22, -Math.PI * 0.78, 0.16);
  shovel.position.set(0.02, -0.02, -0.22);
  pivot.add(shovel);
  pivot.userData.shovel = shovel;
  pivot.traverse((m) => {
    if (m.isMesh) {
      m.frustumCulled = false;
      m.castShadow = false;
      m.raycast = () => {};
    }
  });
  return pivot;
}

function buildMiniBatMesh() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x111116 });
  const wingMat = new THREE.MeshBasicMaterial({ color: 0x1b1824, side: THREE.DoubleSide });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a55 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bodyMat);
  body.scale.set(0.9, 0.8, 1.35);
  g.add(body);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), eyeMat);
    eye.position.set(s * 0.04, 0.03, 0.11);
    g.add(eye);
  }
  const leftWing = new THREE.Group();
  const lwMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), wingMat);
  lwMesh.position.set(-0.17, 0, 0);
  lwMesh.rotation.x = -Math.PI / 2;
  leftWing.add(lwMesh);
  g.add(leftWing);

  const rightWing = new THREE.Group();
  const rwMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), wingMat);
  rwMesh.position.set(0.17, 0, 0);
  rwMesh.rotation.x = -Math.PI / 2;
  rightWing.add(rwMesh);
  g.add(rightWing);

  g.userData.leftWing = leftWing;
  g.userData.rightWing = rightWing;
  g.traverse((m) => { if (m.isMesh) m.raycast = () => {}; });
  return g;
}

export function createMortisAgent(o) {
  const ray = new THREE.Raycaster();
  let activeDash = null; // { origin, dir, dist, moved, dur, age, dmg, hitSet, empowered, weaponName }
  let swingTime = 0;
  let swingDur = MORTIS_SWING_DUR;
  let swingDir = 1;
  let shovelAmmo = MORTIS_SHOVEL_MAX; // 4.0 equal segments, recharges +1.0/s, -1.0 per dash!
  let qEmpowered = false;             // Q sets shovelAmmo = 4.0 & turns bar purple -> NEXT dash is 14 m (150 dmg)!

  // ── E Ability: Teleport aim preview + 1.0 s channel ──
  let tpAiming = false;
  const tpTarget = new THREE.Vector3();
  let tpChannel = null; // { target, age, dur, originFx, destFx }

  // Visual FX pools
  const slashFx = [];
  const spinFx = [];
  const batSwarms = [];
  const remoteTpFx = [];

  // Floor teleport preview marker (purple glowing ring + inner disc + mist pillar)
  const tpPreview = new THREE.Group();
  tpPreview.name = 'MortisTpPreview';
  const tpRingMat = new THREE.MeshBasicMaterial({
    color: 0xc84bff,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tpRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.82, 36), tpRingMat);
  tpRing.rotation.x = -Math.PI / 2;
  tpRing.position.y = 0.08;
  const tpInnerMat = new THREE.MeshBasicMaterial({
    color: 0x7b1fa2,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tpInner = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), tpInnerMat);
  tpInner.rotation.x = -Math.PI / 2;
  tpInner.position.y = 0.07;
  const tpBeamMat = new THREE.MeshBasicMaterial({
    color: 0xd946ef,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tpBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 2.2, 18, 1, true), tpBeamMat);
  tpBeam.position.y = 1.15;
  tpPreview.add(tpRing, tpInner, tpBeam);
  tpPreview.visible = false;
  tpPreview.traverse((m) => (m.raycast = () => {}));
  o.scene.add(tpPreview);

  function computeTpTarget() {
    const camPos = o.camera.position.clone();
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd);
    const groundBase = o.getJy ? o.getJy() : 0;

    // 1. Raycast against solids FIRST so Mortis can teleport directly onto elevated ledges, boxes & towers!
    if ((o.solids || []).length) {
      ray.set(camPos, fwd);
      ray.far = MORTIS_TP_MAX_RANGE;
      const hits = ray.intersectObjects(o.solids, true);
      ray.far = Infinity;
      if (hits.length) {
        const h = hits[0];
        const worldN = h.face
          ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
          : UP;
        const hDist = Math.hypot(h.point.x - camPos.x, h.point.z - camPos.z);
        if (worldN.y > 0.55 && hDist <= MORTIS_TP_MAX_RANGE) {
          // Directly aimed at a flat/elevated top surface!
          const tx = h.point.x;
          const tz = h.point.z;
          const ty = h.point.y;
          if (!o.isBlockedPos || !o.isBlockedPos(tx, tz, ty + 0.05)) {
            tpTarget.set(tx, ty, tz);
            return tpTarget;
          }
        } else if (hDist <= MORTIS_TP_MAX_RANGE) {
          // Aimed at the side of an elevated box/platform: check if the top surface just inside is climbable!
          const stepInX = h.point.x - worldN.x * 0.55;
          const stepInZ = h.point.z - worldN.z * 0.55;
          if (Math.hypot(stepInX - camPos.x, stepInZ - camPos.z) <= MORTIS_TP_MAX_RANGE && o.groundAt) {
            const topY = o.groundAt(stepInX, stepInZ, h.point.y + 5.0);
            if (topY > groundBase + 0.25 && topY <= camPos.y + 9.0 && (!o.isBlockedPos || !o.isBlockedPos(stepInX, stepInZ, topY + 0.05))) {
              tpTarget.set(stepInX, topY, stepInZ);
              return tpTarget;
            }
          }
        }
      }
    }

    // 2. Otherwise intersect horizontal floor plane (clamped to <= 20 m)
    let hitPt = null;
    if (fwd.y < -0.04) {
      const tPlane = (groundBase - camPos.y) / fwd.y;
      if (tPlane > 0.35 && tPlane <= MORTIS_TP_MAX_RANGE * 2.5) {
        hitPt = camPos.clone().addScaledVector(fwd, tPlane);
      }
    }
    if (!hitPt) {
      const hDir = new THREE.Vector3(fwd.x, 0, fwd.z);
      if (hDir.lengthSq() < 1e-6) hDir.set(0, 0, -1);
      hDir.normalize();
      hitPt = new THREE.Vector3(camPos.x + hDir.x * MORTIS_TP_MAX_RANGE, groundBase, camPos.z + hDir.z * MORTIS_TP_MAX_RANGE);
    }

    let dx = hitPt.x - camPos.x;
    let dz = hitPt.z - camPos.z;
    const hDist = Math.hypot(dx, dz);
    if (hDist > MORTIS_TP_MAX_RANGE) {
      const s = MORTIS_TP_MAX_RANGE / hDist;
      dx *= s;
      dz *= s;
    }

    let tx = camPos.x + dx;
    let tz = camPos.z + dz;
    let ty = o.groundAt ? o.groundAt(tx, tz, groundBase + 6.0) : groundBase;
    if (o.isBlockedPos && o.isBlockedPos(tx, tz, ty + 0.05)) {
      for (let f = 0.92; f >= 0.08; f -= 0.08) {
        const cx = camPos.x + dx * f;
        const cz = camPos.z + dz * f;
        const cy = o.groundAt ? o.groundAt(cx, cz, groundBase + 6.0) : groundBase;
        if (!o.isBlockedPos(cx, cz, cy + 0.05)) {
          tx = cx;
          tz = cz;
          ty = cy;
          break;
        }
      }
    }
    tpTarget.set(tx, ty, tz);
    return tpTarget;
  }

  function spawnTpVortex(pos, dur = MORTIS_TP_CHANNEL_SEC) {
    const g = new THREE.Group();
    g.position.set(pos.x, pos.y + 0.08, pos.z);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc026d3,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.95, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    const colMat = new THREE.MeshBasicMaterial({
      color: 0x7e22ce,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.72, 2.3, 18, 1, true), colMat);
    col.position.y = 1.15;
    g.add(ring, col);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    return { group: g, ring, ringMat, colMat, age: 0, dur };
  }

  function startTpAim() {
    if (!o.playerAlive() || tpChannel) return false;
    tpAiming = true;
    computeTpTarget();
    tpPreview.position.copy(tpTarget);
    tpPreview.visible = true;
    return true;
  }

  function cancelTpAim() {
    tpAiming = false;
    tpPreview.visible = false;
  }

  function confirmTpAim() {
    if (!tpAiming || !o.playerAlive()) return false;
    computeTpTarget();
    tpAiming = false;
    tpPreview.visible = false;
    const originPos = new THREE.Vector3(o.camera.position.x, o.getJy ? o.getJy() : 0, o.camera.position.z);
    const destPos = tpTarget.clone();
    const originFx = spawnTpVortex(originPos, MORTIS_TP_CHANNEL_SEC);
    const destFx = spawnTpVortex(destPos, MORTIS_TP_CHANNEL_SEC);
    tpChannel = {
      target: destPos,
      age: 0,
      dur: MORTIS_TP_CHANNEL_SEC,
      originFx,
      destFx,
    };
    // Spatial organic teleport sound AT the destination (and synced in MP!)
    o.sound?.('mortisTeleport', destPos, 1.0);
    o.fx?.flash?.(destPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xc026d3, 2.4, 0.4);
    if (o.isMp?.()) {
      o.send?.({ t: 'mortisTp', o: originPos.toArray(), d: destPos.toArray() });
    }
    o.notify?.('МОРТИС · ТЕЛЕПОРТАЦИЯ (0.7 С)…');
    return true;
  }

  function receiveTpFx(msg) {
    if (!msg || !Array.isArray(msg.d)) return;
    const d = new THREE.Vector3(...msg.d);
    if (Array.isArray(msg.o)) {
      remoteTpFx.push(spawnTpVortex(new THREE.Vector3(...msg.o), MORTIS_TP_CHANNEL_SEC));
    }
    remoteTpFx.push(spawnTpVortex(d, MORTIS_TP_CHANNEL_SEC));
    o.sound?.('mortisTeleport', d, 0.95);
    o.fx?.flash?.(d.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xc026d3, 2.2, 0.35);
  }

  // Find nearest living enemy in direct LOS (optionally constrained to front view cone)
  function findNearestVisibleEnemy(maxRange = 18.0, minDot = 0.35) {
    const eye = o.camera.position.clone();
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1);
    fwd.normalize();

    const myTeam = o.myTeam();
    let best = null;
    let bestDist = maxRange;

    const consider = (pos, eyePos) => {
      const dist = eye.distanceTo(eyePos);
      if (dist > bestDist || dist < 0.05) return;
      if (minDot > -1) {
        const toH = new THREE.Vector3(pos.x - eye.x, 0, pos.z - eye.z);
        const hLen = toH.length();
        if (hLen > 0.05 && toH.divideScalar(hLen).dot(fwd) < minDot) return;
      }
      if (o.wallBlocked?.(eye, eyePos) || o.smokeObscure?.(eye, eyePos)) return;
      bestDist = dist;
      best = pos.clone();
    };

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam) continue;
      const bp = b.g.position;
      consider(bp, new THREE.Vector3(bp.x, bp.y + 1.25, bp.z));
    }
    for (const r of o.enemyRemotes?.() || []) {
      if (!r?.alive || !r.g) continue;
      const rp = r.g.position;
      consider(rp, r.eye ? r.eye.clone() : new THREE.Vector3(rp.x, rp.y + 1.4, rp.z));
    }
    return best;
  }

  function spawnSlashVisual(origin, dir, length, empowered) {
    const g = new THREE.Group();
    const yaw = Math.atan2(dir.x, dir.z);
    g.position.set(origin.x, origin.y + 0.95, origin.z);
    g.rotation.y = yaw;
    const mat = new THREE.MeshBasicMaterial({
      color: empowered ? 0xe84dff : 0xa855f7,
      transparent: true,
      opacity: empowered ? 0.52 : 0.36,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(MORTIS_DASH_HALF_W * 2, length), mat);
    ribbon.rotation.x = -Math.PI / 2;
    ribbon.position.z = length * 0.5;
    g.add(ribbon);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    slashFx.push({ group: g, mat, age: 0, dur: empowered ? 0.42 : 0.30 });
  }

  function primeQ() {
    if (!o.playerAlive()) return false;
    shovelAmmo = MORTIS_SHOVEL_MAX;
    qEmpowered = true;
    o.sound?.('shieldUp', o.camera.position, 0.85);
    o.fx?.flash?.(o.camera.position.clone(), 0xc026d3, 2.0, 0.3);
    o.notify?.('МОРТИС · ШКАЛА 4/4 (ФИОЛЕТОВАЯ) · СЛЕДУЮЩИЙ РЫВОК 14 М!');
    return true;
  }

  function startDash(forceEmpoweredQ = false) {
    if (!o.playerAlive() || tpChannel) return false;
    if (shovelAmmo < 1.0) return false;
    const empoweredQ = !!(forceEmpoweredQ || qEmpowered);
    if (qEmpowered) qEmpowered = false;
    shovelAmmo = Math.max(0, shovelAmmo - 1.0);
    const origin = new THREE.Vector3(o.camera.position.x, o.getJy ? o.getJy() : 0, o.camera.position.z);
    let dir = new THREE.Vector3();
    o.camera.getWorldDirection(dir);
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
    dir.normalize();

    // Normal LMB auto-aims dash toward nearest visible enemy in view!
    if (!empoweredQ) {
      const targetPos = findNearestVisibleEnemy(18.0, 0.35);
      if (targetPos) {
        const toT = new THREE.Vector3(targetPos.x - origin.x, 0, targetPos.z - origin.z);
        if (toT.lengthSq() > 0.04) dir.copy(toT.normalize());
      }
    }

    const dist = empoweredQ ? MORTIS_Q_DIST : MORTIS_DASH_DIST;
    const dmg = empoweredQ ? Math.round(MORTIS_DASH_DMG * MORTIS_Q_DMG_MUL) : MORTIS_DASH_DMG;
    const dur = empoweredQ ? MORTIS_Q_DUR : MORTIS_DASH_DUR;

    swingDir = -swingDir;
    swingDur = MORTIS_SWING_DUR;
    swingTime = swingDur;

    activeDash = {
      origin,
      dir,
      dist,
      moved: 0,
      dur,
      age: 0,
      dmg,
      empowered: empoweredQ,
      weaponName: empoweredQ ? 'РЫВОК МОРТИСА' : 'ЛОПАТА',
      hitSet: new Set(),
      bushDamaged: false,
    };

    spawnSlashVisual(origin, dir, dist, empoweredQ);
    o.sound?.('mortisSwing', origin, empoweredQ ? 1.0 : 0.85);
    o.fx?.sparks?.(origin.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'heal', empoweredQ ? 18 : 10, 4.5);
    if (o.isMp?.()) {
      o.send?.({ t: 'bibiSwing', dir: swingDir, dur: swingDur });
    }
    // Check immediate hits at dash origin & corridor right away as Mortis launches!
    applyDashHits(activeDash);
    return true;
  }

  function applyDashHits(d) {
    const myTeam = o.myTeam();
    const curOrigin = d.origin;
    const curLen = Math.max(1.2, Math.min(d.dist, d.moved + 1.8));
    const hitDir = new THREE.Vector3(d.dir.x, 0.12, d.dir.z).normalize();

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam || d.hitSet.has(b)) continue;
      const bp = b.g.position;
      if (isPointInMortisBox(curOrigin, d.dir, bp.x, bp.y + 0.9, bp.z, curLen, MORTIS_DASH_HALF_W, MORTIS_DASH_HEIGHT)) {
        d.hitSet.add(b);
        o.damageBot?.(b, d.dmg, false, hitDir, o.camera.position.clone(), { weaponName: d.weaponName });
      }
    }
    for (const r of o.enemyRemotes?.() || []) {
      if (!r?.alive || !r.g || d.hitSet.has(r)) continue;
      const rp = r.g.position;
      if (isPointInMortisBox(curOrigin, d.dir, rp.x, rp.y + 0.9, rp.z, curLen, MORTIS_DASH_HALF_W, MORTIS_DASH_HEIGHT)) {
        d.hitSet.add(r);
        o.damageRemote?.(r, d.dmg, { head: false, weaponName: d.weaponName, point: rp.clone() });
      }
    }
    for (const bx of o.getSdBoxes?.() || []) {
      if (d.hitSet.has(bx)) continue;
      if (isPointInMortisBox(curOrigin, d.dir, bx.x, 0.9, bx.z, curLen + 0.9, MORTIS_DASH_HALF_W + 0.85, MORTIS_DASH_HEIGHT)) {
        d.hitSet.add(bx);
        o.damageSdBox?.(bx, d.dmg);
        o.sound?.('hitmark');
      }
    }
    if (!d.bushDamaged) {
      d.bushDamaged = true;
      o.onBushBlast?.(o.camera.position.clone().addScaledVector(d.dir, Math.min(2.2, d.dist * 0.4)), 2.2, d.dmg, true);
    }
  }

  // ── E Ability: 360° Shovel Spin (7 pts, R = 6.0 m, 120 dmg + sweeping air slash ring!) ──
  function spawnSpinVisual(center) {
    const g = new THREE.Group();
    g.position.set(center.x, center.y + 1.05, center.z);

    // Outer sweeping 360° glowing crescent blade arc drawn in mid-air
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xe84dff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(MORTIS_SPIN_RADIUS - 1.55, MORTIS_SPIN_RADIUS, 48, 1, 0, Math.PI * 1.45),
      arcMat,
    );
    arc.rotation.x = -Math.PI / 2;

    // Bright thin leading-edge steel/violet blade trail
    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0xf8d8ff,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const edge = new THREE.Mesh(
      new THREE.RingGeometry(MORTIS_SPIN_RADIUS - 0.24, MORTIS_SPIN_RADIUS + 0.06, 48, 1, Math.PI * 0.55, Math.PI * 0.9),
      edgeMat,
    );
    edge.rotation.x = -Math.PI / 2;
    edge.position.y = 0.04;

    // Subtle translucent full 6 m damage area disc
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0x9c27f5,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fillDisc = new THREE.Mesh(new THREE.CircleGeometry(MORTIS_SPIN_RADIUS, 40), fillMat);
    fillDisc.rotation.x = -Math.PI / 2;
    fillDisc.position.y = -0.04;

    g.add(arc, edge, fillDisc);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    spinFx.push({ group: g, arc, edge, arcMat, edgeMat, fillMat, age: 0, dur: MORTIS_SPIN_DUR });
  }

  function castShovelSpin() {
    if (!o.playerAlive()) return false;
    const center = new THREE.Vector3(o.camera.position.x, o.getJy ? o.getJy() : 0, o.camera.position.z);
    const myTeam = o.myTeam();
    const r2 = MORTIS_SPIN_RADIUS * MORTIS_SPIN_RADIUS;
    let hitCount = 0;

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam) continue;
      const dx = b.g.position.x - center.x;
      const dz = b.g.position.z - center.z;
      const dy = Math.abs(b.g.position.y - center.y);
      if (dx * dx + dz * dz <= r2 && dy <= 3.0) {
        hitCount++;
        const hitDir = new THREE.Vector3(dx, 0.15, dz);
        if (hitDir.lengthSq() < 1e-4) hitDir.set(1, 0.15, 0);
        hitDir.normalize();
        o.damageBot?.(b, MORTIS_SPIN_DMG, false, hitDir, o.camera.position.clone(), { weaponName: 'ВРАЩЕНИЕ ЛОПАТОЙ' });
      }
    }
    for (const r of o.enemyRemotes?.() || []) {
      if (!r?.alive || !r.g) continue;
      const dx = r.g.position.x - center.x;
      const dz = r.g.position.z - center.z;
      const dy = Math.abs(r.g.position.y - center.y);
      if (dx * dx + dz * dz <= r2 && dy <= 3.0) {
        hitCount++;
        o.damageRemote?.(r, MORTIS_SPIN_DMG, { head: false, weaponName: 'ВРАЩЕНИЕ ЛОПАТОЙ', point: r.g.position.clone() });
      }
    }

    o.onBushBlast?.(center, MORTIS_SPIN_RADIUS, MORTIS_SPIN_DMG);
    swingDir = -swingDir;
    swingDur = MORTIS_SPIN_DUR;
    swingTime = swingDur;

    spawnSpinVisual(center);
    o.sound?.('mortisSwing', center, 1.0);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 1.05, 0)), 0xd946ef, 2.8, 0.35);
    o.fx?.sparks?.(center.clone().add(new THREE.Vector3(0, 1.05, 0)), null, 'heal', 22, 6.2);
    if (o.isMp?.()) {
      o.send?.({ t: 'bibiSwing', dir: swingDir, dur: MORTIS_SPIN_DUR });
      o.send?.({ t: 'mortisSpin', c: center.toArray() });
    }
    o.notify?.(hitCount > 0 ? `МОРТИС · ВРАЩЕНИЕ ЛОПАТОЙ: ${hitCount} ВРАГ. (-120 HP)!` : 'МОРТИС · ВРАЩЕНИЕ ЛОПАТОЙ (R=6 М)!');
    return true;
  }

  function receiveShovelSpin(msg) {
    if (!msg || !Array.isArray(msg.c)) return;
    const c = new THREE.Vector3(...msg.c);
    spawnSpinVisual(c);
    o.sound?.('mortisSwing', c, 0.9);
  }

  // ── X Ultimate: Bat Swarm (8 pts, 4 m x 11 m corridor, 150 dmg + 150 HP heal per hit) ──
  function spawnBatSwarmVisual(origin, dir) {
    const g = new THREE.Group();
    const bats = [];
    const rightX = -dir.z;
    const rightZ = dir.x;
    const BAT_COUNT = 27; // 1.5x more bats (18 -> 27), all black, flying the full 11 m distance!
    const MAX_DELAY = 0.22;
    for (let i = 0; i < BAT_COUNT; i++) {
      const bm = buildMiniBatMesh();
      const lat = ((i % 9) / 8 - 0.5) * (MORTIS_ULT_WIDTH - 0.45) + (Math.random() - 0.5) * 0.28;
      const yOff = 0.60 + (i % 3) * 0.44 + (Math.random() - 0.5) * 0.18;
      const delay = (i / BAT_COUNT) * MAX_DELAY;
      bm.position.set(
        origin.x + rightX * lat,
        origin.y + yOff,
        origin.z + rightZ * lat,
      );
      bm.rotation.y = Math.atan2(dir.x, dir.z);
      g.add(bm);
      bats.push({ mesh: bm, lat, yOff, delay, phase: Math.random() * Math.PI * 2 });
    }
    // Translucent 4 m x 11 m dark shadow-purple corridor aura
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x6b21a8,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(MORTIS_ULT_WIDTH, MORTIS_ULT_LENGTH), auraMat);
    aura.rotation.x = -Math.PI / 2;
    aura.rotation.z = -Math.atan2(dir.x, dir.z);
    aura.position.set(
      origin.x + dir.x * (MORTIS_ULT_LENGTH * 0.5),
      origin.y + 0.14,
      origin.z + dir.z * (MORTIS_ULT_LENGTH * 0.5),
    );
    aura.raycast = () => {};
    g.add(aura);
    o.scene.add(g);
    batSwarms.push({ group: g, origin: origin.clone(), dir: dir.clone(), bats, auraMat, age: 0, dur: 0.82, maxDelay: MAX_DELAY });
  }

  function castBatSwarm() {
    if (!o.playerAlive()) return false;
    // Must have at least one enemy in direct line of sight within 10 m!
    const nearestIn10 = findNearestVisibleEnemy(MORTIS_ULT_DETECT_RANGE, -1);
    if (!nearestIn10) {
      o.notify?.('НЕТ ВРАГА В ПРЯМОЙ ВИДИМОСТИ (10 М)');
      return false;
    }

    const origin = new THREE.Vector3(o.camera.position.x, o.getJy ? o.getJy() : 0, o.camera.position.z);
    // Aim the 4 m x 11 m corridor along camera forward if an enemy is in it, otherwise toward nearest visible enemy in 10 m!
    let dir = new THREE.Vector3();
    o.camera.getWorldDirection(dir);
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
    dir.normalize();
    if (!isPointInMortisBox(origin, dir, nearestIn10.x, nearestIn10.y + 0.9, nearestIn10.z, MORTIS_ULT_LENGTH, MORTIS_ULT_WIDTH * 0.5, 2.6)) {
      const toE = new THREE.Vector3(nearestIn10.x - origin.x, 0, nearestIn10.z - origin.z);
      if (toE.lengthSq() > 0.04) dir.copy(toE.normalize());
    }

    const myTeam = o.myTeam();
    let hitCount = 0;
    const hitDir = new THREE.Vector3(dir.x, 0.1, dir.z).normalize();

    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam) continue;
      const bp = b.g.position;
      if (isPointInMortisBox(origin, dir, bp.x, bp.y + 0.9, bp.z, MORTIS_ULT_LENGTH, MORTIS_ULT_WIDTH * 0.5, 2.6)) {
        hitCount++;
        o.damageBot?.(b, MORTIS_ULT_DMG, false, hitDir, o.camera.position.clone(), { weaponName: 'ЛЕТУЧИЕ МЫШИ' });
      }
    }
    for (const r of o.enemyRemotes?.() || []) {
      if (!r?.alive || !r.g) continue;
      const rp = r.g.position;
      if (isPointInMortisBox(origin, dir, rp.x, rp.y + 0.9, rp.z, MORTIS_ULT_LENGTH, MORTIS_ULT_WIDTH * 0.5, 2.6)) {
        hitCount++;
        o.damageRemote?.(r, MORTIS_ULT_DMG, { head: false, weaponName: 'ЛЕТУЧИЕ МЫШИ', point: rp.clone() });
      }
    }

    for (const bx of o.getSdBoxes?.() || []) {
      if (isPointInMortisBox(origin, dir, bx.x, 0.9, bx.z, MORTIS_ULT_LENGTH + 0.9, MORTIS_ULT_WIDTH * 0.5 + 0.85, 2.6)) {
        o.damageSdBox?.(bx, MORTIS_ULT_DMG);
      }
    }
    if (hitCount > 0) {
      o.healLocal?.(hitCount * MORTIS_ULT_HEAL);
    }

    spawnBatSwarmVisual(origin, dir);
    o.sound?.('mortisBats', origin, 1.0);
    o.fx?.flash?.(origin.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xd946ef, 2.6, 0.35);
    if (o.isMp?.()) {
      o.send?.({ t: 'mortisBats', o: origin.toArray(), d: dir.toArray() });
    }
    o.notify?.(
      hitCount > 0
        ? `МОРТИС · РОЙ МЫШЕЙ: ${hitCount} ВРАГ. (+${hitCount * MORTIS_ULT_HEAL} HP)!`
        : 'МОРТИС · РОЙ ЛЕТУЧИХ МЫШЕЙ!',
    );
    return true;
  }

  function receiveBatSwarm(msg) {
    if (!msg || !Array.isArray(msg.o) || !Array.isArray(msg.d)) return;
    const orig = new THREE.Vector3(...msg.o);
    const dir = new THREE.Vector3(...msg.d);
    spawnBatSwarmVisual(orig, dir);
    o.sound?.('mortisBats', orig, 0.9);
  }

  function update(dt) {
    if (swingTime > 0) swingTime = Math.max(0, swingTime - dt);
    if (o.playerAlive() && shovelAmmo < MORTIS_SHOVEL_MAX) {
      shovelAmmo = Math.min(MORTIS_SHOVEL_MAX, shovelAmmo + MORTIS_SHOVEL_REGEN * dt);
    }

    // 1. Active shovel dash movement (5 m normal / 10 m Q)
    if (activeDash) {
      if (!o.playerAlive()) {
        activeDash = null;
      } else {
        activeDash.age += dt;
        const speed = activeDash.dist / activeDash.dur;
        const stepTotal = Math.min(activeDash.dist - activeDash.moved, speed * dt);
        const subSteps = Math.max(1, Math.ceil(stepTotal / 0.35));
        const subStep = stepTotal / subSteps;
        let blocked = false;
        const curY = o.getJy ? o.getJy() : 0;
        for (let s = 0; s < subSteps; s++) {
          const nx = o.camera.position.x + activeDash.dir.x * subStep;
          const nz = o.camera.position.z + activeDash.dir.z * subStep;
          if (o.isBlockedPos && o.isBlockedPos(nx, nz, curY)) {
            blocked = true;
            break;
          }
          o.camera.position.x = nx;
          o.camera.position.z = nz;
          activeDash.moved += subStep;
        }
        applyDashHits(activeDash);
        if (blocked || activeDash.moved >= activeDash.dist - 0.02 || activeDash.age >= activeDash.dur) {
          activeDash = null;
        }
      }
    }

    // 2. Teleport aim floor marker
    if (tpAiming) {
      if (!o.playerAlive()) {
        cancelTpAim();
      } else {
        computeTpTarget();
        tpPreview.position.copy(tpTarget);
        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.08;
        tpRing.scale.setScalar(pulse);
        tpPreview.rotation.y += dt * 1.8;
      }
    }

    // 3. Active 1.0 s teleport channel (camera remains 100% free to rotate!)
    if (tpChannel) {
      if (!o.playerAlive()) {
        o.scene.remove(tpChannel.originFx.group);
        o.scene.remove(tpChannel.destFx.group);
        tpChannel = null;
      } else {
        tpChannel.age += dt;
        const u = Math.min(1, tpChannel.age / tpChannel.dur);
        for (const fxObj of [tpChannel.originFx, tpChannel.destFx]) {
          fxObj.group.rotation.y += dt * 5.2;
          fxObj.ring.scale.setScalar(1.15 - 0.45 * u);
          fxObj.ringMat.opacity = 0.85 * (1 - u * 0.4);
          fxObj.colMat.opacity = 0.36 * (0.6 + 0.4 * Math.sin(u * Math.PI));
        }
        if (u >= 1) {
          const dest = tpChannel.target;
          const gy = o.groundAt ? o.groundAt(dest.x, dest.z, dest.y + 0.6) : dest.y;
          // Preserve camera.rotation.y & pitch untouched -> emerges facing exact final look direction!
          o.camera.position.set(dest.x, gy + 1.7, dest.z);
          o.setJy?.(gy);
          o.fx?.flash?.(dest.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xe879f9, 3.0, 0.35);
          o.fx?.sparks?.(dest.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'heal', 20, 5.5);
          o.scene.remove(tpChannel.originFx.group);
          o.scene.remove(tpChannel.destFx.group);
          tpChannel = null;
        }
      }
    }

    // 4. Remote teleport vortices
    for (let i = remoteTpFx.length - 1; i >= 0; i--) {
      const fxObj = remoteTpFx[i];
      fxObj.age += dt;
      const u = Math.min(1, fxObj.age / fxObj.dur);
      fxObj.group.rotation.y += dt * 5.2;
      fxObj.ring.scale.setScalar(1.15 - 0.45 * u);
      fxObj.ringMat.opacity = 0.85 * (1 - u);
      fxObj.colMat.opacity = 0.34 * (1 - u);
      if (u >= 1) {
        o.scene.remove(fxObj.group);
        remoteTpFx.splice(i, 1);
      }
    }

    // 5. Shovel slash visuals
    for (let i = slashFx.length - 1; i >= 0; i--) {
      const sf = slashFx[i];
      sf.age += dt;
      const u = Math.min(1, sf.age / sf.dur);
      sf.mat.opacity = 0.45 * (1 - u);
      if (u >= 1) {
        o.scene.remove(sf.group);
        slashFx.splice(i, 1);
      }
    }

    // 5b. 360° Shovel Spin air-slash circles
    for (let i = spinFx.length - 1; i >= 0; i--) {
      const sp = spinFx[i];
      sp.age += dt;
      const u = Math.min(1, sp.age / sp.dur);
      // Sweep a full 360° circle around Mortis in the air!
      sp.arc.rotation.z = -u * Math.PI * 2.25;
      sp.edge.rotation.z = -u * Math.PI * 2.25;
      const fade = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      sp.arcMat.opacity = 0.92 * fade;
      sp.edgeMat.opacity = 0.95 * fade;
      sp.fillMat.opacity = 0.22 * (1 - u);
      if (u >= 1) {
        o.scene.remove(sp.group);
        spinFx.splice(i, 1);
      }
    }

    // 6. Bat swarms — every single black bat flies the FULL 11 m distance!
    for (let i = batSwarms.length - 1; i >= 0; i--) {
      const sw = batSwarms[i];
      sw.age += dt;
      const u = Math.min(1, sw.age / sw.dur);
      const flightSpan = Math.max(0.25, sw.dur - (sw.maxDelay || 0.22));
      const rightX = -sw.dir.z;
      const rightZ = sw.dir.x;
      for (const b of sw.bats) {
        const localT = sw.age - (b.delay || 0);
        b.mesh.visible = localT >= 0;
        if (localT < 0) continue;
        const batU = Math.min(1, localT / flightSpan);
        const d = batU * MORTIS_ULT_LENGTH;
        b.mesh.position.set(
          sw.origin.x + sw.dir.x * d + rightX * (b.lat + Math.sin(sw.age * 11 + b.phase) * 0.25),
          sw.origin.y + b.yOff + Math.sin(sw.age * 16 + b.phase) * 0.22,
          sw.origin.z + sw.dir.z * d + rightZ * (b.lat + Math.sin(sw.age * 11 + b.phase) * 0.25),
        );
        const flap = Math.sin(sw.age * 36 + b.phase) * 0.72;
        b.mesh.userData.leftWing.rotation.z = flap;
        b.mesh.userData.rightWing.rotation.z = -flap;
      }
      sw.auraMat.opacity = 0.32 * (1 - u);
      if (u >= 1) {
        o.scene.remove(sw.group);
        batSwarms.splice(i, 1);
      }
    }
  }

  function animateViewmodel(pivot, basePos) {
    if (!pivot) return;
    pivot.position.set(...basePos);
    if (swingTime > 0) {
      const u = 1 - swingTime / swingDur;
      // Wide sweeping shovel cleave from right-to-left (or alternating) with forward lunge!
      const ease = u < 0.22 ? u / 0.22 : u < 0.62 ? 1 - ((u - 0.22) / 0.40) * 1.45 : -0.45 * (1 - (u - 0.62) / 0.38);
      const sweepYaw = swingDir * (-0.55 + ease * 1.65);
      const sweepPitch = -0.18 + Math.sin(u * Math.PI) * 0.35;
      const sweepRoll = swingDir * (0.28 - ease * 0.58);
      pivot.position.z -= Math.sin(u * Math.PI) * 0.26;
      pivot.rotation.set(sweepPitch, sweepYaw, sweepRoll);
    } else {
      pivot.rotation.set(0.08, -0.22, -0.12);
    }
  }

  function reset() {
    activeDash = null;
    swingTime = 0;
    shovelAmmo = MORTIS_SHOVEL_MAX;
    qEmpowered = false;
    cancelTpAim();
    if (tpChannel) {
      o.scene.remove(tpChannel.originFx.group);
      o.scene.remove(tpChannel.destFx.group);
      tpChannel = null;
    }
    for (const fxObj of remoteTpFx) o.scene.remove(fxObj.group);
    remoteTpFx.length = 0;
    for (const sf of slashFx) o.scene.remove(sf.group);
    slashFx.length = 0;
    for (const sp of spinFx) o.scene.remove(sp.group);
    spinFx.length = 0;
    for (const sw of batSwarms) o.scene.remove(sw.group);
    batSwarms.length = 0;
  }

  return {
    primeQ,
    startDash,
    castShovelSpin,
    receiveShovelSpin,
    castBatSwarm,
    receiveBatSwarm,
    animateViewmodel,
    getShovelState: () => ({ ammo: shovelAmmo, max: MORTIS_SHOVEL_MAX, qEmpowered }),
    isDashing: () => !!activeDash,
    isTpAiming: () => false,
    isTpChanneling: () => false,
    update,
    reset,
  };
}
