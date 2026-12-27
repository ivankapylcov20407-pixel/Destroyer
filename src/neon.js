import { buildKnife } from './echo-weapons.js';
import { buildDesertEagle } from './agent-weapons.js';
// Unified FRAG-style cel-shaded Neon rig with independent hip, knee, and upper-body pivots.
// Exact same proportions, cel outlines, height (0..1.68), and width (~0.80) as all other heroes.
import * as THREE from 'three';

const C = { suit: 0x15334b, jacket: 0x20c9ce, white: 0xeaf6ff, skin: 0xf3bc9b, hair: 0x142a46, glow: 0x43f7ed, pink: 0xed65c1, dark: 0x1b2135 };
const ramp = new THREE.DataTexture(new Uint8Array([92, 92, 92, 255, 150, 150, 150, 255, 205, 205, 205, 255, 242, 242, 242, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const mat = (color, glow = 0) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive: glow ? color : 0x000000, emissiveIntensity: glow });
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1b2135, side: THREE.BackSide });

function mesh(parent, geo, material, p = [0, 0, 0], rot = null, scale = null, outline = 0.018) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...p);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  if (outline) {
    const ol = new THREE.Mesh(geo, outlineMat);
    geo.computeBoundingSphere();
    ol.scale.setScalar(1 + outline / Math.max(0.03, geo.boundingSphere.radius));
    ol.raycast = () => {};
    m.add(ol);
  }
  parent.add(m);
  return m;
}

export function buildShotgun() {
  const root = new THREE.Group(), dark = mat(0x172339), white = mat(0xcddfe9), teal = mat(C.jacket), glow = mat(C.glow, 0.45);
  mesh(root, new THREE.BoxGeometry(0.13, 0.14, 0.43), dark, [0, 0, 0], null, null, 0);
  mesh(root, new THREE.BoxGeometry(0.12, 0.12, 0.3), teal, [0, 0.005, -0.32], [0.14, 0, 0], null, 0);
  mesh(root, new THREE.BoxGeometry(0.065, 0.2, 0.09), dark, [0, -0.13, -0.12], [-0.22, 0, 0], null, 0);
  mesh(root, new THREE.CylinderGeometry(0.035, 0.035, 0.52, 10), dark, [0, 0.035, 0.4], [Math.PI / 2, 0, 0], null, 0);
  mesh(root, new THREE.CylinderGeometry(0.022, 0.022, 0.48, 10), white, [0, -0.035, 0.38], [Math.PI / 2, 0, 0], null, 0);
  const pump = new THREE.Group();
  pump.name = 'ShotgunPump';
  pump.position.set(0, -0.045, 0.34);
  root.add(pump);
  mesh(pump, new THREE.BoxGeometry(0.14, 0.12, 0.23), teal, [0, 0, 0], null, null, 0);
  for (let i = 0; i < 4; i++) mesh(pump, new THREE.BoxGeometry(0.148, 0.015, 0.014), dark, [0, -0.025, -0.075 + i * 0.05], null, null, 0);
  mesh(root, new THREE.BoxGeometry(0.07, 0.018, 0.29), white, [0, 0.09, 0.08], null, null, 0);
  mesh(root, new THREE.BoxGeometry(0.018, 0.032, 0.23), glow, [0.071, 0.02, -0.02], null, null, 0);
  mesh(root, new THREE.CylinderGeometry(0.047, 0.047, 0.045, 10), teal, [0, 0.035, 0.675], [Math.PI / 2, 0, 0], null, 0);
  for (const x of [-0.035, 0.035]) mesh(root, new THREE.BoxGeometry(0.012, 0.055, 0.025), dark, [x, 0.13, -0.15], null, null, 0);
  root.name = 'SG-8';
  return root;
}

function pistolModel() {
  const g = new THREE.Group(), dark = mat(C.suit), teal = mat(C.jacket);
  mesh(g, new THREE.BoxGeometry(0.075, 0.085, 0.27), teal, [0, 0, 0.09], null, null, 0);
  mesh(g, new THREE.BoxGeometry(0.06, 0.14, 0.07), dark, [0, -0.095, 0], [-0.2, 0, 0], null, 0);
  return g;
}

export function buildNeonRig() {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), aim = new THREE.Group();
  const suit = mat(C.suit), jacket = mat(C.jacket), skin = mat(C.skin), hair = mat(C.hair), white = mat(C.white), glow = mat(C.glow, 0.7), pink = mat(C.pink), dark = mat(C.dark);
  // Canonical FRAG local coordinates: head scaled 0.7x (-30% smaller visual & hitbox).
  root.add(body, head, aim);
  head.position.y = 1.24;
  head.scale.setScalar(0.7);
  aim.position.y = 0.92;

  const hips = new THREE.Group();
  body.add(hips);
  // Belt + short chunky torso matching heroes.js.
  mesh(hips, new THREE.BoxGeometry(0.4, 0.1, 0.27), dark, [0, 0.56, 0]);
  mesh(hips, new THREE.BoxGeometry(0.08, 0.06, 0.02), glow, [0, 0.56, 0.14], null, null, 0);
  mesh(body, new THREE.CapsuleGeometry(0.2, 0.13, 4, 12), jacket, [0, 0.78, 0], null, [1.08, 1, 0.74], 0.018);
  mesh(body, new THREE.BoxGeometry(0.09, 0.24, 0.02), suit, [0, 0.79, 0.145], null, null, 0);
  mesh(body, new THREE.BoxGeometry(0.022, 0.22, 0.025), glow, [0, 0.79, 0.154], null, null, 0);
  mesh(body, new THREE.TorusGeometry(0.12, 0.035, 8, 18), white, [0, 0.99, 0], [Math.PI / 2, 0, 0]);
  mesh(body, new THREE.BoxGeometry(0.36, 0.36, 0.13), suit, [0, 0.80, -0.22]);
  for (const side of [-1, 1]) {
    mesh(body, new THREE.SphereGeometry(0.105, 10, 8), jacket, [side * 0.29, 0.97, 0]);
    mesh(body, new THREE.BoxGeometry(0.07, 0.04, 0.11), glow, [side * 0.29, 1.03, 0], null, null, 0);
  }

  // Short chunky articulated legs & boots matching heroes.js (y = 0..0.54).
  const knees = [];
  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.12, 0.50, 0);
    root.add(hip);
    mesh(hip, new THREE.CapsuleGeometry(0.095, 0.14, 4, 10), suit, [0, -0.10, 0], null, null, 0.015);
    const knee = new THREE.Group();
    knee.position.y = -0.21;
    hip.add(knee);
    knees.push(knee);
    mesh(knee, new THREE.BoxGeometry(0.11, 0.08, 0.05), white, [0, 0.02, 0.085]);
    mesh(knee, new THREE.CapsuleGeometry(0.088, 0.12, 4, 10), suit, [0, -0.09, 0], null, null, 0.015);
    mesh(knee, new THREE.BoxGeometry(0.17, 0.13, 0.27), dark, [0, -0.225, 0.03]);
    mesh(knee, new THREE.BoxGeometry(0.176, 0.03, 0.276), glow, [0, -0.155, 0.03], null, null, 0);
    return hip;
  });

  // Big FRAG-proportioned stylized toon head (r=0.36, centered at y=1.33 -> top 1.68).
  mesh(head, new THREE.IcosahedronGeometry(0.355, 1), hair, [0, 0.01, -0.01], null, [1.0, 0.93, 1.02], 0.02);
  mesh(head, new THREE.SphereGeometry(0.24, 14, 10), skin, [0, -0.12, 0.2], null, [1, 0.82, 0.76], 0);
  for (const side of [-1, 1]) {
    mesh(head, new THREE.SphereGeometry(0.05, 10, 8), white, [side * 0.095, -0.04, 0.355], null, [1, 0.88, 0.35], 0);
    mesh(head, new THREE.SphereGeometry(0.032, 10, 8), mat(0x168f9f), [side * 0.095, -0.04, 0.372], null, [0.85, 0.95, 0.35], 0);
    mesh(head, new THREE.BoxGeometry(0.09, 0.018, 0.02), hair, [side * 0.095, 0.025, 0.355], [0, 0, side * -0.08], null, 0);
    mesh(head, new THREE.BoxGeometry(0.07, 0.2, 0.22), white, [side * 0.35, -0.01, -0.01], null, null, 0.015);
    mesh(head, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10), glow, [side * 0.39, -0.01, -0.01], [0, 0, Math.PI / 2], null, 0);
  }
  mesh(head, new THREE.TorusGeometry(0.04, 0.01, 4, 12, Math.PI), mat(0xca7181), [0, -0.20, 0.374], [0, 0, Math.PI], null, 0);
  mesh(head, new THREE.BoxGeometry(0.32, 0.09, 0.14), jacket, [-0.04, 0.17, 0.24], [0.22, 0, -0.12], null, 0.012);
  mesh(head, new THREE.BoxGeometry(0.12, 0.035, 0.04), pink, [-0.18, 0.14, 0.30], [0, 0, 0.2], null, 0);

  const tail = new THREE.Group();
  tail.position.set(0, -0.05, -0.37);
  head.add(tail);
  mesh(tail, new THREE.TorusGeometry(0.075, 0.022, 6, 14), pink, [0, 0, 0], [0.3, 0, 0], null, 0);
  mesh(tail, new THREE.IcosahedronGeometry(0.11, 0), hair, [0, -0.08, -0.08], null, [1, 1.1, 1], 0.014);
  mesh(tail, new THREE.IcosahedronGeometry(0.095, 0), jacket, [0, -0.22, -0.14], null, [1, 1.15, 1], 0.014);
  mesh(tail, new THREE.ConeGeometry(0.075, 0.2, 5), hair, [0, -0.36, -0.16], [Math.PI + 0.2, 0, 0], null, 0.014);

  const poses = {};
  for (const pose of ['rifle', 'pistol', 'dual']) {
    const group = new THREE.Group();
    aim.add(group);
    poses[pose] = group;
    for (const side of [-1, 1]) {
      const h = pose === 'pistol' ? [side > 0 ? 0.14 : -0.04, -0.10, 0.34] : [side > 0 ? 0.15 : -0.05, -0.10, side > 0 ? 0.30 : 0.48];
      const a = new THREE.Vector3(side * 0.29, 0.05, 0), b = new THREE.Vector3(side * 0.34, -0.14, 0.12), c = new THREE.Vector3(...h);
      for (const [A, B] of [[a, b], [b, c]]) {
        const d = B.clone().sub(A);
        const m = mesh(group, new THREE.CapsuleGeometry(0.068, Math.max(0.01, d.length() - 0.08), 4, 8), jacket, A.clone().add(B).multiplyScalar(0.5).toArray(), null, null, 0.014);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      }
      mesh(group, new THREE.SphereGeometry(0.066, 10, 8), white, h);
    }
  }

  const shotgun = buildShotgun();
  shotgun.scale.setScalar(0.7);
  shotgun.position.set(0.05, -0.06, 0.28);
  aim.add(shotgun);
  const knife = buildKnife();
  knife.scale.setScalar(0.8);
  knife.position.set(0.06, -0.06, 0.36);
  aim.add(knife);
  const pistol = buildDesertEagle();
  pistol.scale.setScalar(1.25);
  pistol.position.set(0.06, -0.05, 0.36);
  aim.add(pistol);
  const rifle = new THREE.Group(), sniper = new THREE.Group();
  const flash = mesh(aim, new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd18b, transparent: true, opacity: 0.9 }), [0, 0, 0], null, null, 0);
  flash.visible = false;
  flash.raycast = () => {};

  const rig = { root, legs, knees, body, hips, head, aim, poses, shotgun, pistol, knife, rifle, sniper, flash, flames: [], blasters: [], dualSide: 0, tail };
  root.userData.flames = [];
  root.userData.neonRig = rig;
  head.traverse((o) => { if (o.isMesh) o.userData.isHead = true; });
  setNeonWeapon(rig, 4);
  return rig;
}

export function setNeonWeapon(rig, w) {
  rig.shotgun.visible = w === 4;
  rig.pistol.visible = w === 26;
  rig.knife.visible = w === 8;
  for (const [name, group] of Object.entries(rig.poses)) group.visible = name === (w === 8 || w === 26 ? 'pistol' : 'rifle');
}

export function animateNeon(rig, t, slide = 0, moving = false, dt = 1 / 30, pitch = 0) {
  const damp = (a, b) => THREE.MathUtils.damp(a, b, 18, dt);
  rig.body.position.y = damp(rig.body.position.y, -0.32 * slide);
  rig.body.rotation.x = damp(rig.body.rotation.x, 0);
  rig.head.position.y = damp(rig.head.position.y, 1.24 - 0.32 * slide + Math.sin(t * 2.3) * 0.008 * (1 - slide));
  rig.head.rotation.x = pitch * 0.35;
  rig.aim.position.y = damp(rig.aim.position.y, 0.92 - 0.34 * slide);
  rig.aim.rotation.x = pitch;
  rig.aim.rotation.z = damp(rig.aim.rotation.z, -0.16 * slide);
  rig.tail.rotation.x = Math.sin(t * 4) * 0.055 + slide * 0.7;
  rig.legs.forEach((leg, i) => {
    const thigh = i ? -1.2 : 0.75, bend = i ? 1.6 : 0.65;
    const planted = 0.21 * Math.cos(thigh) + 0.23 * Math.cos(thigh + bend) + 0.06;
    leg.position.y = damp(leg.position.y, 0.50 * (1 - slide) + planted * slide);
    const walk = moving ? Math.sin(t * 10 + (i ? Math.PI : 0)) * 0.55 : 0;
    leg.rotation.x = damp(leg.rotation.x, slide * thigh + (1 - slide) * walk);
    rig.knees[i].rotation.x = damp(rig.knees[i].rotation.x, slide * bend + (1 - slide) * Math.max(0, -walk) * 0.65);
  });
}
