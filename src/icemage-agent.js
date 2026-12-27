// IceMage (АйсМаг) — Cryo Caster agent module:
// - Primary Weapon (Frost Staff): fires icy snow spheres up to 70 m.
//   * Hold LMB to steer the active sphere's flight direction with your crosshair!
//   * Release LMB and the sphere keeps flying straight along the set trajectory!
//   * 6.0 m Homing: if a sphere passes within < 6.0 m of a living enemy, it bends sharply into their body!
//   * Wall collision: disappears immediately in a burst of frost mist on touching any wall/obstacle.
// - Q Ability (6 pts): Frost Barrage — fires 7 snowballs rapidly in sequence with 8.0 m homing!
//   * If a target dies mid-barrage, remaining snowballs keep flying forward; if they pass within 8.0 m of
//     another enemy they bend & home onto that new target, otherwise they expire cleanly at 70 m / wall.
// - X Ultimate (9 pts): Giant Snowball — steered just like normal orbs (and 6 m homing), deals 2x damage
//   (170 dmg) and slows the hit enemy's movement & fire rate by 2x (4.0 s unified slow)!
import * as THREE from 'three';

export const ICEMAGE_ORB_DMG = 66;             // +10% dmg (60 -> 66) per primary snow orb!
export const ICEMAGE_ORB_SPEED = 27.0;
export const ICEMAGE_ORB_MAX_DIST = 70.0;
export const ICEMAGE_ORB_HOMING_R = 2.55;      // -15% homing radius (3.0 -> 2.55 m)

export const ICEMAGE_Q_COUNT = 6;              // 6 sequential path-following snowballs!
export const ICEMAGE_Q_CHARGE_SEC = 1.0;       // 1.0 s staff charge-up animation before next LMB fires all 6!
export const ICEMAGE_Q_INTERVAL = 0.10;
export const ICEMAGE_Q_DMG = 42.35;            // +10% dmg (38.5 -> 42.35)
export const ICEMAGE_Q_SPEED = 30.0;
export const ICEMAGE_Q_HOMING_R = 3.4;         // -15% homing radius (4.0 -> 3.4 m)
export const ICEMAGE_Q_COST = 7;

export const ICEMAGE_ULT_DMG = ICEMAGE_ORB_DMG * 2 + 30; // Giant Snowball damage (132 + 30 = 162 dmg)!
export const ICEMAGE_ULT_CHARGE_SEC = 1.5;          // 1.5 s staff charge-up animation before next LMB launches giant snowball!
export const ICEMAGE_ULT_SPEED = 25.0;
export const ICEMAGE_ULT_SLOW_SEC = 4.5;            // 4.5 s duration: 2x slower movement & fire rate + frost visuals!
export const ICEMAGE_GIANT_COST = 8;                // E Ability: Giant Snowball (8 pts)
export const ICEMAGE_ULT_COST = 9;                  // X Ultimate: Ice Skis (9 pts)

export const ICEMAGE_SKIS_COST = 9;                 // X Ultimate: Ice Skis (9 pts)
export const ICEMAGE_SKIS_DURATION = 7.0;           // 7 seconds duration
export const ICEMAGE_SKIS_FWD_MUL = 2.4;            // -20% ski speed (3.0 -> 2.4x forward & backward ONLY; strafe stays 1x)
export const ICEMAGE_SKIS_JUMP_MUL = Math.sqrt(3);  // Exact 3x jump height (h = v^2 / 2g -> v * sqrt(3))

// Shared 3D Frosted Visual Effect (bluish glacier tint + swirling falling crystal snowflakes)
// applied to slowed enemies (bots & remote players) for the full 4.5 s duration!
const FROST_TINT_COLOR = new THREE.Color(0x6ce8ff);
const FROST_EMISSIVE_COLOR = new THREE.Color(0x1db4e8);
let sharedFlakeGeo = null;
let sharedFlakeMat = null;

function buildSnowflakeCluster() {
  if (!sharedFlakeGeo) {
    // Crisp 6-pointed crystalline snowflake geometry built from 3 crossed thin bars
    const pts = [];
    const addBar = (ang) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const len = 0.11, w = 0.018;
      const ax = -ca * len - sa * w, ay = -sa * len + ca * w;
      const bx = ca * len - sa * w, by = sa * len + ca * w;
      const cx = ca * len + sa * w, cy = sa * len - ca * w;
      const dx = -ca * len + sa * w, dy = -sa * len - ca * w;
      pts.push(ax, ay, 0, bx, by, 0, cx, cy, 0, ax, ay, 0, cx, cy, 0, dx, dy, 0);
    };
    addBar(0);
    addBar(Math.PI / 3);
    addBar((2 * Math.PI) / 3);
    sharedFlakeGeo = new THREE.BufferGeometry();
    sharedFlakeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  }
  if (!sharedFlakeMat) {
    sharedFlakeMat = new THREE.MeshBasicMaterial({
      color: 0xdcf8ff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }
  const group = new THREE.Group();
  group.name = 'IceFrostFlakes';
  const items = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(sharedFlakeGeo, sharedFlakeMat);
    m.raycast = () => {};
    m.userData.frostDecoration = true;
    group.add(m);
    items.push({
      mesh: m,
      ang: (i / 14) * Math.PI * 2,
      rad: 0.42 + (i % 4) * 0.14,
      yOff: (i / 14) * 1.9,
      fallSpd: 0.45 + (i % 3) * 0.18,
      spinSpd: 1.4 + (i % 5) * 0.45,
      scale: 0.72 + (i % 4) * 0.22,
    });
  }
  group.userData = { items, age: 0, frostDecoration: true };
  return group;
}

export function applyFrostEffect(root, active, dt = 0.016, cameraPos = null) {
  if (!root) return;
  const wasActive = !!root.userData._frostActive;
  if (active !== wasActive) {
    root.userData._frostActive = active;
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material || obj.userData.frostDecoration) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      if (active) {
        if (!obj.userData._frostCloned) {
          const cloned = mats.map((m) =>
            m && m.side !== THREE.BackSide && m.blending !== THREE.AdditiveBlending && !(m.transparent && (m.opacity ?? 1) < 0.85)
              ? m.clone()
              : m,
          );
          obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
          obj.userData._frostCloned = true;
        }
        const activeMats = Array.isArray(obj.material) ? obj.material : [obj.material];
        if (!obj.userData._frostOrig) {
          obj.userData._frostOrig = activeMats.map((m) =>
            m && m.color
              ? {
                  colorHex: m.color.getHex(),
                  emissiveHex: m.emissive ? m.emissive.getHex() : null,
                  emissiveIntensity: m.emissiveIntensity ?? 1,
                }
              : null,
          );
        }
        for (let i = 0; i < activeMats.length; i++) {
          const m = activeMats[i];
          const orig = obj.userData._frostOrig[i];
          if (!m || !orig || m.side === THREE.BackSide || m.blending === THREE.AdditiveBlending) continue;
          m.color.setHex(orig.colorHex).lerp(FROST_TINT_COLOR, 0.55);
          if (m.emissive) {
            m.emissive.copy(FROST_EMISSIVE_COLOR);
            m.emissiveIntensity = Math.max(orig.emissiveIntensity || 0, 0.55);
          }
        }
      } else if (obj.userData._frostOrig) {
        const activeMats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let i = 0; i < activeMats.length; i++) {
          const m = activeMats[i];
          const orig = obj.userData._frostOrig[i];
          if (!m || !orig) continue;
          if (m.color) m.color.setHex(orig.colorHex);
          if (m.emissive && orig.emissiveHex !== null) {
            m.emissive.setHex(orig.emissiveHex);
            m.emissiveIntensity = orig.emissiveIntensity;
          }
        }
      }
    });
  }

  let flakes = root.userData._frostFlakes;
  if (active) {
    if (!flakes) {
      flakes = buildSnowflakeCluster();
      root.add(flakes);
      root.userData._frostFlakes = flakes;
    }
    flakes.visible = true;
    flakes.userData.age += dt;
    const age = flakes.userData.age;
    for (const f of flakes.userData.items) {
      const a = f.ang + age * 1.15;
      const y = 2.05 - ((f.yOff + age * f.fallSpd) % 1.95);
      f.mesh.position.set(Math.cos(a) * f.rad, y, Math.sin(a) * f.rad);
      f.mesh.scale.setScalar(f.scale);
      if (cameraPos) f.mesh.lookAt(cameraPos);
      f.mesh.rotation.z += age * f.spinSpd;
    }
  } else if (flakes) {
    flakes.visible = false;
  }
}

function buildSnowOrbMesh(kind = 'normal') {
  const isUlt = kind === 'ult';
  const isBarrage = kind === 'barrage';
  const r = isUlt ? 0.56 : isBarrage ? 0.17 : 0.22;
  const g = new THREE.Group();

  const coreMat = new THREE.MeshBasicMaterial({ color: isUlt ? 0xe8fbff : 0xf2fcff });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(r, isUlt ? 2 : 1), coreMat);
  core.raycast = () => {};
  g.add(core);

  const shellMat = new THREE.MeshBasicMaterial({
    color: isUlt ? 0x38d9ff : 0x7ae8ff,
    transparent: true,
    opacity: isUlt ? 0.42 : 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(r * 1.38, 14, 10), shellMat);
  shell.raycast = () => {};
  g.add(shell);

  const ringMat = new THREE.MeshBasicMaterial({
    color: isUlt ? 0x9ef4ff : 0x5ee3ff,
    transparent: true,
    opacity: isUlt ? 0.85 : 0.58,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.48, isUlt ? 0.055 : 0.022, 6, 20), ringMat);
  ring.raycast = () => {};
  g.add(ring);

  if (isUlt) {
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(r * 1.65, 0.04, 6, 22), ringMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.raycast = () => {};
    g.add(ring2);
    g.userData.ring2 = ring2;
  }
  g.userData.ring = ring;
  g.userData.shell = shell;
  return g;
}

// ── 3D CRYSTALLINE ICE SKIS MODEL & ANIMATION (7 s E ABILITY!) ──
export function buildIceSkisMesh() {
  const g = new THREE.Group();
  g.name = 'IceMageSkis';

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x8ef0ff,
    emissive: 0x26b8f2,
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.28,
    transparent: true,
    opacity: 0.90,
  });
  const edgeMat = new THREE.MeshBasicMaterial({
    color: 0xe6fbff,
    transparent: true,
    opacity: 0.92,
  });
  const bindMat = new THREE.MeshStandardMaterial({
    color: 0x1b4d7e,
    emissive: 0x1470b8,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.4,
  });
  const trailMat = new THREE.MeshBasicMaterial({
    color: 0x6ce8ff,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const skis = [];
  for (const s of [-1, 1]) {
    const ski = new THREE.Group();
    ski.position.set(s * 0.22, 0.035, 0);

    // Main long crystalline ice ski blade (1.65 m long)
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 1.52), bladeMat);
    board.position.set(0, 0, 0.08);
    // Bright frosty side rails
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.016, 1.48), edgeMat);
    rail.position.set(0, -0.012, 0.08);
    // Upturned curved front ski tip (classic alpine ski curve!)
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.032, 0.34), bladeMat);
    tip.position.set(0, 0.085, 0.94);
    tip.rotation.x = -0.56;
    const tipPoint = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.16, 4), edgeMat);
    tipPoint.rotation.x = Math.PI / 2 - 0.56;
    tipPoint.rotation.z = Math.PI / 4;
    tipPoint.position.set(0, 0.175, 1.09);
    // Frost boot binding clamp in center
    const binding = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.30), bindMat);
    binding.position.set(0, 0.045, 0.02);
    // Glowing ice-mist ribbon trailing behind the ski tail
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.72), trailMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, -0.01, -0.96);

    ski.add(board, rail, tip, tipPoint, binding, wake);
    g.add(ski);
    skis.push({ mesh: ski, side: s, wake });
  }

  g.traverse((m) => {
    m.raycast = () => {};
    m.userData.frostDecoration = true;
  });
  g.userData = { skis, phase: 0, frostDecoration: true };
  return g;
}

export function applyIceSkisVisual(root, active, dt = 0.016, moveSpeed = 0) {
  if (!root) return;
  let rig = root.userData._iceSkisRig;
  if (active) {
    if (!rig) {
      rig = buildIceSkisMesh();
      root.add(rig);
      root.userData._iceSkisRig = rig;
    }
    rig.visible = true;
    rig.userData.phase += dt * (moveSpeed > 0.3 ? 11.5 : 2.5);
    const amp = moveSpeed > 0.3 ? 0.16 : 0.02;
    for (const sk of rig.userData.skis) {
      sk.mesh.position.z = Math.sin(rig.userData.phase + (sk.side > 0 ? Math.PI : 0)) * amp;
      sk.wake.scale.y = moveSpeed > 0.3 ? 1.0 + 0.35 * Math.sin(rig.userData.phase * 1.6) : 0.35;
    }
  } else if (rig) {
    rig.visible = false;
  }
}

export function animateIceStaffViewmodel(vm, chargeState, dt = 0.016) {
  if (!vm?.userData) return;
  const { iceOrb, qChargeGroup, qChargeOrbs, xChargeGroup, xChargeRings } = vm.userData;
  const now = typeof performance !== 'undefined' ? performance.now() * 0.001 : 0;
  if (iceOrb) {
    const spin = chargeState ? 9.5 : 3.8;
    iceOrb.rotation.y += dt * spin;
    iceOrb.rotation.x += dt * (spin * 0.55);
  }
  if (qChargeGroup && qChargeOrbs) {
    const isQ = chargeState?.mode === 'q';
    qChargeGroup.visible = isQ;
    if (isQ) {
      const p = Math.min(1, chargeState.progress ?? 1);
      const rad = THREE.MathUtils.lerp(0.24, 0.095, p);
      const spd = THREE.MathUtils.lerp(4.2, 8.5, p);
      const sc = THREE.MathUtils.lerp(0.35, 1.0, p);
      for (let i = 0; i < qChargeOrbs.length; i++) {
        const a = (i / qChargeOrbs.length) * Math.PI * 2 + now * spd;
        const og = qChargeOrbs[i];
        og.position.set(Math.cos(a) * rad, Math.sin(a) * rad, Math.sin(a * 2 + now * 4) * 0.025 * (1 - p * 0.6));
        og.scale.setScalar(sc * (0.9 + 0.14 * Math.sin(now * 10 + i)));
      }
    }
  }
  if (xChargeGroup && xChargeRings) {
    const isX = chargeState?.mode === 'e' || chargeState?.mode === 'x';
    xChargeGroup.visible = isX;
    if (isX) {
      const p = Math.min(1, chargeState.progress ?? 1);
      const sc = THREE.MathUtils.lerp(0.08, 1.0, p * (2 - p));
      const pulse = chargeState.ready ? 1 + Math.sin(now * 9) * 0.08 : 1;
      xChargeGroup.scale.setScalar(sc * pulse);
      xChargeRings[0].rotation.z += dt * (4.5 + p * 6);
      xChargeRings[1].rotation.y -= dt * (3.8 + p * 5);
    }
  }
}

export function createIcemageAgent(o) {
  const orbs = []; // { id, kind:'normal'|'barrage'|'ult', p, dir, speed, traveled, maxDist, homingR, dmg, slowSec, team, ownerIsLocal, steered, trail, isLeader, trailIdx, mesh }
  const bursts = [];
  const ray = new THREE.Raycaster();
  let seq = 1;
  let steeredOrb = null; // Currently player-steered orb (normal, Q leader, or X ult!)
  let barrageQueue = null; // { left, timer, team, trail, startPos }
  let staffCharge = null; // null | { mode:'q'|'x', elapsed, duration, ready }
  let netSyncT = 0;

  function disposeObj(obj) {
    if (!obj) return;
    obj.parent?.remove(obj);
    obj.traverse((m) => {
      if (m.isMesh || m.isSprite) {
        m.geometry?.dispose?.();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm?.dispose?.());
        else m.material?.dispose?.();
      }
    });
  }

  function spawnFrostBurst(pos, radius, color = 0x7ae8ff) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 1.0, 28), mat);
    ring.position.copy(pos);
    ring.lookAt(o.camera.position);
    ring.raycast = () => {};
    o.scene.add(ring);
    bursts.push({ ring, mat, radius, life: 0.34, maxLife: 0.34 });
  }

  function wallBlocked(from, to) {
    const delta = to.clone().sub(from);
    const len = delta.length();
    if (len < 0.08) return false;
    ray.set(from, delta.divideScalar(len));
    ray.far = len - 0.06;
    return ray.intersectObjects(o.solids || [], false).length > 0;
  }

  function computeAimPointForSteer() {
    o.camera.updateMatrixWorld(true);
    const camPos = o.camera.position.clone();
    const camDir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    ray.set(camPos, camDir);
    ray.far = ICEMAGE_ORB_MAX_DIST;
    const hit = ray.intersectObjects(o.solids || [], false)[0];
    if (hit && hit.distance > 2.0) return hit.point.clone();
    return camPos.clone().addScaledVector(camDir, 45);
  }

  function spawnOrb({ id, kind, pos, dir, team, ownerIsLocal, steered = false, trail = null, isLeader = false }) {
    const isUlt = kind === 'ult';
    const isBarrage = kind === 'barrage';
    const mesh = buildSnowOrbMesh(kind);
    const p = pos.clone();
    const d = dir.clone().normalize();
    mesh.position.copy(p);
    o.scene.add(mesh);
    const orb = {
      id: id || `ice-${team}-${Date.now()}-${seq++}`,
      kind,
      p,
      dir: d,
      speed: isUlt ? ICEMAGE_ULT_SPEED : isBarrage ? ICEMAGE_Q_SPEED : ICEMAGE_ORB_SPEED,
      traveled: 0,
      maxDist: ICEMAGE_ORB_MAX_DIST,
      homingR: isBarrage ? ICEMAGE_Q_HOMING_R : ICEMAGE_ORB_HOMING_R,
      dmg: isUlt ? ICEMAGE_ULT_DMG : isBarrage ? ICEMAGE_Q_DMG : ICEMAGE_ORB_DMG,
      slowSec: isUlt ? ICEMAGE_ULT_SLOW_SEC : 0,
      hitRadius: isUlt ? 1.15 : 0.78,
      team,
      ownerIsLocal,
      steered: !!steered,
      trail,
      isLeader: !!isLeader,
      trailIdx: 0,
      trailSampleAcc: 0,
      mesh,
    };
    orbs.push(orb);
    return orb;
  }

  function getChargeState() {
    if (!staffCharge) return null;
    return {
      mode: staffCharge.mode,
      elapsed: staffCharge.elapsed,
      duration: staffCharge.duration,
      remaining: Math.max(0, staffCharge.duration - staffCharge.elapsed),
      progress: Math.min(1, staffCharge.elapsed / Math.max(0.01, staffCharge.duration)),
      ready: staffCharge.ready,
    };
  }

  // Q Ability: Charges 6 snowballs into the Frost Staff over 1.0 s! Next LMB fires all 6 sequentially.
  function castBarrage() {
    staffCharge = { mode: 'q', elapsed: 0, duration: ICEMAGE_Q_CHARGE_SEC, ready: false };
    o.sound?.('novaPulse', o.camera.position, 0.75);
    return true;
  }

  // E Ability (8 pts): Charges the Giant Snowball into the Frost Staff over 1.5 s! Next LMB fires it.
  function castGiantSnowball() {
    staffCharge = { mode: 'e', elapsed: 0, duration: ICEMAGE_ULT_CHARGE_SEC, ready: false };
    o.sound?.('novaPulse', o.camera.position, 0.95);
    o.fx?.flash?.(o.camera.position.clone(), 0x38d9ff, 1.8, 0.25);
    return true;
  }

  // Unified LMB Attack:
  // - While charging Q (1.0 s) or X (1.5 s): waits until charge finishes (returns 'charging').
  // - When Q is charged & ready: launches Snowball #1 (steered by holding LMB!) + queues #2..#6 to follow #1's exact drawn trajectory!
  // - When X is charged & ready: launches the Giant Snowball (steered by holding LMB, 2x dmg + 4.5 s frost slow)!
  // - Otherwise: fires a normal steerable snow sphere (consumes 1 staff ammo).
  function firePrimary() {
    if (staffCharge && !staffCharge.ready) return 'charging';

    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.78).addScaledVector(right, 0.12).add(new THREE.Vector3(0, -0.06, 0));

    if (staffCharge?.mode === 'q' && staffCharge.ready) {
      staffCharge = null;
      if (steeredOrb) steeredOrb.steered = false;
      const trail = { points: [start.clone()], lastDir: dir.clone() };
      const leader = spawnOrb({
        kind: 'barrage',
        pos: start,
        dir,
        team: o.myTeam(),
        ownerIsLocal: true,
        steered: true,
        trail,
        isLeader: true,
      });
      steeredOrb = leader;
      barrageQueue = { left: ICEMAGE_Q_COUNT - 1, timer: ICEMAGE_Q_INTERVAL, team: o.myTeam(), trail, startPos: start.clone() };
      o.sound?.('novaPulse', start, 0.72);
      if (o.isMp()) o.send({ t: 'iceOrb', act: 'spawn', id: leader.id, kind: 'barrage', p: start.toArray(), d: dir.toArray() });
      return 'q';
    }

    if ((staffCharge?.mode === 'e' || staffCharge?.mode === 'x') && staffCharge.ready) {
      staffCharge = null;
      if (steeredOrb) steeredOrb.steered = false;
      const ultStart = o.camera.position.clone().addScaledVector(dir, 1.05).add(new THREE.Vector3(0, -0.05, 0));
      const orb = spawnOrb({ kind: 'ult', pos: ultStart, dir, team: o.myTeam(), ownerIsLocal: true, steered: true });
      steeredOrb = orb;
      o.sound?.('novaPulse', ultStart, 1.0);
      o.fx?.flash?.(ultStart, 0x38d9ff, 2.2, 0.28);
      if (o.isMp()) o.send({ t: 'iceOrb', act: 'spawn', id: orb.id, kind: 'ult', p: ultStart.toArray(), d: dir.toArray() });
      return 'e';
    }

    // Normal primary snow sphere
    if (steeredOrb && steeredOrb.kind === 'normal') steeredOrb.steered = false;
    const orb = spawnOrb({ kind: 'normal', pos: start, dir, team: o.myTeam(), ownerIsLocal: true, steered: true });
    steeredOrb = orb;
    o.sound?.('novaPulse', start, 0.45);
    if (o.isMp()) o.send({ t: 'iceOrb', act: 'spawn', id: orb.id, kind: 'normal', p: start.toArray(), d: dir.toArray() });
    return 'normal';
  }

  // Release LMB: stop steering the active orb so it continues on the trajectory the player set!
  function releaseSteer() {
    if (steeredOrb) {
      steeredOrb.steered = false;
      steeredOrb = null;
    }
  }

  function receiveOrb(m, team) {
    if (!m) return;
    if (m.act === 'spawn' && Array.isArray(m.p) && Array.isArray(m.d)) {
      spawnOrb({
        id: m.id,
        kind: m.kind === 'ult' ? 'ult' : m.kind === 'barrage' ? 'barrage' : 'normal',
        pos: new THREE.Vector3(...m.p),
        dir: new THREE.Vector3(...m.d),
        team,
        ownerIsLocal: false,
        steered: false,
      });
    } else if (m.act === 'steer' && typeof m.id === 'string' && Array.isArray(m.d)) {
      const orb = orbs.find((x) => x.id === m.id);
      if (orb) {
        if (Array.isArray(m.p)) orb.p.set(m.p[0], m.p[1], m.p[2]);
        orb.dir.set(m.d[0], m.d[1], m.d[2]).normalize();
      }
    }
  }

  function listEnemyTargets(team) {
    const out = [];
    for (const b of o.bots || []) {
      if (!b.alive || (b.team || 'red') === team || !b.g) continue;
      out.push({ kind: 'bot', bot: b, pos: b.g.position.clone().add(new THREE.Vector3(0, 1.05, 0)) });
    }
    const rems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    if (o.isMp()) {
      for (const r of rems) {
        if (!r || !r.alive || r.invulnerable || r.team === team || !r.g) continue;
        out.push({ kind: 'remote', remote: r, pos: r.g.position.clone().add(new THREE.Vector3(0, 1.05, 0)) });
      }
    }
    return out;
  }

  function findHomingTarget(orb, enemies) {
    let best = null;
    let bestDist = orb.homingR;
    for (const e of enemies) {
      const d = orb.p.distanceTo(e.pos);
      if (d < bestDist && !wallBlocked(orb.p, e.pos)) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  function shatterOrb(orb, hitPoint) {
    const isUlt = orb.kind === 'ult';
    o.fx?.sparks?.(hitPoint, null, 'heal', isUlt ? 28 : 12, isUlt ? 5.6 : 3.2);
    if (isUlt) o.fx?.flash?.(hitPoint, 0x38d9ff, 3.2, 0.34);
    spawnFrostBurst(hitPoint, isUlt ? 2.6 : 1.0, isUlt ? 0x38d9ff : 0x9ef4ff);
    o.sound?.(isUlt ? 'boom' : 'hit', hitPoint, isUlt ? 0.85 : 0.45);
    if (steeredOrb === orb) steeredOrb = null;
    disposeObj(orb.mesh);
  }

  function update(dt) {
    // 0. Advance Q (1.0 s) or X (1.5 s) staff charge-up animation!
    if (staffCharge && !staffCharge.ready) {
      staffCharge.elapsed = Math.min(staffCharge.duration, staffCharge.elapsed + dt);
      if (staffCharge.elapsed >= staffCharge.duration) {
        staffCharge.ready = true;
        o.sound?.('hit', null, 0.45);
        o.onChargeReady?.(staffCharge.mode);
      }
    }

    // 1. Spawn remaining Q Barrage follower snowballs (#2..#6) along Snowball #1's exact drawn trajectory!
    if (barrageQueue) {
      if (!o.playerAlive?.()) {
        barrageQueue = null;
      } else {
        barrageQueue.timer -= dt;
        if (barrageQueue.timer <= 0 && barrageQueue.left > 0) {
          barrageQueue.timer = ICEMAGE_Q_INTERVAL;
          barrageQueue.left--;
          const pts = barrageQueue.trail.points;
          const start = pts[0] ? pts[0].clone() : barrageQueue.startPos.clone();
          const initDir =
            pts.length >= 2
              ? pts[1].clone().sub(pts[0]).normalize()
              : barrageQueue.trail.lastDir.clone();
          const orb = spawnOrb({
            kind: 'barrage',
            pos: start,
            dir: initDir,
            team: barrageQueue.team,
            ownerIsLocal: true,
            steered: false,
            trail: barrageQueue.trail,
            isLeader: false,
          });
          o.sound?.('novaPulse', start, 0.34);
          if (o.isMp()) o.send({ t: 'iceOrb', act: 'spawn', id: orb.id, kind: 'barrage', p: start.toArray(), d: initDir.toArray() });
          if (barrageQueue.left <= 0) barrageQueue = null;
        }
      }
    }

    const steerAimPt = steeredOrb ? computeAimPointForSteer() : null;
    netSyncT -= dt;
    const sendSteerSync = netSyncT <= 0;
    if (sendSteerSync) netSyncT = 0.05;

    // 2. Advance every flying snow orb
    for (let i = orbs.length - 1; i >= 0; i--) {
      const orb = orbs[i];
      const enemies = listEnemyTargets(orb.team);
      const homingTarget = findHomingTarget(orb, enemies);

      if (homingTarget) {
        // Homing lock (-15% weaker turn rate: 16/14 -> 13.6/11.9)
        const desired = homingTarget.pos.clone().sub(orb.p).normalize();
        const turnRate = orb.kind === 'barrage' ? 13.6 : 11.9;
        orb.dir.lerp(desired, Math.min(1, dt * turnRate)).normalize();
      } else if (orb.steered && orb.ownerIsLocal && o.playerAlive?.() && steerAimPt) {
        // Player-controlled mid-flight steering while LMB is held (normal, Q leader #1, or X giant snowball)!
        const desired = steerAimPt.clone().sub(orb.p);
        if (desired.lengthSq() > 0.25) {
          desired.normalize();
          orb.dir.lerp(desired, Math.min(1, dt * 8.5)).normalize();
          if (sendSteerSync && o.isMp()) {
            o.send({ t: 'iceOrb', act: 'steer', id: orb.id, p: orb.p.toArray(), d: orb.dir.toArray() });
          }
        }
      } else if (orb.trail && !orb.isLeader) {
        // Follower snowballs (#2..#6) faithfully trace the EXACT 3D curved path drawn by Leader #1!
        const pts = orb.trail.points;
        while (orb.trailIdx < pts.length && orb.p.distanceTo(pts[orb.trailIdx]) < 0.75) {
          orb.trailIdx++;
        }
        if (orb.trailIdx < pts.length) {
          const desired = pts[orb.trailIdx].clone().sub(orb.p);
          if (desired.lengthSq() > 1e-4) {
            orb.dir.lerp(desired.normalize(), Math.min(1, dt * 18.0)).normalize();
            if (sendSteerSync && o.isMp()) {
              o.send({ t: 'iceOrb', act: 'steer', id: orb.id, p: orb.p.toArray(), d: orb.dir.toArray() });
            }
          }
        }
      }

      const stepDist = orb.speed * dt;
      // Check wall impact FIRST: disappears immediately on hitting any wall/solid!
      ray.set(orb.p, orb.dir);
      ray.far = stepDist + (orb.kind === 'ult' ? 0.32 : 0.14);
      const wallHit = ray.intersectObjects(o.solids || [], false)[0];
      if (wallHit) {
        if (orb.ownerIsLocal && wallHit.object?.userData?.sdBox) {
          o.damageSdBox?.(wallHit.object.userData.sdBox, orb.dmg);
          o.sound?.('hitmark');
        }
        shatterOrb(orb, wallHit.point.clone());
        orbs.splice(i, 1);
        continue;
      }

      const prevP = orb.p.clone();
      orb.p.addScaledVector(orb.dir, stepDist);
      orb.traveled += stepDist;

      // Record breadcrumbs along Leader #1's flight path so followers #2..#6 curve identically behind it!
      if (orb.isLeader && orb.trail) {
        orb.trailSampleAcc += stepDist;
        orb.trail.lastDir.copy(orb.dir);
        if (orb.trailSampleAcc >= 0.45 && orb.trail.points.length < 180) {
          orb.trailSampleAcc = 0;
          orb.trail.points.push(orb.p.clone());
        }
      }

      // Check enemy body hit along segment (prevP -> orb.p)
      let hitEnemy = null;
      for (const e of enemies) {
        // Closest point on flight segment to enemy torso
        const seg = orb.p.clone().sub(prevP);
        const segLenSq = Math.max(1e-6, seg.lengthSq());
        const tProj = THREE.MathUtils.clamp(e.pos.clone().sub(prevP).dot(seg) / segLenSq, 0, 1);
        const closest = prevP.clone().addScaledVector(seg, tProj);
        if (closest.distanceTo(e.pos) <= orb.hitRadius) {
          hitEnemy = e;
          break;
        }
      }

      if (hitEnemy) {
        if (orb.ownerIsLocal) {
          const wName = orb.kind === 'ult' ? 'ГИГАНТСКИЙ СНЕЖОК' : orb.kind === 'barrage' ? 'ГРАД СНЕЖКОВ' : 'СНЕЖНАЯ СФЕРА';
          if (hitEnemy.kind === 'bot') {
            if (orb.slowSec > 0 && !o.isGuest()) {
              hitEnemy.bot.slowTime = Math.max(hitEnemy.bot.slowTime || 0, orb.slowSec);
              hitEnemy.bot.frostTime = Math.max(hitEnemy.bot.frostTime || 0, orb.slowSec);
              hitEnemy.bot.stunColor = 0x38d9ff;
            }
            const killed = o.damageBot?.(hitEnemy.bot, orb.dmg, false, orb.dir, prevP, { weaponName: wName, slow: orb.slowSec });
            o.sound?.(killed ? 'kill' : 'hitmark');
          } else if (hitEnemy.kind === 'remote') {
            o.damageRemote?.(hitEnemy.remote.id, orb.dmg, wName, orb.slowSec);
            o.sound?.('hitmark');
          }
        }
        shatterOrb(orb, hitEnemy.pos.clone());
        orbs.splice(i, 1);
        continue;
      }

      // Check enemy generators / batteries
      if (orb.ownerIsLocal) {
        let hitGen = null;
        for (const g of o.generators || []) {
          if (g.health <= 0 || g.enemy !== (orb.team === 'blue')) continue;
          const gp = g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
          if (gp.distanceTo(orb.p) <= orb.hitRadius + 0.5) { hitGen = g; break; }
        }
        if (hitGen) {
          o.damageGen?.(hitGen, orb.dmg);
          shatterOrb(orb, orb.p.clone());
          orbs.splice(i, 1);
          continue;
        }
      }

      // Max travel range (70 m): shatter cleanly and disappear!
      if (orb.traveled >= orb.maxDist) {
        shatterOrb(orb, orb.p.clone());
        orbs.splice(i, 1);
        continue;
      }

      // Animate visual orb rotation & icy pulse
      orb.mesh.position.copy(orb.p);
      orb.mesh.rotation.y += dt * 5.0;
      orb.mesh.rotation.x += dt * 3.2;
      if (orb.mesh.userData?.ring) orb.mesh.userData.ring.rotation.z += dt * 6.5;
      if (orb.mesh.userData?.ring2) orb.mesh.userData.ring2.rotation.y -= dt * 5.2;
    }

    // 3. Animate frost shatter bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        o.scene.remove(b.ring);
        b.ring.geometry.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
      } else {
        const t = 1 - b.life / b.maxLife;
        b.ring.scale.setScalar(0.3 + t * b.radius);
        b.mat.opacity = (1 - t) * 0.85;
        b.ring.lookAt(o.camera.position);
      }
    }
  }

  // Called when IceMage dies: release steering & cancel un-fired staff charge,
  // while letting ALL already-launched snow spheres keep flying, homing, and dealing damage!
  function onOwnerDied() {
    releaseSteer();
    staffCharge = null;
    barrageQueue = null;
  }

  function reset() {
    steeredOrb = null;
    barrageQueue = null;
    staffCharge = null;
    while (orbs.length) disposeObj(orbs.pop().mesh);
    while (bursts.length) {
      const b = bursts.pop();
      o.scene.remove(b.ring);
      b.ring.geometry.dispose();
      b.mat.dispose();
    }
  }

  return {
    firePrimary,
    releaseSteer,
    castBarrage,
    castGiantSnowball,
    getChargeState,
    receiveOrb,
    update,
    onOwnerDied,
    reset,
    isSteering: () => !!steeredOrb,
    inspect: () => ({
      orbs: orbs.map((x) => ({ kind: x.kind, traveled: x.traveled, steered: x.steered, homingR: x.homingR, dmg: x.dmg, isLeader: x.isLeader })),
      barrageLeft: barrageQueue ? barrageQueue.left : 0,
      charge: getChargeState(),
      steering: !!steeredOrb,
    }),
  };
}
