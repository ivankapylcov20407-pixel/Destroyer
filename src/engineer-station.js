// Deployable Ultimate Stations for Engineer (EMI Damage Station) & Pulse (Healing Station):
// - Engineer ('damage'): R=12 m, 10 DPS to ALL enemies through walls, 100 HP / 30 s continuous decay.
// - Pulse ('heal'): R=10 m, +30 HP/s to Pulse & allied bots/minions, 100 HP / 30 s continuous decay,
//   green healing zone + rising green '+' crosses!
// - Both are destructible by enemy gunfire; placing a 2nd station of the same type auto-destroys the 1st.
import * as THREE from 'three';

export const STATION_RADIUS = 14.8; // +1 m (was 13.8 m)
export const STATION_DPS = 15; // 10 * 1.5 (+50% DPS)
export const HEAL_STATION_RADIUS = 11; // +1 m (was 10 m)
export const HEAL_STATION_HPS = 15; // 15 HP/s healing for Pulse station
export const STATION_THROW_DIST = 12.0; // Can throw stations 12 cells (12 m, 2x) toward crosshair!
export const STATION_MAX_HP = 100;
export const STATION_DURATION = 30;
export const STATION_DECAY_PER_SEC = STATION_MAX_HP / STATION_DURATION;

function buildStationModel(team, kind = 'damage') {
  const isHeal = kind === 'heal';
  const radius = isHeal ? HEAL_STATION_RADIUS : STATION_RADIUS;
  const root = new THREE.Group();
  root.name = isHeal ? 'PulseHealStation' : 'EngineerStation';
  const bodyColor = isHeal ? 0x2ee89a : 0xf4b650;
  const bodyMat = new THREE.MeshToonMaterial({ color: bodyColor });
  const dark = new THREE.MeshToonMaterial({ color: 0x202a36 });
  const steel = new THREE.MeshToonMaterial({ color: 0xeaf6f2 });
  // Engineer station top emitter & zone are glowing RED; Pulse healing station is glowing GREEN.
  const glowColor = isHeal ? 0x39ff8c : 0xff2e3d;
  const glow = new THREE.MeshBasicMaterial({ color: glowColor });

  // Base + 4 angled stabilizer legs.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.16, 8), dark);
  base.position.y = 0.08;
  root.add(base);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.34), bodyMat);
    leg.position.set(Math.sin(a) * 0.42, 0.12, Math.cos(a) * 0.42);
    leg.rotation.y = a;
    root.add(leg);
  }

  // Central generator column & emitter coils.
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.62, 10), bodyMat);
  body.position.y = 0.46;
  root.add(body);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.54, 10), steel);
  core.position.y = 0.96;
  root.add(core);
  for (const y of [0.84, 1.0, 1.15]) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 6, 18), dark);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = y;
    root.add(coil);
  }

  // Spinning top emitter (green 3D '+' cross for Pulse, glowing octahedron for Engineer).
  const spinner = new THREE.Group();
  spinner.position.y = 1.34;
  if (isHeal) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.09), glow);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), glow);
    spinner.add(hBar, vBar);
  } else {
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glow);
    spinner.add(orb);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 20), glow);
  ring.rotation.x = Math.PI / 3;
  spinner.add(ring);
  root.add(spinner);

  // Floating rising green '+' crosses inside Pulse's 10 m healing zone!
  const crosses = [];
  if (isHeal) {
    const crossMat = new THREE.MeshBasicMaterial({ color: 0x52ffa8, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 0.05), crossMat);
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.05), crossMat);
      ch.raycast = cv.raycast = () => {};
      cg.add(ch, cv);
      const a = i * 2.39996323;
      const r = Math.sqrt((i + 0.5) / 14) * (radius * 0.88);
      const bx = Math.cos(a) * r, bz = Math.sin(a) * r;
      cg.position.set(bx, 0.4 + (i / 14) * 2.4, bz);
      root.add(cg);
      crosses.push({ g: cg, bx, bz, t: i / 14, speed: 0.36 + (i % 4) * 0.09 });
    }
  }

  // Ground radius ring & translucent zone disc.
  const ringMat = new THREE.MeshBasicMaterial({
    color: glowColor,
    transparent: true,
    opacity: isHeal ? 0.72 : 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const zoneRing = new THREE.Mesh(new THREE.RingGeometry(radius - 0.24, radius, 64), ringMat);
  zoneRing.rotation.x = -Math.PI / 2;
  zoneRing.position.y = 0.06;
  zoneRing.raycast = () => {};
  root.add(zoneRing);

  const discMat = new THREE.MeshBasicMaterial({
    color: glowColor,
    transparent: true,
    opacity: isHeal ? 0.14 : 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const zoneDisc = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), discMat);
  zoneDisc.rotation.x = -Math.PI / 2;
  zoneDisc.position.y = 0.04;
  zoneDisc.raycast = () => {};
  root.add(zoneDisc);

  // Floating health bar.
  const hpGroup = new THREE.Group();
  hpGroup.position.y = 1.78;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.085), new THREE.MeshBasicMaterial({ color: 0x1a222c, side: THREE.DoubleSide }));
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.055), new THREE.MeshBasicMaterial({ color: glowColor, side: THREE.DoubleSide }));
  fg.position.z = 0.004;
  hpGroup.add(bg, fg);
  hpGroup.traverse((m) => (m.raycast = () => {}));
  root.add(hpGroup);

  root.traverse((m) => {
    if (m.isMesh && m !== zoneRing && m !== zoneDisc && m !== bg && m !== fg && !crosses.some((c) => c.g === m.parent)) {
      m.castShadow = true;
    }
  });
  return { root, spinner, zoneRing, ringMat, discMat, hpGroup, fg, crosses, radius };
}

export function createEngineerStations(o) {
  const stations = [];
  const thrownPods = [];
  const ray = new THREE.Raycaster();
  let serial = 0;

  function removeStation(i, silent = false) {
    const st = stations[i];
    if (!st) return;
    st.alive = false;
    if (!silent) {
      o.fx?.sparks?.(st.p.clone().add(new THREE.Vector3(0, 0.8, 0)), null, st.kind === 'heal' ? 'heal' : 'battery', 18, 4.5);
      o.fx?.flash?.(st.p.clone().add(new THREE.Vector3(0, 0.9, 0)), st.kind === 'heal' ? 0x39ff8c : 0x38e8ff, 1.8, 0.25);
      o.sound?.('boom', st.p, 0.4);
    }
    o.scene.remove(st.root);
    st.root.traverse((c) => {
      if (c.isMesh) {
        c.geometry?.dispose?.();
        c.material?.dispose?.();
      }
    });
    stations.splice(i, 1);
  }

  function spawn(data, ownerIsLocal) {
    const kind = data.kind === 'heal' ? 'heal' : 'damage';
    // Max 1 active station per (team, kind): placing a 2nd breaks the 1st automatically!
    for (let i = stations.length - 1; i >= 0; i--) {
      if (stations[i].team === data.team && stations[i].kind === kind) removeStation(i, false);
    }
    const p = new THREE.Vector3(...data.p);
    const visual = buildStationModel(data.team, kind);
    visual.root.position.copy(p);
    const st = {
      id: data.id,
      team: data.team,
      kind,
      ownerIsLocal,
      p,
      hp: STATION_MAX_HP,
      alive: true,
      age: 0,
      ...visual,
    };
    visual.root.traverse((m) => {
      if (
        m.isMesh &&
        m !== visual.zoneRing &&
        m !== visual.hpGroup &&
        m.parent !== visual.hpGroup &&
        m.material !== visual.discMat &&
        !visual.crosses.some((c) => c.g === m.parent)
      ) {
        m.userData.engStation = st;
      }
    });
    o.scene.add(visual.root);
    visual.root.updateMatrixWorld(true);
    stations.push(st);
    o.sound?.('stationBuild', p, 1.0);
    return st;
  }

  function place(posVec, kind = 'damage') {
    const data = {
      id: `${o.team()}-${kind}-${Date.now()}-${serial++}`,
      team: o.team(),
      kind,
      p: [posVec.x, posVec.y, posVec.z],
    };
    const st = spawn(data, true);
    if (o.isMp()) o.send({ t: 'engStation', ...data });
    return st;
  }

  function placeForTeam(posVec, team, kind = 'heal') {
    const floorY = o.groundAt ? o.groundAt(posVec.x, posVec.z, (posVec.y || 0) + 0.4) : Math.max(0, posVec.y || 0);
    const data = {
      id: `${team}-bot-${kind}-${Date.now()}-${serial++}`,
      team,
      kind,
      p: [posVec.x, floorY, posVec.z],
    };
    const st = spawn(data, team === o.team());
    if (o.isMp()) o.send({ t: 'engStation', ...data });
    return st;
  }

  function throwStation(kind = 'damage') {
    o.camera.updateMatrixWorld(true);
    const eye = o.camera.position.clone();
    const dir = o.camera.getWorldDirection(new THREE.Vector3()).normalize();
    let maxDist = STATION_THROW_DIST;
    if (o.solids?.length) {
      ray.set(eye, dir);
      ray.far = STATION_THROW_DIST + 0.45;
      const hit = ray.intersectObjects(o.solids, false)[0];
      ray.far = Infinity;
      if (hit) maxDist = Math.max(0.4, hit.distance - 0.52);
    }
    const rawTarget = eye.clone().addScaledVector(dir, maxDist);
    // Keep landing point outside solid colliders if aiming straight into floor/corner.
    const floorY = o.groundAt ? o.groundAt(rawTarget.x, rawTarget.z, rawTarget.y + 0.4) : Math.max(0, rawTarget.y);
    const land = new THREE.Vector3(rawTarget.x, floorY, rawTarget.z);
    const start = eye.clone().addScaledVector(dir, 0.55);
    const col = kind === 'heal' ? 0x39ff8c : 0xff3a48;
    const pod = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.24, 0.24, 10),
      new THREE.MeshBasicMaterial({ color: kind === 'heal' ? 0x2ee89a : 0xf4b650 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.032, 6, 18),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    ring.rotation.x = Math.PI / 2;
    pod.add(body, ring);
    pod.position.copy(start);
    pod.traverse((m) => (m.raycast = () => {}));
    o.scene.add(pod);
    const dist = start.distanceTo(land);
    const dur = Math.max(0.12, Math.min(0.32, dist / 22));
    thrownPods.push({ start, land, kind, t: 0, dur, pod });
    o.sound?.('turretThrow', start, 0.85);
    return land;
  }

  function damage(st, n, relay = true) {
    if (!st?.alive || !Number.isFinite(n) || n <= 0) return false;
    st.hp = Math.max(0, st.hp - n);
    o.fx?.batteryHit?.(st.p.clone().add(new THREE.Vector3(0, 0.7, 0)));
    if (relay && o.isMp()) o.send({ t: 'engStationHit', id: st.id, n });
    if (st.hp <= 0) {
      const idx = stations.indexOf(st);
      if (idx >= 0) removeStation(idx, false);
    }
    return true;
  }

  function update(dt) {
    // Advance thrown station canisters along their 6-cell arc and deploy on landing!
    for (let i = thrownPods.length - 1; i >= 0; i--) {
      const tp = thrownPods[i];
      tp.t += dt;
      const u = Math.min(1, tp.t / tp.dur);
      tp.pod.position.lerpVectors(tp.start, tp.land, u);
      tp.pod.position.y += Math.sin(u * Math.PI) * 1.15;
      tp.pod.rotation.y += dt * 11;
      tp.pod.rotation.x += dt * 6;
      if (u >= 1) {
        o.scene.remove(tp.pod);
        tp.pod.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
        thrownPods.splice(i, 1);
        place(tp.land, tp.kind);
      }
    }
    const isHost = !o.isMp() || !o.isGuest();
    for (let i = stations.length - 1; i >= 0; i--) {
      const st = stations[i];
      if (!st.alive) {
        stations.splice(i, 1);
        continue;
      }
      st.age += dt;
      st.hp = Math.max(0, st.hp - STATION_DECAY_PER_SEC * dt);
      if (st.hp <= 0) {
        removeStation(i, false);
        continue;
      }
      const frac = Math.max(0.001, st.hp / STATION_MAX_HP);
      st.fg.scale.x = frac;
      st.fg.position.x = -(1 - frac) * 0.44;
      st.hpGroup.lookAt(o.camera.position);
      st.spinner.rotation.y += dt * 3.8;
      st.ringMat.opacity = (st.kind === 'heal' ? 0.56 : 0.48) + 0.18 * Math.sin(st.age * 5.5);
      st.discMat.opacity = (st.kind === 'heal' ? 0.11 : 0.06) + 0.04 * Math.sin(st.age * 5.5);

      for (const c of st.crosses) {
        c.t = (c.t + dt * c.speed) % 1;
        c.g.position.set(c.bx, 0.25 + c.t * 2.5, c.bz);
        c.g.rotation.y += dt * 2.2;
        const sc = Math.sin(c.t * Math.PI);
        c.g.scale.setScalar(Math.max(0.01, sc));
      }

      if (st.kind === 'heal') {
        // Pulse Healing Station: +30 HP/s to allied player and allied bots inside 10 m!
        const healAmt = HEAL_STATION_HPS * dt;
        if (st.team === o.team() && o.playerAlive()) {
          if (o.camera.position.distanceTo(st.p) <= HEAL_STATION_RADIUS) {
            o.healLocal?.(healAmt);
          }
        }
        if (isHost) {
          for (const b of o.bots) {
            if (!b.alive || b.team !== st.team) continue;
            const bp = b.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
            if (bp.distanceTo(st.p) <= HEAL_STATION_RADIUS) {
              b.health = Math.min(150, b.health + healAmt);
              b.fg.scale.x = Math.max(0.001, b.health / 150);
              b.fg.position.x = -(1 - b.health / 150) * 0.48;
            }
          }
        }
      } else {
        // Engineer EMI Station: 10 DPS through walls to EVERY enemy inside 12 m!
        const dmg = STATION_DPS * dt;
        if (st.team !== o.team() && o.playerAlive()) {
          if (o.camera.position.distanceTo(st.p) <= STATION_RADIUS) {
            o.hurtLocal(dmg, 'station');
          }
        }
        if (isHost && st.ownerIsLocal) {
          for (const b of o.bots) {
            if (!b.alive || b.team === st.team) continue;
            const bp = b.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
            if (bp.distanceTo(st.p) <= STATION_RADIUS) {
              o.damageBot(b, dmg, false, new THREE.Vector3(0, 1, 0), st.p, { weaponName: 'СТАНЦИЯ', dot: true });
            }
          }
          o.damageMinionsInRadius?.(st.p, STATION_RADIUS, dmg, st.team);
        }
      }
    }
  }

  function meshes(excludeTeam = null) {
    const out = [];
    for (const st of stations) {
      if (!st.alive || (excludeTeam && st.team === excludeTeam)) continue;
      st.root.updateMatrixWorld(true);
      out.push(st.root);
    }
    return out;
  }

  function receive(m) {
    if (m.t === 'engStation' && Array.isArray(m.p) && m.p.length === 3 && m.p.every(Number.isFinite)) {
      spawn({ id: String(m.id || Date.now()), team: m.team, kind: m.kind, p: m.p }, false);
    } else if (m.t === 'engStationHit' && Number.isFinite(m.n) && m.n > 0) {
      const st = stations.find((s) => s.id === m.id && s.alive);
      if (st) damage(st, m.n, false);
    }
  }

  function activeTimeFor(team, kind = 'damage') {
    const st = stations.find((s) => s.alive && s.team === team && s.kind === kind);
    return st ? (st.hp / STATION_MAX_HP) * STATION_DURATION : 0;
  }

  function reset() {
    while (stations.length) removeStation(stations.length - 1, true);
    while (thrownPods.length) {
      const tp = thrownPods.pop();
      o.scene.remove(tp.pod);
      tp.pod.traverse((c) => { if (c.isMesh) { c.geometry?.dispose?.(); c.material?.dispose?.(); } });
    }
  }

  return {
    place,
    placeForTeam,
    throwStation,
    damage,
    update,
    meshes,
    receive,
    activeTimeFor,
    reset,
    inspect: () => stations.map((s) => ({ id: s.id, team: s.team, kind: s.kind, hp: s.hp, p: s.p.toArray() })),
  };
}
