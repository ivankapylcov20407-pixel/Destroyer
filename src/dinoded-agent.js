// DinoDed (ДиноДед) — Demolitions Thrower agent module:
// - Primary Weapon (LMB hold to aim with live 3D parabolic projection, release to throw):
//   Symmetrical twin red dynamite sticks lobbed up to 30 m max. Explodes on touching ground or walls
//   in a 7.0 m radius (inner 4.5 m = 220 dmg, outer 4.5..7.0 m ring = 150 dmg). Zero self-damage.
//   Dyna-Jump physics: standing directly over own dynamite launches up to 7.0 m high; standing off-center
//   or further away launches at a realistic physical angle and attenuated impulse!
// - Q Ability (8 pts): Big Red Dynamite Barrel lobbed up to 30 m max. Explodes on contact in a 10.0 m
//   radius for 300 dmg across the entire area. Self-jump force is 1.5x stronger than primary dynamite!
// - X Ultimate (10 pts): Throws fast dynamite directly into the nearest enemy's hands within 12.0 m.
//   Animated 0.5 s ticking in the enemy's hands before exploding for 300 dmg! Not consumed if no enemy in 12 m.
import * as THREE from 'three';

export const DINODED_MAX_RANGE = 27.0;            // Max throw range for both sticks & Q barrel = 27 m
export const DINODED_STICK_OUTER_R = 4.5;       // Outer blast radius = 4.5 m
export const DINODED_STICK_INNER_R = 2.5;       // Inner high-damage radius = 2.5 m
export const DINODED_STICK_INNER_DMG = 130;     // Center damage (radius <= 2.5 m): 130
export const DINODED_STICK_OUTER_DMG = 90;      // Outer ring damage (2.5..4.5 m): 90
export const DINODED_BARREL_R = 6.5;            // Q barrel blast radius = 6.5 m
export const DINODED_BARREL_DMG = 200;          // Q barrel damage = 200 (plus 1.5x enemy knockback!)
export const DINODED_BARREL_COST = 8;
export const DINODED_JUMP_MAX_HEIGHT = 7.0;
export const DINODED_PLAYER_GRAVITY = 16.0;
export const DINODED_BASE_JUMP_SPEED = Math.sqrt(2 * DINODED_PLAYER_GRAVITY * DINODED_JUMP_MAX_HEIGHT); // ~14.967 m/s -> 7.0 m peak
export const DINODED_BARREL_JUMP_MULT = 1.5;
export const DINODED_EDGE_KNOCKBACK_MIN = 0.38; // Stronger minimum knockback at the blast boundary -> stronger everywhere off-center!
export const DINODED_ULT_RANGE = 14.0;
export const DINODED_ULT_FUSE = 0.5;
export const DINODED_ULT_DMG = 300;
export const DINODED_ULT_COST = 10;
export const DINODED_IMPACT_FUSE = 0.55; // +0.35 s fuse (0.2 -> 0.55 s) after touching ground or wall before exploding!

const PROJ_GRAVITY = 22.0;

const ramp = (() => {
  const t = new THREE.DataTexture(
    new Uint8Array([92, 92, 92, 255, 150, 150, 150, 255, 205, 205, 205, 255, 242, 242, 242, 255]),
    4,
    1,
  );
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const toon = (color, e = 0, ec = null) =>
  new THREE.MeshToonMaterial({
    color,
    gradientMap: ramp,
    emissive: e ? (ec ?? color) : 0x000000,
    emissiveIntensity: e || 0,
  });

const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1b2135, side: THREE.BackSide });

function part(parent, geo, mat, pos, rot = null, scale = null, ol = 0.012) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  if (ol) {
    const o = new THREE.Mesh(geo, outlineMat);
    geo.computeBoundingSphere();
    o.scale.setScalar(1 + ol / Math.max(0.02, geo.boundingSphere.radius));
    o.raycast = () => {};
    m.add(o);
  }
  m.raycast = () => {};
  parent.add(m);
  return m;
}

export function buildDynamiteStickMesh(scale = 1) {
  const g = new THREE.Group();
  const red = toon(0xd92626, 0.14);
  const band = toon(0x23252c);
  const fuse = toon(0xd9b382);
  const spark = new THREE.MeshBasicMaterial({ color: 0xffe45e });
  part(g, new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), red, [0, 0, 0]);
  part(g, new THREE.CylinderGeometry(0.058, 0.058, 0.032, 12), band, [0, 0.09, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.058, 0.058, 0.032, 12), band, [0, -0.09, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.014, 0.016, 0.11, 8), fuse, [0, 0.21, 0], [0.18, 0, 0.12], null, 0);
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), spark);
  tip.position.set(0.015, 0.27, 0.02);
  tip.raycast = () => {};
  g.add(tip);
  g.userData.spark = tip;
  g.scale.setScalar(scale);
  return g;
}

export function buildDynamiteBarrelMesh(scale = 1) {
  const g = new THREE.Group();
  const red = toon(0xd62424, 0.18);
  const darkRed = toon(0x9c1818);
  const iron = toon(0x3a4250);
  const gold = toon(0xf6c945, 0.35);
  const fuse = toon(0xd9b382);
  const spark = new THREE.MeshBasicMaterial({ color: 0xfff07a });
  part(g, new THREE.CylinderGeometry(0.24, 0.24, 0.56, 16), red, [0, 0, 0]);
  part(g, new THREE.CylinderGeometry(0.248, 0.248, 0.055, 16), iron, [0, 0.18, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.248, 0.248, 0.055, 16), iron, [0, -0.18, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.246, 0.246, 0.12, 16), gold, [0, 0, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16), darkRed, [0, 0.285, 0], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.024, 0.028, 0.17, 8), fuse, [0, 0.36, 0], [0.22, 0, 0.16], null, 0);
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), spark);
  tip.position.set(0.026, 0.45, 0.036);
  tip.raycast = () => {};
  g.add(tip);
  g.userData.spark = tip;
  g.scale.setScalar(scale);
  return g;
}

function buildMinerGlove(side = 1) {
  const g = new THREE.Group();
  const glove = toon(0x7c4620);
  const cuff = toon(0x5b3014);
  const sleeve = toon(0xd92632);
  // Stylized leather miner glove palm + curled fingers + thumb + red shirt forearm cuff
  part(g, new THREE.BoxGeometry(0.115, 0.105, 0.13), glove, [0, -0.05, 0.04], null, null, 0.006);
  part(g, new THREE.BoxGeometry(0.11, 0.08, 0.075), glove, [side * -0.025, -0.02, -0.02], [0.2, 0, side * 0.12], null, 0.005);
  part(g, new THREE.CapsuleGeometry(0.024, 0.055, 4, 8), glove, [side * -0.058, 0.02, 0.01], [0.4, 0, side * 0.45], null, 0.004);
  part(g, new THREE.CylinderGeometry(0.068, 0.074, 0.075, 10), cuff, [0, -0.095, 0.11], [Math.PI / 2 - 0.2, 0, 0], null, 0.005);
  part(g, new THREE.CylinderGeometry(0.064, 0.072, 0.24, 10), sleeve, [side * 0.02, -0.15, 0.23], [Math.PI / 2 - 0.28, 0, side * -0.08], null, 0.005);
  return g;
}

function buildFlintLighterMesh() {
  const g = new THREE.Group();
  const body = toon(0xcfd8e3);
  const brass = toon(0xd4a438);
  const dark = toon(0x232830);
  const wheelMat = toon(0x8894a2);
  // Classic metal flint lighter case + open hinged lid + side flint wheel + chimney
  part(g, new THREE.BoxGeometry(0.075, 0.125, 0.044), body, [0, 0, 0], null, null, 0.005);
  part(g, new THREE.BoxGeometry(0.078, 0.022, 0.048), brass, [0, -0.02, 0], null, null, 0);
  part(g, new THREE.BoxGeometry(0.054, 0.052, 0.036), dark, [0, 0.078, 0], null, null, 0.004);
  part(g, new THREE.BoxGeometry(0.075, 0.048, 0.044), body, [-0.046, 0.088, 0], [0, 0, 0.92], null, 0.004);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.016, 10), wheelMat);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(0.036, 0.088, 0);
  wheel.raycast = () => {};
  g.add(wheel);

  // Flint flick spark burst (1st & 2nd wheel strike!)
  const flintSparks = new THREE.Group();
  flintSparks.position.set(0.04, 0.105, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd24a });
  const sparkMatHot = new THREE.MeshBasicMaterial({ color: 0xfff8b5 });
  const sparkBits = [];
  for (let i = 0; i < 9; i++) {
    const bit = new THREE.Mesh(new THREE.OctahedronGeometry(0.011, 0), i % 2 ? sparkMatHot : sparkMat);
    bit.raycast = () => {};
    flintSparks.add(bit);
    sparkBits.push({
      mesh: bit,
      vx: 0.05 + ((i * 17) % 10) * 0.012,
      vy: 0.06 + ((i * 13) % 9) * 0.014,
      vz: (((i * 23) % 11) - 5) * 0.012,
    });
  }
  flintSparks.visible = false;
  g.add(flintSparks);

  // Layered flickering lighter flame (ignites on 2nd flick!)
  const flame = new THREE.Group();
  flame.position.set(0, 0.115, 0);
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.026, 0.095, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.92 }),
  );
  flameOuter.position.y = 0.042;
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.014, 0.062, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff5a0 }),
  );
  flameInner.position.y = 0.028;
  flameOuter.raycast = flameInner.raycast = () => {};
  flame.add(flameOuter, flameInner);
  flame.visible = false;
  g.add(flame);

  g.userData = { wheel, flintSparks, sparkBits, flame };
  return g;
}

export function buildDinoDualSticksViewmodel() {
  const root = new THREE.Group();

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.26, -0.22, -0.52);
  leftArm.rotation.set(0.24, 0.18, -0.18);
  const leftGlove = buildMinerGlove(-1);
  const leftStick = buildDynamiteStickMesh(0.95);
  leftStick.position.set(0, 0.05, -0.02);
  const lighter = buildFlintLighterMesh();
  lighter.position.set(0.02, 0.06, -0.02);
  lighter.rotation.set(0.05, 0.25, -0.12);
  lighter.visible = false;
  leftArm.add(leftGlove, leftStick, lighter);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.26, -0.22, -0.52);
  rightArm.rotation.set(0.24, -0.18, 0.18);
  const rightGlove = buildMinerGlove(1);
  const rightStick = buildDynamiteStickMesh(0.95);
  rightStick.position.set(0, 0.05, -0.02);
  rightArm.add(rightGlove, rightStick);

  root.add(leftArm, rightArm);
  root.userData = {
    left: leftArm,
    right: rightArm,
    leftStick,
    rightStick,
    lighter,
    sparks: [leftStick.userData.spark, rightStick.userData.spark],
  };
  root.traverse((m) => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = false; } });
  return root;
}

const smooth01 = (x) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

// Animates DinoDed's first-person gloved hands:
// 1) Reload (2.45 s): left hand draws flint lighter, right hand holds dynamite -> 1st flick (spark only!) ->
//    2nd flick (flame ignites!) -> lights dynamite fuse -> puts lighter away & draws 2nd dynamite!
// 2) After-throw draw (~0.32 s): sticks fly away -> both empty hands dip down to trouser pockets -> draw 2 fresh sticks!
// 3) Idle / Aiming: symmetrical twin lit sticks with subtle aim pull-back and sizzling sparks.
export function animateDinoDualSticks(vm, { aiming = false, throwT = 0, throwDur = 0.32, reloading = false, reloadU = 0 } = {}) {
  if (!vm?.userData?.leftStick) return;
  const { left, right, leftStick, rightStick, lighter } = vm.userData;
  const lSpark = leftStick.userData.spark;
  const rSpark = rightStick.userData.spark;
  const { wheel, flintSparks, sparkBits, flame } = lighter.userData;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const updateSparksBurst = (phase01) => {
    flintSparks.visible = phase01 > 0 && phase01 < 1;
    if (!flintSparks.visible) return;
    for (const b of sparkBits) {
      b.mesh.position.set(b.vx * phase01, b.vy * phase01 - 0.08 * phase01 * phase01, b.vz * phase01);
      b.mesh.scale.setScalar(Math.max(0.01, (1 - phase01) * 1.4));
    }
  };

  if (reloading) {
    const u = Math.max(0, Math.min(1, reloadU));
    // Phase 1 (0..0.16): Dip to pockets, swap left hand to lighter, right hand gets fresh unlit dynamite
    if (u < 0.16) {
      const dip = Math.sin(smooth01(u / 0.16) * Math.PI);
      const swapped = u >= 0.08;
      leftStick.visible = !swapped;
      lighter.visible = swapped;
      flame.visible = false;
      flintSparks.visible = false;
      rightStick.visible = true;
      if (lSpark) lSpark.visible = !swapped;
      if (rSpark) rSpark.visible = !swapped;
      const bringIn = smooth01((u - 0.08) / 0.08);
      left.position.set(THREE.MathUtils.lerp(-0.26, -0.10, bringIn), -0.22 - dip * 0.34, -0.52 + bringIn * 0.07);
      right.position.set(THREE.MathUtils.lerp(0.26, 0.12, bringIn), -0.22 - dip * 0.32, -0.52 + bringIn * 0.07);
      left.rotation.set(0.24 + dip * 0.45, 0.18 + bringIn * 0.15, -0.18);
      right.rotation.set(0.24 + dip * 0.45, -0.18 - bringIn * 0.15, 0.18);
      return;
    }

    // Phase 2 (0.16..0.36): FIRST flint wheel flick -> SPARK ONLY (no flame yet!)
    if (u < 0.36) {
      const p = (u - 0.16) / 0.20;
      leftStick.visible = false;
      lighter.visible = true;
      flame.visible = false;
      rightStick.visible = true;
      if (rSpark) rSpark.visible = false;
      const flick = Math.sin(smooth01(p) * Math.PI);
      wheel.rotation.z = -p * 5.2;
      left.position.set(-0.10, -0.20 - flick * 0.025, -0.45);
      left.rotation.set(0.20 + flick * 0.16, 0.33, -0.12 - flick * 0.10);
      right.position.set(0.12, -0.22, -0.45);
      right.rotation.set(0.22, -0.33, 0.20);
      updateSparksBurst((u - 0.23) / 0.10);
      return;
    }

    // Phase 3 (0.36..0.58): SECOND flint wheel flick -> SPARKS + FLAME IGNITES!
    if (u < 0.58) {
      const p = (u - 0.36) / 0.22;
      leftStick.visible = false;
      lighter.visible = true;
      rightStick.visible = true;
      if (rSpark) rSpark.visible = false;
      const flick = Math.sin(smooth01(Math.min(1, p / 0.6)) * Math.PI);
      wheel.rotation.z = -5.2 - p * 6.0;
      left.position.set(-0.10, -0.20 - flick * 0.025, -0.45);
      left.rotation.set(0.20 + flick * 0.18, 0.33, -0.12 - flick * 0.10);
      right.position.set(0.12, -0.22, -0.45);
      right.rotation.set(0.22, -0.33, 0.20);
      updateSparksBurst((u - 0.42) / 0.09);
      const lit = u >= 0.44;
      flame.visible = lit;
      if (lit) {
        const fl = 0.85 + Math.sin(now * 0.045) * 0.22;
        flame.scale.set(0.95, fl, 0.95);
        flame.rotation.z = Math.sin(now * 0.032) * 0.14;
      }
      return;
    }

    // Phase 4 (0.58..0.78): Lean dynamite fuse into the flame -> FUSE CATCHES FIRE!
    if (u < 0.78) {
      const p = (u - 0.58) / 0.20;
      const lean = Math.sin(smooth01(p) * Math.PI);
      leftStick.visible = false;
      lighter.visible = true;
      flame.visible = true;
      flintSparks.visible = false;
      rightStick.visible = true;
      const fl = 0.92 + Math.sin(now * 0.05) * 0.25;
      flame.scale.set(1.0, fl, 1.0);
      left.position.set(-0.08, -0.19, -0.45);
      left.rotation.set(0.16, 0.34, -0.14);
      // Tilt right dynamite stick so its fuse touches the lighter flame!
      right.position.set(0.12 - lean * 0.07, -0.21 + lean * 0.03, -0.45);
      right.rotation.set(0.22, -0.33, 0.22 + lean * 0.62);
      const fuseLit = u >= 0.66;
      if (rSpark) {
        rSpark.visible = fuseLit;
        if (fuseLit) rSpark.scale.setScalar(1.1 + Math.random() * 1.0);
      }
      return;
    }

    // Phase 5 (0.78..1.00): Pocket the lighter down left side & draw the 2nd lit dynamite stick!
    const p = (u - 0.78) / 0.22;
    const dip = Math.sin(smooth01(p) * Math.PI);
    const grabbedSecond = p >= 0.50;
    lighter.visible = !grabbedSecond;
    flame.visible = !grabbedSecond && p < 0.25;
    flintSparks.visible = false;
    leftStick.visible = grabbedSecond;
    rightStick.visible = true;
    if (lSpark) { lSpark.visible = grabbedSecond; if (grabbedSecond) lSpark.scale.setScalar(0.85 + Math.random() * 0.75); }
    if (rSpark) { rSpark.visible = true; rSpark.scale.setScalar(0.85 + Math.random() * 0.75); }
    left.position.set(THREE.MathUtils.lerp(-0.08, -0.26, smooth01(p)), -0.21 - dip * 0.36, THREE.MathUtils.lerp(-0.45, -0.52, smooth01(p)));
    left.rotation.set(0.24 + dip * 0.48, THREE.MathUtils.lerp(0.34, 0.18, smooth01(p)), -0.18);
    right.position.set(THREE.MathUtils.lerp(0.12, 0.26, smooth01(p)), -0.22, THREE.MathUtils.lerp(-0.45, -0.52, smooth01(p)));
    right.rotation.set(0.24, THREE.MathUtils.lerp(-0.33, -0.18, smooth01(p)), 0.18);
    return;
  }

  // Not reloading -> ensure lighter & flint sparks stay hidden
  lighter.visible = false;
  flame.visible = false;
  flintSparks.visible = false;

  // After-throw reach-down-to-trousers draw animation!
  if (throwT > 0 && throwDur > 0) {
    const u = Math.max(0, Math.min(1, 1 - throwT / throwDur));
    if (u < 0.28) {
      // Symmetrical forward toss follow-through; sticks fly out at u >= 0.14!
      const t = smooth01(u / 0.28);
      const hasSticks = u < 0.14;
      leftStick.visible = rightStick.visible = hasSticks;
      left.position.set(-0.26 + t * 0.04, -0.22 + t * 0.12, -0.52 - t * 0.18);
      right.position.set(0.26 - t * 0.04, -0.22 + t * 0.12, -0.52 - t * 0.18);
      left.rotation.set(0.24 - t * 0.75, 0.18, -0.18 - t * 0.22);
      right.rotation.set(0.24 - t * 0.75, -0.18, 0.18 + t * 0.22);
    } else if (u < 0.64) {
      // Empty gloved hands dip down toward left & right trouser pockets to grab fresh dynamite!
      const t = smooth01((u - 0.28) / 0.36);
      leftStick.visible = rightStick.visible = false;
      left.position.set(-0.22 - t * 0.12, -0.10 - t * 0.46, -0.70 + t * 0.22);
      right.position.set(0.22 + t * 0.12, -0.10 - t * 0.46, -0.70 + t * 0.22);
      left.rotation.set(-0.51 + t * 1.15, 0.18, -0.40 + t * 0.28);
      right.rotation.set(-0.51 + t * 1.15, -0.18, 0.40 - t * 0.28);
    } else {
      // Fresh lit sticks appear in both gloves and rise crisply back to ready stance!
      const t = smooth01((u - 0.64) / 0.36);
      leftStick.visible = rightStick.visible = true;
      if (lSpark) { lSpark.visible = true; lSpark.scale.setScalar(0.8 + Math.random() * 0.7); }
      if (rSpark) { rSpark.visible = true; rSpark.scale.setScalar(0.8 + Math.random() * 0.7); }
      left.position.set(-0.34 + t * 0.08, -0.56 + t * 0.34, -0.48 - t * 0.04);
      right.position.set(0.34 - t * 0.08, -0.56 + t * 0.34, -0.48 - t * 0.04);
      left.rotation.set(0.64 - t * 0.40, 0.18, -0.12 - t * 0.06);
      right.rotation.set(0.64 - t * 0.40, -0.18, 0.12 + t * 0.06);
    }
    return;
  }

  // Idle / Aiming ready stance
  leftStick.visible = rightStick.visible = true;
  if (lSpark) { lSpark.visible = true; lSpark.scale.setScalar(0.75 + Math.random() * 0.75); }
  if (rSpark) { rSpark.visible = true; rSpark.scale.setScalar(0.75 + Math.random() * 0.75); }
  const aimPull = aiming ? 0.07 : 0;
  const bob = Math.sin(now * 0.0045) * 0.008;
  left.position.set(-0.26, -0.22 + bob, -0.52 + aimPull);
  right.position.set(0.26, -0.22 - bob, -0.52 + aimPull);
  left.rotation.set(0.24 + (aiming ? 0.18 : 0), 0.18, -0.18);
  right.rotation.set(0.24 + (aiming ? 0.18 : 0), -0.18, 0.18);
}

export function buildDinoBarrelViewmodel() {
  const root = new THREE.Group();
  const barrel = buildDynamiteBarrelMesh(0.68);
  barrel.position.set(0.22, -0.24, -0.56);
  barrel.rotation.set(0.28, -0.22, 0.18);
  root.add(barrel);
  root.userData = { barrel, spark: barrel.userData.spark };
  root.traverse((m) => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = false; } });
  return root;
}

export function buildDinoHandBombViewmodel() {
  const root = new THREE.Group();
  for (const ox of [-0.045, 0, 0.045]) {
    const s = buildDynamiteStickMesh(0.88);
    s.position.set(ox, 0, Math.abs(ox) * 0.4);
    s.rotation.z = -ox * 2.2;
    root.add(s);
  }
  root.position.set(0, -0.16, -0.44);
  root.rotation.set(0.45, 0, 0);
  root.visible = false;
  root.traverse((m) => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = false; } });
  return root;
}

// Exact physical Dyna-Jump & Barrel Knockback impulse calculation (true 3D sphere!):
// - Standing directly on own normal dynamite (dist = 0, forceMul = 1.0): vy = sqrt(2*16*7) ≈ 14.967 m/s -> 7.0 m peak!
// - Higher minimum knockback at blast boundary (DINODED_EDGE_KNOCKBACK_MIN = 0.38), boosting knockback at ALL off-center positions
//   while keeping the exact same 7.0 m max vertical jump at dead center!
// - Standing off-center: launches upward AND away from blast center at a realistic angle!
// - Q Big Red Barrel: forceMul = 1.5 -> 1.5x stronger launch velocity!
export function computeBlastImpulse(blastPos, radius, forceMul, playerX, playerFootY, playerZ) {
  const dx = playerX - blastPos.x;
  const dz = playerZ - blastPos.z;
  const horiz = Math.hypot(dx, dz);
  // True 3D spherical vertical distance (0.30 m ground-contact grace so a floor stick under your feet gives exact dist=0!)
  const dyAbs = Math.max(0, Math.abs(playerFootY - blastPos.y) - 0.30);
  const dist = horiz < 0.35 && dyAbs === 0 ? 0 : Math.hypot(dx, dyAbs, dz);
  if (dist >= radius) return null;
  const t = Math.max(0, 1 - dist / radius);
  const falloff = DINODED_EDGE_KNOCKBACK_MIN + (1 - DINODED_EDGE_KNOCKBACK_MIN) * Math.pow(t, 0.72);
  const speed = DINODED_BASE_JUMP_SPEED * forceMul * falloff;
  if (speed < 0.25) return null;

  // Directly over the blast center -> pure vertical launch straight up!
  if (horiz < 0.35) {
    return { vx: 0, vy: speed, vz: 0, speed, falloff };
  }
  // Off-center -> physical angled trajectory away from the explosion center!
  const vertComponent = Math.max(0.75, 2.35 - horiz * 0.24) + Math.max(0, playerFootY - blastPos.y) * 0.45;
  const dirLen = Math.hypot(dx, vertComponent, dz) || 1;
  return {
    vx: (dx / dirLen) * speed,
    vy: (vertComponent / dirLen) * speed,
    vz: (dz / dirLen) * speed,
    speed,
    falloff,
  };
}

export function computeLobVelocity(start, target, g = PROJ_GRAVITY) {
  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const horiz = Math.hypot(dx, dz);
  // Snappy lob for close/self-jump throws (~0.32 s) up to high parabolic throw at 30 m (~0.98 s).
  const flightTime = THREE.MathUtils.clamp(0.30 + horiz * 0.023, 0.28, 1.0);
  const vx = dx / flightTime;
  const vz = dz / flightTime;
  const vy = (target.y - start.y + 0.5 * g * flightTime * flightTime) / flightTime;
  return { v: new THREE.Vector3(vx, vy, vz), flightTime };
}

export function createDinodedAgent(o) {
  const projectiles = []; // { pairId, kind:'stick'|'barrel', p, v, team, ownerIsLocal, age, maxAge, mesh, exploded }
  const handBombs = [];   // { kind:'bot'|'remote'|'local', target, team, ownerIsLocal, flyT, flyDur, fuse, from, pos, mesh }
  const rings = [];
  const ray = new THREE.Raycaster();
  const downRay = new THREE.Raycaster();
  const DOWN = new THREE.Vector3(0, -1, 0);
  let pairSeq = 1;

  // Aim projection state
  let aimingMode = null; // null | 'sticks' | 'barrel'
  let aimTarget = new THREE.Vector3();
  let aimNormal = new THREE.Vector3(0, 1, 0);
  let aimStart = new THREE.Vector3();

  // Live 3D Trajectory Arc + Landing Zone Rings!
  const projGroup = new THREE.Group();
  projGroup.visible = false;
  const ARC_DOTS = 26;
  const arcDots = [];
  const arcDotMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9, depthWrite: false });
  const arcDotGeo = new THREE.SphereGeometry(0.0425, 8, 6); // 2x smaller trajectory indicator spheres!
  for (let i = 0; i < ARC_DOTS; i++) {
    const dot = new THREE.Mesh(arcDotGeo, arcDotMat);
    dot.raycast = () => {};
    projGroup.add(dot);
    arcDots.push(dot);
  }
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0xff8c2b,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.0, 48), outerRingMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.raycast = () => {};
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0xff2e3b,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), innerRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.raycast = () => {};
  const fillDiscMat = new THREE.MeshBasicMaterial({
    color: 0xff3b30,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fillDisc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), fillDiscMat);
  fillDisc.rotation.x = -Math.PI / 2;
  fillDisc.raycast = () => {};
  const centerDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3a8, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }),
  );
  centerDot.rotation.x = -Math.PI / 2;
  centerDot.raycast = () => {};
  const targetMarker = new THREE.Group();
  targetMarker.add(fillDisc, outerRing, innerRing, centerDot);
  projGroup.add(targetMarker);
  o.scene.add(projGroup);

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

  function spawnBlastRing(pos, radius, color) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.0, 40), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, Math.max(0.09, pos.y + 0.08), pos.z);
    ring.raycast = () => {};
    o.scene.add(ring);
    rings.push({ ring, mat, radius, life: 0.42, maxLife: 0.42 });
  }

  // Computes exact landing target point for throwable lob (strictly capped at DINODED_MAX_RANGE = 30 m from player!).
  function computeAimPoint() {
    o.camera.updateMatrixWorld(true);
    const camPos = o.camera.position.clone();
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const footY = o.getJy?.() ?? 0;
    const playerBase = new THREE.Vector3(camPos.x, footY, camPos.z);

    let pt = null;
    let nrm = new THREE.Vector3(0, 1, 0);

    // 1. Direct raycast against walls, roofs, and floor within 30 m!
    ray.set(camPos, dir);
    ray.far = DINODED_MAX_RANGE + 2.5;
    const hits = ray.intersectObjects(o.solids || [], false);
    if (hits.length) {
      const h = hits[0];
      const hDist = Math.hypot(h.point.x - playerBase.x, h.point.z - playerBase.z);
      if (hDist <= DINODED_MAX_RANGE) {
        pt = h.point.clone();
        if (h.face) nrm = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize();
      }
    }

    // 2. Fallback: looking horizontally/upward or past 30 m -> project out along aim direction, clamped to 30 m!
    if (!pt) {
      const flat = new THREE.Vector3(dir.x, 0, dir.z);
      const flatLen = flat.length();
      if (flatLen < 0.05) {
        // Looking straight down/up: target right beneath player's feet!
        pt = new THREE.Vector3(camPos.x, footY + 0.05, camPos.z);
      } else {
        flat.divideScalar(flatLen);
        // Pitch maps smoothly: looking down -> close (for easy Dyna-Jumps), horizon/up -> full 30 m!
        let desiredDist = DINODED_MAX_RANGE;
        if (dir.y < -0.05) {
          const groundT = (camPos.y - footY) / Math.max(0.05, -dir.y);
          desiredDist = THREE.MathUtils.clamp(groundT * flatLen, 0.0, DINODED_MAX_RANGE);
        }
        const tx = camPos.x + flat.x * desiredDist;
        const tz = camPos.z + flat.z * desiredDist;
        // Snap onto ground/roof surface at (tx, tz)
        downRay.set(new THREE.Vector3(tx, Math.max(camPos.y + 8, 12), tz), DOWN);
        downRay.far = 26;
        const dh = downRay.intersectObjects(o.solids || [], false)[0];
        const ty = dh ? dh.point.y : Math.max(0, o.groundAt?.(tx, tz, footY) ?? 0);
        pt = new THREE.Vector3(tx, ty + 0.04, tz);
      }
    }

    // Hard guarantee: horizontal distance from player to explosion center NEVER exceeds 30.0 m!
    const ddx = pt.x - playerBase.x;
    const ddz = pt.z - playerBase.z;
    const hd = Math.hypot(ddx, ddz);
    if (hd > DINODED_MAX_RANGE) {
      const k = DINODED_MAX_RANGE / hd;
      pt.x = playerBase.x + ddx * k;
      pt.z = playerBase.z + ddz * k;
    }

    aimStart.copy(camPos).add(new THREE.Vector3(0, -0.18, 0));
    aimTarget.copy(pt);
    aimNormal.copy(nrm);
    return { start: aimStart, target: aimTarget, normal: aimNormal };
  }

  function startAim(mode = 'sticks') {
    aimingMode = mode;
    computeAimPoint();
    projGroup.visible = true;
    return true;
  }

  function cancelAim() {
    aimingMode = null;
    projGroup.visible = false;
  }

  function isAiming() {
    return !!aimingMode;
  }

  function getAimMode() {
    return aimingMode;
  }

  function updateProjectionVisuals() {
    if (!aimingMode) {
      projGroup.visible = false;
      return;
    }
    const { start, target } = computeAimPoint();
    const { v, flightTime } = computeLobVelocity(start, target);
    const isBarrel = aimingMode === 'barrel';

    projGroup.visible = true;
    arcDotMat.color.setHex(isBarrel ? 0xff453a : 0xffd166);
    for (let i = 0; i < ARC_DOTS; i++) {
      const frac = (i + 1) / (ARC_DOTS + 1);
      const t = frac * flightTime;
      const d = arcDots[i];
      d.position.set(
        start.x + v.x * t,
        start.y + v.y * t - 0.5 * PROJ_GRAVITY * t * t,
        start.z + v.z * t,
      );
      d.scale.setScalar(isBarrel ? 1.35 : 0.95);
    }

    targetMarker.position.set(target.x, Math.max(0.06, target.y + 0.06), target.z);
    if (isBarrel) {
      outerRing.scale.setScalar(DINODED_BARREL_R);
      outerRingMat.color.setHex(0xff2e3b);
      innerRing.visible = true;
      innerRing.scale.setScalar(DINODED_BARREL_R * 0.55);
      innerRingMat.color.setHex(0xffe14d);
      fillDisc.scale.setScalar(DINODED_BARREL_R);
      fillDiscMat.color.setHex(0xff2e3b);
    } else {
      outerRing.scale.setScalar(DINODED_STICK_OUTER_R);
      outerRingMat.color.setHex(0xff9f2e);
      innerRing.visible = true;
      innerRing.scale.setScalar(DINODED_STICK_INNER_R);
      innerRingMat.color.setHex(0xff2a36);
      fillDisc.scale.setScalar(DINODED_STICK_OUTER_R);
      fillDiscMat.color.setHex(0xff5228);
    }
  }

  function spawnTwinSticks(startL, startR, target, team, ownerIsLocal) {
    const pid = `dino-${team}-${Date.now()}-${pairSeq++}`;
    const midStart = startL.clone().add(startR).multiplyScalar(0.5);
    const sideVec = startR.clone().sub(startL);
    if (sideVec.lengthSq() > 1e-6) sideVec.normalize();
    else sideVec.set(1, 0, 0);

    for (const [sign, sPos] of [[-1, startL], [1, startR]]) {
      const landPt = target.clone().addScaledVector(sideVec, sign * 0.22);
      const { v, flightTime } = computeLobVelocity(sPos, landPt);
      const mesh = buildDynamiteStickMesh(1.05);
      mesh.position.copy(sPos);
      o.scene.add(mesh);
      projectiles.push({
        pairId: pid,
        kind: 'stick',
        p: sPos.clone(),
        v,
        team,
        ownerIsLocal,
        age: 0,
        maxAge: flightTime + 0.35,
        landed: false,
        fuseLeft: DINODED_IMPACT_FUSE,
        pairPrimary: false,
        mesh,
        exploded: false,
      });
    }
    o.sound?.('throw', midStart, 0.85);
    return pid;
  }

  function spawnBarrel(start, target, team, ownerIsLocal) {
    const pid = `dinobarrel-${team}-${Date.now()}-${pairSeq++}`;
    const { v, flightTime } = computeLobVelocity(start, target);
    const mesh = buildDynamiteBarrelMesh(1.0);
    mesh.position.copy(start);
    o.scene.add(mesh);
    projectiles.push({
      pairId: pid,
      kind: 'barrel',
      p: start.clone(),
      v,
      team,
      ownerIsLocal,
      age: 0,
      maxAge: flightTime + 0.35,
      landed: false,
      fuseLeft: DINODED_IMPACT_FUSE,
      pairPrimary: true,
      mesh,
      exploded: false,
    });
    o.sound?.('throw', start, 0.95);
    return pid;
  }

  function releaseAim() {
    if (!aimingMode) return null;
    const mode = aimingMode;
    const { start, target } = computeAimPoint();
    cancelAim();

    o.camera.updateMatrixWorld(true);
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0).normalize();
    const team = o.myTeam();

    if (mode === 'barrel') {
      spawnBarrel(start, target, team, true);
      if (o.isMp()) o.send({ t: 'dinoBarrel', s: start.toArray(), e: target.toArray() });
      return { mode: 'barrel', target: target.clone() };
    }
    const startL = start.clone().addScaledVector(right, -0.34);
    const startR = start.clone().addScaledVector(right, 0.34);
    spawnTwinSticks(startL, startR, target, team, true);
    if (o.isMp()) o.send({ t: 'dinoSticks', sl: startL.toArray(), sr: startR.toArray(), e: target.toArray() });
    return { mode: 'sticks', target: target.clone() };
  }

  function spawnBlastSphere(pos, radius, color) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), mat);
    sphere.position.copy(pos);
    sphere.raycast = () => {};
    o.scene.add(sphere);
    rings.push({ ring: sphere, mat, radius, life: 0.32, maxLife: 0.32, isSphere: true });
  }

  function detonateProjectile(proj, center) {
    const isBarrel = proj.kind === 'barrel';
    const radius = isBarrel ? DINODED_BARREL_R : DINODED_STICK_OUTER_R;
    const forceMul = isBarrel ? DINODED_BARREL_JUMP_MULT : 1.0;

    // Remove the paired twin stick simultaneously so both sticks form ONE unified spherical blast!
    for (const other of projectiles) {
      if (other.pairId === proj.pairId) other.exploded = true;
    }

    // Visual & Audio explosion (true 3D spherical blast flash + rings!)
    o.fx?.explode?.(center);
    o.fx?.flash?.(center, isBarrel ? 0xff2e2e : 0xff6a1a, isBarrel ? 4.4 : 3.2, isBarrel ? 0.42 : 0.32);
    o.fx?.sparks?.(center, null, 'bot', isBarrel ? 36 : 24, isBarrel ? 7.0 : 5.2);
    o.sound?.('boom', center, isBarrel ? 1.05 : 0.88);
    spawnBlastSphere(center, radius, isBarrel ? 0xff2e3b : 0xff7b28);
    spawnBlastRing(center, radius, isBarrel ? 0xff2e3b : 0xff8c2b);
    if (!isBarrel) spawnBlastRing(center, DINODED_STICK_INNER_R, 0xff2a36);
    if (isBarrel) {
      // Big Red Barrel destroys walls/blocks AND shatters all bushes in its blast radius (authoritative from owner -> synced via wallBlast/bushDmg!)
      if (proj.ownerIsLocal) {
        o.onDestroyWalls?.(center, radius, true);
        o.onBushBlast?.(center, radius, 9999, true);
        o.damageSdBoxesInRadius?.(center, radius, DINODED_BARREL_DMG, true);
      }
    } else if (proj.ownerIsLocal) {
      o.onBushBlast?.(center, radius, DINODED_STICK_INNER_DMG);
    }

    // 1. Dyna-Jump Blast Impulse on local DinoDed (ZERO self-damage!)
    if (proj.ownerIsLocal && o.playerAlive?.()) {
      const footY = o.getJy?.() ?? 0;
      const imp = computeBlastImpulse(center, radius, forceMul, o.camera.position.x, footY, o.camera.position.z);
      if (imp) o.applyBlastImpulse?.(imp);
    }

    // 2. Enemy damage (true 3D sphere distance including vertical/airborne height, NEVER headshots!)
    if (!proj.ownerIsLocal) return;
    const team = proj.team;
    const weaponName = isBarrel ? 'БОЧКА ДИНОДЕДА' : 'ДИНАМИТ';
    const dmgAtDist = (d) => {
      if (d > radius) return 0;
      if (isBarrel) return DINODED_BARREL_DMG;
      return d <= DINODED_STICK_INNER_R ? DINODED_STICK_INNER_DMG : DINODED_STICK_OUTER_DMG;
    };

    let hitAny = false, killedAny = false;
    for (const b of o.bots || []) {
      if (!b.alive || (b.team || 'red') === team) continue;
      // Include bot's airborne jumpY so damage checks a TRUE 3D sphere, not a flat 2D plane!
      const botFootY = b.g.position.y + (b.jumpY || 0);
      const bp = new THREE.Vector3(b.g.position.x, botFootY + 0.9, b.g.position.z);
      const d = bp.distanceTo(center);
      const dmg = dmgAtDist(d);
      if (dmg > 0) {
        hitAny = true;
        const dir = bp.clone().sub(center);
        if (dir.lengthSq() < 1e-4) dir.set(0, 1, 0);
        else dir.normalize();
        const kb = isBarrel ? computeBlastImpulse(center, radius, DINODED_BARREL_JUMP_MULT, b.g.position.x, botFootY, b.g.position.z) : null;
        if (kb && !o.isGuest?.()) o.applyBotBlastImpulse?.(b, kb);
        // head = false always: dynamite & barrel NEVER deal headshot damage!
        if (o.damageBot?.(b, dmg, false, dir, center, { weaponName, kb })) killedAny = true;
      }
    }
    const rems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    if (o.isMp()) {
      for (const r of rems) {
        if (!r || !r.alive || r.invulnerable || r.team === team || !r.g) continue;
        const rp = new THREE.Vector3(r.g.position.x, r.g.position.y + 0.9, r.g.position.z);
        const dmg = dmgAtDist(rp.distanceTo(center));
        if (dmg > 0) {
          hitAny = true;
          const kb = isBarrel ? computeBlastImpulse(center, radius, DINODED_BARREL_JUMP_MULT, r.g.position.x, r.g.position.y, r.g.position.z) : null;
          o.damageRemote?.(r.id, dmg, weaponName, kb);
        }
      }
    }
    o.damageMinionsInSphere?.(center, radius, (d) => dmgAtDist(d), team);
    for (const g of o.generators || []) {
      if (g.health <= 0 || g.enemy !== (team === 'blue')) continue;
      const gp = g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
      const dmg = dmgAtDist(gp.distanceTo(center));
      if (dmg > 0) {
        o.damageGen?.(g, dmg);
        hitAny = true;
      }
    }
    if (hitAny) o.sound?.(killedAny ? 'kill' : 'hitmark');
  }

  // ── X ULTIMATE: Hot-Potato Dynamite into Nearest Visually-Visible Enemy's Hands (12 m radius, 0.5 s fuse, 300 dmg) ──
  function hasVisualContact(originPos, targetPos, camFwd) {
    // Must be in front hemisphere of player's gaze AND unobstructed by walls, bushes, or smokes!
    const toT = targetPos.clone().sub(originPos);
    const len = toT.length();
    if (len > 0.25 && camFwd) {
      toT.divideScalar(len);
      if (toT.dot(camFwd) < 0.15) return false;
    }
    if (o.canSeeTarget && !o.canSeeTarget(originPos, targetPos)) return false;
    return true;
  }

  function findNearestEnemyIn12m(originPos, team, camFwd) {
    let best = null;
    let bestDist = DINODED_ULT_RANGE;
    for (const b of o.bots || []) {
      if (!b.alive || (b.team || 'red') === team || !b.g) continue;
      const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.25, 0));
      const d = bp.distanceTo(originPos);
      if (d <= bestDist && hasVisualContact(originPos, bp, camFwd)) {
        bestDist = d;
        best = { kind: 'bot', bot: b, pos: bp };
      }
    }
    const rems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    if (o.isMp()) {
      for (const r of rems) {
        if (!r || !r.alive || r.invulnerable || r.team === team || !r.g) continue;
        const rp = r.g.position.clone().add(new THREE.Vector3(0, 1.25, 0));
        const d = rp.distanceTo(originPos);
        if (d <= bestDist && hasVisualContact(originPos, rp, camFwd)) {
          bestDist = d;
          best = { kind: 'remote', remote: r, pos: rp };
        }
      }
    }
    return best;
  }

  function buildHandBundleMesh() {
    const g = new THREE.Group();
    for (const ox of [-0.055, 0, 0.055]) {
      const s = buildDynamiteStickMesh(0.95);
      s.position.set(ox, 0, Math.abs(ox) * 0.4);
      s.rotation.z = -ox * 2.0;
      g.add(s);
    }
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.28, 20),
      new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    glowRing.raycast = () => {};
    g.add(glowRing);
    g.userData.glowRing = glowRing;
    return g;
  }

  function castHandUlt() {
    o.camera.updateMatrixWorld(true);
    const team = o.myTeam();
    const origin = o.camera.position.clone();
    const camFwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const best = findNearestEnemyIn12m(origin, team, camFwd);
    if (!best) return false; // No visible enemy in 12 m (or hidden in bush/smoke) -> ultimate NOT used!

    const mesh = buildHandBundleMesh();
    mesh.position.copy(origin);
    o.scene.add(mesh);
    handBombs.push({
      kind: best.kind,
      target: best.kind === 'bot' ? best.bot : best.remote,
      team,
      ownerIsLocal: true,
      flyT: 0,
      flyDur: 0.12,
      fuse: DINODED_ULT_FUSE,
      attached: false,
      from: origin.clone(),
      pos: origin.clone(),
      mesh,
    });
    o.sound?.('throw', origin, 0.95);
    if (o.isMp()) {
      o.send({
        t: 'dinoUlt',
        kind: best.kind,
        targetId: best.kind === 'remote' ? best.remote.id : best.bot.index,
        from: origin.toArray(),
      });
    }
    return true;
  }

  function receiveSticks(m, team) {
    if (!m || !Array.isArray(m.sl) || !Array.isArray(m.sr) || !Array.isArray(m.e)) return;
    spawnTwinSticks(new THREE.Vector3(...m.sl), new THREE.Vector3(...m.sr), new THREE.Vector3(...m.e), team, false);
  }

  function receiveBarrel(m, team) {
    if (!m || !Array.isArray(m.s) || !Array.isArray(m.e)) return;
    spawnBarrel(new THREE.Vector3(...m.s), new THREE.Vector3(...m.e), team, false);
  }

  function receiveUlt(m, team) {
    if (!m || !Array.isArray(m.from)) return;
    const from = new THREE.Vector3(...m.from);
    if (m.kind === 'remote' && m.targetId === o.myId?.()) {
      // Enemy DinoDed threw the hot-potato dynamite directly into OUR hands!
      handBombs.push({
        kind: 'local',
        target: null,
        team,
        ownerIsLocal: false,
        flyT: 0,
        flyDur: 0.12,
        fuse: DINODED_ULT_FUSE,
        attached: false,
        from,
        pos: from.clone(),
        mesh: null,
      });
      o.notify?.('ДИНАМИТ В РУКАХ! 0.5 С');
      o.sound?.('throw', o.camera.position, 0.95);
      return;
    }
    let targetObj = null;
    if (m.kind === 'bot') targetObj = (o.bots || [])[m.targetId] || null;
    else if (m.kind === 'remote') {
      const rems = o.remotes ? o.remotes() : [];
      targetObj = rems.find((r) => r && r.id === m.targetId) || null;
    }
    if (!targetObj) return;
    const mesh = buildHandBundleMesh();
    mesh.position.copy(from);
    o.scene.add(mesh);
    handBombs.push({
      kind: m.kind,
      target: targetObj,
      team,
      ownerIsLocal: false,
      flyT: 0,
      flyDur: 0.12,
      fuse: DINODED_ULT_FUSE,
      attached: false,
      from,
      pos: from.clone(),
      mesh,
    });
  }

  function localHandBombRemaining() {
    for (const hb of handBombs) {
      if (hb.kind === 'local' && hb.attached && hb.fuse > 0) return hb.fuse;
    }
    return 0;
  }

  function update(dt) {
    updateProjectionVisuals();

    // Update flying & 0.7 s landed-fuse dynamite sticks & barrels
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      if (pr.exploded) {
        disposeObj(pr.mesh);
        projectiles.splice(i, 1);
        continue;
      }
      if (pr.landed) {
        pr.fuseLeft -= dt;
        const t = 1 - Math.max(0, pr.fuseLeft) / DINODED_IMPACT_FUSE;
        const pulse = 1 + t * 0.24 + Math.sin(t * 28) * 0.08;
        pr.mesh.scale.setScalar((pr.kind === 'barrel' ? 1.0 : 1.05) * pulse);
        const sp = pr.mesh.userData?.spark;
        if (sp) sp.scale.setScalar(1.0 + Math.random() * 1.1);
        if (pr.fuseLeft <= 0) {
          if (pr.pairPrimary) detonateProjectile(pr, pr.p.clone());
          disposeObj(pr.mesh);
          projectiles.splice(i, 1);
        }
        continue;
      }
      pr.age += dt;
      pr.v.y -= PROJ_GRAVITY * dt;
      const step = pr.v.clone().multiplyScalar(dt);
      const len = step.length();
      let hitPt = null;
      if (len > 1e-5) {
        const dir = step.clone().divideScalar(len);
        ray.set(pr.p, dir);
        ray.far = len + 0.08;
        const h = ray.intersectObjects(o.solids || [], false)[0];
        if (h) {
          const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize() : dir.clone().negate();
          hitPt = h.point.clone().addScaledVector(n, pr.kind === 'barrel' ? 0.24 : 0.08);
        }
      }
      if (!hitPt) {
        pr.p.add(step);
        const gY = o.groundAt?.(pr.p.x, pr.p.z, pr.p.y) ?? 0;
        if (pr.p.y <= gY + 0.06 || pr.age >= pr.maxAge) {
          hitPt = new THREE.Vector3(pr.p.x, Math.max(gY + (pr.kind === 'barrel' ? 0.24 : 0.08), pr.p.y), pr.p.z);
        }
      }
      if (hitPt) {
        // Touching ground or wall arms a 0.7 s sizzling fuse (for sticks & barrel alike)!
        pr.p.copy(hitPt);
        pr.v.set(0, 0, 0);
        pr.mesh.position.copy(hitPt);
        pr.landed = true;
        pr.fuseLeft = DINODED_IMPACT_FUSE;
        const alreadyPrimary = projectiles.some((other) => other !== pr && other.pairId === pr.pairId && other.pairPrimary);
        pr.pairPrimary = !alreadyPrimary;
        if (pr.pairPrimary) {
          // Arm paired twin stick cleanly at the same impact spot so both sizzle & detonate together after 0.7 s!
          for (const other of projectiles) {
            if (other !== pr && other.pairId === pr.pairId && !other.landed) {
              other.landed = true;
              other.fuseLeft = DINODED_IMPACT_FUSE;
              other.pairPrimary = false;
              other.p.copy(hitPt).add(new THREE.Vector3(0.18, 0, -0.14));
              other.v.set(0, 0, 0);
              other.mesh.position.copy(other.p);
            }
          }
          const warnR = pr.kind === 'barrel' ? DINODED_BARREL_R : DINODED_STICK_OUTER_R;
          spawnBlastRing(hitPt, warnR, pr.kind === 'barrel' ? 0xff3b30 : 0xffa726);
          o.fx?.sparks?.(hitPt, null, 'bot', 8, 2.5);
          o.sound?.('hit', hitPt, 0.55);
        }
        continue;
      }
      pr.mesh.position.copy(pr.p);
      pr.mesh.rotation.x += dt * (pr.kind === 'barrel' ? 7.5 : 12.0);
      pr.mesh.rotation.z += dt * (pr.kind === 'barrel' ? 4.5 : 8.0);
      const sp = pr.mesh.userData?.spark;
      if (sp) sp.scale.setScalar(0.8 + Math.random() * 0.7);
    }

    // Update X Ultimate hand-attached hot-potato dynamites!
    let hasLocalBomb = false;
    for (let i = handBombs.length - 1; i >= 0; i--) {
      const hb = handBombs[i];
      const getHandWorldPos = () => {
        if (hb.kind === 'local') return o.camera.position.clone();
        if (hb.kind === 'bot' && hb.target?.g) {
          const ry = hb.target.g.rotation.y || 0;
          return hb.target.g.position.clone().add(new THREE.Vector3(Math.sin(ry) * 0.44, 1.05, Math.cos(ry) * 0.44));
        }
        if (hb.kind === 'remote' && hb.target?.g) {
          const ry = hb.target.g.rotation.y || 0;
          return hb.target.g.position.clone().add(new THREE.Vector3(Math.sin(ry) * 0.44, 1.05, Math.cos(ry) * 0.44));
        }
        return hb.pos.clone();
      };

      const targetDead =
        (hb.kind === 'bot' && !hb.target?.alive) ||
        (hb.kind === 'remote' && !hb.target?.alive) ||
        (hb.kind === 'local' && !o.playerAlive?.());

      if (targetDead) {
        disposeObj(hb.mesh);
        handBombs.splice(i, 1);
        continue;
      }

      const handPos = getHandWorldPos();
      if (!hb.attached) {
        hb.flyT += dt;
        const frac = Math.min(1, hb.flyT / hb.flyDur);
        hb.pos.lerpVectors(hb.from, handPos, frac);
        hb.pos.y += Math.sin(frac * Math.PI) * 0.55;
        if (hb.mesh) {
          hb.mesh.position.copy(hb.pos);
          hb.mesh.rotation.x += dt * 16;
        }
        if (frac >= 1) {
          hb.attached = true;
          o.sound?.('hit', handPos, 0.9);
          o.fx?.sparks?.(handPos, null, 'bot', 10, 3.2);
        }
        continue;
      }

      // Attached in enemy's hands for 0.50 s! Rapid panic shake + pulsing glow + sparking fuse!
      hb.fuse -= dt;
      hb.pos.copy(handPos);
      if (hb.kind === 'local') {
        hasLocalBomb = true;
        if (o.handBombVm) {
          o.handBombVm.visible = true;
          const panic = 0.018 + (1 - Math.max(0, hb.fuse) / DINODED_ULT_FUSE) * 0.025;
          o.handBombVm.position.set(
            (Math.random() - 0.5) * panic,
            -0.15 + (Math.random() - 0.5) * panic,
            -0.42 + Math.sin(hb.fuse * 45) * 0.02,
          );
          o.handBombVm.rotation.z = Math.sin(hb.fuse * 55) * 0.25;
        }
      } else if (hb.mesh) {
        const shake = 0.06;
        hb.mesh.position.set(
          handPos.x + (Math.random() - 0.5) * shake,
          handPos.y + Math.sin(hb.fuse * 48) * 0.07,
          handPos.z + (Math.random() - 0.5) * shake,
        );
        hb.mesh.rotation.set(0.35 + Math.sin(hb.fuse * 40) * 0.3, hb.fuse * 14, Math.cos(hb.fuse * 44) * 0.25);
        const pulse = 1.0 + (1 - Math.max(0, hb.fuse) / DINODED_ULT_FUSE) * 0.55;
        hb.mesh.scale.setScalar(pulse);
        if (hb.mesh.userData?.glowRing) hb.mesh.userData.glowRing.lookAt(o.camera.position);
      }

      if (hb.fuse <= 0) {
        // BOOM! 300 damage right in the enemy's hands!
        const blastPt = handPos.clone();
        o.fx?.explode?.(blastPt);
        o.fx?.flash?.(blastPt, 0xff2a2a, 3.8, 0.36);
        o.fx?.sparks?.(blastPt, null, 'bot', 30, 5.8);
        o.sound?.('boom', blastPt, 1.0);
        spawnBlastRing(blastPt, 2.8, 0xff2a36);

        if (hb.ownerIsLocal) {
          if (hb.kind === 'bot' && hb.target?.alive) {
            const killed = o.damageBot?.(hb.target, DINODED_ULT_DMG, false, new THREE.Vector3(0, 1, 0), blastPt, { weaponName: 'ДИНАМИТ В РУКИ' });
            o.sound?.(killed ? 'kill' : 'hitmark');
          } else if (hb.kind === 'remote' && hb.target?.alive && !hb.target.invulnerable) {
            o.damageRemote?.(hb.target.id, DINODED_ULT_DMG, 'ДИНАМИТ В РУКИ');
            o.sound?.('hitmark');
          }
        }
        disposeObj(hb.mesh);
        handBombs.splice(i, 1);
      }
    }
    if (!hasLocalBomb && o.handBombVm) o.handBombVm.visible = false;

    // Update blast rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        o.scene.remove(r.ring);
        r.ring.geometry.dispose();
        r.mat.dispose();
        rings.splice(i, 1);
      } else {
        const t = 1 - r.life / r.maxLife;
        r.ring.scale.setScalar((r.isSphere ? 0.25 + t * 0.75 : 0.35 + t) * r.radius);
        r.mat.opacity = (1 - t) * (r.isSphere ? 0.34 : 0.85);
      }
    }
  }

  function reset() {
    cancelAim();
    while (projectiles.length) disposeObj(projectiles.pop().mesh);
    while (handBombs.length) disposeObj(handBombs.pop().mesh);
    while (rings.length) {
      const r = rings.pop();
      o.scene.remove(r.ring);
      r.ring.geometry.dispose();
      r.mat.dispose();
    }
    if (o.handBombVm) o.handBombVm.visible = false;
  }

  return {
    startAim,
    releaseAim,
    cancelAim,
    isAiming,
    getAimMode,
    castHandUlt,
    receiveSticks,
    receiveBarrel,
    receiveUlt,
    localHandBombRemaining,
    update,
    reset,
    inspect: () => ({
      aimingMode,
      aimTarget: aimTarget.toArray(),
      projectiles: projectiles.length,
      handBombs: handBombs.length,
    }),
  };
}
