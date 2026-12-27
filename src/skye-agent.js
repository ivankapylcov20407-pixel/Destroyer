// Skye (Initiator) agent module:
// 1. Q ability (4 pts): Guiding Light Hawk — small greenish-jade bird that flies forward while
//    the player stays in Skye's body and steers its flight left/right/up/down via mouse movement.
//    Pressing Q a second time detonates the bird as a Reyn-identical flashbang!
// 2. X ultimate (7 pts): Tasmanian Wolf (first-person control, 8 s duration) while Skye stands
//    still in trance. Wolf vision range is 0.5x normal bot sight (~21 m, thick jade nearsight fog).
//    LMB launches a 6 m forward lunge that explodes on contact with ANYTHING, dealing 130 damage
//    and stunning enemies within a 7 m radius!
import * as THREE from 'three';

export const SKYE_HAWK_SPEED = 15.4; // Increased 1.4x (11.0 -> 15.4 m/s) for brisk agile steering
export const SKYE_HAWK_MAX_LIFE = 4.2;
export const SKYE_HAWK_STEER_GAIN = 1.65;

export const SKYE_WOLF_DURATION = 8.0;       // 8 seconds lifetime
export const SKYE_WOLF_MAX_HP = 170;         // Independent 170 HP (was 120 HP!)
export const SKYE_WOLF_VISION_RADIUS = 21.0; // Half of normal bot sight (72 * 0.585 / 2 ≈ 21 m)
export const SKYE_WOLF_SPEED = 9.8;          // Agile wolf sprint speed
export const SKYE_WOLF_LUNGE_DIST = 10.2;    // 1.7x lunge distance (was 6.0 m -> 10.2 m)
export const SKYE_WOLF_LUNGE_SPEED = 26.0;   // Fast predatory leap
export const SKYE_WOLF_BLAST_RADIUS = 7.0;   // 7 m explosion & stun radius
export const SKYE_WOLF_DAMAGE = 130;         // 130 damage on blast
export const SKYE_WOLF_STUN_SEC = 2.6;       // Stun duration on hit enemies

// Skye E: Green Jellyfish Seekers (1 per opponent, 300 HP, < 2 m -> 2 s blind + 3 s stun; waits at base if dead/invulnerable!)
export const SKYE_JELLY_COST = 8;
export const SKYE_JELLY_HP = 300;
export const SKYE_JELLY_SPEED = 7.2;
export const SKYE_JELLY_BITE_RADIUS = 2.0;
export const SKYE_JELLY_BLIND_SEC = 2.0;
export const SKYE_JELLY_STUN_SEC = 3.0;
export const SKYE_JELLY_WAIT_DIST = 4.2;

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

const outlineMat = new THREE.MeshBasicMaterial({ color: 0x13241d, side: THREE.BackSide });

function addPart(parent, geo, mat, pos, rot = null, scale = null, ol = 0.014) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  if (ol) {
    const o = new THREE.Mesh(geo, outlineMat);
    geo.computeBoundingSphere();
    o.scale.setScalar(1 + ol / Math.max(0.03, geo.boundingSphere.radius));
    o.raycast = () => {};
    m.add(o);
  }
  parent.add(m);
  return m;
}

// Small greenish-jade Guiding Light Hawk (~0.55 m wingspan, compact relative to characters).
export function buildSkyeHawkModel() {
  const root = new THREE.Group();
  root.name = 'SkyeHawk';
  const jade = toon(0x2cd488, 0.45);
  const forest = toon(0x1b6346, 0.15);
  const mint = toon(0x88ffd0, 1.15);
  const gold = toon(0xf6d55c, 0.95);

  // Compact aerodynamic body (+Z is forward).
  addPart(root, new THREE.CapsuleGeometry(0.068, 0.19, 5, 10), jade, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.85], 0.01);
  // Head + sharp curved beak + glowing eyes.
  addPart(root, new THREE.SphereGeometry(0.062, 10, 8), forest, [0, 0.03, 0.14], null, [0.95, 0.9, 1.1], 0.008);
  addPart(root, new THREE.ConeGeometry(0.028, 0.085, 6), gold, [0, 0.015, 0.215], [Math.PI / 2 + 0.18, 0, 0], null, 0);
  for (const s of [-1, 1]) {
    addPart(root, new THREE.SphereGeometry(0.015, 8, 6), mint, [s * 0.042, 0.04, 0.165], null, null, 0);
  }
  // Glowing feather crest & fanned emerald tail.
  addPart(root, new THREE.ConeGeometry(0.032, 0.09, 5), mint, [0, 0.085, 0.10], [-0.55, 0, 0], null, 0);
  addPart(root, new THREE.BoxGeometry(0.16, 0.018, 0.20), mint, [0, 0.01, -0.20], [0.12, 0, 0], null, 0.006);

  // Articulated flapping left & right wings.
  const wings = [];
  for (const s of [-1, 1]) {
    const wPivot = new THREE.Group();
    wPivot.position.set(s * 0.05, 0.025, 0.02);
    addPart(wPivot, new THREE.BoxGeometry(0.24, 0.022, 0.13), jade, [s * 0.12, 0, -0.01], [0, s * -0.18, 0], null, 0.008);
    addPart(wPivot, new THREE.BoxGeometry(0.14, 0.016, 0.095), mint, [s * 0.27, 0.005, -0.04], [0, s * -0.32, 0], null, 0);
    root.add(wPivot);
    wings.push({ pivot: wPivot, sign: s });
  }

  // Soft emerald spirit glow aura around the small hawk.
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0x52ffad,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  aura.raycast = () => {};
  root.add(aura);
  root.traverse((m) => (m.raycast = () => {}));
  root.userData = { wings, aura };
  return root;
}

// Glowing emerald-green Jellyfish seeker model for Skye's E ability (300 HP, undulating tentacles + HP bar!).
export function buildSkyeJellyfishModel() {
  const root = new THREE.Group();
  root.name = 'SkyeJellyfish';
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0x2ef295,
    emissive: 0x16b868,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.82,
    roughness: 0.22,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xa6ffd6,
    transparent: true,
    opacity: 0.92,
  });
  const tentMat = new THREE.MeshStandardMaterial({
    color: 0x3ef8a4,
    emissive: 0x18c474,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  // Translucent dome bell
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), bellMat);
  bell.position.y = 0.08;
  // Glowing inner nucleus + rim halo
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), coreMat);
  core.position.y = 0.18;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.51, 0.042, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0x8effca, transparent: true, opacity: 0.88 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.10;

  // 6 articulated undulating tentacles dangling below the bell
  const tentacles = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.30, -0.10, Math.sin(a) * 0.30);
    const len = 0.72 + (i % 2) * 0.20;
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, len, 4, 6), tentMat);
    seg.position.y = -len * 0.52;
    pivot.add(seg);
    root.add(pivot);
    tentacles.push({ pivot, phase: i * 1.05 });
  }

  // Shootable hitbox sphere covering dome + upper tentacles
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hitMesh.position.y = 0.05;

  // Compact overhead HP bar (hidden until damaged)
  const hpGroup = new THREE.Group();
  hpGroup.position.set(0, 0.92, 0);
  hpGroup.visible = false;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.11), new THREE.MeshBasicMaterial({ color: 0x0b1712, side: THREE.DoubleSide }));
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.075), new THREE.MeshBasicMaterial({ color: 0x3ef8a4, side: THREE.DoubleSide }));
  fg.position.z = 0.005;
  bg.raycast = () => {};
  fg.raycast = () => {};
  hpGroup.add(bg, fg);

  root.add(bell, core, rim, hitMesh, hpGroup);
  root.userData = { bell, core, tentacles, hitMesh, hpGroup, hpFg: fg };
  return root;
}

// Beautiful cel-shaded Tasmanian Wolf / Spirit Hound:
// Predominantly greenish-jade spirit-wood coat with vivid crimson-red dorsal stripes/crests/ears
// and bright golden-yellow chest blaze, glowing eyes, paw bands & bushy tipped tail!
export function buildSkyeWolfModel() {
  const root = new THREE.Group();
  root.name = 'SkyeWolf';
  const jade = toon(0x28be7b, 0.22);
  const forest = toon(0x186b48, 0.12);
  const mint = toon(0x74ffc2, 0.85);
  const crimson = toon(0xd9363a, 0.28);
  const gold = toon(0xf6c945, 0.72);
  const dark = toon(0x16211c);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Muscular athletic canine torso (+Z is forward): deep emerald ribcage + sleek waist + haunches.
  addPart(bodyGroup, new THREE.CapsuleGeometry(0.23, 0.48, 6, 12), jade, [0, 0.56, 0.08], [Math.PI / 2, 0, 0], [0.95, 1, 1.02]);
  addPart(bodyGroup, new THREE.CapsuleGeometry(0.18, 0.34, 6, 10), forest, [0, 0.54, -0.26], [Math.PI / 2, 0, 0], [0.92, 1, 0.98]);

  // Golden-yellow chest blaze & warm crimson-red spirit mane/shoulder stripes!
  addPart(bodyGroup, new THREE.SphereGeometry(0.21, 12, 10), gold, [0, 0.56, 0.34], null, [0.95, 1.05, 0.78], 0.01);
  // Crimson dorsal tiger-wolf stripes along the back!
  for (let i = 0; i < 4; i++) {
    const zPos = 0.20 - i * 0.17;
    const width = 0.38 - i * 0.03;
    addPart(bodyGroup, new THREE.BoxGeometry(width, 0.08, 0.075), crimson, [0, 0.75 - i * 0.015, zPos], [0.1, 0, 0], null, 0.008);
    // Thin golden rune accent tucked behind each crimson stripe!
    addPart(bodyGroup, new THREE.BoxGeometry(width * 0.72, 0.045, 0.032), gold, [0, 0.78 - i * 0.015, zPos - 0.045], null, null, 0);
  }
  // Spiky crimson-and-jade spirit ruff around the neck & shoulders.
  for (const s of [-1, 1]) {
    addPart(bodyGroup, new THREE.ConeGeometry(0.11, 0.24, 5), crimson, [s * 0.21, 0.67, 0.28], [-0.45, 0, s * -0.55], null, 0.01);
    addPart(bodyGroup, new THREE.ConeGeometry(0.085, 0.20, 5), gold, [s * 0.16, 0.74, 0.22], [-0.65, 0, s * -0.35], null, 0.008);
  }

  // Sculpted fierce canine head + snout + dark nose + glowing golden-yellow eyes + tall red-tipped ears!
  const head = new THREE.Group();
  head.position.set(0, 0.74, 0.44);
  bodyGroup.add(head);
  addPart(head, new THREE.IcosahedronGeometry(0.195, 1), jade, [0, 0.04, 0.05], null, [0.96, 0.90, 1.15], 0.014);
  // Crimson forehead crest + cheek fur tufts.
  addPart(head, new THREE.ConeGeometry(0.075, 0.16, 4), crimson, [0, 0.19, 0.02], [-0.5, Math.PI / 4, 0], null, 0.008);
  for (const s of [-1, 1]) {
    addPart(head, new THREE.ConeGeometry(0.065, 0.14, 5), mint, [s * 0.18, -0.02, 0.02], [0, 0, s * -1.15], null, 0.008);
  }
  // Tapered muzzle + lower jaw + black nose + glowing golden eyes!
  addPart(head, new THREE.BoxGeometry(0.14, 0.11, 0.22), forest, [0, -0.01, 0.24], [0.06, 0, 0], null, 0.01);
  addPart(head, new THREE.BoxGeometry(0.11, 0.05, 0.17), gold, [0, -0.08, 0.22], [0.12, 0, 0], null, 0.006);
  addPart(head, new THREE.SphereGeometry(0.036, 8, 6), dark, [0, 0.015, 0.355], null, [1.1, 0.85, 0.9], 0);
  for (const s of [-1, 1]) {
    addPart(head, new THREE.SphereGeometry(0.036, 10, 8), gold, [s * 0.095, 0.075, 0.175], [0, 0, s * 0.25], [1.2, 0.7, 0.5], 0);
    // Pointed tall wolf ears: emerald outer ear + crimson inner flame ear!
    addPart(head, new THREE.ConeGeometry(0.068, 0.22, 5), forest, [s * 0.125, 0.23, -0.02], [-0.15, 0, s * -0.22], null, 0.01);
    addPart(head, new THREE.ConeGeometry(0.040, 0.15, 5), crimson, [s * 0.122, 0.22, 0.01], [-0.12, 0, s * -0.22], null, 0);
  }

  // Bushy jade-red-gold tail wagging at the back!
  const tail = new THREE.Group();
  tail.position.set(0, 0.58, -0.46);
  bodyGroup.add(tail);
  addPart(tail, new THREE.CapsuleGeometry(0.085, 0.28, 5, 8), jade, [0, 0.06, -0.16], [1.15, 0, 0], null, 0.01);
  addPart(tail, new THREE.ConeGeometry(0.11, 0.26, 6), crimson, [0, 0.14, -0.34], [-1.25, 0, 0], null, 0.01);
  addPart(tail, new THREE.ConeGeometry(0.075, 0.18, 6), gold, [0, 0.18, -0.46], [-1.25, 0, 0], null, 0);

  // 4 Articulated galloping legs with crimson knee plates, golden ankle rings & mint spirit claws!
  const legs = [];
  const legSpecs = [
    { x: -0.18, z: 0.28, front: true },
    { x: 0.18, z: 0.28, front: true },
    { x: -0.17, z: -0.30, front: false },
    { x: 0.17, z: -0.30, front: false },
  ];
  for (const sp of legSpecs) {
    const leg = new THREE.Group();
    leg.position.set(sp.x, 0.44, sp.z);
    addPart(leg, new THREE.CapsuleGeometry(0.075, 0.22, 4, 8), sp.front ? jade : forest, [0, -0.11, 0], null, null, 0.01);
    addPart(leg, new THREE.BoxGeometry(0.11, 0.08, 0.10), crimson, [0, -0.16, 0.04], null, null, 0.008);
    addPart(leg, new THREE.CapsuleGeometry(0.058, 0.18, 4, 8), jade, [0, -0.29, 0.01], null, null, 0.008);
    addPart(leg, new THREE.TorusGeometry(0.064, 0.016, 6, 12), gold, [0, -0.34, 0.01], [Math.PI / 2, 0, 0], null, 0);
    addPart(leg, new THREE.BoxGeometry(0.11, 0.065, 0.16), dark, [0, -0.405, 0.04], null, null, 0.008);
    addPart(leg, new THREE.BoxGeometry(0.09, 0.03, 0.05), mint, [0, -0.41, 0.125], null, null, 0);
    bodyGroup.add(leg);
    legs.push({ group: leg, front: sp.front, side: Math.sign(sp.x) });
  }

  root.userData = { bodyGroup, head, tail, legs };
  return root;
}

// First-person wolf snout/paws camera rig visible at bottom edges while controlling the wolf!
export function buildWolfFirstPersonRig() {
  const g = new THREE.Group();
  g.name = 'SkyeWolfFPRig';
  const jade = toon(0x28be7b, 0.28);
  const crimson = toon(0xd9363a, 0.35);
  const gold = toon(0xf6c945, 0.85);
  const mint = toon(0x74ffc2, 1.1);
  const dark = toon(0x16211c);

  const paws = [];
  for (const s of [-1, 1]) {
    const paw = new THREE.Group();
    paw.position.set(s * 0.34, -0.34, -0.52);
    addPart(paw, new THREE.CapsuleGeometry(0.062, 0.24, 4, 8), jade, [0, -0.02, 0.12], [Math.PI / 2 - 0.25, 0, s * 0.12], null, 0);
    addPart(paw, new THREE.TorusGeometry(0.065, 0.014, 6, 12), gold, [0, -0.01, -0.01], [0.2, 0, 0], null, 0);
    addPart(paw, new THREE.BoxGeometry(0.11, 0.06, 0.14), crimson, [0, -0.03, -0.07], null, null, 0);
    for (let c = -1; c <= 1; c++) {
      addPart(paw, new THREE.ConeGeometry(0.014, 0.075, 5), mint, [c * 0.034, -0.04, -0.16], [-Math.PI / 2 - 0.15, 0, 0], null, 0);
    }
    g.add(paw);
    paws.push({ group: paw, sign: s });
  }
  // Subtle lower muzzle ridge peeking at very bottom center.
  const snout = new THREE.Group();
  snout.position.set(0, -0.36, -0.44);
  addPart(snout, new THREE.BoxGeometry(0.14, 0.07, 0.20), jade, [0, 0, 0], [0.15, 0, 0], null, 0);
  addPart(snout, new THREE.BoxGeometry(0.07, 0.03, 0.14), crimson, [0, 0.04, -0.02], [0.15, 0, 0], null, 0);
  addPart(snout, new THREE.SphereGeometry(0.032, 8, 6), dark, [0, 0.02, -0.11], null, null, 0);
  g.add(snout);

  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; o.raycast = () => {}; } });
  g.visible = false;
  g.userData = { paws, snout };
  return g;
}

export function createSkyeAgent(o) {
  let localHawk = null;
  const remoteHawks = [];
  let wolf = null;          // Local first-person wolf state
  let remoteWolf = null;    // Remote MP wolf visual
  const blastRings = [];
  const ray = new THREE.Raycaster();
  let netSyncT = 0;

  // Optional emerald nearsight overlay while piloting the wolf.
  let wolfOverlay = null;
  if (typeof document !== 'undefined' && document.body) {
    wolfOverlay = document.createElement('div');
    wolfOverlay.id = 'skyeWolfFx';
    wolfOverlay.style.cssText = 'position:fixed;inset:0;z-index:26;pointer-events:none;display:none;background:radial-gradient(circle, rgba(16,60,44,0.04) 26%, rgba(8,28,20,0.72) 82%, rgba(4,16,12,0.92) 100%);box-shadow:inset 0 0 90px rgba(40,190,123,0.35)';
    wolfOverlay.innerHTML = '<div id="skyeWolfPrompt" style="position:fixed;left:50%;bottom:88px;transform:translateX(-50%);padding:8px 18px;border-radius:10px;background:rgba(8,24,18,0.82);border:1.5px solid #34d399;color:#a7f3d0;font:700 13px/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-shadow:0 1px 4px #000"></div>';
    document.body.appendChild(wolfOverlay);
  }

  function disposeObj(obj) {
    if (!obj) return;
    o.scene.remove(obj);
    obj.traverse((m) => {
      if (m.isMesh) {
        m.geometry?.dispose?.();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat?.dispose?.());
        else m.material?.dispose?.();
      }
    });
  }

  function spawnBlastRing(center, radius, color) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 22, 16), mat);
    sphere.position.copy(center);
    sphere.scale.setScalar(0.15);
    sphere.raycast = () => {};
    o.scene.add(sphere);
    blastRings.push({ mesh: sphere, mat, life: 0.45, maxLife: 0.45 });
  }

  // ── Q: GUIDING LIGHT HAWK (Steered via mouse while staying in Skye!) ──
  function hasActiveHawk() {
    return !!localHawk;
  }

  function launchHawk() {
    if (localHawk) return false;
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.75);
    const yaw = Math.atan2(dir.x, dir.z);
    const pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95));
    const mesh = buildSkyeHawkModel();
    mesh.position.copy(start);
    o.scene.add(mesh);
    localHawk = {
      p: start,
      yaw,
      pitch,
      life: SKYE_HAWK_MAX_LIFE,
      wingT: 0,
      team: o.myTeam(),
      mesh,
    };
    o.sound?.('jetIgnite', start, 0.75);
    if (o.isMp()) o.send({ t: 'skyeHawk', act: 'spawn', p: start.toArray(), yaw, pitch });
    return true;
  }

  function steerHawk(deltaYaw, deltaPitch) {
    if (!localHawk) return;
    // Mouse right -> deltaYaw < 0, camera turns right -> hawk curves right; mouse up -> deltaPitch > 0 -> hawk climbs!
    localHawk.yaw += deltaYaw * SKYE_HAWK_STEER_GAIN;
    localHawk.pitch = THREE.MathUtils.clamp(localHawk.pitch + deltaPitch * SKYE_HAWK_STEER_GAIN, -1.15, 1.15);
  }

  function detonateHawk(sendNet = true) {
    if (!localHawk) return false;
    const pt = localHawk.p.clone();
    disposeObj(localHawk.mesh);
    localHawk = null;
    // Detonates with a green Skye starburst flash!
    o.explodeFlashAt?.(pt, 'skye');
    o.fx?.sparks?.(pt, null, 'heal', 18, 4.5);
    spawnBlastRing(pt, 2.2, 0x9effc8);
    if (sendNet && o.isMp()) o.send({ t: 'skyeHawk', act: 'pop', p: pt.toArray() });
    return true;
  }

  function receiveHawk(m) {
    if (!m) return;
    if (m.act === 'spawn' && Array.isArray(m.p)) {
      while (remoteHawks.length) disposeObj(remoteHawks.pop().mesh);
      const mesh = buildSkyeHawkModel();
      const p = new THREE.Vector3(...m.p);
      mesh.position.copy(p);
      o.scene.add(mesh);
      remoteHawks.push({ p, yaw: Number(m.yaw) || 0, pitch: Number(m.pitch) || 0, life: SKYE_HAWK_MAX_LIFE, wingT: 0, mesh });
    } else if (m.act === 'pos' && Array.isArray(m.p) && remoteHawks[0]) {
      remoteHawks[0].p.set(m.p[0], m.p[1], m.p[2]);
      remoteHawks[0].yaw = Number(m.yaw) || remoteHawks[0].yaw;
      remoteHawks[0].pitch = Number(m.pitch) || remoteHawks[0].pitch;
    } else if (m.act === 'pop' && Array.isArray(m.p)) {
      while (remoteHawks.length) disposeObj(remoteHawks.pop().mesh);
      const pt = new THREE.Vector3(...m.p);
      o.explodeFlashAt?.(pt, 'skye');
      spawnBlastRing(pt, 2.2, 0x9effc8);
    }
  }

  // ── X: TASMANIAN WOLF (First-person control for 8 s, 0.5x bot sight, 6 m LMB lunge -> 7 m / 130 dmg + stun) ──
  function isWolfActive() {
    return !!wolf;
  }

  function tranceEye() {
    return wolf ? wolf.trancePos : null;
  }

  function tranceState() {
    if (!wolf) return null;
    return {
      x: wolf.trancePos.x,
      y: wolf.tranceJy,
      z: wolf.trancePos.z,
      ey: wolf.trancePos.y,
      ry: wolf.tranceYaw,
      pi: wolf.trancePitch,
    };
  }

  function restoreWolfVision() {
    if (!wolf) return;
    if (wolf.savedFog !== undefined) o.scene.fog = wolf.savedFog;
    if (wolf.savedBg) o.scene.background = wolf.savedBg;
    if (wolfOverlay) wolfOverlay.style.display = 'none';
    if (o.wolfFpRig) o.wolfFpRig.visible = false;
  }

  function endWolf(reason = 'done') {
    if (!wolf) return;
    const w = wolf;
    restoreWolfVision();
    disposeObj(w.tranceModel);
    disposeObj(w.worldModel);
    // Restore camera back into Skye's standing trance body!
    o.camera.position.copy(w.trancePos);
    o.camera.rotation.y = w.tranceYaw;
    o.camera.rotation.x = w.trancePitch;
    o.onWolfExit?.({ jy: w.tranceJy, pitch: w.trancePitch, reason });
    wolf = null;
    if (o.isMp()) o.send({ t: 'skyeWolf', act: 'end' });
  }

  function startWolf() {
    if (wolf) return false;
    o.camera.updateMatrixWorld(true);
    const fwd = new THREE.Vector3(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y)).normalize();
    const trancePos = o.camera.position.clone();
    const tranceJy = o.getJy?.() ?? 0;
    const tranceYaw = o.camera.rotation.y;
    const trancePitch = o.camera.rotation.x;

    // Spawn Skye's standing trance body with emerald spirit ring so she visibly stays in trance on the map!
    const tranceModel = new THREE.Group();
    if (o.buildTranceBody) {
      const heroMesh = o.buildTranceBody();
      heroMesh.scale.setScalar(1.19);
      tranceModel.add(heroMesh);
    }
    const tranceRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.045, 6, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    tranceRing.rotation.x = Math.PI / 2;
    tranceRing.position.y = 0.08;
    tranceModel.add(tranceRing);
    tranceModel.position.set(trancePos.x, tranceJy, trancePos.z);
    tranceModel.rotation.y = tranceYaw + Math.PI;
    tranceModel.traverse((m) => (m.raycast = () => {}));
    o.scene.add(tranceModel);

    // Safely spawn wolf in front of Skye without ever clipping into a nearby wall!
    const findSafeWolfPos = (baseX, baseZ, baseY) => {
      const blocked = (x, z, y) => !!o.isBlockedPos?.(x, z, y);
      // 1. Try stepping forward along look direction up to 1.35 m, clamped by any solid wall hit.
      let maxForward = 1.35;
      if (o.solids?.length) {
        ray.set(new THREE.Vector3(baseX, baseY + 0.65, baseZ), fwd);
        ray.far = 1.65;
        const hit = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (hit) maxForward = Math.max(0, hit.distance - 0.55);
      }
      for (const dist of [maxForward, maxForward * 0.65, maxForward * 0.3, 0]) {
        const cx = baseX + fwd.x * dist;
        const cz = baseZ + fwd.z * dist;
        const cy = o.groundAt ? o.groundAt(cx, cz, baseY + 0.5) : baseY;
        if (!blocked(cx, cz, cy)) return new THREE.Vector3(cx, cy, cz);
      }
      // 2. Spiral search nearby free ground cells if Skye herself is hugging a tight corner!
      for (const rad of [0.35, 0.7, 1.05, 1.4]) {
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const cx = baseX + Math.cos(ang) * rad;
          const cz = baseZ + Math.sin(ang) * rad;
          const cy = o.groundAt ? o.groundAt(cx, cz, baseY + 0.5) : baseY;
          if (!blocked(cx, cz, cy)) return new THREE.Vector3(cx, cy, cz);
        }
      }
      return new THREE.Vector3(baseX, baseY, baseZ);
    };
    const wolfPos = findSafeWolfPos(trancePos.x, trancePos.z, tranceJy);
    const worldModel = buildSkyeWolfModel();
    worldModel.position.copy(wolfPos);
    worldModel.visible = false; // Local player rides in 1st person using wolfFpRig!
    o.scene.add(worldModel);

    // Apply wolf nearsight vision (0.5x normal bot sight radius = 21 m thick dark-emerald fog).
    const savedFog = o.scene.fog;
    const savedBg = o.scene.background ? o.scene.background.clone() : null;
    o.scene.fog = new THREE.Fog(0x091f17, 5.5, SKYE_WOLF_VISION_RADIUS);
    o.scene.background = new THREE.Color(0x091f17);
    if (wolfOverlay) wolfOverlay.style.display = 'block';
    if (o.wolfFpRig) o.wolfFpRig.visible = true;

    wolf = {
      pos: wolfPos,
      vy: 0,
      onGround: true,
      hp: SKYE_WOLF_MAX_HP,
      maxHp: SKYE_WOLF_MAX_HP,
      life: SKYE_WOLF_DURATION,
      stride: 0,
      lunging: false,
      lungeDir: new THREE.Vector3(),
      lungeTraveled: 0,
      team: o.myTeam(),
      trancePos,
      tranceJy,
      tranceYaw,
      trancePitch,
      tranceModel,
      tranceRing,
      worldModel,
      savedFog,
      savedBg,
    };

    // Place camera inside wolf's first-person eye level!
    o.camera.position.set(wolfPos.x, wolfPos.y + 0.72, wolfPos.z);
    o.camera.rotation.x = 0;
    o.onWolfEnter?.();
    o.sound?.('neonSlide', wolfPos, 0.9);
    if (o.isMp()) o.send({ t: 'skyeWolf', act: 'spawn', p: wolfPos.toArray(), ry: tranceYaw + Math.PI, team: o.myTeam() });
    return true;
  }

  // Independent 120 HP pool for the Wolf: damaging or killing the Wolf NEVER damages or kills Skye!
  function damageLocalWolf(dmg) {
    if (!wolf || !Number.isFinite(dmg) || dmg <= 0) return false;
    wolf.hp = Math.max(0, wolf.hp - dmg);
    o.sound?.('hit', wolf.pos, 0.8);
    o.fx?.sparks?.(wolf.pos.clone().add(new THREE.Vector3(0, 0.55, 0)), null, 'bot', 8, 3.5);
    if (wolf.hp <= 0) {
      const deathPos = wolf.pos.clone().add(new THREE.Vector3(0, 0.6, 0));
      o.fx?.sparks?.(deathPos, null, 'heal', 20, 4.5);
      o.fx?.flash?.(deathPos, 0x34d399, 1.8, 0.25);
      o.sound?.('death', deathPos, 0.85);
      o.notify?.('ВОЛК СКАЙ УНИЧТОЖЕН!');
      endWolf('killed');
      return true;
    }
    return false;
  }

  function damageRemoteWolf(dmg, sendNet = true) {
    if (!remoteWolf || !Number.isFinite(dmg) || dmg <= 0) return false;
    remoteWolf.hp = Math.max(0, remoteWolf.hp - dmg);
    const ratio = Math.max(0, remoteWolf.hp / SKYE_WOLF_MAX_HP);
    if (remoteWolf.hpFg) {
      remoteWolf.hpFg.scale.x = Math.max(0.001, ratio);
      remoteWolf.hpFg.position.x = -(1 - ratio) * 0.42;
    }
    const wp = remoteWolf.mesh.position.clone().add(new THREE.Vector3(0, 0.6, 0));
    o.fx?.sparks?.(wp, null, 'bot', 8, 3.5);
    if (sendNet && o.isMp()) o.send({ t: 'skyeWolf', act: 'hit', n: dmg });
    if (remoteWolf.hp <= 0) {
      o.fx?.sparks?.(wp, null, 'heal', 20, 4.5);
      o.sound?.('death', wp, 0.85);
      disposeObj(remoteWolf.mesh);
      remoteWolf = null;
    }
    return true;
  }

  function remoteWolfMeshes(myTeam) {
    if (!remoteWolf || remoteWolf.team === myTeam) return [];
    return [remoteWolf.mesh];
  }

  // Returns live enemy Wolf target for AI bots (works for both Solo/Host local wolf and MP remote wolf)!
  function wolfTargetForBot(botTeam) {
    if (wolf && wolf.hp > 0 && wolf.team !== botTeam) {
      return { kind: 'local', pos: wolf.pos.clone().add(new THREE.Vector3(0, 0.55, 0)), hp: wolf.hp };
    }
    if (remoteWolf && remoteWolf.hp > 0 && remoteWolf.team !== botTeam) {
      return { kind: 'remote', pos: remoteWolf.mesh.position.clone().add(new THREE.Vector3(0, 0.55, 0)), hp: remoteWolf.hp };
    }
    return null;
  }

  function triggerWolfLunge() {
    if (!wolf) return false;
    // Second LMB mid-lunge: detonate the wolf early right in mid-air!
    if (wolf.lunging) {
      const blastCenter = wolf.pos.clone().add(new THREE.Vector3(0, 0.65, 0));
      detonateWolfAt(blastCenter, true);
      endWolf('early_boom');
      return true;
    }
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    // Slight upward pounce if looking level so it clears ground scuffs cleanly.
    dir.y = THREE.MathUtils.clamp(dir.y, -0.35, 0.45);
    dir.normalize();
    wolf.lunging = true;
    wolf.lungeDir.copy(dir);
    wolf.lungeTraveled = 0;
    o.sound?.('jetIgnite', wolf.pos, 0.95);
    return true;
  }

  function detonateWolfAt(center, isLocalOwner) {
    o.fx?.explode?.(center);
    o.fx?.flash?.(center, 0x34d399, 3.2, 0.38);
    o.fx?.sparks?.(center, null, 'heal', 26, 5.2);
    o.sound?.('boom', center, 0.95);
    o.sound?.('neonStunZap', center, 0.9);
    spawnBlastRing(center, SKYE_WOLF_BLAST_RADIUS, 0x34d399);
    spawnBlastRing(center, SKYE_WOLF_BLAST_RADIUS * 0.68, 0xf6c945);

    if (isLocalOwner) {
      const team = o.myTeam();
      let hitAny = false, killedAny = false;
      for (const b of o.bots) {
        if (!b.alive || (b.team || 'red') === team) continue;
        const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
        if (bp.distanceTo(center) <= SKYE_WOLF_BLAST_RADIUS) {
          hitAny = true;
          if (!o.isGuest()) {
            // Unified game stun mechanic: halves enemy movement & fire rate (NOT total freeze!).
            b.slowTime = Math.max(b.slowTime || 0, SKYE_WOLF_STUN_SEC);
            b.stunColor = 0x34d399;
          }
          const dir = bp.clone().sub(center).normalize();
          if (o.damageBot?.(b, SKYE_WOLF_DAMAGE, false, dir, center, { weaponName: 'ВОЛК СКАЙ', stun: SKYE_WOLF_STUN_SEC })) {
            killedAny = true;
          }
        }
      }
      if (o.isMp()) {
        const rems = o.getAllEnemyRemotes ? o.getAllEnemyRemotes() : (o.remote?.() ? [o.remote()] : []);
        for (const rem of rems) {
          if (!rem?.alive || rem.invulnerable || rem.team === team || !rem.g) continue;
          const rp = rem.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
          if (rp.distanceTo(center) <= SKYE_WOLF_BLAST_RADIUS) {
            hitAny = true;
            o.damageRemote?.(SKYE_WOLF_DAMAGE, 'ВОЛК СКАЙ', SKYE_WOLF_STUN_SEC, rem);
          }
        }
      }
      o.damageMinionsInSphere?.(center, SKYE_WOLF_BLAST_RADIUS, () => SKYE_WOLF_DAMAGE, team);
      for (const g of o.generators || []) {
        if (g.health <= 0 || g.enemy !== (team === 'blue')) continue;
        const gp = g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
        if (gp.distanceTo(center) <= SKYE_WOLF_BLAST_RADIUS) {
          o.damageGen?.(g, SKYE_WOLF_DAMAGE);
          hitAny = true;
        }
      }
      if (hitAny) o.sound?.(killedAny ? 'kill' : 'hitmark');
      if (o.isMp()) o.send({ t: 'skyeWolf', act: 'boom', p: center.toArray() });
    }
  }

  function receiveWolf(m) {
    if (!m) return;
    if (m.act === 'spawn' && Array.isArray(m.p)) {
      if (remoteWolf) disposeObj(remoteWolf.mesh);
      const mesh = buildSkyeWolfModel();
      const p = new THREE.Vector3(...m.p);
      mesh.position.copy(p);
      mesh.rotation.y = Number(m.ry) || 0;
      const wTeam = m.team === 'blue' || m.team === 'red' ? m.team : (o.myTeam() === 'blue' ? 'red' : 'blue');
      // Floating 120 HP bar above remote wolf & hittable mesh tags so enemy player/bots can shoot it down!
      const hpGroup = new THREE.Group();
      hpGroup.position.set(0, 1.32, 0);
      const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.08), new THREE.MeshBasicMaterial({ color: 0x161b22, side: THREE.DoubleSide }));
      const hpFg = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.055), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide }));
      hpFg.position.z = 0.004;
      hpGroup.add(hpBg, hpFg);
      hpGroup.traverse((c) => (c.raycast = () => {}));
      mesh.add(hpGroup);
      mesh.traverse((c) => {
        if (c.isMesh && c !== hpBg && c !== hpFg) c.userData.skyeWolf = true;
      });
      o.scene.add(mesh);
      remoteWolf = { mesh, hpGroup, hpFg, hp: SKYE_WOLF_MAX_HP, team: wTeam, target: p.clone(), ry: Number(m.ry) || 0, stride: 0 };
    } else if (m.act === 'pos' && Array.isArray(m.p) && remoteWolf) {
      remoteWolf.target.set(m.p[0], m.p[1], m.p[2]);
      remoteWolf.ry = Number(m.ry) || remoteWolf.ry;
    } else if (m.act === 'hit' && Number.isFinite(m.n)) {
      damageLocalWolf(m.n);
    } else if (m.act === 'boom' && Array.isArray(m.p)) {
      if (remoteWolf) { disposeObj(remoteWolf.mesh); remoteWolf = null; }
      detonateWolfAt(new THREE.Vector3(...m.p), false);
    } else if (m.act === 'end') {
      if (remoteWolf) { disposeObj(remoteWolf.mesh); remoteWolf = null; }
    }
  }

  function updateWolfMovement(dt, keys, bounds) {
    if (!wolf) return;
    wolf.life -= dt;
    if (wolf.tranceRing) wolf.tranceRing.rotation.z += dt * 3.5;

    if (wolf.life <= 0 || !o.playerAlive?.()) {
      endWolf('timeout');
      return;
    }

    const p = wolf.pos;
    let exploded = false;

    if (wolf.lunging) {
      const stepDist = Math.min(SKYE_WOLF_LUNGE_SPEED * dt, SKYE_WOLF_LUNGE_DIST - wolf.lungeTraveled);
      const nextPos = p.clone().addScaledVector(wolf.lungeDir, stepDist);
      const probeFrom = p.clone().add(new THREE.Vector3(0, 0.55, 0));

      // Explode upon touching ANY solid wall/obstacle/floor!
      if (o.solids?.length && stepDist > 0.001) {
        ray.set(probeFrom, wolf.lungeDir);
        ray.far = stepDist + 0.45;
        const hit = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (hit) {
          p.copy(hit.point);
          exploded = true;
        }
      }
      // Explode upon touching ANY enemy bot!
      if (!exploded) {
        for (const b of o.bots) {
          if (!b.alive || (b.team || 'red') === wolf.team) continue;
          const bp = b.g.position.clone().add(new THREE.Vector3(0, 0.85, 0));
          if (nextPos.clone().add(new THREE.Vector3(0, 0.55, 0)).distanceTo(bp) <= 1.05) {
            p.copy(nextPos);
            exploded = true;
            break;
          }
        }
      }
      // Explode upon touching any remote opponent in MP!
      if (!exploded && o.isMp()) {
        const rems = o.getAllEnemyRemotes ? o.getAllEnemyRemotes() : (o.remote?.() ? [o.remote()] : []);
        for (const rem of rems) {
          if (!rem?.alive || rem.invulnerable || rem.team === wolf.team || !rem.g) continue;
          const rp = rem.g.position.clone().add(new THREE.Vector3(0, 0.85, 0));
          if (nextPos.clone().add(new THREE.Vector3(0, 0.55, 0)).distanceTo(rp) <= 1.05) {
            p.copy(nextPos);
            exploded = true;
            break;
          }
        }
      }
      // Explode upon touching ground during downward pounce or hitting arena boundary or completing 6 m lunge!
      if (!exploded) {
        p.copy(nextPos);
        wolf.lungeTraveled += stepDist;
        const gy = o.groundAt ? o.groundAt(p.x, p.z, p.y + 0.4) : 0;
        if (p.y <= gy + 0.05 && wolf.lungeDir.y < -0.05) {
          p.y = gy;
          exploded = true;
        } else if (Math.abs(p.x) >= bounds.halfW || Math.abs(p.z) >= bounds.halfL || wolf.lungeTraveled >= SKYE_WOLF_LUNGE_DIST - 0.02) {
          exploded = true;
        }
      }

      if (exploded) {
        const blastCenter = p.clone().add(new THREE.Vector3(0, 0.65, 0));
        detonateWolfAt(blastCenter, true);
        endWolf('exploded');
        return;
      }
    } else {
      // Auto-unstick if wolf ever clips into a wall edge or corner: push out to nearest free spot!
      if (o.isBlockedPos?.(p.x, p.z, p.y)) {
        let freed = false;
        for (const rad of [0.25, 0.5, 0.85, 1.25]) {
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            const cx = THREE.MathUtils.clamp(p.x + Math.cos(ang) * rad, -bounds.halfW, bounds.halfW);
            const cz = THREE.MathUtils.clamp(p.z + Math.sin(ang) * rad, -bounds.halfL, bounds.halfL);
            if (!o.isBlockedPos(cx, cz, p.y)) {
              p.x = cx;
              p.z = cz;
              freed = true;
              break;
            }
          }
          if (freed) break;
        }
      }
      // Standard agile first-person wolf WASD movement!
      const fwd = new THREE.Vector3(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
      const right = new THREE.Vector3(Math.cos(o.camera.rotation.y), 0, -Math.sin(o.camera.rotation.y));
      const move = new THREE.Vector3();
      if (keys.KeyW) move.add(fwd);
      if (keys.KeyS) move.sub(fwd);
      if (keys.KeyD) move.add(right);
      if (keys.KeyA) move.sub(right);
      const moving = move.lengthSq() > 0;
      if (moving) {
        move.normalize().multiplyScalar(SKYE_WOLF_SPEED * dt);
        const nx = THREE.MathUtils.clamp(p.x + move.x, -bounds.halfW, bounds.halfW);
        const nz = THREE.MathUtils.clamp(p.z + move.z, -bounds.halfL, bounds.halfL);
        if (!o.isBlockedPos?.(nx, p.z, p.y)) p.x = nx;
        if (!o.isBlockedPos?.(p.x, nz, p.y)) p.z = nz;
        wolf.stride += dt * 15;
      }
      if (keys.Space && wolf.onGround) {
        wolf.vy = 5.6;
        wolf.onGround = false;
      }
      wolf.vy -= 18 * dt;
      p.y += wolf.vy * dt;
      const floorY = o.groundAt ? o.groundAt(p.x, p.z, p.y) : 0;
      if (p.y <= floorY) {
        p.y = floorY;
        wolf.vy = 0;
        wolf.onGround = true;
      }
    }

    // Update 1st-person wolf camera + animate snout/paws!
    const bob = wolf.lunging ? 0.08 : Math.abs(Math.sin(wolf.stride)) * 0.045;
    o.camera.position.set(p.x, p.y + 0.72 + bob, p.z);
    if (o.wolfFpRig) {
      const lungePush = wolf.lunging ? -0.18 : 0;
      for (const pw of o.wolfFpRig.userData.paws) {
        pw.group.position.z = -0.52 + lungePush + (wolf.lunging ? 0 : Math.sin(wolf.stride + (pw.sign > 0 ? Math.PI : 0)) * 0.05);
        pw.group.position.y = -0.34 + (wolf.lunging ? 0.08 : Math.abs(Math.cos(wolf.stride)) * 0.025);
      }
    }

    if (wolfOverlay) {
      const pr = wolfOverlay.querySelector('#skyeWolfPrompt');
      if (pr) pr.textContent = wolf.lunging
        ? `ВОЛК СКАЙ · ${Math.ceil(wolf.hp)}/${wolf.maxHp} HP · ЛКМ — ВЗОРВАТЬ ДОСРОЧНО!`
        : `ВОЛК СКАЙ · ${Math.ceil(wolf.hp)}/${wolf.maxHp} HP · ЛКМ — БРОСОК 10.2 М · X — ВЫЙТИ · ${wolf.life.toFixed(1)} С`;
    }

    // Replicate wolf position to peer in MP at ~15 Hz.
    if (o.isMp()) {
      netSyncT -= dt;
      if (netSyncT <= 0) {
        netSyncT = 0.066;
        o.send({ t: 'skyeWolf', act: 'pos', p: p.toArray(), ry: o.camera.rotation.y + Math.PI });
      }
    }
  }

  function update(dt) {
    // 1. Update local Guiding Light Hawk.
    if (localHawk) {
      const h = localHawk;
      h.life -= dt;
      h.wingT += dt * 18;
      const cp = Math.cos(h.pitch);
      const dir = new THREE.Vector3(Math.sin(h.yaw) * cp, Math.sin(h.pitch), Math.cos(h.yaw) * cp).normalize();
      const stepDist = SKYE_HAWK_SPEED * dt;
      let hitWall = false;
      if (o.solids?.length) {
        ray.set(h.p, dir);
        ray.far = stepDist + 0.25;
        const hit = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (hit) {
          // Gently slide/stop right in front of wall so player can still pop Q!
          h.p.copy(hit.point).addScaledVector(dir, -0.22);
          hitWall = true;
        }
      }
      if (!hitWall) {
        h.p.addScaledVector(dir, stepDist);
        const gy = o.groundAt ? o.groundAt(h.p.x, h.p.z, h.p.y) : 0;
        if (h.p.y < gy + 0.35) h.p.y = gy + 0.35;
      }
      h.mesh.position.copy(h.p);
      h.mesh.rotation.order = 'YXZ';
      h.mesh.rotation.y = h.yaw;
      h.mesh.rotation.x = -h.pitch;
      for (const w of h.mesh.userData.wings) {
        w.pivot.rotation.z = w.sign * Math.sin(h.wingT) * 0.65;
      }
      if (o.isMp()) {
        netSyncT -= dt;
        if (netSyncT <= 0) {
          netSyncT = 0.066;
          o.send({ t: 'skyeHawk', act: 'pos', p: h.p.toArray(), yaw: h.yaw, pitch: h.pitch });
        }
      }
      if (h.life <= 0) detonateHawk(true);
    }

    // 2. Update remote hawks (MP visual).
    for (let i = remoteHawks.length - 1; i >= 0; i--) {
      const rh = remoteHawks[i];
      rh.life -= dt;
      rh.wingT += dt * 18;
      rh.mesh.position.lerp(rh.p, 1 - Math.exp(-dt * 18));
      rh.mesh.rotation.order = 'YXZ';
      rh.mesh.rotation.y = rh.yaw;
      rh.mesh.rotation.x = -rh.pitch;
      for (const w of rh.mesh.userData.wings) {
        w.pivot.rotation.z = w.sign * Math.sin(rh.wingT) * 0.65;
      }
      if (rh.life <= 0) {
        disposeObj(rh.mesh);
        remoteHawks.splice(i, 1);
      }
    }

    // 3. Update remote wolf visual in MP (with galloping leg animation!).
    if (remoteWolf) {
      const rw = remoteWolf;
      const d = rw.mesh.position.distanceTo(rw.target);
      rw.mesh.position.lerp(rw.target, 1 - Math.exp(-dt * 16));
      rw.mesh.rotation.y += Math.atan2(Math.sin(rw.ry - rw.mesh.rotation.y), Math.cos(rw.ry - rw.mesh.rotation.y)) * (1 - Math.exp(-dt * 14));
      if (d > 0.04) rw.stride += dt * 15;
      const ud = rw.mesh.userData;
      for (const l of ud.legs) {
        const ph = rw.stride + (l.front ? 0 : Math.PI) + (l.side > 0 ? 0.35 : 0);
        l.group.rotation.x = d > 0.04 ? Math.sin(ph) * 0.72 : 0;
      }
      ud.tail.rotation.y = Math.sin(rw.stride * 0.8) * 0.35;
      if (rw.hpGroup && o.camera) rw.hpGroup.lookAt(o.camera.position);
    }

    // 4. Update blast shockwave rings.
    for (let i = blastRings.length - 1; i >= 0; i--) {
      const br = blastRings[i];
      br.life -= dt;
      const u = 1 - Math.max(0, br.life) / br.maxLife;
      br.mesh.scale.setScalar(0.15 + u * 0.92);
      br.mat.opacity = (1 - u) * 0.68;
      if (br.life <= 0) {
        disposeObj(br.mesh);
        blastRings.splice(i, 1);
      }
    }

    // 5. Update Skye E Green Jellyfish Seekers (300 HP, < 2 m -> 2 s blind + 3 s stun; waits at enemy base if dead/invulnerable!)
    updateJellyfish(dt);
  }

  // ── SKYE E: GREEN JELLYFISH SEEKERS ──
  const jellies = []; // { id, team, isLocalOwner, targetKind ('bot'|'remote'|'local'), bot, remoteId, enemyTeam, pos, hp, maxHp, phase, mesh, hitMesh, hpGroup, hpFg, dead }
  let jellySeq = 1;
  let jellySyncT = 0;

  function removeJelly(j) {
    if (!j || j.dead) return;
    j.dead = true;
    disposeObj(j.mesh);
    const idx = jellies.indexOf(j);
    if (idx !== -1) jellies.splice(idx, 1);
  }

  function spawnOneJelly({ id, team, isLocalOwner, targetKind, bot = null, remoteId = null, enemyTeam, pos }) {
    if (jellies.some((x) => x.id === id)) return null;
    const mesh = buildSkyeJellyfishModel();
    mesh.position.copy(pos);
    const j = {
      id,
      team,
      isLocalOwner,
      targetKind,
      bot,
      remoteId,
      enemyTeam,
      pos: pos.clone(),
      hp: SKYE_JELLY_HP,
      maxHp: SKYE_JELLY_HP,
      life: 26.0,
      phase: Math.random() * Math.PI * 2,
      path: [],
      pathTimer: 0,
      pathGoalX: 0,
      pathGoalZ: 0,
      mesh,
      hitMesh: mesh.userData.hitMesh,
      hpGroup: mesh.userData.hpGroup,
      hpFg: mesh.userData.hpFg,
      dead: false,
    };
    mesh.traverse((m) => {
      if (m.isMesh && m !== j.hpFg && m.parent !== j.hpGroup) {
        m.userData.skyeJelly = j;
      }
    });
    o.scene.add(mesh);
    jellies.push(j);
    return j;
  }

  function launchJellyfish() {
    if (!o.playerAlive()) return false;
    const myTeam = o.myTeam();
    const oppTeam = myTeam === 'blue' ? 'red' : 'blue';
    const isSd = !!o.isShowdown?.();
    const camP = o.camera.position;
    let targets = [];
    for (const b of o.bots || []) {
      if (!b || b.team === myTeam) continue;
      if (isSd && !b.alive) continue;
      const dist = b.g ? Math.hypot(b.g.position.x - camP.x, b.g.position.z - camP.z) : Infinity;
      targets.push({ targetKind: 'bot', bot: b, enemyTeam: b.team || oppTeam, dist });
    }
    if (o.isMp?.()) {
      for (const r of o.getAllEnemyRemotes?.() || []) {
        if (!r || r.team === myTeam) continue;
        if (isSd && !r.alive) continue;
        const rp = r.g ? r.g.position : r.eye;
        const dist = rp ? Math.hypot(rp.x - camP.x, rp.z - camP.z) : Infinity;
        targets.push({ targetKind: 'remote', remoteId: r.id, enemyTeam: r.team || oppTeam, dist });
      }
    }
    if (isSd && targets.length > 3) {
      targets.sort((a, b) => a.dist - b.dist);
      targets = targets.slice(0, 3);
    }
    if (!targets.length) {
      o.notify?.('НЕТ ПРОТИВНИКОВ В МАТЧЕ');
      return false;
    }

    const fwd = new THREE.Vector3(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y)).normalize();
    const right = new THREE.Vector3(Math.cos(o.camera.rotation.y), 0, -Math.sin(o.camera.rotation.y)).normalize();
    const netItems = [];
    const baseId = `sj_${Date.now()}_${jellySeq++}`;
    targets.forEach((t, idx) => {
      const spread = targets.length > 1 ? ((idx / (targets.length - 1)) - 0.5) * 1.8 : 0;
      const startPos = o.camera.position.clone().addScaledVector(fwd, 1.35).addScaledVector(right, spread);
      startPos.y = Math.max(1.25, o.camera.position.y - 0.15);
      const id = `${baseId}_${idx}`;
      spawnOneJelly({
        id,
        team: myTeam,
        isLocalOwner: true,
        targetKind: t.targetKind,
        bot: t.bot || null,
        remoteId: t.remoteId || null,
        enemyTeam: t.enemyTeam,
        pos: startPos,
      });
      netItems.push({
        id,
        p: startPos.toArray(),
        tk: t.targetKind,
        bi: t.bot ? t.bot.index : -1,
        rid: t.remoteId || null,
        et: t.enemyTeam,
      });
    });

    o.sound?.('heal', o.camera.position, 0.95);
    o.fx?.flash?.(o.camera.position.clone().addScaledVector(fwd, 1.3), 0x3ef8a4, 2.2, 0.28);
    if (o.isMp?.()) {
      o.send?.({ t: 'skyeJelly', act: 'spawn', items: netItems });
    }
    o.notify?.(`СКАЙ · ВЫПУЩЕНО МЕДУЗ: ${targets.length} (300 HP · <2 М: ФЛЕШКА 2 С + СТАН 3 С)!`);
    return true;
  }

  function biteTarget(j, targetObj) {
    const burstPos = j.pos.clone();
    o.sound?.('flashbang', burstPos, 0.85);
    o.fx?.flash?.(burstPos, 0x52ffad, 3.0, 0.35);
    o.fx?.sparks?.(burstPos, null, 'heal', 28, 6.5);

    if (j.targetKind === 'bot' && targetObj && targetObj.alive) {
      targetObj.blindTime = Math.max(targetObj.blindTime || 0, SKYE_JELLY_BLIND_SEC);
      targetObj.deafTime = Math.max(targetObj.deafTime || 0, SKYE_JELLY_BLIND_SEC);
      targetObj.flashRecovery = Math.max(targetObj.flashRecovery || 0, 0.65);
      targetObj.hearingGain = 0;
      targetObj.aimTime = 0;
      targetObj.aggro = 0;
      targetObj.fight = false;
      targetObj.chase = false;
      targetObj.slowTime = Math.max(targetObj.slowTime || 0, SKYE_JELLY_STUN_SEC);
      targetObj.stunColor = 0x34d399;
      if (o.isMp?.() && j.isLocalOwner) {
        o.send?.({ t: 'skyeJelly', act: 'bite', id: j.id, tk: 'bot', bi: targetObj.index });
      }
    } else if (j.targetKind === 'local') {
      o.onJellyBiteLocal?.({ pos: burstPos, blind: SKYE_JELLY_BLIND_SEC, stun: SKYE_JELLY_STUN_SEC });
      if (o.isMp?.()) {
        o.send?.({ t: 'skyeJelly', act: 'bite', id: j.id, tk: 'local' });
      }
    } else if (j.targetKind === 'remote' && j.remoteId && o.isMp?.() && j.isLocalOwner) {
      o.send?.({
        t: 'skyeJelly',
        act: 'bite',
        id: j.id,
        tk: 'remote',
        to: j.remoteId,
        p: burstPos.toArray(),
        blind: SKYE_JELLY_BLIND_SEC,
        stun: SKYE_JELLY_STUN_SEC,
      });
    }
    removeJelly(j);
  }

  function updateJellyfish(dt) {
    if (!jellies.length) return;
    const nowSec = performance.now() * 0.001;
    const syncList = [];

    const isSd = !!o.isShowdown?.();
    for (let i = jellies.length - 1; i >= 0; i--) {
      const j = jellies[i];
      if (j.dead) { jellies.splice(i, 1); continue; }

      j.life = (j.life ?? 26.0) - dt;
      if (j.life <= 0) { removeJelly(j); continue; }
      j.phase += dt * 4.2;
      // Resolve target position, alive state, and 2 s spawn invulnerability state!
      let alive = false;
      let invuln = false;
      let targetObj = null;
      let dest = null;

      if (j.targetKind === 'bot') {
        const b = j.bot;
        if (!b) { removeJelly(j); continue; }
        targetObj = b;
        alive = !!b.alive;
        invuln = (b.spawnInvuln || 0) > 0 || (!!o.isBotSpawnProtected?.(b));
        if (alive) dest = new THREE.Vector3(b.g.position.x, b.g.position.y + (b.jumpY || 0) + 1.15, b.g.position.z);
      } else if (j.targetKind === 'local') {
        alive = !!o.localAlive?.();
        invuln = !!o.localInvulnerable?.();
        if (alive) dest = o.camera.position.clone().add(new THREE.Vector3(0, -0.35, 0));
      } else if (j.targetKind === 'remote') {
        const r = o.findRemoteById?.(j.remoteId);
        if (!r) { removeJelly(j); continue; }
        targetObj = r;
        alive = !!r.alive;
        invuln = !!r.invulnerable;
        if (alive && r.g) dest = r.g.position.clone().add(new THREE.Vector3(0, 1.15, 0));
      }

      // In Showdown (no respawns!), if a target was eliminated, immediately retarget the nearest alive enemy or dissipate!
      if (isSd && !alive) {
        if (j.isLocalOwner) {
          let best = null, bestD = Infinity;
          for (const b of o.bots || []) {
            if (!b?.alive || b.team === j.team) continue;
            const d = Math.hypot(b.g.position.x - j.pos.x, b.g.position.z - j.pos.z);
            if (d < bestD) { bestD = d; best = { kind: 'bot', bot: b, team: b.team }; }
          }
          if (o.isMp?.()) {
            for (const r of o.getAllEnemyRemotes?.() || []) {
              if (!r?.alive || r.team === j.team || !r.g) continue;
              const d = Math.hypot(r.g.position.x - j.pos.x, r.g.position.z - j.pos.z);
              if (d < bestD) { bestD = d; best = { kind: 'remote', remote: r, team: r.team }; }
            }
          }
          if (best) {
            j.targetKind = best.kind;
            j.bot = best.bot || null;
            j.remoteId = best.remote?.id || null;
            j.enemyTeam = best.team || j.enemyTeam;
            j.path.length = 0;
            targetObj = best.bot || best.remote;
            alive = true;
            const tp = best.bot ? best.bot.g.position : best.remote.g.position;
            dest = new THREE.Vector3(tp.x, (tp.y || 0) + 1.15, tp.z);
          } else {
            removeJelly(j);
            continue;
          }
        } else {
          removeJelly(j);
          continue;
        }
      }

      const waitingForSpawn = !alive || invuln;
      if (!alive || !dest) {
        // Opponent is dead -> fly to opponent's base/spawn and patiently wait for respawn + 2 s invuln!
        const sp = o.getTeamSpawnPoint ? o.getTeamSpawnPoint(j.enemyTeam) : new THREE.Vector3(0, 1.3, j.enemyTeam === 'red' ? 30 : -30);
        dest = new THREE.Vector3(sp.x, (sp.y || 0) + 1.45, sp.z);
      }

      // Compute horizontal motion toward dest (or orbit cleanly at SKYE_JELLY_WAIT_DIST while waiting!)
      const dx = dest.x - j.pos.x;
      const dz = dest.z - j.pos.z;
      const horizDist = Math.hypot(dx, dz);

      if (waitingForSpawn && horizDist <= SKYE_JELLY_WAIT_DIST) {
        j.path.length = 0;
        const orbitAng = j.phase * 0.45;
        const ox = dest.x + Math.cos(orbitAng) * 2.8;
        const oz = dest.z + Math.sin(orbitAng) * 2.8;
        j.pos.x = THREE.MathUtils.damp(j.pos.x, ox, 2.2, dt);
        j.pos.z = THREE.MathUtils.damp(j.pos.z, oz, 2.2, dt);
      } else if (horizDist > 0.05) {
        j.pathTimer = Math.max(0, (j.pathTimer || 0) - dt);
        // Always probe obstacle collisions at body height (0.45 m) so hovering never bypasses wall checks!
        const sampleBlocked = (ax, az, bx, bz) => {
          if (!o.isBlockedPos) return false;
          const dist = Math.hypot(bx - ax, bz - az);
          const steps = Math.min(8, Math.max(1, Math.ceil(dist / 1.4)));
          for (let s = 1; s <= steps; s++) {
            const f = s / (steps + 1);
            if (o.isBlockedPos(ax + (bx - ax) * f, az + (bz - az) * f, 0.45)) return true;
          }
          return false;
        };
        const directBlocked =
          !!(o.wallBlocked && o.wallBlocked(j.pos, dest)) ||
          sampleBlocked(j.pos.x, j.pos.z, dest.x, dest.z);

        let steerX = dest.x;
        let steerZ = dest.z;
        if (directBlocked && o.findPath) {
          const goalMoved = Math.hypot(dest.x - (j.pathGoalX || 0), dest.z - (j.pathGoalZ || 0)) > 2.0;
          if (!j.path.length || j.pathTimer <= 0 || goalMoved) {
            j.path = o.findPath(j.pos, dest) || [];
            j.pathTimer = 0.36;
            j.pathGoalX = dest.x;
            j.pathGoalZ = dest.z;
          }
          while (j.path.length > 0 && Math.hypot(j.path[0].x - j.pos.x, j.path[0].z - j.pos.z) < 1.15) {
            j.path.shift();
          }
          if (j.path.length > 1) {
            const wp1 = j.path[1];
            const wp1Vec = new THREE.Vector3(wp1.x, j.pos.y, wp1.z);
            const wp1Blocked =
              !!(o.wallBlocked && o.wallBlocked(j.pos, wp1Vec)) ||
              sampleBlocked(j.pos.x, j.pos.z, wp1.x, wp1.z);
            if (!wp1Blocked) j.path.shift();
          }
          if (j.path.length > 0) {
            steerX = j.path[0].x;
            steerZ = j.path[0].z;
          }
        } else {
          j.path.length = 0;
        }

        const sdx = steerX - j.pos.x;
        const sdz = steerZ - j.pos.z;
        const sDist = Math.hypot(sdx, sdz);
        if (sDist > 0.01) {
          const step = Math.min(sDist, SKYE_JELLY_SPEED * dt);
          let nx = j.pos.x + (sdx / sDist) * step;
          let nz = j.pos.z + (sdz / sDist) * step;
          if (o.isBlockedPos && o.isBlockedPos(nx, nz, 0.45)) {
            const baseA = Math.atan2(sdz, sdx);
            let moved = false;
            for (const off of [0.75, -0.75, 1.35, -1.35, 1.95, -1.95]) {
              const tx = j.pos.x + Math.cos(baseA + off) * step;
              const tz = j.pos.z + Math.sin(baseA + off) * step;
              if (!o.isBlockedPos(tx, tz, 0.45)) {
                nx = tx;
                nz = tz;
                moved = true;
                break;
              }
            }
            if (!moved) {
              j.pathTimer = 0;
              // Gently slide around without shooting straight into the sky
              nx = j.pos.x;
              nz = j.pos.z;
            }
          }
          j.pos.x = nx;
          j.pos.z = nz;
        }
      }

      const groundY = o.groundAt ? o.groundAt(j.pos.x, j.pos.z, j.pos.y) : 0;
      const targetY = Math.max(groundY + 1.25, dest.y);
      j.pos.y = THREE.MathUtils.damp(j.pos.y, targetY, 4.5, dt);

      // Animate glowing pulsating dome + undulating tentacles!
      const bob = Math.sin(j.phase) * 0.14;
      j.mesh.position.set(j.pos.x, j.pos.y + bob, j.pos.z);
      const pulse = 1 + Math.sin(j.phase * 1.4) * 0.08;
      j.mesh.userData.bell.scale.set(pulse, 1 / pulse, pulse);
      for (const tn of j.mesh.userData.tentacles) {
        tn.pivot.rotation.x = Math.sin(nowSec * 5.2 + tn.phase) * 0.32;
        tn.pivot.rotation.z = Math.cos(nowSec * 4.4 + tn.phase) * 0.28;
      }
      if (j.hpGroup && o.camera) j.hpGroup.lookAt(o.camera.position);

      // Bite check: horizontal < 2.0 m AND vertical < 2.2 m so hovering jellies never fail to detonate!
      if (!waitingForSpawn && horizDist < SKYE_JELLY_BITE_RADIUS && Math.abs(j.pos.y - dest.y) < 2.2) {
        if (j.isLocalOwner || j.targetKind === 'local') {
          biteTarget(j, targetObj);
          continue;
        }
      }

      if (j.isLocalOwner && o.isMp?.()) {
        syncList.push([j.id, Number(j.pos.x.toFixed(2)), Number(j.pos.y.toFixed(2)), Number(j.pos.z.toFixed(2))]);
      }
    }

    if (syncList.length && o.isMp?.()) {
      jellySyncT -= dt;
      if (jellySyncT <= 0) {
        jellySyncT = 0.08;
        o.send?.({ t: 'skyeJelly', act: 'pos', list: syncList });
      }
    }
  }

  function damageJelly(j, dmg, fromNet = false) {
    if (!j || j.dead || !Number.isFinite(dmg) || dmg <= 0) return false;
    j.hp = Math.max(0, j.hp - dmg);
    const ratio = j.hp / j.maxHp;
    if (j.hpGroup) j.hpGroup.visible = j.hp < j.maxHp && j.hp > 0;
    if (j.hpFg) {
      j.hpFg.scale.x = Math.max(0.001, ratio);
      j.hpFg.position.x = -(1 - ratio) * 0.43;
    }
    o.fx?.sparks?.(j.pos.clone(), null, 'heal', 10, 4.0);
    if (!fromNet && o.isMp?.()) {
      o.send?.({ t: 'skyeJelly', act: 'hit', id: j.id, n: dmg });
    }
    if (j.hp <= 0) {
      o.sound?.('death', j.pos, 0.7);
      o.fx?.flash?.(j.pos.clone(), 0x3ef8a4, 1.8, 0.24);
      o.fx?.sparks?.(j.pos.clone(), null, 'heal', 22, 6.0);
      removeJelly(j);
    }
    return true;
  }

  function jellyMeshes(shooterTeam) {
    return jellies.filter((j) => !j.dead && j.team !== shooterTeam).map((j) => j.hitMesh);
  }

  function receiveJelly(msg, senderTeam) {
    if (!msg) return;
    if (msg.act === 'spawn' && Array.isArray(msg.items)) {
      const myId = o.myId?.();
      for (const it of msg.items) {
        if (!it?.id || !Array.isArray(it.p)) continue;
        let tk = it.tk;
        let bot = null;
        let rid = it.rid || null;
        if (tk === 'remote' && myId && it.rid === myId) {
          tk = 'local';
        } else if (tk === 'bot' && Number.isInteger(it.bi)) {
          bot = (o.bots || [])[it.bi] || null;
        }
        spawnOneJelly({
          id: it.id,
          team: senderTeam,
          isLocalOwner: false,
          targetKind: tk,
          bot,
          remoteId: rid,
          enemyTeam: it.et || o.myTeam(),
          pos: new THREE.Vector3(...it.p),
        });
      }
      o.sound?.('heal', null, 0.55);
    } else if (msg.act === 'pos' && Array.isArray(msg.list)) {
      for (const item of msg.list) {
        const j = jellies.find((x) => x.id === item[0]);
        if (j && !j.isLocalOwner) {
          j.pos.set(item[1], item[2], item[3]);
        }
      }
    } else if (msg.act === 'hit' && msg.id && Number.isFinite(msg.n)) {
      const j = jellies.find((x) => x.id === msg.id);
      if (j) damageJelly(j, msg.n, true);
    } else if (msg.act === 'bite') {
      const j = jellies.find((x) => x.id === msg.id);
      if (msg.tk === 'remote' && msg.to === o.myId?.()) {
        const pos = Array.isArray(msg.p) ? new THREE.Vector3(...msg.p) : o.camera.position.clone();
        o.onJellyBiteLocal?.({ pos, blind: msg.blind || SKYE_JELLY_BLIND_SEC, stun: msg.stun || SKYE_JELLY_STUN_SEC });
      }
      if (j) removeJelly(j);
    }
  }

  function reset() {
    if (localHawk) { disposeObj(localHawk.mesh); localHawk = null; }
    while (remoteHawks.length) disposeObj(remoteHawks.pop().mesh);
    if (wolf) endWolf('reset');
    if (remoteWolf) { disposeObj(remoteWolf.mesh); remoteWolf = null; }
    while (blastRings.length) disposeObj(blastRings.pop().mesh);
    while (jellies.length) removeJelly(jellies[jellies.length - 1]);
  }

  return {
    hasActiveHawk,
    launchHawk,
    steerHawk,
    detonateHawk,
    receiveHawk,
    isWolfActive,
    tranceEye,
    tranceState,
    startWolf,
    endWolf,
    triggerWolfLunge,
    damageLocalWolf,
    damageRemoteWolf,
    remoteWolfMeshes,
    wolfTargetForBot,
    updateWolfMovement,
    receiveWolf,
    // Skye E: Green Jellyfish Seekers
    launchJellyfish,
    damageJelly,
    jellyMeshes,
    receiveJelly,
    getJellies: () => jellies,
    update,
    reset,
    inspect: () => ({
      hawk: localHawk ? { p: localHawk.p.toArray(), yaw: localHawk.yaw, pitch: localHawk.pitch, life: localHawk.life } : null,
      wolf: wolf ? { p: wolf.pos.toArray(), hp: wolf.hp, maxHp: wolf.maxHp, life: wolf.life, lunging: wolf.lunging, lungeTraveled: wolf.lungeTraveled } : null,
      jellies: jellies.map((j) => ({ id: j.id, hp: j.hp, pos: j.pos.toArray(), targetKind: j.targetKind })),
    }),
  };
}
