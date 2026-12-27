// Medkits inside the covered bridges: full heal on touch, then respawn after MEDKIT_RESPAWN seconds.
import * as THREE from 'three';

export const MEDKIT_RESPAWN = 30;
export const MEDKIT_RADIUS = 1.15;

function labelSprite() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(0.9, 0.45, 1);
  let shown = '';
  s.userData.set = (text) => {
    if (text === shown) return;
    shown = text;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 64);
    g.font = 'bold 34px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = '#06210f';
    g.strokeText(text, 64, 32);
    g.fillStyle = '#7dffa6';
    g.fillText(text, 64, 32);
    tex.needsUpdate = true;
  };
  return s;
}

export function createMedkits(scene, spots) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f7f8, roughness: 0.45 }),
    red = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a3a).multiplyScalar(1.6) }),
    dark = new THREE.MeshStandardMaterial({ color: 0x1b2a33, roughness: 0.7 });
  const add = (parent, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const kits = spots.map(([x, y, z]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const kit = new THREE.Group();
    kit.position.y = 0.6;
    g.add(kit);
    add(kit, new THREE.BoxGeometry(0.5, 0.32, 0.36), white, 0, 0, 0);
    add(kit, new THREE.BoxGeometry(0.2, 0.04, 0.05), dark, 0, 0.2, 0);
    add(kit, new THREE.BoxGeometry(0.28, 0.012, 0.08), red, 0, 0.166, 0);
    add(kit, new THREE.BoxGeometry(0.08, 0.012, 0.26), red, 0, 0.166, 0);
    for (const s of [-1, 1]) {
      add(kit, new THREE.BoxGeometry(0.22, 0.07, 0.012), red, 0, 0, s * 0.181);
      add(kit, new THREE.BoxGeometry(0.07, 0.22, 0.012), red, 0, 0, s * 0.181);
    }
    const label = labelSprite();
    label.position.y = 0.75;
    label.visible = false;
    g.add(label);
    scene.add(g);
    return { g, kit, label, x, y, z, ready: true, timer: 0 };
  });
  let clock = 0;
  // Returns the kit that was picked up this frame (or null).
  function update(dt, player, canHeal) {
    clock += dt;
    let picked = null;
    for (const k of kits) {
      if (!k.ready) {
        k.timer -= dt;
        k.label.userData.set(`0:${String(Math.max(0, Math.ceil(k.timer))).padStart(2, '0')}`);
        if (k.timer <= 0) {
          k.ready = true;
          k.kit.visible = true;
          k.label.visible = false;
        }
        continue;
      }
      k.kit.rotation.y = clock * 1.6;
      k.kit.position.y = 0.6 + Math.sin(clock * 2.4 + k.x) * 0.07;
      const dx = player.x - k.x,
        dz = player.z - k.z,
        feet = player.y - 1.2;
      if (canHeal && !picked && dx * dx + dz * dz < MEDKIT_RADIUS * MEDKIT_RADIUS && Math.abs(feet - k.y) < 1.4) {
        k.ready = false;
        k.timer = MEDKIT_RESPAWN;
        k.kit.visible = false;
        k.label.visible = true;
        picked = k;
      }
    }
    return picked;
  }
  return { kits, update };
}

export const BOOST_RESPAWN = 30;
export const BOOST_RADIUS = 1.25;

// Glowing energy boost orb in the center of the underground tunnel.
export function createBoostPickup(scene, pos) {
  const [x, y, z] = pos;
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const orb = new THREE.Group();
  orb.position.y = 0.85;
  g.add(orb);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: 0xff9f1c,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.3,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
  core.raycast = () => {};
  orb.add(core);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0x45f5ff, transparent: true, opacity: 0.85 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 28), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 28), ringMat);
  ring2.rotation.x = Math.PI / 2;
  ring1.raycast = ring2.raycast = () => {};
  orb.add(ring1, ring2);

  const glowLight = new THREE.PointLight(0xffb833, 5, 7);
  glowLight.position.y = 0.85;
  g.add(glowLight);

  const label = labelSprite();
  label.position.y = 1.1;
  label.visible = false;
  g.add(label);

  scene.add(g);

  const state = { g, orb, label, glowLight, x, y, z, ready: true, timer: 0 };
  let clock = 0;

  function consume() {
    state.ready = false;
    state.timer = BOOST_RESPAWN;
    state.orb.visible = false;
    state.glowLight.visible = false;
    state.label.visible = true;
    state.label.userData.set(`0:${String(BOOST_RESPAWN).padStart(2, '0')}`);
  }

  function reset() {
    state.ready = true;
    state.timer = 0;
    state.orb.visible = true;
    state.glowLight.visible = true;
    state.label.visible = false;
  }

  function update(dt, player, canPick) {
    clock += dt;
    if (!state.ready) {
      state.timer -= dt;
      state.label.userData.set(`0:${String(Math.max(0, Math.ceil(state.timer))).padStart(2, '0')}`);
      if (state.timer <= 0) reset();
      return false;
    }
    state.orb.rotation.y = clock * 2.1;
    ring1.rotation.z = clock * 1.7;
    ring2.rotation.y = -clock * 1.4;
    state.orb.position.y = 0.85 + Math.sin(clock * 3) * 0.1;
    if (!canPick) return false;
    const dx = player.x - state.x,
      dz = player.z - state.z,
      feet = player.y - 1.5;
    if (dx * dx + dz * dz < BOOST_RADIUS * BOOST_RADIUS && Math.abs(feet - state.y) < 1.8) {
      consume();
      return true;
    }
    return false;
  }

  return { state, update, consume, reset };
}
