// Unified FRAG-like cel-shaded toon models for milli, 6luX4, Bibi, and Barley.
// Exact same proportions, cel outlines, height (0..1.68), and width (~0.80) as all other heroes.
import * as THREE from 'three';
import { buildBizon, buildSuppressedM4, buildBibiBat, buildBarleyRevolver, buildNecroStaff, buildAk47, buildIceStaff, buildMechanicalGauntlet, buildAlchemistStaff, buildToyBlaster, buildBulldog, buildCardDeck, buildRocketLauncher } from './agent-weapons.js';
import { buildMortisShovel } from './mortis-agent.js';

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

function part(parent, geo, mat, pos, rot = null, scale = null, outline = 0.02) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  if (outline) {
    const olGeo = outline.isBufferGeometry ? outline : geo;
    const ol = new THREE.Mesh(olGeo, outlineMat);
    if (!outline.isBufferGeometry) {
      geo.computeBoundingSphere();
      ol.scale.setScalar(1 + outline / Math.max(0.03, geo.boundingSphere.radius));
    }
    ol.raycast = () => {};
    m.add(ol);
  }
  parent.add(m);
  return m;
}

function limb(parent, a, b, r, mat) {
  const A = new THREE.Vector3(...a),
    B = new THREE.Vector3(...b),
    d = B.clone().sub(A),
    len = d.length();
  const m = part(
    parent,
    new THREE.CapsuleGeometry(r, len, 4, 10),
    mat,
    null,
    null,
    null,
    new THREE.CapsuleGeometry(r + 0.016, len, 4, 10),
  );
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

// Shared canonical FRAG body frame (height 0..1.05 before head; exact same dimensions as heroes.js).
function buildStandardBody(g, { suit, pants, accent, dark, trim, gloves, sleeve, hands }) {
  const legMat = pants || suit;
  const armMat = sleeve || suit;
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.17, 0.13, 0.27), dark, [s * 0.12, 0.065, 0.03]);
    part(g, new THREE.BoxGeometry(0.176, 0.03, 0.276), accent, [s * 0.12, 0.135, 0.03], null, null, 0);
    limb(g, [s * 0.12, 0.22, 0], [s * 0.12, 0.48, 0], 0.095, legMat);
    part(g, new THREE.BoxGeometry(0.11, 0.09, 0.05), trim, [s * 0.12, 0.3, 0.088]);
    part(g, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), dark, [s * 0.12, 0.43, 0], null, null, 0);
  }
  // Belt + short chunky torso.
  part(g, new THREE.BoxGeometry(0.4, 0.1, 0.27), dark, [0, 0.56, 0]);
  part(g, new THREE.BoxGeometry(0.08, 0.06, 0.02), accent, [0, 0.56, 0.14], null, null, 0);
  part(g, new THREE.CapsuleGeometry(0.2, 0.13, 4, 12), suit, [0, 0.78, 0], null, [1.08, 1, 0.74], 0.018);
  part(g, new THREE.TorusGeometry(0.12, 0.035, 8, 18), trim, [0, 0.99, 0], [Math.PI / 2, 0, 0]);
  part(g, new THREE.BoxGeometry(0.014, 0.24, 0.012), dark, [0, 0.79, 0.152], null, null, 0);
  part(g, new THREE.BoxGeometry(0.09, 0.055, 0.02), accent, [0.09, 0.87, 0.145], null, null, 0);

  const handPos = hands || [
    [-0.05, 0.86, 0.48],
    [0.15, 0.8, 0.3],
  ];
  [-1, 1].forEach((s, i) => {
    const sh = [s * 0.29, 0.97, 0],
      el = [s * 0.34, 0.78, 0.12],
      h = handPos[i];
    part(g, new THREE.SphereGeometry(0.105, 10, 8), suit, sh);
    limb(g, sh, el, 0.072, armMat);
    limb(g, el, h, 0.066, armMat);
    part(g, new THREE.SphereGeometry(0.066, 10, 8), gloves, h);
  });
}

function addToonFace(g, skin, eyeColor, lipColor, smile = true) {
  part(g, new THREE.SphereGeometry(0.24, 14, 10), skin, [0, 1.21, 0.2], null, [1, 0.82, 0.76], 0);
  for (const s of [-1, 1]) {
    part(g, new THREE.SphereGeometry(0.05, 10, 8), toon(0xffffff), [s * 0.095, 1.29, 0.355], null, [1, 0.88, 0.35], 0);
    part(g, new THREE.SphereGeometry(0.032, 10, 8), eyeColor, [s * 0.095, 1.29, 0.372], null, [0.85, 0.95, 0.35], 0);
    part(g, new THREE.BoxGeometry(0.095, 0.018, 0.02), toon(0x1b2135), [s * 0.095, 1.355, 0.355], [0, 0, s * -0.08], null, 0);
  }
  if (smile) {
    part(g, new THREE.TorusGeometry(0.042, 0.011, 4, 12, Math.PI), lipColor, [0, 1.13, 0.374], [0, 0, Math.PI], null, 0);
  } else {
    part(g, new THREE.SphereGeometry(0.046, 10, 8), lipColor, [0, 1.13, 0.374], null, [1.25, 0.32, 0.4], 0);
  }
}

// Helper that wraps a character's head geometry at neck pivot (y = 1.03), shrinks it by 30% (0.7x) visually & for hitboxes,
// and marks every head mesh with userData.isHead = true.
function makeHeadMount(parent, neckY = 1.03, scale = 0.7) {
  const pivot = new THREE.Group();
  pivot.position.set(0, neckY, 0);
  pivot.scale.setScalar(scale);
  const inner = new THREE.Group();
  inner.position.set(0, -neckY, 0);
  pivot.add(inner);
  parent.add(pivot);
  return {
    inner,
    finalize() {
      pivot.traverse((o) => { if (o.isMesh) o.userData.isHead = true; });
    },
  };
}

function buildMilliHero() {
  const g = new THREE.Group();
  const suit = toon(0x1f4954),
    dark = toon(0x1a222b),
    trim = toon(0xe6f4f5),
    accent = toon(0x52ebd8, 0.7),
    helmet = toon(0x285f6b),
    skin = toon(0xe2b99b);
  buildStandardBody(g, { suit, accent, dark, trim, gloves: dark });
  // Back smoke canister pack (same size as standard hero backpack).
  part(g, new THREE.BoxGeometry(0.36, 0.4, 0.14), dark, [0, 0.82, -0.24]);
  for (const s of [-1, 1]) part(g, new THREE.CylinderGeometry(0.065, 0.065, 0.34, 10), accent, [s * 0.11, 0.83, -0.33], null, null, 0.012);
  // Faceted helmet scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.36, 1), helmet, [0, 1.33, 0], null, [1, 0.93, 1.02], 0.02);
  part(hm.inner, new THREE.SphereGeometry(0.24, 14, 10), skin, [0, 1.2, 0.2], null, [1, 0.78, 0.75], 0);
  part(hm.inner, new THREE.BoxGeometry(0.46, 0.11, 0.11), accent, [0, 1.35, 0.3], null, null, 0.015);
  part(hm.inner, new THREE.BoxGeometry(0.08, 0.06, 0.42), trim, [0, 1.64, -0.02], null, null, 0.015);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.BoxGeometry(0.07, 0.2, 0.22), trim, [s * 0.35, 1.32, -0.01], null, null, 0.015);
    part(hm.inner, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10), accent, [s * 0.39, 1.32, -0.01], [0, 0, Math.PI / 2], null, 0);
  }
  hm.finalize();
  const weapon = buildBizon();
  weapon.position.set(0.04, 0.85, 0.42);
  weapon.rotation.y = -0.15;
  weapon.scale.setScalar(0.84);
  g.add(weapon);
  g.userData.flames = [];
  return g;
}

function buildLuxHero() {
  const g = new THREE.Group();
  const suit = toon(0x23222d),
    dark = toon(0x16161d),
    trim = toon(0xf3d4e5),
    accent = toon(0xff7ec8, 0.55),
    skin = toon(0xf3cbb0),
    hair = toon(0x6e3d2b),
    hairHi = toon(0x88503a),
    lip = toon(0xb5243b);
  buildStandardBody(g, { suit, pants: skin, sleeve: skin, accent, dark, trim, gloves: dark });
  // Stylized black halter skirt overlay & silver pendant.
  part(g, new THREE.ConeGeometry(0.26, 0.22, 14), suit, [0, 0.54, 0], null, [1.05, 1, 0.82], 0.015);
  part(g, new THREE.BoxGeometry(0.36, 0.4, 0.14), dark, [0, 0.82, -0.24]);
  // Chestnut bob head scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.355, 1), hair, [0, 1.34, -0.01], null, [1.02, 0.93, 1.02], 0.02);
  addToonFace(hm.inner, skin, toon(0x2a3b48), lip, false);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.BoxGeometry(0.11, 0.32, 0.24), hair, [s * 0.31, 1.24, 0.04], [0, 0, s * 0.06], null, 0.015);
  }
  part(hm.inner, new THREE.BoxGeometry(0.34, 0.09, 0.14), hairHi, [0, 1.50, 0.25], [0.22, 0, -0.08], null, 0.012);
  part(hm.inner, new THREE.BoxGeometry(0.12, 0.035, 0.04), accent, [0.18, 1.46, 0.31], [0, 0, -0.22], null, 0);
  hm.finalize();
  const weapon = buildSuppressedM4();
  weapon.position.set(0.04, 0.85, 0.42);
  weapon.rotation.y = -0.15;
  weapon.scale.setScalar(0.80);
  g.add(weapon);
  g.userData.flames = [];
  return g;
}

function buildBibiHero() {
  const g = new THREE.Group();
  const jacket = toon(0x221830),
    purple = toon(0x8b5cf6),
    neon = toon(0xd946ef, 0.75),
    dark = toon(0x15111e),
    skin = toon(0xf3d1c2),
    hair = toon(0x2c1446),
    lip = toon(0x7c3aed);
  buildStandardBody(g, {
    suit: jacket,
    pants: dark,
    sleeve: jacket,
    accent: neon,
    dark,
    trim: purple,
    gloves: dark,
    hands: [
      [-0.14, 0.82, 0.34],
      [0.24, 0.86, 0.36],
    ],
  });
  // Purple alt skirt + spiked choker + punk backpack.
  part(g, new THREE.ConeGeometry(0.28, 0.24, 14), purple, [0, 0.54, 0], null, [1.05, 1, 0.85], 0.015);
  part(g, new THREE.BoxGeometry(0.36, 0.4, 0.14), purple, [0, 0.82, -0.24]);
  part(g, new THREE.BoxGeometry(0.22, 0.18, 0.04), neon, [0, 0.86, -0.32], null, null, 0);
  // Purple hair head scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.36, 1), hair, [0, 1.34, -0.01], null, [1.02, 0.93, 1.02], 0.02);
  addToonFace(hm.inner, skin, purple, lip, false);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.BoxGeometry(0.11, 0.30, 0.23), hair, [s * 0.31, 1.24, 0.04], [0, 0, s * 0.08], null, 0.015);
    part(hm.inner, new THREE.BoxGeometry(0.07, 0.18, 0.18), dark, [s * 0.35, 1.33, -0.01], null, null, 0.012);
    part(hm.inner, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10), neon, [s * 0.39, 1.33, -0.01], [0, 0, Math.PI / 2], null, 0);
  }
  part(hm.inner, new THREE.BoxGeometry(0.36, 0.10, 0.15), neon, [-0.04, 1.50, 0.24], [0.22, 0, -0.15], null, 0.012);
  part(hm.inner, new THREE.BoxGeometry(0.16, 0.07, 0.12), purple, [0.15, 1.51, 0.25], [0.18, 0, 0.2], null, 0.01);
  hm.finalize();
  const bat = buildBibiBat();
  bat.position.set(0.24, 0.86, 0.38);
  bat.rotation.set(-0.25, -0.2, -0.45);
  bat.scale.setScalar(0.86);
  bat.userData.restPos = [0.24, 0.86, 0.38];
  bat.userData.restRot = [-0.25, -0.2, -0.45];
  g.add(bat);
  g.userData.bat = bat;
  g.userData.flames = [];
  return g;
}

function buildBarleyHero() {
  const g = new THREE.Group();
  const vest = toon(0x7a2238),
    brass = toon(0xc99247),
    darkBrass = toon(0x6b4523),
    dark = toon(0x1b1e29),
    shirt = toon(0xeee8dc),
    amber = toon(0xffb020, 0.95);
  buildStandardBody(g, {
    suit: vest,
    pants: darkBrass,
    sleeve: shirt,
    accent: amber,
    dark,
    trim: shirt,
    gloves: brass,
    hands: [
      [-0.08, 0.82, 0.36],
      [0.18, 0.84, 0.38],
    ],
  });
  // Bow tie & bartender bottle pack.
  for (const s of [-1, 1]) part(g, new THREE.ConeGeometry(0.055, 0.10, 8), toon(0xd6243a), [s * 0.055, 0.96, 0.17], [0, 0, s * Math.PI / 2], null, 0.008);
  part(g, new THREE.BoxGeometry(0.36, 0.4, 0.14), darkBrass, [0, 0.82, -0.24]);
  for (const s of [-1, 1]) part(g, new THREE.CylinderGeometry(0.055, 0.065, 0.28, 10), toon(0x3b8a3e), [s * 0.10, 0.86, -0.33], null, null, 0.01);
  // Brass robot head + dapper hat scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.33, 1), brass, [0, 1.29, 0], null, [1.04, 0.86, 1.02], 0.02);
  part(hm.inner, new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), amber, [0, 1.31, 0.31], [Math.PI / 2, 0, 0], null, 0.012);
  part(hm.inner, new THREE.TorusGeometry(0.115, 0.02, 8, 20), dark, [0, 1.31, 0.31], null, null, 0);
  // White handlebar mustache.
  for (const s of [-1, 1]) part(hm.inner, new THREE.BoxGeometry(0.16, 0.055, 0.055), shirt, [s * 0.10, 1.16, 0.33], [0, 0, s * -0.18], null, 0.01);
  // Compact bartender hat.
  part(hm.inner, new THREE.CylinderGeometry(0.38, 0.38, 0.04, 20), dark, [0, 1.50, 0], null, null, 0.014);
  part(hm.inner, new THREE.CylinderGeometry(0.24, 0.26, 0.16, 18), dark, [0, 1.59, 0], null, null, 0.014);
  part(hm.inner, new THREE.CylinderGeometry(0.258, 0.264, 0.045, 18), amber, [0, 1.54, 0], null, null, 0);
  hm.finalize();
  const rev = buildBarleyRevolver();
  rev.position.set(0.14, 0.85, 0.44);
  rev.scale.setScalar(0.92);
  g.add(rev);
  g.userData.flames = [];
  return g;
}

function buildNecromancerHero() {
  // Witch-inspired Necromancer matching reference: deep navy-indigo V-peak hood, warm skin face,
  // bright glowing magenta eyes, dark violet lips, golden skull pauldrons, sleeveless arms + dark gold-cuffed bracers.
  const g = new THREE.Group();
  const hood = toon(0x2d2457),
    hoodDark = toon(0x1d173a),
    tunic = toon(0x2c2f3a),
    silver = toon(0xd4dce6),
    gold = toon(0xd8a845),
    dark = toon(0x161420),
    skin = toon(0xf1c5a6),
    magenta = toon(0xff26c8, 1.35),
    lips = toon(0x5c367a);
  buildStandardBody(g, {
    suit: tunic,
    pants: hoodDark,
    sleeve: skin,
    accent: gold,
    dark,
    trim: silver,
    gloves: dark,
    hands: [
      [-0.12, 0.82, 0.36],
      [0.20, 0.84, 0.38],
    ],
  });
  // Navy draped stole/robe panels over the charcoal tunic with silver center stripe.
  part(g, new THREE.ConeGeometry(0.29, 0.36, 14), hood, [0, 0.44, 0], null, [1.06, 1, 0.86], 0.015);
  part(g, new THREE.BoxGeometry(0.036, 0.28, 0.02), silver, [0, 0.78, 0.165], null, null, 0);
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.095, 0.42, 0.055), hood, [s * 0.13, 0.76, 0.16], [0, 0, s * -0.06], null, 0.012);
    // Iconic golden skull shoulder pauldrons with dark eye sockets & fangs!
    part(g, new THREE.BoxGeometry(0.18, 0.17, 0.22), gold, [s * 0.32, 0.99, 0.01], [0, 0, s * -0.18], null, 0.014);
    for (const es of [-1, 1]) {
      part(g, new THREE.BoxGeometry(0.032, 0.045, 0.045), dark, [s * 0.405, 0.99, 0.01 + es * 0.048], null, null, 0);
    }
    part(g, new THREE.ConeGeometry(0.022, 0.055, 6), gold, [s * 0.37, 0.89, 0.06], [Math.PI, 0, 0], null, 0);
    part(g, new THREE.ConeGeometry(0.022, 0.055, 6), gold, [s * 0.37, 0.89, -0.04], [Math.PI, 0, 0], null, 0);
    // Dark forearm bracers + gold cuffs.
    part(g, new THREE.CylinderGeometry(0.072, 0.075, 0.11, 10), dark, [s * 0.25, 0.81, 0.24], [Math.PI / 2 - 0.2, 0, 0], null, 0.01);
    part(g, new THREE.TorusGeometry(0.076, 0.014, 6, 14), gold, [s * 0.28, 0.80, 0.19], [Math.PI / 2 - 0.2, 0, 0], null, 0);
  }
  part(g, new THREE.BoxGeometry(0.36, 0.44, 0.12), hood, [0, 0.78, -0.23]);

  // Hooded head scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.365, 1), hood, [0, 1.33, -0.02], null, [1.04, 0.93, 1.05], 0.02);
  part(hm.inner, new THREE.SphereGeometry(0.25, 16, 12), skin, [0, 1.24, 0.17], null, [1.02, 0.88, 0.82], 0);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.SphereGeometry(0.062, 12, 8), magenta, [s * 0.105, 1.29, 0.345], [0, 0, s * 0.14], [1.22, 0.56, 0.38], 0);
    part(hm.inner, new THREE.BoxGeometry(0.11, 0.02, 0.025), hoodDark, [s * 0.105, 1.345, 0.35], [0, 0, s * -0.14], null, 0);
    part(hm.inner, new THREE.BoxGeometry(0.10, 0.36, 0.26), hood, [s * 0.31, 1.24, 0.08], [0, 0, s * 0.06], null, 0.014);
  }
  part(hm.inner, new THREE.ConeGeometry(0.14, 0.22, 4), hood, [0, 1.39, 0.32], [Math.PI - 0.18, Math.PI / 4, 0], [0.95, 1, 0.55], 0.012);
  part(hm.inner, new THREE.BoxGeometry(0.38, 0.09, 0.16), hood, [0, 1.50, 0.22], [0.22, 0, 0], null, 0.012);
  part(hm.inner, new THREE.SphereGeometry(0.022, 8, 6), skin, [0, 1.23, 0.375], null, [1, 0.7, 0.8], 0);
  part(hm.inner, new THREE.SphereGeometry(0.048, 10, 8), lips, [0, 1.155, 0.365], null, [1.25, 0.42, 0.45], 0);
  hm.finalize();
  // Staff held in right hand.
  const staff = buildNecroStaff();
  staff.position.set(0.22, 0.85, 0.42);
  staff.rotation.set(-0.22, -0.1, 0);
  staff.scale.setScalar(0.82);
  g.add(staff);
  g.userData.flames = [];
  return g;
}

function buildKuferHero() {
  const g = new THREE.Group();
  const coat = toon(0xf1f4f8),
    coatShade = toon(0xd7dee8),
    leather = toon(0x634131),
    leatherDark = toon(0x452b1f),
    cobalt = toon(0x3162b8),
    mask = toon(0x1f2230),
    navy = toon(0x282f44),
    dark = toon(0x171a24),
    cyan = toon(0x38e8ff, 1.55);

  buildStandardBody(g, {
    suit: coat,
    pants: navy,
    sleeve: coat,
    accent: cyan,
    dark,
    trim: coatShade,
    gloves: dark,
    hands: [
      [-0.05, 0.86, 0.48],
      [0.15, 0.80, 0.30],
    ],
  });

  // White trench coat tail flare + high white turtleneck collar.
  part(g, new THREE.ConeGeometry(0.28, 0.34, 14), coat, [0, 0.45, 0], null, [1.08, 1, 0.84], 0.015);
  part(g, new THREE.CylinderGeometry(0.165, 0.19, 0.14, 16), coat, [0, 1.01, 0.01], null, null, 0.014);
  part(g, new THREE.TorusGeometry(0.165, 0.032, 8, 18), coatShade, [0, 1.06, 0.01], [Math.PI / 2, 0, 0], null, 0.01);

  // Cobalt blue chest panel (right chest) with signature eye emblem + dark navy arm armor pads.
  part(g, new THREE.BoxGeometry(0.20, 0.22, 0.045), cobalt, [-0.07, 0.83, 0.145], [0, 0, -0.18], null, 0.008);
  part(g, new THREE.TorusGeometry(0.046, 0.011, 6, 14), coatShade, [-0.07, 0.83, 0.172], null, [1.35, 0.72, 1], 0);
  part(g, new THREE.SphereGeometry(0.02, 8, 6), cyan, [-0.07, 0.83, 0.176], null, null, 0);
  part(g, new THREE.BoxGeometry(0.11, 0.16, 0.12), navy, [0.32, 0.86, 0.05], [0, 0, -0.1], null, 0.01);
  part(g, new THREE.BoxGeometry(0.10, 0.15, 0.11), navy, [-0.31, 0.88, 0.04], [0, 0, 0.1], null, 0.01);
  // Compact spy tech backpack.
  part(g, new THREE.BoxGeometry(0.34, 0.38, 0.13), leatherDark, [0, 0.82, -0.23]);
  part(g, new THREE.BoxGeometry(0.22, 0.14, 0.04), cobalt, [0, 0.86, -0.305], null, null, 0);
  part(g, new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), cyan, [0, 0.86, -0.33], [Math.PI / 2, 0, 0], null, 0);

  // Balaclava head + fedora hat scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g, 1.05, 0.7);
  part(hm.inner, new THREE.IcosahedronGeometry(0.27, 1), mask, [0, 1.27, 0.01], null, [0.96, 1.02, 0.98], 0.018);
  part(hm.inner, new THREE.BoxGeometry(0.30, 0.095, 0.14), leather, [0, 1.32, 0.18], null, null, 0.01);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.SphereGeometry(0.046, 10, 8), cyan, [s * 0.09, 1.32, 0.255], [0, 0, s * 0.12], [1.18, 0.65, 0.42], 0);
  }
  const hat = new THREE.Group();
  hat.position.set(0, 1.44, 0.01);
  hat.rotation.x = 0.09;
  part(hat, new THREE.CylinderGeometry(0.45, 0.47, 0.036, 22), coat, [0, 0, 0], null, [1.02, 1, 1.08], 0.014);
  part(hat, new THREE.TorusGeometry(0.46, 0.018, 6, 26), leatherDark, [0, -0.004, 0], [Math.PI / 2, 0, 0], [1.02, 1.08, 1], 0);
  part(hat, new THREE.CylinderGeometry(0.22, 0.255, 0.18, 18), coat, [0, 0.105, -0.01], null, null, 0.014);
  part(hat, new THREE.CylinderGeometry(0.246, 0.256, 0.055, 18), cobalt, [0, 0.055, -0.01], null, null, 0);
  part(hat, new THREE.ConeGeometry(0.075, 0.095, 4), leather, [0, 0.075, 0.235], [0, Math.PI / 4, 0], [1.2, 1, 0.65], 0.008);
  part(hat, new THREE.SphereGeometry(0.034, 10, 8), cyan, [0, 0.07, 0.275], null, [1, 1, 0.5], 0);
  part(hat, new THREE.CylinderGeometry(0.012, 0.018, 0.19, 8), leatherDark, [-0.19, 0.14, 0.05], [0, 0, 0.06], null, 0);
  hm.inner.add(hat);
  hm.finalize();

  // Suppressed M4-S rifle held forward.
  const weapon = buildSuppressedM4();
  weapon.position.set(0.04, 0.85, 0.42);
  weapon.rotation.y = -0.15;
  weapon.scale.setScalar(0.80);
  g.add(weapon);
  g.userData.flames = [];
  return g;
}

function buildSkyeHero() {
  const g = new THREE.Group();
  const vest = toon(0x3a7652),
    vestDark = toon(0x275138),
    pants = toon(0x2a352f),
    leather = toon(0x6b4b32),
    dark = toon(0x181d1c),
    skin = toon(0xefc2a2),
    hair = toon(0xc44f27),
    hairHi = toon(0xdc6838),
    headband = toon(0x5c7f47),
    jade = toon(0x34d399, 0.75),
    lime = toon(0x8bff9a, 1.3),
    lip = toon(0xb2544a);

  buildStandardBody(g, {
    suit: vest,
    pants,
    sleeve: skin,
    accent: lime,
    dark,
    trim: headband,
    gloves: dark,
    hands: [
      [-0.14, 0.84, 0.36],
      [0.20, 0.86, 0.36],
    ],
  });

  // Glowing lime sprout/leaf emblem on green vest + brown tactical belt & thigh pouch + olive forearm wraps.
  part(g, new THREE.BoxGeometry(0.18, 0.16, 0.045), vestDark, [0, 0.82, 0.15], null, null, 0.008);
  part(g, new THREE.ConeGeometry(0.036, 0.075, 4), lime, [-0.028, 0.86, 0.178], [0, 0, 0.52], null, 0);
  part(g, new THREE.ConeGeometry(0.036, 0.075, 4), lime, [0.028, 0.86, 0.178], [0, 0, -0.52], null, 0);
  part(g, new THREE.BoxGeometry(0.42, 0.10, 0.29), leather, [0, 0.56, 0], null, null, 0.01);
  part(g, new THREE.BoxGeometry(0.12, 0.14, 0.11), leather, [0.19, 0.36, 0.03], null, null, 0.01);
  part(g, new THREE.BoxGeometry(0.12, 0.075, 0.095), headband, [-0.30, 0.86, 0.10], [0, 0, 0.2], null, 0.008);
  // Tactical backpack with carved wooden totem trim.
  part(g, new THREE.BoxGeometry(0.34, 0.38, 0.13), vestDark, [0, 0.82, -0.23]);
  part(g, new THREE.BoxGeometry(0.16, 0.22, 0.04), leather, [0, 0.82, -0.305], null, null, 0);

  // Skye head + headband + bangs scaled 0.7x (-30% smaller visual & hitbox).
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.35, 1), hair, [0, 1.34, -0.02], null, [1.02, 0.92, 1.03], 0.02);
  addToonFace(hm.inner, skin, toon(0x2e6b48), lip, false);
  part(hm.inner, new THREE.CylinderGeometry(0.355, 0.36, 0.085, 18), headband, [0, 1.43, 0.02], [0.10, 0, 0], [1.01, 1, 1.03], 0.01);
  part(hm.inner, new THREE.BoxGeometry(0.26, 0.09, 0.14), hairHi, [0.08, 1.50, 0.24], [0.22, 0, -0.18], null, 0.012);
  hm.finalize();
  for (let i = 0; i < 4; i++) {
    part(g, new THREE.SphereGeometry(0.068 - i * 0.006, 10, 8), i % 2 ? hairHi : hair, [0.22 - i * 0.012, 1.08 - i * 0.10, 0.12 + i * 0.02], null, [0.95, 1.1, 0.9], 0.01);
  }
  part(g, new THREE.TorusGeometry(0.048, 0.013, 6, 12), headband, [0.18, 0.80, 0.18], [Math.PI / 2, 0, 0], null, 0);

  // Small glowing emerald-jade hawk perched proudly on Skye's right shoulder!
  const miniHawk = new THREE.Group();
  miniHawk.position.set(-0.33, 1.13, 0.05);
  miniHawk.rotation.y = 0.35;
  part(miniHawk, new THREE.CapsuleGeometry(0.052, 0.12, 4, 8), jade, [0, 0.05, 0], [0.25, 0, 0], null, 0.008);
  part(miniHawk, new THREE.SphereGeometry(0.048, 8, 6), vestDark, [0, 0.14, 0.03], null, null, 0.006);
  part(miniHawk, new THREE.ConeGeometry(0.022, 0.06, 5), toon(0xf6c945, 0.7), [0, 0.135, 0.085], [Math.PI / 2, 0, 0], null, 0);
  part(miniHawk, new THREE.ConeGeometry(0.055, 0.14, 5), lime, [0, -0.05, -0.04], [Math.PI + 0.25, 0, 0], null, 0);
  g.add(miniHawk);

  const weapon = buildAk47();
  weapon.position.set(0.04, 0.84, 0.42);
  weapon.rotation.y = -0.15;
  weapon.scale.setScalar(0.82);
  g.add(weapon);
  g.userData.flames = [];
  return g;
}

export function buildDinodedHelmetMesh() {
  const g = new THREE.Group();
  const helmet = toon(0xffd41f),
    helmetRim = toon(0xe6b400),
    lampGlow = toon(0xffffff, 1.35, 0xfff8d6),
    lampRim = toon(0xc2cad6);
  // Coordinates relative to helmet base [0, 1.37, 0.01] inside hm.inner
  part(g, new THREE.SphereGeometry(0.365, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), helmet, [0, 0, 0], null, [1.02, 0.96, 1.04], 0.02);
  part(g, new THREE.CylinderGeometry(0.41, 0.44, 0.055, 20), helmetRim, [0, 0.015, 0.02], [0.06, 0, 0], [1.02, 1.0, 1.08], 0.014);
  part(g, new THREE.BoxGeometry(0.12, 0.10, 0.42), helmetRim, [0, 0.29, -0.01], null, null, 0.01);
  part(g, new THREE.CylinderGeometry(0.155, 0.165, 0.075, 18), lampRim, [0, 0.17, 0.32], [Math.PI / 2 - 0.12, 0, 0], null, 0.012);
  part(g, new THREE.CylinderGeometry(0.128, 0.128, 0.04, 18), lampGlow, [0, 0.175, 0.355], [Math.PI / 2 - 0.12, 0, 0], null, 0);
  return g;
}

function buildDinodedMessyHair() {
  const g = new THREE.Group();
  const hairMain = toon(0xf4f7fb);
  const hairShade = toon(0xd4dde8);
  // Shaggy base dome covering scalp cleanly when helmet is off
  part(g, new THREE.SphereGeometry(0.325, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMain, [0, 0.02, -0.01], null, [1.03, 0.94, 1.04], 0.016);
  // Wild messy white tufts sticking out in all directions!
  const tufts = [
    // Top chaotic spikes
    [0.0, 0.34, 0.02, 0.08, 0.0, -0.18, 0.11, 0.29, hairMain],
    [-0.14, 0.31, -0.02, -0.12, 0.0, 0.58, 0.10, 0.28, hairMain],
    [0.15, 0.31, 0.03, 0.14, 0.0, -0.62, 0.10, 0.28, hairMain],
    [-0.06, 0.33, 0.16, 0.52, 0.0, 0.22, 0.085, 0.24, hairShade],
    [0.09, 0.32, -0.16, -0.62, 0.0, -0.25, 0.095, 0.26, hairShade],
    // Side frizzy bursts (Einstein-style wild tufts!)
    [-0.31, 0.13, 0.04, 0.12, 0.0, 1.28, 0.115, 0.30, hairMain],
    [-0.33, 0.02, -0.06, -0.25, 0.0, 1.56, 0.105, 0.28, hairShade],
    [-0.27, 0.22, -0.12, -0.45, 0.0, 1.02, 0.095, 0.27, hairMain],
    [0.31, 0.13, 0.04, 0.10, 0.0, -1.25, 0.115, 0.30, hairMain],
    [0.33, 0.02, -0.05, -0.22, 0.0, -1.58, 0.105, 0.28, hairShade],
    [0.27, 0.22, -0.12, -0.42, 0.0, -1.04, 0.095, 0.27, hairMain],
    // Back messy tufts
    [0.0, 0.16, -0.31, -1.18, 0.0, 0.06, 0.12, 0.29, hairMain],
    [-0.17, 0.10, -0.28, -1.32, 0.0, 0.45, 0.10, 0.26, hairShade],
    [0.17, 0.10, -0.28, -1.30, 0.0, -0.48, 0.10, 0.26, hairShade],
    [0.04, 0.02, -0.31, -1.52, 0.0, -0.18, 0.095, 0.25, hairMain],
    // Forehead wispy tufts sticking out crazily
    [-0.12, 0.23, 0.26, 0.92, 0.0, 0.35, 0.07, 0.19, hairMain],
    [0.13, 0.24, 0.25, 0.88, 0.0, -0.38, 0.07, 0.20, hairMain],
    [0.01, 0.26, 0.28, 1.05, 0.0, 0.08, 0.065, 0.18, hairShade],
  ];
  for (const [x, y, z, rx, ry, rz, r, h, m] of tufts) {
    part(g, new THREE.ConeGeometry(r, h, 7), m, [x, y, z], [rx, ry, rz], null, 0.012);
  }
  return g;
}

function buildDinodedHero() {
  const g = new THREE.Group();
  const shirt = toon(0xd92632),
    shirtDark = toon(0x8c1822),
    pants = toon(0x282d5e),
    boots = toon(0x20232b),
    leather = toon(0x7c4620),
    buckle = toon(0xd8e0ea),
    skin = toon(0xf2bfa0),
    beard = toon(0xeef2f7),
    beardShade = toon(0xcbd5e1),
    helmet = toon(0xffd41f),
    helmetRim = toon(0xe6b400),
    lampGlow = toon(0xffffff, 1.35, 0xfff8d6),
    lampRim = toon(0xc2cad6),
    dynRed = toon(0xe02424, 0.12),
    dynBand = toon(0x23252c),
    fuse = toon(0xd9b382),
    spark = toon(0xffe45e, 1.4),
    dark = toon(0x181b22),
    tongue = toon(0xe13b5c);

  buildStandardBody(g, {
    suit: shirt,
    pants,
    sleeve: skin,
    accent: leather,
    dark: boots,
    trim: shirtDark,
    gloves: leather,
    hands: [
      [-0.36, 0.78, 0.24],
      [0.36, 0.78, 0.24],
    ],
  });

  // Brown miner belt with silver buckle & dark V-lace on red shirt collar.
  part(g, new THREE.BoxGeometry(0.43, 0.11, 0.29), leather, [0, 0.56, 0], null, null, 0.01);
  part(g, new THREE.BoxGeometry(0.11, 0.10, 0.03), buckle, [0, 0.56, 0.155], null, null, 0.008);
  part(g, new THREE.BoxGeometry(0.08, 0.022, 0.02), dark, [0, 0.90, 0.152], [0, 0, 0.55], null, 0);
  part(g, new THREE.BoxGeometry(0.08, 0.022, 0.02), dark, [0, 0.90, 0.152], [0, 0, -0.55], null, 0);

  // Big Red TNT Barrel strapped to DinoDed's back with brown leather straps!
  part(g, new THREE.CylinderGeometry(0.20, 0.20, 0.44, 14), dynRed, [0, 0.76, -0.27], [0.10, 0, 0], null, 0.015);
  part(g, new THREE.CylinderGeometry(0.208, 0.208, 0.045, 14), leather, [0, 0.88, -0.26], [0.10, 0, 0], null, 0);
  part(g, new THREE.CylinderGeometry(0.208, 0.208, 0.045, 14), leather, [0, 0.64, -0.28], [0.10, 0, 0], null, 0);
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.055, 0.38, 0.26), leather, [s * 0.16, 0.79, -0.04], null, null, 0.006);
  }

  // Head + Yellow Miner Helmet with Bright Headlamp + Bushy Pointed White Beard (0.7x scale, exact same head size as all heroes!).
  const hm = makeHeadMount(g);
  // Base head sphere
  part(hm.inner, new THREE.SphereGeometry(0.32, 16, 12), skin, [0, 1.27, 0.02], null, [1.02, 0.94, 0.96], 0.018);
  // Wide cheerful grin + tooth + red tongue
  part(hm.inner, new THREE.SphereGeometry(0.115, 12, 8), dark, [0, 1.15, 0.29], null, [1.35, 0.78, 0.35], 0);
  part(hm.inner, new THREE.BoxGeometry(0.075, 0.036, 0.025), beard, [0.025, 1.185, 0.33], null, null, 0);
  part(hm.inner, new THREE.SphereGeometry(0.055, 8, 6), tongue, [0.04, 1.115, 0.32], null, [1.0, 0.65, 0.4], 0);
  // Eyes + bushy white eyebrows + prominent miner nose
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.SphereGeometry(0.058, 10, 8), toon(0xffffff), [s * 0.105, 1.29, 0.295], null, [0.95, 1.12, 0.38], 0);
    part(hm.inner, new THREE.SphereGeometry(0.028, 8, 6), dark, [s * 0.095, 1.29, 0.315], null, [0.85, 1.1, 0.35], 0);
    part(hm.inner, new THREE.BoxGeometry(0.13, 0.045, 0.05), beard, [s * 0.11, 1.375, 0.30], [0, 0, s * -0.14], null, 0.008);
  }
  part(hm.inner, new THREE.ConeGeometry(0.068, 0.14, 10), toon(0xeb9b82), [0, 1.24, 0.34], [Math.PI * 0.62, 0, 0], null, 0.008);
  // Iconic pointed white miner beard wrapping cheeks & chin
  part(hm.inner, new THREE.ConeGeometry(0.28, 0.34, 6), beard, [0, 1.01, 0.18], [Math.PI + 0.15, 0, 0], [1.18, 1.0, 0.68], 0.014);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.ConeGeometry(0.15, 0.28, 5), beard, [s * 0.24, 1.12, 0.15], [Math.PI + 0.12, 0, s * 0.42], null, 0.012);
    part(hm.inner, new THREE.BoxGeometry(0.09, 0.16, 0.14), beardShade, [s * 0.29, 1.26, 0.08], null, null, 0.01);
  }
  // Yellow miner hard hat (removable during E ability!) + hidden messy white hair revealed for 1.0 s!
  const dinoHelmet = buildDinodedHelmetMesh();
  dinoHelmet.position.set(0, 1.37, 0.01);
  hm.inner.add(dinoHelmet);
  const dinoMessyHair = buildDinodedMessyHair();
  dinoMessyHair.position.set(0, 1.36, 0.01);
  dinoMessyHair.visible = false;
  hm.inner.add(dinoMessyHair);
  hm.finalize();
  g.userData.dinoHelmet = dinoHelmet;
  g.userData.dinoMessyHair = dinoMessyHair;

  // Symmetrical twin red dynamite sticks held upright in BOTH brown leather-gloved hands!
  for (const s of [-1, 1]) {
    const stick = new THREE.Group();
    stick.position.set(s * 0.38, 0.84, 0.28);
    stick.rotation.set(0.12, 0, s * -0.14);
    part(stick, new THREE.CylinderGeometry(0.058, 0.058, 0.30, 12), dynRed, [0, 0, 0]);
    part(stick, new THREE.CylinderGeometry(0.061, 0.061, 0.028, 12), dynBand, [0, 0.075, 0], null, null, 0);
    part(stick, new THREE.CylinderGeometry(0.061, 0.061, 0.028, 12), dynBand, [0, -0.075, 0], null, null, 0);
    part(stick, new THREE.CylinderGeometry(0.015, 0.018, 0.11, 8), fuse, [0, 0.19, 0], [0.15, 0, s * -0.15], null, 0);
    part(stick, new THREE.OctahedronGeometry(0.036, 0), spark, [s * -0.015, 0.25, 0.015], null, null, 0);
    g.add(stick);
  }

  g.userData.flames = [];
  return g;
}

function buildIcemageHero() {
  const g = new THREE.Group();
  const robe = toon(0x1b4d7e),
    robeDark = toon(0x123254),
    fur = toon(0xedf7fc),
    ice = toon(0x4be2ff, 0.72),
    iceGlow = toon(0xbaf6ff, 1.35),
    silver = toon(0xc4d8eb),
    pants = toon(0x182b47),
    boots = toon(0x142033),
    skin = toon(0xe6d4cc),
    dark = toon(0x141c29);

  buildStandardBody(g, {
    suit: robe,
    pants,
    sleeve: robeDark,
    accent: ice,
    dark: boots,
    trim: fur,
    gloves: robeDark,
    hands: [
      [-0.14, 0.84, 0.34],
      [0.24, 0.86, 0.38],
    ],
  });

  // Frost wizard robe skirt flare, crisp white fur mantle & silver rune belt
  part(g, new THREE.ConeGeometry(0.29, 0.36, 14), robe, [0, 0.44, 0], null, [1.08, 1, 0.86], 0.015);
  part(g, new THREE.TorusGeometry(0.20, 0.055, 8, 18), fur, [0, 0.99, 0], [Math.PI / 2, 0, 0], [1.12, 1.0, 0.9], 0.012);
  part(g, new THREE.BoxGeometry(0.055, 0.34, 0.025), ice, [0, 0.76, 0.16], null, null, 0);
  part(g, new THREE.BoxGeometry(0.42, 0.09, 0.28), silver, [0, 0.56, 0], null, null, 0.008);
  // Crystalline glacier shoulder spikes
  for (const s of [-1, 1]) {
    part(g, new THREE.ConeGeometry(0.085, 0.22, 5), ice, [s * 0.33, 1.04, 0.0], [0, 0, s * -0.45], null, 0.012);
    part(g, new THREE.ConeGeometry(0.055, 0.15, 5), iceGlow, [s * 0.38, 0.99, 0.06], [0.2, 0, s * -0.7], null, 0.008);
    part(g, new THREE.TorusGeometry(0.072, 0.018, 6, 12), fur, [s * 0.26, 0.82, 0.24], [Math.PI / 2 - 0.2, 0, 0], null, 0.008);
  }
  // Flowing frost cape on back
  part(g, new THREE.BoxGeometry(0.38, 0.52, 0.08), robeDark, [0, 0.74, -0.22], [0.08, 0, 0]);
  part(g, new THREE.BoxGeometry(0.14, 0.42, 0.04), ice, [0, 0.76, -0.265], [0.08, 0, 0], null, 0);

  // Hooded frost mage head + ice crown scaled 0.7x (exact same head size & hitbox as all other heroes!)
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.IcosahedronGeometry(0.36, 1), robe, [0, 1.33, -0.02], null, [1.02, 0.94, 1.04], 0.02);
  part(hm.inner, new THREE.SphereGeometry(0.25, 16, 12), skin, [0, 1.24, 0.18], null, [1.0, 0.88, 0.82], 0);
  // Glowing cryo-blue eyes + frosty white eyebrows & sharp silver-white hair locks
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.SphereGeometry(0.06, 12, 8), iceGlow, [s * 0.105, 1.29, 0.348], [0, 0, s * 0.12], [1.2, 0.58, 0.38], 0);
    part(hm.inner, new THREE.BoxGeometry(0.11, 0.026, 0.03), fur, [s * 0.105, 1.35, 0.352], [0, 0, s * -0.14], null, 0);
    part(hm.inner, new THREE.BoxGeometry(0.095, 0.35, 0.24), robeDark, [s * 0.30, 1.24, 0.08], [0, 0, s * 0.06], null, 0.012);
  }
  part(hm.inner, new THREE.SphereGeometry(0.044, 10, 8), dark, [0, 1.155, 0.36], null, [1.15, 0.35, 0.4], 0);
  // Crystal frost-tiara / peaked icy wizard hood rim
  part(hm.inner, new THREE.ConeGeometry(0.16, 0.28, 5), ice, [0, 1.62, 0.04], [-0.12, 0, 0], null, 0.012);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.ConeGeometry(0.06, 0.18, 5), iceGlow, [s * 0.16, 1.56, 0.18], [0.15, 0, s * -0.35], null, 0.008);
  }
  part(hm.inner, new THREE.TorusGeometry(0.32, 0.038, 8, 18), fur, [0, 1.43, 0.06], [Math.PI / 2 + 0.18, 0, 0], null, 0.01);
  hm.finalize();

  // Frost Staff held in right hand!
  const staff = buildIceStaff();
  staff.position.set(0.24, 0.85, 0.42);
  staff.rotation.set(-0.22, -0.1, 0);
  staff.scale.setScalar(0.84);
  g.add(staff);
  g.userData.flames = [];
  return g;
}

function buildTesakHero() {
  const g = new THREE.Group();
  const glowSkin = toon(0xffe169, 0.16),
    absMark = toon(0xd99b26),
    neonGreen = toon(0x5be823, 0.22),
    maskYellow = toon(0xffee2b, 0.2),
    beltDark = toon(0x28611c),
    tights = toon(0x008eb3),
    white = toon(0xfafdff, 0.22),
    dark = toon(0x161b22);

  // Muscular radioactive brawler body (El Atómico reference: golden torso, teal tights, neon-green boots & cuffs!)
  buildStandardBody(g, {
    suit: glowSkin,
    pants: tights,
    sleeve: glowSkin,
    accent: neonGreen,
    dark: neonGreen,
    trim: maskYellow,
    gloves: neonGreen,
    hands: [
      [-0.30, 0.88, 0.34],
      [0.30, 0.88, 0.34],
    ],
  });

  // Broad muscular pectorals, shoulders & iconic golden "+" abs emblem on belly
  part(g, new THREE.SphereGeometry(0.16, 12, 10), glowSkin, [-0.11, 0.86, 0.08], null, [1.05, 0.88, 0.82], 0.012);
  part(g, new THREE.SphereGeometry(0.16, 12, 10), glowSkin, [0.11, 0.86, 0.08], null, [1.05, 0.88, 0.82], 0.012);
  part(g, new THREE.BoxGeometry(0.085, 0.022, 0.016), absMark, [0, 0.70, 0.165], null, null, 0);
  part(g, new THREE.BoxGeometry(0.022, 0.085, 0.016), absMark, [0, 0.70, 0.165], null, null, 0);

  // Heavy dark-green championship belt + glowing neon-green radioactive trefoil buckle!
  part(g, new THREE.BoxGeometry(0.45, 0.125, 0.31), beltDark, [0, 0.56, 0], null, null, 0.012);
  for (const sx of [-1, 1]) {
    part(g, new THREE.SphereGeometry(0.024, 8, 6), neonGreen, [sx * 0.145, 0.56, 0.155], null, null, 0.006);
    // Bright neon-green wrestling wrist cuffs & boot V-trim chevrons
    part(g, new THREE.CylinderGeometry(0.082, 0.082, 0.068, 12), neonGreen, [sx * 0.31, 0.84, 0.22], [Math.PI / 2 - 0.15, 0, sx * -0.15], null, 0.01);
    part(g, new THREE.BoxGeometry(0.12, 0.028, 0.03), maskYellow, [sx * 0.12, 0.29, 0.095], [0, 0, sx * 0.35], null, 0);
  }
  const buckle = new THREE.Group();
  buckle.position.set(0, 0.56, 0.162);
  part(buckle, new THREE.CylinderGeometry(0.105, 0.105, 0.032, 18), neonGreen, [0, 0, 0], [Math.PI / 2, 0, 0], null, 0.012);
  part(buckle, new THREE.CylinderGeometry(0.072, 0.072, 0.036, 16), beltDark, [0, 0, 0.004], [Math.PI / 2, 0, 0], null, 0);
  part(buckle, new THREE.CylinderGeometry(0.022, 0.022, 0.042, 10), neonGreen, [0, 0, 0.006], [Math.PI / 2, 0, 0], null, 0);
  // 3-blade radioactive trefoil symbol
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    part(buckle, new THREE.BoxGeometry(0.032, 0.048, 0.014), neonGreen, [Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.018], [0, 0, a - Math.PI / 2], null, 0);
  }
  g.add(buckle);

  // Iconic Neon-Green Luchador Mask with Yellow Center Stripe, Big White Eyes & Wide Grin! (0.7x head scale)
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.CapsuleGeometry(0.30, 0.24, 6, 16), neonGreen, [0, 1.34, 0.01], null, [1.02, 0.96, 1.0], 0.02);
  // Bold vertical bright-yellow luchador center stripe from jaw over forehead & crown
  part(hm.inner, new THREE.BoxGeometry(0.145, 0.56, 0.63), maskYellow, [0, 1.40, 0.01], null, null, 0.008);
  // Exposed golden chin/lower jaw around the wide grin
  part(hm.inner, new THREE.SphereGeometry(0.19, 14, 10), glowSkin, [0, 1.15, 0.16], null, [1.08, 0.72, 0.85], 0);
  // Wide bright-white toothy luchador smile with subtle dark grin frame
  part(hm.inner, new THREE.BoxGeometry(0.24, 0.095, 0.06), dark, [0, 1.18, 0.285], null, null, 0);
  part(hm.inner, new THREE.BoxGeometry(0.22, 0.078, 0.066), white, [0, 1.18, 0.292], null, null, 0);
  for (const tx of [-0.07, -0.024, 0.024, 0.07]) {
    part(hm.inner, new THREE.BoxGeometry(0.008, 0.074, 0.012), dark, [tx, 1.18, 0.326], null, null, 0);
  }
  // Big glowing white luchador oval eyes with dark rims
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.SphereGeometry(0.096, 12, 10), dark, [s * 0.125, 1.33, 0.27], null, [0.95, 1.15, 0.42], 0);
    part(hm.inner, new THREE.SphereGeometry(0.082, 12, 10), white, [s * 0.125, 1.33, 0.282], null, [0.92, 1.12, 0.42], 0);
  }
  hm.finalize();

  // Dual Oversized Mechanical Iron Gauntlets on both fists (matching Reference #2!)
  for (const s of [-1, 1]) {
    const gauntlet = buildMechanicalGauntlet(s);
    gauntlet.position.set(s * 0.31, 0.89, 0.36);
    gauntlet.rotation.set(-0.12, s * -0.18, s * 0.08);
    gauntlet.scale.setScalar(0.92);
    g.add(gauntlet);
  }

  g.userData.flames = [];
  return g;
}

function buildAlchemistHero() {
  const g = new THREE.Group();
  const coat = toon(0x00966b),
    coatDark = toon(0x0d354d),
    cuff = toon(0x21e868, 0.22),
    vest = toon(0x9ad932),
    shirt = toon(0xf3f7fc),
    cravat = toon(0xe82595, 0.16),
    pants = toon(0x4d256e),
    boots = toon(0x162944),
    buckleSilver = toon(0xa8c2e8),
    satchel = toon(0xd92578),
    hair = toon(0xece6f8),
    hairStripe = toon(0x1b1a24),
    skin = toon(0xf4dcc8),
    lensPink = toon(0xff2e9e, 0.72),
    dark = toon(0x151822);

  buildStandardBody(g, {
    suit: coat,
    pants,
    sleeve: coat,
    accent: vest,
    dark: boots,
    trim: cuff,
    gloves: skin,
    hands: [
      [-0.24, 0.86, 0.34],
      [0.24, 0.86, 0.38],
    ],
  });

  // Dapper Victorian alchemist coat tails, dark lapels, lime vest, white shirt & magenta cravat (clean Z-layering, zero Z-fighting!)
  part(g, new THREE.BoxGeometry(0.21, 0.34, 0.036), vest, [0, 0.77, 0.146], null, null, 0.008);
  part(g, new THREE.BoxGeometry(0.135, 0.14, 0.022), shirt, [0, 0.90, 0.168], null, null, 0);
  part(g, new THREE.BoxGeometry(0.072, 0.14, 0.024), cravat, [0, 0.85, 0.186], null, null, 0.008);
  part(g, new THREE.BoxGeometry(0.108, 0.048, 0.026), cravat, [0, 0.91, 0.190], null, null, 0.006);
  // Dark-navy Victorian coat collar & lapels + coat tail flare
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.082, 0.36, 0.048), coatDark, [s * 0.148, 0.80, 0.150], [0, 0, s * -0.14], null, 0.01);
    part(g, new THREE.CylinderGeometry(0.078, 0.078, 0.06, 12), cuff, [s * 0.25, 0.83, 0.24], [Math.PI / 2 - 0.18, 0, 0], null, 0.008);
  }
  part(g, new THREE.ConeGeometry(0.28, 0.34, 14), coatDark, [0, 0.44, -0.02], null, [1.06, 1, 0.84], 0.014);
  part(g, new THREE.BoxGeometry(0.42, 0.085, 0.28), coatDark, [0, 0.56, 0], null, null, 0.008);
  part(g, new THREE.OctahedronGeometry(0.068, 0), buckleSilver, [0, 0.56, 0.155], null, [1.1, 1.0, 0.45], 0.008);

  // Bright magenta apothecary backpack / satchel strapped to back!
  part(g, new THREE.BoxGeometry(0.36, 0.36, 0.20), satchel, [0, 0.78, -0.25], [0.06, 0, 0], null, 0.015);
  part(g, new THREE.BoxGeometry(0.38, 0.11, 0.22), toon(0xff3898), [0, 0.92, -0.24], [0.06, 0, 0], null, 0.012);
  part(g, new THREE.CylinderGeometry(0.038, 0.038, 0.13, 10), cuff, [-0.14, 0.80, -0.35], [0, 0, 0.25], null, 0.008);

  // Gentleman Alchemist Head (0.7x unified head scale): slicked white hair w/ black side stripes, white beard & pink pince-nez!
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.SphereGeometry(0.29, 16, 12), skin, [0, 1.29, 0.06], null, [0.96, 0.94, 0.94], 0.015);
  // Slicked-back lavender-white pompadour hair + sleek black side stripes
  part(hm.inner, new THREE.SphereGeometry(0.31, 16, 12), hair, [0, 1.44, -0.02], [-0.16, 0, 0], [1.04, 0.78, 1.18], 0.018);
  part(hm.inner, new THREE.BoxGeometry(0.34, 0.14, 0.42), hair, [0, 1.56, -0.02], [-0.14, 0, 0], null, 0.014);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.BoxGeometry(0.055, 0.065, 0.34), hairStripe, [s * 0.29, 1.38, -0.02], [0.08, 0, 0], null, 0);
    // Stern eyes + bold dark eyebrows + tiny round magenta pince-nez spectacles!
    part(hm.inner, new THREE.SphereGeometry(0.055, 10, 8), shirt, [s * 0.10, 1.31, 0.295], null, [1.2, 0.75, 0.38], 0);
    part(hm.inner, new THREE.BoxGeometry(0.11, 0.026, 0.03), dark, [s * 0.105, 1.38, 0.308], [0, 0, s * -0.22], null, 0);
    part(hm.inner, new THREE.TorusGeometry(0.044, 0.011, 8, 16), dark, [s * 0.088, 1.275, 0.342], null, null, 0);
    part(hm.inner, new THREE.CylinderGeometry(0.038, 0.038, 0.014, 14), lensPink, [s * 0.088, 1.275, 0.342], [Math.PI / 2, 0, 0], null, 0);
  }
  // Sculpted angular lavender-white beard wrapping jaw & chin!
  part(hm.inner, new THREE.BoxGeometry(0.46, 0.22, 0.28), hair, [0, 1.14, 0.12], [0.10, 0, 0], null, 0.016);
  part(hm.inner, new THREE.ConeGeometry(0.19, 0.18, 6), hair, [0, 1.03, 0.17], [Math.PI, 0, 0], [1.2, 1, 0.75], 0.014);
  part(hm.inner, new THREE.BoxGeometry(0.07, 0.014, 0.02), dark, [0, 1.19, 0.325], null, null, 0);
  hm.finalize();

  // Green-tipped Alchemist Staff held in right hand!
  const staff = buildAlchemistStaff();
  staff.position.set(0.24, 0.85, 0.42);
  staff.rotation.set(-0.20, -0.10, 0);
  staff.scale.setScalar(0.84);
  g.add(staff);

  g.userData.flames = [];
  return g;
}

// Mortis (Мортис): detailed sculpted Brawl-style vampire assassin matching reference artwork!
function buildMortisHero() {
  const g = new THREE.Group();
  const skin = toon(0xf0dde6);
  const skinShade = toon(0xdcbcc9);
  const hair = toon(0xa128ff);
  const hairLight = toon(0xc15cff);
  const hairDark = toon(0x6e14b8);
  const cape = toon(0x281e28);
  const capeInner = toon(0x4a1d5e);
  const bowPink = toon(0xec2690, 0.16);
  const bowDark = toon(0xb5186c);
  const shirtPink = toon(0xdf64cc);
  const vestDark = toon(0x1f2233);
  const pants = toon(0x232738);
  const pantsStripe = toon(0x7c22b8);
  const boot = toon(0x161720);
  const buckle = toon(0xa8b4c8);
  const dark = toon(0x14111b);
  const eyeYellow = toon(0xfff199, 0.42);
  const teeth = toon(0xffffff);

  // Tapered trousers + side purple trim + pointed vampire boots with heels
  for (const s of [-1, 1]) {
    part(g, new THREE.CylinderGeometry(0.088, 0.068, 0.28, 12), pants, [s * 0.145, 0.43, 0], null, null, 0.013);
    part(g, new THREE.CylinderGeometry(0.072, 0.098, 0.26, 12), pants, [s * 0.155, 0.19, 0.01], [0, 0, s * -0.05], null, 0.013);
    part(g, new THREE.BoxGeometry(0.022, 0.44, 0.028), pantsStripe, [s * 0.215, 0.31, 0], null, null, 0);
    // Pointed dark boot + sole
    part(g, new THREE.BoxGeometry(0.14, 0.10, 0.24), boot, [s * 0.155, 0.055, 0.045], null, null, 0.012);
    part(g, new THREE.ConeGeometry(0.068, 0.10, 6), boot, [s * 0.155, 0.048, 0.18], [Math.PI / 2, 0, 0], [1.0, 1.0, 0.72], 0.01);
  }

  // Fitted torso: pink undershirt + dark waistcoat vest + crisp belt & silver buckle
  part(g, new THREE.CylinderGeometry(0.175, 0.155, 0.36, 14), shirtPink, [0, 0.72, 0], null, [1.12, 1, 0.84], 0.014);
  part(g, new THREE.CylinderGeometry(0.185, 0.165, 0.24, 14), vestDark, [0, 0.77, -0.005], null, [1.14, 1, 0.86], 0.012);
  part(g, new THREE.BoxGeometry(0.36, 0.072, 0.25), dark, [0, 0.565, 0], null, null, 0.009);
  part(g, new THREE.BoxGeometry(0.09, 0.078, 0.04), buckle, [0, 0.565, 0.132], null, null, 0.006);
  part(g, new THREE.BoxGeometry(0.048, 0.04, 0.046), dark, [0, 0.565, 0.135], null, null, 0);

  // Layered vampire shoulder mantle + high stand-up collar + flared flowing cape with purple inner lining!
  part(g, new THREE.CylinderGeometry(0.17, 0.22, 0.16, 14), cape, [0, 1.02, -0.02], null, [1.06, 1, 0.96], 0.014);
  part(g, new THREE.ConeGeometry(0.36, 0.34, 16), cape, [0, 0.91, -0.01], null, [1.18, 1, 0.92], 0.016);
  // Flared back cloak (outer charcoal + purple inner lining)
  part(g, new THREE.ConeGeometry(0.46, 0.86, 12, 1, false, Math.PI * 0.65, Math.PI * 0.7), cape, [0, 0.52, -0.14], [0.18, 0, 0], [1.12, 1, 0.72], 0.016);
  part(g, new THREE.BoxGeometry(0.60, 0.76, 0.055), cape, [0, 0.51, -0.23], [0.16, 0, 0], null, 0.015);
  part(g, new THREE.BoxGeometry(0.54, 0.72, 0.025), capeInner, [0, 0.51, -0.20], [0.16, 0, 0], null, 0);

  // Sculpted magenta bat-shaped bow tie on chest (center knot + layered scalloped bat wings!)
  part(g, new THREE.BoxGeometry(0.095, 0.095, 0.07), bowPink, [0, 0.885, 0.235], null, null, 0.008);
  part(g, new THREE.BoxGeometry(0.06, 0.05, 0.075), bowDark, [0, 0.885, 0.242], null, null, 0);
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.17, 0.115, 0.05), bowPink, [s * 0.135, 0.895, 0.22], [0, s * -0.15, s * 0.24], null, 0.009);
    part(g, new THREE.ConeGeometry(0.06, 0.12, 5), bowPink, [s * 0.23, 0.93, 0.20], [0, 0, s * -1.1], null, 0.008);
    part(g, new THREE.ConeGeometry(0.045, 0.09, 5), bowPink, [s * 0.17, 0.82, 0.22], [0, 0, s * -2.6], null, 0.006);
  }

  // Continuous hierarchical arms: shoulder -> rolled pink sleeve -> cuff -> elbow -> pale vampire forearm -> hand!
  for (const s of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.245, 0.90, 0.01);
    shoulder.rotation.set(0.32, 0, s * -0.22);
    g.add(shoulder);
    // Rounded shoulder cap + continuous upper pink sleeve down to elbow (local -Y)
    part(shoulder, new THREE.SphereGeometry(0.078, 12, 10), shirtPink, [0, 0, 0], null, null, 0.01);
    part(shoulder, new THREE.CylinderGeometry(0.072, 0.066, 0.21, 12), shirtPink, [0, -0.105, 0], null, null, 0.011);
    part(shoulder, new THREE.TorusGeometry(0.068, 0.018, 8, 12), bowPink, [0, -0.20, 0], [Math.PI / 2, 0, 0], null, 0.006);

    // Elbow joint anchored directly at bottom of upper sleeve (local y = -0.21)
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.21, 0);
    elbow.rotation.set(-0.78, 0, s * 0.10);
    shoulder.add(elbow);
    part(elbow, new THREE.SphereGeometry(0.056, 10, 8), skin, [0, 0, 0], null, null, 0.008);
    part(elbow, new THREE.CylinderGeometry(0.052, 0.046, 0.22, 10), skin, [0, -0.11, 0], null, null, 0.01);
    part(elbow, new THREE.SphereGeometry(0.058, 10, 8), skin, [0, -0.23, 0], null, [0.95, 1.05, 1.05], 0.009);
  }

  // Detailed sculpted Head (0.7x unified head scale): angular jawline, nose bridge, pointed ears,
  // fierce dark-rimmed yellow eyes, wide toothy grin, and multi-layered purple pompadour + sideburns!
  const hm = makeHeadMount(g);
  part(hm.inner, new THREE.SphereGeometry(0.275, 18, 14), skin, [0, 1.31, 0.05], null, [0.90, 1.02, 0.94], 0.015);
  // Sculpted angular chin + nose bridge
  part(hm.inner, new THREE.BoxGeometry(0.24, 0.14, 0.22), skin, [0, 1.15, 0.11], [0.08, 0, 0], null, 0.012);
  part(hm.inner, new THREE.ConeGeometry(0.048, 0.13, 5), skinShade, [0, 1.255, 0.315], [0.42, 0, 0], [0.85, 1.0, 0.8], 0.005);
  // Pointed vampire ears with inner ear detail
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.ConeGeometry(0.068, 0.19, 6), skin, [s * 0.295, 1.33, 0.02], [0, 0, s * -1.12], null, 0.011);
    part(hm.inner, new THREE.ConeGeometry(0.036, 0.11, 5), skinShade, [s * 0.29, 1.33, 0.05], [0, 0, s * -1.12], null, 0);
  }
  // Multi-layered iconic purple slicked-back pompadour + glossy top ridge + long tapered side-locks!
  part(hm.inner, new THREE.SphereGeometry(0.305, 18, 14), hair, [0, 1.50, -0.02], [-0.20, 0, 0], [1.04, 0.84, 1.24], 0.018);
  part(hm.inner, new THREE.SphereGeometry(0.245, 16, 12), hairLight, [0, 1.64, 0.05], [-0.14, 0, 0], [1.06, 0.78, 1.18], 0.016);
  part(hm.inner, new THREE.SphereGeometry(0.16, 14, 10), hairDark, [0, 1.72, -0.04], null, [1.15, 0.62, 1.15], 0.012);
  // Back hair sweep
  part(hm.inner, new THREE.BoxGeometry(0.46, 0.32, 0.18), hairDark, [0, 1.34, -0.20], [0.18, 0, 0], null, 0.014);
  for (const s of [-1, 1]) {
    // Tapered purple sideburns framing cheekbones
    part(hm.inner, new THREE.BoxGeometry(0.082, 0.34, 0.13), hair, [s * 0.235, 1.27, 0.09], [0.06, 0, s * 0.10], null, 0.012);
    part(hm.inner, new THREE.ConeGeometry(0.048, 0.14, 6), hairDark, [s * 0.225, 1.07, 0.11], [Math.PI, 0, s * -0.10], null, 0.008);
    // Bold dark-rimmed fierce yellow eyes + pupils + sharp angled brows
    part(hm.inner, new THREE.BoxGeometry(0.118, 0.082, 0.032), dark, [s * 0.102, 1.32, 0.285], [0, 0, s * -0.15], null, 0);
    part(hm.inner, new THREE.BoxGeometry(0.092, 0.056, 0.036), eyeYellow, [s * 0.102, 1.32, 0.292], [0, 0, s * -0.15], null, 0);
    part(hm.inner, new THREE.BoxGeometry(0.028, 0.036, 0.042), dark, [s * 0.094, 1.32, 0.30], null, null, 0);
    part(hm.inner, new THREE.BoxGeometry(0.138, 0.028, 0.038), dark, [s * 0.106, 1.39, 0.296], [0, 0, s * -0.28], null, 0);
  }
  // Wide confident white vampire grin with subtle fang tips
  part(hm.inner, new THREE.BoxGeometry(0.18, 0.062, 0.032), dark, [0, 1.155, 0.286], null, null, 0);
  part(hm.inner, new THREE.BoxGeometry(0.158, 0.046, 0.036), teeth, [0, 1.156, 0.292], null, null, 0);
  hm.finalize();

  // Mortis Shovel mounted on weapon pivot so 3rd-person shovel swings are clearly visible!
  const shovelPivot = new THREE.Group();
  shovelPivot.position.set(0.28, 0.86, 0.22);
  const shovel = buildMortisShovel();
  shovel.scale.setScalar(0.86);
  shovel.rotation.set(0.15, 0.10, -0.18);
  shovelPivot.add(shovel);
  g.add(shovelPivot);
  shovelPivot.userData.restPos = [0.28, 0.86, 0.22];
  shovelPivot.userData.restRot = [0.15, 0.10, -0.18];
  g.userData.weapon = shovelPivot;
  g.userData.bat = shovelPivot;
  g.userData.flames = [];
  return g;
}

// Barrel (Бочонок): richly detailed pirate robot inside a bulging wooden barrel with a distinct metallic robot head,
// glowing yellow cyclops eye, detailed purple pirate captain hat (skull badge + pink feather), riveted steel hoop + X patch,
// wooden shoulder flaps, twin detailed double-barrel pirate shotguns, AND a built-in rolling-barrel transformation mesh!
function buildBarrelHero() {
  const g = new THREE.Group();
  const normalBody = new THREE.Group();
  g.add(normalBody);

  const wood = toon(0xd15e1d);
  const woodLight = toon(0xe67930);
  const woodDark = toon(0x8a370d);
  const steel = toon(0xb8c5d6);
  const steelMid = toon(0x8897ab);
  const steelDark = toon(0x556275);
  const hatPurple = toon(0x702ad1);
  const hatLight = toon(0x8d46eb);
  const hatDark = toon(0x45158c);
  const emblemWhite = toon(0xf6f0fa);
  const featherPink = toon(0xf04166);
  const featherLight = toon(0xff7d99);
  const eyeYellow = toon(0xffe438, 0.85);
  const goldGlow = toon(0xffcf2e, 0.65);
  const dark = toon(0x16141f);

  // Short sturdy robot legs with purple rolled cuffs & armoured pirate boots
  for (const s of [-1, 1]) {
    part(normalBody, new THREE.CylinderGeometry(0.10, 0.11, 0.18, 12), hatPurple, [s * 0.17, 0.22, 0], null, null, 0.013);
    part(normalBody, new THREE.TorusGeometry(0.112, 0.028, 8, 14), hatLight, [s * 0.17, 0.16, 0], [Math.PI / 2, 0, 0], null, 0.008);
    part(normalBody, new THREE.BoxGeometry(0.17, 0.11, 0.25), steelDark, [s * 0.17, 0.055, 0.035], null, null, 0.012);
    part(normalBody, new THREE.BoxGeometry(0.18, 0.04, 0.27), dark, [s * 0.17, 0.02, 0.035], null, null, 0.006);
  }

  // Bulging wooden pirate barrel torso (wider middle, tapered top & bottom rims + raised wooden staves)
  part(normalBody, new THREE.CylinderGeometry(0.41, 0.36, 0.34, 18), wood, [0, 0.45, 0], null, [1.06, 1, 1.0], 0.018);
  part(normalBody, new THREE.CylinderGeometry(0.36, 0.41, 0.32, 18), woodLight, [0, 0.77, 0], null, [1.06, 1, 1.0], 0.018);
  // Top & bottom barrel lip rings
  part(normalBody, new THREE.TorusGeometry(0.37, 0.034, 8, 20), woodDark, [0, 0.92, 0], [Math.PI / 2, 0, 0], [1.06, 1.0, 1], 0.01);
  part(normalBody, new THREE.TorusGeometry(0.37, 0.032, 8, 20), woodDark, [0, 0.29, 0], [Math.PI / 2, 0, 0], [1.06, 1.0, 1], 0.01);
  // Raised vertical plank grooves around barrel
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    part(normalBody, new THREE.BoxGeometry(0.022, 0.62, 0.024), woodDark, [Math.cos(a) * 0.425, 0.61, Math.sin(a) * 0.40], [0, -a, 0], null, 0);
  }
  // Wooden shoulder flaps / barrel rim pauldrons on left & right shoulders!
  for (const s of [-1, 1]) {
    part(normalBody, new THREE.BoxGeometry(0.22, 0.10, 0.26), woodLight, [s * 0.39, 0.91, 0.02], [0.12, 0, s * -0.26], null, 0.013);
    part(normalBody, new THREE.SphereGeometry(0.038, 8, 6), goldGlow, [s * 0.38, 0.96, 0.11], null, null, 0.006);
  }

  // Thick riveted silver-steel belly hoop + 8 rivets + sculpted raised 3D X patch on front!
  part(normalBody, new THREE.CylinderGeometry(0.455, 0.44, 0.27, 18), steel, [0, 0.56, 0], null, [1.06, 1, 1.0], 0.017);
  part(normalBody, new THREE.TorusGeometry(0.452, 0.022, 8, 20), steelMid, [0, 0.69, 0], [Math.PI / 2, 0, 0], [1.06, 1.0, 1], 0.008);
  part(normalBody, new THREE.TorusGeometry(0.442, 0.022, 8, 20), steelMid, [0, 0.43, 0], [Math.PI / 2, 0, 0], [1.06, 1.0, 1], 0.008);
  for (const ang of [-1.45, -0.72, 0.0, 0.95, 1.65, 2.4, -2.4, Math.PI]) {
    part(normalBody, new THREE.SphereGeometry(0.056, 10, 8), steel, [Math.sin(ang) * 0.475, 0.56, Math.cos(ang) * 0.445], null, [1, 1, 0.72], 0.009);
  }
  for (const s of [-1, 1]) {
    part(normalBody, new THREE.BoxGeometry(0.072, 0.27, 0.068), steel, [0.18, 0.56, 0.43], [0, 0, s * 0.78], null, 0.011);
  }

  // Distinct Robot Head on top of the barrel! (Steel head sphere + neck collar + ear bolts + recessed visor + glowing yellow cyclops eye)
  const hm = makeHeadMount(normalBody);
  // Metallic neck & rounded robot head
  part(hm.inner, new THREE.CylinderGeometry(0.20, 0.23, 0.14, 14), steelDark, [0, 0.98, 0.02], null, null, 0.012);
  part(hm.inner, new THREE.SphereGeometry(0.295, 18, 14), steel, [0, 1.15, 0.02], null, [1.04, 0.92, 1.0], 0.016);
  // Side robotic ear-bolts
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.CylinderGeometry(0.068, 0.068, 0.08, 12), steelMid, [s * 0.31, 1.13, 0.02], [0, 0, Math.PI / 2], null, 0.01);
    part(hm.inner, new THREE.SphereGeometry(0.036, 8, 6), steelDark, [s * 0.355, 1.13, 0.02], null, null, 0.006);
  }
  // Recessed dark visor slot wrapping the front face + glowing yellow cyclops eye with crisp pupil & white highlight!
  part(hm.inner, new THREE.BoxGeometry(0.38, 0.16, 0.16), dark, [0, 1.11, 0.21], null, null, 0.01);
  part(hm.inner, new THREE.BoxGeometry(0.42, 0.032, 0.18), steelMid, [0, 1.195, 0.20], null, null, 0.006);
  part(hm.inner, new THREE.SphereGeometry(0.092, 14, 12), eyeYellow, [0, 1.11, 0.275], null, [1.06, 0.96, 0.68], 0.006);
  part(hm.inner, new THREE.BoxGeometry(0.030, 0.098, 0.042), dark, [0, 1.11, 0.325], null, null, 0);
  part(hm.inner, new THREE.SphereGeometry(0.022, 8, 6), emblemWhite, [0.036, 1.14, 0.32], null, null, 0);

  // Oversized sculpted purple pirate captain's hat sitting on the robot head!
  part(hm.inner, new THREE.SphereGeometry(0.445, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hatPurple, [0, 1.24, 0.0], null, [1.08, 0.96, 1.08], 0.019);
  part(hm.inner, new THREE.TorusGeometry(0.435, 0.068, 10, 22), hatDark, [0, 1.24, 0], [Math.PI / 2, 0, 0], [1.06, 1.06, 1], 0.013);
  // White pirate skull badge on front of hat (X eye + barred robot grin!)
  part(hm.inner, new THREE.SphereGeometry(0.165, 16, 12), emblemWhite, [0, 1.44, 0.39], null, [1.06, 1.10, 0.34], 0.01);
  for (const s of [-1, 1]) {
    part(hm.inner, new THREE.BoxGeometry(0.038, 0.115, 0.032), dark, [0, 1.48, 0.445], [0, 0, s * 0.78], null, 0);
  }
  for (const bx of [-0.062, -0.021, 0.021, 0.062]) {
    part(hm.inner, new THREE.BoxGeometry(0.020, 0.085, 0.03), dark, [bx, 1.355, 0.445], null, null, 0);
  }
  // Sculpted dual-tone pink-red pirate feather tucked into right side of hat!
  part(hm.inner, new THREE.BoxGeometry(0.18, 0.28, 0.048), featherPink, [0.43, 1.48, -0.03], [0, 0.22, -0.46], null, 0.011);
  part(hm.inner, new THREE.BoxGeometry(0.10, 0.22, 0.052), featherLight, [0.39, 1.50, -0.01], [0, 0.22, -0.42], null, 0.006);
  hm.finalize();

  // Articulated robot arms + detailed twin double-barrel pirate shotguns!
  for (const s of [-1, 1]) {
    part(normalBody, new THREE.SphereGeometry(0.082, 10, 8), steelMid, [s * 0.44, 0.78, 0.04], null, null, 0.01);
    part(normalBody, new THREE.CylinderGeometry(0.072, 0.068, 0.22, 10), hatPurple, [s * 0.49, 0.72, 0.14], [1.15, 0, s * -0.22], null, 0.011);
    part(normalBody, new THREE.CylinderGeometry(0.065, 0.068, 0.12, 10), steel, [s * 0.50, 0.71, 0.25], [Math.PI / 2, 0, 0], null, 0.009);
    // Detailed double-barrel pirate shotgun in each hand
    part(normalBody, new THREE.BoxGeometry(0.13, 0.13, 0.26), wood, [s * 0.51, 0.72, 0.36], null, null, 0.011);
    part(normalBody, new THREE.SphereGeometry(0.055, 10, 8), goldGlow, [s * 0.51, 0.65, 0.27], null, null, 0.007);
    for (const bx of [-0.036, 0.036]) {
      part(normalBody, new THREE.CylinderGeometry(0.036, 0.038, 0.34, 10), steelMid, [s * 0.51 + bx, 0.79, 0.50], [Math.PI / 2, 0, 0], null, 0.01);
      part(normalBody, new THREE.CylinderGeometry(0.024, 0.024, 0.02, 8), dark, [s * 0.51 + bx, 0.79, 0.675], [Math.PI / 2, 0, 0], null, 0);
    }
  }

  // Rolling Barrel transformation mesh (shown to enemies whenever Barrel rolls with Q!)
  const rollingBarrel = new THREE.Group();
  rollingBarrel.position.set(0, 0.58, 0);
  part(rollingBarrel, new THREE.CylinderGeometry(0.54, 0.54, 0.96, 18), wood, [0, 0, 0], [0, 0, Math.PI / 2], null, 0.018);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    part(rollingBarrel, new THREE.BoxGeometry(0.95, 0.028, 0.028), woodDark, [0, Math.cos(a) * 0.545, Math.sin(a) * 0.545], null, null, 0);
  }
  part(rollingBarrel, new THREE.CylinderGeometry(0.57, 0.57, 0.26, 18), steel, [0, 0, 0], [0, 0, Math.PI / 2], null, 0.016);
  for (const xOff of [-0.36, 0.36]) {
    part(rollingBarrel, new THREE.CylinderGeometry(0.555, 0.555, 0.10, 18), steelDark, [xOff, 0, 0], [0, 0, Math.PI / 2], null, 0.012);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    part(rollingBarrel, new THREE.SphereGeometry(0.055, 8, 6), steel, [0, Math.cos(a) * 0.58, Math.sin(a) * 0.58], null, null, 0.008);
  }
  rollingBarrel.visible = false;
  g.add(rollingBarrel);

  g.userData.normalBody = normalBody;
  g.userData.rollingBarrel = rollingBarrel;
  g.userData.flames = [];
  return g;
}

// Ricochet (Рикошет): gumball-machine robot matching reference — silver dome head with glowing yellow cyclops eye
// & black vertical pupil, transparent cyan gumball belly packed with colorful bouncing balls, chunky purple puffy vest,
// segmented dark-grey accordion limbs, purple robot boots, and his signature Toy Blaster!
function buildRicochetHero() {
  const g = new THREE.Group();
  g.name = 'RicochetHero';
  const silver = toon(0xd4dce8);
  const silverHand = toon(0xa8b2c6);
  const darkPipe = toon(0x363b4a);
  const darkSocket = toon(0x232732);
  const vestPurple = toon(0x7c3aed);
  const vestDeep = toon(0x5b21b6);
  const eyeYellow = toon(0xffdf22, 0.72);
  const pupilBlack = toon(0x0b0d14);
  const glassBelly = new THREE.MeshStandardMaterial({
    color: 0x6ad6ff,
    transparent: true,
    opacity: 0.40,
    roughness: 0.12,
    metalness: 0.12,
  });

  // Segmented accordion legs + chunky purple robot boots with silver rivets
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.17, 0.50, 0);
    for (let r = 0; r < 3; r++) {
      part(leg, new THREE.CylinderGeometry(0.088, 0.088, 0.095, 10), darkPipe, [0, -0.06 - r * 0.095, 0], null, null, 0.012);
    }
    part(leg, new THREE.CylinderGeometry(0.115, 0.132, 0.18, 10), vestPurple, [0, -0.37, 0.01], null, null, 0.014);
    part(leg, new THREE.BoxGeometry(0.22, 0.11, 0.28), vestDeep, [0, -0.45, 0.04], null, null, 0.012);
    part(leg, new THREE.SphereGeometry(0.028, 8, 6), silverHand, [s * 0.12, -0.41, 0.05], null, null, 0.005);
    g.add(leg);
  }

  // Dark metallic pelvis bowl beneath gumball belly
  part(g, new THREE.SphereGeometry(0.27, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), darkPipe, [0, 0.64, 0], null, null, 0.015);
  part(g, new THREE.CylinderGeometry(0.28, 0.26, 0.06, 14), silverHand, [0, 0.68, 0], null, null, 0.010);

  // Transparent gumball-machine belly packed with big colorful bouncing balls!
  const bellyGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.46, 16), glassBelly);
  bellyGlass.position.set(0, 0.92, 0);
  g.add(bellyGlass);
  const gumballs = [
    [0.00, 0.94, 0.12, 0.095, 0x22c55e],
    [-0.12, 0.96, 0.06, 0.088, 0x3b82f6],
    [0.13, 0.96, 0.06, 0.088, 0x38bdf8],
    [-0.08, 0.80, 0.10, 0.085, 0xfacc15],
    [0.09, 0.80, 0.10, 0.088, 0xef4444],
    [0.00, 0.86, -0.06, 0.092, 0xf43f5e],
    [0.00, 1.04, -0.02, 0.082, 0x4ade80],
  ];
  for (const [bx, by, bz, br, col] of gumballs) {
    part(g, new THREE.SphereGeometry(br, 10, 8), toon(col, 0.15), [bx, by, bz], null, null, 0.006);
  }

  // Top silver shoulder cap above gumball belly
  part(g, new THREE.CylinderGeometry(0.25, 0.29, 0.11, 16), silver, [0, 1.18, 0], null, null, 0.014);

  // Chunky purple puffy vest wrapping left, right & back (open in front to showcase gumball belly!)
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.15, 0.46, 0.28), vestPurple, [s * 0.27, 0.93, 0.02], null, null, 0.016);
    for (const py of [0.80, 0.93, 1.06]) {
      part(g, new THREE.BoxGeometry(0.165, 0.028, 0.30), vestDeep, [s * 0.27, py, 0.02], null, null, 0);
    }
    part(g, new THREE.BoxGeometry(0.14, 0.15, 0.22), vestPurple, [s * 0.22, 1.21, 0.01], [0, 0, s * -0.18], null, 0.014);
  }
  part(g, new THREE.BoxGeometry(0.56, 0.48, 0.16), vestPurple, [0, 0.94, -0.22], null, null, 0.016);

  // Smooth silver-lavender dome head with glowing yellow cyclops eye & black vertical slit pupil!
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0);
  part(head, new THREE.CylinderGeometry(0.19, 0.21, 0.24, 16), silver, [0, 0.0, 0], null, null, 0.016);
  part(head, new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), silver, [0, 0.12, 0], null, null, 0.016);
  part(head, new THREE.BoxGeometry(0.055, 0.055, 0.12), silverHand, [0, 0.31, 0], null, null, 0.008);
  part(head, new THREE.CylinderGeometry(0.135, 0.135, 0.06, 16), darkSocket, [0, 0.05, 0.165], [Math.PI / 2, 0, 0], null, 0.010);
  part(head, new THREE.SphereGeometry(0.108, 14, 10), eyeYellow, [0, 0.05, 0.185], null, [1.0, 1.0, 0.45], 0);
  part(head, new THREE.BoxGeometry(0.036, 0.115, 0.03), pupilBlack, [0, 0.05, 0.228], null, null, 0);
  g.add(head);

  // Smooth continuous articulated robot arms (shoulder -> elbow -> forearm -> cuff -> hand) + Toy Blaster!
  for (const s of [-1, 1]) {
    const sh = [s * 0.35, 1.08, 0.01];
    const el = [s * 0.43, 0.92, 0.09];
    const ha = [s * 0.37, 0.86, 0.25];
    part(g, new THREE.SphereGeometry(0.082, 12, 10), darkSocket, sh, null, null, 0.008);
    limb(g, sh, el, 0.066, darkPipe);
    part(g, new THREE.SphereGeometry(0.074, 12, 10), silverHand, el, null, null, 0.008);
    limb(g, el, ha, 0.060, darkPipe);
    part(g, new THREE.SphereGeometry(0.068, 10, 8), silverHand, ha, null, null, 0.008);
    part(g, new THREE.BoxGeometry(0.11, 0.10, 0.12), silver, [ha[0], ha[1], ha[2] + 0.04], null, null, 0.010);
  }
  const blaster = buildToyBlaster();
  blaster.position.set(0.37, 0.88, 0.42);
  blaster.scale.setScalar(1.05);
  g.add(blaster);

  g.userData.flames = [];
  return g;
}

// Fade (Фейда): high-detail nightmare initiator matching all 3 reference turnarounds & face close-up —
// black-to-white layered ombre hair with right-side undercut & ear cuffs, heterochromia eyes (ice-blue & amber),
// dark nose-bridge scar & plum lipstick with lip/septum piercings, double-layered flared purple/silver collar,
// slate-blue tactical vest with asymmetric metallic silver chest & back chevron straps + eye talisman,
// torn black sleeves with skin slashes & laced fingerless gloves, diagonal silver belt with cartridge loops,
// dark-plum hip pouch, thigh holsters, paneled tactical pants, and silver-soled combat boots!
function buildFadeHero() {
  const g = new THREE.Group();
  g.name = 'FadeHero';
  const skin = toon(0xdcb49a);
  const skinShade = toon(0xc4957a);
  const hairBlack = toon(0x14171f);
  const hairMid = toon(0x646e7d);
  const hairWhite = toon(0xeef2f7);
  const navyVest = toon(0x274569);
  const navyDark = toon(0x182b44);
  const silverPlate = toon(0xaec0d6);
  const silverBright = toon(0xd6e2f0);
  const purpleCollar = toon(0x5a2878);
  const purplePouch = toon(0x4b1f4d);
  const magentaAccent = toon(0xc026d3, 0.35);
  const blackCloth = toon(0x161922);
  const pantSteel = toon(0x3a4252);
  const eyeBlue = toon(0x60a5fa, 0.65);
  const eyeAmber = toon(0xf59e0b, 0.65);

  // ── 1. LEGS, TACTICAL PANELS, THIGH HOLSTERS & SILVER-SOLED COMBAT BOOTS ──
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.135, 0.74, 0);
    // Upper thigh & knee & calf
    part(leg, new THREE.CylinderGeometry(0.098, 0.082, 0.36, 12), blackCloth, [0, -0.18, 0], null, null, 0.010);
    part(leg, new THREE.SphereGeometry(0.078, 10, 8), pantSteel, [0, -0.36, 0.015], null, null, 0.006);
    part(leg, new THREE.CylinderGeometry(0.078, 0.068, 0.30, 12), blackCloth, [0, -0.51, 0], null, null, 0.010);
    // Glossy metallic dark-grey diagonal inner-thigh & outer-shin panels
    part(leg, new THREE.BoxGeometry(0.09, 0.22, 0.12), pantSteel, [s * -0.04, -0.22, 0.03], [0, 0, s * -0.22], null, 0.004);
    part(leg, new THREE.BoxGeometry(0.095, 0.18, 0.11), pantSteel, [s * 0.03, -0.50, 0.02], [0, 0, s * 0.12], null, 0.004);
    // Right thigh tactical holster pouches & leg strap
    if (s === 1) {
      part(leg, new THREE.CylinderGeometry(0.098, 0.094, 0.035, 12), blackCloth, [0, -0.19, 0], null, null, 0);
      part(leg, new THREE.BoxGeometry(0.065, 0.15, 0.095), blackCloth, [0.105, -0.20, 0.01], null, null, 0.008);
      part(leg, new THREE.BoxGeometry(0.068, 0.022, 0.098), silverPlate, [0.105, -0.15, 0.01], null, null, 0);
    }
    // Chunky combat boot with sculpted white-silver sole & heel bumper
    part(leg, new THREE.BoxGeometry(0.145, 0.15, 0.23), blackCloth, [0, -0.65, 0.025], null, null, 0.010);
    part(leg, new THREE.BoxGeometry(0.152, 0.035, 0.16), pantSteel, [0, -0.61, 0.04], null, null, 0);
    part(leg, new THREE.BoxGeometry(0.158, 0.048, 0.255), silverBright, [0, -0.715, 0.03], null, null, 0.004);
    part(leg, new THREE.BoxGeometry(0.13, 0.09, 0.035), silverPlate, [0, -0.66, -0.095], null, null, 0);
    g.add(leg);
  }

  // ── 2. TORSO: SLATE-BLUE TACTICAL VEST, ASYMMETRIC SILVER PLATES, EYE TALISMAN & SPLIT COATTAILS ──
  part(g, new THREE.BoxGeometry(0.41, 0.48, 0.23), navyVest, [0, 1.03, 0], null, null, 0.014);
  part(g, new THREE.BoxGeometry(0.24, 0.44, 0.236), blackCloth, [0, 1.06, 0.004], null, null, 0);
  // Asymmetric metallic silver chest panels (matching front reference!)
  part(g, new THREE.BoxGeometry(0.115, 0.38, 0.248), silverPlate, [-0.135, 1.04, 0.008], [0, 0, 0.08], null, 0.006);
  part(g, new THREE.BoxGeometry(0.105, 0.36, 0.248), silverPlate, [0.125, 1.03, 0.008], [0, 0, -0.10], null, 0.006);
  // Geometric silver chevron straps across back (matching back turnaround!)
  part(g, new THREE.BoxGeometry(0.32, 0.065, 0.03), silverPlate, [0, 1.12, -0.125], [0, 0, 0.34], null, 0.004);
  part(g, new THREE.BoxGeometry(0.34, 0.065, 0.03), silverPlate, [0, 1.03, -0.125], [0, 0, -0.32], null, 0.004);
  // Split pointed navy coattails at front & back hem
  for (const s of [-1, 1]) {
    part(g, new THREE.ConeGeometry(0.095, 0.16, 4), navyVest, [s * 0.11, 0.74, 0.09], [Math.PI, Math.PI / 4, 0], null, 0.006);
    part(g, new THREE.ConeGeometry(0.10, 0.17, 4), navyDark, [s * 0.10, 0.73, -0.09], [Math.PI, Math.PI / 4, 0], null, 0.006);
  }
  // Central diamond all-seeing eye pendant on magenta strap
  part(g, new THREE.BoxGeometry(0.032, 0.09, 0.02), magentaAccent, [0, 1.15, 0.125], null, null, 0);
  part(g, new THREE.OctahedronGeometry(0.068, 0), silverBright, [0, 1.08, 0.14], [0, 0, Math.PI / 4], [1.1, 0.72, 0.36], 0.005);
  part(g, new THREE.SphereGeometry(0.028, 10, 8), eyeBlue, [0, 1.08, 0.162], null, null, 0);
  part(g, new THREE.SphereGeometry(0.014, 8, 6), hairBlack, [0, 1.08, 0.178], null, null, 0);

  // Asymmetric diagonal silver utility belt + cartridge loops + purple left hip pouch with eye clasp
  part(g, new THREE.BoxGeometry(0.47, 0.072, 0.275), blackCloth, [0, 0.80, 0], [0, 0, -0.14], null, 0.008);
  part(g, new THREE.BoxGeometry(0.475, 0.036, 0.282), silverPlate, [0, 0.81, 0], [0, 0, -0.14], null, 0.004);
  part(g, new THREE.BoxGeometry(0.095, 0.082, 0.045), silverBright, [0.02, 0.80, 0.145], [0, 0, -0.14], null, 0.005);
  for (let ci = 0; ci < 4; ci++) {
    part(g, new THREE.CylinderGeometry(0.011, 0.011, 0.055, 6), silverBright, [0.10 + ci * 0.028, 0.835 - ci * 0.004, 0.138], null, null, 0);
  }
  // Purple hip pouch on left hip
  part(g, new THREE.BoxGeometry(0.11, 0.16, 0.13), purplePouch, [-0.255, 0.76, -0.02], [0, 0, 0.16], null, 0.008);
  part(g, new THREE.OctahedronGeometry(0.032, 0), eyeBlue, [-0.24, 0.80, 0.05], [0, 0, Math.PI / 4], [1, 0.7, 0.4], 0);

  // ── 3. DOUBLE-LAYERED FLARED PURPLE/SILVER COLLAR ──
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.18, 0.19, 0.21), purpleCollar, [s * 0.20, 1.30, -0.02], [0, 0, s * -0.42], null, 0.008);
    part(g, new THREE.BoxGeometry(0.19, 0.022, 0.22), silverBright, [s * 0.23, 1.38, -0.02], [0, 0, s * -0.42], null, 0);
    part(g, new THREE.BoxGeometry(0.14, 0.15, 0.18), navyVest, [s * 0.235, 1.28, -0.02], [0, 0, s * -0.52], null, 0.006);
  }
  part(g, new THREE.BoxGeometry(0.38, 0.20, 0.075), purpleCollar, [0, 1.32, -0.14], [-0.24, 0, 0], null, 0.008);
  part(g, new THREE.BoxGeometry(0.39, 0.022, 0.082), silverBright, [0, 1.41, -0.16], [-0.24, 0, 0], null, 0);

  // ── 4. NECK, SCULPTED HEAD (STANDARDIZED ~0.20 M RADIUS), FACE DETAILS & OMBRE HAIR ──
  part(g, new THREE.CylinderGeometry(0.064, 0.074, 0.14, 10), skinShade, [0, 1.30, 0], null, null, 0);
  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  head.scale.setScalar(1.24);
  part(head, new THREE.SphereGeometry(0.162, 16, 14), skin, [0, 0.01, 0], null, [0.90, 1.05, 0.94], 0.012);
  // Subtle chin contour & nose
  part(head, new THREE.SphereGeometry(0.072, 10, 8), skin, [0, -0.115, 0.055], null, [0.85, 0.85, 0.9], 0);
  part(head, new THREE.ConeGeometry(0.024, 0.055, 6), skinShade, [0, -0.01, 0.152], [Math.PI / 2, 0, 0], null, 0);
  // Smokey dark eyeliner + heterochromia eyes (left ice-blue, right amber!) + angled brows
  for (const s of [-1, 1]) {
    part(head, new THREE.BoxGeometry(0.062, 0.028, 0.02), hairBlack, [s * 0.056, 0.025, 0.142], [0, 0, s * 0.08], null, 0);
    part(head, new THREE.SphereGeometry(0.016, 8, 6), s < 0 ? eyeBlue : eyeAmber, [s * 0.055, 0.024, 0.150], null, null, 0);
    part(head, new THREE.BoxGeometry(0.066, 0.016, 0.02), hairBlack, [s * 0.058, 0.056, 0.142], [0, 0, s * -0.14], null, 0);
  }
  // Signature dark horizontal nose-bridge scar + dark plum lipstick + snakebite & septum silver piercings!
  part(head, new THREE.BoxGeometry(0.165, 0.020, 0.02), purplePouch, [0, -0.012, 0.148], null, null, 0);
  part(head, new THREE.BoxGeometry(0.068, 0.024, 0.02), purplePouch, [0, -0.076, 0.142], null, null, 0);
  part(head, new THREE.TorusGeometry(0.011, 0.003, 6, 10), silverBright, [0, -0.044, 0.155], null, null, 0);
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.007, 6, 6), silverBright, [s * 0.032, -0.095, 0.144], null, null, 0);
  }
  // Right ear with 3 black ear-cuff rings!
  part(head, new THREE.SphereGeometry(0.028, 8, 6), skinShade, [0.142, -0.01, -0.01], null, [0.5, 1.2, 0.8], 0);
  for (let ei = 0; ei < 3; ei++) {
    part(head, new THREE.TorusGeometry(0.014, 0.004, 6, 10), hairBlack, [0.152, -0.028 + ei * 0.016, -0.006], [0, Math.PI / 2, 0], null, 0);
  }
  // Asymmetric black-to-white ombre hair (dark crown + swept bangs + white ombre tips!)
  part(head, new THREE.SphereGeometry(0.172, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairBlack, [0, 0.032, -0.012], null, null, 0.010);
  part(head, new THREE.BoxGeometry(0.12, 0.09, 0.18), hairBlack, [-0.06, 0.155, 0.02], [0.18, 0, 0.25], null, 0.008);
  // Sweeping side locks (black -> grey mid -> bright white tips)
  for (const s of [-1, 1]) {
    const wScale = s < 0 ? 1.15 : 0.85;
    part(head, new THREE.BoxGeometry(0.075 * wScale, 0.15, 0.11), hairBlack, [s * 0.145, 0.01, 0.01], [0, 0, s * -0.14], null, 0.008);
    part(head, new THREE.BoxGeometry(0.072 * wScale, 0.09, 0.10), hairMid, [s * 0.158, -0.09, 0.02], [0, 0, s * -0.20], null, 0.006);
    part(head, new THREE.ConeGeometry(0.052 * wScale, 0.15, 5), hairWhite, [s * 0.168, -0.18, 0.035], [Math.PI, 0, s * -0.24], null, 0.006);
  }
  // Back hair cascade (black top -> white ombre tips)
  part(head, new THREE.BoxGeometry(0.24, 0.15, 0.09), hairBlack, [0, -0.01, -0.14], [0.12, 0, 0], null, 0.008);
  part(head, new THREE.BoxGeometry(0.22, 0.12, 0.08), hairWhite, [0, -0.13, -0.15], [0.22, 0, 0], null, 0.006);
  g.add(head);

  // ── 5. CONTINUOUS TORN BLACK SLEEVES, ELBOW JOINTS, FINGERLESS GLOVES & BULLDOG ──
  for (const s of [-1, 1]) {
    const sh = [s * 0.24, 1.19, 0.00];
    const el = [s * 0.30, 0.99, 0.06];
    const wr = [s * 0.23, 0.89, 0.23];
    part(g, new THREE.SphereGeometry(0.064, 10, 8), blackCloth, sh, null, null, 0.006);
    limb(g, sh, el, 0.055, blackCloth);
    part(g, new THREE.SphereGeometry(0.054, 10, 8), skin, el, null, null, 0.004);
    limb(g, el, wr, 0.048, blackCloth);
    // Fingerless laced glove + hand
    part(g, new THREE.BoxGeometry(0.068, 0.062, 0.085), blackCloth, [wr[0], wr[1], wr[2] + 0.02], null, null, 0.006);
    part(g, new THREE.SphereGeometry(0.040, 8, 6), skin, [wr[0], wr[1], wr[2] + 0.065], null, null, 0.004);
  }
  const bulldog = buildBulldog();
  bulldog.position.set(0.22, 0.90, 0.40);
  bulldog.scale.setScalar(0.92);
  g.add(bulldog);

  g.userData.flames = [];
  return g;
}

// Fortune Teller ("Гадалка"): high-detail mystic tarot reader matching reference —
// oversized cobalt-blue wrapped turban with layered diagonal cloth folds, silver 3-point crown medallion
// with glowing hot-pink forehead gem, dark eye slit with single glowing white eye & vertical pupil,
// segmented hot-pink ribbed neck collar + sculpted silver crown clasp on chest, magenta back ponytail,
// cobalt bodysuit with dark-navy chest panel, light periwinkle ribbed upper sleeves, flared silver cuffs
// with hot-pink triangle gems, warm chestnut-tan gloves, periwinkle knee pads, white/blue/pink high-top
// sneakers, 3 shimmering tarot cards in hand + 3 floating pale-pink cards above!
function buildFortuneHero() {
  const g = new THREE.Group();
  g.name = 'FortuneHero';
  const cobalt = toon(0x2847e0);
  const cobaltMid = toon(0x223bc4);
  const cobaltDeep = toon(0x16247a);
  const periwinkle = toon(0x9fb6f8);
  const cuffSilver = toon(0xc2d0f2);
  const hotPink = toon(0xff1e8e, 0.30);
  const palePink = toon(0xfbcfe8, 0.25);
  const silver = toon(0xb8c4da);
  const silverDark = toon(0x7d8aa6);
  const tanGlove = toon(0xb85d19);
  const darkVoid = toon(0x090814);
  const whiteGlow = toon(0xffffff, 0.85);

  // ── 1. PELVIS, CLEANLY ATTACHED LEGS, PERIWINKLE KNEE PADS & WHITE/BLUE/PINK SNEAKERS ──
  part(g, new THREE.BoxGeometry(0.38, 0.13, 0.24), cobaltDeep, [0, 0.72, 0], null, null, 0.008);
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.115, 0.71, 0);
    // Smooth hip joint & straight athletic cobalt thighs tucked cleanly under torso!
    part(leg, new THREE.SphereGeometry(0.094, 10, 8), cobalt, [0, -0.02, 0], null, null, 0.006);
    part(leg, new THREE.CylinderGeometry(0.094, 0.082, 0.34, 14), cobalt, [0, -0.18, 0.01], [0.06, 0, 0], null, 0.010);
    // Rounded light-periwinkle knee pad
    part(leg, new THREE.SphereGeometry(0.084, 12, 10), periwinkle, [0, -0.34, 0.055], null, [1.02, 0.95, 0.58], 0.006);
    // Lower calf
    part(leg, new THREE.CylinderGeometry(0.080, 0.068, 0.25, 12), cobaltDeep, [0, -0.49, 0.0], null, null, 0.008);
    // White-blue-pink high-top sneakers with hot-pink ankle collar & pink sole!
    part(leg, new THREE.BoxGeometry(0.145, 0.095, 0.23), whiteGlow, [0, -0.635, 0.035], null, null, 0.008);
    part(leg, new THREE.BoxGeometry(0.130, 0.052, 0.14), cobalt, [0, -0.612, 0.055], null, null, 0.004);
    part(leg, new THREE.BoxGeometry(0.152, 0.028, 0.24), hotPink, [0, -0.690, 0.035], null, null, 0);
    part(leg, new THREE.TorusGeometry(0.064, 0.022, 8, 14), hotPink, [0, -0.582, 0.012], [Math.PI / 2, 0, 0], null, 0.005);
    g.add(leg);
  }

  // ── 2. TORSO: COBALT BODYSUIT, DARK NAVY CHEST PANEL, RIBBED HOT-PINK COLLAR & SILVER CLASP ──
  part(g, new THREE.BoxGeometry(0.41, 0.44, 0.25), cobalt, [0, 0.96, 0], null, null, 0.014);
  part(g, new THREE.BoxGeometry(0.21, 0.34, 0.03), cobaltDeep, [0, 0.97, 0.125], null, null, 0.004);
  part(g, new THREE.BoxGeometry(0.024, 0.36, 0.035), periwinkle, [0, 0.97, 0.132], null, null, 0);
  part(g, new THREE.BoxGeometry(0.43, 0.072, 0.265), cobaltDeep, [0, 0.76, 0], null, null, 0.008);

  // Wrapped cobalt turban head (standardized ~0.205 m radius matching all other heroes!)
  const head = new THREE.Group();
  head.position.set(0, 1.40, 0);
  head.scale.setScalar(0.72);
  // Main domed cobalt turban crown + layered diagonal cloth wraps
  part(head, new THREE.SphereGeometry(0.285, 20, 16), cobalt, [0, 0.05, 0], null, [1.05, 1.02, 1.04], 0.016);
  part(head, new THREE.TorusGeometry(0.268, 0.062, 10, 24), cobaltMid, [0, 0.13, 0.01], [Math.PI / 2 - 0.16, 0.10, 0], null, 0.010);
  part(head, new THREE.TorusGeometry(0.262, 0.058, 10, 24), cobalt, [0, -0.05, 0.02], [Math.PI / 2 + 0.22, -0.08, 0], null, 0.010);
  part(head, new THREE.SphereGeometry(0.255, 16, 12), cobaltDeep, [0, -0.14, 0.01], null, [1.08, 0.62, 1.02], 0.012);
  // Dark shadow eye slit + single big glowing white eye with crisp vertical slit pupil!
  part(head, new THREE.BoxGeometry(0.25, 0.105, 0.085), darkVoid, [0.01, 0.015, 0.242], [0, 0, 0.08], null, 0);
  part(head, new THREE.SphereGeometry(0.062, 14, 12), whiteGlow, [0.025, 0.018, 0.275], null, [1.28, 0.88, 0.42], 0);
  part(head, new THREE.BoxGeometry(0.018, 0.064, 0.022), darkVoid, [0.005, 0.018, 0.298], null, null, 0);
  // Silver 3-point crown medallion on forehead with glowing hot-pink oval gem!
  const fMed = new THREE.Group();
  fMed.position.set(-0.045, 0.145, 0.252);
  fMed.rotation.set(-0.26, -0.14, 0.05);
  part(fMed, new THREE.CylinderGeometry(0.086, 0.086, 0.036, 14), silver, [0, 0, 0], [Math.PI / 2, 0, 0], null, 0.008);
  for (const ang of [-0.55, 0, 0.55]) {
    part(fMed, new THREE.ConeGeometry(0.030, 0.058, 4), silver, [Math.sin(ang) * 0.072, Math.cos(ang) * 0.072, 0], [0, 0, -ang], null, 0.004);
  }
  part(fMed, new THREE.SphereGeometry(0.054, 14, 10), hotPink, [0, 0, 0.020], null, [0.95, 1.08, 0.52], 0);
  head.add(fMed);
  // Chunky segmented hot-pink ribbed neck collar ring + hanging sculpted silver crown clasp!
  part(head, new THREE.TorusGeometry(0.252, 0.042, 10, 24), hotPink, [0, -0.135, 0.025], [Math.PI / 2 + 0.14, 0, 0], null, 0.008);
  for (let ri = 0; ri < 10; ri++) {
    const a = (ri / 10) * Math.PI * 2;
    part(head, new THREE.BoxGeometry(0.022, 0.095, 0.022), cobaltDeep, [Math.cos(a) * 0.255, -0.135 + Math.sin(a) * -0.032, 0.025 + Math.sin(a) * 0.255], [0, -a, 0], null, 0);
  }
  // Sculpted silver lantern/crown clasp hanging in front of neck ring
  part(head, new THREE.BoxGeometry(0.115, 0.135, 0.068), silver, [0.02, -0.225, 0.235], [-0.15, 0, -0.08], null, 0.008);
  part(head, new THREE.OctahedronGeometry(0.058, 0), silverDark, [0.02, -0.285, 0.245], null, [1.1, 0.9, 0.7], 0.006);
  // Bright magenta ponytail peeking behind upper-right of turban
  part(head, new THREE.SphereGeometry(0.12, 12, 10), hotPink, [0.16, 0.14, -0.22], [0.2, 0, -0.35], [0.75, 1.35, 0.85], 0.010);
  g.add(head);

  // ── 3. CONTINUOUS ARTICULATED ARMS (RIBBED PERIWINKLE SLEEVES + FLARED CUFFS + TAN GLOVES) & CARDS! ──
  for (const s of [-1, 1]) {
    const sh = [s * 0.26, 1.11, 0.02];
    const el = [s * 0.35, 0.94, 0.12];
    const wr = [s * 0.25, 0.93, 0.30];
    part(g, new THREE.SphereGeometry(0.076, 10, 8), periwinkle, sh, null, null, 0.006);
    limb(g, sh, el, 0.064, periwinkle);
    // Segmented sleeve rib lines
    part(g, new THREE.TorusGeometry(0.066, 0.009, 6, 12), cobaltDeep, [s * 0.305, 1.025, 0.07], [0.7, 0, s * -0.45], null, 0);
    part(g, new THREE.SphereGeometry(0.066, 10, 8), periwinkle, el, null, null, 0.006);
    limb(g, el, wr, 0.058, periwinkle);
    // Flared silver-periwinkle gauntlet cuff with bright hot-pink triangle gem!
    part(g, new THREE.CylinderGeometry(0.084, 0.064, 0.095, 12), cuffSilver, [wr[0], wr[1], wr[2] - 0.025], [Math.PI / 2, 0, 0], null, 0.008);
    part(g, new THREE.ConeGeometry(0.044, 0.072, 3), hotPink, [wr[0] + s * 0.052, wr[1] + 0.032, wr[2] - 0.02], [0, 0, s * -0.55], null, 0);
    // Expressive chestnut-tan gloved palm + upturned fingers
    part(g, new THREE.SphereGeometry(0.056, 10, 8), tanGlove, [wr[0], wr[1], wr[2] + 0.045], null, [1.0, 0.85, 1.15], 0.006);
    part(g, new THREE.BoxGeometry(0.068, 0.075, 0.032), tanGlove, [wr[0], wr[1] + 0.045, wr[2] + 0.085], [-0.35, 0, 0], null, 0.005);
  }
  // 3 shimmering violet-to-pink tarot cards in right hand (NO gun, NO extra white cards above!)
  const deck = buildCardDeck(true);
  deck.position.set(0.24, 1.02, 0.42);
  deck.scale.setScalar(1.32);
  g.add(deck);

  g.userData.flames = [];
  return g;
}

// Brock ("БРОК" / Rocketeer): Dark-brown skin, swept dark-blue hair with sideburns & black sunglasses on hair,
// crisp white t-shirt, open royal-blue sleeveless vest with collar, dark navy jeans, black/white sneakers,
// and iconic 4-barrel silver-grey shoulder rocket launcher with 4 crimson warheads!
function buildBrockHero() {
  const g = new THREE.Group();
  const skin = toon(0x8a5233);
  const skinDark = toon(0x6b3c22);
  const hairBlue = toon(0x1f3a6d);
  const hairDeep = toon(0x13264a);
  const vestBlue = toon(0x3a48d6);
  const vestShade = toon(0x2832a8);
  const teeWhite = toon(0xf2f6fc);
  const jeansDark = toon(0x27314a);
  const shoeBlack = toon(0x181f2e);
  const glassesDark = toon(0x111722);
  const glassesGloss = toon(0x2d3b54, 0.15);
  const silver = toon(0xcbd5e1);
  const eyeWhite = toon(0xffffff, 0.15);
  const darkVoid = toon(0x0c0f17);

  // ── 1. LEGS: DARK NAVY JEANS + BLACK/WHITE HIGH-TOP SNEAKERS ──
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.125, 0.72, 0);
    part(leg, new THREE.CylinderGeometry(0.095, 0.082, 0.30, 12), jeansDark, [0, -0.15, 0], null, null, 0.008);
    part(leg, new THREE.CylinderGeometry(0.080, 0.068, 0.28, 12), jeansDark, [0, -0.44, 0], null, null, 0.008);
    part(leg, new THREE.BoxGeometry(0.148, 0.098, 0.24), shoeBlack, [0, -0.625, 0.032], null, null, 0.008);
    part(leg, new THREE.BoxGeometry(0.152, 0.028, 0.248), teeWhite, [0, -0.684, 0.032], null, null, 0);
    part(leg, new THREE.BoxGeometry(0.132, 0.048, 0.078), teeWhite, [0, -0.642, 0.128], null, null, 0.004);
    part(leg, new THREE.BoxGeometry(0.075, 0.048, 0.035), teeWhite, [0, -0.588, 0.088], [-0.25, 0, 0], null, 0);
    g.add(leg);
  }

  // ── 2. TORSO: CRISP WHITE T-SHIRT + OPEN ROYAL-BLUE SLEEVELESS VEST WITH COLLAR ──
  part(g, new THREE.BoxGeometry(0.39, 0.44, 0.24), teeWhite, [0, 0.96, 0], null, null, 0.012);
  part(g, new THREE.BoxGeometry(0.41, 0.072, 0.255), jeansDark, [0, 0.75, 0], null, null, 0.006);
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.125, 0.42, 0.258), vestBlue, [s * 0.155, 0.97, -0.004], null, null, 0.010);
    part(g, new THREE.BoxGeometry(0.028, 0.36, 0.032), vestShade, [s * 0.092, 0.98, 0.124], [0, 0, s * 0.08], null, 0);
  }
  part(g, new THREE.BoxGeometry(0.39, 0.42, 0.075), vestBlue, [0, 0.97, -0.105], null, null, 0.008);
  part(g, new THREE.TorusGeometry(0.145, 0.036, 8, 18, Math.PI * 1.35), vestBlue, [0, 1.18, -0.01], [Math.PI / 2, 0, Math.PI * 0.82], null, 0.008);
  for (const s of [-1, 1]) {
    part(g, new THREE.CylinderGeometry(0.086, 0.082, 0.14, 10), teeWhite, [s * 0.245, 1.10, 0.01], [0, 0, s * 0.42], null, 0.008);
  }

  // ── 3. HEAD (STANDARDIZED 0.72x SCALE MATCHING ALL OTHER HEROES!) ──
  const head = new THREE.Group();
  head.position.set(0, 1.40, 0);
  head.scale.setScalar(0.72);
  part(head, new THREE.CylinderGeometry(0.095, 0.108, 0.14, 10), skinDark, [0, -0.20, 0], null, null, 0.005);
  part(head, new THREE.SphereGeometry(0.265, 20, 16), skin, [0, 0.01, 0], null, [0.98, 1.04, 0.98], 0.016);
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.068, 10, 8), skin, [s * 0.255, -0.01, -0.01], null, [0.65, 1.05, 0.85], 0.008);
  }
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.056, 12, 10), eyeWhite, [s * 0.088, 0.025, 0.228], null, [0.85, 1.12, 0.42], 0);
    part(head, new THREE.SphereGeometry(0.026, 10, 8), darkVoid, [s * 0.084, 0.028, 0.250], null, [0.85, 1.15, 0.45], 0);
    part(head, new THREE.BoxGeometry(0.105, 0.028, 0.028), darkVoid, [s * 0.092, 0.105, 0.242], [0, 0, s * -0.24], null, 0);
  }
  part(head, new THREE.SphereGeometry(0.028, 8, 8), skinDark, [0, -0.032, 0.255], null, [1.05, 0.85, 0.85], 0);
  part(head, new THREE.TorusGeometry(0.052, 0.010, 6, 14, Math.PI * 0.72), skinDark, [0.005, -0.095, 0.242], [0, 0, Math.PI * 1.12], null, 0);

  // Swept dark-blue hair crown + sideburns + black sunglasses resting up on hair!
  part(head, new THREE.SphereGeometry(0.278, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairBlue, [0, 0.055, -0.015], [-0.14, 0, 0], [1.04, 1.08, 1.06], 0.014);
  part(head, new THREE.BoxGeometry(0.36, 0.14, 0.28), hairBlue, [0, 0.21, -0.01], [-0.12, 0, 0], null, 0.010);
  part(head, new THREE.BoxGeometry(0.38, 0.24, 0.16), hairDeep, [0, 0.03, -0.175], null, null, 0.010);
  for (const s of [-1, 1]) {
    part(head, new THREE.BoxGeometry(0.068, 0.21, 0.125), hairBlue, [s * 0.235, -0.02, 0.065], [0, 0, s * -0.12], null, 0.008);
  }
  const shades = new THREE.Group();
  shades.position.set(0, 0.265, 0.105);
  shades.rotation.set(-0.62, 0, 0);
  for (const s of [-1, 1]) {
    part(shades, new THREE.BoxGeometry(0.145, 0.088, 0.034), glassesDark, [s * 0.095, 0, 0], [0, s * -0.14, 0], null, 0.005);
    part(shades, new THREE.BoxGeometry(0.118, 0.064, 0.016), glassesGloss, [s * 0.095, 0, 0.016], [0, s * -0.14, 0], null, 0);
    part(shades, new THREE.BoxGeometry(0.024, 0.036, 0.24), glassesDark, [s * 0.175, 0.005, -0.11], null, null, 0);
    part(shades, new THREE.SphereGeometry(0.012, 6, 6), silver, [s * 0.186, 0.008, -0.02], null, null, 0);
  }
  part(shades, new THREE.BoxGeometry(0.058, 0.024, 0.026), glassesDark, [0, 0.016, 0.005], null, null, 0);
  head.add(shades);
  g.add(head);

  // ── 4. CONTINUOUS ARMS + 4-BARREL SHOULDER ROCKET LAUNCHER! ──
  const lSh = [0.27, 1.07, 0.02];
  const lEl = [0.36, 0.92, 0.10];
  const lHa = [0.32, 0.99, 0.28];
  part(g, new THREE.SphereGeometry(0.066, 10, 8), skin, lSh, null, null, 0.006);
  limb(g, lSh, lEl, 0.056, skin);
  part(g, new THREE.SphereGeometry(0.058, 10, 8), skin, lEl, null, null, 0.005);
  limb(g, lEl, lHa, 0.052, skin);
  part(g, new THREE.SphereGeometry(0.058, 10, 8), skin, lHa, null, null, 0.006);

  const rSh = [-0.27, 1.07, 0.02];
  const rEl = [-0.37, 0.90, 0.08];
  const rHa = [-0.34, 0.78, 0.22];
  part(g, new THREE.SphereGeometry(0.066, 10, 8), skin, rSh, null, null, 0.006);
  limb(g, rSh, rEl, 0.056, skin);
  part(g, new THREE.SphereGeometry(0.058, 10, 8), skin, rEl, null, null, 0.005);
  limb(g, rEl, rHa, 0.052, skin);
  part(g, new THREE.SphereGeometry(0.056, 10, 8), skin, rHa, null, null, 0.006);

  const launcher = buildRocketLauncher(true);
  launcher.position.set(0.32, 1.24, 0.14);
  launcher.scale.setScalar(1.38);
  g.add(launcher);

  g.userData.flames = [];
  return g;
}

// ─────────────────────────────────────────────────────────────────────────────
// PANDA (ПАНДА) — Nita-inspired Panda Shaman (left of reference image):
// Cream-and-black panda bear hood with X-button eyes, forehead stitches, round black ears,
// protruding snout + fangs, black bear paws draped over shoulders, glowing white fierce eyes,
// red tribal tunic with golden trim & golden paw-print pendant, maroon leggings, bare feet,
// arms extended forward ready to launch blue spirit spheres!
// ─────────────────────────────────────────────────────────────────────────────
function buildPandaHero() {
  const g = new THREE.Group();
  g.name = 'HeroPanda';

  const cream = toon(0xf4efe2);
  const creamShade = toon(0xe6decd);
  const blackFur = toon(0x1d2028);
  const darkClaw = toon(0x2c2438);
  const redTunic = toon(0xe62424);
  const redDark = toon(0xb5181c);
  const gold = toon(0xfac828, 0.22, 0xffb800);
  const maroon = toon(0x6e1f2d);
  const skin = toon(0xd99462);
  const skinShadow = toon(0x522e1f);
  const wrapBeige = toon(0xecd6ad);
  const eyeWhite = toon(0xffffff, 0.85, 0xffffff);
  const mouthDark = toon(0x161218);

  // ── 1. STANCE: BARE FEET + MAROON LEGGINGS (athletic wide fighting stance) ──
  for (const s of [-1, 1]) {
    const hip = [s * 0.145, 0.56, 0.01];
    const knee = [s * 0.21, 0.31, 0.06];
    const ankle = [s * 0.23, 0.08, 0.02];
    limb(g, hip, knee, 0.088, maroon);
    part(g, new THREE.SphereGeometry(0.086, 10, 8), maroon, knee, null, null, 0.012);
    limb(g, knee, ankle, 0.072, maroon);
    // Bare ankle & foot
    part(g, new THREE.CylinderGeometry(0.056, 0.052, 0.07, 10), skin, [s * 0.23, 0.075, 0.025], null, null, 0.008);
    part(g, new THREE.BoxGeometry(0.115, 0.062, 0.19), skin, [s * 0.23, 0.032, 0.075], [0, s * 0.14, 0], null, 0.012);
    // Little toes accent
    part(g, new THREE.SphereGeometry(0.048, 8, 8), skin, [s * 0.235, 0.03, 0.155], null, [1.15, 0.65, 0.72], 0.006);
  }
  part(g, new THREE.SphereGeometry(0.19, 12, 10), maroon, [0, 0.57, 0], null, [1.15, 0.68, 0.95], 0.014);

  // ── 2. RED TRIBAL TUNIC WITH GOLDEN V-HEM + GOLDEN PAW PENDANT ──
  part(g, new THREE.CylinderGeometry(0.20, 0.25, 0.44, 14), redTunic, [0, 0.80, 0], null, [1.08, 1.0, 0.90], 0.018);
  // Pointed front tribal tunic flap with golden trim (exact V-flap from reference!)
  part(g, new THREE.ConeGeometry(0.22, 0.28, 4), redTunic, [0, 0.56, 0.13], [Math.PI, Math.PI / 4, 0], [1.12, 1.0, 0.36], 0.012);
  part(g, new THREE.ConeGeometry(0.238, 0.30, 4), gold, [0, 0.545, 0.12], [Math.PI, Math.PI / 4, 0], [1.15, 1.0, 0.24], 0.008);
  // Back tunic flap
  part(g, new THREE.ConeGeometry(0.20, 0.24, 4), redDark, [0, 0.57, -0.11], [Math.PI, Math.PI / 4, 0], [1.08, 1.0, 0.32], 0.01);
  // Gold waist band trim
  part(g, new THREE.TorusGeometry(0.215, 0.022, 8, 18), gold, [0, 0.72, 0], [Math.PI / 2, 0, 0], [1.08, 0.9, 1], 0.006);
  // Bare neck & upper chest
  part(g, new THREE.CylinderGeometry(0.085, 0.105, 0.14, 10), skin, [0, 1.04, 0.01], null, null, 0.008);

  // Golden paw-print pendant necklace on chest
  const pendant = new THREE.Group();
  pendant.position.set(0, 0.92, 0.215);
  part(pendant, new THREE.TorusGeometry(0.115, 0.014, 6, 16, Math.PI), gold, [0, 0.09, -0.04], [Math.PI * 0.82, 0, 0], null, 0.004);
  part(pendant, new THREE.SphereGeometry(0.068, 12, 10), gold, [0, -0.01, 0], null, [1.08, 0.96, 0.52], 0.01);
  for (const [tx, ty] of [[-0.052, 0.052], [0, 0.072], [0.052, 0.052]]) {
    part(pendant, new THREE.SphereGeometry(0.028, 8, 8), gold, [tx, ty, 0.012], null, [1, 1.1, 0.65], 0.006);
  }
  g.add(pendant);

  // Black panda paws draped over both shoulders (iconic reference detail!)
  for (const s of [-1, 1]) {
    const paw = new THREE.Group();
    paw.position.set(s * 0.21, 0.99, 0.12);
    paw.rotation.set(0.32, s * -0.18, s * 0.22);
    part(paw, new THREE.SphereGeometry(0.095, 10, 8), blackFur, [0, 0.04, -0.04], null, [1.0, 1.15, 1.1], 0.014);
    part(paw, new THREE.SphereGeometry(0.082, 10, 8), blackFur, [0, -0.045, 0.02], null, [1.08, 0.86, 0.9], 0.012);
    for (const cx of [-0.036, 0, 0.036]) {
      part(paw, new THREE.ConeGeometry(0.016, 0.048, 6), darkClaw, [cx, -0.095, 0.05], [Math.PI * 0.85, 0, 0], null, 0.004);
    }
    g.add(paw);
  }

  // ── 3. ARMS EXTENDED FORWARD (SPIRIT-SPHERE CASTING POSE!) ──
  const lSh = [0.24, 0.95, 0.02];
  const lEl = [0.36, 0.87, 0.14];
  const lHa = [0.32, 0.92, 0.34];
  part(g, new THREE.SphereGeometry(0.064, 10, 8), skin, lSh, null, null, 0.008);
  limb(g, lSh, lEl, 0.054, skin);
  part(g, new THREE.SphereGeometry(0.056, 10, 8), skin, lEl, null, null, 0.006);
  limb(g, lEl, lHa, 0.05, skin);
  // Beige wrist bandage on left wrist (from reference)
  part(g, new THREE.CylinderGeometry(0.056, 0.054, 0.058, 10), wrapBeige, [0.335, 0.90, 0.265], [1.25, 0, 0.2], null, 0.006);
  // Open left hand + fingers
  part(g, new THREE.SphereGeometry(0.062, 10, 8), skin, lHa, null, [1.1, 0.85, 1.0], 0.008);
  for (const fOff of [[-0.036, 0.015, 0.05], [-0.012, 0.022, 0.062], [0.014, 0.02, 0.06], [0.038, 0.008, 0.046]]) {
    part(g, new THREE.CapsuleGeometry(0.014, 0.035, 4, 6), skin, [lHa[0] + fOff[0], lHa[1] + fOff[1], lHa[2] + fOff[2]], [1.3, 0, 0], null, 0.003);
  }

  const rSh = [-0.24, 0.95, 0.02];
  const rEl = [-0.36, 0.87, 0.14];
  const rHa = [-0.32, 0.92, 0.34];
  part(g, new THREE.SphereGeometry(0.064, 10, 8), skin, rSh, null, null, 0.008);
  limb(g, rSh, rEl, 0.054, skin);
  part(g, new THREE.SphereGeometry(0.056, 10, 8), skin, rEl, null, null, 0.006);
  limb(g, rEl, rHa, 0.05, skin);
  part(g, new THREE.SphereGeometry(0.062, 10, 8), skin, rHa, null, [1.1, 0.85, 1.0], 0.008);
  for (const fOff of [[-0.038, 0.008, 0.046], [-0.014, 0.02, 0.06], [0.012, 0.022, 0.062], [0.036, 0.015, 0.05]]) {
    part(g, new THREE.CapsuleGeometry(0.014, 0.035, 4, 6), skin, [rHa[0] + fOff[0], rHa[1] + fOff[1], rHa[2] + fOff[2]], [1.3, 0, 0], null, 0.003);
  }

  // ── 4. HEAD + OVERSIZED PANDA BEAR HOOD (EXACT REFERENCE!) ──
  const head = new THREE.Group();
  head.position.set(0, 1.24, 0.02);

  // Girl's face peeking beneath the hood visor
  part(head, new THREE.SphereGeometry(0.195, 14, 12), skin, [0, -0.04, 0.03], null, [1.04, 0.95, 0.96], 0.014);
  // Dark brown shadow band across upper face
  part(head, new THREE.BoxGeometry(0.32, 0.11, 0.12), skinShadow, [0, 0.005, 0.155], null, null, 0.004);
  // Fierce glowing white eyes peeking out under the hood!
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.042, 10, 8), eyeWhite, [s * 0.075, -0.005, 0.195], [0, s * 0.18, s * -0.18], [1.22, 0.78, 0.45], 0.004);
  }
  // Confident wide grin with white teeth
  part(head, new THREE.SphereGeometry(0.062, 10, 8), mouthDark, [0, -0.115, 0.185], null, [1.25, 0.58, 0.42], 0.003);
  part(head, new THREE.BoxGeometry(0.095, 0.026, 0.035), eyeWhite, [0, -0.098, 0.205], null, null, 0.002);

  // Oversized cream-white panda hood dome
  part(head, new THREE.SphereGeometry(0.305, 18, 14), cream, [0, 0.13, -0.02], null, [1.08, 0.98, 1.06], 0.022);
  // Side hood cheeks framing the face
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.135, 12, 10), creamShade, [s * 0.22, 0.01, 0.06], null, [0.82, 1.05, 0.95], 0.014);
  }
  // Round charcoal-black panda ears on top of the hood
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.105, 12, 10), blackFur, [s * 0.255, 0.34, -0.02], [0, 0, s * -0.25], [1.0, 1.0, 0.65], 0.016);
  }
  // Two tiny horizontal black forehead stitches ("=")
  part(head, new THREE.BoxGeometry(0.062, 0.018, 0.025), blackFur, [0, 0.305, 0.255], [0.22, 0, 0], null, 0.003);
  part(head, new THREE.BoxGeometry(0.052, 0.018, 0.025), blackFur, [0, 0.265, 0.278], [0.16, 0, 0], null, 0.003);

  // Big black X-button panda eyes on left & right of hood!
  for (const s of [-1, 1]) {
    const xEye = new THREE.Group();
    xEye.position.set(s * 0.215, 0.175, 0.195);
    xEye.rotation.set(-0.08, s * 0.62, s * -0.14);
    part(xEye, new THREE.SphereGeometry(0.095, 12, 10), blackFur, [0, 0, -0.012], null, [0.95, 1.15, 0.34], 0.008);
    // Raised X cross stitches on the eye patch
    part(xEye, new THREE.BoxGeometry(0.125, 0.032, 0.032), toon(0x111319), [0, 0, 0.016], [0, 0, Math.PI / 4], null, 0.004);
    part(xEye, new THREE.BoxGeometry(0.125, 0.032, 0.032), toon(0x111319), [0, 0, 0.016], [0, 0, -Math.PI / 4], null, 0.004);
    head.add(xEye);
  }

  // Protruding panda snout visor + big black nose + 2 hood fangs!
  part(head, new THREE.SphereGeometry(0.155, 14, 12), cream, [0, 0.09, 0.25], null, [1.28, 0.78, 0.95], 0.016);
  part(head, new THREE.SphereGeometry(0.092, 12, 10), blackFur, [0, 0.145, 0.345], null, [1.22, 0.72, 0.75], 0.012);
  // Gloss highlight on black panda nose
  part(head, new THREE.SphereGeometry(0.024, 8, 6), toon(0x4a5163), [0.025, 0.17, 0.398], null, [1.3, 0.7, 0.5], 0);
  // Two cute fang teeth hanging under the snout brim
  for (const s of [-1, 1]) {
    part(head, new THREE.ConeGeometry(0.034, 0.075, 7), cream, [s * 0.115, 0.015, 0.285], [Math.PI, 0, s * 0.12], null, 0.008);
  }

  // Back of panda hood fur mantle
  part(head, new THREE.SphereGeometry(0.22, 12, 10), blackFur, [0, -0.18, -0.17], null, [1.35, 0.82, 0.72], 0.016);
  g.add(head);

  // Subtle glowing blue spirit aura orb floating between her palms in preview
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x38b6ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  orb.position.set(0, 0.94, 0.42);
  orb.raycast = () => {};
  g.add(orb);

  g.userData.flames = [];
  return g;
}

// ─────────────────────────────────────────────────────────────────────────────
// GIANT PANDA BEAR (МЕДВЕДЬ ПАНДЫ — right of reference image):
// Hulking ~2.2 m cream-and-black panda bear with dark eye patches, black nose,
// lower white fangs, black chest band, huge black arms & legs with dark claws!
// ─────────────────────────────────────────────────────────────────────────────
export function buildPandaBearMesh() {
  const g = new THREE.Group();
  g.name = 'PandaSummonBear';

  const cream = toon(0xf4efe2);
  const creamBelly = toon(0xebe4d2);
  const blackFur = toon(0x1b1e25);
  const darkClaw = toon(0x2e233a);
  const eyeGloss = toon(0x141826, 0.25, 0x38bdf8);

  // ── 1. HUGE TORSO (cream belly + thick black shoulder/chest band) ──
  const torso = new THREE.Group();
  torso.position.set(0, 1.05, 0);
  part(torso, new THREE.SphereGeometry(0.68, 18, 14), creamBelly, [0, -0.05, 0.04], null, [1.02, 1.05, 0.92], 0.028);
  // Iconic black panda chest & upper-back band
  part(torso, new THREE.CylinderGeometry(0.64, 0.72, 0.56, 18), blackFur, [0, 0.34, -0.01], null, [1.08, 1.0, 0.95], 0.028);
  part(torso, new THREE.SphereGeometry(0.65, 16, 12), blackFur, [0, 0.50, -0.05], null, [1.12, 0.72, 0.92], 0.026);
  // Cute cream-white stubby bear tail
  part(torso, new THREE.SphereGeometry(0.14, 10, 8), cream, [0, -0.34, -0.58], null, [0.95, 1.0, 0.85], 0.014);
  g.add(torso);

  // ── 2. STURDY BLACK LEGS WITH DARK CLAWS (pivoted for lumbering walk) ──
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.36, 0.58, 0.02);
    part(leg, new THREE.CylinderGeometry(0.24, 0.22, 0.52, 12), blackFur, [0, -0.24, 0], null, [1.0, 1.0, 1.06], 0.022);
    part(leg, new THREE.BoxGeometry(0.36, 0.16, 0.48), blackFur, [0, -0.50, 0.08], null, null, 0.02);
    for (const cx of [-0.11, 0, 0.11]) {
      part(leg, new THREE.ConeGeometry(0.042, 0.12, 6), darkClaw, [cx, -0.53, 0.33], [Math.PI * 0.45, 0, 0], null, 0.008);
    }
    g.add(leg);
    legs.push(leg);
  }

  // ── 3. MASSIVE MUSCULAR BLACK ARMS WITH CLAWS (pivoted for 1/sec paw swipe!) ──
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.76, 1.46, 0.06);
    // Broad shoulder hump
    part(arm, new THREE.SphereGeometry(0.30, 12, 10), blackFur, [0, 0.02, 0], null, [1.0, 1.08, 0.98], 0.022);
    // Thick muscular upper & lower arm
    part(arm, new THREE.CylinderGeometry(0.26, 0.29, 0.62, 12), blackFur, [s * 0.09, -0.34, 0.08], [0.22, 0, s * -0.14], null, 0.024);
    // Giant paw + 3 sharp dark claws
    const paw = new THREE.Group();
    paw.position.set(s * 0.14, -0.68, 0.18);
    part(paw, new THREE.SphereGeometry(0.26, 12, 10), blackFur, [0, 0, 0], null, [1.05, 0.82, 1.15], 0.022);
    for (const cx of [-0.10, 0, 0.10]) {
      part(paw, new THREE.ConeGeometry(0.044, 0.15, 6), darkClaw, [cx, -0.12, 0.22], [Math.PI * 0.62, 0, 0], null, 0.008);
    }
    arm.add(paw);
    g.add(arm);
    arms.push(arm);
  }

  // ── 4. BROAD CREAM PANDA HEAD (EYE PATCHES, BIG NOSE, LOWER FANGS, ROUND EARS!) ──
  const head = new THREE.Group();
  head.position.set(0, 1.88, 0.24);
  part(head, new THREE.SphereGeometry(0.46, 18, 14), cream, [0, 0.02, -0.02], null, [1.14, 0.96, 1.02], 0.026);
  // Round black panda ears
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.145, 12, 10), blackFur, [s * 0.40, 0.34, -0.06], [0, 0, s * -0.2], [1.0, 1.0, 0.68], 0.018);
  }
  // Classic angled black panda eye patches + glossy dark eyes
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.15, 12, 10), blackFur, [s * 0.21, 0.10, 0.34], [0, s * 0.34, s * -0.22], [1.18, 0.84, 0.42], 0.01);
    part(head, new THREE.SphereGeometry(0.042, 8, 8), eyeGloss, [s * 0.18, 0.11, 0.41], null, null, 0);
  }
  // Thick cream snout + big wide black nose + fierce lower fangs
  part(head, new THREE.SphereGeometry(0.24, 14, 12), cream, [0, -0.08, 0.38], null, [1.18, 0.84, 0.92], 0.018);
  part(head, new THREE.SphereGeometry(0.125, 12, 10), blackFur, [0, 0.01, 0.56], null, [1.34, 0.72, 0.74], 0.014);
  part(head, new THREE.BoxGeometry(0.26, 0.036, 0.06), blackFur, [0, -0.175, 0.50], null, null, 0.004);
  for (const s of [-1, 1]) {
    part(head, new THREE.ConeGeometry(0.036, 0.095, 7), cream, [s * 0.125, -0.145, 0.51], [0, 0, s * -0.16], null, 0.008);
  }
  g.add(head);

  g.userData = {
    torso,
    head,
    leftLeg: legs[0],
    rightLeg: legs[1],
    leftArm: arms[0],
    rightArm: arms[1],
  };
  return g;
}

export function buildSoloAgentHero(id) {
  if (id === 'bibi') return buildBibiHero();
  if (id === 'barley') return buildBarleyHero();
  if (id === 'necromancer') return buildNecromancerHero();
  if (id === 'kufer') return buildKuferHero();
  if (id === 'skye') return buildSkyeHero();
  if (id === 'dinoded') return buildDinodedHero();
  if (id === 'icemage') return buildIcemageHero();
  if (id === 'tesak') return buildTesakHero();
  if (id === 'alchemist') return buildAlchemistHero();
  if (id === 'mortis') return buildMortisHero();
  if (id === 'barrel') return buildBarrelHero();
  if (id === 'ricochet') return buildRicochetHero();
  if (id === 'fade') return buildFadeHero();
  if (id === 'fortune') return buildFortuneHero();
  if (id === 'brock') return buildBrockHero();
  if (id === 'panda') return buildPandaHero();
  if (id === '6luX4') return buildLuxHero();
  return buildMilliHero();
}
