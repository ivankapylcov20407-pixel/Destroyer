import{buildLmg}from'./echo-weapons.js';
import { buildPulseRifle } from './pulse-rifle.js';
import { buildSmg } from './smg.js';
// Hero models for the character select (stylized low-poly, FRAG-like proportions: big head, short torso).
import * as THREE from 'three';
import { buildNeonRig, animateNeon } from './neon.js';
import { HEROES, SPECIAL_HEROES } from './roster.js';
import { buildSoloAgentHero } from './agent-heroes.js';

export const PALETTE = {
  yellow: 0xffb800,
  orange: 0xff4500,
  black: 0x222222,
  white: 0xffffff,
  cyan: 0x33f5ff,
  blue: 0x2a7fff,
};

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
export const toon = (c, o = {}) =>
  new THREE.MeshToonMaterial({
    color: c,
    gradientMap: ramp,
    flatShading: !!o.flat,
    emissive: o.e ? (o.ec ?? c) : 0x000000,
    emissiveIntensity: o.e || 0,
  });
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1b2135, side: THREE.BackSide });

// Adds a mesh with an optional cel outline (a slightly bigger back-face copy).
export function part(parent, geo, material, pos, rot, scale, outline = 0.02) {
  const m = new THREE.Mesh(geo, material);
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
export function limb(parent, a, b, r, material) {
  const A = new THREE.Vector3(...a),
    B = new THREE.Vector3(...b),
    d = B.clone().sub(A),
    len = d.length();
  const m = part(
    parent,
    new THREE.CapsuleGeometry(r, len, 4, 10),
    material,
    null,
    null,
    null,
    new THREE.CapsuleGeometry(r + 0.016, len, 4, 10),
  );
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

// Translucent gradient flame: opaque yellow at the nozzle, fading orange at the tip.
export function flameCone(r, h, inner) {
  const geo = new THREE.ConeGeometry(r, h, 14, 8, true);
  geo.rotateX(Math.PI);
  geo.translate(0, -h / 2, 0);
  const pos = geo.attributes.position,
    col = new Float32Array(pos.count * 4),
    a = new THREE.Color(inner ? 0xfff6c8 : 0xffe14a),
    b = new THREE.Color(inner ? 0xffb800 : 0xff4500),
    c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(-pos.getY(i) / h, 0, 1);
    c.copy(a).lerp(b, t);
    col.set([c.r, c.g, c.b, Math.pow(1 - t, 1.3) * (inner ? 1 : 0.75)], i * 4);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
}

// Compact futuristic blaster (white / blue / orange), points along +z.
export function buildBlaster() {
  const g = new THREE.Group(),
    W = toon(PALETTE.white),
    B = toon(PALETTE.blue),
    O = toon(0xff6a1a, { e: 0.3 }),
    C = toon(PALETTE.cyan, { e: 1.3 });
  part(g, new THREE.BoxGeometry(0.075, 0.085, 0.24), W, [0, 0.03, 0.04]);
  part(g, new THREE.BoxGeometry(0.08, 0.026, 0.17), B, [0, 0.084, 0.03]);
  part(g, new THREE.CylinderGeometry(0.03, 0.034, 0.06, 8), O, [0, 0.035, 0.18], [Math.PI / 2, 0, 0]);
  part(g, new THREE.BoxGeometry(0.06, 0.13, 0.07), B, [0, -0.06, -0.04], [0.3, 0, 0]);
  part(g, new THREE.BoxGeometry(0.012, 0.03, 0.1), C, [0.043, 0.03, 0.03], null, null, 0);
  part(g, new THREE.BoxGeometry(0.012, 0.03, 0.1), C, [-0.043, 0.03, 0.03], null, null, 0);
  return g;
}

export function buildHero(type) {
  if (['milli', '6luX4', 'bibi', 'barley', 'necromancer', 'kufer', 'skye', 'dinoded', 'icemage', 'tesak', 'alchemist', 'mortis', 'barrel', 'ricochet', 'fade', 'fortune', 'brock'].includes(type)) return buildSoloAgentHero(type);
  if (type === 'neon') return buildNeonRig().root;
  const jet = type === 'jet', dual = jet || type === 'volt',
    g = new THREE.Group(),
    flames = [];
  const suit = toon(HEROES[type]?.color ?? 0x2f6fd6),
    dark = toon(PALETTE.black),
    white = toon(PALETTE.white),
    skin = toon(0xf4c7a5);
  const helmetM = toon(jet ? PALETTE.orange : 0xe8edf3, { flat: true }),
    accent = toon(jet ? PALETTE.orange : 0xff7a1a),
    metal = toon(0xa3adb8, { flat: true }),
    cyan = toon(PALETTE.cyan, { e: 1.6 });
  // Legs: short, chunky, black boots, black tech markings on the pants.
  for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(0.17, 0.13, 0.27), dark, [s * 0.12, 0.065, 0.03]);
    part(g, new THREE.BoxGeometry(0.176, 0.03, 0.276), accent, [s * 0.12, 0.135, 0.03], null, null, 0);
    limb(g, [s * 0.12, 0.22, 0], [s * 0.12, 0.48, 0], 0.095, suit);
    part(g, new THREE.BoxGeometry(0.11, 0.09, 0.05), white, [s * 0.12, 0.3, 0.088]);
    part(g, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), dark, [s * 0.12, 0.43, 0], null, null, 0);
    part(g, new THREE.BoxGeometry(0.012, 0.12, 0.05), dark, [s * 0.217, 0.36, 0], null, null, 0);
    part(g, new THREE.BoxGeometry(0.012, 0.03, 0.03), dark, [s * 0.217, 0.26, 0.02], null, null, 0);
  }
  // Belt + short torso.
  part(g, new THREE.BoxGeometry(0.4, 0.1, 0.27), dark, [0, 0.56, 0]);
  part(g, new THREE.BoxGeometry(0.08, 0.06, 0.02), accent, [0, 0.56, 0.14], null, null, 0);
  part(g, new THREE.CapsuleGeometry(0.2, 0.13, 4, 12), suit, [0, 0.78, 0], null, [1.08, 1, 0.74], 0.018);
  part(g, new THREE.TorusGeometry(0.12, 0.035, 8, 18), white, [0, 0.99, 0], [Math.PI / 2, 0, 0]);
  part(g, new THREE.BoxGeometry(0.014, 0.24, 0.012), dark, [0, 0.79, 0.152], null, null, 0);
  part(g, new THREE.BoxGeometry(0.09, 0.055, 0.02), accent, [0.09, 0.87, 0.145], null, null, 0);
  part(g, new THREE.BoxGeometry(0.06, 0.012, 0.02), dark, [-0.09, 0.88, 0.145], null, null, 0);
  part(g, new THREE.BoxGeometry(0.06, 0.012, 0.02), dark, [-0.09, 0.855, 0.145], null, null, 0);
  // Arms reaching forward to the weapons; black markings on the sleeves.
  const hands = dual
    ? [
        [-0.27, 0.82, 0.33],
        [0.27, 0.82, 0.33],
      ]
    : [
        [-0.05, 0.86, 0.48],
        [0.15, 0.8, 0.3],
      ];
  [-1, 1].forEach((s, i) => {
    const sh = [s * 0.29, 0.97, 0],
      el = [s * 0.34, 0.78, 0.12],
      h = hands[i];
    part(g, new THREE.SphereGeometry(0.105, 10, 8), suit, sh);
    limb(g, sh, el, 0.072, suit);
    limb(g, el, h, 0.066, suit);
    part(
      g,
      new THREE.CylinderGeometry(0.078, 0.078, 0.028, 10),
      dark,
      [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2, (sh[2] + el[2]) / 2],
      [0.5, 0, s * 0.2],
      null,
      0,
    );
    part(g, new THREE.BoxGeometry(0.012, 0.07, 0.05), dark, [s * 0.4, 0.9, 0.04], null, null, 0);
    part(g, new THREE.SphereGeometry(0.066, 10, 8), white, h);
  });
  if (dual)
    for (const s of [-1, 1]) {
      const b = buildBlaster();
      b.position.set(s * 0.27, 0.86, 0.38);
      g.add(b);
    }
  else if (type === 'pulse') {
    const dmr=buildPulseRifle();dmr.position.set(.05,.86,.38);dmr.rotation.y=-.15;g.add(dmr);
  } else if(type==='echo'){const lmg=buildLmg();lmg.position.set(.05,.86,.38);lmg.scale.setScalar(.8);lmg.rotation.y=-.15;g.add(lmg);
  } else if(type==='nova'){const smg=buildSmg();smg.position.set(.05,.86,.38);smg.rotation.y=-.15;g.add(smg);
  } else {
    const rifle = new THREE.Group();
    part(rifle, new THREE.BoxGeometry(0.08, 0.12, 0.62), toon(0x3a4350), [0, 0, 0]);
    part(rifle, new THREE.BoxGeometry(0.085, 0.03, 0.4), toon(PALETTE.cyan, { e: 1 }), [0, 0.07, 0.05], null, null, 0);
    part(rifle, new THREE.BoxGeometry(0.06, 0.16, 0.08), dark, [0, -0.12, -0.06], [0.25, 0, 0]);
    part(rifle, new THREE.CylinderGeometry(0.022, 0.022, 0.2, 8), toon(0x8a939c), [0, 0.01, 0.4], [Math.PI / 2, 0, 0]);
    if (type === 'engineer') {
      rifle.scale.z = 1.35;
      part(rifle, new THREE.CylinderGeometry(0.045, 0.045, 0.19, 10), dark, [0, 0.14, 0], [Math.PI / 2, 0, 0]);
    }
    rifle.position.set(0.05, 0.86, 0.38);
    rifle.rotation.y = -0.15;
    g.add(rifle);
  }
  // Head group pivoted at neck (y=1.03) and scaled 0.7x (-30% smaller visual & hitbox!).
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.03, 0);
  headPivot.scale.setScalar(0.7);
  const headWrap = new THREE.Group();
  headWrap.position.set(0, -1.03, 0);
  headPivot.add(headWrap);
  g.add(headPivot);
  part(headWrap, new THREE.IcosahedronGeometry(0.36, 1), helmetM, [0, 1.33, 0], null, [1, 0.93, 1.02], 0.02);
  part(headWrap, new THREE.SphereGeometry(0.24, 14, 10), skin, [0, 1.2, 0.2], null, [1, 0.78, 0.75], 0);
  part(headWrap, new THREE.TorusGeometry(0.04, 0.009, 4, 12, Math.PI), dark, [0, 1.12, 0.376], [0, 0, Math.PI], null, 0);
  for (const s of [-1, 1]) {
    part(headWrap, new THREE.BoxGeometry(0.07, 0.2, 0.22), white, [s * 0.35, 1.32, -0.01], null, null, 0.015);
    part(
      headWrap,
      new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10),
      accent,
      [s * 0.39, 1.32, -0.01],
      [0, 0, Math.PI / 2],
      null,
      0,
    );
  }
  part(headWrap, new THREE.BoxGeometry(0.08, 0.06, 0.42), white, [0, 1.65, -0.02], null, null, 0.015);
  if (jet) {
    for (const s of [-1, 1]) {
      part(headWrap, new THREE.TorusGeometry(0.1, 0.026, 8, 22), white, [s * 0.13, 1.36, 0.35]);
      part(
        headWrap,
        new THREE.CylinderGeometry(0.088, 0.088, 0.04, 22),
        white,
        [s * 0.13, 1.36, 0.35],
        [Math.PI / 2, 0, 0],
        null,
        0,
      );
      part(
        headWrap,
        new THREE.CylinderGeometry(0.048, 0.048, 0.012, 18),
        toon(0x1b2135),
        [s * 0.13 + s * -0.012, 1.35, 0.372],
        [Math.PI / 2, 0, 0],
        null,
        0,
      );
      part(
        headWrap,
        new THREE.SphereGeometry(0.016, 8, 6),
        toon(PALETTE.white, { e: 0.6 }),
        [s * 0.13 + 0.02, 1.375, 0.381],
        null,
        null,
        0,
      );
    }
  } else part(headWrap, new THREE.BoxGeometry(0.46, 0.1, 0.1), cyan, [0, 1.36, 0.3], null, null, 0.015);
  if (jet) {
    // Red hair: strands at the temples and a ponytail out of the back of the helmet.
    const hair = toon(0xc72d16, { flat: true }),
      hair2 = toon(0xe24a1f, { flat: true });
    for (const s of [-1, 1]) {
      part(headWrap, new THREE.ConeGeometry(0.055, 0.2, 5), hair, [s * 0.27, 1.12, 0.19], [0.15, 0, s * -0.25], null, 0.012);
      part(headWrap, new THREE.ConeGeometry(0.045, 0.15, 5), hair2, [s * 0.22, 1.1, 0.25], [0.25, 0, s * -0.1], null, 0.012);
    }
    part(headWrap, new THREE.TorusGeometry(0.075, 0.022, 6, 14), white, [0, 1.25, -0.38], [0.3, 0, 0], null, 0);
    part(headWrap, new THREE.IcosahedronGeometry(0.11, 0), hair, [0, 1.17, -0.46], null, [1, 1.1, 1], 0.014);
    part(headWrap, new THREE.IcosahedronGeometry(0.095, 0), hair2, [0, 1.03, -0.52], null, [1, 1.15, 1], 0.014);
    part(headWrap, new THREE.ConeGeometry(0.075, 0.2, 5), hair, [0, 0.88, -0.54], [Math.PI + 0.2, 0, 0], null, 0.014);
  }
  headPivot.traverse((o) => { if (o.isMesh) o.userData.isHead = true; });
  if (jet) {
    // Jetpack: metal body, black tanks with white straps, radiator grille, antenna, neon cable, nozzles + flames.
    part(g, new THREE.BoxGeometry(0.44, 0.44, 0.16), metal, [0, 0.84, -0.26]);
    for (const s of [-1, 1]) {
      part(g, new THREE.CylinderGeometry(0.095, 0.095, 0.5, 12), dark, [s * 0.14, 0.82, -0.4]);
      part(
        g,
        new THREE.SphereGeometry(0.095, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        dark,
        [s * 0.14, 1.07, -0.4],
        null,
        null,
        0,
      );
      for (const y of [0.68, 0.96])
        part(g, new THREE.TorusGeometry(0.1, 0.016, 6, 18), white, [s * 0.14, y, -0.4], [Math.PI / 2, 0, 0], null, 0);
      part(g, new THREE.CylinderGeometry(0.06, 0.085, 0.1, 12), metal, [s * 0.14, 0.52, -0.4]);
      const f = new THREE.Group();
      f.position.set(s * 0.14, 0.47, -0.4);
      f.add(flameCone(0.085, 0.55, false), flameCone(0.048, 0.34, true));
      g.add(f);
      flames.push(f);
    }
    part(g, new THREE.BoxGeometry(0.38, 0.08, 0.2), dark, [0, 1.1, -0.3]);
    for (let i = 0; i < 5; i++)
      part(g, new THREE.BoxGeometry(0.014, 0.014, 0.17), metal, [-0.12 + i * 0.06, 1.147, -0.3], null, null, 0);
    part(g, new THREE.CylinderGeometry(0.007, 0.007, 0.44, 5), dark, [0.17, 1.36, -0.34], [0, 0, -0.12], null, 0);
    part(g, new THREE.SphereGeometry(0.022, 8, 6), toon(0xff3348, { e: 1.2 }), [0.197, 1.58, -0.34], null, null, 0);
    const cable = new THREE.CatmullRomCurve3(
      [
        [-0.2, 0.95, -0.33],
        [-0.38, 1.0, -0.16],
        [-0.4, 0.86, 0.06],
        [-0.3, 0.84, 0.28],
      ].map((p) => new THREE.Vector3(...p)),
    );
    part(g, new THREE.TubeGeometry(cable, 30, 0.018, 6), cyan, null, null, null, 0);
  } else part(g, new THREE.BoxGeometry(0.36, 0.4, 0.14), toon(0x39424f), [0, 0.82, -0.24]);
  decorateHero(g, type);
  g.userData.flames = flames;
  return g;
}

export function animateHero(g, t) {
  if (g.userData.neonRig) {
    const phase = g.userData.previewSlideUntil ? Math.max(0, g.userData.previewSlideUntil - t) : 0;
    const elapsed = .85 - phase;
    const amount = phase > 0 ? Math.min(1, elapsed / .1, phase / .16) : 0;
    animateNeon(g.userData.neonRig, t, amount); return;
  }
  g.userData.flames.forEach((f, i) => {
    const k = 1 + Math.sin(t * 31 + i * 2.1) * 0.14 + Math.sin(t * 57 + i) * 0.08;
    f.scale.set(1 + (k - 1) * 0.4, k, 1 + (k - 1) * 0.4);
  });
}

// Rotating 3D preview for the character-select menu (own small renderer).
export function createPreview(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 1.32, 6.2);
  camera.lookAt(0, 0.90, 0);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0x4a4f78, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(2.5, 4, 3);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x6ff0ff, 1.3);
  rim.position.set(-3, 2, -3);
  scene.add(rim);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.96, 0.08, 40), toon(0xeef3f8));
  pad.material = toon(0x26394d);
  pad.position.y = -0.04;
  scene.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.02, 6, 64), toon(PALETTE.cyan, { e: 1.5 }));
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
  const heroes = {};
  const getHero = name => {
    if (!heroes[name]) { heroes[name] = buildHero(name); scene.add(heroes[name]); }
    return heroes[name];
  };
  getHero('jet');
  let current = 'jet',
    running = true,
    yaw = 0.6,
    last = null,
    idle = 0,
    prev = performance.now(),
    w0 = 0,
    h0 = 0;
  const setHero = (h) => {
    current = Object.hasOwn(HEROES, h) ? h : 'jet';
    getHero(current);
    for (const [k, m] of Object.entries(heroes)) m.visible = k === current;
  };
  setHero(current);
  const pointerDown = (e) => {
    last = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };
  canvas.addEventListener('pointerdown', pointerDown);
  const pointerMove = (e) => {
    if (last !== null) {
      yaw += (e.clientX - last) * 0.012;
      last = e.clientX;
      idle = 1.5;
    }
  };
  canvas.addEventListener('pointermove', pointerMove);
  const pointerUp = () => { last = null; };
  canvas.addEventListener('pointerup', pointerUp);
  let frameId = 0, lastDraw = 0;
  const frame = (t) => {
    if (!running) return;
    frameId = requestAnimationFrame(frame);
    if (document.hidden || t - lastDraw < 1000 / 30) return;
    lastDraw = t;
    const dt = Math.min(0.05, Math.max(0, (t - prev) / 1000));
    prev = t;
    const w = canvas.clientWidth || 300,
      h = canvas.clientHeight || 330;
    if (w !== w0 || h !== h0) {
      w0 = w;
      h0 = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    idle = Math.max(0, idle - dt);
    if (!idle && last === null) yaw += dt * 0.55;
    const m = heroes[current];
    m.rotation.y = yaw;
    m.position.y = (current === 'jet' ? 0.12 : 0) + Math.sin(t * 0.0022) * 0.025;
    animateHero(m, t / 1000);
    renderer.render(scene, camera);
  };
  // Render initial frame synchronously once layout exists so the preview never flashes blank
  try {
    const iw = canvas.clientWidth || 300, ih = canvas.clientHeight || 330;
    w0 = iw; h0 = ih;
    renderer.setSize(iw, ih, false);
    camera.aspect = iw / ih;
    camera.updateProjectionMatrix();
    const m0 = heroes[current];
    if (m0) {
      m0.rotation.y = yaw;
      m0.position.y = current === 'jet' ? 0.12 : 0;
    }
    renderer.render(scene, camera);
  } catch {}
  frameId = requestAnimationFrame(frame);
  return {
    setHero(h) {
      setHero(h);
      try {
        const m = heroes[current];
        if (m) {
          m.rotation.y = yaw;
          m.position.y = current === 'jet' ? 0.12 : 0;
        }
        renderer.render(scene, camera);
      } catch {}
    },
    playSlide() { const m=heroes[current]; if(m?.userData.neonRig) m.userData.previewSlideUntil=performance.now()/1000+.85; },
    heroes,
    dispose() {
      running = false;
      cancelAnimationFrame(frameId);
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerup', pointerUp);
      const geometries = new Set(), materials = new Set();
      scene.traverse(o => {
        if (o.isMesh) {
          geometries.add(o.geometry);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!m || m === outlineMat) continue;
            // Never dispose shared module-level cel-outline materials from agent-heroes.js / materials.js
            if (m.side === THREE.BackSide && m.isMeshBasicMaterial && m.color?.getHex?.() === 0x1b2135) continue;
            materials.add(m);
          }
        }
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}

// Repaints a cloned pistol viewmodel into the white / blue / orange blaster colours.
export function recolorBlaster(root) {
  const meshes = [];
  root.traverse((o) => {
    if (o.isMesh) meshes.push(o);
  });
  const vol = (o) => {
    o.geometry.computeBoundingBox();
    const s = o.geometry.boundingBox.getSize(new THREE.Vector3());
    return s.x * s.y * s.z;
  };
  const sorted = [...meshes].sort((a, b) => vol(b) - vol(a));
  for (const o of meshes) {
    const src = Array.isArray(o.material) ? o.material[0] : o.material,
      m = src.clone();
    const lum = src.color ? src.color.r * 0.3 + src.color.g * 0.59 + src.color.b * 0.11 : 0.5,
      rank = sorted.indexOf(o);
    const c = /mag/i.test(o.name)
      ? 0xff6a1a
      : rank === 0
        ? 0xf2f5fa
        : lum < 0.1
          ? PALETTE.blue
          : rank % 2
            ? 0xff6a1a
            : 0xf2f5fa;
    m.color?.setHex(c);
    if ('metalness' in m) {
      m.metalness = 0.1;
      m.roughness = 0.5;
    }
    if (c === 0xff6a1a && m.emissive) {
      m.emissive.setHex(0xff4500);
      m.emissiveIntensity = 0.25;
    }
    o.material = m;
  }
  return root;
}

// Original modular silhouettes, also mounted on the animated network rigs.
export function decorateHero(root, type) {
  if (!SPECIAL_HEROES.includes(type)) return null;
  const g = new THREE.Group();
  g.name = 'HeroIdentity';
  const c = HEROES[type].color, armor = toon(c), dark = toon(0x202b42), white = toon(0xf1f4fa), light = toon(c, {e: 0.65});
  const box = (size, pos, m = armor, rot) => part(g, new THREE.BoxGeometry(...size), m, pos, rot, null, 0.012);
  if(type==='engineer'){box([.43,.36,.24],[0,.95,-.31],dark);for(const side of[-1,1]){box([.18,.24,.3],[side*.32,1.02,0],armor);box([.12,.045,.32],[side*.32,1.15,0],white);box([.06,.35,.08],[side*.15,.96,-.47],white);}box([.48,.12,.15],[0,1.59,.1],armor);box([.28,.13,.06],[0,.8,.18],dark);box([.03,.12,.075],[0,.8,.21],light);
  }else if(type==='echo'){
    box([.43,.32,.2],[0,.92,-.3],dark);for(const side of[-1,1]){box([.04,.46,.04],[side*.18,1.33,-.3],white);box([.16,.07,.05],[side*.18,1.56,-.3],light);box([.22,.2,.26],[side*.31,1.03,0],armor);box([.18,.045,.28],[side*.31,1.14,0],white);}part(g,new THREE.TorusGeometry(.18,.024,6,24),light,[0,1.52,-.02],[Math.PI/2,0,0]);box([.06,.18,.07],[0,1.54,.24],dark);
  }else if (type === 'bastion') {
    box([0.52, 0.27, 0.17], [0, 0.79, 0.19], dark);
    for (const side of [-1, 1]) {
      box([0.22, 0.29, 0.34], [side * 0.31, 0.96, 0], armor, [0, 0, side * 0.18]);
      box([0.15, 0.07, 0.36], [side * 0.31, 1.12, 0], white);
      box([0.15, 0.09, 0.04], [side * 0.18, 0.79, 0.29], light);
    }
    box([0.45, 0.19, 0.16], [0, 1.56, 0.13], armor);
    // Folded forearm shield: asymmetric, kept within standard character width.
    box([0.18, 0.44, 0.1], [-0.36, 0.78, 0.27], dark, [0, 0, -0.12]);
    box([0.045, 0.34, 0.12], [-0.36, 0.78, 0.28], light);
  } else if (type === 'pulse') {
    box([0.45, 0.18, 0.12], [0, 1.54, 0.13], white);
    for (const side of [-1, 1]) {
      part(g, new THREE.CylinderGeometry(0.065, 0.065, 0.42, 10), light, [side * 0.19, 0.88, -0.33]);
      box([0.17, 0.2, 0.19], [side * 0.29, 0.95, 0], white);
    }
    box([0.25, 0.24, 0.09], [0, 0.8, 0.18], dark);
    box([0.04, 0.16, 0.015], [0, 0.8, 0.235], light);
    box([0.16, 0.04, 0.015], [0, 0.8, 0.236], light);
    part(g, new THREE.TorusGeometry(0.22, 0.024, 6, 24), light, [0, 1.56, -0.03], [Math.PI / 2, 0.18, 0]);
  } else if (type === 'volt') {
    for (const side of [-1, 1]) {
      box([0.065, 0.28, 0.16], [side * 0.16, 1.54, -0.05], armor, [0.2, 0, side * -0.25]);
      box([0.12, 0.17, 0.31], [side * 0.29, 0.91, 0], dark);
      box([0.04, 0.12, 0.33], [side * 0.29, 0.91, 0.01], light);
      part(g, new THREE.TorusGeometry(0.11, 0.026, 6, 18), light, [side * 0.15, 0.86, -0.32]);
    }
    box([0.1, 0.31, 0.04], [0, 0.8, 0.17], light, [0, 0, -0.35]);
  } else {
    part(g, new THREE.TorusGeometry(0.38, 0.045, 8, 32), dark, [0, 1.12, -0.32]);
    part(g, new THREE.TorusGeometry(0.38, 0.018, 6, 32), light, [0, 1.12, -0.365]);
    for (const side of [-1, 1]) {
      part(g, new THREE.OctahedronGeometry(0.14), armor, [side * 0.31, 1.03, 0]);
      box([0.1, 0.34, 0.04], [side * 0.12, 0.68, 0.18], dark, [0, 0, side * 0.15]);
    }
    part(g, new THREE.OctahedronGeometry(0.12), light, [0, 1.56, 0.02], null, [0.65, 1.1, 0.65]);
    box([0.36, 0.07, 0.11], [0, 1.35, 0.36], dark);
  }
  root.add(g);
  return g;
}

const PORTRAIT_CACHE = new Map();
let portraitRenderStarted = false;
const portraitListeners = [];

export function getHeroPortrait(id) {
  return PORTRAIT_CACHE.get(id) || null;
}

// Render crisp square 3D cel-shaded bust portraits for all 26 heroes using one short-lived offscreen WebGLRenderer.
export function renderHeroPortraits(onIcon) {
  if (typeof onIcon === 'function') {
    for (const [id, url] of PORTRAIT_CACHE) onIcon(id, url);
    portraitListeners.push(onIcon);
  }
  const ids = Object.keys(HEROES);
  if (PORTRAIT_CACHE.size >= ids.length || portraitRenderStarted || typeof document === 'undefined') return;
  portraitRenderStarted = true;

  const SIZE = 192;
  let glCanvas, renderer, scene, cam, compCanvas, compCtx;
  try {
    glCanvas = document.createElement('canvas');
    glCanvas.width = SIZE;
    glCanvas.height = SIZE;
    renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(SIZE, SIZE, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(27, 1, 0.1, 30);
    scene.add(new THREE.HemisphereLight(0xf0f8ff, 0x3a4368, 1.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.35);
    key.position.set(2.2, 3.6, 3.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7beeff, 1.35);
    rim.position.set(-2.8, 2.2, -2.2);
    scene.add(rim);

    compCanvas = document.createElement('canvas');
    compCanvas.width = SIZE;
    compCanvas.height = SIZE;
    compCtx = compCanvas.getContext('2d');
  } catch (err) {
    console.warn('hero portraits init failed', err);
    portraitRenderStarted = false;
    return;
  }

  let idx = 0;
  const finish = () => {
    try {
      renderer.dispose();
      renderer.forceContextLoss?.();
    } catch {}
    portraitRenderStarted = false;
  };

  const renderOne = (id) => {
    if (PORTRAIT_CACHE.has(id)) return;
    let model = null;
    try {
      model = buildHero(id);
      model.rotation.y = 0.24;
      scene.add(model);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const h = Math.max(1.2, size.y || 1.68);
      // Frame the character's head & upper shoulders tightly in the square icon.
      const focusY = box.max.y - h * 0.265;
      const dist = Math.max(1.42, Math.min(2.35, h * 1.06));
      cam.position.set(center.x, focusY + h * 0.04, center.z + dist);
      cam.lookAt(center.x, focusY, center.z);
      cam.updateProjectionMatrix();

      renderer.clear();
      renderer.render(scene, cam);

      // Composite hero-colored studio backdrop + crisp 3D bust + bottom vignette.
      const hex = '#' + (HEROES[id]?.color ?? 0x38bdf8).toString(16).padStart(6, '0');
      const r = (HEROES[id]?.color ?? 0x38bdf8) >> 16 & 255;
      const g = (HEROES[id]?.color ?? 0x38bdf8) >> 8 & 255;
      const b = (HEROES[id]?.color ?? 0x38bdf8) & 255;
      compCtx.clearRect(0, 0, SIZE, SIZE);
      const bg = compCtx.createRadialGradient(SIZE * 0.5, SIZE * 0.36, SIZE * 0.06, SIZE * 0.5, SIZE * 0.52, SIZE * 0.78);
      bg.addColorStop(0, `rgba(${Math.min(255, r + 55)},${Math.min(255, g + 55)},${Math.min(255, b + 55)},0.85)`);
      bg.addColorStop(0.52, `rgba(${Math.round(r * 0.42)},${Math.round(g * 0.42)},${Math.round(b * 0.42)},0.96)`);
      bg.addColorStop(1, '#0b1322');
      compCtx.fillStyle = bg;
      compCtx.fillRect(0, 0, SIZE, SIZE);

      // Subtle diagonal tech stripes in background
      compCtx.save();
      compCtx.strokeStyle = `rgba(${r},${g},${b},0.16)`;
      compCtx.lineWidth = 6;
      for (let k = -SIZE; k < SIZE * 2; k += 24) {
        compCtx.beginPath();
        compCtx.moveTo(k, 0);
        compCtx.lineTo(k - SIZE * 0.55, SIZE);
        compCtx.stroke();
      }
      compCtx.restore();

      compCtx.drawImage(glCanvas, 0, 0, SIZE, SIZE);

      // Soft bottom shadow vignette + accent inner border
      const vig = compCtx.createLinearGradient(0, SIZE * 0.72, 0, SIZE);
      vig.addColorStop(0, 'rgba(6,11,20,0)');
      vig.addColorStop(1, 'rgba(6,11,20,0.58)');
      compCtx.fillStyle = vig;
      compCtx.fillRect(0, SIZE * 0.72, SIZE, SIZE * 0.28);

      compCtx.strokeStyle = hex;
      compCtx.globalAlpha = 0.45;
      compCtx.lineWidth = 4;
      compCtx.strokeRect(2, 2, SIZE - 4, SIZE - 4);
      compCtx.globalAlpha = 1;

      const url = compCanvas.toDataURL('image/png');
      PORTRAIT_CACHE.set(id, url);
      for (const fn of portraitListeners) {
        try { fn(id, url); } catch {}
      }
    } catch (err) {
      console.warn('portrait failed for', id, err);
    } finally {
      if (model) {
        scene.remove(model);
        model.traverse((obj) => {
          if (obj.isMesh) obj.geometry?.dispose?.();
        });
      }
    }
  };

  const step = () => {
    const batch = 4;
    for (let i = 0; i < batch && idx < ids.length; i++, idx++) {
      renderOne(ids[idx]);
    }
    if (idx < ids.length) requestAnimationFrame(step);
    else finish();
  };
  requestAnimationFrame(step);
}
