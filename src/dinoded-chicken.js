// DinoDed E Ability (7 pts): Kamikaze Chicken ("Цыплёнок-камикадзе")
// - Dinoded takes off his hat and a tiny chicken strapped with dynamite pops out!
// - Exact stats matched to Necromancer's kamikaze skeleton:
//   * HP: 100
//   * Damage: 150 (DYNAMITE_DAMAGE)
//   * Speed: 5.4 * 1.2 = 6.48 m/s (+20% faster than kamikaze skeleton!)
//   * Size: 3x smaller than a player (~0.56 m tall) — hitbox matches the small model directly!
//   * Explosion radius: 2.5 m (triggers both on reaching an enemy < 2.0 m AND on dying!)
//   * If no living enemies exist, runs & hangs out around Dinoded until enemies respawn.
import * as THREE from 'three';
import { buildDinodedHelmetMesh } from './agent-heroes.js';

export const DINODED_CHICKEN_COST = 7;
export const DINODED_CHICKEN_HP = 100;
export const DINODED_CHICKEN_DMG = 150;              // Matches skeleton-kamikaze (DYNAMITE_DAMAGE = 150)
export const DINODED_CHICKEN_SPEED = 5.4 * 1.2;      // 6.48 m/s (+20% faster than skeleton-kamikaze 5.4 m/s)
export const DINODED_CHICKEN_BLAST_R = 2.5;          // 2.5 m explosion radius (on death or contact!)
export const DINODED_CHICKEN_DETONATE_RANGE = 2.0;   // Matches skeleton-kamikaze contact trigger distance

const CHICKEN_HEIGHT = 0.56; // Exact 1/3 of player height (1.68 m / 3 = 0.56 m)

function buildChickenMesh(teamColor = 0xffd84a) {
  const g = new THREE.Group();
  g.name = 'DinodedKamikazeChicken';

  const bodyMat = new THREE.MeshToonMaterial({ color: 0xfff5d6 });
  const wingMat = new THREE.MeshToonMaterial({ color: 0xfde293 });
  const beakMat = new THREE.MeshToonMaterial({ color: 0xff8c1a });
  const combMat = new THREE.MeshToonMaterial({ color: 0xe62929 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161922 });
  const tntMat = new THREE.MeshToonMaterial({ color: 0xd92626 });
  const bandMat = new THREE.MeshToonMaterial({ color: 0x22262e });
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe45e });

  // Plump round body (centered around y=0.25)
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), bodyMat);
  body.scale.set(0.95, 0.92, 1.18);
  body.position.set(0, 0.25, 0);
  body.castShadow = true;
  g.add(body);

  // Cute round head facing +Z
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), bodyMat);
  head.position.set(0, 0.42, 0.11);
  head.castShadow = true;
  g.add(head);

  // Red crest comb on top of head
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.032 - i * 0.004, 8, 6), combMat);
    puff.position.set(0, 0.54 - i * 0.015, 0.14 - i * 0.055);
    g.add(puff);
  }

  // Orange beak + tiny eyes + red wattle
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.095, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.41, 0.255);
  g.add(beak);
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), combMat);
  wattle.position.set(0, 0.36, 0.22);
  g.add(wattle);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
    eye.position.set(s * 0.058, 0.45, 0.21);
    g.add(eye);
  }

  // Tiny flapping wings
  const wings = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.18), wingMat);
    w.position.set(s * 0.185, 0.27, -0.01);
    w.rotation.z = s * -0.25;
    g.add(w);
    wings.push(w);
  }

  // Orange running feet
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.075, 0.12, 0);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.12, 6), beakMat);
    shin.position.y = -0.05;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.024, 0.10), beakMat);
    foot.position.set(0, -0.11, 0.03);
    leg.add(shin, foot);
    g.add(leg);
    legs.push(leg);
  }

  // Strapped red dynamite pack + sparking fuse on the chicken's back!
  const tntGroup = new THREE.Group();
  tntGroup.position.set(0, 0.34, -0.13);
  tntGroup.rotation.x = -0.45;
  for (const sx of [-0.042, 0, 0.042]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.17, 8), tntMat);
    stick.position.x = sx;
    tntGroup.add(stick);
  }
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.065), bandMat);
  tntGroup.add(strap);
  const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), sparkMat);
  spark.position.set(0, 0.12, 0);
  tntGroup.add(spark);
  g.add(tntGroup);

  // Subtle team-colored indicator ring on ground
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.31, 18),
    new THREE.MeshBasicMaterial({ color: teamColor, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.raycast = () => {};
  g.add(ring);

  // Compact overhead HP bar matching tiny chicken
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.065),
    new THREE.MeshBasicMaterial({ color: 0x10141e, side: THREE.DoubleSide }),
  );
  hpBg.position.y = CHICKEN_HEIGHT + 0.16;
  hpBg.raycast = () => {};
  const hpFg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.042),
    new THREE.MeshBasicMaterial({ color: teamColor, side: THREE.DoubleSide }),
  );
  hpFg.position.z = 0.006;
  hpFg.raycast = () => {};
  hpBg.add(hpFg);
  g.add(hpBg);

  // Exact small hitbox tightly matching the chicken's model (must hit the chicken itself!)
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, CHICKEN_HEIGHT, 0.46),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitBox.position.set(0, CHICKEN_HEIGHT * 0.5, 0.02);
  hitBox.userData.dinoChickenHitbox = true;
  g.add(hitBox);

  // Tag all visible meshes so raycasts hitting the actual rendered feathers/head/TNT also kill it!
  g.traverse((obj) => {
    if (obj.isMesh && obj !== ring && obj !== hpBg && obj !== hpFg) {
      obj.userData.dinoChickenHitbox = true;
    }
  });

  g.userData = { wings, legs, spark, hpBg, hpFg, hitBox, body };
  return g;
}

function buildHelmetPopMesh() {
  const g = buildDinodedHelmetMesh();
  g.scale.setScalar(0.7); // Exact same scale as DinoDed's headMount (0.7x)
  g.traverse((m) => { if (m.isMesh) m.raycast = () => {}; });
  return g;
}

function findDinoHeadParts(ownerGroup) {
  if (!ownerGroup) return null;
  if (ownerGroup.userData?._dinoHeadParts) return ownerGroup.userData._dinoHeadParts;
  let helmet = null, messyHair = null;
  ownerGroup.traverse((obj) => {
    if (!helmet && obj.userData?.dinoHelmet) helmet = obj.userData.dinoHelmet;
    if (!messyHair && obj.userData?.dinoMessyHair) messyHair = obj.userData.dinoMessyHair;
  });
  if (!helmet && !messyHair) return null;
  const parts = { helmet, messyHair };
  ownerGroup.userData._dinoHeadParts = parts;
  return parts;
}

const HELMET_OFF_DUR = 1.0; // Stays without helmet with messy white hair for 1.0 s, then puts it right back on!

export function createDinodedChicken(o) {
  const root = new THREE.Group();
  root.name = 'DinodedChickenGroup';
  root.userData.keepInAllModes = true;
  o.scene.add(root);

  const chickens = []; // { id, mesh, pos, yaw, hp, maxHp, team, ownerIsLocal, path, pathTimer, orbitAng, walkPhase, alive }
  const hatAnims = []; // { mesh, origin, ownerGroup, parts, age, dur, spinSign }
  const rings = [];
  const _headTmp = new THREE.Vector3();
  let seq = 1;

  function spawnRing(center, radius, color = 0xff6229) {
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.15, 1.0, 28), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(center.x, Math.max(0.06, center.y + 0.08), center.z);
    ring.scale.setScalar(0.25);
    ring.raycast = () => {};
    root.add(ring);
    rings.push({ ring, mat, radius, age: 0, dur: 0.38 });
  }

  function restoreHelmetParts(parts) {
    if (!parts) return;
    if (parts.helmet) parts.helmet.visible = true;
    if (parts.messyHair) parts.messyHair.visible = false;
  }

  function spawnHatPop(origin, ownerGroup = null) {
    const parts = findDinoHeadParts(ownerGroup);
    // Cancel any previous helmet-off anim for this exact owner so we NEVER spawn two helmets!
    if (ownerGroup) {
      for (let i = hatAnims.length - 1; i >= 0; i--) {
        if (hatAnims[i].ownerGroup === ownerGroup) {
          root.remove(hatAnims[i].mesh);
          hatAnims.splice(i, 1);
        }
      }
    }
    const startPos = origin.clone();
    if (parts?.helmet) {
      ownerGroup.updateWorldMatrix(true, true);
      parts.helmet.getWorldPosition(startPos);
      // Hide the real helmet on DinoDed's head & reveal wild messy white hair for 1.0 s!
      parts.helmet.visible = false;
      if (parts.messyHair) parts.messyHair.visible = true;
    }
    const mesh = buildHelmetPopMesh();
    mesh.position.copy(startPos);
    if (ownerGroup) mesh.rotation.y = ownerGroup.rotation.y;
    root.add(mesh);
    hatAnims.push({
      mesh,
      origin: startPos.clone(),
      ownerGroup,
      parts,
      age: 0,
      dur: HELMET_OFF_DUR,
      spinSign: Math.random() < 0.5 ? -1 : 1,
    });
  }

  function spawnChicken({ id, x, z, team, ownerIsLocal, ownerGroup = null }) {
    const y = Math.max(0, o.groundAt?.(x, z, 0) ?? 0);
    const col = team === o.myTeam?.() ? 0xffd84a : 0xff4d6d;
    const mesh = buildChickenMesh(col);
    mesh.position.set(x, y, z);
    mesh.userData.hitBox.userData.dinoChickenId = id;
    mesh.traverse((obj) => {
      if (obj.isMesh && obj.userData.dinoChickenHitbox) obj.userData.dinoChickenId = id;
    });
    root.add(mesh);
    chickens.push({
      id,
      mesh,
      pos: new THREE.Vector3(x, y, z),
      yaw: 0,
      hp: DINODED_CHICKEN_HP,
      maxHp: DINODED_CHICKEN_HP,
      team,
      ownerIsLocal,
      path: [],
      pathTimer: 0,
      orbitAng: Math.random() * Math.PI * 2,
      walkPhase: 0,
      alive: true,
    });
    spawnHatPop(new THREE.Vector3(x, y + 1.48, z), ownerGroup);
    o.fx?.sparks?.(new THREE.Vector3(x, y + 0.5, z), null, 'wall', 8, 3.2);
  }

  function explodeChicken(ch) {
    if (!ch || !ch.alive) return;
    ch.alive = false;
    const center = ch.pos.clone().add(new THREE.Vector3(0, 0.35, 0));
    root.remove(ch.mesh);
    const idx = chickens.indexOf(ch);
    if (idx >= 0) chickens.splice(idx, 1);

    o.fx?.explode?.(center);
    o.fx?.flash?.(center, 0xff5a1f, 3.2, 0.36);
    o.fx?.sparks?.(center, null, 'bot', 20, 5.2);
    o.sound?.('boom', center, 0.9);
    spawnRing(center, DINODED_CHICKEN_BLAST_R, 0xff5a1f);

    if (ch.ownerIsLocal) {
      o.damageBushesInRadius?.(center, DINODED_CHICKEN_BLAST_R, 9999, true);
      o.damageSdBoxesInRadius?.(center, DINODED_CHICKEN_BLAST_R, DINODED_CHICKEN_DMG, true);
      for (const b of o.bots || []) {
        if (!b.alive || (b.team || 'red') === ch.team) continue;
        const bp = b.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
        if (bp.distanceTo(center) <= DINODED_CHICKEN_BLAST_R + 0.4) {
          const dir = bp.clone().sub(center).normalize();
          o.damageBot?.(b, DINODED_CHICKEN_DMG, false, dir, center, { weaponName: 'ЦЫПЛЁНОК-КАМИКАДЗЕ' });
        }
      }
      if (o.isMp?.()) {
        for (const r of o.enemyRemotes?.() || []) {
          if (!r?.alive || r.invulnerable || !r.g) continue;
          const rp = r.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
          if (rp.distanceTo(center) <= DINODED_CHICKEN_BLAST_R + 0.4) {
            o.damageRemote?.(r.id, DINODED_CHICKEN_DMG, 'ЦЫПЛЁНОК-КАМИКАДЗЕ');
          }
        }
      }
      for (const g of o.generators || []) {
        if (!g || g.health <= 0 || g.enemy !== (ch.team === 'blue')) continue;
        const gp = g.g.position.clone().add(new THREE.Vector3(0, 0.8, 0));
        if (gp.distanceTo(center) <= DINODED_CHICKEN_BLAST_R + 0.7) o.damageGen?.(g, DINODED_CHICKEN_DMG);
      }
    } else if (!o.isMp?.() && ch.team !== o.myTeam?.() && o.playerAlive?.()) {
      if (o.camera.position.distanceTo(center) <= DINODED_CHICKEN_BLAST_R + 0.4) {
        o.hurtLocal?.(DINODED_CHICKEN_DMG, 'dinoded_chicken');
      }
    }
  }

  function castChicken() {
    const fwd = new THREE.Vector3();
    o.camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); else fwd.normalize();
    const x = o.camera.position.x + fwd.x * 1.15;
    const z = o.camera.position.z + fwd.z * 1.15;
    const id = `dc_${Date.now().toString(36)}_${seq++}`;
    const team = o.myTeam?.() || 'blue';
    spawnChicken({ id, x, z, team, ownerIsLocal: true });
    o.sound?.('jump', null, 0.9);
    o.notify?.('ДИНОДЕД · ЦЫПЛЁНОК-КАМИКАДЗЕ (100 HP · 150 УР. · R=2.5 М)!');
    if (o.isMp?.()) {
      o.send?.({ t: 'dinoChicken', id, p: [Number(x.toFixed(2)), Number(z.toFixed(2))] });
    }
    return true;
  }

  function receive(m, senderTeam, senderRemote = null) {
    if (!m) return;
    if (m.t === 'dinoChicken' && Array.isArray(m.p)) {
      spawnChicken({
        id: m.id || `r_${seq++}`,
        x: Number(m.p[0]) || 0,
        z: Number(m.p[1]) || 0,
        team: senderTeam || 'red',
        ownerIsLocal: false,
        ownerGroup: senderRemote?.g || null,
      });
    } else if (m.t === 'dinoChickenHit' && m.id) {
      const ch = chickens.find((c) => c.id === m.id);
      if (ch) applyDamage(ch, Number(m.n) || 0, false);
    }
  }

  function applyDamage(ch, dmg, sendMp = true) {
    if (!ch || !ch.alive || !Number.isFinite(dmg) || dmg <= 0) return false;
    ch.hp = Math.max(0, ch.hp - dmg);
    const frac = Math.max(0.001, ch.hp / ch.maxHp);
    ch.mesh.userData.hpFg.scale.x = frac;
    ch.mesh.userData.hpFg.position.x = -(1 - frac) * 0.21;
    o.fx?.sparks?.(ch.pos.clone().add(new THREE.Vector3(0, 0.35, 0)), null, 'bot', 6, 3.0);
    if (sendMp && o.isMp?.()) {
      o.send?.({ t: 'dinoChickenHit', id: ch.id, n: Number(dmg.toFixed(1)) });
    }
    if (ch.hp <= 0) {
      explodeChicken(ch);
      return true;
    }
    return true;
  }

  function getTargetMeshes(myTeam) {
    const out = [];
    for (const ch of chickens) {
      if (ch.alive && ch.team !== myTeam) out.push(ch.mesh.userData.hitBox);
    }
    return out;
  }

  function damageTarget(obj, dmg) {
    const id = obj?.userData?.dinoChickenId;
    if (!id) return false;
    const ch = chickens.find((c) => c.id === id && c.alive);
    if (!ch) return false;
    return applyDamage(ch, dmg, true);
  }

  function update(dt) {
    const nowSec = performance.now() * 0.001;

    // 1. Real miner helmet lift-off -> hover above messy white hair -> snap back onto head after 1.0 s!
    for (let i = hatAnims.length - 1; i >= 0; i--) {
      const h = hatAnims[i];
      h.age += dt;
      if (h.age >= h.dur) {
        root.remove(h.mesh);
        restoreHelmetParts(h.parts);
        hatAnims.splice(i, 1);
        continue;
      }
      const u = h.age / h.dur;
      // Smooth bell arc: 0 -> 1 (lifts ~0.68 m straight up and tilts) -> 0 (lands back on head at t = 1.0 s)
      const lift = Math.sin(u * Math.PI);
      const easeLift = lift * (0.85 + 0.15 * Math.sin(u * Math.PI));
      if (h.ownerGroup?.parent) {
        if (h.parts?.helmet) {
          h.parts.helmet.getWorldPosition(_headTmp);
        } else {
          _headTmp.set(h.ownerGroup.position.x, h.ownerGroup.position.y + 1.27, h.ownerGroup.position.z);
        }
        h.mesh.position.set(_headTmp.x, _headTmp.y + easeLift * 0.68, _headTmp.z);
        h.mesh.rotation.y = h.ownerGroup.rotation.y;
      } else {
        // Local first-person toss arc
        h.mesh.position.set(h.origin.x, h.origin.y + easeLift * 0.85, h.origin.z);
      }
      h.mesh.rotation.x = Math.sin(u * Math.PI) * 0.42;
      h.mesh.rotation.z = Math.sin(u * Math.PI * 2) * 0.28 * h.spinSign;
    }

    // 2. Blast rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.dur) {
        root.remove(r.ring);
        r.ring.geometry.dispose();
        r.mat.dispose();
        rings.splice(i, 1);
      } else {
        const u = r.age / r.dur;
        r.ring.scale.setScalar(0.25 + u * r.radius);
        r.mat.opacity = 0.85 * (1 - u);
      }
    }

    // 3. Chickens AI & animation
    for (let i = chickens.length - 1; i >= 0; i--) {
      const ch = chickens[i];
      if (!ch.alive) continue;
      ch.pathTimer = Math.max(0, ch.pathTimer - dt);
      ch.mesh.userData.hpBg.lookAt(o.camera.position);

      // Find nearest living enemy
      let target = null;
      let bestDist = Infinity;
      for (const b of o.bots || []) {
        if (!b.alive || (b.team || 'red') === ch.team) continue;
        const d = Math.hypot(b.g.position.x - ch.pos.x, b.g.position.z - ch.pos.z);
        if (d < bestDist) { bestDist = d; target = { x: b.g.position.x, z: b.g.position.z }; }
      }
      if (ch.ownerIsLocal && o.isMp?.()) {
        for (const r of o.enemyRemotes?.() || []) {
          if (!r?.alive || r.invulnerable || !r.g) continue;
          const d = Math.hypot(r.g.position.x - ch.pos.x, r.g.position.z - ch.pos.z);
          if (d < bestDist) { bestDist = d; target = { x: r.g.position.x, z: r.g.position.z }; }
        }
      } else if (ch.team !== o.myTeam?.() && o.playerAlive?.()) {
        const d = Math.hypot(o.camera.position.x - ch.pos.x, o.camera.position.z - ch.pos.z);
        if (d < bestDist) { bestDist = d; target = { x: o.camera.position.x, z: o.camera.position.z }; }
      }

      if (target && bestDist <= DINODED_CHICKEN_DETONATE_RANGE) {
        explodeChicken(ch);
        continue;
      }

      // Goal: enemy if one exists, otherwise playfully orbit/hang out near Dinoded!
      let goal = target;
      let speed = DINODED_CHICKEN_SPEED;
      if (!goal) {
        ch.orbitAng += dt * 1.45;
        const ownerX = ch.ownerIsLocal ? o.camera.position.x : ch.pos.x;
        const ownerZ = ch.ownerIsLocal ? o.camera.position.z : ch.pos.z;
        goal = { x: ownerX + Math.cos(ch.orbitAng) * 2.1, z: ownerZ + Math.sin(ch.orbitAng) * 2.1 };
        speed = DINODED_CHICKEN_SPEED * 0.65;
      }

      if (ch.pathTimer <= 0 && o.findPath && target) {
        ch.pathTimer = 0.35;
        ch.path = o.findPath(ch.pos, goal) || [];
      }
      if (!target) ch.path = [];
      while (ch.path.length > 0 && Math.hypot(ch.path[0].x - ch.pos.x, ch.path[0].z - ch.pos.z) < 0.7) {
        ch.path.shift();
      }
      const steer = ch.path.length > 0 ? ch.path[0] : goal;
      const dx = steer.x - ch.pos.x;
      const dz = steer.z - ch.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.25) {
        const wantYaw = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(wantYaw - ch.yaw), Math.cos(wantYaw - ch.yaw));
        ch.yaw += diff * Math.min(1, dt * 12);
        const step = Math.min(dist, speed * dt);
        const nx = ch.pos.x + (dx / dist) * step;
        const nz = ch.pos.z + (dz / dist) * step;
        if (!o.isBlockedPos?.(nx, nz, ch.pos.y)) {
          ch.pos.x = nx; ch.pos.z = nz;
        } else if (!o.isBlockedPos?.(nx, ch.pos.z, ch.pos.y)) {
          ch.pos.x = nx;
        } else if (!o.isBlockedPos?.(ch.pos.x, nz, ch.pos.y)) {
          ch.pos.z = nz;
        }
        ch.walkPhase += dt * (target ? 18 : 11);
      }

      ch.pos.y = Math.max(0, o.groundAt?.(ch.pos.x, ch.pos.z, ch.pos.y) ?? 0);
      const hop = dist > 0.25 ? Math.abs(Math.sin(ch.walkPhase)) * 0.11 : Math.abs(Math.sin(nowSec * 5)) * 0.03;
      ch.mesh.position.set(ch.pos.x, ch.pos.y + hop, ch.pos.z);
      ch.mesh.rotation.y = ch.yaw;
      const ud = ch.mesh.userData;
      ud.legs[0].rotation.x = Math.sin(ch.walkPhase) * 0.7;
      ud.legs[1].rotation.x = -Math.sin(ch.walkPhase) * 0.7;
      ud.wings[0].rotation.z = 0.3 + Math.sin(ch.walkPhase * 1.3) * 0.35;
      ud.wings[1].rotation.z = -0.3 - Math.sin(ch.walkPhase * 1.3) * 0.35;
      ud.spark.scale.setScalar(0.85 + Math.sin(nowSec * 36) * 0.3);
    }
  }

  function reset() {
    for (const ch of chickens) root.remove(ch.mesh);
    chickens.length = 0;
    for (const h of hatAnims) {
      root.remove(h.mesh);
      restoreHelmetParts(h.parts);
    }
    hatAnims.length = 0;
    for (const r of rings) { root.remove(r.ring); r.ring.geometry.dispose(); r.mat.dispose(); }
    rings.length = 0;
  }

  return {
    castChicken,
    receive,
    update,
    reset,
    getTargetMeshes,
    damageTarget,
    hasActiveChicken: () => chickens.some((c) => c.alive && c.ownerIsLocal),
  };
}
