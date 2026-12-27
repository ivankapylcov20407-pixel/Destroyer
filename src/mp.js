import{buildLmg}from'./echo-weapons.js';
import { buildPulseRifle } from './pulse-rifle.js';
import { buildSmg } from './smg.js';
import { createVoltOrb, transitDuration } from './volt-transit.js';
// Friend match client: WebSocket link to the /mp room plus the opponent's avatar.
import * as THREE from 'three';
import { buildNeonRig, animateNeon, setNeonWeapon, buildShotgun } from './neon.js';
import { SPECIAL_HEROES, SOLO_HEROES } from './roster.js';
import { buildSoloAgentHero } from './agent-heroes.js';
import { pinkSilhouette } from './solo-agents.js';
import { toon, part, limb, flameCone, buildBlaster, PALETTE, decorateHero } from './heroes.js';

export function connectMp(onMessage, onClose) {
  if (!/^https?:$/.test(location.protocol)) return null;
  let ws;
  try {
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/mp`);
  } catch {
    return null;
  }
  const net = {
    ws,
    team: null,
    send(o) {
      if (ws.readyState === 1) ws.send(JSON.stringify(o));
    },
    close() {
      net.closed = true;
      try {
        ws.close();
      } catch {}
    },
  };
  ws.onmessage = (e) => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    onMessage(m, net);
  };
  ws.onclose = () => !net.closed && onClose(net);
  return net;
}

// Opponent avatar: the same toon / cel-outline heroes as the character select, rigged for play
// (leg pivots, aim group with per-weapon arm poses), recoloured by team. +z is the front.
const TEAM_LOOK = {
  blue: { suit: 0x2f6fd6, suit2: 0x1c4c9e, glow: 0x33f5ff },
  red: { suit: 0xd8392b, suit2: 0x9e2216, glow: 0xff6a3c },
};

export function buildRifle(long) {
  const r = new THREE.Group(),
    body = toon(0x3a4350),
    glowM = toon(PALETTE.cyan, { e: 1 }),
    grey = toon(0x8a939c),
    dk = toon(PALETTE.black),
    wh = toon(PALETTE.white),
    or = toon(0xff6a1a, { e: 0.3 });
  const L = long ? 0.8 : 0.62,
    B = long ? 0.4 : 0.2;
  part(r, new THREE.BoxGeometry(0.08, 0.12, L), body, [0, 0, 0]);
  part(r, new THREE.BoxGeometry(0.085, 0.03, L * 0.65), glowM, [0, 0.07, 0.05], null, null, 0);
  part(r, new THREE.BoxGeometry(0.088, 0.06, 0.2), wh, [0, 0.005, L / 2 - 0.12], null, null, 0.012);
  part(r, new THREE.BoxGeometry(0.06, 0.16, 0.08), dk, [0, -0.12, -0.08], [0.25, 0, 0]);
  part(r, new THREE.BoxGeometry(0.05, 0.15, 0.1), dk, [0, -0.11, 0.1], [-0.2, 0, 0]);
  part(r, new THREE.BoxGeometry(0.07, 0.11, 0.2), body, [0, -0.02, -L / 2 - 0.08]);
  part(r, new THREE.CylinderGeometry(0.022, 0.022, B, 8), grey, [0, 0.01, L / 2 + B / 2], [Math.PI / 2, 0, 0]);
  part(r, new THREE.CylinderGeometry(0.032, 0.032, 0.05, 8), or, [0, 0.01, L / 2 + B], [Math.PI / 2, 0, 0], null, 0);
  if (long) {
    part(r, new THREE.CylinderGeometry(0.042, 0.042, 0.32, 10), dk, [0, 0.13, 0.02], [Math.PI / 2, 0, 0]);
    part(
      r,
      new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10),
      toon(PALETTE.cyan, { e: 1.5 }),
      [0, 0.13, 0.185],
      [Math.PI / 2, 0, 0],
      null,
      0,
    );
  }
  return r;
}

function armSet(parent, mats, hands, elbows) {
  const a = new THREE.Group();
  parent.add(a);
  [-1, 1].forEach((s, i) => {
    const sh = [s * 0.29, 0.05, 0],
      el = elbows[i],
      h = hands[i];
    limb(a, sh, el, 0.072, mats.suit);
    limb(a, el, h, 0.066, mats.suit);
    part(a, new THREE.SphereGeometry(0.078, 10, 8), mats.dark, el, null, null, 0.012);
    part(a, new THREE.SphereGeometry(0.068, 10, 8), mats.white, h);
  });
  return a;
}

function buildRig(jet, mats) {
  const root = new THREE.Group(),
    { suit, suit2, dark, white, skin, accent, metal, glow } = mats,
    helmetM = toon(jet ? PALETTE.yellow : 0xe8edf3, { flat: true }),
    flames = [];
  // Legs: pivots at the hip; suit thighs, white knee pads, chunky black boots with an accent band.
  const legs = [-1, 1].map((s) => {
    const p = new THREE.Group();
    p.position.set(s * 0.12, 0.5, 0);
    root.add(p);
    limb(p, [0, -0.02, 0], [0, -0.3, 0], 0.1, suit);
    part(p, new THREE.CylinderGeometry(0.106, 0.106, 0.03, 12), dark, [0, -0.07, 0], null, null, 0);
    part(p, new THREE.BoxGeometry(0.012, 0.12, 0.05), dark, [s * 0.1, -0.15, 0], null, null, 0);
    part(p, new THREE.BoxGeometry(0.12, 0.1, 0.05), white, [0, -0.22, 0.09]);
    part(p, new THREE.BoxGeometry(0.18, 0.14, 0.29), dark, [0, -0.43, 0.035]);
    part(p, new THREE.BoxGeometry(0.186, 0.03, 0.296), accent, [0, -0.36, 0.035], null, null, 0);
    part(p, new THREE.BoxGeometry(0.15, 0.02, 0.02), glow, [0, -0.45, 0.181], null, null, 0);
    return p;
  });
  // Torso: belt, short suit body, white chest plate with a glowing team stripe, collar, shoulder pads.
  const body = new THREE.Group();
  root.add(body);
  part(body, new THREE.BoxGeometry(0.42, 0.11, 0.28), dark, [0, 0.56, 0]);
  part(body, new THREE.BoxGeometry(0.08, 0.06, 0.02), accent, [0, 0.56, 0.145], null, null, 0);
  part(body, new THREE.CapsuleGeometry(0.2, 0.13, 4, 12), suit, [0, 0.78, 0], null, [1.1, 1, 0.76], 0.018);
  part(body, new THREE.BoxGeometry(0.3, 0.17, 0.06), white, [0, 0.84, 0.125], [-0.14, 0, 0], null, 0.012);
  part(body, new THREE.BoxGeometry(0.2, 0.026, 0.012), glow, [0, 0.82, 0.16], [-0.14, 0, 0], null, 0);
  part(body, new THREE.BoxGeometry(0.06, 0.04, 0.012), accent, [0.09, 0.885, 0.152], [-0.14, 0, 0], null, 0);
  part(body, new THREE.BoxGeometry(0.3, 0.12, 0.05), suit2, [0, 0.66, 0.12], null, null, 0.012);
  part(body, new THREE.TorusGeometry(0.12, 0.035, 8, 18), white, [0, 0.99, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    part(body, new THREE.SphereGeometry(0.105, 10, 8), suit, [s * 0.29, 0.97, 0]);
    part(
      body,
      new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      white,
      [s * 0.3, 0.99, 0],
      [0, 0, -s * 0.35],
      [1, 0.75, 1.1],
      0.014,
    );
    part(body, new THREE.BoxGeometry(0.05, 0.02, 0.12), glow, [s * 0.36, 1.03, 0], [0, 0, -s * 0.35], null, 0);
  }
  // Back: jetpack (tanks, straps, nozzles, flames, grille, antenna) or a soldier pack.
  if (jet) {
    part(body, new THREE.BoxGeometry(0.44, 0.44, 0.16), metal, [0, 0.84, -0.26]);
    for (const s of [-1, 1]) {
      part(body, new THREE.CylinderGeometry(0.095, 0.095, 0.5, 12), dark, [s * 0.14, 0.82, -0.4]);
      part(
        body,
        new THREE.SphereGeometry(0.095, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        dark,
        [s * 0.14, 1.07, -0.4],
        null,
        null,
        0,
      );
      for (const y of [0.68, 0.96])
        part(
          body,
          new THREE.TorusGeometry(0.1, 0.016, 6, 18),
          white,
          [s * 0.14, y, -0.4],
          [Math.PI / 2, 0, 0],
          null,
          0,
        );
      part(body, new THREE.CylinderGeometry(0.06, 0.085, 0.1, 12), metal, [s * 0.14, 0.52, -0.4]);
      const f = new THREE.Group();
      f.position.set(s * 0.14, 0.47, -0.4);
      f.add(flameCone(0.085, 0.55, false), flameCone(0.048, 0.34, true));
      f.traverse((o) => (o.raycast = () => {}));
      body.add(f);
      flames.push(f);
    }
    part(body, new THREE.BoxGeometry(0.38, 0.08, 0.2), dark, [0, 1.1, -0.3]);
    for (let i = 0; i < 5; i++)
      part(body, new THREE.BoxGeometry(0.014, 0.014, 0.17), metal, [-0.12 + i * 0.06, 1.147, -0.3], null, null, 0);
    part(body, new THREE.CylinderGeometry(0.007, 0.007, 0.44, 5), dark, [0.17, 1.36, -0.34], [0, 0, -0.12], null, 0);
    part(body, new THREE.SphereGeometry(0.022, 8, 6), toon(0xff3348, { e: 1.2 }), [0.197, 1.58, -0.34], null, null, 0);
  } else {
    part(body, new THREE.BoxGeometry(0.36, 0.4, 0.15), toon(0x39424f), [0, 0.82, -0.24]);
    part(body, new THREE.BoxGeometry(0.3, 0.1, 0.03), white, [0, 0.92, -0.33], null, null, 0.01);
    part(body, new THREE.BoxGeometry(0.22, 0.025, 0.012), glow, [0, 0.74, -0.322], null, null, 0);
    for (const s of [-1, 1]) part(body, new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), dark, [s * 0.2, 0.8, -0.26]);
    part(body, new THREE.CylinderGeometry(0.007, 0.007, 0.4, 5), dark, [-0.13, 1.2, -0.28], [0, 0, 0.12], null, 0);
    part(
      body,
      new THREE.SphereGeometry(0.02, 8, 6),
      toon(PALETTE.cyan, { e: 1.4 }),
      [-0.155, 1.4, -0.28],
      null,
      null,
      0,
    );
  }
  // Head (pivot at the neck, scaled 0.7x = -30% smaller visual & hitbox!): faceted helmet, face, side plates, crest.
  const head = new THREE.Group();
  head.position.y = 1.0;
  head.scale.setScalar(0.7);
  root.add(head);
  part(head, new THREE.IcosahedronGeometry(0.36, 1), helmetM, [0, 0.33, 0], null, [1, 0.93, 1.02], 0.02);
  part(head, new THREE.SphereGeometry(0.24, 14, 10), skin, [0, 0.2, 0.2], null, [1, 0.78, 0.75], 0);
  part(head, new THREE.TorusGeometry(0.04, 0.009, 4, 12, Math.PI), dark, [0, 0.12, 0.376], [0, 0, Math.PI], null, 0);
  for (const s of [-1, 1]) {
    part(head, new THREE.BoxGeometry(0.07, 0.2, 0.22), white, [s * 0.35, 0.32, -0.01], null, null, 0.015);
    part(
      head,
      new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12),
      glow,
      [s * 0.39, 0.32, -0.01],
      [0, 0, Math.PI / 2],
      null,
      0,
    );
  }
  part(head, new THREE.BoxGeometry(0.08, 0.06, 0.42), white, [0, 0.65, -0.02], null, null, 0.015);
  part(head, new THREE.BoxGeometry(0.084, 0.016, 0.3), glow, [0, 0.685, -0.02], null, null, 0);
  if (jet) {
    for (const s of [-1, 1]) {
      part(head, new THREE.TorusGeometry(0.1, 0.026, 8, 22), white, [s * 0.13, 0.36, 0.35]);
      part(
        head,
        new THREE.CylinderGeometry(0.088, 0.088, 0.04, 22),
        white,
        [s * 0.13, 0.36, 0.35],
        [Math.PI / 2, 0, 0],
        null,
        0,
      );
      part(
        head,
        new THREE.CylinderGeometry(0.048, 0.048, 0.012, 18),
        toon(0x1b2135),
        [s * 0.118, 0.35, 0.372],
        [Math.PI / 2, 0, 0],
        null,
        0,
      );
      part(
        head,
        new THREE.SphereGeometry(0.016, 8, 6),
        toon(PALETTE.white, { e: 0.6 }),
        [s * 0.13 + 0.02, 0.375, 0.381],
        null,
        null,
        0,
      );
    }
    const hair = toon(0xc72d16, { flat: true }),
      hair2 = toon(0xe24a1f, { flat: true });
    for (const s of [-1, 1]) {
      part(
        head,
        new THREE.ConeGeometry(0.055, 0.2, 5),
        hair,
        [s * 0.27, 0.12, 0.19],
        [0.15, 0, s * -0.25],
        null,
        0.012,
      );
      part(
        head,
        new THREE.ConeGeometry(0.045, 0.15, 5),
        hair2,
        [s * 0.22, 0.1, 0.25],
        [0.25, 0, s * -0.1],
        null,
        0.012,
      );
    }
    part(head, new THREE.TorusGeometry(0.075, 0.022, 6, 14), white, [0, 0.25, -0.38], [0.3, 0, 0], null, 0);
    part(head, new THREE.IcosahedronGeometry(0.11, 0), hair, [0, 0.17, -0.46], null, [1, 1.1, 1], 0.014);
    part(head, new THREE.IcosahedronGeometry(0.095, 0), hair2, [0, 0.03, -0.52], null, [1, 1.15, 1], 0.014);
    part(head, new THREE.ConeGeometry(0.075, 0.2, 5), hair, [0, -0.12, -0.54], [Math.PI + 0.2, 0, 0], null, 0.014);
  } else {
    part(head, new THREE.BoxGeometry(0.48, 0.11, 0.12), glow, [0, 0.36, 0.29], null, null, 0.015);
    part(head, new THREE.BoxGeometry(0.5, 0.03, 0.13), dark, [0, 0.43, 0.29], null, null, 0);
  }
  head.traverse((o) => o.isMesh && (o.userData.isHead = true));
  // Arms + weapons pitch with the aim; one arm pose per weapon type.
  const aim = new THREE.Group();
  aim.position.y = 0.92;
  root.add(aim);
  const poses = {
    dual: armSet(
      aim,
      mats,
      [
        [-0.27, -0.06, 0.36],
        [0.27, -0.06, 0.36],
      ],
      [
        [-0.37, -0.15, 0.14],
        [0.37, -0.15, 0.14],
      ],
    ),
    pistol: armSet(
      aim,
      mats,
      [
        [-0.01, -0.08, 0.43],
        [0.08, -0.06, 0.42],
      ],
      [
        [-0.3, -0.17, 0.2],
        [0.34, -0.17, 0.16],
      ],
    ),
    rifle: armSet(
      aim,
      mats,
      [
        [-0.05, -0.05, 0.56],
        [0.13, -0.12, 0.3],
      ],
      [
        [-0.3, -0.15, 0.27],
        [0.34, -0.17, 0.1],
      ],
    ),
  };
  const blasters = [-1, 1].map((s) => {
    const b = buildBlaster();
    b.scale.setScalar(1.25);
    b.position.set(s * 0.27, -0.04, 0.42);
    aim.add(b);
    return b;
  });
  const pistol = buildBlaster();
  pistol.scale.setScalar(1.25);
  pistol.position.set(0.05, -0.03, 0.47);
  aim.add(pistol);
  const rifle = buildRifle(false),
    sniper = buildRifle(true);
  for (const w of [rifle, sniper]) {
    w.position.set(0.06, -0.06, 0.42);
    aim.add(w);
  }
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  flash.raycast = () => {};
  flash.visible = false;
  aim.add(flash);
  root.scale.setScalar(1.19);
  const smg=buildSmg();smg.position.copy(rifle.position);smg.rotation.copy(rifle.rotation);smg.scale.copy(rifle.scale);aim.add(smg);
  const lmg=buildLmg();lmg.position.set(.05,-.06,.4);lmg.scale.setScalar(.85);aim.add(lmg);
  const dmr=buildPulseRifle();dmr.position.copy(rifle.position);dmr.rotation.copy(rifle.rotation);aim.add(dmr);
  return { root, legs, body, head, aim, poses, blasters, pistol, rifle, smg, dmr,lmg, sniper, flash, flames, dualSide: 0 };
}

// Agent characters have their own rounded 3D models. Preserve raycast hitboxes,
// including headshots, without replacing them with a generic soldier suit.
function buildAgentRig(name) {
  const root=new THREE.Group(),model=buildSoloAgentHero(name);
  model.scale.setScalar(1.19);
  model.traverse(o=>{if(o.isMesh&&!o.userData.isHead&&o.position.y>=1.16)o.userData.isHead=true;});
  root.add(model);
  const dummy=new THREE.Object3D();
  return {root,agentModel:model,legs:[],body:new THREE.Group(),head:new THREE.Group(),aim:new THREE.Group(),
    poses:{},blasters:[],pistol:dummy,rifle:dummy,sniper:dummy,flash:new THREE.Object3D(),
    flames:[],dualSide:0};
}
export const silentNetworkShot=(hero,weapon)=>(hero==='6luX4'&&weapon===10)||weapon===14;

export function createRemote(scene, id = 'remote') {
  const g = new THREE.Group();
  const parts = new THREE.Group();
  g.add(parts);
  const pink=pinkSilhouette();pink.visible=false;
  pink.traverse(o=>{if(o.isMesh){o.userData.remotePlayer=true;o.userData.remoteId=id;if(o.position.y>1.55)o.userData.isHead=true;}});
  parts.add(pink);
  // Crisp team ground ring + floating name/team badge so 2v2 allies & enemies are immediately readable!
  const teamRingMat = new THREE.MeshBasicMaterial({ color: 0x38a3ff, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const teamRing = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.70, 24), teamRingMat);
  teamRing.rotation.x = -Math.PI / 2;
  teamRing.position.y = 0.05;
  teamRing.raycast = () => {};
  g.add(teamRing);
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 256;
  badgeCanvas.height = 64;
  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: true, depthWrite: false });
  const badgeSprite = new THREE.Sprite(badgeMat);
  badgeSprite.scale.set(1.55, 0.39, 1);
  badgeSprite.position.set(0, 2.42, 0);
  badgeSprite.raycast = () => {};
  g.add(badgeSprite);
  const redrawBadge = (label, team) => {
    const ctx = badgeCanvas.getContext?.('2d');
    if (!ctx || typeof ctx.fillText !== 'function' || typeof ctx.clearRect !== 'function') return;
    ctx.clearRect(0, 0, 256, 64);
    const isBlue = team === 'blue';
    ctx.fillStyle = isBlue ? 'rgba(14, 48, 96, 0.82)' : 'rgba(98, 18, 30, 0.82)';
    ctx.fillRect(10, 12, 236, 40);
    ctx.strokeStyle = isBlue ? '#5cc2ff' : '#ff6b81';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 12, 236, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || (isBlue ? 'СИНИЙ' : 'КРАСНЫЙ'), 128, 33);
    badgeTex.needsUpdate = true;
  };
  const orb=createVoltOrb();orb.position.y=.9;orb.visible=false;g.add(orb);
  // Bastion Berserk Ultimate aura around opponent avatar so enemies clearly see he is in his ult!
  const berserkAura = new THREE.Group();
  const auraShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 2.05, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.34, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  auraShell.position.y = 1.05;
  const auraRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.045, 6, 28),
    new THREE.MeshBasicMaterial({ color: 0xffcf48, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  auraRing1.rotation.x = Math.PI / 2;
  auraRing1.position.y = 0.25;
  const auraRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.035, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0xff4d2e, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  auraRing2.rotation.x = Math.PI / 2.6;
  auraRing2.position.y = 1.25;
  berserkAura.add(auraShell, auraRing1, auraRing2);
  berserkAura.traverse((o) => (o.raycast = () => {}));
  berserkAura.visible = false;
  g.add(berserkAura);
  // 2-second golden respawn invulnerability dome shield (Gem Grab & Batteries)!
  const spawnShieldDome = new THREE.Group();
  spawnShieldDome.name = 'SpawnShieldDome';
  const shieldSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0xffd633, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  shieldSphere.position.y = 1.02;
  const shieldWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.18, 1),
    new THREE.MeshBasicMaterial({ color: 0xfff08a, wireframe: true, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  shieldWire.position.y = 1.02;
  const shieldBaseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.16, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe047, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  shieldBaseRing.rotation.x = -Math.PI / 2;
  shieldBaseRing.position.y = 0.06;
  spawnShieldDome.add(shieldSphere, shieldWire, shieldBaseRing);
  spawnShieldDome.traverse((o) => (o.raycast = () => {}));
  spawnShieldDome.visible = false;
  g.add(spawnShieldDome);
  const mats = {
    suit: toon(0x2f6fd6),
    suit2: toon(0x1c4c9e),
    dark: toon(PALETTE.black),
    white: toon(PALETTE.white),
    skin: toon(0xf4c7a5),
    accent: toon(0xff7a1a),
    metal: toon(0xa3adb8, { flat: true }),
    glow: toon(PALETTE.cyan, { e: 1.5 }),
  };
  const rigs = {};
  const getRig = (name) => {
    const type = name === 'jet' || SPECIAL_HEROES.includes(name) || SOLO_HEROES.includes(name) ? name : 'soldier';
    if (!rigs[type]) {
      const r = SOLO_HEROES.includes(type) ? buildAgentRig(type) : type === 'neon' ? buildNeonRig() : buildRig(type === 'jet', mats);
      if (type === 'neon') r.root.scale.setScalar(1.19);
      if (type !== 'neon' && !SOLO_HEROES.includes(type)) decorateHero(r.root, type);
      r.root.traverse(o => { if (o.isMesh) { o.userData.remotePlayer = true; o.userData.remoteId = id; } });
      rigs[type] = r;
    }
    return rigs[type];
  };
  let rig = getRig('soldier');
  parts.add(rig.root);
  let clock = 0;
  g.visible = false;
  scene.add(g);
  const applyVisualTeam = (team, label) => {
    const isSdFoe = typeof team === 'string' && team.startsWith('sd_');
    const L = TEAM_LOOK[team] || (isSdFoe ? TEAM_LOOK.red : TEAM_LOOK.blue);
    mats.suit.color.setHex(L.suit);
    mats.suit2.color.setHex(L.suit2);
    mats.glow.color.setHex(L.glow);
    mats.glow.emissive.setHex(L.glow);
    teamRingMat.color.setHex(team === 'blue' ? 0x38a3ff : 0xff4d6a);
    redrawBadge(label, team);
  };
  let lastVisualKey = '';
  const r = {
    id,
    name: '',
    g,
    head: rig.head,
    team: null,
    apparentTeam: null,
    hero: 'soldier',
    disguise: null,
    alive: false,
    moving: false,
    disguised:false,
    setDisguised(value){r.disguised=!!value;pink.visible=!!value&&r.alive;rig.root.visible=!value;teamRing.visible=!value;badgeSprite.visible=!value;},
    invulnerable:false,
    travel:null,
    startTransit(from,to,duration){r.travel={from:new THREE.Vector3(...from),to:new THREE.Vector3(...to),elapsed:0,duration:THREE.MathUtils.clamp(Number(duration)||transitDuration(new THREE.Vector3(...from).distanceTo(new THREE.Vector3(...to))),.22,.7)};r.invulnerable=true;},
    eye: new THREE.Vector3(0, 1.7, 30),
    target: null,
    snapBuf: [],
    stride: 0,
    flash: 0,
    setName(label) {
      r.name = label || '';
      if (!r.disguise) applyVisualTeam(r.team, r.name);
    },
    setBadgeVisible(v) {
      const hiddenState = !!(r.target?.tp || r.target?.inv || r.travel);
      badgeSprite.visible = !!v && !r.disguised && !hiddenState && r.alive;
      teamRing.visible = !!v && !r.disguised && !hiddenState && r.alive;
    },
    dispose() {
      scene.remove(g);
      badgeTex.dispose?.();
      badgeMat.dispose?.();
      teamRingMat.dispose?.();
    },
    setTeam(team) {
      r.team = team;
      r.apparentTeam = r.disguise?.t || team;
      applyVisualTeam(r.apparentTeam, r.disguise?.n || r.name);
    },
    setState(s) {
      if (!s) return;
      r.target = s;
      r.alive = !!s.a;
      r.invulnerable=!!s.tp||!!s.inv||!!s.si||!!r.travel;
      r.moving = !!s.m;
      if (s.h !== r.hero) r.hero = s.h;
      r.disguise = s.dg && typeof s.dg === 'object' ? s.dg : null;
      const visTeam = r.disguise?.t || r.team;
      const visName = r.disguise?.n || r.name;
      r.apparentTeam = visTeam;
      const vKey = `${visTeam}|${visName}`;
      if (vKey !== lastVisualKey) {
        lastVisualKey = vKey;
        applyVisualTeam(visTeam, visName);
      }
      if (!r.seen || !r.alive || r.snapNext) {
        r.snapNext = false;
        r.seen = true;
        r.snapBuf.length = 0;
        g.position.set(s.x, s.y, s.z);
        r.eye.set(s.x, s.ey, s.z);
      }
      // Timestamped ring buffer for silky-smooth jitter-buffered spectator camera (zero 20 Hz stepping!)
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const prevSnap = r.snapBuf[r.snapBuf.length - 1];
      if (prevSnap && Math.hypot(s.x - prevSnap.x, s.z - prevSnap.z) > 6.5) {
        r.snapBuf.length = 0;
      }
      r.snapBuf.push({
        t: nowMs,
        x: Number(s.x) || 0,
        y: Number(s.y) || 0,
        z: Number(s.z) || 0,
        ey: Number(s.ey) || 1.7,
        ry: Number(s.ry) || 0,
        pi: Number(s.pi) || 0,
        hp: Number(s.hp) || 100,
      });
      if (r.snapBuf.length > 20) r.snapBuf.shift();
    },
    sampleSpectatorPose(nowMs, delayMs = 115) {
      const buf = r.snapBuf;
      if (!buf.length) {
        const s = r.target;
        return {
          x: r.eye.x,
          y: Math.max(1.55, r.eye.y || 1.7),
          z: r.eye.z,
          yaw: s?.ry ?? ((g.rotation.y || 0) - Math.PI),
          pitch: s?.pi || 0,
          hp: Math.max(1, Math.round(s?.hp || 100)),
        };
      }
      if (buf.length === 1) {
        const a = buf[0];
        return { x: a.x, y: Math.max(1.55, a.ey), z: a.z, yaw: a.ry, pitch: a.pi, hp: Math.max(1, Math.round(a.hp)) };
      }
      const renderT = nowMs - delayMs;
      let i0 = 0;
      while (i0 + 1 < buf.length && buf[i0 + 1].t <= renderT) i0++;
      const a = buf[i0];
      const b = buf[Math.min(buf.length - 1, i0 + 1)];
      const span = Math.max(1, b.t - a.t);
      const u = THREE.MathUtils.clamp((renderT - a.t) / span, 0, 1);
      const dYaw = Math.atan2(Math.sin(b.ry - a.ry), Math.cos(b.ry - a.ry));
      return {
        x: a.x + (b.x - a.x) * u,
        y: Math.max(1.55, a.ey + (b.ey - a.ey) * u),
        z: a.z + (b.z - a.z) * u,
        yaw: a.ry + dYaw * u,
        pitch: a.pi + (b.pi - a.pi) * u,
        hp: Math.max(1, Math.round(b.hp)),
      };
    },
    shotFlash() {
      r.flash = 0.06;
      rig.dualSide = 1 - rig.dualSide;
    },
    triggerBibiSwing(dir = 1, dur = 0.567) {
      r.bibiSwingDir = dir < 0 ? -1 : 1;
      r.bibiSwingDur = Math.max(0.2, Number(dur) || 0.567);
      r.bibiSwing = r.bibiSwingDur;
    },
    triggerBarrelRoll(dur = 0.78) {
      r.barrelRollTime = Math.max(0.25, Number(dur) || 0.78);
    },
    update(dt) {
      const s = r.target;
      g.visible = !!s && r.alive && !r.spectatedHidden;
      if (!s) return;
      pink.visible=r.disguised&&r.alive;
      if(!r.alive)r.travel=null;
      if(r.travel){const t=r.travel;t.elapsed=Math.min(t.duration,t.elapsed+dt);const u=t.elapsed/t.duration;g.position.lerpVectors(t.from,t.to,u*u*(3-2*u));r.eye.set(g.position.x,g.position.y+1.7,g.position.z);parts.visible=false;orb.visible=true;orb.rotation.y+=dt*12;r.invulnerable=true;if(u>=1){r.travel=null;r.invulnerable=!!s.tp;}return;}
      const phased=!!s.tp, stealthed=!!s.inv, spawnProtected=!!s.si;
      parts.visible=!phased&&!stealthed;
      orb.visible=phased;
      if(stealthed)pink.visible=false;
      berserkAura.visible=!!s.bu&&r.alive&&!phased&&!stealthed;
      if(berserkAura.visible){
        auraRing1.rotation.z+=dt*3.8;
        auraRing2.rotation.y+=dt*5.2;
        auraRing2.position.y=1.05+Math.sin(clock*6)*0.25;
        auraShell.material.opacity=0.26+0.14*Math.sin(clock*9);
      }
      spawnShieldDome.visible=spawnProtected&&r.alive&&!phased&&!stealthed;
      if(spawnShieldDome.visible){
        shieldWire.rotation.y+=dt*1.8;
        shieldWire.rotation.x+=dt*0.7;
        shieldSphere.material.opacity=0.20+0.10*Math.sin(clock*10);
        shieldBaseRing.rotation.z-=dt*2.4;
      }
      r.invulnerable=phased||stealthed||spawnProtected;
      clock += dt;
      const k = 1 - Math.exp(-dt * 16);
      if (g.position.distanceTo(new THREE.Vector3(s.x, s.y, s.z)) > 5) g.position.set(s.x, s.y, s.z);
      else {
        g.position.x += (s.x - g.position.x) * k;
        g.position.y += (s.y - g.position.y) * k;
        g.position.z += (s.z - g.position.z) * k;
      }
      r.eye.set(g.position.x, g.position.y + (s.ey - s.y), g.position.z);
      const yaw = s.ry + Math.PI,
        d = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y));
      g.rotation.y += d * k;
      const visualHero = r.disguise?.h || r.hero;
      const want = getRig(visualHero);
      if (want !== rig) {
        parts.remove(rig.root);
        rig = want;
        parts.add(rig.root);
        r.head = rig.head;
      }
      rig.root.visible=!r.disguised;
      const neon = visualHero === 'neon';
      const slide = neon ? THREE.MathUtils.clamp(Number(s.sl) || 0, 0, 1) : 0;
      // Ctrl still compresses the avatar; the slide already lowers Neon's own rig.
      // Match the camera's 1.7 -> 0.82 slide height so it is not applied twice.
      const eyeHeight = neon ? THREE.MathUtils.lerp(1.7, 0.82, slide) : 1.7;
      const crouch = THREE.MathUtils.clamp((s.ey - s.y) / eyeHeight, 0.6, 1);
      parts.scale.set(1, crouch, 1);
      const pitch = -(s.pi || 0);
      const w = s.w | 0,
        pose = w === 3 ? 'dual' : w === 0 || w === 14 ? 'pistol' : 'rifle';
      for (const p in rig.poses) rig.poses[p].visible = p === pose;
      rig.blasters.forEach((b) => (b.visible = w === 3));
      rig.pistol.visible = w === 0 || w === 14;
      rig.rifle.visible = w === 1;
      if(rig.smg)rig.smg.visible=w===5;
      if(rig.dmr)rig.dmr.visible=w===6;
      if(rig.lmg)rig.lmg.visible=w===7;
      rig.sniper.visible = w === 2;
      if (visualHero === 'neon') setNeonWeapon(rig,w);
      const flying = !!s.j;
      r.stride += dt * (r.moving && !flying ? 10 : 0);
      if (rig.agentModel) {
        const normalBody = rig.agentModel.userData?.normalBody;
        const rollingBarrel = rig.agentModel.userData?.rollingBarrel;
        if (normalBody && rollingBarrel) {
          if ((r.barrelRollTime || 0) > 0) {
            r.barrelRollTime = Math.max(0, r.barrelRollTime - dt);
            normalBody.visible = false;
            rollingBarrel.visible = true;
            rollingBarrel.rotation.x += dt * 16.5;
          } else {
            normalBody.visible = true;
            rollingBarrel.visible = false;
          }
        }
        const sway=r.moving&&!flying&&!(r.barrelRollTime>0)?Math.sin(r.stride)*.025:0;
        rig.agentModel.rotation.z=sway;
        rig.agentModel.position.y=r.moving&&!flying&&!(r.barrelRollTime>0)?Math.abs(Math.sin(r.stride))*.035:0;
        const bat = rig.agentModel.userData?.bat;
        if (bat) {
          const rp = bat.userData?.restPos || [0.24, 0.86, 0.38];
          const rr = bat.userData?.restRot || [-0.25, -0.2, -0.45];
          if ((r.bibiSwing || 0) > 0) {
            r.bibiSwing = Math.max(0, r.bibiSwing - dt);
            const dur = r.bibiSwingDur || 0.567;
            const u = 1 - r.bibiSwing / dur;
            const dSign = r.bibiSwingDir || 1;
            // Wide visible back-and-forth horizontal bat swing across Bibi's front!
            const sweep = Math.sin(u * Math.PI);
            const arc = (u * 2 - 1) * dSign;
            bat.position.set(
              rp[0] - 0.24 + arc * 0.34,
              rp[1] + sweep * 0.10,
              rp[2] + sweep * 0.30,
            );
            bat.rotation.set(
              rr[0] + sweep * 0.85,
              rr[1] + arc * 1.45,
              rr[2] - dSign * sweep * 0.65,
            );
          } else {
            bat.position.set(rp[0], rp[1], rp[2]);
            bat.rotation.set(rr[0], rr[1], rr[2]);
          }
        }
      } else if (neon) {
        // Neon owns its hip/knee pivots and head/aim rest heights (1.36/1.02).
        // Resetting them to the soldier's 1.0/0.92 before damping keeps her hunched.
        animateNeon(rig, clock, slide, r.moving, dt, pitch);
      } else {
        rig.aim.rotation.x = pitch;
        rig.head.rotation.x = pitch * 0.45;
        const sw = Math.sin(r.stride);
        rig.legs.forEach((leg, i) => {
          const goal = flying ? (i ? 0.15 : 0.4) : r.moving ? sw * 0.75 * (i ? 1 : -1) : 0;
          leg.rotation.x += (goal - leg.rotation.x) * Math.min(1, dt * 18);
        });
        const bob = r.moving && !flying ? Math.abs(Math.sin(r.stride)) * 0.04 : Math.sin(clock * 2.2) * 0.008;
        rig.body.position.y = bob;
        rig.head.position.y = 1.0 + bob;
        rig.aim.position.y = 0.92 + bob;
        const lean = r.moving && !flying ? 0.07 : flying ? 0.12 : 0;
        rig.body.rotation.x += (lean - rig.body.rotation.x) * Math.min(1, dt * 10);
        rig.aim.rotation.z = r.moving && !flying ? Math.sin(r.stride) * 0.03 : 0;
        rig.flames.forEach((f, i) => {
          f.visible = flying;
          if (flying) {
            const q = 1 + Math.sin(clock * 31 + i * 2.1) * 0.14 + Math.sin(clock * 57 + i) * 0.08;
            f.scale.set(1 + (q - 1) * 0.4, q, 1 + (q - 1) * 0.4);
          }
        });
      }
      r.flash = Math.max(0, r.flash - dt);
      rig.flash.visible = r.flash > 0 && !silentNetworkShot(r.hero,w) && !r.disguised;
      if (rig.flash.visible) {
        if (w === 3) rig.flash.position.set(rig.dualSide ? 0.27 : -0.27, -0.01, 0.63);
        else if (w === 0) rig.flash.position.set(0.05, 0, 0.68);
        else if (w === 1) rig.flash.position.set(0.06, -0.05, 0.98);
        else if (w === 4) rig.flash.position.set(0.08, -0.06, 0.88);
        else rig.flash.position.set(0.06, -0.05, 1.27);
        rig.flash.scale.setScalar(0.8 + Math.random() * 0.5);
      }
    },
  };
  r.foeToken = { kind: 'remote', id, r };
  return r;
}

export function isRemoteMesh(o) {
  return !!o?.userData?.remotePlayer;
}

export function remoteIdOf(o) {
  return o?.userData?.remoteId || null;
}
