// Bounty ("Награда") mode & richly crafted 3D Desert Oasis Canyon arena (21x33 180°-symmetric).
// Features:
// - 21x33 180°-symmetric canyon layout based on the reference Bounty map, enriched with extra green bushes
//   and sculpted red-sandstone desert boulders ('O') for deep tactical cover.
// - No overhead star badges above enemies (keeps bush stealth & cover 100% fair!).
// - Hidden bounty tracking (2..7 stars per player/bot); kills add victim's stars to team score & +1 killer star (max 7).
// - First team to reach 50 stars wins IMMEDIATELY! (6-minute timer + Center Blue Star tiebreaker as fallback).
// - Single glowing Center Blue Star at (0,0): +1 team star, marks holder's 1 star BLUE in HUD, transfers to killer on death.
// - Layer-interleaved lush wind-swaying grass tufts (100% bush coverage on EVERY graphics tier, zero bare mounds!)
//   and smooth volumetric inside-bush fog (zero flat rectangular walls inside bushes!).
// - High-graphics desert canyon showpiece: stratified red-rock cliffs, swaying oasis palm trees, western lantern posts,
//   water reeds & oasis ripples, carved center star dais, golden sunbeams, and drifting warm desert dust motes!
import * as THREE from 'three';
import {
  BUSH_VISIBLE_DIST,
  BUSH_MAX_HP,
  buildBushBoundaryGeometry,
  buildBushPerimeterBorderGeometry,
  createBushBoundaryWallMaterial,
  createBushEdgeStalksMesh,
  updateBushEdgeStalksMesh,
  buildCutBushStumpMesh,
  buildOrganicBushMoundGeometry,
  buildTuftSheafGeometry,
  createStalkFieldMaterial,
  createBushLeafTexture,
} from './gem-grab.js';

export const BOUNTY_TILE = 2.6;
export const BOUNTY_COLS = 21;
export const BOUNTY_ROWS = 33;
export const BOUNTY_HALF_W = (BOUNTY_COLS * BOUNTY_TILE) / 2; // 27.3 m
export const BOUNTY_HALF_L = (BOUNTY_ROWS * BOUNTY_TILE) / 2; // 42.9 m
export const BOUNTY_CEIL_Y = 20.2;
export const BOUNTY_MAX_FOOT_Y = 18.5;
export const BOUNTY_DURATION = 360; // 6 minutes fallback timer
export const BOUNTY_WIN_STARS = 50; // First team to reach 50 stars wins automatically!
export const BOUNTY_START_STARS = 2;
export const BOUNTY_MAX_STARS = 7;

// Upper half (rows 0..15) + center palindrome row 16; rows 17..32 are the exact 180° rotational mirror!
// Legend: W = terracotta brick wall, O = sculpted sandstone rock boulder, B = lush green bush,
//         ~ = turquoise water pond, C = flowering desert cactus, R = oak barrel, S = center Blue Star, . = desert sand.
const BOUNTY_UPPER_ROWS = [
  'BB.................RR', //  0 (Red spawn line on row 1 cols 8, 10, 12; corner bushes & 2x2 barrels)
  'BB.................RR', //  1
  '..O...........O......', //  2 (Extra flank sandstone boulders)
  '.......W......BB.....', //  3 (Stepped Red spawn cover wall + flank bush)
  '....B..WWWW...BB.....', //  4
  '...BB....WWWW....O...', //  5 (Extra flank boulder & bush pocket)
  '.B.B.............BB..', //  6
  '.BBB.....O.......BBB.', //  7 (Upper-left bush + mid boulder + right bush)
  '.BBBW....BB......BBB.', //  8
  '.BBBWWW..BB....WWWWB.', //  9
  '..BBWWWWBBB..O..WWW..', // 10 (Extra mid-right cover boulder)
  '...BB.BBBBB......BB..', // 11 (Extra flank bush pocket)
  '.O....BBBB~~~~...BB..', // 12 (Upper-right L-pond top bar + left boulder)
  '.W....BBB.CC~~..BB...', // 13 (2 flowering cacti inside upper L-pond crook)
  '.WWW..BB....~~BBBB...', // 14 (Mid-left stepped wall + pond right leg + lush bushes)
  '.WWWW.BB.....BBBBB...', // 15
  '..WW.BBB..S..BBB.WW..', // 16 (Exact center: glowing Blue Star at col 10, row 16!)
];

export const BOUNTY_GRID = [
  ...BOUNTY_UPPER_ROWS,
  ...BOUNTY_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

// Map 2 ("Телепорты"): 21x33 180°-symmetric blue-violet arena with tall pink/crimson walls (3.65-3.85 m,
// blocking direct bullets!), blue X-blocks, red cones, lush bushes & 2 linked 1.5 s Yellow Teleporters!
const BOUNTY_MAP2_UPPER_ROWS = [
  '.....................', //  0 (Red spawn row 1 cols 8,10,12)
  '.....................', //  1
  '.....................', //  2
  '.....................', //  3
  '...................P.', //  4 (Far top-right 1x2 tall pink wall)
  '..BB...............P.', //  5 (Upper-left bush + tall pink/blue wall)
  '..BB........BBB......', //  6 (Right central bush column)
  '..BX.....KX.BBB......', //  7 (Upper center red pin + blue X-block)
  '..BP.....X..BBB......', //  8
  '..BP.BBB....BBFF.....', //  9 (Left central bush column; right tall crimson wall)
  '...P.BBB....BBFF.K...', // 10 (Far right red pin + blue block + bush)
  '.....BBB....BBF..XB..', // 11
  '.....BBB....BBF..BB..', // 12
  '.....BBFF...BBF......', // 13 (Left tall crimson wall)
  '.XX..BBFF..BBFF..T...', // 14 (Far-left blue X-blocks; RIGHT TELEPORTER T at col 17, row 14!)
  '.PP..BBF...BBFF......', // 15 (Far-left tall pink walls)
  '.....BBF..S..FBB.....', // 16 (Center palindrome row — Blue Star at col 10!)
];

export const BOUNTY_MAP2_GRID = [
  ...BOUNTY_MAP2_UPPER_ROWS,
  ...BOUNTY_MAP2_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const BOUNTY_MAPS = {
  map1: { id: 'map1', name: 'Каньон', grid: BOUNTY_GRID },
  map2: { id: 'map2', name: 'Телепорты', grid: BOUNTY_MAP2_GRID },
};

export const BOUNTY_TP_CHARGE_SEC = 1.5;
export const BOUNTY_TP_RADIUS = 1.95;

export const bountyTileToWorld = (col, row) => ({
  x: (col - 10) * BOUNTY_TILE,
  z: (16 - row) * BOUNTY_TILE, // Row 0 = +41.6 (Red north), Row 16 = 0 (Center), Row 32 = -41.6 (Blue south)
});

function createDesertFloorTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#ecae74', '#de985e'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      const grad = g.createLinearGradient(x * 128, y * 128, (x + 1) * 128, (y + 1) * 128);
      grad.addColorStop(0, cols[(x + y) % 2]);
      grad.addColorStop(1, (x + y) % 2 === 0 ? '#e3a268' : '#d58c52');
      g.fillStyle = grad;
      g.fillRect(x * 128, y * 128, 128, 128);
      // Warm beveled stone-sand edge
      g.strokeStyle = 'rgba(130, 62, 24, 0.18)';
      g.lineWidth = 2.5;
      g.strokeRect(x * 128 + 1.5, y * 128 + 1.5, 125, 125);
      g.fillStyle = 'rgba(255, 232, 198, 0.12)';
      g.fillRect(x * 128 + 4, y * 128 + 4, 120, 7);
      for (let k = 0; k < 22; k++) {
        const px = x * 128 + ((k * 37 + y * 53) % 116) + 6;
        const py = y * 128 + ((k * 61 + x * 29) % 116) + 6;
        g.fillStyle = k % 2 === 0 ? 'rgba(255, 234, 200, 0.18)' : 'rgba(136, 66, 26, 0.14)';
        g.fillRect(px, py, k % 3 === 0 ? 5 : 3, 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(BOUNTY_COLS / 2, BOUNTY_ROWS / 2);
  return tex;
}

function createTerracottaWallTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#e59267');
  grad.addColorStop(0.28, '#cc724b');
  grad.addColorStop(0.82, '#a75334');
  grad.addColorStop(1, '#7c3822');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  // Layered sculpted desert bricks with subtle highlight & mortar
  g.strokeStyle = 'rgba(68, 24, 12, 0.44)';
  g.lineWidth = 4;
  for (const y of [64, 128, 192]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
    g.fillStyle = 'rgba(255, 214, 174, 0.18)';
    g.fillRect(0, y + 2, 256, 5);
  }
  for (let row = 0; row < 4; row++) {
    const off = (row % 2) * 64;
    for (let x = off; x < 256; x += 128) {
      g.beginPath();
      g.moveTo(x, row * 64);
      g.lineTo(x, (row + 1) * 64);
      g.stroke();
    }
  }
  // Subtle sandstone weather speckles
  for (let i = 0; i < 48; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,220,180,0.12)' : 'rgba(65,24,12,0.14)';
    g.fillRect((i * 53) % 248, (i * 79) % 248, 5, 3);
  }
  g.strokeStyle = 'rgba(255, 212, 172, 0.28)';
  g.lineWidth = 4;
  g.strokeRect(5, 5, 246, 246);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCanyonCliffTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#e39b66');
  grad.addColorStop(0.18, '#c96f44');
  grad.addColorStop(0.40, '#b35734');
  grad.addColorStop(0.62, '#d4824f');
  grad.addColorStop(0.84, '#9b482a');
  grad.addColorStop(1.0, '#78341e');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  // Horizontal canyon sedimentary strata waves
  const bands = [
    [28, 12, 'rgba(255,212,164,0.22)'],
    [76, 16, 'rgba(84,30,14,0.20)'],
    [122, 10, 'rgba(255,198,142,0.24)'],
    [164, 18, 'rgba(72,26,12,0.24)'],
    [214, 14, 'rgba(244,172,118,0.18)'],
  ];
  for (const [by, bh, col] of bands) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, by);
    for (let x = 0; x <= 512; x += 32) {
      g.lineTo(x, by + Math.sin(x * 0.03 + by) * 5);
    }
    for (let x = 512; x >= 0; x -= 32) {
      g.lineTo(x, by + bh + Math.cos(x * 0.025 + by) * 4);
    }
    g.closePath();
    g.fill();
  }
  // Vertical rock fissures
  g.strokeStyle = 'rgba(64, 22, 10, 0.24)';
  g.lineWidth = 3;
  for (let x = 36; x < 512; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + ((x % 3) - 1) * 8, 128);
    g.lineTo(x - ((x % 2) * 6), 256);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

function createDesertBushTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const bg = g.createLinearGradient(0, 128, 0, 0);
  bg.addColorStop(0, '#0f521e');
  bg.addColorStop(0.55, '#1f8630');
  bg.addColorStop(1, '#38b842');
  g.fillStyle = bg;
  g.fillRect(0, 0, 128, 128);
  const palette = ['#0d4217', '#186c25', '#279634', '#3ec046', '#66de52'];
  for (let i = 0; i < 65; i++) {
    const x = (i * 23 + (i % 7) * 11) % 128;
    const h = 36 + ((i * 19) % 72);
    const w = 6 + (i % 5) * 2;
    g.fillStyle = palette[i % palette.length];
    g.beginPath();
    g.moveTo(x - w * 0.5, 128);
    g.lineTo(x, 128 - h);
    g.lineTo(x + w * 0.5, 128);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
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

function buildBlueStar3D() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.86 : 0.40;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.09,
  });
  starGeo.center();
  const starMat = new THREE.MeshStandardMaterial({
    color: 0x2cb8ff,
    emissive: 0x0c78e0,
    emissiveIntensity: 1.35,
    roughness: 0.16,
    metalness: 0.45,
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  g.add(starMesh);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x4ae0ff,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.12, 32), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.82;
  g.add(halo);

  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0x38d9ff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.90, 6.2, 16, 1, true), pillarMat);
  pillar.position.y = 2.2;
  g.add(pillar);

  g.traverse((m) => (m.raycast = () => {}));
  g.userData = { starMesh, haloMat, pillarMat };
  return g;
}

function buildCactusMesh(bodyMat, flowerMat) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.62, 12), bodyMat);
  trunk.position.y = 0.81;
  trunk.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), bodyMat);
  cap.position.y = 1.62;
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 6, 8), bodyMat);
  armL.position.set(-0.48, 0.98, 0);
  armL.rotation.z = 0.42;
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 6, 8), bodyMat);
  armR.position.set(0.46, 0.84, 0);
  armR.rotation.z = -0.46;
  const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), flowerMat);
  flower.position.y = 2.04;
  g.add(trunk, cap, armL, armR, flower);
  return { g, trunk };
}

function buildBarrelMesh(woodMat, bandMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 1.56, 14), woodMat);
  body.position.y = 0.78;
  body.castShadow = true;
  body.receiveShadow = true;
  const b1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.048, 6, 18), bandMat);
  b1.rotation.x = Math.PI / 2;
  b1.position.y = 0.38;
  const b2 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.048, 6, 18), bandMat);
  b2.rotation.x = Math.PI / 2;
  b2.position.y = 1.18;
  g.add(body, b1, b2);
  return { g, body };
}

// Sculpted multi-rock Red-Sandstone Desert Boulder cluster (solid cover prop!)
function buildSandstoneBoulderMesh(rockMat, rockHighlightMat, seed = 0) {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 1), rockMat);
  main.scale.set(1.06, 1.18, 0.98);
  main.position.set(0, 1.15, 0);
  main.rotation.set(0.18 + (seed % 3) * 0.14, seed * 1.1, -0.12);
  main.castShadow = true;
  main.receiveShadow = true;
  g.add(main);

  const side1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), rockHighlightMat);
  side1.scale.set(1.1, 0.92, 1.0);
  side1.position.set(0.62, 0.62, 0.44);
  side1.rotation.set(0.3, seed * 0.7, 0.25);
  side1.castShadow = true;
  side1.receiveShadow = true;
  side1.raycast = () => {};
  g.add(side1);

  const side2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), rockMat);
  side2.scale.set(1.05, 0.78, 1.12);
  side2.position.set(-0.58, 0.48, -0.36);
  side2.rotation.set(-0.25, seed * 1.6, -0.2);
  side2.castShadow = true;
  side2.raycast = () => {};
  g.add(side2);

  // Small desert base pebbles
  for (let i = 0; i < 3; i++) {
    const a = seed * 1.3 + i * 2.1;
    const peb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.08, 0), rockHighlightMat);
    peb.scale.set(1.2, 0.55, 1.0);
    peb.position.set(Math.cos(a) * 1.05, 0.12, Math.sin(a) * 1.05);
    peb.raycast = () => {};
    g.add(peb);
  }
  return { g, main };
}

// Graceful swaying Desert Oasis Palm Tree (for High graphics skyline!)
function buildOasisPalmTree(trunkMat, frondMat, seed = 0) {
  const g = new THREE.Group();
  const segs = 6;
  const hSeg = 1.45;
  let curY = 0, curX = 0;
  const leanDir = seed % 2 === 0 ? 1 : -1;
  for (let i = 0; i < segs; i++) {
    const rBot = 0.44 - i * 0.045;
    const rTop = 0.39 - i * 0.045;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, hSeg + 0.08, 8), trunkMat);
    const tilt = leanDir * (0.04 + i * 0.025);
    seg.position.set(curX + Math.sin(tilt) * hSeg * 0.5, curY + hSeg * 0.5, 0);
    seg.rotation.z = -tilt;
    seg.raycast = () => {};
    g.add(seg);
    curX += Math.sin(tilt) * hSeg;
    curY += Math.cos(tilt) * hSeg;
  }
  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 + seed * 0.7;
    const fg = new THREE.Group();
    fg.rotation.y = a;
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.3), frondMat);
    blade1.position.set(0, 0.22, 1.15);
    blade1.rotation.x = -0.18;
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 1.6), frondMat);
    blade2.position.set(0, -0.25, 2.85);
    blade2.rotation.x = 0.48;
    fg.add(blade1, blade2);
    fg.traverse((m) => (m.raycast = () => {}));
    crown.add(fg);
  }
  g.add(crown);
  return { g, crown };
}

export function createBountyMode(o) {
  const root = new THREE.Group();
  root.name = 'BountyDesertArena';
  root.visible = false;

  const mapRoot = new THREE.Group();
  const tierFastGroup = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(mapRoot, tierFastGroup, tierBalancedGroup, tierHighGroup);

  const mapSolids = [];
  const mapColliders = [];
  const bushBoxes = [];
  const bushCores = [];
  const waterTiles = [];
  const cactusTiles = [];
  const barrelTiles = [];
  const rockTiles = [];
  const waterMats = [];
  const lanternHalos = [];
  const swayingCrowns = [];
  const desertMotes = [];
  let stalkFieldMesh = null;
  let stalkFieldMat = null;
  let bushMoundMesh = null;
  let bushMoundMat = null;
  let bushBorderLine = null;
  let bushWallMesh = null;
  let bushWallMat = null;
  let bushEdgeStalkMesh = null;
  let bushEdgeStalkMat = null;
  let stalkMaxCount = 0;

  // Smooth volumetric inside-bush visibility fog (5.0 m clear sight radius, ZERO flat rectangular walls!)
  const cameraBushRig = new THREE.Group();
  const cameraBushLayers = [
    { r: 4.98, base: 0.14, order: 58 },
    { r: 5.14, base: 0.36, order: 59 },
    { r: 5.32, base: 0.72, order: 60 },
    { r: 5.58, base: 0.99, order: 61 },
  ].map(({ r, base, order }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x135222,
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

  const floorTex = createDesertFloorTexture();
  const wallTex = createTerracottaWallTexture();
  const cliffTex = createCanyonCliffTexture();
  const bushTex = createDesertBushTexture() || createBushLeafTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    color: floorTex ? 0xffffff : 0xe8a46c,
    map: floorTex || null,
    roughness: 0.84,
    metalness: 0.04,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallTex ? 0xffffff : 0xc86d48,
    map: wallTex || null,
    roughness: 0.58,
    metalness: 0.08,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: 0xf0a678,
    roughness: 0.48,
    metalness: 0.06,
  });
  const cliffMat = new THREE.MeshStandardMaterial({
    color: cliffTex ? 0xffffff : 0xbd623b,
    map: cliffTex || null,
    roughness: 0.86,
    metalness: 0.04,
  });
  const cliffCapMat = new THREE.MeshStandardMaterial({
    color: 0xe69c68,
    roughness: 0.78,
    metalness: 0.04,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xb95c38,
    roughness: 0.84,
    metalness: 0.05,
  });
  const rockHighlightMat = new THREE.MeshStandardMaterial({
    color: 0xd67c4e,
    roughness: 0.76,
    metalness: 0.05,
  });
  const bushCoreMat = new THREE.MeshStandardMaterial({
    color: 0x269c36,
    map: bushTex || null,
    roughness: 0.86,
    metalness: 0.02,
  });
  const cactusBodyMat = new THREE.MeshStandardMaterial({
    color: 0x2ec042,
    roughness: 0.68,
    metalness: 0.05,
  });
  const cactusFlowerMat = new THREE.MeshStandardMaterial({
    color: 0xff4949,
    emissive: 0x8c1818,
    emissiveIntensity: 0.42,
    roughness: 0.42,
  });
  const barrelWoodMat = new THREE.MeshStandardMaterial({
    color: 0x995c2e,
    roughness: 0.74,
    metalness: 0.06,
  });
  const barrelBandMat = new THREE.MeshStandardMaterial({
    color: 0x424852,
    roughness: 0.40,
    metalness: 0.72,
  });
  const waterRimMat = new THREE.MeshStandardMaterial({
    color: 0xc27a4c,
    roughness: 0.76,
    metalness: 0.05,
  });
  const reedMat = new THREE.MeshStandardMaterial({
    color: 0x48b848,
    roughness: 0.75,
  });
  const palmTrunkMat = new THREE.MeshStandardMaterial({
    color: 0x8a5430,
    roughness: 0.88,
  });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    color: 0x38a840,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  // 4 symmetric flank medkits (25 s respawn)
  const medkitPickups = [];
  const PICKUP_RESPAWN = 25.0;

  // Center Blue Star 3D mesh
  const centerBlueStarMesh = buildBlueStar3D();
  centerBlueStarMesh.position.set(0, 1.02, 0);
  centerBlueStarMesh.visible = false;

  // ── BOUNTY SCORING & BLUE STAR STATE ──
  let active = false;
  let builtMapId = null;
  let ageClock = 0;
  let currentTier = 'balanced';
  const teleporters = []; // [{ x, z, coreMat, ringMesh, ringMat, beamMesh, beamMat }]
  let tpTimer = 0;        // 1.5 s countdown when activated; 0 = idle
  let tpCooldown = 0;     // 1.8 s cooldown after firing
  let tpSeq = 0;          // Authoritative host teleport sequence counter
  let lastSeenTpSeq = 0;  // Guest-side last processed teleport sequence
  let teamScore = { blue: 0, red: 0 };
  let centerBlueStarActive = true;
  let blueStarHolder = null; // { uid, team } | null
  let winnerTeam = null; // Set immediately when either team reaches BOUNTY_WIN_STARS (50)!
  const starsByUid = new Map(); // uid -> 2..7
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

  const getRemotes = () => (o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []));
  const localUid = () => o.localUid?.() || 'local';

  function getStars(uid) {
    if (!uid) return BOUNTY_START_STARS;
    const v = starsByUid.get(uid);
    return Number.isFinite(v) ? THREE.MathUtils.clamp(v, BOUNTY_START_STARS, BOUNTY_MAX_STARS) : BOUNTY_START_STARS;
  }

  function setStars(uid, count) {
    if (!uid) return;
    starsByUid.set(uid, THREE.MathUtils.clamp(Math.round(count), BOUNTY_START_STARS, BOUNTY_MAX_STARS));
  }

  function checkStarWin() {
    if (winnerTeam) return winnerTeam;
    if (teamScore.blue >= BOUNTY_WIN_STARS) winnerTeam = 'blue';
    else if (teamScore.red >= BOUNTY_WIN_STARS) winnerTeam = 'red';
    return winnerTeam;
  }

  function createVioletFloorTexture() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    if (!g) return null;
    const cols = ['#3c4396', '#454da6'];
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        g.fillStyle = cols[(x + y) % 2];
        g.fillRect(x * 128, y * 128, 128, 128);
        g.strokeStyle = 'rgba(20, 24, 66, 0.22)';
        g.lineWidth = 3;
        g.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(BOUNTY_COLS / 2, BOUNTY_ROWS / 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function clearBuiltArena() {
    for (const grp of [mapRoot, tierFastGroup, tierBalancedGroup, tierHighGroup]) {
      while (grp.children.length) grp.remove(grp.children[0]);
    }
    mapSolids.length = 0;
    mapColliders.length = 0;
    bushBoxes.length = 0;
    waterTiles.length = 0;
    cactusTiles.length = 0;
    barrelTiles.length = 0;
    rockTiles.length = 0;
    medkitPickups.length = 0;
    teleporters.length = 0;
    tpTimer = 0;
    tpCooldown = 0;
    tpSeq = 0;
    lastSeenTpSeq = 0;
    bushMoundMesh = null;
    stalkFieldMesh = null;
    bushWallMesh = null;
    bushEdgeStalkMesh = null;
    bushBorderLine = null;
  }

  function buildArenaGeometry(mapId = 'map1') {
    const targetId = BOUNTY_MAPS[mapId] ? mapId : 'map1';
    if (builtMapId === targetId) return;
    clearBuiltArena();
    builtMapId = targetId;
    const isTpMap = targetId === 'map2';
    const activeGrid = BOUNTY_MAPS[targetId].grid;

    // 1. Checkered Arena Floor
    const activeFloorMat = isTpMap
      ? new THREE.MeshStandardMaterial({ map: createVioletFloorTexture(), color: 0xcfd6ff, roughness: 0.78 })
      : floorMat;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_HALF_W * 2 + 2, 0.4, BOUNTY_HALF_L * 2 + 2), activeFloorMat);
    floor.position.set(0, -0.2, 0);
    floor.receiveShadow = true;
    mapRoot.add(floor);
    mapSolids.push(floor);

    // 2. Perimeter Cliffs + Invisible Hook Ceiling
    const wallH = 8.5;
    const activePerimMat = isTpMap ? new THREE.MeshStandardMaterial({ color: 0x262a68, roughness: 0.72 }) : cliffMat;
    const activeRimMat = isTpMap ? new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 }) : cliffCapMat;
    const perims = [
      { x: 0, z: BOUNTY_HALF_L + 1.0, w: BOUNTY_HALF_W * 2 + 4, d: 2.0 },
      { x: 0, z: -BOUNTY_HALF_L - 1.0, w: BOUNTY_HALF_W * 2 + 4, d: 2.0 },
      { x: BOUNTY_HALF_W + 1.0, z: 0, w: 2.0, d: BOUNTY_HALF_L * 2 + 4 },
      { x: -BOUNTY_HALF_W - 1.0, z: 0, w: 2.0, d: BOUNTY_HALF_L * 2 + 4 },
    ];
    for (const pr of perims) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pr.w, wallH, pr.d), activePerimMat);
      m.position.set(pr.x, wallH / 2, pr.z);
      m.receiveShadow = true;
      mapRoot.add(m);
      mapSolids.push(m);
      mapColliders.push({ x: pr.x, z: pr.z, hw: pr.w / 2, hd: pr.d / 2, y1: wallH });

      const rim = new THREE.Mesh(new THREE.BoxGeometry(pr.w + 0.3, 0.55, pr.d + 0.3), activeRimMat);
      rim.position.set(pr.x, wallH + 0.2, pr.z);
      rim.raycast = () => {};
      tierFastGroup.add(rim);
    }
    const ceilMesh = new THREE.Mesh(
      new THREE.BoxGeometry(BOUNTY_HALF_W * 2 + 6, 0.8, BOUNTY_HALF_L * 2 + 6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    ceilMesh.position.set(0, BOUNTY_CEIL_Y + 0.4, 0);
    ceilMesh.userData.isCeiling = true;
    mapRoot.add(ceilMesh);
    mapSolids.push(ceilMesh);

    const desertFillLight = new THREE.HemisphereLight(isTpMap ? 0xd8dfff : 0xffe6b8, isTpMap ? 0x2d3272 : 0xb86d3c, 0.65);
    mapRoot.add(desertFillLight);

    // 3. Team Spawn Pads (3 Red north +Z, 3 Blue south -Z)
    for (const team of ['red', 'blue']) {
      const z = team === 'red' ? bountyTileToWorld(10, 1).z : bountyTileToWorld(10, 31).z;
      const col = team === 'red' ? 0xe63946 : 0x2699ff;
      const padMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false });
      const ringMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.90, side: THREE.DoubleSide, depthWrite: false });
      for (const sc of [8, 10, 12]) {
        const sx = bountyTileToWorld(sc, 1).x;
        const disc = new THREE.Mesh(new THREE.CircleGeometry(1.02, 24), padMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(sx, 0.03, z);
        disc.raycast = () => {};
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.18, 24), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(sx, 0.04, z);
        ring.raycast = () => {};
        mapRoot.add(disc, ring);
      }
    }

    // 4. Parse every single tile of activeGrid!
    const wallBoxGeo = new THREE.BoxGeometry(BOUNTY_TILE - 0.04, 2.55, BOUNTY_TILE - 0.04);
    const wallCapGeo = new THREE.BoxGeometry(BOUNTY_TILE + 0.06, 0.26, BOUNTY_TILE + 0.06);
    const tallPinkGeo = new THREE.BoxGeometry(BOUNTY_TILE - 0.04, 3.85, BOUNTY_TILE - 0.04); // Tall enough to block direct bullets!
    const tallFenceGeo = new THREE.BoxGeometry(BOUNTY_TILE - 0.08, 3.65, BOUNTY_TILE - 0.08);
    const blueBoxGeo = new THREE.BoxGeometry(BOUNTY_TILE - 0.06, 3.15, BOUNTY_TILE - 0.06);
    const pinkWallMat = new THREE.MeshStandardMaterial({ color: 0xe11d74, roughness: 0.42, metalness: 0.18 });
    const pinkDarkMat = new THREE.MeshStandardMaterial({ color: 0x831843, roughness: 0.55, metalness: 0.25 });
    const pinkCapMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35, metalness: 0.15 });
    const neonPinkMat = new THREE.MeshBasicMaterial({ color: 0xff5cc8, toneMapped: false });
    const jerseyRedMat = new THREE.MeshStandardMaterial({ color: 0xe62020, roughness: 0.34, metalness: 0.08 });
    const jerseyRedDarkMat = new THREE.MeshStandardMaterial({ color: 0xb51212, roughness: 0.42, metalness: 0.1 });
    // Exact water-filled red molded road jersey barrier cross-section matching reference image!
    // Wide flared base with curved concave lower slopes sweeping smoothly up into a slim tall vertical wall (3.65 m high).
    const jerseyShape = new THREE.Shape();
    const bw = BOUNTY_TILE * 0.47; // wide base half-width (~1.22 m)
    const tw = BOUNTY_TILE * 0.16; // slim upper wall half-width (~0.42 m)
    const bh = 3.65;               // tall enough to block direct bullets!
    jerseyShape.moveTo(-bw, 0);
    jerseyShape.lineTo(bw, 0);
    jerseyShape.lineTo(bw, 0.46);
    jerseyShape.bezierCurveTo(bw * 0.56, 0.92, tw * 1.16, 1.75, tw, 2.38);
    jerseyShape.lineTo(tw, bh - 0.06);
    jerseyShape.quadraticCurveTo(tw, bh, tw - 0.08, bh);
    jerseyShape.lineTo(-(tw - 0.08), bh);
    jerseyShape.quadraticCurveTo(-tw, bh, -tw, bh - 0.06);
    jerseyShape.lineTo(-tw, 2.38);
    jerseyShape.bezierCurveTo(-(tw * 1.16), 1.75, -(bw * 0.56), 0.92, -bw, 0.46);
    jerseyShape.closePath();
    const jerseyBarrierGeo = new THREE.ExtrudeGeometry(jerseyShape, {
      depth: BOUNTY_TILE - 0.06,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    jerseyBarrierGeo.translate(0, 0, -(BOUNTY_TILE - 0.06) / 2);
    const jerseyRibGeo = new THREE.BoxGeometry(0.42, 1.48, 0.24);
    const jerseyLugGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.28, 10);
    const jerseyCapHoleGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10);

    const crimsonWallMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.48, metalness: 0.22 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.72 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.82 });
    const reflectWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, toneMapped: false });
    const blueCrateMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.40, metalness: 0.25 });
    const blueFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.48, metalness: 0.65 });
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, toneMapped: false });
    const redConeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.18 });
    const bushCoreGeo = new THREE.BoxGeometry(BOUNTY_TILE * 0.44, 1.92, BOUNTY_TILE * 0.44);
    const cutStumpMat = new THREE.MeshStandardMaterial({ color: 0x164a1a, roughness: 0.92, metalness: 0.04 });
    const cutStemMat = new THREE.MeshStandardMaterial({ color: 0x28782e, roughness: 0.85, metalness: 0.04 });

    for (let r = 0; r < activeGrid.length; r++) {
      const line = activeGrid[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === '.' || ch === 'S') continue;
        const { x, z } = bountyTileToWorld(c, r);

        if (ch === 'P') {
          const block = new THREE.Mesh(tallPinkGeo, pinkWallMat);
          block.position.set(x, 1.925, z);
          block.castShadow = true;
          block.receiveShadow = true;
          mapRoot.add(block);
          mapSolids.push(block);
          mapColliders.push({ x, z, hw: BOUNTY_TILE / 2 + 0.04, hd: BOUNTY_TILE / 2 + 0.04, y1: 3.85 });
          const cap = new THREE.Mesh(wallCapGeo, pinkCapMat);
          cap.position.set(x, 3.88, z);
          cap.raycast = () => {};
          tierFastGroup.add(cap);
          // Balanced & High: armored base plinth + recessed neon panel trim + metal corner ribs
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.10, 0.48, BOUNTY_TILE + 0.10), pinkDarkMat);
          plinth.position.set(x, 0.24, z);
          plinth.raycast = () => {};
          const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.04, 0.14, BOUNTY_TILE + 0.04), neonPinkMat);
          neonStrip.position.set(x, 3.42, z);
          neonStrip.raycast = () => {};
          tierBalancedGroup.add(plinth, neonStrip);
          // High: vertical metallic corner ribs + mid recessed accent band
          const midBand = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.06, 0.26, BOUNTY_TILE + 0.06), steelMat);
          midBand.position.set(x, 1.95, z);
          midBand.raycast = () => {};
          tierHighGroup.add(midBand);
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.72, 0.24), steelMat);
              rib.position.set(x + sx * (BOUNTY_TILE * 0.48), 1.90, z + sz * (BOUNTY_TILE * 0.48));
              rib.raycast = () => {};
              tierHighGroup.add(rib);
            }
          }
        } else if (ch === 'F') {
          // Exact molded red water-filled road jersey barrier (matching reference image!)
          // Invisible solid collision/raycast box so hitscan & movement are airtight across all tiers
          const hitBox = new THREE.Mesh(tallFenceGeo, new THREE.MeshBasicMaterial({ visible: false }));
          hitBox.position.set(x, 1.825, z);
          mapRoot.add(hitBox);
          mapSolids.push(hitBox);
          mapColliders.push({ x, z, hw: BOUNTY_TILE / 2 + 0.02, hd: BOUNTY_TILE / 2 + 0.02, y1: 3.65 });

          // Curved concave molded red jersey barrier mesh
          const bg = new THREE.Group();
          bg.position.set(x, 0, z);
          const bodyMesh = new THREE.Mesh(jerseyBarrierGeo, jerseyRedMat);
          bodyMesh.castShadow = true;
          bodyMesh.receiveShadow = true;
          bg.add(bodyMesh);
          bg.traverse((m) => { m.raycast = () => {}; });
          mapRoot.add(bg);

          // Balanced & High: molded vertical stiffening buttress ribs along both curved lower slopes
          for (const sideX of [-1, 1]) {
            for (const ribZ of [-0.58, 0.58]) {
              const rib = new THREE.Mesh(jerseyRibGeo, jerseyRedMat);
              rib.position.set(x + sideX * 0.66, 1.04, z + ribZ);
              rib.rotation.z = sideX * 0.34;
              rib.castShadow = true;
              rib.raycast = () => {};
              tierBalancedGroup.add(rib);
            }
          }
          // High: interlocking end lug tabs + top water-fill cap recess + forklift base notches
          for (const endZ of [-1, 1]) {
            const lug = new THREE.Mesh(jerseyLugGeo, jerseyRedMat);
            lug.position.set(x, 0.16, z + endZ * (BOUNTY_TILE * 0.50));
            lug.raycast = () => {};
            const lugHole = new THREE.Mesh(jerseyCapHoleGeo, jerseyRedDarkMat);
            lugHole.position.set(x, 0.29, z + endZ * (BOUNTY_TILE * 0.50));
            lugHole.raycast = () => {};
            tierHighGroup.add(lug, lugHole);
          }
          const topCapHole = new THREE.Mesh(jerseyCapHoleGeo, jerseyRedDarkMat);
          topCapHole.position.set(x, 3.66, z);
          topCapHole.raycast = () => {};
          tierHighGroup.add(topCapHole);
        } else if (ch === 'X') {
          const block = new THREE.Mesh(blueBoxGeo, blueCrateMat);
          block.position.set(x, 1.575, z);
          block.castShadow = true;
          block.receiveShadow = true;
          mapRoot.add(block);
          mapSolids.push(block);
          mapColliders.push({ x, z, hw: BOUNTY_TILE / 2 + 0.02, hd: BOUNTY_TILE / 2 + 0.02, y1: 3.15 });
          // Glowing X-emblem on top
          const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 0.24), cyanGlowMat);
          b1.position.set(x, 3.19, z); b1.rotation.y = Math.PI / 4; b1.raycast = () => {};
          const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 0.24), cyanGlowMat);
          b2.position.set(x, 3.19, z); b2.rotation.y = -Math.PI / 4; b2.raycast = () => {};
          tierFastGroup.add(b1, b2);
          // Balanced & High: dark steel outer frame + corner bumpers
          const topRim = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.04, 0.24, BOUNTY_TILE + 0.04), blueFrameMat);
          topRim.position.set(x, 3.05, z); topRim.raycast = () => {};
          const botRim = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.04, 0.30, BOUNTY_TILE + 0.04), blueFrameMat);
          botRim.position.set(x, 0.15, z); botRim.raycast = () => {};
          tierBalancedGroup.add(topRim, botRim);
          // High: side X-bracing & metallic corner pillars
          for (const sideZ of [-1, 1]) {
            for (const ang of [Math.PI / 4, -Math.PI / 4]) {
              const sx = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.10), cyanGlowMat);
              sx.position.set(x, 1.62, z + sideZ * (BOUNTY_TILE * 0.49));
              sx.rotation.z = ang;
              sx.raycast = () => {};
              tierHighGroup.add(sx);
            }
          }
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const cp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.16, 0.26), blueFrameMat);
              cp.position.set(x + sx * (BOUNTY_TILE * 0.47), 1.58, z + sz * (BOUNTY_TILE * 0.47));
              cp.raycast = () => {};
              tierHighGroup.add(cp);
            }
          }
        } else if (ch === 'K') {
          // Sculpted Bowling-Pin / Arcade Road Pylon
          const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.28, 8), steelMat);
          baseCollar.position.set(x, 0.14, z);
          baseCollar.raycast = () => {};
          const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.80, 1.25, 14), redConeMat);
          belly.position.set(x, 0.86, z);
          belly.castShadow = true;
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.54, 0.95, 14), redConeMat);
          neck.position.set(x, 1.92, z);
          neck.castShadow = true;
          const topBall = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), redConeMat);
          topBall.position.set(x, 2.55, z);
          topBall.raycast = () => {};
          mapRoot.add(baseCollar, belly, neck, topBall);
          mapSolids.push(belly, neck);
          mapColliders.push({ x, z, hw: 0.85, hd: 0.85, y1: 2.65 });
          // Balanced & High: double reflective white neck stripes + glowing top ring
          for (const ry of [1.62, 2.02]) {
            const stripe = new THREE.Mesh(new THREE.TorusGeometry(ry < 1.8 ? 0.48 : 0.40, 0.055, 6, 18), reflectWhiteMat);
            stripe.rotation.x = Math.PI / 2;
            stripe.position.set(x, ry, z);
            stripe.raycast = () => {};
            tierBalancedGroup.add(stripe);
          }
          const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), neonPinkMat);
          crownHalo.rotation.x = Math.PI / 2;
          crownHalo.position.set(x, 2.98, z);
          crownHalo.raycast = () => {};
          tierHighGroup.add(crownHalo);
        } else if (ch === 'T') {
          const tg = new THREE.Group();
          tg.position.set(x, 0, z);
          const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.30, metalness: 0.72 });
          const frame = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.60, 0.24, 8), metalMat);
          frame.position.y = 0.12;
          const innerTrim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.10, 8, 16), chromeMat);
          innerTrim.rotation.x = Math.PI / 2;
          innerTrim.position.y = 0.24;
          const coreMat = new THREE.MeshBasicMaterial({ color: 0xd9a816 });
          const core = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.26, 20), coreMat);
          core.position.y = 0.13;
          const ringMat = new THREE.MeshBasicMaterial({ color: 0xfff04d, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
          const ringMesh = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.65, 28), ringMat);
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.y = 0.28;
          const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe44d, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
          const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 3.8, 18, 1, true), beamMat);
          beamMesh.position.y = 1.95;
          tg.add(frame, innerTrim, core, ringMesh, beamMesh);
          // 8 corner bolts around the octagonal teleporter casing
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
            const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.12, 6), chromeMat);
            bolt.position.set(Math.cos(a) * 1.36, 0.26, Math.sin(a) * 1.36);
            tg.add(bolt);
          }
          tg.traverse((m) => (m.raycast = () => {}));
          mapRoot.add(tg);
          teleporters.push({ x, z, coreMat, ringMesh, ringMat, beamMesh, beamMat });
        } else if (ch === 'W') {
          const block = new THREE.Mesh(wallBoxGeo, wallMat);
          block.position.set(x, 1.275, z);
          block.castShadow = true;
          block.receiveShadow = true;
          root.add(block);
          mapSolids.push(block);

          const cap = new THREE.Mesh(wallCapGeo, wallCapMat);
          cap.position.set(x, 2.62, z);
          cap.castShadow = true;
          cap.raycast = () => {};
          tierFastGroup.add(cap);
          mapColliders.push({ x, z, hw: BOUNTY_TILE / 2 + 0.04, hd: BOUNTY_TILE / 2 + 0.04, y1: 2.75 });
        } else if (ch === 'O') {
          // Sculpted Red-Sandstone Desert Boulder Cluster (solid cover!)
          const { g: rg, main } = buildSandstoneBoulderMesh(rockMat, rockHighlightMat, r * 31 + c * 17);
          rg.position.set(x, 0, z);
          root.add(rg);
          mapSolids.push(main);
          mapColliders.push({ x, z, hw: BOUNTY_TILE * 0.45, hd: BOUNTY_TILE * 0.45, y1: 2.35 });
          rockTiles.push({ x, z, hw: BOUNTY_TILE * 0.44, hd: BOUNTY_TILE * 0.44 });
        } else if (ch === 'B') {
          const qHalf = BOUNTY_TILE * 0.25;
          for (const [qxIdx, qzIdx, qxOff, qzOff] of [
            [0, 0, -qHalf, -qHalf],
            [1, 0, qHalf, -qHalf],
            [0, 1, -qHalf, qHalf],
            [1, 1, qHalf, qHalf],
          ]) {
            const cx = x + qxOff;
            const cz = z + qzOff;
            const core = new THREE.Mesh(bushCoreGeo, bushCoreMat);
            core.position.set(cx, 0.96, cz);
            core.raycast = () => {};
            mapRoot.add(core);
            bushCores.push(core);

            const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
            stump.position.set(cx, 0, cz);
            stump.rotation.y = (bushBoxes.length * 1.13) % (Math.PI * 2);
            mapRoot.add(stump);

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
        } else if (ch === '~') {
          // Crystal Turquoise Oasis Pond (walk-blocking, bullets pass cleanly over!)
          const wMat = new THREE.MeshStandardMaterial({
            color: 0x20b4ff,
            emissive: 0x0a5a92,
            emissiveIntensity: 0.48,
            roughness: 0.14,
            metalness: 0.24,
          });
          waterMats.push(wMat);
          const water = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.04, 0.18, BOUNTY_TILE + 0.04), wMat);
          water.position.set(x, 0.04, z);
          water.raycast = () => {};
          root.add(water);
          const rim = new THREE.Mesh(new THREE.BoxGeometry(BOUNTY_TILE + 0.18, 0.14, BOUNTY_TILE + 0.18), waterRimMat);
          rim.position.set(x, -0.02, z);
          rim.raycast = () => {};
          tierFastGroup.add(rim);
          // Oasis edge reeds & shoreline pebbles on Balanced+
          for (let ri = 0; ri < 2; ri++) {
            const reed = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.65 + ri * 0.2, 5), reedMat);
            reed.position.set(x + (ri === 0 ? -1.0 : 1.0), 0.34, z + (ri === 0 ? 0.9 : -0.9));
            reed.rotation.z = ri === 0 ? 0.18 : -0.15;
            reed.raycast = () => {};
            tierBalancedGroup.add(reed);
          }
          mapColliders.push({ x, z, hw: BOUNTY_TILE / 2 + 0.02, hd: BOUNTY_TILE / 2 + 0.02, y1: 1.9, water: true });
          waterTiles.push({ x, z, hw: BOUNTY_TILE / 2, hd: BOUNTY_TILE / 2 });
        } else if (ch === 'C') {
          const { g: cg, trunk } = buildCactusMesh(cactusBodyMat, cactusFlowerMat);
          cg.position.set(x, 0, z);
          root.add(cg);
          mapSolids.push(trunk);
          mapColliders.push({ x, z, hw: 0.72, hd: 0.72, y1: 2.1 });
          cactusTiles.push({ x, z });
        } else if (ch === 'R') {
          const { g: bg, body } = buildBarrelMesh(barrelWoodMat, barrelBandMat);
          bg.position.set(x, 0, z);
          root.add(bg);
          mapSolids.push(body);
          mapColliders.push({ x, z, hw: 0.76, hd: 0.76, y1: 1.65 });
          barrelTiles.push({ x, z });
        }
      }
    }

    // 5. Lush GPU Wind-Swaying Green Bushes — LAYER-INTERLEAVED so 100% of bushes are covered on EVERY graphics tier!
    const SHEAVES_PER_SUB = 6;
    const QUAD_SIZE = BOUNTY_TILE * 0.5; // 1.3 m
    const bushMoundGeo = buildOrganicBushMoundGeometry();
    const stalkGeo = buildTuftSheafGeometry();
    bushMoundMat = createStalkFieldMaterial({ isMound: true });
    stalkFieldMat = createStalkFieldMaterial({ isMound: false });

    const scaleRatio = (BOUNTY_TILE / 3.0) * 0.5;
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
      dummy.scale.set(scaleRatio * 1.05, 0.98 + ((i * 7) % 5) * 0.025, scaleRatio * 1.05);
      dummy.updateMatrix();
      b.moundMatrix = dummy.matrix.clone();
      bushMoundMesh.setMatrixAt(i, b.moundMatrix);
      col.setHSL(0.34 + ((i % 5) - 2) * 0.008, 0.72, 0.30 + (i % 3) * 0.03);
      bushMoundMesh.setColorAt(i, col);
    }
    bushMoundMesh.instanceMatrix.needsUpdate = true;
    if (bushMoundMesh.instanceColor) bushMoundMesh.instanceColor.needsUpdate = true;

    // Interleave by layer s = 0..SHEAVES_PER_SUB-1 across ALL sub-bushes so even Fast/Balanced cover 100% of bushes!
    let sIdx = 0;
    for (let s = 0; s < SHEAVES_PER_SUB; s++) {
      for (let bi = 0; bi < bushBoxes.length; bi++) {
        const b = bushBoxes[bi];
        const h1 = ((s * 0.6180339887 + bi * 0.371) % 1);
        const h2 = ((s * 0.3819660113 + bi * 0.713) % 1);
        let ox = (h1 - 0.5) * (QUAD_SIZE + 0.05);
        let oz = (h2 - 0.5) * (QUAD_SIZE + 0.05);
        if (s < 4) {
          const side = s % 4;
          const along = (h1 - 0.5) * (QUAD_SIZE * 0.86);
          const edge = 0.36 + h2 * 0.22;
          if (side === 0) { ox = edge; oz = along; }
          else if (side === 1) { ox = -edge; oz = along; }
          else if (side === 2) { ox = along; oz = edge; }
          else { ox = along; oz = -edge; }
        }
        const hScale = 0.80 + ((s * 17 + bi * 7) % 10) * 0.034;
        const wScale = 0.62 + ((s * 11 + bi * 13) % 7) * 0.042;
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
        col.setHSL(0.33 + ((s + bi) % 4) * 0.012, 0.78, 0.34 + ((s + bi) % 3) * 0.04);
        stalkFieldMesh.setColorAt(sIdx, col);
        sIdx++;
      }
    }
    stalkFieldMesh.instanceMatrix.needsUpdate = true;
    if (stalkFieldMesh.instanceColor) stalkFieldMesh.instanceColor.needsUpdate = true;
    mapRoot.add(bushMoundMesh, stalkFieldMesh);

    // 6. 4 Flank Medkit Pads (symmetric)
    const medSpots = [
      bountyTileToWorld(2, 3),
      bountyTileToWorld(18, 29),
      bountyTileToWorld(18, 5),
      bountyTileToWorld(2, 27),
    ];
    for (const sp of medSpots) {
      const pg = new THREE.Group();
      pg.position.set(sp.x, 0, sp.z);
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.92, 24),
        new THREE.MeshBasicMaterial({ color: 0x2ef295, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.04;
      const icon = new THREE.Group();
      const boxM = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0xf4fff8, roughness: 0.35 }));
      const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.45), new THREE.MeshBasicMaterial({ color: 0x20e070 }));
      const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.45), new THREE.MeshBasicMaterial({ color: 0x20e070 }));
      icon.add(boxM, cr1, cr2);
      icon.position.y = 0.78;
      pg.add(padRing, icon);
      pg.traverse((m) => (m.raycast = () => {}));
      mapRoot.add(pg);
      medkitPickups.push({ x: sp.x, z: sp.z, kind: 'medkit', cd: 0, icon, padRing });
    }

    // 7. Carved Sandstone Center Blue Star Dais at (0, 0)
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.05, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0xdba06b, roughness: 0.65, metalness: 0.08 }),
    );
    dais.position.set(0, 0.05, 0);
    dais.raycast = () => {};
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.22, 1.56, 32),
      new THREE.MeshBasicMaterial({ color: 0x38d0ff, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false }),
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.13, 0);
    centerRing.raycast = () => {};
    root.add(dais, centerRing, centerBlueStarMesh);

    // 8 & 9. Outer Arena Scenery (Cyber-Arcade Skyline for Map 2 vs Desert Canyon Oasis for Map 1!)
    if (isTpMap) {
      // Cyber-Arcade Neon Skyline, Stadium Light Pylons, Starry Night Dome & Floating Neon Motes!
      const towerMatA = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.55, metalness: 0.35 });
      const towerMatB = new THREE.MeshStandardMaterial({ color: 0x2e1065, roughness: 0.50, metalness: 0.40 });
      const neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, toneMapped: false });
      const neonGoldMat = new THREE.MeshBasicMaterial({ color: 0xffe047, toneMapped: false });
      const towerSpecs = [
        [-42, -34, 10, 26, 12, 0], [42, -30, 12, 32, 12, 1],
        [-44, 0, 11, 36, 14, 1], [44, 0, 11, 34, 14, 0],
        [-42, 32, 12, 28, 12, 0], [42, 34, 10, 25, 12, 1],
        [-18, -58, 12, 30, 10, 1], [18, -58, 12, 28, 10, 0],
        [-18, 58, 12, 28, 10, 0], [18, 58, 12, 30, 10, 1],
      ];
      const ledgeMat = new THREE.MeshStandardMaterial({ color: 0x3b3570, roughness: 0.4, metalness: 0.6 });
      for (let ti = 0; ti < towerSpecs.length; ti++) {
        const [tx, tz, tw, th, td, kind] = towerSpecs[ti];
        const tMesh = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), kind ? towerMatB : towerMatA);
        tMesh.position.set(tx, th * 0.5 - 0.5, tz);
        tMesh.raycast = () => {};
        const trimMat = kind ? neonPinkMat : neonCyanMat;
        const crown = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.4, 0.55, td + 0.4), trimMat);
        crown.position.set(tx, th - 0.3, tz);
        crown.raycast = () => {};
        tierBalancedGroup.add(tMesh, crown);

        // High graphics: extra-detailed cyber skyscrapers — stepped sky-decks, individual lit window columns,
        // vertical neon corner conduits, cantilevered balcony rims, rooftop holographic billboards & twin spires!
        const hiTower = new THREE.Group();
        hiTower.position.set(tx, 0, tz);
        // Cantilevered mid-height sky-deck + upper tapered penthouse
        const skyDeck = new THREE.Mesh(new THREE.BoxGeometry(tw + 1.4, 1.1, td + 1.4), ledgeMat);
        skyDeck.position.y = th * 0.55;
        const pent = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.68, 4.6, td * 0.68), kind ? towerMatA : towerMatB);
        pent.position.y = th + 2.0;
        const pentRim = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.72, 0.35, td * 0.72), ti % 2 === 0 ? neonGoldMat : trimMat);
        pentRim.position.y = th + 4.3;
        hiTower.add(skyDeck, pent, pentRim);

        // Individual illuminated window panes across floors + horizontal structural ledges
        for (let wy = 4.5; wy < th - 2.5; wy += 3.6) {
          const wCol = (Math.floor(wy) + ti) % 4 === 0 ? neonGoldMat : trimMat;
          for (const wi of [-0.30, 0, 0.30]) {
            const wF = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.19, 1.45, td + 0.16), wCol);
            wF.position.set(wi * tw, wy, 0);
            const wS = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.16, 1.45, td * 0.19), wCol);
            wS.position.set(0, wy, wi * td);
            hiTower.add(wF, wS);
          }
          const cornice = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.45, 0.22, td + 0.45), ledgeMat);
          cornice.position.y = wy - 1.05;
          hiTower.add(cornice);
        }
        // Vertical glowing corner energy tubes
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, th - 1.5, 6), trimMat);
            tube.position.set(sx * (tw * 0.5 + 0.08), th * 0.5, sz * (td * 0.5 + 0.08));
            hiTower.add(tube);
          }
        }
        // Rooftop holographic billboard + twin beacon spires
        const holoBoard = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.58, 2.6, 0.32), ti % 2 === 0 ? neonPinkMat : neonCyanMat);
        holoBoard.position.set(0, th + 5.8, 0);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.22, 8.0, 6), chromeMat);
        spire.position.set(tw * 0.18, th + 8.0, 0);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), neonGoldMat);
        beacon.position.set(tw * 0.18, th + 12.1, 0);
        hiTower.add(holoBoard, spire, beacon);
        hiTower.traverse((m) => (m.raycast = () => {}));
        tierHighGroup.add(hiTower);
      }

      // Towering Cyber Floodlight Arches along East & West sidelines
      for (const side of [-1, 1]) {
        for (const lz of [-28, -10, 10, 28]) {
          const px = side * (BOUNTY_HALF_W + 0.8);
          const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 11.5, 8), steelMat);
          pylon.position.set(px, 5.75, lz);
          pylon.raycast = () => {};
          const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 2.2), (lz > 0 ? neonPinkMat : neonCyanMat));
          head.position.set(px - side * 0.65, 11.4, lz);
          head.raycast = () => {};
          const haloMat = new THREE.MeshBasicMaterial({
            color: lz > 0 ? 0xff5cc8 : 0x38e8ff,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const halo = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), haloMat);
          halo.position.copy(head.position);
          halo.raycast = () => {};
          lanternHalos.push({ mat: haloMat, phase: lz * 0.3 + side });
          tierBalancedGroup.add(pylon, head, halo);
        }
      }

      // High Graphics: Starry Cyber Night Sky + Overhead Neon Stadium Arches + Drifting Neon Sparks!
      const starN = 320;
      const starPos = new Float32Array(starN * 3);
      for (let i = 0; i < starN; i++) {
        const th = (i * 2.39996) % (Math.PI * 2);
        const ph = 0.14 + ((i * 0.61803) % 0.8) * (Math.PI * 0.42);
        const R = 118 + (i % 5) * 6;
        starPos[i * 3] = Math.cos(th) * Math.cos(ph) * R;
        starPos[i * 3 + 1] = Math.sin(ph) * R + 12;
        starPos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * R;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starPts = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xe0e7ff, size: 1.25, transparent: true, opacity: 0.9, fog: false }));
      starPts.raycast = () => {};
      tierHighGroup.add(starPts);

      for (const az of [-24, 0, 24]) {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(BOUNTY_HALF_W + 2.5, 0.32, 8, 32, Math.PI),
          az === 0 ? neonGoldMat : neonPinkMat,
        );
        arch.position.set(0, 8.2, az);
        arch.raycast = () => {};
        tierHighGroup.add(arch);
      }

      const moteGeo = new THREE.OctahedronGeometry(0.11, 0);
      for (let i = 0; i < 40; i++) {
        const mm = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xff5cc8 : i % 3 === 1 ? 0x38e8ff : 0xffe047,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const m = new THREE.Mesh(moteGeo, mm);
        const bx = ((i * 19.7) % (BOUNTY_HALF_W * 1.8)) - BOUNTY_HALF_W * 0.9;
        const by = 1.4 + ((i * 7.3) % 6.2);
        const bz = ((i * 27.1) % (BOUNTY_HALF_L * 1.8)) - BOUNTY_HALF_L * 0.9;
        m.position.set(bx, by, bz);
        m.raycast = () => {};
        tierHighGroup.add(m);
        desertMotes.push({ mesh: m, mat: mm, bx, by, bz, phase: i * 1.3, speed: 0.75 + (i % 4) * 0.25 });
      }
    } else {
    // 8. Balanced-Tier Desert Canyon Scenery: Monument-Valley Mesas, Western Lantern Posts & Timber Accents!
    const mesaMatA = new THREE.MeshStandardMaterial({ color: 0xba5c36, roughness: 0.90 });
    const mesaMatB = new THREE.MeshStandardMaterial({ color: 0xd9804e, roughness: 0.86 });
    const mesaSpecs = [
      [-41, -34, 16, 17, 20],
      [41, -28, 18, 21, 18],
      [-43, 24, 18, 19, 22],
      [43, 32, 16, 16, 18],
      [-40, 0, 14, 24, 16],
      [40, 0, 14, 22, 16],
      [0, -57, 36, 16, 12],
      [0, 57, 36, 16, 12],
    ];
    for (const [mx, mz, mw, mh, md] of mesaSpecs) {
      const baseMesa = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), mesaMatA);
      baseMesa.position.set(mx, mh * 0.5 - 0.5, mz);
      baseMesa.raycast = () => {};
      const topMesa = new THREE.Mesh(new THREE.BoxGeometry(mw * 0.72, mh * 0.35, md * 0.72), mesaMatB);
      topMesa.position.set(mx, mh + mh * 0.15, mz);
      topMesa.raycast = () => {};
      tierBalancedGroup.add(baseMesa, topMesa);
    }

    // Western Hanging Lantern Posts along East & West canyon cliffs
    const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x6f3e20, roughness: 0.85 });
    const lanternCoreMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (const side of [-1, 1]) {
      for (const lz of [-28, -10, 10, 28]) {
        const px = side * (BOUNTY_HALF_W - 0.15);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 0.32), postWoodMat);
        post.position.set(px, 2.6, lz);
        post.raycast = () => {};
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.22), postWoodMat);
        arm.position.set(px - side * 0.52, 4.95, lz);
        arm.raycast = () => {};
        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternCoreMat);
        bulb.position.set(px - side * 0.98, 4.60, lz);
        bulb.raycast = () => {};
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffb84d,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), haloMat);
        halo.position.copy(bulb.position);
        halo.raycast = () => {};
        lanternHalos.push({ mat: haloMat, phase: lz * 0.3 + side });
        tierBalancedGroup.add(post, arm, bulb, halo);
      }
    }

    // 9. High-Graphics Desert Oasis Showpiece: Swaying Palm Trees, Golden Sunbeams & Sparkling Warm Dust Motes!
    const palmSpots = [
      [-BOUNTY_HALF_W - 3.6, -24],
      [-BOUNTY_HALF_W - 3.8, 22],
      [BOUNTY_HALF_W + 3.6, -22],
      [BOUNTY_HALF_W + 3.8, 24],
      [-16, -BOUNTY_HALF_L - 3.5],
      [16, -BOUNTY_HALF_L - 3.5],
      [-16, BOUNTY_HALF_L + 3.5],
      [16, BOUNTY_HALF_L + 3.5],
    ];
    palmSpots.forEach(([px, pz], idx) => {
      const { g: pg, crown } = buildOasisPalmTree(palmTrunkMat, palmFrondMat, idx);
      pg.position.set(px, 3.2, pz);
      pg.rotation.y = idx * 1.1;
      tierHighGroup.add(pg);
      swayingCrowns.push({ crown, phase: idx * 0.9 });
    });

    // Golden-Hour Diagonal Sunbeams over the oasis & center dais
    for (const [bx, bz, rad] of [[0, 0, 3.2], [-10, -14, 2.5], [10, 14, 2.5]]) {
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xffdf9e,
        transparent: true,
        opacity: 0.065,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.55, rad * 1.25, 22, 16, 1, true), beamMat);
      beam.position.set(bx, 11, bz);
      beam.rotation.z = 0.22;
      beam.raycast = () => {};
      tierHighGroup.add(beam);
    }

    // Drifting golden desert sun-motes
    const moteGeo = new THREE.SphereGeometry(0.085, 6, 6);
    for (let i = 0; i < 36; i++) {
      const mm = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffe8a3 : 0xffbd59,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(moteGeo, mm);
      const bx = ((i * 19.7) % (BOUNTY_HALF_W * 1.8)) - BOUNTY_HALF_W * 0.9;
      const by = 1.1 + ((i * 7.3) % 5.5);
      const bz = ((i * 27.1) % (BOUNTY_HALF_L * 1.8)) - BOUNTY_HALF_L * 0.9;
      m.position.set(bx, by, bz);
      m.raycast = () => {};
      tierHighGroup.add(m);
      desertMotes.push({ mesh: m, mat: mm, bx, by, bz, phase: i * 1.3, speed: 0.7 + (i % 4) * 0.25 });
    }
    }

    // 3D wind-swaying perimeter grass stalks + deep dark foliage shadow backing (real 3D grass boundary when inside a bush!)
    const edgeStalks = createBushEdgeStalksMesh(bushBoxes, { hueBase: 0.33, sat: 0.78, lightBase: 0.33 });
    bushEdgeStalkMesh = edgeStalks.mesh;
    bushEdgeStalkMat = edgeStalks.mat;
    bushWallMat = createBushBoundaryWallMaterial({
      bottomCol: 0x04170a,
      midCol: 0x082610,
      topCol: 0x103d1a,
      rimCol: 0x3ea84a,
    });
    bushWallMesh = new THREE.Mesh(buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22), bushWallMat);
    bushWallMesh.raycast = () => {};
    bushWallMesh.visible = false;
    const { lineGeo } = buildBushPerimeterBorderGeometry(bushBoxes, 0.34);
    bushBorderLine = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xa8ff94, transparent: true, opacity: 0.55 }),
    );
    bushBorderLine.raycast = () => {};
    bushBorderLine.visible = false;
    mapRoot.add(bushWallMesh, bushEdgeStalkMesh, bushBorderLine);

    o.scene.add(root, cameraBushRig);
  }

  function rebuildBushPerimeter() {
    if (bushWallMesh) {
      const nextWall = buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22);
      bushWallMesh.geometry?.dispose?.();
      bushWallMesh.geometry = nextWall;
    }
    if (bushEdgeStalkMesh) {
      updateBushEdgeStalksMesh(bushEdgeStalkMesh, bushBoxes, { hueBase: 0.33, sat: 0.78, lightBase: 0.33 });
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
      o.fx?.shatterBush?.(p, 0x44bd44, 14);
      o.fx?.sparks?.(p, null, 'heal', 12, 4.2);
      o.sound?.('hit', p, 0.45);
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
      // Interleaved by layer: fast = 2 layers (33%), balanced = 4 layers (67%), high = 6 layers (100%) — EVERY bush gets grass tufts!
      const frac = tier === 'high' ? 1.0 : tier === 'balanced' ? 4 / 6 : tier === 'fast' ? 2 / 6 : 0;
      stalkFieldMesh.count = Math.floor(stalkMaxCount * frac);
      stalkFieldMesh.visible = stalkFieldMesh.count > 0;
    }
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (stalkFieldMat) stalkFieldMat.uniforms.uWindAmp.value = tier === 'high' ? 0.22 : tier === 'balanced' ? 0.16 : 0.09;
    if (bushMoundMat) bushMoundMat.uniforms.uWindAmp.value = tier === 'high' ? 0.11 : tier === 'balanced' ? 0.08 : 0.04;
    const useBoxImitation = tier === 'ultra';
    for (const b of bushBoxes) {
      if (b.core) b.core.visible = useBoxImitation && !b.cut;
    }
  }

  function awardCenterBlueStar(uid, team, pickerPos = null) {
    if (!centerBlueStarActive || !uid || (team !== 'blue' && team !== 'red')) return false;
    centerBlueStarActive = false;
    centerBlueStarMesh.visible = false;
    teamScore[team] = (teamScore[team] || 0) + 1;
    blueStarHolder = { uid, team };
    if (pickerPos) {
      o.fx?.sparks?.(pickerPos, null, 'heal', 18, 4.8);
      o.fx?.flash?.(pickerPos, 0x38c8ff, 2.5, 0.35);
    }
    const isMe = uid === localUid();
    o.sound?.('gemPickup', isMe ? null : (pickerPos || new THREE.Vector3(0, 1, 0)), isMe ? 1.2 : 0.85);
    o.notify?.(
      isMe
        ? '★ ВЫ ПОДОБРАЛИ СИНЮЮ ЗВЕЗДУ! (+1 ЗВЕЗДА КОМАНДЕ · ТАЙБРЕЙКЕР)'
        : `★ СИНЯЯ ЗВЕЗДА ЗАХВАЧЕНА ${team === 'blue' ? 'СИНЕЙ КОМАНДОЙ' : 'КРАСНОЙ КОМАНДОЙ'} (+1)!`,
    );
    checkStarWin();
    return true;
  }

  // Called on every kill in Bounty (host/solo authoritative)!
  function onKill({ killerUid, killerTeam, victimUid, victimTeam }) {
    if (!active || o.isGuest?.()) return;
    const victimStars = getStars(victimUid);
    if (killerUid && (killerTeam === 'blue' || killerTeam === 'red') && killerTeam !== victimTeam) {
      teamScore[killerTeam] = (teamScore[killerTeam] || 0) + victimStars;
      setStars(killerUid, Math.min(BOUNTY_MAX_STARS, getStars(killerUid) + 1));
      if (blueStarHolder && blueStarHolder.uid === victimUid) {
        blueStarHolder = { uid: killerUid, team: killerTeam };
        const isMe = killerUid === localUid();
        o.notify?.(
          isMe
            ? '★ ВЫ ПЕРЕХВАТИЛИ СИНЮЮ ЗВЕЗДУ! (ТАЙБРЕЙКЕР У ВАС)'
            : `★ СИНЯЯ ЗВЕЗДА ПЕРЕШЛА К ${killerTeam === 'blue' ? 'СИНИМ' : 'КРАСНЫМ'}!`,
        );
      }
      checkStarWin();
    }
    if (victimUid) setStars(victimUid, BOUNTY_START_STARS);
  }

  function evaluateWinner(myTeamName = 'blue') {
    if (winnerTeam) {
      return { win: myTeamName === winnerTeam, winner: winnerTeam, reason: 'bounty50', tiebreaker: false };
    }
    if (teamScore.blue > teamScore.red) {
      return { win: myTeamName === 'blue', winner: 'blue', reason: 'time', tiebreaker: false };
    }
    if (teamScore.red > teamScore.blue) {
      return { win: myTeamName === 'red', winner: 'red', reason: 'time', tiebreaker: false };
    }
    if (blueStarHolder?.team === 'blue' || blueStarHolder?.team === 'red') {
      return {
        win: myTeamName === blueStarHolder.team,
        winner: blueStarHolder.team,
        reason: 'bluestar',
        tiebreaker: true,
      };
    }
    return { win: false, winner: null, reason: 'draw', tiebreaker: false };
  }

  function resetMatchState() {
    teamScore = { blue: 0, red: 0 };
    centerBlueStarActive = true;
    blueStarHolder = null;
    winnerTeam = null;
    starsByUid.clear();
    setStars(localUid(), BOUNTY_START_STARS);
    for (const b of o.bots || []) setStars(`bot_${b.index}`, BOUNTY_START_STARS);
    for (const r of getRemotes()) if (r?.id) setStars(r.id, BOUNTY_START_STARS);
    centerBlueStarMesh.visible = true;
    cameraBushRig.visible = false;
    if (bushWallMesh) bushWallMesh.visible = false;
    if (bushEdgeStalkMesh) bushEdgeStalkMesh.visible = false;
    if (bushBorderLine) bushBorderLine.visible = false;
    for (const pk of medkitPickups) {
      pk.cd = 0;
      pk.icon.visible = true;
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
      sc: [teamScore.blue, teamScore.red],
      cs: centerBlueStarActive ? 1 : 0,
      bh: blueStarHolder ? [blueStarHolder.uid, blueStarHolder.team] : null,
      w: winnerTeam || null,
      st: [...starsByUid.entries()],
      cb: cutBushes,
      pk: medkitPickups.map((p) => Number(p.cd.toFixed(1))),
      tp: [Number(tpTimer.toFixed(2)), Number(tpCooldown.toFixed(2)), tpSeq],
    };
  }

  function triggerGuestTeleportIfOnPad(seq) {
    if (!active || teleporters.length !== 2) return;
    const nSeq = Number(seq) || 0;
    if (nSeq <= lastSeenTpSeq) return;
    lastSeenTpSeq = nSeq;
    if (!o.playerAlive?.()) return;
    const cp = o.camera.position;
    for (let ti = 0; ti < 2; ti++) {
      if (Math.hypot(cp.x - teleporters[ti].x, cp.z - teleporters[ti].z) <= BOUNTY_TP_RADIUS + 0.45) {
        const dst = teleporters[1 - ti];
        o.teleportLocal?.(dst.x, dst.z);
        break;
      }
    }
  }

  function receiveBountyTp(seq) {
    triggerGuestTeleportIfOnPad(seq);
  }

  function applyNetState(ns) {
    if (!active || !ns) return;
    if (Array.isArray(ns.tp)) {
      const nextTimer = Number(ns.tp[0]) || 0;
      const nextCd = Number(ns.tp[1]) || 0;
      const nextSeq = Number(ns.tp[2]) || 0;
      if (tpTimer <= 0 && nextTimer > 0 && teleporters.length === 2) {
        o.sound?.('scan', new THREE.Vector3(teleporters[0].x, 1, teleporters[0].z), 0.75);
        o.sound?.('scan', new THREE.Vector3(teleporters[1].x, 1, teleporters[1].z), 0.75);
      }
      tpTimer = nextTimer;
      tpCooldown = nextCd;
      if (nextSeq > lastSeenTpSeq) {
        triggerGuestTeleportIfOnPad(nextSeq);
      }
    }
    if (Array.isArray(ns.sc)) {
      teamScore.blue = Number(ns.sc[0]) || 0;
      teamScore.red = Number(ns.sc[1]) || 0;
    }
    winnerTeam = ns.w || null;
    const prevCenter = centerBlueStarActive;
    centerBlueStarActive = !!ns.cs;
    centerBlueStarMesh.visible = centerBlueStarActive;
    const prevHolderUid = blueStarHolder?.uid || null;
    blueStarHolder = Array.isArray(ns.bh) ? { uid: ns.bh[0], team: ns.bh[1] } : null;
    if (prevCenter && !centerBlueStarActive && blueStarHolder?.uid === localUid()) {
      o.sound?.('gemPickup', null, 1.2);
      o.notify?.('★ ВЫ ПОДОБРАЛИ СИНЮЮ ЗВЕЗДУ! (+1 ЗВЕЗДА КОМАНДЕ · ТАЙБРЕЙКЕР)');
    } else if (blueStarHolder && blueStarHolder.uid !== prevHolderUid && blueStarHolder.uid === localUid()) {
      o.sound?.('gemPickup', null, 1.15);
      o.notify?.('★ ВЫ ПЕРЕХВАТИЛИ СИНЮЮ ЗВЕЗДУ! (ТАЙБРЕЙКЕР У ВАС)');
    }
    if (Array.isArray(ns.st)) {
      starsByUid.clear();
      for (const [uid, cnt] of ns.st) setStars(uid, cnt);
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
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.78 : 0.22;
      });
    }
  }

  function update(dt) {
    if (!active) return null;
    ageClock += dt;
    const isGuestClient = !!o.isGuest?.();

    if (stalkFieldMat && stalkFieldMesh?.visible) stalkFieldMat.uniforms.uTime.value = ageClock;
    if (bushMoundMat && bushMoundMesh?.visible) bushMoundMat.uniforms.uTime.value = ageClock;

    // Gentle oasis water shimmer + lantern pulse + palm sway + golden desert dust motes
    const wEm = 0.42 + 0.14 * Math.sin(ageClock * 2.8);
    for (const wm of waterMats) wm.emissiveIntensity = wEm;
    if (currentTier === 'balanced' || currentTier === 'high') {
      for (const lh of lanternHalos) lh.mat.opacity = 0.28 + 0.12 * Math.sin(ageClock * 5.2 + lh.phase);
    }
    if (currentTier === 'high') {
      for (const sw of swayingCrowns) sw.crown.rotation.z = Math.sin(ageClock * 1.6 + sw.phase) * 0.06;
      for (const dm of desertMotes) {
        dm.mesh.position.set(
          dm.bx + Math.sin(ageClock * dm.speed + dm.phase) * 1.2,
          dm.by + Math.cos(ageClock * dm.speed * 1.2 + dm.phase) * 0.45,
          dm.bz + Math.cos(ageClock * dm.speed * 0.8 + dm.phase) * 1.2,
        );
        dm.mat.opacity = 0.30 + 0.45 * Math.abs(Math.sin(ageClock * 2.0 + dm.phase));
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
      const clearR2 = (BUSH_VISIBLE_DIST + 0.1) ** 2;
      if (currentTier === 'ultra') {
        for (const b of bushBoxes) {
          if (b.cut || !b.core) continue;
          const d2 = (b.cx - o.camera.position.x) ** 2 + (b.cz - o.camera.position.z) ** 2;
          b.core.visible = d2 > clearR2;
        }
      }
    } else if (currentTier === 'ultra') {
      for (const b of bushBoxes) if (b.core) b.core.visible = !b.cut;
    }

    // Animate & check Center Blue Star pickup!
    const playerAlive = o.playerAlive();
    const cp = o.camera.position;
    if (centerBlueStarActive) {
      centerBlueStarMesh.visible = true;
      centerBlueStarMesh.position.y = 1.02 + Math.sin(ageClock * 3.4) * 0.16;
      centerBlueStarMesh.userData.starMesh.rotation.y += dt * 2.4;
      centerBlueStarMesh.userData.haloMat.opacity = 0.58 + 0.24 * Math.sin(ageClock * 4.8);
      if (!isGuestClient) {
        if (playerAlive && Math.hypot(cp.x, cp.z) <= 1.85 && Math.abs(cp.y - 1.7) <= 2.4) {
          awardCenterBlueStar(localUid(), o.myTeam(), new THREE.Vector3(0, 1.0, 0));
        } else {
          let picked = false;
          for (const r of getRemotes()) {
            if (!r?.alive || r.invulnerable || !r.id) continue;
            if (Math.hypot(r.eye.x, r.eye.z) <= 1.85 && Math.abs(r.eye.y - 1.7) <= 2.4) {
              awardCenterBlueStar(r.id, r.team, r.eye.clone());
              picked = true;
              break;
            }
          }
          if (!picked) {
            for (const b of o.bots || []) {
              if (!b.alive) continue;
              if (Math.hypot(b.g.position.x, b.g.position.z) <= 1.8) {
                awardCenterBlueStar(`bot_${b.index}`, b.team || 'red', b.g.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
                break;
              }
            }
          }
        }
      }
    } else {
      centerBlueStarMesh.visible = false;
    }

    // Update linked Yellow Teleporters (1.5 s activation; lights up BOTH pads; teleports anyone standing on either pad at t=0!)
    if (teleporters.length === 2) {
      if (tpCooldown > 0) tpCooldown = Math.max(0, tpCooldown - dt);
      const onPad = (px, pz, pad) => Math.hypot(px - pad.x, pz - pad.z) <= BOUNTY_TP_RADIUS;
      if (!isGuestClient && tpTimer <= 0 && tpCooldown <= 0) {
        let triggered = false;
        if (playerAlive && (onPad(cp.x, cp.z, teleporters[0]) || onPad(cp.x, cp.z, teleporters[1]))) triggered = true;
        if (!triggered) {
          for (const b of o.bots || []) {
            if (!b.alive) continue;
            if (onPad(b.g.position.x, b.g.position.z, teleporters[0]) || onPad(b.g.position.x, b.g.position.z, teleporters[1])) { triggered = true; break; }
          }
        }
        if (!triggered) {
          for (const r of getRemotes()) {
            if (!r?.alive || (!r.eye && !r.g)) continue;
            const rx = r.eye ? r.eye.x : r.g.position.x;
            const rz = r.eye ? r.eye.z : r.g.position.z;
            if (onPad(rx, rz, teleporters[0]) || onPad(rx, rz, teleporters[1])) { triggered = true; break; }
          }
        }
        if (triggered) {
          tpTimer = BOUNTY_TP_CHARGE_SEC;
          o.sound?.('scan', new THREE.Vector3(teleporters[0].x, 1, teleporters[0].z), 0.75);
          o.sound?.('scan', new THREE.Vector3(teleporters[1].x, 1, teleporters[1].z), 0.75);
        }
      }

      if (tpTimer > 0) {
        // Guest clamps visual countdown at 0.05 until authoritative host fires tpSeq!
        tpTimer = isGuestClient ? Math.max(0.05, tpTimer - dt) : Math.max(0, tpTimer - dt);
        const prog = 1 - tpTimer / BOUNTY_TP_CHARGE_SEC;
        for (const tp of teleporters) {
          tp.coreMat.color.setHex(0xfff04d);
          tp.ringMat.opacity = 0.55 + 0.45 * Math.sin(ageClock * 16);
          tp.ringMesh.scale.setScalar(0.85 + prog * 0.45);
          tp.beamMat.opacity = 0.22 + prog * 0.45;
        }
        if (tpTimer <= 0 && !isGuestClient) {
          tpCooldown = 1.8;
          tpSeq++;
          o.send?.({ t: 'bountyTp', seq: tpSeq });
          if (playerAlive) {
            if (onPad(cp.x, cp.z, teleporters[0])) o.teleportLocal?.(teleporters[1].x, teleporters[1].z);
            else if (onPad(cp.x, cp.z, teleporters[1])) o.teleportLocal?.(teleporters[0].x, teleporters[0].z);
          }
          for (const b of o.bots || []) {
            if (!b.alive) continue;
            if (onPad(b.g.position.x, b.g.position.z, teleporters[0])) {
              b.g.position.set(teleporters[1].x, 0, teleporters[1].z);
            } else if (onPad(b.g.position.x, b.g.position.z, teleporters[1])) {
              b.g.position.set(teleporters[0].x, 0, teleporters[0].z);
            }
          }
          for (const tp of teleporters) {
            o.fx?.flash?.(new THREE.Vector3(tp.x, 1.1, tp.z), 0xffe44d, 3.2, 0.35);
            o.sound?.('boom', new THREE.Vector3(tp.x, 1.0, tp.z), 0.58);
          }
        }
      } else {
        for (const tp of teleporters) {
          tp.coreMat.color.setHex(tpCooldown > 0 ? 0x6b5a22 : 0xd9a816);
          tp.ringMat.opacity = 0;
          tp.beamMat.opacity = 0;
        }
      }
    }

    // Update flank medkits (host-synced in MP!)
    for (let pkIdx = 0; pkIdx < medkitPickups.length; pkIdx++) {
      const pk = medkitPickups[pkIdx];
      if (pk.cd > 0) {
        pk.cd = Math.max(0, pk.cd - dt);
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.78 : 0.22;
        continue;
      }
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.78;
      pk.icon.rotation.y += dt * 2.2;
      pk.icon.position.y = 0.78 + Math.sin(ageClock * 3.4 + pk.x) * 0.1;
      if (playerAlive && Math.hypot(cp.x - pk.x, cp.z - pk.z) <= 1.65 && Math.abs(cp.y - 1.7) <= 1.8) {
        if (o.needsHeal?.()) {
          pk.cd = PICKUP_RESPAWN;
          pk.localLockUntil = ageClock + 0.85;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          if (isGuestClient) o.send?.({ t: 'modePickup', mode: 'bounty', idx: pkIdx });
          o.onPickMedkit?.({ p: new THREE.Vector3(pk.x, 0.8, pk.z) });
        }
      }
    }

    return {
      blueScore: teamScore.blue,
      redScore: teamScore.red,
      myStars: getStars(localUid()),
      myHasBlueStar: !!(blueStarHolder && blueStarHolder.uid === localUid()),
      blueStarTeam: blueStarHolder?.team || null,
      centerBlueStarActive,
      winner: winnerTeam,
    };
  }

  function receivePickup(idx) {
    if (!active || !Number.isInteger(idx)) return false;
    const pk = medkitPickups[idx];
    if (!pk || pk.cd > 0) return false;
    pk.cd = PICKUP_RESPAWN;
    pk.icon.visible = false;
    pk.padRing.material.opacity = 0.22;
    return true;
  }

  function tryBotPickupMedkit(b) {
    if (!active || !b?.alive) return false;
    const maxHp = b.maxHealth || 150;
    if (b.health >= maxHp * 0.85) return false;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      if (Math.hypot(b.g.position.x - pk.x, b.g.position.z - pk.z) <= 1.8) {
        pk.cd = PICKUP_RESPAWN;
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

  function nearestReadyMedkit(pos, maxDist = 28) {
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
      halfW: BOUNTY_HALF_W,
      halfL: BOUNTY_HALF_L,
      mapId: builtMapId || 'map1',
      walls: mapColliders.filter((c) => !c.water && c.hw < 10 && c.hd < 10),
      water: waterTiles,
      cacti: cactusTiles,
      barrels: barrelTiles,
      rocks: rockTiles,
      bushes,
      teleporters: teleporters.map((tp) => ({ x: tp.x, z: tp.z, active: tpTimer > 0 })),
      pickups: medkitPickups.map((pk) => ({ x: pk.x, z: pk.z, kind: pk.kind, ready: pk.cd <= 0 })),
      centerBlueStar: centerBlueStarActive,
    };
  }

  return {
    activate,
    update,
    setGraphics,
    resetMatchState,
    onKill,
    evaluateWinner,
    getStars,
    setStars,
    isInBush,
    obscureBush,
    damageBushesAlongSegment,
    damageBushesInRadius,
    receiveBushDamage,
    tryBotPickupMedkit,
    receivePickup,
    nearestReadyMedkit,
    getMapFeatures,
    getNetState,
    applyNetState,
    receiveBountyTp,
    getState: () => ({
      active,
      blueScore: teamScore.blue,
      redScore: teamScore.red,
      myStars: getStars(localUid()),
      myHasBlueStar: !!(blueStarHolder && blueStarHolder.uid === localUid()),
      blueStarTeam: blueStarHolder?.team || null,
      blueStarUid: blueStarHolder?.uid || null,
      centerBlueStarActive,
      winner: winnerTeam,
    }),
  };
}
