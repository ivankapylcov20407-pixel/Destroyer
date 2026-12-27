// Fade (Фейда) — Aggressive Nightmare Initiator module:
// - Q (6 pts): Prowler (Хищник) — 150 HP nightmare beast head gliding from Fade's hand, steered left/right while holding LMB.
//   * 4.5 s patrol timer (with HUD bar); if within 5.0 m of an enemy, locks on & chases indefinitely until killed or catches target!
//   * At < 1.5 m: opens fanged jaws as if devouring target -> -20% speed slow + pitch-black nearsight (1.5 m visibility) for 3.0 s!
// - E (7 pts): Seize (Захват) — equips dark nightmare knot in right hand; LMB throws with gravity; after 3.0 s in air force-drops to ground.
//   * On landing: 7.0 m tether zone (4.5 s) -> tethers all enemies inside (cannot leave circle), -100 HP damage, deafens for 4.5 s!
// - X (8 pts): Haunt (Призрак) — equips nightmare orb in right hand; LMB throws; after 3.0 s in air force-drops to ground.
//   * Unfurls over 0.85 s into a 3.4 m tall (2x hero height) dark-purple winged ghost with glowing magenta eyes!
//   * 1 HP, headshot-only (damage must hit the top head!).
//   * If top head has LOS to enemies within 25 m -> purple wallhack highlight for 2.5 s (or until ghost is destroyed)!
import * as THREE from 'three';

export const FADE_PROWLER_COST = 6;
export const FADE_PROWLER_HP = 150;
export const FADE_PROWLER_LIFE = 3.5;
export const FADE_PROWLER_AGGRO_DIST = 5.0;
export const FADE_PROWLER_BITE_DIST = 1.5;
export const FADE_PROWLER_SLOW_MUL = 0.8;   // -20% movement speed
export const FADE_PROWLER_BLIND_DUR = 3.0;
export const FADE_PROWLER_BLIND_RADIUS = 1.5;

export const FADE_SEIZE_COST = 7;
export const FADE_SEIZE_DROP_SEC = 3.0;
export const FADE_SEIZE_RADIUS = 7.0;
export const FADE_SEIZE_DMG = 100;
export const FADE_SEIZE_DUR = 4.5;

export const FADE_HAUNT_COST = 8;
export const FADE_HAUNT_DROP_SEC = 3.0;
export const FADE_HAUNT_UNFURL_SEC = Number((0.85 / 1.5).toFixed(3)); // 1.5x faster unfurl (~0.567 s)
export const FADE_HAUNT_REVEAL_DELAY = 0.5; // 0.5 s delay after unfurling before revealing enemies!
export const FADE_HAUNT_HEAD_SCALE = 1.5;   // 1.5x bigger head & head hitbox!
export const FADE_PROWLER_SCALE = 2.0;      // 2.0x bigger Prowler!
export const FADE_HAUNT_HEIGHT = 3.4;       // 2x character height (~1.7 m * 2)
export const FADE_HAUNT_RANGE = 25.0;
export const FADE_HAUNT_REVEAL_DUR = 0.24; // Live LOS-only reveal (refreshed each frame while in visual contact)
export const FADE_HAUNT_LIFE = 4.2;        // 30% shorter lifetime (6.0 * 0.7 = 4.2 s)

const GRAV = 15.0;
const THROW_SPEED = 24.0;

export function buildFadeOrbViewmodel() {
  const g = new THREE.Group();
  g.name = 'FadeNightmareOrb';
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.085, 1),
    new THREE.MeshBasicMaterial({ color: 0x0b0716 }),
  );
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x8b2cf5, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.105, 0.012, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0xec4899 }),
  );
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.010, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
  );
  ring2.rotation.x = Math.PI / 2;
  g.add(core, aura, ring1, ring2);
  g.position.set(0.24, -0.20, -0.46);
  g.userData.ring1 = ring1;
  g.userData.ring2 = ring2;
  g.traverse((m) => (m.raycast = () => {}));
  return g;
}

function buildProwlerMesh() {
  // Reference image 6: dark nightmare beast head with glowing crimson-magenta eyes, glowing veins & fanged opening jaws!
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1420, roughness: 0.72 });
  const redGlow = new THREE.MeshBasicMaterial({ color: 0xff2a6d, toneMapped: false });
  const jawGlow = new THREE.MeshBasicMaterial({ color: 0xff4d79, transparent: true, opacity: 0.88, toneMapped: false });
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x22102e, transparent: true, opacity: 0.65, depthWrite: false });

  // Upper snout / skull
  const upperJaw = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.30, 0.82), darkMat);
  skull.position.set(0, 0.14, 0.05);
  upperJaw.add(skull);
  // Glowing crimson eyes + vein stripes
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.12), redGlow);
    eye.position.set(s * 0.22, 0.22, 0.28);
    eye.rotation.z = s * -0.25;
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.62), redGlow);
    vein.position.set(s * 0.28, 0.16, 0.04);
    upperJaw.add(eye, vein);
    // Upper fangs
    for (let f = 0; f < 3; f++) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 5), redGlow);
      fang.rotation.x = Math.PI;
      fang.position.set(s * 0.18, -0.02, 0.12 + f * 0.14);
      upperJaw.add(fang);
    }
  }
  g.add(upperJaw);

  // Lower hinged jaw (opens wide when < 1.5 m from target!)
  const lowerJaw = new THREE.Group();
  lowerJaw.position.set(0, -0.02, -0.22);
  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.18, 0.72), darkMat);
  chin.position.set(0, -0.08, 0.30);
  const mouthCore = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.56), jawGlow);
  mouthCore.position.set(0, 0.01, 0.32);
  lowerJaw.add(chin, mouthCore);
  for (const s of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 5), redGlow);
      fang.position.set(s * 0.16, 0.04, 0.32 + f * 0.13);
      lowerJaw.add(fang);
    }
  }
  g.add(lowerJaw);

  // Swirling shadowy tail behind head
  const tail1 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.15, 8), smokeMat);
  tail1.rotation.x = -Math.PI / 2;
  tail1.position.set(0, 0.06, -0.82);
  g.add(tail1);

  // Dedicated shootable hitbox sphere (150 HP)
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hitMesh.position.set(0, 0.08, 0);
  g.add(hitMesh);

  g.userData.upperJaw = upperJaw;
  g.userData.lowerJaw = lowerJaw;
  g.userData.hitMesh = hitMesh;
  g.scale.setScalar(FADE_PROWLER_SCALE); // 2x bigger Prowler!
  return g;
}

function buildHauntGhostMesh() {
  // Reference image 5: 3.4 m tall (2x character height!) dark shadow ghost with twisting tendrils,
  // horned dark head, and glowing pink-magenta eyes! Only the top head is shootable (1 HP)!
  const root = new THREE.Group();
  const darkTendril = new THREE.MeshStandardMaterial({ color: 0x101326, emissive: 0x1d1b4b, emissiveIntensity: 0.45, roughness: 0.55 });
  const blueTrim = new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.85, toneMapped: false });
  const eyePink = new THREE.MeshBasicMaterial({ color: 0xff3df2, toneMapped: false });
  const eyeCore = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });

  // Ground dark sigil ring
  const sigil = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.25, 28),
    new THREE.MeshBasicMaterial({ color: 0x4338ca, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
  );
  sigil.rotation.x = -Math.PI / 2;
  sigil.position.y = 0.05;
  sigil.raycast = () => {};
  root.add(sigil);

  // Rising unfurl group (scales Y from 0.1 -> 1.0 over 0.85 s!)
  const body = new THREE.Group();
  // 4 twisting vertical shadow tendrils from ground (y=0) up to head (y=3.15)
  for (let t = 0; t < 4; t++) {
    const a = (t / 4) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const f = s / 10;
      const rad = 0.48 * (1 - f * 0.65) + Math.sin(f * Math.PI * 2.5) * 0.14;
      const ang = a + f * Math.PI * 1.4;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, f * 3.1, Math.sin(ang) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.075, 6, false), darkTendril);
    tube.raycast = () => {};
    body.add(tube);
  }

  // Top horned shadow head (y = 3.25 m — exact 2x hero height, 1.5x larger head!)
  const head = new THREE.Group();
  head.position.set(0, 3.22, 0);
  head.scale.setScalar(FADE_HAUNT_HEAD_SCALE);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), darkTendril);
  cranium.scale.set(1.12, 0.96, 1.0);
  cranium.raycast = () => {};
  head.add(cranium);

  // Swept blue-violet brow horns/wings + glowing pink-magenta eyes on front & back so visible 360°!
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 5), blueTrim);
    horn.position.set(s * 0.48, 0.34, 0);
    horn.rotation.z = s * -0.45;
    horn.raycast = () => {};
    head.add(horn);

    for (const fz of [0.43, -0.43]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), eyePink);
      eye.scale.set(1.45, 0.72, 0.55);
      eye.position.set(s * 0.21, 0.03, fz);
      eye.rotation.z = s * 0.28 * (fz > 0 ? 1 : -1);
      eye.raycast = () => {};
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eyeCore);
      pupil.position.set(s * 0.21, 0.03, fz + (fz > 0 ? 0.05 : -0.05));
      pupil.raycast = () => {};
      head.add(eye, pupil);
    }
  }

  // Head-ONLY shootable hitbox (1 HP — generous 0.78 sphere around the scaled head so friends can reliably break it!)
  const headHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  head.add(headHitbox);

  body.add(head);
  root.add(body);
  root.userData.body = body;
  root.userData.head = head;
  root.userData.headHitbox = headHitbox;
  return root;
}

export function createFadeAgent(o) {
  const prowlers = [];
  const thrownOrbs = [];
  const seizeZones = [];
  const haunts = [];
  const ray = new THREE.Raycaster();

  // Pitch-black 1.5 m nearsight darkness sphere around camera when bitten by an enemy Prowler!
  const blindRig = new THREE.Group();
  const blindMat = new THREE.MeshBasicMaterial({
    color: 0x030106,
    transparent: true,
    opacity: 0.99,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
  });
  const blindSphere = new THREE.Mesh(new THREE.SphereGeometry(FADE_PROWLER_BLIND_RADIUS, 16, 12), blindMat);
  blindSphere.renderOrder = 72;
  blindSphere.raycast = () => {};
  blindSphere.frustumCulled = false;
  blindRig.add(blindSphere);
  blindRig.visible = false;
  o.scene.add(blindRig);

  let localBlindTime = 0;
  let localSlowTime = 0;
  let localDeafTime = 0;
  let serial = 1;
  const nextId = (prefix) => `${prefix}-${Date.now()}-${serial++}`;

  // Black nightmare halo around the face/head of enemies blinded by Prowler (dark counterpart to flashbang's glowing face!)
  const darkFaces = new Map();
  const darkFaceMaterial = new THREE.MeshBasicMaterial({ color: 0x07030c });
  let darkHaloTexture = null;
  if (typeof document !== 'undefined') {
    const hc = document.createElement('canvas');
    hc.width = hc.height = 64;
    const hctx = hc.getContext?.('2d');
    if (hctx) {
      const grad = hctx.createRadialGradient(32, 32, 5, 32, 32, 31);
      grad.addColorStop(0, 'rgba(4, 1, 8, 0.96)');
      grad.addColorStop(0.45, 'rgba(12, 4, 20, 0.78)');
      grad.addColorStop(0.76, 'rgba(32, 8, 48, 0.36)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      hctx.fillStyle = grad;
      hctx.fillRect(0, 0, 64, 64);
      darkHaloTexture = new THREE.CanvasTexture(hc);
    }
  }
  function clearDarkFace(target) {
    const f = darkFaces.get(target);
    if (!f) return;
    for (const [m, material] of f.materials) {
      if (m.material === darkFaceMaterial) m.material = material;
    }
    f.halo.parent?.remove(f.halo);
    f.halo.material.dispose();
    darkFaces.delete(target);
  }
  function showDarkFace(target, root, headOnly = false) {
    if (!root) return;
    const old = darkFaces.get(target);
    if (old?.root === root && old.halo.parent === root) return;
    if (old) clearDarkFace(target);
    const materials = [];
    root.traverse((m) => {
      if (!m.isMesh || m.material?.side === THREE.BackSide || m.userData.blindDecoration) return;
      if (!headOnly && !m.userData.isHead && m !== target.head && !/face|visor|head|helmet|eye/i.test(m.name)) return;
      materials.push([m, m.material]);
      m.material = darkFaceMaterial;
    });
    const haloMat = darkHaloTexture
      ? new THREE.SpriteMaterial({ map: darkHaloTexture, transparent: true, depthWrite: false, opacity: 0.94 })
      : new THREE.SpriteMaterial({ color: 0x07030c, transparent: true, depthWrite: false, opacity: 0.85 });
    const halo = new THREE.Sprite(haloMat);
    halo.name = 'FadeBlindFaceHalo';
    halo.userData.blindDecoration = true;
    halo.raycast = () => {};
    halo.scale.set(1.22, 1.22, 1);
    halo.position.set(0, headOnly ? 0.25 : 1.56, 0.14);
    root.add(halo);
    darkFaces.set(target, { root, materials, halo });
  }

  function disposeObj(obj) {
    if (!obj) return;
    o.scene.remove(obj);
    obj.traverse((m) => {
      if (m.isMesh) {
        m.geometry?.dispose?.();
        m.material?.dispose?.();
      }
    });
  }

  function triggerLocalProwlerDebuff(dur = FADE_PROWLER_BLIND_DUR) {
    localBlindTime = Math.max(localBlindTime, dur);
    localSlowTime = Math.max(localSlowTime, dur);
    o.notify?.('ФЕЙДА · ХИЩНИК УКУСИЛ (СЛЕПОТА 1.5 М · ЗАМЕДЛЕНИЕ −20%)!');
  }

  function triggerLocalDeaf(dur = FADE_SEIZE_DUR) {
    localDeafTime = Math.max(localDeafTime, dur);
    o.setHearing?.(0.02);
    o.notify?.('ФЕЙДА · ЗАХВАТ (ПРИВЯЗКА 7 М · ОГЛУШЕНИЕ 4.5 С)!');
  }

  function spawnProwlerInternal({ id, team, p, dir, ownerIsLocal }) {
    if (id && prowlers.some((x) => x.id === id)) return null;
    const start = p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]);
    const fwd = dir instanceof THREE.Vector3 ? dir.clone() : new THREE.Vector3(dir[0], dir[1], dir[2]);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    fwd.normalize();
    const mesh = buildProwlerMesh();
    mesh.position.copy(start);
    mesh.rotation.y = Math.atan2(fwd.x, fwd.z);
    o.scene.add(mesh);
    const item = {
      id: id || nextId('fp'),
      team,
      ownerIsLocal: !!ownerIsLocal,
      p: start,
      dir: fwd,
      hp: FADE_PROWLER_HP,
      maxHp: FADE_PROWLER_HP,
      patrolLeft: FADE_PROWLER_LIFE,
      state: 'patrol', // 'patrol' | 'chase'
      target: null,
      age: 0,
      netSyncCd: 0.08,
      mesh,
    };
    mesh.userData.hitMesh.userData.fadeProwler = item;
    prowlers.push(item);
    o.sound?.('luxOrbThrow', start, 0.85);
    return item;
  }

  function castProwler() {
    o.camera.updateMatrixWorld(true);
    const fwd = o.camera.getWorldDirection(new THREE.Vector3());
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    fwd.normalize();
    const start = new THREE.Vector3(o.camera.position.x, Math.max(0.65, o.camera.position.y - 0.55), o.camera.position.z).addScaledVector(fwd, 0.85);
    const team = o.myTeam();
    const item = spawnProwlerInternal({ id: nextId('fp'), team, p: start, dir: fwd, ownerIsLocal: true });
    if (item) {
      o.send?.({ t: 'fadeProwler', id: item.id, team, p: start.toArray(), dir: fwd.toArray() });
    }
    return true;
  }

  function spawnOrbInternal({ id, kind, team, p, v, ownerIsLocal }) {
    if (id && thrownOrbs.some((x) => x.id === id)) return null;
    const start = p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]);
    const vel = v instanceof THREE.Vector3 ? v.clone() : new THREE.Vector3(v[0], v[1], v[2]);
    const mesh = buildFadeOrbViewmodel();
    mesh.position.copy(start);
    mesh.scale.setScalar(1.35);
    o.scene.add(mesh);
    const orb = {
      id: id || nextId('fo'),
      kind,
      team,
      ownerIsLocal: !!ownerIsLocal,
      p: start,
      v: vel,
      age: 0,
      soundCd: 0.12,
      forceDropped: false,
      mesh,
    };
    thrownOrbs.push(orb);
    o.sound?.(kind === 'haunt' ? 'scan' : 'luxOrbThrow', start, 0.88);
    return orb;
  }

  function throwOrb(kind) {
    // kind: 'seize' | 'haunt'
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.65);
    const vel = dir.clone().multiplyScalar(THROW_SPEED).add(new THREE.Vector3(0, 3.2, 0));
    const team = o.myTeam();
    const orb = spawnOrbInternal({ id: nextId('fo'), kind, team, p: start, v: vel, ownerIsLocal: true });
    if (orb) {
      o.send?.({ t: 'fadeOrb', id: orb.id, kind, team, p: start.toArray(), v: vel.toArray() });
    }
    return true;
  }

  function createDarkTentacle(cPos) {
    // 10 segmented dark nightmare tentacle beads + glowing crimson-violet inner vein that writhe toward the trapped enemy!
    const tg = new THREE.Group();
    const segMat = new THREE.MeshBasicMaterial({ color: 0x090412, transparent: true, opacity: 0.94 });
    const veinMat = new THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.72, toneMapped: false });
    const segs = [];
    const N = 10;
    for (let k = 0; k < N; k++) {
      const f = k / (N - 1);
      const rad = 0.105 * (1 - f * 0.42);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(rad, 7, 6), segMat);
      const vein = new THREE.Mesh(new THREE.SphereGeometry(rad * 0.55, 6, 5), veinMat);
      vein.position.y = rad * 0.5;
      bead.add(vein);
      bead.position.copy(cPos);
      tg.add(bead);
      segs.push(bead);
    }
    tg.traverse((m) => (m.raycast = () => {}));
    o.scene.add(tg);
    return { group: tg, segs, segMat, veinMat, phase: Math.random() * Math.PI * 2 };
  }

  function spawnSeizeZone(center, team, ownerIsLocal, id = null) {
    if (id && seizeZones.some((z) => z.id === id)) return;
    const cPos = new THREE.Vector3(center.x, 0.05, center.z);
    const r2 = FADE_SEIZE_RADIUS * FADE_SEIZE_RADIUS;

    const tetheredBots = [];
    const lines = [];
    for (const b of o.bots || []) {
      if (!b.alive || b.team === team) continue;
      const dx = b.g.position.x - cPos.x, dz = b.g.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) {
        if (ownerIsLocal) o.damageBot?.(b, FADE_SEIZE_DMG, false, new THREE.Vector3(0, 1, 0), cPos, { weaponName: 'ЗАХВАТ', hitFeedback: true });
        b.fadeDeafTime = Math.max(b.fadeDeafTime || 0, FADE_SEIZE_DUR);
        tetheredBots.push(b);
      }
    }

    const caughtRemotes = [];
    for (const r of o.remotes?.() || []) {
      if (!r?.alive || r.invulnerable || r.team === team || !r.g) continue;
      const dx = r.g.position.x - cPos.x, dz = r.g.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) {
        caughtRemotes.push(r);
        if (ownerIsLocal) {
          o.damageRemote?.(r, FADE_SEIZE_DMG, 'ЗАХВАТ');
          if (r.id) {
            o.send?.({ t: 'fadeSeizeHit', id: id || nextId('fs'), to: r.id, team, center: cPos.toArray(), dur: FADE_SEIZE_DUR });
          }
        }
      }
    }

    let tethersLocal = false;
    if (team !== o.myTeam() && o.playerAlive?.() && !o.localInvulnerable?.()) {
      const dx = o.camera.position.x - cPos.x, dz = o.camera.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) {
        tethersLocal = true;
        if (!o.isMp?.()) o.damagePlayer?.(FADE_SEIZE_DMG, 'ЗАХВАТ');
        triggerLocalDeaf(FADE_SEIZE_DUR);
      }
    }

    // If Seize caught NOBODY, vanish immediately without spawning the dark core or circle!
    if (!tetheredBots.length && !caughtRemotes.length && !tethersLocal) {
      o.fx?.flash?.(cPos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0x3b0764, 1.8, 0.25);
      o.sound?.('hit', cPos, 0.55);
      return;
    }

    // Dark, dynamic nightmare snare pool + smaller obsidian core (appears ONLY when catching enemies!)
    const g = new THREE.Group();
    g.position.copy(cPos);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x160726,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(FADE_SEIZE_RADIUS - 0.42, FADE_SEIZE_RADIUS, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;

    const accentRingMat = new THREE.MeshBasicMaterial({
      color: 0x7e22ce,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const accentRing = new THREE.Mesh(new THREE.RingGeometry(FADE_SEIZE_RADIUS - 0.16, FADE_SEIZE_RADIUS + 0.04, 24), accentRingMat);
    accentRing.rotation.x = -Math.PI / 2;
    accentRing.position.y = 0.02;

    const fillMat = new THREE.MeshBasicMaterial({
      color: 0x05020b,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fill = new THREE.Mesh(new THREE.CircleGeometry(FADE_SEIZE_RADIUS - 0.18, 44), fillMat);
    fill.rotation.x = -Math.PI / 2;

    // Smaller pitch-black nightmare anchor core (radius 0.20 instead of 0.42!) with dark-violet aura shell
    const core = new THREE.Group();
    core.position.y = 0.34;
    const coreBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.20, 1), new THREE.MeshBasicMaterial({ color: 0x040108 }));
    const coreShell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 1),
      new THREE.MeshBasicMaterial({ color: 0x6b21a8, wireframe: true, transparent: true, opacity: 0.78 }),
    );
    core.add(coreBall, coreShell);

    // 8 dynamic dark shadow wisps rising around the perimeter
    const wisps = [];
    const wispGeo = new THREE.ConeGeometry(0.18, 0.95, 5);
    const wispMat = new THREE.MeshBasicMaterial({ color: 0x090314, transparent: true, opacity: 0.78, depthWrite: false });
    for (let wi = 0; wi < 8; wi++) {
      const wa = (wi / 8) * Math.PI * 2;
      const wm = new THREE.Mesh(wispGeo, wispMat);
      wm.position.set(Math.cos(wa) * (FADE_SEIZE_RADIUS - 0.35), 0.45, Math.sin(wa) * (FADE_SEIZE_RADIUS - 0.35));
      g.add(wm);
      wisps.push({ mesh: wm, ang: wa, phase: wi * 0.85 });
    }

    g.add(ring, accentRing, fill, core);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);

    // Attach writhing dark shadow tentacles from the small dark core to every caught enemy!
    for (const b of tetheredBots) {
      const tent = createDarkTentacle(cPos);
      lines.push({ bot: b, tent, line: tent.group });
    }
    for (const r of caughtRemotes) {
      const tent = createDarkTentacle(cPos);
      lines.push({ remote: r, tent, line: tent.group });
    }

    seizeZones.push({
      id: id || nextId('fs'),
      center: cPos,
      team,
      age: 0,
      time: FADE_SEIZE_DUR,
      tetheredBots,
      tethersLocal,
      group: g,
      core,
      accentRing,
      wisps,
      wispMat,
      ringMat,
      accentRingMat,
      fillMat,
      lines,
    });
    o.fx?.flash?.(cPos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x581c87, 3.0, 0.4);
    o.sound?.('boom', cPos, 0.72);
  }

  function spawnHauntGhost(center, team, id = null) {
    if (id && haunts.some((x) => x.id === id)) return;
    const pos = new THREE.Vector3(center.x, 0, center.z);
    const mesh = buildHauntGhostMesh();
    mesh.position.copy(pos);
    mesh.userData.body.scale.set(0.25, 0.08, 0.25);
    o.scene.add(mesh);
    const item = {
      id: id || nextId('fh'),
      team,
      pos,
      hp: 1,
      age: 0,
      unfurled: false,
      unfurlAge: 0,
      revealSoundPlayed: false,
      life: FADE_HAUNT_LIFE,
      revealedSet: new Set(),
      mesh,
    };
    mesh.userData.headHitbox.userData.fadeHauntHead = item;
    haunts.push(item);
    o.fx?.flash?.(pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x9333ea, 2.5, 0.35);
    // Characteristic haunting spatial audio on unfurl so enemies can locate & shoot its head!
    o.sound?.('scan', pos, 0.95);
    o.sound?.('bolt', pos, 0.72);
  }

  function destroyHaunt(h, broadcast = true) {
    const idx = haunts.indexOf(h);
    if (idx < 0) return;
    h.hp = 0;
    o.fx?.sparks?.(h.pos.clone().add(new THREE.Vector3(0, FADE_HAUNT_HEIGHT, 0)), null, 'bot', 18, 4.8);
    o.sound?.('hit', h.pos, 0.75);
    // Immediately clear purple wallhack reveal granted by this ghost (unless another ghost sees them)!
    for (const target of h.revealedSet) {
      if (!haunts.some((oh) => oh !== h && oh.revealedSet.has(target))) {
        o.clearRevealTarget?.(target);
      }
    }
    h.revealedSet.clear();
    disposeObj(h.mesh);
    haunts.splice(idx, 1);
    if (broadcast && h.id) o.send?.({ t: 'fadeHauntDestroy', id: h.id });
  }

  function damageProwler(p, dmg, broadcast = true) {
    const idx = prowlers.indexOf(p);
    if (idx < 0 || !Number.isFinite(dmg) || dmg <= 0) return false;
    p.hp = Math.max(0, p.hp - dmg);
    o.fx?.sparks?.(p.p.clone(), null, 'bot', 10, 3.6);
    if (broadcast && p.id) o.send?.({ t: 'fadeProwlerDmg', id: p.id, n: dmg });
    if (p.hp <= 0) {
      disposeObj(p.mesh);
      prowlers.splice(idx, 1);
      return true;
    }
    return false;
  }

  function damageHauntHead(h, dmg) {
    if (!h || !Number.isFinite(dmg) || dmg <= 0) return false;
    destroyHaunt(h, true);
    return true;
  }

  function prowlerMeshes(shooterTeam) {
    return prowlers.filter((p) => p.team !== shooterTeam).map((p) => p.mesh.userData.hitMesh);
  }

  function hauntHeadMeshes(shooterTeam) {
    return haunts.filter((h) => h.team !== shooterTeam && h.hp > 0).map((h) => h.mesh.userData.headHitbox);
  }

  function clampToSeize(x, z, team) {
    let rx = x, rz = z;
    for (const sz of seizeZones) {
      if (sz.team === team || !sz.tethersLocal) continue;
      const dx = rx - sz.center.x, dz = rz - sz.center.z;
      const d = Math.hypot(dx, dz);
      const maxR = FADE_SEIZE_RADIUS - 0.35;
      if (d > maxR) {
        rx = sz.center.x + (dx / d) * maxR;
        rz = sz.center.z + (dz / d) * maxR;
      }
    }
    return [rx, rz];
  }

  function update(dt, { steerHeld = false } = {}) {
    // 1. Local debuffs (Prowler 1.5 m darkness + 20% slow; Seize 4.5 s deafening)
    if (localBlindTime > 0) {
      localBlindTime = Math.max(0, localBlindTime - dt);
      blindRig.visible = localBlindTime > 0 && o.playerAlive?.();
      if (blindRig.visible) blindRig.position.copy(o.camera.position);
    } else {
      blindRig.visible = false;
    }
    localSlowTime = Math.max(0, localSlowTime - dt);
    if (localDeafTime > 0) {
      localDeafTime = Math.max(0, localDeafTime - dt);
      if (localDeafTime <= 0) o.setHearing?.(1);
    }
    if (typeof document !== 'undefined') {
      const vig = document.querySelector('#fadeBlindVignette');
      if (vig) vig.style.opacity = localBlindTime > 0 && o.playerAlive?.() ? '1' : '0';
    }

    // 2. Update Prowlers (Q)
    for (let i = prowlers.length - 1; i >= 0; i--) {
      const p = prowlers[i];
      p.age += dt;
      // Search for enemies within 5.0 m to aggro!
      if (p.state === 'patrol') {
        p.patrolLeft -= dt;
        if (p.patrolLeft <= 0) {
          disposeObj(p.mesh);
          prowlers.splice(i, 1);
          continue;
        }
        // Steer left/right smoothly with camera yaw when LMB is held!
        if (p.ownerIsLocal && steerHeld) {
          const camDir = o.camera.getWorldDirection(new THREE.Vector3());
          camDir.y = 0;
          if (camDir.lengthSq() > 1e-4) {
            camDir.normalize();
            p.dir.lerp(camDir, Math.min(1, dt * 6.5)).normalize();
          }
          p.netSyncCd = (p.netSyncCd || 0) - dt;
          if (p.netSyncCd <= 0) {
            p.netSyncCd = 0.09;
            o.send?.({ t: 'fadeProwlerDir', id: p.id, p: p.p.toArray(), dir: p.dir.toArray() });
          }
        }
        // Check enemies within 5.0 m aggro radius (bots, remote MP players, and local player!)
        let bestT = null, bestD = FADE_PROWLER_AGGRO_DIST;
        for (const b of o.bots || []) {
          if (!b.alive || b.team === p.team) continue;
          const d = Math.hypot(b.g.position.x - p.p.x, b.g.position.z - p.p.z);
          if (d <= bestD) { bestD = d; bestT = { kind: 'bot', bot: b }; }
        }
        for (const r of o.remotes?.() || []) {
          if (!r?.alive || r.invulnerable || r.team === p.team || !r.g) continue;
          const d = Math.hypot(r.g.position.x - p.p.x, r.g.position.z - p.p.z);
          if (d <= bestD) { bestD = d; bestT = { kind: 'remote', remote: r }; }
        }
        if (p.team !== o.myTeam() && o.playerAlive?.() && !o.localInvulnerable?.()) {
          const d = Math.hypot(o.camera.position.x - p.p.x, o.camera.position.z - p.p.z);
          if (d <= bestD) { bestD = d; bestT = { kind: 'local' }; }
        }
        if (bestT) {
          p.state = 'chase';
          p.target = bestT;
          o.sound?.('boom', p.p, 0.55);
          o.fx?.flash?.(p.p.clone(), 0xff2a6d, 2.0, 0.25);
        }
      }

      if (p.state === 'chase') {
        // Infinite chase until target dies or prowler catches them (or prowler is killed)!
        const tPos = p.target?.kind === 'bot'
          ? (p.target.bot?.alive ? p.target.bot.g.position : null)
          : p.target?.kind === 'remote'
            ? (p.target.remote?.alive && p.target.remote.g ? p.target.remote.g.position : null)
            : (o.playerAlive?.() ? o.camera.position : null);
        if (!tPos) {
          p.state = 'patrol';
          p.target = null;
        } else {
          const toT = new THREE.Vector3(tPos.x - p.p.x, 0, tPos.z - p.p.z);
          const dist = toT.length();
          if (dist > 0.05) p.dir.copy(toT).divideScalar(dist);
          // Open jaws wide as if devouring when < 1.5 m!
          const openAmt = dist < FADE_PROWLER_BITE_DIST ? 1.0 : Math.max(0, 1 - (dist - FADE_PROWLER_BITE_DIST) / 2.5) * 0.4;
          p.mesh.userData.lowerJaw.rotation.x = openAmt * 0.85;
          p.mesh.userData.upperJaw.rotation.x = -openAmt * 0.35;
          if (dist <= FADE_PROWLER_BITE_DIST) {
            if (p.target.kind === 'bot') {
              const b = p.target.bot;
              b.fadeSlowTime = Math.max(b.fadeSlowTime || 0, FADE_PROWLER_BLIND_DUR);
              b.fadeBlindTime = Math.max(b.fadeBlindTime || 0, FADE_PROWLER_BLIND_DUR);
              showDarkFace(b, b.g);
              o.fx?.sparks?.(b.g.position.clone().add(new THREE.Vector3(0, 1.2, 0)), null, 'bot', 16, 4.5);
              o.notify?.('ФЕЙДА · ХИЩНИК ПОЙМАЛ ВРАГА (−20% СКОР. + СЛЕПОТА)!');
            } else if (p.target.kind === 'remote') {
              const r = p.target.remote;
              r.fadeBlindTime = Math.max(r.fadeBlindTime || 0, FADE_PROWLER_BLIND_DUR);
              showDarkFace(r, r.head || r.g, !!r.head);
              o.fx?.sparks?.(r.g.position.clone().add(new THREE.Vector3(0, 1.2, 0)), null, 'bot', 16, 4.5);
              if (p.ownerIsLocal) {
                o.notify?.('ФЕЙДА · ХИЩНИК ПОЙМАЛ ИГРОКА (−20% СКОР. + СЛЕПОТА)!');
                if (r.id) o.send?.({ t: 'fadeProwlerBite', id: p.id, to: r.id, dur: FADE_PROWLER_BLIND_DUR });
              }
            } else {
              triggerLocalProwlerDebuff(FADE_PROWLER_BLIND_DUR);
            }
            o.sound?.('hit', p.p, 0.85);
            disposeObj(p.mesh);
            prowlers.splice(i, 1);
            continue;
          }
        }
      }

      const spd = p.state === 'chase' ? 15.5 : 11.5;
      const step = spd * dt;
      const nx = p.p.x + p.dir.x * step;
      const nz = p.p.z + p.dir.z * step;
      // Slide cleanly along walls if blocked
      if (o.isBlockedPos?.(nx, nz, 0.6)) {
        if (!o.isBlockedPos?.(nx, p.p.z, 0.6)) p.p.x = nx;
        else if (!o.isBlockedPos?.(p.p.x, nz, 0.6)) p.p.z = nz;
      } else {
        p.p.x = nx;
        p.p.z = nz;
      }
      p.mesh.position.set(p.p.x, 0.72 + Math.sin(p.age * 10) * 0.12, p.p.z);
      p.mesh.rotation.y = Math.atan2(p.dir.x, p.dir.z);
    }

    // 3. Update thrown Seize (E) & Haunt (X) orbs (force-drop to ground after 3.0 s!)
    for (let i = thrownOrbs.length - 1; i >= 0; i--) {
      const orb = thrownOrbs[i];
      orb.age += dt;
      if (!orb.forceDropped && orb.age >= FADE_SEIZE_DROP_SEC) {
        orb.forceDropped = true;
        orb.v.set(0, -32.0, 0);
      } else {
        orb.v.y -= GRAV * dt;
      }
      const stepVec = orb.v.clone().multiplyScalar(dt);
      const stepLen = stepVec.length();
      let landed = null;
      if (stepLen > 1e-5 && o.solids?.length) {
        ray.set(orb.p, stepVec.clone().divideScalar(stepLen));
        ray.far = stepLen + 0.18;
        const hit = ray.intersectObjects(o.solids, false)[0];
        if (hit) {
          const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize() : new THREE.Vector3(0, 1, 0);
          if (n.y > 0.55 || orb.forceDropped) {
            landed = hit.point.clone();
          } else {
            // Deflect off vertical wall and drop down
            orb.v.x *= -0.25;
            orb.v.z *= -0.25;
          }
        }
      }
      if (!landed && orb.p.y + stepVec.y <= 0.12) {
        landed = new THREE.Vector3(orb.p.x + stepVec.x, 0.08, orb.p.z + stepVec.z);
      }
      if (landed) {
        disposeObj(orb.mesh);
        thrownOrbs.splice(i, 1);
        if (orb.kind === 'seize') spawnSeizeZone(landed, orb.team, orb.ownerIsLocal, orb.id);
        else spawnHauntGhost(landed, orb.team, orb.id);
      } else {
        orb.p.add(stepVec);
        orb.mesh.position.copy(orb.p);
        orb.mesh.rotation.y += dt * 9;
        orb.mesh.rotation.x += dt * 7;
        if (orb.kind === 'haunt') {
          orb.soundCd = (orb.soundCd || 0) - dt;
          if (orb.soundCd <= 0) {
            orb.soundCd = 0.42;
            o.sound?.('scan', orb.p, 0.62);
          }
        }
      }
    }

    // 4. Update active Seize (E) 7.0 m dark nightmare snare zones & writhing shadow tentacles
    for (let i = seizeZones.length - 1; i >= 0; i--) {
      const sz = seizeZones[i];
      sz.age = (sz.age || 0) + dt;
      sz.time -= dt;
      const maxR = FADE_SEIZE_RADIUS - 0.35;
      for (const b of sz.tetheredBots) {
        if (!b.alive) continue;
        const dx = b.g.position.x - sz.center.x, dz = b.g.position.z - sz.center.z;
        const d = Math.hypot(dx, dz);
        if (d > maxR) {
          b.g.position.x = sz.center.x + (dx / d) * maxR;
          b.g.position.z = sz.center.z + (dz / d) * maxR;
        }
      }
      // Animate dark pulsing core, counter-rotating rings & rising rim shadow wisps
      if (sz.core) {
        sz.core.rotation.y += dt * 3.8;
        sz.core.rotation.x += dt * 2.1;
        sz.core.scale.setScalar(1 + Math.sin(sz.age * 11) * 0.14);
      }
      if (sz.accentRing) sz.accentRing.rotation.z -= dt * 2.4;
      for (const w of sz.wisps || []) {
        w.ang += dt * 0.65;
        const wy = 0.42 + Math.sin(sz.age * 5.2 + w.phase) * 0.24;
        w.mesh.position.set(Math.cos(w.ang) * (FADE_SEIZE_RADIUS - 0.35), wy, Math.sin(w.ang) * (FADE_SEIZE_RADIUS - 0.35));
        w.mesh.rotation.y = -w.ang;
      }
      // Animate writhing 3D dark tentacles snaking from core to every caught enemy!
      const fade = Math.min(1, sz.time / 0.6);
      for (const l of sz.lines) {
        const tgt = l.bot || l.remote;
        if (!tgt?.alive || !tgt.g) { l.line.visible = false; continue; }
        l.line.visible = true;
        if (l.tent) {
          const sx = sz.center.x, sy = 0.36, szp = sz.center.z;
          const ex = tgt.g.position.x, ey = (tgt.g.position.y || 0) + 0.92, ez = tgt.g.position.z;
          const dx = ex - sx, dz = ez - szp;
          const len = Math.hypot(dx, dz) || 1;
          const px = -dz / len, pz = dx / len;
          const N = l.tent.segs.length;
          for (let k = 0; k < N; k++) {
            const f = k / (N - 1);
            const env = Math.sin(f * Math.PI);
            const wave = Math.sin(sz.age * 9.5 + f * 7.5 + l.tent.phase) * 0.26 * env;
            const lift = Math.cos(sz.age * 7.5 + f * 6.0 + l.tent.phase) * 0.16 * env;
            l.tent.segs[k].position.set(
              sx + dx * f + px * wave,
              sy + (ey - sy) * f + lift,
              szp + dz * f + pz * wave,
            );
          }
          l.tent.segMat.opacity = 0.94 * fade;
          l.tent.veinMat.opacity = 0.72 * fade;
        }
      }
      sz.ringMat.opacity = 0.92 * fade;
      if (sz.accentRingMat) sz.accentRingMat.opacity = 0.68 * fade;
      sz.fillMat.opacity = (0.54 + Math.sin(sz.age * 8) * 0.08) * fade;
      if (sz.wispMat) sz.wispMat.opacity = 0.78 * fade;
      if (sz.time <= 0) {
        disposeObj(sz.group);
        for (const l of sz.lines) disposeObj(l.line);
        seizeZones.splice(i, 1);
      }
    }

    // 5. Update active Haunt (X) tall shadow ghosts (1.5x faster unfurl -> 0.5 s delay -> 25 m LOS purple reveal, blocked by walls/bushes/smoke!)
    for (let i = haunts.length - 1; i >= 0; i--) {
      const h = haunts[i];
      h.age += dt;
      const u = Math.min(1, h.age / FADE_HAUNT_UNFURL_SEC);
      const ease = 1 - Math.pow(1 - u, 3);
      h.mesh.userData.body.scale.set(0.35 + 0.65 * ease, 0.08 + 0.92 * ease, 0.35 + 0.65 * ease);
      h.mesh.userData.head.rotation.y += dt * 2.2;
      if (u >= 1) {
        h.unfurled = true;
        h.unfurlAge += dt;
        h.life -= dt;
        // 0.5 s delay AFTER unfurling before starting enemy reveal!
        if (h.unfurlAge >= FADE_HAUNT_REVEAL_DELAY) {
          const headPos = new THREE.Vector3(h.pos.x, FADE_HAUNT_HEIGHT - 0.15, h.pos.z);
          if (!h.revealSoundPlayed) {
            h.revealSoundPlayed = true;
            o.sound?.('scan', headPos, 0.82);
          }
          const blockedSight = (a, b) => !!(o.wallBlocked?.(a, b) || o.smokeObscure?.(a, b));
          if (h.team === o.myTeam()) {
            const seenNow = new Set();
            for (const b of o.bots || []) {
              if (!b.alive || b.team === h.team) continue;
              const invuln = !!((b.shield || 0) > 0 || b.invulnerable || o.isBotInvulnerable?.(b));
              if (invuln) continue;
              const bEye = b.g.position.clone().add(new THREE.Vector3(0, 1.45, 0));
              if (headPos.distanceTo(bEye) <= FADE_HAUNT_RANGE && !blockedSight(headPos, bEye)) {
                seenNow.add(b);
                h.revealedSet.add(b);
                o.revealTarget?.(b, b.g, FADE_HAUNT_REVEAL_DUR, 'purple');
              }
            }
            for (const r of o.remotes?.() || []) {
              if (!r?.alive || r.team === h.team || !r.g || r.invulnerable) continue;
              const rEye = r.eye || r.g.position.clone().add(new THREE.Vector3(0, 1.45, 0));
              if (headPos.distanceTo(rEye) <= FADE_HAUNT_RANGE && !blockedSight(headPos, rEye)) {
                seenNow.add(r);
                h.revealedSet.add(r);
                o.revealTarget?.(r, r.g, FADE_HAUNT_REVEAL_DUR, 'purple');
              }
            }
            // Immediately clear reveal for any enemy that broke visual contact with Haunt!
            for (const prev of [...h.revealedSet]) {
              if (!seenNow.has(prev)) {
                h.revealedSet.delete(prev);
                if (!haunts.some((oh) => oh !== h && oh.revealedSet.has(prev))) {
                  o.clearRevealTarget?.(prev);
                }
              }
            }
          }
        }
        if (h.life <= 0) {
          for (const target of h.revealedSet) {
            if (!haunts.some((oh) => oh !== h && oh.revealedSet.has(target))) {
              o.clearRevealTarget?.(target);
            }
          }
          h.revealedSet.clear();
          disposeObj(h.mesh);
          haunts.splice(i, 1);
        }
      }
    }

    // 6. Black nightmare halo around faces of enemies blinded by Prowler (visual cue like flashbang!)
    for (const b of o.bots || []) {
      if (b.alive && (b.fadeBlindTime || 0) > 0) showDarkFace(b, b.g);
      else clearDarkFace(b);
    }
    for (const r of o.remotes?.() || []) {
      if (r && (r.fadeBlindTime || 0) > 0) r.fadeBlindTime = Math.max(0, r.fadeBlindTime - dt);
      if (r?.alive && ((r.fadeBlindTime || 0) > 0 || Number(r.target?.fb) > 0)) showDarkFace(r, r.head || r.g, !!r.head);
      else if (r) clearDarkFace(r);
    }
  }

  // Network receive handlers so Fade's Q (Prowler), E (Seize), and X (Haunt) work seamlessly in multiplayer & Showdown FFA!
  // Always prefer fallbackTeam (senderRemote.team, e.g. 'sd_p1' in Showdown) over m.team ('blue') so FFA opponents can shoot Haunt!
  function receiveProwler(m, fallbackTeam) {
    if (!m || !Array.isArray(m.p) || !Array.isArray(m.dir)) return;
    spawnProwlerInternal({ id: m.id, team: fallbackTeam || m.team || 'red', p: m.p, dir: m.dir, ownerIsLocal: false });
  }
  function receiveProwlerDir(m) {
    if (!m?.id) return;
    const p = prowlers.find((x) => x.id === m.id);
    if (!p) return;
    if (Array.isArray(m.p) && m.p.length >= 3) p.p.set(m.p[0], m.p[1], m.p[2]);
    if (Array.isArray(m.dir) && m.dir.length >= 3) {
      p.dir.set(m.dir[0], 0, m.dir[2]);
      if (p.dir.lengthSq() > 1e-4) p.dir.normalize();
    }
  }
  function receiveProwlerDmg(m) {
    if (!m?.id || !Number.isFinite(m.n)) return;
    const p = prowlers.find((x) => x.id === m.id);
    if (p) damageProwler(p, m.n, false);
  }
  function receiveProwlerBite(m) {
    if (!m) return;
    if (m.id) {
      const idx = prowlers.findIndex((x) => x.id === m.id);
      if (idx >= 0) {
        disposeObj(prowlers[idx].mesh);
        prowlers.splice(idx, 1);
      }
    }
    if (o.playerAlive?.() && !o.localInvulnerable?.()) {
      triggerLocalProwlerDebuff(Number(m.dur) || FADE_PROWLER_BLIND_DUR);
      o.sound?.('hit', o.camera.position, 0.85);
    }
  }
  function receiveOrb(m, fallbackTeam) {
    if (!m || !Array.isArray(m.p) || !Array.isArray(m.v)) return;
    const kind = m.kind === 'haunt' ? 'haunt' : 'seize';
    spawnOrbInternal({ id: m.id, kind, team: fallbackTeam || m.team || 'red', p: m.p, v: m.v, ownerIsLocal: false });
  }
  function receiveSeizeHit(m, fallbackTeam) {
    if (!m || !Array.isArray(m.center) || !o.playerAlive?.() || o.localInvulnerable?.()) return;
    const dur = Number(m.dur) || FADE_SEIZE_DUR;
    triggerLocalDeaf(dur);
    const existing = m.id ? seizeZones.find((z) => z.id === m.id) : null;
    if (existing) {
      existing.tethersLocal = true;
      existing.time = Math.max(existing.time, dur);
    } else {
      spawnSeizeZone(new THREE.Vector3(m.center[0], m.center[1] || 0.05, m.center[2]), fallbackTeam || m.team || 'red', false, m.id);
      const created = seizeZones[seizeZones.length - 1];
      if (created) created.tethersLocal = true;
    }
  }
  function receiveHauntDestroy(m) {
    if (!m?.id) return;
    const h = haunts.find((x) => x.id === m.id);
    if (h) destroyHaunt(h, false);
  }

  function getProwlerBar() {
    const p = prowlers.find((item) => item.ownerIsLocal);
    if (!p) return null;
    return { active: true, remaining: Math.max(0, p.patrolLeft), max: FADE_PROWLER_LIFE, aggro: p.state === 'chase' };
  }

  function reset() {
    for (const p of prowlers) disposeObj(p.mesh);
    prowlers.length = 0;
    for (const t of thrownOrbs) disposeObj(t.mesh);
    thrownOrbs.length = 0;
    for (const sz of seizeZones) {
      disposeObj(sz.group);
      for (const l of sz.lines) disposeObj(l.line);
    }
    seizeZones.length = 0;
    for (const h of haunts) disposeObj(h.mesh);
    haunts.length = 0;
    for (const target of [...darkFaces.keys()]) clearDarkFace(target);
    localBlindTime = 0;
    localSlowTime = 0;
    if (localDeafTime > 0) { localDeafTime = 0; o.setHearing?.(1); }
    blindRig.visible = false;
  }

  return {
    castProwler,
    throwSeize: () => throwOrb('seize'),
    throwHaunt: () => throwOrb('haunt'),
    receiveProwler,
    receiveProwlerDir,
    receiveProwlerDmg,
    receiveProwlerBite,
    receiveOrb,
    receiveSeizeHit,
    receiveHauntDestroy,
    damageProwler,
    damageHauntHead,
    prowlerMeshes,
    hauntHeadMeshes,
    clampToSeize,
    getProwlerBar,
    isLocalSlowed: () => localSlowTime > 0,
    isLocalBlinded: () => localBlindTime > 0,
    update,
    reset,
    inspect: () => ({
      prowlers: prowlers.length,
      thrownOrbs: thrownOrbs.length,
      seizeZones: seizeZones.length,
      haunts: haunts.length,
      darkBlindedFaces: darkFaces.size,
    }),
  };
}
