// Fortune Teller ("Гадалка") — Mystic Tarot Controller/Burst agent module:
// - Primary Weapon ("Колода карт", 6 ammo): throws 3 tarot cards in a horizontal plane parallel to the ground,
//   20° total spread between outer cards (-10°, 0°, +10°), 20 m range, 100 damage per card (head = body = 100).
//   Primary cards finish their route even if Fortune Teller dies!
//   Reload animation: reaches into pocket 3 times drawing a card each time.
// - Q Ability (6 pts, 3.0 s): "Око прозрения" — makes ALL bushes transparent for Fortune Teller and reveals all
//   enemies hiding inside bushes for 3 seconds!
// - E Ability (8 pts): "Фиолетовая воронка" — throws a purple vortex orb with gravity; on landing forms a
//   12 m radius swirling purple vortex that pulls enemies to the center (like pink gravity pull), deals 90 dmg,
//   and stuns for 1.5 s!
// - X Ultimate (10 pts): "Шторм карт" — throws 7 giant cards (3x size) in a 60° fan (-30°..+30°), parallel to
//   the ground:
//   * Outbound 25 m: 100 dmg per card; if hitting a wall/barrier, stops right beside it and spins there!
//   * Spin phase (1.6 s): spins rapidly in place in its horizontal plane, dealing 60 DPS to enemies!
//   * Return phase: flies back to Fortune Teller, dealing 100 dmg again on the way back!
//   * If Fortune Teller is killed during the ultimate, the ultimate cancels immediately and all ult cards vanish!
import * as THREE from 'three';

export const FORTUNE_CARD_COUNT = 3;
export const FORTUNE_CARD_SPREAD_DEG = 20;
export const FORTUNE_CARD_RANGE = 20.0;
export const FORTUNE_CARD_SPEED = 38.0;
export const FORTUNE_CARD_DMG = 90;
export const FORTUNE_CARD_PLANE_Y = 1.18; // Fixed horizontal plane regardless of jump or crouch!
export const FORTUNE_CARD_RATE_MS = 520;
export const FORTUNE_CARD_CAP = 6;

export const FORTUNE_Q_COST = 6;
export const FORTUNE_Q_DUR = 3.0;

export const FORTUNE_E_COST = 8;
export const FORTUNE_E_RADIUS = 9.0;
export const FORTUNE_E_DMG = 90;
export const FORTUNE_E_STUN_SEC = 1.5;
export const FORTUNE_E_PULL_DUR = 0.72;

export const FORTUNE_ULT_COST = 10;
export const FORTUNE_ULT_COUNT = 7;
export const FORTUNE_ULT_SPREAD_DEG = 60;
export const FORTUNE_ULT_SCALE = 3.0;
export const FORTUNE_ULT_RANGE = 25.0;
export const FORTUNE_ULT_SPEED = 17.0;        // -50% outbound speed (34 -> 17 m/s)
export const FORTUNE_ULT_RETURN_SPEED = 18.0; // -50% return speed (36 -> 18 m/s)
export const FORTUNE_ULT_PASS_DMG = 90;       // 90 outbound, 90 return
export const FORTUNE_ULT_SPIN_DPS = 60;       // 60 DPS while spinning
export const FORTUNE_ULT_SPIN_DUR = 1.6;

const VORTEX_GRAV = 16.0;
const VORTEX_THROW_SPEED = 24.0;

function buildFlyingCardMesh(scale = 1.0, isUlt = false) {
  const g = new THREE.Group();
  const w = 0.30 * scale;
  const l = 0.44 * scale;
  const h = 0.024 * Math.min(2.0, scale);
  const borderMat = new THREE.MeshBasicMaterial({ color: 0xfef2f8, toneMapped: false });
  const faceMat = new THREE.MeshBasicMaterial({ color: isUlt ? 0xd946ef : 0xf4259c, toneMapped: false });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const glowMat = new THREE.MeshBasicMaterial({
    color: isUlt ? 0xc026d3 : 0xff49b0,
    transparent: true,
    opacity: isUlt ? 0.55 : 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), borderMat);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(w * 0.80, h + 0.004, l * 0.82), faceMat);
  const emblem = new THREE.Mesh(new THREE.RingGeometry(w * 0.14, w * 0.25, 14), eyeMat);
  emblem.rotation.x = -Math.PI / 2;
  emblem.position.y = h * 0.5 + 0.005;
  const emblemBot = emblem.clone();
  emblemBot.rotation.x = Math.PI / 2;
  emblemBot.position.y = -(h * 0.5 + 0.005);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, l * 1.45), glowMat);
  aura.rotation.x = -Math.PI / 2;
  g.add(base, inner, emblem, emblemBot, aura);
  g.userData.faceMat = faceMat;
  g.userData.glowMat = glowMat;
  g.traverse((m) => { m.raycast = () => {}; });
  return g;
}

export function buildFortuneVortexOrbVm() {
  const g = new THREE.Group();
  g.name = 'FortuneVortexOrb';
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0x3b0764 }),
  );
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.015, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0xc026d3, toneMapped: false }),
  );
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.105, 0.012, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0x6366f1, toneMapped: false }),
  );
  ring2.rotation.x = Math.PI / 2;
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  g.add(core, ring1, ring2, glow);
  g.position.set(0.24, -0.20, -0.46);
  g.userData.ring1 = ring1;
  g.userData.ring2 = ring2;
  g.traverse((m) => { m.raycast = () => {}; });
  return g;
}

export function createFortuneAgent(o) {
  const cards = [];        // Primary & Ult flying tarot cards
  const fallingCards = []; // Primary cards that hit a wall & flutter down to the ground!
  const cardSparkles = []; // Colorful pink/purple/white sparkle particles trailing flying cards!
  const vortexOrbs = [];   // Thrown E vortex orbs
  const vortexZones = [];  // Active 9 m purple vortexes
  const ray = new THREE.Raycaster();
  const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);
  const SPARKLE_COLORS = [0xff2a9d, 0xd946ef, 0xa855f7, 0xffffff, 0xff77c8, 0xc084fc];
  let bushSightTime = 0;
  let bushSightActive = false;
  let serial = 1;
  const nextId = (p) => `${p}-${Date.now()}-${serial++}`;

  function spawnCardSparkle(pos, scale = 1.0) {
    if (cardSparkles.length > 140) return;
    const col = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(sparkleGeo, mat);
    const spread = 0.22 * scale;
    m.position.set(
      pos.x + (Math.random() - 0.5) * spread,
      pos.y + (Math.random() - 0.5) * 0.16,
      pos.z + (Math.random() - 0.5) * spread,
    );
    m.scale.setScalar((0.65 + Math.random() * 0.75) * Math.min(1.6, scale));
    m.raycast = () => {};
    o.scene.add(m);
    cardSparkles.push({
      mesh: m,
      mat,
      vx: (Math.random() - 0.5) * 1.6,
      vy: 0.4 + Math.random() * 1.1,
      vz: (Math.random() - 0.5) * 1.6,
      age: 0,
      dur: 0.34 + Math.random() * 0.22,
    });
  }

  function spawnFallingCard(c, impactDir) {
    // Detach mesh from flying cards and animate a crisp wall-bounce + fluttering drop to the floor!
    fallingCards.push({
      mesh: c.mesh,
      p: c.p.clone(),
      vx: -impactDir.x * (2.2 + Math.random() * 1.2) + (Math.random() - 0.5) * 1.6,
      vy: 1.4 + Math.random() * 0.9,
      vz: -impactDir.z * (2.2 + Math.random() * 1.2) + (Math.random() - 0.5) * 1.6,
      rx: (Math.random() - 0.5) * 9,
      ry: (Math.random() - 0.5) * 11,
      rz: (Math.random() - 0.5) * 9,
      landed: false,
      age: 0,
      dur: 1.15,
    });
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

  function spawnCardBatch({ origin, yaw, team, ownerIsLocal, isUlt, ownerId }) {
    const count = isUlt ? FORTUNE_ULT_COUNT : FORTUNE_CARD_COUNT;
    const totalDeg = isUlt ? FORTUNE_ULT_SPREAD_DEG : FORTUNE_CARD_SPREAD_DEG;
    const scale = isUlt ? FORTUNE_ULT_SCALE : 1.0;
    const maxDist = isUlt ? FORTUNE_ULT_RANGE : FORTUNE_CARD_RANGE;
    const speed = isUlt ? FORTUNE_ULT_SPEED : FORTUNE_CARD_SPEED;
    const halfRad = THREE.MathUtils.degToRad(totalDeg * 0.5);
    const startPos = origin instanceof THREE.Vector3 ? origin.clone() : new THREE.Vector3(origin[0], origin[1], origin[2]);
    startPos.y = FORTUNE_CARD_PLANE_Y; // Always exact fixed horizontal plane!

    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1 .. +1
      const ang = yaw + f * halfRad;
      // Horizontal plane strictly parallel to the ground (dir.y = 0)!
      const dir = new THREE.Vector3(-Math.sin(ang), 0, -Math.cos(ang)).normalize();
      const mesh = buildFlyingCardMesh(scale, isUlt);
      mesh.position.copy(startPos);
      mesh.rotation.y = ang;
      o.scene.add(mesh);
      cards.push({
        isUlt: !!isUlt,
        ownerId: ownerId || null,
        ownerIsLocal: !!ownerIsLocal,
        team,
        p: startPos.clone(),
        dir,
        traveled: 0,
        maxDist,
        speed,
        scale,
        phase: 'out', // 'out' | 'spin' | 'return'
        spinLeft: FORTUNE_ULT_SPIN_DUR,
        sparkCd: 0.02,
        shimmerAge: i * 0.7,
        hitOut: new Set(),
        hitReturn: new Set(),
        spinDmgAccum: new Map(),
        mesh,
      });
    }
  }

  function fireCards() {
    o.camera.updateMatrixWorld(true);
    const fwd = o.camera.getWorldDirection(new THREE.Vector3());
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    const origin = new THREE.Vector3(o.camera.position.x, FORTUNE_CARD_PLANE_Y, o.camera.position.z)
      .addScaledVector(new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), 0.72);
    const team = o.myTeam();
    const oid = o.myId?.() || 'local';
    spawnCardBatch({ origin, yaw, team, ownerIsLocal: true, isUlt: false, ownerId: oid });
    o.sound?.('knife', origin, 0.75);
    o.send?.({ t: 'fortuneCards', o: origin.toArray(), yaw, team, oid });
    return true;
  }

  function castCardStorm() {
    o.camera.updateMatrixWorld(true);
    const fwd = o.camera.getWorldDirection(new THREE.Vector3());
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    const origin = new THREE.Vector3(o.camera.position.x, FORTUNE_CARD_PLANE_Y, o.camera.position.z)
      .addScaledVector(new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), 0.85);
    const team = o.myTeam();
    const oid = o.myId?.() || 'local';
    spawnCardBatch({ origin, yaw, team, ownerIsLocal: true, isUlt: true, ownerId: oid });
    o.sound?.('boom', origin, 0.72);
    o.fx?.flash?.(origin, 0xd946ef, 2.4, 0.28);
    o.send?.({ t: 'fortuneUlt', o: origin.toArray(), yaw, team, oid });
    o.notify?.('ГАДАЛКА · ШТОРМ КАРТ (7 КАРТ ×3 · 25 М)!');
    return true;
  }

  function cancelUltForOwner(ownerId, broadcast = false) {
    let removed = 0;
    for (let i = cards.length - 1; i >= 0; i--) {
      const c = cards[i];
      if (!c.isUlt) continue; // Primary attack cards ALWAYS finish their route!
      if (ownerId && c.ownerId !== ownerId) continue;
      disposeObj(c.mesh);
      cards.splice(i, 1);
      removed++;
    }
    if (broadcast && removed > 0) {
      o.send?.({ t: 'fortuneUltCancel', oid: ownerId });
    }
    return removed;
  }

  function castBushSight() {
    bushSightTime = FORTUNE_Q_DUR;
    if (!bushSightActive) {
      bushSightActive = true;
      o.setBushReveal?.(true);
    }
    o.sound?.('scan', o.camera.position, 0.88);
    o.notify?.('ГАДАЛКА · ОКО ПРОЗРЕНИЯ (ВСЕ КУСТЫ ПРОЗРАЧНЫ 3 С)!');
    return true;
  }

  function spawnVortexOrbInternal({ id, team, p, v, ownerIsLocal }) {
    if (id && vortexOrbs.some((x) => x.id === id)) return null;
    const start = p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]);
    const vel = v instanceof THREE.Vector3 ? v.clone() : new THREE.Vector3(v[0], v[1], v[2]);
    const mesh = buildFortuneVortexOrbVm();
    mesh.position.copy(start);
    mesh.scale.setScalar(1.45);
    o.scene.add(mesh);
    const orb = { id: id || nextId('fv'), team, ownerIsLocal: !!ownerIsLocal, p: start, v: vel, age: 0, mesh };
    vortexOrbs.push(orb);
    o.sound?.('luxOrbThrow', start, 0.9);
    return orb;
  }

  function throwVortex() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.65);
    const vel = dir.clone().multiplyScalar(VORTEX_THROW_SPEED).add(new THREE.Vector3(0, 3.6, 0));
    const team = o.myTeam();
    const orb = spawnVortexOrbInternal({ id: nextId('fv'), team, p: start, v: vel, ownerIsLocal: true });
    if (orb) {
      o.send?.({ t: 'fortuneVortex', id: orb.id, team, p: start.toArray(), v: vel.toArray() });
    }
    return true;
  }

  function spawnVortexZone(center, team, ownerIsLocal) {
    const cPos = new THREE.Vector3(center.x, 0.06, center.z);
    const g = new THREE.Group();
    g.position.copy(cPos);

    // 1. Dark event-horizon shadow disc + glowing outer perimeter ring
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(FORTUNE_E_RADIUS - 0.32, FORTUNE_E_RADIUS, 56), outerMat);
    outerRing.rotation.x = -Math.PI / 2;

    const swirlMat = new THREE.MeshBasicMaterial({
      color: 0x16042b,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const swirlDisc = new THREE.Mesh(new THREE.CircleGeometry(FORTUNE_E_RADIUS - 0.15, 48), swirlMat);
    swirlDisc.rotation.x = -Math.PI / 2;

    // 2. Pitch-black event horizon core + tilted glowing magenta-violet accretion halo!
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0x020006 }),
    );
    core.position.y = 0.72;
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4259c,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 10, 36), innerRingMat);
    innerRing.position.y = 0.72;
    innerRing.rotation.set(Math.PI / 2 - 0.28, 0, 0);

    // 3. Four spiraling 3D black-hole energy arms curving inward from R=9 m to the core!
    const spiralGroup = new THREE.Group();
    const spiralMats = [];
    for (let a = 0; a < 4; a++) {
      const baseAng = (a / 4) * Math.PI * 2;
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const f = s / 12;
        const rad = 0.55 + (1 - f) * (FORTUNE_E_RADIUS - 0.8);
        const ang = baseAng + f * Math.PI * 1.45;
        pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.08 + f * 0.68, Math.sin(ang) * rad));
      }
      const sm = new THREE.MeshBasicMaterial({
        color: a % 2 === 0 ? 0xc026d3 : 0x7c3aed,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        toneMapped: false,
      });
      spiralMats.push(sm);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.085, 6, false), sm);
      spiralGroup.add(tube);
    }

    // 4. 18 inward-sucking glowing particles spiraling straight into the black hole!
    const suckMotes = [];
    const moteGeo = new THREE.OctahedronGeometry(0.11, 0);
    for (let mi = 0; mi < 18; mi++) {
      const mm = new THREE.MeshBasicMaterial({
        color: mi % 3 === 0 ? 0xffffff : mi % 3 === 1 ? 0xff2a9d : 0xa855f7,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        toneMapped: false,
      });
      const m = new THREE.Mesh(moteGeo, mm);
      const ang = (mi / 18) * Math.PI * 2;
      const rInit = 1.8 + (mi % 6) * ((FORTUNE_E_RADIUS - 2.0) / 5);
      m.position.set(Math.cos(ang) * rInit, 0.35 + (mi % 3) * 0.25, Math.sin(ang) * rInit);
      g.add(m);
      suckMotes.push({ mesh: m, mat: mm, ang, r: rInit, speed: 7.5 + (mi % 4) * 1.8 });
    }

    g.add(outerRing, swirlDisc, core, innerRing, spiralGroup);
    g.traverse((m) => { m.raycast = () => {}; });
    o.scene.add(g);

    const r2 = FORTUNE_E_RADIUS * FORTUNE_E_RADIUS;
    const pulledBots = [];
    const caughtBots = [];
    for (const b of o.bots || []) {
      if (!b.alive || b.team === team) continue;
      const dx = b.g.position.x - cPos.x, dz = b.g.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) caughtBots.push(b);
    }

    const caughtRemotes = [];
    for (const r of o.remotes?.() || []) {
      if (!r?.alive || r.invulnerable || r.team === team || !r.g) continue;
      const dx = r.g.position.x - cPos.x, dz = r.g.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) caughtRemotes.push(r);
    }

    const totalCaught = caughtBots.length + caughtRemotes.length;
    caughtBots.forEach((b, idx) => {
      const sepR = totalCaught > 1 ? 0.95 : 0;
      const ang = (idx / Math.max(1, totalCaught)) * Math.PI * 2;
      const tx = cPos.x + Math.cos(ang) * sepR;
      const tz = cPos.z + Math.sin(ang) * sepR;
      const outDirX = b.g.position.x - cPos.x;
      const outDirZ = b.g.position.z - cPos.z;
      const outLen = Math.hypot(outDirX, outDirZ) || 1;
      if (ownerIsLocal) {
        o.damageBot?.(b, FORTUNE_E_DMG, false, new THREE.Vector3(0, 1, 0), cPos, { weaponName: 'ВОРОНКА', stun: FORTUNE_E_STUN_SEC, hitFeedback: true });
      }
      b.slowTime = Math.max(b.slowTime || 0, FORTUNE_E_STUN_SEC);
      b.stunColor = 0xc026d3;
      pulledBots.push({
        bot: b,
        tx,
        tz,
        baseY: b.g.position.y || 0,
        outX: outDirX / outLen,
        outZ: outDirZ / outLen,
        pushed: false,
      });
    });

      if (ownerIsLocal) {
        o.damageSdBoxesInRadius?.(cPos, FORTUNE_E_RADIUS, FORTUNE_E_DMG);
        caughtRemotes.forEach((r, idx) => {
        const sepR = totalCaught > 1 ? 0.95 : 0;
        const ang = ((caughtBots.length + idx) / Math.max(1, totalCaught)) * Math.PI * 2;
        const tx = cPos.x + Math.cos(ang) * sepR;
        const tz = cPos.z + Math.sin(ang) * sepR;
        o.damageRemote?.(r, FORTUNE_E_DMG, 'ВОРОНКА', FORTUNE_E_STUN_SEC);
        if (r.id) {
          o.send?.({ t: 'fortuneVortexPull', to: r.id, cx: tx, cz: tz, dur: FORTUNE_E_PULL_DUR, stun: FORTUNE_E_STUN_SEC, multi: totalCaught > 1, popUp: true });
        }
      });
    }

    // Local player caught in an enemy vortex (in solo or remote broadcast)
    if (team !== o.myTeam() && o.playerAlive?.() && !o.localInvulnerable?.()) {
      const dx = o.camera.position.x - cPos.x, dz = o.camera.position.z - cPos.z;
      if (dx * dx + dz * dz <= r2) {
        o.pullLocal?.({ cx: cPos.x, cz: cPos.z, dur: FORTUNE_E_PULL_DUR, stun: FORTUNE_E_STUN_SEC, popUp: true });
        if (!o.isMp?.()) o.damagePlayer?.(FORTUNE_E_DMG, 'ВОРОНКА');
      }
    }

    vortexZones.push({
      center: cPos,
      time: 1.55,
      maxTime: 1.55,
      pullLeft: FORTUNE_E_PULL_DUR,
      pulledBots,
      group: g,
      core,
      spiralGroup,
      spiralMats,
      suckMotes,
      outerMat,
      swirlMat,
      innerRing,
      innerRingMat,
    });
    o.fx?.flash?.(cPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xc026d3, 4.2, 0.45);
    o.sound?.('boom', cPos, 0.95);
  }

  function hitEnemiesWithCard(c, dt) {
    const hitR = c.isUlt ? 1.05 : 0.42;
    const isSpin = c.phase === 'spin';
    const hitSet = c.phase === 'return' ? c.hitReturn : c.hitOut;
    const passDmg = c.isUlt ? FORTUNE_ULT_PASS_DMG : FORTUNE_CARD_DMG;
    const wName = c.isUlt ? 'ШТОРМ КАРТ' : 'КОЛОДА КАРТ';

    const checkBot = (b) => {
      if (!b.alive || b.team === c.team) return;
      const dx = b.g.position.x - c.p.x, dz = b.g.position.z - c.p.z;
      const dy = Math.abs((b.g.position.y + 1.0) - c.p.y);
      if (dx * dx + dz * dz > (hitR + 0.48) * (hitR + 0.48) || dy > (c.isUlt ? 1.85 : 1.35)) return;
      if (isSpin) {
        const key = `b_${b.index ?? b.id ?? 0}`;
        const acc = (c.spinDmgAccum.get(key) || 0) + FORTUNE_ULT_SPIN_DPS * dt;
        if (acc >= 15) {
          c.spinDmgAccum.set(key, acc - 15);
          if (c.ownerIsLocal) o.damageBot?.(b, 15, false, c.dir, c.p, { weaponName: wName, hitFeedback: true });
          o.fx?.sparks?.(c.p.clone(), null, 'bot', 6, 3.0);
        } else {
          c.spinDmgAccum.set(key, acc);
        }
      } else if (!hitSet.has(b)) {
        hitSet.add(b);
        if (c.ownerIsLocal) o.damageBot?.(b, passDmg, false, c.dir, c.p, { weaponName: wName, hitFeedback: true });
        o.fx?.sparks?.(c.p.clone(), null, 'bot', 12, 4.2);
      }
    };

    for (const b of o.bots || []) checkBot(b);

    if (c.ownerIsLocal) {
      for (const r of o.remotes?.() || []) {
        if (!r?.alive || r.invulnerable || r.team === c.team || !r.g) continue;
        const dx = r.g.position.x - c.p.x, dz = r.g.position.z - c.p.z;
        const dy = Math.abs((r.g.position.y + 1.0) - c.p.y);
        if (dx * dx + dz * dz > (hitR + 0.50) * (hitR + 0.50) || dy > (c.isUlt ? 1.85 : 1.35)) continue;
        if (isSpin) {
          const key = `r_${r.id || 'rem'}`;
          const acc = (c.spinDmgAccum.get(key) || 0) + FORTUNE_ULT_SPIN_DPS * dt;
          if (acc >= 15) {
            c.spinDmgAccum.set(key, acc - 15);
            o.damageRemote?.(r, 15, wName, 0);
            o.fx?.sparks?.(c.p.clone(), null, 'bot', 6, 3.0);
          } else {
            c.spinDmgAccum.set(key, acc);
          }
        } else if (!hitSet.has(r)) {
          hitSet.add(r);
          o.damageRemote?.(r, passDmg, wName, 0);
          o.fx?.sparks?.(c.p.clone(), null, 'bot', 12, 4.2);
        }
      }

      for (const gen of o.generators || []) {
        if (gen.health <= 0 || gen.enemy !== (c.team === 'blue')) continue;
        const dx = gen.g.position.x - c.p.x, dz = gen.g.position.z - c.p.z;
        if (dx * dx + dz * dz <= (hitR + 0.75) * (hitR + 0.75) && !hitSet.has(gen)) {
          hitSet.add(gen);
          o.damageGen?.(gen, isSpin ? 15 : passDmg);
          o.fx?.batteryHit?.(c.p.clone());
        }
      }

      for (const bx of o.getSdBoxes?.() || []) {
        const dx = bx.x - c.p.x, dz = bx.z - c.p.z;
        const dy = Math.abs(0.95 - c.p.y);
        if (dx * dx + dz * dz > (hitR + 1.05) * (hitR + 1.05) || dy > (c.isUlt ? 1.85 : 1.45)) continue;
        if (isSpin) {
          const key = `sdb_${bx.id}`;
          const acc = (c.spinDmgAccum.get(key) || 0) + FORTUNE_ULT_SPIN_DPS * dt;
          if (acc >= 15) {
            c.spinDmgAccum.set(key, acc - 15);
            o.damageSdBox?.(bx, 15);
            o.sound?.('hitmark');
          } else {
            c.spinDmgAccum.set(key, acc);
          }
        } else if (!hitSet.has(bx)) {
          hitSet.add(bx);
          o.damageSdBox?.(bx, passDmg);
          o.sound?.('hitmark');
        }
      }
    }
  }

  function getOwnerPos(c) {
    if (c.ownerIsLocal) {
      if (!o.playerAlive?.()) return null;
      return new THREE.Vector3(o.camera.position.x, c.p.y, o.camera.position.z);
    }
    for (const r of o.remotes?.() || []) {
      if (r && r.id === c.ownerId && r.alive && r.g) {
        return new THREE.Vector3(r.g.position.x, c.p.y, r.g.position.z);
      }
    }
    return null;
  }

  function update(dt) {
    // 1. Q Bush X-Ray timer (3.0 s)
    if (bushSightTime > 0) {
      bushSightTime = o.playerAlive?.() ? Math.max(0, bushSightTime - dt) : 0;
      if (bushSightTime <= 0 && bushSightActive) {
        bushSightActive = false;
        o.setBushReveal?.(false);
      }
    } else if (bushSightActive) {
      bushSightActive = false;
      o.setBushReveal?.(false);
    }

    // 2. If local Fortune Teller died, cancel her active ULT cards immediately (primary cards stay!)
    if (!o.playerAlive?.()) {
      const myOid = o.myId?.() || 'local';
      cancelUltForOwner(myOid, true);
    }

    // 3. Update flying tarot cards (primary + ult!)
    const shimmerColA = new THREE.Color(0x9333ea);
    const shimmerColB = new THREE.Color(0xff1e8e);
    for (let i = cards.length - 1; i >= 0; i--) {
      const c = cards[i];
      c.shimmerAge = (c.shimmerAge || 0) + dt * 6.5;
      if (c.mesh.userData?.faceMat) {
        c.mesh.userData.faceMat.color.lerpColors(shimmerColA, shimmerColB, 0.5 + 0.5 * Math.sin(c.shimmerAge));
      }
      c.sparkCd = (c.sparkCd || 0) - dt;
      if (c.sparkCd <= 0) {
        c.sparkCd = c.isUlt ? 0.035 : 0.045;
        spawnCardSparkle(c.p, c.isUlt ? 1.5 : 0.9);
      }
      if (c.isUlt) {
        // Cancel remote ult cards if their owner died
        const ownerP = getOwnerPos(c);
        if (!ownerP) {
          disposeObj(c.mesh);
          cards.splice(i, 1);
          continue;
        }
      }

      if (c.phase === 'out') {
        const step = c.speed * dt;
        const nextP = c.p.clone().addScaledVector(c.dir, step);
        // Check wall/barrier collision
        let hitWall = null;
        let hitSdBox = null;
        if (o.solids?.length) {
          ray.set(c.p, c.dir);
          ray.far = step + (c.isUlt ? 0.55 : 0.25);
          const h = ray.intersectObjects(o.solids, false)[0];
          if (h) {
            hitWall = h.point.clone();
            if (h.object?.userData?.sdBox) hitSdBox = h.object.userData.sdBox;
          }
        }
        const barHit = o.blockedByBarrier?.(c.p, nextP, c.team);
        if (barHit && (!hitWall || barHit.distanceTo(c.p) < hitWall.distanceTo(c.p))) {
          hitWall = barHit.clone();
          hitSdBox = null;
        }
        if (c.ownerIsLocal) {
          o.damageBushesSeg?.(c.p, hitWall || nextP, c.isUlt ? 60 : 40);
          if (hitSdBox && !c.hitOut.has(hitSdBox)) {
            c.hitOut.add(hitSdBox);
            o.damageSdBox?.(hitSdBox, c.isUlt ? FORTUNE_ULT_PASS_DMG : FORTUNE_CARD_DMG);
            o.sound?.('hitmark');
          }
        }
        if (hitWall) {
          // Stop right before the barrier!
          c.p.copy(hitWall).addScaledVector(c.dir, -(c.isUlt ? 0.55 : 0.16));
          c.mesh.position.copy(c.p);
          hitEnemiesWithCard(c, dt);
          if (c.isUlt) {
            c.phase = 'spin';
            o.fx?.sparks?.(c.p.clone(), null, 'wall', 8, 3.2);
          } else {
            // Primary card impacts wall, emits pink/purple/white sparkles, bounces & flutters down to the floor!
            for (let sk = 0; sk < 5; sk++) spawnCardSparkle(c.p, 1.0);
            o.sound?.('hit', c.p, 0.32);
            spawnFallingCard(c, c.dir);
            cards.splice(i, 1);
            continue;
          }
        } else {
          c.p.copy(nextP);
          c.traveled += step;
          c.mesh.position.copy(c.p);
          c.mesh.rotation.y += dt * (c.isUlt ? 16 : 22);
          hitEnemiesWithCard(c, dt);
          if (c.traveled >= c.maxDist) {
            if (c.isUlt) {
              c.phase = 'spin';
            } else {
              disposeObj(c.mesh);
              cards.splice(i, 1);
              continue;
            }
          }
        }
      } else if (c.phase === 'spin') {
        c.spinLeft -= dt;
        // Spin rapidly around card's own center in its horizontal plane!
        c.mesh.rotation.y += dt * 26;
        c.mesh.position.set(c.p.x, c.p.y + Math.sin(c.spinLeft * 18) * 0.05, c.p.z);
        hitEnemiesWithCard(c, dt);
        if (c.spinLeft <= 0) {
          c.phase = 'return';
        }
      } else if (c.phase === 'return') {
        const ownerP = getOwnerPos(c);
        if (!ownerP) {
          disposeObj(c.mesh);
          cards.splice(i, 1);
          continue;
        }
        const toOwner = ownerP.clone().sub(c.p);
        toOwner.y = 0;
        const dist = toOwner.length();
        const step = FORTUNE_ULT_RETURN_SPEED * dt;
        if (dist <= Math.max(1.0, step)) {
          disposeObj(c.mesh);
          cards.splice(i, 1);
          continue;
        }
        c.dir.copy(toOwner).divideScalar(dist);
        c.p.addScaledVector(c.dir, step);
        c.mesh.position.copy(c.p);
        c.mesh.rotation.y += dt * 20;
        hitEnemiesWithCard(c, dt);
      }
    }

    // 3b. Animate wall-impact falling cards (flutter down to ground & fade cleanly!)
    for (let i = fallingCards.length - 1; i >= 0; i--) {
      const fc = fallingCards[i];
      fc.age += dt;
      if (!fc.landed) {
        fc.vy -= 14.0 * dt;
        fc.vx *= Math.max(0, 1 - dt * 3.5);
        fc.vz *= Math.max(0, 1 - dt * 3.5);
        fc.p.x += fc.vx * dt;
        fc.p.y += fc.vy * dt;
        fc.p.z += fc.vz * dt;
        fc.mesh.rotation.x += fc.rx * dt;
        fc.mesh.rotation.y += fc.ry * dt;
        fc.mesh.rotation.z += fc.rz * dt;
        if (fc.p.y <= 0.04) {
          fc.p.y = 0.04;
          fc.landed = true;
          fc.mesh.rotation.x = 0;
          fc.mesh.rotation.z = 0;
        }
        fc.mesh.position.copy(fc.p);
      }
      if (fc.age >= fc.dur) {
        disposeObj(fc.mesh);
        fallingCards.splice(i, 1);
      } else if (fc.age > fc.dur * 0.65) {
        const s = Math.max(0.01, 1 - (fc.age - fc.dur * 0.65) / (fc.dur * 0.35));
        fc.mesh.scale.setScalar(s);
      }
    }

    // 3c. Animate colorful pink/purple/white card sparkle trail particles
    for (let i = cardSparkles.length - 1; i >= 0; i--) {
      const sp = cardSparkles[i];
      sp.age += dt;
      if (sp.age >= sp.dur) {
        o.scene.remove(sp.mesh);
        sp.mat.dispose();
        cardSparkles.splice(i, 1);
        continue;
      }
      const u = sp.age / sp.dur;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.rotation.y += dt * 9;
      sp.mat.opacity = 0.92 * (1 - u);
      sp.mesh.scale.multiplyScalar(Math.max(0.5, 1 - dt * 1.6));
    }

    // 4. Update thrown purple vortex orbs (E)
    for (let i = vortexOrbs.length - 1; i >= 0; i--) {
      const orb = vortexOrbs[i];
      orb.age += dt;
      orb.v.y -= VORTEX_GRAV * dt;
      const stepVec = orb.v.clone().multiplyScalar(dt);
      const stepLen = stepVec.length();
      let landed = null;
      if (stepLen > 1e-5 && o.solids?.length) {
        ray.set(orb.p, stepVec.clone().divideScalar(stepLen));
        ray.far = stepLen + 0.2;
        const hit = ray.intersectObjects(o.solids, false)[0];
        if (hit) {
          const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize() : new THREE.Vector3(0, 1, 0);
          if (n.y > 0.5) landed = hit.point.clone();
          else {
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
        vortexOrbs.splice(i, 1);
        spawnVortexZone(landed, orb.team, orb.ownerIsLocal);
      } else {
        orb.p.add(stepVec);
        orb.mesh.position.copy(orb.p);
        orb.mesh.rotation.y += dt * 10;
        orb.mesh.rotation.x += dt * 8;
      }
    }

    // 5. Update active 9 m Black Hole vortex zones (spiral suction + 25 cm upward pop + slight outward push!)
    for (let i = vortexZones.length - 1; i >= 0; i--) {
      const z = vortexZones[i];
      z.time -= dt;
      z.pullLeft = Math.max(0, z.pullLeft - dt);
      const pullProgress = 1 - z.pullLeft / FORTUNE_E_PULL_DUR;
      z.innerRing.rotation.z += dt * 7.5;
      z.spiralGroup.rotation.y += dt * 5.2;
      const pulse = 1.0 + Math.sin(z.time * 18) * 0.08;
      z.core.scale.setScalar(pulse);
      for (const sm of z.suckMotes) {
        sm.r -= sm.speed * dt;
        sm.ang += dt * (4.2 + (1 - sm.r / FORTUNE_E_RADIUS) * 5.0);
        if (sm.r <= 0.45) sm.r = FORTUNE_E_RADIUS - 0.3;
        const frac = 1 - sm.r / FORTUNE_E_RADIUS;
        sm.mesh.position.set(Math.cos(sm.ang) * sm.r, 0.15 + frac * 0.65, Math.sin(sm.ang) * sm.r);
        sm.mesh.rotation.y += dt * 8;
        sm.mat.opacity = Math.min(1, z.time / 0.45) * (0.4 + 0.6 * frac);
      }
      if (z.pullLeft > 0) {
        const popLift = Math.sin(pullProgress * Math.PI) * 0.28; // 28 cm upward pop!
        for (const pb of z.pulledBots) {
          if (!pb.bot.alive) continue;
          const dx = pb.tx - pb.bot.g.position.x;
          const dz = pb.tz - pb.bot.g.position.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.15) {
            const move = Math.min(d, 22.0 * dt);
            const nx = pb.bot.g.position.x + (dx / d) * move;
            const nz = pb.bot.g.position.z + (dz / d) * move;
            if (!o.isBlockedPos?.(nx, nz, 0.45)) {
              pb.bot.g.position.x = nx;
              pb.bot.g.position.z = nz;
            }
          }
          pb.bot.g.position.y = pb.baseY + popLift;
        }
      } else {
        // Gentle outward nudge (0.85 m) & settle back to ground after suction burst!
        for (const pb of z.pulledBots) {
          if (!pb.bot.alive || pb.pushed) continue;
          pb.pushed = true;
          pb.bot.g.position.y = pb.baseY;
          const nx = pb.bot.g.position.x + pb.outX * 0.85;
          const nz = pb.bot.g.position.z + pb.outZ * 0.85;
          if (!o.isBlockedPos?.(nx, nz, 0.45)) {
            pb.bot.g.position.x = nx;
            pb.bot.g.position.z = nz;
          }
        }
      }
      const fade = Math.min(1, z.time / 0.45);
      z.outerMat.opacity = 0.86 * fade;
      z.swirlMat.opacity = 0.56 * fade;
      z.innerRingMat.opacity = 0.94 * fade;
      for (const sm of z.spiralMats) sm.opacity = 0.72 * fade;
      if (z.time <= 0) {
        disposeObj(z.group);
        vortexZones.splice(i, 1);
      }
    }
  }

  function receiveCards(m, fallbackTeam) {
    if (!m || !Array.isArray(m.o)) return;
    spawnCardBatch({ origin: m.o, yaw: Number(m.yaw) || 0, team: m.team || fallbackTeam || 'red', ownerIsLocal: false, isUlt: false, ownerId: m.oid || m.from });
  }
  function receiveUlt(m, fallbackTeam) {
    if (!m || !Array.isArray(m.o)) return;
    spawnCardBatch({ origin: m.o, yaw: Number(m.yaw) || 0, team: m.team || fallbackTeam || 'red', ownerIsLocal: false, isUlt: true, ownerId: m.oid || m.from });
  }
  function receiveUltCancel(m) {
    if (!m) return;
    cancelUltForOwner(m.oid || m.from, false);
  }
  function receiveVortex(m, fallbackTeam) {
    if (!m || !Array.isArray(m.p) || !Array.isArray(m.v)) return;
    spawnVortexOrbInternal({ id: m.id, team: m.team || fallbackTeam || 'red', p: m.p, v: m.v, ownerIsLocal: false });
  }

  function reset() {
    for (const c of cards) disposeObj(c.mesh);
    cards.length = 0;
    for (const fc of fallingCards) disposeObj(fc.mesh);
    fallingCards.length = 0;
    for (const sp of cardSparkles) { o.scene.remove(sp.mesh); sp.mat.dispose(); }
    cardSparkles.length = 0;
    for (const orb of vortexOrbs) disposeObj(orb.mesh);
    vortexOrbs.length = 0;
    for (const z of vortexZones) disposeObj(z.group);
    vortexZones.length = 0;
    bushSightTime = 0;
    if (bushSightActive) {
      bushSightActive = false;
      o.setBushReveal?.(false);
    }
  }

  return {
    fireCards,
    castBushSight,
    throwVortex,
    castCardStorm,
    cancelUltForOwner,
    receiveCards,
    receiveUlt,
    receiveUltCancel,
    receiveVortex,
    isBushSightActive: () => bushSightTime > 0,
    getBushSightRemaining: () => bushSightTime,
    update,
    reset,
    inspect: () => ({
      cards: cards.length,
      fallingCards: fallingCards.length,
      sparkles: cardSparkles.length,
      ultCards: cards.filter((c) => c.isUlt).length,
      vortexOrbs: vortexOrbs.length,
      vortexZones: vortexZones.length,
      bushSightTime,
    }),
  };
}
