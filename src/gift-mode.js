// Gift Steal ("Кража подарков") mode & 3D Winter Ice Arena (21x33 180°-symmetric, matching reference!).
// Rules:
// - Blue Gift sits on Blue base (-Z); Red Gift sits on Red base (+Z).
// - Blue team can ONLY steal/carry/throw the RED gift; Red team can ONLY steal/carry/throw the BLUE gift!
// - While carrying an enemy gift: cannot shoot or use weapons/Q/E abilities!
//   * LMB throws the gift in a parabolic arc up to 3.0 m!
//   * X (Ultimate, spending ult charge) throws the gift in a parabolic arc up to 9.0 m!
// - Deliver the enemy gift to your own base zone to score +1 point (new gift respawns on enemy base only after delivery!).
// - Match runs to 3 points OR 6 minutes (360 s).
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

export const GIFT_TILE = 2.5;
export const GIFT_COLS = 21;
export const GIFT_ROWS = 33;
export const GIFT_HALF_W = (GIFT_COLS * GIFT_TILE) / 2; // 26.25 m
export const GIFT_HALF_L = (GIFT_ROWS * GIFT_TILE) / 2; // 41.25 m
export const GIFT_CEIL_Y = 22.0;
export const GIFT_MAX_FOOT_Y = 19.5;
export const GIFT_DURATION = 360;      // 6 minutes
export const GIFT_WIN_SCORE = 3;       // First to 3 gifts wins!
export const GIFT_THROW_DIST = 4.5;    // Normal LMB throw distance (+50%: 3 m -> 4.5 m)
export const GIFT_ULT_THROW_DIST = 18.0;// Ultimate X throw distance (+50%: 12 m -> 18 m)
export const GIFT_CARRY_SPEED_MUL = 0.60; // Movement speed is 0.6x normal while carrying a gift!
export const GIFT_PICKUP_R = 2.35;
export const GIFT_BASE_Z = 35.0;       // Blue base = -35, Red base = +35
export const GIFT_SCORE_R = 6.5;       // Own base delivery zone radius
const GIFT_MEDKIT_RESPAWN = 25.0;
const GIFT_DROP_RETURN_SEC = 14.0;     // Untouched dropped gift returns to home base after 14 s

// Exact 21x33 180°-symmetric winter ice arena matching reference image 2!
// Legend: W = icy cyan block, F = glowing ice fence, T = pine tree, B = frosty periwinkle bush, . = dark winter ice
const GIFT_UPPER_ROWS = [
  'WWWW...........BBBBWW', //  0 (Red spawn open at cols 8..12; corner ice blocks & frosty bushes)
  'WW.............BBBBWW', //  1
  'WW.............BBBBWW', //  2
  'T...................T', //  3 (Corner pine trees)
  '.....T...............', //  4
  '.....TW..............', //  5 (Upper-left stepped ice cover + pine trees)
  '....WWWW......WW.....', //  6
  '..........BBBBWWFFF..', //  7 (Upper-right frosty bush + ice wall + glowing ice fence)
  '..........BBBBWW.....', //  8
  '..............WW.....', //  9
  '...WWW...............', // 10 (Mid-left ice L-wall + frosty bush)
  '....WWBBBB........BB.', // 11 (Right flank vertical frosty bush strip)
  '....WWBBBBWW......BB.', // 12
  '..WWWWBBBBWW.T....BB.', // 13
  '.............TTWWWB..', // 14 (Center-right pine trees + ice wall)
  '................T.BB.', // 15
  '..................BB.', // 16 (Center row — open lanes!)
];

export const GIFT_GRID = [
  ...GIFT_UPPER_ROWS,
  ...GIFT_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const giftTileToWorld = (col, row) => ({
  x: (col - 10) * GIFT_TILE,
  z: (16 - row) * GIFT_TILE,
});

function createIceFloorTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#25375c', '#2c416b'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = cols[(x + y) % 2];
      g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(125, 211, 252, 0.12)';
      g.lineWidth = 3;
      g.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(GIFT_COLS / 2, GIFT_ROWS / 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGiftBoxMesh(team) {
  const g = new THREE.Group();
  const isBlue = team === 'blue';
  const boxMat = new THREE.MeshStandardMaterial({
    color: isBlue ? 0x1d8cf8 : 0xe62e4d,
    emissive: isBlue ? 0x0a3c78 : 0x6b0f22,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const ribbonMat = new THREE.MeshBasicMaterial({ color: isBlue ? 0x7dd3fc : 0xfde047, toneMapped: false });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.92), boxMat);
  body.position.y = 0.45;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.18, 1.00), boxMat);
  lid.position.y = 0.92;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.98, 0.16), ribbonMat);
  r1.position.y = 0.50;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.98, 1.03), ribbonMat);
  r2.position.y = 0.50;
  // Festive bow loops on top
  for (const s of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 6, 14), ribbonMat);
    bow.position.set(s * 0.17, 1.12, 0);
    bow.rotation.z = s * 0.45;
    g.add(bow);
  }
  g.add(body, lid, r1, r2);
  g.traverse((m) => { m.raycast = () => {}; });
  return g;
}

// Destraball-style overhead beacon badge above each Gift (always visible across the map!)
function createGiftBeaconTexture(ringColor, boxColor, ribbonColor, arrowColor) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 128, 160);

  const rad = g.createRadialGradient(64, 54, 16, 64, 54, 52);
  rad.addColorStop(0, ringColor);
  rad.addColorStop(0.58, ringColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.55;
  g.fillStyle = rad;
  g.beginPath();
  g.arc(64, 54, 52, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  g.fillStyle = '#08101c';
  g.beginPath();
  g.arc(64, 54, 41, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = ringColor;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(64, 54, 37, 0, Math.PI * 2);
  g.stroke();

  // Crisp wrapped gift icon inside the badge
  g.fillStyle = boxColor;
  g.fillRect(42, 42, 44, 34);
  g.fillRect(39, 36, 50, 10);
  g.fillStyle = ribbonColor;
  g.fillRect(60, 36, 8, 40);
  g.fillRect(42, 54, 44, 7);
  // Bow loops
  g.strokeStyle = ribbonColor;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(56, 31, 6, 0, Math.PI * 2);
  g.arc(72, 31, 6, 0, Math.PI * 2);
  g.stroke();

  // Bold downward pointer chevron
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

// First-person 2-handed gift carry viewmodel (held in BOTH hands instead of weapon!)
function buildGiftCarryViewmodel(team) {
  const g = new THREE.Group();
  const gift = buildGiftBoxMesh(team);
  gift.scale.setScalar(0.34);
  gift.position.set(0, -0.20, 0);
  g.add(gift);

  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x263147, roughness: 0.65 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: team === 'blue' ? 0x1e3a8a : 0x7f1d1d, roughness: 0.72 });

  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.12), gloveMat);
    palm.position.set(side * 0.195, -0.04, 0.01);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.045, 4, 8), gloveMat);
    thumb.position.set(side * 0.165, 0.03, -0.02);
    thumb.rotation.z = side * 0.5;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.07, 10), cuffMat);
    cuff.rotation.x = Math.PI / 2 - 0.18;
    cuff.position.set(side * 0.22, -0.09, 0.11);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.062, 0.28, 10), sleeveMat);
    forearm.rotation.set(Math.PI / 2 - 0.26, 0, side * -0.14);
    forearm.position.set(side * 0.27, -0.16, 0.24);
    arm.add(palm, thumb, cuff, forearm);
    g.add(arm);
  }
  g.position.set(0, -0.22, -0.56);
  g.traverse((m) => { m.raycast = () => {}; m.renderOrder = 25; });
  return g;
}

// Organic sculpted multi-lobe snowdrift (NO plain white boxes!)
function buildSnowdriftMesh(snowMat, iceHighlightMat, scale = 1, seed = 0) {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.SphereGeometry(1.15 * scale, 14, 10), snowMat);
  main.scale.set(1.35, 0.44, 0.95);
  main.position.y = 0.22 * scale;
  const lobe1 = new THREE.Mesh(new THREE.SphereGeometry(0.82 * scale, 12, 8), snowMat);
  lobe1.scale.set(1.2, 0.38, 1.05);
  lobe1.position.set(0.85 * scale, 0.16 * scale, 0.28 * scale);
  const lobe2 = new THREE.Mesh(new THREE.SphereGeometry(0.72 * scale, 12, 8), snowMat);
  lobe2.scale.set(1.15, 0.34, 0.92);
  lobe2.position.set(-0.78 * scale, 0.14 * scale, -0.22 * scale);
  g.add(main, lobe1, lobe2);
  if (iceHighlightMat && seed % 2 === 0) {
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.22 * scale, 0.72 * scale, 5), iceHighlightMat);
    crystal.position.set(0.35 * scale, 0.42 * scale, -0.25 * scale);
    crystal.rotation.set(0.2, seed, -0.25);
    g.add(crystal);
  }
  g.rotation.y = seed * 1.17;
  g.traverse((m) => { m.raycast = () => {}; });
  return g;
}

// Beautiful layered snowy pine tree (with optional twinkling holiday lights on High!)
function buildWinterPineTree(trunkMat, pineMat, snowMat, detailLevel = 'high', seed = 0) {
  const g = new THREE.Group();
  const snowBase = new THREE.Mesh(new THREE.SphereGeometry(0.88, 10, 8), snowMat);
  snowBase.scale.set(1.15, 0.28, 1.15);
  snowBase.position.y = 0.1;
  g.add(snowBase);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.15, 8), trunkMat);
  trunk.position.y = 0.58;
  g.add(trunk);

  const tiers = detailLevel === 'high'
    ? [
        { y: 1.42, r: 1.18, h: 1.25 },
        { y: 2.15, r: 0.96, h: 1.15 },
        { y: 2.82, r: 0.72, h: 1.00 },
        { y: 3.38, r: 0.46, h: 0.80 },
      ]
    : [
        { y: 1.50, r: 1.10, h: 1.40 },
        { y: 2.38, r: 0.80, h: 1.22 },
        { y: 3.08, r: 0.50, h: 0.90 },
      ];

  let solidRef = trunk;
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const segs = detailLevel === 'high' ? 10 : 7;
    const bough = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, segs), pineMat);
    bough.position.y = t.y;
    bough.rotation.y = i * 0.6 + seed;
    bough.castShadow = true;
    g.add(bough);
    if (i === 0) solidRef = bough;

    // Snow cap perched on each pine bough
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.78, t.h * 0.48, segs), snowMat);
    snowCap.position.y = t.y + t.h * 0.27;
    snowCap.rotation.y = bough.rotation.y;
    g.add(snowCap);

    // Festive twinkling fairy lights on High!
    if (detailLevel === 'high' && i < 3) {
      const bulbCols = [0xffe066, 0x38e8ff, 0xff5ca8, 0x7efca4];
      const count = 4 - i;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + i * 1.1 + seed;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 6, 6),
          new THREE.MeshBasicMaterial({ color: bulbCols[(i + k + seed) % bulbCols.length], toneMapped: false }),
        );
        bulb.position.set(Math.cos(a) * t.r * 0.82, t.y - t.h * 0.26, Math.sin(a) * t.r * 0.82);
        g.add(bulb);
      }
    }
  }
  if (detailLevel === 'high') {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshBasicMaterial({ color: 0xfff3a1, toneMapped: false }),
    );
    star.position.y = 3.88;
    g.add(star);
  }
  g.traverse((m) => { if (m !== solidRef) m.raycast = () => {}; });
  return { g, solidRef };
}

// Glowing 4-point starburst texture for sparkling winter night stars (NO plain square white dots!)
function createGlowingStarTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 64, 64);
  const rad = g.createRadialGradient(32, 32, 1, 32, 32, 30);
  rad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  rad.addColorStop(0.18, 'rgba(225, 246, 255, 0.92)');
  rad.addColorStop(0.45, 'rgba(140, 215, 255, 0.35)');
  rad.addColorStop(1.0, 'rgba(100, 180, 255, 0.0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  // Crisp 4-point diffraction star rays
  g.fillStyle = 'rgba(255, 255, 255, 0.95)';
  g.beginPath();
  g.moveTo(32, 4); g.lineTo(35, 29); g.lineTo(60, 32); g.lineTo(35, 35);
  g.lineTo(32, 60); g.lineTo(29, 35); g.lineTo(4, 32); g.lineTo(29, 29);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Animated shimmering Aurora Borealis ribbon texture
function createAuroraTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0.0, 'rgba(34, 211, 238, 0.0)');
  grad.addColorStop(0.22, 'rgba(52, 245, 168, 0.85)');
  grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.65)');
  grad.addColorStop(0.82, 'rgba(168, 85, 247, 0.45)');
  grad.addColorStop(1.0, 'rgba(168, 85, 247, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 128);
  // Vertical shimmering curtain streaks
  for (let i = 0; i < 42; i++) {
    const x = (i / 42) * 512;
    const w = 6 + (i % 5) * 4;
    const lg = g.createLinearGradient(0, 128, 0, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.35, i % 3 === 0 ? 'rgba(110, 255, 200, 0.55)' : i % 3 === 1 ? 'rgba(90, 220, 255, 0.48)' : 'rgba(210, 130, 255, 0.42)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg;
    g.fillRect(x, 0, w, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGiftMode(o) {
  const root = new THREE.Group();
  root.name = 'GiftStealArena';
  root.visible = false;
  o.scene.add(root);

  const tierUltraGroup = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(tierUltraGroup, tierBalancedGroup, tierHighGroup);

  const arenaSolids = [];
  const arenaColliders = [];
  const bushBoxes = [];
  const medkitPickups = [];
  const snowMotes = [];
  const auroraRibbons = [];
  const twinkleStars = [];
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

  // First-person 2-handed gift carry viewmodels attached to camera!
  const carryVmBlue = buildGiftCarryViewmodel('blue');
  const carryVmRed = buildGiftCarryViewmodel('red');
  carryVmBlue.visible = false;
  carryVmRed.visible = false;
  if (o.camera) {
    o.camera.add(carryVmBlue, carryVmRed);
  }

  // DinoDed-style parabolic aim trajectory preview for holding LMB before throwing gift!
  const ARC_DOTS = 16;
  const aimGroup = new THREE.Group();
  aimGroup.visible = false;
  const arcDotMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.92, toneMapped: false });
  const arcDotGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const arcDots = [];
  for (let i = 0; i < ARC_DOTS; i++) {
    const d = new THREE.Mesh(arcDotGeo, arcDotMat);
    d.raycast = () => {};
    aimGroup.add(d);
    arcDots.push(d);
  }
  const aimRingGroup = new THREE.Group();
  const aimOuterMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const aimOuterRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.18, 28), aimOuterMat);
  aimOuterRing.rotation.x = -Math.PI / 2;
  const aimFillMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
  const aimFillDisc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 28), aimFillMat);
  aimFillDisc.rotation.x = -Math.PI / 2;
  aimRingGroup.add(aimFillDisc, aimOuterRing);
  aimRingGroup.traverse((m) => (m.raycast = () => {}));
  aimGroup.add(aimRingGroup);
  root.add(aimGroup);

  let aimingGift = false;
  let ultThrowArmed = false;
  let aimTarget = new THREE.Vector3();

  let built = false;
  let active = false;
  let graphicsTier = 'balanced';
  let ageClock = 0;
  let bushBoundaryMesh = null;
  let bushPerimeterMesh = null;
  let bushEdgeStalksMesh = null;
  let bushMoundMesh = null;
  let bushSheafMesh = null;
  let bushMoundMat = null;
  let stalkFieldMat = null;
  let bushWallMat = null;

  // Inside-bush fog rig (frosty indigo-periwinkle)
  const cameraBushRig = new THREE.Group();
  const cameraBushLayers = [
    { r: 4.98, base: 0.14, order: 58 },
    { r: 5.14, base: 0.36, order: 59 },
    { r: 5.32, base: 0.72, order: 60 },
    { r: 5.58, base: 0.99, order: 61 },
  ].map(({ r, base, order }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x262e6b,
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

  // Match & Gifts state
  let blueScore = 0;
  let redScore = 0;
  let matchTimer = GIFT_DURATION;
  let winnerTeam = null;

  const beaconTexBlue = createGiftBeaconTexture('#38b6ff', '#1d8cf8', '#7dd3fc', '#7ce0ff');
  const beaconTexRed = createGiftBeaconTexture('#ff4d6a', '#e62e4d', '#fde047', '#ff8598');

  const makeGiftState = (team) => {
    const homeZ = team === 'blue' ? -GIFT_BASE_Z : GIFT_BASE_Z;
    const mesh = buildGiftBoxMesh(team);
    mesh.position.set(0, 0, homeZ);
    root.add(mesh);

    // Floating overhead marker (Destraball-style, visible through walls!)
    const beaconGroup = new THREE.Group();
    const isBlue = team === 'blue';
    const bTex = isBlue ? beaconTexBlue : beaconTexRed;
    const beaconMat = new THREE.SpriteMaterial({
      map: bTex || null,
      color: bTex ? 0xffffff : (isBlue ? 0x38b6ff : 0xff4d6a),
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const beaconSprite = new THREE.Sprite(beaconMat);
    beaconSprite.position.set(0, 3.25, 0);
    beaconSprite.scale.set(1.45, 1.80, 1);
    beaconSprite.renderOrder = 120;
    beaconSprite.frustumCulled = false;

    const tetherMat = new THREE.MeshBasicMaterial({
      color: isBlue ? 0x38b6ff : 0xff4d6a,
      transparent: true,
      opacity: 0.55,
      depthTest: false,
      depthWrite: false,
    });
    const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), tetherMat);
    tether.position.set(0, 1.55, 0);
    tether.renderOrder = 119;
    tether.raycast = () => {};
    beaconGroup.add(tether, beaconSprite);
    beaconGroup.position.set(0, 0, homeZ);
    root.add(beaconGroup);

    return {
      team, // 'blue' | 'red' (team that OWNS this gift; OPPOSITE team steals it!)
      homeX: 0,
      homeZ,
      state: 'home', // 'home' | 'carried' | 'thrown' | 'dropped'
      carrierUid: null,
      pos: new THREE.Vector3(0, 0, homeZ),
      startPos: new THREE.Vector3(0, 0, homeZ),
      targetPos: new THREE.Vector3(0, 0, homeZ),
      flightT: 0,
      flightDur: 0.55,
      peakH: 2.2,
      dropTimer: 0,
      pickupLock: 0,
      mesh,
      beaconGroup,
      beaconSprite,
    };
  };

  const gifts = {
    blue: makeGiftState('blue'),
    red: makeGiftState('red'),
  };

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

  function rebuildBushBoundary() {
    if (bushBoundaryMesh) { root.remove(bushBoundaryMesh); bushBoundaryMesh.geometry.dispose(); bushBoundaryMesh = null; }
    if (bushPerimeterMesh) { root.remove(bushPerimeterMesh); bushPerimeterMesh.geometry.dispose(); bushPerimeterMesh = null; }
    const aliveBushes = bushBoxes.filter((b) => !b.cut);
    if (!aliveBushes.length) {
      if (bushEdgeStalksMesh) bushEdgeStalksMesh.count = 0;
      return;
    }
    const bGeo = buildBushBoundaryGeometry(aliveBushes, 2.55, 0.22);
    if (bGeo && bushWallMat) {
      bushBoundaryMesh = new THREE.Mesh(bGeo, bushWallMat);
      bushBoundaryMesh.raycast = () => {};
      bushBoundaryMesh.frustumCulled = false;
      bushBoundaryMesh.visible = false;
      root.add(bushBoundaryMesh);
    }
    const perimRes = buildBushPerimeterBorderGeometry(aliveBushes, 0.34);
    if (perimRes?.lineGeo) {
      const pMat = new THREE.LineBasicMaterial({ color: 0xa5b4fc, transparent: true, opacity: 0.55 });
      bushPerimeterMesh = new THREE.LineSegments(perimRes.lineGeo, pMat);
      bushPerimeterMesh.raycast = () => {};
      bushPerimeterMesh.visible = false;
      root.add(bushPerimeterMesh);
    }
    if (bushEdgeStalksMesh) updateBushEdgeStalksMesh(bushEdgeStalksMesh, aliveBushes, { hueBase: 0.63, sat: 0.72, lightBase: 0.54 });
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
      o.fx?.shatterBush?.(p, 0x5b9cff, 14);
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

  function buildArenaOnce() {
    if (built) return;
    built = true;

    const floorTex = createIceFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, color: 0xcbd8f5, roughness: 0.55, metalness: 0.12 });
    const iceWallMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.22 });
    const iceCapMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.22, metalness: 0.12 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf0f8ff, roughness: 0.72, metalness: 0.04 });
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x0e7490, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.88 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.52, roughness: 0.25 });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x172542, roughness: 0.7 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(GIFT_HALF_W * 2 + 2, GIFT_HALF_L * 2 + 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);
    arenaSolids.push(floor);

    // Base delivery zone rings (Blue -Z, Red +Z)
    for (const [side, col] of [[-1, 0x38b6ff], [1, 0xff4d6a]]) {
      const zoneRing = new THREE.Mesh(
        new THREE.RingGeometry(GIFT_SCORE_R - 0.35, GIFT_SCORE_R, 44),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
      );
      zoneRing.rotation.x = -Math.PI / 2;
      zoneRing.position.set(0, 0.04, side * GIFT_BASE_Z);
      zoneRing.raycast = () => {};
      const zoneFill = new THREE.Mesh(
        new THREE.CircleGeometry(GIFT_SCORE_R - 0.3, 40),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
      );
      zoneFill.rotation.x = -Math.PI / 2;
      zoneFill.position.set(0, 0.025, side * GIFT_BASE_Z);
      zoneFill.raycast = () => {};
      root.add(zoneRing, zoneFill);
    }

    // Perimeter walls
    const perimH = 8.4;
    for (const [x, z, w, h, d] of [
      [0, -(GIFT_HALF_L + 0.7), GIFT_HALF_W * 2 + 2.8, perimH, 1.4],
      [0, GIFT_HALF_L + 0.7, GIFT_HALF_W * 2 + 2.8, perimH, 1.4],
      [-(GIFT_HALF_W + 0.7), 0, 1.4, perimH, GIFT_HALF_L * 2 + 2.8],
      [GIFT_HALF_W + 0.7, 0, 1.4, perimH, GIFT_HALF_L * 2 + 2.8],
    ]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), borderMat);
      m.position.set(x, h / 2, z);
      m.receiveShadow = true;
      root.add(m);
      arenaSolids.push(m);
    }

    const wallGeo = new THREE.BoxGeometry(GIFT_TILE, 2.8, GIFT_TILE);
    const capGeo = new THREE.BoxGeometry(GIFT_TILE + 0.1, 0.2, GIFT_TILE + 0.1);
    const fenceGeo = new THREE.BoxGeometry(GIFT_TILE, 2.2, GIFT_TILE * 0.55);
    const bushTemp = [];
    for (let r = 0; r < GIFT_ROWS; r++) {
      const line = GIFT_GRID[r];
      for (let c = 0; c < GIFT_COLS; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const { x, z } = giftTileToWorld(c, r);
        if (ch === 'W') {
          const m = new THREE.Mesh(wallGeo, iceWallMat);
          m.position.set(x, 1.4, z);
          m.castShadow = true;
          m.receiveShadow = true;
          root.add(m);
          arenaSolids.push(m);
          arenaColliders.push({ x, z, hw: GIFT_TILE / 2, hd: GIFT_TILE / 2, y0: 0, y1: 2.8 });
          const cap = new THREE.Mesh(capGeo, iceCapMat);
          cap.position.set(x, 2.84, z);
          cap.raycast = () => {};
          tierBalancedGroup.add(cap);
          // High graphics: soft sculpted snow pillow + frosty trim on top of ice blocks
          if ((r + c) % 2 === 0) {
            const pillow = new THREE.Mesh(new THREE.SphereGeometry(GIFT_TILE * 0.44, 10, 8), snowMat);
            pillow.scale.set(1.12, 0.22, 1.12);
            pillow.position.set(x, 2.94, z);
            pillow.raycast = () => {};
            tierHighGroup.add(pillow);
          }
        } else if (ch === 'F') {
          const m = new THREE.Mesh(fenceGeo, fenceMat);
          m.position.set(x, 1.1, z);
          root.add(m);
          arenaSolids.push(m);
          arenaColliders.push({ x, z, hw: GIFT_TILE / 2, hd: GIFT_TILE * 0.35, y0: 0, y1: 2.2 });
          // Crystal ice pillars on Balanced & High
          for (const sx of [-0.75, 0.75]) {
            const post = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crystalMat);
            post.scale.set(0.8, 1.5, 0.8);
            post.position.set(x + sx, 2.42, z);
            post.raycast = () => {};
            tierBalancedGroup.add(post);
          }
        } else if (ch === 'T') {
          // Ultra-low fast pine
          const uTree = new THREE.Group();
          uTree.position.set(x, 0, z);
          const uTr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.0, 6), trunkMat);
          uTr.position.y = 0.5;
          const uCone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 6), pineMat);
          uCone.position.y = 1.9;
          uTree.add(uTr, uCone);
          tierUltraGroup.add(uTree);

          // Balanced 3-tier snowy pine
          const balTree = buildWinterPineTree(trunkMat, pineMat, snowMat, 'balanced', r * 7 + c);
          balTree.g.position.set(x, 0, z);
          balTree.g.userData.isBalPine = true;
          tierBalancedGroup.add(balTree.g);

          // High 4-tier lush snowy pine with twinkling holiday lights + star
          const hiTree = buildWinterPineTree(trunkMat, pineMat, snowMat, 'high', r * 11 + c);
          hiTree.g.position.set(x, 0, z);
          tierHighGroup.add(hiTree.g);

          // Invisible collision/raycast cylinder so bullets & movement work across all graphics tiers
          const colMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 3.1, 8), new THREE.MeshBasicMaterial({ visible: false }));
          colMesh.position.set(x, 1.55, z);
          root.add(colMesh);
          arenaSolids.push(colMesh);
          arenaColliders.push({ x, z, hw: 0.85, hd: 0.85, y0: 0, y1: 3.1 });
        } else if (ch === 'B') {
          const qHalf = GIFT_TILE * 0.25;
          for (const [qxOff, qzOff] of [[-qHalf, -qHalf], [qHalf, -qHalf], [-qHalf, qHalf], [qHalf, qHalf]]) {
            bushTemp.push({ x: x + qxOff, z: z + qzOff, hw: qHalf, hd: qHalf });
          }
        }
      }
    }

    // Standard seamless destructible bushes (frosty periwinkle-lavender color!)
    if (bushTemp.length) {
      const SHEAVES_PER_SUB = 6;
      const QUAD_SIZE = GIFT_TILE * 0.5;
      const scaleRatio = (GIFT_TILE / 3.0) * 0.5;
      const bushTex = createBushLeafTexture();
      const bushBoxMat = new THREE.MeshStandardMaterial({ color: 0x6b7ff5, map: bushTex || null, roughness: 0.82, transparent: true, opacity: 0.94 });
      const bushCoreGeo = new THREE.BoxGeometry(GIFT_TILE * 0.46, 1.88, GIFT_TILE * 0.46);
      const moundGeo = buildOrganicBushMoundGeometry();
      const sheafGeo = buildTuftSheafGeometry();
      bushMoundMat = createStalkFieldMaterial({ isMound: true });
      stalkFieldMat = createStalkFieldMaterial({ isMound: false });
      const cutStumpMat = new THREE.MeshStandardMaterial({ color: 0x262e6b, roughness: 0.92 });
      const cutStemMat = new THREE.MeshStandardMaterial({ color: 0x4f5fd4, roughness: 0.85 });

      bushMoundMesh = new THREE.InstancedMesh(moundGeo, bushMoundMat, bushTemp.length);
      bushMoundMesh.raycast = () => {};
      bushMoundMesh.frustumCulled = false;

      bushSheafMesh = new THREE.InstancedMesh(sheafGeo, stalkFieldMat, bushTemp.length * SHEAVES_PER_SUB);
      bushSheafMesh.raycast = () => {};
      bushSheafMesh.frustumCulled = false;

      const dummy = new THREE.Object3D();
      const bCol = new THREE.Color();
      for (let i = 0; i < bushTemp.length; i++) {
        const b = bushTemp[i];
        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, ((i * 1.5708) % (Math.PI * 2)), 0);
        dummy.scale.set(scaleRatio * 1.05, 0.96 + ((i * 7) % 5) * 0.025, scaleRatio * 1.05);
        dummy.updateMatrix();
        const mMat = dummy.matrix.clone();
        bushMoundMesh.setMatrixAt(i, mMat);
        bCol.setHSL(0.63 + ((i % 5) - 2) * 0.008, 0.74, 0.52 + (i % 3) * 0.03);
        bushMoundMesh.setColorAt(i, bCol);

        const core = new THREE.Mesh(bushCoreGeo, bushBoxMat);
        core.position.set(b.x, 0.94, b.z);
        core.raycast = () => {};
        core.visible = graphicsTier === 'ultra';
        root.add(core);

        const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
        stump.position.set(b.x, 0, b.z);
        stump.rotation.y = (i * 1.13) % (Math.PI * 2);
        stump.visible = false;
        root.add(stump);

        bushBoxes.push({
          id: i, idx: i, x: b.x, z: b.z, cx: b.x, cz: b.z, hw: b.hw, hd: b.hd,
          minX: b.x - b.hw, maxX: b.x + b.hw, minZ: b.z - b.hd, maxZ: b.z + b.hd,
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
          const ox = (h1 - 0.5) * (QUAD_SIZE + 0.06);
          const oz = (h2 - 0.5) * (QUAD_SIZE + 0.06);
          dummy.position.set(b.cx + ox, 0, b.cz + oz);
          dummy.rotation.set(0, (s * 2.4 + bi) % (Math.PI * 2), 0);
          dummy.scale.set(0.66, 0.84, 0.66);
          dummy.updateMatrix();
          const sm = dummy.matrix.clone();
          b.sheafIndices.push(sIdx);
          b.sheafMats.push(sm);
          bushSheafMesh.setMatrixAt(sIdx, sm);
          bCol.setHSL(0.63 + ((s + bi) % 4) * 0.01, 0.76, 0.56 + ((s + bi) % 3) * 0.03);
          bushSheafMesh.setColorAt(sIdx, bCol);
          sIdx++;
        }
      }
      bushSheafMesh.instanceMatrix.needsUpdate = true;
      if (bushSheafMesh.instanceColor) bushSheafMesh.instanceColor.needsUpdate = true;
      root.add(bushMoundMesh, bushSheafMesh);

      const edgeRes = createBushEdgeStalksMesh(bushBoxes, { hueBase: 0.63, sat: 0.74, lightBase: 0.54 });
      bushEdgeStalksMesh = edgeRes?.mesh || null;
      if (bushEdgeStalksMesh) { bushEdgeStalksMesh.visible = false; root.add(bushEdgeStalksMesh); }
      bushWallMat = createBushBoundaryWallMaterial({
        bottomCol: 0x161b47, midCol: 0x262e6b, topCol: 0x4b5bd4, maxH: 2.55,
        fogColor: 0x1e293b, fogNear: 68, fogFar: 205,
      });
      rebuildBushBoundary();
    }

    // 4 Corner/Flank Medkits
    for (const mp of [
      giftTileToWorld(2, 4),
      giftTileToWorld(18, 28),
      giftTileToWorld(18, 5),
      giftTileToWorld(2, 27),
    ]) {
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
      root.add(pg);
      medkitPickups.push({ x: mp.x, z: mp.z, kind: 'medkit', cd: 0, icon, padRing });
    }

    // Balanced & High graphics: Starry Night Sky + Shimmering Aurora Borealis + Sculpted Snowdrifts + Outer Winter Forest!
    const starCountBal = 260;
    const starPosBal = new Float32Array(starCountBal * 3);
    for (let i = 0; i < starCountBal; i++) {
      const th = (i * 2.399963) % (Math.PI * 2);
      const ph = 0.14 + ((i * 0.6180339) % 0.78) * (Math.PI * 0.44);
      const R = 115 + (i % 5) * 6;
      starPosBal[i * 3] = Math.cos(th) * Math.cos(ph) * R;
      starPosBal[i * 3 + 1] = Math.sin(ph) * R + 12;
      starPosBal[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * R;
    }
    const starGeoBal = new THREE.BufferGeometry();
    starGeoBal.setAttribute('position', new THREE.BufferAttribute(starPosBal, 3));
    const starsBal = new THREE.Points(
      starGeoBal,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.05, sizeAttenuation: true, transparent: true, opacity: 0.9, fog: false }),
    );
    starsBal.raycast = () => {};
    tierBalancedGroup.add(starsBal);

    // Extra dense glowing multi-color twinkling starfield + sparkling hero starbursts + glowing Moon halo on High!
    const starTex = createGlowingStarTexture();
    const starCountHi = 420;
    const starPosHi = new Float32Array(starCountHi * 3);
    const starColHi = new Float32Array(starCountHi * 3);
    const starPalette = [
      [1.0, 0.98, 0.85], // warm gold-white
      [0.72, 0.94, 1.0], // ice cyan
      [0.92, 0.82, 1.0], // pastel violet
      [1.0, 1.0, 1.0],   // pure white
    ];
    for (let i = 0; i < starCountHi; i++) {
      const th = (i * 1.91234 + 0.5) % (Math.PI * 2);
      const ph = 0.10 + ((i * 0.381966) % 0.85) * (Math.PI * 0.45);
      const R = 118 + (i % 7) * 5;
      starPosHi[i * 3] = Math.cos(th) * Math.cos(ph) * R;
      starPosHi[i * 3 + 1] = Math.sin(ph) * R + 14;
      starPosHi[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * R;
      const pc = starPalette[i % starPalette.length];
      starColHi[i * 3] = pc[0];
      starColHi[i * 3 + 1] = pc[1];
      starColHi[i * 3 + 2] = pc[2];
    }
    const starGeoHi = new THREE.BufferGeometry();
    starGeoHi.setAttribute('position', new THREE.BufferAttribute(starPosHi, 3));
    starGeoHi.setAttribute('color', new THREE.BufferAttribute(starColHi, 3));
    const starsHi = new THREE.Points(
      starGeoHi,
      new THREE.PointsMaterial({
        map: starTex || null,
        vertexColors: true,
        size: 3.8,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    starsHi.raycast = () => {};
    tierHighGroup.add(starsHi);

    // 32 large individually twinkling glowing starburst sprites across the winter night sky!
    const heroStarCols = [0xfff6c4, 0x99ecff, 0xe2c4ff, 0xffffff];
    for (let i = 0; i < 32; i++) {
      const th = (i * 2.39996 + 0.3) % (Math.PI * 2);
      const ph = 0.16 + ((i * 0.61803) % 0.72) * (Math.PI * 0.40);
      const R = 110 + (i % 4) * 5;
      const sm = new THREE.SpriteMaterial({
        map: starTex || null,
        color: heroStarCols[i % heroStarCols.length],
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      });
      const sp = new THREE.Sprite(sm);
      sp.position.set(Math.cos(th) * Math.cos(ph) * R, Math.sin(ph) * R + 16, Math.sin(th) * Math.cos(ph) * R);
      const baseSc = 4.2 + (i % 4) * 1.4;
      sp.scale.set(baseSc, baseSc, 1);
      sp.raycast = () => {};
      tierHighGroup.add(sp);
      twinkleStars.push({ sprite: sp, mat: sm, baseSc, phase: i * 1.37, speed: 2.1 + (i % 5) * 0.55 });
    }

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xe8f4ff, fog: false, toneMapped: false }),
    );
    moon.position.set(-55, 62, -78);
    moon.raycast = () => {};
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: starTex || null, color: 0xbbe8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }),
    );
    moonHalo.position.copy(moon.position);
    moonHalo.scale.set(28, 28, 1);
    moonHalo.raycast = () => {};
    tierHighGroup.add(moon, moonHalo);

    // Shimmering Aurora Borealis curtains (2 on Balanced, 4 richer layered ribbons on High!)
    const auroraTex = createAuroraTexture();
    const auroraConfigs = [
      { r: 88, h: 24, y: 36, arc: Math.PI * 1.15, rotY: 0.3, speed: 0.045, hueShift: 0.0, group: tierBalancedGroup, opacity: 0.52 },
      { r: 96, h: 28, y: 42, arc: Math.PI * 1.05, rotY: 2.5, speed: -0.038, hueShift: 0.25, group: tierBalancedGroup, opacity: 0.44 },
      { r: 78, h: 30, y: 34, arc: Math.PI * 1.35, rotY: 1.1, speed: 0.062, hueShift: 0.48, group: tierHighGroup, opacity: 0.62 },
      { r: 102, h: 34, y: 48, arc: Math.PI * 1.45, rotY: 3.8, speed: -0.052, hueShift: 0.72, group: tierHighGroup, opacity: 0.54 },
    ];
    for (const cfg of auroraConfigs) {
      const aTex = auroraTex ? auroraTex.clone() : null;
      if (aTex) { aTex.needsUpdate = true; aTex.repeat.set(2.5, 1); }
      const aMat = new THREE.MeshBasicMaterial({
        map: aTex,
        color: 0x5efce8,
        transparent: true,
        opacity: cfg.opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        toneMapped: false,
      });
      const aGeo = new THREE.CylinderGeometry(cfg.r, cfg.r * 0.94, cfg.h, 36, 1, true, 0, cfg.arc);
      const aMesh = new THREE.Mesh(aGeo, aMat);
      aMesh.position.y = cfg.y;
      aMesh.rotation.y = cfg.rotY;
      aMesh.raycast = () => {};
      cfg.group.add(aMesh);
      auroraRibbons.push({ mesh: aMesh, mat: aMat, tex: aTex, speed: cfg.speed, hueShift: cfg.hueShift, baseY: cfg.y });
    }

    // Sculpted organic snowdrifts around perimeter & outer winter terrain (Balanced & High)
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = side * (GIFT_HALF_W + 2.8 + (i % 3) * 1.4);
      const sz = -GIFT_HALF_L + (i / 17) * (GIFT_HALF_L * 2);
      const drift = buildSnowdriftMesh(snowMat, crystalMat, 1.35 + (i % 3) * 0.35, i);
      drift.position.set(sx, 0, sz);
      (i % 2 === 0 ? tierBalancedGroup : tierHighGroup).add(drift);
    }
    for (let i = 0; i < 10; i++) {
      const side = i < 5 ? -1 : 1;
      const sx = -GIFT_HALF_W + ((i % 5) / 4) * (GIFT_HALF_W * 2);
      const sz = side * (GIFT_HALF_L + 3.2 + (i % 2) * 1.5);
      const drift = buildSnowdriftMesh(snowMat, crystalMat, 1.55, i + 20);
      drift.position.set(sx, 0, sz);
      tierHighGroup.add(drift);
    }

    // Outer snowy mountain peaks & pine forest outside the arena (High & Balanced)
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x1e355c, roughness: 0.88 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const dist = 62 + (i % 3) * 14;
      const h = 16 + (i % 4) * 7;
      const r = 11 + (i % 3) * 4;
      const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
      mtn.position.set(Math.cos(a) * dist, h * 0.45, Math.sin(a) * dist);
      mtn.raycast = () => {};
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.46, h * 0.42, 7), snowMat);
      cap.position.set(Math.cos(a) * dist, h * 0.72, Math.sin(a) * dist);
      cap.raycast = () => {};
      (i % 2 === 0 ? tierBalancedGroup : tierHighGroup).add(mtn, cap);
    }
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tx = side * (GIFT_HALF_W + 6.5 + (i % 3) * 3.5);
      const tz = -GIFT_HALF_L - 2 + (i / 15) * (GIFT_HALF_L * 2 + 4);
      const ot = buildWinterPineTree(trunkMat, pineMat, snowMat, i % 2 === 0 ? 'high' : 'balanced', i + 40);
      ot.g.position.set(tx, 0, tz);
      ot.g.scale.setScalar(1.25 + (i % 3) * 0.25);
      tierHighGroup.add(ot.g);
    }

    // Warm winter lanterns along the outer sidelines (High)
    const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49c, toneMapped: false });
    for (const sx of [-(GIFT_HALF_W + 1.5), GIFT_HALF_W + 1.5]) {
      for (const sz of [-28, -10, 10, 28]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.4, 8), lampPostMat);
        post.position.set(sx, 2.2, sz);
        post.raycast = () => {};
        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), lampGlowMat);
        bulb.position.set(sx, 4.6, sz);
        bulb.raycast = () => {};
        tierHighGroup.add(post, bulb);
      }
    }

    // High graphics: falling/twinkling snowflakes
    const snowGeo = new THREE.OctahedronGeometry(0.14, 0);
    const snowFlakeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78, toneMapped: false });
    for (let i = 0; i < 64; i++) {
      const sx = ((i * 0.6180339) % 1 - 0.5) * (GIFT_HALF_W * 1.95);
      const sz = ((i * 0.381966 + 0.23) % 1 - 0.5) * (GIFT_HALF_L * 1.95);
      const sy = 1.5 + (i % 11) * 1.3;
      const m = new THREE.Mesh(snowGeo, snowFlakeMat);
      m.position.set(sx, sy, sz);
      m.raycast = () => {};
      tierHighGroup.add(m);
      snowMotes.push({ mesh: m, bx: sx, bz: sz, y: sy, phase: i * 0.7 });
    }
  }

  function resetGiftHome(g) {
    g.state = 'home';
    g.carrierUid = null;
    g.pos.set(g.homeX, 0, g.homeZ);
    g.dropTimer = 0;
    g.pickupLock = 0;
    g.mesh.position.set(g.homeX, 0, g.homeZ);
    g.mesh.visible = true;
    if (g.beaconGroup) g.beaconGroup.position.set(g.homeX, 0, g.homeZ);
  }

  function resetMatchState() {
    blueScore = 0;
    redScore = 0;
    matchTimer = GIFT_DURATION;
    winnerTeam = null;
    aimingGift = false;
    ultThrowArmed = false;
    aimGroup.visible = false;
    carryVmBlue.visible = false;
    carryVmRed.visible = false;
    resetGiftHome(gifts.blue);
    resetGiftHome(gifts.red);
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
      if (localHasGift()) {
        sEl.textContent = ultThrowArmed
          ? '🎁 СУПЕРБРОСОК (18 М) ГОТОВ · ЗАЖМИТЕ ЛКМ И ПРИЦЕЛЬТЕСЬ!'
          : '🎁 ПОДАРОК В РУКАХ (СКОРОСТЬ ×0.6) · ЗАЖМИТЕ ЛКМ (4.5 М) · [X] СУПЕРБРОСОК (18 М)';
      } else {
        sEl.textContent = '🎁 КРАЖА ПОДАРКОВ · УКРАДИТЕ ПОДАРОК ВРАГА (ДО 3)';
      }
    }
  }

  function localUid() { return o.localUid?.() || 'local'; }

  function localCarriedGift() {
    if (!active) return null;
    const myU = localUid();
    if (gifts.blue.state === 'carried' && gifts.blue.carrierUid === myU) return gifts.blue;
    if (gifts.red.state === 'carried' && gifts.red.carrierUid === myU) return gifts.red;
    return null;
  }

  function localHasGift() {
    return !!localCarriedGift();
  }

  function uidHasGift(uid) {
    if (!active || !uid) return false;
    return (
      (gifts.blue.state === 'carried' && gifts.blue.carrierUid === uid) ||
      (gifts.red.state === 'carried' && gifts.red.carrierUid === uid)
    );
  }

  function botHasGift(b) {
    return !!(b && uidHasGift(`bot_${b.index}`));
  }

  function getCarrySpeedMul(uid) {
    return uidHasGift(uid) ? GIFT_CARRY_SPEED_MUL : 1;
  }

  function getCarrierTransform(uid) {
    if (!uid) return null;
    if (uid === localUid()) {
      if (!o.playerAlive?.()) return null;
      return {
        pos: new THREE.Vector3(o.camera.position.x, Math.max(0.2, o.camera.position.y - 1.5), o.camera.position.z),
        yaw: o.camera.rotation.y,
      };
    }
    for (const b of o.bots || []) {
      if (b?.alive && `bot_${b.index}` === uid) return { pos: b.g.position.clone(), yaw: b.g.rotation.y };
    }
    for (const r of o.remotes?.() || []) {
      if (r?.alive && r.id === uid && (r.eye || r.g)) {
        const rp = r.eye ? new THREE.Vector3(r.eye.x, 0, r.eye.z) : r.g.position.clone();
        const ry = r.target?.ry ?? r.g?.rotation?.y ?? 0;
        return { pos: rp, yaw: ry };
      }
    }
    return null;
  }

  function computeGiftAimTarget() {
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3());
    const horiz = new THREE.Vector3(dir.x, 0, dir.z);
    if (horiz.lengthSq() < 1e-4) horiz.set(0, 0, -1);
    horiz.normalize();
    const maxDist = ultThrowArmed ? GIFT_ULT_THROW_DIST : GIFT_THROW_DIST;
    // DinoDed-style pitch-driven distance control: looking down throws closer, looking ahead/up throws up to maxDist!
    const pitchNorm = THREE.MathUtils.clamp((dir.y + 0.55) / 0.85, 0.22, 1.0);
    const dist = maxDist * pitchNorm;
    const sx = o.camera.position.x;
    const sz = o.camera.position.z;
    const tx = THREE.MathUtils.clamp(sx + horiz.x * dist, -(GIFT_HALF_W - 1.0), GIFT_HALF_W - 1.0);
    const tz = THREE.MathUtils.clamp(sz + horiz.z * dist, -(GIFT_HALF_L - 1.0), GIFT_HALF_L - 1.0);
    aimTarget.set(tx, 0, tz);
    return { sx, sz, tx, tz, dist, isUlt: ultThrowArmed };
  }

  function startAim() {
    if (!active || !localHasGift()) return false;
    aimingGift = true;
    computeGiftAimTarget();
    aimGroup.visible = true;
    return true;
  }

  function cancelAim() {
    aimingGift = false;
    aimGroup.visible = false;
  }

  function isAiming() { return aimingGift; }

  function armUltThrow(forceState = null) {
    if (!active || !localHasGift()) { ultThrowArmed = false; return false; }
    ultThrowArmed = forceState === null ? !ultThrowArmed : !!forceState;
    updateHud();
    return ultThrowArmed;
  }

  function isUltArmed() { return ultThrowArmed; }

  function releaseAim() {
    if (!aimingGift || !active) return null;
    const g = localCarriedGift();
    const { sx, sz, tx, tz, isUlt } = computeGiftAimTarget();
    cancelAim();
    if (!g) return null;
    ultThrowArmed = false;
    if (o.isGuest?.()) {
      o.send?.({ t: 'giftThrow', team: g.team, sx, sz, tx, tz, ult: !!isUlt });
    }
    launchGiftThrow(g, sx, sz, tx, tz, isUlt);
    o.sound?.('luxOrbThrow', new THREE.Vector3(sx, 1.1, sz), 0.88);
    updateHud();
    return { thrown: true, ultUsed: isUlt, tx, tz };
  }

  function throwCarriedGift(isUlt = false) {
    if (!active) return false;
    const g = localCarriedGift();
    if (!g) return false;
    cancelAim();
    ultThrowArmed = false;
    o.camera.updateMatrixWorld(true);
    const dir = o.camera.getWorldDirection(new THREE.Vector3());
    dir.y = 0;
    if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1);
    dir.normalize();
    const dist = isUlt ? GIFT_ULT_THROW_DIST : GIFT_THROW_DIST;
    const start = new THREE.Vector3(o.camera.position.x, 0.9, o.camera.position.z);
    const tx = THREE.MathUtils.clamp(start.x + dir.x * dist, -(GIFT_HALF_W - 1.0), GIFT_HALF_W - 1.0);
    const tz = THREE.MathUtils.clamp(start.z + dir.z * dist, -(GIFT_HALF_L - 1.0), GIFT_HALF_L - 1.0);
    if (o.isGuest?.()) {
      o.send?.({ t: 'giftThrow', team: g.team, sx: start.x, sz: start.z, tx, tz, ult: !!isUlt });
    }
    launchGiftThrow(g, start.x, start.z, tx, tz, isUlt);
    o.sound?.('luxOrbThrow', start, 0.85);
    return true;
  }

  function launchGiftThrow(g, sx, sz, tx, tz, isUlt) {
    g.state = 'thrown';
    g.carrierUid = null;
    g.startPos.set(sx, 0.85, sz);
    g.targetPos.set(tx, 0, tz);
    g.pos.copy(g.startPos);
    g.flightT = 0;
    g.flightDur = isUlt ? 0.72 : 0.40;
    g.peakH = isUlt ? 4.8 : 1.95;
    g.pickupLock = 0.30;
    g.mesh.visible = true;
  }

  function receiveGiftThrow(uidOrMsg, maybeMsg) {
    const m = (maybeMsg && typeof maybeMsg === 'object') ? maybeMsg : uidOrMsg;
    if (!active || !m || typeof m !== 'object') return;
    const g = m.team === 'blue' ? gifts.blue : m.team === 'red' ? gifts.red : null;
    if (!g) return;
    launchGiftThrow(g, Number(m.sx) || 0, Number(m.sz) || 0, Number(m.tx) || 0, Number(m.tz) || 0, !!m.ult);
    o.sound?.('luxOrbThrow', new THREE.Vector3(Number(m.sx) || 0, 1.0, Number(m.sz) || 0), 0.8);
  }

  function dropGiftFor(uid) {
    if (!active || !uid) return;
    for (const g of [gifts.blue, gifts.red]) {
      if (g.state === 'carried' && g.carrierUid === uid) {
        g.state = 'dropped';
        g.carrierUid = null;
        g.pos.y = 0;
        g.dropTimer = GIFT_DROP_RETURN_SEC;
        g.pickupLock = 0.45;
        g.mesh.position.copy(g.pos);
        g.mesh.visible = true;
      }
    }
  }

  function checkGiftScore(g) {
    // Blue team delivers RED gift to Blue base (-GIFT_BASE_Z); Red team delivers BLUE gift to Red base (+GIFT_BASE_Z)!
    const scoringTeam = g.team === 'red' ? 'blue' : 'red';
    const targetBaseZ = scoringTeam === 'blue' ? -GIFT_BASE_Z : GIFT_BASE_Z;
    if (Math.hypot(g.pos.x, g.pos.z - targetBaseZ) <= GIFT_SCORE_R) {
      if (scoringTeam === 'blue') blueScore++;
      else redScore++;
      o.fx?.flash?.(new THREE.Vector3(0, 1.4, targetBaseZ), scoringTeam === 'blue' ? 0x38b6ff : 0xff4d6a, 4.0, 0.5);
      o.sound?.('boom', new THREE.Vector3(0, 1.0, targetBaseZ), 0.85);
      o.notify?.(`🎁 ${scoringTeam === 'blue' ? 'СИНЯЯ' : 'КРАСНАЯ'} КОМАНДА ПРИНЕСЛА ПОДАРОК! (${blueScore} : ${redScore})`);
      resetGiftHome(g);
      if (blueScore >= GIFT_WIN_SCORE || redScore >= GIFT_WIN_SCORE) {
        winnerTeam = scoringTeam;
        o.onMatchEnd?.(scoringTeam === o.myTeam(), 'gift3', `Победа в Краже подарков (${blueScore} : ${redScore})!`);
      }
      return true;
    }
    return false;
  }

  function getParticipants() {
    const list = [];
    if (o.playerAlive?.()) {
      list.push({ uid: localUid(), team: o.myTeam(), x: o.camera.position.x, z: o.camera.position.z });
    }
    for (const b of o.bots || []) {
      if (b?.alive) list.push({ uid: `bot_${b.index}`, team: b.team || 'red', x: b.g.position.x, z: b.g.position.z });
    }
    for (const r of o.remotes?.() || []) {
      if (r?.alive && (r.eye || r.g)) {
        const rx = r.eye ? r.eye.x : r.g.position.x;
        const rz = r.eye ? r.eye.z : r.g.position.z;
        list.push({ uid: r.id, team: r.team || 'red', x: rx, z: rz });
      }
    }
    return list;
  }

  function update(dt) {
    if (!active) return;
    ageClock += dt;
    const camP = o.camera?.position;
    const inBushNow = !!(camP && isInBush(camP));
    if (bushMoundMat?.uniforms?.uCamPos) {
      bushMoundMat.uniforms.uCamPos.value.copy(camP);
      bushMoundMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (stalkFieldMat?.uniforms?.uCamPos) {
      stalkFieldMat.uniforms.uCamPos.value.copy(camP);
      stalkFieldMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (bushBoundaryMesh) bushBoundaryMesh.visible = inBushNow;
    if (bushPerimeterMesh) bushPerimeterMesh.visible = inBushNow;
    if (bushEdgeStalksMesh) bushEdgeStalksMesh.visible = inBushNow && graphicsTier !== 'ultra';
    cameraBushRig.visible = inBushNow;
    if (inBushNow && camP) {
      cameraBushRig.position.copy(camP);
      for (const l of cameraBushLayers) l.mat.opacity = l.base;
    }

    if (graphicsTier === 'high' || graphicsTier === 'balanced') {
      // Shimmering animated Aurora Borealis color-cycling & gentle vertical wave
      for (const ar of auroraRibbons) {
        if (ar.tex) ar.tex.offset.x = (ageClock * ar.speed) % 1;
        const h = (0.44 + ar.hueShift + Math.sin(ageClock * 0.28 + ar.hueShift * 6) * 0.14) % 1;
        ar.mat.color.setHSL(h < 0 ? h + 1 : h, 0.88, 0.62);
        ar.mesh.position.y = ar.baseY + Math.sin(ageClock * 0.7 + ar.hueShift * 5) * 1.4;
      }
    }
    if (graphicsTier === 'high') {
      for (const ts of twinkleStars) {
        const pulse = 0.65 + 0.35 * Math.sin(ageClock * ts.speed + ts.phase);
        const sc = ts.baseSc * (0.78 + 0.38 * pulse);
        ts.sprite.scale.set(sc, sc, 1);
        ts.mat.opacity = 0.45 + 0.55 * pulse;
      }
      for (const sm of snowMotes) {
        sm.y -= dt * 1.1;
        if (sm.y < 0.4) sm.y = 13.5;
        sm.mesh.position.set(sm.bx + Math.sin(ageClock + sm.phase) * 0.6, sm.y, sm.bz + Math.cos(ageClock * 0.8 + sm.phase) * 0.6);
      }
    }

    // Update 2-handed local carry viewmodel & DinoDed-style aim arc!
    const localG = localCarriedGift();
    const aliveLocal = !!o.playerAlive?.();
    if (!localG || !aliveLocal) {
      if (aimingGift) cancelAim();
      ultThrowArmed = false;
    }
    carryVmBlue.visible = !!(localG && localG.team === 'blue' && aliveLocal);
    carryVmRed.visible = !!(localG && localG.team === 'red' && aliveLocal);
    if (localG && aliveLocal) {
      const vm = localG.team === 'blue' ? carryVmBlue : carryVmRed;
      const pullBack = aimingGift ? 0.08 : 0;
      vm.position.set(0, -0.22 + Math.sin(ageClock * 5.2) * 0.014, -0.56 + pullBack);
      vm.rotation.x = aimingGift ? 0.16 : 0;
    }
    if (aimingGift && localG && aliveLocal) {
      const { sx, sz, tx, tz, isUlt } = computeGiftAimTarget();
      const peakH = isUlt ? 4.8 : 1.95;
      const colHex = isUlt ? 0xf59e0b : 0x38e8ff;
      arcDotMat.color.setHex(colHex);
      aimOuterMat.color.setHex(colHex);
      aimFillMat.color.setHex(colHex);
      for (let i = 0; i < ARC_DOTS; i++) {
        const u = (i + 1) / (ARC_DOTS + 1);
        const ax = THREE.MathUtils.lerp(sx, tx, u);
        const az = THREE.MathUtils.lerp(sz, tz, u);
        const ay = 0.85 * (1 - u) + 0.1 * u + 4 * peakH * u * (1 - u);
        arcDots[i].position.set(ax, ay, az);
        arcDots[i].scale.setScalar(isUlt ? 1.25 : 0.95);
      }
      aimRingGroup.position.set(tx, 0.08, tz);
      aimRingGroup.scale.setScalar(isUlt ? 1.35 : 0.95);
      aimGroup.visible = true;
    } else {
      aimGroup.visible = false;
    }

    // Medkits
    for (const pk of medkitPickups) {
      if (pk.cd > 0) {
        pk.cd = Math.max(0, pk.cd - dt);
        if (pk.cd <= 0) { pk.icon.visible = true; pk.padRing.material.opacity = 0.78; }
      } else {
        pk.icon.rotation.y = ageClock * 1.9;
        pk.icon.position.y = 0.78 + Math.sin(ageClock * 3.0) * 0.09;
        if (o.playerAlive?.() && o.needsHeal?.() && camP && Math.hypot(camP.x - pk.x, camP.z - pk.z) <= 2.1) {
          pk.cd = GIFT_MEDKIT_RESPAWN;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          o.onPickMedkit?.({ p: new THREE.Vector3(pk.x, 0.8, pk.z) });
        }
      }
    }

    if (winnerTeam) return;
    matchTimer = Math.max(0, matchTimer - dt);
    if (matchTimer <= 0 && !o.isGuest?.()) {
      if (blueScore === redScore) o.onMatchEnd?.(false, 'draw', 'Время вышло — ничья в Краже подарков!');
      else {
        const winT = blueScore > redScore ? 'blue' : 'red';
        winnerTeam = winT;
        o.onMatchEnd?.(winT === o.myTeam(), 'giftTime', `Счёт ${blueScore} : ${redScore}`);
      }
      updateHud();
      return;
    }

    const participants = getParticipants();
    const isHost = !o.isGuest?.();

    for (const g of [gifts.blue, gifts.red]) {
      if (g.pickupLock > 0) g.pickupLock = Math.max(0, g.pickupLock - dt);
      const thiefTeam = g.team === 'blue' ? 'red' : 'blue'; // ONLY opposite team can touch this gift!

      if (g.state === 'carried') {
        const ct = getCarrierTransform(g.carrierUid);
        if (!ct) {
          if (isHost) dropGiftFor(g.carrierUid);
        } else {
          g.pos.set(ct.pos.x, 0, ct.pos.z);
          // Carry gift in BOTH HANDS in front of the player/bot (not floating above head!)
          const fx = -Math.sin(ct.yaw);
          const fz = -Math.cos(ct.yaw);
          g.mesh.position.set(ct.pos.x + fx * 0.62, 0.88, ct.pos.z + fz * 0.62);
          g.mesh.rotation.y = ct.yaw;
          g.mesh.visible = g.carrierUid !== localUid();
          if (isHost) checkGiftScore(g);
        }
      } else if (g.state === 'thrown') {
        g.flightT += dt;
        const u = Math.min(1, g.flightT / Math.max(0.1, g.flightDur));
        const gx = THREE.MathUtils.lerp(g.startPos.x, g.targetPos.x, u);
        const gz = THREE.MathUtils.lerp(g.startPos.z, g.targetPos.z, u);
        const gy = 0.1 + 4 * g.peakH * u * (1 - u);
        g.pos.set(gx, gy, gz);
        g.mesh.position.copy(g.pos);
        g.mesh.rotation.y += dt * 8;
        g.mesh.visible = true;
        if (u >= 1) {
          g.pos.set(g.targetPos.x, 0, g.targetPos.z);
          g.mesh.position.copy(g.pos);
          g.state = 'dropped';
          g.dropTimer = GIFT_DROP_RETURN_SEC;
          if (isHost) checkGiftScore(g);
        }
      } else {
        // 'home' or 'dropped'
        g.mesh.visible = true;
        g.mesh.position.set(g.pos.x, 0.12 + Math.sin(ageClock * 3.5) * 0.10, g.pos.z);
        g.mesh.rotation.y += dt * 1.4;
        if (g.state === 'dropped' && isHost) {
          g.dropTimer -= dt;
          if (g.dropTimer <= 0) resetGiftHome(g);
        }
        if (isHost && g.pickupLock <= 0) {
          for (const p of participants) {
            if (p.team !== thiefTeam) continue; // Own team CANNOT interact with own gift!
            if (Math.hypot(p.x - g.pos.x, p.z - g.pos.z) <= GIFT_PICKUP_R) {
              g.state = 'carried';
              g.carrierUid = p.uid;
              o.sound?.('gemPickup', g.pos, 0.9);
              if (p.uid === localUid()) o.notify?.('🎁 ВЫ ВЗЯЛИ ВРАЖЕСКИЙ ПОДАРОК! НЕСИТЕ НА СВОЮ БАЗУ!');
              break;
            }
          }
        }
      }
      // Update floating overhead gift beacon (Destraball-style!)
      if (g.beaconGroup) {
        const hideOwnCarried = g.state === 'carried' && g.carrierUid === localUid();
        g.beaconGroup.visible = !hideOwnCarried;
        if (!hideOwnCarried) {
          g.beaconGroup.position.set(g.pos.x, Math.max(0, g.pos.y), g.pos.z);
          if (g.beaconSprite) {
            const bob = Math.sin(ageClock * 3.8 + (g.team === 'blue' ? 0 : 1.8)) * 0.18;
            g.beaconSprite.position.y = 3.25 + bob;
          }
        }
      }
    }
    updateHud();
  }

  function tryBotThrowGift(b, canUlt = false) {
    if (!active || !b?.alive) return false;
    const uid = `bot_${b.index}`;
    const g =
      (gifts.blue.state === 'carried' && gifts.blue.carrierUid === uid) ? gifts.blue
        : (gifts.red.state === 'carried' && gifts.red.carrierUid === uid) ? gifts.red : null;
    if (!g) return false;
    const bTeam = b.team || 'red';
    const ownBaseZ = bTeam === 'blue' ? -GIFT_BASE_Z : GIFT_BASE_Z;
    const dx = 0 - b.g.position.x;
    const dz = ownBaseZ - b.g.position.z;
    const distToBase = Math.hypot(dx, dz);
    if (distToBase < 3.6) return false; // Already right next to own base — just walk it in!
    const dirX = dx / distToBase;
    const dirZ = dz / distToBase;
    const useUlt = !!canUlt && distToBase >= 7.5;
    const throwDist = Math.min(distToBase - 0.5, useUlt ? GIFT_ULT_THROW_DIST : GIFT_THROW_DIST);
    let tx = THREE.MathUtils.clamp(b.g.position.x + dirX * throwDist, -(GIFT_HALF_W - 1.2), GIFT_HALF_W - 1.2);
    let tz = THREE.MathUtils.clamp(b.g.position.z + dirZ * throwDist, -(GIFT_HALF_L - 1.2), GIFT_HALF_L - 1.2);
    // Avoid throwing directly inside a solid wall collider
    const blocked = arenaColliders.some((c) => Math.abs(tx - c.x) < c.hw + 0.55 && Math.abs(tz - c.z) < c.hd + 0.55);
    if (blocked) return false;
    launchGiftThrow(g, b.g.position.x, b.g.position.z, tx, tz, useUlt);
    o.sound?.('luxOrbThrow', b.g.position, 0.72);
    return useUlt ? 'ult' : 'normal';
  }

  function getMapFeatures() {
    const bushes = [];
    for (const b of bushBoxes) {
      if (!b.cut) bushes.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ });
    }
    return {
      halfW: GIFT_HALF_W,
      halfL: GIFT_HALF_L,
      walls: arenaColliders.filter((c) => c.hw < 10 && c.hd < 10),
      bushes,
      pickups: medkitPickups.map((pk) => ({ x: pk.x, z: pk.z, ready: pk.cd <= 0 })),
      blueGift: { x: gifts.blue.pos.x, z: gifts.blue.pos.z, state: gifts.blue.state },
      redGift: { x: gifts.red.pos.x, z: gifts.red.pos.z, state: gifts.red.state },
    };
  }

  function getBotObjective(botTeam, botUid) {
    if (!active) return null;
    const enemyGift = botTeam === 'blue' ? gifts.red : gifts.blue;
    if (enemyGift.state === 'carried' && enemyGift.carrierUid === botUid) {
      return { x: 0, z: botTeam === 'blue' ? -GIFT_BASE_Z : GIFT_BASE_Z, urgent: true };
    }
    return { x: enemyGift.pos.x, z: enemyGift.pos.z, urgent: true };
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
    const r2 = radius * radius;
    let hitCount = 0;
    const hitIds = [];
    for (const b of bushBoxes) {
      if (b.cut) continue;
      const cx = THREE.MathUtils.clamp(center.x, b.minX, b.maxX);
      const cz = THREE.MathUtils.clamp(center.z, b.minZ, b.maxZ);
      if ((center.x - cx) ** 2 + (center.z - cz) ** 2 <= r2) {
        applyBushDamage(b, dmg, new THREE.Vector3(b.cx, 0.65, b.cz));
        hitIds.push(b.id);
        hitCount++;
      }
    }
    if (syncMp && hitIds.length && o.isGuest?.()) o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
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
        applyBushDamage(b, dmg, new THREE.Vector3(b.cx, 0.65, b.cz));
        hitIds.push(b.id);
        hitCount++;
      }
    }
    if (syncMp && hitIds.length && o.isGuest?.()) o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
    return hitCount;
  }

  function setGraphics(tier = 'balanced') {
    graphicsTier = tier;
    tierUltraGroup.visible = tier === 'ultra';
    tierBalancedGroup.visible = tier === 'balanced';
    tierHighGroup.visible = tier === 'high';
    // On High, also show balanced snowdrifts/stars/aurora layers unless replaced — wait: let's keep balanced snowdrifts & stars visible on High too, while pines are exclusive per tier!
    if (tier === 'high') {
      tierBalancedGroup.visible = true;
      // Hide balanced pines so they don't overlap high pines
      for (const ch of tierBalancedGroup.children) {
        if (ch.userData?.isBalPine) ch.visible = false;
      }
    } else if (tier === 'balanced') {
      for (const ch of tierBalancedGroup.children) {
        if (ch.userData?.isBalPine) ch.visible = true;
      }
    }
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (bushSheafMesh) bushSheafMesh.visible = tier !== 'ultra';
    for (const b of bushBoxes) if (b.core) b.core.visible = tier === 'ultra' && !b.cut;
  }

  function getNetState() {
    if (!active) return null;
    const ser = (g) => [g.state, g.carrierUid || '', Number(g.pos.x.toFixed(2)), Number(g.pos.y.toFixed(2)), Number(g.pos.z.toFixed(2))];
    return {
      b: blueScore, r: redScore, t: Number(matchTimer.toFixed(1)), w: winnerTeam,
      bg: ser(gifts.blue), rg: ser(gifts.red),
      cb: bushBoxes.filter((b) => b.cut).map((b) => b.id),
    };
  }

  function applyNetState(st) {
    if (!st || !active) return;
    blueScore = Number(st.b) || 0;
    redScore = Number(st.r) || 0;
    if (Number.isFinite(st.t)) matchTimer = st.t;
    const applyG = (g, arr) => {
      if (!Array.isArray(arr)) return;
      g.state = arr[0] || 'home';
      g.carrierUid = arr[1] || null;
      g.pos.set(Number(arr[2]) || 0, Number(arr[3]) || 0, Number(arr[4]) || 0);
      g.mesh.position.copy(g.pos);
    };
    applyG(gifts.blue, st.bg);
    applyG(gifts.red, st.rg);
    if (Array.isArray(st.cb)) {
      const cutSet = new Set(st.cb);
      let ch = false;
      for (const b of bushBoxes) {
        if (cutSet.has(b.id) && !b.cut) { setBushCut(b, true, true); ch = true; }
      }
      if (ch) rebuildBushBoundary();
    }
    if (st.w && !winnerTeam) {
      winnerTeam = st.w;
      o.onMatchEnd?.(winnerTeam === o.myTeam(), 'gift3', `Победа в Краже подарков (${blueScore} : ${redScore})!`);
      // Update floating overhead gift beacon (Destraball-style!)
      if (g.beaconGroup) {
        const hideOwnCarried = g.state === 'carried' && g.carrierUid === localUid();
        g.beaconGroup.visible = !hideOwnCarried;
        if (!hideOwnCarried) {
          g.beaconGroup.position.set(g.pos.x, Math.max(0, g.pos.y), g.pos.z);
          if (g.beaconSprite) {
            const bob = Math.sin(ageClock * 3.8 + (g.team === 'blue' ? 0 : 1.8)) * 0.18;
            g.beaconSprite.position.y = 3.25 + bob;
          }
        }
      }
    }
    updateHud();
  }

  function activate(tier = 'balanced') {
    buildArenaOnce();
    setGraphics(tier);
    active = true;
    root.visible = true;
    resetMatchState();
    return { solids: arenaSolids, colliders: arenaColliders };
  }

  function deactivate() {
    active = false;
    root.visible = false;
    cameraBushRig.visible = false;
    carryVmBlue.visible = false;
    carryVmRed.visible = false;
    aimGroup.visible = false;
    aimingGift = false;
    ultThrowArmed = false;
  }

  return {
    activate,
    deactivate,
    setGraphics,
    resetMatchState,
    update,
    localHasGift,
    uidHasGift,
    botHasGift,
    getCarrySpeedMul,
    startAim,
    releaseAim,
    cancelAim,
    isAiming,
    armUltThrow,
    isUltArmed,
    throwCarriedGift,
    tryBotThrowGift,
    receiveGiftThrow,
    dropGiftFor,
    getBotObjective,
    getMapFeatures,
    isInBush,
    obscureBush,
    damageBushesInRadius,
    damageBushesAlongSegment,
    receiveBushDamage,
    getNetState,
    applyNetState,
    getScore: () => ({
      blue: blueScore,
      red: redScore,
      timer: matchTimer,
      blueGiftState: gifts.blue.state,
      redGiftState: gifts.red.state,
      winner: winnerTeam,
    }),
  };
}
