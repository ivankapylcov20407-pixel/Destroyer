// Hit effects: pooled spark particles, bullet-hole decals and additive flash sprites.
// Everything is pooled, so heavy shooting never creates garbage or new GPU objects per shot.
import * as THREE from 'three';

function radialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const PALETTE = {
  wall: [
    [1, 0.72, 0.3],
    [1, 0.93, 0.6],
  ],
  bot: [
    [1, 0.45, 0.15],
    [0.35, 0.9, 1],
  ],
  battery: [
    [0.4, 0.95, 1],
    [1, 1, 1],
  ],
  boom: [
    [1, 0.55, 0.15],
    [1, 0.88, 0.4],
    [0.45, 0.95, 1],
  ],
  heal: [
    [0.3, 1, 0.5],
    [0.8, 1, 0.85],
  ],
};

export const MAX_SPARKS = 480;
export const MAX_HOLES = 80;
const MAX_FLASHES = 32;

export function createEffects(scene) {
  // Spark particles.
  const N = MAX_SPARKS,
    pos = new Float32Array(N * 3),
    col = new Float32Array(N * 3),
    base = new Float32Array(N * 3),
    vel = new Float32Array(N * 3),
    life = new Float32Array(N),
    maxLife = new Float32Array(N).fill(1);
  for (let i = 0; i < N; i++) pos[i * 3 + 1] = -999;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.11,
      map: radialTexture([
        [0, '#ffffff'],
        [0.35, '#ffffffcc'],
        [1, '#ffffff00'],
      ]),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 5;
  points.userData.keepInAllModes = true;
  scene.add(points);
  let head = 0, sparksDirty = false;
  const tmp = new THREE.Vector3();
  function sparks(p, normal, kind = 'wall', count = 10, speed = 4) {
    points.visible = true;
    const cols = PALETTE[kind] || PALETTE.wall;
    sparksDirty = true;
    for (let k = 0; k < count; k++) {
      const i = head;
      head = (head + 1) % N;
      tmp.set(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5);
      if (normal) tmp.addScaledVector(normal, 1.1);
      tmp.normalize().multiplyScalar(speed * (0.35 + Math.random() * 0.85));
      pos.set([p.x, p.y, p.z], i * 3);
      vel.set([tmp.x, tmp.y, tmp.z], i * 3);
      const c = cols[(Math.random() * cols.length) | 0],
        glow = 2.6;
      base.set([c[0] * glow, c[1] * glow, c[2] * glow], i * 3);
      life[i] = maxLife[i] = 0.22 + Math.random() * 0.38;
    }
  }

  // Bullet holes.
  const holeMat = new THREE.MeshBasicMaterial({
    map: radialTexture([
      [0, '#050505ff'],
      [0.28, '#111111f0'],
      [0.45, '#3a2a1ccc'],
      [0.7, '#2a221a55'],
      [1, '#00000000'],
    ]),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const holeGeo = new THREE.PlaneGeometry(0.17, 0.17),
    holes = [];
  function decal(point, normal) {
    const m = holes.length >= MAX_HOLES ? holes.shift() : new THREE.Mesh(holeGeo, holeMat);
    if (!m.parent) scene.add(m);
    m.position.copy(point).addScaledVector(normal, 0.012);
    m.lookAt(tmp.copy(point).add(normal));
    m.rotateZ(Math.random() * Math.PI * 2);
    m.scale.setScalar(0.7 + Math.random() * 0.6);
    m.renderOrder = 2;
    holes.push(m);
  }

  // Flash sprites.
  const flashTex = radialTexture([
      [0, '#ffffff'],
      [0.25, '#ffffffaa'],
      [1, '#ffffff00'],
    ]),
    flashes = [];
  let flashHead = 0;
  function flash(p, color = 0x9ff3ff, size = 1.4, duration = 0.18) {
    let s = flashes.find((f) => !f.visible);
    if (!s && flashes.length >= MAX_FLASHES) {
      s = flashes[flashHead];
      flashHead = (flashHead + 1) % MAX_FLASHES;
    }
    if (!s) {
      s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flashTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      s.renderOrder = 6;
      flashes.push(s);
      scene.add(s);
    }
    s.material.color.set(color).multiplyScalar(2.2);
    s.position.copy(p);
    s.userData = { t: 0, duration, size };
    s.scale.setScalar(size);
    s.visible = true;
  }

  function impact(hit, rayDir) {
    const n = hit.face
      ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
      : rayDir.clone().negate();
    if (rayDir && n.dot(rayDir) > 0) n.negate();
    sparks(hit.point, n, 'wall', 9, 3.6);
    decal(hit.point, n);
    flash(hit.point.clone().addScaledVector(n, 0.05), 0xffd08a, 0.38, 0.07);
  }
  function batteryHit(p) {
    sparks(p, null, 'battery', 14, 5);
    flash(p, 0x7ff6ff, 1.7, 0.16);
  }
  function explode(p) {
    sparks(p, null, 'boom', 80, 9);
    flash(p, 0xffa64a, 5.5, 0.5);
    flash(p, 0xffffff, 2.6, 0.22);
  }

  // ── Pooled Voxel Multi-Cube Shatter Animation (1 InstancedMesh of 420 crisp solid cubes, hidden when idle!) ──
  const MAX_CUBES = 420;
  const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
  const cubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.05 });
  const cubeMesh = new THREE.InstancedMesh(cubeGeo, cubeMat, MAX_CUBES);
  cubeMesh.name = 'VoxelDebrisPool';
  cubeMesh.userData.keepInAllModes = true;
  cubeMesh.frustumCulled = false;
  cubeMesh.raycast = () => {};
  cubeMesh.receiveShadow = false;
  cubeMesh.visible = false;
  scene.add(cubeMesh);

  const _dObj = new THREE.Object3D();
  const _dCol = new THREE.Color();
  const _zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < MAX_CUBES; i++) {
    cubeMesh.setMatrixAt(i, _zeroMat);
    cubeMesh.setColorAt(i, _dCol.setHex(0xffffff));
  }
  cubeMesh.instanceMatrix.needsUpdate = true;
  if (cubeMesh.instanceColor) cubeMesh.instanceColor.needsUpdate = true;

  const cubePool = Array.from({ length: MAX_CUBES }, () => ({
    life: 0, max: 1, fadeDur: 0.45, grav: 18.5, bounce: 0.38,
    x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
    rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0, size: 0.28,
  }));
  let cubeHead = 0, cubesDirty = false, colorsDirty = false, activeCubes = 0, frameCubesSpawned = 0;
  const MAX_CUBES_PER_FRAME = 48;

  function spawnVoxelCube({ x, y, z, vx, vy, vz, size, colorHex, hslShift = 0, life = 1.25, grav = 18.5, bounce = 0.38 }) {
    if (frameCubesSpawned >= MAX_CUBES_PER_FRAME) return;
    frameCubesSpawned++;
    cubeMesh.visible = true;
    const idx = cubeHead;
    cubeHead = (cubeHead + 1) % MAX_CUBES;
    const it = cubePool[idx];
    if (it.life <= 0) activeCubes++;
    it.x = x; it.y = Math.max(size * 0.5, y); it.z = z;
    it.vx = vx; it.vy = vy; it.vz = vz;
    it.rx = Math.random() * Math.PI * 2;
    it.ry = Math.random() * Math.PI * 2;
    it.rz = Math.random() * Math.PI * 2;
    it.avx = (Math.random() - 0.5) * 11;
    it.avy = (Math.random() - 0.5) * 11;
    it.avz = (Math.random() - 0.5) * 11;
    it.size = size;
    it.grav = grav;
    it.bounce = bounce;
    it.life = it.max = life;
    it.fadeDur = Math.min(0.45, life * 0.35);
    _dCol.setHex(colorHex);
    if (hslShift) {
      const hsl = {};
      _dCol.getHSL(hsl);
      _dCol.setHSL(hsl.h, Math.min(1, hsl.s), Math.max(0.08, Math.min(0.92, hsl.l + hslShift)));
    }
    cubeMesh.setColorAt(idx, _dCol);
    cubesDirty = true;
    colorsDirty = true;
  }

  // Shatters a wall block into a lightweight 3D voxel burst of solid cubes that scatter, bounce, and disappear!
  function shatterWall(p, size = [1.5, 2.4, 1.5], colorHex = 0xb87648, maxCubes = 0, skipFlash = false) {
    if (!p) return;
    const w = Math.max(0.6, Array.isArray(size) ? (size[0] || 1.4) : 1.4);
    const h = Math.max(0.8, Array.isArray(size) ? (size[1] || 2.2) : 2.2);
    const d = Math.max(0.6, Array.isArray(size) ? (size[2] || 1.4) : 1.4);
    const nx = 2;
    const ny = maxCubes > 0 && maxCubes <= 6 ? 2 : Math.max(2, Math.min(3, Math.round(h / 0.85)));
    const nz = 2;
    const cellW = w / nx, cellH = h / ny, cellD = d / nz;
    const baseCube = Math.max(0.32, Math.min(0.52, Math.min(cellW, cellH, cellD) * 0.85));
    const baseY = Math.max(0, p.y - h * 0.5);
    let spawned = 0;

    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          if (maxCubes > 0 && spawned >= maxCubes) break;
          spawned++;
          const ox = (ix + 0.5 - nx * 0.5) * cellW + (Math.random() - 0.5) * cellW * 0.18;
          const oy = (iy + 0.5) * cellH;
          const oz = (iz + 0.5 - nz * 0.5) * cellD + (Math.random() - 0.5) * cellD * 0.18;
          const radLen = Math.hypot(ox, oz) || 0.25;
          const outSpd = 2.0 + Math.random() * 4.8 + (iy / ny) * 1.6;
          const ang = Math.atan2(oz, ox) + (Math.random() - 0.5) * 0.65;
          const vx = Math.cos(ang) * outSpd + (ox / radLen) * 1.2;
          const vz = Math.sin(ang) * outSpd + (oz / radLen) * 1.2;
          const vy = 2.2 + (iy / ny) * 4.0 + Math.random() * 3.0;
          spawnVoxelCube({
            x: p.x + ox,
            y: baseY + oy,
            z: p.z + oz,
            vx, vy, vz,
            size: baseCube * (0.82 + Math.random() * 0.34),
            colorHex: colorHex || 0xb87648,
            hslShift: (Math.random() - 0.5) * 0.18 + (iy === ny - 1 ? 0.06 : 0),
            life: 0.9 + Math.random() * 0.5,
            grav: 18.5,
            bounce: 0.36,
          });
        }
      }
    }
    if (!skipFlash) {
      flash(new THREE.Vector3(p.x, Math.max(0.5, p.y), p.z), colorHex || 0xd49a6a, Math.max(2.0, Math.min(3.8, (w + d) * 0.72)), 0.24);
    }
  }

  // Shatters a bush into a lightweight voxel burst (capped by per-frame budget so big barrel blasts never freeze!)
  function shatterBush(p, colorHex = 0x38c246, maxCubes = 14) {
    if (!p || frameCubesSpawned >= MAX_CUBES_PER_FRAME) return;
    const nx = 3, ny = 3, nz = 3;
    const w = 1.35, h = 1.55, d = 1.35;
    const cellW = w / nx, cellH = h / ny, cellD = d / nz;
    const baseCube = 0.30;
    let spawned = 0;
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          if (frameCubesSpawned >= MAX_CUBES_PER_FRAME || (maxCubes > 0 && spawned >= maxCubes)) return;
          spawned++;
          const ox = (ix + 0.5 - nx * 0.5) * cellW + (Math.random() - 0.5) * 0.14;
          const oy = 0.18 + (iy + 0.5) * cellH;
          const oz = (iz + 0.5 - nz * 0.5) * cellD + (Math.random() - 0.5) * 0.14;
          const ang = Math.atan2(oz, ox) + (Math.random() - 0.5) * 0.85;
          const outSpd = 1.6 + Math.random() * 3.8;
          const isStem = iy === 0 && ((ix + iz) % 3 === 0);
          spawnVoxelCube({
            x: p.x + ox,
            y: oy,
            z: p.z + oz,
            vx: Math.cos(ang) * outSpd,
            vy: 2.2 + (iy / ny) * 3.2 + Math.random() * 2.8,
            vz: Math.sin(ang) * outSpd,
            size: baseCube * (0.78 + Math.random() * 0.36),
            colorHex: isStem ? 0x6b4b2a : (colorHex || 0x38c246),
            hslShift: isStem ? 0 : (Math.random() - 0.45) * 0.20,
            life: 1.35 + Math.random() * 0.75,
            grav: 14.5,
            bounce: 0.30,
          });
        }
      }
    }
  }

  function clearDebris() {
    for (let i = 0; i < MAX_CUBES; i++) {
      cubePool[i].life = 0;
      cubeMesh.setMatrixAt(i, _zeroMat);
    }
    cubeMesh.instanceMatrix.needsUpdate = true;
    cubesDirty = false;
  }

  function update(dt) {
    frameCubesSpawned = 0;
    let live = 0, changed = sparksDirty;
    sparksDirty = false;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) continue;
      changed = true;
      life[i] -= dt;
      const j = i * 3;
      if (life[i] <= 0) {
        pos[j + 1] = -999;
        col[j] = col[j + 1] = col[j + 2] = 0;
        continue;
      }
      live++;
      vel[j + 1] -= 9.8 * dt;
      pos[j] += vel[j] * dt;
      pos[j + 1] += vel[j + 1] * dt;
      pos[j + 2] += vel[j + 2] * dt;
      const k = life[i] / maxLife[i];
      col[j] = base[j] * k;
      col[j + 1] = base[j + 1] * k;
      col[j + 2] = base[j + 2] * k;
    }
    if (changed) geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    for (const s of flashes) {
      if (!s.visible) continue;
      const u = s.userData;
      u.t += dt;
      const k = u.t / u.duration;
      if (k >= 1) {
        s.visible = false;
        continue;
      }
      s.scale.setScalar(u.size * (1 + k * 0.7));
      s.material.opacity = 1 - k;
    }
    // Update pooled voxel cubes (skip completely and hide InstancedMesh when idle!)
    if (activeCubes > 0 || cubesDirty) {
      let cChanged = cubesDirty;
      cubesDirty = false;
      for (let i = 0; i < MAX_CUBES; i++) {
        const it = cubePool[i];
        if (it.life <= 0) continue;
        cChanged = true;
        it.life -= dt;
        if (it.life <= 0) {
          activeCubes = Math.max(0, activeCubes - 1);
          cubeMesh.setMatrixAt(i, _zeroMat);
          continue;
        }
        it.vy -= it.grav * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.z += it.vz * dt;
        const k = it.life < it.fadeDur ? Math.max(0, it.life / it.fadeDur) : 1;
        const curSize = it.size * k;
        const floorY = curSize * 0.5;
        if (it.y < floorY) {
          it.y = floorY;
          if (Math.abs(it.vy) > 1.0) {
            it.vy *= -it.bounce;
            it.vx *= 0.62;
            it.vz *= 0.62;
            it.avx *= 0.62;
            it.avy *= 0.62;
            it.avz *= 0.62;
          } else {
            it.vy = 0;
            const fric = Math.exp(-8 * dt);
            it.vx *= fric;
            it.vz *= fric;
            it.avx *= fric;
            it.avy *= fric;
            it.avz *= fric;
          }
        }
        it.rx += it.avx * dt;
        it.ry += it.avy * dt;
        it.rz += it.avz * dt;
        _dObj.position.set(it.x, it.y, it.z);
        _dObj.rotation.set(it.rx, it.ry, it.rz);
        _dObj.scale.setScalar(curSize);
        _dObj.updateMatrix();
        cubeMesh.setMatrixAt(i, _dObj.matrix);
      }
      if (cChanged) cubeMesh.instanceMatrix.needsUpdate = true;
      if (colorsDirty && cubeMesh.instanceColor) {
        cubeMesh.instanceColor.needsUpdate = true;
        colorsDirty = false;
      }
      if (activeCubes <= 0) cubeMesh.visible = false;
    }

    return live;
  }

  return {
    sparks,
    decal,
    flash,
    impact,
    batteryHit,
    explode,
    shatterWall,
    shatterBush,
    clearDebris,
    update,
    info: () => ({
      holes: holes.length,
      sparks: life.reduce((n, l) => n + (l > 0 ? 1 : 0), 0),
      flashes: flashes.filter((f) => f.visible).length,
    }),
  };
}
