// Destraball ("Destraball" / Brawl Ball) mode & faithful 3D Football Stadium arena!
// Features:
// - 21x33 180°-symmetric stadium pitch matching the reference map: checkerboard emerald turf, white center circle,
//   recessed Red (+Z) & Blue (-Z) goals with white hex netting & invisible goal-line barriers, orange U-shaped crate walls,
//   silver metal stadium fences with green smiley caps, blue barrels, black tire stacks, flowering cacti, and lush bushes.
// - Single Soccer Ball spawned at exact center (0, 0): never gets stuck, never disappears, rolls strictly on the ground.
// - Dribbling (< 1.5 m pickup): player/bot carries ball at their feet (cannot shoot gun while dribbling!).
// - LMB kicks ball forward along crosshair (ground-only); X (Ultimate ready) unleashes a 3.5x-force ground Super Kick!
// - Crossing the invisible goal-line barrier scores a goal -> 2.2 s celebration -> everyone & ball reset to starting spots!
// - First team to 3 goals wins, or higher score after 7 minutes (420 s)!
import * as THREE from 'three';
import {
  BUSH_VISIBLE_DIST,
  BUSH_MAX_HP,
  buildBushBoundaryGeometry,
  buildBushPerimeterBorderGeometry,
  buildCutBushStumpMesh,
  buildOrganicBushMoundGeometry,
  buildTuftSheafGeometry,
  createBushBoundaryWallMaterial,
  createBushEdgeStalksMesh,
  updateBushEdgeStalksMesh,
  createStalkFieldMaterial,
  createBushLeafTexture,
} from './gem-grab.js';

export const BALL_TILE = 2.5;
export const BALL_COLS = 21;
export const BALL_ROWS = 33;
export const BALL_HALF_W = (BALL_COLS * BALL_TILE) / 2; // 26.25 m
export const BALL_HALF_L = (BALL_ROWS * BALL_TILE) / 2; // 41.25 m
export const BALL_CEIL_Y = 20.2;
export const BALL_MAX_FOOT_Y = 18.5;
export const DESTRABALL_DURATION = 420; // 7 minutes
export const DESTRABALL_WIN_GOALS = 3; // First to 3 goals wins!
export const BALL_MEDKIT_RESPAWN = 30.0; // 30-second corner medkit respawn!
export const BALL_RADIUS = 0.54;
export const BALL_PICKUP_DIST = 3.0; // Increased by +1.5 m (3.0 m pickup distance!)
export const BALL_NORMAL_KICK_SPEED = 22.0; // Ground kick speed (+10% over 20.0 m/s)
export const BALL_SUPER_KICK_MULT = 3.0;    // Ultimate X super-kick force multiplier (×3)!
export const BALL_SUPER_KICK_SPEED = BALL_NORMAL_KICK_SPEED * BALL_SUPER_KICK_MULT; // 66.0 m/s
export const BALL_FRICTION = 12.5; // Turf rolling deceleration (m/s^2)
export const GOAL_HALF_W = 6.25; // 5-tile open goal mouth (cols 8..12)
export const GOAL_LINE_Z = BALL_HALF_L - 2.35; // Invisible goal-line barrier at z = ±38.9 m
export const GOAL_BACK_Z = BALL_HALF_L + 3.2;  // Back of net (44.45 m)
export const GOAL_SPAWN_Z = 41.0; // Inside each team's goal cage (between GOAL_LINE_Z and GOAL_BACK_Z)

// Exact 21x33 180°-symmetric Brawl Ball stadium layout matching the uploaded reference map!
// Legend: G = lush green bush, W = orange stadium crate, F = silver metal stadium fence,
//         R = blue barrel, T = black tire stack, C = flowering cactus, M = center soccer ball, . = grass turf.
const DESTRABALL_UPPER_ROWS = [
  '.......T.....T.......', //  0 (Goal mouth open cols 8..12; cornermost cells cols 0 & 20 hold corner medkits!)
  'RRRGGGCT.....TCGGGRRR', //  1 (3 blue barrels in corners, bushes, cacti, goal tires)
  'GGGGGG.........GGGGGG', //  2
  'GGGG.............GGGG', //  3
  'GG....WWWWWWWWW....GG', //  4 (Iconic 9-wide orange U-wall shielding Red Goal!)
  'GG.GW.WGGGGGGGW.WG.GG', //  5 (Side orange crates + U-wall arms + bushes inside U)
  'GG.GG.W.......W.GG.GG', //  6 (Tips of U-wall)
  '...GG...........GG...', //  7 (3 Red spawn pads at cols 8, 10, 12!)
  '..R...............R..', //  8 (Outer flank blue barrels)
  '.....TGGGGGGGGGT.....', //  9 (Black tire corners + central bush ring top)
  '....FGGGGGGGGGGGF....', // 10 (Silver metal fence starts at col 4 & 16!)
  'G...FGGGGGGGGGGGF...G', // 11
  'G...FGGG.....GGGF...G', // 12
  'GG..FGGGR...RGGGF..GG', // 13 (Inner square blue barrels at cols 8 & 12!)
  'GG..FGGG.....GGGF..GG', // 14
  'GG..FGGG.....GGGF..GG', // 15
  'GG.WFGGG..M..GGGFW.GG', // 16 (Exact center Soccer Ball 'M' + side orange crates!)
];

export const DESTRABALL_GRID = [
  ...DESTRABALL_UPPER_ROWS,
  ...DESTRABALL_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

// Map 2 ("Перекрёсток") — 21x33 180°-symmetric Brawl Ball pitch matching reference image!
// Uses 'L' for warm wooden log fences (NOT grey metal fences!) and 'W' for warm wooden crates!
const DESTRABALL_MAP2_UPPER_ROWS = [
  '.......W.....W.......', //  0 (Goal mouth open cols 8..12)
  '..WG.............WW..', //  1 (Top-left crate+bush, top-right 2x2 crates)
  '..WG.............WW..', //  2
  '......GGGG..GGGG.....', //  3 (Twin bush strips behind goal-front wooden fences)
  '......LLLL..LLLL.....', //  4 (Twin 4-wide warm wooden log fences)
  '.....................', //  5
  '.....................', //  6
  '................GGGG.', //  7 (Right flank bushes behind wooden fence)
  'LLLL.....WWW....LLLL.', //  8 (Left wooden fence, center 3-crate shield, right wooden fence)
  '..R...............R..', //  9 (Wooden barrels tucked under flank fences)
  '......GGG............', // 10 (Mid-left bushes above barrels)
  '......RR......WG.....', // 11 (Twin barrels left, crate+bush right)
  '..GG..........WG.....', // 12 (Windmill bush/crate S-bends)
  '..GG..........WG.....', // 13
  '..GGLL........WGGGG..', // 14
  '..GGGGW.......LLLLG..', // 15
  '.....GW...M......GG..', // 16 (Center soccer ball 'M')
];

export const DESTRABALL_MAP2_GRID = [
  ...DESTRABALL_MAP2_UPPER_ROWS,
  ...DESTRABALL_MAP2_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const DESTRABALL_MAPS = {
  map1: { id: 'map1', name: 'СТАДИОН', grid: DESTRABALL_GRID },
  map2: { id: 'map2', name: 'ПЕРЕКРЁСТОК', grid: DESTRABALL_MAP2_GRID },
};

export const ballTileToWorld = (col, row) => ({
  x: (col - 10) * BALL_TILE,
  z: (16 - row) * BALL_TILE, // Row 0 = +40 (Red north goal), Row 16 = 0 (Center), Row 32 = -40 (Blue south goal)
});

function createStadiumTurfTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#2f9e4c', '#268a40'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = cols[(x + y) % 2];
      g.fillRect(x * 128, y * 128, 128, 128);
      for (let k = 0; k < 24; k++) {
        const px = x * 128 + ((k * 37 + y * 53) % 120) + 4;
        const py = y * 128 + ((k * 61 + x * 29) % 120) + 4;
        g.fillStyle = k % 2 === 0 ? 'rgba(130, 245, 130, 0.10)' : 'rgba(14, 68, 28, 0.12)';
        g.fillRect(px, py, 4, 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(BALL_COLS / 2, BALL_ROWS / 2);
  return tex;
}

function createOrangeCrateTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffb94d');
  grad.addColorStop(0.35, '#f29024');
  grad.addColorStop(1, '#c76114');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(112, 42, 6, 0.55)';
  g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 240);
  g.strokeStyle = 'rgba(255, 232, 168, 0.35)';
  g.lineWidth = 5;
  g.strokeRect(22, 22, 212, 212);
  // Subtle crate plank bolts
  g.fillStyle = '#7c2e0a';
  for (const [bx, by] of [[38, 38], [218, 38], [38, 218], [218, 218]]) {
    g.beginPath(); g.arc(bx, by, 8, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHexNetTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(240, 250, 255, 0.88)';
  g.lineWidth = 3.2;
  const r = 16;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < 6; row++) {
    for (let col = -1; col < 7; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  return tex;
}

function createSoccerBallTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#18202c';
  const spots = [
    [32, 32], [96, 32], [160, 32], [224, 32],
    [64, 64], [128, 64], [192, 64], [0, 64], [256, 64],
    [32, 96], [96, 96], [160, 96], [224, 96],
  ];
  for (const [sx, sy] of spots) {
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = sx + Math.cos(a) * 14;
      const py = sy + Math.sin(a) * 14;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBallBeaconTexture(ringColor, arrowColor) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 128, 160);

  // Soft outer glow halo around top icon
  const rad = g.createRadialGradient(64, 54, 18, 64, 54, 52);
  rad.addColorStop(0, ringColor);
  rad.addColorStop(0.58, ringColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.55;
  g.fillStyle = rad;
  g.beginPath();
  g.arc(64, 54, 52, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // High-contrast dark backdrop + colored outer ring
  g.fillStyle = '#0a121c';
  g.beginPath();
  g.arc(64, 54, 41, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = ringColor;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(64, 54, 37, 0, Math.PI * 2);
  g.stroke();

  // Crisp soccer ball inside the badge
  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.arc(64, 54, 28, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#141c28';
  const drawPent = (cx, cy, r) => {
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  };
  drawPent(64, 54, 10.5);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    drawPent(64 + Math.cos(a) * 23, 54 + Math.sin(a) * 23, 7.2);
  }
  g.strokeStyle = '#141c28';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(64, 54, 28, 0, Math.PI * 2);
  g.stroke();

  // Bold downward pointer chevron aiming straight at the ball
  g.fillStyle = arrowColor;
  g.strokeStyle = '#081018';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(64, 148);
  g.lineTo(42, 108);
  g.lineTo(86, 108);
  g.closePath();
  g.fill();
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGoalStructure(zSign, teamColorHex, netMat, postTex) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: teamColorHex,
    map: postTex || null,
    roughness: 0.55,
    metalness: 0.12,
  });
  const w = GOAL_HALF_W * 2; // 12.5 m
  const h = 4.6;
  const d = GOAL_BACK_Z - GOAL_LINE_Z; // ~5.5 m
  const lineZ = zSign * GOAL_LINE_Z;
  const midZ = lineZ + zSign * (d * 0.5);
  const backZ = lineZ + zSign * d;

  // Heavy solid goalposts & crossbar (added to mapSolids so Tesak's grappling hook latches onto them cleanly!)
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.68, h, 0.68), frameMat);
  postL.position.set(-GOAL_HALF_W - 0.3, h / 2, lineZ);
  postL.castShadow = true;
  postL.receiveShadow = true;
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.68, h, 0.68), frameMat);
  postR.position.set(GOAL_HALF_W + 0.3, h / 2, lineZ);
  postR.castShadow = true;
  postR.receiveShadow = true;
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(w + 1.28, 0.72, 0.72), frameMat);
  crossbar.position.set(0, h + 0.2, lineZ);
  crossbar.castShadow = true;
  crossbar.receiveShadow = true;
  const backBar = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.52, 0.52), frameMat);
  backBar.position.set(0, h * 0.88, backZ);
  const sideBarL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, d), frameMat);
  sideBarL.position.set(-GOAL_HALF_W - 0.3, h * 0.94, midZ);
  const sideBarR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, d), frameMat);
  sideBarR.position.set(GOAL_HALF_W + 0.3, h * 0.94, midZ);
  const solidParts = [postL, postR, crossbar, backBar, sideBarL, sideBarR];
  g.add(...solidParts);

  // Hexagonal stadium netting (back, top, left, right — non-blocking for raycasts)
  const backNet = new THREE.Mesh(new THREE.PlaneGeometry(w, h), netMat);
  backNet.position.set(0, h / 2, backZ);
  const topNet = new THREE.Mesh(new THREE.PlaneGeometry(w, d), netMat);
  topNet.rotation.x = Math.PI / 2;
  topNet.position.set(0, h * 0.96, midZ);
  const leftNet = new THREE.Mesh(new THREE.PlaneGeometry(d, h), netMat);
  leftNet.rotation.y = Math.PI / 2;
  leftNet.position.set(-GOAL_HALF_W - 0.15, h / 2, midZ);
  const rightNet = new THREE.Mesh(new THREE.PlaneGeometry(d, h), netMat);
  rightNet.rotation.y = -Math.PI / 2;
  rightNet.position.set(GOAL_HALF_W + 0.15, h / 2, midZ);

  // Crisp glowing goal-line chalk strip + faint translucent goal-barrier curtain on the turf
  const chalkLine = new THREE.Mesh(
    new THREE.PlaneGeometry(w, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
  );
  chalkLine.rotation.x = -Math.PI / 2;
  chalkLine.position.set(0, 0.04, lineZ);
  const barrierShimmer = new THREE.Mesh(
    new THREE.PlaneGeometry(w, 2.2),
    new THREE.MeshBasicMaterial({
      color: teamColorHex,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  barrierShimmer.position.set(0, 1.1, lineZ);
  const nonSolidParts = [backNet, topNet, leftNet, rightNet, chalkLine, barrierShimmer];
  for (const m of nonSolidParts) m.raycast = () => {};
  g.add(...nonSolidParts);

  return { g, solidParts };
}

function buildBlueBarrelMesh(barrelMat, rimMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.60, 1.65, 14), barrelMat);
  body.position.y = 0.825;
  body.castShadow = true;
  body.receiveShadow = true;
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 6, 16), rimMat);
  r1.rotation.x = Math.PI / 2;
  r1.position.y = 0.42;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 6, 16), rimMat);
  r2.rotation.x = Math.PI / 2;
  r2.position.y = 1.24;
  g.add(body, r1, r2);
  return { g, body };
}

function buildTireStackMesh(tireMat) {
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 1.55, 14), tireMat);
  cyl.position.y = 0.775;
  cyl.visible = false; // clean raycast solid proxy
  g.add(cyl);
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.25, 10, 18), tireMat);
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.26 + i * 0.50;
    t.castShadow = true;
    t.receiveShadow = true;
    t.raycast = () => {};
    g.add(t);
  }
  return { g, body: cyl };
}

function buildCactusMesh(bodyMat, flowerMat) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.55, 10), bodyMat);
  trunk.position.y = 0.78;
  trunk.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), bodyMat);
  cap.position.y = 1.55;
  const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), flowerMat);
  flower.position.y = 1.98;
  g.add(trunk, cap, flower);
  return { g, trunk };
}

function segIntersectsBox2D(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const clip = (p, q) => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  return (
    clip(-dx, ax - minX) &&
    clip(dx, maxX - ax) &&
    clip(-dz, az - minZ) &&
    clip(dz, maxZ - az)
  );
}

function segIntersectsBox3D(from, to, minX, maxX, minY, maxY, minZ, maxZ) {
  let tmin = 0, tmax = 1;
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  for (const [oVal, dVal, mn, mx] of [
    [from.x, dx, minX, maxX],
    [from.y, dy, minY, maxY],
    [from.z, dz, minZ, maxZ],
  ]) {
    if (Math.abs(dVal) < 1e-8) {
      if (oVal < mn || oVal > mx) return null;
    } else {
      let t1 = (mn - oVal) / dVal;
      let t2 = (mx - oVal) / dVal;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin;
}

export function createDestraballMode(o) {
  const root = new THREE.Group();
  root.name = 'DestraballStadium';
  root.visible = false;

  const tierFastGroup = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(tierFastGroup, tierBalancedGroup, tierHighGroup);

  const mapSolids = [];
  const mapColliders = [];
  const obstacleColliders = []; // Inner pitch obstacles for ball bounce (excludes outer goal mouth walls!)
  const bushBoxes = [];
  const bushCores = [];
  const floodlightHalos = [];
  const crowdSpecs = []; // [{ x, baseY, z, yaw, team, phase, speed }]
  const crowdFlags = []; // [{ mesh, baseRotZ, team, phase }]
  let crowdBodyMesh = null;
  let crowdHeadMesh = null;
  let crowdArmLMesh = null;
  let crowdArmRMesh = null;
  const crowdDummy = new THREE.Object3D();
  let stalkFieldMesh = null;
  let stalkFieldMat = null;
  let bushMoundMesh = null;
  let bushMoundMat = null;
  let bushWallMesh = null;
  let bushWallMat = null;
  let bushEdgeStalkMesh = null;
  let bushEdgeStalkMat = null;
  let bushBorderLine = null;
  let stalkMaxCount = 0;
  const medkitPickups = [];

  // Camera-centered distance curtain for long bush corridors (> 5.0 m); smooth outer bushWallMesh seals the exact bush edge!
  const cameraBushRig = new THREE.Group();
  const cameraBushLayers = [
    { r: 4.98, base: 0.14, order: 58 },
    { r: 5.14, base: 0.36, order: 59 },
    { r: 5.32, base: 0.72, order: 60 },
    { r: 5.58, base: 0.99, order: 61 },
  ].map(({ r, base, order }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0f4d20,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
    mesh.renderOrder = order;
    mesh.raycast = () => {};
    mesh.frustumCulled = false;
    cameraBushRig.add(mesh);
    return { mat, base };
  });
  cameraBushRig.visible = false;

  const turfTex = createStadiumTurfTexture();
  const crateTex = createOrangeCrateTexture();
  const netTex = createHexNetTexture();
  const ballTex = createSoccerBallTexture();
  const bushTex = createBushLeafTexture();
  const beaconTexFree = createBallBeaconTexture('#ffe854', '#ffffff');
  const beaconTexBlue = createBallBeaconTexture('#38b6ff', '#7ce0ff');
  const beaconTexRed = createBallBeaconTexture('#ff4d6a', '#ff8598');

  const turfMat = new THREE.MeshStandardMaterial({
    color: turfTex ? 0xffffff : 0x2c9646,
    map: turfTex || null,
    roughness: 0.86,
    metalness: 0.03,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    color: crateTex ? 0xffffff : 0xf29024,
    map: crateTex || null,
    roughness: 0.55,
    metalness: 0.08,
  });
  const fenceMat = new THREE.MeshStandardMaterial({
    color: 0xaab6d4,
    roughness: 0.34,
    metalness: 0.62,
  });
  const fenceCapMat = new THREE.MeshStandardMaterial({
    color: 0x74e842,
    emissive: 0x247a14,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x4862e8,
    roughness: 0.44,
    metalness: 0.22,
  });
  const barrelRimMat = new THREE.MeshStandardMaterial({
    color: 0x2d3e9e,
    roughness: 0.38,
    metalness: 0.45,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f38,
    roughness: 0.88,
    metalness: 0.08,
  });
  const perimeterMat = new THREE.MeshStandardMaterial({
    color: 0x234c68,
    roughness: 0.65,
    metalness: 0.18,
  });
  const bushCoreMat = new THREE.MeshStandardMaterial({
    color: 0x1e8c34,
    map: bushTex || null,
    roughness: 0.86,
  });
  const cactusBodyMat = new THREE.MeshStandardMaterial({ color: 0x2ec042, roughness: 0.68 });
  const cactusFlowerMat = new THREE.MeshStandardMaterial({ color: 0xff4048, emissive: 0x701014, emissiveIntensity: 0.4 });
  const netMat = new THREE.MeshBasicMaterial({
    color: 0xf4fbff,
    map: netTex || null,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // ── SINGLE SOCCER BALL 3D RIG ──
  const ballGroup = new THREE.Group();
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 20, 16),
    new THREE.MeshStandardMaterial({
      color: ballTex ? 0xffffff : 0xf4f7fa,
      map: ballTex || null,
      roughness: 0.32,
      metalness: 0.08,
    }),
  );
  ballMesh.castShadow = true;
  const ballRingMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ballRing = new THREE.Mesh(new THREE.RingGeometry(BALL_RADIUS + 0.10, BALL_RADIUS + 0.28, 28), ballRingMat);
  ballRing.rotation.x = -Math.PI / 2;
  ballRing.position.y = -BALL_RADIUS + 0.045;
  const ballSuperGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffd633,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ballSuperGlow = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS * 1.38, 16, 12), ballSuperGlowMat);

  // Always-visible overhead ball beacon (floats above bushes with depthTest: false so ball is ALWAYS trackable!)
  const ballBeaconMat = new THREE.SpriteMaterial({
    map: beaconTexFree || null,
    color: beaconTexFree ? 0xffffff : 0xffe854,
    transparent: true,
    opacity: 0.96,
    depthTest: false,
    depthWrite: false,
    fog: false,
  });
  const ballBeaconSprite = new THREE.Sprite(ballBeaconMat);
  ballBeaconSprite.position.set(0, 2.95, 0);
  ballBeaconSprite.scale.set(1.5, 1.85, 1);
  ballBeaconSprite.renderOrder = 120;
  ballBeaconSprite.frustumCulled = false;

  // Vertical glowing tether line from ball up to the overhead beacon
  const ballTetherMat = new THREE.MeshBasicMaterial({
    color: 0xffe854,
    transparent: true,
    opacity: 0.34,
    depthTest: false,
    depthWrite: false,
    fog: false,
  });
  const ballTether = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, 2.15, 8), ballTetherMat);
  ballTether.position.set(0, 1.32, 0);
  ballTether.renderOrder = 118;
  ballTether.frustumCulled = false;

  ballGroup.add(ballMesh, ballRing, ballSuperGlow, ballTether, ballBeaconSprite);
  ballGroup.traverse((m) => (m.raycast = () => {}));

  // ── STATE ──
  let active = false;
  let built = false;
  let ageClock = 0;
  let currentTier = 'balanced';
  let goals = { blue: 0, red: 0 };
  let winnerTeam = null;
  let celebrationTimer = 0;
  let lastScorerTeam = null;
  let lastScorerName = '';
  const celebrationFx = [];
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);
  const vCamFwd = new THREE.Vector3();
  const vToBall = new THREE.Vector3();
  const vBallEye = new THREE.Vector3();

  const ball = {
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    carrierUid: null,
    carrierTeam: null,
    lastKickerUid: null,
    lastTouchUid: null,
    lastTouchByTeam: { blue: null, red: null },
    pickupGrace: 0,
    superTrailTime: 0,
  };

  const getRemotes = () => (o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []));
  const localUid = () => o.localUid?.() || 'local';

  let builtMapId = null;
  function buildArenaGeometry(mapId = 'map1') {
    if (built && builtMapId === mapId) return;
    if (built) {
      for (const ch of [...root.children]) {
        if (ch !== ballMesh && ch !== ballShadow && ch !== kickPreviewGroup && ch !== cameraBushRig) {
          root.remove(ch);
        }
      }
      mapSolids.length = 0;
      mapColliders.length = 0;
      bushBoxes.length = 0;
      medkitPickups.length = 0;
      bushMoundMesh = null;
      stalkFieldMesh = null;
      bushWallMesh = null;
      bushBorderLine = null;
      bushEdgeStalkMesh = null;
    }
    built = true;
    builtMapId = mapId;
    const activeGrid = (DESTRABALL_MAPS[mapId] || DESTRABALL_MAPS.map1).grid;

    // 1. Lush Stadium Grass Pitch (extends into both recessed goal cages!)
    const pitch = new THREE.Mesh(
      new THREE.BoxGeometry(BALL_HALF_W * 2 + 2, 0.4, (GOAL_BACK_Z + 1.5) * 2),
      turfMat,
    );
    pitch.position.set(0, -0.2, 0);
    pitch.receiveShadow = true;
    root.add(pitch);
    mapSolids.push(pitch);

    // Crisp White Stadium Field Markings (midfield line, center circle, penalty arcs)
    const chalkMat = new THREE.MeshBasicMaterial({ color: 0xeaffef, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const midLine = new THREE.Mesh(new THREE.PlaneGeometry(BALL_HALF_W * 2 - 1.5, 0.24), chalkMat);
    midLine.rotation.x = -Math.PI / 2;
    midLine.position.set(0, 0.03, 0);
    midLine.raycast = () => {};
    const centerCircle = new THREE.Mesh(new THREE.RingGeometry(4.4, 4.66, 40), chalkMat);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.set(0, 0.03, 0);
    centerCircle.raycast = () => {};
    const centerDot = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), chalkMat);
    centerDot.rotation.x = -Math.PI / 2;
    centerDot.position.set(0, 0.035, 0);
    centerDot.raycast = () => {};
    root.add(midLine, centerCircle, centerDot);

    // 2. Perimeter Stadium Boards (split along north/south ends to leave the 12.5 m wide goal mouths open!)
    const wallH = 6.2;
    const endWingW = BALL_HALF_W - GOAL_HALF_W; // 20.0 m each side of goal
    const endWingCenterX = GOAL_HALF_W + endWingW * 0.5;
    const perims = [
      // East & West side walls
      { x: BALL_HALF_W + 1.0, z: 0, w: 2.0, d: BALL_HALF_L * 2 + 4 },
      { x: -BALL_HALF_W - 1.0, z: 0, w: 2.0, d: BALL_HALF_L * 2 + 4 },
      // North (Red end) left & right wings flanking Red Goal mouth
      { x: -endWingCenterX, z: BALL_HALF_L + 1.0, w: endWingW + 2, d: 2.0 },
      { x: endWingCenterX, z: BALL_HALF_L + 1.0, w: endWingW + 2, d: 2.0 },
      // South (Blue end) left & right wings flanking Blue Goal mouth
      { x: -endWingCenterX, z: -BALL_HALF_L - 1.0, w: endWingW + 2, d: 2.0 },
      { x: endWingCenterX, z: -BALL_HALF_L - 1.0, w: endWingW + 2, d: 2.0 },
      // Goal back walls (keeps players & ball inside the stadium net)
      { x: 0, z: GOAL_BACK_Z + 0.8, w: GOAL_HALF_W * 2 + 2.5, d: 1.6 },
      { x: 0, z: -GOAL_BACK_Z - 0.8, w: GOAL_HALF_W * 2 + 2.5, d: 1.6 },
      // Goal side walls (between BALL_HALF_L and GOAL_BACK_Z)
      { x: -GOAL_HALF_W - 0.8, z: (BALL_HALF_L + GOAL_BACK_Z) * 0.5, w: 1.6, d: GOAL_BACK_Z - BALL_HALF_L + 1 },
      { x: GOAL_HALF_W + 0.8, z: (BALL_HALF_L + GOAL_BACK_Z) * 0.5, w: 1.6, d: GOAL_BACK_Z - BALL_HALF_L + 1 },
      { x: -GOAL_HALF_W - 0.8, z: -(BALL_HALF_L + GOAL_BACK_Z) * 0.5, w: 1.6, d: GOAL_BACK_Z - BALL_HALF_L + 1 },
      { x: GOAL_HALF_W + 0.8, z: -(BALL_HALF_L + GOAL_BACK_Z) * 0.5, w: 1.6, d: GOAL_BACK_Z - BALL_HALF_L + 1 },
    ];
    for (const pr of perims) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pr.w, wallH, pr.d), perimeterMat);
      m.position.set(pr.x, wallH / 2, pr.z);
      m.receiveShadow = true;
      root.add(m);
      mapSolids.push(m);
      mapColliders.push({ x: pr.x, z: pr.z, hw: pr.w / 2, hd: pr.d / 2, y1: wallH, perim: true });
    }
    // Invisible ceiling for grappling hooks
    const ceilMesh = new THREE.Mesh(
      new THREE.BoxGeometry(BALL_HALF_W * 2 + 6, 0.8, (GOAL_BACK_Z + 4) * 2),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    ceilMesh.position.set(0, BALL_CEIL_Y + 0.4, 0);
    ceilMesh.userData.isCeiling = true;
    root.add(ceilMesh);
    mapSolids.push(ceilMesh);

    // Recessed Red (+Z) & Blue (-Z) Goals with hex nets, solid hookable goalposts & invisible goal-line barriers!
    const redGoal = buildGoalStructure(1, 0xe63946, netMat, crateTex);
    const blueGoal = buildGoalStructure(-1, 0x268aff, netMat, crateTex);
    root.add(redGoal.g, blueGoal.g);
    mapSolids.push(...redGoal.solidParts, ...blueGoal.solidParts);

    // Bright Stadium Sun Fill Light
    root.add(new THREE.HemisphereLight(0xeef8ff, 0x2d7a42, 0.58));

    // 3. Team Spawn Pads INSIDE each team's goal cage (3 Red in Red Goal +Z, 3 Blue in Blue Goal -Z!)
    for (const team of ['red', 'blue']) {
      const z = team === 'red' ? GOAL_SPAWN_Z : -GOAL_SPAWN_Z;
      const col = team === 'red' ? 0xe63946 : 0x2699ff;
      const padMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false });
      const ringMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.90, side: THREE.DoubleSide, depthWrite: false });
      for (const sx of [-3.0, 0, 3.0]) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), padMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(sx, 0.035, z);
        disc.raycast = () => {};
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.12, 24), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(sx, 0.04, z);
        ring.raycast = () => {};
        root.add(disc, ring);
      }
    }

    // 4. Parse EVERY tile of DESTRABALL_GRID!
    const crateGeo = new THREE.BoxGeometry(BALL_TILE - 0.08, 2.25, BALL_TILE - 0.08);
    const fenceGeo = new THREE.BoxGeometry(BALL_TILE * 0.72, 2.35, BALL_TILE - 0.02);
    const bushCoreGeo = new THREE.BoxGeometry(BALL_TILE * 0.44, 1.88, BALL_TILE * 0.44);
    const cutStumpMat = new THREE.MeshStandardMaterial({ color: 0x164a1a, roughness: 0.92 });
    const cutStemMat = new THREE.MeshStandardMaterial({ color: 0x28782e, roughness: 0.85 });

    for (let r = 0; r < activeGrid.length; r++) {
      const line = activeGrid[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === '.' || ch === 'M') continue;
        const { x, z } = ballTileToWorld(c, r);

        if (ch === 'W') {
          const crate = new THREE.Mesh(crateGeo, crateMat);
          crate.position.set(x, 1.125, z);
          crate.castShadow = true;
          crate.receiveShadow = true;
          root.add(crate);
          mapSolids.push(crate);
          const col = { x, z, hw: BALL_TILE / 2 + 0.02, hd: BALL_TILE / 2 + 0.02, y1: 2.32 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'L') {
          // Detailed warm terracotta-brown wooden log fence (4 rounded timber posts + light wood caps + dark horizontal cross-beam!)
          const logGroup = new THREE.Group();
          logGroup.position.set(x, 0, z);
          const logWood = new THREE.MeshStandardMaterial({ color: 0xb86b3c, roughness: 0.78 });
          const logCap = new THREE.MeshStandardMaterial({ color: 0xe3a876, roughness: 0.65 });
          const logRail = new THREE.MeshStandardMaterial({ color: 0x733c1d, roughness: 0.85 });
          const postGeo = new THREE.CylinderGeometry(0.28, 0.30, 2.20, 10);
          const capGeo = new THREE.CylinderGeometry(0.26, 0.28, 0.14, 10);
          for (let li = 0; li < 4; li++) {
            const lx = -BALL_TILE * 0.375 + li * (BALL_TILE * 0.25);
            const post = new THREE.Mesh(postGeo, logWood);
            post.position.set(lx, 1.10, 0);
            post.castShadow = true;
            post.receiveShadow = true;
            const cap = new THREE.Mesh(capGeo, logCap);
            cap.position.set(lx, 2.24, 0);
            logGroup.add(post, cap);
            mapSolids.push(post);
          }
          const railTop = new THREE.Mesh(new THREE.BoxGeometry(BALL_TILE, 0.22, 0.44), logRail);
          railTop.position.set(0, 1.65, 0);
          const railBot = new THREE.Mesh(new THREE.BoxGeometry(BALL_TILE, 0.22, 0.44), logRail);
          railBot.position.set(0, 0.62, 0);
          logGroup.add(railTop, railBot);
          root.add(logGroup);
          const col = { x, z, hw: BALL_TILE / 2, hd: 0.56, y1: 2.35 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'F') {
          const fence = new THREE.Mesh(fenceGeo, fenceMat);
          fence.position.set(x, 1.175, z);
          fence.castShadow = true;
          fence.receiveShadow = true;
          root.add(fence);
          mapSolids.push(fence);
          // Endcap green stadium bollard on the tips of each fence (rows 10 & 22)
          if (r === 10 || r === 22) {
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), fenceCapMat);
            cap.position.set(x, 2.52, z);
            cap.raycast = () => {};
            tierFastGroup.add(cap);
          }
          const col = { x, z, hw: BALL_TILE * 0.38, hd: BALL_TILE / 2 + 0.02, y1: 2.45 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'R') {
          const { g: bg, body } = buildBlueBarrelMesh(barrelMat, barrelRimMat);
          bg.position.set(x, 0, z);
          root.add(bg);
          mapSolids.push(body);
          const col = { x, z, hw: 0.72, hd: 0.72, y1: 1.75 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'T') {
          const { g: tg, body } = buildTireStackMesh(tireMat);
          tg.position.set(x, 0, z);
          root.add(tg);
          mapSolids.push(body);
          const col = { x, z, hw: 0.85, hd: 0.85, y1: 1.65 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'C') {
          const { g: cg, trunk } = buildCactusMesh(cactusBodyMat, cactusFlowerMat);
          cg.position.set(x, 0, z);
          root.add(cg);
          mapSolids.push(trunk);
          const col = { x, z, hw: 0.68, hd: 0.68, y1: 2.05 };
          mapColliders.push(col);
          obstacleColliders.push(col);
        } else if (ch === 'G') {
          const qHalf = BALL_TILE * 0.25;
          for (const [qxIdx, qzIdx, qxOff, qzOff] of [
            [0, 0, -qHalf, -qHalf],
            [1, 0, qHalf, -qHalf],
            [0, 1, -qHalf, qHalf],
            [1, 1, qHalf, qHalf],
          ]) {
            const cx = x + qxOff;
            const cz = z + qzOff;
            const core = new THREE.Mesh(bushCoreGeo, bushCoreMat);
            core.position.set(cx, 0.94, cz);
            core.raycast = () => {};
            root.add(core);
            bushCores.push(core);

            const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
            stump.position.set(cx, 0, cz);
            stump.rotation.y = (bushBoxes.length * 1.13) % (Math.PI * 2);
            root.add(stump);

            bushBoxes.push({
              id: bushBoxes.length,
              gx: c * 2 + qxIdx,
              gz: r * 2 + qzIdx,
              minX: cx - qHalf,
              maxX: cx + qHalf,
              minZ: cz - qHalf,
              maxZ: cz + qHalf,
              cx,
              cz,
              hp: BUSH_MAX_HP,
              maxHp: BUSH_MAX_HP,
              cut: false,
              core,
              stump,
              moundIdx: bushBoxes.length,
              moundMatrix: null,
              sheafIndices: [],
              sheafMatrices: [],
            });
          }
        }
      }
    }

    // 5. Lush Layer-Interleaved Green Bushes + Crisp Ground Perimeter Border (NO green sphere!)
    const SHEAVES_PER_SUB = 6;
    const QUAD_SIZE = BALL_TILE * 0.5;
    const bushMoundGeo = buildOrganicBushMoundGeometry();
    const stalkGeo = buildTuftSheafGeometry();
    bushMoundMat = createStalkFieldMaterial({ isMound: true });
    stalkFieldMat = createStalkFieldMaterial({ isMound: false });

    const scaleRatio = (BALL_TILE / 3.0) * 0.5;
    bushMoundMesh = new THREE.InstancedMesh(bushMoundGeo, bushMoundMat, bushBoxes.length);
    bushMoundMesh.raycast = () => {};
    bushMoundMesh.frustumCulled = false;

    stalkMaxCount = bushBoxes.length * SHEAVES_PER_SUB;
    stalkFieldMesh = new THREE.InstancedMesh(stalkGeo, stalkFieldMat, stalkMaxCount);
    stalkFieldMesh.raycast = () => {};
    stalkFieldMesh.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < bushBoxes.length; i++) {
      const b = bushBoxes[i];
      dummy.position.set(b.cx, 0, b.cz);
      dummy.rotation.set(0, ((i * 1.5708) % (Math.PI * 2)), 0);
      dummy.scale.set(scaleRatio * 1.04, 0.96 + ((i * 7) % 5) * 0.025, scaleRatio * 1.04);
      dummy.updateMatrix();
      b.moundMatrix = dummy.matrix.clone();
      bushMoundMesh.setMatrixAt(i, b.moundMatrix);
      col.setHSL(0.35 + ((i % 5) - 2) * 0.008, 0.72, 0.29 + (i % 3) * 0.03);
      bushMoundMesh.setColorAt(i, col);
    }
    bushMoundMesh.instanceMatrix.needsUpdate = true;
    if (bushMoundMesh.instanceColor) bushMoundMesh.instanceColor.needsUpdate = true;

    let sIdx = 0;
    for (let s = 0; s < SHEAVES_PER_SUB; s++) {
      for (let bi = 0; bi < bushBoxes.length; bi++) {
        const b = bushBoxes[bi];
        const h1 = ((s * 0.6180339887 + bi * 0.371) % 1);
        const h2 = ((s * 0.3819660113 + bi * 0.713) % 1);
        let ox = (h1 - 0.5) * (QUAD_SIZE + 0.04);
        let oz = (h2 - 0.5) * (QUAD_SIZE + 0.04);
        if (s < 4) {
          const side = s % 4;
          const along = (h1 - 0.5) * (QUAD_SIZE * 0.86);
          const edge = 0.34 + h2 * 0.20;
          if (side === 0) { ox = edge; oz = along; }
          else if (side === 1) { ox = -edge; oz = along; }
          else if (side === 2) { ox = along; oz = edge; }
          else { ox = along; oz = -edge; }
        }
        const hScale = 0.78 + ((s * 17 + bi * 7) % 10) * 0.034;
        const wScale = 0.60 + ((s * 11 + bi * 13) % 7) * 0.042;
        dummy.position.set(b.cx + ox, 0, b.cz + oz);
        dummy.rotation.set(
          (((s * 7 + bi) % 9) - 4) * 0.03,
          ((s * 2.39996 + bi * 1.1) % (Math.PI * 2)),
          (((s * 5 + bi * 3) % 9) - 4) * 0.03,
        );
        dummy.scale.set(wScale, hScale, wScale);
        dummy.updateMatrix();
        const matCopy = dummy.matrix.clone();
        b.sheafIndices.push(sIdx);
        b.sheafMatrices.push(matCopy);
        stalkFieldMesh.setMatrixAt(sIdx, matCopy);
        col.setHSL(0.34 + ((s + bi) % 4) * 0.012, 0.78, 0.34 + ((s + bi) % 3) * 0.04);
        stalkFieldMesh.setColorAt(sIdx, col);
        sIdx++;
      }
    }
    stalkFieldMesh.instanceMatrix.needsUpdate = true;
    if (stalkFieldMesh.instanceColor) stalkFieldMesh.instanceColor.needsUpdate = true;
    root.add(bushMoundMesh, stalkFieldMesh);

    // 3D wind-swaying perimeter grass stalks + deep dark foliage shadow backing (real 3D grass boundary when inside a bush!)
    const edgeStalks = createBushEdgeStalksMesh(bushBoxes, { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
    bushEdgeStalkMesh = edgeStalks.mesh;
    bushEdgeStalkMat = edgeStalks.mat;
    bushWallMat = createBushBoundaryWallMaterial({
      bottomCol: 0x03160a,
      midCol: 0x072612,
      topCol: 0x0d3d1c,
      rimCol: 0x38b85e,
    });
    bushWallMesh = new THREE.Mesh(buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22), bushWallMat);
    bushWallMesh.raycast = () => {};
    bushWallMesh.visible = false;
    const { lineGeo } = buildBushPerimeterBorderGeometry(bushBoxes, 0.34);
    bushBorderLine = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xa8ffba, transparent: true, opacity: 0.55 }),
    );
    bushBorderLine.raycast = () => {};
    bushBorderLine.visible = false;
    root.add(bushWallMesh, bushEdgeStalkMesh, bushBorderLine);

    // 5b. 4 Corner Medkit Pads in the EXACT 4 cornermost empty cells of the stadium (30-second respawn!)
    const cornerMedSpots = [
      ballTileToWorld(0, 0),   // NW cornermost cell (-25.0, +40.0)
      ballTileToWorld(20, 0),  // NE cornermost cell (+25.0, +40.0)
      ballTileToWorld(0, 32),  // SW cornermost cell (-25.0, -40.0)
      ballTileToWorld(20, 32), // SE cornermost cell (+25.0, -40.0)
    ];
    for (const sp of cornerMedSpots) {
      const pg = new THREE.Group();
      pg.position.set(sp.x, 0, sp.z);
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.96, 24),
        new THREE.MeshBasicMaterial({ color: 0x2ef295, transparent: true, opacity: 0.80, side: THREE.DoubleSide, depthWrite: false }),
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.04;
      const icon = new THREE.Group();
      const boxM = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.44, 0.44), new THREE.MeshStandardMaterial({ color: 0xf4fff8, roughness: 0.32 }));
      const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.47), new THREE.MeshBasicMaterial({ color: 0x1ee06e }));
      const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.47), new THREE.MeshBasicMaterial({ color: 0x1ee06e }));
      icon.add(boxM, cr1, cr2);
      icon.position.y = 0.80;
      pg.add(padRing, icon);
      pg.traverse((m) => (m.raycast = () => {}));
      root.add(pg);
      medkitPickups.push({ x: sp.x, z: sp.z, kind: 'medkit', cd: 0, icon, padRing });
    }

    // 6. Tiered Stadium Grandstands, Roof Canopies, Team Banners & Animated Cheering Spectators!
    const standMat = new THREE.MeshStandardMaterial({ color: 0x33475e, roughness: 0.78 });
    const concreteStepMat = new THREE.MeshStandardMaterial({ color: 0x475e78, roughness: 0.82 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e2c3d, roughness: 0.65, metalness: 0.25 });
    const blueSeatMat = new THREE.MeshStandardMaterial({ color: 0x268aff, roughness: 0.58 });
    const redSeatMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.58 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.65 });
    const standLen = BALL_HALF_L * 1.88;
    const rows = 5;

    crowdSpecs.length = 0;
    crowdFlags.length = 0;

    for (const side of [-1, 1]) {
      const standGroup = new THREE.Group();
      // Back wall & support columns
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 13.5, standLen + 2), standMat);
      backWall.position.set(side * (BALL_HALF_W + 14.5), 6.75, 0);
      standGroup.add(backWall);

      // 5 stepped seating tiers (Blue half z < 0 in Blue seats, Red half z > 0 in Red seats!)
      for (let r = 0; r < rows; r++) {
        const tierX = side * (BALL_HALF_W + 4.8 + r * 1.9);
        const tierY = 1.6 + r * 1.55;
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.0, tierY * 2, standLen), concreteStepMat);
        step.position.set(tierX, tierY * 0.5, 0);
        const seatBlue = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, standLen * 0.49), blueSeatMat);
        seatBlue.position.set(tierX - side * 0.15, tierY + 0.14, -standLen * 0.25);
        const seatRed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, standLen * 0.49), redSeatMat);
        seatRed.position.set(tierX - side * 0.15, tierY + 0.14, standLen * 0.25);
        standGroup.add(step, seatBlue, seatRed);

        // Populate animated spectators cheering for Blue (z < 0) and Red (z > 0)!
        const fanCount = 26;
        for (let fi = 0; fi < fanCount; fi++) {
          const fz = -standLen * 0.47 + (fi / (fanCount - 1)) * (standLen * 0.94);
          if (Math.abs(fz) < 1.8) continue; // center aisle gap
          if ((fi + r * 3) % 5 === 0) continue; // natural seating gaps
          const fanTeam = fz < 0 ? 'blue' : 'red';
          crowdSpecs.push({
            x: tierX - side * 0.2 + ((fi % 3) - 1) * 0.12,
            baseY: tierY + 0.32,
            z: fz + ((r % 2) - 0.5) * 0.35,
            yaw: side > 0 ? -Math.PI / 2 : Math.PI / 2,
            team: fanTeam,
            phase: fz * 0.18 + r * 0.9 + fi * 0.63,
            speed: 3.4 + ((fi + r) % 4) * 0.65,
          });
        }
      }

      // Front glass/metal safety railing + team-colored fascia banners
      const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, standLen), railMat);
      frontRail.position.set(side * (BALL_HALF_W + 3.8), 2.1, 0);
      const bannerBlue = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, standLen * 0.48), new THREE.MeshBasicMaterial({ color: 0x38b6ff }));
      bannerBlue.position.set(side * (BALL_HALF_W + 3.7), 1.15, -standLen * 0.25);
      const bannerRed = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, standLen * 0.48), new THREE.MeshBasicMaterial({ color: 0xff4d6a }));
      bannerRed.position.set(side * (BALL_HALF_W + 3.7), 1.15, standLen * 0.25);
      standGroup.add(frontRail, bannerBlue, bannerRed);

      // Sloped stadium roof canopy & steel rafters (Balanced + High)
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.55, standLen + 3), canopyMat);
      roof.position.set(side * (BALL_HALF_W + 9.4), 13.6, 0);
      roof.rotation.z = side * 0.14;
      standGroup.add(roof);
      for (const rz of [-standLen * 0.42, -standLen * 0.14, standLen * 0.14, standLen * 0.42]) {
        const colP = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 13.5, 8), railMat);
        colP.position.set(side * (BALL_HALF_W + 14.0), 6.75, rz);
        standGroup.add(colP);
      }

      // Waving team flags held high in the stands!
      for (const [fz, fTeam] of [[-26, 'blue'], [-14, 'blue'], [14, 'red'], [26, 'red']]) {
        const fg = new THREE.Group();
        fg.position.set(side * (BALL_HALF_W + 8.6), 5.8, fz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), railMat);
        pole.position.y = 1.6;
        const cloth = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1.15, 2.0),
          new THREE.MeshBasicMaterial({ color: fTeam === 'blue' ? 0x38b6ff : 0xff4d6a }),
        );
        cloth.position.set(0, 2.55, 1.0);
        fg.add(pole, cloth);
        fg.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(fg);
        crowdFlags.push({ mesh: fg, baseRotZ: side * -0.18, team: fTeam, phase: fz * 0.3 + side });
      }

      standGroup.traverse((m) => (m.raycast = () => {}));
      tierBalancedGroup.add(standGroup);
    }

    // Build InstancedMesh cheering stadium spectators (bodies, heads, waving left & right arms!)
    if (crowdSpecs.length) {
      const bodyGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.92, 7);
      const headGeo = new THREE.SphereGeometry(0.26, 8, 6);
      const armGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.62, 6);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
      const headMat = new THREE.MeshStandardMaterial({ color: 0xf4cfa8, roughness: 0.72 });
      const armMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });

      crowdBodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, crowdSpecs.length);
      crowdHeadMesh = new THREE.InstancedMesh(headGeo, headMat, crowdSpecs.length);
      crowdArmLMesh = new THREE.InstancedMesh(armGeo, armMat, crowdSpecs.length);
      crowdArmRMesh = new THREE.InstancedMesh(armGeo, armMat, crowdSpecs.length);
      for (const im of [crowdBodyMesh, crowdHeadMesh, crowdArmLMesh, crowdArmRMesh]) {
        im.raycast = () => {};
        im.frustumCulled = false;
      }

      const bluePalette = [0x1d8cf8, 0x38bdf8, 0x0284c7, 0x60a5fa, 0xe0f2fe];
      const redPalette = [0xe63946, 0xff4d6a, 0xdc2626, 0xfb7185, 0xfde047];
      const skinPalette = [0xf6d5b0, 0xe5b887, 0xc68b59, 0x8d5524, 0xffdfc4];
      const cTmp = new THREE.Color();
      for (let i = 0; i < crowdSpecs.length; i++) {
        const sp = crowdSpecs[i];
        const pal = sp.team === 'blue' ? bluePalette : redPalette;
        cTmp.setHex(pal[i % pal.length]);
        crowdBodyMesh.setColorAt(i, cTmp);
        crowdArmLMesh.setColorAt(i, cTmp);
        crowdArmRMesh.setColorAt(i, cTmp);
        cTmp.setHex(skinPalette[(i * 3) % skinPalette.length]);
        crowdHeadMesh.setColorAt(i, cTmp);
      }
      for (const im of [crowdBodyMesh, crowdHeadMesh, crowdArmLMesh, crowdArmRMesh]) {
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        tierBalancedGroup.add(im);
      }
    }
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x222c3a, roughness: 0.5, metalness: 0.6 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xf4faff });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px = sx * (BALL_HALF_W + 5.5);
        const pz = sz * (BALL_HALF_L + 2.0);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 22, 8), towerMat);
        pole.position.set(px, 11, pz);
        pole.raycast = () => {};
        const head = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.8), lampMat);
        head.position.set(px, 21.5, pz);
        head.lookAt(0, 0, 0);
        head.raycast = () => {};
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xcceeff,
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), haloMat);
        halo.position.copy(head.position);
        halo.raycast = () => {};
        floodlightHalos.push({ mat: haloMat, phase: sx * 2 + sz });
        tierHighGroup.add(pole, head, halo);
      }
    }

    root.add(ballGroup);
    o.scene.add(root, cameraBushRig);
  }

  function rebuildBushPerimeter() {
    if (bushWallMesh) {
      const nextWall = buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22);
      bushWallMesh.geometry?.dispose?.();
      bushWallMesh.geometry = nextWall;
    }
    if (bushEdgeStalkMesh) {
      updateBushEdgeStalksMesh(bushEdgeStalkMesh, bushBoxes, { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
    }
    if (bushBorderLine) {
      const { lineGeo } = buildBushPerimeterBorderGeometry(bushBoxes, 0.34);
      bushBorderLine.geometry?.dispose?.();
      bushBorderLine.geometry = lineGeo;
    }
  }

  function setBushCut(b, cut, skipRebuild = false) {
    if (!b || b.cut === cut) return;
    b.cut = cut;
    b.hp = cut ? 0 : BUSH_MAX_HP;
    if (bushMoundMesh && b.moundMatrix) {
      bushMoundMesh.setMatrixAt(b.moundIdx, cut ? ZERO_BUSH_MAT : b.moundMatrix);
      bushMoundMesh.instanceMatrix.needsUpdate = true;
    }
    if (stalkFieldMesh && b.sheafIndices.length) {
      for (let i = 0; i < b.sheafIndices.length; i++) {
        stalkFieldMesh.setMatrixAt(b.sheafIndices[i], cut ? ZERO_BUSH_MAT : b.sheafMatrices[i]);
      }
      stalkFieldMesh.instanceMatrix.needsUpdate = true;
    }
    if (b.core) b.core.visible = !cut && currentTier === 'ultra';
    if (b.stump) b.stump.visible = cut;
    if (!skipRebuild) rebuildBushPerimeter();
  }

  function applyBushDamage(b, dmg, fxPos = null) {
    if (!active || !b || b.cut || !Number.isFinite(dmg) || dmg <= 0) return false;
    b.hp = Math.max(0, b.hp - dmg);
    if (b.hp <= 0) {
      setBushCut(b, true);
      const p = fxPos || new THREE.Vector3(b.cx, 0.7, b.cz);
      o.fx?.shatterBush?.(p, 0x38c246, 14);
      o.fx?.sparks?.(p, null, 'heal', 10, 3.8);
      o.sound?.('hit', p, 0.42);
      return true;
    }
    return false;
  }

  function damageBushesAlongSegment(from, to, dmg, syncMp = true) {
    if (!active || !from || !to || !Number.isFinite(dmg) || dmg <= 0) return 0;
    let hitCount = 0;
    const hitIds = [];
    for (const b of bushBoxes) {
      if (b.cut) continue;
      const t = segIntersectsBox3D(from, to, b.minX, b.maxX, 0, 2.35, b.minZ, b.maxZ);
      if (t !== null) {
        const pt = new THREE.Vector3(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t,
          from.z + (to.z - from.z) * t,
        );
        applyBushDamage(b, dmg, pt);
        hitIds.push(b.id);
        hitCount++;
      }
    }
    if (syncMp && hitIds.length && o.isGuest?.()) {
      o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
    }
    return hitCount;
  }

  function damageBushesInRadius(center, radius, dmg, syncMp = true) {
    if (!active || !center || !Number.isFinite(radius) || radius <= 0 || !Number.isFinite(dmg) || dmg <= 0) return 0;
    if (center.y !== undefined && (center.y < -1.2 || center.y > 4.2 + radius)) return 0;
    const r2 = radius * radius;
    let hitCount = 0;
    const hitIds = [];
    for (const b of bushBoxes) {
      if (b.cut) continue;
      const cx = THREE.MathUtils.clamp(center.x, b.minX, b.maxX);
      const cz = THREE.MathUtils.clamp(center.z, b.minZ, b.maxZ);
      const dx = center.x - cx, dz = center.z - cz;
      if (dx * dx + dz * dz <= r2) {
        applyBushDamage(b, dmg, new THREE.Vector3(b.cx, 0.65, b.cz));
        hitIds.push(b.id);
        hitCount++;
      }
    }
    if (syncMp && hitIds.length && o.isGuest?.()) {
      o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
    }
    return hitCount;
  }

  function receiveBushDamage(ids, dmg) {
    if (!active || !Array.isArray(ids) || !Number.isFinite(dmg) || dmg <= 0) return;
    for (const id of ids) {
      const b = bushBoxes[id];
      if (b && !b.cut) applyBushDamage(b, dmg, null);
    }
  }

  function isInBush(pos) {
    if (!active || !pos || pos.y > 2.55) return false;
    for (const b of bushBoxes) {
      if (b.cut) continue;
      if (pos.x >= b.minX && pos.x <= b.maxX && pos.z >= b.minZ && pos.z <= b.maxZ) return true;
    }
    return false;
  }

  function obscureBush(from, to) {
    if (!active) return false;
    if (from.y > 2.45 && to.y > 2.45) return false;
    if (from.distanceToSquared(to) <= BUSH_VISIBLE_DIST * BUSH_VISIBLE_DIST) return false;
    for (const b of bushBoxes) {
      if (b.cut) continue;
      if (segIntersectsBox2D(from.x, from.z, to.x, to.z, b.minX, b.maxX, b.minZ, b.maxZ)) return true;
    }
    return false;
  }

  function setGraphics(tier) {
    currentTier = tier;
    tierFastGroup.visible = tier !== 'ultra';
    tierBalancedGroup.visible = tier === 'balanced' || tier === 'high';
    tierHighGroup.visible = tier === 'high';
    if (stalkFieldMesh) {
      const frac = tier === 'high' ? 1.0 : tier === 'balanced' ? 4 / 6 : tier === 'fast' ? 2 / 6 : 0;
      stalkFieldMesh.count = Math.floor(stalkMaxCount * frac);
      stalkFieldMesh.visible = stalkFieldMesh.count > 0;
    }
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (stalkFieldMat) stalkFieldMat.uniforms.uWindAmp.value = tier === 'high' ? 0.20 : tier === 'balanced' ? 0.14 : 0.08;
    if (bushMoundMat) bushMoundMat.uniforms.uWindAmp.value = tier === 'high' ? 0.10 : tier === 'balanced' ? 0.07 : 0.04;
    const useBoxImitation = tier === 'ultra';
    for (const b of bushBoxes) {
      if (b.core) b.core.visible = useBoxImitation && !b.cut;
    }
  }

  // ── BALL DE-PENETRATION & ANTI-STUCK PHYSICS (STRICTLY GROUND-ONLY!) ──
  function depenetrateBall(x, z) {
    let bx = Number.isFinite(x) ? x : 0;
    let bz = Number.isFinite(z) ? z : 0;
    for (let iter = 0; iter < 3; iter++) {
      for (const c of obstacleColliders) {
        const cx = THREE.MathUtils.clamp(bx, c.x - c.hw, c.x + c.hw);
        const cz = THREE.MathUtils.clamp(bz, c.z - c.hd, c.z + c.hd);
        const dx = bx - cx;
        const dz = bz - cz;
        const distSq = dx * dx + dz * dz;
        if (distSq < BALL_RADIUS * BALL_RADIUS) {
          if (distSq > 1e-6) {
            const d = Math.sqrt(distSq);
            const push = BALL_RADIUS - d + 0.015;
            bx += (dx / d) * push;
            bz += (dz / d) * push;
          } else {
            // Center inside AABB: push out along nearest face
            const penL = bx - (c.x - c.hw);
            const penR = (c.x + c.hw) - bx;
            const penT = bz - (c.z - c.hd);
            const penB = (c.z + c.hd) - bz;
            const m = Math.min(penL, penR, penT, penB);
            if (m === penL) bx = c.x - c.hw - BALL_RADIUS - 0.02;
            else if (m === penR) bx = c.x + c.hw + BALL_RADIUS + 0.02;
            else if (m === penT) bz = c.z - c.hd - BALL_RADIUS - 0.02;
            else bz = c.z + c.hd + BALL_RADIUS + 0.02;
          }
        }
      }
      bx = THREE.MathUtils.clamp(bx, -(BALL_HALF_W - BALL_RADIUS - 0.05), BALL_HALF_W - BALL_RADIUS - 0.05);
      const inGoalX = Math.abs(bx) <= GOAL_HALF_W - BALL_RADIUS;
      const maxZ = inGoalX ? GOAL_BACK_Z - BALL_RADIUS - 0.1 : BALL_HALF_L - BALL_RADIUS - 0.05;
      bz = THREE.MathUtils.clamp(bz, -maxZ, maxZ);
    }
    return [bx, bz];
  }

  function resetBallCenter() {
    ball.x = 0;
    ball.z = 0;
    ball.vx = 0;
    ball.vz = 0;
    ball.carrierUid = null;
    ball.carrierTeam = null;
    ball.lastKickerUid = null;
    ball.lastTouchUid = null;
    ball.lastTouchByTeam = { blue: null, red: null };
    ball.pickupGrace = 0;
    ball.superTrailTime = 0;
    ballGroup.position.set(0, BALL_RADIUS, 0);
  }

  function clearCelebrationFx() {
    while (celebrationFx.length) {
      const fx = celebrationFx.pop();
      root.remove(fx.group);
      fx.group.traverse((m) => {
        if (m.geometry) m.geometry.dispose?.();
        if (m.material) m.material.dispose?.();
      });
    }
  }

  // Stadium pyrotechnics & confetti celebration bursting out from BEHIND the scored-on goal!
  function spawnGoalCelebration(scoringTeam) {
    // Blue scores into Red Goal (+Z); Red scores into Blue Goal (-Z)
    const goalSign = scoringTeam === 'blue' ? 1 : -1;
    const launchZ = goalSign * (GOAL_BACK_Z + 0.9);
    const outDirZ = -goalSign; // Arch over the goalposts toward the pitch!
    const primaryHex = scoringTeam === 'blue' ? 0x38b6ff : 0xff4d6a;
    const accentHex = scoringTeam === 'blue' ? 0x8ae8ff : 0xff94a4;
    const palette = [primaryHex, accentHex, 0xffe44d, 0xffffff, 0x42f57b];

    const group = new THREE.Group();
    const beams = [];
    const particles = [];
    const rings = [];

    // 5 pyrotechnic vertical energy columns rising from behind the goal net
    for (const bx of [-5.4, -2.7, 0, 2.7, 5.4]) {
      const bMat = new THREE.MeshBasicMaterial({
        color: bx === 0 ? 0xffe44d : primaryHex,
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.58, 1.0, 10), bMat);
      beam.position.set(bx, 0.5, launchZ);
      beam.raycast = () => {};
      group.add(beam);
      beams.push({ mesh: beam, mat: bMat, maxH: 13.5 + (bx === 0 ? 3.5 : Math.abs(bx) * 0.35), delay: Math.abs(bx) * 0.025 });
    }

    // 2 expanding glowing celebration rings soaring behind the crossbar
    for (let r = 0; r < 2; r++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: r === 0 ? primaryHex : 0xffe44d,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.45, 32), rMat);
      ring.position.set(0, 3.6 + r * 1.4, launchZ - goalSign * 0.6);
      ring.raycast = () => {};
      group.add(ring);
      rings.push({ mesh: ring, mat: rMat, delay: r * 0.22 });
    }

    // 64 tumbling 3D confetti ribbons & pyrotechnic sparks arching out from behind the goal!
    const confGeo = new THREE.BoxGeometry(0.32, 0.08, 0.46);
    for (let i = 0; i < 64; i++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.96,
      });
      const mesh = new THREE.Mesh(confGeo, pMat);
      const sx = ((i % 9) - 4) * 1.45 + (Math.random() - 0.5) * 0.8;
      mesh.position.set(sx, 0.8 + Math.random() * 1.6, launchZ);
      mesh.raycast = () => {};
      group.add(mesh);
      particles.push({
        mesh,
        mat: pMat,
        vx: (Math.random() - 0.5) * 11.5 + sx * 0.38,
        vy: 10.5 + Math.random() * 8.5,
        vz: outDirZ * (5.5 + Math.random() * 8.5),
        rx: (Math.random() - 0.5) * 12,
        ry: (Math.random() - 0.5) * 12,
        rz: (Math.random() - 0.5) * 12,
      });
    }

    root.add(group);
    celebrationFx.push({ group, beams, particles, rings, age: 0, dur: 2.55 });
  }

  function findCarrierInfo(uid) {
    if (!uid) return null;
    if (uid === localUid()) {
      if (!o.playerAlive?.()) return null;
      const dir = new THREE.Vector3(-Math.sin(o.camera.rotation.y), 0, -Math.cos(o.camera.rotation.y)).normalize();
      return {
        uid,
        team: o.myTeam(),
        x: o.camera.position.x,
        z: o.camera.position.z,
        fx: dir.x,
        fz: dir.z,
      };
    }
    for (const r of getRemotes()) {
      if (r?.id === uid && r.alive && !r.invulnerable) {
        const ry = r.target?.ry || 0;
        const fx = -Math.sin(ry), fz = -Math.cos(ry);
        return { uid, team: r.team, x: r.eye.x, z: r.eye.z, fx, fz };
      }
    }
    for (const b of o.bots || []) {
      if (b.alive && `bot_${b.index}` === uid) {
        const ry = b.g.rotation.y || 0;
        const fx = Math.sin(ry), fz = Math.cos(ry);
        return { uid, team: b.team || 'red', x: b.g.position.x, z: b.g.position.z, fx, fz };
      }
    }
    return null;
  }

  function triggerGoal(scoringTeam) {
    if (celebrationTimer > 0 || winnerTeam) return;
    const scorerUid =
      (ball.carrierUid && ball.carrierTeam === scoringTeam ? ball.carrierUid : null) ||
      ball.lastTouchByTeam?.[scoringTeam] ||
      ball.lastTouchUid ||
      ball.lastKickerUid;
    lastScorerName =
      (scorerUid && o.nameOfUid?.(scorerUid)) ||
      (scoringTeam === 'blue' ? 'Синяя команда' : 'Красная команда');

    goals[scoringTeam] = (goals[scoringTeam] || 0) + 1;
    lastScorerTeam = scoringTeam;
    celebrationTimer = 2.4;
    ball.carrierUid = null;
    ball.carrierTeam = null;
    ball.vx *= 0.25;
    ball.vz *= 0.25;

    spawnGoalCelebration(scoringTeam);
    const goalPos = new THREE.Vector3(ball.x, 1.8, scoringTeam === 'blue' ? GOAL_LINE_Z : -GOAL_LINE_Z);
    o.fx?.explode?.(goalPos);
    o.fx?.sparks?.(goalPos, null, 'heal', 28, 8.5);
    o.sound?.('gemPickup', null, 1.35);
    o.notify?.(`⚽ ГОЛ ЗАБИЛ ${lastScorerName}! (${goals.blue}:${goals.red})`);

    if (goals[scoringTeam] >= DESTRABALL_WIN_GOALS) {
      winnerTeam = scoringTeam;
    }
  }

  function stepLooseBall(dt) {
    // Anti-stuck NaN / OOB guard
    if (!Number.isFinite(ball.x) || !Number.isFinite(ball.z) || Math.abs(ball.x) > BALL_HALF_W + 3 || Math.abs(ball.z) > GOAL_BACK_Z + 3) {
      resetBallCenter();
      return;
    }
    const speed = Math.hypot(ball.vx, ball.vz);
    if (speed > 0.01) {
      const totalDist = speed * dt;
      const steps = Math.min(28, Math.max(1, Math.ceil(totalDist / 0.22)));
      const subDt = dt / steps;
      for (let st = 0; st < steps; st++) {
        const prevX = ball.x;
        const prevZ = ball.z;
        ball.x += ball.vx * subDt;
        ball.z += ball.vz * subDt;

        // Super-kick tears through bushes on the ground!
        if (ball.superTrailTime > 0) {
          damageBushesAlongSegment(
            new THREE.Vector3(prevX, 0.7, prevZ),
            new THREE.Vector3(ball.x, 0.7, ball.z),
            2000,
            false,
          );
        }

        // Reflect off pitch obstacles (circle vs AABB)
        for (const c of obstacleColliders) {
          const cx = THREE.MathUtils.clamp(ball.x, c.x - c.hw, c.x + c.hw);
          const cz = THREE.MathUtils.clamp(ball.z, c.z - c.hd, c.z + c.hd);
          const dx = ball.x - cx;
          const dz = ball.z - cz;
          const distSq = dx * dx + dz * dz;
          if (distSq < BALL_RADIUS * BALL_RADIUS) {
            let nx = 0, nz = 0;
            if (distSq > 1e-6) {
              const d = Math.sqrt(distSq);
              nx = dx / d;
              nz = dz / d;
              const push = BALL_RADIUS - d + 0.01;
              ball.x += nx * push;
              ball.z += nz * push;
            } else {
              nx = Math.abs(prevX - c.x) / Math.max(0.1, c.hw) >= Math.abs(prevZ - c.z) / Math.max(0.1, c.hd)
                ? (prevX < c.x ? -1 : 1)
                : 0;
              nz = nx === 0 ? (prevZ < c.z ? -1 : 1) : 0;
              ball.x = prevX;
              ball.z = prevZ;
            }
            const vn = ball.vx * nx + ball.vz * nz;
            if (vn < 0) {
              const rest = 0.78;
              ball.vx -= (1 + rest) * vn * nx;
              ball.vz -= (1 + rest) * vn * nz;
              if (Math.abs(vn) > 3.0) o.sound?.('hit', new THREE.Vector3(ball.x, 0.5, ball.z), 0.35);
            }
          }
        }

        // Side walls reflection
        const sideLimit = BALL_HALF_W - BALL_RADIUS - 0.05;
        if (ball.x > sideLimit) {
          ball.x = sideLimit;
          ball.vx = -Math.abs(ball.vx) * 0.78;
        } else if (ball.x < -sideLimit) {
          ball.x = -sideLimit;
          ball.vx = Math.abs(ball.vx) * 0.78;
        }

        // End walls vs Goal Mouth!
        const inGoalMouth = Math.abs(ball.x) <= GOAL_HALF_W - BALL_RADIUS * 0.6;
        if (inGoalMouth) {
          if (celebrationTimer <= 0) {
            if (ball.z >= GOAL_LINE_Z) {
              triggerGoal('blue');
              break;
            } else if (ball.z <= -GOAL_LINE_Z) {
              triggerGoal('red');
              break;
            }
          }
          // Keep inside goal net depth
          const netBack = GOAL_BACK_Z - BALL_RADIUS - 0.15;
          if (ball.z > netBack) { ball.z = netBack; ball.vz = -Math.abs(ball.vz) * 0.35; }
          if (ball.z < -netBack) { ball.z = -netBack; ball.vz = Math.abs(ball.vz) * 0.35; }
        } else {
          const endLimit = BALL_HALF_L - BALL_RADIUS - 0.05;
          if (ball.z > endLimit) {
            ball.z = endLimit;
            ball.vz = -Math.abs(ball.vz) * 0.78;
          } else if (ball.z < -endLimit) {
            ball.z = -endLimit;
            ball.vz = Math.abs(ball.vz) * 0.78;
          }
        }
      }

      // Turf rolling friction (exponential + linear stop)
      const spdNow = Math.hypot(ball.vx, ball.vz);
      const decel = (ball.superTrailTime > 0 ? BALL_FRICTION * 1.15 : BALL_FRICTION) * dt;
      if (spdNow <= decel || spdNow < 0.15) {
        ball.vx = 0;
        ball.vz = 0;
      } else {
        const scale = (spdNow - decel) / spdNow;
        ball.vx *= scale;
        ball.vz *= scale;
      }

      // Roll ball mesh realistically on turf!
      const rollAngle = (spdNow * dt) / BALL_RADIUS;
      if (spdNow > 0.05) {
        const axis = new THREE.Vector3(ball.vz / spdNow, 0, -ball.vx / spdNow).normalize();
        ballMesh.rotateOnWorldAxis(axis, rollAngle);
      }
    }

    const [dx, dz] = depenetrateBall(ball.x, ball.z);
    ball.x = dx;
    ball.z = dz;
  }

  // ── PHYSICS-EXACT BALL KICK & BANK-SHOT PREDICTOR FOR BOTS ──
  // Uses the real BALL_RADIUS (0.54 m + safety margin), obstacleColliders, side boards, restitution (0.78), and turf friction!
  function simulateBallKick(startX, startZ, dirX, dirZ, speed) {
    const len = Math.hypot(dirX, dirZ);
    const nx0 = len > 1e-5 ? dirX / len : 0;
    const nz0 = len > 1e-5 ? dirZ / len : 1;
    let [x, z] = depenetrateBall(startX + nx0 * 0.98, startZ + nz0 * 0.98);
    let vx = nx0 * speed;
    let vz = nz0 * speed;
    const simR = BALL_RADIUS + 0.06; // Slight safety clearance so bots avoid razor-thin clipping off crate corners
    const simR2 = simR * simR;
    const sideLimit = BALL_HALF_W - BALL_RADIUS - 0.05;
    const endLimit = BALL_HALF_L - BALL_RADIUS - 0.05;

    let bounces = 0;
    let firstWallDist = Infinity;
    let traveled = 0;
    let time = 0;
    let scoredTeam = null;

    const tickDt = 0.03;
    for (let tick = 0; tick < 85; tick++) {
      const spd = Math.hypot(vx, vz);
      if (spd < 0.2) break;
      const subSteps = Math.min(10, Math.max(1, Math.ceil((spd * tickDt) / 0.34)));
      const subDt = tickDt / subSteps;
      for (let st = 0; st < subSteps; st++) {
        const prevX = x, prevZ = z;
        x += vx * subDt;
        z += vz * subDt;
        traveled += Math.hypot(x - prevX, z - prevZ);

        // Reflect off pitch obstacles (crates, fences, barrels, tires, cacti)
        for (const c of obstacleColliders) {
          const cx = THREE.MathUtils.clamp(x, c.x - c.hw, c.x + c.hw);
          const cz = THREE.MathUtils.clamp(z, c.z - c.hd, c.z + c.hd);
          const dx = x - cx, dz = z - cz;
          const d2 = dx * dx + dz * dz;
          if (d2 < simR2) {
            let nx = 0, nz = 0;
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2);
              nx = dx / d;
              nz = dz / d;
              const push = simR - d + 0.01;
              x += nx * push;
              z += nz * push;
            } else {
              nx = Math.abs(prevX - c.x) / Math.max(0.1, c.hw) >= Math.abs(prevZ - c.z) / Math.max(0.1, c.hd)
                ? (prevX < c.x ? -1 : 1)
                : 0;
              nz = nx === 0 ? (prevZ < c.z ? -1 : 1) : 0;
              x = prevX;
              z = prevZ;
            }
            const vn = vx * nx + vz * nz;
            if (vn < 0) {
              vx -= 1.78 * vn * nx;
              vz -= 1.78 * vn * nz;
              bounces++;
              if (traveled < firstWallDist) firstWallDist = traveled;
            }
          }
        }

        // Reflect off side stadium walls
        if (x > sideLimit) {
          x = sideLimit;
          vx = -Math.abs(vx) * 0.78;
          bounces++;
          if (traveled < firstWallDist) firstWallDist = traveled;
        } else if (x < -sideLimit) {
          x = -sideLimit;
          vx = Math.abs(vx) * 0.78;
          bounces++;
          if (traveled < firstWallDist) firstWallDist = traveled;
        }

        // Check goal mouth vs end boards
        const inGoalMouth = Math.abs(x) <= GOAL_HALF_W - BALL_RADIUS * 0.75;
        if (inGoalMouth) {
          if (z >= GOAL_LINE_Z) { scoredTeam = 'blue'; break; }
          if (z <= -GOAL_LINE_Z) { scoredTeam = 'red'; break; }
        } else {
          if (z > endLimit) {
            z = endLimit;
            vz = -Math.abs(vz) * 0.78;
            bounces++;
            if (traveled < firstWallDist) firstWallDist = traveled;
          } else if (z < -endLimit) {
            z = -endLimit;
            vz = Math.abs(vz) * 0.78;
            bounces++;
            if (traveled < firstWallDist) firstWallDist = traveled;
          }
        }
      }
      time += tickDt;
      if (scoredTeam) break;
      const spdNow = Math.hypot(vx, vz);
      const decel = BALL_FRICTION * tickDt;
      if (spdNow <= decel || spdNow < 0.2) { vx = 0; vz = 0; break; }
      const sc = (spdNow - decel) / spdNow;
      vx *= sc;
      vz *= sc;
    }

    return { endX: x, endZ: z, bounces, firstWallDist, traveled, time, scoredTeam };
  }

  // Finds a guaranteed scoring kick (either straight past walls OR via a clean bank-shot ricochet!)
  function findBestGoalShot(botX, botZ, team, canSuper = false) {
    if (!active) return null;
    const enemyGoalZ = team === 'blue' ? GOAL_LINE_Z + 1.0 : -(GOAL_LINE_Z + 1.0);
    const angles = [];
    // 1. Direct aim candidates across enemy goal mouth
    for (const gx of [0, -1.8, 1.8, -3.4, 3.4, -4.6, 4.6]) {
      angles.push(Math.atan2(gx - botX, enemyGoalZ - botZ));
    }
    // 2. Bank-shot ricochet candidates off side boards & U-wall openings
    const baseAng = Math.atan2(-botX, enemyGoalZ - botZ);
    for (const off of [-0.26, 0.26, -0.44, 0.44, -0.64, 0.64, -0.84, 0.84]) {
      angles.push(baseAng + off);
    }
    const speeds = canSuper ? [
      { spd: BALL_NORMAL_KICK_SPEED, isSuper: false },
      { spd: BALL_SUPER_KICK_SPEED, isSuper: true },
    ] : [{ spd: BALL_NORMAL_KICK_SPEED, isSuper: false }];

    let best = null;
    for (const { spd, isSuper } of speeds) {
      for (const ang of angles) {
        const dx = Math.sin(ang), dz = Math.cos(ang);
        const sim = simulateBallKick(botX, botZ, dx, dz, spd);
        if (sim.scoredTeam !== team) continue;
        if (sim.bounces > 2 || sim.firstWallDist < 1.8) continue;
        // Prefer normal kick over spending super, fewer bounces, and faster arrival
        const score = 100 - (isSuper ? 12 : 0) - sim.bounces * 16 - sim.time * 4;
        if (!best || score > best.score) {
          best = { dx, dz, isSuper, bounces: sim.bounces, score };
        }
      }
      // If a clean normal kick already guarantees a goal, save the Super Kick!
      if (best && !best.isSuper) break;
    }
    return best;
  }

  // Finds a safe defensive clearance kick from own final third that ACTUALLY moves the ball past walls (or via clean bank ricochet) far away from own goal!
  function findBestClearanceKick(botX, botZ, team, useSuper = false) {
    if (!active) return null;
    const attackSign = team === 'blue' ? 1 : -1;
    const enemyTeam = team === 'blue' ? 'red' : 'blue';
    const awayAng = attackSign > 0 ? 0 : Math.PI;
    const spd = useSuper ? BALL_SUPER_KICK_SPEED : BALL_NORMAL_KICK_SPEED;

    let best = null;
    // Sweep 25 angles (-78 deg .. +78 deg around straight upfield)
    for (let i = -12; i <= 12; i++) {
      const ang = awayAng + (i * 6.5 * Math.PI) / 180;
      const dx = Math.sin(ang), dz = Math.cos(ang);
      const sim = simulateBallKick(botX, botZ, dx, dz, spd);
      // Reject any own-goal, point-blank wall smash (< 1.35 m), or kick that fails to gain real upfield distance!
      if (sim.scoredTeam === enemyTeam) continue;
      if (sim.firstWallDist < 1.35) continue;
      const progress = (sim.endZ - botZ) * attackSign;
      if (progress < 11.5) continue;
      const score =
        progress +
        (sim.scoredTeam === team ? 120 : 0) +
        (sim.bounces === 0 ? 6.0 : sim.bounces === 1 ? 2.5 : -2.5 * sim.bounces) -
        Math.abs(sim.endX) * 0.08;
      if (!best || score > best.score) {
        best = { dx, dz, isSuper: useSuper, progress, bounces: sim.bounces, score };
      }
    }
    return best;
  }

  function kickBall(kickerUid, dirX, dirZ, isSuper = false) {
    if (!active || celebrationTimer > 0) return false;
    if (ball.carrierUid !== kickerUid) return false;
    const len = Math.hypot(dirX, dirZ);
    const nx = len > 1e-5 ? dirX / len : 0;
    const nz = len > 1e-5 ? dirZ / len : 1;
    const spd = isSuper ? BALL_SUPER_KICK_SPEED : BALL_NORMAL_KICK_SPEED;

    const kickTeam = ball.carrierTeam;
    if (o.isGuest?.() && kickerUid === localUid()) {
      o.send?.({ t: 'ballKick', dx: nx, dz: nz, superKick: !!isSuper });
      // Local responsive feedback; host simulates authoritatively
      ball.carrierUid = null;
      ball.carrierTeam = null;
      ball.lastKickerUid = kickerUid;
      ball.lastTouchUid = kickerUid;
      if (kickTeam === 'blue' || kickTeam === 'red') ball.lastTouchByTeam[kickTeam] = kickerUid;
      ball.pickupGrace = 0.35;
      ball.vx = nx * spd;
      ball.vz = nz * spd;
      if (isSuper) ball.superTrailTime = 0.9;
      o.sound?.(isSuper ? 'boom' : 'hit', new THREE.Vector3(ball.x, 0.5, ball.z), isSuper ? 0.75 : 0.65);
      return true;
    }

    ball.carrierUid = null;
    ball.carrierTeam = null;
    ball.lastKickerUid = kickerUid;
    ball.lastTouchUid = kickerUid;
    if (kickTeam === 'blue' || kickTeam === 'red') ball.lastTouchByTeam[kickTeam] = kickerUid;
    ball.pickupGrace = 0.35;
    ball.vx = nx * spd;
    ball.vz = nz * spd;
    ball.superTrailTime = isSuper ? 0.95 : 0;
    const p = new THREE.Vector3(ball.x, 0.55, ball.z);
    o.fx?.sparks?.(p, null, isSuper ? 'heal' : 'wall', isSuper ? 22 : 8, isSuper ? 7.5 : 3.2);
    o.sound?.(isSuper ? 'boom' : 'hit', p, isSuper ? 0.72 : 0.65);
    if (isSuper && kickerUid === localUid()) {
      o.notify?.('⚽ СУПЕРУДАР (×3 СИЛЫ)!');
    }
    return true;
  }

  function receiveBallKick(uid, msg) {
    if (!active || o.isGuest?.() || !msg) return;
    kickBall(uid, Number(msg.dx) || 0, Number(msg.dz) || 0, !!msg.superKick);
  }

  function onCarrierDied(uid) {
    if (!active || !uid || ball.carrierUid !== uid) return;
    ball.carrierUid = null;
    ball.carrierTeam = null;
    ball.lastKickerUid = uid;
    ball.pickupGrace = 0.45;
    ball.vx = (Math.random() - 0.5) * 3.0;
    ball.vz = (Math.random() - 0.5) * 3.0;
  }

  // Called BEFORE applying ability knockback / air launch / pull so the ball drops cleanly where the carrier stood!
  function dropBallAt(uid, x, z) {
    if (!active || !uid || ball.carrierUid !== uid) return false;
    const [dx, dz] = depenetrateBall(Number.isFinite(x) ? x : ball.x, Number.isFinite(z) ? z : ball.z);
    if (o.isGuest?.() && uid === localUid()) {
      o.send?.({ t: 'ballDrop', x: Number(dx.toFixed(2)), z: Number(dz.toFixed(2)) });
    }
    ball.x = dx;
    ball.z = dz;
    ball.vx = 0;
    ball.vz = 0;
    ball.carrierUid = null;
    ball.carrierTeam = null;
    ball.lastKickerUid = uid;
    ball.pickupGrace = 0.75;
    ball.superTrailTime = 0;
    ballGroup.position.set(dx, BALL_RADIUS, dz);
    if (uid === localUid()) {
      o.notify?.('⚽ ВЫ УРОНИЛИ МЯЧ ОТ ОТКИДЫВАНИЯ!');
    }
    return true;
  }

  function receiveBallDrop(uid, msg) {
    if (!active || o.isGuest?.() || !uid) return false;
    return dropBallAt(uid, Number(msg?.x), Number(msg?.z));
  }

  function receivePickup(idx) {
    if (!active || !Number.isInteger(idx)) return false;
    const pk = medkitPickups[idx];
    if (!pk || pk.cd > 0) return false;
    pk.cd = BALL_MEDKIT_RESPAWN;
    pk.icon.visible = false;
    pk.padRing.material.opacity = 0.22;
    return true;
  }

  function evaluateWinner(myTeamName = 'blue') {
    if (winnerTeam) {
      return { win: myTeamName === winnerTeam, winner: winnerTeam, reason: 'goals' };
    }
    if (goals.blue > goals.red) return { win: myTeamName === 'blue', winner: 'blue', reason: 'time' };
    if (goals.red > goals.blue) return { win: myTeamName === 'red', winner: 'red', reason: 'time' };
    return { win: false, winner: null, reason: 'draw' };
  }

  function resetMatchState() {
    goals = { blue: 0, red: 0 };
    winnerTeam = null;
    celebrationTimer = 0;
    lastScorerTeam = null;
    lastScorerName = '';
    clearCelebrationFx();
    resetBallCenter();
    if (typeof document !== 'undefined') {
      const gBan = document.querySelector('#ballGoalBanner');
      if (gBan) gBan.style.display = 'none';
    }
    cameraBushRig.visible = false;
    if (bushWallMesh) bushWallMesh.visible = false;
    if (bushEdgeStalkMesh) bushEdgeStalkMesh.visible = false;
    if (bushBorderLine) bushBorderLine.visible = false;
    for (const pk of medkitPickups) {
      pk.cd = 0;
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.80;
    }
    let anyRestored = false;
    for (const b of bushBoxes) {
      if (b.cut) { setBushCut(b, false, true); anyRestored = true; }
      else b.hp = BUSH_MAX_HP;
    }
    if (anyRestored) rebuildBushPerimeter();
  }

  function activate(tier, mapId = 'map1') {
    buildArenaGeometry(mapId);
    active = true;
    root.visible = true;
    setGraphics(tier || 'balanced');
    resetMatchState();
    return { solids: mapSolids, colliders: mapColliders };
  }

  function getNetState() {
    if (!active) return null;
    const cutBushes = [];
    for (const b of bushBoxes) if (b.cut) cutBushes.push(b.id);
    return {
      sc: [goals.blue, goals.red],
      bx: Number(ball.x.toFixed(2)),
      bz: Number(ball.z.toFixed(2)),
      vx: Number(ball.vx.toFixed(2)),
      vz: Number(ball.vz.toFixed(2)),
      cu: ball.carrierUid || null,
      ct: ball.carrierTeam || null,
      st: Number(ball.superTrailTime.toFixed(2)),
      cl: Number(celebrationTimer.toFixed(2)),
      ls: lastScorerTeam || null,
      sn: lastScorerName || '',
      w: winnerTeam || null,
      cb: cutBushes,
      pk: medkitPickups.map((pk) => Number(pk.cd.toFixed(1))),
    };
  }

  function applyNetState(ns) {
    if (!active || !ns) return;
    const prevCel = celebrationTimer;
    if (Array.isArray(ns.sc)) {
      goals.blue = Number(ns.sc[0]) || 0;
      goals.red = Number(ns.sc[1]) || 0;
    }
    ball.x = Number.isFinite(ns.bx) ? ns.bx : ball.x;
    ball.z = Number.isFinite(ns.bz) ? ns.bz : ball.z;
    ball.vx = Number.isFinite(ns.vx) ? ns.vx : 0;
    ball.vz = Number.isFinite(ns.vz) ? ns.vz : 0;
    ball.carrierUid = ns.cu || null;
    ball.carrierTeam = ns.ct || null;
    ball.superTrailTime = Number(ns.st) || 0;
    celebrationTimer = Number(ns.cl) || 0;
    lastScorerTeam = ns.ls || null;
    lastScorerName = typeof ns.sn === 'string' ? ns.sn : '';
    winnerTeam = ns.w || null;
    if (prevCel <= 0 && celebrationTimer > 0 && lastScorerTeam) {
      spawnGoalCelebration(lastScorerTeam);
    }
    // When host ends goal celebration, guest also resets player to starting spawn!
    if (prevCel > 0 && celebrationTimer <= 0 && !winnerTeam) {
      o.onRoundReset?.();
    }
    if (Array.isArray(ns.cb)) {
      const cutSet = new Set(ns.cb);
      let changed = false;
      for (const b of bushBoxes) {
        if (cutSet.has(b.id) && !b.cut) { setBushCut(b, true, true); changed = true; }
      }
      if (changed) rebuildBushPerimeter();
    }
    if (Array.isArray(ns.pk)) {
      ns.pk.forEach((cd, i) => {
        const pk = medkitPickups[i];
        if (!pk) return;
        const nextCd = Number(cd) || 0;
        if ((pk.localLockUntil || 0) > ageClock && nextCd <= 0.1) return;
        if (nextCd > 0.1) pk.localLockUntil = 0;
        pk.cd = nextCd;
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.80 : 0.22;
      });
    }
  }

  function update(dt) {
    if (!active) return null;
    ageClock += dt;
    const isGuestClient = !!o.isGuest?.();

    if (stalkFieldMat && stalkFieldMesh?.visible) stalkFieldMat.uniforms.uTime.value = ageClock;
    if (bushMoundMat && bushMoundMesh?.visible) bushMoundMat.uniforms.uTime.value = ageClock;
    if (currentTier === 'high') {
      for (const fh of floodlightHalos) fh.mat.opacity = 0.22 + 0.08 * Math.sin(ageClock * 3.5 + fh.phase);

    // Animate Stadium Spectators & Team Flags cheering in waves (jumping wildly when their team scores!)
    if (crowdBodyMesh && tierBalancedGroup.visible) {
      const celebrating = celebrationTimer > 0;
      for (let i = 0; i < crowdSpecs.length; i++) {
        const sp = crowdSpecs[i];
        const hype = celebrating && lastScorerTeam === sp.team ? 2.6 : 1.0;
        const hop = Math.max(0, Math.sin(ageClock * sp.speed * (hype > 1 ? 1.7 : 1.0) + sp.phase)) * (0.28 * hype);
        const y = sp.baseY + hop;
        crowdDummy.position.set(sp.x, y + 0.46, sp.z);
        crowdDummy.rotation.set(0, sp.yaw, 0);
        crowdDummy.scale.set(1, 1, 1);
        crowdDummy.updateMatrix();
        crowdBodyMesh.setMatrixAt(i, crowdDummy.matrix);

        crowdDummy.position.set(sp.x, y + 1.12, sp.z);
        crowdDummy.updateMatrix();
        crowdHeadMesh.setMatrixAt(i, crowdDummy.matrix);

        const wave = Math.sin(ageClock * (sp.speed * 1.6) + sp.phase * 1.3) * (0.45 * hype);
        const sinY = Math.sin(sp.yaw), cosY = Math.cos(sp.yaw);
        // Left & Right raised cheering arms
        crowdDummy.position.set(sp.x + cosY * 0.42, y + 0.96 + Math.abs(wave) * 0.14, sp.z - sinY * 0.42);
        crowdDummy.rotation.set(0, sp.yaw, 2.55 + wave);
        crowdDummy.updateMatrix();
        crowdArmLMesh.setMatrixAt(i, crowdDummy.matrix);

        crowdDummy.position.set(sp.x - cosY * 0.42, y + 0.96 + Math.abs(wave) * 0.14, sp.z + sinY * 0.42);
        crowdDummy.rotation.set(0, sp.yaw, -2.55 - wave);
        crowdDummy.updateMatrix();
        crowdArmRMesh.setMatrixAt(i, crowdDummy.matrix);
      }
      crowdBodyMesh.instanceMatrix.needsUpdate = true;
      crowdHeadMesh.instanceMatrix.needsUpdate = true;
      crowdArmLMesh.instanceMatrix.needsUpdate = true;
      crowdArmRMesh.instanceMatrix.needsUpdate = true;

      for (const fl of crowdFlags) {
        const boost = celebrating && lastScorerTeam === fl.team ? 2.2 : 1.0;
        fl.mesh.rotation.z = fl.baseRotZ + Math.sin(ageClock * 4.5 * boost + fl.phase) * 0.24 * boost;
        fl.mesh.rotation.x = Math.cos(ageClock * 3.2 * boost + fl.phase) * 0.14;
      }
    }
    }

    // Inside-bush visibility: smooth opaque outer perimeter wall seals outside view completely; long corridors sealed past 5.0 m!
    const inBushNow = isInBush(o.camera.position);
    cameraBushRig.visible = inBushNow;
    if (bushWallMesh) bushWallMesh.visible = inBushNow;
    if (bushWallMat) bushWallMat.uniforms.uTime.value = ageClock;
    if (bushEdgeStalkMesh) bushEdgeStalkMesh.visible = inBushNow;
    if (bushEdgeStalkMat) bushEdgeStalkMat.uniforms.uTime.value = ageClock;
    if (bushBorderLine) bushBorderLine.visible = inBushNow;
    if (stalkFieldMat) {
      stalkFieldMat.uniforms.uCamPos.value.copy(o.camera.position);
      stalkFieldMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (bushMoundMat) {
      bushMoundMat.uniforms.uCamPos.value.copy(o.camera.position);
      bushMoundMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (inBushNow) {
      cameraBushRig.position.copy(o.camera.position);
      for (const layer of cameraBushLayers) layer.mat.opacity = layer.base;
      if (currentTier === 'ultra') {
        const clearR2 = (BUSH_VISIBLE_DIST + 0.1) ** 2;
        for (const b of bushBoxes) {
          if (b.cut || !b.core) continue;
          const d2 = (b.cx - o.camera.position.x) ** 2 + (b.cz - o.camera.position.z) ** 2;
          b.core.visible = d2 > clearR2;
        }
      }
    } else if (currentTier === 'ultra') {
      for (const b of bushBoxes) if (b.core) b.core.visible = !b.cut;
    }

    // Update 4 corner medkit pads (30-second respawn, host-synced in MP!)
    const playerAliveNow = !!o.playerAlive?.();
    const camP = o.camera.position;
    for (let pkIdx = 0; pkIdx < medkitPickups.length; pkIdx++) {
      const pk = medkitPickups[pkIdx];
      if (pk.cd > 0) {
        pk.cd = Math.max(0, pk.cd - dt);
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.80 : 0.22;
        continue;
      }
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.80;
      pk.icon.rotation.y += dt * 2.2;
      pk.icon.position.y = 0.80 + Math.sin(ageClock * 3.4 + pk.x) * 0.1;
      if (playerAliveNow && Math.hypot(camP.x - pk.x, camP.z - pk.z) <= 1.7 && Math.abs(camP.y - 1.7) <= 1.9) {
        if (o.needsHeal?.()) {
          pk.cd = BALL_MEDKIT_RESPAWN;
          pk.localLockUntil = ageClock + 0.85;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          if (isGuestClient) o.send?.({ t: 'modePickup', mode: 'destraball', idx: pkIdx });
          o.onPickMedkit?.({ p: new THREE.Vector3(pk.x, 0.8, pk.z) });
        }
      }
    }

    ball.pickupGrace = Math.max(0, ball.pickupGrace - dt);
    ball.superTrailTime = Math.max(0, ball.superTrailTime - dt);

    if (!isGuestClient) {
      if (celebrationTimer > 0) {
        celebrationTimer = Math.max(0, celebrationTimer - dt);
        stepLooseBall(dt);
        if (celebrationTimer <= 0 && !winnerTeam) {
          resetBallCenter();
          o.onRoundReset?.();
        }
      } else if (ball.carrierUid) {
        const info = findCarrierInfo(ball.carrierUid);
        if (!info) {
          onCarrierDied(ball.carrierUid);
        } else {
          // Carry ball cleanly at the carrier's feet (0.98 m forward, depenetrated so it NEVER clips inside walls!)
          const prevX = ball.x, prevZ = ball.z;
          const [tx, tz] = depenetrateBall(info.x + info.fx * 0.98, info.z + info.fz * 0.98);
          ball.x = tx;
          ball.z = tz;
          ball.vx = 0;
          ball.vz = 0;
          const moveD = Math.hypot(tx - prevX, tz - prevZ);
          if (moveD > 0.005) {
            const axis = new THREE.Vector3((tz - prevZ) / moveD, 0, -(tx - prevX) / moveD).normalize();
            ballMesh.rotateOnWorldAxis(axis, moveD / BALL_RADIUS);
          }
          // Walking/dribbling the ball directly across the invisible goal-line barrier also scores!
          if (Math.abs(ball.x) <= GOAL_HALF_W - BALL_RADIUS * 0.5) {
            if (ball.z >= GOAL_LINE_Z) triggerGoal('blue');
            else if (ball.z <= -GOAL_LINE_Z) triggerGoal('red');
          }
        }
      } else {
        // Loose ball physics + < 1.5 m automatic pickup!
        stepLooseBall(dt);
        if (celebrationTimer <= 0) {
          const candidates = [];
          const canGrab = (uid) => !(ball.pickupGrace > 0 && ball.lastKickerUid === uid);
          if (o.playerAlive?.() && canGrab(localUid())) {
            const d = Math.hypot(o.camera.position.x - ball.x, o.camera.position.z - ball.z);
            if (d <= BALL_PICKUP_DIST && Math.abs(o.camera.position.y - 1.7) <= 2.3) {
              candidates.push({ uid: localUid(), team: o.myTeam(), d });
            }
          }
          for (const r of getRemotes()) {
            if (!r?.alive || r.invulnerable || !r.id || !canGrab(r.id)) continue;
            const d = Math.hypot(r.eye.x - ball.x, r.eye.z - ball.z);
            if (d <= BALL_PICKUP_DIST && Math.abs(r.eye.y - 1.7) <= 2.3) {
              candidates.push({ uid: r.id, team: r.team, d });
            }
          }
          for (const b of o.bots || []) {
            const bUid = `bot_${b.index}`;
            if (!b.alive || !canGrab(bUid)) continue;
            const d = Math.hypot(b.g.position.x - ball.x, b.g.position.z - ball.z);
            if (d <= BALL_PICKUP_DIST) {
              candidates.push({ uid: bUid, team: b.team || 'red', d });
            }
          }
          if (candidates.length) {
            candidates.sort((a, c) => a.d - c.d);
            const pick = candidates[0];
            ball.carrierUid = pick.uid;
            ball.carrierTeam = pick.team;
            ball.lastTouchUid = pick.uid;
            if (pick.team === 'blue' || pick.team === 'red') ball.lastTouchByTeam[pick.team] = pick.uid;
            ball.vx = 0;
            ball.vz = 0;
            ball.superTrailTime = 0;
            if (pick.uid === localUid()) {
              o.sound?.('hit', null, 0.5);
              o.notify?.('⚽ МЯЧ У ВАС! ЛКМ — УДАР · X — СУПЕРУДАР (×3)');
            }
          }
        }
      }
    }

    // Animate behind-the-goal pyrotechnic & confetti celebration bursts
    for (let i = celebrationFx.length - 1; i >= 0; i--) {
      const fx = celebrationFx[i];
      fx.age += dt;
      const frac = fx.age / fx.dur;
      if (frac >= 1) {
        root.remove(fx.group);
        fx.group.traverse((m) => {
          if (m.geometry) m.geometry.dispose?.();
          if (m.material) m.material.dispose?.();
        });
        celebrationFx.splice(i, 1);
        continue;
      }
      for (const bm of fx.beams) {
        const t = Math.max(0, fx.age - bm.delay);
        const rise = Math.min(1, t / 0.35);
        const h = Math.max(0.1, bm.maxH * rise);
        bm.mesh.scale.set(1 + (1 - rise) * 0.4, h, 1 + (1 - rise) * 0.4);
        bm.mesh.position.y = h * 0.5;
        bm.mat.opacity = Math.max(0, 0.86 * (1 - Math.pow(frac, 1.35)));
      }
      for (const rg of fx.rings) {
        const t = Math.max(0, fx.age - rg.delay);
        const rf = Math.min(1, t / 1.15);
        const sc = 1 + rf * 7.5;
        rg.mesh.scale.set(sc, sc, 1);
        rg.mesh.position.y += dt * 3.4;
        rg.mat.opacity = Math.max(0, 0.9 * (1 - rf));
      }
      for (const pt of fx.particles) {
        pt.vy -= 14.5 * dt;
        pt.vx *= Math.exp(-0.55 * dt);
        pt.vz *= Math.exp(-0.55 * dt);
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y = Math.max(0.08, pt.mesh.position.y + pt.vy * dt);
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.rotation.x += pt.rx * dt;
        pt.mesh.rotation.y += pt.ry * dt;
        pt.mesh.rotation.z += pt.rz * dt;
        if (frac > 0.65) pt.mat.opacity = Math.max(0, (1 - frac) / 0.35);
      }
    }

    // Update 3D soccer ball visual (ALWAYS strictly on the ground at y = BALL_RADIUS!)
    ballGroup.position.set(ball.x, BALL_RADIUS, ball.z);
    const localHasBallNow = ball.carrierUid === localUid();
    const wantBeaconTex = ball.carrierTeam === 'blue' ? beaconTexBlue : ball.carrierTeam === 'red' ? beaconTexRed : beaconTexFree;
    if (wantBeaconTex && ballBeaconMat.map !== wantBeaconTex) {
      ballBeaconMat.map = wantBeaconTex;
      ballBeaconMat.needsUpdate = true;
    }
    const beaconHex = ball.carrierTeam === 'blue' ? 0x38b6ff : ball.carrierTeam === 'red' ? 0xff4d6a : 0xffe854;
    ballTetherMat.color.setHex(beaconHex);

    // Hide the overhead ball beacon whenever the local player has direct visual contact with the ball!
    vBallEye.set(ball.x, BALL_RADIUS + 0.15, ball.z);
    const camDist = camP.distanceTo(vBallEye);
    const ballInBush = isInBush(vBallEye);
    let hasVisualContact = false;
    if (!localHasBallNow) {
      const bushBlocksView =
        (inBushNow && camDist > BUSH_VISIBLE_DIST) ||
        (ballInBush && camDist > BUSH_VISIBLE_DIST) ||
        obscureBush(camP, vBallEye);
      if (!bushBlocksView) {
        o.camera.getWorldDirection(vCamFwd);
        vToBall.subVectors(vBallEye, camP);
        const len = vToBall.length();
        const inFrontFov = len < 0.05 || (vToBall.dot(vCamFwd) / len) > 0.52;
        if (inFrontFov && !o.wallBlocked?.(camP, vBallEye)) {
          hasVisualContact = true;
        }
      }
    }

    const showBeacon = !localHasBallNow && !hasVisualContact;
    ballBeaconSprite.visible = showBeacon;
    ballTether.visible = showBeacon;
    if (showBeacon) {
      const bob = Math.sin(ageClock * 4.2) * 0.16;
      const sc = THREE.MathUtils.clamp(1.15 + camDist * 0.036, 1.25, 3.1);
      ballBeaconSprite.position.y = 2.95 + bob;
      ballBeaconSprite.scale.set(sc, sc * 1.24, 1);
      ballTetherMat.opacity = 0.28 + 0.14 * Math.sin(ageClock * 5.0);
    }
    if (ball.superTrailTime > 0) {
      ballRingMat.color.setHex(0xffd633);
      ballSuperGlowMat.opacity = Math.min(0.68, ball.superTrailTime * 0.9);
      if (Math.random() < 0.65) {
        o.fx?.sparks?.(new THREE.Vector3(ball.x, 0.5, ball.z), null, 'heal', 2, 2.5);
      }
    } else {
      ballSuperGlowMat.opacity = 0;
      ballRingMat.color.setHex(
        ball.carrierTeam === 'blue' ? 0x38b6ff : ball.carrierTeam === 'red' ? 0xff4d6a : 0xffffff,
      );
    }

    return {
      blueGoals: goals.blue,
      redGoals: goals.red,
      localHasBall: localHasBallNow,
      carrierUid: ball.carrierUid,
      carrierTeam: ball.carrierTeam,
      ballX: ball.x,
      ballZ: ball.z,
      celebrating: celebrationTimer > 0,
      lastScorerTeam,
      lastScorerName,
      winner: winnerTeam,
    };
  }

  function tryBotPickupMedkit(b) {
    if (!active || !b?.alive) return false;
    const maxHp = b.maxHealth || 150;
    if (b.health >= maxHp * 0.85) return false;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      if (Math.hypot(b.g.position.x - pk.x, b.g.position.z - pk.z) <= 1.85) {
        pk.cd = BALL_MEDKIT_RESPAWN;
        pk.icon.visible = false;
        b.health = Math.min(maxHp, b.health + 120);
        b.fg.scale.x = Math.max(0.001, b.health / maxHp);
        b.fg.position.x = -(1 - b.health / maxHp) * 0.48;
        o.fx?.sparks?.(new THREE.Vector3(pk.x, 0.8, pk.z), null, 'heal', 10, 3);
        return true;
      }
    }
    return false;
  }

  function nearestReadyMedkit(pos, maxDist = 26) {
    if (!active || !pos) return null;
    let best = null, bestD = maxDist;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      const d = Math.hypot(pk.x - pos.x, pk.z - pos.z);
      if (d < bestD) { bestD = d; best = { x: pk.x, z: pk.z, dist: d }; }
    }
    return best;
  }

  function getMapFeatures() {
    const bushes = [];
    for (const b of bushBoxes) {
      if (!b.cut) bushes.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ });
    }
    return {
      halfW: BALL_HALF_W,
      halfL: BALL_HALF_L,
      goalHalfW: GOAL_HALF_W,
      goalLineZ: GOAL_LINE_Z,
      walls: obstacleColliders,
      bushes,
      pickups: medkitPickups.map((pk) => ({ x: pk.x, z: pk.z, kind: 'medkit', ready: pk.cd <= 0 })),
      ball: { x: ball.x, z: ball.z, team: ball.carrierTeam },
    };
  }

  function deactivate() {
    active = false;
    root.visible = false;
    resetMatchState();
  }

  return {
    activate,
    deactivate,
    update,
    setGraphics,
    resetMatchState,
    kickBall,
    simulateBallKick,
    findBestGoalShot,
    findBestClearanceKick,
    receiveBallKick,
    dropBallAt,
    receiveBallDrop,
    receivePickup,
    onCarrierDied,
    evaluateWinner,
    tryBotPickupMedkit,
    nearestReadyMedkit,
    isInBush,
    obscureBush,
    damageBushesAlongSegment,
    damageBushesInRadius,
    receiveBushDamage,
    getMapFeatures,
    getObstacleColliders: () => obstacleColliders,
    getNetState,
    applyNetState,
    localHasBall: () => active && ball.carrierUid === localUid(),
    botHasBall: (b) => active && !!b && ball.carrierUid === `bot_${b.index}`,
    getState: () => ({
      active,
      blueGoals: goals.blue,
      redGoals: goals.red,
      ballX: ball.x,
      ballZ: ball.z,
      carrierUid: ball.carrierUid,
      carrierTeam: ball.carrierTeam,
      localHasBall: ball.carrierUid === localUid(),
      celebrating: celebrationTimer > 0,
      lastScorerTeam,
      lastScorerName,
      winner: winnerTeam,
    }),
  };
}
