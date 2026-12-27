// Kufer (Sentinel) agent module:
// 1. Q ability (5 pts): Throws a Cyber Cage disc that deploys a vertical gray smoke CYLINDER
//    (axis perpendicular to the grass, R = 6 cells, H = 5.4 m, 11 s duration).
//    Blocks vision like smoke and slows every enemy passing through it by 1.5x for 1.0 s!
// 2. X ultimate (7 pts): Throws a floor Tripwire with TWO destructible anchor mounts and an
//    INDESTRUCTIBLE horizontal tripwire thread between them.
//    When an enemy crosses the wire:
//      - Reveals them like Echo's reveal for 3.0 seconds (visible through walls + minimap).
//      - If the enemy does NOT destroy one of the two anchor mounts within those 3.0 seconds,
//        they are STUNNED! After use (stun or destruction), the tripwire disappears.
import * as THREE from 'three';

export const KUFER_SMOKE_RADIUS = 6.0;         // 6 grid cells
export const KUFER_SMOKE_HEIGHT = 5.4;         // Upright vertical cylinder height (axis +Y, perpendicular to grass)
export const KUFER_SMOKE_DURATION = 11.0;      // 11 seconds
export const KUFER_SMOKE_SLOW_FACTOR = 1 / 1.5; // Slowed 1.5x
export const KUFER_SMOKE_SLOW_DURATION = 1.0;  // 1 second slow (refreshes while inside)

export const KUFER_TRIPWIRE_REVEAL_SEC = 3.0;  // 3 seconds Echo-style reveal countdown
export const KUFER_TRIPWIRE_STUN_SEC = 2.6;    // Stun duration if anchors aren't broken within 3 s
export const KUFER_TRIPWIRE_ANCHOR_HP = 35;    // HP of each of the two destructible floor anchors
export const KUFER_TRIPWIRE_HALF_SPAN = 4.2;   // 1.5x longer (was 2.8 -> 8.4 m full width, wall-clamped)
export const KUFER_TRIPWIRE_TRIGGER_DIST = 0.55;
export const KUFER_TRIPWIRE_DETECT_DIST = 3.0; // Invisible to enemies until within 3.0 m!
export const KUFER_TRIPWIRE_COST = 8;          // Moved to E ability (8 pts)

export const KUFER_HAT_ULT_COST = 9;           // X Ultimate (9 pts) — requires an enemy corpse!
export const KUFER_HAT_ULT_RANGE = 18.0;       // Max range to throw hat onto an enemy corpse
export const KUFER_HAT_FIRST_DELAY = 1.0;      // 1.0 s delay before the 1st global reveal pulse!
export const KUFER_HAT_PULSE_DUR = 0.5;        // Each global reveal pulse lasts 0.5 s
export const KUFER_HAT_PULSE_GAP = 2.5;        // 2.5 s pause between 1st and 2nd reveal pulse
export const KUFER_CORPSE_TTL = 4.0;           // Enemy corpse remains usable for ONLY 4.0 s after kill!

export function dist2DPointToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const wx = px - ax, wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const cx = ax + vx * t, cz = az + vz * t;
  return Math.hypot(px - cx, pz - cz);
}

// Exact segment vs vertical cylinder intersection (axis parallel to +Y, base at baseY, height h, radius r).
export function segmentIntersectsVerticalCylinder(a, b, cx, baseY, cz, r, h) {
  const ax = a.x - cx, az = a.z - cz;
  const bx = b.x - cx, bz = b.z - cz;
  const dx = bx - ax, dz = bz - az;
  const dy = b.y - a.y;
  const r2 = r * r;

  // Compute parameter interval [tMinY, tMaxY] where y(t) is inside [baseY, baseY + h].
  let tMin = 0, tMax = 1;
  const y0 = baseY - 0.05, y1 = baseY + h;
  if (Math.abs(dy) < 1e-6) {
    if (a.y < y0 || a.y > y1) return false;
  } else {
    let ty0 = (y0 - a.y) / dy;
    let ty1 = (y1 - a.y) / dy;
    if (ty0 > ty1) { const tmp = ty0; ty0 = ty1; ty1 = tmp; }
    tMin = Math.max(tMin, ty0);
    tMax = Math.min(tMax, ty1);
    if (tMin > tMax) return false;
  }

  // Solve quadratic |(ax + dx*t, az + dz*t)|^2 <= r^2 on [tMin, tMax].
  const A = dx * dx + dz * dz;
  const B = 2 * (ax * dx + az * dz);
  const C = ax * ax + az * az - r2;
  if (A < 1e-8) return C <= 0;
  const disc = B * B - 4 * A * C;
  if (disc < 0) return false;
  const sqrtD = Math.sqrt(disc);
  const t0 = (-B - sqrtD) / (2 * A);
  const t1 = (-B + sqrtD) / (2 * A);
  return Math.max(tMin, t0) <= Math.min(tMax, t1);
}

function buildSmokeCylinderVisual(center, team) {
  const g = new THREE.Group();
  g.position.set(center.x, center.y, center.z);

  // Outer dense vertical gray smoke wall (axis perpendicular to grass = +Y).
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x8e96a0,
    roughness: 0.96,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(KUFER_SMOKE_RADIUS, KUFER_SMOKE_RADIUS, KUFER_SMOKE_HEIGHT, 36, 1, true),
    outerMat,
  );
  outerCyl.position.y = KUFER_SMOKE_HEIGHT * 0.5;
  g.add(outerCyl);

  // Inner swirling lighter gray cloud shell so the cylinder looks volumetric from every angle (including inside).
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xb2bac4,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(KUFER_SMOKE_RADIUS * 0.88, KUFER_SMOKE_RADIUS * 0.92, KUFER_SMOKE_HEIGHT * 0.96, 28, 1, true),
    innerMat,
  );
  innerCyl.position.y = KUFER_SMOKE_HEIGHT * 0.5;
  g.add(innerCyl);

  // Flat gray cylinder top cap so the cylindrical silhouette is crystal-clear from high ledges too!
  const capMat = new THREE.MeshBasicMaterial({
    color: 0x9aa2ac,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const topCap = new THREE.Mesh(new THREE.CircleGeometry(KUFER_SMOKE_RADIUS, 36), capMat);
  topCap.rotation.x = -Math.PI / 2;
  topCap.position.y = KUFER_SMOKE_HEIGHT;
  g.add(topCap);

  // Cyber Cage metallic ground rim + subtle team accent glow ring.
  const rimCol = team === 'blue' ? 0x38bdf8 : 0xff6b7a;
  const rimMat = new THREE.MeshBasicMaterial({
    color: rimCol,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const groundRing = new THREE.Mesh(new THREE.TorusGeometry(KUFER_SMOKE_RADIUS, 0.06, 6, 48), rimMat);
  groundRing.rotation.x = Math.PI / 2;
  groundRing.position.y = 0.06;
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(KUFER_SMOKE_RADIUS, 0.045, 6, 48), rimMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = KUFER_SMOKE_HEIGHT - 0.05;
  g.add(groundRing, topRing);

  // Central Cyber Cage emitter puck on the grass.
  const puck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.7, roughness: 0.35 }),
  );
  puck.position.y = 0.04;
  g.add(puck);

  // Swirling vertical smoke wisps around the cylinder perimeter.
  const wisps = [];
  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xc5cdd6,
    transparent: true,
    opacity: 0.30,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, KUFER_SMOKE_HEIGHT * 0.85, 8, 1, true), wispMat);
    w.position.set(Math.cos(a) * (KUFER_SMOKE_RADIUS - 0.55), KUFER_SMOKE_HEIGHT * 0.48, Math.sin(a) * (KUFER_SMOKE_RADIUS - 0.55));
    g.add(w);
    wisps.push({ mesh: w, angle: a });
  }

  g.traverse((m) => (m.raycast = () => {}));
  return { root: g, outerMat, innerMat, capMat, rimMat, wispMat, innerCyl, wisps };
}

function buildAnchorVisual(team, tripRef, side) {
  const root = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, metalness: 0.72, roughness: 0.3 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xeaf0f6, metalness: 0.3, roughness: 0.4 });
  const ledCol = team === 'blue' ? 0x38e8ff : 0xff5470;
  const ledMat = new THREE.MeshBasicMaterial({ color: ledCol });

  // Ground anchor base clamp + armored vertical spike + glowing sensor dome.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), darkMat);
  base.position.y = 0.04;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 12), whiteMat);
  body.position.y = 0.18;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 6, 16), ledMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.26;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), ledMat);
  cap.position.y = 0.32;

  // Generous invisible hitbox sphere covering the anchor mount so players can reliably shoot & break it under pressure!
  const hitBox = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitBox.position.y = 0.20;

  root.add(base, body, collar, cap, hitBox);
  const tag = { trip: tripRef, side };
  root.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = m !== hitBox;
      m.userData.kuferAnchor = tag;
    }
  });
  return { root, ledMat, collar, cap };
}

function buildKuferFedoraMesh() {
  const hat = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.42, metalness: 0.12 });
  const leatherDarkMat = new THREE.MeshStandardMaterial({ color: 0x452b1f, roughness: 0.55, metalness: 0.18 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x634131, roughness: 0.5 });
  const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x3162b8, roughness: 0.4 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.47, 0.036, 22), coatMat);
  brim.scale.set(1.02, 1, 1.08);
  const brimEdge = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 6, 26), leatherDarkMat);
  brimEdge.rotation.x = Math.PI / 2;
  brimEdge.scale.set(1.02, 1.08, 1);
  brimEdge.position.y = -0.004;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.255, 0.18, 18), coatMat);
  crown.position.set(0, 0.105, -0.01);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.256, 0.055, 18), cobaltMat);
  band.position.set(0, 0.055, -0.01);
  const badge = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.095, 4), leatherMat);
  badge.position.set(0, 0.075, 0.235);
  badge.rotation.y = Math.PI / 4;
  badge.scale.set(1.2, 1, 0.65);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), cyanMat);
  eye.position.set(0, 0.07, 0.275);
  eye.scale.set(1, 1, 0.5);

  // Glowing holographic scan halo below the spinning fedora
  const holoMat = new THREE.MeshBasicMaterial({
    color: 0x38e8ff,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const holoRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.58, 28), holoMat);
  holoRing.rotation.x = -Math.PI / 2;
  holoRing.position.y = -0.06;

  hat.add(brim, brimEdge, crown, band, badge, eye, holoRing);
  hat.scale.setScalar(1.22);
  hat.traverse((m) => (m.raycast = () => {}));
  hat.userData.holoMat = holoMat;
  return hat;
}

function buildCorpseMarkerMesh(victimTeam) {
  const g = new THREE.Group();
  const bodyCol = victimTeam === 'blue' ? 0x38bdf8 : 0xff5a70;
  const bodyMat = new THREE.MeshBasicMaterial({
    color: bodyCol,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  // Stylized fallen silhouette on the ground
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.56, 4, 10), bodyMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.16, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bodyMat);
  head.position.set(0, 0.16, 0.48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38e8ff,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.74, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(torso, head, ring);
  g.traverse((m) => (m.raycast = () => {}));
  g.userData.ring = ring;
  g.userData.ringMat = ringMat;
  return g;
}

export function createKuferAgent(o) {
  const discs = [];
  const smokes = [];
  const tripPods = [];
  const tripwires = [];
  const corpses = [];     // { id, pos, team, life, mesh }
  const hatUlts = [];     // { team, from, to, age, flightDur, stage, pulse1Done, pulse2Done, mesh, beamMesh, beamMat }
  const scanWaves = [];   // Expanding cyan pulse rings when hat triggers each 0.5 s reveal
  const ray = new THREE.Raycaster();
  let seq = 1;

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

  function deploySmokeCylinder(centerPos, team) {
    const baseY = o.groundAt ? o.groundAt(centerPos.x, centerPos.z, centerPos.y) : Math.max(0, centerPos.y);
    const center = new THREE.Vector3(centerPos.x, baseY, centerPos.z);
    const vis = buildSmokeCylinderVisual(center, team);
    o.scene.add(vis.root);
    o.sound?.('smokePuff', center, 0.9);
    o.fx?.flash?.(center.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x94a3b8, 2.2, 0.25);
    smokes.push({
      center,
      radius: KUFER_SMOKE_RADIUS,
      height: KUFER_SMOKE_HEIGHT,
      team,
      life: KUFER_SMOKE_DURATION,
      maxLife: KUFER_SMOKE_DURATION,
      vis,
    });
  }

  function spawnSmokeDisc(posArr, velArr, team) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.02, 6, 18),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    ring.rotation.x = Math.PI / 2;
    g.add(body, ring);
    g.position.copy(p);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    discs.push({ p, v, team, age: 0, mesh: g });
  }

  function castSmoke() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.6);
    const vel = dir.multiplyScalar(21).add(new THREE.Vector3(0, 3.2, 0));
    const team = o.myTeam();
    spawnSmokeDisc(start.toArray(), vel.toArray(), team);
    if (o.isMp()) o.send({ t: 'kuferSmoke', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  function receiveSmoke(posArr, velArr, team) {
    if (!Array.isArray(posArr) || !Array.isArray(velArr)) return;
    spawnSmokeDisc(posArr, velArr, team);
  }

  // ── TRIPWIRE (X ULTIMATE) ──
  function computeAnchorEndpoints(center, perpDir) {
    const baseY = o.groundAt ? o.groundAt(center.x, center.z, center.y) : Math.max(0, center.y);
    const origin = new THREE.Vector3(center.x, baseY + 0.32, center.z);
    const spanSide = (sign) => {
      const dir = perpDir.clone().multiplyScalar(sign).normalize();
      let d = KUFER_TRIPWIRE_HALF_SPAN;
      if (o.solids?.length) {
        ray.set(origin, dir);
        ray.far = KUFER_TRIPWIRE_HALF_SPAN;
        const h = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (h) d = Math.max(0.5, h.distance - 0.22);
      }
      const pt = new THREE.Vector3(center.x + dir.x * d, baseY, center.z + dir.z * d);
      if (o.groundAt) pt.y = o.groundAt(pt.x, pt.z, baseY + 0.4);
      return pt;
    };
    return { a: spanSide(-1), b: spanSide(1), baseY };
  }

  function deployTripwireAt(id, centerPos, perpDir, team, ownerIsLocal) {
    if (tripwires.some((t) => t.id === id)) return null;
    const { a, b, baseY } = computeAnchorEndpoints(centerPos, perpDir);
    const trip = {
      id,
      team,
      ownerIsLocal,
      a,
      b,
      baseY,
      hpA: KUFER_TRIPWIRE_ANCHOR_HP,
      hpB: KUFER_TRIPWIRE_ANCHOR_HP,
      state: 'armed', // 'armed' | 'triggered' | 'done'
      triggerTimer: 0,
      victim: null, // { kind: 'bot'|'local'|'remote', bot? }
      pulseT: 0,
      anchorA: null,
      anchorB: null,
      wireGroup: null,
      wireMat: null,
      tetherLine: null,
      tetherMat: null,
    };

    const anchorA = buildAnchorVisual(team, trip, 'A');
    anchorA.root.position.copy(a);
    const anchorB = buildAnchorVisual(team, trip, 'B');
    anchorB.root.position.copy(b);

    // Indestructible laser/fiber thread stretched between anchor A and anchor B!
    const wireGroup = new THREE.Group();
    const pA = new THREE.Vector3(a.x, a.y + 0.27, a.z);
    const pB = new THREE.Vector3(b.x, b.y + 0.27, b.z);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const delta = pB.clone().sub(pA);
    const len = Math.max(0.2, delta.length());
    const wireCol = team === 'blue' ? 0x67e8f9 : 0xff7b8f;
    const wireMat = new THREE.MeshBasicMaterial({
      color: wireCol,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    });
    const wireMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 6), wireMat);
    wireMesh.position.copy(mid);
    wireMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize());
    wireMesh.raycast = () => {}; // Thread itself CANNOT be broken by bullets!

    const haloMat = new THREE.MeshBasicMaterial({
      color: wireCol,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, len, 6), haloMat);
    haloMesh.position.copy(mid);
    haloMesh.quaternion.copy(wireMesh.quaternion);
    haloMesh.raycast = () => {};
    wireGroup.add(wireMesh, haloMesh);

    // Dynamic tether line shown during the 3 s reveal countdown to the tripped enemy.
    const tetherGeo = new THREE.BufferGeometry().setFromPoints([mid, mid.clone()]);
    const tetherMat = new THREE.LineBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.95 });
    const tetherLine = new THREE.Line(tetherGeo, tetherMat);
    tetherLine.visible = false;
    tetherLine.raycast = () => {};

    trip.anchorA = anchorA;
    trip.anchorB = anchorB;
    trip.wireGroup = wireGroup;
    trip.wireMat = wireMat;
    trip.haloMat = haloMat;
    trip.mid = mid;
    trip.tetherLine = tetherLine;
    trip.tetherMat = tetherMat;

    o.scene.add(anchorA.root, anchorB.root, wireGroup, tetherLine);
    o.sound?.('stationBuild', mid, 0.85);
    o.fx?.sparks?.(a.clone().add(new THREE.Vector3(0, 0.2, 0)), null, 'battery', 8, 2.5);
    o.fx?.sparks?.(b.clone().add(new THREE.Vector3(0, 0.2, 0)), null, 'battery', 8, 2.5);
    tripwires.push(trip);
    return trip;
  }

  function removeTripwire(trip) {
    const idx = tripwires.indexOf(trip);
    if (idx >= 0) tripwires.splice(idx, 1);
    trip.state = 'done';
    disposeObj(trip.anchorA?.root);
    disposeObj(trip.anchorB?.root);
    disposeObj(trip.wireGroup);
    if (trip.tetherLine) {
      o.scene.remove(trip.tetherLine);
      trip.tetherLine.geometry?.dispose?.();
      trip.tetherMat?.dispose?.();
    }
  }

  function spawnTripPod(id, posArr, velArr, perpArr, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const perp = new THREE.Vector3(...perpArr).normalize();
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: 0xeaf0f6, metalness: 0.4, roughness: 0.35 }),
    );
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff }),
    );
    cap.position.y = 0.08;
    g.add(core, cap);
    g.position.copy(p);
    g.traverse((m) => (m.raycast = () => {}));
    o.scene.add(g);
    tripPods.push({ id, p, v, perp, team, ownerIsLocal, age: 0, mesh: g });
  }

  function castTripwire() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const horiz = new THREE.Vector3(dir.x, 0, dir.z);
    if (horiz.lengthSq() < 1e-4) horiz.set(0, 0, -1);
    horiz.normalize();
    const perp = new THREE.Vector3(-horiz.z, 0, horiz.x).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    const vel = dir.multiplyScalar(17).add(new THREE.Vector3(0, 1.8, 0));
    const id = `kt_${o.myTeam()}_${Date.now()}_${seq++}`;
    const team = o.myTeam();
    spawnTripPod(id, start.toArray(), vel.toArray(), perp.toArray(), team, true);
    if (o.isMp()) o.send({ t: 'kuferTrip', id, p: start.toArray(), v: vel.toArray(), perp: perp.toArray() });
    return true;
  }

  function receiveTripwire(m, team) {
    if (!m || !Array.isArray(m.p) || !Array.isArray(m.v) || !Array.isArray(m.perp)) return;
    const id = String(m.id || `kt_r_${seq++}`);
    spawnTripPod(id, m.p, m.v, m.perp, team, false);
  }

  function damageAnchor(anchorRef, dmg, fromNet = false) {
    if (!anchorRef?.trip || anchorRef.trip.state === 'done' || !Number.isFinite(dmg) || dmg <= 0) return false;
    const trip = anchorRef.trip;
    if (anchorRef.side === 'A') trip.hpA -= dmg;
    else trip.hpB -= dmg;
    const pt = (anchorRef.side === 'A' ? trip.a : trip.b).clone().add(new THREE.Vector3(0, 0.25, 0));
    o.fx?.sparks?.(pt, null, 'wall', 10, 3.8);
    if (!fromNet && o.isMp()) o.send({ t: 'kuferAnchorHit', id: trip.id, side: anchorRef.side, n: dmg });
    if (trip.hpA <= 0 || trip.hpB <= 0) {
      o.fx?.sparks?.(trip.a.clone().add(new THREE.Vector3(0, 0.25, 0)), null, 'battery', 14, 4.2);
      o.fx?.sparks?.(trip.b.clone().add(new THREE.Vector3(0, 0.25, 0)), null, 'battery', 14, 4.2);
      o.sound?.('hit', pt, 0.9);
      if (trip.state === 'triggered' && trip.victim?.kind === 'local') {
        o.notify?.('РАСТЯЖКА СЛОМАНА · ОГЛУШЕНИЕ ОТМЕНЕНО!');
      } else if (trip.team === o.myTeam()) {
        o.notify?.('РАСТЯЖКА КУФЕРА УНИЧТОЖЕНА');
      }
      removeTripwire(trip);
    }
    return true;
  }

  function receiveAnchorHit(id, side, dmg) {
    const trip = tripwires.find((t) => t.id === id);
    if (trip) damageAnchor({ trip, side: side === 'B' ? 'B' : 'A' }, dmg, true);
  }

  function anchorMeshes(myTeam) {
    const out = [];
    for (const t of tripwires) {
      if (t.state === 'done') continue;
      if (t.team !== myTeam || o.friendlyFire?.()) {
        // Enemy can only target/shoot anchors once within 3 m reveal radius (or after tripping the wire)
        if (t.anchorA?.root && t.anchorA.root.visible) out.push(t.anchorA.root);
        if (t.anchorB?.root && t.anchorB.root.visible) out.push(t.anchorB.root);
      }
    }
    return out;
  }

  // ── CORPSE REGISTRY & X ULTIMATE: THROW FEDORA ONTO ENEMY CORPSE (2× 0.5 s REVEAL, 2.5 s GAP) ──
  function registerCorpse(pos, victimTeam) {
    if (!pos) return null;
    const baseY = o.groundAt ? o.groundAt(pos.x, pos.z, pos.y + 0.5) : Math.max(0, pos.y);
    const p = new THREE.Vector3(pos.x, baseY, pos.z);
    const mesh = buildCorpseMarkerMesh(victimTeam);
    mesh.position.copy(p);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    mesh.visible = o.isLocalKufer?.() ? victimTeam !== o.myTeam() : false;
    o.scene.add(mesh);
    const rec = { id: `kc_${seq++}`, pos: p, team: victimTeam, life: KUFER_CORPSE_TTL, mesh };
    corpses.push(rec);
    // Keep at most 14 recent corpses on the map
    if (corpses.length > 14) {
      const old = corpses.shift();
      disposeObj(old.mesh);
    }
    return rec;
  }

  function findBestEnemyCorpse() {
    const myTeam = o.myTeam();
    const camPos = o.camera.position;
    o.camera.updateMatrixWorld(true);
    const fwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    let best = null;
    let bestScore = Infinity;
    for (const c of corpses) {
      if (c.team === myTeam) continue;
      const to = c.pos.clone().sub(camPos);
      const dist = to.length();
      if (dist > KUFER_HAT_ULT_RANGE) continue;
      const dir = to.clone().divideScalar(Math.max(0.01, dist));
      const angPenalty = (1 - Math.max(-1, dir.dot(fwd))) * 12.0;
      const score = dist * 0.5 + angPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  }

  function spawnScanWave(pos) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.0, 40), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.25, pos.z);
    ring.raycast = () => {};
    o.scene.add(ring);
    scanWaves.push({ mesh: ring, mat, age: 0, dur: 0.65, maxR: 34 });
  }

  function triggerGlobalRevealPulse(ult, pulseNum) {
    spawnScanWave(ult.to);
    o.sound?.('scan', ult.to, 1.0);
    o.fx?.flash?.(ult.to.clone().add(new THREE.Vector3(0, 0.9, 0)), 0x38e8ff, 3.2, 0.35);
    if (ult.team !== o.myTeam()) return;
    // Reveal EVERY living enemy (bots + enemy remotes) for exact 0.5 s!
    for (const b of o.bots || []) {
      if (!b?.alive || (b.team || 'red') === ult.team) continue;
      o.revealTarget?.(b, b.g, KUFER_HAT_PULSE_DUR);
    }
    const remList = o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []);
    for (const r of remList) {
      if (!r?.alive || !r.g || r.team === ult.team) continue;
      o.revealTarget?.(r, r.g, KUFER_HAT_PULSE_DUR);
    }
    o.notify?.(`КУФЕР · РЕВИЛЛ ВСЕХ ВРАГОВ (${pulseNum}/2 · 0.5 С)!`);
  }

  function spawnHatUlt(fromPos, toPos, team) {
    const mesh = buildKuferFedoraMesh();
    mesh.position.copy(fromPos);
    o.scene.add(mesh);
    // Vertical holographic tether beam over the corpse once landed
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.52, 1.15, 16, 1, true), beamMat);
    beamMesh.position.set(toPos.x, toPos.y + 0.58, toPos.z);
    beamMesh.visible = false;
    beamMesh.raycast = () => {};
    o.scene.add(beamMesh);

    const dist = fromPos.distanceTo(toPos);
    const flightDur = THREE.MathUtils.clamp(0.24 + dist * 0.018, 0.24, 0.48);
    hatUlts.push({
      team,
      from: fromPos.clone(),
      to: toPos.clone(),
      age: 0,
      flightDur,
      spinAge: 0,
      landed: false,
      pulse1Done: false,
      pulse2Done: false,
      mesh,
      beamMesh,
      beamMat,
    });
    o.sound?.('knife', fromPos, 0.78);
  }

  function castHatUlt() {
    const corpse = findBestEnemyCorpse();
    if (!corpse) return false;
    const idx = corpses.indexOf(corpse);
    if (idx >= 0) {
      disposeObj(corpse.mesh);
      corpses.splice(idx, 1);
    }
    o.camera.updateMatrixWorld(true);
    const fwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(fwd, 0.45).add(new THREE.Vector3(0, 0.15, 0));
    const team = o.myTeam();
    spawnHatUlt(start, corpse.pos, team);
    if (o.isMp?.()) {
      o.send?.({ t: 'kuferHatUlt', from: start.toArray(), to: corpse.pos.toArray() });
    }
    return true;
  }

  function receiveHatUlt(m, team) {
    if (!m || !Array.isArray(m.from) || !Array.isArray(m.to)) return;
    spawnHatUlt(new THREE.Vector3(...m.from), new THREE.Vector3(...m.to), team);
  }

  function triggerTripwire(trip, victim) {
    trip.state = 'triggered';
    trip.triggerTimer = KUFER_TRIPWIRE_REVEAL_SEC;
    trip.victim = victim;
    trip.tetherLine.visible = true;
    trip.anchorA.ledMat.color.setHex(0xff5a1f);
    trip.anchorB.ledMat.color.setHex(0xff5a1f);
    trip.wireMat.color.setHex(0xff7b24);
    trip.haloMat.color.setHex(0xff5a1f);
    o.sound?.('scan', trip.mid, 0.95);
    o.fx?.flash?.(trip.mid, 0x38e8ff, 1.8, 0.3);

    if (victim.kind === 'bot' && victim.bot) {
      if (trip.team === o.myTeam()) {
        o.revealTarget?.(victim.bot, victim.bot.g, KUFER_TRIPWIRE_REVEAL_SEC);
        o.notify?.('РАСТЯЖКА СРАБОТАЛА · ВРАГ ПОДСВЕЧЕН (3 С)!');
      }
    } else if (victim.kind === 'remote') {
      const rem = o.remote?.();
      if (rem?.g && trip.team === o.myTeam()) {
        o.revealTarget?.(rem, rem.g, KUFER_TRIPWIRE_REVEAL_SEC);
        o.notify?.('РАСТЯЖКА СРАБОТАЛА · СОПЕРНИК ПОДСВЕЧЕН (3 С)!');
      }
    } else if (victim.kind === 'local') {
      o.notify?.('ВЫ ЗАДЕЛИ РАСТЯЖКУ КУФЕРА! СЛОМАЙТЕ КРЕПЛЕНИЕ ЗА 3 С!');
    }
  }

  function obscure(from, to) {
    for (const s of smokes) {
      const aIn = Math.hypot(from.x - s.center.x, from.z - s.center.z) < s.radius && from.y >= s.center.y - 0.1 && from.y <= s.center.y + s.height;
      const bIn = Math.hypot(to.x - s.center.x, to.z - s.center.z) < s.radius && to.y >= s.center.y - 0.1 && to.y <= s.center.y + s.height;
      // Close-range melee visibility if both are right next to each other inside the gray smoke cylinder.
      if (aIn && bIn && from.distanceTo(to) < 2.6) continue;
      if (segmentIntersectsVerticalCylinder(from, to, s.center.x, s.center.y, s.center.z, s.radius, s.height)) return true;
    }
    return false;
  }

  function isPointInEnemySmoke(pos, team) {
    for (const s of smokes) {
      if (s.team === team) continue;
      if (pos.y < s.center.y - 0.5 || pos.y > s.center.y + s.height + 0.3) continue;
      if (Math.hypot(pos.x - s.center.x, pos.z - s.center.z) <= s.radius) return true;
    }
    return false;
  }

  function localTripAlert() {
    for (const t of tripwires) {
      if (t.state === 'triggered' && t.victim?.kind === 'local' && t.triggerTimer > 0) {
        return t.triggerTimer;
      }
    }
    return 0;
  }

  // Returns the nearest unbroken anchor mount for a bot currently trapped inside a triggered Kufer tripwire!
  function activeTrapForBot(b) {
    if (!b?.alive) return null;
    for (const t of tripwires) {
      if (t.state !== 'triggered' || t.victim?.kind !== 'bot' || t.victim.bot !== b) continue;
      const bp = b.g.position;
      const cands = [];
      if (t.hpA > 0) cands.push({ side: 'A', pt: t.a, d: Math.hypot(t.a.x - bp.x, t.a.z - bp.z) });
      if (t.hpB > 0) cands.push({ side: 'B', pt: t.b, d: Math.hypot(t.b.x - bp.x, t.b.z - bp.z) });
      if (!cands.length) continue;
      cands.sort((x, y) => x.d - y.d);
      const best = cands[0];
      return {
        trip: t,
        side: best.side,
        anchorPos: new THREE.Vector3(best.pt.x, best.pt.y + 0.25, best.pt.z),
      };
    }
    return null;
  }

  function update(dt) {
    // 1. Update flying Cyber Cage smoke discs.
    for (let i = discs.length - 1; i >= 0; i--) {
      const d = discs[i];
      d.age += dt;
      d.v.y -= 20 * dt;
      const step = d.v.clone().multiplyScalar(dt);
      const stepLen = step.length();
      let landed = d.age >= 0.85;
      if (!landed && stepLen > 0.001 && o.solids?.length) {
        const dir = step.clone().normalize();
        ray.set(d.p, dir);
        ray.far = stepLen + 0.12;
        const h = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (h) {
          d.p.copy(h.point).addScaledVector(dir, -0.1);
          landed = true;
        }
      }
      if (!landed) {
        d.p.add(step);
        const gy = o.groundAt ? o.groundAt(d.p.x, d.p.z, d.p.y) : 0;
        if (d.p.y <= gy + 0.08) {
          d.p.y = gy;
          landed = true;
        }
      }
      d.mesh.position.copy(d.p);
      d.mesh.rotation.y += dt * 10;
      if (landed) {
        disposeObj(d.mesh);
        discs.splice(i, 1);
        deploySmokeCylinder(d.p, d.team);
      }
    }

    // 2. Update active vertical gray smoke cylinders (11 s duration, 1.5x enemy slow for 1.0 s).
    const isHost = !o.isMp() || !o.isGuest();
    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i];
      s.life -= dt;
      if (s.life <= 0) {
        disposeObj(s.vis.root);
        smokes.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, s.life / 0.85);
      s.vis.outerMat.opacity = 0.88 * fade;
      s.vis.innerMat.opacity = 0.42 * fade;
      s.vis.capMat.opacity = 0.84 * fade;
      s.vis.rimMat.opacity = 0.72 * fade;
      s.vis.wispMat.opacity = 0.30 * fade;
      s.vis.innerCyl.rotation.y += dt * 0.55;
      for (const w of s.vis.wisps) {
        w.angle += dt * 0.42;
        w.mesh.position.x = Math.cos(w.angle) * (s.radius - 0.55);
        w.mesh.position.z = Math.sin(w.angle) * (s.radius - 0.55);
      }

      // Slow enemy bots passing through the gray smoke cylinder by 1.5x for 1.0 s.
      if (isHost) {
        for (const b of o.bots) {
          if (!b.alive || (b.team || 'red') === s.team) continue;
          const bp = b.g.position;
          if (bp.y >= s.center.y - 0.5 && bp.y <= s.center.y + s.height + 0.2 && Math.hypot(bp.x - s.center.x, bp.z - s.center.z) <= s.radius) {
            b.kuferSlowTime = Math.max(b.kuferSlowTime || 0, KUFER_SMOKE_SLOW_DURATION);
          }
        }
      }
    }

    // Apply 1.5x slow for 1.0 s if the local player walks through an enemy Kufer smoke cylinder.
    if (o.playerAlive?.() && isPointInEnemySmoke(o.camera.position, o.myTeam())) {
      o.applyLocalSmokeSlow?.(KUFER_SMOKE_SLOW_DURATION);
    }

    // 3. Update flying Tripwire pods.
    for (let i = tripPods.length - 1; i >= 0; i--) {
      const tp = tripPods[i];
      tp.age += dt;
      tp.v.y -= 24 * dt;
      const step = tp.v.clone().multiplyScalar(dt);
      const stepLen = step.length();
      let landed = tp.age >= 0.75;
      if (!landed && stepLen > 0.001 && o.solids?.length) {
        const dir = step.clone().normalize();
        ray.set(tp.p, dir);
        ray.far = stepLen + 0.12;
        const h = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (h) {
          tp.p.copy(h.point).addScaledVector(dir, -0.15);
          landed = true;
        }
      }
      if (!landed) {
        tp.p.add(step);
        const gy = o.groundAt ? o.groundAt(tp.p.x, tp.p.z, tp.p.y) : 0;
        if (tp.p.y <= gy + 0.08) {
          tp.p.y = gy;
          landed = true;
        }
      }
      tp.mesh.position.copy(tp.p);
      tp.mesh.rotation.y += dt * 8;
      if (landed) {
        disposeObj(tp.mesh);
        tripPods.splice(i, 1);
        deployTripwireAt(tp.id, tp.p, tp.perp, tp.team, tp.ownerIsLocal);
      }
    }

    // 4. Update armed & triggered Tripwires (invisible to enemies beyond 3.0 m while armed!).
    const myTeamNow = o.myTeam();
    const camPosNow = o.camera.position;
    for (let i = tripwires.length - 1; i >= 0; i--) {
      const t = tripwires[i];
      t.pulseT += dt;
      const pulse = 0.65 + 0.35 * Math.sin(t.pulseT * (t.state === 'triggered' ? 18 : 4));
      t.wireMat.opacity = (t.state === 'triggered' ? 0.95 : 0.78) * pulse;

      // Stealth visibility: allies & triggered tripwires always visible; enemies only see armed tripwire within 3.0 m!
      let vis = t.team === myTeamNow || t.state === 'triggered';
      if (!vis && camPosNow) {
        const dSeg = dist2DPointToSegment(camPosNow.x, camPosNow.z, t.a.x, t.a.z, t.b.x, t.b.z);
        const dVert = Math.abs((camPosNow.y - 1.5) - t.baseY);
        vis = dSeg <= KUFER_TRIPWIRE_DETECT_DIST && dVert <= 3.5;
      }
      if (t.anchorA?.root) t.anchorA.root.visible = vis;
      if (t.anchorB?.root) t.anchorB.root.visible = vis;
      if (t.wireGroup) t.wireGroup.visible = vis;

      if (t.state === 'armed') {
        let caught = null;
        // Check local player stepping across an enemy tripwire.
        if (t.team !== o.myTeam() && o.playerAlive?.()) {
          const p = o.camera.position;
          const feetY = p.y - 1.5;
          if (feetY >= t.baseY - 0.6 && feetY <= t.baseY + 1.45 && dist2DPointToSegment(p.x, p.z, t.a.x, t.a.z, t.b.x, t.b.z) <= KUFER_TRIPWIRE_TRIGGER_DIST) {
            caught = { kind: 'local' };
          }
        }
        // Check remote player stepping across our tripwire in MP.
        const rem = o.remote?.();
        if (!caught && o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== t.team) {
          const rp = rem.g.position;
          if (rp.y >= t.baseY - 0.6 && rp.y <= t.baseY + 1.45 && dist2DPointToSegment(rp.x, rp.z, t.a.x, t.a.z, t.b.x, t.b.z) <= KUFER_TRIPWIRE_TRIGGER_DIST) {
            caught = { kind: 'remote' };
          }
        }
        // Check enemy bots stepping across the tripwire (simulated cleanly on Host/Solo, visual reveal on Guest too!).
        if (!caught) {
          for (const b of o.bots) {
            if (!b.alive || (b.team || 'red') === t.team) continue;
            const bp = b.g.position;
            if (bp.y >= t.baseY - 0.6 && bp.y <= t.baseY + 1.45 && dist2DPointToSegment(bp.x, bp.z, t.a.x, t.a.z, t.b.x, t.b.z) <= KUFER_TRIPWIRE_TRIGGER_DIST) {
              caught = { kind: 'bot', bot: b };
              break;
            }
          }
        }
        if (caught) triggerTripwire(t, caught);
      } else if (t.state === 'triggered') {
        t.triggerTimer -= dt;
        // Track victim chest with pulsing tether line & verify victim is still alive.
        let vPos = null;
        if (t.victim?.kind === 'bot') {
          const b = t.victim.bot;
          if (!b?.alive) { removeTripwire(t); continue; }
          vPos = b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0));
          if (t.team === o.myTeam() && t.triggerTimer > 0) o.revealTarget?.(b, b.g, Math.max(0.25, t.triggerTimer));
        } else if (t.victim?.kind === 'local') {
          if (!o.playerAlive?.()) { removeTripwire(t); continue; }
          vPos = o.camera.position.clone().add(new THREE.Vector3(0, -0.5, 0));
        } else if (t.victim?.kind === 'remote') {
          const rem = o.remote?.();
          if (!rem?.alive) { removeTripwire(t); continue; }
          vPos = rem.g.position.clone().add(new THREE.Vector3(0, 1.1, 0));
          if (t.team === o.myTeam() && t.triggerTimer > 0) o.revealTarget?.(rem, rem.g, Math.max(0.25, t.triggerTimer));
        }
        if (vPos && t.tetherLine) {
          const posAttr = t.tetherLine.geometry.attributes.position;
          posAttr.setXYZ(0, t.mid.x, t.mid.y, t.mid.z);
          posAttr.setXYZ(1, vPos.x, vPos.y, vPos.z);
          posAttr.needsUpdate = true;
        }

        // 3 seconds elapsed and anchors were NOT broken -> STUN victim, then tripwire disappears!
        if (t.triggerTimer <= 0) {
          if (t.victim?.kind === 'bot' && t.victim.bot?.alive) {
            if (isHost) {
              t.victim.bot.stunTime = Math.max(t.victim.bot.stunTime || 0, KUFER_TRIPWIRE_STUN_SEC);
              t.victim.bot.stunColor = 0x38e8ff;
            }
            const bp = t.victim.bot.g.position.clone().add(new THREE.Vector3(0, 1.2, 0));
            o.fx?.sparks?.(bp, null, 'battery', 18, 4.5);
            o.fx?.flash?.(bp, 0x38e8ff, 2.2, 0.3);
            o.sound?.('neonStunZap', bp, 0.95);
            if (t.team === o.myTeam()) o.notify?.('РАСТЯЖКА КУФЕРА · ВРАГ ОГЛУШЁН!');
          } else if (t.victim?.kind === 'local' && o.playerAlive?.()) {
            o.applyLocalStun?.(KUFER_TRIPWIRE_STUN_SEC);
            o.sound?.('neonStunZap', o.camera.position, 0.95);
            o.notify?.('ВЫ ОГЛУШЕНЫ РАСТЯЖКОЙ КУФЕРА!');
          } else if (t.victim?.kind === 'remote') {
            const rem = o.remote?.();
            if (rem?.g) {
              const rp = rem.g.position.clone().add(new THREE.Vector3(0, 1.2, 0));
              o.fx?.sparks?.(rp, null, 'battery', 18, 4.5);
              o.sound?.('neonStunZap', rp, 0.95);
            }
            if (t.team === o.myTeam()) o.notify?.('РАСТЯЖКА КУФЕРА · СОПЕРНИК ОГЛУШЁН!');
          }
          // After use, tripwire disappears!
          removeTripwire(t);
        }
      }
    }

    // 5. Update enemy corpse markers (visible to Kufer so he can target corpses for X ultimate!)
    const showCorpses = !!o.isLocalKufer?.();
    const nowSec = typeof performance !== 'undefined' ? performance.now() * 0.001 : 0;
    for (let i = corpses.length - 1; i >= 0; i--) {
      const c = corpses[i];
      c.life -= dt;
      if (c.life <= 0) {
        disposeObj(c.mesh);
        corpses.splice(i, 1);
        continue;
      }
      const isEnemyCorpse = c.team !== myTeamNow;
      c.mesh.visible = showCorpses && isEnemyCorpse;
      if (c.mesh.visible && c.mesh.userData.ring) {
        const inRange = camPosNow.distanceTo(c.pos) <= KUFER_HAT_ULT_RANGE;
        const fade = Math.min(1, c.life / 1.0);
        const sc = (inRange ? 1.0 : 0.72) + Math.sin(nowSec * 8 + i) * 0.09;
        c.mesh.userData.ring.scale.setScalar(sc);
        c.mesh.userData.ringMat.opacity = (inRange ? 0.88 : 0.35) * fade;
      }
    }

    // 6. Update active Fedora Hat Ultimates (fly to corpse -> spin 1.0 s -> pulse 1 [0.5 s] -> 2.5 s gap -> pulse 2 [0.5 s])
    const pulse1Start = KUFER_HAT_FIRST_DELAY; // 1.0 s delay before first reveal!
    const pulse2Start = pulse1Start + KUFER_HAT_PULSE_DUR + KUFER_HAT_PULSE_GAP; // 4.0 s
    const totalSpinDur = pulse2Start + KUFER_HAT_PULSE_DUR + 0.15; // 4.65 s
    for (let i = hatUlts.length - 1; i >= 0; i--) {
      const u = hatUlts[i];
      u.age += dt;
      if (!u.landed) {
        const t = Math.min(1, u.age / u.flightDur);
        const arcY = 4 * 1.65 * t * (1 - t);
        u.mesh.position.set(
          THREE.MathUtils.lerp(u.from.x, u.to.x, t),
          THREE.MathUtils.lerp(u.from.y, u.to.y + 1.05, t) + arcY,
          THREE.MathUtils.lerp(u.from.z, u.to.z, t),
        );
        u.mesh.rotation.y += dt * 16;
        u.mesh.rotation.x = Math.sin(t * Math.PI) * 0.35;
        if (t >= 1) {
          u.landed = true;
          u.spinAge = 0;
          u.mesh.rotation.x = 0;
          u.beamMesh.visible = true;
        }
        continue;
      }

      u.spinAge += dt;
      u.mesh.rotation.y += dt * 11.5;
      u.mesh.position.set(u.to.x, u.to.y + 1.05 + Math.sin(u.spinAge * 5.2) * 0.12, u.to.z);
      const pulsingNow =
        (u.spinAge >= pulse1Start && u.spinAge <= pulse1Start + KUFER_HAT_PULSE_DUR) ||
        (u.spinAge >= pulse2Start && u.spinAge <= pulse2Start + KUFER_HAT_PULSE_DUR);
      if (u.mesh.userData.holoMat) {
        u.mesh.userData.holoMat.opacity = pulsingNow ? 0.95 : 0.38 + 0.22 * Math.sin(u.spinAge * 7);
      }
      u.beamMat.opacity = pulsingNow ? 0.56 : 0.22;

      if (!u.pulse1Done && u.spinAge >= pulse1Start) {
        u.pulse1Done = true;
        triggerGlobalRevealPulse(u, 1);
      }

      if (!u.pulse2Done && u.spinAge >= pulse2Start) {
        u.pulse2Done = true;
        triggerGlobalRevealPulse(u, 2);
      }

      if (u.spinAge >= totalSpinDur) {
        o.fx?.sparks?.(u.mesh.position.clone(), null, 'battery', 14, 3.8);
        disposeObj(u.mesh);
        disposeObj(u.beamMesh);
        hatUlts.splice(i, 1);
      }
    }

    // 7. Update expanding cyan radar waves from hat pulses
    for (let i = scanWaves.length - 1; i >= 0; i--) {
      const sw = scanWaves[i];
      sw.age += dt;
      const frac = sw.age / sw.dur;
      if (frac >= 1) {
        disposeObj(sw.mesh);
        scanWaves.splice(i, 1);
        continue;
      }
      sw.mesh.scale.setScalar(0.5 + frac * sw.maxR);
      sw.mat.opacity = 0.85 * (1 - frac);
    }
  }

  function reset() {
    while (discs.length) disposeObj(discs.pop().mesh);
    while (smokes.length) disposeObj(smokes.pop().vis.root);
    while (tripPods.length) disposeObj(tripPods.pop().mesh);
    while (tripwires.length) removeTripwire(tripwires[0]);
    while (corpses.length) disposeObj(corpses.pop().mesh);
    while (hatUlts.length) {
      const u = hatUlts.pop();
      disposeObj(u.mesh);
      disposeObj(u.beamMesh);
    }
    while (scanWaves.length) disposeObj(scanWaves.pop().mesh);
  }

  return {
    castSmoke,
    receiveSmoke,
    deploySmokeCylinder,
    castTripwire,
    receiveTripwire,
    deployTripwireAt,
    damageAnchor,
    receiveAnchorHit,
    anchorMeshes,
    registerCorpse,
    castHatUlt,
    receiveHatUlt,
    hasCorpseInRange: () => !!findBestEnemyCorpse(),
    obscure,
    isPointInEnemySmoke,
    localTripAlert,
    activeTrapForBot,
    update,
    reset,
    inspect: () => ({
      smokes: smokes.map((s) => ({ x: s.center.x, y: s.center.y, z: s.center.z, radius: s.radius, height: s.height, life: s.life, team: s.team })),
      tripwires: tripwires.map((t) => ({ id: t.id, state: t.state, hpA: t.hpA, hpB: t.hpB, triggerTimer: t.triggerTimer, team: t.team, visible: !!t.wireGroup?.visible })),
      corpses: corpses.length,
      hatUlts: hatUlts.length,
    }),
  };
}
