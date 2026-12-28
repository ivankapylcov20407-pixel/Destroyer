// Tesak ("ТЕСАК") hero kit:
// - Primary: Dual Mechanical Iron Fists (3-hit combo: Right Punch 100 -> Left Punch 100 -> Uppercut 150)
// - Q: Mechanical Grappling Hook (20 m) — pulls enemy in -> automatic Left-Hand Uppercut (150 dmg + 14 m lobbed arc!),
//   OR latches onto walls/ceilings to pull Tesak directly to that surface!
// - Fall damage (Tesak-specific): 0 dmg <= 12 m; linear 0..300 dmg from 12 m up to Gem Grab highest point (18.5 m)!
// - X: Mighty Leap — DinoDed-style parabolic arc + 8 m landing ring; 8 m AoE slam (200 dmg) + 8 s 50% Lifesteal!
import * as THREE from 'three';
import { buildMechanicalGauntlet } from './agent-weapons.js';
import { GEM_MAX_FOOT_Y } from './gem-grab.js';

export const TESAK_PUNCH_DMG = [80, 80, 120];
export const TESAK_PUNCH_RATE_MS = [288, 288, 416]; // -20% punch time (was [360, 360, 520])
export const TESAK_PUNCH_REACH = 3.5;

export const TESAK_HOOK_COST = 5;
export const TESAK_HOOK_LENGTH = Math.ceil(20.0 * 1.15); // +15% rounded up to whole units -> 23 m!
export const TESAK_HOOK_OUT_SPEED = 64.0;
export const TESAK_HOOK_RETRACT_SPEED = 56.0;
export const TESAK_HOOK_PULL_SPEED = 32.0;
export const TESAK_HOOK_UPPERCUT_DMG = 150;
export const TESAK_HOOK_STUN_SEC = 3.0;        // +1 s stun (2.0 -> 3.0 s) after hook uppercut!
// Straight vertical upward launch (no horizontal knockback away from Tesak!):
export const TESAK_HOOK_THROW_DIST = 0.0;
export const TESAK_HOOK_THROW_VY = 12.9;
export const TESAK_HOOK_THROW_VH = 0.0;

export const TESAK_FALL_SAFE_HEIGHT = 12.0;
export const TESAK_FALL_MAX_HEIGHT = GEM_MAX_FOOT_Y; // 18.5 m — exact highest foot point in Gem Grab!
export const TESAK_FALL_MAX_DMG = 150;               // Halved fall damage at all heights (0..150 dmg from 12..18.5 m!)

export const TESAK_ULT_RADIUS = 8.0;
export const TESAK_ULT_DMG = 200;
export const TESAK_ULT_MAX_RANGE = Math.ceil(27.0 * 1.15); // +15% rounded up to whole units -> 32 m!
export const TESAK_LIFESTEAL_DURATION = 8.0;
export const TESAK_LIFESTEAL_RATIO = 0.35;           // 35% of damage dealt returned as healing for 8 s!

const LEAP_GRAVITY = 16.0;

// Uniform linear fall damage for Tesak: 0 dmg <= 12 m, smoothly 0..300 from 12 m up to Gem Grab max height (18.5 m).
export function computeTesakFallDamage(fallHeight) {
  if (!Number.isFinite(fallHeight) || fallHeight <= TESAK_FALL_SAFE_HEIGHT) return 0;
  const span = Math.max(0.01, TESAK_FALL_MAX_HEIGHT - TESAK_FALL_SAFE_HEIGHT);
  const frac = Math.min(1, Math.max(0, (fallHeight - TESAK_FALL_SAFE_HEIGHT) / span));
  return Math.round(TESAK_FALL_MAX_DMG * frac);
}

// Compute ballistic launch velocity for Tesak's Ultimate X Mighty Leap so he lands cleanly on `target`!
// Scales flight time smoothly with horizontal distance: near-instant slam right under your feet (~0.12 s),
// up to the full 1.22 s arc at maximum 32 m range!
export function computeTesakLeapVelocity(start, target, g = LEAP_GRAVITY) {
  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const dy = target.y - start.y;
  const horiz = Math.hypot(dx, dz);
  const distFrac = THREE.MathUtils.clamp(horiz / TESAK_ULT_MAX_RANGE, 0, 1);
  const flightTime = THREE.MathUtils.clamp(0.12 + (1.22 - 0.12) * Math.pow(distFrac, 0.85) + Math.max(0, dy) * 0.03, 0.12, 1.22);
  // Account for slight air drag (exp(-1.15*dt)) vs direct flight — ult leap uses drag-free ballistic velocity in main loop!
  const vx = dx / flightTime;
  const vz = dz / flightTime;
  const vy = (dy + 0.5 * g * flightTime * flightTime) / flightTime;
  return { vx, vy, vz, flightTime };
}

// First-person viewmodel: Dual Oversized Mechanical Iron Gauntlets + neon-green cuffs + muscular golden forearms!
export function buildTesakFistsViewmodel() {
  const root = new THREE.Group();
  root.name = 'TesakFistsViewmodel';

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.55, metalness: 0.05 });
  const cuffMat = new THREE.MeshStandardMaterial({
    color: 0x5be823,
    emissive: 0x22780c,
    emissiveIntensity: 0.28,
    roughness: 0.35,
    metalness: 0.15,
  });

  const makeArm = (side) => {
    const pivot = new THREE.Group();
    const g = buildMechanicalGauntlet(side);
    // Rotate so knuckles (+Z in local gauntlet space) point forward along -Z in camera space!
    g.rotation.set(0.14, Math.PI + side * 0.16, side * -0.10);
    g.scale.setScalar(1.22);
    pivot.add(g);

    // Neon-green wrist cuff + muscular golden forearm extending off-screen
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.112, 0.095, 14), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 0.03, -0.05, 0.25);
    pivot.add(cuff);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.28, 6, 12), skinMat);
    forearm.rotation.set(Math.PI / 2 - 0.18, 0, side * -0.14);
    forearm.position.set(side * 0.08, -0.12, 0.44);
    pivot.add(forearm);

    pivot.userData.gauntlet = g;
    pivot.traverse((m) => {
      if (m.isMesh) {
        m.frustumCulled = false;
        m.castShadow = false;
      }
    });
    return pivot;
  };

  const leftPivot = makeArm(-1);
  const rightPivot = makeArm(1);
  leftPivot.position.set(-0.34, -0.34, -0.56);
  rightPivot.position.set(0.34, -0.34, -0.56);
  root.add(leftPivot, rightPivot);

  root.userData.leftPivot = leftPivot;
  root.userData.rightPivot = rightPivot;
  root.userData.lampMats = [
    ...(leftPivot.userData.gauntlet?.userData?.lampMats || []),
    ...(rightPivot.userData.gauntlet?.userData?.lampMats || []),
  ];
  root.userData.needles = [
    leftPivot.userData.gauntlet?.userData?.needle,
    rightPivot.userData.gauntlet?.userData?.needle,
  ].filter(Boolean);
  return root;
}

// Smoothly animates all 3 primary combo punches (right, left, uppercut) + hook launch + left-hand hook uppercut + ult leap + lifesteal lamp pulse!
export function animateTesakFistsViewmodel(vm, state, t) {
  if (!vm?.userData?.leftPivot || !vm?.userData?.rightPivot) return;
  const L = vm.userData.leftPivot;
  const R = vm.userData.rightPivot;

  const bob = Math.sin(t * 2.8) * 0.012;
  const sway = Math.cos(t * 1.9) * 0.008;
  // Base idle brawler guard stance
  L.position.set(-0.34 + sway, -0.33 + bob, -0.56);
  L.rotation.set(0.08, 0.16, -0.08);
  R.position.set(0.34 - sway, -0.33 - bob * 0.8, -0.56);
  R.rotation.set(0.08, -0.16, 0.08);

  const anim = state?.anim;
  if (anim && anim.dur > 0 && anim.elapsed < anim.dur) {
    const u = THREE.MathUtils.clamp(anim.elapsed / anim.dur, 0, 1);
    if (anim.kind === 'right') {
      // 1. Right straight/hook punch: crisp coil -> explosive forward smash -> smooth recover
      const thrust = u < 0.22 ? -(u / 0.22) * 0.16 : u < 0.48 ? Math.sin(((u - 0.22) / 0.26) * (Math.PI / 2)) : Math.cos(((u - 0.48) / 0.52) * (Math.PI / 2));
      const snap = Math.max(0, thrust);
      R.position.x = 0.34 - snap * 0.26;
      R.position.y = -0.33 + snap * 0.14;
      R.position.z = -0.56 - thrust * 0.52;
      R.rotation.x = 0.08 - snap * 0.24;
      R.rotation.y = -0.16 + snap * 0.42;
      R.rotation.z = 0.08 + snap * 0.72;
      // Left fist pulls back into guard
      L.position.z = -0.56 + snap * 0.12;
      L.position.x = -0.34 - snap * 0.05;
    } else if (anim.kind === 'left') {
      // 2. Left straight/hook punch
      const thrust = u < 0.22 ? -(u / 0.22) * 0.16 : u < 0.48 ? Math.sin(((u - 0.22) / 0.26) * (Math.PI / 2)) : Math.cos(((u - 0.48) / 0.52) * (Math.PI / 2));
      const snap = Math.max(0, thrust);
      L.position.x = -0.34 + snap * 0.26;
      L.position.y = -0.33 + snap * 0.14;
      L.position.z = -0.56 - thrust * 0.52;
      L.rotation.x = 0.08 - snap * 0.24;
      L.rotation.y = 0.16 - snap * 0.42;
      L.rotation.z = -0.08 - snap * 0.72;
      R.position.z = -0.56 + snap * 0.12;
      R.position.x = 0.34 + snap * 0.05;
    } else if (anim.kind === 'uppercut') {
      // 3. Heavy Combo Uppercut (150 dmg): deep low dip -> explosive rising arc right up the middle!
      if (u < 0.28) {
        const p = u / 0.28;
        R.position.set(0.34 - p * 0.14, -0.33 - p * 0.26, -0.56 + p * 0.08);
        R.rotation.set(0.08 + p * 0.45, -0.16 + p * 0.22, 0.08 + p * 0.45);
      } else if (u < 0.62) {
        const p = Math.sin(((u - 0.28) / 0.34) * (Math.PI / 2));
        R.position.set(0.20 - p * 0.16, -0.59 + p * 0.74, -0.48 - p * 0.44);
        R.rotation.set(0.53 + p * 0.78, 0.06 + p * 0.18, 0.53 - p * 0.25);
        L.position.set(-0.34 - p * 0.08, -0.33 - p * 0.06, -0.56 + p * 0.14);
      } else {
        const p = (u - 0.62) / 0.38;
        R.position.set(0.04 + p * 0.30, 0.15 - p * 0.48, -0.92 + p * 0.36);
        R.rotation.set(1.31 * (1 - p) + 0.08 * p, 0.24 * (1 - p) - 0.16 * p, 0.28 * (1 - p) + 0.08 * p);
      }
    } else if (anim.kind === 'hookUppercut') {
      // Hook Follow-Up: Specifically LEFT-HAND Mechanical Iron Fist Uppercut from below!
      if (u < 0.22) {
        const p = u / 0.22;
        L.position.set(-0.34 + p * 0.15, -0.33 - p * 0.28, -0.56 + p * 0.08);
        L.rotation.set(0.08 + p * 0.48, 0.16 - p * 0.24, -0.08 - p * 0.52);
      } else if (u < 0.60) {
        const p = Math.sin(((u - 0.22) / 0.38) * (Math.PI / 2));
        L.position.set(-0.19 + p * 0.20, -0.61 + p * 0.80, -0.48 - p * 0.48);
        L.rotation.set(0.56 + p * 0.82, -0.08 - p * 0.18, -0.60 + p * 0.30);
        R.position.set(0.34 + p * 0.09, -0.33 - p * 0.06, -0.56 + p * 0.14);
      } else {
        const p = (u - 0.60) / 0.40;
        L.position.set(0.01 - p * 0.35, 0.19 - p * 0.52, -0.96 + p * 0.40);
        L.rotation.set(1.38 * (1 - p) + 0.08 * p, -0.26 * (1 - p) + 0.16 * p, -0.30 * (1 - p) - 0.08 * p);
      }
    }
  }

  // While hook is extended/pulling, right gauntlet stays aimed forward emitting the chain!
  if (state?.hookActive) {
    R.position.set(0.20, -0.24, -0.78);
    R.rotation.set(-0.08, 0.12, 0.16);
  }

  // While aiming Ultimate X leap: both fists tense low in power-jump stance!
  if (state?.ultAiming) {
    const pulse = Math.sin(t * 10) * 0.015;
    L.position.set(-0.38, -0.42 + pulse, -0.48);
    R.position.set(0.38, -0.42 + pulse, -0.48);
    L.rotation.set(-0.35, 0.26, -0.22);
    R.rotation.set(-0.35, -0.26, 0.22);
  } else if (state?.ultLeaping) {
    // Mid-air superhero slam pose: both fists raised high ready to crush the ground!
    L.position.set(-0.28, -0.08, -0.68);
    R.position.set(0.28, -0.08, -0.68);
    L.rotation.set(0.55, 0.28, -0.32);
    R.rotation.set(0.55, -0.28, 0.32);
  }

  // Animate pressure dial needles & mechanical indicator lamps (glow bright emerald-lime during 8 s Lifesteal!)
  const lifestealOn = (state?.lifestealTime || 0) > 0;
  const lampPulse = 0.5 + 0.5 * Math.sin(t * (lifestealOn ? 11 : 4.5));
  const lampMats = vm.userData.lampMats || [];
  for (let i = 0; i < lampMats.length; i++) {
    const m = lampMats[i];
    if (!m?.color) continue;
    if (lifestealOn) {
      m.color.setHex(i % 2 === 0 ? 0x5eff7a : 0xc8ff6b);
      if ('emissive' in m && m.emissive) {
        m.emissive.setHex(0x34e85a);
        m.emissiveIntensity = 1.6 + lampPulse * 0.9;
      }
    } else {
      m.color.setHex(i % 5 === 0 ? 0x5beaff : i % 5 === 4 ? 0x63ff59 : 0xdff9ff);
      if ('emissive' in m && m.emissive) {
        m.emissive.setHex(0x1fc4ff);
        m.emissiveIntensity = 1.25 + lampPulse * 0.4;
      }
    }
  }
  const needles = vm.userData.needles || [];
  for (let i = 0; i < needles.length; i++) {
    needles[i].rotation.z = (lifestealOn ? 1.15 : -0.45) + Math.sin(t * (lifestealOn ? 18 : 5) + i) * (lifestealOn ? 0.35 : 0.14);
  }
}

export function createTesakAgent(o) {
  const ray = new THREE.Raycaster();
  const vFwd = new THREE.Vector3();
  const vRight = new THREE.Vector3();
  const vUp = new THREE.Vector3(0, 1, 0);
  const vTmp = new THREE.Vector3();
  const vTmp2 = new THREE.Vector3();
  const vSeg = new THREE.Vector3();

  // ── 1. Primary 3-hit combo + animation state ──
  let comboStep = 0; // 0 = Right (100), 1 = Left (100), 2 = Uppercut (150)
  let comboResetT = 0;
  let anim = null; // { kind, elapsed, dur }

  // ── 2. 8-second post-ult Lifesteal buff (50% of damage dealt healed back!) ──
  let lifestealTime = 0;

  // ── 3. Q Mechanical Grappling Hook (20 m) ──
  // state: null | { phase: 'out'|'pullEnemy'|'pullSelf'|'retract', pos, dir, traveled, startPos, target, anchor, timer }
  let hook = null;
  const hookGroup = new THREE.Group();
  hookGroup.visible = false;
  // 3-prong mechanical claw tip
  const clawHead = new THREE.Group();
  const clawBronze = new THREE.MeshStandardMaterial({ color: 0xc89a4e, roughness: 0.3, metalness: 0.85 });
  const clawSteel = new THREE.MeshStandardMaterial({ color: 0x3b4858, roughness: 0.35, metalness: 0.85 });
  const clawGlow = new THREE.MeshBasicMaterial({ color: 0x5beaff });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 10), clawSteel);
  hub.rotation.x = Math.PI / 2;
  clawHead.add(hub);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), clawGlow);
  core.position.z = 0.08;
  clawHead.add(core);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.30, 5), clawBronze);
    prong.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.14);
    prong.rotation.set(Math.PI / 2 + Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
    clawHead.add(prong);
  }
  clawHead.traverse((m) => (m.raycast = () => {}));
  // Taut mechanical steel chain mesh (stretched dynamically between gauntlet & clawHead!)
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0xaab7c4,
    emissive: 0x226880,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.88,
  });
  const chainMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 8), chainMat);
  chainMesh.raycast = () => {};
  hookGroup.add(clawHead, chainMesh);
  o.scene.add(hookGroup);

  // Remote visual-only hook beams for multiplayer spectators
  const remoteHooks = [];

  // ── 4. Ultimate X Mighty Leap Aim Preview (DinoDed-style parabolic arc + 8 m ring!) ──
  let ultAiming = false;
  const ultTarget = new THREE.Vector3();
  let ultLeap = null; // { vx, vy, vz, elapsed, maxTime }

  const aimGroup = new THREE.Group();
  aimGroup.visible = false;
  const ARC_PTS = 26;
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC_PTS * 3), 3));
  const arcMat = new THREE.LineBasicMaterial({ color: 0x6dff42, transparent: true, opacity: 0.92, depthTest: true });
  const arcLine = new THREE.Line(arcGeo, arcMat);
  arcLine.frustumCulled = false;
  arcLine.raycast = () => {};
  aimGroup.add(arcLine);

  const ringGroup = new THREE.Group();
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x5be823,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(TESAK_ULT_RADIUS - 0.28, TESAK_ULT_RADIUS, 48), outerRingMat);
  outerRing.rotation.x = -Math.PI / 2;
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0x5be823,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fillDisc = new THREE.Mesh(new THREE.CircleGeometry(TESAK_ULT_RADIUS - 0.28, 40), fillMat);
  fillDisc.rotation.x = -Math.PI / 2;
  const centerDot = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe44d, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }),
  );
  centerDot.rotation.x = -Math.PI / 2;
  ringGroup.add(outerRing, fillDisc, centerDot);
  ringGroup.traverse((m) => (m.raycast = () => {}));
  aimGroup.add(ringGroup);
  o.scene.add(aimGroup);

  // Expanding shockwave / uppercut VFX list
  const vfxList = [];

  function spawnShockwave(pos, maxR, color = 0x5be823, dur = 0.48) {
    const g = new THREE.Group();
    g.position.copy(pos);
    g.position.y += 0.12;
    const rMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.0, 40), rMat);
    ring.rotation.x = -Math.PI / 2;
    const dMat = new THREE.MeshBasicMaterial({
      color: 0xffe44d,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), dMat);
    g.add(ring, dome);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    vfxList.push({ g, rMat, dMat, age: 0, dur, maxR });
  }

  function spawnUppercutArc(pos, fwd) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const yaw = Math.atan2(fwd.x, fwd.z);
    g.rotation.y = yaw;
    const mat = new THREE.MeshBasicMaterial({
      color: 0x5beaff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.11, 8, 22, Math.PI * 0.95), mat);
    arc.rotation.y = Math.PI / 2;
    arc.rotation.z = -Math.PI * 0.42;
    g.add(arc);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    vfxList.push({ g, rMat: mat, dMat: null, age: 0, dur: 0.28, maxR: 1.9, rise: 3.2 });
  }

  function triggerLifesteal(dealtDmg) {
    if (lifestealTime <= 0 || dealtDmg <= 0) return;
    const heal = Math.round(dealtDmg * TESAK_LIFESTEAL_RATIO);
    if (heal > 0) o.healLocal?.(heal);
  }

  function rightHandWorldPos(out) {
    o.camera.getWorldDirection(vFwd);
    vRight.crossVectors(vFwd, vUp).normalize();
    out.copy(o.camera.position)
      .addScaledVector(vFwd, 0.55)
      .addScaledVector(vRight, 0.30);
    out.y -= 0.22;
    return out;
  }

  function updateChainMesh(fromPos, toPos) {
    vSeg.subVectors(toPos, fromPos);
    const len = Math.max(0.02, vSeg.length());
    chainMesh.position.copy(fromPos).add(toPos).multiplyScalar(0.5);
    chainMesh.scale.set(1, len, 1);
    chainMesh.quaternion.setFromUnitVectors(vUp, vSeg.clone().divideScalar(len));
    clawHead.position.copy(toPos);
    clawHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), vSeg.clone().divideScalar(len));
  }

  // ── PRIMARY: 3-HIT MECHANICAL FIST COMBO (Right 100 -> Left 100 -> Uppercut 150) ──
  function performPunch() {
    if (!o.playerAlive()) return null;
    const step = comboStep;
    const dmg = TESAK_PUNCH_DMG[step];
    const kind = step === 0 ? 'right' : step === 1 ? 'left' : 'uppercut';
    const rateMs = TESAK_PUNCH_RATE_MS[step];
    anim = { kind, elapsed: 0, dur: (step === 2 ? 0.48 : 0.33) * 0.8 };
    comboStep = (comboStep + 1) % 3;
    comboResetT = 1.45;

    o.camera.getWorldDirection(vFwd);
    const origin = o.camera.position.clone();
    const reach = step === 2 ? TESAK_PUNCH_REACH + 0.25 : TESAK_PUNCH_REACH;
    const myTeam = o.myTeam();

    let hitSomething = false;
    let totalEnemyDmg = 0;

    // 1. Check enemy bots in frontal melee arc
    const bots = o.bots || [];
    let bestBot = null;
    let bestBotDist = Infinity;
    for (const b of bots) {
      if (!b?.alive || b.team === myTeam) continue;
      const by = b.g.position.y + (b.jumpY || 0) + 0.95;
      vTmp.set(b.g.position.x, by, b.g.position.z).sub(origin);
      const dist = vTmp.length();
      if (dist > reach) continue;
      const dot = dist > 0.01 ? vTmp.dot(vFwd) / dist : 1;
      if (dist > 1.35 && dot < 0.42) continue;
      if (o.canSeeTarget && !o.canSeeTarget(origin, new THREE.Vector3(b.g.position.x, by, b.g.position.z))) continue;
      if (dist < bestBotDist) {
        bestBotDist = dist;
        bestBot = b;
      }
    }
    if (bestBot) {
      hitSomething = true;
      totalEnemyDmg += dmg;
      const hitPos = new THREE.Vector3(bestBot.g.position.x, bestBot.g.position.y + (bestBot.jumpY || 0) + 1.0, bestBot.g.position.z);
      o.damageBot?.(bestBot, dmg, false, vFwd.clone(), origin, { weaponName: 'КУЛАКИ' });
      o.fx?.flash?.(hitPos, step === 2 ? 0xffe44d : 0x5beaff, step === 2 ? 1.5 : 1.0, 0.16);
      if (step === 2) {
        // Combo finisher uppercut gives a juicy upward pop!
        const hDir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
        if (hDir.lengthSq() > 0.001) hDir.normalize();
        o.applyBotBlastImpulse?.(bestBot, { vx: hDir.x * 5.2, vy: 6.2, vz: hDir.z * 5.2 });
        spawnUppercutArc(hitPos, vFwd);
      }
    }

    // 2. Check enemy remote players (MP)
    const remotes = o.remotes?.() || [];
    for (const r of remotes) {
      if (!r?.alive || r.invulnerable || r.team === myTeam || !r.g) continue;
      const rPos = new THREE.Vector3(r.g.position.x, r.g.position.y + 1.0, r.g.position.z);
      vTmp.subVectors(rPos, origin);
      const dist = vTmp.length();
      if (dist > reach) continue;
      const dot = dist > 0.01 ? vTmp.dot(vFwd) / dist : 1;
      if (dist > 1.35 && dot < 0.42) continue;
      if (o.canSeeTarget && !o.canSeeTarget(origin, rPos)) continue;
      hitSomething = true;
      totalEnemyDmg += dmg;
      const kb = step === 2 ? [vFwd.x * 5.2, 6.2, vFwd.z * 5.2] : null;
      o.damageRemote?.(r, dmg, 'КУЛАКИ', kb);
      o.fx?.flash?.(rPos, step === 2 ? 0xffe44d : 0x5beaff, step === 2 ? 1.5 : 1.0, 0.16);
      if (step === 2) spawnUppercutArc(rPos, vFwd);
      break;
    }

    // 3. Check enemy generators / batteries if no enemy hit
    if (!hitSomething) {
      for (const gen of o.generators || []) {
        if (!gen || gen.health <= 0) continue;
        const isEnemyGen = gen.enemy === (myTeam === 'blue');
        if (!isEnemyGen || !gen.g) continue;
        const gPos = new THREE.Vector3();
        gen.g.getWorldPosition(gPos);
        gPos.y += 1.0;
        const dist = origin.distanceTo(gPos);
        if (dist > reach + 0.8) continue;
        vTmp.subVectors(gPos, origin).normalize();
        if (vTmp.dot(vFwd) < 0.45) continue;
        hitSomething = true;
        o.damageGenerator?.(gen, dmg);
        o.fx?.flash?.(gPos, 0x5beaff, 1.1, 0.14);
        break;
      }
    }
    if (!hitSomething) {
      for (const bx of o.getSdBoxes?.() || []) {
        const bPos = new THREE.Vector3(bx.x, 1.0, bx.z);
        const dist = origin.distanceTo(bPos);
        if (dist > reach + 1.0) continue;
        vTmp.subVectors(bPos, origin).normalize();
        if (dist > 1.5 && vTmp.dot(vFwd) < 0.42) continue;
        hitSomething = true;
        o.damageSdBox?.(bx, dmg);
        o.fx?.flash?.(bPos, 0x5beaff, 1.1, 0.14);
        break;
      }
    }

    // 4. Lifesteal 50% on successful enemy hit during 8 s post-ult window!
    if (totalEnemyDmg > 0) {
      triggerLifesteal(totalEnemyDmg);
    }

    o.sound?.(hitSomething ? (step === 2 ? 'explosion' : 'hit') : 'knife', null, hitSomething ? 0.62 : 0.72);
    return { dmg, step, kind, rateMs, hit: hitSomething };
  }

  // ── Q: MECHANICAL GRAPPLING HOOK (20 m) ──
  function castHook() {
    if (!o.playerAlive() || hook) return false;
    o.camera.getWorldDirection(vFwd);
    const start = rightHandWorldPos(new THREE.Vector3());
    // Aim hook straight toward exact crosshair point up to 20 m
    const aimPoint = o.camera.position.clone().addScaledVector(vFwd, TESAK_HOOK_LENGTH);
    const dir = aimPoint.sub(start).normalize();
    hook = {
      phase: 'out',
      pos: start.clone(),
      prevPos: start.clone(),
      dir,
      traveled: 0,
      target: null, // { kind: 'bot'|'remote', ref }
      anchor: null,
      anchorNormal: null,
      timer: 0,
    };
    hookGroup.visible = true;
    updateChainMesh(start, start.clone().addScaledVector(dir, 0.35));
    o.sound?.('knife', null, 0.85);
    if (o.isMp?.()) {
      o.send?.({ t: 'tesakHook', kind: 'cast', s: start.toArray(), d: dir.toArray() });
    }
    return true;
  }

  function cancelHook() {
    hook = null;
    hookGroup.visible = false;
  }

  function deliverHookLeftUppercut(target) {
    // Automatic LEFT-HAND iron fist uppercut from below: 150 dmg + straight UP launch (no push away!) + 3.0 s stun!
    anim = { kind: 'hookUppercut', elapsed: 0, dur: 0.44 };
    o.camera.getWorldDirection(vFwd);
    const hDir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
    if (hDir.lengthSq() < 0.001) hDir.set(0, 0, -1);
    else hDir.normalize();

    const imp = {
      vx: 0,
      vy: TESAK_HOOK_THROW_VY,
      vz: 0,
    };

    const origin = o.camera.position.clone();
    if (target.kind === 'bot' && target.ref?.alive) {
      const b = target.ref;
      const hitPos = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 1.0, b.g.position.z);
      b.slowTime = Math.max(b.slowTime || 0, TESAK_HOOK_STUN_SEC);
      b.stunColor = 0x5beaff;
      o.damageBot?.(b, TESAK_HOOK_UPPERCUT_DMG, false, hDir, origin, { weaponName: 'КРЮК ТЕСАКА', slow: TESAK_HOOK_STUN_SEC });
      o.applyBotBlastImpulse?.(b, imp);
      triggerLifesteal(TESAK_HOOK_UPPERCUT_DMG);
      spawnUppercutArc(hitPos, hDir);
      o.fx?.flash?.(hitPos, 0x5beaff, 2.0, 0.25);
    } else if (target.kind === 'remote' && target.ref?.alive) {
      const r = target.ref;
      const hitPos = new THREE.Vector3(r.g.position.x, r.g.position.y + 1.0, r.g.position.z);
      o.damageRemote?.(r, TESAK_HOOK_UPPERCUT_DMG, 'КРЮК ТЕСАКА', [imp.vx, imp.vy, imp.vz], TESAK_HOOK_STUN_SEC);
      triggerLifesteal(TESAK_HOOK_UPPERCUT_DMG);
      spawnUppercutArc(hitPos, hDir);
      o.fx?.flash?.(hitPos, 0x5beaff, 2.0, 0.25);
    }

    o.onCameraKick?.(0.14);
    o.sound?.('explosion', null, 0.72);
    o.notify?.('ТЕСАК · АППЕРКОТ ЛЕВОЙ (150 УР. · ВВЕРХ · СТАН 3 С)!');
  }

  // Called by main.js during player movement to pull Tesak toward a hooked wall/ceiling!
  function getSelfGrappleMotion(dt) {
    if (!hook || hook.phase !== 'pullSelf' || !hook.anchor) return null;
    const eye = o.camera.position;
    vTmp.subVectors(hook.anchor, eye);
    const dist = vTmp.length();
    // Stop cleanly right before the wall/ceiling surface (never clip inside!)
    const stopDist = hook.anchorNormal && hook.anchorNormal.y < -0.5 ? 0.45 : 1.15;
    hook.timer += dt;
    if (dist <= stopDist || hook.timer >= 1.05) {
      const releaseVel = vTmp.clone().normalize().multiplyScalar(Math.min(7.5, TESAK_HOOK_PULL_SPEED * 0.22));
      cancelHook();
      return { done: true, releaseVel };
    }
    const step = Math.min(dist - stopDist * 0.7, TESAK_HOOK_PULL_SPEED * dt);
    vTmp.normalize().multiplyScalar(Math.max(0, step));
    return { done: false, dx: vTmp.x, dy: vTmp.y, dz: vTmp.z };
  }

  function releaseSelfGrappleWithHop() {
    if (!hook || hook.phase !== 'pullSelf') return false;
    cancelHook();
    return true;
  }

  // ── ULTIMATE X: MIGHTY LEAP (DinoDed-style parabolic targeting + 8 m slam + 8 s 50% Lifesteal!) ──
  function computeUltAimPoint() {
    o.camera.getWorldDirection(vFwd);
    const eye = o.camera.position;
    ray.set(eye, vFwd);
    ray.far = TESAK_ULT_MAX_RANGE;
    const solids = o.solids || [];
    const hits = solids.length ? ray.intersectObjects(solids, true) : [];
    let pt = null;
    if (hits.length) {
      const h = hits[0];
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : vUp;
      if (n.y > 0.45) {
        pt = h.point.clone();
      } else {
        // Hit a vertical wall -> step slightly back and project down to ground
        pt = h.point.clone().addScaledVector(n, 0.95);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 0.5) : 0;
      }
    } else if (vFwd.y < -0.04) {
      const tFloor = (0 - eye.y) / vFwd.y;
      if (tFloor > 0.5 && tFloor <= TESAK_ULT_MAX_RANGE) {
        pt = eye.clone().addScaledVector(vFwd, tFloor);
        pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, 0.5) : 0;
      }
    }
    if (!pt) {
      const hDir = new THREE.Vector3(vFwd.x, 0, vFwd.z);
      if (hDir.lengthSq() < 0.001) hDir.set(0, 0, -1);
      else hDir.normalize();
      const pitchClamp = THREE.MathUtils.clamp(vFwd.y, -0.7, 0.65);
      const range = THREE.MathUtils.clamp(14 + pitchClamp * 18, 4.5, TESAK_ULT_MAX_RANGE);
      pt = new THREE.Vector3(eye.x + hDir.x * range, 0, eye.z + hDir.z * range);
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, o.getJy() + 1.5) : 0;
    }
    // Clamp horizontal distance to TESAK_ULT_MAX_RANGE
    const hdx = pt.x - eye.x;
    const hdz = pt.z - eye.z;
    const hd = Math.hypot(hdx, hdz);
    if (hd > TESAK_ULT_MAX_RANGE) {
      const s = TESAK_ULT_MAX_RANGE / hd;
      pt.x = eye.x + hdx * s;
      pt.z = eye.z + hdz * s;
      pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, pt.y + 1) : 0;
    }
    return pt;
  }

  function updateUltAimPreview() {
    if (!ultAiming) {
      aimGroup.visible = false;
      return;
    }
    const target = computeUltAimPoint();
    ultTarget.copy(target);
    const footStart = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const { vx, vy, vz, flightTime } = computeTesakLeapVelocity(footStart, target);
    const arr = arcGeo.attributes.position.array;
    for (let i = 0; i < ARC_PTS; i++) {
      const f = i / (ARC_PTS - 1);
      const t = f * flightTime;
      arr[i * 3] = footStart.x + vx * t;
      arr[i * 3 + 1] = Math.max(0.08, footStart.y + vy * t - 0.5 * LEAP_GRAVITY * t * t + 0.35);
      arr[i * 3 + 2] = footStart.z + vz * t;
    }
    arcGeo.attributes.position.needsUpdate = true;
    ringGroup.position.set(target.x, target.y + 0.08, target.z);
    aimGroup.visible = true;
  }

  function startUltAim() {
    if (!o.playerAlive() || ultLeap) return false;
    ultAiming = true;
    updateUltAimPreview();
    return true;
  }

  function cancelUltAim() {
    ultAiming = false;
    aimGroup.visible = false;
  }

  function releaseUltAim() {
    if (!ultAiming) return null;
    updateUltAimPreview();
    ultAiming = false;
    aimGroup.visible = false;
    const footStart = new THREE.Vector3(o.camera.position.x, o.getJy(), o.camera.position.z);
    const vel = computeTesakLeapVelocity(footStart, ultTarget);
    ultLeap = {
      vx: vel.vx,
      vy: vel.vy,
      vz: vel.vz,
      elapsed: 0,
      flightTime: vel.flightTime,
      target: ultTarget.clone(),
    };
    o.sound?.('jump', null, 1.0);
    return { ...vel, target: ultTarget.clone() };
  }

  function onUltLanded(landPos) {
    if (!ultLeap) return false;
    ultLeap = null;
    // Activate 8-second 50% Lifesteal buff immediately upon landing!
    lifestealTime = TESAK_LIFESTEAL_DURATION;
    spawnShockwave(landPos, TESAK_ULT_RADIUS, 0x5be823, 0.58);
    o.fx?.flash?.(landPos.clone().add(new THREE.Vector3(0, 0.6, 0)), 0x6dff42, 3.4, 0.32);
    o.sound?.('tesakSlam', null, 0.62);
    o.onCameraKick?.(0.24);

    const myTeam = o.myTeam();
    const origin = landPos.clone().add(new THREE.Vector3(0, 0.5, 0));

    // Damage all enemy bots within 8.0 m radius (true 3D sphere, head = false!)
    for (const b of o.bots || []) {
      if (!b?.alive || b.team === myTeam) continue;
      const bCenter = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 0.9, b.g.position.z);
      const dist = bCenter.distanceTo(origin);
      if (dist > TESAK_ULT_RADIUS) continue;
      const pushDir = bCenter.clone().sub(origin);
      pushDir.y = 0;
      if (pushDir.lengthSq() < 0.001) pushDir.set(1, 0, 0);
      else pushDir.normalize();
      o.damageBot?.(b, TESAK_ULT_DMG, false, pushDir, origin, { weaponName: 'ПРЫЖОК ТЕСАКА' });
      // Gently knock hit enemies cleanly outward out of the 8 m ult landing zone!
      const kbScale = 0.72 + 0.28 * (1 - dist / TESAK_ULT_RADIUS);
      o.applyBotBlastImpulse?.(b, { vx: pushDir.x * 14.5 * kbScale, vy: 7.8 * kbScale, vz: pushDir.z * 14.5 * kbScale });
    }

    // Damage all enemy remote players within 8.0 m radius
    for (const r of o.remotes?.() || []) {
      if (!r?.alive || r.invulnerable || r.team === myTeam || !r.g) continue;
      const rCenter = new THREE.Vector3(r.g.position.x, r.g.position.y + 0.9, r.g.position.z);
      const dist = rCenter.distanceTo(origin);
      if (dist > TESAK_ULT_RADIUS) continue;
      const pushDir = rCenter.clone().sub(origin);
      pushDir.y = 0;
      if (pushDir.lengthSq() < 0.001) pushDir.set(1, 0, 0);
      else pushDir.normalize();
      const kbScale = 0.72 + 0.28 * (1 - dist / TESAK_ULT_RADIUS);
      o.damageRemote?.(r, TESAK_ULT_DMG, 'ПРЫЖОК ТЕСАКА', [pushDir.x * 14.5 * kbScale, 7.8 * kbScale, pushDir.z * 14.5 * kbScale]);
    }

    // Damage enemy generators within 8.0 m
    for (const gen of o.generators || []) {
      if (!gen || gen.health <= 0 || !gen.g) continue;
      if (gen.enemy !== (myTeam === 'blue')) continue;
      const gPos = new THREE.Vector3();
      gen.g.getWorldPosition(gPos);
      if (gPos.distanceTo(origin) <= TESAK_ULT_RADIUS + 0.8) {
        o.damageGenerator?.(gen, TESAK_ULT_DMG);
      }
    }
    o.damageSdBoxesInRadius?.(origin, TESAK_ULT_RADIUS, TESAK_ULT_DMG);
    // Destroy grass (bushes) and breakable blocks inside the full 8 m landing radius like Dinoded's dynamite!
    o.onDestroyWalls?.(origin, TESAK_ULT_RADIUS, true);
    o.damageBushesInRadius?.(origin, TESAK_ULT_RADIUS, 9999, true);

    if (o.isMp?.()) {
      o.send?.({ t: 'tesakUltSlam', p: landPos.toArray() });
    }
    o.notify?.('ТЕСАК · СОКРУШИТЕЛЬНЫЙ ПРЫЖОК! ВАМПИРИЗМ 35% (8 С)');
    return true;
  }

  // ── MULTIPLAYER REMOTE VISUAL RECEIVERS ──
  function receiveHook(msg) {
    if (!msg) return;
    if (msg.kind === 'cast' && Array.isArray(msg.s) && Array.isArray(msg.d)) {
      const start = new THREE.Vector3(...msg.s);
      const dir = new THREE.Vector3(...msg.d).normalize();
      const mat = new THREE.MeshBasicMaterial({ color: 0x9be8ff, transparent: true, opacity: 0.88 });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 6), mat);
      beam.raycast = () => {};
      o.scene.add(beam);
      remoteHooks.push({ beam, mat, start, dir, len: 0.5, age: 0, dur: 0.55 });
    }
  }

  function receiveUltSlam(msg) {
    if (!msg || !Array.isArray(msg.p)) return;
    const p = new THREE.Vector3(...msg.p);
    spawnShockwave(p, TESAK_ULT_RADIUS, 0x5be823, 0.58);
    o.fx?.flash?.(p.clone().add(new THREE.Vector3(0, 0.6, 0)), 0x6dff42, 3.0, 0.3);
    o.sound?.('tesakSlam', p, 0.58);
  }

  // ── PER-FRAME UPDATE ──
  function update(dt) {
    if (comboResetT > 0) {
      comboResetT = Math.max(0, comboResetT - dt);
      if (comboResetT <= 0) comboStep = 0;
    }
    if (anim) {
      anim.elapsed += dt;
      if (anim.elapsed >= anim.dur) anim = null;
    }
    if (lifestealTime > 0) {
      lifestealTime = Math.max(0, lifestealTime - dt);
    }
    if (ultLeap) {
      ultLeap.elapsed += dt;
    }
    if (ultAiming) {
      updateUltAimPreview();
    }

    // Update active Q grappling hook
    if (hook) {
      const handPos = rightHandWorldPos(vTmp2);
      if (hook.phase === 'out') {
        hook.prevPos.copy(hook.pos);
        const step = Math.min(TESAK_HOOK_OUT_SPEED * dt, TESAK_HOOK_LENGTH - hook.traveled);
        hook.pos.addScaledVector(hook.dir, step);
        hook.traveled += step;

        // 1. Check wall/ceiling collision along this segment FIRST to know max travel distance on this step
        ray.set(hook.prevPos, hook.dir);
        ray.far = step + 0.05;
        const solids = o.solids || [];
        const wallHits = solids.length ? ray.intersectObjects(solids, true) : [];
        const wallDist = wallHits.length ? wallHits[0].distance : Infinity;

        // 2. Check enemy bots & remote players closer than the wall!
        const myTeam = o.myTeam();
        let caught = null;
        let caughtDist = wallDist;

        for (const b of o.bots || []) {
          if (!b?.alive || b.team === myTeam) continue;
          const bCenter = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 1.0, b.g.position.z);
          const toB = bCenter.clone().sub(hook.prevPos);
          const proj = THREE.MathUtils.clamp(toB.dot(hook.dir), 0, step);
          const closest = hook.prevPos.clone().addScaledVector(hook.dir, proj);
          if (closest.distanceTo(bCenter) <= 0.92 && proj < caughtDist) {
            caughtDist = proj;
            caught = { kind: 'bot', ref: b, point: bCenter };
          }
        }
        for (const r of o.remotes?.() || []) {
          if (!r?.alive || r.invulnerable || r.team === myTeam || !r.g) continue;
          const rCenter = new THREE.Vector3(r.g.position.x, r.g.position.y + 1.0, r.g.position.z);
          const toR = rCenter.clone().sub(hook.prevPos);
          const proj = THREE.MathUtils.clamp(toR.dot(hook.dir), 0, step);
          const closest = hook.prevPos.clone().addScaledVector(hook.dir, proj);
          if (closest.distanceTo(rCenter) <= 0.95 && proj < caughtDist) {
            caughtDist = proj;
            caught = { kind: 'remote', ref: r, point: rCenter };
          }
        }

        if (caught) {
          if (caught.kind === 'bot') {
            o.onTargetDisplaced?.(`bot_${caught.ref.index}`, caught.ref.g.position.x, caught.ref.g.position.z);
          } else if (caught.kind === 'remote' && caught.ref?.id) {
            o.onTargetDisplaced?.(caught.ref.id, caught.ref.g.position.x, caught.ref.g.position.z);
          }
          hook.phase = 'pullEnemy';
          hook.target = caught;
          hook.pos.copy(caught.point);
          hook.timer = 0;
          o.fx?.flash?.(caught.point, 0x5beaff, 1.8, 0.2);
          o.sound?.('hit', null, 0.9);
          o.notify?.('ТЕСАК · ЦЕЛЬ ПОЙМАНА КРЮКОМ!');
          if (caught.kind === 'remote' && o.isMp?.()) {
            o.camera.getWorldDirection(vFwd);
            const dest = o.camera.position.clone().addScaledVector(vFwd, 1.8);
            o.send?.({
              t: 'tesakHook',
              kind: 'pull',
              to: caught.ref.id,
              x: dest.x,
              y: o.getJy(),
              z: dest.z,
            });
          }
        } else if (wallHits.length) {
          // Hit a wall or ceiling -> latch and pull Tesak himself to that surface!
          const wh = wallHits[0];
          const n = wh.face ? wh.face.normal.clone().transformDirection(wh.object.matrixWorld) : vUp.clone();
          hook.phase = 'pullSelf';
          hook.anchor = wh.point.clone();
          hook.anchorNormal = n;
          hook.pos.copy(wh.point);
          hook.timer = 0;
          o.fx?.flash?.(wh.point, 0xffe44d, 1.4, 0.18);
          o.sound?.('hit', null, 0.72);
          o.notify?.(n.y < -0.5 ? 'ТЕСАК · ЗАЦЕП ЗА ПОТОЛОК!' : 'ТЕСАК · ЗАЦЕП ЗА СТЕНУ!');
        } else if (hook.traveled >= TESAK_HOOK_LENGTH - 0.01) {
          hook.phase = 'retract';
        }
      } else if (hook.phase === 'pullEnemy') {
        hook.timer += dt;
        const tgt = hook.target;
        if (!tgt?.ref?.alive || !o.playerAlive()) {
          cancelHook();
        } else {
          o.camera.getWorldDirection(vFwd);
          const hFwd = new THREE.Vector3(vFwd.x, 0, vFwd.z);
          if (hFwd.lengthSq() < 0.001) hFwd.set(0, 0, -1);
          else hFwd.normalize();
          const destX = o.camera.position.x + hFwd.x * 1.75;
          const destZ = o.camera.position.z + hFwd.z * 1.75;

          if (tgt.kind === 'bot') {
            const b = tgt.ref;
            const dx = destX - b.g.position.x;
            const dz = destZ - b.g.position.z;
            const dist = Math.hypot(dx, dz);
            const pullStep = Math.min(dist, TESAK_HOOK_PULL_SPEED * dt);
            if (dist > 0.01) {
              const nx = b.g.position.x + (dx / dist) * pullStep;
              const nz = b.g.position.z + (dz / dist) * pullStep;
              if (!o.isBlockedBotPos || !o.isBlockedBotPos(nx, nz, b.g.position.y + (b.jumpY || 0))) {
                b.g.position.x = nx;
                b.g.position.z = nz;
              }
            }
            hook.pos.set(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 1.0, b.g.position.z);
            const distToTesak = Math.hypot(b.g.position.x - o.camera.position.x, b.g.position.z - o.camera.position.z);
            if (distToTesak <= 2.65 || dist <= 0.45 || hook.timer >= 0.72) {
              deliverHookLeftUppercut(tgt);
              cancelHook();
            }
          } else {
            const r = tgt.ref;
            hook.pos.set(r.g.position.x, r.g.position.y + 1.0, r.g.position.z);
            const distToTesak = Math.hypot(r.g.position.x - o.camera.position.x, r.g.position.z - o.camera.position.z);
            if (distToTesak <= 2.85 || hook.timer >= 0.68) {
              deliverHookLeftUppercut(tgt);
              cancelHook();
            }
          }
        }
      } else if (hook.phase === 'pullSelf') {
        if (!o.playerAlive()) cancelHook();
      } else if (hook.phase === 'retract') {
        vTmp.subVectors(handPos, hook.pos);
        const d = vTmp.length();
        const step = TESAK_HOOK_RETRACT_SPEED * dt;
        if (d <= step + 0.35) {
          cancelHook();
        } else {
          hook.pos.addScaledVector(vTmp.divideScalar(d), step);
        }
      }

      if (hook) {
        updateChainMesh(handPos, hook.pos);
      }
    }

    // Update expanding shockwave & uppercut VFX
    for (let i = vfxList.length - 1; i >= 0; i--) {
      const fx = vfxList[i];
      fx.age += dt;
      const u = fx.age / fx.dur;
      if (u >= 1) {
        o.scene.remove(fx.g);
        vfxList.splice(i, 1);
        continue;
      }
      const ease = 1 - (1 - u) * (1 - u);
      const s = 0.25 + ease * fx.maxR;
      fx.g.scale.set(s, fx.rise ? s * 0.7 : 0.4 + ease * 2.2, s);
      if (fx.rise) fx.g.position.y += fx.rise * dt;
      if (fx.rMat) fx.rMat.opacity = 0.92 * (1 - u);
      if (fx.dMat) fx.dMat.opacity = 0.42 * (1 - u);
    }

    // Update MP spectator hook visuals
    for (let i = remoteHooks.length - 1; i >= 0; i--) {
      const rh = remoteHooks[i];
      rh.age += dt;
      if (rh.age >= rh.dur) {
        o.scene.remove(rh.beam);
        remoteHooks.splice(i, 1);
        continue;
      }
      const u = rh.age / rh.dur;
      const len = u < 0.5 ? (u / 0.5) * TESAK_HOOK_LENGTH * 0.75 : (1 - (u - 0.5) / 0.5) * TESAK_HOOK_LENGTH * 0.75;
      const tip = rh.start.clone().addScaledVector(rh.dir, Math.max(0.2, len));
      rh.beam.position.copy(rh.start).add(tip).multiplyScalar(0.5);
      rh.beam.scale.set(1, Math.max(0.2, len), 1);
      rh.beam.quaternion.setFromUnitVectors(vUp, rh.dir);
      rh.mat.opacity = 0.85 * (1 - u * 0.6);
    }
  }

  function reset() {
    comboStep = 0;
    comboResetT = 0;
    anim = null;
    lifestealTime = 0;
    cancelHook();
    cancelUltAim();
    ultLeap = null;
  }

  function getViewState() {
    return {
      anim,
      hookActive: !!hook,
      ultAiming,
      ultLeaping: !!ultLeap,
      lifestealTime,
      comboStep,
    };
  }

  return {
    performPunch,
    castHook,
    cancelHook,
    getSelfGrappleMotion,
    releaseSelfGrappleWithHop,
    isSelfGrappling: () => !!(hook && hook.phase === 'pullSelf'),
    isHookActive: () => !!hook,
    startUltAim,
    cancelUltAim,
    releaseUltAim,
    isUltAiming: () => ultAiming,
    isUltLeaping: () => !!ultLeap,
    getUltLeap: () => ultLeap,
    onUltLanded,
    getLifestealTime: () => lifestealTime,
    getViewState,
    receiveHook,
    receiveUltSlam,
    update,
    reset,
  };
}
