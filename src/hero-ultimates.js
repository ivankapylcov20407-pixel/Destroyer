// Hero Ultimates module:
// 1. NEON (X, 8 pts): Fast bouncing cyan stun orb -> 2 vertical stun zones (R=4m, H=7m, 0.7s delay, Nova stun, ring/spark anim).
// 2. ECHO (X, 10 pts): Energy Bow viewmodel -> 3 shots in 7s, 1.8s shot anim, 85m x 2m laser cylinder piercing ALL walls for 100 dmg.
// 3. VOLT (X, 8 pts): Fireball held in hand -> thrown like grenade on LMB, opens upgraded Molotov (+20% radius, +10% dmg, Volt +100 HP/5s regen).
// 4. SOLDIER/REYN (X, 8 pts): HE Frag Grenade held in hand -> ballistic throw on LMB, 5m blast radius, 350 dmg at center -> 35 dmg at edge.
import * as THREE from 'three';

export const NEON_STUN_RADIUS = 4.8; // +20% radius (was 4.0 m)
export const NEON_STUN_HEIGHT = 7.0;
export const NEON_STUN_DELAY = 0.7;

export const ECHO_BOW_SHOTS = 3;
export const ECHO_BOW_DURATION = 7.0;
export const ECHO_BOW_ANIM_TIME = 1.8;
export const ECHO_BOW_FIRE_AT = 0.85;
export const ECHO_BEAM_LENGTH = 85.0; // Base-to-base map length
export const ECHO_BEAM_RADIUS = 2.0;  // 2 grid cells
export const ECHO_BEAM_DAMAGE = 100;

export const FRAG_RADIUS = 6.0; // +1 m (6 grid cells)
export const FRAG_CENTER_DAMAGE = 385; // +10% (was 350)
export const FRAG_EDGE_DAMAGE = 38.5;  // +10% (was 35)

export const NOVA_SMOKE_RADIUS = 6.0;    // Hollow purple smoke sphere (6 grid cells)
export const NOVA_SMOKE_DURATION = 18.0; // Reduced by 7 s (25 -> 18 s) for both player & Nova bots!
export const BASTION_ORB_DURATION = 5.0; // Bastion Berserk kill soul orb lifetime (5 seconds)
export const JET_MISSILE_HP = 100;       // Destructible homing missile health
export const JET_MISSILE_DAMAGE = 100;   // Damage per missile if not shot down (-20 HP nerf)
export const JET_MISSILE_SPEED = 11.5;   // Direct missile shootable homing speed (m/s)
export const JET_MISSILE_FLANK_SPEED = 14.5; // Faster flanking backstab missile speed (m/s)
export const JET_MISSILE_LIFETIME = 10.0;
export const JET_MISSILE_FLANK_LIFETIME = 7.8; // Shorter lifetime so flanker never circles endlessly!

export function buildNovaSmokeViewmodel() {
  const g = new THREE.Group();
  g.name = 'NovaSmokeOrb';
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xe9d5ff }),
  );
  const outer = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.78, depthWrite: false }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.014, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  ring.rotation.x = Math.PI / 2.6;
  g.add(core, outer, ring);
  g.userData = { core, outer, ring };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  return g;
}

export function fragDamageAt(dist) {
  if (dist > FRAG_RADIUS) return 0;
  const t = Math.max(0, Math.min(1, dist / FRAG_RADIUS));
  return FRAG_CENTER_DAMAGE + t * (FRAG_EDGE_DAMAGE - FRAG_CENTER_DAMAGE);
}

// Running forward (+1) boosts frag throw force by +15%; running backward (-1) reduces throw distance by ~15%!
export function fragThrowScale(forwardMove = 0) {
  if (forwardMove > 0.1) return 1.15;
  if (forwardMove < -0.1) return 0.89;
  return 1.0;
}

export function buildEchoBowViewmodel() {
  const g = new THREE.Group();
  g.name = 'EchoUltBow';
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a2634, metalness: 0.7, roughness: 0.3 });
  const olive = new THREE.MeshStandardMaterial({ color: 0x5c7a3e, metalness: 0.45, roughness: 0.38 });
  const lime = new THREE.MeshStandardMaterial({ color: 0xc8ff57, emissive: 0x9ef01a, emissiveIntensity: 1.2, roughness: 0.2 });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xf0ffd1 });

  // Vertical-tilted sci-fi recurve bow riser & twin limbs.
  const riser = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.055), olive);
  g.add(riser);
  for (const s of [-1, 1]) {
    const limb1 = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.038), dark);
    limb1.position.set(0, s * 0.20, 0.045);
    limb1.rotation.x = s * 0.32;
    const limb2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.20, 0.030), lime);
    limb2.position.set(0, s * 0.38, 0.095);
    limb2.rotation.x = s * 0.56;
    g.add(limb1, limb2);
  }
  // Sight ring on the riser.
  const sight = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 6, 18), lime);
  sight.position.set(-0.04, 0.04, -0.02);
  g.add(sight);

  // Energy bowstring (top & bottom halves meeting at draw nock).
  const strMat = new THREE.MeshBasicMaterial({ color: 0xd9ff80 });
  const strTop = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.48, 6), strMat);
  const strBot = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.48, 6), strMat);
  g.add(strTop, strBot);

  // Glowing energy arrow + charge ring that pulls back during the 1.8s shot animation.
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.62, 8), lime);
  shaft.rotation.x = Math.PI / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 8), coreMat);
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = -0.34;
  const chargeRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 6, 20), coreMat);
  chargeRing.position.z = -0.22;
  arrow.add(shaft, tip, chargeRing);
  arrow.position.set(0, 0.01, -0.05);
  g.add(arrow);

  g.userData = { arrow, chargeRing, strTop, strBot, lime };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  return g;
}

export function buildFireballViewmodel() {
  const g = new THREE.Group();
  g.name = 'VoltUltFireball';
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3a1 }));
  const outer = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.016, 6, 22),
    new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  aura.rotation.x = Math.PI / 3;
  g.add(core, outer, aura);
  g.userData = { core, outer, aura };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  return g;
}

export function buildFragViewmodel() {
  const g = new THREE.Group();
  g.name = 'ReynUltFrag';
  const olive = new THREE.MeshStandardMaterial({ color: 0x354d38, roughness: 0.55, metalness: 0.3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa7b4, metalness: 0.78, roughness: 0.28 });
  const red = new THREE.MeshBasicMaterial({ color: 0xff3b4e });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), olive);
  body.scale.set(1, 1.18, 1);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.011, 6, 18), red);
  band.rotation.x = Math.PI / 2;
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.055, 10), steel);
  fuse.position.y = 0.095;
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.026), steel);
  lever.position.set(0.048, 0.04, 0);
  lever.rotation.z = -0.22;
  const pin = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 6, 14), steel);
  pin.position.set(-0.04, 0.10, 0);
  g.add(body, band, fuse, lever, pin);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  return g;
}

export function createHeroUltimates(o) {
  const neonOrbs = [];
  const stunZones = [];
  const echoBeams = [];
  const fireballs = [];
  const fragGrenades = [];
  const novaSmokeOrbs = [];
  const novaSmokes = [];
  const bastionOrbs = [];
  let bastionHealTether = null;
  const jetMissiles = [];
  const missileTrails = [];
  const explosions = [];
  let missileSeq = 1;
  const ray = new THREE.Raycaster();

  // Echo bow runtime state.
  const echoBow = { active: false, time: 0, shotsLeft: 0, animT: 0, animActive: false, firedThisAnim: false };

  function spawnNeonStunZone(center, team, ownerIsLocal) {
    const baseY = o.groundAt ? o.groundAt(center.x, center.z, center.y) : Math.max(0, center.y);
    const group = new THREE.Group();
    group.position.set(center.x, baseY, center.z);

    // NO solid cylinder! Crisp animated electric ground rings & spark pillars showing the 4m x 7m stun area.
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x24f0ff,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(NEON_STUN_RADIUS - 0.22, NEON_STUN_RADIUS, 48), ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.07;

    const chargeMat = new THREE.MeshBasicMaterial({
      color: 0x7ef9ff,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.45, 36), chargeMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.08;

    const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(NEON_STUN_RADIUS * 0.92, 0.055, 6, 40), chargeMat);
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.position.y = 0.25;

    // 8 subtle vertical electric arcs rising inside the perimeter during discharge.
    const bolts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.6, 0.05), chargeMat);
      bMesh.position.set(Math.cos(a) * (NEON_STUN_RADIUS * 0.78), 0.9, Math.sin(a) * (NEON_STUN_RADIUS * 0.78));
      group.add(bMesh);
      bolts.push(bMesh);
    }

    group.add(outerRing, innerRing, pulseRing);
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    o.sound?.('neonStunOrb', new THREE.Vector3(center.x, baseY + 1, center.z), 0.78);
    stunZones.push({
      x: center.x,
      baseY,
      z: center.z,
      team,
      ownerIsLocal,
      elapsed: 0,
      triggered: false,
      group,
      ringMat,
      chargeMat,
      innerRing,
      pulseRing,
      bolts,
    });
  }

  function spawnNeonOrb(posArr, dirArr, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...dirArr).normalize().multiplyScalar(42);
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: 0xe6ffff }));
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0x20e5f2, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    core.raycast = halo.raycast = () => {};
    g.add(core, halo);
    g.position.copy(p);
    o.scene.add(g);
    neonOrbs.push({ p, v, team, ownerIsLocal, hits: 0, age: 0, mesh: g });
    o.sound?.('neonStunOrb', p, 0.9);
  }

  function castNeonUlt() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.65);
    spawnNeonOrb(start.toArray(), dir.toArray(), o.myTeam(), true);
    if (o.isMp()) o.send({ t: 'neonUlt', p: start.toArray(), d: dir.toArray() });
    return true;
  }

  // ── ECHO LASER BOW ──
  function startEchoBow() {
    echoBow.active = true;
    echoBow.time = ECHO_BOW_DURATION;
    echoBow.shotsLeft = ECHO_BOW_SHOTS;
    echoBow.animActive = false;
    echoBow.animT = 0;
    echoBow.firedThisAnim = false;
    return true;
  }

  function triggerEchoBowShot() {
    if (!echoBow.active || echoBow.shotsLeft <= 0 || echoBow.animActive) return false;
    echoBow.animActive = true;
    echoBow.animT = 0;
    echoBow.firedThisAnim = false;
    o.sound?.('echoBowDraw', o.camera.position, 0.88);
    return true;
  }

  function spawnEchoBeamVisual(origin, dir) {
    const end = origin.clone().addScaledVector(dir, ECHO_BEAM_LENGTH);
    const mid = origin.clone().add(end).multiplyScalar(0.5);
    const group = new THREE.Group();

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xa3ff4d,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerCyl = new THREE.Mesh(new THREE.CylinderGeometry(ECHO_BEAM_RADIUS, ECHO_BEAM_RADIUS, ECHO_BEAM_LENGTH, 20, 1, true), outerMat);
    outerCyl.position.copy(mid);
    outerCyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xf4ffd4,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, ECHO_BEAM_LENGTH, 12), coreMat);
    coreCyl.position.copy(mid);
    coreCyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    // Energy shock rings spaced along the piercing beam.
    for (let d = 4; d <= ECHO_BEAM_LENGTH; d += 8) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(ECHO_BEAM_RADIUS * 0.92, 0.08, 6, 22), outerMat);
      r.position.copy(origin).addScaledVector(dir, d);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      group.add(r);
    }

    group.add(outerCyl, coreCyl);
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    echoBeams.push({ group, outerMat, coreMat, life: 0.95, maxLife: 0.95 });
    o.sound?.('echoBowFire', origin, 1.0);
  }

  function releaseEchoBeam() {
    o.camera.updateMatrixWorld(true);
    const origin = o.camera.position.clone();
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const team = o.myTeam();
    spawnEchoBeamVisual(origin, dir);
    if (o.isMp()) o.send({ t: 'echoBeam', o: origin.toArray(), d: dir.toArray() });

    const end = origin.clone().addScaledVector(dir, ECHO_BEAM_LENGTH);
    const seg = new THREE.Line3(origin, end);
    const cl = new THREE.Vector3();
    let hitAny = false, killedAny = false;

    // 100 damage THROUGH ALL WALLS to every enemy inside the 85m x 2m cylinder + 1-tick Echo X-ray reveal!
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
      seg.closestPointToPoint(bp, true, cl);
      if (cl.distanceTo(bp) <= ECHO_BEAM_RADIUS + 0.42) {
        hitAny = true;
        const killed = o.damageBot(b, ECHO_BEAM_DAMAGE, false, dir, origin, { weaponName: 'ЛУК ЭХО', wall: true });
        if (killed) killedAny = true;
        else o.revealTarget?.(b, b.g);
        o.fx?.sparks?.(bp, null, 'bot', 14, 4.5);
      }
    }
    const rem = o.remote();
    if (o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== team) {
      const rp = rem.eye.clone().add(new THREE.Vector3(0, -0.5, 0));
      seg.closestPointToPoint(rp, true, cl);
      if (cl.distanceTo(rp) <= ECHO_BEAM_RADIUS + 0.45) {
        hitAny = true;
        o.damageRemote(ECHO_BEAM_DAMAGE, 'ЛУК ЭХО');
        o.revealTarget?.(rem, rem.g);
        o.fx?.sparks?.(rp, null, 'bot', 14, 4.5);
      }
    }
    o.damageMinionsInBeam?.(origin, end, ECHO_BEAM_RADIUS + 0.4, ECHO_BEAM_DAMAGE, team);
    for (const g of o.generators) {
      if (g.health <= 0 || g.enemy !== (team === 'blue')) continue;
      const gp = g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
      seg.closestPointToPoint(gp, true, cl);
      if (cl.distanceTo(gp) <= ECHO_BEAM_RADIUS + 0.6) {
        o.damageGen(g, ECHO_BEAM_DAMAGE);
        o.fx?.batteryHit?.(gp);
        hitAny = true;
      }
    }
    if (hitAny) o.sound?.(killedAny ? 'kill' : 'hitmark');
  }

  // ── VOLT FIREBALL MOLOTOV (GRENADE THROW) ──
  function spawnVoltFireball(posArr, velArr, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const g = buildFireballViewmodel();
    g.scale.setScalar(1.35);
    g.position.copy(p);
    o.scene.add(g);
    fireballs.push({ p, v, team, ownerIsLocal, age: 0, mesh: g });
    o.sound?.('fireIgnite', p, 0.95);
  }

  function throwVoltFireball() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    const vel = dir.multiplyScalar(23).add(new THREE.Vector3(0, 4.8, 0));
    spawnVoltFireball(start.toArray(), vel.toArray(), o.myTeam(), true);
    if (o.isMp()) o.send({ t: 'voltFireball', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  // ── NOVA HOLLOW PURPLE SMOKE SPHERE (Q, 6 m radius, 25 s, hollow inside, 100% opaque both sides, multiple allowed!) ──
  function spawnNovaSmokeSphere(center, team) {
    // Allow multiple simultaneous Nova smoke spheres — never delete previous spheres!
    const c = center.clone();
    c.y = Math.max(c.y, 0.5);
    const group = new THREE.Group();
    group.position.copy(c);

    // 100% SOLID OPAQUE outer shell (blocks all outside vision completely — nothing visible through it).
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x5b21b6,
      transparent: false,
      opacity: 1.0,
      side: THREE.FrontSide,
      depthWrite: true,
      depthTest: true,
      fog: false,
    });
    const outer = new THREE.Mesh(new THREE.SphereGeometry(NOVA_SMOKE_RADIUS, 32, 22), outerMat);
    outer.renderOrder = 2;

    // 100% SOLID OPAQUE inner shell (looking out from inside sees ONLY the purple dome wall, while interior stays completely hollow!).
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x4c1d95,
      transparent: false,
      opacity: 1.0,
      side: THREE.BackSide,
      depthWrite: true,
      depthTest: true,
      fog: false,
    });
    const inner = new THREE.Mesh(new THREE.SphereGeometry(NOVA_SMOKE_RADIUS * 0.992, 32, 22), innerMat);
    inner.renderOrder = 2;

    // Glowing lavender boundary ring at floor height so players clearly see the 6 m dome perimeter inside.
    const floorY = (o.groundAt ? o.groundAt(c.x, c.z, c.y) : 0) - c.y + 0.08;
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorRing = new THREE.Mesh(new THREE.RingGeometry(NOVA_SMOKE_RADIUS - 0.16, NOVA_SMOKE_RADIUS, 48), ringMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = floorY;

    group.add(outer, inner, floorRing);
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    o.sound?.('smokePuff', c, 0.95);
    o.fx?.flash?.(c, 0xa855f7, 2.2, 0.3);
    novaSmokes.push({ center: c, radius: NOVA_SMOKE_RADIUS, team, time: NOVA_SMOKE_DURATION, group, outerMat, innerMat, ringMat });
  }

  function spawnNovaSmokeOrb(posArr, velArr, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const g = buildNovaSmokeViewmodel();
    g.scale.setScalar(1.3);
    g.position.copy(p);
    o.scene.add(g);
    novaSmokeOrbs.push({ p, v, team, ownerIsLocal, age: 0, mesh: g });
    o.sound?.('luxOrbThrow', p, 0.8);
  }

  function throwNovaSmoke() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    const vel = dir.multiplyScalar(24).add(new THREE.Vector3(0, 4.2, 0));
    spawnNovaSmokeOrb(start.toArray(), vel.toArray(), o.myTeam(), true);
    if (o.isMp()) o.send({ t: 'novaSmoke', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  // Ballistic throw helper for AI Nova bot to zone the gem spawner or drop defensive smokes!
  function throwNovaSmokeAt(fromArr, targetArr, team) {
    const start = new THREE.Vector3(...fromArr);
    const target = new THREE.Vector3(...targetArr);
    const dist = Math.hypot(target.x - start.x, target.z - start.z);
    const T = THREE.MathUtils.clamp(0.32 + dist / 24, 0.32, 1.15);
    const g = 18;
    const vx = (target.x - start.x) / T;
    const vz = (target.z - start.z) / T;
    const vy = (Math.max(0.2, target.y) - start.y + 0.5 * g * T * T) / T;
    spawnNovaSmokeOrb(start.toArray(), [vx, vy, vz], team, false);
    return true;
  }

  function getNovaSmokes(team = null) {
    return novaSmokes
      .filter((s) => !team || s.team === team)
      .map((s) => ({
        center: { x: s.center.x, y: s.center.y, z: s.center.z },
        radius: s.radius,
        time: s.time,
        team: s.team,
      }));
  }

  function isInNovaSmoke(pos, team) {
    if (!pos) return false;
    for (const s of novaSmokes) {
      if (team && s.team !== team) continue;
      if (pos.distanceToSquared(s.center) <= s.radius * s.radius) return true;
    }
    return false;
  }

  function isInEnemyNovaSmoke(pos, team) {
    if (!pos) return false;
    for (const s of novaSmokes) {
      if (s.team === team) continue;
      if (pos.distanceToSquared(s.center) <= s.radius * s.radius) return true;
    }
    return false;
  }

  function novaSmokeTime(pos, team) {
    // Prefer the remaining time of the sphere Nova is currently standing inside; otherwise latest active own sphere.
    let insideT = 0, maxT = 0;
    for (const s of novaSmokes) {
      if (team && s.team !== team) continue;
      if (s.time > maxT) maxT = s.time;
      if (pos && pos.distanceToSquared(s.center) <= s.radius * s.radius && s.time > insideT) insideT = s.time;
    }
    return insideT > 0 ? insideT : maxT;
  }

  // ── KILL SOUL ORBS (Bastion Berserk: orange orb for E invis; Pulse passive: small green orb for C heal) ──
  function spawnBastionOrb(pos, variant = 'bastion') {
    const isPulse = variant === 'pulse';
    const p = pos.clone();
    p.y = Math.max(0.85, p.y + (isPulse ? 0.95 : 1.05));
    const group = new THREE.Group();
    group.position.copy(p);
    const coreMat = new THREE.MeshBasicMaterial({ color: isPulse ? 0xd8ffea : 0xfff3c4, depthTest: false });
    const shellMat = new THREE.MeshBasicMaterial({
      color: isPulse ? 0x22ff88 : 0xff6b2b,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: isPulse ? 0x7bffb5 : 0xffd15c,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sc = isPulse ? 0.68 : 1.0;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16 * sc, 14, 10), coreMat);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.29 * sc, 16, 12), shellMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36 * sc, 0.025 * sc, 6, 24), ringMat);
    core.renderOrder = 3000;
    shell.renderOrder = 2999;
    ring.renderOrder = 2999;
    group.add(core, shell, ring);
    group.traverse((m) => (m.raycast = () => {}));
    o.scene.add(group);
    bastionOrbs.push({ pos: p, baseY: p.y, time: BASTION_ORB_DURATION, age: 0, tethered: false, variant, group, coreMat, shellMat, ringMat, ring });
  }

  function hasBastionOrb() {
    let maxT = 0;
    for (const b of bastionOrbs) if (!b.tethered && b.time > maxT) maxT = b.time;
    return maxT;
  }

  function consumeBastionOrb(refPos) {
    let bestIdx = -1, bestD = Infinity;
    for (let i = 0; i < bastionOrbs.length; i++) {
      if (bastionOrbs[i].tethered) continue;
      const d = refPos ? bastionOrbs[i].pos.distanceToSquared(refPos) : 0;
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx < 0) return false;
    const orb = bastionOrbs.splice(bestIdx, 1)[0];
    o.fx?.sparks?.(orb.pos, null, 'heal', 18, 4.8);
    o.scene.remove(orb.group);
    orb.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    return true;
  }

  function cancelBastionHealTether(reason = null) {
    if (!bastionHealTether) return;
    const t = bastionHealTether;
    bastionHealTether = null;
    o.scene.remove(t.beamGroup);
    t.beamGroup.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    const idx = bastionOrbs.indexOf(t.orb);
    if (idx >= 0) {
      o.scene.remove(t.orb.group);
      t.orb.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
      bastionOrbs.splice(idx, 1);
    }
    if (reason) o.onBastionHealStop?.(reason);
  }

  function startBastionHealTether(refPos) {
    if (bastionHealTether) return false;
    if (o.isFullHp?.()) return 'full';
    let bestOrb = null, bestD = Infinity;
    for (const orb of bastionOrbs) {
      if (orb.tethered) continue;
      if (o.losBlocked?.(refPos || o.camera.position, orb.pos)) continue;
      const d = refPos ? orb.pos.distanceToSquared(refPos) : 0;
      if (d < bestD) { bestD = d; bestOrb = orb; }
    }
    if (!bestOrb) return false;
    bestOrb.tethered = true;
    bestOrb.time = Math.max(bestOrb.time, 3.2);
    bestOrb.shellMat.color.setHex(0x4dff9e);
    bestOrb.ringMat.color.setHex(0x9effc8);

    // Animated golden-emerald healing tether beam + flowing energy droplets connecting orb -> Bastion!
    const beamGroup = new THREE.Group();
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x4dff9e,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xeafff2,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 1, 10, 1, true), outerMat);
    const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 1, 8), coreMat);
    beamGroup.add(beamOuter, beamCore);
    const pulses = [];
    for (let i = 0; i < 6; i++) {
      const pm = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe484 : 0x6dffb3, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      beamGroup.add(pm);
      pulses.push({ mesh: pm, u: i / 6 });
    }
    beamGroup.traverse((c) => { c.raycast = () => {}; c.frustumCulled = false; });
    o.scene.add(beamGroup);
    bastionHealTether = { orb: bestOrb, time: 3.0, age: 0, beamGroup, beamOuter, beamCore, outerMat, pulses };
    return true;
  }

  // ── FLAIR / JET TWIN HOMING MISSILES (X, 8 pts: 2 missiles, 100 HP each, 120 dmg, optimal + backstab flank paths) ──
  function buildJetMissileMesh(mode) {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xdce4ee, metalness: 0.72, roughness: 0.28 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x202733, metalness: 0.65, roughness: 0.35 });
    const accentCol = mode === 'direct' ? 0xffb800 : 0xff4d24;
    const accentMat = new THREE.MeshStandardMaterial({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.65, roughness: 0.28 });
    // Fuselage aligned along +Z (nosecone at +Z, thruster at -Z).
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.86, 12), hullMat);
    body.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.30, 12), accentMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.58;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.16, 12), accentMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.z = 0.14;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.14, 10), darkMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.z = -0.48;
    bodyGroup.add(body, nose, stripe, nozzle);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.26, 0.22), darkMat);
      fin.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, -0.32);
      fin.rotation.z = a;
      bodyGroup.add(fin);
    }
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff9a2e,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.62, 10), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.z = -0.82;
    const flameCore = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.36, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff6bf, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    flameCore.rotation.x = -Math.PI / 2;
    flameCore.position.z = -0.70;
    bodyGroup.add(flame, flameCore);
    // Generous shootable invisible hitbox sphere so enemies can reliably shoot the 100 HP missile down!
    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    root.add(hitbox);
    // Floating HP bar above the missile.
    const hpGroup = new THREE.Group();
    hpGroup.position.y = 0.56;
    const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.085), new THREE.MeshBasicMaterial({ color: 0x151a22, side: THREE.DoubleSide }));
    const hpFg = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.055), new THREE.MeshBasicMaterial({ color: accentCol, side: THREE.DoubleSide }));
    hpFg.position.z = 0.004;
    hpBg.raycast = hpFg.raycast = () => {};
    hpGroup.add(hpBg, hpFg);
    root.add(hpGroup);
    return { root, bodyGroup, flame, flameMat, hitbox, hpGroup, hpFg };
  }

  function pickMissileTarget(pos, team) {
    // Priority 1: living enemy human player (remote in MP if local cast, or local player if remote enemy cast).
    if (team !== o.myTeam() && o.playerAlive()) {
      const yaw = o.camera.rotation.y;
      return {
        kind: 'local',
        pos: o.camera.position.clone().add(new THREE.Vector3(0, -0.35, 0)),
        // Camera looks along (-sin yaw, 0, -cos yaw), so behind player's back is (+sin yaw, 0, +cos yaw).
        backDir: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize(),
      };
    }
    const rem = o.remote();
    if (o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== team) {
      const ry = rem.g.rotation.y;
      return {
        kind: 'remote',
        ref: rem,
        pos: rem.eye.clone().add(new THREE.Vector3(0, -0.4, 0)),
        // Remote avatar faces +Z in local space, so its back is (-sin ry, 0, -cos ry).
        backDir: new THREE.Vector3(-Math.sin(ry), 0, -Math.cos(ry)).normalize(),
      };
    }
    // Priority 2: nearest living enemy bot!
    let best = null, bestD = Infinity;
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.15, 0));
      const d = bp.distanceToSquared(pos);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best) {
      const ry = best.g.rotation.y;
      return {
        kind: 'bot',
        ref: best,
        pos: best.g.position.clone().add(new THREE.Vector3(0, 1.15, 0)),
        backDir: new THREE.Vector3(-Math.sin(ry), 0, -Math.cos(ry)).normalize(),
      };
    }
    return null;
  }

  function removeJetMissile(i) {
    const m = jetMissiles[i];
    o.scene.remove(m.mesh.root);
    m.mesh.root.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    jetMissiles.splice(i, 1);
  }

  function spawnJetMissile(id, posArr, dirArr, mode, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const dir = new THREE.Vector3(...dirArr).normalize();
    const mesh = buildJetMissileMesh(mode);
    mesh.root.position.copy(p);
    const m = {
      id,
      p,
      v: dir.clone().multiplyScalar(JET_MISSILE_SPEED),
      dir,
      mode, // 'direct' (optimal, slight right) | 'flank' (wider curve to hit enemy's back, slight left)
      team,
      ownerIsLocal,
      hp: JET_MISSILE_HP,
      maxHp: JET_MISSILE_HP,
      age: 0,
      flankStage: 0,
      repathT: 0,
      path: [],
      trailT: 0,
      soundT: mode === 'direct' ? 0.14 : 0.28,
      mesh,
    };
    mesh.root.traverse((c) => {
      if (c.isMesh && c !== mesh.hpGroup.children[0] && c !== mesh.hpGroup.children[1]) {
        c.userData.jetMissile = m;
      }
    });
    o.scene.add(mesh.root);
    jetMissiles.push(m);
    return m;
  }

  function hasVisualContactWithEnemy(eye, fwd, team) {
    const checkPoint = (pt) => {
      if (!pt) return false;
      const dVec = pt.clone().sub(eye);
      const dist = dVec.length();
      if (dist > 150) return false;
      // Generous wide-screen FOV check so enemies visible anywhere in the camera view (including below from high ground!) count!
      if (dist > 0.4 && dVec.dot(fwd) / dist < 0.05) return false;
      if (o.losBlocked?.(eye, pt)) return false;
      return true;
    };
    // Probe 9 points spanning head crown, face, shoulders, torso, hips, knees, and feet so seeing ANY piece of an enemy counts!
    const checkBodyBox = (basePos) => {
      if (!basePos) return false;
      const offsets = [
        [0, 1.88, 0],     // top of head / helmet (visible from high ground!)
        [0, 1.62, 0],     // head center
        [0.34, 1.42, 0],  // right shoulder
        [-0.34, 1.42, 0], // left shoulder
        [0, 1.10, 0],     // chest center
        [0, 1.10, 0.34],  // front/back torso edges
        [0, 1.10, -0.34],
        [0, 0.58, 0],     // legs / knees
        [0, 0.22, 0],     // feet
      ];
      for (const [ox, oy, oz] of offsets) {
        if (checkPoint(new THREE.Vector3(basePos.x + ox, basePos.y + oy, basePos.z + oz))) return true;
      }
      return false;
    };
    const rem = o.remote();
    if (o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== team) {
      const remBase = rem.eye.clone().add(new THREE.Vector3(0, -1.7, 0));
      if (checkBodyBox(remBase)) return true;
    }
    for (const b of o.bots) {
      if (!b.alive || b.team === team) continue;
      if (checkBodyBox(b.g.position)) return true;
    }
    for (const pt of o.enemyMinionPoints?.(team) || []) {
      if (checkPoint(pt)) return true;
    }
    return false;
  }

  function castJetUlt() {
    o.camera.updateMatrixWorld(true);
    const eye = o.camera.position.clone();
    const fwd = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const team = o.myTeam();
    // Flare's X Rocket Salvo can ONLY be activated with clear visual contact on an enemy!
    if (!hasVisualContactWithEnemy(eye, fwd, team)) return false;
    const right = new THREE.Vector3().setFromMatrixColumn(o.camera.matrixWorld, 0).normalize();
    const base = eye.clone().addScaledVector(fwd, 0.45).add(new THREE.Vector3(0, 0.25, 0));
    // Parallel twin jetpack launch: right missile takes optimal path, left missile flanks wider to strike enemy's back!
    const pRight = base.clone().addScaledVector(right, 0.58);
    const pLeft = base.clone().addScaledVector(right, -0.58);
    const dRight = fwd.clone().addScaledVector(right, 0.08).add(new THREE.Vector3(0, 0.18, 0)).normalize();
    const dLeft = fwd.clone().addScaledVector(right, -0.22).add(new THREE.Vector3(0, 0.22, 0)).normalize();
    const idA = `jm_${Date.now()}_${missileSeq++}`;
    const idB = `jm_${Date.now()}_${missileSeq++}`;
    spawnJetMissile(idA, pRight.toArray(), dRight.toArray(), 'direct', team, true);
    spawnJetMissile(idB, pLeft.toArray(), dLeft.toArray(), 'flank', team, true);
    o.sound?.('missileLaunch', base, 0.75);
    o.fx?.sparks?.(pRight, dRight, 'wall', 10, 3.5);
    o.fx?.sparks?.(pLeft, dLeft, 'wall', 10, 3.5);
    if (o.isMp()) {
      o.send({
        t: 'jetUlt',
        items: [
          { id: idA, p: pRight.toArray(), d: dRight.toArray(), mode: 'direct' },
          { id: idB, p: pLeft.toArray(), d: dLeft.toArray(), mode: 'flank' },
        ],
      });
    }
    return true;
  }

  function receiveJetUlt(items, team) {
    if (!Array.isArray(items)) return;
    for (const it of items.slice(0, 2)) {
      if (!Array.isArray(it.p) || !Array.isArray(it.d)) continue;
      spawnJetMissile(String(it.id || `jm_r_${missileSeq++}`), it.p, it.d, it.mode === 'flank' ? 'flank' : 'direct', team, false);
    }
    if (items[0]?.p) o.sound?.('missileLaunch', new THREE.Vector3(...items[0].p), 0.7125);
  }

  function damageJetMissile(m, dmg, fromNetwork = false) {
    const idx = jetMissiles.indexOf(m);
    if (idx < 0 || !Number.isFinite(dmg) || dmg <= 0) return false;
    m.hp -= dmg;
    const ratio = Math.max(0, m.hp / m.maxHp);
    m.mesh.hpFg.scale.x = ratio;
    m.mesh.hpFg.position.x = -(1 - ratio) * 0.36;
    o.fx?.sparks?.(m.p, null, 'wall', 8, 3.8);
    if (!fromNetwork && o.isMp()) o.send({ t: 'jetMissileHit', id: m.id, n: dmg });
    if (m.hp <= 0) {
      // Shot down & destroyed harmlessly!
      o.fx?.explode?.(m.p);
      o.fx?.flash?.(m.p, 0xff9a2e, 2.2, 0.25);
      o.sound?.('boom', m.p, 0.6);
      removeJetMissile(idx);
    }
    return true;
  }

  function receiveJetMissileHit(id, dmg) {
    const m = jetMissiles.find((x) => x.id === id);
    if (m) damageJetMissile(m, dmg, true);
  }

  function jetMissileMeshes(myTeam) {
    return jetMissiles.filter((m) => m.team !== myTeam).map((m) => m.mesh.root);
  }

  function obscureNovaSmoke(from, to) {
    for (const s of novaSmokes) {
      const r2 = s.radius * s.radius;
      const fromIn = from.distanceToSquared(s.center) < r2;
      const toIn = to.distanceToSquared(s.center) < r2;
      // Hollow interior: if both observer and target are inside the same dome, they see each other clearly!
      if (fromIn && toIn) continue;
      if (fromIn !== toIn) return true;
      const delta = to.clone().sub(from), len2 = delta.lengthSq();
      const t = len2 ? THREE.MathUtils.clamp(s.center.clone().sub(from).dot(delta) / len2, 0, 1) : 0;
      if (from.clone().addScaledVector(delta, t).distanceToSquared(s.center) < r2) return true;
    }
    return false;
  }

  // ── REYN / SOLDIER HE FRAG GRENADE ──
  function spawnFragGrenade(posArr, velArr, team, ownerIsLocal) {
    const p = new THREE.Vector3(...posArr);
    const v = new THREE.Vector3(...velArr);
    const g = buildFragViewmodel();
    g.scale.setScalar(1.45);
    g.position.copy(p);
    o.scene.add(g);
    fragGrenades.push({ p, v, team, ownerIsLocal, fuse: 1.55, mesh: g });
    o.sound?.('fragPin', p, 0.85);
  }

  function throwFragGrenade(forwardMove = 0) {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    const start = o.camera.position.clone().addScaledVector(dir, 0.55);
    // Base throw (+15% from legacy: 25.3 / 5.98), then scaled by movement (+15% forward run, -15% distance backward run)!
    const moveMul = fragThrowScale(forwardMove);
    const vel = dir.multiplyScalar(25.3 * moveMul).add(new THREE.Vector3(0, 5.98 * moveMul, 0));
    spawnFragGrenade(start.toArray(), vel.toArray(), o.myTeam(), true);
    if (o.isMp()) o.send({ t: 'reynFrag', p: start.toArray(), v: vel.toArray() });
    return true;
  }

  function detonateFrag(fg) {
    const c = fg.p.clone();
    o.fx?.explode?.(c);
    o.fx?.flash?.(c, 0xff7b24, 3.2, 0.35);
    o.sound?.('boom', c, 1.0);

    // Expanding blast sphere visual.
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff8a2b,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(FRAG_RADIUS, 22, 16), mat);
    sphere.position.copy(c);
    sphere.scale.setScalar(0.15);
    sphere.raycast = () => {};
    o.scene.add(sphere);
    explosions.push({ mesh: sphere, mat, life: 0.42, maxLife: 0.42 });
    o.onBushBlast?.(c, FRAG_RADIUS, 160);

    // Linear sphere falloff: 350 at center -> 35 at 5 m edge.
    const isHost = !o.isMp() || !o.isGuest();
    if (fg.ownerIsLocal) {
      let hitAny = false, killedAny = false;
      for (const b of o.bots) {
        if (!b.alive || b.team === fg.team) continue;
        const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
        const d = bp.distanceTo(c);
        const dmg = fragDamageAt(d);
        if (dmg > 0) {
          hitAny = true;
          const dir = bp.clone().sub(c).normalize();
          if (o.damageBot(b, dmg, false, dir, c, { weaponName: 'ГРАНАТА' })) killedAny = true;
        }
      }
      const rem = o.remote();
      if (o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== fg.team) {
        const d = rem.eye.clone().add(new THREE.Vector3(0, -0.5, 0)).distanceTo(c);
        const dmg = fragDamageAt(d);
        if (dmg > 0) {
          hitAny = true;
          o.damageRemote(dmg, 'ГРАНАТА');
        }
      }
      o.damageMinionsInSphere?.(c, FRAG_RADIUS, fragDamageAt, fg.team);
      for (const g of o.generators) {
        if (g.health <= 0 || g.enemy !== (fg.team === 'blue')) continue;
        const d = g.g.position.clone().add(new THREE.Vector3(0, 0.9, 0)).distanceTo(c);
        const dmg = fragDamageAt(d);
        if (dmg > 0) {
          o.damageGen(g, dmg);
          hitAny = true;
        }
      }
      if (hitAny) o.sound?.(killedAny ? 'kill' : 'hitmark');
    } else if (fg.team !== o.myTeam() && o.playerAlive() && !isHost) {
      // Guest receives damage via MP dmg message from host/caster; local non-owner fallback handled safely.
    }
  }

  function update(dt) {
    // 1. Update Neon bouncing stun orbs (2 hits -> 2 stun cylinders).
    for (let i = neonOrbs.length - 1; i >= 0; i--) {
      const orb = neonOrbs[i];
      orb.age += dt;
      if (orb.age > 3.2) {
        o.scene.remove(orb.mesh);
        orb.mesh.traverse((m) => { if (m.isMesh) { m.geometry?.dispose?.(); m.material?.dispose?.(); } });
        neonOrbs.splice(i, 1);
        continue;
      }
      const step = orb.v.clone().multiplyScalar(dt);
      const stepLen = step.length();
      const dir = step.clone().normalize();
      let hitPt = null, hitNormal = dir.clone().negate();

      // Check enemy hit.
      for (const b of o.bots) {
        if (!b.alive || b.team === orb.team) continue;
        const bp = b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0));
        const cl = new THREE.Vector3();
        new THREE.Line3(orb.p, orb.p.clone().add(step)).closestPointToPoint(bp, true, cl);
        if (cl.distanceTo(bp) <= 0.65) { hitPt = cl; break; }
      }
      const rem = o.remote();
      if (!hitPt && o.isMp() && rem?.alive && !rem.invulnerable && rem.team !== orb.team) {
        const rp = rem.eye.clone().add(new THREE.Vector3(0, -0.5, 0));
        const cl = new THREE.Vector3();
        new THREE.Line3(orb.p, orb.p.clone().add(step)).closestPointToPoint(rp, true, cl);
        if (cl.distanceTo(rp) <= 0.65) hitPt = cl;
      }
      if (!hitPt && o.solids.length) {
        ray.set(orb.p, dir);
        ray.far = stepLen + 0.24;
        const wh = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (wh) {
          hitPt = wh.point.clone();
          if (wh.face) {
            hitNormal = wh.face.normal.clone().transformDirection(wh.object.matrixWorld).normalize();
            if (hitNormal.dot(dir) > 0) hitNormal.negate();
          }
        }
      }

      if (hitPt) {
        orb.hits++;
        spawnNeonStunZone(hitPt, orb.team, orb.ownerIsLocal);
        o.fx?.sparks?.(hitPt, hitNormal, 'heal', 14, 4.2);
        if (orb.hits >= 2) {
          o.scene.remove(orb.mesh);
          orb.mesh.traverse((m) => { if (m.isMesh) { m.geometry?.dispose?.(); m.material?.dispose?.(); } });
          neonOrbs.splice(i, 1);
        } else {
          // Bounce off obstacle and fly onward to create the 2nd stun zone!
          orb.p.copy(hitPt).addScaledVector(hitNormal, 0.25);
          orb.v.reflect(hitNormal).normalize().multiplyScalar(42);
          orb.mesh.position.copy(orb.p);
        }
      } else {
        orb.p.add(step);
        orb.mesh.position.copy(orb.p);
      }
    }

    // 2. Update Neon vertical stun zones (0.7s charge -> Nova-style stun in 4m radius, 7m height).
    for (let i = stunZones.length - 1; i >= 0; i--) {
      const z = stunZones[i];
      z.elapsed += dt;
      if (!z.triggered) {
        const u = Math.min(1, z.elapsed / NEON_STUN_DELAY);
        z.innerRing.scale.setScalar(0.5 + u * (NEON_STUN_RADIUS * 2.1));
        z.pulseRing.position.y = 0.2 + u * (NEON_STUN_HEIGHT * 0.55);
        z.chargeMat.opacity = 0.35 + 0.55 * u;
        for (let k = 0; k < z.bolts.length; k++) {
          z.bolts[k].scale.y = 0.4 + u * 2.4;
          z.bolts[k].position.y = 0.5 + u * 2.2;
        }
        if (z.elapsed >= NEON_STUN_DELAY) {
          z.triggered = true;
          o.sound?.('neonStunZap', new THREE.Vector3(z.x, z.baseY + 1, z.z), 0.95);
          o.fx?.flash?.(new THREE.Vector3(z.x, z.baseY + 1.5, z.z), 0x24f0ff, 2.8, 0.3);
          const inCyl = (px, py, pz) =>
            Math.hypot(px - z.x, pz - z.z) <= NEON_STUN_RADIUS &&
            py >= z.baseY - 0.5 &&
            py <= z.baseY + NEON_STUN_HEIGHT;

          for (const b of o.bots) {
            if (!b.alive || b.team === z.team) continue;
            if (inCyl(b.g.position.x, b.g.position.y + 0.9, b.g.position.z)) {
              b.slowTime = Math.max(b.slowTime || 0, 4);
              b.stunTime = Math.max(b.stunTime || 0, 0.85);
              b.stunColor = 0x24f0ff;
              o.fx?.sparks?.(b.g.position.clone().add(new THREE.Vector3(0, 1.2, 0)), null, 'heal', 14, 4.5);
            }
          }
          // Enemies AND Neon herself get stunned if standing inside the cylinder when it triggers!
          if ((z.team !== o.myTeam() || z.ownerIsLocal) && o.playerAlive()) {
            const cp = o.camera.position;
            if (inCyl(cp.x, cp.y, cp.z)) {
              o.stunLocal?.(4);
            }
          }
          const rem = o.remote();
          if (o.isMp() && z.ownerIsLocal && rem?.alive && !rem.invulnerable && rem.team !== z.team) {
            if (inCyl(rem.eye.x, rem.eye.y, rem.eye.z)) {
              o.send({ t: 'neonStun' });
            }
          }
        }
      } else {
        const after = z.elapsed - NEON_STUN_DELAY;
        const fade = Math.max(0, 1 - after / 0.55);
        z.ringMat.opacity = 0.85 * fade;
        z.chargeMat.opacity = 0.8 * fade;
        z.pulseRing.position.y = Math.min(NEON_STUN_HEIGHT, 0.2 + (0.55 + after * 1.4) * NEON_STUN_HEIGHT);
        for (const bMesh of z.bolts) bMesh.scale.y = 3.2 * fade;
        if (after >= 0.55) {
          o.scene.remove(z.group);
          z.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
          stunZones.splice(i, 1);
        }
      }
    }

    // 3. Update Echo Energy Bow (7s timer, 3 shots, 1.8s shot animation).
    if (echoBow.active) {
      echoBow.time = Math.max(0, echoBow.time - dt);
      if (echoBow.animActive) {
        echoBow.animT += dt;
        if (!echoBow.firedThisAnim && echoBow.animT >= ECHO_BOW_FIRE_AT) {
          echoBow.firedThisAnim = true;
          echoBow.shotsLeft = Math.max(0, echoBow.shotsLeft - 1);
          releaseEchoBeam();
        }
        if (echoBow.animT >= ECHO_BOW_ANIM_TIME) {
          echoBow.animActive = false;
          echoBow.animT = 0;
          if (echoBow.shotsLeft <= 0) echoBow.active = false;
        }
      }
      if (echoBow.time <= 0 && !echoBow.animActive) {
        echoBow.active = false;
        echoBow.shotsLeft = 0;
      }
    }

    // 4. Update Echo laser beam visuals.
    for (let i = echoBeams.length - 1; i >= 0; i--) {
      const bm = echoBeams[i];
      bm.life -= dt;
      const u = Math.max(0, bm.life / bm.maxLife);
      bm.outerMat.opacity = 0.45 * u;
      bm.coreMat.opacity = 0.95 * u;
      if (bm.life <= 0) {
        o.scene.remove(bm.group);
        bm.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        echoBeams.splice(i, 1);
      }
    }

    // 5. Update Volt Fireballs (grenade arc -> bursts on ground contact into +20% radius / +10% dmg Molotov!).
    for (let i = fireballs.length - 1; i >= 0; i--) {
      const fb = fireballs[i];
      fb.age += dt;
      fb.v.y -= 18 * dt;
      const step = fb.v.clone().multiplyScalar(dt);
      const len = step.length();
      const dir = len > 1e-5 ? step.clone().divideScalar(len) : new THREE.Vector3(0, -1, 0);
      let burstPt = null;
      if (o.solids.length && len > 1e-5) {
        ray.set(fb.p, dir);
        ray.far = len + 0.18;
        const wh = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (wh) {
          const n = wh.face ? wh.face.normal.clone().transformDirection(wh.object.matrixWorld).normalize() : new THREE.Vector3(0, 1, 0);
          if (n.y > 0.45) {
            burstPt = wh.point.clone();
          } else {
            fb.p.copy(wh.point).addScaledVector(n, 0.16);
            fb.v.reflect(n).multiplyScalar(0.55);
          }
        }
      }
      if (!burstPt) {
        fb.p.add(step);
        if (fb.p.y <= 0.08) {
          fb.p.y = 0.05;
          burstPt = fb.p.clone();
        }
      }
      if (burstPt || fb.age > 6) {
        const pt = burstPt || fb.p.clone();
        o.spawnVoltMolotov?.(pt, fb.team, fb.ownerIsLocal);
        o.scene.remove(fb.mesh);
        fb.mesh.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        fireballs.splice(i, 1);
      } else {
        fb.mesh.position.copy(fb.p);
        fb.mesh.rotation.y += dt * 8;
        fb.mesh.rotation.x += dt * 6;
      }
    }

    // 6. Update Reyn HE Frag Grenades (realistic grenade bounce ballistics + 1.55s fuse).
    for (let i = fragGrenades.length - 1; i >= 0; i--) {
      const fg = fragGrenades[i];
      fg.fuse -= dt;
      fg.v.y -= 18 * dt;
      const step = fg.v.clone().multiplyScalar(dt);
      const len = step.length();
      if (o.solids.length && len > 1e-5) {
        const dir = step.clone().divideScalar(len);
        ray.set(fg.p, dir);
        ray.far = len + 0.12;
        const wh = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (wh) {
          const n = wh.face ? wh.face.normal.clone().transformDirection(wh.object.matrixWorld).normalize() : new THREE.Vector3(0, 1, 0);
          if (n.dot(dir) > 0) n.negate();
          fg.p.copy(wh.point).addScaledVector(n, 0.12);
          fg.v.reflect(n);
          fg.v.multiplyScalar(n.y > 0.5 ? 0.42 : 0.58);
          if (Math.abs(fg.v.y) < 0.8 && n.y > 0.5) fg.v.y = 0;
        } else {
          fg.p.add(step);
        }
      } else {
        fg.p.add(step);
      }
      if (fg.p.y < 0.08) {
        fg.p.y = 0.08;
        if (fg.v.y < 0) fg.v.y = -fg.v.y * 0.4;
        fg.v.x *= 0.82;
        fg.v.z *= 0.82;
      }
      fg.mesh.position.copy(fg.p);
      fg.mesh.rotation.x += dt * 7;
      fg.mesh.rotation.z += dt * 5;
      if (fg.fuse <= 0) {
        detonateFrag(fg);
        o.scene.remove(fg.mesh);
        fg.mesh.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        fragGrenades.splice(i, 1);
      }
    }

    // 7. Update Frag blast wave spheres.
    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.life -= dt;
      const u = 1 - Math.max(0, ex.life) / ex.maxLife;
      ex.mesh.scale.setScalar(0.15 + 0.85 * Math.min(1, u * 1.8));
      ex.mat.opacity = 0.52 * (1 - u);
      if (ex.life <= 0) {
        o.scene.remove(ex.mesh);
        ex.mesh.geometry.dispose();
        ex.mat.dispose();
        explosions.splice(i, 1);
      }
    }

    // 8. Update Nova thrown purple smoke orbs -> burst into hollow purple smoke sphere!
    for (let i = novaSmokeOrbs.length - 1; i >= 0; i--) {
      const orb = novaSmokeOrbs[i];
      orb.age += dt;
      orb.v.y -= 18 * dt;
      const step = orb.v.clone().multiplyScalar(dt);
      const len = step.length();
      const dir = len > 1e-5 ? step.clone().divideScalar(len) : new THREE.Vector3(0, -1, 0);
      let burstPt = null;
      if (o.solids.length && len > 1e-5) {
        ray.set(orb.p, dir);
        ray.far = len + 0.18;
        const wh = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (wh) burstPt = wh.point.clone();
      }
      if (!burstPt) {
        orb.p.add(step);
        if (orb.p.y <= 0.1) {
          orb.p.y = 0.1;
          burstPt = orb.p.clone();
        }
      }
      if (burstPt || orb.age > 5.5) {
        spawnNovaSmokeSphere(burstPt || orb.p.clone(), orb.team);
        o.scene.remove(orb.mesh);
        orb.mesh.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        novaSmokeOrbs.splice(i, 1);
      } else {
        orb.mesh.position.copy(orb.p);
        orb.mesh.rotation.y += dt * 7;
        orb.mesh.rotation.x += dt * 5;
      }
    }

    // 9. Update active Nova hollow purple smoke spheres (25 s, 100% opaque both sides until final fade).
    for (let i = novaSmokes.length - 1; i >= 0; i--) {
      const s = novaSmokes[i];
      s.time -= dt;
      if (s.time <= 0) {
        o.scene.remove(s.group);
        s.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        novaSmokes.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, s.time / 0.7);
      const solid = fade >= 0.99;
      if (s.outerMat.transparent === solid) { s.outerMat.transparent = !solid; s.outerMat.needsUpdate = true; }
      if (s.innerMat.transparent === solid) { s.innerMat.transparent = !solid; s.innerMat.needsUpdate = true; }
      s.outerMat.opacity = solid ? 1.0 : fade;
      s.outerMat.depthWrite = solid;
      s.innerMat.opacity = solid ? 1.0 : fade;
      s.innerMat.depthWrite = solid;
      s.ringMat.opacity = 0.72 * fade;
      s.group.rotation.y += dt * 0.15;
    }

    // 10. Update Bastion Berserk kill soul orbs (5 s lifetime).
    for (let i = bastionOrbs.length - 1; i >= 0; i--) {
      const orb = bastionOrbs[i];
      orb.time -= dt;
      orb.age += dt;
      if (orb.time <= 0) {
        o.scene.remove(orb.group);
        orb.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        bastionOrbs.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, orb.time / 0.6);
      orb.group.position.y = orb.baseY + Math.sin(orb.age * 5.2) * 0.14;
      orb.ring.rotation.x += dt * 4.2;
      orb.ring.rotation.y += dt * 5.5;
      orb.shellMat.opacity = (0.62 + 0.24 * Math.sin(orb.age * 10)) * fade;
      orb.ringMat.opacity = 0.85 * fade;
    }

    // 10b. Update Bastion Soul Orb Heal Tether (breaks immediately on LOS loss, full HP, death, or 3 s end!).
    if (bastionHealTether) {
      const t = bastionHealTether;
      t.time -= dt;
      t.age += dt;
      const orbPos = t.orb.group.position;
      if (!o.playerAlive() || t.time <= 0) {
        cancelBastionHealTether('done');
      } else if (o.isFullHp?.()) {
        cancelBastionHealTether('full');
      } else if (o.losBlocked?.(o.camera.position, orbPos)) {
        cancelBastionHealTether('los');
      } else {
        // Animate glowing beam & energy droplets flowing from soul orb -> Bastion's chest!
        o.camera.updateMatrixWorld(true);
        const fwd = o.camera.getWorldDirection(new THREE.Vector3());
        const to = o.camera.position.clone().add(new THREE.Vector3(0, -0.38, 0)).addScaledVector(fwd, 0.34);
        const delta = to.clone().sub(orbPos);
        const len = Math.max(0.05, delta.length());
        const mid = orbPos.clone().add(to).multiplyScalar(0.5);
        const dir = delta.clone().divideScalar(len);
        const up = new THREE.Vector3(0, 1, 0);
        t.beamOuter.position.copy(mid);
        t.beamOuter.scale.set(1 + Math.sin(t.age * 18) * 0.18, len, 1 + Math.sin(t.age * 18) * 0.18);
        t.beamOuter.quaternion.setFromUnitVectors(up, dir);
        t.beamCore.position.copy(mid);
        t.beamCore.scale.set(1, len, 1);
        t.beamCore.quaternion.setFromUnitVectors(up, dir);
        t.outerMat.opacity = 0.45 + 0.2 * Math.sin(t.age * 16);
        for (const p of t.pulses) {
          p.u = (p.u + dt * 1.45) % 1;
          p.mesh.position.lerpVectors(orbPos, to, p.u);
          p.mesh.scale.setScalar(0.65 + 0.55 * Math.sin(p.u * Math.PI));
        }
      }
    }

    // 11. Update Flair / Jet Twin Homing Missiles (100 HP, 120 dmg, optimal + faster tight backstab flank paths + 3D rocket sound).
    const zAxis = new THREE.Vector3(0, 0, 1);
    for (let i = jetMissiles.length - 1; i >= 0; i--) {
      const m = jetMissiles[i];
      m.age += dt;
      const maxLife = m.mode === 'flank' ? JET_MISSILE_FLANK_LIFETIME : JET_MISSILE_LIFETIME;
      const speed = m.mode === 'flank' ? JET_MISSILE_FLANK_SPEED : JET_MISSILE_SPEED;
      if (m.age >= maxLife) {
        o.fx?.explode?.(m.p);
        o.sound?.('boom', m.p, 0.525);
        removeJetMissile(i);
        continue;
      }
      const target = pickMissileTarget(m.p, m.team);
      let desiredDir = m.dir.clone();
      let distToTgt = Infinity;
      if (target && m.age > 0.18) {
        const toTgt = target.pos.clone().sub(m.p);
        distToTgt = toTgt.length();
        // Immediate impact check (120 damage as soon as it reaches the enemy — never orbits!).
        if (distToTgt <= 1.28) {
          o.fx?.explode?.(m.p);
          o.fx?.flash?.(m.p, 0xff7b24, 3.0, 0.32);
          o.sound?.('boom', m.p, 0.75);
          if (target.kind === 'bot' && (m.ownerIsLocal || (!o.isMp() || !o.isGuest()))) {
            const killed = o.damageBot(target.ref, JET_MISSILE_DAMAGE, false, m.dir, m.p, { weaponName: 'РАКЕТА ФЛЭЙР' });
            if (m.ownerIsLocal) o.sound?.(killed ? 'kill' : 'hitmark');
          } else if (target.kind === 'remote' && m.ownerIsLocal) {
            o.damageRemote(JET_MISSILE_DAMAGE, 'РАКЕТА ФЛЭЙР');
            o.sound?.('hitmark');
          } else if (target.kind === 'local' && !m.ownerIsLocal) {
            o.hurtLocal?.(JET_MISSILE_DAMAGE, 'missile');
          }
          removeJetMissile(i);
          continue;
        }

        // Compute navigation goal:
        // - 'direct': optimal shortest path with slight right parallel offset (+0.6 m) tapering to 0 near impact.
        // - 'flank': faster, tighter curve curving smoothly into the enemy's back without extra circling!
        let navGoal = target.pos.clone();
        if (m.mode === 'direct') {
          const flatDir = new THREE.Vector3(toTgt.x, 0, toTgt.z).normalize();
          const perpRight = new THREE.Vector3(-flatDir.z, 0, flatDir.x);
          const off = distToTgt > 4.0 ? 0.6 : (distToTgt / 4.0) * 0.6;
          navGoal.x = THREE.MathUtils.clamp(target.pos.x + perpRight.x * off, -34.0, 34.0);
          navGoal.z = THREE.MathUtils.clamp(target.pos.z + perpRight.z * off, -34.0, 34.0);
        } else {
          const back = target.backDir;
          const leftSide = new THREE.Vector3(back.z, 0, -back.x);
          const rearPt = new THREE.Vector3(
            THREE.MathUtils.clamp(target.pos.x + back.x * 2.8 + leftSide.x * 2.4, -33.5, 33.5),
            target.pos.y,
            THREE.MathUtils.clamp(target.pos.z + back.z * 2.8 + leftSide.z * 2.4, -33.5, 33.5),
          );
          const pastRearPlane = m.p.clone().sub(target.pos).dot(back) > 0.7;
          if (m.flankStage === 0) {
            if (pastRearPlane || m.p.distanceTo(rearPt) < 2.6 || distToTgt < 3.4 || m.age > 2.4) {
              m.flankStage = 1;
            } else {
              navGoal.copy(rearPt);
            }
          }
        }

        m.repathT -= dt;
        if (m.repathT <= 0) {
          m.repathT = 0.28;
          m.path = o.findPath ? o.findPath(m.p, navGoal) : [];
        }
        let steerTarget = navGoal;
        while (m.path.length && Math.hypot(m.path[0].x - m.p.x, m.path[0].z - m.p.z) < 1.5) m.path.shift();
        if (m.path.length && distToTgt > 3.2) {
          const wp = m.path[0];
          const wpY = Math.max((o.groundAt ? o.groundAt(wp.x, wp.z, m.p.y) : 0) + 1.85, target.pos.y + 0.3);
          steerTarget = new THREE.Vector3(wp.x, wpY, wp.z);
        }
        desiredDir = steerTarget.clone().sub(m.p).normalize();
      }

      // Snappy terminal lock-on so missiles connect decisively on arrival instead of overshooting!
      const terminalLock = distToTgt < 4.5 || (m.mode === 'flank' && m.flankStage === 1);
      const turnRate = m.age < 0.25 ? 3.5 : terminalLock ? 13.5 : 7.5;
      m.dir.lerp(desiredDir, Math.min(1, turnRate * dt)).normalize();
      const step = m.dir.clone().multiplyScalar(speed * dt);
      if (o.solids.length && distToTgt > 2.0) {
        ray.set(m.p, m.dir);
        ray.far = step.length() + 0.75;
        const wh = ray.intersectObjects(o.solids, false)[0];
        ray.far = Infinity;
        if (wh) {
          const n = wh.face ? wh.face.normal.clone().transformDirection(wh.object.matrixWorld).normalize() : new THREE.Vector3(0, 1, 0);
          if (n.dot(m.dir) > 0) n.negate();
          m.dir.addScaledVector(n, 0.85).add(new THREE.Vector3(0, 0.35, 0)).normalize();
        }
      }
      m.p.addScaledVector(m.dir, speed * dt);
      const minY = (o.groundAt ? o.groundAt(m.p.x, m.p.z, m.p.y) : 0) + 0.75;
      if (m.p.y < minY) m.p.y = minY;
      m.p.x = THREE.MathUtils.clamp(m.p.x, -34.6, 34.6);
      m.p.z = THREE.MathUtils.clamp(m.p.z, -34.6, 34.6);

      // Update missile 3D orientation, spinning fuselage, flickering exhaust cone, and floating HP bar.
      m.mesh.root.position.copy(m.p);
      m.mesh.bodyGroup.quaternion.setFromUnitVectors(zAxis, m.dir);
      m.mesh.bodyGroup.rotateZ(m.age * 9.5);
      const flk = 0.82 + 0.35 * Math.sin(m.age * 42 + i * 2.1);
      m.mesh.flame.scale.set(1, flk, 1);
      m.mesh.flameMat.opacity = 0.72 + 0.25 * Math.sin(m.age * 55);
      m.mesh.hpGroup.lookAt(o.camera.position);

      // Spawn glowing exhaust smoke/fire trail puffs along flight path!
      m.trailT -= dt;
      if (m.trailT <= 0) {
        m.trailT = 0.045;
        const tMat = new THREE.MeshBasicMaterial({
          color: m.mode === 'direct' ? 0xffc864 : 0xff6e3a,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        });
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), tMat);
        puff.position.copy(m.p).addScaledVector(m.dir, -0.58);
        puff.raycast = () => {};
        o.scene.add(puff);
        missileTrails.push({ mesh: puff, mat: tMat, life: 0.48, maxLife: 0.48 });
      }

      // Emit continuous spatialized 3D rocket sound so target hears missiles flying toward them!
      m.soundT -= dt;
      if (m.soundT <= 0) {
        m.soundT = 0.28;
        o.sound?.('missileFly', m.p, 0.7125);
      }
    }

    // 12. Update missile exhaust trail puffs.
    for (let i = missileTrails.length - 1; i >= 0; i--) {
      const tr = missileTrails[i];
      tr.life -= dt;
      const u = 1 - Math.max(0, tr.life) / tr.maxLife;
      tr.mesh.scale.setScalar(1 + u * 2.1);
      tr.mat.opacity = 0.6 * (1 - u);
      if (tr.life <= 0) {
        o.scene.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        tr.mat.dispose();
        missileTrails.splice(i, 1);
      }
    }
  }

  function reset() {
    echoBow.active = false;
    echoBow.time = 0;
    echoBow.shotsLeft = 0;
    echoBow.animActive = false;
    echoBow.animT = 0;
    for (const arr of [neonOrbs, fireballs, fragGrenades, novaSmokeOrbs]) {
      while (arr.length) {
        const it = arr.pop();
        o.scene.remove(it.mesh);
        it.mesh.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
      }
    }
    for (const arr of [stunZones, echoBeams, novaSmokes, bastionOrbs]) {
      while (arr.length) {
        const it = arr.pop();
        o.scene.remove(it.group);
        it.group.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
      }
    }
    if (bastionHealTether) {
      o.scene.remove(bastionHealTether.beamGroup);
      bastionHealTether.beamGroup.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
      bastionHealTether = null;
    }
    while (jetMissiles.length) removeJetMissile(jetMissiles.length - 1);
    for (const arr of [explosions, missileTrails]) {
      while (arr.length) {
        const ex = arr.pop();
        o.scene.remove(ex.mesh);
        ex.mesh.geometry.dispose();
        ex.mat.dispose();
      }
    }
  }

  return {
    castNeonUlt,
    receiveNeonUlt: (p, d, team) => spawnNeonOrb(p, d, team, false),
    startEchoBow,
    triggerEchoBowShot,
    receiveEchoBeam: (orig, dir) => spawnEchoBeamVisual(new THREE.Vector3(...orig), new THREE.Vector3(...dir).normalize()),
    get echoBow() { return echoBow; },
    throwVoltFireball,
    receiveVoltFireball: (p, v, team) => spawnVoltFireball(p, v, team, false),
    throwFragGrenade,
    receiveFragGrenade: (p, v, team) => spawnFragGrenade(p, v, team, false),
    throwNovaSmoke,
    throwNovaSmokeAt,
    getNovaSmokes,
    receiveNovaSmoke: (p, v, team) => spawnNovaSmokeOrb(p, v, team, false),
    isInNovaSmoke,
    isInEnemyNovaSmoke,
    novaSmokeTime,
    obscureNovaSmoke,
    spawnBastionOrb,
    hasBastionOrb,
    consumeBastionOrb,
    startBastionHealTether,
    cancelBastionHealTether,
    isBastionHealTethered: () => !!bastionHealTether,
    castJetUlt,
    receiveJetUlt,
    damageJetMissile,
    receiveJetMissileHit,
    jetMissileMeshes,
    update,
    reset,
    inspect: () => ({
      neonOrbs: neonOrbs.length,
      stunZones: stunZones.length,
      echoBow: { ...echoBow },
      fireballs: fireballs.length,
      frags: fragGrenades.length,
      novaSmokes: novaSmokes.length,
      bastionOrbs: bastionOrbs.length,
      jetMissiles: jetMissiles.length,
    }),
  };
}
