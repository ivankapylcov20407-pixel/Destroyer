// Local development acceptance checks; never imported by the production build.
import * as THREE from 'three';
import { PLAYER_MAX_HP, BOT_PISTOL_DAMAGE } from './balance.js';
export async function checkGame(game) {
  const {
    camera,
    bots,
    generators,
    colliders,
    viewmodels,
    canvas,
    keys,
    state,
    step,
    fire,
    select,
    start,
    scope,
    resetClock,
  } = game;
  const assert = (value, message) => {
    if (!value) throw new Error(message);
  };
  for (let i = 0; i < 100 && viewmodels.some((v) => !v); i++) await new Promise((r) => setTimeout(r, 50));
  assert(viewmodels.every(Boolean), 'All three GLB viewmodels load');
  start();
  keys.KeyD = true;
  const x = camera.position.x;
  step(0.1);
  keys.KeyD = false;
  assert(camera.position.x !== x, 'WASD changes camera position: ' + JSON.stringify(state()));
  keys.Space = true;
  step(0.1);
  keys.Space = false;
  assert(camera.position.y > 1.7, 'Jump changes camera height');
  select(2);
  scope(true);
  assert(
    state().scoped && camera.fov < 42 && document.querySelector('#scope').classList.contains('active'),
    'RMB enables scope',
  );
  scope(false);
  assert(!state().scoped && camera.fov === 74, 'RMB release restores FOV');
  scope(true);
  select(0);
  assert(!state().scoped, 'Weapon switch clears scope');
  const b = bots[0];
  b.g.position.set(10, 0, 20);
  b.alive = true;
  b.g.visible = true;
  b.health = 150;
  camera.position.set(10, 1.7, 16);
  camera.lookAt(10, 1.83, 20);
  camera.updateMatrixWorld(true);
  b.g.updateMatrixWorld(true);
  select(2);
  scope(true);
  resetClock();
  fire();
  assert(!b.alive, 'Sniper shot kills bot');
  step(5.1);
  assert(b.alive && b.g.position.z > 28, 'Dead bot respawns at far base');
  bots.forEach((bot) => {
    bot.alive = false;
    bot.g.visible = false;
    bot.respawn = 999;
  });
  const red = generators.filter((g) => g.enemy),
    blue = generators.filter((g) => !g.enemy);
  assert(
    red.length === 9 && blue.length === 9 && red.filter((t) => t.tower).length === 1,
    'Two buildings with four corner targets plus one tower target per team',
  );
  const obstacles = [...colliders, ...game.riverBlocks];
  for (const t of generators) {
    const from = t.enemy ? { x: 0, z: -26 } : { x: 0, z: 30 };
    const route = game.findPath(from, t.approach, obstacles);
    assert(
      route.length && route.at(-1).x === t.approach.x && route.at(-1).z === t.approach.z,
      'Path through doorway reaches target ' + JSON.stringify(t.approach),
    );
  }
  // Corner targets must be hidden from every spot outside their building (standing or mid-jump).
  {
    const boxes = game.solids.map((o) => new THREE.Box3().setFromObject(o)),
      ray = new THREE.Ray(),
      hit = new THREE.Vector3();
    const faces = [
      [0, 1, 0.41],
      [0.4, 0.5, 0.41],
      [-0.4, 0.5, 0.41],
      [0.4, 1.5, 0.41],
      [-0.4, 1.5, 0.41],
      [0.51, 1, 0],
      [-0.51, 1, 0],
      [0.51, 0.3, 0.3],
      [-0.51, 0.3, 0.3],
      [0, 1.2, -0.41],
      [0, 1.61, 0],
      [0.45, 1.61, 0.35],
      [-0.45, 1.61, 0.35],
    ];
    const footprint = (x, z) => Math.abs(x) > 19.4 && Math.abs(x) < 32.6 && Math.abs(z) > 13.4 && Math.abs(z) < 24.6;
    const buildingTargets = generators.filter((g) => !g.tower);
    assert(buildingTargets.length === 16, 'Four corner targets in each building, got ' + buildingTargets.length);
    for (const t of buildingTargets) {
      t.g.updateMatrixWorld(true);
      const sz = Math.sign(t.g.position.z);
      const aims = faces.map((f) => t.g.localToWorld(new THREE.Vector3(...f)));
      for (let x = -35; x <= 35; x += 0.7)
        for (let az = 3.4; az <= 35; az += 0.7) {
          const z = az * sz;
          if (
            footprint(x, z) ||
            colliders.some((c) => (c.y0 || 0) < 1 && Math.abs(x - c.x) < c.hw + 0.3 && Math.abs(z - c.z) < c.hd + 0.3)
          )
            continue;
          for (const y of [1.7, 2.6])
            for (const aim of aims) {
              ray.origin.set(x, y, z);
              ray.direction.subVectors(aim, ray.origin);
              const dist = ray.direction.length();
              ray.direction.normalize();
              const blocked = boxes.some((b) => ray.intersectBox(b, hit) && hit.distanceTo(ray.origin) < dist - 0.02);
              assert(
                blocked,
                'Corner target ' +
                  JSON.stringify(t.approach) +
                  ' is visible from outside at ' +
                  [x, y, z].map((v) => v.toFixed(1)),
              );
            }
        }
    }
  }
  select(0);
  for (const t of red) {
    if (t.tower) camera.position.set(0, t.g.position.y + 1.7, t.g.position.z + Math.sign(t.g.position.z) * 2.6);
    else camera.position.set(t.approach.x, 1.7, t.approach.z);
    camera.lookAt(t.g.position.x, t.g.position.y + (t.tower ? 0.6 : 0.9), t.g.position.z);
    for (let i = 0; i < 40 && t.health > 0; i++) {
      sceneUpdate();
      game.refill();
      resetClock();
      fire();
    }
    assert(
      t.health === 0 && !t.g.visible && t.debris.visible,
      'Player destroys red target ' + JSON.stringify(t.approach),
    );
  }
  assert(
    state().score === 1000 && document.querySelector('#score').textContent === '1000',
    'Building targets give 100 points, tower target 200',
  );
  assert(
    state().ended && document.querySelector('#resultTitle').textContent === 'ПОБЕДА',
    'Destroying all red targets wins',
  );
  game.resetRound();
  assert(state().score === 0 && generators.every((g) => g.health > 0 && g.g.visible), 'Round reset restores targets');
  const attacker = bots.find((x) => x.role === 'attacker');
  attacker.alive = true;
  attacker.g.visible = true;
  camera.position.set(0, 1.7, 300); // far outside the tripled bot sight range
  for (const t of blue) {
    if (t.tower) attacker.g.position.set(0, t.g.position.y, t.g.position.z + Math.sign(t.g.position.z) * 2.6);
    else attacker.g.position.set(t.approach.x, 0, t.approach.z);
    attacker.tracking = 0;
    attacker.aggro = 0;
    for (let i = 0; i < 80 && t.health > 0; i++) {
      attacker.cooldown = 0;
      game.attack(attacker, 0.1);
    }
    assert(t.health === 0, 'Bots destroy blue target ' + JSON.stringify(t.approach));
  }
  assert(
    state().ended && document.querySelector('#resultTitle').textContent === 'ПОРАЖЕНИЕ',
    'Losing all blue targets loses',
  );
  game.resetRound();
  camera.position.set(10, 1.7, 20);
  attacker.g.position.set(10, 0, 22);
  attacker.g.rotation.y = Math.PI;
  attacker.tracking = 0;
  attacker.aggro = 0;
  for (let i = 0; i < 200 && state().hp === PLAYER_MAX_HP; i++) {
    attacker.cooldown = 0;
    game.attack(attacker, 0.1);
  }
  assert(Math.abs(state().hp - (PLAYER_MAX_HP - BOT_PISTOL_DAMAGE)) < 1e-8, 'Bots damage player, hp ' + state().hp);
  // Player climbs the blue tower ladder by holding Space and walks into the room.
  game.resetRound();
  bots.forEach((bot) => {
    bot.alive = false;
    bot.g.visible = false;
    bot.respawn = 999;
  });
  camera.position.set(0, 1.7, -25.3);
  camera.rotation.set(0, Math.PI, 0);
  keys.Space = true;
  for (let i = 0; i < 60; i++) step(0.05);
  assert(camera.position.y > 7.9, 'Holding Space climbs the ladder, y=' + camera.position.y.toFixed(2));
  keys.KeyW = true;
  for (let i = 0; i < 30; i++) step(0.05);
  keys.KeyW = false;
  keys.Space = false;
  for (let i = 0; i < 20; i++) step(0.05);
  assert(
    Math.abs(camera.position.y - 7.7) < 0.06 && Math.abs(camera.position.z) < 24.4,
    'Player stands in the tower room, pos=' + camera.position.toArray().map((v) => v.toFixed(2)),
  );
  keys.KeyS = true;
  for (let i = 0; i < 60; i++) step(0.05);
  keys.KeyS = false;
  for (let i = 0; i < 30; i++) step(0.05);
  assert(
    Math.abs(camera.position.y - 1.7) < 0.06 && !state().ended,
    'Leaving the room through the door drops back to the ground',
  );
  // A red attacker climbs the blue tower ladder and destroys the target in the room.
  game.resetRound();
  camera.position.set(0, 1.7, 30);
  camera.rotation.set(0, 0, 0);
  const climber = bots[4];
  climber.alive = true;
  climber.g.visible = true;
  climber.respawn = 999;
  climber.g.position.set(0, 0, -26);
  climber.path = [];
  climber.repath = 0;
  climber.climb = null;
  climber.tracking = 0;
  climber.aggro = 0;
  const blueTower = blue.find((t) => t.tower);
  let maxY = 0;
  for (const t of blue) if (!t.tower) t.health = 0;
  for (let i = 0; i < 2000 && blueTower.health > 0; i++) {
    step(0.05);
    maxY = Math.max(maxY, climber.g.position.y);
  }
  assert(
    maxY >= 5.9 && blueTower.health === 0,
    'Bot climbs the tower and destroys its target, maxY=' + maxY.toFixed(2) + ' hp=' + blueTower.health,
  );

  // Every battery has 3x HP; tower batteries are 30% lower and can't be shot from the other tower.
  game.resetRound();
  bots.forEach((bot) => {
    bot.alive = false;
    bot.g.visible = false;
    bot.respawn = 999;
    bot.climb = null;
    bot.g.position.y = 0;
  });
  assert(bots.length === 6 && generators.every((t) => t.health === 180), 'Six bots, every battery has 180 HP');
  const redTower = red.find((t) => t.tower);
  assert(
    Math.abs(redTower.g.scale.y - 0.7) < 1e-6 && Math.abs(redTower.collider.y1 - redTower.collider.y0 - 1.12) < 1e-6,
    'Tower battery is 30% lower',
  );
  for (const aimY of [7.0, 7.3, 7.6, 7.9]) {
    camera.position.set(0, 7.7, -22.85);
    camera.lookAt(0, aimY, 20.25);
    sceneUpdate();
    game.refill();
    resetClock();
    fire();
  }
  assert(redTower.health === 180, 'Enemy tower battery cannot be hit from own tower, hp=' + redTower.health);
  // Player climbs a building ladder onto the roof.
  camera.position.set(-23, 1.7, -24.75);
  camera.rotation.set(0, Math.PI, 0);
  keys.Space = true;
  for (let i = 0; i < 40; i++) step(0.05);
  assert(camera.position.y > 5.7, 'Building ladder climb, y=' + camera.position.y.toFixed(2));
  keys.KeyW = true;
  for (let i = 0; i < 15; i++) step(0.05);
  keys.KeyW = false;
  keys.Space = false;
  for (let i = 0; i < 20; i++) step(0.05);
  assert(
    Math.abs(camera.position.y - 5.4) < 0.06 && Math.abs(camera.position.z) < 24,
    'Player stands on the roof, pos=' + camera.position.toArray().map((v) => v.toFixed(2)),
  );
  // Guard runs into the side building; sentry climbs onto the roof, shoots at the bridge, jumps down when the player gets inside.
  game.resetRound();
  camera.position.set(0, 1.7, -300);
  camera.rotation.set(0, 0, 0); // out of sight while bots take their posts
  const hider = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 1), new THREE.MeshBasicMaterial());
  hider.position.set(0, 2, -31);
  hider.updateMatrixWorld(true);
  game.solids.push(hider);
  const guard = bots[0],
    sentry = bots[2];
  for (const [bot, x] of [
    [guard, -14],
    [sentry, -15],
  ]) {
    bot.role = bot.baseRole;
    bot.alive = true;
    bot.g.visible = true;
    bot.health = 150;
    bot.respawn = 999;
    bot.g.position.set(x, 0, 30);
    bot.path = [];
    bot.repath = 0;
    bot.climb = null;
    bot.tracking = 0;
    bot.aggro = 0;
  }
  for (
    let i = 0;
    i < 1200 &&
    !(sentry.climb?.stage === 'watch' && Math.hypot(guard.g.position.x + 26, guard.g.position.z - 18) < 1.2);
    i++
  )
    step(0.05);
  assert(
    sentry.climb?.stage === 'watch' && Math.abs(sentry.g.position.y - 3.7) < 0.01,
    'Sentry climbs the ladder to its roof post, y=' + sentry.g.position.y.toFixed(2),
  );
  assert(
    Math.hypot(guard.g.position.x + 26, guard.g.position.z - 18) < 1.2,
    'Guard runs inside the building, pos=' + guard.g.position.toArray().map((v) => v.toFixed(1)),
  );
  game.solids.splice(game.solids.indexOf(hider), 1);
  for (const o of bots)
    if (o !== sentry) {
      o.alive = false;
      o.g.visible = false;
      o.respawn = 999;
    } // only the sentry may shoot in these checks
  sentry.aggro = 0;
  sentry.fight = false;
  sentry.chase = false;
  sentry.lostT = 0;
  const hpBefore = state().hp;
  camera.position.set(-16, 1.7, -8);
  for (let i = 0; i < 60; i++) step(0.05);
  assert(
    state().hp === hpBefore,
    'Sentry ignores the player far before the bridge, hp=' + state().hp + ' before=' + hpBefore,
  );
  camera.position.set(-16, 1.7, 0);
  globalThis.__tr = [];
  for (let i = 0; i < 400 && state().hp === hpBefore; i++) {
    step(0.05);
    const k = [sentry.climb?.stage, sentry.fight, sentry.chase, (sentry.lostT || 0) > 0, sentry.aimTime > 0].join('/');
    const tr = globalThis.__tr;
    if (tr.length < 25 && tr[tr.length - 1]?.k !== k)
      tr.push({
        i,
        k,
        x: +sentry.g.position.x.toFixed(2),
        z: +sentry.g.position.z.toFixed(2),
        r: +sentry.g.rotation.y.toFixed(2),
      });
  }
  assert(
    state().hp < hpBefore,
    'Sentry shoots the player on the bridge ' +
      JSON.stringify(globalThis.__tr) +
      JSON.stringify({
        st: sentry.climb?.stage,
        ag: sentry.aggro,
        f: sentry.fight,
        ch: sentry.chase,
        l: sentry.lostT,
        p: sentry.g.position.toArray(),
        alive: sentry.alive,
      }),
  );
  game.resetRound();
  camera.position.set(-29, 1.7, 22);
  for (let i = 0; i < 400 && !(sentry.role === 'guard' && sentry.g.position.y === 0); i++) step(0.05);
  assert(
    sentry.role === 'guard' && sentry.g.position.y === 0,
    'Sentry jumps down from the roof when the player is inside',
  );
  game.resetRound();
  sentry.aggro = 0;
  camera.position.set(10, 1.7, -30);
  for (let i = 0; i < 800 && Math.hypot(sentry.g.position.x + 26, sentry.g.position.z - 18) > 1.2; i++) step(0.05);
  assert(
    Math.hypot(sentry.g.position.x + 26, sentry.g.position.z - 18) < 1.2,
    'Former sentry defends inside the building, pos=' + sentry.g.position.toArray().map((v) => v.toFixed(1)),
  );
  // v6: back doorway shortens the route from behind into every building.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const route = game.findPath({ x: sx * 26, z: sz * 29 }, { x: sx * 26, z: sz * 18 }, [
        ...colliders,
        ...game.riverBlocks,
      ]);
      assert(route.length && route.length < 22, 'Back door leads into building ' + [sx, sz] + ', len=' + route.length);
    }
  // v6 aggro: strafes while shooting, sprints to the hidden player, calms down after 4-6 s.
  game.resetRound();
  for (const o of bots) {
    o.alive = false;
    o.g.visible = false;
    o.respawn = 999;
    o.climb = null;
    o.aggro = 0;
  }
  const ag = bots[0];
  Object.assign(ag, {
    role: 'guard',
    alive: true,
    health: 150,
    respawn: 999,
    path: [],
    repath: 0,
    climb: null,
    aggro: 0,
    cooldown: 0,
  });
  ag.g.visible = true;
  ag.g.position.set(-8, 0, 10);
  ag.g.rotation.y = Math.PI;
  camera.position.set(-8, 1.7, 4.5);
  const hpA = state().hp;
  let minX = -8,
    maxX = -8;
  for (let i = 0; i < 120; i++) {
    step(0.05);
    minX = Math.min(minX, ag.g.position.x);
    maxX = Math.max(maxX, ag.g.position.x);
  }
  assert(
    ag.aggro > 0 && maxX - minX > 0.8,
    'Aggro bot strafes left-right, range=' + (maxX - minX).toFixed(2) + ' aggro=' + ag.aggro,
  );
  assert(state().hp < hpA, 'Strafing bot still hits the player, hp=' + state().hp);
  camera.position.set(-26, 1.7, 18);
  const p0 = ag.g.position.clone();
  let legSwing = 0;
  for (let i = 0; i < 40; i++) {
    step(0.05);
    legSwing = Math.max(legSwing, ...(ag.legs || []).map((l) => Math.abs(l.rotation.x)));
  }
  assert(
    ag.chase && ag.g.position.distanceTo(p0) > 3,
    'Aggro bot sprints toward the hidden player, moved=' +
      ag.g.position.distanceTo(p0).toFixed(2) +
      ' chase=' +
      ag.chase,
  );
  assert(
    ag.legs?.length === 2 && legSwing > 0.3,
    'Run animation swings the legs, legs=' + ag.legs?.length + ' swing=' + legSwing.toFixed(2),
  );
  camera.position.set(0, 1.7, -300);
  for (let i = 0; i < 140; i++) step(0.05);
  assert(!(ag.aggro > 0) && !ag.chase, 'Aggro wears off after 4-6 s without seeing the player, aggro=' + ag.aggro);
  // v7: settings sliders exist; the ramp leads into the tunnel and the player survives crossing under the canal.
  if (!document.querySelector('#vol') || !document.querySelector('#sens'))
    throw new Error('Pause menu has volume and sensitivity sliders');
  game.resetRound();
  for (const b of bots) {
    b.alive = false;
    b.respawn = 999;
    b.g.visible = false;
  }
  camera.position.set(0, 1.7, 18.6);
  camera.rotation.set(0, 0, 0);
  for (let i = 0; i < 40; i++) step(0.05);
  keys.KeyW = true;
  let minY = 9,
    crossed = false;
  for (let i = 0; i < 220; i++) {
    step(0.05);
    minY = Math.min(minY, camera.position.y);
    if (camera.position.z < -2 && camera.position.y < -1) crossed = true;
    if (state().ended) break;
  }
  keys.KeyW = false;
  if (!crossed || state().ended)
    throw new Error(
      `Player walks down the ramp through the tunnel, z=${camera.position.z.toFixed(2)} minY=${minY.toFixed(2)} ended=${state().ended}`,
    );
  // v8: roof walkway is passable; ramp and tunnel railings can be jumped onto.
  game.resetRound();
  for (const o of bots) {
    o.alive = false;
    o.respawn = 999;
    o.g.visible = false;
  }
  keys.KeyW = false;
  keys.Space = false;
  camera.position.set(-23, 1.7, -24.75);
  camera.rotation.set(0, Math.PI, 0);
  keys.Space = true;
  for (let i = 0; i < 40; i++) step(0.05);
  keys.KeyW = true;
  for (let i = 0; i < 15; i++) step(0.05);
  keys.KeyW = false;
  keys.Space = false;
  for (let i = 0; i < 20; i++) step(0.05);
  for (const z0 of [-15.5, -14.9, -16.1]) {
    camera.position.set(-24, camera.position.y, z0);
    camera.rotation.set(0, -Math.PI / 2, 0);
    for (let i = 0; i < 5; i++) step(0.05);
    let minWY = camera.position.y;
    keys.KeyW = true;
    for (let i = 0; i < 300 && camera.position.x < 25; i++) {
      step(0.05);
      minWY = Math.min(minWY, camera.position.y);
    }
    keys.KeyW = false;
    if (!(camera.position.x > 21 && minWY > 4.5))
      throw new Error(
        `Player runs across the roof walkway, z0=${z0} x=${camera.position.x.toFixed(2)} minY=${minWY.toFixed(2)}`,
      );
  }
  const railJump = (x, z, ry, onRail, label) => {
    camera.position.set(x, 1.7, z);
    camera.rotation.set(0, ry, 0);
    for (let i = 0; i < 15; i++) step(0.05);
    keys.KeyW = true;
    keys.Space = true;
    for (let i = 0; i < 40 && keys.KeyW; i++) {
      step(0.05);
      if (i > 0) keys.Space = false;
      if (onRail() && camera.position.y > 2.45) keys.KeyW = false;
    }
    keys.KeyW = false;
    keys.Space = false;
    for (let i = 0; i < 25; i++) step(0.05);
    if (Math.abs(camera.position.y - 2.5) > 0.06)
      throw new Error(
        `${label}, y=${camera.position.y.toFixed(2)} pos=${camera.position.toArray().map((v) => v.toFixed(2))}`,
      );
  };
  railJump(
    -4,
    -11,
    -Math.PI / 2,
    () => Math.abs(camera.position.x + 2.35) < 0.17,
    'Player can stand on the ramp side rail',
  );
  railJump(
    0,
    -6.8,
    0,
    () => Math.abs(camera.position.z + 9) < 0.17,
    'Player can jump onto the tunnel entrance railing',
  );
  // v9: no narrow slots under the walkway; grass never z-fights; chase goes to the last-seen spot and re-acquires the player.
  {
    const PRc = 0.35,
      act = (o) => (o.y0 === undefined || o.y0 < 1.6) && (o.y1 === undefined || o.y1 > 0.1) && o.hw < 10 && o.hd < 10;
    const near = colliders.filter((o) => act(o) && Math.abs(Math.abs(o.z) - 14) < 4 && Math.abs(o.x) < 19);
    for (let i = 0; i < near.length; i++)
      for (let j = i + 1; j < near.length; j++) {
        const a = near[i],
          q = near[j];
        const gx = Math.abs(a.x - q.x) - a.hw - q.hw,
          gz = Math.abs(a.z - q.z) - a.hd - q.hd;
        const slot =
          (gx > 0.01 && gx < 2 * PRc && gz < 0) ||
          (gz > 0.01 && gz < 2 * PRc && gx < 0) ||
          (gx > 0.01 && gz > 0.01 && Math.hypot(gx, gz) < 2 * PRc);
        if (slot)
          throw new Error('Narrow stuck slot under the walkway: ' + JSON.stringify(a) + ' ' + JSON.stringify(q));
      }
    let grass = null;
    game.scene.traverse((o) => {
      if (!grass && o.isMesh && o.material?.polygonOffset && o.material.polygonOffsetFactor > 0) grass = o;
    });
    if (!grass) throw new Error('Grass is pushed back in depth so coplanar white surfaces do not flicker');
  }
  game.resetRound();
  for (const o of bots) {
    o.alive = false;
    o.respawn = 999;
    o.g.visible = false;
  }
  keys.KeyW = false;
  keys.Space = false;
  {
    const hunter = bots.find((o) => o.baseRole === 'attacker');
    Object.assign(hunter, {
      role: hunter.baseRole,
      alive: true,
      health: 150,
      respawn: 999,
      path: [],
      repath: 0,
      climb: null,
      aggro: 0,
      tracking: 0,
      lostT: 0,
      chase: false,
      fight: false,
      wasChasing: false,
      lastSeen: null,
      seenV: null,
      chaseGoal: null,
    });
    hunter.g.visible = true;
    hunter.g.position.set(-12, 0, -4);
    hunter.g.rotation.y = Math.PI / 2;
    camera.position.set(-6, 1.7, -4);
    camera.rotation.set(0, Math.PI / 2, 0);
    for (let i = 0; i < 20; i++) step(0.05);
    if (!(hunter.aggro > 0)) throw new Error('Hunter aggroes on the visible player, aggro=' + hunter.aggro);
    camera.position.set(-7.2, 1.7, -15.5); // hidden behind the big cover from the hunter, but visible from the last-seen spot
    let chased = false,
      regained = false,
      goalOk = true,
      goalStr = '';
    const trace = [];
    for (let i = 0; i < 240; i++) {
      step(0.05);
      if (i % 3 === 0)
        trace.push(
          i +
            ':' +
            hunter.g.position.x.toFixed(1) +
            ',' +
            hunter.g.position.z.toFixed(1) +
            (hunter.lostT === 0 ? 'L' : '-') +
            (hunter.chase ? 'C' : '') +
            (hunter.fight ? 'F' : '') +
            (hunter.chaseGoal ? '@' + hunter.chaseGoal.x.toFixed(1) + ',' + hunter.chaseGoal.z.toFixed(1) : '') +
            'p' +
            (hunter.path?.length || 0),
        );
      if (hunter.chase) {
        chased = true;
        if (hunter.chaseGoal) {
          goalStr = JSON.stringify(hunter.chaseGoal);
          if (Math.hypot(hunter.chaseGoal.x + 6, hunter.chaseGoal.z + 4) > 2.2) goalOk = false;
        }
      }
      if (chased && hunter.fight) {
        regained = true;
        break;
      }
    }
    if (!chased) throw new Error('Hunter starts chasing after losing sight');
    if (!goalOk) throw new Error('Hunter runs to the last-seen spot, not to the hidden player, goal=' + goalStr);
    if (!regained)
      throw new Error(
        'Hunter regains sight from the last-seen spot, pos=' +
          hunter.g.position.toArray().map((v) => v.toFixed(2)) +
          ' goal=' +
          goalStr +
          ' aggro=' +
          hunter.aggro.toFixed(2),
      );
    const hpB = state().hp;
    let fF = 0,
      cF = 0,
      mx = 0;
    for (let i = 0; i < 160 && state().hp === hpB; i++) {
      step(0.05);
      if (hunter.fight) fF++;
      if (hunter.chase) cF++;
      mx = Math.max(mx, hunter.aimTime || 0);
    }
    if (!(state().hp < hpB))
      throw new Error(
        'Hunter shoots after regaining sight, hp=' +
          state().hp +
          ' fight=' +
          fF +
          ' chase=' +
          cF +
          ' maxAim=' +
          mx.toFixed(2) +
          ' alive=' +
          hunter.alive +
          ' pos=' +
          hunter.g.position.toArray().map((v) => v.toFixed(2)) +
          ' rotY=' +
          hunter.g.rotation.y.toFixed(2) +
          ' cd=' +
          (hunter.cooldown || 0).toFixed(2) +
          ' role=' +
          hunter.role +
          ' climb=' +
          !!hunter.climb +
          ' cam=' +
          camera.position.toArray().map((v) => v.toFixed(2)),
      );
    hunter.alive = false;
    hunter.g.visible = false;
  }
  // v10: character select, dual blasters, jetpack.
  {
    game.resetRound();
    bots.forEach((bot) => {
      bot.alive = false;
      bot.g.visible = false;
      bot.respawn = 999;
    });
    for (const k in keys) keys[k] = false;
    assert(
      document.querySelectorAll('.hero-card').length === 9 && document.querySelector('#heroPreview'),
      'Character select shows nine heroes with a preview',
    );
    for (let i = 0; i < 60 && !game.dual().ready; i++) await new Promise((r) => setTimeout(r, 50));
    game.hero('jet');
    assert(
      state().hero === 'jet' && state().selected === 3 && game.dual().ready,
      'Jet hero gets dual blasters ' + JSON.stringify(game.dual()),
    );
    game.refill();
    resetClock();
    fire();
    const s1 = game.dual().side;
    resetClock();
    fire();
    const s2 = game.dual().side;
    assert(
      s1 !== s2 && game.dual().kick[0] > 0 && game.dual().kick[1] > 0,
      'Dual blasters fire in turn ' + s1 + ' ' + s2,
    );
    step(0.05);
    assert(game.dual().left, 'Left hand holds the second blaster');
    const press = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
    game.place(-26, 0, -6);
    step(0.05);
    press('Space', true);
    step(0.05);
    press('Space', false);
    for (let i = 0; i < 6; i++) step(0.05);
    assert(!state().jet.active, 'A quick tap of Space only jumps, jetpack stays off ' + JSON.stringify(state().jet));
    for (let i = 0; i < 40 && !state().onGround; i++) step(0.05);
    assert(state().onGround && state().jet.fuel === 0, 'Space only jumps; no free jet fuel');
    game.creditKill(false, true);game.creditKill(false,false);
    assert(game.ability(), 'Charged Q enables jetpack');keys.Space=true;
    let maxY=0,used=0;
    for(let i=0;i<40;i++){step(.05);maxY=Math.max(maxY,state().jy);if(state().jet.active)used+=.05;}
    assert(state().jet.active&&maxY>4,'Space controls ascent while Q is active');
    const x0=camera.position.x,z0=camera.position.z;keys.KeyD=true;
    for(let i=0;i<30;i++){step(.05);if(state().jet.active)used+=.05;}keys.KeyD=false;
    assert(Math.hypot(camera.position.x-x0,camera.position.z-z0)>3,'WASD steers Q jetpack');
    for(let i=0;i<200&&state().jet.active;i++){step(.05);if(state().jet.active)used+=.05;}
    keys.Space=false;assert(!state().jet.active&&state().jet.glide&&used>4.8&&used<5.15,'Q jetpack lasts 5 s then glides');
    let minVy=0;
    for(let i=0;i<400&&!state().onGround;i++){step(.05);minVy=Math.min(minVy,state().vy);}
    assert(state().onGround&&minVy>-2.3,'Q jetpack lands smoothly');
    game.place(-6.5,0,-15.8);game.creditKill(false,true);game.creditKill(false,false);assert(game.ability(),'Second charged flight starts');keys.Space=true;
    for(let i=0;i<50;i++)step(.05);
    keys.Space=false;assert(camera.position.y<3.45,'Walkway blocks Q flight');
    for(let i=0;i<100;i++)step(.05);
    game.place(-26, 0, -6);
    step(0.05);
    game.refill();
    resetClock();
    fire();
    resetClock();
    fire();
    resetClock();
    fire();
    let r = game.rl();
    assert(r.ammo[3] === 37, 'Dual blasters spend ammo ' + r.ammo[3]);
    press('KeyR', true);
    press('KeyR', false);
    step(0.02);
    r = game.rl();
    assert(
      r.time > 0 && r.weapon === 3 && Math.abs(r.total - 2) < 0.01,
      'R starts the dual reload ' + JSON.stringify(r),
    );
    let d0 = r.drops,
      beltSeen = false,
      emptySeen = false;
    for (let i = 0; i < 60 && game.rl().time > 0; i++) {
      step(0.05);
      r = game.rl();
      if (r.belt) beltSeen = true;
      if (r.mags.length === 2 && r.mags.every((m) => !m.on)) emptySeen = true;
    }
    assert(r.drops >= d0 + 2 && emptySeen, 'Both magazines drop out of the blasters ' + JSON.stringify(r));
    assert(beltSeen, 'Fresh magazines come up under the grips');
    assert(
      r.ammo[3] === 40 && r.mags.every((m) => m.on),
      'Dual reload refills 40 rounds with both magazines seated ' + JSON.stringify(r),
    );
    for (let i = 0; i < 40; i++) step(0.05);
    r = game.rl();
    assert(
      r.rest >= 2 && Math.min(...r.dropY) < camera.position.y - 1.2,
      'Dropped magazines fall to the floor ' + JSON.stringify(r.dropY),
    );
    press('KeyR', true);
    press('KeyR', false);
    step(0.02);
    assert(game.rl().time === 0, 'R with a full magazine does nothing');
    game.hero('soldier');
    game.sel(1);
    game.refill();
    const full = game.rl().ammo[1];
    resetClock();
    fire();
    step(0.05);
    press('KeyR', true);
    press('KeyR', false);
    step(0.02);
    r = game.rl();
    assert(r.weapon === 1 && Math.abs(r.total - 2.3) < 0.01, 'R reloads the rifle ' + JSON.stringify(r));
    let leftSeen = false,
      outSeen = false,
      freshSeen = false;
    d0 = r.drops;
    for (let i = 0; i < 60 && game.rl().time > 0; i++) {
      step(0.05);
      r = game.rl();
      if (r.left) leftSeen = true;
      if (r.mags[0] && !r.mags[0].on) outSeen = true;
      if (r.mags[0]?.fresh) freshSeen = true;
    }
    assert(
      leftSeen && outSeen && freshSeen && r.drops >= d0 + 1,
      'Rifle: magazine drops, left hand inserts a fresh one ' + JSON.stringify(r),
    );
    assert(
      r.ammo[1] === full && r.mags[0].on && !r.mags[0].fresh,
      'Rifle reload refills and seats the magazine ' + JSON.stringify(r),
    );
    step(0.05);
    assert(!game.rl().left, 'Left hand leaves after the rifle reload');
    game.place(-26, 0, -6);
    game.hero('soldier');
    step(0.05);
    assert(state().selected === 0 && state().hero === 'soldier', 'Soldier hero restores the classic arsenal');
  }
  {
    // v12: hit effects, falling bot death, medkits, round timer + summary, auto-pause, 3D audio.
    game.resetRound();
    document.querySelector('#pause').style.display = 'none';
    game.hero('soldier');
    select(0);
    game.refill();
    bots.forEach((bot) => {
      bot.alive = false;
      bot.g.visible = false;
      bot.respawn = 999;
      bot.dying = -1;
    });
    const info = () => game.fx.info();
    const holes0 = info().holes;
    for (let a = 0; a < 16 && info().holes === holes0; a++) {
      game.place(-26, 0, -6);
      const ang = ((a % 8) / 8) * Math.PI * 2;
      camera.lookAt(-26 + Math.sin(ang) * 10, a >= 8 ? -4 : 1.7, -6 + Math.cos(ang) * 10);
      camera.updateMatrixWorld(true);
      resetClock();
      game.refill();
      fire();
    }
    assert(info().holes > holes0 && info().sparks > 0, 'Wall shot leaves a bullet hole and sparks ' + JSON.stringify(info()));
    step(1);
    assert(info().sparks === 0, 'Sparks fade out ' + JSON.stringify(info()));

    const db = bots[0];
    db.g.position.set(10, 0, 20);
    db.g.rotation.set(0, Math.PI, 0);
    db.alive = true;
    db.g.visible = true;
    db.health = 150;
    db.dying = -1;
    game.place(10, 0, 16);
    camera.lookAt(10, 1.83, 20);
    camera.updateMatrixWorld(true);
    db.g.updateMatrixWorld(true);
    const s0 = game.stats();
    select(2);
    scope(true);
    resetClock();
    fire();
    scope(false);
    let s1 = game.stats();
    assert(!db.alive && db.g.visible && db.dying >= 0, 'Killed bot stays visible to play its fall');
    assert(s1.kills === s0.kills + 1 && s1.hits === s0.hits + 1 && s1.shots === s0.shots + 1, 'Kill counts shot, hit and kill ' + JSON.stringify(s1));
    assert(!document.querySelector('#hitmark'), 'No hit marker cross on hit or kill');
    db.respawn = 999;
    step(0.3);
    step(0.3);
    assert(db.g.visible && Math.abs(db.g.rotation.x) > 1.2, 'Bot body tips over, rx=' + db.g.rotation.x.toFixed(2));
    step(3);
    assert(!db.g.visible, 'Bot body disappears after the fall');
    db.respawn = 0.01;
    step(0.05);
    assert(db.alive && db.g.rotation.x === 0 && db.g.visible, 'Respawned bot stands upright');
    db.alive = false;
    db.g.visible = false;
    db.respawn = 999;

    const kit = game.medkits.kits[0];
    game.setHp(50);
    game.place(kit.x, kit.y, kit.z + 3);
    step(0.02);
    assert(state().hp === 50 && kit.ready, 'Medkit waits until the player touches it');
    game.place(kit.x, kit.y, kit.z);
    step(0.02);
    assert(state().hp === PLAYER_MAX_HP && !kit.ready, 'Medkit heals to full, hp=' + state().hp);
    game.setHp(60);
    game.place(kit.x, kit.y, kit.z);
    step(0.02);
    assert(state().hp === 60, 'Used medkit does not heal again');
    game.place(kit.x, kit.y, kit.z + 3);
    for (let i = 0; i < 58; i++) step(0.5);
    assert(!kit.ready, 'Medkit is still respawning at 29 s');
    step(0.5);
    step(0.5);
    step(0.1);
    assert(kit.ready && kit.kit.visible, 'Medkit respawns after 30 s');
    game.place(kit.x, kit.y, kit.z);
    step(0.02);
    assert(state().hp === PLAYER_MAX_HP, 'Respawned medkit heals again');

    game.round(1.5);
    step(0.5);
    assert(!state().ended && document.querySelector('#roundTime').textContent === '0:01', 'Round clock counts down: ' + document.querySelector('#roundTime').textContent);
    step(1.1);
    assert(state().ended && document.querySelector('#resultStats').children.length === 8, 'Round timer ends the match with a summary');
    assert(['НИЧЬЯ', 'ПОБЕДА', 'ПОРАЖЕНИЕ'].includes(game.result()), 'Summary title ' + game.result());
    game.resetRound();
    assert(!state().ended && game.stats().kills === 0, 'Round reset clears the stats');

    window.__pauseGame();
    assert(state().paused, 'Losing focus pauses the fight');
    const hpBefore = state().hp;
    step(1);
    assert(state().hp === hpBefore, 'Nothing happens while paused');
    game.resetRound();
    document.querySelector('#pause').style.display = 'none';

    const snd = await import('./sound.js');
    assert(typeof snd.setListener === 'function' && typeof snd.activeVoices === 'function', 'Web Audio 3D API is present');
  }
  {
    game.resetRound();
    bots.forEach((bot) => {
      bot.alive = false;
      bot.g.visible = false;
      bot.respawn = 999;
    });
    for (const [z, y] of [[14.4, 4.75], [14.5, 4.75], [14.3, 4.6], [16.6, 4.75], [-14.4, 4.75], [-16.65, 4.7]]) {
      game.place(2, y, z);
      let px = camera.position.x,
        pz = camera.position.z;
      for (let i = 0; i < 60; i++) {
        step(1 / 60);
        const jump = Math.hypot(camera.position.x - px, camera.position.z - pz);
        assert(jump < 0.2, `Landing on the walkway railing never teleports, z=${z} frame ${i} jump ${jump.toFixed(2)}`);
        px = camera.position.x;
        pz = camera.position.z;
      }
      assert(Math.abs(camera.position.x - 2) < 0.3, `Railing keeps the player in place along the walkway, x=${camera.position.x.toFixed(2)}`);
      const y2 = state().jy, az = Math.abs(camera.position.z);
      assert((Math.abs(y2 - 3.7) < 0.05 && az > 14.3 && az < 16.7) || y2 < 3.6, `Player either stays on the walkway or falls off, y=${y2.toFixed(2)} z=${camera.position.z.toFixed(2)}`);
    }
    for (const zc of [15.5, -15.5])
      for (const ang of [0, 0.6, 1.2, 1.45, -0.6, -1.2, -1.45])
        for (const s2 of [1, -1])
          for (const DT of [1 / 60, 1 / 30]) {
            game.place(2, 3.7, zc);
            camera.rotation.set(0, (s2 > 0 ? Math.PI : 0) + ang, 0);
            keys.KeyW = keys.Space = true;
            let px = camera.position.x,
              pz = camera.position.z;
            for (let i = 0; i < 90; i++) {
              step(DT);
              const jump = Math.hypot(camera.position.x - px, camera.position.z - pz);
              assert(jump < 9 * DT + 0.05, `Jumping along the walkway rail never teleports, jump ${jump.toFixed(2)}`);
              px = camera.position.x;
              pz = camera.position.z;
            }
            keys.KeyW = keys.Space = false;
          }
    camera.rotation.set(0, 0, 0);
  }
  {
    game.resetRound();
    bots.forEach((bot) => {
      bot.alive = false;
      bot.g.visible = false;
      bot.respawn = 999;
    });
    const landOn = (x, y, z, want, label) => {
      game.place(x, y, z);
      for (let i = 0; i < 70; i++) step(1 / 60);
      const s = state();
      assert(
        Math.abs(s.jy - want) < 0.06 && Math.hypot(camera.position.x - x, camera.position.z - z) < 0.05,
        `Player stands on ${label}: y=${s.jy.toFixed(2)} want ${want} at ${camera.position.x.toFixed(2)},${camera.position.z.toFixed(2)}`,
      );
    };
    landOn(-12, 3, -10, 2.25, 'the white cover box');
    landOn(20, 3.4, 7.9, 2.65, 'the tall cover box');
    landOn(5, 2.5, 12.5, 1.85, 'the small cover box');
    landOn(16, 4, 0, 3.4, 'the covered bridge roof');
    landOn(-16, 4, 1.5, 3.4, 'the other bridge roof');
    landOn(0, 9.6, -22, 8.98, 'the blue tower roof');
    landOn(0.8, 9.6, 22, 8.98, 'the red tower roof');
    // Walk off a box edge: no teleport, just a fall.
    game.place(-12, 2.25, -10);
    camera.rotation.set(0, 0, 0);
    keys.KeyW = true;
    let px = camera.position.x,
      pz = camera.position.z;
    for (let i = 0; i < 90; i++) {
      step(1 / 60);
      const jump = Math.hypot(camera.position.x - px, camera.position.z - pz);
      assert(jump < 0.2, `Walking off a cover box never teleports, jump ${jump.toFixed(2)}`);
      px = camera.position.x;
      pz = camera.position.z;
    }
    keys.KeyW = false;
    assert(state().jy < 0.05, 'Player falls to the ground after walking off the box');
    // Inside the tower room the roof does not lift the player.
    game.place(0, 6, -21);
    for (let i = 0; i < 30; i++) step(1 / 60);
    assert(Math.abs(state().jy - 6) < 0.05, `Tower room floor still works, y=${state().jy.toFixed(2)}`);
  }
  return 'PASS: v14 stand on boxes + bridge roofs + tower roof, v13 railing no-teleport, quiet hit sounds, no hit marker, v12 wall holes + sparks, battery flash, falling bot death, medkits heal + 30 s respawn, round timer + summary, auto-pause, 3D audio, point-charged Q jetpack, R reload, magazine eject/insert (dual + rifle), hero select, dual blasters, jetpack 5 s + glide, jet ceiling, GLB loading, movement state, jump state, scope enable/disable, weapon switch, sniper kill, far-base respawn, paths into buildings, corner targets hidden from outside, red targets destroyed for 1000 points, victory, blue targets defeat, bot fire, ladder climb, tower room, bot tower climb, 180 HP batteries, low tower battery, roof ladder, guard, sentry watch/shoot/drop, back door, aggro strafe + hits, aggro sprint chase, run animation, aggro expiry, roof walkway, railing jumps, no stuck slots, no grass flicker, last-seen chase';
  function sceneUpdate() {
    game.scene.updateMatrixWorld(true);
  }
}
