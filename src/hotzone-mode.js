// Hot Zone ("Захват зоны") mode & richly detailed 3D Twilight Cyber-Brawl Arena (21x33 180°-symmetric).
// Features:
// - 21x33 180°-symmetric map: 2 diagonal Hot Zones, central diagonal purple-brick & orange-crate barrier,
//   4 recessed L-shaped animated GLSL water ponds (non-standable; landing on water ejects cleanly to nearest
//   free dry floor space — NEVER into a wall!), 4 ornate golden spawn pillars, magenta energy barrels,
//   lush destructible bushes, 4 corner medkits, and 2 diagonal Spring Jump Pads.
// - 2 Hot Zones (each 0..50% per team, 0.5%/s = 1% per 2 s, total 0..100%):
//   Dim/muted radial semicircle while uncaptured; blazes brightly with glowing star-chevron pattern once captured (50%)!
//   Both teams gain % simultaneously when contested; first team to 100% wins immediately.
// - Spring Jump Pads ("Пружины"): stepping on a pad ALWAYS triggers it 1.0 s later (even if you walk off);
//   the piston shoots out and smoothly retracts back into the base, launching anyone standing on it by
//   exact distance = half map width (HZ_HALF_W = 27.3 m) in a parabolic arc straight into the opposite zone!
// - Full 4-tier graphics scaling ('ultra', 'fast', 'balanced', 'high') with a showcase High-graphics arena:
//   animated GLSL water caustics & shoreline foam, twilight aurora sky dome, stadium buttresses & banners,
//   glowing wall runes, floating spring chevron guides, rotating tower beacons, volumetric spotlights & fireflies!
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

export const HZ_TILE = 2.6;
export const HZ_COLS = 21;
export const HZ_ROWS = 33;
export const HZ_HALF_W = (HZ_COLS * HZ_TILE) / 2; // 27.3 m (full width = 54.6 m)
export const HZ_HALF_L = (HZ_ROWS * HZ_TILE) / 2; // 42.9 m
export const HZ_CEIL_Y = 20.5;
export const HZ_MAX_FOOT_Y = 18.8;
export const HZ_DURATION = 360; // 6-minute fallback timer
export const HZ_ZONE_RADIUS = 5.4 * 1.1; // +10% radius -> 5.94 m!
export const HZ_ZONE_MAX_PCT = 50; // 50% per zone -> 100% total across 2 zones
export const HZ_CAPTURE_RATE = 0.5 * 1.15; // +15% faster capture speed (0.575%/s)
export const HZ_SPRING_DIST = HZ_HALF_W; // Exact half of map width (27.3 m)
export const HZ_SPRING_PEAK_H = 10.6; // Clears walls & water pools cleanly
export const HZ_SPRING_FLIGHT_DUR = 1.08;
export const HZ_SPRING_ARM_DELAY = 1.0; // Always triggers 1.0 s after stepping on pad (even if you walk off!)
const HZ_SPRING_SNAP_DUR = 0.66; // 0.16 s snappy extension up + 0.50 s smooth retraction back down
const HZ_MEDKIT_RESPAWN = 25.0;

// Upper half (rows 0..15) + palindrome center row 16; rows 17..32 are exact 180° rotational mirror!
const HZ_UPPER_ROWS = [
  '.....................', //  0 (Red spawn line at row 1 cols 8, 10, 12)
  '..............BBBB...', //  1 (Top-right bush strip behind spawn water)
  'WW........GGGG.BBB...', //  2 (Top-left purple wall + 4 golden spawn fence pillars)
  'WW.........RC~~~.....', //  3 (Barrel + orange crate + top-right L-water)
  'WWW........C.~~~...WW', //  4 (Purple walls + orange crate + water + right accent block)
  'WWW........R.~~......', //  5 (Lower water leg + barrel)
  'B....................', //  6 (Small left flank bush accent)
  '..................BBB', //  7 (Right tall flank bush strip)
  '.....WW...........BBB', //  8 (Stepped purple cover behind upper spring pad)
  '....WWW..........BBBB', //  9 (Upper spring pad sits open at col 8, row 9.5)
  '...WW...BBBBB..WW.BBB', // 10 (Mid-upper bushes above central L-water + right 2x2 cover)
  '.......BBBB~~..WW.BBB', // 11 (Upper central L-water top bar + right 2x2 cover)
  '..........~~~......BB', // 12 (Upper central L-water body; Left Hot Zone open at col 4.5, row 14)
  '..........~~WW.......', // 13 (Center-top wall pillar)
  '..BBB......WWWCC.....', // 14 (Lush bush edge inside Left Hot Zone + central diagonal wall & orange crates)
  'CWBBBB...RWWW.CC.....', // 15 (Left rim crate/wall + bush edge + central diagonal wall)
  'WW.......WWW.......WW', // 16 (Exact palindrome center row)
];

export const HZ_GRID = [
  ...HZ_UPPER_ROWS,
  ...HZ_UPPER_ROWS.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const hzTileToWorld = (col, row) => ({
  x: (col - 10) * HZ_TILE,
  z: (16 - row) * HZ_TILE, // Row 0 = +41.6 (Red north), Row 16 = 0 (Center), Row 32 = -41.6 (Blue south)
});

export const HZ_ZONES = [
  { id: 0, label: 'ЗОНА A', x: -14.3, z: 5.2, radius: HZ_ZONE_RADIUS },
  { id: 1, label: 'ЗОНА B', x: 14.3, z: -5.2, radius: HZ_ZONE_RADIUS },
];

const DIAG = Math.SQRT1_2;
export const HZ_SPRINGS = [
  { id: 0, x: -5.2, z: 16.9, dirX: DIAG, dirZ: -DIAG },
  { id: 1, x: 5.2, z: -16.9, dirX: -DIAG, dirZ: DIAG },
];

// Map 2 ("Параллельная игра" / Parallel Plays from user reference — 21x33 180°-symmetric, NO springs!)
const HZ_UPPER_ROWS_MAP2 = [
  '........BBBBBB.....BB', //  0 (Top bush cluster + far-right flank bush)
  '........BBBBBB.....BB', //  1
  '..........WWWWW..RRBB', //  2 (Top purple wall strip + 2 orange barrels + right bush)
  '.......~~~~~........B', //  3 (Top L-shaped water pool horizontal bar)
  '.......~~~~~.........', //  4
  '.......~~~W..........', //  5 (Water vertical leg + hugging purple wall)
  'WW.....~~~W..........', //  6 (Far-left 2x2 wall + water leg + wall)
  'WW....WWWWW....WW....', //  7 (Wall under water + top-right Hot Zone 3-block L-cover!)
  '.....BBBBB......W....', //  8 (Mid-left bush strip + zone cover leg)
  'BBBB.BBBBB...........', //  9 (Left flank bush + mid bush)
  'BBBB....CC...........', // 10 (Left flank bush + 2 yellow cones/crates)
  'WBBB.................', // 11 (Left stepped wall embedded in bush)
  'WWBB.........RR....WW', // 12 (Left stepped wall + 2 orange barrels below top-right zone + right 2x2 wall)
  'WBBB.CGGC..........WW', // 13 (Upper-mid 4-tile barrier: cactus/crate + yellow-striped barriers!)
  'BBB..................', // 14 (Left bush taper)
  'BBB................BB', // 15 (Right bush starts mirroring)
  'BB.................BB', // 16 (Exact palindrome center row)
];

export const HZ_GRID_MAP2 = [
  ...HZ_UPPER_ROWS_MAP2,
  ...HZ_UPPER_ROWS_MAP2.slice(0, 16)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const HZ_ZONES_MAP2 = [
  { id: 0, label: 'ЗОНА A', x: 14.3, z: 19.5, radius: HZ_ZONE_RADIUS },
  { id: 1, label: 'ЗОНА B', x: -14.3, z: -19.5, radius: HZ_ZONE_RADIUS },
];

export const HZ_MAPS = {
  map1: { id: 'map1', name: 'Пружины', grid: HZ_GRID, zones: HZ_ZONES, springs: HZ_SPRINGS },
  map2: { id: 'map2', name: 'Параллельная игра', grid: HZ_GRID_MAP2, zones: HZ_ZONES_MAP2, springs: [] },
};

// ── HIGH-DETAIL PROCEDURAL TEXTURES ──
function createTwilightFloorTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#594d7a', '#4b406b'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      const ox = x * 256, oy = y * 256;
      const grad = g.createLinearGradient(ox, oy, ox + 256, oy + 256);
      grad.addColorStop(0, cols[(x + y) % 2]);
      grad.addColorStop(0.65, (x + y) % 2 === 0 ? '#504471' : '#433862');
      grad.addColorStop(1, (x + y) % 2 === 0 ? '#473c66' : '#3b3157');
      g.fillStyle = grad;
      g.fillRect(ox, oy, 256, 256);

      // Subtle inner inset stone bevel & specular top edge
      g.strokeStyle = 'rgba(18, 12, 34, 0.36)';
      g.lineWidth = 6;
      g.strokeRect(ox + 3, oy + 3, 250, 250);
      g.strokeStyle = 'rgba(196, 174, 255, 0.14)';
      g.lineWidth = 3;
      g.strokeRect(ox + 12, oy + 12, 232, 232);
      g.fillStyle = 'rgba(210, 190, 255, 0.08)';
      g.fillRect(ox + 12, oy + 12, 232, 12);

      // Subtle twilight stone speckles & etched corner diamond filigree
      for (let k = 0; k < 28; k++) {
        const px = ox + ((k * 71 + y * 97) % 226) + 14;
        const py = oy + ((k * 109 + x * 53) % 226) + 14;
        g.fillStyle = k % 3 === 0 ? 'rgba(205, 185, 255, 0.10)' : 'rgba(20, 12, 38, 0.15)';
        g.fillRect(px, py, k % 4 === 0 ? 7 : 4, 4);
      }
      g.save();
      g.translate(ox + 128, oy + 128);
      g.rotate(Math.PI / 4);
      g.strokeStyle = 'rgba(185, 160, 255, 0.09)';
      g.lineWidth = 3;
      g.strokeRect(-26, -26, 52, 52);
      g.restore();
    }
  }
  // Subtle illuminated diamond node at tile junction
  g.save();
  g.translate(256, 256);
  g.rotate(Math.PI / 4);
  g.fillStyle = 'rgba(155, 130, 240, 0.22)';
  g.fillRect(-10, -10, 20, 20);
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(HZ_COLS / 2, HZ_ROWS / 2);
  return tex;
}

function createPurpleBlockTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ce82c4');
  grad.addColorStop(0.22, '#b064a8');
  grad.addColorStop(0.76, '#844282');
  grad.addColorStop(1, '#58265c');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Masonry brick courses with highlights & mortar grooves
  const rows = [0, 128, 256, 384];
  for (let r = 0; r < rows.length; r++) {
    const y = rows[r];
    g.strokeStyle = 'rgba(42, 12, 48, 0.45)';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    g.fillStyle = 'rgba(255, 224, 255, 0.14)';
    g.fillRect(10, y + 6, 492, 10);
    const off = (r % 2) * 128;
    for (let x = off; x < 512; x += 256) {
      g.strokeStyle = 'rgba(42, 12, 48, 0.36)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 128);
      g.stroke();
    }
  }
  // Outer carved bevel frame
  g.strokeStyle = 'rgba(255, 210, 252, 0.38)';
  g.lineWidth = 14;
  g.strokeRect(18, 18, 476, 476);
  g.strokeStyle = 'rgba(38, 12, 46, 0.62)';
  g.lineWidth = 16;
  g.strokeRect(6, 6, 500, 500);

  // Center subtle amethyst crest inlay
  g.save();
  g.translate(256, 256);
  g.rotate(Math.PI / 4);
  g.strokeStyle = 'rgba(255, 195, 252, 0.25)';
  g.lineWidth = 6;
  g.strokeRect(-42, -42, 84, 84);
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrangeCrateTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ffa54c');
  grad.addColorStop(0.5, '#ef7522');
  grad.addColorStop(1, '#b5490e');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  // Recessed wooden planks
  for (let i = 1; i < 6; i++) {
    g.strokeStyle = 'rgba(98, 34, 6, 0.36)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(40, i * 85);
    g.lineTo(472, i * 85);
    g.stroke();
  }
  // Heavy outer wooden frame & metallic corner braces
  g.strokeStyle = '#682406';
  g.lineWidth = 26;
  g.strokeRect(13, 13, 486, 486);
  g.strokeStyle = '#ffcf86';
  g.lineWidth = 10;
  g.strokeRect(38, 38, 436, 436);
  // Cross brace
  g.strokeStyle = 'rgba(105, 36, 8, 0.45)';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(46, 46);
  g.lineTo(466, 466);
  g.moveTo(466, 46);
  g.lineTo(46, 466);
  g.stroke();
  // Corner iron rivets
  g.fillStyle = '#3b241c';
  for (const [rx, ry] of [[56, 56], [456, 56], [56, 456], [456, 456]]) {
    g.beginPath();
    g.arc(rx, ry, 11, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpringPadTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  const bg = g.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#3e507c');
  bg.addColorStop(0.5, '#2b385c');
  bg.addColorStop(1, '#1c2640');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);
  // Brushed industrial border & recessed hazard chevrons
  g.strokeStyle = '#121a2e';
  g.lineWidth = 34;
  g.strokeRect(17, 17, 478, 478);
  g.strokeStyle = '#7997d4';
  g.lineWidth = 10;
  g.strokeRect(46, 46, 420, 420);

  // Corner hex bolts with cyan rim
  for (const [bx, by] of [[74, 74], [438, 74], [74, 438], [438, 438]]) {
    g.fillStyle = '#48d6ff';
    g.beginPath();
    g.arc(bx, by, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1b2640';
    g.beginPath();
    g.arc(bx, by, 8, 0, Math.PI * 2);
    g.fill();
  }

  // Bold illuminated golden-yellow directional arrow pointing UP on canvas (maps to launch direction)
  g.save();
  g.translate(256, 256);
  g.shadowColor = 'rgba(255, 215, 40, 0.92)';
  g.shadowBlur = 32;
  const arrGrad = g.createLinearGradient(0, -165, 0, 155);
  arrGrad.addColorStop(0, '#fff27a');
  arrGrad.addColorStop(0.45, '#ffd724');
  arrGrad.addColorStop(1, '#f09c0e');
  g.fillStyle = arrGrad;
  g.strokeStyle = '#5e3400';
  g.lineWidth = 16;
  g.beginPath();
  g.moveTo(0, -168);
  g.lineTo(134, -22);
  g.lineTo(62, -22);
  g.lineTo(62, 152);
  g.lineTo(-62, 152);
  g.lineTo(-62, -22);
  g.lineTo(-134, -22);
  g.closePath();
  g.fill();
  g.stroke();

  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255, 254, 220, 0.55)';
  g.beginPath();
  g.moveTo(0, -132);
  g.lineTo(84, -44);
  g.lineTo(28, -44);
  g.lineTo(28, 108);
  g.lineTo(-28, 108);
  g.lineTo(-28, -44);
  g.lineTo(-84, -44);
  g.closePath();
  g.fill();
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTwilightBushTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const bg = g.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, '#1f915e');
  bg.addColorStop(1, '#105c40');
  g.fillStyle = bg;
  g.fillRect(0, 0, 128, 128);
  const shades = ['#2ec47c', '#1fa666', '#167f52', '#47df92'];
  for (let i = 0; i < 48; i++) {
    g.fillStyle = shades[i % shades.length];
    const x = (i * 29) % 128;
    const y = (i * 47) % 128;
    g.beginPath();
    g.ellipse(x, y, 8 + (i % 5), 14 + (i % 6), ((i % 7) - 3) * 0.25, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ── ANIMATED GLSL WATER SHADER (Caustics, Gentle Ripples, Shoreline Foam & Sky Specular!) ──
function createWaterShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uQuality: { value: 2 },
    },
    vertexShader: `
      varying vec2 vWorldXZ;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uQuality;
      varying vec2 vWorldXZ;
      varying vec2 vUv;

      void main() {
        vec2 p = vWorldXZ * 0.85;
        float t = uTime * 1.4;
        // Layered flowing caustic waves
        float w1 = sin(p.x * 2.4 + t + sin(p.y * 1.9 - t * 0.7));
        float w2 = cos(p.y * 2.7 - t * 1.15 + cos(p.x * 2.1 + t * 0.6));
        float caustic = smoothstep(0.35, 1.0, (w1 * w2) * 0.5 + 0.5);

        vec3 deepWater = vec3(0.05, 0.44, 0.78);
        vec3 midWater = vec3(0.14, 0.70, 0.96);
        vec3 brightFoam = vec3(0.76, 0.96, 1.00);

        vec3 col = mix(deepWater, midWater, 0.52 + 0.22 * sin(p.x + p.y + t * 0.5));
        if (uQuality >= 1.0) {
          col = mix(col, brightFoam, caustic * (uQuality >= 3.0 ? 0.36 : 0.22));
        }
        // Soft shoreline foam along tile edge
        float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float foam = smoothstep(0.11, 0.02, edge) * (0.55 + 0.45 * sin(uTime * 3.0 + (p.x + p.y) * 3.0));
        col = mix(col, brightFoam, foam * (uQuality >= 2.0 ? 0.48 : 0.20));

        // High-tier subtle crystalline twilight specular glint
        if (uQuality >= 3.0) {
          float glint = pow(max(0.0, sin(p.x * 5.2 + t * 1.8) * cos(p.y * 4.8 - t * 1.4)), 6.0);
          col += vec3(0.88, 0.96, 1.0) * glint * 0.55;
        }

        gl_FragColor = vec4(col, 0.90);
      }
    `,
  });
}

// ── CUSTOM RADIAL SEMICIRCLE SHADER FOR HOT ZONES ──
// Matches reference image 2:
//  - Uncaptured half (< 50%): noticeably DIM & muted dark blue/red ring with subtle progress fill
//  - Captured half (50/50%): BLAZING bright neon cyan-blue / neon crimson-red band with glowing star-chevron motif!
function createZoneShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uBlueProg: { value: 0 }, // 0..1
      uRedProg: { value: 0 },  // 0..1
      uBlueActive: { value: 0 },
      uRedActive: { value: 0 },
      uQuality: { value: 2 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBlueProg;
      uniform float uRedProg;
      uniform float uBlueActive;
      uniform float uRedActive;
      uniform float uQuality;
      varying vec2 vUv;

      const float PI = 3.14159265;

      // Crisp 4-point star emblem along the captured neon band (matches Reference Image 2!)
      float starMotif(float uAng, float uRad) {
        float cell = fract(uAng * 5.0) - 0.5;
        float dr = (uRad - 0.5) * 2.0;
        float da = cell * 2.2;
        float diamond = abs(da) + abs(dr);
        float crossS = min(abs(da), abs(dr));
        float star = smoothstep(0.62, 0.12, diamond) + smoothstep(0.28, 0.04, crossS) * smoothstep(0.78, 0.20, diamond);
        return clamp(star, 0.0, 1.0);
      }

      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;

        // Top semicircle [0, PI] = Blue, Bottom semicircle [-PI, 0] = Red
        float ang = atan(vUv.y, vUv.x);
        bool isBlueHalf = ang >= 0.0;
        float frac = isBlueHalf ? (ang / PI) : (-ang / PI);

        float prog = isBlueHalf ? uBlueProg : uRedProg;
        float act = isBlueHalf ? uBlueActive : uRedActive;
        bool captured = prog >= 0.999;

        // Distinct DIM uncaptured palette vs BLAZING BRIGHT captured palette!
        vec3 dimTrack = isBlueHalf ? vec3(0.11, 0.19, 0.30) : vec3(0.30, 0.13, 0.18);
        vec3 dimFill  = isBlueHalf ? vec3(0.18, 0.44, 0.68) : vec3(0.62, 0.22, 0.30);
        vec3 capCore  = isBlueHalf ? vec3(0.20, 0.84, 1.00) : vec3(1.00, 0.26, 0.40);
        vec3 capHot   = isBlueHalf ? vec3(0.72, 0.98, 1.00) : vec3(1.00, 0.74, 0.80);

        // Soft translucent inner floor disc
        float innerDisc = smoothstep(0.81, 0.76, r);
        vec3 col = mix(vec3(0.16, 0.26, 0.44), isBlueHalf ? vec3(0.18, 0.56, 0.88) : vec3(0.72, 0.20, 0.32), captured ? 0.55 : 0.14);
        float alpha = innerDisc * (captured ? 0.28 : 0.15);

        // Subtle inner target ring
        float midRing = smoothstep(0.028, 0.0, abs(r - 0.50));
        alpha += midRing * (captured ? 0.24 : 0.10);
        col = mix(col, captured ? capHot : vec3(0.45, 0.62, 0.82), midRing * 0.55);

        // Radial wedge inside the semicircle
        float filledAngle = smoothstep(prog + 0.006, prog - 0.006, frac);
        if (prog > 0.002 && r < 0.79) {
          vec3 wedgeCol = captured ? capCore : dimFill;
          float wave = (act > 0.5 && uQuality >= 1.0) ? (0.06 + 0.06 * sin(r * 16.0 - uTime * 6.0)) : 0.0;
          float wedgeAlpha = filledAngle * (captured ? 0.32 : (0.11 + act * 0.09 + wave));
          col = mix(col, wedgeCol, clamp(wedgeAlpha * 2.4, 0.0, 0.85));
          alpha = max(alpha, wedgeAlpha + (captured ? 0.12 : 0.06));
        }

        // Outer semicircle progress band (r in 0.80 .. 0.96)
        float ringMask = smoothstep(0.78, 0.81, r) * smoothstep(0.985, 0.955, r);
        if (ringMask > 0.001) {
          float pulse = act > 0.5 ? (0.5 + 0.5 * sin(uTime * 8.0)) : 0.0;
          vec3 rimCol;
          float rimAlpha;

          if (captured) {
            // BLAZING BRIGHT CAPTURED HALF with diagonal chevron & glowing star emblems!
            float uRad = clamp((r - 0.80) / 0.16, 0.0, 1.0);
            float chev = 0.5 + 0.5 * sin((frac * 22.0 - uTime * 1.4) + uRad * 3.5);
            float star = starMotif(frac - uTime * 0.04, uRad);
            float shimmer = 0.88 + 0.12 * sin(uTime * 5.0 + frac * 6.28);
            rimCol = mix(capCore, capHot, chev * 0.32 + star * 0.75) * shimmer;
            // Bright luminous inner & outer rim highlights
            float edgeGlow = smoothstep(0.20, 0.0, uRad) + smoothstep(0.80, 1.0, uRad);
            rimCol += capHot * edgeGlow * 0.32;
            rimAlpha = 0.97 * ringMask;
          } else {
            // DIM / MUTED UNCAPTURED HALF (clear progress sweep without bright captured glow!)
            vec3 activeSweep = mix(dimFill, capCore, act * (0.28 + 0.22 * pulse));
            rimCol = mix(dimTrack, activeSweep, filledAngle);
            // Crisp leading tick at the moving progress frontier
            float tipDist = abs(frac - prog);
            float tipGlow = (prog > 0.004) ? exp(-tipDist * 48.0) * (0.45 + 0.35 * pulse) : 0.0;
            rimCol += (isBlueHalf ? vec3(0.55, 0.88, 1.0) : vec3(1.0, 0.62, 0.68)) * tipGlow * 0.65;
            rimAlpha = mix(0.42, 0.68 + act * 0.12, filledAngle) * ringMask;
          }

          col = mix(col, rimCol, ringMask);
          alpha = max(alpha, rimAlpha);
        }

        // Soft glowing outer aura strictly brighter on the CAPTURED half!
        float outerGlow = smoothstep(0.055, 0.0, abs(r - 0.96));
        if (captured) {
          col = mix(col, capHot, outerGlow * 0.85);
          alpha = max(alpha, outerGlow * 0.92);
        } else {
          col = mix(col, dimTrack * 1.35, outerGlow * 0.45);
          alpha = max(alpha, outerGlow * (0.30 + act * 0.20));
        }

        // Crisp divider notches at angle = 0 and PI separating Blue & Red semicircles
        float sepTick = smoothstep(0.030, 0.010, abs(vUv.y)) * smoothstep(0.77, 0.81, r) * smoothstep(0.99, 0.96, r);
        col = mix(col, vec3(0.95, 0.98, 1.0), sepTick * 0.88);
        alpha = max(alpha, sepTick * 0.92);

        // Sonar capture ripple on balanced/high tiers while actively capturing
        if (act > 0.5 && uQuality >= 2.0) {
          float rippleR = fract(uTime * 0.80) * 0.78;
          float ripple = smoothstep(0.042, 0.0, abs(r - rippleR)) * (1.0 - rippleR / 0.78);
          col += capHot * ripple * 0.52;
          alpha = max(alpha, ripple * 0.48);
        }

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
      }
    `,
  });
}

// High-tier Twilight Aurora Sky Dome shader
function createTwilightSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 horizon = vec3(0.24, 0.14, 0.42);
        vec3 midSky  = vec3(0.11, 0.07, 0.24);
        vec3 zenith  = vec3(0.04, 0.03, 0.12);
        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.38, h));
        col = mix(col, zenith, smoothstep(0.32, 0.88, h));

        // Subtle flowing purple-cyan twilight aurora ribbon
        float ang = atan(vDir.z, vDir.x);
        float ribbon = sin(ang * 3.0 + uTime * 0.25) * 0.09 + 0.36;
        float aur = exp(-pow((h - ribbon) * 8.5, 2.0)) * (0.55 + 0.45 * sin(ang * 5.0 - uTime * 0.4));
        vec3 aurCol = mix(vec3(0.25, 0.85, 1.0), vec3(0.86, 0.32, 1.0), 0.5 + 0.5 * sin(ang * 2.0));
        col += aurCol * aur * 0.28;

        // Crisp twinkling stars in upper sky
        if (h > 0.12) {
          vec2 grid = floor(vec2(ang * 36.0, h * 48.0));
          float rnd = hash(grid);
          if (rnd > 0.965) {
            float tw = 0.55 + 0.45 * sin(uTime * 3.5 + rnd * 90.0);
            col += vec3(0.92, 0.95, 1.0) * tw * smoothstep(0.12, 0.30, h) * 0.85;
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

// Floating 3D zone status sprite above each zone
function createZoneBadge(label) {
  if (typeof document === 'undefined') {
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true }));
    return { sprite: spr, update: () => {} };
  }
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(4.1, 1.54, 1);
  sprite.renderOrder = 32;
  sprite.raycast = () => {};

  let lastKey = '';
  function update(bPct, rPct, bAct, rAct) {
    const bi = Math.min(HZ_ZONE_MAX_PCT, Math.floor(bPct + 1e-4));
    const ri = Math.min(HZ_ZONE_MAX_PCT, Math.floor(rPct + 1e-4));
    const key = `${bi}|${ri}|${bAct ? 1 : 0}|${rAct ? 1 : 0}`;
    if (key === lastKey || !g) return;
    lastKey = key;

    g.clearRect(0, 0, 256, 96);
    g.fillStyle = 'rgba(14, 10, 28, 0.78)';
    g.strokeStyle = bAct && rAct ? '#e879f9' : bAct ? '#38b6ff' : rAct ? '#ff4d6a' : 'rgba(180, 195, 240, 0.5)';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect?.(8, 8, 240, 80, 18) ?? g.rect(8, 8, 240, 80);
    g.fill();
    g.stroke();

    g.font = '800 20px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#e2e8ff';
    g.fillText(label, 128, 33);

    g.font = '900 28px system-ui, sans-serif';
    g.fillStyle = bi >= HZ_ZONE_MAX_PCT ? '#7ff5ff' : '#38b6ff';
    g.textAlign = 'right';
    g.fillText(bi >= HZ_ZONE_MAX_PCT ? '50% ✓' : `${bi}%`, 116, 72);

    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.textAlign = 'center';
    g.fillText('|', 128, 70);

    g.fillStyle = ri >= HZ_ZONE_MAX_PCT ? '#ff9db0' : '#ff4d6a';
    g.textAlign = 'left';
    g.fillText(ri >= HZ_ZONE_MAX_PCT ? '50% ✓' : `${ri}%`, 140, 72);

    tex.needsUpdate = true;
  }
  update(0, 0, false, false);
  return { sprite, update };
}

function segIntersectsBox3D(a, b, minX, maxX, minY, maxY, minZ, maxZ) {
  let tmin = 0;
  let tmax = 1;
  const checkAxis = (p0, p1, lo, hi) => {
    const d = p1 - p0;
    if (Math.abs(d) < 1e-8) return p0 >= lo && p0 <= hi;
    let t1 = (lo - p0) / d;
    let t2 = (hi - p0) / d;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    return tmin <= tmax;
  };
  if (!checkAxis(a.x, b.x, minX, maxX)) return null;
  if (!checkAxis(a.y, b.y, minY, maxY)) return null;
  if (!checkAxis(a.z, b.z, minZ, maxZ)) return null;
  return tmin;
}

function segHitsBox2D(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
  let tmin = 0;
  let tmax = 1;
  const dx = bx - ax;
  const dz = bz - az;
  if (Math.abs(dx) < 1e-8) {
    if (ax < minX || ax > maxX) return false;
  } else {
    let t1 = (minX - ax) / dx;
    let t2 = (maxX - ax) / dx;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dz) < 1e-8) {
    if (az < minZ || az > maxZ) return false;
  } else {
    let t1 = (minZ - az) / dz;
    let t2 = (maxZ - az) / dz;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return true;
}

export function createHotZoneMode(o) {
  const root = new THREE.Group();
  root.name = 'HotZoneArena';
  root.visible = false;
  o.scene.add(root);

  const tierFastGroup = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(tierFastGroup, tierBalancedGroup, tierHighGroup);

  const arenaSolids = [];
  const arenaColliders = [];
  const obstacleColliders = []; // All obstacles (walls + water)
  const solidWallColliders = []; // Strictly non-water walls/crates/pillars/barrels (for safe dry-space water ejection!)
  const waterRects = [];
  const bushBoxes = [];
  const medkitPickups = [];

  let built = false;
  let active = false;
  let currentTier = 'balanced';
  let ageClock = 0;

  let bushMoundMesh = null;
  let bushMoundMat = null;
  let stalkFieldMesh = null;
  let stalkFieldMat = null;
  let bushWallMesh = null;
  let bushWallMat = null;
  let bushBorderLine = null;
  let bushEdgeStalkMesh = null;
  let bushEdgeStalkMat = null;
  let stalkMaxCount = 0;

  let waterShaderMat = null;
  let skyShaderMat = null;
  const highMoteMeshes = [];
  const spotlightHalos = [];
  const rotatingBeacons = [];
  const goldFinials = [];
  const springGuides = [];

  // Inside-bush visibility fog rig (matches Destraball/Bounty lush green foliage!)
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

  let activeMapId = 'map1';
  let builtMapId = null;

  // ── HOT ZONE CAPTURE STATE ──
  const zones = [];
  let winnerTeam = null;

  // ── SPRING JUMP PADS STATE ──
  const springs = [];
  function loadMapEntities(mapId) {
    const cfg = HZ_MAPS[mapId] || HZ_MAPS.map1;
    zones.length = 0;
    for (const z of cfg.zones) {
      zones.push({
        ...z,
        blue: 0,
        red: 0,
        blueActive: false,
        redActive: false,
        blueDoneNotified: false,
        redDoneNotified: false,
        shaderMat: null,
        curtainMat: null,
        curtainMesh: null,
        badge: null,
        motes: [],
      });
    }
    springs.length = 0;
    for (const sp of cfg.springs) {
      const tx = THREE.MathUtils.clamp(sp.x + sp.dirX * HZ_SPRING_DIST, -(HZ_HALF_W - 1.2), HZ_HALF_W - 1.2);
      const tz = THREE.MathUtils.clamp(sp.z + sp.dirZ * HZ_SPRING_DIST, -(HZ_HALF_L - 1.2), HZ_HALF_L - 1.2);
      springs.push({
        ...sp,
        targetX: tx,
        targetZ: tz,
        armTimer: 0,    // ALWAYS counts down 1.0 s -> 0 once triggered (even if player leaves pad!)
        snapTimer: 0,   // 0.66 s: crisp extension up + smooth retraction down
        cooldown: 0,
        topDeck: null,
        coilMesh: null,
        ringMat: null,
        ringMesh: null,
        glowMat: null,
      });
    }
  }
  loadMapEntities('map1');
  const entitySpringCd = new Map();

  // Shared materials
  const floorTex = createTwilightFloorTexture();
  const wallTex = createPurpleBlockTexture();
  const crateTex = createOrangeCrateTexture();
  const springTex = createSpringPadTexture();
  const bushTex = createBushLeafTexture();
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

  const floorMat = new THREE.MeshStandardMaterial({
    color: floorTex ? 0xffffff : 0x524670,
    map: floorTex || null,
    roughness: 0.78,
    metalness: 0.10,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallTex ? 0xffffff : 0x9b5695,
    map: wallTex || null,
    roughness: 0.52,
    metalness: 0.14,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: 0xd992d2,
    roughness: 0.40,
    metalness: 0.16,
  });
  const wallPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x3b1c48,
    roughness: 0.70,
    metalness: 0.22,
  });
  const wallRuneMat = new THREE.MeshBasicMaterial({
    color: 0xe272ff,
    transparent: true,
    opacity: 0.78,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    color: crateTex ? 0xffffff : 0xeb7222,
    map: crateTex || null,
    roughness: 0.48,
    metalness: 0.10,
  });
  const crateTrimMat = new THREE.MeshStandardMaterial({
    color: 0x5c2b12,
    roughness: 0.55,
    metalness: 0.42,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffc436,
    roughness: 0.26,
    metalness: 0.56,
    emissive: 0x4d3000,
    emissiveIntensity: 0.35,
  });
  const goldBaseMat = new THREE.MeshStandardMaterial({
    color: 0x703e1c,
    roughness: 0.68,
    metalness: 0.18,
  });
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0xc93e8c,
    roughness: 0.38,
    metalness: 0.22,
  });
  const barrelHoopMat = new THREE.MeshStandardMaterial({
    color: 0x441c42,
    roughness: 0.36,
    metalness: 0.60,
  });
  const borderWallMat = new THREE.MeshStandardMaterial({
    color: 0x261842,
    roughness: 0.68,
    metalness: 0.24,
  });
  const borderTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7e5ec0,
    roughness: 0.42,
    metalness: 0.36,
  });
  const waterRimMat = new THREE.MeshStandardMaterial({
    color: 0xb86238,
    roughness: 0.66,
    metalness: 0.10,
  });
  const waterBedMat = new THREE.MeshStandardMaterial({
    color: 0x072d52,
    roughness: 0.90,
  });
  const bushBoxMat = new THREE.MeshStandardMaterial({
    color: 0x1b6e28,
    map: bushTex || null,
    roughness: 0.85,
  });

  function registerSolid(mesh) {
    arenaSolids.push(mesh);
    return mesh;
  }

  function addBoxCollider(x, z, hw, hd, y0 = 0, y1 = 3.2, isWater = false) {
    const c = { x, z, hw, hd, y0, y1, isWater };
    arenaColliders.push(c);
    obstacleColliders.push(c);
    if (!isWater) solidWallColliders.push(c);
    return c;
  }

  // ── REAL WATER DETECTION & SAFE DRY-SPACE EJECTION (NEVER INTO A WALL!) ──
  function isInWater(x, z, pad = 0.42) {
    if (!active) return false;
    for (const w of waterRects) {
      if (Math.abs(x - w.x) < w.hw + pad && Math.abs(z - w.z) < w.hd + pad) return true;
    }
    return false;
  }

  function isDryFreeSpace(x, z, pad = 0.46) {
    if (Math.abs(x) > HZ_HALF_W - pad - 0.25 || Math.abs(z) > HZ_HALF_L - pad - 0.25) return false;
    for (const w of waterRects) {
      if (Math.abs(x - w.x) < w.hw + pad && Math.abs(z - w.z) < w.hd + pad) return false;
    }
    for (const c of solidWallColliders) {
      if (Math.abs(x - c.x) < c.hw + pad + 0.06 && Math.abs(z - c.z) < c.hd + pad + 0.06) return false;
    }
    return true;
  }

  function pushOutOfWater(x, z, pad = 0.46) {
    if (!active || !isInWater(x, z, pad)) return null;
    // Search expanding rings around (x, z) for the closest open dry floor (NEVER inside a wall or water!)
    const angles = 24;
    for (let r = 0.35; r <= 9.5; r += 0.35) {
      let best = null;
      let bestD2 = Infinity;
      for (let k = 0; k < angles; k++) {
        const a = (k / angles) * Math.PI * 2;
        const cx = x + Math.cos(a) * r;
        const cz = z + Math.sin(a) * r;
        if (!isDryFreeSpace(cx, cz, pad)) continue;
        const d2 = (cx - x) * (cx - x) + (cz - z) * (cz - z);
        if (d2 < bestD2) {
          bestD2 = d2;
          best = { x: cx, z: cz };
        }
      }
      if (best) return best;
    }
    return { x: 0, z: z >= 0 ? 18 : -18 };
  }

  function buildArenaOnce() {
    if (built && builtMapId === activeMapId) return;
    if (built && builtMapId !== activeMapId) {
      // Cleanly clear previous map geometry & state when switching Hot Zone maps!
      for (const ch of [...root.children]) {
        if (ch !== tierMediumGroup && ch !== tierHighGroup) root.remove(ch);
      }
      tierMediumGroup.clear();
      tierHighGroup.clear();
      arenaSolids.length = 0;
      arenaColliders.length = 0;
      waterRects.length = 0;
      bushBoxes.length = 0;
      medkitPickups.length = 0;
      beaconBeams.length = 0;
      floatingArrows.length = 0;
      bushBoundaryMesh = null;
      bushPerimeterMesh = null;
      bushEdgeStalksMesh = null;
      bushMoundMesh = null;
      bushSheafMesh = null;
      bushCutStumpMesh = null;
      loadMapEntities(activeMapId);
    }
    built = true;
    builtMapId = activeMapId;
    const activeGrid = (HZ_MAPS[activeMapId] || HZ_MAPS.map1).grid;

    waterShaderMat = createWaterShaderMaterial();

    // 1. Floor slab
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HZ_HALF_W * 2 + 2, HZ_HALF_L * 2 + 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(registerSolid(floor));

    // Team spawn pads (Blue -Z, Red +Z)
    for (const [side, col] of [[-1, 0x38b6ff], [1, 0xff4d6a]]) {
      for (const sx of [-5.2, 0, 5.2]) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.32, 24),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(sx, 0.03, side * 39.0);
        ring.raycast = () => {};
        root.add(ring);
      }
    }

    // 2. Perimeter Arena Walls
    const perimH = 8.4;
    const perimSpecs = [
      [0, -(HZ_HALF_L + 0.7), HZ_HALF_W * 2 + 2.8, perimH, 1.4],
      [0, HZ_HALF_L + 0.7, HZ_HALF_W * 2 + 2.8, perimH, 1.4],
      [-(HZ_HALF_W + 0.7), 0, 1.4, perimH, HZ_HALF_L * 2 + 2.8],
      [HZ_HALF_W + 0.7, 0, 1.4, perimH, HZ_HALF_L * 2 + 2.8],
    ];
    for (const [x, z, w, h, d] of perimSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), borderWallMat);
      m.position.set(x, h / 2, z);
      m.receiveShadow = true;
      root.add(registerSolid(m));
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.45, d + 0.1), borderTrimMat);
      trim.position.set(x, h + 0.2, z);
      trim.raycast = () => {};
      root.add(trim);
    }

    // Invisible ceiling for grappling hooks
    const ceilMesh = new THREE.Mesh(
      new THREE.BoxGeometry(HZ_HALF_W * 2 + 6, 0.8, HZ_HALF_L * 2 + 6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    ceilMesh.position.set(0, HZ_CEIL_Y + 0.4, 0);
    ceilMesh.userData.isCeiling = true;
    root.add(registerSolid(ceilMesh));

    // Twilight arena hemisphere fill
    root.add(new THREE.HemisphereLight(0xd4e2ff, 0x3b2762, 0.62));

    // 3. Parse 21x33 Grid (Walls, Crates, Gold Fence Pillars, Magenta Barrels, Recessed Water, Bushes)
    const wallH = 3.2;
    const crateH = 2.8;
    const wallGeo = new THREE.BoxGeometry(HZ_TILE, wallH, HZ_TILE);
    const wallCapGeo = new THREE.BoxGeometry(HZ_TILE + 0.10, 0.24, HZ_TILE + 0.10);
    const wallPlinthGeo = new THREE.BoxGeometry(HZ_TILE + 0.08, 0.28, HZ_TILE + 0.08);
    const wallRuneGeo = new THREE.BoxGeometry(HZ_TILE + 0.04, 0.11, HZ_TILE + 0.04);
    const crateGeo = new THREE.BoxGeometry(HZ_TILE * 0.94, crateH, HZ_TILE * 0.94);
    const crateCapGeo = new THREE.BoxGeometry(HZ_TILE * 0.98, 0.18, HZ_TILE * 0.98);
    const barrelGeo = new THREE.CylinderGeometry(0.92, 0.96, 2.25, 16);
    const barrelHoopGeo = new THREE.TorusGeometry(0.95, 0.075, 6, 18);
    const bushCoreGeo = new THREE.BoxGeometry(HZ_TILE * 0.46, 1.88, HZ_TILE * 0.46);
    const cutStumpMat = new THREE.MeshStandardMaterial({ color: 0x164a1a, roughness: 0.92 });
    const cutStemMat = new THREE.MeshStandardMaterial({ color: 0x28782e, roughness: 0.85 });
    const moundGeo = buildOrganicBushMoundGeometry();

    const waterGridSet = new Set();
    for (let r = 0; r < HZ_ROWS; r++) {
      for (let c = 0; c < HZ_COLS; c++) {
        if (activeGrid[r][c] === '~') waterGridSet.add(`${c},${r}`);
      }
    }

    for (let r = 0; r < HZ_ROWS; r++) {
      const line = activeGrid[r];
      for (let c = 0; c < HZ_COLS; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const { x, z } = hzTileToWorld(c, r);

        if (ch === 'W') {
          const m = new THREE.Mesh(wallGeo, wallMat);
          m.position.set(x, wallH / 2, z);
          m.castShadow = true;
          m.receiveShadow = true;
          root.add(registerSolid(m));

          const cap = new THREE.Mesh(wallCapGeo, wallCapMat);
          cap.position.set(x, wallH + 0.10, z);
          cap.raycast = () => {};
          tierFastGroup.add(cap);

          // High-detail base plinth & glowing amethyst cornice rune band
          const plinth = new THREE.Mesh(wallPlinthGeo, wallPlinthMat);
          plinth.position.set(x, 0.14, z);
          plinth.raycast = () => {};
          tierBalancedGroup.add(plinth);

          const rune = new THREE.Mesh(wallRuneGeo, wallRuneMat);
          rune.position.set(x, wallH - 0.16, z);
          rune.raycast = () => {};
          tierHighGroup.add(rune);

          addBoxCollider(x, z, HZ_TILE / 2, HZ_TILE / 2, 0, wallH + 0.25, false);
        } else if (ch === 'C') {
          const m = new THREE.Mesh(crateGeo, crateMat);
          m.position.set(x, crateH / 2, z);
          m.castShadow = true;
          m.receiveShadow = true;
          root.add(registerSolid(m));

          const cap = new THREE.Mesh(crateCapGeo, crateTrimMat);
          cap.position.set(x, crateH + 0.06, z);
          cap.raycast = () => {};
          tierBalancedGroup.add(cap);

          addBoxCollider(x, z, (HZ_TILE * 0.94) / 2, (HZ_TILE * 0.94) / 2, 0, crateH, false);
        } else if (ch === 'G') {
          const gPost = new THREE.Group();
          gPost.position.set(x, 0, z);
          const base = new THREE.Mesh(new THREE.BoxGeometry(HZ_TILE * 0.88, 1.45, HZ_TILE * 0.88), goldBaseMat);
          base.position.y = 0.725;
          base.castShadow = true;
          base.receiveShadow = true;
          const stepCollar = new THREE.Mesh(new THREE.BoxGeometry(HZ_TILE * 0.72, 0.28, HZ_TILE * 0.72), goldMat);
          stepCollar.position.y = 1.54;
          stepCollar.raycast = () => {};
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.05, 8), goldMat);
          pillar.position.y = 2.08;
          const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), goldMat);
          finial.position.y = 2.86;
          finial.raycast = () => {};
          gPost.add(base, stepCollar, pillar, finial);
          root.add(gPost);
          registerSolid(base);
          registerSolid(pillar);
          goldFinials.push({ mesh: finial, phase: c * 0.9 + r * 0.4 });

          // High-tier warm golden lantern halo atop each golden pillar
          const halo = new THREE.Mesh(
            new THREE.SphereGeometry(0.72, 12, 8),
            new THREE.MeshBasicMaterial({ color: 0xffd75e, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false }),
          );
          halo.position.set(x, 2.86, z);
          halo.raycast = () => {};
          tierHighGroup.add(halo);

          addBoxCollider(x, z, HZ_TILE * 0.44, HZ_TILE * 0.44, 0, 2.75, false);
        } else if (ch === 'R') {
          const bg = new THREE.Group();
          bg.position.set(x, 0, z);
          const body = new THREE.Mesh(barrelGeo, barrelMat);
          body.position.y = 1.125;
          body.castShadow = true;
          body.receiveShadow = true;
          bg.add(body);
          for (const hy of [0.42, 1.15, 1.88]) {
            const hoop = new THREE.Mesh(barrelHoopGeo, barrelHoopMat);
            hoop.rotation.x = Math.PI / 2;
            hoop.position.y = hy;
            hoop.raycast = () => {};
            bg.add(hoop);
          }
          const coreCap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.54, 0.54, 0.08, 12),
            new THREE.MeshBasicMaterial({ color: 0xff7ae0 }),
          );
          coreCap.position.set(x, 2.27, z);
          coreCap.raycast = () => {};
          tierHighGroup.add(coreCap);
          root.add(bg);
          registerSolid(body);
          addBoxCollider(x, z, 0.98, 0.98, 0, 2.3, false);
        } else if (ch === '~') {
          // Recessed shimmering water basin (NO floating slab, NO standing on top!)
          // Only draw stone shoreline curbing on edges bordering dry tiles (seamless connected L-pools!)
          const curbH = 0.09;
          const curbT = 0.16;
          if (!waterGridSet.has(`${c},${r - 1}`)) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(HZ_TILE + curbT, curbH, curbT), waterRimMat);
            curb.position.set(x, curbH * 0.5, z + HZ_TILE / 2);
            curb.raycast = () => {};
            root.add(curb);
          }
          if (!waterGridSet.has(`${c},${r + 1}`)) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(HZ_TILE + curbT, curbH, curbT), waterRimMat);
            curb.position.set(x, curbH * 0.5, z - HZ_TILE / 2);
            curb.raycast = () => {};
            root.add(curb);
          }
          if (!waterGridSet.has(`${c - 1},${r}`)) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, HZ_TILE + curbT), waterRimMat);
            curb.position.set(x - HZ_TILE / 2, curbH * 0.5, z);
            curb.raycast = () => {};
            root.add(curb);
          }
          if (!waterGridSet.has(`${c + 1},${r}`)) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, HZ_TILE + curbT), waterRimMat);
            curb.position.set(x + HZ_TILE / 2, curbH * 0.5, z);
            curb.raycast = () => {};
            root.add(curb);
          }

          // Deep sunken pond bed + animated GLSL rippling water surface flush with ground
          const bed = new THREE.Mesh(new THREE.PlaneGeometry(HZ_TILE + 0.02, HZ_TILE + 0.02), waterBedMat);
          bed.rotation.x = -Math.PI / 2;
          bed.position.set(x, 0.008, z);
          bed.raycast = () => {};
          root.add(bed);

          const surf = new THREE.Mesh(new THREE.PlaneGeometry(HZ_TILE + 0.02, HZ_TILE + 0.02), waterShaderMat);
          surf.rotation.x = -Math.PI / 2;
          surf.position.set(x, 0.025, z);
          surf.renderOrder = 2;
          surf.raycast = () => {};
          root.add(surf);

          const rect = { x, z, hw: HZ_TILE / 2, hd: HZ_TILE / 2 };
          waterRects.push(rect);
          // Mark isWater: true so topAt NEVER lets players hover/stand on top, while walking is blocked and landing ejects to dry space!
          addBoxCollider(x, z, HZ_TILE / 2, HZ_TILE / 2, 0, 0.92, true);
        } else if (ch === 'B') {
          // Exact 2x2 sub-quad solid foliage matching Destraball / Bounty so adjacent bushes fuse with ZERO gaps!
          const qHalf = HZ_TILE * 0.25;
          for (const [qxIdx, qzIdx, qxOff, qzOff] of [
            [0, 0, -qHalf, -qHalf],
            [1, 0, qHalf, -qHalf],
            [0, 1, -qHalf, qHalf],
            [1, 1, qHalf, qHalf],
          ]) {
            const cx = x + qxOff;
            const cz = z + qzOff;
            const id = bushBoxes.length;
            const core = new THREE.Mesh(bushCoreGeo, bushBoxMat);
            core.position.set(cx, 0.94, cz);
            core.raycast = () => {};
            core.visible = false;
            root.add(core);

            const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
            stump.position.set(cx, 0, cz);
            stump.rotation.y = (id * 1.13) % (Math.PI * 2);
            stump.visible = false;
            root.add(stump);

            bushBoxes.push({
              id,
              gx: c * 2 + qxIdx,
              gz: r * 2 + qzIdx,
              cx,
              cz,
              minX: cx - qHalf,
              maxX: cx + qHalf,
              minZ: cz - qHalf,
              maxZ: cz + qHalf,
              hp: BUSH_MAX_HP,
              maxHp: BUSH_MAX_HP,
              cut: false,
              core,
              stump,
              moundIdx: id,
              moundMatrix: null,
              sheafIndices: [],
              sheafMatrices: [],
            });
          }
        }
      }
    }

    // 4. Lush 2x2 Sub-Quad Layer-Interleaved Green Bushes (exact Destraball/Bounty dense seamless style!)
    if (bushBoxes.length > 0) {
      const SHEAVES_PER_SUB = 6;
      const QUAD_SIZE = HZ_TILE * 0.5;
      const scaleRatio = (HZ_TILE / 3.0) * 0.5;
      const sheafGeo = buildTuftSheafGeometry();
      bushMoundMat = createStalkFieldMaterial({ isMound: true });
      stalkFieldMat = createStalkFieldMaterial({ isMound: false });

      bushMoundMesh = new THREE.InstancedMesh(moundGeo, bushMoundMat, bushBoxes.length);
      bushMoundMesh.raycast = () => {};
      bushMoundMesh.frustumCulled = false;

      stalkMaxCount = bushBoxes.length * SHEAVES_PER_SUB;
      stalkFieldMesh = new THREE.InstancedMesh(sheafGeo, stalkFieldMat, stalkMaxCount);
      stalkFieldMesh.raycast = () => {};
      stalkFieldMesh.frustumCulled = false;

      const dummy = new THREE.Object3D();
      const bCol = new THREE.Color();
      for (let i = 0; i < bushBoxes.length; i++) {
        const b = bushBoxes[i];
        dummy.position.set(b.cx, 0, b.cz);
        dummy.rotation.set(0, ((i * 1.5708) % (Math.PI * 2)), 0);
        dummy.scale.set(scaleRatio * 1.05, 0.96 + ((i * 7) % 5) * 0.025, scaleRatio * 1.05);
        dummy.updateMatrix();
        b.moundMatrix = dummy.matrix.clone();
        bushMoundMesh.setMatrixAt(i, b.moundMatrix);
        bCol.setHSL(0.35 + ((i % 5) - 2) * 0.008, 0.72, 0.29 + (i % 3) * 0.03);
        bushMoundMesh.setColorAt(i, bCol);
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
          const matCopy = dummy.matrix.clone();
          b.sheafIndices.push(sIdx);
          b.sheafMatrices.push(matCopy);
          stalkFieldMesh.setMatrixAt(sIdx, matCopy);
          bCol.setHSL(0.34 + ((s + bi) % 4) * 0.012, 0.78, 0.34 + ((s + bi) % 3) * 0.04);
          stalkFieldMesh.setColorAt(sIdx, bCol);
          sIdx++;
        }
      }
      stalkFieldMesh.instanceMatrix.needsUpdate = true;
      if (stalkFieldMesh.instanceColor) stalkFieldMesh.instanceColor.needsUpdate = true;
      root.add(bushMoundMesh, stalkFieldMesh);

      const edgeBundle = createBushEdgeStalksMesh(bushBoxes, { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
      bushEdgeStalkMesh = edgeBundle.mesh;
      bushEdgeStalkMat = edgeBundle.mat;
      bushEdgeStalkMesh.visible = false;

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
    }

    root.add(cameraBushRig);

    // 5. Two Diagonal Hot Zones (Dim uncaptured / Blazing bright star-chevron captured!)
    const zoneDiscGeo = new THREE.PlaneGeometry((HZ_ZONE_RADIUS + 0.38) * 2, (HZ_ZONE_RADIUS + 0.38) * 2);
    const curtainGeo = new THREE.CylinderGeometry(HZ_ZONE_RADIUS, HZ_ZONE_RADIUS, 2.15, 48, 1, true);
    const moteGeo = new THREE.SphereGeometry(0.11, 8, 6);

    for (const z of zones) {
      const sMat = createZoneShaderMaterial();
      const disc = new THREE.Mesh(zoneDiscGeo, sMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(z.x, 0.048, z.z);
      disc.renderOrder = 4;
      disc.raycast = () => {};
      root.add(disc);
      z.shaderMat = sMat;

      const cMat = new THREE.MeshBasicMaterial({
        color: 0x38b6ff,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const curtain = new THREE.Mesh(curtainGeo, cMat);
      curtain.position.set(z.x, 1.1, z.z);
      curtain.raycast = () => {};
      tierBalancedGroup.add(curtain);
      z.curtainMat = cMat;
      z.curtainMesh = curtain;

      for (let m = 0; m < 12; m++) {
        const ang = (m / 12) * Math.PI * 2;
        const mm = new THREE.Mesh(
          moteGeo,
          new THREE.MeshBasicMaterial({ color: 0x7ce6ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        mm.position.set(z.x + Math.cos(ang) * (HZ_ZONE_RADIUS - 0.35), 0.3, z.z + Math.sin(ang) * (HZ_ZONE_RADIUS - 0.35));
        mm.raycast = () => {};
        tierHighGroup.add(mm);
        z.motes.push({ mesh: mm, ang, phase: m * 0.55 });
      }

      const badge = createZoneBadge(z.label);
      badge.sprite.position.set(z.x, 3.8, z.z);
      root.add(badge.sprite);
      z.badge = badge;
    }

    // 6. Two Diagonal Spring Jump Pads (1.0 s auto-fire timer + smooth piston extension & retraction!)
    const baseFrameMat = new THREE.MeshStandardMaterial({ color: 0x1c2740, roughness: 0.40, metalness: 0.62 });
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xffd042, roughness: 0.26, metalness: 0.78 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x48e0ff });

    for (const sp of springs) {
      const sg = new THREE.Group();
      sg.position.set(sp.x, 0, sp.z);
      const yaw = Math.atan2(-sp.dirX, -sp.dirZ);
      sg.rotation.y = yaw;

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.20, 2.60), baseFrameMat);
      base.position.y = 0.10;
      base.receiveShadow = true;
      sg.add(base);

      // 4 glowing cyan corner LEDs on the spring base
      for (const [lx, lz] of [[-1.12, -1.12], [1.12, -1.12], [-1.12, 1.12], [1.12, 1.12]]) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), ledMat);
        led.position.set(lx, 0.21, lz);
        sg.add(led);
      }

      // Helical metallic coil piston underneath top deck (visibly stretches UP when firing and smoothly retracts!)
      const coilGroup = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.085, 6, 18), coilMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.12 + k * 0.18;
        coilGroup.add(ring);
      }
      const centerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.72, 10), baseFrameMat);
      centerRod.position.y = 0.36;
      coilGroup.add(centerRod);
      coilGroup.scale.y = 0.38;
      sg.add(coilGroup);
      sp.coilMesh = coilGroup;

      const deckMat = new THREE.MeshStandardMaterial({
        color: springTex ? 0xffffff : 0x3b4d7a,
        map: springTex || null,
        roughness: 0.32,
        metalness: 0.28,
        emissive: 0x453200,
        emissiveIntensity: 0.22,
      });
      const topDeck = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.16, 2.28), deckMat);
      topDeck.position.y = 0.26;
      sg.add(topDeck);
      sp.topDeck = topDeck;
      sp.glowMat = deckMat;

      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffd738,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(1.40, 1.68, 28), rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = 0.05;
      sg.add(rMesh);
      sp.ringMat = rMat;
      sp.ringMesh = rMesh;

      sg.traverse((m) => (m.raycast = () => {}));
      root.add(sg);

      // High-tier floating golden holographic arc guide dots hinting the jump trajectory!
      for (let step = 1; step <= 4; step++) {
        const u = step * 0.09;
        const gm = new THREE.Mesh(
          new THREE.RingGeometry(0.18, 0.30, 6),
          new THREE.MeshBasicMaterial({ color: 0xffe054, transparent: true, opacity: 0.34, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        gm.position.set(
          sp.x + sp.dirX * HZ_SPRING_DIST * u,
          4 * HZ_SPRING_PEAK_H * u * (1 - u) + 0.35,
          sp.z + sp.dirZ * HZ_SPRING_DIST * u,
        );
        gm.rotation.y = yaw;
        gm.raycast = () => {};
        tierHighGroup.add(gm);
        springGuides.push({ mesh: gm, phase: step * 0.7 + sp.id * 1.5 });
      }
    }

    // 7. Four Corner Medkit Pads
    const medSpots = [
      hzTileToWorld(1, 0),
      hzTileToWorld(19, 32),
      hzTileToWorld(19, 0),
      hzTileToWorld(1, 32),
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
      root.add(pg);
      medkitPickups.push({ x: mp.x, z: mp.z, kind: 'medkit', cd: 0, localLockUntil: 0, icon, padRing });
    }

    // 8. Balanced & High Graphics Tier Showcase Scenery!
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x20153a, roughness: 0.65, metalness: 0.32 });
    const buttressMat = new THREE.MeshStandardMaterial({ color: 0x35225c, roughness: 0.56, metalness: 0.30 });
    const neonBlueMat = new THREE.MeshBasicMaterial({ color: 0x38c8ff });
    const neonRedMat = new THREE.MeshBasicMaterial({ color: 0xff4d6a });
    const neonPurpleMat = new THREE.MeshBasicMaterial({ color: 0xc86bff });

    // Glowing arena wall neon bands (Balanced + High)
    for (const side of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(HZ_HALF_W * 2, 0.28, 0.18), side < 0 ? neonBlueMat : neonRedMat);
      strip.position.set(0, 6.2, side * (HZ_HALF_L - 0.04));
      strip.raycast = () => {};
      tierBalancedGroup.add(strip);

      const lowerStrip = new THREE.Mesh(new THREE.BoxGeometry(HZ_HALF_W * 2, 0.14, 0.16), side < 0 ? neonBlueMat : neonRedMat);
      lowerStrip.position.set(0, 2.2, side * (HZ_HALF_L - 0.04));
      lowerStrip.raycast = () => {};
      tierHighGroup.add(lowerStrip);

      const sideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, HZ_HALF_L * 2), neonPurpleMat);
      sideStrip.position.set(side * (HZ_HALF_W - 0.04), 6.2, 0);
      sideStrip.raycast = () => {};
      tierBalancedGroup.add(sideStrip);

      // High-tier sculpted stadium buttress pillars & glowing banners along side walls
      for (let bz = -32; bz <= 32; bz += 16) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.15, 9.2, 1.35), buttressMat);
        pil.position.set(side * (HZ_HALF_W + 0.1), 4.6, bz);
        pil.raycast = () => {};
        tierHighGroup.add(pil);

        const pilLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.4, 0.26), bz < 0 ? neonBlueMat : bz > 0 ? neonRedMat : neonPurpleMat);
        pilLight.position.set(side * (HZ_HALF_W - 0.50), 4.8, bz);
        pilLight.raycast = () => {};
        tierHighGroup.add(pilLight);
      }

      // Team cyber-banners on North (+Z Red) & South (-Z Blue) walls
      for (const bx of [-16, 0, 16]) {
        const banMat = new THREE.MeshBasicMaterial({
          color: side < 0 ? 0x269eff : 0xff3b58,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6), banMat);
        banner.position.set(bx, 4.3, side * (HZ_HALF_L - 0.14));
        banner.raycast = () => {};
        tierHighGroup.add(banner);
      }
    }

    // High-tier Twilight Aurora Sky Dome with stars!
    skyShaderMat = createTwilightSkyMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(148, 24, 16), skyShaderMat);
    skyDome.raycast = () => {};
    tierHighGroup.add(skyDome);

    // 4 Corner Stadium Towers + Rotating Holographic Beacons + Floodlights + Decorative Crystals!
    const crystalGeo = new THREE.OctahedronGeometry(1.35, 0);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const tx = sx * (HZ_HALF_W + 4.5);
        const tz = sz * (HZ_HALF_L + 4.5);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(5.5, 22, 5.5), towerMat);
        tower.position.set(tx, 11, tz);
        tower.raycast = () => {};
        tierBalancedGroup.add(tower);

        const capBand = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.85, 5.8), sz < 0 ? neonBlueMat : neonRedMat);
        capBand.position.set(tx, 20.4, tz);
        capBand.raycast = () => {};
        tierBalancedGroup.add(capBand);

        // High-tier rotating beacon ring atop each corner tower
        const beaconRing = new THREE.Mesh(
          new THREE.TorusGeometry(3.4, 0.16, 8, 28),
          new THREE.MeshBasicMaterial({ color: sz < 0 ? 0x58d8ff : 0xff6280, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        beaconRing.position.set(tx, 23.4, tz);
        beaconRing.rotation.x = Math.PI / 3;
        beaconRing.raycast = () => {};
        tierHighGroup.add(beaconRing);
        rotatingBeacons.push({ mesh: beaconRing, dir: sx * sz });

        // Glowing twilight crystals perched on outer corners
        const crysMat = new THREE.MeshStandardMaterial({
          color: sz < 0 ? 0x42ccff : 0xff5484,
          emissive: sz < 0 ? 0x1068c8 : 0xa81040,
          emissiveIntensity: 0.75,
          roughness: 0.18,
          metalness: 0.35,
        });
        for (let k = 0; k < 2; k++) {
          const cr = new THREE.Mesh(crystalGeo, crysMat);
          cr.position.set(sx * (HZ_HALF_W + 1.8 + k * 1.4), 9.4 + k * 0.9, sz * (HZ_HALF_L + 1.5 - k * 1.2));
          cr.scale.set(0.65, 1.55 - k * 0.35, 0.65);
          cr.rotation.set(0.2 * sz, k * 1.2, -0.22 * sx);
          cr.raycast = () => {};
          tierHighGroup.add(cr);
        }

        // Volumetric floodlight shafts
        const haloMat = new THREE.MeshBasicMaterial({
          color: sz < 0 ? 0x62ccff : 0xff7590,
          transparent: true,
          opacity: 0.15,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(8.5, 22, 16, 1, true), haloMat);
        cone.position.set(tx - sx * 5.2, 11.5, tz - sz * 6.5);
        cone.rotation.z = sx * 0.42;
        cone.rotation.x = -sz * 0.35;
        cone.raycast = () => {};
        tierHighGroup.add(cone);
        spotlightHalos.push({ mat: haloMat, phase: sx * 1.4 + sz * 2.1 });
      }
    }

    // High-tier floating twilight fireflies across the arena
    const ambientMoteGeo = new THREE.SphereGeometry(0.11, 6, 6);
    for (let i = 0; i < 42; i++) {
      const mMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x58d4ff : i % 3 === 1 ? 0xff7aa2 : 0xd690ff,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(ambientMoteGeo, mMat);
      const bx = (((i * 67) % 100) / 100 - 0.5) * (HZ_HALF_W * 1.85);
      const bz = (((i * 89) % 100) / 100 - 0.5) * (HZ_HALF_L * 1.85);
      const by = 1.6 + ((i * 23) % 70) / 10;
      m.position.set(bx, by, bz);
      m.raycast = () => {};
      tierHighGroup.add(m);
      highMoteMeshes.push({ mesh: m, bx, by, bz, phase: i * 0.71 });
    }
  }

  function rebuildBushBoundary() {
    if (!bushWallMesh || !bushBorderLine) return;
    bushWallMesh.geometry.dispose();
    bushWallMesh.geometry = buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22);
    bushBorderLine.geometry.dispose();
    const { lineGeo } = buildBushPerimeterBorderGeometry(bushBoxes, 0.34);
    bushBorderLine.geometry = lineGeo;
    if (bushEdgeStalkMesh) updateBushEdgeStalksMesh(bushEdgeStalkMesh, bushBoxes, { hueBase: 0.34, sat: 0.78, lightBase: 0.34 });
  }

  function setBushCut(b, cut, skipRebuild = false) {
    if (!b || b.cut === cut) return;
    b.cut = cut;
    b.hp = cut ? 0 : BUSH_MAX_HP;
    if (b.core) b.core.visible = currentTier === 'ultra' && !cut;
    if (b.stump) b.stump.visible = cut;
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
    if (!skipRebuild) rebuildBushBoundary();
  }

  function applyBushDamage(b, dmg, fxPos = null) {
    if (!active || !b || b.cut || !Number.isFinite(dmg) || dmg <= 0) return false;
    b.hp = Math.max(0, b.hp - dmg);
    if (b.hp <= 0) {
      setBushCut(b, true);
      const p = fxPos || new THREE.Vector3(b.cx, 0.7, b.cz);
      o.fx?.shatterBush?.(p, 0x38c246, 14);
      o.fx?.sparks?.(p, null, 'heal', 10, 4.0);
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

  function obscureBush(a, b) {
    if (!active || !a || !b) return false;
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    if (dist <= BUSH_VISIBLE_DIST) return false;
    const aIn = isInBush(a);
    const bIn = isInBush(b);
    if (!aIn && !bIn) {
      if (Math.min(a.y ?? 1.5, b.y ?? 1.5) > 2.4) return false;
      for (const box of bushBoxes) {
        if (box.cut) continue;
        if (segHitsBox2D(a.x, a.z, b.x, b.z, box.minX, box.maxX, box.minZ, box.maxZ)) return true;
      }
      return false;
    }
    return true;
  }

  function setGraphics(tier) {
    currentTier = tier;
    tierFastGroup.visible = tier !== 'ultra';
    tierBalancedGroup.visible = tier === 'balanced' || tier === 'high';
    tierHighGroup.visible = tier === 'high';
    const qLevel = tier === 'high' ? 3 : tier === 'balanced' ? 2 : tier === 'fast' ? 1 : 0;
    for (const z of zones) {
      if (z.shaderMat) z.shaderMat.uniforms.uQuality.value = qLevel;
    }
    if (waterShaderMat) waterShaderMat.uniforms.uQuality.value = qLevel;
    if (stalkFieldMesh) {
      const frac = tier === 'high' ? 1.0 : tier === 'balanced' ? 4 / 6 : tier === 'fast' ? 2 / 6 : 0;
      stalkFieldMesh.count = Math.floor(stalkMaxCount * frac);
      stalkFieldMesh.visible = stalkFieldMesh.count > 0;
    }
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (stalkFieldMat) stalkFieldMat.uniforms.uWindAmp.value = tier === 'high' ? 0.20 : tier === 'balanced' ? 0.14 : 0.08;
    if (bushMoundMat) bushMoundMat.uniforms.uWindAmp.value = tier === 'high' ? 0.10 : tier === 'balanced' ? 0.07 : 0.04;
    const useBox = tier === 'ultra';
    for (const b of bushBoxes) {
      if (b.core) b.core.visible = useBox && !b.cut;
    }
  }

  function resetMatchState() {
    winnerTeam = null;
    for (const z of zones) {
      z.blue = 0;
      z.red = 0;
      z.blueActive = false;
      z.redActive = false;
      z.blueDoneNotified = false;
      z.redDoneNotified = false;
      if (z.shaderMat) {
        z.shaderMat.uniforms.uBlueProg.value = 0;
        z.shaderMat.uniforms.uRedProg.value = 0;
        z.shaderMat.uniforms.uBlueActive.value = 0;
        z.shaderMat.uniforms.uRedActive.value = 0;
      }
      z.badge?.update(0, 0, false, false);
    }
    for (const sp of springs) {
      sp.armTimer = 0;
      sp.snapTimer = 0;
      sp.cooldown = 0;
    }
    entitySpringCd.clear();
    for (const pk of medkitPickups) {
      pk.cd = 0;
      pk.localLockUntil = 0;
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.78;
    }
    let restoredAnyBush = false;
    for (const b of bushBoxes) {
      b.hp = BUSH_MAX_HP;
      if (b.cut) {
        setBushCut(b, false, true);
        restoredAnyBush = true;
      }
    }
    if (restoredAnyBush) rebuildBushBoundary();
  }

  function activate(tier = 'balanced', mapId = 'map1') {
    activeMapId = HZ_MAPS[mapId] ? mapId : 'map1';
    buildArenaOnce();
    active = true;
    root.visible = true;
    setGraphics(tier);
    resetMatchState();
    return { solids: arenaSolids, colliders: arenaColliders };
  }

  function receivePickup(idx) {
    if (!active) return;
    const pk = medkitPickups[idx];
    if (!pk || pk.cd > 0) return;
    pk.cd = HZ_MEDKIT_RESPAWN;
    pk.icon.visible = false;
    pk.padRing.material.opacity = 0.22;
  }

  function receiveSpringTrigger(idx) {
    if (!active) return;
    const sp = springs[idx];
    if (!sp) return;
    if (sp.armTimer <= 0 && sp.snapTimer <= 0) {
      sp.armTimer = HZ_SPRING_ARM_DELAY;
      o.sound?.('click', new THREE.Vector3(sp.x, 0.5, sp.z), 0.7);
    }
  }

  function tryBotPickupMedkit(b) {
    if (!active || !b?.alive || o.isGuest?.()) return false;
    const maxHp = b.maxHealth || 300;
    if (b.health >= maxHp - 1) return false;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      if (Math.hypot(b.g.position.x - pk.x, b.g.position.z - pk.z) <= 1.85) {
        pk.cd = HZ_MEDKIT_RESPAWN;
        pk.icon.visible = false;
        pk.padRing.material.opacity = 0.22;
        b.health = maxHp;
        if (b.fg) {
          b.fg.scale.x = 1;
          b.fg.position.x = 0;
        }
        o.fx?.sparks?.(new THREE.Vector3(pk.x, 0.9, pk.z), null, 'heal', 12, 3.6);
        o.sound?.('heal', new THREE.Vector3(pk.x, 0.9, pk.z), 0.55);
        return true;
      }
    }
    return false;
  }

  function nearestReadyMedkit(pos, maxDist = 28) {
    if (!active || !pos) return null;
    let best = null;
    let bestD = maxDist;
    for (const pk of medkitPickups) {
      if (pk.cd > 0) continue;
      const d = Math.hypot(pk.x - pos.x, pk.z - pos.z);
      if (d < bestD) { bestD = d; best = { x: pk.x, z: pk.z, dist: d }; }
    }
    return best;
  }

  function getTotalPct(team) {
    return Math.min(100, zones[0][team] + zones[1][team]);
  }

  function getState() {
    const bluePct = getTotalPct('blue');
    const redPct = getTotalPct('red');
    return {
      active,
      bluePct,
      redPct,
      zones: zones.map((z) => ({
        id: z.id,
        label: z.label,
        x: z.x,
        z: z.z,
        radius: z.radius,
        blue: z.blue,
        red: z.red,
        blueActive: z.blueActive,
        redActive: z.redActive,
      })),
      springs: springs.map((sp) => ({
        id: sp.id,
        x: sp.x,
        z: sp.z,
        dirX: sp.dirX,
        dirZ: sp.dirZ,
        targetX: sp.targetX,
        targetZ: sp.targetZ,
        armTimer: sp.armTimer,
        snapTimer: sp.snapTimer,
      })),
      winner: winnerTeam,
    };
  }

  function evaluateWinner(myTeam) {
    const b = getTotalPct('blue');
    const r = getTotalPct('red');
    if (Math.abs(b - r) < 0.05) return { draw: true, won: false, bluePct: Math.round(b), redPct: Math.round(r) };
    const winTeam = b > r ? 'blue' : 'red';
    return { draw: false, won: winTeam === myTeam, bluePct: Math.round(b), redPct: Math.round(r) };
  }

  function getNetState() {
    const cutIds = [];
    for (const b of bushBoxes) if (b.cut) cutIds.push(b.id);
    return {
      z: zones.map((z) => [
        Number(z.blue.toFixed(2)),
        Number(z.red.toFixed(2)),
        z.blueActive ? 1 : 0,
        z.redActive ? 1 : 0,
      ]),
      w: winnerTeam,
      pk: medkitPickups.map((pk) => Number(pk.cd.toFixed(1))),
      bu: cutIds,
    };
  }

  function applyNetState(ns) {
    if (!active || !ns) return;
    if (Array.isArray(ns.z)) {
      for (let i = 0; i < zones.length; i++) {
        const row = ns.z[i];
        if (!Array.isArray(row)) continue;
        zones[i].blue = THREE.MathUtils.clamp(Number(row[0]) || 0, 0, HZ_ZONE_MAX_PCT);
        zones[i].red = THREE.MathUtils.clamp(Number(row[1]) || 0, 0, HZ_ZONE_MAX_PCT);
        zones[i].blueActive = !!row[2];
        zones[i].redActive = !!row[3];
      }
    }
    winnerTeam = ns.w || null;
    if (Array.isArray(ns.pk)) {
      for (let i = 0; i < medkitPickups.length; i++) {
        const pk = medkitPickups[i];
        const netCd = Number(ns.pk[i]) || 0;
        if (netCd <= 0 && ageClock < (pk.localLockUntil || 0)) continue;
        pk.cd = netCd;
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.78 : 0.22;
      }
    }
    if (Array.isArray(ns.bu)) {
      const cutSet = new Set(ns.bu);
      let bushDirty = false;
      for (const b of bushBoxes) {
        if (cutSet.has(b.id) && !b.cut) {
          setBushCut(b, true, true);
          bushDirty = true;
        }
      }
      if (bushDirty) rebuildBushBoundary();
    }
  }

  function getMapFeatures() {
    const bushes = [];
    for (const b of bushBoxes) {
      if (!b.cut) bushes.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ });
    }
    return {
      halfW: HZ_HALF_W,
      halfL: HZ_HALF_L,
      walls: obstacleColliders,
      water: waterRects,
      bushes,
      pickups: medkitPickups.map((pk) => ({ x: pk.x, z: pk.z, kind: 'medkit', ready: pk.cd <= 0 })),
      zones: zones.map((z) => ({
        x: z.x,
        z: z.z,
        radius: z.radius,
        blue: z.blue,
        red: z.red,
        blueActive: z.blueActive,
        redActive: z.redActive,
      })),
      springs: springs.map((sp) => ({
        x: sp.x,
        z: sp.z,
        dirX: sp.dirX,
        dirZ: sp.dirZ,
      })),
    };
  }

  function fireSpringPad(sp, localAlive, localFeetY, localPos) {
    sp.snapTimer = HZ_SPRING_SNAP_DUR;
    sp.cooldown = 0.72;
    const origin = new THREE.Vector3(sp.x, 0.45, sp.z);
    o.fx?.sparks?.(origin, null, 'heal', 18, 5.5);
    o.fx?.flash?.(origin, 0xffd738, 2.2, 0.25);
    o.sound?.('springLaunch', origin, 1.0);

    // Launch local player ONLY if they are standing on the pad when it fires!
    const myUid = o.localUid?.() || 'local';
    if (
      localAlive &&
      localPos &&
      localFeetY <= 1.2 &&
      Math.hypot(localPos.x - sp.x, localPos.z - sp.z) <= 1.75 &&
      !(entitySpringCd.get(myUid) > 0)
    ) {
      entitySpringCd.set(myUid, 0.85);
      o.onLaunchLocal?.({
        sx: localPos.x,
        sz: localPos.z,
        tx: sp.targetX,
        tz: sp.targetZ,
        duration: HZ_SPRING_FLIGHT_DUR,
        peakH: HZ_SPRING_PEAK_H,
        dirX: sp.dirX,
        dirZ: sp.dirZ,
      });
    }

    // Launch any living bots standing on the pad when it fires (Host authoritative)
    if (!o.isGuest?.()) {
      for (const b of o.bots || []) {
        if (!b?.alive || (b.jumpY || 0) > 1.2 || b.springFlight) continue;
        const bUid = `bot_${b.index}`;
        if (entitySpringCd.get(bUid) > 0) continue;
        if (Math.hypot(b.g.position.x - sp.x, b.g.position.z - sp.z) <= 1.85) {
          entitySpringCd.set(bUid, 0.95);
          o.onLaunchBot?.(b, {
            sx: b.g.position.x,
            sz: b.g.position.z,
            tx: sp.targetX,
            tz: sp.targetZ,
            duration: HZ_SPRING_FLIGHT_DUR,
            peakH: HZ_SPRING_PEAK_H,
          });
        }
      }
    }
  }

  function update(dt) {
    if (!active) return null;
    ageClock += dt;

    for (const [uid, rem] of entitySpringCd.entries()) {
      const next = rem - dt;
      if (next <= 0) entitySpringCd.delete(uid);
      else entitySpringCd.set(uid, next);
    }

    // 1. Bush animations & inside-bush boundary visibility
    if (stalkFieldMat && stalkFieldMesh?.visible) stalkFieldMat.uniforms.uTime.value = ageClock;
    if (bushMoundMat && bushMoundMesh?.visible) bushMoundMat.uniforms.uTime.value = ageClock;
    const camP = o.camera.position;
    const inBushNow = isInBush(camP);
    cameraBushRig.visible = inBushNow;
    if (bushWallMesh) bushWallMesh.visible = inBushNow;
    if (bushWallMat) bushWallMat.uniforms.uTime.value = ageClock;
    if (bushEdgeStalkMesh) bushEdgeStalkMesh.visible = inBushNow;
    if (bushEdgeStalkMat) bushEdgeStalkMat.uniforms.uTime.value = ageClock;
    if (bushBorderLine) bushBorderLine.visible = inBushNow;
    if (stalkFieldMat) {
      stalkFieldMat.uniforms.uCamPos.value.copy(camP);
      stalkFieldMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (bushMoundMat) {
      bushMoundMat.uniforms.uCamPos.value.copy(camP);
      bushMoundMat.uniforms.uInBush.value = inBushNow ? 1.0 : 0.0;
    }
    if (inBushNow) {
      cameraBushRig.position.copy(camP);
      for (const layer of cameraBushLayers) layer.mat.opacity = layer.base;
      if (currentTier === 'ultra') {
        const clearR2 = (BUSH_VISIBLE_DIST + 0.1) ** 2;
        for (const b of bushBoxes) {
          if (b.cut || !b.core) continue;
          const d2 = (b.cx - camP.x) ** 2 + (b.cz - camP.z) ** 2;
          b.core.visible = d2 > clearR2;
        }
      }
    } else if (currentTier === 'ultra') {
      for (const b of bushBoxes) if (b.core) b.core.visible = !b.cut;
    }

    // 2. Animated GLSL Water, Twilight Sky & High-tier Showpiece Animations
    if (waterShaderMat) waterShaderMat.uniforms.uTime.value = ageClock;
    if (skyShaderMat && currentTier === 'high') skyShaderMat.uniforms.uTime.value = ageClock;
    for (const gf of goldFinials) {
      gf.mesh.rotation.y = ageClock * 1.1 + gf.phase;
    }
    if (currentTier === 'high') {
      for (const h of spotlightHalos) h.mat.opacity = 0.13 + 0.06 * Math.sin(ageClock * 2.4 + h.phase);
      for (const rb of rotatingBeacons) rb.mesh.rotation.z += dt * 1.2 * rb.dir;
      for (const sg of springGuides) {
        sg.mesh.material.opacity = 0.18 + 0.28 * Math.max(0, Math.sin(ageClock * 4.2 - sg.phase));
      }
      for (const m of highMoteMeshes) {
        m.mesh.position.y = m.by + Math.sin(ageClock * 1.3 + m.phase) * 0.55;
        m.mesh.position.x = m.bx + Math.cos(ageClock * 0.9 + m.phase) * 0.35;
      }
    }

    // 3. Medkit pickups
    const isGuestClient = !!o.isGuest?.();
    const playerAliveNow = !!o.playerAlive?.();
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
      if (playerAliveNow && Math.hypot(camP.x - pk.x, camP.z - pk.z) <= 1.7 && Math.abs(camP.y - 1.7) <= 1.9) {
        if (o.needsHeal?.()) {
          pk.cd = HZ_MEDKIT_RESPAWN;
          pk.localLockUntil = ageClock + 0.85;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          if (isGuestClient) o.send?.({ t: 'modePickup', mode: 'hotzone', idx: pkIdx });
          o.onPickMedkit?.({ p: new THREE.Vector3(pk.x, 0.8, pk.z) });
        }
      }
    }

    // 4. Spring Jump Pads: ALWAYS fires 1.0 s after being stepped on (even if you walk off!), then extends & smoothly retracts!
    const localFeetY = o.getLocalFeetY ? o.getLocalFeetY() : Math.max(0, camP.y - 1.7);
    const myUid = o.localUid?.() || 'local';
    for (let sIdx = 0; sIdx < springs.length; sIdx++) {
      const sp = springs[sIdx];
      if (sp.cooldown > 0) sp.cooldown = Math.max(0, sp.cooldown - dt);
      if (sp.snapTimer > 0) sp.snapTimer = Math.max(0, sp.snapTimer - dt);

      const steppedByLocal =
        playerAliveNow &&
        localFeetY <= 0.85 &&
        !(entitySpringCd.get(myUid) > 0) &&
        Math.hypot(camP.x - sp.x, camP.z - sp.z) <= 1.38;
      let steppedByBot = false;
      if (!isGuestClient) {
        for (const b of o.bots || []) {
          if (!b?.alive || (b.jumpY || 0) > 0.85 || b.springFlight) continue;
          if (entitySpringCd.get(`bot_${b.index}`) > 0) continue;
          if (Math.hypot(b.g.position.x - sp.x, b.g.position.z - sp.z) <= 1.45) {
            steppedByBot = true;
            break;
          }
        }
      }

      if ((steppedByLocal || steppedByBot) && sp.armTimer <= 0 && sp.snapTimer <= 0 && sp.cooldown <= 0) {
        sp.armTimer = HZ_SPRING_ARM_DELAY; // Always fires in 1.0 s!
        o.sound?.('click', new THREE.Vector3(sp.x, 0.4, sp.z), 0.75);
        if (steppedByLocal && o.isMp?.()) o.send?.({ t: 'hzSpring', idx: sIdx });
      }

      if (sp.armTimer > 0) {
        // NEVER cancels if you step off — always completes its 1.0 s cycle!
        sp.armTimer = Math.max(0, sp.armTimer - dt);
        const u = 1 - sp.armTimer / HZ_SPRING_ARM_DELAY;
        if (sp.topDeck) sp.topDeck.position.y = 0.26 - u * 0.10;
        if (sp.coilMesh) sp.coilMesh.scale.y = 0.38 - u * 0.16;
        if (sp.glowMat) sp.glowMat.emissiveIntensity = 0.28 + u * 1.15;
        if (sp.ringMat) sp.ringMat.opacity = 0.50 + 0.48 * Math.sin(ageClock * (12 + u * 18));
        if (sp.ringMesh) sp.ringMesh.scale.setScalar(1.0 + u * 0.26);
        if (sp.armTimer <= 0) {
          fireSpringPad(sp, playerAliveNow, localFeetY, camP);
        }
      } else if (sp.snapTimer > 0) {
        // Phase 1 (0..0.16 s): brisk spring extension UP; Phase 2 (0.16..0.66 s): smooth gentle retraction back down!
        const elapsed = HZ_SPRING_SNAP_DUR - sp.snapTimer;
        let lift;
        if (elapsed < 0.16) {
          const t = elapsed / 0.16;
          lift = 1 - (1 - t) * (1 - t); // ease-out pop UP
        } else {
          const t = (elapsed - 0.16) / (HZ_SPRING_SNAP_DUR - 0.16);
          lift = Math.cos(t * Math.PI * 0.5) * Math.cos(t * Math.PI * 0.5); // smooth glide back down!
        }
        if (sp.topDeck) sp.topDeck.position.y = 0.26 + lift * 0.92;
        if (sp.coilMesh) sp.coilMesh.scale.y = 0.38 + lift * 1.38;
        if (sp.glowMat) sp.glowMat.emissiveIntensity = 0.22 + lift * 0.95;
        if (sp.ringMat) sp.ringMat.opacity = 0.85 * lift;
        if (sp.ringMesh) sp.ringMesh.scale.setScalar(1 + (1 - lift) * 0.45);
      } else {
        if (sp.topDeck) sp.topDeck.position.y = 0.26;
        if (sp.coilMesh) sp.coilMesh.scale.y = 0.38;
        if (sp.glowMat) sp.glowMat.emissiveIntensity = 0.20 + 0.08 * Math.sin(ageClock * 4 + sp.id);
        if (sp.ringMat) sp.ringMat.opacity = 0.35 + 0.16 * Math.sin(ageClock * 3.8 + sp.id);
        if (sp.ringMesh) sp.ringMesh.scale.setScalar(1);
      }
    }

    // 5. Authoritative Zone Capture Progress (0.5%/s = 1% per 2 seconds, capped at 50% per zone!)
    if (!isGuestClient && !winnerTeam) {
      const actors = [];
      const myTeamNow = o.myTeam?.() || 'blue';
      if (playerAliveNow && localFeetY < 3.2) {
        actors.push({ team: myTeamNow, x: camP.x, z: camP.z });
      }
      for (const r of o.remotes?.() || []) {
        if (!r?.alive || !r.eye) continue;
        if (r.eye.y < 5.0) actors.push({ team: r.team || 'red', x: r.eye.x, z: r.eye.z });
      }
      for (const b of o.bots || []) {
        if (!b?.alive || (b.jumpY || 0) >= 3.2) continue;
        actors.push({ team: b.team || 'red', x: b.g.position.x, z: b.g.position.z });
      }

      for (const z of zones) {
        let blueIn = false;
        let redIn = false;
        const r2 = z.radius * z.radius;
        for (const a of actors) {
          const dx = a.x - z.x;
          const dz = a.z - z.z;
          if (dx * dx + dz * dz <= r2) {
            if (a.team === 'blue') blueIn = true;
            else if (a.team === 'red') redIn = true;
          }
        }
        z.blueActive = blueIn && z.blue < HZ_ZONE_MAX_PCT;
        z.redActive = redIn && z.red < HZ_ZONE_MAX_PCT;

        if (z.blueActive) {
          z.blue = Math.min(HZ_ZONE_MAX_PCT, z.blue + HZ_CAPTURE_RATE * dt);
          if (z.blue >= HZ_ZONE_MAX_PCT && !z.blueDoneNotified) {
            z.blueDoneNotified = true;
            o.sound?.('goal', new THREE.Vector3(z.x, 1.5, z.z), 0.75);
            o.notify?.(`🔵 СИНИЕ ЗАХВАТИЛИ ${z.label} (50/50%)!`);
          }
        }
        if (z.redActive) {
          z.red = Math.min(HZ_ZONE_MAX_PCT, z.red + HZ_CAPTURE_RATE * dt);
          if (z.red >= HZ_ZONE_MAX_PCT && !z.redDoneNotified) {
            z.redDoneNotified = true;
            o.sound?.('goal', new THREE.Vector3(z.x, 1.5, z.z), 0.75);
            o.notify?.(`🔴 КРАСНЫЕ ЗАХВАТИЛИ ${z.label} (50/50%)!`);
          }
        }
      }

      const bTot = getTotalPct('blue');
      const rTot = getTotalPct('red');
      if (bTot >= 100 || rTot >= 100) {
        winnerTeam = bTot >= rTot ? 'blue' : 'red';
      }
    }

    // 6. Update Zone Shaders, Curtains, High-tier Motes & Badges
    for (const z of zones) {
      const bDone = z.blue >= HZ_ZONE_MAX_PCT - 1e-4;
      const rDone = z.red >= HZ_ZONE_MAX_PCT - 1e-4;
      if (z.shaderMat) {
        z.shaderMat.uniforms.uTime.value = ageClock;
        z.shaderMat.uniforms.uBlueProg.value = z.blue / HZ_ZONE_MAX_PCT;
        z.shaderMat.uniforms.uRedProg.value = z.red / HZ_ZONE_MAX_PCT;
        z.shaderMat.uniforms.uBlueActive.value = z.blueActive ? 1.0 : 0.0;
        z.shaderMat.uniforms.uRedActive.value = z.redActive ? 1.0 : 0.0;
      }
      if (z.curtainMat) {
        const both = (z.blueActive && z.redActive) || (bDone && rDone);
        const any = z.blueActive || z.redActive || bDone || rDone;
        if (both) z.curtainMat.color.setHex(0xd946ef);
        else if (bDone || z.blueActive) z.curtainMat.color.setHex(0x38d0ff);
        else if (rDone || z.redActive) z.curtainMat.color.setHex(0xff4d6a);
        else z.curtainMat.color.setHex(0x4a6aa0);
        z.curtainMat.opacity = (bDone || rDone) ? 0.24 + 0.07 * Math.sin(ageClock * 5) : any ? 0.16 + 0.06 * Math.sin(ageClock * 7) : 0.05;
        if (z.curtainMesh) z.curtainMesh.rotation.y += dt * (any ? 0.9 : 0.22);
      }
      if (currentTier === 'high' && z.motes.length) {
        const any = z.blueActive || z.redActive || bDone || rDone;
        for (const mt of z.motes) {
          mt.mesh.visible = any;
          if (!any) continue;
          const u = (ageClock * 0.85 + mt.phase) % 1;
          mt.mesh.position.y = 0.25 + u * 2.8;
          mt.mesh.material.opacity = Math.sin(u * Math.PI) * ((bDone || rDone) ? 0.92 : 0.65);
          mt.mesh.material.color.setHex(
            (z.blueActive && z.redActive) || (bDone && rDone)
              ? (mt.phase > 3 ? 0x58e4ff : 0xff6282)
              : (bDone || z.blueActive)
                ? 0x58e4ff
                : 0xff6282,
          );
        }
      }
      z.badge?.update(z.blue, z.red, z.blueActive, z.redActive);
    }

    return getState();
  }

  return {
    activate,
    update,
    setGraphics,
    resetMatchState,
    receivePickup,
    receiveSpringTrigger,
    tryBotPickupMedkit,
    nearestReadyMedkit,
    isInWater,
    pushOutOfWater,
    isInBush,
    obscureBush,
    damageBushesAlongSegment,
    damageBushesInRadius,
    receiveBushDamage,
    evaluateWinner,
    getMapFeatures,
    getNetState,
    applyNetState,
    getState,
  };
}
