// Bibi's fast bouncing zero-gravity bubblegum (Q) and Barley's distance-scaled lobbed Molotov (Q).
import * as THREE from 'three';

export const BUBBLE_RADIUS = 0.72;
export const BUBBLE_SPEED = 32; // 2x faster
export const BUBBLE_DURATION = 7;
export const BUBBLE_DAMAGE = 85;

export const MOLOTOV_MAX_RANGE = 54; // 2/3 of base-to-base distance (~81 m)
export const MOLOTOV_MAX_FLIGHT = 3.5; // max flight time at max range; scales linearly down to 0
export const MOLOTOV_RADIUS = 4.6; // 4 m + 15%
export const MOLOTOV_DPS = 80;
export const MOLOTOV_DURATION = 5;

export const BARLEY_SLOW_RANGE = 24.0;    // 8 tiles (8 × 3 m) target detection radius
export const BARLEY_SLOW_RADIUS = 6.0;    // 6.0 m sticky puddle radius
export const BARLEY_SLOW_DURATION = 7.0;  // 7.0 s puddle lifetime (then disappears!)
export const BARLEY_SLOW_FACTOR = 0.5;    // Halves enemy movement speed inside puddle

export const BIBI_ULT_RANGE = 17.22; // +2.5 m (14.72 -> 17.22 m)
export const BIBI_ULT_HALF_ANGLE = (130 * Math.PI) / 360; // 65 deg each side = 130 deg sector
export const BIBI_ULT_MIN_DIST = 0.5; // 50 cm in front of Bibi (never inside her!)
export function bibiPullTargetDist(dist) {
  if (dist <= 5.0) return Math.min(dist, BIBI_ULT_MIN_DIST);
  const t = Math.min(1, (dist - 5.0) / (BIBI_ULT_RANGE - 5.0));
  return BIBI_ULT_MIN_DIST + t * (3.0 - BIBI_ULT_MIN_DIST);
}

export function molotovFlightTime(distance) {
  return Math.max(0, Math.min(MOLOTOV_MAX_FLIGHT, (distance / MOLOTOV_MAX_RANGE) * MOLOTOV_MAX_FLIGHT));
}

function createFirePoolTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,244,180,0.95)');
  grad.addColorStop(0.28, 'rgba(255,148,28,0.88)');
  grad.addColorStop(0.62, 'rgba(220,54,14,0.75)');
  grad.addColorStop(0.86, 'rgba(72,18,8,0.52)');
  grad.addColorStop(1, 'rgba(20,6,2,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createFlameTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(32, 92, 4, 32, 72, 54);
  grad.addColorStop(0, 'rgba(255,255,220,1)');
  grad.addColorStop(0.25, 'rgba(255,198,48,0.92)');
  grad.addColorStop(0.58, 'rgba(255,82,16,0.65)');
  grad.addColorStop(0.85, 'rgba(180,22,4,0.22)');
  grad.addColorStop(1, 'rgba(120,8,0,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(32, 6);
  g.quadraticCurveTo(56, 56, 52, 96);
  g.quadraticCurveTo(32, 124, 12, 96);
  g.quadraticCurveTo(8, 56, 32, 6);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createBrawlAgents(o) {
  const bubbles = [];
  const molotovs = [];
  const pools = [];
  const slowBottles = [];
  const slowPools = [];
  const pulls = [];
  const slashWaves = [];
  const ray = new THREE.Raycaster();
  const tmpDir = new THREE.Vector3();

  const poolTex = createFirePoolTexture();
  const flameTex = createFlameTexture();

  // Shared geometries for zero per-cast GPU leaks.
  const bubbleGeo = new THREE.SphereGeometry(BUBBLE_RADIUS, 24, 18);
  const bubbleCoreGeo = new THREE.SphereGeometry(BUBBLE_RADIUS * 0.62, 16, 12);
  const bottleGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.34, 12);
  const flameTipGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const poolDiscGeo = new THREE.CircleGeometry(MOLOTOV_RADIUS, 40);
  const poolGlowGeo = new THREE.CircleGeometry(MOLOTOV_RADIUS * 1.42, 32);
  const ringGeo = new THREE.RingGeometry(MOLOTOV_RADIUS - 0.16, MOLOTOV_RADIUS, 44);
  const emberGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);

  // Pre-warm Molotov textures & shader programs once at startup (hidden far below floor) so the
  // very first Molotov detonation NEVER triggers shader compilation or texture upload stutters!
  {
    const warmup = new THREE.Group();
    warmup.position.set(0, -120, 0);
    warmup.scale.setScalar(0.001);
    const wDisc = new THREE.Mesh(
      poolDiscGeo,
      new THREE.MeshBasicMaterial({ map: poolTex || null, transparent: true, opacity: 0.01, depthWrite: false }),
    );
    const wGlow = new THREE.Mesh(
      poolGlowGeo,
      new THREE.MeshBasicMaterial({ map: poolTex || null, transparent: true, opacity: 0.01, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    const wFlame = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: flameTex || null, color: 0xff8a24, transparent: true, opacity: 0.01, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    const wEmber = new THREE.Mesh(
      emberGeo,
      new THREE.MeshBasicMaterial({ color: 0xff8822, transparent: true, opacity: 0.01, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    wDisc.raycast = wGlow.raycast = wFlame.raycast = wEmber.raycast = () => {};
    wDisc.frustumCulled = wGlow.frustumCulled = wFlame.frustumCulled = wEmber.frustumCulled = false;
    warmup.add(wDisc, wGlow, wFlame, wEmber);
    o.scene.add(warmup);
  }

  function createBubbleMesh() {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(
      bubbleGeo,
      new THREE.MeshStandardMaterial({
        color: 0xff66cc,
        emissive: 0xd926a9,
        emissiveIntensity: 0.75,
        roughness: 0.14,
        metalness: 0.08,
        transparent: true,
        opacity: 0.86,
      }),
    );
    const core = new THREE.Mesh(
      bubbleCoreGeo,
      new THREE.MeshBasicMaterial({ color: 0xffb3e6, transparent: true, opacity: 0.5 }),
    );
    outer.raycast = core.raycast = () => {};
    g.add(outer, core);
    return g;
  }

  function spawnBubble(posArr, velArr, team, ownerIsLocal, ownerBot = null) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const mesh = createBubbleMesh();
    mesh.position.copy(p);
    o.scene.add(mesh);
    bubbles.push({
      p,
      v,
      team,
      ownerIsLocal,
      ownerBot,
      time: BUBBLE_DURATION,
      age: 0,
      hitCooldown: new Map(),
      mesh,
    });
    o.sound?.('gumBounce', p, 1.0);
    return true;
  }

  function castBubbleFrom(origin, dirIn, team, ownerBot = null) {
    const dir = dirIn.clone();
    dir.y = 0;
    if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1);
    dir.normalize();
    const start = new THREE.Vector3(origin.x, Math.max(0.95, origin.y), origin.z).addScaledVector(dir, 1.15);
    const vel = dir.multiplyScalar(BUBBLE_SPEED);
    spawnBubble(start.toArray(), vel.toArray(), team, false, ownerBot);
    if (o.isMp() && !o.isGuest()) o.send({ t: 'bibiBubble', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  function castBubble() {
    // Strictly horizontal launch AT THE PLAYER'S CURRENT ELEVATION (underground, grass, or tower!).
    const dir = o.camera.getWorldDirection(new THREE.Vector3());
    dir.y = 0;
    if (dir.lengthSq() < 1e-4) dir.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
    dir.normalize();
    const start = new THREE.Vector3(o.camera.position.x, o.camera.position.y - 0.45, o.camera.position.z).addScaledVector(dir, 1.15);
    const vel = dir.multiplyScalar(BUBBLE_SPEED);
    const team = o.myTeam();
    spawnBubble(start.toArray(), vel.toArray(), team, true);
    if (o.isMp()) o.send({ t: 'bibiBubble', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  function findMolotovTarget() {
    const eye = o.camera.position;
    const fwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const team = o.myTeam();
    const rem = o.remote();
    // Enemy human player ALWAYS has highest priority over bots (within MOLOTOV_MAX_RANGE).
    if (o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== team) {
      const toRem = rem.eye.clone().sub(eye);
      const dist = toRem.length();
      if (dist <= MOLOTOV_MAX_RANGE) {
        const cos = dist < 0.2 ? 1 : toRem.dot(fwd) / dist;
        if (cos > 0.25 && !o.blocked(eye, rem.eye)) {
          return { x: rem.eye.x, y: Math.max(0, rem.eye.y - 1.65), z: rem.eye.z };
        }
      }
    }
    // Otherwise pick the visible enemy bot closest to the crosshair within MOLOTOV_MAX_RANGE.
    let best = null,
      bestScore = -Infinity;
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      const bEye = b.g.position.clone().add(new THREE.Vector3(0, 1.35, 0));
      const toBot = bEye.clone().sub(eye);
      const dist = toBot.length();
      if (dist > MOLOTOV_MAX_RANGE) continue;
      const cos = dist < 0.2 ? 1 : toBot.dot(fwd) / dist;
      if (cos < 0.25) continue;
      if (o.blocked(eye, bEye)) continue;
      const score = cos - dist * 0.002;
      if (score > bestScore) {
        bestScore = score;
        best = { x: b.g.position.x, y: b.g.position.y, z: b.g.position.z };
      }
    }
    return best;
  }

  function spawnMolotov(startArr, targetArr, team, ownerIsLocal, dpsScale = 1) {
    const start = new THREE.Vector3(...startArr);
    const target = new THREE.Vector3(...targetArr);
    const dist = Math.hypot(target.x - start.x, target.z - start.z);
    const T = molotovFlightTime(dist);
    if (T <= 0.02) {
      spawnPool(target, team, ownerIsLocal, dpsScale);
      return true;
    }
    // Scale gravity so the lob has a clean readable parabolic arc at every distance (0..54 m -> 0..4.5 s).
    const arcH = Math.min(9.5, 1.4 + dist * 0.14);
    const g = (8 * arcH) / (T * T);
    const v = new THREE.Vector3(
      (target.x - start.x) / T,
      (target.y - start.y + 0.5 * g * T * T) / T,
      (target.z - start.z) / T,
    );
    const bottle = new THREE.Group();
    const body = new THREE.Mesh(
      bottleGeo,
      new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.25, metalness: 0.15 }),
    );
    const fire = new THREE.Mesh(
      flameTipGeo,
      new THREE.MeshBasicMaterial({ color: 0xff8b24 }),
    );
    fire.position.y = 0.22;
    body.raycast = fire.raycast = () => {};
    bottle.add(body, fire);
    bottle.position.copy(start);
    o.scene.add(bottle);

    const warnMat = new THREE.MeshBasicMaterial({
      color: 0xff6a1a,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const warn = new THREE.Mesh(ringGeo, warnMat);
    warn.rotation.x = -Math.PI / 2;
    warn.position.set(target.x, target.y + 0.06, target.z);
    warn.raycast = () => {};
    o.scene.add(warn);

    molotovs.push({ start, target, p: start.clone(), v, g, duration: T, elapsed: 0, team, ownerIsLocal, dpsScale, bottle, warn });
    o.sound?.('molotovFly', start, 1.0);
    return true;
  }

  function castMolotov() {
    const target = findMolotovTarget();
    if (!target) return false;
    const start = o.camera.position.clone().add(new THREE.Vector3(0, -0.15, 0));
    const end = [target.x, target.y, target.z];
    spawnMolotov(start.toArray(), end, o.myTeam(), true);
    if (o.isMp()) o.send({ t: 'barleyMolotov', s: start.toArray(), e: end });
    return true;
  }

  function spawnPool(center, team, ownerIsLocal, dpsScale = 1, radiusScale = 1, voltRegen = false) {
    const poolRadius = MOLOTOV_RADIUS * radiusScale;
    const group = new THREE.Group();
    group.position.set(center.x, center.y + 0.05, center.z);
    if (radiusScale !== 1) group.scale.set(radiusScale, 1, radiusScale);

    // Rich glowing charred/lava base disc.
    const discMat = new THREE.MeshBasicMaterial({
      color: poolTex ? 0xffffff : 0xff5a14,
      map: poolTex || null,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(poolDiscGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.raycast = () => {};
    group.add(disc);

    // Soft additive firelight glow disc (replaces dynamic PointLight so Three.js NEVER recompiles scene shaders!).
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff781f,
      map: poolTex || null,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Mesh(poolGlowGeo, glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.01;
    glow.raycast = () => {};
    group.add(glow);

    // Bright burning rim ring.
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0xffc43d,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const border = new THREE.Mesh(ringGeo, borderMat);
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.025;
    border.raycast = () => {};
    group.add(border);

    // 3 shared additive flame materials for 24 sprites (zero per-sprite material allocation overhead).
    const flameColors = [0xffe066, 0xff8a24, 0xff4e14];
    const flameMats = flameColors.map(
      (color) =>
        new THREE.SpriteMaterial({
          map: flameTex || null,
          color,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
    );
    const flames = [];
    for (let i = 0; i < 24; i++) {
      const a = i * 2.39996323;
      const r = Math.sqrt((i + 0.5) / 24) * (MOLOTOV_RADIUS * 0.88);
      const baseH = 1.05 + (1 - r / MOLOTOV_RADIUS) * 0.95 + (i % 3) * 0.22;
      const baseW = 0.72 + (i % 4) * 0.16;
      const sp = new THREE.Sprite(flameMats[i % 3]);
      const bx = Math.cos(a) * r,
        bz = Math.sin(a) * r;
      sp.position.set(bx, baseH * 0.44, bz);
      sp.scale.set(baseW, baseH, 1);
      sp.raycast = () => {};
      group.add(sp);
      flames.push({ sp, bx, bz, baseW, baseH, phase: i * 1.17, speed: 7 + (i % 5) * 1.6 });
    }

    // 2 shared additive ember materials for 18 rising glowing sparks.
    const emberMats = [0xff8822, 0xffe484].map(
      (color) =>
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
    );
    const embers = [];
    for (let i = 0; i < 18; i++) {
      const a = i * 1.9;
      const r = ((i * 13) % 100) / 100 * (MOLOTOV_RADIUS * 0.85);
      const em = new THREE.Mesh(emberGeo, emberMats[i % 2]);
      em.raycast = () => {};
      group.add(em);
      embers.push({ mesh: em, bx: Math.cos(a) * r, bz: Math.sin(a) * r, t: (i / 18), speed: 0.55 + (i % 4) * 0.16 });
    }

    o.scene.add(group);
    o.fx?.explode?.(center.clone().add(new THREE.Vector3(0, 0.4, 0)));
    o.sound?.(voltRegen ? 'fireIgnite' : 'molotovBreak', center, 1.0);
    pools.push({ center: center.clone(), team, ownerIsLocal, dpsScale, poolRadius, voltRegen, time: MOLOTOV_DURATION, age: 0, group, discMat, glowMat, borderMat, flameMats, emberMats, flames, embers });
  }

  function spawnBibiSlashVisual(origin, fwd) {
    const yaw = Math.atan2(fwd.x, fwd.z);
    const arcGeo = new THREE.RingGeometry(0.6, BIBI_ULT_RANGE, 28, 1, -BIBI_ULT_HALF_ANGLE, BIBI_ULT_HALF_ANGLE * 2);
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = yaw - Math.PI / 2;
    arc.position.set(origin.x, Math.max(0.15, origin.y - 1.35), origin.z);
    arc.raycast = () => {};
    o.scene.add(arc);
    slashWaves.push({ mesh: arc, life: 0.48, maxLife: 0.48 });
  }

  function castBibiUlt() {
    const eye = o.camera.position.clone();
    const fwd = o.camera.getWorldDirection(new THREE.Vector3());
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y));
    fwd.normalize();
    const cosLimit = Math.cos(BIBI_ULT_HALF_ANGLE);
    const team = o.myTeam();
    const bibiPos = new THREE.Vector3(eye.x, Math.max(0, eye.y - 1.7), eye.z);
    const botHits = [];

    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      const dx = b.g.position.x - bibiPos.x;
      const dz = b.g.position.z - bibiPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > BIBI_ULT_RANGE || Math.abs(b.g.position.y - bibiPos.y) > 3.5) continue;
      if (dist > 0.25 && (dx * fwd.x + dz * fwd.z) / dist < cosLimit) continue;
      const bEye = b.g.position.clone().add(new THREE.Vector3(0, 1.25, 0));
      const bHead = b.g.position.clone().add(new THREE.Vector3(0, 1.82, 0));
      if (o.blocked(eye, bEye) && o.blocked(eye, bHead)) continue;
      const targetDist = bibiPullTargetDist(dist);
      const radial = dist > 0.05 ? new THREE.Vector3(dx / dist, 0, dz / dist) : fwd.clone();
      const destX = THREE.MathUtils.clamp(bibiPos.x + radial.x * targetDist, -40.5, 40.5);
      const destZ = THREE.MathUtils.clamp(bibiPos.z + radial.z * targetDist, -40.5, 40.5);
      botHits.push({ bot: b, destX, destZ, bEye });
    }

    const remoteHits = [];
    const allRems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    if (o.isMp()) {
      for (const rem of allRems) {
        if (!rem?.alive || rem.invulnerable || rem.team === team) continue;
        const dx = rem.eye.x - bibiPos.x;
        const dz = rem.eye.z - bibiPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= BIBI_ULT_RANGE && Math.abs((rem.eye.y - 1.7) - bibiPos.y) <= 3.5 && (dist <= 0.25 || (dx * fwd.x + dz * fwd.z) / dist >= cosLimit) && !o.blocked(eye, rem.eye)) {
          const targetDist = bibiPullTargetDist(dist);
          const radial = dist > 0.05 ? new THREE.Vector3(dx / dist, 0, dz / dist) : fwd.clone();
          const destX = THREE.MathUtils.clamp(bibiPos.x + radial.x * targetDist, -40.5, 40.5);
          const destZ = THREE.MathUtils.clamp(bibiPos.z + radial.z * targetDist, -40.5, 40.5);
          remoteHits.push({ id: rem.id, destX, destZ, eye: rem.eye.clone() });
        }
      }
    }

    // Bibi's X ultimate ALWAYS fires when pressed (even if no enemy is inside the area!).
    const pulledCount = botHits.length + remoteHits.length;
    spawnBibiSlashVisual(eye, fwd);
    o.sound?.('bibiPull', eye, 1.0);
    for (const h of botHits) {
      o.onTargetDisplaced?.(`bot_${h.bot.index}`, h.bot.g.position.x, h.bot.g.position.z);
      for (let k = pulls.length - 1; k >= 0; k--) if (pulls[k].bot === h.bot) pulls.splice(k, 1);
      pulls.push({ bot: h.bot, destX: h.destX, destZ: h.destZ, speed: 24, time: 0.72 });
      o.fx?.sparks?.(h.bEye, null, 'heal', 12, 4.0);
    }
    for (const rh of remoteHits) {
      o.send({ t: 'pullTo', ...(rh.id ? { to: rh.id } : {}), x: rh.destX, z: rh.destZ, speed: 24 });
      o.fx?.sparks?.(rh.eye, null, 'heal', 12, 4.0);
    }
    return { cast: true, pulledCount };
  }

  function castBibiUltFrom(origin, fwdIn, team, casterBot) {
    const fwd = fwdIn.clone();
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, 1);
    fwd.normalize();
    const cosLimit = Math.cos(BIBI_ULT_HALF_ANGLE);
    const eye = new THREE.Vector3(origin.x, origin.y + 1.35, origin.z);
    const bibiPos = new THREE.Vector3(origin.x, origin.y, origin.z);

    const botHits = [];
    for (const b of o.bots) {
      if (!b.alive || b === casterBot || b.team === team) continue;
      const dx = b.g.position.x - bibiPos.x;
      const dz = b.g.position.z - bibiPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > BIBI_ULT_RANGE || Math.abs(b.g.position.y - bibiPos.y) > 3.5) continue;
      if (dist > 0.25 && (dx * fwd.x + dz * fwd.z) / dist < cosLimit) continue;
      const bEye = b.g.position.clone().add(new THREE.Vector3(0, 1.25, 0));
      const bHead = b.g.position.clone().add(new THREE.Vector3(0, 1.82, 0));
      if (o.blocked(eye, bEye) && o.blocked(eye, bHead)) continue;
      const targetDist = bibiPullTargetDist(dist);
      const radial = dist > 0.05 ? new THREE.Vector3(dx / dist, 0, dz / dist) : fwd.clone();
      const destX = THREE.MathUtils.clamp(bibiPos.x + radial.x * targetDist, -40.5, 40.5);
      const destZ = THREE.MathUtils.clamp(bibiPos.z + radial.z * targetDist, -40.5, 40.5);
      botHits.push({ bot: b, destX, destZ, bEye });
    }

    let localHit = null;
    if (o.myTeam() !== team && o.playerAlive?.()) {
      const lp = o.camera.position;
      const dx = lp.x - bibiPos.x;
      const dz = lp.z - bibiPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= BIBI_ULT_RANGE && Math.abs((lp.y - 1.7) - bibiPos.y) <= 3.5 && (dist <= 0.25 || (dx * fwd.x + dz * fwd.z) / dist >= cosLimit) && !o.blocked(eye, lp)) {
        const targetDist = bibiPullTargetDist(dist);
        const radial = dist > 0.05 ? new THREE.Vector3(dx / dist, 0, dz / dist) : fwd.clone();
        const destX = THREE.MathUtils.clamp(bibiPos.x + radial.x * targetDist, -40.5, 40.5);
        const destZ = THREE.MathUtils.clamp(bibiPos.z + radial.z * targetDist, -40.5, 40.5);
        localHit = { destX, destZ, eye: lp.clone() };
      }
    }

    const remoteHits = [];
    const allRems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    if (o.isMp()) {
      for (const rem of allRems) {
        if (!rem?.alive || rem.invulnerable || rem.team === team) continue;
        const dx = rem.eye.x - bibiPos.x;
        const dz = rem.eye.z - bibiPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= BIBI_ULT_RANGE && Math.abs((rem.eye.y - 1.7) - bibiPos.y) <= 3.5 && (dist <= 0.25 || (dx * fwd.x + dz * fwd.z) / dist >= cosLimit) && !o.blocked(eye, rem.eye)) {
          const targetDist = bibiPullTargetDist(dist);
          const radial = dist > 0.05 ? new THREE.Vector3(dx / dist, 0, dz / dist) : fwd.clone();
          const destX = THREE.MathUtils.clamp(bibiPos.x + radial.x * targetDist, -40.5, 40.5);
          const destZ = THREE.MathUtils.clamp(bibiPos.z + radial.z * targetDist, -40.5, 40.5);
          remoteHits.push({ id: rem.id, destX, destZ, eye: rem.eye.clone() });
        }
      }
    }

    const pulledCount = botHits.length + (localHit ? 1 : 0) + remoteHits.length;
    if (pulledCount === 0) return 0;

    spawnBibiSlashVisual(eye, fwd);
    o.sound?.('bibiPull', eye, 0.95);
    for (const h of botHits) {
      o.onTargetDisplaced?.(`bot_${h.bot.index}`, h.bot.g.position.x, h.bot.g.position.z);
      for (let k = pulls.length - 1; k >= 0; k--) if (pulls[k].bot === h.bot) pulls.splice(k, 1);
      pulls.push({ bot: h.bot, destX: h.destX, destZ: h.destZ, speed: 24, time: 0.72 });
      o.fx?.sparks?.(h.bEye, null, 'heal', 12, 4.0);
    }
    if (localHit) {
      o.pullLocal?.({ x: localHit.destX, z: localHit.destZ, speed: 24, time: 0.5, kind: 'bibi' });
      o.fx?.sparks?.(localHit.eye, null, 'heal', 12, 4.0);
    }
    for (const rh of remoteHits) {
      o.send({ t: 'pullTo', ...(rh.id ? { to: rh.id } : {}), x: rh.destX, z: rh.destZ, speed: 24 });
      o.fx?.sparks?.(rh.eye, null, 'heal', 12, 4.0);
    }
    return pulledCount;
  }

  // ── BARLEY E: STICKY SLOW BOTTLE & 6 M / 7 S PUDDLE (HALVES ENEMY MOVEMENT SPEED!) ──
  function findBarleySlowTarget(origin, team) {
    const allRems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    let best = null, bestD = BARLEY_SLOW_RANGE;
    if (o.isMp()) {
      for (const rem of allRems) {
        if (!rem?.alive || rem.invulnerable || rem.team === team) continue;
        const d = Math.hypot(rem.eye.x - origin.x, rem.eye.z - origin.z);
        if (d <= bestD) {
          bestD = d;
          best = { x: rem.eye.x, y: 0, z: rem.eye.z };
        }
      }
    }
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      const d = Math.hypot(b.g.position.x - origin.x, b.g.position.z - origin.z);
      if (d <= bestD) {
        bestD = d;
        best = { x: b.g.position.x, y: 0, z: b.g.position.z };
      }
    }
    return best;
  }

  function spawnSlowPool(center, team) {
    // Strictly at grass/ground level (NEVER floating above grass!)
    const groundCenter = new THREE.Vector3(center.x, 0, center.z);
    const group = new THREE.Group();
    group.position.set(groundCenter.x, 0.022, groundCenter.z);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x16c8b2,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(BARLEY_SLOW_RADIUS, 44), discMat);
    disc.rotation.x = -Math.PI / 2;
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x0b7068,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const inner = new THREE.Mesh(new THREE.CircleGeometry(BARLEY_SLOW_RADIUS * 0.72, 32), innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.005;
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x7effec,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(BARLEY_SLOW_RADIUS - 0.18, BARLEY_SLOW_RADIUS, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    group.add(disc, inner, ring);

    // Flat glossy puddle blisters strictly flush on the puddle surface (never hovering above grass!)
    const bubs = [];
    const bubGeo = new THREE.SphereGeometry(0.18, 10, 6);
    for (let i = 0; i < 16; i++) {
      const bMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x5efce8 : 0x22e09c,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const bm = new THREE.Mesh(bubGeo, bMat);
      const ang = (i / 16) * Math.PI * 2 + i * 0.5;
      const rad = 0.6 + ((i * 1.37) % (BARLEY_SLOW_RADIUS - 0.9));
      bm.position.set(Math.cos(ang) * rad, 0.015, Math.sin(ang) * rad);
      bm.scale.set(1, 0.24, 1);
      group.add(bm);
      bubs.push({ mesh: bm, mat: bMat, phase: i * 0.9, bx: Math.cos(ang) * rad, bz: Math.sin(ang) * rad });
    }
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    o.fx?.sparks?.(groundCenter.clone().add(new THREE.Vector3(0, 0.18, 0)), null, 'heal', 18, 5.5);
    o.sound?.('molotovBreak', groundCenter, 0.9);
    slowPools.push({ center: groundCenter, team, time: BARLEY_SLOW_DURATION, age: 0, group, discMat, innerMat, ringMat, bubs });
  }

  function spawnSlowBottle(startArr, endArr, team) {
    const start = new THREE.Vector3(...startArr);
    const end = new THREE.Vector3(endArr[0], 0, endArr[2]);
    const dist = Math.hypot(end.x - start.x, end.z - start.z);
    const duration = THREE.MathUtils.clamp(dist / 26.0, 0.28, 1.15);
    const g = 18.0;
    const vx = (end.x - start.x) / duration;
    const vz = (end.z - start.z) / duration;
    const vy = (end.y - start.y + 0.5 * g * duration * duration) / duration;

    const bottle = new THREE.Group();
    const glass = new THREE.Mesh(
      bottleGeo,
      new THREE.MeshStandardMaterial({ color: 0x16d4b8, emissive: 0x0a7c70, emissiveIntensity: 0.75, roughness: 0.2 }),
    );
    const cap = new THREE.Mesh(flameTipGeo, new THREE.MeshBasicMaterial({ color: 0x8effef }));
    cap.position.y = 0.22;
    glass.raycast = cap.raycast = () => {};
    bottle.add(glass, cap);
    bottle.position.copy(start);

    const warn = new THREE.Mesh(
      new THREE.RingGeometry(BARLEY_SLOW_RADIUS - 0.22, BARLEY_SLOW_RADIUS, 36),
      new THREE.MeshBasicMaterial({ color: 0x4efce4, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }),
    );
    warn.rotation.x = -Math.PI / 2;
    warn.position.set(end.x, 0.025, end.z);
    warn.raycast = () => {};
    o.scene.add(bottle, warn);
    o.sound?.('molotovFly', start, 0.9);
    slowBottles.push({ start, end, p: start.clone(), v: new THREE.Vector3(vx, vy, vz), g, elapsed: 0, duration, team, bottle, warn });
    return true;
  }

  function castBarleySlowBottle() {
    const team = o.myTeam();
    const target = findBarleySlowTarget(o.camera.position, team);
    if (!target) return false;
    const start = o.camera.position.clone().add(new THREE.Vector3(0, -0.18, 0));
    const end = new THREE.Vector3(target.x, 0, target.z);
    spawnSlowBottle(start.toArray(), end.toArray(), team);
    if (o.isMp()) o.send({ t: 'barleySlow', s: start.toArray(), e: end.toArray() });
    return true;
  }

  function castBarleySlowBottleFrom(startPos, targetPos, team) {
    const s = [startPos.x, startPos.y + 1.35, startPos.z];
    const e = [targetPos.x, 0, targetPos.z];
    spawnSlowBottle(s, e, team);
    if (o.isMp() && !o.isGuest()) o.send({ t: 'barleySlow', s, e });
    return true;
  }

  function isInBarleySlowPuddle(pos, entityTeam) {
    if (!pos || !slowPools.length) return false;
    const r2 = BARLEY_SLOW_RADIUS * BARLEY_SLOW_RADIUS;
    for (const sp of slowPools) {
      if (sp.team === entityTeam) continue;
      const dx = pos.x - sp.center.x, dz = pos.z - sp.center.z;
      if (dx * dx + dz * dz <= r2 && Math.abs(pos.y - sp.center.y) <= 2.4) return true;
    }
    return false;
  }

  function removeSlowBottle(i) {
    const sb = slowBottles[i];
    o.scene.remove(sb.bottle, sb.warn);
    sb.bottle.traverse((c) => { if (c.isMesh) c.material?.dispose?.(); });
    sb.warn.geometry?.dispose?.();
    sb.warn.material?.dispose?.();
    slowBottles.splice(i, 1);
  }

  function removeSlowPool(i) {
    const sp = slowPools[i];
    o.scene.remove(sp.group);
    sp.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    slowPools.splice(i, 1);
  }

  function removeBubble(i) {
    const b = bubbles[i];
    o.scene.remove(b.mesh);
    b.mesh.traverse((m) => { if (m.isMesh) m.material.dispose(); });
    bubbles.splice(i, 1);
  }

  function removeMolotov(i) {
    const m = molotovs[i];
    o.scene.remove(m.bottle, m.warn);
    m.bottle.traverse((c) => { if (c.isMesh) c.material.dispose(); });
    m.warn.material.dispose();
    molotovs.splice(i, 1);
  }

  function removePool(i) {
    const p = pools[i];
    o.scene.remove(p.group);
    p.discMat.dispose();
    p.glowMat.dispose();
    p.borderMat.dispose();
    for (const m of p.flameMats) m.dispose();
    for (const m of p.emberMats) m.dispose();
    pools.splice(i, 1);
  }

  function update(dt) {
    const isHost = !o.isMp() || !o.isGuest();
    // 1. Update Bibi's fast zero-gravity bouncing bubblegum spheres.
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.time -= dt;
      b.age += dt;
      if (b.time <= 0) {
        o.fx?.sparks?.(b.p, null, 'heal', 12, 4);
        removeBubble(i);
        continue;
      }
      for (const [k, cd] of b.hitCooldown) {
        if (cd - dt <= 0) b.hitCooldown.delete(k);
        else b.hitCooldown.set(k, cd - dt);
      }

      const checkBubbleHits = () => {
        const isBotOwned = !b.ownerIsLocal && !!b.ownerBot && isHost;
        if (!b.ownerIsLocal && !isBotOwned) return;
        for (const bot of o.bots) {
          if (!bot.alive || bot.team === b.team || b.hitCooldown.has(bot)) continue;
          const bCenter = bot.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
          const horizD = Math.hypot(bCenter.x - b.p.x, bCenter.z - b.p.z);
          if (horizD <= BUBBLE_RADIUS + 0.72 && Math.abs(bCenter.y - b.p.y) <= 1.35) {
            b.hitCooldown.set(bot, 0.35);
            if (isBotOwned) {
              o.damageBotByBot?.(bot, BUBBLE_DAMAGE, b.ownerBot, tmpDir.copy(b.v).normalize(), b.p);
            } else {
              o.damageBot(bot, BUBBLE_DAMAGE, false, tmpDir.copy(b.v).normalize(), b.p, { weaponName: 'ЖВАЧКА' });
            }
            o.fx?.sparks?.(bCenter, null, 'bot', 10, 4);
          }
        }
        if (isBotOwned && o.myTeam() !== b.team && o.playerAlive?.() && !b.hitCooldown.has('local')) {
          const pCenter = o.camera.position.clone().add(new THREE.Vector3(0, -0.55, 0));
          const horizD = Math.hypot(pCenter.x - b.p.x, pCenter.z - b.p.z);
          if (horizD <= BUBBLE_RADIUS + 0.72 && Math.abs(pCenter.y - b.p.y) <= 1.35) {
            b.hitCooldown.set('local', 0.35);
            o.hurtLocal?.(BUBBLE_DAMAGE, 'bibi_bubble');
            o.fx?.sparks?.(pCenter, null, 'bot', 10, 4);
          }
        }
        const allRems = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
        if (o.isMp()) {
          for (const remPlayer of allRems) {
            if (!remPlayer?.alive || remPlayer.invulnerable || remPlayer.team === b.team) continue;
            const rKey = remPlayer.id || 'remote';
            if (b.hitCooldown.has(rKey)) continue;
            const rCenter = remPlayer.eye.clone().add(new THREE.Vector3(0, -0.55, 0));
            const horizD = Math.hypot(rCenter.x - b.p.x, rCenter.z - b.p.z);
            if (horizD <= BUBBLE_RADIUS + 0.72 && Math.abs(rCenter.y - b.p.y) <= 1.35) {
              b.hitCooldown.set(rKey, 0.35);
              if (o.damageRemoteTarget) o.damageRemoteTarget(remPlayer, BUBBLE_DAMAGE, 'ЖВАЧКА');
              else o.damageRemote(BUBBLE_DAMAGE, 'ЖВАЧКА');
              o.fx?.sparks?.(rCenter, null, 'bot', 10, 4);
            }
          }
        }
        if (b.ownerIsLocal) {
          for (const gen of o.generators) {
            if (gen.health <= 0 || gen.enemy !== (b.team === 'blue') || b.hitCooldown.has(gen)) continue;
            const gPos = gen.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
            const horizD = Math.hypot(gPos.x - b.p.x, gPos.z - b.p.z);
            if (horizD <= BUBBLE_RADIUS + 0.8 && Math.abs(gPos.y - b.p.y) <= 1.45) {
              b.hitCooldown.set(gen, 0.4);
              o.damageGen(gen, BUBBLE_DAMAGE);
              o.fx?.batteryHit?.(gPos);
            }
          }
        }
      };

      // Strictly horizontal motion: check hits BEFORE and AFTER every wall bounce so an enemy
      // standing next to a wall reliably takes 1 hit going in and 1 hit bouncing back out!
      b.v.y = 0;
      let rem = dt;
      for (let step = 0; step < 4 && rem > 1e-4; step++) {
        const speed = Math.hypot(b.v.x, b.v.z);
        const moveDist = speed * rem;
        if (moveDist < 1e-5) break;
        tmpDir.set(b.v.x / speed, 0, b.v.z / speed);
        ray.set(b.p, tmpDir);
        ray.far = moveDist + BUBBLE_RADIUS;
        const hits = ray.intersectObjects(o.solids, false);
        let bounced = false;
        if (hits.length) {
          const hit = hits[0];
          if (b.ownerIsLocal && hit.object?.userData?.sdBox && !b.hitCooldown.has(hit.object.userData.sdBox)) {
            b.hitCooldown.set(hit.object.userData.sdBox, 0.35);
            o.damageSdBox?.(hit.object.userData.sdBox, BUBBLE_DAMAGE);
            o.sound?.('hitmark');
          }
          const n = hit.face
            ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
            : tmpDir.clone().negate();
          n.y = 0;
          if (n.lengthSq() < 1e-4) n.copy(tmpDir).negate();
          else n.normalize();
          if (n.dot(tmpDir) > 0) n.negate();
          const travel = Math.max(0, hit.distance - BUBBLE_RADIUS);
          b.p.addScaledVector(tmpDir, travel);
          checkBubbleHits(); // Hit #1 before reflecting off the wall
          b.v.reflect(n);
          b.v.y = 0;
          b.v.normalize().multiplyScalar(BUBBLE_SPEED);
          b.p.addScaledVector(n, 0.06);
          b.hitCooldown.clear(); // Reset cooldown on bounce so return pass scores Hit #2!
          bounced = true;
          o.sound?.('gumBounce', hit.point, 0.95);
          o.fx?.flash?.(hit.point, 0xff66cc, 0.9, 0.12);
          rem *= Math.max(0, 1 - travel / moveDist);
        } else {
          b.p.addScaledVector(tmpDir, moveDist);
          rem = 0;
        }
        // Fallback outer bounds (real arena perimeter walls in o.solids reflect first)
        const bound = 45.0 - BUBBLE_RADIUS;
        let wallHit = false;
        if (b.p.x < -bound) { b.p.x = -bound; checkBubbleHits(); b.v.x = Math.abs(b.v.x); b.hitCooldown.clear(); bounced = wallHit = true; }
        if (b.p.x > bound) { b.p.x = bound; checkBubbleHits(); b.v.x = -Math.abs(b.v.x); b.hitCooldown.clear(); bounced = wallHit = true; }
        if (b.p.z < -bound) { b.p.z = -bound; checkBubbleHits(); b.v.z = Math.abs(b.v.z); b.hitCooldown.clear(); bounced = wallHit = true; }
        if (b.p.z > bound) { b.p.z = bound; checkBubbleHits(); b.v.z = -Math.abs(b.v.z); b.hitCooldown.clear(); bounced = wallHit = true; }
        if (wallHit) o.sound?.('gumBounce', b.p, 0.95);
        checkBubbleHits(); // Hit #2 after bouncing back (or normal pass hit)
        if (!bounced && rem <= 1e-4) break;
      }
      b.mesh.position.copy(b.p);
      const pulse = 1 + Math.sin(b.age * 12) * 0.06;
      b.mesh.scale.setScalar(pulse * Math.min(1, b.time / 0.35));
    }

    // 2. Update Barley's lobbed Molotov bottles (distance-proportional flight time 0..4.5 s).
    for (let i = molotovs.length - 1; i >= 0; i--) {
      const m = molotovs[i];
      m.elapsed += dt;
      const t = Math.min(m.elapsed, m.duration);
      m.p.set(
        m.start.x + m.v.x * t,
        m.start.y + m.v.y * t - 0.5 * m.g * t * t,
        m.start.z + m.v.z * t,
      );
      m.bottle.position.copy(m.p);
      m.bottle.rotation.x += dt * 9;
      m.bottle.rotation.z += dt * 6;
      const progress = t / Math.max(0.01, m.duration);
      m.warn.scale.setScalar(0.7 + 0.3 * progress);
      m.warn.material.opacity = 0.32 + 0.38 * Math.abs(Math.sin(t * 10));
      if (m.elapsed >= m.duration) {
        spawnPool(m.target, m.team, m.ownerIsLocal, m.dpsScale ?? 1);
        removeMolotov(i);
      }
    }

    // 3. Update Barley's upgraded fire pools (4.6 m radius, 80 DPS, damages THROUGH WALLS).
    for (let i = pools.length - 1; i >= 0; i--) {
      const p = pools[i];
      p.time -= dt;
      p.age += dt;
      if (p.time <= 0) {
        removePool(i);
        continue;
      }
      const fade = Math.min(1, p.time / 0.65);
      p.discMat.opacity = 0.92 * fade;
      p.glowMat.opacity = (0.36 + 0.12 * Math.sin(p.age * 18) + 0.06 * Math.cos(p.age * 29)) * fade;
      p.borderMat.opacity = (0.65 + 0.25 * Math.sin(p.age * 14)) * fade;
      for (let k = 0; k < p.flameMats.length; k++) {
        p.flameMats[k].opacity = (0.82 + 0.14 * Math.sin(p.age * (10 + k * 2.5))) * fade;
      }
      for (const m of p.emberMats) m.opacity = 0.92 * fade;
      for (const f of p.flames) {
        f.phase += dt * f.speed;
        const h = f.baseH * (0.78 + 0.34 * Math.sin(f.phase)) * fade;
        const w = f.baseW * (0.9 + 0.14 * Math.cos(f.phase * 1.3));
        f.sp.scale.set(w, h, 1);
        f.sp.position.set(
          f.bx + Math.sin(f.phase * 0.8) * 0.12,
          h * 0.44,
          f.bz + Math.cos(f.phase * 0.9) * 0.12,
        );
      }
      for (const em of p.embers) {
        em.t = (em.t + dt * em.speed) % 1;
        const y = 0.15 + em.t * 2.4;
        em.mesh.position.set(
          em.bx + Math.sin(p.age * 4 + em.t * 6) * 0.22,
          y,
          em.bz + Math.cos(p.age * 3.5 + em.t * 5) * 0.22,
        );
        em.mesh.rotation.y += dt * 5;
        em.mesh.scale.setScalar(Math.max(0.01, Math.sin(em.t * Math.PI) * fade));
      }
      const dmg = MOLOTOV_DPS * (p.dpsScale ?? 1) * dt;
      const rad = p.poolRadius || MOLOTOV_RADIUS;
      o.onBushBlast?.(p.center, rad, dmg);
      if (o.playerAlive()) {
        const cp = o.camera.position;
        const inPool = Math.hypot(cp.x - p.center.x, cp.z - p.center.z) <= rad && Math.abs((cp.y - 1.5) - p.center.y) <= 2.6;
        if (inPool) {
          if (p.voltRegen && p.team === o.myTeam() && p.ownerIsLocal) {
            // Volt stepping into his own Ultimate fire starts +100 HP / 5 s regeneration (no self-damage!).
            o.triggerVoltRegen?.();
          } else if (p.team !== o.myTeam() || p.ownerIsLocal) {
            o.hurtLocal(p.team === o.myTeam() ? dmg * 0.5 : dmg, 'molotov');
          }
        }
      }
      if (isHost && p.ownerIsLocal) {
        for (const bot of o.bots) {
          if (!bot.alive || bot.team === p.team) continue;
          const bp = bot.g.position;
          if (Math.hypot(bp.x - p.center.x, bp.z - p.center.z) <= rad && Math.abs(bp.y - p.center.y) <= 2.6) {
            o.damageBot(bot, dmg, false, new THREE.Vector3(0, 1, 0), p.center, { weaponName: 'МОЛОТОВ', dot: true });
          }
        }
      }
    }

    // 4. Update smooth physical pulls for Bibi's ultimate (no teleportation; smoothly drags enemy models).
    for (let i = pulls.length - 1; i >= 0; i--) {
      const pl = pulls[i];
      pl.time -= dt;
      if (!pl.bot?.alive || pl.time <= 0) {
        pulls.splice(i, 1);
        continue;
      }
      const p = pl.bot.g.position;
      const dx = pl.destX - p.x;
      const dz = pl.destZ - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.08) {
        pulls.splice(i, 1);
        continue;
      }
      const step = Math.min(dist, pl.speed * dt);
      const nx = p.x + (dx / dist) * step;
      const nz = p.z + (dz / dist) * step;
      if (!o.isBlockedPos?.(nx, nz, p.y)) {
        p.x = nx;
        p.z = nz;
      } else if (!o.isBlockedPos?.(nx, p.z, p.y)) {
        p.x = nx;
      } else if (!o.isBlockedPos?.(p.x, nz, p.y)) {
        p.z = nz;
      } else {
        pulls.splice(i, 1);
        continue;
      }
      pl.bot.repath = 0;
    }

    // 5. Update Bibi slash visual waves.
    for (let i = slashWaves.length - 1; i >= 0; i--) {
      const w = slashWaves[i];
      w.life -= dt;
      const u = 1 - Math.max(0, w.life) / w.maxLife;
      w.mesh.scale.setScalar(0.45 + 0.55 * Math.min(1, u * 2.2));
      w.mesh.material.opacity = 0.72 * (1 - u);
      if (w.life <= 0) {
        o.scene.remove(w.mesh);
        w.mesh.geometry.dispose();
        w.mesh.material.dispose();
        slashWaves.splice(i, 1);
      }
    }

    // 6. Update Barley E Sticky Slow Bottles in flight
    for (let i = slowBottles.length - 1; i >= 0; i--) {
      const sb = slowBottles[i];
      sb.elapsed += dt;
      const t = Math.min(sb.elapsed, sb.duration);
      sb.p.set(
        sb.start.x + sb.v.x * t,
        sb.start.y + sb.v.y * t - 0.5 * sb.g * t * t,
        sb.start.z + sb.v.z * t,
      );
      sb.bottle.position.copy(sb.p);
      sb.bottle.rotation.x += dt * 9;
      sb.bottle.rotation.z += dt * 6;
      sb.warn.material.opacity = 0.28 + 0.34 * Math.abs(Math.sin(t * 10));
      if (sb.elapsed >= sb.duration) {
        spawnSlowPool(sb.end, sb.team);
        removeSlowBottle(i);
      }
    }

    // 7. Update Barley E Sticky Slow Puddles (6 m radius, 7 s duration -> disappears!)
    for (let i = slowPools.length - 1; i >= 0; i--) {
      const sp = slowPools[i];
      sp.time -= dt;
      sp.age += dt;
      if (sp.time <= 0) {
        removeSlowPool(i);
        continue;
      }
      const fade = Math.min(1, sp.time / 0.75);
      sp.discMat.opacity = 0.54 * fade;
      sp.innerMat.opacity = 0.42 * fade;
      sp.ringMat.opacity = (0.76 + 0.16 * Math.sin(sp.age * 7)) * fade;
      for (const bm of sp.bubs) {
        const cyc = (sp.age * 1.15 + bm.phase) % 1;
        const sc = 0.55 + Math.sin(cyc * Math.PI) * 0.75;
        bm.mesh.position.set(bm.bx, 0.015, bm.bz);
        bm.mesh.scale.set(sc, 0.22 * sc, sc);
        bm.mat.opacity = Math.sin(cyc * Math.PI) * 0.72 * fade;
      }
    }
  }

  function reset() {
    while (bubbles.length) removeBubble(bubbles.length - 1);
    while (molotovs.length) removeMolotov(molotovs.length - 1);
    while (pools.length) removePool(pools.length - 1);
    while (slowBottles.length) removeSlowBottle(slowBottles.length - 1);
    while (slowPools.length) removeSlowPool(slowPools.length - 1);
    pulls.length = 0;
    while (slashWaves.length) {
      const w = slashWaves.pop();
      o.scene.remove(w.mesh);
      w.mesh.geometry.dispose();
      w.mesh.material.dispose();
    }
  }

  return {
    castBubble,
    castBubbleFrom,
    receiveBubble: (pos, vel, team) => spawnBubble(pos, vel, team, false),
    castMolotov,
    throwMolotov: (s, e, team, ownerIsLocal, dpsScale = 1) => spawnMolotov(s, e, team, ownerIsLocal, dpsScale),
    spawnVoltMolotov: (center, team, ownerIsLocal) => spawnPool(center, team, ownerIsLocal, 1.1, 1.2, true),
    receiveMolotov: (s, e, team, dpsScale = 1) => spawnMolotov(s, e, team, false, dpsScale),
    castBarleySlowBottle,
    castBarleySlowBottleFrom,
    receiveBarleySlow: (s, e, team) => spawnSlowBottle(s, e, team),
    isInBarleySlowPuddle,
    castBibiUlt,
    castBibiUltFrom,
    update,
    reset,
    getFireZones: () => pools.map((pl) => ({ x: pl.center.x, z: pl.center.z, r: pl.poolRadius, team: pl.team })),
    inspect: () => ({ bubbles: bubbles.length, molotovs: molotovs.length, pools: pools.length, slowBottles: slowBottles.length, slowPools: slowPools.length, pulls: pulls.length }),
  };
}
