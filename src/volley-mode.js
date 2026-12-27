// Volley-Brawl ("Волей-бой") mode & 3D Sandy Beach/Desert Arena (21x33 180°-symmetric, matching reference!).
// Rules:
// - Match runs to 3 points OR 6 minutes (360 s).
// - Volleyball starts at exact center (0, 0). First player/bot to touch it serves it to a random valid spot on the enemy half!
// - Initial flight time = 5.0 s; each return reduces flight time by 5% (flightDur *= 0.95)!
// - A team-colored 7.0 m radius circle highlights where the ball will land (Blue = cyan-blue, Red = crimson-red).
// - Any defending team member standing inside the 7.0 m ring when the ball lands returns it to the enemy half!
// - If nobody on the defending team is inside the 7.0 m ring when it lands, the attacking team scores +1 point!
// - Players can freely cross onto the enemy half!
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

export const VOLLEY_TILE = 2.5;
export const VOLLEY_COLS = 21;
export const VOLLEY_ROWS = 33;
export const VOLLEY_HALF_W = (VOLLEY_COLS * VOLLEY_TILE) / 2; // 26.25 m
export const VOLLEY_HALF_L = (VOLLEY_ROWS * VOLLEY_TILE) / 2; // 41.25 m
export const VOLLEY_CEIL_Y = 22.0;
export const VOLLEY_MAX_FOOT_Y = 19.5;
export const VOLLEY_DURATION = 360;       // 6 minutes
export const VOLLEY_WIN_SCORE = 3;        // First to 3 points wins!
export const VOLLEY_BASE_FLIGHT = 8.0;    // 8.0 s initial flight duration
export const VOLLEY_SPEEDUP_FACTOR = 0.95;// -5% flight time every hit!
export const VOLLEY_CATCH_RADIUS = 7.0;   // Exact 7.0 m catch/return radius!
export const VOLLEY_SERVE_RADIUS = 2.4;
export const VOLLEY_GAS_DPS = 50.0;       // Toxic gas cloud damage: 50 HP/s to anyone inside!
const VOLLEY_MEDKIT_RESPAWN = 25.0;

// Upper half (rows 0..15) + palindrome center row 16; rows 17..32 are exact 180° rotational mirror!
// Legend: W = terracotta brick wall, B = lush green bush, K = flowering desert cactus, . = sandy court
const VOLLEY_UPPER_ROWS = [
  '.....................', //  0
  '.....................', //  1
  '.....................', //  2
  '.....................', //  3
  'WWBB...............WW', //  4 (Top-left L-wall + bush; top-right 2x4 wall)
  'W.BB...BB..........WW', //  5 (Top-center L-bush above Red spawn)
  'W......KB.......BBBWW', //  6 (Flowering cactus + right L-bush)
  'W......BBBBBB...B..WW', //  7 (Red spawn sits open right below at row 9!)
  '................B....', //  8
  'B...WWB.........K....', //  9 (Left stepped diagonal wall + bushes; right cactus)
  'B..WWBB......B.......', // 10
  'BBBWBBB......BB......', // 11
  '..BBBB.......KBB...WW', // 12 (Right mid 2x4 wall + bushes)
  'B.....W......BBBB..WW', // 13
  'B..K..WW......BBBB.WW', // 14 (Left standalone cactus + T-wall; right flank bush & wall)
  'BB....WW......BB...WW', // 15
  'WW....W.......W....WW', // 16 (Exact palindrome center row — volleyball at col 10, row 16!)
];

export const VOLLEY_GRID = [
  ...VOLLEY_UPPER_ROWS,
  ...VOLLEY_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

// Map 2 ("Аркада"): 21x33 180°-symmetric dark indigo cyber-arcade court with golden arcade blocks & cyan-teal bushes!
const VOLLEY_MAP2_UPPER_ROWS = [
  '.....................', //  0 (backline + corner medkits at cols 1 & 19)
  '.....................', //  1
  '.....................', //  2
  '..BBWW..WWWWW........', //  3 (top-left 2x4 cyan bush + arcade wall; top-center 5x2 arcade wall behind Red spawn)
  '..BBWW..WWWWW........', //  4
  '..BBWW...............', //  5
  '..BBWW.........BB....', //  6 (upper-right 2x4 cyan bush)
  '...............BB....', //  7
  '............WWWBB....', //  8 (Red spawn open at cols 8..12; upper-right arcade T-cluster)
  '.............W.BB....', //  9
  '.....................', // 10
  '....BBWW.............', // 11 (mid-left 2x3 cyan bush + golden arcade wall)
  '....BBWW.........WW..', // 12 (far-right 2x4 golden arcade wall)
  '....BBWW.........WW..', // 13
  '.................WW..', // 14
  '.................WW..', // 15
  '.....................', // 16 (palindrome center row — open around volleyball!)
];

export const VOLLEY_MAP2_GRID = [
  ...VOLLEY_MAP2_UPPER_ROWS,
  ...VOLLEY_MAP2_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

// Map 3 ("Ядовитый каньон"): 21x33 180°-symmetric sandy canyon with 50 DPS toxic green gas clouds (G),
// wooden log fences (F), terracotta brick walls (W), wooden crates (C), barrels (R), and lush green bushes (B)!
const VOLLEY_MAP3_UPPER_ROWS = [
  '.....................', //  0 (backline + corner medkits at cols 1 & 19)
  '.....................', //  1
  '.....................', //  2
  '........FB.....GGG...', //  3 (upper-center log fence + bush; top-right 3x3 toxic gas)
  '........FB.....GGG...', //  4
  '........FBBB...GGG...', //  5
  '........FFFF...WWW...', //  6 (upper-center L-fence base; 3x2 terracotta brick wall)
  '.RB..FB........WWW...', //  7 (far-left barrel+bush; mid-left L-fence + bush; Red spawns open cols 8..12 below!)
  '.CB..FB........GGGBC.', //  8 (far-right bush+crate; 3x4 toxic gas cloud)
  '.CB..FBBB......GGGBC.', //  9
  '.....FFFF......GGGBR.', // 10 (left-center L-fence base; far-right barrel)
  '...............GGG...', // 11
  '..FGGG.........WWW...', // 12 (mid-left 3x4 toxic gas pocket inside L-fence; terracotta brick cap)
  '..FGGG...............', // 13
  '..FGGG...............', // 14
  '..FGGG...............', // 15
  '..FFFF.........FFFF..', // 16 (palindrome center row — open around volleyball at col 10!)
];

export const VOLLEY_MAP3_GRID = [
  ...VOLLEY_MAP3_UPPER_ROWS,
  ...VOLLEY_MAP3_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const VOLLEY_MAPS = {
  map1: { id: 'map1', name: 'Пляж', theme: 'beach', grid: VOLLEY_GRID },
  map2: { id: 'map2', name: 'Аркада', theme: 'arcade', grid: VOLLEY_MAP2_GRID },
  map3: { id: 'map3', name: 'Ядовитый каньон', theme: 'toxic', grid: VOLLEY_MAP3_GRID },
};

export const volleyTileToWorld = (col, row) => ({
  x: (col - 10) * VOLLEY_TILE,
  z: (16 - row) * VOLLEY_TILE,
});

function createToxicCloudTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 128, 128);
  const puffs = [
    [64, 64, 48, 'rgba(74, 222, 128, 0.72)', 'rgba(22, 163, 74, 0)'],
    [44, 58, 34, 'rgba(134, 239, 172, 0.58)', 'rgba(34, 197, 94, 0)'],
    [84, 62, 32, 'rgba(52, 211, 153, 0.55)', 'rgba(16, 185, 129, 0)'],
    [62, 42, 30, 'rgba(167, 243, 208, 0.50)', 'rgba(34, 197, 94, 0)'],
    [56, 82, 30, 'rgba(34, 197, 94, 0.52)', 'rgba(21, 128, 61, 0)'],
  ];
  for (const [cx, cy, r, c0, c1] of puffs) {
    const grad = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0, c0);
    grad.addColorStop(0.55, c0.replace(/[\d.]+\)$/, '0.28)'));
    grad.addColorStop(1, c1);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSandyFloorTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#e8a670', '#dd9860'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = cols[(x + y) % 2];
      g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(130, 74, 34, 0.14)';
      g.lineWidth = 3;
      g.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(VOLLEY_COLS / 2, VOLLEY_ROWS / 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrickTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#c86b43';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#dc7f54';
  g.fillRect(8, 8, 112, 52);
  g.fillRect(8, 68, 112, 52);
  g.strokeStyle = '#73341b';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 122, 122);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArcadeFloorTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#252357', '#2f2c6c'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = cols[(x + y) % 2];
      g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(99, 102, 241, 0.16)';
      g.lineWidth = 3;
      g.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(VOLLEY_COLS / 2, VOLLEY_ROWS / 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArcadeBlockTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  // Warm golden-amber retro arcade cabinet facade matching reference!
  g.fillStyle = '#b96d16';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#e89d22';
  g.fillRect(8, 8, 112, 112);
  // Top glowing amber-yellow marquee & recessed dark screen panel
  g.fillStyle = '#facc15';
  g.fillRect(16, 14, 96, 22);
  g.fillStyle = '#241838';
  g.fillRect(18, 42, 92, 44);
  g.fillStyle = '#38bdf8';
  g.fillRect(24, 48, 34, 14);
  g.fillStyle = '#f43f5e';
  g.fillRect(66, 48, 38, 14);
  // Lower speaker / coin slot grill
  g.fillStyle = '#6b3a0d';
  g.fillRect(24, 96, 80, 18);
  g.strokeStyle = '#5c2d08';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 122, 122);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVolleyballTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  // Clean classic white volleyball with crisp curved seam panels (no extra noisy textures!)
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#94a3b8';
  g.lineWidth = 3;
  for (const x of [0, 85, 171]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 28, 42, x - 28, 86, x, 128);
    g.stroke();
  }
  for (const y of [42, 86]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildVolleyballMesh() {
  const g = new THREE.Group();
  const ballTex = createVolleyballTexture();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ballTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.66, 28, 20), baseMat);
  ball.castShadow = true;
  g.add(ball);
  g.traverse((m) => { if (m.isMesh) m.raycast = () => {}; });
  return g;
}

export function createVolleyMode(o) {
  const root = new THREE.Group();
  root.name = 'VolleyBrawlArena';
  root.visible = false;
  o.scene.add(root);

  const mapRoot = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(mapRoot, tierBalancedGroup, tierHighGroup);

  const arenaSolids = [];
  const arenaColliders = [];
  const bushBoxes = [];
  const gasBoxes = [];
  const gasPuffs = [];
  const gasBubbles = [];
  const medkitPickups = [];
  const confettiBursts = [];
  const palmCanopies = [];
  const highMoteMeshes = [];
  const lanternHalos = [];
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

  let builtMapId = null;
  let currentMapId = 'map1';
  let active = false;
  let graphicsTier = 'balanced';
  let bushBoundaryMesh = null;
  let bushPerimeterMesh = null;
  let bushEdgeStalksMesh = null;
  let bushEdgeStalkMat = null;
  let bushMoundMesh = null;
  let bushMoundMat = null;
  let bushSheafMesh = null;
  let bushWallMat = null;
  let stalkFieldMat = null;
  let skyShaderMat = null;
  let ageClock = 0;

  // Inside-bush visibility fog rig (100% identical to Hot Zone / Destraball / Bounty / Gem Grab!)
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
  root.add(cameraBushRig);

  function segIntersectsBox3D(a, b, minX, maxX, minY, maxY, minZ, maxZ) {
    let tmin = 0, tmax = 1;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    for (const [orig, dir, mn, mx] of [
      [a.x, dx, minX, maxX],
      [a.y, dy, minY, maxY],
      [a.z, dz, minZ, maxZ],
    ]) {
      if (Math.abs(dir) < 1e-8) {
        if (orig < mn || orig > mx) return null;
      } else {
        let t1 = (mn - orig) / dir;
        let t2 = (mx - orig) / dir;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    return tmin;
  }

  // Match & Volleyball state
  let blueScore = 0;
  let redScore = 0;
  let matchTimer = VOLLEY_DURATION;
  let roundPause = 0;
  let winnerTeam = null;
  let lastScorerTeam = null;
  let lastScorerName = '';

  const ball = {
    state: 'idle', // 'idle' | 'flying' | 'paused'
    pos: new THREE.Vector3(0, 0.72, 0),
    startX: 0,
    startZ: 0,
    landX: 0,
    landZ: 0,
    targetTeam: null, // 'blue' | 'red' (team whose half the ball is landing on!)
    lastHitterTeam: null,
    lastHitterName: '',
    flightElapsed: 0,
    flightDur: VOLLEY_BASE_FLIGHT,
    rallyCount: 0,
    peakH: 15.5,
  };

  // 3D Volleyball + Shadow + Team-Colored 7.0 m Landing Zone Indicator
  const ballMesh = buildVolleyballMesh();
  root.add(ballMesh);

  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x1a0e06, transparent: true, opacity: 0.42, depthWrite: false });
  const ballShadow = new THREE.Mesh(new THREE.CircleGeometry(0.82, 20), shadowMat);
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.position.y = 0.03;
  ballShadow.raycast = () => {};
  root.add(ballShadow);

  const serveHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffe44d,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const serveHalo = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.55, 32), serveHaloMat);
  serveHalo.rotation.x = -Math.PI / 2;
  serveHalo.position.set(0, 0.06, 0);
  serveHalo.raycast = () => {};
  root.add(serveHalo);

  // 7.0 m Team-Colored Landing Zone Indicator (NormalBlending + toneMapped:false so Blue/Red NEVER washes to white on low/fast/balanced graphics!)
  const landGroup = new THREE.Group();
  const landOuterMat = new THREE.MeshBasicMaterial({
    color: 0x008cff,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    toneMapped: false,
    depthWrite: false,
  });
  const landOuterRing = new THREE.Mesh(new THREE.RingGeometry(VOLLEY_CATCH_RADIUS - 0.36, VOLLEY_CATCH_RADIUS, 56), landOuterMat);
  landOuterRing.rotation.x = -Math.PI / 2;
  landOuterRing.position.y = 0.08;

  const landFillMat = new THREE.MeshBasicMaterial({
    color: 0x006be6,
    transparent: true,
    opacity: 0.30,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    toneMapped: false,
    depthWrite: false,
  });
  const landFillDisc = new THREE.Mesh(new THREE.CircleGeometry(VOLLEY_CATCH_RADIUS - 0.2, 48), landFillMat);
  landFillDisc.rotation.x = -Math.PI / 2;
  landFillDisc.position.y = 0.06;

  const landProgressMat = new THREE.MeshBasicMaterial({
    color: 0x29b6ff,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    toneMapped: false,
    depthWrite: false,
  });
  const landProgressDisc = new THREE.Mesh(new THREE.CircleGeometry(VOLLEY_CATCH_RADIUS - 0.22, 48), landProgressMat);
  landProgressDisc.rotation.x = -Math.PI / 2;
  landProgressDisc.position.y = 0.07;
  landProgressDisc.scale.setScalar(0.01);

  const landBeamMat = new THREE.MeshBasicMaterial({
    color: 0x1aa3ff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    toneMapped: false,
    depthWrite: false,
  });
  const landBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.2, 16, 16, 1, true), landBeamMat);
  landBeam.position.y = 8.0;

  landGroup.add(landOuterRing, landFillDisc, landProgressDisc, landBeam);
  landGroup.visible = false;
  landGroup.traverse((m) => (m.raycast = () => {}));
  root.add(landGroup);

  function setLandColorForTeam(team) {
    // Vivid Blue vs Red landing zone hints across ALL graphics tiers (ultra / fast / balanced / high)!
    const isBlue = team === 'blue';
    landOuterMat.color.setHex(isBlue ? 0x008cff : 0xff2442);
    landFillMat.color.setHex(isBlue ? 0x006be6 : 0xd91430);
    landProgressMat.color.setHex(isBlue ? 0x29b6ff : 0xff4d6a);
    landBeamMat.color.setHex(isBlue ? 0x1aa3ff : 0xff3352);
  }

  function isWallBlocked2D(x, z, pad = 1.4) {
    if (Math.abs(x) > VOLLEY_HALF_W - 2.6 || Math.abs(z) > VOLLEY_HALF_L - 3.6) return true;
    for (const c of arenaColliders) {
      if (Math.abs(x - c.x) < c.hw + pad && Math.abs(z - c.z) < c.hd + pad) return true;
    }
    return false;
  }

  function pickRandomLandingSpot(targetTeam) {
    // targetTeam === 'red' -> +Z half (+4.5 .. +34.0); 'blue' -> -Z half (-34.0 .. -4.5)
    const sign = targetTeam === 'red' ? 1 : -1;
    for (let tries = 0; tries < 40; tries++) {
      const rx = (Math.random() * 2 - 1) * (VOLLEY_HALF_W - 4.2);
      const rz = sign * (5.0 + Math.random() * (VOLLEY_HALF_L - 10.5));
      if (!isWallBlocked2D(rx, rz, 1.35)) return { x: rx, z: rz };
    }
    return { x: 0, z: sign * 16.0 };
  }

  function rebuildBushBoundary() {
    if (bushBoundaryMesh) { mapRoot.remove(bushBoundaryMesh); bushBoundaryMesh.geometry.dispose(); bushBoundaryMesh = null; }
    if (bushPerimeterMesh) { mapRoot.remove(bushPerimeterMesh); bushPerimeterMesh.geometry.dispose(); bushPerimeterMesh = null; }
    const aliveBushes = bushBoxes.filter((b) => !b.cut);
    if (!aliveBushes.length) {
      if (bushEdgeStalksMesh) bushEdgeStalksMesh.count = 0;
      return;
    }
    const isArcade = currentMapId === 'map2';
    const bGeo = buildBushBoundaryGeometry(aliveBushes, 2.55, 0.22);
    if (bGeo && bushWallMat) {
      bushBoundaryMesh = new THREE.Mesh(bGeo, bushWallMat);
      bushBoundaryMesh.raycast = () => {};
      bushBoundaryMesh.frustumCulled = false;
      bushBoundaryMesh.visible = false;
      mapRoot.add(bushBoundaryMesh);
    }
    const perimRes = buildBushPerimeterBorderGeometry(aliveBushes, 0.34);
    if (perimRes?.lineGeo) {
      const pMat = new THREE.LineBasicMaterial({ color: isArcade ? 0x67e8f9 : 0xa8ffba, transparent: true, opacity: 0.55 });
      bushPerimeterMesh = new THREE.LineSegments(perimRes.lineGeo, pMat);
      bushPerimeterMesh.raycast = () => {};
      bushPerimeterMesh.visible = false;
      mapRoot.add(bushPerimeterMesh);
    }
    if (bushEdgeStalksMesh) updateBushEdgeStalksMesh(bushEdgeStalksMesh, aliveBushes, isArcade ? { hueBase: 0.52, sat: 0.80, lightBase: 0.36 } : { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
  }

  function setBushCut(b, cut, skipRebuild = false) {
    if (!b || b.cut === cut) return;
    b.cut = cut;
    b.hp = cut ? 0 : BUSH_MAX_HP;
    if (b.core) b.core.visible = graphicsTier === 'ultra' && !cut;
    if (b.stump) b.stump.visible = cut;
    if (bushMoundMesh && b.moundMat) {
      bushMoundMesh.setMatrixAt(b.idx, cut ? ZERO_BUSH_MAT : b.moundMat);
      bushMoundMesh.instanceMatrix.needsUpdate = true;
    }
    if (bushSheafMesh && b.sheafIndices) {
      for (let i = 0; i < b.sheafIndices.length; i++) {
        bushSheafMesh.setMatrixAt(b.sheafIndices[i], cut ? ZERO_BUSH_MAT : b.sheafMats[i]);
      }
      bushSheafMesh.instanceMatrix.needsUpdate = true;
    }
    if (!skipRebuild) rebuildBushBoundary();
  }

  function applyBushDamage(b, dmg, fxPos = null) {
    if (!active || !b || b.cut || !Number.isFinite(dmg) || dmg <= 0) return false;
    b.hp = Math.max(0, b.hp - dmg);
    if (b.hp <= 0) {
      setBushCut(b, true);
      const p = fxPos || new THREE.Vector3(b.cx, 0.7, b.cz);
      o.fx?.shatterBush?.(p, currentMap === 'map2' ? 0x9b5de5 : 0x38c246, 14);
      o.fx?.sparks?.(p, null, 'heal', 10, 4.0);
      o.sound?.('hit', p, 0.45);
      return true;
    }
    return false;
  }

  function receiveBushDamage(ids, dmg) {
    if (!active || !Array.isArray(ids) || !Number.isFinite(dmg) || dmg <= 0) return;
    for (const id of ids) {
      const b = bushBoxes[id];
      if (b && !b.cut) applyBushDamage(b, dmg);
    }
  }

  function clearBuiltArena() {
    const clearGrp = (grp) => {
      while (grp.children.length) {
        const ch = grp.children[0];
        grp.remove(ch);
      }
    };
    clearGrp(mapRoot);
    clearGrp(tierBalancedGroup);
    clearGrp(tierHighGroup);
    arenaSolids.length = 0;
    arenaColliders.length = 0;
    bushBoxes.length = 0;
    gasBoxes.length = 0;
    gasPuffs.length = 0;
    gasBubbles.length = 0;
    medkitPickups.length = 0;
    palmCanopies.length = 0;
    highMoteMeshes.length = 0;
    lanternHalos.length = 0;
    bushBoundaryMesh = null;
    bushPerimeterMesh = null;
    bushEdgeStalksMesh = null;
    bushEdgeStalkMat = null;
    bushMoundMesh = null;
    bushMoundMat = null;
    bushSheafMesh = null;
    bushWallMat = null;
    stalkFieldMat = null;
    skyShaderMat = null;
  }

  function buildArenaForMap(mapId = 'map1') {
    const targetId = VOLLEY_MAPS[mapId] ? mapId : 'map1';
    if (builtMapId === targetId) return;
    clearBuiltArena();
    builtMapId = targetId;
    currentMapId = targetId;
    const isArcade = targetId === 'map2';
    const isToxic = targetId === 'map3';
    const activeGrid = VOLLEY_MAPS[targetId].grid;

    // Tint inside-bush fog sphere to match map's bush color (deep teal on Arcade, forest green on Beach)
    for (const l of cameraBushLayers) l.mat.color.setHex(isArcade ? 0x0b485e : 0x135222);

    const floorTex = isArcade ? createArcadeFloorTexture() : createSandyFloorTexture();
    const blockTex = isArcade ? createArcadeBlockTexture() : createBrickTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: isArcade ? 0xd8dcff : 0xf4c298,
      roughness: isArcade ? 0.72 : 0.92,
      metalness: isArcade ? 0.12 : 0.0,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: blockTex,
      color: isArcade ? 0xf5b93a : 0xd97a4e,
      roughness: isArcade ? 0.48 : 0.78,
      metalness: isArcade ? 0.18 : 0.0,
    });
    const borderMat = new THREE.MeshStandardMaterial({
      color: isArcade ? 0x1a1844 : 0x8f4726,
      roughness: isArcade ? 0.65 : 0.85,
    });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x269c3e, roughness: 0.72 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xff3d57, emissive: 0x701020, emissiveIntensity: 0.35, roughness: 0.5 });

    // Court floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(VOLLEY_HALF_W * 2 + 2, VOLLEY_HALF_L * 2 + 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapRoot.add(floor);
    arenaSolids.push(floor);

    // Center court dividing line (visual only — players CAN freely cross onto enemy half!)
    const midLine = new THREE.Mesh(
      new THREE.PlaneGeometry(VOLLEY_HALF_W * 2, 0.35),
      new THREE.MeshBasicMaterial({ color: isArcade ? 0x38bdf8 : 0xfff6e5, transparent: true, opacity: isArcade ? 0.65 : 0.72, depthWrite: false }),
    );
    midLine.rotation.x = -Math.PI / 2;
    midLine.position.y = 0.025;
    midLine.raycast = () => {};
    mapRoot.add(midLine);

    // Team spawn markers (Blue -Z, Red +Z)
    for (const [side, col] of [[-1, 0x38b6ff], [1, 0xff4d6a]]) {
      for (const sx of [-3.6, 0, 3.6]) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1.2, 24),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(sx, 0.03, side * 19.0);
        ring.raycast = () => {};
        mapRoot.add(ring);
      }
    }

    // Perimeter walls
    const perimH = 8.4;
    for (const [x, z, w, h, d] of [
      [0, -(VOLLEY_HALF_L + 0.7), VOLLEY_HALF_W * 2 + 2.8, perimH, 1.4],
      [0, VOLLEY_HALF_L + 0.7, VOLLEY_HALF_W * 2 + 2.8, perimH, 1.4],
      [-(VOLLEY_HALF_W + 0.7), 0, 1.4, perimH, VOLLEY_HALF_L * 2 + 2.8],
      [VOLLEY_HALF_W + 0.7, 0, 1.4, perimH, VOLLEY_HALF_L * 2 + 2.8],
    ]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), borderMat);
      m.position.set(x, h / 2, z);
      m.receiveShadow = true;
      mapRoot.add(m);
      arenaSolids.push(m);
    }

    const wallGeo = new THREE.BoxGeometry(VOLLEY_TILE, 2.7, VOLLEY_TILE);
    const wallCapGeo = new THREE.BoxGeometry(VOLLEY_TILE + 0.14, 0.22, VOLLEY_TILE + 0.14);
    const wallPlinthGeo = new THREE.BoxGeometry(VOLLEY_TILE + 0.12, 0.18, VOLLEY_TILE + 0.12);
    const wallCapMat = new THREE.MeshStandardMaterial({
      color: isArcade ? 0xfacc15 : 0xe69868,
      emissive: isArcade ? 0x854d0e : 0x000000,
      emissiveIntensity: isArcade ? 0.35 : 0,
      roughness: isArcade ? 0.42 : 0.68,
    });
    const wallPlinthMat = new THREE.MeshStandardMaterial({
      color: isArcade ? 0x3b2314 : 0x9c512d,
      roughness: 0.85,
    });
    // High-tier 3D sculpted arcade cabinet details for map2 ('W' blocks)
    const arcBezelMat = isArcade ? new THREE.MeshStandardMaterial({ color: 0x1e1633, roughness: 0.45, metalness: 0.35 }) : null;
    const arcScreenCyan = isArcade ? new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false }) : null;
    const arcScreenPink = isArcade ? new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false }) : null;
    const arcMarqueeMat = isArcade ? new THREE.MeshBasicMaterial({ color: 0xfde047, toneMapped: false }) : null;
    const arcTrimMat = isArcade ? new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.55 }) : null;
    const arcDeckGeo = isArcade ? new THREE.BoxGeometry(VOLLEY_TILE * 0.78, 0.24, 0.42) : null;
    const arcBezelGeo = isArcade ? new THREE.BoxGeometry(VOLLEY_TILE * 0.72, 0.78, 0.14) : null;
    const arcScreenGeo = isArcade ? new THREE.BoxGeometry(VOLLEY_TILE * 0.58, 0.58, 0.08) : null;
    const arcHoodGeo = isArcade ? new THREE.BoxGeometry(VOLLEY_TILE * 0.86, 0.30, 0.26) : null;
    const arcMarqueeGeo = isArcade ? new THREE.BoxGeometry(VOLLEY_TILE * 0.74, 0.16, 0.08) : null;
    const arcStickGeo = isArcade ? new THREE.CylinderGeometry(0.035, 0.035, 0.22, 6) : null;
    const arcBallGeo = isArcade ? new THREE.SphereGeometry(0.085, 8, 6) : null;
    const arcBtnGeo = isArcade ? new THREE.CylinderGeometry(0.055, 0.06, 0.06, 8) : null;
    const arcCornerGeo = isArcade ? new THREE.BoxGeometry(0.18, 2.74, 0.18) : null;
    const bushTemp = [];
    for (let r = 0; r < VOLLEY_ROWS; r++) {
      const line = activeGrid[r];
      for (let c = 0; c < VOLLEY_COLS; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const { x, z } = volleyTileToWorld(c, r);
        if (ch === 'W') {
          const m = new THREE.Mesh(wallGeo, wallMat);
          m.position.set(x, 1.35, z);
          m.castShadow = true;
          m.receiveShadow = true;
          mapRoot.add(m);
          arenaSolids.push(m);
          arenaColliders.push({ x, z, hw: VOLLEY_TILE / 2, hd: VOLLEY_TILE / 2, y0: 0, y1: 2.7 });
          // Balanced/High sculpted cap & base plinth
          const cap = new THREE.Mesh(wallCapGeo, wallCapMat);
          cap.position.set(x, 2.74, z);
          cap.raycast = () => {};
          const plinth = new THREE.Mesh(wallPlinthGeo, wallPlinthMat);
          plinth.position.set(x, 0.09, z);
          plinth.raycast = () => {};
          tierBalancedGroup.add(cap, plinth);

          // High graphics: true 3D sculpted arcade cabinet facade (hood, CRT bezel, joystick, buttons, corner armor!)
          if (isArcade) {
            const halfT = VOLLEY_TILE * 0.5;
            const faceDir = z > 0 ? -1 : 1; // Face toward center court
            const cab = new THREE.Group();
            cab.position.set(x, 0, z);
            // 4 metallic corner bumper pillars
            for (const cx of [-halfT + 0.04, halfT - 0.04]) {
              for (const cz of [-halfT + 0.04, halfT - 0.04]) {
                const post = new THREE.Mesh(arcCornerGeo, arcTrimMat);
                post.position.set(cx, 1.37, cz);
                cab.add(post);
              }
            }
            // Front & back 3D arcade screen, marquee hood & control shelf with joystick + buttons
            for (const fz of [faceDir, -faceDir]) {
              const sMat = ((r + c + (fz > 0 ? 1 : 0)) % 2 === 0) ? arcScreenCyan : arcScreenPink;
              const hood = new THREE.Mesh(arcHoodGeo, arcBezelMat);
              hood.position.set(0, 2.48, fz * (halfT + 0.08));
              const marq = new THREE.Mesh(arcMarqueeGeo, arcMarqueeMat);
              marq.position.set(0, 2.48, fz * (halfT + 0.19));
              const bezel = new THREE.Mesh(arcBezelGeo, arcBezelMat);
              bezel.position.set(0, 1.78, fz * (halfT + 0.03));
              const scr = new THREE.Mesh(arcScreenGeo, sMat);
              scr.position.set(0, 1.78, fz * (halfT + 0.09));
              const deck = new THREE.Mesh(arcDeckGeo, arcBezelMat);
              deck.position.set(0, 1.18, fz * (halfT + 0.14));
              deck.rotation.x = fz * 0.24;
              const stick = new THREE.Mesh(arcStickGeo, arcTrimMat);
              stick.position.set(-0.42, 1.34, fz * (halfT + 0.22));
              const ballTop = new THREE.Mesh(arcBallGeo, arcScreenPink);
              ballTop.position.set(-0.42, 1.46, fz * (halfT + 0.22));
              const btn1 = new THREE.Mesh(arcBtnGeo, arcScreenCyan);
              btn1.position.set(0.18, 1.31, fz * (halfT + 0.22));
              const btn2 = new THREE.Mesh(arcBtnGeo, arcMarqueeMat);
              btn2.position.set(0.38, 1.31, fz * (halfT + 0.20));
              cab.add(hood, marq, bezel, scr, deck, stick, ballTop, btn1, btn2);
            }
            cab.traverse((o) => { o.raycast = () => {}; });
            tierHighGroup.add(cab);
          }
        } else if (ch === 'K') {
          const cg = new THREE.Group();
          cg.position.set(x, 0, z);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 2.1, 10), cactusMat);
          stem.position.y = 1.05;
          const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), flowerMat);
          flower.position.y = 2.25;
          flower.raycast = () => {};
          cg.add(stem, flower);
          mapRoot.add(cg);
          arenaSolids.push(stem);
          arenaColliders.push({ x, z, hw: 0.78, hd: 0.78, y0: 0, y1: 2.3 });
          const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.85, 8), cactusMat);
          armL.position.set(x - 0.52, 1.25, z);
          armL.rotation.z = 0.42;
          armL.raycast = () => {};
          const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.72, 8), cactusMat);
          armR.position.set(x + 0.48, 1.45, z + 0.1);
          armR.rotation.z = -0.38;
          armR.raycast = () => {};
          const miniFlower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), flowerMat);
          miniFlower.position.set(x - 0.68, 1.65, z);
          miniFlower.raycast = () => {};
          tierHighGroup.add(armL, armR, miniFlower);
        } else if (ch === 'F') {
          // Wooden log fence & spiral-grain timber post (Map 3)
          const logMat = new THREE.MeshStandardMaterial({ color: 0xb67242, roughness: 0.82 });
          const logDarkMat = new THREE.MeshStandardMaterial({ color: 0x7c4622, roughness: 0.88 });
          const logTopMat = new THREE.MeshStandardMaterial({ color: 0xdda16a, roughness: 0.72 });
          const hitBox = new THREE.Mesh(new THREE.BoxGeometry(VOLLEY_TILE * 0.86, 2.35, VOLLEY_TILE * 0.86), new THREE.MeshBasicMaterial({ visible: false }));
          hitBox.position.set(x, 1.175, z);
          mapRoot.add(hitBox);
          arenaSolids.push(hitBox);
          arenaColliders.push({ x, z, hw: VOLLEY_TILE * 0.44, hd: VOLLEY_TILE * 0.44, y0: 0, y1: 2.35 });
          for (const [ox, oz, h] of [[-0.58, 0, 2.15], [0, 0, 2.35], [0.58, 0, 2.15]]) {
            const log = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, h, 8), logMat);
            log.position.set(x + ox, h * 0.5, z + oz);
            log.castShadow = true;
            log.raycast = () => {};
            mapRoot.add(log);
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.08, 8), logTopMat);
            cap.position.set(x + ox, h + 0.04, z + oz);
            cap.raycast = () => {};
            tierBalancedGroup.add(cap);
          }
          for (const by of [0.65, 1.55]) {
            const beam = new THREE.Mesh(new THREE.BoxGeometry(VOLLEY_TILE * 0.96, 0.22, 0.32), logDarkMat);
            beam.position.set(x, by, z);
            beam.raycast = () => {};
            tierBalancedGroup.add(beam);
          }
        } else if (ch === 'C') {
          // Wooden desert supply crate (Map 3)
          const crateMat = new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.78 });
          const crateTrimMat = new THREE.MeshStandardMaterial({ color: 0x8f5624, roughness: 0.85 });
          const box = new THREE.Mesh(new THREE.BoxGeometry(VOLLEY_TILE * 0.86, 2.15, VOLLEY_TILE * 0.86), crateMat);
          box.position.set(x, 1.075, z);
          box.castShadow = true;
          box.receiveShadow = true;
          mapRoot.add(box);
          arenaSolids.push(box);
          arenaColliders.push({ x, z, hw: VOLLEY_TILE * 0.44, hd: VOLLEY_TILE * 0.44, y0: 0, y1: 2.15 });
          const topRim = new THREE.Mesh(new THREE.BoxGeometry(VOLLEY_TILE * 0.92, 0.16, VOLLEY_TILE * 0.92), crateTrimMat);
          topRim.position.set(x, 2.14, z);
          topRim.raycast = () => {};
          const diag = new THREE.Mesh(new THREE.BoxGeometry(VOLLEY_TILE * 0.94, 0.18, VOLLEY_TILE * 0.20), crateTrimMat);
          diag.position.set(x, 1.08, z);
          diag.rotation.z = 0.72;
          diag.raycast = () => {};
          tierBalancedGroup.add(topRim, diag);
        } else if (ch === 'R') {
          // Banded wooden western barrel (Map 3)
          const barrelWoodMat = new THREE.MeshStandardMaterial({ color: 0xa86434, roughness: 0.82 });
          const bandMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.65 });
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 2.05, 12), barrelWoodMat);
          barrel.position.set(x, 1.025, z);
          barrel.castShadow = true;
          mapRoot.add(barrel);
          arenaSolids.push(barrel);
          arenaColliders.push({ x, z, hw: 0.82, hd: 0.82, y0: 0, y1: 2.05 });
          for (const ry of [0.48, 1.56]) {
            const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.055, 6, 16), bandMat);
            hoop.rotation.x = Math.PI / 2;
            hoop.position.set(x, ry, z);
            hoop.raycast = () => {};
            tierBalancedGroup.add(hoop);
          }
        } else if (ch === 'G') {
          // Toxic Poison Gas Cloud tile (50 DPS to anyone inside!) — pure seamless organic smoke (NO rectangles, NO ground circles!)
          const halfT = VOLLEY_TILE * 0.5;
          gasBoxes.push({ x, z, minX: x - halfT, maxX: x + halfT, minZ: z - halfT, maxZ: z + halfT });

          if (!mapRoot.userData.toxicCloudTex) mapRoot.userData.toxicCloudTex = createToxicCloudTexture();
          const cloudTex = mapRoot.userData.toxicCloudTex;

          // Base billowing smoke layer (visible across all graphics tiers — seamless overlapping soft clouds!)
          const baseCols = [0x4ade80, 0x6ee79c];
          for (let pi = 0; pi < 2; pi++) {
            const a = ((r * 7 + c * 13 + pi * 3.14) % 6.283);
            const pr = 0.38 + pi * 0.28;
            const sMat = new THREE.SpriteMaterial({
              map: cloudTex || null,
              color: baseCols[pi],
              transparent: true,
              opacity: 0.72,
              depthWrite: false,
            });
            const spr = new THREE.Sprite(sMat);
            const bx = x + Math.cos(a) * pr;
            const by = 0.78 + pi * 0.58;
            const bz = z + Math.sin(a) * pr;
            const sc = 3.15 + pi * 0.35;
            spr.position.set(bx, by, bz);
            spr.scale.set(sc, sc * 0.82, 1);
            spr.raycast = () => {};
            mapRoot.add(spr);
            gasPuffs.push({ mesh: spr, bx, by, bz, baseSc: sc, phase: r * 0.7 + c * 1.1 + pi * 2.3 });
          }

          // Balanced & High: deeper layered swirling smoke plumes
          const extraCols = [0x22c55e, 0xa7f3d0, 0x34d399];
          for (let pi = 0; pi < 3; pi++) {
            const a = ((r * 11 + c * 5 + pi * 2.1) % 6.283);
            const pr = 0.55 + (pi % 2) * 0.35;
            const sMat = new THREE.SpriteMaterial({
              map: cloudTex || null,
              color: extraCols[pi],
              transparent: true,
              opacity: pi === 0 ? 0.58 : 0.46,
              depthWrite: false,
            });
            const spr = new THREE.Sprite(sMat);
            const bx = x + Math.cos(a) * pr;
            const by = 0.55 + pi * 0.68;
            const bz = z + Math.sin(a) * pr;
            const sc = 2.65 + (pi % 2) * 0.65;
            spr.position.set(bx, by, bz);
            spr.scale.set(sc, sc * 0.78, 1);
            spr.raycast = () => {};
            (pi === 0 ? tierBalancedGroup : tierHighGroup).add(spr);
            gasPuffs.push({ mesh: spr, bx, by, bz, baseSc: sc, phase: r * 1.3 + c * 0.9 + pi * 1.7 });
          }

          // High graphics: soft crossed wispy mist veils + rising curling toxic vapor wisps (zero circles/boxes!)
          const veilMat = new THREE.MeshBasicMaterial({
            map: cloudTex || null,
            color: 0x6ee79c,
            transparent: true,
            opacity: 0.36,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const veil = new THREE.Mesh(new THREE.PlaneGeometry(VOLLEY_TILE * 1.55, 2.55), veilMat);
          veil.position.set(x, 1.22, z);
          veil.rotation.y = ((r * 3 + c * 5) % 6) * 0.52;
          veil.raycast = () => {};
          tierHighGroup.add(veil);

          for (let bi = 0; bi < 2; bi++) {
            const wisp = new THREE.Sprite(
              new THREE.SpriteMaterial({ map: cloudTex || null, color: bi === 0 ? 0xa7f3d0 : 0x4ade80, transparent: true, opacity: 0.48, depthWrite: false }),
            );
            const bx = x + ((bi * 0.73 + (r % 3) * 0.25) - 0.5) * 1.6;
            const bz = z + (((c % 3) * 0.31 + bi * 0.45) - 0.5) * 1.6;
            const by = 0.4 + bi * 1.1;
            wisp.position.set(bx, by, bz);
            wisp.scale.set(1.35, 1.25, 1);
            wisp.raycast = () => {};
            tierHighGroup.add(wisp);
            gasBubbles.push({ mesh: wisp, bx, bz, y: by, speed: 0.65 + ((r + c + bi) % 4) * 0.20, phase: r + c * 2 + bi });
          }
        } else if (ch === 'B') {
          const qHalf = VOLLEY_TILE * 0.25;
          for (const [qxOff, qzOff] of [[-qHalf, -qHalf], [qHalf, -qHalf], [-qHalf, qHalf], [qHalf, qHalf]]) {
            bushTemp.push({ x: x + qxOff, z: z + qzOff, hw: qHalf, hd: qHalf });
          }
        }
      }
    }

    // Build standard 2x2 seamless destructible bushes (green on Beach, cyan-teal on Arcade!)
    if (bushTemp.length) {
      const SHEAVES_PER_SUB = 6;
      const QUAD_SIZE = VOLLEY_TILE * 0.5;
      const scaleRatio = (VOLLEY_TILE / 3.0) * 0.5;
      const bushTex = createBushLeafTexture();
      const bushBoxMat = new THREE.MeshStandardMaterial({
        color: isArcade ? 0x18a8c8 : 0x22993c,
        map: bushTex || null,
        roughness: 0.84,
        transparent: true,
        opacity: 0.94,
      });
      const bushCoreGeo = new THREE.BoxGeometry(VOLLEY_TILE * 0.46, 1.88, VOLLEY_TILE * 0.46);
      const moundGeo = buildOrganicBushMoundGeometry();
      const sheafGeo = buildTuftSheafGeometry();
      bushMoundMat = createStalkFieldMaterial({ isMound: true });
      stalkFieldMat = createStalkFieldMaterial({ isMound: false });
      const cutStumpMat = new THREE.MeshStandardMaterial({ color: isArcade ? 0x0c3447 : 0x164a1a, roughness: 0.92 });
      const cutStemMat = new THREE.MeshStandardMaterial({ color: isArcade ? 0x166985 : 0x28782e, roughness: 0.85 });

      bushMoundMesh = new THREE.InstancedMesh(moundGeo, bushMoundMat, bushTemp.length);
      bushMoundMesh.raycast = () => {};
      bushMoundMesh.frustumCulled = false;

      bushSheafMesh = new THREE.InstancedMesh(sheafGeo, stalkFieldMat, bushTemp.length * SHEAVES_PER_SUB);
      bushSheafMesh.raycast = () => {};
      bushSheafMesh.frustumCulled = false;

      const dummy = new THREE.Object3D();
      const bCol = new THREE.Color();
      const moundHue = isArcade ? 0.52 : 0.35;
      const sheafHue = isArcade ? 0.51 : 0.34;
      for (let i = 0; i < bushTemp.length; i++) {
        const b = bushTemp[i];
        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, ((i * 1.5708) % (Math.PI * 2)), 0);
        dummy.scale.set(scaleRatio * 1.05, 0.96 + ((i * 7) % 5) * 0.025, scaleRatio * 1.05);
        dummy.updateMatrix();
        const mMat = dummy.matrix.clone();
        bushMoundMesh.setMatrixAt(i, mMat);
        bCol.setHSL(moundHue + ((i % 5) - 2) * 0.008, isArcade ? 0.78 : 0.72, (isArcade ? 0.33 : 0.29) + (i % 3) * 0.03);
        bushMoundMesh.setColorAt(i, bCol);

        const core = new THREE.Mesh(bushCoreGeo, bushBoxMat);
        core.position.set(b.x, 0.94, b.z);
        core.raycast = () => {};
        core.visible = graphicsTier === 'ultra';
        mapRoot.add(core);

        const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
        stump.position.set(b.x, 0, b.z);
        stump.rotation.y = (i * 1.13) % (Math.PI * 2);
        stump.visible = false;
        mapRoot.add(stump);

        bushBoxes.push({
          id: i, idx: i,
          x: b.x, z: b.z, cx: b.x, cz: b.z,
          hw: b.hw, hd: b.hd,
          minX: b.x - b.hw, maxX: b.x + b.hw,
          minZ: b.z - b.hd, maxZ: b.z + b.hd,
          hp: BUSH_MAX_HP, maxHp: BUSH_MAX_HP, cut: false,
          core, moundMat: mMat, sheafIndices: [], sheafMats: [], stump,
        });
      }
      bushMoundMesh.instanceMatrix.needsUpdate = true;
      if (bushMoundMesh.instanceColor) bushMoundMesh.instanceColor.needsUpdate = true;

      let sIdx = 0;
      for (let s = 0; s < SHEAVES_PER_SUB; s++) {
        for (let bi = 0; bi < bushBoxes.length; bi++) {
          const b = bushBoxes[bi];
          const h1 = (s * 0.6180339887 + bi * 0.371) % 1;
          const h2 = (s * 0.3819660113 + bi * 0.713) % 1;
          let ox = (h1 - 0.5) * (QUAD_SIZE + 0.06);
          let oz = (h2 - 0.5) * (QUAD_SIZE + 0.06);
          if (s < 4) {
            const side = s % 4;
            const along = (h1 - 0.5) * (QUAD_SIZE * 0.88);
            const edge = 0.36 + h2 * 0.22;
            if (side === 0) { ox = edge; oz = along; }
            else if (side === 1) { ox = -edge; oz = along; }
            else if (side === 2) { ox = along; oz = edge; }
            else { ox = along; oz = -edge; }
          }
          const hScale = 0.78 + ((s * 17 + bi * 7) % 10) * 0.034;
          const wScale = 0.62 + ((s * 11 + bi * 13) % 7) * 0.044;
          dummy.position.set(b.cx + ox, 0, b.cz + oz);
          dummy.rotation.set(
            (((s * 7 + bi) % 9) - 4) * 0.03,
            (s * 2.39996 + bi * 1.1) % (Math.PI * 2),
            (((s * 5 + bi * 3) % 9) - 4) * 0.03,
          );
          dummy.scale.set(wScale, hScale, wScale);
          dummy.updateMatrix();
          const sm = dummy.matrix.clone();
          b.sheafIndices.push(sIdx);
          b.sheafMats.push(sm);
          bushSheafMesh.setMatrixAt(sIdx, sm);
          bCol.setHSL(sheafHue + ((s + bi) % 4) * 0.012, isArcade ? 0.82 : 0.78, (isArcade ? 0.38 : 0.34) + ((s + bi) % 3) * 0.04);
          bushSheafMesh.setColorAt(sIdx, bCol);
          sIdx++;
        }
      }
      bushSheafMesh.instanceMatrix.needsUpdate = true;
      if (bushSheafMesh.instanceColor) bushSheafMesh.instanceColor.needsUpdate = true;
      mapRoot.add(bushMoundMesh, bushSheafMesh);

      const edgeRes = createBushEdgeStalksMesh(bushBoxes, isArcade ? { hueBase: 0.52, sat: 0.80, lightBase: 0.36 } : { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
      bushEdgeStalksMesh = edgeRes?.mesh || null;
      bushEdgeStalkMat = edgeRes?.mat || null;
      if (bushEdgeStalksMesh) {
        bushEdgeStalksMesh.visible = false;
        mapRoot.add(bushEdgeStalksMesh);
      }

      bushWallMat = createBushBoundaryWallMaterial(isArcade ? {
        bottomCol: 0x041e2e,
        midCol: 0x0a3b52,
        topCol: 0x166985,
        maxH: 2.55,
        fogColor: 0x1e1b4b,
        fogNear: 68,
        fogFar: 205,
      } : {
        bottomCol: 0x03160a,
        midCol: 0x072612,
        topCol: 0x0d401e,
        maxH: 2.55,
        fogColor: 0xf2bd80,
        fogNear: 68,
        fogFar: 205,
      });
      rebuildBushBoundary();
    }

    // 4 Corner Medkit Pads (2 in Blue base corners, 2 in Red base corners)
    const medSpots = [
      volleyTileToWorld(1, 0),
      volleyTileToWorld(19, 0),
      volleyTileToWorld(1, 32),
      volleyTileToWorld(19, 32),
    ];
    for (const mp of medSpots) {
      const pg = new THREE.Group();
      pg.position.set(mp.x, 0, mp.z);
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

      medkitPickups.push({ x: mp.x, z: mp.z, kind: 'medkit', cd: 0, icon, padRing });
    }

    if (isArcade) {
      // ── BALANCED & HIGH GRAPHICS CYBER-ARCADE ARENA SCENERY ──
      const neonLineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, depthWrite: false });
      for (const az of [-9.5, 9.5]) {
        const atkLine = new THREE.Mesh(new THREE.PlaneGeometry(VOLLEY_HALF_W * 2 - 2.2, 0.22), neonLineMat);
        atkLine.rotation.x = -Math.PI / 2;
        atkLine.position.set(0, 0.022, az);
        atkLine.raycast = () => {};
        tierBalancedGroup.add(atkLine);
      }
      for (const sx of [-(VOLLEY_HALF_W - 0.8), VOLLEY_HALF_W - 0.8]) {
        const sideLine = new THREE.Mesh(new THREE.PlaneGeometry(0.24, VOLLEY_HALF_L * 2 - 1.6), neonLineMat);
        sideLine.rotation.x = -Math.PI / 2;
        sideLine.position.set(sx, 0.022, 0);
        sideLine.raycast = () => {};
        tierBalancedGroup.add(sideLine);
      }
      // Glowing neon perimeter top rails (Balanced + High)
      const railCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee, toneMapped: false });
      const railPink = new THREE.MeshBasicMaterial({ color: 0xec4899, toneMapped: false });
      for (const [rx, rz, rw, rd, rMat] of [
        [0, -(VOLLEY_HALF_L + 0.7), VOLLEY_HALF_W * 2 + 2.8, 0.28, railCyan],
        [0, VOLLEY_HALF_L + 0.7, VOLLEY_HALF_W * 2 + 2.8, 0.28, railPink],
        [-(VOLLEY_HALF_W + 0.7), 0, 0.28, VOLLEY_HALF_L * 2 + 2.8, railCyan],
        [VOLLEY_HALF_W + 0.7, 0, 0.28, VOLLEY_HALF_L * 2 + 2.8, railPink],
      ]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.22, rd), rMat);
        rail.position.set(rx, 8.5, rz);
        rail.raycast = () => {};
        tierBalancedGroup.add(rail);
      }
      // Corner Cyber-Arcade Neon Pylon Towers
      const pylonBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.45, metalness: 0.35 });
      const pylonBandMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, toneMapped: false });
      for (const [tx, tz] of [
        [-(VOLLEY_HALF_W + 3.4), -(VOLLEY_HALF_L + 3.4)],
        [VOLLEY_HALF_W + 3.4, -(VOLLEY_HALF_L + 3.4)],
        [-(VOLLEY_HALF_W + 3.4), VOLLEY_HALF_L + 3.4],
        [VOLLEY_HALF_W + 3.4, VOLLEY_HALF_L + 3.4],
      ]) {
        const pylon = new THREE.Group();
        pylon.position.set(tx, 0, tz);
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 13.5, 3.2), pylonBodyMat);
        body.position.y = 6.75;
        const band1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 3.4), pylonBandMat);
        band1.position.y = 10.5;
        const band2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 3.4), tz < 0 ? railCyan : railPink);
        band2.position.y = 12.8;
        pylon.add(body, band1, band2);
        pylon.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(pylon);

        const beaconCol = tz < 0 ? 0x22d3ee : 0xec4899;
        const lOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), new THREE.MeshBasicMaterial({ color: beaconCol, toneMapped: false }));
        lOrb.position.set(tx, 15.2, tz);
        lOrb.raycast = () => {};
        const haloMat = new THREE.MeshBasicMaterial({ color: beaconCol, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
        const halo = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 8), haloMat);
        halo.position.set(tx, 15.2, tz);
        halo.raycast = () => {};
        tierHighGroup.add(lOrb, halo);
        lanternHalos.push({ mesh: halo, mat: haloMat, phase: tx * 0.2 + tz * 0.1 });
      }
      // Side giant retro-arcade billboards + Detailed Cyber-Arcade City Buildings around the Arena!
      const bldgMatA = new THREE.MeshStandardMaterial({ color: 0x17143b, roughness: 0.52, metalness: 0.38 });
      const bldgMatB = new THREE.MeshStandardMaterial({ color: 0x261547, roughness: 0.48, metalness: 0.42 });
      const ledgeMat = new THREE.MeshStandardMaterial({ color: 0x3b3570, roughness: 0.42, metalness: 0.55 });
      const winCyanMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, toneMapped: false });
      const winPinkMat = new THREE.MeshBasicMaterial({ color: 0xff5ca8, toneMapped: false });
      const winGoldMat = new THREE.MeshBasicMaterial({ color: 0xfde047, toneMapped: false });
      const arcadeCitySpecs = [
        [-41, -34, 11, 24, 11, 0], [41, -32, 12, 29, 12, 1],
        [-43, -12, 10, 34, 12, 1], [43, -10, 11, 31, 12, 0],
        [-43, 12, 12, 28, 12, 0],  [43, 14, 10, 35, 11, 1],
        [-41, 34, 11, 26, 11, 1],  [41, 34, 12, 25, 12, 0],
        [-20, -56, 13, 27, 10, 1], [0, -58, 14, 34, 11, 0], [20, -56, 13, 29, 10, 1],
        [-20, 56, 13, 29, 10, 0],  [0, 58, 14, 33, 11, 1],  [20, 56, 13, 26, 10, 0],
      ];
      for (let bi = 0; bi < arcadeCitySpecs.length; bi++) {
        const [bx, bz, bw, bh, bd, kind] = arcadeCitySpecs[bi];
        const bldg = new THREE.Group();
        bldg.position.set(bx, 0, bz);
        const trimMat = kind === 0 ? winCyanMat : (bi % 3 === 0 ? winGoldMat : winPinkMat);
        // Main shaft + stepped upper penthouse tier (Balanced + High)
        const base = new THREE.Mesh(new THREE.BoxGeometry(bw, bh * 0.72, bd), kind ? bldgMatB : bldgMatA);
        base.position.y = bh * 0.36;
        const upper = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.76, bh * 0.28, bd * 0.76), kind ? bldgMatA : bldgMatB);
        upper.position.y = bh * 0.86;
        const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.80, 0.45, bd * 0.80), trimMat);
        roofTrim.position.y = bh - 0.1;
        bldg.add(base, upper, roofTrim);
        bldg.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(bldg);

        // High graphics: rich architectural detail — illuminated window rows, vertical neon corner strips,
        // protruding balcony ledges, rooftop holographic arcade sign, AC units & twin blinking antennas!
        const hiBldg = new THREE.Group();
        hiBldg.position.set(bx, 0, bz);
        for (let fy = 4.5; fy < bh * 0.68; fy += 3.4) {
          const ledge = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.55, 0.24, bd + 0.55), ledgeMat);
          ledge.position.y = fy - 0.85;
          hiBldg.add(ledge);
          const wCol = ((Math.floor(fy) + bi) % 3 === 0) ? winGoldMat : trimMat;
          for (const wi of [-0.28, 0, 0.28]) {
            const wF = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.20, 1.35, bd + 0.14), wCol);
            wF.position.set(wi * bw, fy, 0);
            const wS = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.14, 1.35, bd * 0.20), wCol);
            wS.position.set(0, fy, wi * bd);
            hiBldg.add(wF, wS);
          }
        }
        // Upper penthouse glowing window band + rooftop neon arcade sign + AC units + twin antenna spires
        const pentWin = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.78, 1.4, bd * 0.78), bi % 2 === 0 ? winCyanMat : winPinkMat);
        pentWin.position.y = bh * 0.86;
        const signFrame = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.55, 2.2, 0.45), ledgeMat);
        signFrame.position.set(0, bh + 1.4, 0);
        const signGlow = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.48, 1.65, 0.52), bi % 2 === 0 ? winGoldMat : winPinkMat);
        signGlow.position.set(0, bh + 1.4, 0);
        const acUnit = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 1.6), ledgeMat);
        acUnit.position.set(bw * 0.2, bh + 0.55, bd * 0.18);
        const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 6.2, 6), ledgeMat);
        ant1.position.set(-bw * 0.22, bh + 3.1, -bd * 0.15);
        const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), winPinkMat);
        antTip.position.set(-bw * 0.22, bh + 6.3, -bd * 0.15);
        hiBldg.add(pentWin, signFrame, signGlow, acUnit, ant1, antTip);
        hiBldg.traverse((m) => (m.raycast = () => {}));
        tierHighGroup.add(hiBldg);
      }

      for (const side of [-1, 1]) {
        for (const bz of [-18, 0, 18]) {
          const board = new THREE.Group();
          board.position.set(side * (VOLLEY_HALF_W + 4.8), 7.5, bz);
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.2, 10.5), pylonBodyMat);
          const screen = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 4.0, 9.2),
            new THREE.MeshBasicMaterial({ color: bz === 0 ? 0xfacc15 : bz < 0 ? 0x38bdf8 : 0xf43f5e, transparent: true, opacity: 0.62, toneMapped: false }),
          );
          board.add(frame, screen);
          board.traverse((m) => (m.raycast = () => {}));
          tierBalancedGroup.add(board);
        }
      }
      // Night cyber-indigo gradient sky dome (High tier)
      skyShaderMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec3 vPos;
          void main() {
            vec3 d = normalize(vPos);
            float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 horizon = vec3(0.32, 0.12, 0.48);
            vec3 midSky = vec3(0.11, 0.10, 0.30);
            vec3 zenith = vec3(0.04, 0.04, 0.14);
            vec3 col = mix(horizon, midSky, smoothstep(0.45, 0.68, h));
            col = mix(col, zenith, smoothstep(0.68, 0.95, h));
            float glowBand = exp(-abs(d.y - 0.06) * 14.0);
            col += vec3(0.12, 0.45, 0.65) * glowBand * 0.35;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 24, 16), skyShaderMat);
      skyDome.raycast = () => {};
      tierHighGroup.add(skyDome);

      // Floating neon arcade motes (High tier)
      const moteGeo = new THREE.OctahedronGeometry(0.15, 0);
      const moteCols = [0x22d3ee, 0xec4899, 0xfacc15];
      for (let mi = 0; mi < 32; mi++) {
        const mx = ((mi * 0.6180339) % 1 - 0.5) * (VOLLEY_HALF_W * 1.85);
        const mz = ((mi * 0.381966 + 0.17) % 1 - 0.5) * (VOLLEY_HALF_L * 1.85);
        const my = 2.4 + (mi % 7) * 1.25;
        const m = new THREE.Mesh(moteGeo, new THREE.MeshBasicMaterial({ color: moteCols[mi % 3], transparent: true, opacity: 0.72, toneMapped: false }));
        m.position.set(mx, my, mz);
        m.raycast = () => {};
        tierHighGroup.add(m);
        highMoteMeshes.push({ mesh: m, bx: mx, by: my, phase: mi * 0.7 });
      }
      return;
    }

    if (isToxic) {
      // ── BALANCED & HIGH GRAPHICS EASTERN / ORIENTAL DESERT CITY (Восточный город за ареной!) ──
      const sandWallMat = new THREE.MeshStandardMaterial({ color: 0xe3ad78, roughness: 0.84 });
      const sandWallWarmMat = new THREE.MeshStandardMaterial({ color: 0xd48e58, roughness: 0.86 });
      const clayTrimMat = new THREE.MeshStandardMaterial({ color: 0xb66038, roughness: 0.80 });
      const domeTurqMat = new THREE.MeshStandardMaterial({ color: 0x18a8a8, roughness: 0.35, metalness: 0.22 });
      const domeGoldMat = new THREE.MeshStandardMaterial({ color: 0xf0b842, roughness: 0.30, metalness: 0.55 });
      const domeCrimsonMat = new THREE.MeshStandardMaterial({ color: 0xc9384a, roughness: 0.45, metalness: 0.15 });
      const awningRedMat = new THREE.MeshStandardMaterial({ color: 0xd9384a, roughness: 0.78 });
      const awningTealMat = new THREE.MeshStandardMaterial({ color: 0x14949c, roughness: 0.78 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4622, roughness: 0.86 });
      const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49e, toneMapped: false });
      const spireGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.25, metalness: 0.72 });
      const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.9 });
      const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2da648, roughness: 0.72, side: THREE.DoubleSide });

      // 4 Grand Corner Minaret Towers with golden onion domes, balconies & glowing arch lanterns (Balanced + High)
      for (const [tx, tz] of [
        [-(VOLLEY_HALF_W + 4.2), -(VOLLEY_HALF_L + 4.2)],
        [VOLLEY_HALF_W + 4.2, -(VOLLEY_HALF_L + 4.2)],
        [-(VOLLEY_HALF_W + 4.2), VOLLEY_HALF_L + 4.2],
        [VOLLEY_HALF_W + 4.2, VOLLEY_HALF_L + 4.2],
      ]) {
        const min = new THREE.Group();
        min.position.set(tx, 0, tz);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.0, 5.2), clayTrimMat);
        plinth.position.y = 2.0;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.35, 13.5, 12), sandWallMat);
        shaft.position.y = 10.5;
        const balc = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.3, 1.1, 12), clayTrimMat);
        balc.position.y = 14.8;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.15, 14, 10), domeTurqMat);
        dome.scale.set(1.0, 1.25, 1.0);
        dome.position.y = 18.2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.2, 8), spireGoldMat);
        spire.position.y = 21.8;
        min.add(plinth, shaft, balc, dome, spire);
        min.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(min);

        // High: glowing lantern crown & decorative golden ring at minaret gallery
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.14, 8, 18), domeGoldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(tx, 15.5, tz);
        ring.raycast = () => {};
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd260, transparent: true, opacity: 0.30, depthWrite: false, toneMapped: false });
        const glow = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), glowMat);
        glow.position.set(tx, 16.5, tz);
        glow.raycast = () => {};
        tierHighGroup.add(ring, glow);
        lanternHalos.push({ mesh: glow, mat: glowMat, phase: tx * 0.15 + tz * 0.1 });
      }

      // Multi-story Eastern City Houses, Palaces & Bazaar Quarters surrounding ALL 4 sides of the arena!
      const cityHouses = [
        [-38, -26, 11, 14, 12, 0], [38, -24, 12, 16, 13, 1],
        [-40, -6, 12, 18, 14, 1],  [40, -4, 11, 15, 13, 2],
        [-39, 14, 11, 15, 13, 2],  [39, 16, 12, 19, 14, 0],
        [-38, 30, 11, 13, 12, 1],  [38, 30, 11, 14, 12, 1],
        [-16, -54, 14, 16, 11, 0], [0, -56, 18, 21, 13, 1], [16, -54, 14, 15, 11, 2],
        [-16, 54, 14, 15, 11, 2],  [0, 56, 18, 21, 13, 0],  [16, 54, 14, 16, 11, 1],
      ];
      for (let hi = 0; hi < cityHouses.length; hi++) {
        const [hx, hz, hw, hh, hd, dKind] = cityHouses[hi];
        const house = new THREE.Group();
        house.position.set(hx, 0, hz);
        const body = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), hi % 2 === 0 ? sandWallMat : sandWallWarmMat);
        body.position.y = hh * 0.5;
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.5, 0.9, hd + 0.5), clayTrimMat);
        parapet.position.y = hh + 0.45;
        const dMat = dKind === 0 ? domeTurqMat : dKind === 1 ? domeGoldMat : domeCrimsonMat;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(Math.min(hw, hd) * 0.34, 14, 10), dMat);
        dome.scale.set(1, 1.15, 1);
        dome.position.y = hh + Math.min(hw, hd) * 0.25;
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.2, 8), spireGoldMat);
        finial.position.y = hh + Math.min(hw, hd) * 0.68;
        house.add(body, parapet, dome, finial);
        house.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(house);

        // High graphics: arched glowing windows, wooden Mashrabiya balconies, colorful bazaar cloth awnings & side cupolas!
        const hiHouse = new THREE.Group();
        hiHouse.position.set(hx, 0, hz);
        // Crenellated rooftop merlons
        for (const sx of [-0.36, 0, 0.36]) {
          for (const sz of [-0.48, 0.48]) {
            const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.6), sandWallMat);
            merlon.position.set(sx * hw, hh + 1.15, sz * hd);
            hiHouse.add(merlon);
          }
        }
        // Glowing arched windows across 2 floors
        for (const fy of [hh * 0.42, hh * 0.72]) {
          for (const wx of [-0.28, 0, 0.28]) {
            const winF = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, hd + 0.16), winGlowMat);
            winF.position.set(wx * hw, fy, 0);
            const archF = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, hd + 0.16, 10), winGlowMat);
            archF.rotation.x = Math.PI / 2;
            archF.position.set(wx * hw, fy + 1.0, 0);
            const winS = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.16, 2.0, 1.3), winGlowMat);
            winS.position.set(0, fy, wx * hd);
            hiHouse.add(winF, archF, winS);
          }
        }
        // Colorful striped bazaar cloth awning + wooden balcony
        const awning = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.78, 0.25, 2.4), hi % 2 === 0 ? awningRedMat : awningTealMat);
        const faceSign = hx !== 0 ? (hx > 0 ? -1 : 1) : (hz > 0 ? -1 : 1);
        if (Math.abs(hx) > 25) {
          awning.rotation.y = Math.PI / 2;
          awning.rotation.x = 0.28;
          awning.position.set(faceSign * (hw * 0.5 + 1.0), 8.2, 0);
        } else {
          awning.rotation.x = faceSign * 0.28;
          awning.position.set(0, 8.2, faceSign * (hd * 0.5 + 1.0));
        }
        hiHouse.add(awning);
        hiHouse.traverse((m) => (m.raycast = () => {}));
        tierHighGroup.add(hiHouse);
      }

      // High graphics: Oasis Palm Trees along the Eastern City terraces + Hanging warm lantern garlands!
      for (const side of [-1, 1]) {
        for (const pz of [-26, -8, 8, 26]) {
          const pg = new THREE.Group();
          pg.position.set(side * (VOLLEY_HALF_W + 4.8), 0, pz);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 10.2, 8), palmTrunkMat);
          trunk.position.y = 5.1;
          trunk.rotation.z = side * -0.10;
          pg.add(trunk);
          const crown = new THREE.Group();
          crown.position.set(side * 0.5, 10.1, 0);
          for (let fi = 0; fi < 7; fi++) {
            const fa = (fi / 7) * Math.PI * 2;
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 3.6), palmLeafMat);
            leaf.position.set(Math.cos(fa) * 1.65, 0.15, Math.sin(fa) * 1.65);
            leaf.rotation.y = -fa + Math.PI / 2;
            leaf.rotation.x = 0.34;
            crown.add(leaf);
          }
          pg.add(crown);
          pg.traverse((m) => (m.raycast = () => {}));
          tierHighGroup.add(pg);
          palmCanopies.push({ group: crown, phase: pz * 0.2 + side });
        }
        // Hanging warm bazaar lantern posts along the outer wall
        for (const lz of [-20, 0, 20]) {
          const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 10.5, 6), woodMat);
          lPost.position.set(side * (VOLLEY_HALF_W + 1.8), 5.25, lz);
          lPost.raycast = () => {};
          const lBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), winGlowMat);
          lBulb.position.set(side * (VOLLEY_HALF_W + 1.1), 10.2, lz);
          lBulb.raycast = () => {};
          tierHighGroup.add(lPost, lBulb);
        }
      }

      // Warm golden-hour Eastern sunset sky dome (High tier)
      skyShaderMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec3 vPos;
          void main() {
            vec3 d = normalize(vPos);
            float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 horizon = vec3(0.98, 0.68, 0.40);
            vec3 midSky = vec3(0.76, 0.52, 0.60);
            vec3 zenith = vec3(0.18, 0.28, 0.56);
            vec3 col = mix(horizon, midSky, smoothstep(0.46, 0.66, h));
            col = mix(col, zenith, smoothstep(0.66, 0.96, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 24, 16), skyShaderMat);
      skyDome.raycast = () => {};
      tierHighGroup.add(skyDome);

      const moteGeo = new THREE.OctahedronGeometry(0.13, 0);
      for (let mi = 0; mi < 32; mi++) {
        const mx = ((mi * 0.6180339) % 1 - 0.5) * (VOLLEY_HALF_W * 1.85);
        const mz = ((mi * 0.381966 + 0.17) % 1 - 0.5) * (VOLLEY_HALF_L * 1.85);
        const my = 2.0 + (mi % 7) * 1.25;
        const m = new THREE.Mesh(moteGeo, new THREE.MeshBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.68, toneMapped: false }));
        m.position.set(mx, my, mz);
        m.raycast = () => {};
        tierHighGroup.add(m);
        highMoteMeshes.push({ mesh: m, bx: mx, by: my, phase: mi * 0.7 });
      }
      return;
    }

    // ── BALANCED & HIGH GRAPHICS BEACH-DESERT STADIUM SCENERY (outside playable walls!) ──
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfff5e0, transparent: true, opacity: 0.46, depthWrite: false });
    for (const az of [-9.5, 9.5]) {
      const atkLine = new THREE.Mesh(new THREE.PlaneGeometry(VOLLEY_HALF_W * 2 - 2.2, 0.22), lineMat);
      atkLine.rotation.x = -Math.PI / 2;
      atkLine.position.set(0, 0.022, az);
      atkLine.raycast = () => {};
      tierBalancedGroup.add(atkLine);
    }
    for (const sx of [-(VOLLEY_HALF_W - 0.8), VOLLEY_HALF_W - 0.8]) {
      const sideLine = new THREE.Mesh(new THREE.PlaneGeometry(0.24, VOLLEY_HALF_L * 2 - 1.6), lineMat);
      sideLine.rotation.x = -Math.PI / 2;
      sideLine.position.set(sx, 0.022, 0);
      sideLine.raycast = () => {};
      tierBalancedGroup.add(sideLine);
    }

    const adobeMat = new THREE.MeshStandardMaterial({ color: 0xc96e43, roughness: 0.82 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xeb9e65, roughness: 0.65 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4b2a, roughness: 0.85 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffe27a, toneMapped: false });
    for (const [tx, tz] of [
      [-(VOLLEY_HALF_W + 3.2), -(VOLLEY_HALF_L + 3.2)],
      [VOLLEY_HALF_W + 3.2, -(VOLLEY_HALF_L + 3.2)],
      [-(VOLLEY_HALF_W + 3.2), VOLLEY_HALF_L + 3.2],
      [VOLLEY_HALF_W + 3.2, VOLLEY_HALF_L + 3.2],
    ]) {
      const tower = new THREE.Group();
      tower.position.set(tx, 0, tz);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.8, 12.2, 10), adobeMat);
      body.position.y = 6.1;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.4, 1.1, 10), domeMat);
      crown.position.y = 12.6;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), domeMat);
      dome.position.y = 13.1;
      tower.add(body, crown, dome);
      tower.traverse((m) => (m.raycast = () => {}));
      tierBalancedGroup.add(tower);

      const lOrb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), lanternMat);
      lOrb.position.set(tx, 15.6, tz);
      lOrb.raycast = () => {};
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xffd260, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
      const halo = new THREE.Mesh(new THREE.SphereGeometry(1.55, 10, 8), haloMat);
      halo.position.set(tx, 15.6, tz);
      halo.raycast = () => {};
      tierHighGroup.add(lOrb, halo);
      lanternHalos.push({ mesh: halo, mat: haloMat, phase: tx * 0.2 + tz * 0.1 });
    }

    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.9 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2da648, roughness: 0.72, side: THREE.DoubleSide });
    const palmCoords = [
      [-(VOLLEY_HALF_W + 4.4), -26], [-(VOLLEY_HALF_W + 4.8), -8], [-(VOLLEY_HALF_W + 4.2), 12], [-(VOLLEY_HALF_W + 4.6), 28],
      [VOLLEY_HALF_W + 4.4, -26], [VOLLEY_HALF_W + 4.8, -8], [VOLLEY_HALF_W + 4.2, 12], [VOLLEY_HALF_W + 4.6, 28],
      [-11, -(VOLLEY_HALF_L + 4.5)], [11, VOLLEY_HALF_L + 4.5],
    ];
    for (let pi = 0; pi < palmCoords.length; pi++) {
      const [px, pz] = palmCoords[pi];
      const palm = new THREE.Group();
      palm.position.set(px, 0, pz);
      const h = 11.5 + (pi % 3) * 1.8;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, h, 8), palmTrunkMat);
      trunk.position.y = h * 0.5;
      trunk.rotation.z = (px < 0 ? -0.1 : 0.1);
      palm.add(trunk);

      const canopy = new THREE.Group();
      canopy.position.set(px < 0 ? 0.55 : -0.55, h, 0);
      for (let f = 0; f < 7; f++) {
        const ang = (f / 7) * Math.PI * 2 + pi * 0.4;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.82, 4.4, 4), palmLeafMat);
        frond.scale.set(0.45, 1.0, 0.22);
        frond.position.set(Math.cos(ang) * 1.85, -0.35, Math.sin(ang) * 1.85);
        frond.rotation.order = 'YXZ';
        frond.rotation.y = -ang + Math.PI / 2;
        frond.rotation.x = 1.25;
        canopy.add(frond);
      }
      palm.add(canopy);
      palm.traverse((m) => (m.raycast = () => {}));
      tierBalancedGroup.add(palm);
      palmCanopies.push({ group: canopy, phase: pi * 0.9 });
    }

    const umbColors = [0xff4d6a, 0x38b6ff, 0xffc83d, 0x2ee68a];
    for (const side of [-1, 1]) {
      const sx = side * (VOLLEY_HALF_W + 3.8);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 11.2, 8), woodMat);
      post.position.set(side * (VOLLEY_HALF_W + 1.5), 5.6, 0);
      post.raycast = () => {};
      tierBalancedGroup.add(post);

      for (let tier = 0; tier < 3; tier++) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 22), woodMat);
        bench.position.set(sx + side * (1.2 + tier * 1.15), 8.5 + tier * 0.9, 0);
        bench.raycast = () => {};
        tierBalancedGroup.add(bench);
      }

      for (let ui = 0; ui < 4; ui++) {
        const uz = -21 + ui * 14;
        const uMat = new THREE.MeshStandardMaterial({ color: umbColors[(ui + (side > 0 ? 2 : 0)) % 4], roughness: 0.65 });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), woodMat);
        pole.position.set(sx, 10.0, uz);
        const top = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.0, 8), uMat);
        top.position.set(sx, 11.7, uz);
        pole.raycast = () => {};
        top.raycast = () => {};
        tierBalancedGroup.add(pole, top);
      }
    }

    skyShaderMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vPos;
        void main() {
          vec3 d = normalize(vPos);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 horizon = vec3(0.99, 0.72, 0.44);
          vec3 midSky = vec3(0.42, 0.75, 0.94);
          vec3 zenith = vec3(0.14, 0.42, 0.78);
          vec3 col = mix(horizon, midSky, smoothstep(0.46, 0.68, h));
          col = mix(col, zenith, smoothstep(0.68, 0.95, h));
          vec3 sunDir = normalize(vec3(0.45, 0.26, -0.85));
          float sunDot = max(dot(d, sunDir), 0.0);
          col += vec3(1.0, 0.88, 0.55) * pow(sunDot, 22.0) * 0.55;
          col += vec3(1.0, 0.97, 0.85) * smoothstep(0.994, 0.9985, sunDot) * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 24, 16), skyShaderMat);
    skyDome.raycast = () => {};
    tierHighGroup.add(skyDome);

    const flagColors = [0x008cff, 0xff2442, 0xffd23f, 0xffffff];
    const flagGeo = new THREE.ConeGeometry(0.55, 1.15, 3);
    for (let fi = 0; fi < 16; fi++) {
      const fz = -VOLLEY_HALF_L + 3 + (fi / 15) * (VOLLEY_HALF_L * 2 - 6);
      for (const side of [-1, 1]) {
        const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color: flagColors[(fi + (side > 0 ? 1 : 0)) % 4], side: THREE.DoubleSide }));
        flag.position.set(side * (VOLLEY_HALF_W + 0.2), 8.2 - Math.sin((fi % 4) * 0.8) * 0.35, fz);
        flag.rotation.z = Math.PI;
        flag.raycast = () => {};
        tierHighGroup.add(flag);
      }
    }

    const moteGeo = new THREE.OctahedronGeometry(0.14, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: 0xffe69c, transparent: true, opacity: 0.65, toneMapped: false });
    for (let mi = 0; mi < 32; mi++) {
      const mx = ((mi * 0.6180339) % 1 - 0.5) * (VOLLEY_HALF_W * 1.85);
      const mz = ((mi * 0.381966 + 0.17) % 1 - 0.5) * (VOLLEY_HALF_L * 1.85);
      const my = 2.4 + (mi % 7) * 1.25;
      const m = new THREE.Mesh(moteGeo, moteMat);
      m.position.set(mx, my, mz);
      m.raycast = () => {};
      tierHighGroup.add(m);
      highMoteMeshes.push({ mesh: m, bx: mx, by: my, phase: mi * 0.7 });
    }
  }

  // Festive party-popper confetti burst right where the scoring volleyball landed!
  function spawnGoalConfetti(x, z) {
    const g = new THREE.Group();
    const colors = [0xff4d6a, 0x38b6ff, 0xffe047, 0x4dff8a, 0xd946ef, 0xff9f1c, 0xffffff];
    const pieces = [];
    const geo = new THREE.PlaneGeometry(0.24, 0.13);
    for (let i = 0; i < 34; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x + (Math.random() - 0.5) * 0.6, 0.45, z + (Math.random() - 0.5) * 0.6);
      m.raycast = () => {};
      g.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 5.2;
      pieces.push({
        mesh: m,
        mat,
        vx: Math.cos(ang) * spd,
        vy: 5.5 + Math.random() * 6.5,
        vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 14,
        ry: (Math.random() - 0.5) * 14,
      });
    }
    root.add(g);
    confettiBursts.push({ group: g, pieces, age: 0, dur: 1.85 });
  }

  function resetBallToCenter() {
    ball.state = 'idle';
    ball.pos.set(0, 0.72, 0);
    ball.startX = 0;
    ball.startZ = 0;
    ball.landX = 0;
    ball.landZ = 0;
    ball.targetTeam = null;
    ball.lastHitterTeam = null;
    ball.lastHitterName = '';
    ball.flightElapsed = 0;
    ball.flightDur = VOLLEY_BASE_FLIGHT;
    ball.rallyCount = 0;
    ballMesh.position.copy(ball.pos);
    ballShadow.position.set(0, 0.03, 0);
    serveHalo.visible = true;
    landGroup.visible = false;
  }

  function launchBallToEnemyHalf(hitterTeam, hitterName = '') {
    const enemyTeam = hitterTeam === 'blue' ? 'red' : 'blue';
    const spot = pickRandomLandingSpot(enemyTeam);
    ball.startX = ball.pos.x;
    ball.startZ = ball.pos.z;
    ball.landX = spot.x;
    ball.landZ = spot.z;
    ball.targetTeam = enemyTeam;
    ball.lastHitterTeam = hitterTeam;
    ball.lastHitterName = hitterName || (hitterTeam === 'blue' ? 'Синяя команда' : 'Красная команда');
    ball.flightElapsed = 0;
    if (ball.rallyCount > 0) {
      // Every return reduces flight time by 5%!
      ball.flightDur = Math.max(1.2, ball.flightDur * VOLLEY_SPEEDUP_FACTOR);
    } else {
      ball.flightDur = VOLLEY_BASE_FLIGHT;
    }
    ball.rallyCount++;
    ball.peakH = Math.max(11.5, 16.5 - ball.rallyCount * 0.35);
    ball.state = 'flying';
    serveHalo.visible = false;
    setLandColorForTeam(enemyTeam);
    landGroup.position.set(ball.landX, 0, ball.landZ);
    landProgressDisc.scale.setScalar(0.01);
    landGroup.visible = true;
    o.sound?.('gumBounce', ball.pos, 0.95);
    o.fx?.sparks?.(ball.pos.clone(), null, 'heal', 14, 4.5);
  }

  function resetMatchState() {
    blueScore = 0;
    redScore = 0;
    matchTimer = VOLLEY_DURATION;
    roundPause = 0;
    winnerTeam = null;
    lastScorerTeam = null;
    lastScorerName = '';
    resetBallToCenter();
    let restored = false;
    for (const b of bushBoxes) {
      if (b.cut) { setBushCut(b, false, true); restored = true; }
      else b.hp = BUSH_MAX_HP;
    }
    if (restored) rebuildBushBoundary();
    for (const pk of medkitPickups) {
      pk.cd = 0;
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.78;
    }
    for (const cb of confettiBursts) root.remove(cb.group);
    confettiBursts.length = 0;
    updateHud();
  }

  function updateHud() {
    if (typeof document === 'undefined') return;
    const bEl = document.querySelector('#volleyBlueScore');
    const rEl = document.querySelector('#volleyRedScore');
    const tEl = document.querySelector('#volleyTimer');
    const sEl = document.querySelector('#volleyStatus');
    if (bEl) bEl.textContent = String(blueScore);
    if (rEl) rEl.textContent = String(redScore);
    if (tEl) {
      const sec = Math.max(0, Math.ceil(matchTimer));
      tEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    }
    if (sEl) {
      if (ball.state === 'idle') sEl.textContent = 'ПОДАЧА · КОСНИТЕСЬ МЯЧА В ЦЕНТРЕ!';
      else if (ball.state === 'flying') {
        const rem = Math.max(0, ball.flightDur - ball.flightElapsed).toFixed(1);
        sEl.textContent = ball.targetTeam === o.myTeam()
          ? `ЗАЩИТА · ВСТАНЬТЕ В КРУГ 7 М (${rem} С)`
          : `АТАКА · МЯЧ НА ПОЛОВИНЕ ВРАГА (${rem} С)`;
      } else {
        sEl.textContent = 'НОВЫЙ РАУНД…';
      }
    }
    const gBan = document.querySelector('#volleyGoalBanner');
    if (gBan) {
      if (ball.state === 'paused' && lastScorerTeam) {
        gBan.style.display = 'block';
        const gs = document.querySelector('#volleyGoalScorer');
        if (gs) {
          gs.className = lastScorerTeam;
          gs.textContent = lastScorerName || (lastScorerTeam === 'blue' ? 'Синяя команда' : 'Красная команда');
        }
      } else {
        gBan.style.display = 'none';
      }
    }
  }

  function getParticipants() {
    const list = [];
    if (o.playerAlive?.()) {
      const uid = o.localUid?.() || 'local';
      list.push({
        uid,
        name: o.nameOfUid?.(uid) || 'Игрок',
        team: o.myTeam(),
        x: o.camera.position.x,
        z: o.camera.position.z,
      });
    }
    for (const b of o.bots || []) {
      if (b?.alive) {
        const uid = `bot_${b.index ?? b.id ?? 0}`;
        list.push({
          uid,
          name: o.nameOfUid?.(uid) || 'Бот',
          team: b.team || 'red',
          x: b.g.position.x,
          z: b.g.position.z,
        });
      }
    }
    for (const r of o.remotes?.() || []) {
      if (r?.alive && r.g) {
        const uid = r.id || '';
        list.push({
          uid,
          name: o.nameOfUid?.(uid) || r.name || 'Игрок',
          team: r.team || 'red',
          x: r.g.position.x,
          z: r.g.position.z,
        });
      }
    }
    return list;
  }

  function tryBotPickupMedkit(b) {
    if (!active || !b?.alive) return false;
    const maxHp = b.maxHealth || 300;
    if (b.health >= maxHp - 1) return false;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      if (Math.hypot(b.g.position.x - pk.x, b.g.position.z - pk.z) <= 2.1) {
        pk.cd = VOLLEY_MEDKIT_RESPAWN;
        pk.icon.visible = false;
        pk.padRing.material.opacity = 0.22;
        b.health = maxHp;
        if (b.fg) { b.fg.scale.x = 1; b.fg.position.x = 0; }
        o.fx?.sparks?.(new THREE.Vector3(pk.x, 0.9, pk.z), null, 'heal', 12, 3.6);
        return true;
      }
    }
    return false;
  }

  function nearestReadyMedkit(pos, maxDist = 28) {
    if (!active || !pos) return null;
    let best = null, bestD2 = maxDist * maxDist;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      const dx = pk.x - pos.x, dz = pk.z - pos.z, d2 = dx * dx + dz * dz;
      if (d2 < bestD2) { bestD2 = d2; best = { x: pk.x, z: pk.z }; }
    }
    return best;
  }

  function setGraphics(tier = 'balanced') {
    graphicsTier = tier;
    tierBalancedGroup.visible = tier === 'balanced' || tier === 'high';
    tierHighGroup.visible = tier === 'high';
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (bushSheafMesh) bushSheafMesh.visible = tier !== 'ultra';
    for (const b of bushBoxes) {
      if (b.core) b.core.visible = tier === 'ultra' && !b.cut;
    }
    const windAmp = tier === 'high' ? 0.10 : tier === 'balanced' ? 0.07 : 0.04;
    if (bushMoundMat?.uniforms?.uWindAmp) bushMoundMat.uniforms.uWindAmp.value = windAmp;
    if (stalkFieldMat?.uniforms?.uWindAmp) stalkFieldMat.uniforms.uWindAmp.value = windAmp;
    if (bushEdgeStalkMat?.uniforms?.uWindAmp) bushEdgeStalkMat.uniforms.uWindAmp.value = windAmp;
  }

  function update(dt) {
    if (!active) return;
    ageClock += dt;
    const camP = o.camera?.position;
    const inBushNow = camP ? isInBush(camP) : false;

    // 1. Standard bush animations & inside-bush green visibility fog rig (100% identical to Hot Zone / Destraball!)
    if (bushMoundMat?.uniforms?.uTime && bushMoundMesh?.visible) bushMoundMat.uniforms.uTime.value = ageClock;
    if (stalkFieldMat?.uniforms?.uTime && bushSheafMesh?.visible) stalkFieldMat.uniforms.uTime.value = ageClock;
    cameraBushRig.visible = inBushNow;
    if (bushBoundaryMesh) bushBoundaryMesh.visible = inBushNow;
    if (bushWallMat?.uniforms?.uTime) bushWallMat.uniforms.uTime.value = ageClock;
    if (bushEdgeStalksMesh) bushEdgeStalksMesh.visible = inBushNow;
    if (bushEdgeStalkMat?.uniforms?.uTime) bushEdgeStalkMat.uniforms.uTime.value = ageClock;
    if (bushPerimeterMesh) bushPerimeterMesh.visible = inBushNow;
    if (camP) {
      if (bushMoundMat?.uniforms?.uCamPos) {
        bushMoundMat.uniforms.uCamPos.value.copy(camP);
        bushMoundMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
      }
      if (stalkFieldMat?.uniforms?.uCamPos) {
        stalkFieldMat.uniforms.uCamPos.value.copy(camP);
        stalkFieldMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
      }
      if (inBushNow) {
        cameraBushRig.position.copy(camP);
        for (const layer of cameraBushLayers) layer.mat.opacity = layer.base;
        if (graphicsTier === 'ultra') {
          const clearR2 = (BUSH_VISIBLE_DIST + 0.1) ** 2;
          for (const b of bushBoxes) {
            if (b.cut || !b.core) continue;
            const d2 = (b.cx - camP.x) ** 2 + (b.cz - camP.z) ** 2;
            b.core.visible = d2 > clearR2;
          }
        }
      } else if (graphicsTier === 'ultra') {
        for (const b of bushBoxes) if (b.core) b.core.visible = !b.cut;
      }
    }

    // 2. High-tier desert stadium showcase animations (swaying palms, sunset sky, pulsing lanterns, golden sand motes!)
    if (graphicsTier === 'high') {
      if (skyShaderMat) skyShaderMat.uniforms.uTime.value = ageClock;
      for (const pc of palmCanopies) {
        pc.group.rotation.z = Math.sin(ageClock * 1.35 + pc.phase) * 0.07;
        pc.group.rotation.x = Math.cos(ageClock * 1.05 + pc.phase) * 0.05;
      }
      for (const lh of lanternHalos) {
        lh.mat.opacity = 0.18 + 0.09 * Math.sin(ageClock * 2.6 + lh.phase);
      }
      for (const m of highMoteMeshes) {
        m.mesh.position.y = m.by + Math.sin(ageClock * 1.2 + m.phase) * 0.55;
        m.mesh.position.x = m.bx + Math.cos(ageClock * 0.85 + m.phase) * 0.45;
      }
    }

    // Update 4 corner medkits (local player & bot pickup!)
    for (const pk of medkitPickups) {
      if (pk.cd > 0) {
        pk.cd = Math.max(0, pk.cd - dt);
        if (pk.cd <= 0) {
          pk.icon.visible = true;
          pk.padRing.material.opacity = 0.78;
        }
      } else {
        pk.icon.rotation.y = ageClock * 1.9;
        pk.icon.position.y = 0.78 + Math.sin(ageClock * 3.0) * 0.09;
        if (o.playerAlive?.() && o.needsHeal?.() && camP && Math.hypot(camP.x - pk.x, camP.z - pk.z) <= 2.2) {
          pk.cd = VOLLEY_MEDKIT_RESPAWN;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          if (o.onPickMedkit) o.onPickMedkit({ p: new THREE.Vector3(pk.x, 0.8, pk.z) });
          else o.healLocal?.();
        }
      }
    }

    // Animate goal confetti party-poppers!
    for (let i = confettiBursts.length - 1; i >= 0; i--) {
      const cb = confettiBursts[i];
      cb.age += dt;
      const u = Math.min(1, cb.age / cb.dur);
      for (const p of cb.pieces) {
        p.vy -= 12.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.06, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rx * dt;
        p.mesh.rotation.y += p.ry * dt;
        p.mat.opacity = 0.96 * (1 - u * u);
      }
      if (u >= 1) {
        root.remove(cb.group);
        confettiBursts.splice(i, 1);
      }
    }

    if (winnerTeam) return;

    // Animate Toxic Gas Clouds & apply 50 DPS to any player or bot inside poison gas (Map 3)!
    if (gasBoxes.length) {
      for (const gp of gasPuffs) {
        gp.mesh.position.set(
          gp.bx + Math.sin(ageClock * 1.1 + gp.phase) * 0.26,
          gp.by + Math.sin(ageClock * 1.5 + gp.phase) * 0.14,
          gp.bz + Math.cos(ageClock * 1.0 + gp.phase) * 0.26,
        );
        if (gp.baseSc) {
          const breathe = 1 + 0.12 * Math.sin(ageClock * 1.7 + gp.phase);
          gp.mesh.scale.set(gp.baseSc * breathe, gp.baseSc * 0.85 * breathe, 1);
        } else {
          gp.mesh.rotation.y += dt * 0.45;
        }
      }
      if (graphicsTier === 'high') {
        for (const gb of gasBubbles) {
          gb.y += dt * gb.speed;
          if (gb.y > 2.65) gb.y = 0.25;
          gb.mesh.position.set(gb.bx + Math.sin(ageClock * 1.8 + gb.phase) * 0.22, gb.y, gb.bz + Math.cos(ageClock * 1.6 + gb.phase) * 0.22);
          const s = 0.72 + 0.35 * Math.sin(ageClock * 2.4 + gb.phase);
          gb.mesh.scale.set(s, s, 1);
        }
      }
      if (ball.state !== 'paused') {
        if (o.playerAlive?.() && camP && isInPoisonGas(camP)) {
          o.onLocalGasDamage?.(VOLLEY_GAS_DPS * dt);
        }
        if (!o.isGuest?.()) {
          for (const b of o.bots || []) {
            if (b?.alive && isInPoisonGas(b.g.position)) {
              o.onBotGasDamage?.(b, VOLLEY_GAS_DPS * dt);
            }
          }
        }
      }
    }

    matchTimer = Math.max(0, matchTimer - dt);
    if (matchTimer <= 0 && !o.isGuest?.()) {
      const myT = o.myTeam();
      if (blueScore === redScore) o.onMatchEnd?.(false, 'draw', 'Время вышло — ничья в Волей-бое!');
      else {
        const winT = blueScore > redScore ? 'blue' : 'red';
        winnerTeam = winT;
        o.onMatchEnd?.(winT === myT, 'volleyTime', `Счёт ${blueScore} : ${redScore}`);
      }
      updateHud();
      return;
    }

    if (ball.state === 'paused') {
      roundPause -= dt;
      if (roundPause <= 0) {
        lastScorerTeam = null;
        lastScorerName = '';
        resetBallToCenter();
        o.onRoundReset?.();
      }
      updateHud();
      return;
    }

    const participants = getParticipants();

    if (ball.state === 'idle') {
      serveHalo.rotation.z += dt * 2.2;
      ballMesh.position.set(0, 0.72 + Math.sin(performance.now() * 0.006) * 0.14, 0);
      ballMesh.rotation.y += dt * 1.4;
      if (!o.isGuest?.()) {
        for (const p of participants) {
          if (Math.hypot(p.x - ball.pos.x, p.z - ball.pos.z) <= VOLLEY_SERVE_RADIUS) {
            launchBallToEnemyHalf(p.team, p.name);
            o.notify?.(p.team === o.myTeam() ? '🏐 ПОДАЧА НА СТОРОНУ ВРАГА!' : '🏐 ВРАГ ПОДАЛ МЯЧ — ВСТАНЬТЕ В КРУГ 7 М!');
            break;
          }
        }
      }
    } else if (ball.state === 'flying') {
      ball.flightElapsed += dt;
      const u = Math.min(1, ball.flightElapsed / Math.max(0.1, ball.flightDur));
      const bx = THREE.MathUtils.lerp(ball.startX, ball.landX, u);
      const bz = THREE.MathUtils.lerp(ball.startZ, ball.landZ, u);
      const by = 0.72 + 4 * ball.peakH * u * (1 - u);
      ball.pos.set(bx, by, bz);
      ballMesh.position.copy(ball.pos);
      ballMesh.rotation.x += dt * 7.5;
      ballMesh.rotation.z += dt * 4.2;
      ballShadow.position.set(bx, 0.03, bz);
      const sScale = Math.max(0.35, 1.15 - (by / ball.peakH) * 0.7);
      ballShadow.scale.setScalar(sScale);
      landProgressDisc.scale.setScalar(Math.max(0.02, u));
      landOuterRing.rotation.z += dt * 1.5;

      if (u >= 1 && !o.isGuest?.()) {
        // Check if ANY defender on targetTeam is standing inside the 7.0 m radius!
        let defender = null;
        let bestDist = Infinity;
        for (const p of participants) {
          if (p.team !== ball.targetTeam) continue;
          const d = Math.hypot(p.x - ball.landX, p.z - ball.landZ);
          if (d <= VOLLEY_CATCH_RADIUS && d < bestDist) {
            bestDist = d;
            defender = p;
          }
        }
        if (defender) {
          // Clean return volley!
          ball.pos.set(ball.landX, 0.72, ball.landZ);
          launchBallToEnemyHalf(ball.targetTeam, defender.name);
        } else {
          // Point scored by attacking team!
          const scorer = ball.targetTeam === 'blue' ? 'red' : 'blue';
          if (scorer === 'blue') blueScore++;
          else redScore++;
          lastScorerTeam = scorer;
          lastScorerName = (ball.lastHitterTeam === scorer && ball.lastHitterName)
            ? ball.lastHitterName
            : (scorer === 'blue' ? 'Синяя команда' : 'Красная команда');
          o.sound?.('boom', ball.pos, 0.75);
          spawnGoalConfetti(ball.landX, ball.landZ);
          o.fx?.flash?.(new THREE.Vector3(ball.landX, 1.0, ball.landZ), scorer === 'blue' ? 0x008cff : 0xff2442, 3.0, 0.45);
          o.notify?.(`🏐 ИГРОК ${lastScorerName.toUpperCase()} ПОЛУЧАЕТ ОЧКО! (${blueScore}:${redScore})`);
          landGroup.visible = false;
          if (blueScore >= VOLLEY_WIN_SCORE || redScore >= VOLLEY_WIN_SCORE) {
            winnerTeam = scorer;
            o.onMatchEnd?.(scorer === o.myTeam(), 'volley3', `Победа в Волей-бое (${blueScore} : ${redScore})!`);
          } else {
            ball.state = 'paused';
            roundPause = 2.2;
          }
        }
      }
    }
    updateHud();
  }

  // Bot AI helper: tells bots where to stand to catch/serve the volleyball while continuing to shoot enemies!
  function getBotObjective(botTeam) {
    if (!active || ball.state === 'paused') return null;
    if (ball.state === 'idle') {
      return { x: 0, z: 0, urgent: true, radius: 1.5 };
    }
    if (ball.state === 'flying') {
      if (ball.targetTeam === botTeam) {
        // Defend our 7 m landing zone!
        return { x: ball.landX, z: ball.landZ, urgent: true, radius: VOLLEY_CATCH_RADIUS - 1.4 };
      }
      // Pressure the enemy landing zone!
      return { x: ball.landX, z: ball.landZ, urgent: false, radius: VOLLEY_CATCH_RADIUS + 2.5 };
    }
    return null;
  }

  function getGasAvoidColliders() {
    if (!active || !gasBoxes.length) return [];
    const halfT = VOLLEY_TILE * 0.5;
    return gasBoxes.map((gb) => ({ x: gb.x, z: gb.z, hw: halfT + 0.15, hd: halfT + 0.15, y0: 0, y1: 3.0 }));
  }

  function getBallTimeLeft() {
    if (!active || ball.state !== 'flying') return 0;
    return Math.max(0, ball.flightDur - ball.flightElapsed);
  }

  function isInPoisonGas(pos) {
    if (!active || !pos || !gasBoxes.length) return false;
    if (pos.y !== undefined && pos.y > 3.2) return false;
    for (const gb of gasBoxes) {
      if (pos.x >= gb.minX && pos.x <= gb.maxX && pos.z >= gb.minZ && pos.z <= gb.maxZ) return true;
    }
    return false;
  }

  function isInBush(pos) {
    if (!active || !pos) return false;
    if (pos.y !== undefined && pos.y > 2.45) return false;
    for (const b of bushBoxes) {
      if (!b.cut && pos.x >= b.minX - 0.15 && pos.x <= b.maxX + 0.15 && pos.z >= b.minZ - 0.15 && pos.z <= b.maxZ + 0.15) return true;
    }
    return false;
  }

  function obscureBush(a, b) {
    if (!active || !a || !b) return false;
    if (a.distanceToSquared(b) < BUSH_VISIBLE_DIST * BUSH_VISIBLE_DIST) return false;
    for (const box of bushBoxes) {
      if (box.cut) continue;
      if (segIntersectsBox3D(a, b, box.minX, box.maxX, 0, 2.35, box.minZ, box.maxZ) !== null) return true;
    }
    return false;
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
      const dx = center.x - cx;
      const dz = center.z - cz;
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

  function getNetState() {
    return {
      b: blueScore,
      r: redScore,
      t: Number(matchTimer.toFixed(2)),
      st: ball.state,
      sx: Number(ball.startX.toFixed(2)),
      sz: Number(ball.startZ.toFixed(2)),
      lx: Number(ball.landX.toFixed(2)),
      lz: Number(ball.landZ.toFixed(2)),
      el: Number(ball.flightElapsed.toFixed(3)),
      dur: Number(ball.flightDur.toFixed(3)),
      pk: Number(ball.peakH.toFixed(2)),
      tt: ball.targetTeam,
      rc: ball.rallyCount,
      rp: Number(roundPause.toFixed(2)),
      ls: lastScorerTeam,
      ln: lastScorerName,
      w: winnerTeam,
      cb: bushBoxes.filter((b) => b.cut).map((b) => b.id),
      mk: medkitPickups.map((p) => Number(p.cd.toFixed(1))),
    };
  }

  function applyNetState(st) {
    if (!st || !active) return;
    const prevState = ball.state;
    const prevScore = blueScore + redScore;
    const prevRally = ball.rallyCount;
    blueScore = Number(st.b) || 0;
    redScore = Number(st.r) || 0;
    if (Number.isFinite(st.t)) matchTimer = st.t;
    ball.state = st.st || 'idle';
    if (Number.isFinite(st.sx)) ball.startX = st.sx;
    if (Number.isFinite(st.sz)) ball.startZ = st.sz;
    if (Number.isFinite(st.lx)) ball.landX = st.lx;
    if (Number.isFinite(st.lz)) ball.landZ = st.lz;
    if (Number.isFinite(st.el)) ball.flightElapsed = st.el;
    if (Number.isFinite(st.dur)) ball.flightDur = st.dur;
    if (Number.isFinite(st.pk)) ball.peakH = st.pk;
    ball.targetTeam = st.tt || null;
    ball.rallyCount = Number(st.rc) || 0;
    if (Number.isFinite(st.rp)) roundPause = st.rp;
    lastScorerTeam = st.ls || null;
    lastScorerName = st.ln || '';

    if (ball.state === 'flying') {
      serveHalo.visible = false;
      if (ball.targetTeam) setLandColorForTeam(ball.targetTeam);
      landGroup.position.set(ball.landX, 0, ball.landZ);
      landGroup.visible = true;
      if (ball.rallyCount > prevRally) {
        o.sound?.('gumBounce', ball.pos, 0.95);
      }
    } else if (ball.state === 'idle') {
      landGroup.visible = false;
      serveHalo.visible = true;
      if (prevState === 'paused') {
        resetBallToCenter();
        o.onRoundReset?.();
      }
    } else {
      landGroup.visible = false;
      serveHalo.visible = false;
    }

    if (blueScore + redScore > prevScore) {
      o.sound?.('boom', new THREE.Vector3(ball.landX, 0.8, ball.landZ), 0.75);
      spawnGoalConfetti(ball.landX, ball.landZ);
      const scName = lastScorerName || (lastScorerTeam === 'blue' ? 'Синяя команда' : 'Красная команда');
      o.notify?.(`🏐 ИГРОК ${scName.toUpperCase()} ПОЛУЧАЕТ ОЧКО! (${blueScore}:${redScore})`);
    }

    if (Array.isArray(st.cb)) {
      const cutSet = new Set(st.cb);
      let changed = false;
      for (const b of bushBoxes) {
        if (cutSet.has(b.id) && !b.cut) {
          setBushCut(b, true, true);
          changed = true;
        }
      }
      if (changed) rebuildBushBoundary();
    }

    if (Array.isArray(st.mk)) {
      for (let i = 0; i < medkitPickups.length && i < st.mk.length; i++) {
        const cd = Number(st.mk[i]) || 0;
        medkitPickups[i].cd = cd;
        medkitPickups[i].icon.visible = cd <= 0;
        medkitPickups[i].padRing.material.opacity = cd <= 0 ? 0.78 : 0.22;
      }
    }

    if (st.w && !winnerTeam) {
      winnerTeam = st.w;
      o.onMatchEnd?.(winnerTeam === o.myTeam(), 'volley3', `Победа в Волей-бое (${blueScore} : ${redScore})!`);
    }
    updateHud();
  }

  function activate(tier = 'balanced', mapId = 'map1') {
    buildArenaForMap(mapId);
    setGraphics(tier);
    active = true;
    root.visible = true;
    resetMatchState();
    return { solids: arenaSolids, colliders: arenaColliders };
  }

  function deactivate() {
    active = false;
    root.visible = false;
    landGroup.visible = false;
    cameraBushRig.visible = false;
    if (typeof document !== 'undefined') {
      const gBan = document.querySelector('#volleyGoalBanner');
      if (gBan) gBan.style.display = 'none';
    }
  }

  function getMapFeatures() {
    const bushes = [];
    for (const b of bushBoxes) {
      if (!b.cut) bushes.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ });
    }
    const mapCfg = VOLLEY_MAPS[currentMapId] || VOLLEY_MAPS.map1;
    return {
      halfW: VOLLEY_HALF_W,
      halfL: VOLLEY_HALF_L,
      mapId: currentMapId,
      theme: mapCfg.theme || 'beach',
      walls: arenaColliders.filter((c) => c.hw < 10 && c.hd < 10),
      bushes,
      gasZones: gasBoxes.map((g) => ({ x0: g.minX, x1: g.maxX, z0: g.minZ, z1: g.maxZ })),
      pickups: medkitPickups.map((pk) => ({ x: pk.x, z: pk.z, ready: pk.cd <= 0 })),
      ball: { x: ball.pos.x, z: ball.pos.z, state: ball.state, landX: ball.landX, landZ: ball.landZ, targetTeam: ball.targetTeam },
    };
  }

  return {
    activate,
    deactivate,
    setGraphics,
    resetMatchState,
    update,
    getBotObjective,
    tryBotPickupMedkit,
    nearestReadyMedkit,
    isInBush,
    isInPoisonGas,
    getGasAvoidColliders,
    getBallTimeLeft,
    obscureBush,
    damageBushesInRadius,
    damageBushesAlongSegment,
    receiveBushDamage,
    getMapFeatures,
    getNetState,
    applyNetState,
    getScore: () => ({
      blue: blueScore,
      red: redScore,
      timer: matchTimer,
      ballState: ball.state,
      flightDur: ball.flightDur,
      rallyCount: ball.rallyCount,
      targetTeam: ball.targetTeam,
      landX: ball.landX,
      landZ: ball.landZ,
      medkitCount: medkitPickups.length,
      confettiCount: confettiBursts.length,
      lastScorerTeam,
      lastScorerName,
      landOuterBlending: landOuterMat.blending,
      cameraBushRigVisible: cameraBushRig.visible,
      balancedVisible: tierBalancedGroup.visible,
      highVisible: tierHighGroup.visible,
    }),
  };
}
