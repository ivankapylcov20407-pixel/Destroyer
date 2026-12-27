// Necromancer combat module:
// 1. Staff bouncing fire-orbs (100 body / 200 head, exact crosshair aim, 0 spread, bounces off surfaces, 85 m base-to-base max range).
// 2. Q ability: summons 3 random undead bots in front of the player from 3 types:
//    - 'dynamite': stands scanning until seeing an enemy, sprints at them, explodes < 6 m for 150 dmg.
//    - 'shield': stays near Necromancer with back to Necromancer and impenetrable riot shield facing threats (head exposed).
//    - 'molotov': strafes & chases last-seen like regular bots, throws Barley-style Molotov cocktails.
import * as THREE from 'three';

export const STAFF_ORB_SPEED = 56;
export const STAFF_ORB_MAX_DIST = 85; // Exact base-to-base distance (blue spawn z = -42.5 to red spawn z = +42.5).
export const STAFF_ORB_DAMAGE = 100;
export const STAFF_ORB_HEAD_DAMAGE = 200;
export const TOY_ORB_DAMAGE = 70;
export const TOY_ORB_HEAD_DAMAGE = 140;
export const STAFF_ORB_RADIUS = 0.2;

export const DYNAMITE_DETONATE_RANGE = 2.0; // Explodes only when getting closer than 2 m!
export const DYNAMITE_BLAST_RADIUS = 5.5;
export const DYNAMITE_DAMAGE = 150;
export const MINION_MAX_HP = 100; // All 3 undead types have 100 HP.
export const MINION_MAX_ACTIVE = 6;
export const MINION_ATTACKER_MAX_LIFE = 18.0; // Dynamite & Molotov skeletons live at most 18 seconds
export const MOLOTOV_MINION_DPS_SCALE = 0.35; // -30% from 0.5x
export const MINION_TYPES = ['dynamite', 'shield', 'molotov'];

export const NECRO_E_COST = 9;                // E ability: Призыв нежити (9 pts)
export const NECRO_ULT_CAST_RANGE = 15.0;     // X ultimate cast distance (max 15 m)
export const NECRO_ULT_RADIUS = 10.0;         // X ultimate cursed graveyard radius (10 m)
export const NECRO_ULT_DURATION = 8.0;        // Spawns 8 sword skeletons over 8 s
export const NECRO_ULT_COUNT = 8;             // Reduced by 2 (10 -> 8 melee sword skeletons)
export const NECRO_SWORD_HP = Math.round(MINION_MAX_HP / 1.5); // 67 HP (1.5x less HP, rounded to integer!)
export const NECRO_SWORD_SPEED = 3.1;         // 2x slower than before (6.2 -> 3.1 m/s)
export const NECRO_SWORD_EMERGE_DUR = 1.25;   // Slower digging-out-of-grave emergence animation
export const NECRO_SWORD_DPS = 40;            // 40 melee damage per second (20 dmg every 0.5 s)
export const NECRO_SWORD_HIT_INTERVAL = 0.5;
export const NECRO_SWORD_HIT_DMG = NECRO_SWORD_DPS * NECRO_SWORD_HIT_INTERVAL; // 20 dmg
export const NECRO_SWORD_RANGE = 2.25;
export const NECRO_SWORD_LIFE = 9.0;          // Limited to 9 seconds lifetime!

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

const toon = (color, e = 0) =>
  new THREE.MeshToonMaterial({
    color,
    gradientMap: ramp,
    emissive: e ? color : 0x000000,
    emissiveIntensity: e,
  });

function buildMinionMesh(kind, team) {
  // Detailed undead skeleton warriors: sculpted skull with dark eye sockets, glowing pupils, jaw & teeth,
  // visible ivory ribcage over dark spine, pelvis, jointed femur/tibia bones, bony arms, and gold/team accents.
  const root = new THREE.Group();
  const teamCol = team === 'blue' ? 0x2f86ff : 0xe8333a;
  const accentColor = kind === 'dynamite' ? 0xff4d4d : kind === 'shield' ? 0xff26c8 : kind === 'sword' ? 0xc084fc : 0xff9224;
  const boneMat = toon(0xede8dc);
  const boneShade = toon(0xc8c0ae);
  const darkMat = toon(0x161420);
  const goldMat = toon(0xd8a845);
  const accentMat = toon(accentColor, 0.85);
  const teamMat = toon(teamCol, 0.3);

  // Articulated bony legs (femur + kneecap + tibia + skeletal feet).
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.13, 0.58, 0);
    const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 8), boneMat);
    femur.position.y = -0.13;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), boneShade);
    knee.position.y = -0.26;
    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.24, 8), boneMat);
    tibia.position.y = -0.39;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.21), boneShade);
    foot.position.set(0, -0.53, 0.04);
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 8), teamMat);
    wrap.position.y = -0.45;
    leg.add(femur, knee, tibia, foot, wrap);
    root.add(leg);
    legs.push(leg);
  }

  // Pelvis & dark vertebral spine + curved ivory ribcage (4 pairs of ribs + sternum).
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.18), boneShade);
  pelvis.position.set(0, 0.62, 0);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.07, 0.22), darkMat);
  belt.position.set(0, 0.66, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.04), goldMat);
  buckle.position.set(0, 0.66, 0.115);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.62, 8), boneShade);
  spine.position.set(0, 0.96, -0.04);
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.04), boneMat);
  sternum.position.set(0, 1.00, 0.11);
  root.add(pelvis, belt, buckle, spine, sternum);

  for (let r = 0; r < 4; r++) {
    const ry = 0.84 + r * 0.095;
    const rw = 0.17 + (r === 2 ? 0.03 : r === 1 ? 0.02 : 0);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(rw, 0.024, 6, 16), boneMat);
    rib.rotation.x = Math.PI / 2;
    rib.scale.set(1.15, 0.72, 1);
    rib.position.set(0, ry, 0.01);
    root.add(rib);
  }

  // Collarbone + shoulder joints + jointed bony arms + dark/gold cuffs.
  const clavicle = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.05), boneMat);
  clavicle.position.set(0, 1.21, 0.02);
  root.add(clavicle);
  for (const s of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), goldMat);
    sh.position.set(s * 0.28, 1.19, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.24, 8), boneMat);
    upper.position.set(s * 0.29, 1.07, 0.07);
    upper.rotation.x = 0.45;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), boneShade);
    elbow.position.set(s * 0.29, 0.96, 0.15);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.24, 8), boneMat);
    forearm.position.set(s * 0.27, 0.96, 0.27);
    forearm.rotation.x = Math.PI / 2 - 0.12;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.055, 8), teamMat);
    cuff.position.set(s * 0.26, 0.96, 0.34);
    cuff.rotation.x = Math.PI / 2;
    root.add(sh, upper, elbow, forearm, cuff);
  }

  // Detailed cartoon skull (cranium + recessed dark sockets + glowing pupils + nose cavity + toothed jawbone!).
  const head = new THREE.Group();
  head.position.set(0, 1.54, 0);
  const cranium = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), boneMat);
  cranium.scale.set(0.96, 1.04, 1.02);
  cranium.userData.isHead = true;
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.18), boneShade);
  jaw.position.set(0, -0.17, 0.05);
  jaw.userData.isHead = true;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.06, 4), darkMat);
  nose.position.set(0, -0.05, 0.205);
  nose.userData.isHead = true;
  head.add(cranium, jaw, nose);
  for (const s of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), darkMat);
    socket.position.set(s * 0.08, 0.02, 0.175);
    socket.scale.set(1.05, 0.92, 0.55);
    socket.userData.isHead = true;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), accentMat);
    eye.position.set(s * 0.08, 0.02, 0.205);
    eye.userData.isHead = true;
    head.add(socket, eye);
  }
  for (let t = -2; t <= 2; t++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.042, 0.028), boneMat);
    tooth.position.set(t * 0.04, -0.135, 0.145);
    tooth.userData.isHead = true;
    head.add(tooth);
  }
  root.add(head);

  let shieldMesh = null;
  let fuseSpark = null;
  let swordPivot = null;

  if (kind === 'sword') {
    // Gleaming curved necromantic melee sword held in right hand pivot for crisp slash swings!
    swordPivot = new THREE.Group();
    swordPivot.position.set(0.28, 0.98, 0.24);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xdce8f2,
      metalness: 0.82,
      roughness: 0.2,
      emissive: 0x10553e,
      emissiveIntensity: 0.4,
    });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.22, 8), darkMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, 0, 0.08);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 0.045), goldMat);
    guard.position.set(0, 0, 0.19);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.085, 0.78), bladeMat);
    blade.position.set(0, 0.01, 0.58);
    const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.025, 0.74), accentMat);
    edgeGlow.position.set(0, 0.05, 0.58);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 4), bladeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.01, 1.04);
    swordPivot.add(handle, guard, blade, edgeGlow, tip);
    root.add(swordPivot);
  } else if (kind === 'dynamite') {
    // Red bundle of 3 dynamite sticks held forward with a sizzling spark.
    const dynMat = toon(0xdc2626, 0.15);
    const bundle = new THREE.Group();
    bundle.position.set(0, 0.95, 0.36);
    for (const x of [-0.07, 0, 0.07]) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 8), dynMat);
      stick.rotation.z = Math.PI / 2;
      stick.position.set(0, x * 0.9, 0);
      bundle.add(stick);
    }
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.09), darkMat);
    bundle.add(tape);
    fuseSpark = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    fuseSpark.position.set(0.21, 0.07, 0);
    bundle.add(fuseSpark);
    root.add(bundle);
  } else if (kind === 'shield') {
    // Tall wide IMPENETRABLE riot shield covering body & legs (y = 0.05..1.38), leaving head (y = 1.54) exposed!
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x1e2b36,
      metalness: 0.72,
      roughness: 0.28,
      emissive: 0x0b3830,
      emissiveIntensity: 0.35,
    });
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(0, 0.72, 0.42);
    shieldMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.32, 0.11), shieldMat);
    shieldGroup.add(shieldMesh);
    // Glowing emerald trim border & top visor bar.
    const topRim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.13), accentMat);
    topRim.position.y = 0.66;
    const botRim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.13), accentMat);
    botRim.position.y = -0.66;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
    emblem.position.set(0, 0.12, 0.07);
    emblem.scale.set(1, 1.4, 0.35);
    shieldGroup.add(topRim, botRim, emblem);
    root.add(shieldGroup);
  } else {
    // Molotov bomber: lit green glass bottle with blazing orange wick in right hand.
    const bottle = new THREE.Group();
    bottle.position.set(0.30, 0.98, 0.36);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.24, 10), toon(0x3b8a3e));
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.1, 8), toon(0x2f6d31));
    neck.position.y = 0.16;
    fuseSpark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8b24 }));
    fuseSpark.position.y = 0.24;
    bottle.add(glass, neck, fuseSpark);
    root.add(bottle);
  }

  // Floating health bar + optional stackable shield bar above minion.
  const hpGroup = new THREE.Group();
  hpGroup.position.y = 2.02;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.08), new THREE.MeshBasicMaterial({ color: 0x161b22, side: THREE.DoubleSide }));
  const fg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.055),
    new THREE.MeshBasicMaterial({ color: team === 'blue' ? 0x34d399 : 0xff5470, side: THREE.DoubleSide }),
  );
  fg.position.z = 0.004;
  const shBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.036),
    new THREE.MeshBasicMaterial({ color: 0x52f2e8, side: THREE.DoubleSide }),
  );
  shBar.position.set(0, 0.068, 0.004);
  shBar.visible = false;
  hpGroup.add(bg, fg, shBar);
  hpGroup.traverse((m) => (m.raycast = () => {}));
  root.add(hpGroup);

  root.traverse((m) => {
    if (m.isMesh && m !== bg && m !== fg && m !== shBar) m.castShadow = true;
  });

  return { root, legs, head, shieldMesh, fuseSpark, swordPivot, hpGroup, fg, shBar };
}

function buildGraveMoundMesh() {
  const g = new THREE.Group();
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x2b1838, roughness: 0.96, metalness: 0.04 });
  const crackMat = new THREE.MeshBasicMaterial({
    color: 0xb96bff,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 0.24, 10), dirtMat);
  mound.position.y = 0.11;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.86, 20), crackMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  // Scattered dark-violet earth clods that pop upward while skeleton digs out!
  const clods = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const clod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), dirtMat);
    clod.position.set(Math.cos(a) * 0.48, 0.12, Math.sin(a) * 0.48);
    g.add(clod);
    clods.push({ mesh: clod, ang: a, phase: i * 1.1 });
  }
  g.add(mound, ring);
  g.traverse((m) => (m.raycast = () => {}));
  g.userData = { clods, crackMat };
  return g;
}

function buildUltZoneVisual(center, team) {
  // Eerie Purple Cursed Graveyard (10 m radius): dark violet soil, glowing purple rune rings,
  // stone tombstones & gothic crosses rising around the cemetery, and drifting purple soul wisps!
  const g = new THREE.Group();
  g.position.set(center.x, center.y + 0.04, center.z);
  const rimCol = team === 'blue' ? 0xa855f7 : 0xd946ef;
  const outerMat = new THREE.MeshBasicMaterial({
    color: rimCol,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(NECRO_ULT_RADIUS - 0.32, NECRO_ULT_RADIUS, 56), outerMat);
  outerRing.rotation.x = -Math.PI / 2;
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(NECRO_ULT_RADIUS * 0.52, NECRO_ULT_RADIUS * 0.56, 40), innerMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.01;
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0x220a38,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const fill = new THREE.Mesh(new THREE.CircleGeometry(NECRO_ULT_RADIUS, 48), fillMat);
  fill.rotation.x = -Math.PI / 2;
  fill.position.y = -0.01;
  // 6 glowing violet graveyard rune spokes rotating slowly
  const spokes = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.18, NECRO_ULT_RADIUS * 1.92), innerMat);
    bar.rotation.x = -Math.PI / 2;
    bar.rotation.z = a;
    bar.position.y = 0.015;
    spokes.add(bar);
  }
  g.add(fill, outerRing, innerRing, spokes);

  // 8 Stone Gravestones & Gothic Crosses rising from the purple cemetery ground!
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x4b3d5c,
    roughness: 0.88,
    metalness: 0.12,
    emissive: 0x2a1045,
    emissiveIntensity: 0.35,
  });
  const runeGlowMat = new THREE.MeshBasicMaterial({ color: 0xd896ff });
  const tombGroup = new THREE.Group();
  const tombs = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
    const rad = i % 2 === 0 ? NECRO_ULT_RADIUS * 0.84 : NECRO_ULT_RADIUS * 0.48;
    const tg = new THREE.Group();
    tg.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
    tg.rotation.y = -ang + Math.PI * 0.5 + ((i % 3) - 1) * 0.25;
    tg.rotation.z = ((i % 2) ? 1 : -1) * 0.09;
    tg.rotation.x = ((i % 3) - 1) * 0.06;

    if (i % 3 === 0) {
      // Gothic cemetery cross
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.38, 0.14), stoneMat);
      vBar.position.y = 0.69;
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.14), stoneMat);
      hBar.position.y = 1.02;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), runeGlowMat);
      gem.position.set(0, 1.02, 0.09);
      tg.add(vBar, hBar, gem);
    } else {
      // Rounded tombstone headstone with glowing purple etched cross
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.32), stoneMat);
      plinth.position.y = 0.08;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.18), stoneMat);
      slab.position.y = 0.60;
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.18, 12), stoneMat);
      arch.rotation.x = Math.PI / 2;
      arch.position.y = 1.06;
      const etchV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.02), runeGlowMat);
      etchV.position.set(0, 0.72, 0.095);
      const etchH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.02), runeGlowMat);
      etchH.position.set(0, 0.79, 0.095);
      tg.add(plinth, slab, arch, etchV, etchH);
    }
    tombGroup.add(tg);
    tombs.push(tg);
  }
  tombGroup.position.y = -1.4;
  g.add(tombGroup);

  // Floating purple graveyard soul wisps drifting upward!
  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xd896ff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wisps = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 1.4 + (i % 5) * 1.75;
    const wm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), wispMat);
    wm.position.set(Math.cos(a) * r, 0.4 + (i % 4) * 0.45, Math.sin(a) * r);
    g.add(wm);
    wisps.push({ mesh: wm, ang: a, rad: r, phase: i * 0.85 });
  }

  g.traverse((m) => (m.raycast = () => {}));
  return { root: g, outerMat, innerMat, fillMat, wispMat, spokes, tombGroup, wisps };
}

export function createNecroAgent(o) {
  const orbs = [];
  const minions = [];
  const ultZones = []; // { center, team, ownerIsLocal, age, duration, spawned, spawnPoints, vis }
  const ray = new THREE.Raycaster();
  const tmp = new THREE.Vector3();

  // Shared geometries for staff fire-orbs.
  const orbOuterGeo = new THREE.SphereGeometry(STAFF_ORB_RADIUS, 16, 12);
  const orbInnerGeo = new THREE.SphereGeometry(STAFF_ORB_RADIUS * 0.56, 12, 8);
  const orbHaloGeo = new THREE.SphereGeometry(STAFF_ORB_RADIUS * 1.45, 12, 8);

  let toyBallSeq = 0;
  const TOY_BALL_COLORS = [0xffe033, 0xff4d94, 0x38e8ff, 0x5eff6b, 0xff7b29];

  function spawnOrb(posArr, dirArr, team, ownerIsLocal, kind = 'necro', opts = {}) {
    const p = new THREE.Vector3(...posArr);
    const dir = new THREE.Vector3(...dirArr).normalize();
    const isToy = kind === 'toy' || kind === 'ricochetUlt';
    const isGlowUlt = kind === 'ricochetUlt' || !!opts.glow;
    const speedMul = Number(opts.speedMul) || 1;
    const radiusMul = Number(opts.radiusMul) || 1;
    const maxDistMul = Number(opts.maxDistMul) || 1;
    const toyCol = TOY_BALL_COLORS[(toyBallSeq++) % TOY_BALL_COLORS.length];
    const mesh = new THREE.Group();
    const outer = new THREE.Mesh(
      orbOuterGeo,
      new THREE.MeshBasicMaterial({ color: isToy ? toyCol : 0xff6e1a, toneMapped: !isGlowUlt }),
    );
    const inner = new THREE.Mesh(
      orbInnerGeo,
      new THREE.MeshBasicMaterial({ color: isGlowUlt ? 0xffffff : isToy ? 0xffffff : 0xfff5b0, toneMapped: !isGlowUlt }),
    );
    const halo = new THREE.Mesh(
      orbHaloGeo,
      new THREE.MeshBasicMaterial({
        color: isGlowUlt ? 0xfff0a8 : isToy ? toyCol : 0xff8c24,
        transparent: true,
        opacity: isGlowUlt ? 0.78 : isToy ? 0.34 : 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: !isGlowUlt,
      }),
    );
    outer.raycast = inner.raycast = halo.raycast = () => {};
    mesh.add(outer, inner, halo);
    if (isGlowUlt) {
      const outerGlow = new THREE.Mesh(
        orbHaloGeo,
        new THREE.MeshBasicMaterial({
          color: toyCol,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        }),
      );
      outerGlow.scale.setScalar(1.38);
      outerGlow.raycast = () => {};
      mesh.add(outerGlow);
    }
    const baseVisScale = isToy ? 0.84 : 1.0;
    mesh.scale.setScalar(baseVisScale * radiusMul);
    mesh.position.copy(p);
    o.scene.add(mesh);
    const orbSpeed = STAFF_ORB_SPEED * speedMul;
    const orbRadius = STAFF_ORB_RADIUS * radiusMul;
    const orbMaxDist = STAFF_ORB_MAX_DIST * maxDistMul;
    orbs.push({
      p,
      v: dir.multiplyScalar(orbSpeed),
      speed: orbSpeed,
      radius: orbRadius,
      maxDist: orbMaxDist,
      team,
      ownerIsLocal,
      kind,
      bodyDmg: isToy ? TOY_ORB_DAMAGE : STAFF_ORB_DAMAGE,
      headDmg: isToy ? TOY_ORB_HEAD_DAMAGE : STAFF_ORB_HEAD_DAMAGE,
      weaponLabel: isToy ? 'БЛАСТЕР' : 'ПОСОХ',
      flashColor: isToy ? toyCol : 0xff7a24,
      traveled: 0,
      bounces: 0,
      age: 0,
      mesh,
    });
  }

  function fireStaffOrb() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    const team = o.myTeam();
    spawnOrb(start.toArray(), dir.toArray(), team, true, 'necro');
    if (o.isMp()) o.send({ t: 'necroOrb', p: start.toArray(), d: dir.toArray(), k: 'necro' });
    return true;
  }

  function fireToyBlasterOrb(opts = {}) {
    o.camera.updateMatrixWorld(true);
    const dir = opts.dirOverride
      ? opts.dirOverride.clone().normalize()
      : o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = opts.posOverride
      ? opts.posOverride.clone()
      : o.camera.position.clone().addScaledVector(dir, 0.55);
    const team = o.myTeam();
    const kind = opts.glow ? 'ricochetUlt' : 'toy';
    const netOpts = {
      speedMul: opts.speedMul || 1,
      radiusMul: opts.radiusMul || 1,
      maxDistMul: opts.maxDistMul || 1,
      glow: !!opts.glow,
    };
    spawnOrb(start.toArray(), dir.toArray(), team, true, kind, netOpts);
    if (o.isMp()) o.send({ t: 'necroOrb', p: start.toArray(), d: dir.toArray(), k: kind, o: netOpts });
    return true;
  }

  function removeOrb(i) {
    const orb = orbs[i];
    o.scene.remove(orb.mesh);
    orb.mesh.traverse((m) => {
      if (m.isMesh) m.material.dispose();
    });
    orbs.splice(i, 1);
  }

  function removeMinion(i) {
    const m = minions[i];
    m.alive = false;
    if (m.graveMound) {
      o.scene.remove(m.graveMound);
      m.graveMound = null;
    }
    o.scene.remove(m.g);
    m.g.traverse((c) => {
      if (c.isMesh) {
        c.geometry?.dispose?.();
        c.material?.dispose?.();
      }
    });
    minions.splice(i, 1);
  }

  function syncMinionShieldBar(m) {
    if (!m.shBar) return;
    const sh = m.shield || 0;
    m.shBar.visible = sh > 0;
    if (sh > 0) {
      const frac = Math.min(1, sh / 100);
      m.shBar.scale.x = Math.max(0.01, frac);
      m.shBar.position.x = -(1 - frac) * 0.43;
    }
  }

  function damageMinion(m, dmg) {
    if (!m?.alive || !Number.isFinite(dmg) || dmg <= 0) return false;
    if (m.shield > 0) {
      const absorb = Math.min(dmg, m.shield);
      m.shield -= absorb;
      dmg -= absorb;
      syncMinionShieldBar(m);
      if (dmg <= 0) {
        o.fx?.sparks?.(m.g.position.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'heal', 8, 3.2);
        return false;
      }
    }
    const maxHp = m.maxHealth || MINION_MAX_HP;
    m.health = Math.max(0, m.health - dmg);
    m.fg.scale.x = Math.max(0.001, m.health / maxHp);
    m.fg.position.x = -(1 - m.health / maxHp) * 0.43;
    if (m.health <= 0) {
      o.fx?.sparks?.(m.g.position.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'bot', 16, 4.5);
      const idx = minions.indexOf(m);
      if (idx >= 0) removeMinion(idx);
      return true;
    }
    return false;
  }

  function grantMinionShields(origin, radius, amount, team) {
    let count = 0;
    for (const m of minions) {
      if (!m.alive || m.team !== team) continue;
      if (m.g.position.distanceTo(origin) <= radius) {
        m.shield = (m.shield || 0) + amount;
        syncMinionShieldBar(m);
        o.fx?.sparks?.(m.g.position.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'heal', 12, 3.0);
        count++;
      }
    }
    return count;
  }

  function spawnMinion(kind, pos, yaw, team, ownerIsLocal, opts = {}) {
    const visual = buildMinionMesh(kind, team);
    const emergeDur = opts.emergeDur || 0;
    const maxHp = kind === 'sword' ? NECRO_SWORD_HP : MINION_MAX_HP;
    let graveMound = null;
    if (emergeDur > 0) {
      graveMound = buildGraveMoundMesh();
      graveMound.position.set(pos.x, pos.y, pos.z);
      o.scene.add(graveMound);
    }
    const m = {
      kind,
      team,
      ownerIsLocal,
      g: visual.root,
      legs: visual.legs,
      head: visual.head,
      shieldMesh: visual.shieldMesh,
      fuseSpark: visual.fuseSpark,
      swordPivot: visual.swordPivot,
      hpGroup: visual.hpGroup,
      fg: visual.fg,
      shBar: visual.shBar,
      graveMound,
      health: maxHp,
      maxHealth: maxHp,
      shield: 0,
      alive: true,
      speed: kind === 'sword' ? NECRO_SWORD_SPEED : kind === 'dynamite' ? 5.4 : kind === 'shield' ? 4.8 : 4.2,
      stride: Math.random() * 6,
      phase: Math.random() * 6,
      baseYaw: yaw,
      repath: 0,
      path: [],
      aggro: false,
      lastSeen: null,
      chaseGoal: null,
      investigateT: 0,
      chaseElapsed: 0,
      molotovCd: 0.6 + Math.random() * 0.5,
      meleeCd: 0.15,
      slashAnim: 0,
      emergeDur,
      emergeT: 0,
      digFxCd: 0,
      baseY: pos.y,
      strafeDir: Math.random() < 0.5 ? -1 : 1,
      strafeT: 0.5,
      slotIdx: minions.filter((x) => x.team === team && x.kind === kind).length,
      lastPos: new THREE.Vector3(pos.x, pos.y, pos.z),
    };
    m.g.position.set(pos.x, emergeDur > 0 ? pos.y - 1.85 : pos.y, pos.z);
    m.g.rotation.y = yaw;
    m.g.traverse((c) => {
      if (!c.isMesh) return;
      if (visual.shieldMesh && (c === visual.shieldMesh || c.parent === visual.shieldMesh.parent)) {
        c.userData.necroShield = m;
      } else if (c !== visual.fg && c.parent !== visual.hpGroup) {
        c.userData.necroMinion = m;
      }
    });
    o.scene.add(m.g);
    minions.push(m);
    o.fx?.sparks?.(new THREE.Vector3(pos.x, pos.y + 0.5, pos.z), null, 'heal', 14, 3.2);
    return m;
  }

  function findClearSpawnSpot(origin, fwd, right, lateral, forwardDist) {
    for (const d of [forwardDist, forwardDist * 0.65, 1.2]) {
      const sx = THREE.MathUtils.clamp(origin.x + fwd.x * d + right.x * lateral, -34.2, 34.2);
      const sz = THREE.MathUtils.clamp(origin.z + fwd.z * d + right.z * lateral, -34.2, 34.2);
      if (o.isBlockedPos?.(sx, sz, origin.y)) continue;
      const sy = o.groundAt ? o.groundAt(sx, sz, origin.y) : 0;
      return { x: sx, y: sy, z: sz };
    }
    return {
      x: THREE.MathUtils.clamp(origin.x, -34.2, 34.2),
      y: o.groundAt ? o.groundAt(origin.x, origin.z, origin.y) : Math.max(0, origin.y),
      z: THREE.MathUtils.clamp(origin.z, -34.2, 34.2),
    };
  }

  function castSummon() {
    const team = o.myTeam();
    // Enforce cap per team for E-summoned minions (sword ult skeletons have their own lifecycle).
    const ownMinions = minions.filter((m) => m.team === team && m.alive && m.kind !== 'sword');
    while (ownMinions.length + 2 > MINION_MAX_ACTIVE) {
      const oldest = ownMinions.shift();
      const idx = minions.indexOf(oldest);
      if (idx >= 0) removeMinion(idx);
    }

    const fwd = o.camera.getWorldDirection(new THREE.Vector3());
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
    fwd.normalize();
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const yaw = Math.atan2(fwd.x, fwd.z);
    const origin = { x: o.camera.position.x, y: Math.max(0, o.camera.position.y - 1.7), z: o.camera.position.z };

    const offsets = [
      { lat: -1.15, dist: 3.0 },
      { lat: 1.15, dist: 3.0 },
    ];
    const items = [];
    for (let i = 0; i < 2; i++) {
      const kind = MINION_TYPES[Math.floor(Math.random() * MINION_TYPES.length)];
      const spot = findClearSpawnSpot(origin, fwd, right, offsets[i].lat, offsets[i].dist);
      spawnMinion(kind, spot, yaw, team, true);
      items.push({ kind, x: spot.x, y: spot.y, z: spot.z, yaw });
    }
    o.sound?.('necroSummon', o.camera.position, 1.0);
    if (o.isMp()) o.send({ t: 'necroSummon', items });
    return items;
  }

  function receiveSummon(items, team) {
    if (!Array.isArray(items)) return;
    const teamMinions = minions.filter((m) => m.team === team && m.alive);
    while (teamMinions.length + items.length > MINION_MAX_ACTIVE) {
      const oldest = teamMinions.shift();
      const idx = minions.indexOf(oldest);
      if (idx >= 0) removeMinion(idx);
    }
    for (const it of items.slice(0, 2)) {
      if (!MINION_TYPES.includes(it.kind)) continue;
      spawnMinion(it.kind, { x: Number(it.x) || 0, y: Number(it.y) || 0, z: Number(it.z) || 0 }, Number(it.yaw) || 0, team, false);
    }
    if (items.length) o.sound?.('necroSummon', new THREE.Vector3(Number(items[0].x) || 0, (Number(items[0].y) || 0) + 1, Number(items[0].z) || 0), 0.9);
  }

  function turnToward(m, targetYaw, speed, dt) {
    const d = Math.atan2(Math.sin(targetYaw - m.g.rotation.y), Math.cos(targetYaw - m.g.rotation.y));
    m.g.rotation.y += THREE.MathUtils.clamp(d, -speed * dt, speed * dt);
    return Math.abs(d);
  }

  const getRemotes = () => (o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []));

  function collectEnemies(team) {
    const out = [];
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      out.push({ kind: 'bot', ref: b, pos: b.g.position, eye: b.g.position.clone().add(new THREE.Vector3(0, 1.35, 0)) });
    }
    if (team !== o.myTeam() && o.playerAlive()) {
      out.push({
        kind: 'local',
        ref: null,
        pos: o.camera.position.clone().add(new THREE.Vector3(0, -1.5, 0)),
        eye: o.camera.position.clone(),
      });
    }
    if (o.isMp()) {
      for (const rem of getRemotes()) {
        if (!rem?.alive || rem.invulnerable || rem.team === team || !rem.g) continue;
        out.push({
          kind: 'remote',
          ref: rem,
          pos: rem.g.position,
          eye: rem.eye ? rem.eye.clone() : rem.g.position.clone().add(new THREE.Vector3(0, 1.45, 0)),
        });
      }
    }
    for (const other of minions) {
      if (!other.alive || other.team === team) continue;
      out.push({
        kind: 'minion',
        ref: other,
        pos: other.g.position,
        eye: other.g.position.clone().add(new THREE.Vector3(0, 1.35, 0)),
      });
    }
    return out;
  }

  function explodeDynamite(m) {
    const center = m.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    o.fx?.explode?.(center);
    o.fx?.flash?.(center, 0xff5a1f, 2.8, 0.35);
    o.sound?.('boom', center, 0.85);
    if (m.ownerIsLocal || (!o.isMp() || !o.isGuest())) {
      if (m.ownerIsLocal) o.damageSdBoxesInRadius?.(center, DYNAMITE_BLAST_RADIUS, DYNAMITE_DAMAGE);
      for (const b of o.bots) {
        if (!b.alive || b.team === m.team) continue;
        const bPos = b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
        if (bPos.distanceTo(center) <= DYNAMITE_BLAST_RADIUS) {
          const dir = bPos.clone().sub(center).normalize();
          if (m.ownerIsLocal) o.damageBot(b, DYNAMITE_DAMAGE, false, dir, center, { weaponName: 'ДИНАМИТ' });
          else o.hurtBotDirect?.(b, DYNAMITE_DAMAGE, dir, center);
        }
      }
      if (m.team !== o.myTeam() && o.playerAlive()) {
        if (o.camera.position.distanceTo(center) <= DYNAMITE_BLAST_RADIUS) {
          o.hurtLocal(DYNAMITE_DAMAGE, 'dynamite');
        }
      }
      if (o.isMp() && m.ownerIsLocal) {
        for (const rem of getRemotes()) {
          if (!rem?.alive || rem.invulnerable || rem.team === m.team || !rem.eye) continue;
          if (rem.eye.distanceTo(center) <= DYNAMITE_BLAST_RADIUS) {
            o.damageRemote(DYNAMITE_DAMAGE, 'ДИНАМИТ', false, rem);
          }
        }
      }
      for (let j = minions.length - 1; j >= 0; j--) {
        const other = minions[j];
        if (!other.alive || other === m || other.team === m.team) continue;
        if (other.g.position.distanceTo(m.g.position) <= DYNAMITE_BLAST_RADIUS) {
          damageMinion(other, DYNAMITE_DAMAGE);
        }
      }
    }
    const idx = minions.indexOf(m);
    if (idx >= 0) removeMinion(idx);
  }

  function stepPath(m, goal, dt, speedMul = 1) {
    const p = m.g.position;
    m.repath -= dt;
    if (m.repath <= 0 && o.findPath) {
      m.path = o.findPath(p, goal);
      m.repath = 0.55;
    }
    const wp = m.path?.[0];
    if (wp) {
      const dx = wp.x - p.x, dz = wp.z - p.z, d = Math.hypot(dx, dz);
      const step = m.speed * speedMul * dt;
      if (d > 0.05) turnToward(m, Math.atan2(dx, dz), 6.5, dt);
      if (d <= step) {
        p.x = wp.x;
        p.z = wp.z;
        m.path.shift();
      } else {
        p.x += (dx / d) * step;
        p.z += (dz / d) * step;
      }
      return true;
    }
    // Direct short-range nudge if already close without waypoints.
    const dx = goal.x - p.x, dz = goal.z - p.z, d = Math.hypot(dx, dz);
    if (d > 0.45 && d < 3.5) {
      const step = m.speed * speedMul * dt;
      const nx = p.x + (dx / d) * Math.min(d, step);
      const nz = p.z + (dz / d) * Math.min(d, step);
      if (!o.isBlockedPos?.(nx, nz, p.y)) {
        turnToward(m, Math.atan2(dx, dz), 6.5, dt);
        p.x = nx;
        p.z = nz;
        return true;
      }
    }
    return false;
  }

  function updateOrbs(dt) {
    const shieldList = shieldMeshes();
    for (let i = orbs.length - 1; i >= 0; i--) {
      const orb = orbs[i];
      orb.age += dt;
      const orbSpeed = orb.speed ?? STAFF_ORB_SPEED;
      const orbRadius = orb.radius ?? STAFF_ORB_RADIUS;
      const orbMaxDist = orb.maxDist ?? STAFF_ORB_MAX_DIST;
      if (orb.traveled >= orbMaxDist || orb.age > 4.2) {
        o.fx?.sparks?.(orb.p, null, 'wall', 6, 2.4);
        removeOrb(i);
        continue;
      }

      let remDist = Math.min(orbSpeed * dt, orbMaxDist - orb.traveled);
      let destroyed = false;

      for (let sub = 0; sub < 4 && remDist > 1e-4 && !destroyed; sub++) {
        const dir = tmp.copy(orb.v).normalize();
        const prevP = orb.p.clone();
        const nextP = orb.p.clone().addScaledVector(dir, remDist);

        // 1. Check impenetrable shields first (enemy shields block the orb with sparks and bounce it!).
        ray.set(prevP, dir);
        ray.far = remDist + orbRadius;
        const enemyShields = shieldList.filter((sm) => sm.userData.necroShield?.team !== orb.team);
        const shieldHit = enemyShields.length ? ray.intersectObjects(enemyShields, false)[0] : null;

        // 2. Check solid map walls/floors/ceilings for bouncing.
        const wallHit = ray.intersectObjects(o.solids, false)[0];

        let maxSegDist = remDist;
        let bounceHit = null;
        let hitShield = false;
        if (shieldHit && (!wallHit || shieldHit.distance <= wallHit.distance)) {
          maxSegDist = Math.max(0, shieldHit.distance - orbRadius);
          bounceHit = shieldHit;
          hitShield = true;
        } else if (wallHit) {
          maxSegDist = Math.max(0, wallHit.distance - orbRadius);
          bounceHit = wallHit;
        }

        const segEnd = prevP.clone().addScaledVector(dir, maxSegDist);
        const seg = new THREE.Line3(prevP, segEnd);
        const closest = new THREE.Vector3();

        // 3. Check enemy targets along [prevP, segEnd] (owner deals authoritative hit damage).
        let bestHit = null;
        let bestT = Infinity;
        const checkTargetSphere = (center, radius, info) => {
          seg.closestPointToPoint(center, true, closest);
          if (closest.distanceTo(center) <= radius) {
            const t = closest.distanceTo(prevP);
            if (t < bestT) {
              bestT = t;
              bestHit = { ...info, point: closest.clone() };
            }
          }
        };

        for (const b of o.bots) {
          if (!b.alive || (b.team === orb.team && !o.friendlyFire?.())) continue;
          checkTargetSphere(b.g.position.clone().add(new THREE.Vector3(0, 1.55, 0)), 0.30 + orbRadius, { kind: 'bot', b, head: true });
          checkTargetSphere(b.g.position.clone().add(new THREE.Vector3(0, 0.92, 0)), 0.42 + orbRadius, { kind: 'bot', b, head: false });
        }
        if (o.isMp()) {
          for (const rem of getRemotes()) {
            if (!rem?.alive || rem.invulnerable || rem.team === orb.team || !rem.eye) continue;
            checkTargetSphere(rem.eye, 0.30 + orbRadius, { kind: 'remote', ref: rem, head: true });
            checkTargetSphere(rem.eye.clone().add(new THREE.Vector3(0, -0.62, 0)), 0.42 + orbRadius, { kind: 'remote', ref: rem, head: false });
          }
        }
        for (const m of minions) {
          if (!m.alive || m.team === orb.team) continue;
          checkTargetSphere(m.g.position.clone().add(new THREE.Vector3(0, 1.54, 0)), 0.28 + orbRadius, { kind: 'minion', m, head: true });
          checkTargetSphere(m.g.position.clone().add(new THREE.Vector3(0, 0.90, 0)), 0.38 + orbRadius, { kind: 'minion', m, head: false });
        }
        for (const g of o.generators) {
          if (g.health <= 0 || g.enemy !== (orb.team === 'blue')) continue;
          checkTargetSphere(g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0.62 + orbRadius, { kind: 'gen', g });
        }
        for (const tm of o.turretMeshes?.() || []) {
          const td = tm.userData?.turret;
          if (!td?.alive || td.team === orb.team) continue;
          checkTargetSphere(td.p.clone().add(new THREE.Vector3(0, 0.65, 0)), 0.48 + orbRadius, { kind: 'turret', td });
        }

        if (bestHit) {
          if (orb.ownerIsLocal) {
            const bodyDmg = orb.bodyDmg ?? STAFF_ORB_DAMAGE;
            const headDmg = orb.headDmg ?? STAFF_ORB_HEAD_DAMAGE;
            const wLabel = orb.weaponLabel || 'ПОСОХ';
            const dmg = bestHit.head ? headDmg : bodyDmg;
            if (bestHit.kind === 'bot') {
              o.damageBot(bestHit.b, dmg, bestHit.head, dir, prevP, { weaponName: wLabel, hitFeedback: true });
              o.fx?.sparks?.(bestHit.point, null, 'bot', 14, 4.8);
            } else if (bestHit.kind === 'remote') {
              o.damageRemote(dmg, wLabel, bestHit.head, bestHit.ref);
              o.fx?.sparks?.(bestHit.point, null, 'bot', 14, 4.8);
            } else if (bestHit.kind === 'minion') {
              damageMinion(bestHit.m, dmg);
              o.fx?.sparks?.(bestHit.point, null, 'bot', 12, 4.2);
              o.sound?.('hitmark');
            } else if (bestHit.kind === 'gen') {
              o.damageGen(bestHit.g, bodyDmg);
              o.fx?.batteryHit?.(bestHit.point);
              o.sound?.('hitmark');
            } else if (bestHit.kind === 'turret') {
              o.damageTurret?.(bestHit.td, bodyDmg);
              o.fx?.sparks?.(bestHit.point, null, 'wall', 10, 3.5);
              o.sound?.('hitmark');
            }
          }
          o.fx?.flash?.(bestHit.point, orb.flashColor ?? 0xff7a24, 1.3, 0.14);
          removeOrb(i);
          destroyed = true;
          break;
        }

        if (bounceHit) {
          if (!hitShield && bounceHit.object?.userData?.sdBox) {
            if (orb.ownerIsLocal) {
              o.damageSdBox?.(bounceHit.object.userData.sdBox, orb.bodyDmg ?? STAFF_ORB_DAMAGE);
              o.sound?.('hitmark');
            }
            o.fx?.flash?.(bounceHit.point, orb.flashColor ?? 0xff7a24, 1.3, 0.14);
            removeOrb(i);
            destroyed = true;
            break;
          }
          orb.p.copy(segEnd);
          orb.traveled += maxSegDist;
          remDist -= maxSegDist;
          const n = bounceHit.face
            ? bounceHit.face.normal.clone().transformDirection(bounceHit.object.matrixWorld).normalize()
            : dir.clone().negate();
          if (n.dot(dir) > 0) n.negate();
          orb.v.reflect(n).normalize().multiplyScalar(orbSpeed);
          orb.p.addScaledVector(n, 0.04);
          orb.bounces++;
          o.fx?.sparks?.(bounceHit.point, n, hitShield ? 'heal' : 'wall', 8, 3.4);
          o.fx?.flash?.(bounceHit.point, hitShield ? 0x34d399 : 0xff8c24, 0.9, 0.1);
          if (orb.bounces > 8) {
            removeOrb(i);
            destroyed = true;
            break;
          }
        } else {
          orb.p.copy(nextP);
          orb.traveled += remDist;
          remDist = 0;
        }
      }

      if (!destroyed && orbs[i] === orb) {
        orb.mesh.position.copy(orb.p);
        const pulse = 1 + Math.sin(orb.age * 28) * 0.09;
        orb.mesh.scale.setScalar(pulse);
      }
    }
    ray.far = Infinity;
  }

  function updateMinions(dt) {
    for (let i = minions.length - 1; i >= 0; i--) {
      const m = minions[i];
      if (!m.alive) {
        minions.splice(i, 1);
        continue;
      }
      m.age = (m.age || 0) + dt;
      const maxLife = m.kind === 'sword' ? NECRO_SWORD_LIFE : MINION_ATTACKER_MAX_LIFE;
      if (m.kind !== 'shield' && m.age >= maxLife) {
        o.fx?.sparks?.(m.g.position.clone().add(new THREE.Vector3(0, 1.0, 0)), null, 'heal', 12, 3.2);
        removeMinion(i);
        continue;
      }
      const p = m.g.position;
      m.phase += dt * 2.2;
      if (m.fuseSpark) m.fuseSpark.scale.setScalar(0.85 + 0.35 * Math.sin(m.phase * 10));
      m.hpGroup.lookAt(o.camera.position);

      // Slower, expressive digging-out-of-the-grave animation for X-ultimate sword skeletons!
      if (m.emergeDur > 0 && m.emergeT < m.emergeDur) {
        m.emergeT = Math.min(m.emergeDur, m.emergeT + dt);
        const u = m.emergeT / m.emergeDur;
        // Rhythmic digging/pulling-up surges as the skeleton claws out of the grave
        const ease = Math.pow(u, 0.85);
        const tug = Math.sin(u * Math.PI * 3.0) * 0.06 * (1 - u);
        p.y = m.baseY - 1.85 * Math.max(0, 1 - ease) + tug;
        m.g.rotation.x = (1 - u) * 0.52;
        m.g.rotation.z = Math.sin(u * Math.PI * 4.5) * 0.24 * (1 - u);
        if (m.swordPivot) {
          m.swordPivot.rotation.x = -1.35 * (1 - u) + Math.sin(u * Math.PI * 4) * 0.35;
        }
        if (m.graveMound) {
          const moundScale = 0.65 + Math.sin(u * Math.PI) * 0.45;
          m.graveMound.scale.set(moundScale, 0.8 + (1 - u) * 0.6, moundScale);
          for (const cl of m.graveMound.userData.clods) {
            const hop = Math.abs(Math.sin(u * Math.PI * 3 + cl.phase));
            cl.mesh.position.y = 0.1 + hop * 0.42 * (1 - u * 0.5);
            cl.mesh.rotation.x += dt * 7;
          }
          m.graveMound.userData.crackMat.opacity = 0.88 * (1 - u * 0.4);
        }
        m.digFxCd = Math.max(0, (m.digFxCd || 0) - dt);
        if (m.digFxCd <= 0) {
          m.digFxCd = 0.24;
          o.fx?.sparks?.(new THREE.Vector3(p.x, m.baseY + 0.25, p.z), null, 'wall', 5, 2.4);
        }
        if (m.emergeT >= m.emergeDur) {
          p.y = m.baseY;
          m.g.rotation.x = 0;
          m.g.rotation.z = 0;
          if (m.graveMound) {
            o.scene.remove(m.graveMound);
            m.graveMound = null;
          }
        }
        m.lastPos.copy(p);
        continue;
      }

      const enemies = collectEnemies(m.team);
      const eyeFrom = p.clone().add(new THREE.Vector3(0, 1.45, 0));

      // Find nearest visible enemy within role's sight radius.
      const maxSight = m.kind === 'molotov' ? 63 : 52;
      let visibleTarget = null, visibleDist = Infinity;
      for (const e of enemies) {
        const d = e.eye.distanceTo(eyeFrom);
        if (d < visibleDist && d <= maxSight && !o.blocked(eyeFrom, e.eye)) {
          visibleDist = d;
          visibleTarget = e;
        }
      }

      const ownerPos = m.ownerIsLocal
        ? o.camera.position
        : o.remote()?.alive && o.remote().team === m.team
          ? o.remote().eye
          : null;

      // Helper so idle skeletons (dynamite / molotov) ALWAYS follow & escort the Necromancer instead of standing frozen!
      const followNecromancer = () => {
        if (!ownerPos) {
          turnToward(m, m.baseYaw + Math.sin(m.phase * 0.85) * 1.45, 3.2, dt);
          return;
        }
        const escortPeers = minions.filter((x) => x.alive && x.team === m.team && x.kind !== 'shield');
        const idx = Math.max(0, escortPeers.indexOf(m));
        let fwd;
        if (m.ownerIsLocal) {
          fwd = o.camera.getWorldDirection(new THREE.Vector3());
          fwd.y = 0;
        } else {
          fwd = new THREE.Vector3(Math.sin(m.baseYaw), 0, Math.cos(m.baseYaw));
        }
        if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
        fwd.normalize();
        const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
        // Fan skeletons cleanly around the Necromancer's flanks/back so they escort closely without blocking aim!
        const sideSign = idx % 2 === 0 ? 1 : -1;
        const ring = Math.floor(idx / 2);
        const lateral = sideSign * (1.85 + ring * 0.95);
        const forwardOff = m.kind === 'dynamite' ? 1.15 - ring * 0.6 : -1.55 - ring * 0.7;
        const desired = {
          x: ownerPos.x + fwd.x * forwardOff + right.x * lateral,
          z: ownerPos.z + fwd.z * forwardOff + right.z * lateral,
        };
        const dOwner = Math.hypot(desired.x - p.x, desired.z - p.z);
        if (dOwner > 1.35) {
          stepPath(m, desired, dt, dOwner > 6.5 ? 1.25 : 1.0);
        } else {
          // Stay alert facing Necromancer's forward sightline while escorting!
          const lookYaw = Math.atan2(fwd.x, fwd.z);
          turnToward(m, lookYaw + Math.sin(m.phase * 0.7 + idx) * 0.55, 3.6, dt);
        }
      };

      if (m.kind === 'sword') {
        // 4) ULT MELEE SWORD SKELETON: relentlessly sprints at the NEAREST living enemy and deals 40 DPS!
        m.meleeCd = Math.max(0, (m.meleeCd || 0) - dt);
        if (m.slashAnim > 0) {
          m.slashAnim = Math.max(0, m.slashAnim - dt);
          if (m.swordPivot) {
            const su = 1 - m.slashAnim / 0.28;
            m.swordPivot.rotation.x = -0.85 + Math.sin(su * Math.PI) * 1.95;
            m.swordPivot.rotation.y = Math.sin(su * Math.PI) * -0.55;
          }
        } else if (m.swordPivot) {
          m.swordPivot.rotation.x = THREE.MathUtils.damp(m.swordPivot.rotation.x, -0.25, 12, dt);
          m.swordPivot.rotation.y = THREE.MathUtils.damp(m.swordPivot.rotation.y, 0, 12, dt);
        }

        let nearest = null;
        let nearestD = Infinity;
        for (const e of enemies) {
          const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z);
          if (d < nearestD) {
            nearestD = d;
            nearest = e;
          }
        }
        if (nearest) {
          const dx = nearest.pos.x - p.x;
          const dz = nearest.pos.z - p.z;
          const aimYaw = Math.atan2(dx, dz);
          turnToward(m, aimYaw, 9.0, dt);
          if (nearestD > 1.45) {
            stepPath(m, { x: nearest.pos.x, z: nearest.pos.z }, dt, 1.0);
          }
          const dy = Math.abs((nearest.pos.y ?? 0) - p.y);
          if (nearestD <= NECRO_SWORD_RANGE && dy <= 2.4 && m.meleeCd <= 0) {
            m.meleeCd = NECRO_SWORD_HIT_INTERVAL;
            m.slashAnim = 0.28;
            const hitPos = new THREE.Vector3(nearest.pos.x, (nearest.pos.y ?? 0) + 1.0, nearest.pos.z);
            const hitDir = new THREE.Vector3(dx, 0, dz).normalize();
            o.sound?.('knife', hitPos, 0.55);
            o.fx?.sparks?.(hitPos, null, 'bot', 8, 2.8);
            const hostSim = !o.isMp() || !o.isGuest();
            if (nearest.kind === 'bot' && nearest.ref?.alive) {
              if (m.ownerIsLocal) {
                o.damageBot(nearest.ref, NECRO_SWORD_HIT_DMG, false, hitDir, p, { weaponName: 'СКЕЛЕТ-МЕЧНИК', hitFeedback: false });
              } else if (hostSim) {
                o.hurtBotDirect?.(nearest.ref, NECRO_SWORD_HIT_DMG, hitDir, p);
              }
            } else if (nearest.kind === 'minion' && nearest.ref?.alive) {
              damageMinion(nearest.ref, NECRO_SWORD_HIT_DMG);
            } else if (nearest.kind === 'local') {
              if (m.team !== o.myTeam()) o.hurtLocal?.(NECRO_SWORD_HIT_DMG, 'necro_sword');
            } else if (nearest.kind === 'remote') {
              if (m.ownerIsLocal) o.damageRemote?.(NECRO_SWORD_HIT_DMG, 'СКЕЛЕТ-МЕЧНИК', false, nearest.ref);
            }
          }
        } else {
          followNecromancer();
        }
      } else if (m.kind === 'dynamite') {
        // 1) DYNAMITE KAMIKAZE: escorts Necromancer until seeing an enemy, then sprints at them & explodes < 2 m for 150 dmg!
        if (visibleTarget) {
          m.aggro = true;
          m.lastSeen = { x: visibleTarget.pos.x, z: visibleTarget.pos.z };
          m.chaseElapsed = 0;
          const horizDist = Math.hypot(visibleTarget.pos.x - p.x, visibleTarget.pos.z - p.z);
          if (horizDist < DYNAMITE_DETONATE_RANGE || visibleDist < DYNAMITE_DETONATE_RANGE) {
            explodeDynamite(m);
            continue;
          }
          stepPath(m, m.lastSeen, dt, 1.0);
        } else if (m.aggro && m.lastSeen) {
          m.chaseElapsed += dt;
          const distLast = Math.hypot(p.x - m.lastSeen.x, p.z - m.lastSeen.z);
          if (distLast < 1.6 || m.chaseElapsed > 10) {
            m.aggro = false;
            m.lastSeen = null;
            m.path = [];
            m.baseYaw = m.g.rotation.y;
          } else {
            stepPath(m, m.lastSeen, dt, 1.0);
          }
        } else {
          followNecromancer();
        }
      } else if (m.kind === 'shield') {
        // 2) RIOT SHIELD GUARDIAN: stays close to the Necromancer, standing with its BACK to the Necromancer and impenetrable shield facing outward/threats!
        if (ownerPos) {
          const shieldPeers = minions.filter((x) => x.alive && x.team === m.team && x.kind === 'shield');
          const peerIdx = Math.max(0, shieldPeers.indexOf(m));
          const lateralOffset = (peerIdx - (shieldPeers.length - 1) * 0.5) * 1.25;

          // Determine threat direction from owner (nearest visible enemy, else owner's look direction).
          let protectDir;
          if (visibleTarget) {
            protectDir = new THREE.Vector3(visibleTarget.pos.x - ownerPos.x, 0, visibleTarget.pos.z - ownerPos.z);
          } else if (m.ownerIsLocal) {
            protectDir = o.camera.getWorldDirection(new THREE.Vector3());
            protectDir.y = 0;
          } else {
            protectDir = new THREE.Vector3(Math.sin(m.baseYaw), 0, Math.cos(m.baseYaw));
          }
          if (protectDir.lengthSq() < 1e-4) protectDir.set(0, 0, -1);
          protectDir.normalize();
          const sideVec = new THREE.Vector3(-protectDir.z, 0, protectDir.x);

          const desired = {
            x: THREE.MathUtils.clamp(ownerPos.x + protectDir.x * 2.5 + sideVec.x * lateralOffset, -34, 34),
            z: THREE.MathUtils.clamp(ownerPos.z + protectDir.z * 2.5 + sideVec.z * lateralOffset, -34, 34),
          };
          const distToDesired = Math.hypot(desired.x - p.x, desired.z - p.z);
          if (distToDesired > 0.65) {
            stepPath(m, desired, dt, distToDesired > 5 ? 1.2 : 0.95);
          }
          // Always orient BACK to Necromancer (shield facing away from Necromancer / toward threat!).
          const outYaw = Math.atan2(protectDir.x, protectDir.z);
          turnToward(m, outYaw, 7.5, dt);
        }
      } else {
        // 3) MOLOTOV BOMBER: same range/strafe/last-seen chase as standard bots, throwing Barley Molotovs!
        m.molotovCd = Math.max(0, m.molotovCd - dt);
        if (visibleTarget) {
          m.aggro = true;
          m.lastSeen = { x: visibleTarget.pos.x, y: visibleTarget.pos.y, z: visibleTarget.pos.z };
          m.investigateT = 0;
          m.chaseElapsed = 0;
          const dx = visibleTarget.pos.x - p.x, dz = visibleTarget.pos.z - p.z;
          const aimYaw = Math.atan2(dx, dz);
          const err = turnToward(m, aimYaw, 6.0, dt);

          // Strafe left & right while keeping LOS (exact bot combat feel).
          m.strafeT -= dt;
          if (m.strafeT <= 0) {
            m.strafeDir = -m.strafeDir;
            m.strafeT = 0.55 + Math.random() * 0.5;
          }
          const s = m.strafeDir * 3.0 * Math.min(dt, 0.1);
          const nx = p.x + Math.cos(m.g.rotation.y) * s;
          const nz = p.z - Math.sin(m.g.rotation.y) * s;
          if (!o.isBlockedPos?.(nx, nz, p.y)) {
            p.x = nx;
            p.z = nz;
          } else {
            m.strafeDir = -m.strafeDir;
            m.strafeT = 0.45;
          }

          // Throw Molotov (0.35x DPS, -30% from 0.5x) within Molotov range (<= 54 m).
          if (m.molotovCd <= 0 && err < 0.35 && visibleDist <= 54) {
            m.molotovCd = 3.8 + Math.random() * 0.8;
            const startArr = [p.x, p.y + 1.45, p.z];
            const endArr = [visibleTarget.pos.x, Math.max(0, visibleTarget.pos.y), visibleTarget.pos.z];
            o.throwMolotov?.(startArr, endArr, m.team, m.ownerIsLocal, MOLOTOV_MINION_DPS_SCALE);
            if (o.isMp() && m.ownerIsLocal) o.send({ t: 'barleyMolotov', s: startArr, e: endArr, sc: MOLOTOV_MINION_DPS_SCALE });
          }
        } else if (m.aggro && m.lastSeen) {
          // Target went out of sight: chase to last-seen position and look around before relaxing!
          m.chaseElapsed += dt;
          const distLast = Math.hypot(p.x - m.lastSeen.x, p.z - m.lastSeen.z);
          if (distLast > 1.7 && m.chaseElapsed < 14) {
            stepPath(m, m.lastSeen, dt, 1.1);
          } else {
            turnToward(m, m.baseYaw + Math.sin(m.phase * 1.6) * 1.4, 4.5, dt);
            m.investigateT += dt;
            if (m.investigateT >= 1.8 || m.chaseElapsed >= 14) {
              m.aggro = false;
              m.lastSeen = null;
              m.investigateT = 0;
              m.path = [];
            }
          }
        } else {
          // Idle: escort & follow the Necromancer so they stay with you and spot targets as you push!
          followNecromancer();
        }
      }

      // Snap ground elevation & animate leg stride.
      if (o.groundAt) p.y = o.groundAt(p.x, p.z, p.y);
      const moved = Math.hypot(p.x - m.lastPos.x, p.z - m.lastPos.z);
      m.lastPos.copy(p);
      const spd = moved / Math.max(dt, 1e-4);
      m.stride += dt * (spd > 0.2 ? 3 + spd * 1.7 : 0);
      const sw = Math.sin(m.stride) * (spd > 0.2 ? 0.68 : 0);
      m.legs[0].rotation.x = THREE.MathUtils.damp(m.legs[0].rotation.x, -sw, 18, dt);
      m.legs[1].rotation.x = THREE.MathUtils.damp(m.legs[1].rotation.x, sw, 18, dt);
    }
  }

  function shieldMeshes() {
    const out = [];
    for (const m of minions) {
      if (m.alive && m.shieldMesh) {
        m.g.updateMatrixWorld(true);
        out.push(m.shieldMesh);
      }
    }
    return out;
  }

  function minionRoots(excludeTeam = null) {
    const out = [];
    for (const m of minions) {
      if (!m.alive || (excludeTeam && m.team === excludeTeam)) continue;
      m.g.updateMatrixWorld(true);
      out.push(m.g);
    }
    return out;
  }

  // Returns true if a ray from `from` to `to` (e.g. an enemy bot bullet!) is intercepted by a friendly riot shield.
  function blockedByShield(from, to, shooterTeam) {
    const list = shieldMeshes().filter((sm) => sm.userData.necroShield?.team !== shooterTeam);
    if (!list.length) return false;
    const d = to.clone().sub(from);
    const len = d.length();
    if (len < 0.05) return false;
    ray.set(from, d.divideScalar(len));
    ray.far = len;
    const hit = ray.intersectObjects(list, false)[0];
    ray.far = Infinity;
    if (hit) {
      o.fx?.sparks?.(hit.point, null, 'heal', 7, 3.2);
      return hit.point;
    }
    return false;
  }

  // ── X ULTIMATE: CURSED GROUND (CAST RANGE 15 M, ZONE RADIUS 10 M, 10 SWORD SKELETONS OVER 8 S, 40 DPS) ──
  function computeUltZoneCenter() {
    o.camera.updateMatrixWorld(true);
    const eye = o.camera.position;
    const fwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    ray.set(eye, fwd);
    ray.far = NECRO_ULT_CAST_RANGE;
    const hits = o.solids?.length ? ray.intersectObjects(o.solids, false) : [];
    ray.far = Infinity;
    let pt = null;
    if (hits.length) {
      const h = hits[0];
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
      pt = n.y > 0.45 ? h.point.clone() : h.point.clone().addScaledVector(n, 0.65);
    } else if (fwd.y < -0.05) {
      const tFloor = (0 - eye.y) / fwd.y;
      if (tFloor > 0.5 && tFloor <= NECRO_ULT_CAST_RANGE) {
        pt = eye.clone().addScaledVector(fwd, tFloor);
      }
    }
    if (!pt) {
      const horiz = new THREE.Vector3(fwd.x, 0, fwd.z);
      if (horiz.lengthSq() < 1e-4) horiz.set(0, 0, -1);
      horiz.normalize();
      pt = new THREE.Vector3(eye.x + horiz.x * NECRO_ULT_CAST_RANGE, 0, eye.z + horiz.z * NECRO_ULT_CAST_RANGE);
    }
    const dx = pt.x - eye.x;
    const dz = pt.z - eye.z;
    const hd = Math.hypot(dx, dz);
    if (hd > NECRO_ULT_CAST_RANGE) {
      const s = NECRO_ULT_CAST_RANGE / hd;
      pt.x = eye.x + dx * s;
      pt.z = eye.z + dz * s;
    }
    pt.y = o.groundAt ? o.groundAt(pt.x, pt.z, Math.max(0.5, pt.y + 0.5)) : 0;
    return pt;
  }

  function pickZoneSpawnPoints(center, count) {
    const pts = [];
    for (let k = 0; k < count; k++) {
      let chosen = null;
      for (let tries = 0; tries < 14; tries++) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * (NECRO_ULT_RADIUS - 0.75);
        const sx = center.x + Math.cos(ang) * r;
        const sz = center.z + Math.sin(ang) * r;
        if (o.isBlockedPos?.(sx, sz, center.y)) continue;
        const sy = o.groundAt ? o.groundAt(sx, sz, center.y + 0.6) : center.y;
        chosen = { x: Number(sx.toFixed(2)), y: Number(sy.toFixed(2)), z: Number(sz.toFixed(2)), yaw: Number((Math.random() * Math.PI * 2).toFixed(2)) };
        break;
      }
      if (!chosen) {
        chosen = { x: Number(center.x.toFixed(2)), y: Number(center.y.toFixed(2)), z: Number(center.z.toFixed(2)), yaw: 0 };
      }
      pts.push(chosen);
    }
    return pts;
  }

  function spawnUltZone(centerPos, spawnPoints, team, ownerIsLocal) {
    const vis = buildUltZoneVisual(centerPos, team);
    o.scene.add(vis.root);
    o.sound?.('necroSummon', centerPos, 1.0);
    o.fx?.flash?.(centerPos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x26ffaa, 2.8, 0.4);
    ultZones.push({
      center: centerPos.clone(),
      team,
      ownerIsLocal,
      age: 0,
      duration: NECRO_ULT_DURATION,
      spawned: 0,
      spawnPoints,
      vis,
    });
  }

  function castUltZone() {
    const center = computeUltZoneCenter();
    const spawnPoints = pickZoneSpawnPoints(center, NECRO_ULT_COUNT);
    const team = o.myTeam();
    spawnUltZone(center, spawnPoints, team, true);
    if (o.isMp?.()) {
      o.send?.({ t: 'necroUltZone', c: center.toArray(), pts: spawnPoints });
    }
    return true;
  }

  function receiveUltZone(m, team) {
    if (!m || !Array.isArray(m.c) || !Array.isArray(m.pts)) return;
    spawnUltZone(new THREE.Vector3(...m.c), m.pts, team, false);
  }

  function updateUltZones(dt) {
    for (let i = ultZones.length - 1; i >= 0; i--) {
      const z = ultZones[i];
      z.age += dt;
      z.vis.spokes.rotation.y += dt * 0.55;
      const fade = z.age > z.duration - 0.9 ? Math.max(0, (z.duration - z.age) / 0.9) : Math.min(1, z.age / 0.45);
      z.vis.outerMat.opacity = 0.88 * fade;
      z.vis.innerMat.opacity = 0.52 * fade;
      z.vis.fillMat.opacity = 0.48 * fade;
      if (z.vis.wispMat) z.vis.wispMat.opacity = 0.72 * fade;
      // Tombstones rise slowly out of the purple ground on cast and sink smoothly when graveyard expires!
      if (z.vis.tombGroup) {
        const rise = z.age < 0.75 ? Math.min(1, z.age / 0.75) : z.age > z.duration - 0.85 ? Math.max(0, (z.duration - z.age) / 0.85) : 1;
        z.vis.tombGroup.position.y = -1.4 * (1 - rise);
      }
      if (z.vis.wisps) {
        for (const w of z.vis.wisps) {
          const wy = ((z.age * 0.85 + w.phase) % 2.6);
          w.mesh.position.set(
            Math.cos(w.ang + z.age * 0.25) * w.rad,
            0.2 + wy,
            Math.sin(w.ang + z.age * 0.25) * w.rad,
          );
        }
      }

      // Spawn 8 melee sword skeletons randomly digging out of the purple graveyard across 8.0 s!
      const stepDur = z.duration / Math.max(1, z.spawnPoints.length);
      while (z.spawned < z.spawnPoints.length && z.age >= 0.18 + z.spawned * stepDur * 0.92) {
        const pt = z.spawnPoints[z.spawned];
        z.spawned++;
        spawnMinion('sword', pt, pt.yaw || 0, z.team, z.ownerIsLocal, { emergeDur: NECRO_SWORD_EMERGE_DUR });
        o.sound?.('necroSummon', new THREE.Vector3(pt.x, pt.y + 0.4, pt.z), 0.35);
      }

      if (z.age >= z.duration) {
        o.scene.remove(z.vis.root);
        z.vis.root.traverse((c) => {
          if (c.isMesh) {
            c.geometry?.dispose?.();
            c.material?.dispose?.();
          }
        });
        ultZones.splice(i, 1);
      }
    }
  }

  function update(dt) {
    updateOrbs(dt);
    updateUltZones(dt);
    updateMinions(dt);
  }

  function reset() {
    while (orbs.length) removeOrb(orbs.length - 1);
    while (minions.length) removeMinion(minions.length - 1);
    while (ultZones.length) {
      const z = ultZones.pop();
      o.scene.remove(z.vis.root);
    }
  }

  function damageMinionsInRadius(center, radius, dmg, attackerTeam) {
    for (let i = minions.length - 1; i >= 0; i--) {
      const m = minions[i];
      if (!m.alive || m.team === attackerTeam) continue;
      if (m.g.position.distanceTo(center) <= radius) damageMinion(m, dmg);
    }
  }

  function damageMinionsInSphere(center, radius, dmgFn, attackerTeam) {
    for (let i = minions.length - 1; i >= 0; i--) {
      const m = minions[i];
      if (!m.alive || m.team === attackerTeam) continue;
      const d = m.g.position.clone().add(new THREE.Vector3(0, 0.9, 0)).distanceTo(center);
      const n = dmgFn(d);
      if (n > 0) damageMinion(m, n);
    }
  }

  function damageMinionsInBeam(start, end, radius, dmg, attackerTeam) {
    const seg = new THREE.Line3(start, end);
    const cl = new THREE.Vector3();
    for (let i = minions.length - 1; i >= 0; i--) {
      const m = minions[i];
      if (!m.alive || m.team === attackerTeam) continue;
      const mp = m.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
      seg.closestPointToPoint(mp, true, cl);
      if (cl.distanceTo(mp) <= radius) damageMinion(m, dmg);
    }
  }

  function enemyMinions(shooterTeam) {
    const out = [];
    for (const m of minions) {
      if (!m.alive || m.team === shooterTeam) continue;
      out.push({
        minion: m,
        kind: m.kind,
        pos: m.g.position,
        // Shield skeleton's head sits cleanly at y = 1.56 ABOVE the riot shield (y = 0.05..1.38)!
        head: m.g.position.clone().add(new THREE.Vector3(0, 1.56, 0)),
        body: m.g.position.clone().add(new THREE.Vector3(0, 1.05, 0)),
      });
    }
    return out;
  }

  function enemyMinionPoints(shooterTeam) {
    return enemyMinions(shooterTeam).map((e) => e.head);
  }

  return {
    fireStaffOrb,
    fireToyBlasterOrb,
    receiveOrb: (pos, dir, team, kind = 'necro', opts = {}) => spawnOrb(pos, dir, team, false, kind, opts),
    castSummon,
    receiveSummon,
    castUltZone,
    receiveUltZone,
    damageMinion,
    damageMinionsInRadius,
    damageMinionsInSphere,
    damageMinionsInBeam,
    grantMinionShields,
    shieldMeshes,
    minionRoots,
    enemyMinions,
    enemyMinionPoints,
    blockedByShield,
    update,
    reset,
    inspect: () => ({
      orbs: orbs.length,
      ultZones: ultZones.length,
      minions: minions.map((m) => ({ kind: m.kind, hp: m.health, shield: m.shield || 0, team: m.team })),
    }),
  };
}
