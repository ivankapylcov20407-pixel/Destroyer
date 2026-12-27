// Gem Grab ("Захват кристаллов") mode & faithful 3D recreation of Brawl Stars' Hard Rock Mine ("Роковая шахта").
// Features:
// - Exact 21x27 180°-symmetric tile grid matching the reference map (checkerboard floor, lavender mine walls,
//   teal crystal bushes, glowing magenta crystal clusters, skulls, central wooden gem mine shaft).
// - Smoke-like bush stealth: 100% opaque from outside/across, near-zero (~2 m) volumetric visibility inside!
// - 4 distinct graphics tiers ('ultra', 'fast', 'balanced', 'high') — 'high' brings the cavern to life with
//   floating amethyst fireflies, overhead timber arches, lantern halos, skylight shafts, and swaying bush fronds!
// - Central gem spawner (every 7 s), parabolic gem pops, death gem burst drops, 10 gems + 15 s hold victory!
import * as THREE from 'three';

export const GEM_TILE = 3.0;
export const GEM_COLS = 21;
export const GEM_ROWS = 27;
export const GEM_HALF_W = (GEM_COLS * GEM_TILE) / 2; // 31.5 m
export const GEM_HALF_L = (GEM_ROWS * GEM_TILE) / 2; // 40.5 m
export const GEM_CEIL_Y = 20.2; // Cavern ceiling height (reachable from ground by 20 m hook: 20.2 - 1.7 = 18.5 m)
export const GEM_MAX_FOOT_Y = 18.5; // Exact highest foot altitude in Gem Grab (fall damage = 300 at this height!)
export const GEM_SPAWN_INTERVAL = 10.0; // 1 gem every 10 seconds
export const GEM_WIN_COUNT = 10;
export const GEM_HOLD_SECONDS = 26.0; // Hold 10+ gems (and more than opponent!) for 26 seconds to win!
export const BUSH_VISIBLE_DIST = 5.0; // 2.5x larger visibility radius inside bushes (was 2.0 m -> 5.0 m)!
export const BUSH_MAX_HP = 1000;      // 1000 HP per sub-bush (no HP bar; turns into trimmed stump!)

// Exact 21x27 Hard Rock Mine layout (Row 0 = Red top spawn +Z, Row 13 = Center Mine Shaft, Row 26 = Blue bottom spawn -Z).
// Includes long horizontal spawn cover walls + bushes (rows 2-3 & 23-24) so neither team can spawn-camp from mid!
// Legend: W = lavender stone wall, B = teal bush, C = magenta crystal cluster, S = skull, M = mine shaft, . = floor.
export const HARD_ROCK_MINE_GRID = [
  '...................CC', //  0 (Red spawn line at col 8, 10, 12)
  '.BB..............BBBC', //  1
  '.BB....B.....B...BBB.', //  2 (spawn flank bushes)
  '.......BWWWWWB...BBB.', //  3 (long 5-tile stone wall blocking center->Red spawn LOS!)
  '..............CWWWW..', //  4
  '....SS............S..', //  5
  'CB..WWBB.............', //  6
  'CB..WWBB.............', //  7
  '.....................', //  8
  '....C..CWWW..........', //  9
  'B...WBBBBB....BBBWWWC', // 10
  'BB..WBBBBB....BBBWWWC', // 11
  'BB............WWWCS..', // 12
  '..........M..........', // 13 (Exact center: Wooden Gem Mine Shaft!)
  '..SCWWW............BB', // 14 (Exact 180° rotational mirror of row 12)
  'CWWWBBB....BBBBBW..BB', // 15 (mirror of row 11)
  'CWWWBBB....BBBBBW...B', // 16 (mirror of row 10)
  '..........WWWC..C....', // 17 (mirror of row 9)
  '.....................', // 18
  '.............BBWW..BC', // 19 (mirror of row 7)
  '.............BBWW..BC', // 20 (mirror of row 6)
  '..S............SS....', // 21 (mirror of row 5)
  '..WWWWC..............', // 22 (mirror of row 4)
  '.BBB...BWWWWWB.......', // 23 (long 5-tile stone wall blocking center->Blue spawn LOS!)
  '.BBB...B.....B....BB.', // 24 (mirror of row 2)
  'CBBB..............BB.', // 25 (mirror of row 1)
  'CC...................', // 26 (Blue spawn line at col 8, 10, 12)
];

export const GEM_MAP2_UPPER_ROWS = [
  'WW.................WW', //  0 (Corner barrel/wall stacks + Red spawn at cols 8,10,12)
  'WW.................WW', //  1
  'WW.................WW', //  2
  '.....................', //  3
  '......WWW......WW....', //  4 (3 wooden crates left + 2 crates right)
  '...........WW........', //  5 (2 barrels mid-right)
  'BBWC..............BBB', //  6 (Upper flank bush + stone/crystal + right flank bush)
  'BBWW.............CWBB', //  7
  'BBBBBBWWCBBBCWWBBWWBB', //  8 (Full-width horizontal teal bush lane w/ walls & crystals!)
  'BBBBBBBBBBBBBBBBBWCB.', //  9
  'BBWW................B', // 10 (Left flank wall+crystal pocket + right bush edge)
  'BBCW..BBW.......BCW.B', // 11 (Left & right mid islands!)
  'B.....BWW.......BBW..', // 12
  '..........M..........', // 13 (Exact center: Wooden Gem Mine Shaft!)
];

export const GEM_MAP2_GRID = [
  ...GEM_MAP2_UPPER_ROWS,
  ...GEM_MAP2_UPPER_ROWS.slice(0, 13)
    .reverse()
    .map((row) => row.split('').reverse().join('')),
];

export const GEM_MAPS = {
  map1: { id: 'map1', name: 'Роковая шахта', grid: HARD_ROCK_MINE_GRID },
  map2: { id: 'map2', name: 'Кристальный форт', grid: GEM_MAP2_GRID },
};

export const tileToWorld = (col, row) => ({
  x: (col - 10) * GEM_TILE,
  z: (13 - row) * GEM_TILE, // Row 0 = +39 (Red north), Row 13 = 0 (Center), Row 26 = -39 (Blue south)
});

function createMineFloorTexture(detailed = true) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const cols = ['#4a3654', '#3d2c47'];
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = cols[(x + y) % 2];
      g.fillRect(x * 128, y * 128, 128, 128);
      if (detailed) {
        g.strokeStyle = 'rgba(20,10,28,0.28)';
        g.lineWidth = 3;
        g.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
        g.fillStyle = 'rgba(180,140,210,0.06)';
        g.fillRect(x * 128 + 6, y * 128 + 6, 116, 10);
        for (let k = 0; k < 18; k++) {
          const px = x * 128 + ((k * 37 + y * 53) % 116) + 6;
          const py = y * 128 + ((k * 61 + x * 29) % 116) + 6;
          g.fillStyle = k % 3 === 0 ? 'rgba(195,120,255,0.08)' : 'rgba(20,12,30,0.16)';
          g.fillRect(px, py, 4, 4);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(GEM_COLS / 2, GEM_ROWS / 2);
  return tex;
}

function createWallStoneTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#cfa9ff');
  gr.addColorStop(0.52, '#9f7ee8');
  gr.addColorStop(0.55, '#5b5ca8');
  gr.addColorStop(1, '#39468c');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#252b63';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 122, 122);
  // Characteristic vertical crack/notch matching the Brawl Stars stone blocks!
  g.fillStyle = '#2c336e';
  g.fillRect(58, 86, 12, 38);
  g.fillStyle = 'rgba(255,245,255,0.28)';
  g.fillRect(10, 10, 108, 12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBushLeafTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  // Dense vertical wheat-stalk / tall grass-ear imitation texture (for inner sight-blocker & low graphics tier!).
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#166f87');
  bg.addColorStop(0.45, '#0b475d');
  bg.addColorStop(1, '#052230');
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 256);
  const stems = ['#0e5b73', '#157c98', '#22a8c2', '#35d1e2', '#178a88', '#52eaf2'];
  for (let i = 0; i < 110; i++) {
    const x0 = (i * 19 + (i % 7) * 5) % 256;
    const lean = ((i % 9) - 4) * 3.2;
    const topY = 6 + (i * 13) % 58;
    const col = stems[i % stems.length];
    // Slender vertical stalk stem
    g.strokeStyle = col;
    g.lineWidth = 2.1 + (i % 3) * 0.7;
    g.beginPath();
    g.moveTo(x0, 256);
    g.quadraticCurveTo(x0 + lean * 0.4, 130, x0 + lean, topY + 24);
    g.stroke();
    // Tapered wheat-ear head ("колосок") with tiny angled grains at the tip!
    const ex = x0 + lean, ey = topY + 14;
    g.fillStyle = i % 3 === 0 ? '#6ef7ff' : col;
    for (let k = 0; k < 5; k++) {
      const gy = ey + k * 7;
      g.beginPath();
      g.ellipse(ex - 2.6, gy, 2.4, 4.6, -0.35, 0, Math.PI * 2);
      g.ellipse(ex + 2.6, gy + 2, 2.4, 4.6, 0.35, 0, Math.PI * 2);
      g.fill();
    }
    // Delicate awn bristle at very top
    g.strokeStyle = 'rgba(200,255,255,0.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(ex, ey - 2);
    g.lineTo(ex + lean * 0.12, Math.max(0, ey - 14));
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.25, 1.0);
  return tex;
}

// Low clipped-to-the-ground bush stump shown when a 1.5x1.5 m sub-bush loses all 1000 HP!
export function buildCutBushStumpMesh(mat, stemMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.08, 10), mat);
  base.position.y = 0.04;
  g.add(base);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 3) * 0.2;
    const rad = i === 0 ? 0.06 : 0.22 + (i % 3) * 0.14;
    const h = 0.10 + (i % 4) * 0.032;
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, h, 5), i % 2 ? stemMat : mat);
    stub.position.set(Math.cos(a) * rad, h * 0.5 + 0.02, Math.sin(a) * rad);
    stub.rotation.set(((i % 5) - 2) * 0.14, a, (((i * 3) % 5) - 2) * 0.14);
    g.add(stub);
  }
  g.traverse((m) => (m.raycast = () => {}));
  g.visible = false;
  return g;
}

// Sculpted organic rounded undergrowth bush cushion (NO sharp rectangular edges — blends seamlessly into swaying sheaves!).
export function buildOrganicBushMoundGeometry() {
  const geo = new THREE.BoxGeometry(GEM_TILE * 0.96, 1.72, GEM_TILE * 0.96, 5, 4, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) + 0.86; // Shift base cleanly to y = 0..1.72
    let z = pos.getZ(i);
    const h = Math.max(0, Math.min(1, y / 1.72));
    // Softly bevel corners & dome the top so it never looks like a sharp cube!
    const nx = x / (GEM_TILE * 0.48);
    const nz = z / (GEM_TILE * 0.48);
    const r = Math.hypot(nx, nz);
    if (r > 0.72) {
      const pull = 1 - (r - 0.72) * 0.24 * (0.35 + h * 0.65);
      x *= pull;
      z *= pull;
    }
    // Slight inward taper near top + organic bumpy foliage lobes
    const taper = 1 - h * h * 0.22;
    x *= taper;
    z *= taper;
    const domeDrop = Math.max(0, (nx * nx + nz * nz) - 0.45) * 0.28 * h;
    const bump =
      Math.sin(x * 3.1 + z * 2.3) * 0.11 +
      Math.cos(z * 3.7 - x * 1.9) * 0.09 +
      Math.sin(y * 4.5 + x * 2.6) * 0.06;
    if (y > 0.05) {
      x += bump * (0.45 + 0.55 * h);
      z += bump * (0.45 + 0.55 * h);
      y = Math.max(0.05, y - domeDrop + bump * 0.85 * h);
    } else {
      y = 0;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Cohesive 5-blade fanned grass/wheat-ear sheaf ("пучок колосков") — right between individual sticks and a solid block!
export function buildTuftSheafGeometry() {
  const pos = [];
  const shades = [];
  // 5 broad curved overlapping blades fanned outward into a lush tufted crown (height ~2.38 m, span ~0.92 m).
  const blades = [
    { ang: 0.00, tilt: 0.14, wMul: 1.15, hMul: 1.00, curve: 0.24, shade: 1.05 },
    { ang: 1.26, tilt: 0.20, wMul: 1.05, hMul: 0.94, curve: 0.28, shade: 0.92 },
    { ang: 2.51, tilt: 0.18, wMul: 1.10, hMul: 0.97, curve: 0.26, shade: 0.84 },
    { ang: 3.77, tilt: 0.22, wMul: 1.02, hMul: 0.91, curve: 0.30, shade: 0.96 },
    { ang: 5.03, tilt: 0.16, wMul: 1.08, hMul: 0.95, curve: 0.25, shade: 0.88 },
  ];
  for (const b of blades) {
    const ca = Math.cos(b.ang), sa = Math.sin(b.ang);
    // Outward radial direction (ca, sa) and perpendicular tangent (-sa, ca)
    const segs = [
      [0.00, 0.21 * b.wMul, 0.04],
      [0.72 * b.hMul, 0.24 * b.wMul, 0.12 + b.tilt * 0.35],
      [1.46 * b.hMul, 0.23 * b.wMul, 0.20 + b.tilt * 0.72],
      [1.88 * b.hMul, 0.26 * b.wMul, 0.26 + b.curve * 0.75], // lush feathered wheat-ear crown
      [2.20 * b.hMul, 0.16 * b.wMul, 0.32 + b.curve * 1.05],
      [2.44 * b.hMul, 0.015,         0.38 + b.curve * 1.25], // tapered tip
    ];
    for (let i = 0; i < segs.length - 1; i++) {
      const [y0, w0, r0] = segs[i];
      const [y1, w1, r1] = segs[i + 1];
      const cx0 = ca * r0, cz0 = sa * r0;
      const cx1 = ca * r1, cz1 = sa * r1;
      const ax = cx0 - sa * w0, az = cz0 + ca * w0;
      const bx = cx0 + sa * w0, bz = cz0 - ca * w0;
      const dx = cx1 + sa * w1, dz = cz1 - ca * w1;
      const ex = cx1 - sa * w1, ez = cz1 + ca * w1;
      pos.push(ax, y0, az, bx, y0, bz, dx, y1, dz);
      pos.push(ax, y0, az, dx, y1, dz, ex, y1, ez);
      shades.push(b.shade, b.shade, b.shade, b.shade, b.shade, b.shade);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aShade', new THREE.Float32BufferAttribute(shades, 1));
  geo.computeVertexNormals();
  return geo;
}

// Single-draw-call GPU wind-swaying shader shared seamlessly by organic mounds, fanned grass-tuft sheaves, and 3D perimeter edge stalks!
const GLOBAL_BUSH_XRAY_UNIFORM = { value: 0.0 };
const GLOBAL_BUSH_XRAY_MATS = new Set();
export function setGlobalBushXray(on) {
  const active = !!on;
  GLOBAL_BUSH_XRAY_UNIFORM.value = active ? 1.0 : 0.0;
  for (const m of GLOBAL_BUSH_XRAY_MATS) {
    if (!m) continue;
    m.transparent = active;
    m.depthWrite = !active;
  }
}

export function createStalkFieldMaterial({ isMound = false, isEdgeWall = false } = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWindAmp: { value: isMound ? 0.11 : isEdgeWall ? 0.12 : 0.20 },
      uCamPos: { value: new THREE.Vector3(0, -999, 0) },
      uInBush: { value: 0.0 },
      uBushXray: GLOBAL_BUSH_XRAY_UNIFORM,
    },
    side: isMound ? THREE.FrontSide : THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      uniform float uWindAmp;
      ${isMound ? '' : 'attribute float aShade;'}
      varying float vH;
      varying float vEar;
      varying float vShade;
      varying vec3 vCol;
      varying vec3 vWorldPos;
      void main() {
        vH = clamp(position.y / ${isMound ? '1.78' : '2.44'}, 0.0, 1.0);
        vEar = smoothstep(${isMound ? '0.68, 1.0' : '0.60, 0.84'}, vH);
        ${isMound ? 'vShade = 0.78 + 0.22 * clamp(normal.y * 0.65 + 0.45, 0.0, 1.0);' : 'vShade = aShade;'}
        #ifdef USE_INSTANCING_COLOR
          vCol = instanceColor;
        #else
          vCol = vec3(0.11, 0.56, 0.68);
        #endif
        vec3 p = position;
        vec4 worldBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float phase = (worldBase.x + p.x) * 0.36 + (worldBase.z + p.z) * 0.30;
        float swayX = sin(uTime * 2.1 + phase) * 0.76 + sin(uTime * 3.8 + phase * 1.7) * 0.24;
        float swayZ = cos(uTime * 1.8 + (worldBase.z + p.z) * 0.42 - (worldBase.x + p.x) * 0.24) * 0.64;
        float bend = vH * vH * uWindAmp;
        p.x += swayX * bend;
        p.z += swayZ * bend;
        p.y -= (swayX * swayX + swayZ * swayZ) * bend * 0.14;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uCamPos;
      uniform float uInBush;
      uniform float uBushXray;
      varying float vH;
      varying float vEar;
      varying float vShade;
      varying vec3 vCol;
      varying vec3 vWorldPos;
      void main() {
        // When standing INSIDE a bush, make inner bush foliage invisible within 5.05 m while keeping 3D perimeter stalks solid!
        ${isEdgeWall ? '' : 'if (uInBush > 0.5 && distance(vWorldPos, uCamPos) < 5.05) discard;'}
        // Cohesive lush undergrowth shadow -> rich teal-emerald foliage -> bright shimmering cyan wheat-ear tips!
        vec3 rootCol = vCol * ${isMound ? '0.28' : '0.32'};
        vec3 midCol = vCol * ${isMound ? '0.84' : '0.96'};
        vec3 tipCol = mix(vCol * 1.32 + vec3(0.05, 0.16, 0.18), vec3(0.42, 0.92, 0.96), ${isMound ? '0.18' : '0.38'});
        vec3 col = mix(rootCol, midCol, smoothstep(0.0, 0.60, vH));
        col = mix(col, tipCol, vEar) * vShade;
        if (uBushXray > 0.5) {
          col = mix(col, vec3(0.86, 0.28, 0.95), 0.28);
          gl_FragColor = vec4(col, 0.20);
          return;
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  GLOBAL_BUSH_XRAY_MATS.add(mat);
  return mat;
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

// Clean low-profile glowing ground-edge border along ONLY the outer perimeter of each connected bush cluster!
// Zero internal lines between adjacent bush cells, zero flat walls, zero green sphere — crystal-clear bush edge!
export function buildBushPerimeterBorderGeometry(bushBoxes, ribbonHeight = 0.36) {
  const first = bushBoxes[0];
  const cellW = first ? Math.max(0.1, first.maxX - first.minX) : 1.5;
  const cellD = first ? Math.max(0.1, first.maxZ - first.minZ) : 1.5;
  const originX = first ? first.cx : 0;
  const originZ = first ? first.cz : 0;
  const cellMap = new Map();
  const coords = new Map();
  for (const b of bushBoxes) {
    if (b.cut) continue;
    const ix = Math.round((b.cx - originX) / cellW);
    const iz = Math.round((b.cz - originZ) / cellD);
    cellMap.set(`${ix},${iz}`, b);
    coords.set(b, [ix, iz]);
  }
  const ribbonPos = [];
  const linePos = [];
  const pushRibbon = (ax, az, bx, bz) => {
    const y0 = 0.035;
    const y1 = ribbonHeight;
    // Double-sided vertical soft edge ribbon along outer perimeter (visible cleanly from inside the bush)
    ribbonPos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
    // Crisp bright ground edge line at y = 0.055
    linePos.push(ax, 0.055, az, bx, 0.055, bz);
  };
  for (const b of bushBoxes) {
    if (b.cut) continue;
    const { minX: x0, maxX: x1, minZ: z0, maxZ: z1 } = b;
    const [ix, iz] = coords.get(b);
    if (!cellMap.has(`${ix},${iz - 1}`)) pushRibbon(x0, z0, x1, z0);
    if (!cellMap.has(`${ix},${iz + 1}`)) pushRibbon(x1, z1, x0, z1);
    if (!cellMap.has(`${ix - 1},${iz}`)) pushRibbon(x0, z1, x0, z0);
    if (!cellMap.has(`${ix + 1},${iz}`)) pushRibbon(x1, z0, x1, z1);
  }
  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbonPos, 3));
  ribbonGeo.computeVertexNormals();
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  return { ribbonGeo, lineGeo };
}

// Smooth, 100% opaque inward-facing vertical foliage-mist wall along the exact outer perimeter of a bush!
// Completely blocks seeing outside the bush while inside, with seamless world-space shading (zero blocky sprite tiling!).
export function createBushBoundaryWallMaterial({
  bottomCol = 0x072c38,
  midCol = 0x0e5968,
  topCol = 0x1c8b96,
  rimCol = 0x4ae8d8,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBottom: { value: new THREE.Color(bottomCol) },
      uMid: { value: new THREE.Color(midCol) },
      uTop: { value: new THREE.Color(topCol) },
      uRim: { value: new THREE.Color(rimCol) },
    },
    side: THREE.FrontSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    vertexShader: `
      varying vec3 vWorldPos;
      varying float vH;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vH = clamp(position.y / 2.65, 0.0, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBottom;
      uniform vec3 uMid;
      uniform vec3 uTop;
      uniform vec3 uRim;
      varying vec3 vWorldPos;
      varying float vH;
      void main() {
        float w1 = sin(vWorldPos.x * 1.45 + vWorldPos.z * 1.35 + uTime * 1.15) * 0.5 + 0.5;
        float w2 = cos(vWorldPos.x * 2.9 - vWorldPos.z * 2.4 + vH * 5.0 - uTime * 0.85) * 0.5 + 0.5;
        float mist = w1 * 0.6 + w2 * 0.4;
        vec3 col = mix(uBottom, uMid, smoothstep(0.0, 0.55, vH));
        col = mix(col, uTop, smoothstep(0.48, 1.0, vH));
        col += (mist - 0.5) * 0.08 * uRim;
        // Subtle crisp ground-edge accent line at the very foot of the bush boundary
        float floorEdge = 1.0 - smoothstep(0.0, 0.055, vH);
        col = mix(col, uRim, floorEdge * 0.35);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function buildBushBoundaryGeometry(bushBoxes, wallHeight = 2.55, outwardOffset = 0.22) {
  const first = bushBoxes[0];
  const cellW = first ? Math.max(0.1, first.maxX - first.minX) : 1.5;
  const cellD = first ? Math.max(0.1, first.maxZ - first.minZ) : 1.5;
  const originX = first ? first.cx : 0;
  const originZ = first ? first.cz : 0;
  const cellMap = new Map();
  const coords = new Map();
  for (const b of bushBoxes) {
    if (b.cut) continue;
    const ix = Math.round((b.cx - originX) / cellW);
    const iz = Math.round((b.cz - originZ) / cellD);
    cellMap.set(`${ix},${iz}`, b);
    coords.set(b, [ix, iz]);
  }
  const pos = [];
  const uvs = [];
  const pushQuad = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) => {
    pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };
  for (const b of bushBoxes) {
    if (b.cut) continue;
    const { minX: x0, maxX: x1, minZ: z0, maxZ: z1 } = b;
    const [ix, iz] = coords.get(b);
    const y0 = 0;
    const y1 = wallHeight;
    const pad = outwardOffset;
    // Emit dark shadow backing slightly outside the 3D perimeter grass stalks so zero gaps peek outside!
    if (!cellMap.has(`${ix},${iz - 1}`)) {
      pushQuad(x0 - pad, y0, z0 - pad, x1 + pad, y0, z0 - pad, x1 + pad, y1, z0 - pad, x0 - pad, y1, z0 - pad);
    }
    if (!cellMap.has(`${ix},${iz + 1}`)) {
      pushQuad(x1 + pad, y0, z1 + pad, x0 - pad, y0, z1 + pad, x0 - pad, y1, z1 + pad, x1 + pad, y1, z1 + pad);
    }
    if (!cellMap.has(`${ix - 1},${iz}`)) {
      pushQuad(x0 - pad, y0, z1 + pad, x0 - pad, y0, z0 - pad, x0 - pad, y1, z0 - pad, x0 - pad, y1, z1 + pad);
    }
    if (!cellMap.has(`${ix + 1},${iz}`)) {
      pushQuad(x1 + pad, y0, z0 - pad, x1 + pad, y0, z1 + pad, x1 + pad, y1, z1 + pad, x1 + pad, y1, z0 - pad);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// Dense 3D wind-swaying grass-tuft stalks lining ONLY the outer perimeter of each connected bush cluster!
// Replaces flat monotonous green wall when standing inside a bush with genuine 3D grass stalks identical to real bushes!
export function createBushEdgeStalksMesh(bushBoxes, palette = {}) {
  const geo = buildTuftSheafGeometry();
  const mat = createStalkFieldMaterial({ isMound: false, isEdgeWall: true });
  const maxInstances = Math.max(1, bushBoxes.length * 12);
  const mesh = new THREE.InstancedMesh(geo, mat, maxInstances);
  mesh.raycast = () => {};
  mesh.frustumCulled = false;
  mesh.visible = false;
  updateBushEdgeStalksMesh(mesh, bushBoxes, palette);
  return { mesh, mat };
}

export function updateBushEdgeStalksMesh(mesh, bushBoxes, { hueBase = 0.34, sat = 0.78, lightBase = 0.32 } = {}) {
  if (!mesh) return 0;
  const first = bushBoxes[0];
  const cellW = first ? Math.max(0.1, first.maxX - first.minX) : 1.5;
  const cellD = first ? Math.max(0.1, first.maxZ - first.minZ) : 1.5;
  const originX = first ? first.cx : 0;
  const originZ = first ? first.cz : 0;
  const cellMap = new Map();
  const coords = new Map();
  for (const b of bushBoxes) {
    if (b.cut) continue;
    const ix = Math.round((b.cx - originX) / cellW);
    const iz = Math.round((b.cz - originZ) / cellD);
    cellMap.set(`${ix},${iz}`, b);
    coords.set(b, [ix, iz]);
  }
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const maxCap = mesh.instanceMatrix.count;
  let idx = 0;

  const pushEdgeStalks = (ax, az, bx, bz, nx, nz, seed) => {
    // 3 rich overlapping 3D grass-tuft sheaves along each outer perimeter segment
    for (let k = 0; k < 3; k++) {
      if (idx >= maxCap) return;
      const t = (k + 0.5) / 3 + (((seed * 17 + k * 29) % 11) - 5) * 0.02;
      const px = ax + (bx - ax) * t + nx * 0.05;
      const pz = az + (bz - az) * t + nz * 0.05;
      const hScale = 0.96 + ((seed * 13 + k * 7) % 8) * 0.028;
      const wScale = 0.78 + ((seed * 11 + k * 5) % 6) * 0.036;
      dummy.position.set(px, 0, pz);
      dummy.rotation.set(
        (((seed * 7 + k * 3) % 7) - 3) * 0.025,
        ((seed * 2.13 + k * 2.094) % (Math.PI * 2)),
        (((seed * 5 + k * 11) % 7) - 3) * 0.025,
      );
      dummy.scale.set(wScale, hScale, wScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      col.setHSL(hueBase + (((seed + k) % 5) - 2) * 0.009, sat, lightBase + ((seed + k) % 3) * 0.035);
      mesh.setColorAt(idx, col);
      idx++;
    }
  };

  for (let i = 0; i < bushBoxes.length; i++) {
    const b = bushBoxes[i];
    if (b.cut) continue;
    const { minX: x0, maxX: x1, minZ: z0, maxZ: z1 } = b;
    const [ix, iz] = coords.get(b);
    if (!cellMap.has(`${ix},${iz - 1}`)) pushEdgeStalks(x0, z0, x1, z0, 0, -1, i * 4 + 0);
    if (!cellMap.has(`${ix},${iz + 1}`)) pushEdgeStalks(x1, z1, x0, z1, 0, 1, i * 4 + 1);
    if (!cellMap.has(`${ix - 1},${iz}`)) pushEdgeStalks(x0, z1, x0, z0, -1, 0, i * 4 + 2);
    if (!cellMap.has(`${ix + 1},${iz}`)) pushEdgeStalks(x1, z0, x1, z1, 1, 0, i * 4 + 3);
  }
  mesh.count = idx;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return idx;
}

export function createGemGrabMode(o) {
  const root = new THREE.Group();
  root.name = 'HardRockMineArena';
  root.visible = false;

  // Graphics-tier groups so switching 4 graphics levels dynamically scales detail & beauty!
  const tierFastGroup = new THREE.Group();
  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(tierFastGroup, tierBalancedGroup, tierHighGroup);

  const mapSolids = [];
  const mapColliders = [];
  const bushBoxes = [];
  const bushCores = [];
  const swayingFronds = [];
  let stalkFieldMesh = null;
  let stalkFieldMat = null;
  let bushMoundMesh = null;
  let bushMoundMat = null;
  let bushBorderRibbon = null;
  let bushBorderLine = null;
  let bushWallMesh = null;
  let bushWallMat = null;
  let bushEdgeStalkMesh = null;
  let bushEdgeStalkMat = null;
  let stalkMaxCount = 0;
  const crystalGlowMats = [];
  const lanternHalos = [];
  const fireflies = [];
  const shaftParticles = [];

  // Volumetric camera fog rig for standing INSIDE bushes: crystal-clear hollow sight <= 5.0 m, sealed teal fog beyond 5.0 m!
  const cameraBushRig = new THREE.Group();
  const cameraBushLayers = [
    { r: 4.98, base: 0.14, order: 58 },
    { r: 5.14, base: 0.36, order: 59 },
    { r: 5.32, base: 0.72, order: 60 },
    { r: 5.58, base: 0.99, order: 61 },
  ].map(({ r, base, order }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0e4f68,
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

  // Shared materials for Hard Rock Mine aesthetic.
  const floorTex = createMineFloorTexture(true);
  const wallTex = createWallStoneTexture();
  const bushLeafTex = createBushLeafTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    color: floorTex ? 0xffffff : 0x45324e,
    map: floorTex || null,
    roughness: 0.84,
    metalness: 0.06,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallTex ? 0xffffff : 0xa584e8,
    map: wallTex || null,
    roughness: 0.55,
    metalness: 0.12,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0xd8b8ff, roughness: 0.45, metalness: 0.14 });
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x261a36, roughness: 0.9, metalness: 0.05 });
  const cliffRimMat = new THREE.MeshStandardMaterial({ color: 0x3b2854, roughness: 0.78, metalness: 0.08 });
  // Lush textured foliage core: 100% opaque across, unmistakably leafy & organic on every graphics tier!
  const bushCoreMat = new THREE.MeshBasicMaterial({
    color: bushLeafTex ? 0xffffff : 0x105d7a,
    map: bushLeafTex || null,
    transparent: false,
    opacity: 1.0,
    depthWrite: true,
    depthTest: true,
    fog: false,
  });
  const bushMidMat = new THREE.MeshStandardMaterial({
    color: bushLeafTex ? 0xd9fbff : 0x1a87aa,
    map: bushLeafTex || null,
    roughness: 0.72,
    metalness: 0.04,
  });
  const bushTopMat = new THREE.MeshStandardMaterial({
    color: 0x34d4e6,
    emissive: 0x0b5268,
    emissiveIntensity: 0.32,
    roughness: 0.55,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xff52f2,
    emissive: 0xd91ce8,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.25,
  });
  const crystalCoreMat = new THREE.MeshBasicMaterial({ color: 0xffb8fc });
  crystalGlowMats.push(crystalMat);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb85e24, roughness: 0.72, metalness: 0.08 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x6b3212, roughness: 0.82, metalness: 0.1 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x394252, roughness: 0.4, metalness: 0.75 });
  const skullMat = new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.52, metalness: 0.06 });
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x1d1324 });

  let built = false;
  let shaftRingMat = null;
  let shaftPitMat = null;
  let active = false;
  let currentTier = 'balanced';

  // Gem Grab match runtime state.
  const looseGems = [];
  const basePickups = [];
  const gemLadders = [];
  let spawnTimer = 3.0;
  let playerGems = 0;
  let remoteGems = 0;
  let holdTeam = null; // 'blue' | 'red' | null
  let holdTimer = GEM_HOLD_SECONDS;
  let splashTeam = null;
  let splashTimer = 0;
  let lastCountdownBeep = -1;
  let gemSeq = 1;
  let ageClock = 0;

  const gemGeo = new THREE.OctahedronGeometry(0.42, 0);
  const gemHaloGeo = new THREE.RingGeometry(0.46, 0.68, 22);
  const gemGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff5ef7,
    emissive: 0xd91ce8,
    emissiveIntensity: 1.45,
    roughness: 0.15,
    metalness: 0.22,
  });

  let activeMapId = 'map1';
  let builtMapId = null;

  function buildArenaGeometry() {
    if (built && builtMapId === activeMapId) return;
    if (built && builtMapId !== activeMapId) {
      for (const ch of [...root.children]) {
        if (ch !== tierFastGroup && ch !== tierMediumGroup && ch !== tierHighGroup) root.remove(ch);
      }
      tierFastGroup.clear();
      tierMediumGroup.clear();
      tierHighGroup.clear();
      mapSolids.length = 0;
      mapColliders.length = 0;
      bushBoxes.length = 0;
      bushBoundaryMesh = null;
      bushPerimeterMesh = null;
      bushEdgeStalksMesh = null;
      bushMoundMesh = null;
      bushSheafMesh = null;
      bushCutStumpMesh = null;
    }
    built = true;
    builtMapId = activeMapId;
    const activeGrid = (GEM_MAPS[activeMapId] || GEM_MAPS.map1).grid;

    // 1. Main Purple Checkerboard Cavern Floor.
    const floor = new THREE.Mesh(new THREE.BoxGeometry(GEM_HALF_W * 2 + 2, 0.5, GEM_HALF_L * 2 + 2), floorMat);
    floor.position.set(0, -0.25, 0);
    floor.receiveShadow = true;
    root.add(floor);
    mapSolids.push(floor);

    // 2. Enclosing Cavern Perimeter Walls (invisible bullet/player walls + sculpted rocky purple cliffs).
    const wallH = 8.5;
    const perims = [
      { x: 0, z: GEM_HALF_L + 1.0, w: GEM_HALF_W * 2 + 4, d: 2.0 },
      { x: 0, z: -GEM_HALF_L - 1.0, w: GEM_HALF_W * 2 + 4, d: 2.0 },
      { x: GEM_HALF_W + 1.0, z: 0, w: 2.0, d: GEM_HALF_L * 2 + 4 },
      { x: -GEM_HALF_W - 1.0, z: 0, w: 2.0, d: GEM_HALF_L * 2 + 4 },
    ];
    for (const pr of perims) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pr.w, wallH, pr.d), cliffMat);
      m.position.set(pr.x, wallH / 2, pr.z);
      m.receiveShadow = true;
      root.add(m);
      mapSolids.push(m);
      mapColliders.push({ x: pr.x, z: pr.z, hw: pr.w / 2, hd: pr.d / 2, y1: wallH });
    }
    // 2b. Enclosing Cavern Ceiling at y = GEM_CEIL_Y (20.2 m) so grappling hooks (20 m) can latch onto the mine roof!
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x1c122e, roughness: 0.94, metalness: 0.08 });
    const ceilMesh = new THREE.Mesh(new THREE.BoxGeometry(GEM_HALF_W * 2 + 6, 0.8, GEM_HALF_L * 2 + 6), ceilMat);
    ceilMesh.position.set(0, GEM_CEIL_Y + 0.4, 0);
    ceilMesh.userData.isCeiling = true;
    root.add(ceilMesh);
    mapSolids.push(ceilMesh);

    // 3. Team Spawn Pad Rings (exact 3 Red circles on top +Z, 3 Blue circles on bottom -Z).
    for (const team of ['red', 'blue']) {
      const z = team === 'red' ? 37.5 : -37.5;
      const col = team === 'red' ? 0xff3b4d : 0x3b9eff;
      const padMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
      const ringMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false });
      for (const sx of [-6, 0, 6]) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), padMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(sx, 0.03, z);
        disc.raycast = () => {};
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.32, 24), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(sx, 0.04, z);
        ring.raycast = () => {};
        root.add(disc, ring);
      }
    }

    // 4. Parse every single tile of HARD_ROCK_MINE_GRID!
    const wallBoxGeo = new THREE.BoxGeometry(GEM_TILE - 0.04, 2.7, GEM_TILE - 0.04);
    const wallCapGeo = new THREE.BoxGeometry(GEM_TILE + 0.06, 0.28, GEM_TILE + 0.06);
    const bushCoreGeo = new THREE.BoxGeometry(GEM_TILE * 0.44, 1.92, GEM_TILE * 0.44);
    const cutStumpMat = new THREE.MeshStandardMaterial({ color: 0x0b4352, roughness: 0.92, metalness: 0.04 });
    const cutStemMat = new THREE.MeshStandardMaterial({ color: 0x166875, roughness: 0.85, metalness: 0.04 });
    const ladderRungMat = new THREE.MeshStandardMaterial({
      color: 0x38e8f2,
      emissive: 0x0b6c7a,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.25,
    });
    // 2x2 wall squares directly adjacent to the outer edge crystals (right & 180°-mirrored left) are 2x taller!
    const isTallFlankWall = (c, r) =>
      ((c === 18 || c === 19) && (r === 10 || r === 11)) ||
      ((c === 1 || c === 2) && (r === 15 || r === 16));
    // Climbable ladders mounted on the face toward the nearest base (+Z Red half, -Z Blue half).
    const ladderSpecs = new Map([
      ['18,10', 1], ['2,16', -1],  // Tall 2x2 edge platforms (5.7 m)
      ['9,9', 1],   ['11,17', -1], // Mid-lane walls (3.0 m)
      ['15,4', 1],  ['5,22', -1],  // Outer flank walls (3.0 m)
      ['10,3', 1],  ['10,23', -1], // Spawn cover walls (3.0 m)
    ]);

    for (let r = 0; r < activeGrid.length; r++) {
      const line = activeGrid[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const { x, z } = tileToWorld(c, r);

        if (ch === 'W') {
          // Sculpted Lavender/Indigo Mine Stone Block (2x tall for the 2x2 squares beside edge crystals!).
          const tall = isTallFlankWall(c, r);
          const wallTopY = tall ? 5.7 : 3.0;
          const block = new THREE.Mesh(wallBoxGeo, wallMat);
          block.position.set(x, 1.35, z);
          block.castShadow = true;
          block.receiveShadow = true;
          root.add(block);
          mapSolids.push(block);
          if (tall) {
            const upper = new THREE.Mesh(wallBoxGeo, wallMat);
            upper.position.set(x, 4.05, z);
            upper.castShadow = true;
            upper.receiveShadow = true;
            root.add(upper);
            mapSolids.push(upper);
          }
          const cap = new THREE.Mesh(wallCapGeo, wallCapMat);
          cap.position.set(x, tall ? 5.52 : 2.82, z);
          cap.castShadow = true;
          cap.raycast = () => {};
          tierFastGroup.add(cap);
          mapColliders.push({ x, z, hw: GEM_TILE / 2 + 0.04, hd: GEM_TILE / 2 + 0.04, y1: wallTopY, tall });
          const ladderDir = ladderSpecs.get(`${c},${r}`);
          if (ladderDir) {
            const faceZ = z + ladderDir * (GEM_TILE / 2);
            const lz = faceZ + ladderDir * 0.09;
            const railH = wallTopY + 0.12;
            const lg = new THREE.Group();
            // Side rails sit at x ± 0.44 (width 0.08 -> inner faces at ±0.40); rungs are slim 0.80 m cylinders spanning
            // cleanly BETWEEN inner rail faces with zero overlapping/coplanar surfaces (100% eliminates Z-fighting!).
            const railGeo = new THREE.BoxGeometry(0.08, railH, 0.08);
            const rungGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.79, 8);
            rungGeo.rotateZ(Math.PI / 2);
            for (const sx of [-0.44, 0.44]) {
              const rail = new THREE.Mesh(railGeo, ironMat);
              rail.position.set(x + sx, railH / 2, lz);
              rail.raycast = () => {};
              lg.add(rail);
            }
            for (let ry = 0.36; ry < wallTopY - 0.05; ry += 0.36) {
              const rung = new THREE.Mesh(rungGeo, ladderRungMat);
              rung.position.set(x, ry, lz);
              rung.raycast = () => {};
              lg.add(rung);
            }
            root.add(lg);
            gemLadders.push({ x, z, faceZ, dir: ladderDir, top: wallTopY, col: c, row: r });
          }
        } else if (ch === 'B') {
          // Split every 3x3 m bush square into 4 equal 1.5x1.5 m destructible sub-bushes (1500 HP each, NO HP bar)!
          const qHalf = GEM_TILE * 0.25; // 0.75 m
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
            root.add(core);
            bushCores.push(core);

            const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
            stump.position.set(cx, 0, cz);
            stump.rotation.y = ((bushBoxes.length * 1.13) % (Math.PI * 2));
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
        } else if (ch === 'C') {
          // Glowing Magenta Crystal Cluster (solid cover prop!).
          const cg = new THREE.Group();
          cg.position.set(x, 0, z);
          const baseRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), cliffRimMat);
          baseRock.scale.set(1.05, 0.45, 1.05);
          baseRock.position.y = 0.28;
          cg.add(baseRock);
          for (const [sx, sz, h, rad, rx, rz] of [
            [0, 0, 2.55, 0.46, 0.08, -0.06],
            [0.52, 0.25, 1.85, 0.34, 0.28, -0.32],
            [-0.48, 0.32, 1.65, 0.30, 0.24, 0.36],
            [0.12, -0.52, 1.55, 0.28, -0.34, 0.14],
          ]) {
            const sp = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), crystalMat);
            sp.position.set(sx, h * 0.48, sz);
            sp.rotation.set(rx, sx * 2, rz);
            sp.castShadow = true;
            cg.add(sp);
            mapSolids.push(sp);
          }
          const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), crystalCoreMat);
          core.position.set(0, 1.25, 0);
          core.raycast = () => {};
          cg.add(core);
          root.add(cg);
          mapColliders.push({ x, z, hw: 1.15, hd: 1.15, y1: 2.5 });
        } else if (ch === 'S') {
          // Mine Skull prop sitting right on the floor (Fast+ tier).
          const sk = new THREE.Group();
          sk.position.set(x, 0.32, z);
          sk.rotation.y = (c * 1.3 + r * 0.9) % (Math.PI * 2);
          const cr = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), skullMat);
          cr.scale.set(1, 0.92, 1.05);
          const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.24), skullMat);
          jaw.position.set(0, -0.22, 0.14);
          sk.add(cr, jaw);
          for (const s of [-1, 1]) {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), socketMat);
            eye.position.set(s * 0.12, 0.02, 0.29);
            sk.add(eye);
          }
          sk.traverse((m) => (m.raycast = () => {}));
          tierFastGroup.add(sk);
        } else if (ch === 'M') {
          // Iconic Central Wooden Mine Shaft Gem Spawner at (0, 0)!
          const shaft = new THREE.Group();
          shaft.position.set(x, 0, z);
          // Outer wooden curb frame
          for (const s of [-1, 1]) {
            const bx = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.65, 0.36), woodMat);
            bx.position.set(0, 0.325, s * 1.38);
            const bz = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.65, 3.1), woodMat);
            bz.position.set(s * 1.38, 0.325, 0);
            shaft.add(bx, bz);
            mapSolids.push(bx, bz);
          }
          // 4 heavy timber corner posts with iron bands
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 1.15, 10), woodDarkMat);
              post.position.set(sx * 1.38, 0.58, sz * 1.38);
              const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 10), ironMat);
              cap.position.set(sx * 1.38, 1.12, sz * 1.38);
              shaft.add(post, cap);
            }
          }
          // Deep dark glowing purple crystal shaft interior
          shaftPitMat = new THREE.MeshBasicMaterial({ color: 0x26083b });
          const pit = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 2.45), shaftPitMat);
          pit.position.y = 0.08;
          pit.raycast = () => {};
          shaftRingMat = new THREE.MeshBasicMaterial({
            color: 0xf052ff,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const glowRing = new THREE.Mesh(new THREE.RingGeometry(1.65, 2.05, 40), shaftRingMat);
          glowRing.rotation.x = -Math.PI / 2;
          glowRing.position.y = 0.05;
          glowRing.raycast = () => {};
          shaft.add(pit, glowRing);
          root.add(shaft);
          mapColliders.push({ x, z, hw: 1.55, hd: 1.55, y1: 1.25 });

          // Rising amethyst energy motes from the central mine shaft (Balanced+ / High tier).
          for (let k = 0; k < 14; k++) {
            const pm = new THREE.MeshBasicMaterial({
              color: k % 2 ? 0xff70ff : 0xc084fc,
              transparent: true,
              opacity: 0.85,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            });
            const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), pm);
            p.raycast = () => {};
            tierBalancedGroup.add(p);
            shaftParticles.push({ mesh: p, mat: pm, t: k / 14, a: k * 2.1, r: 0.25 + (k % 5) * 0.18 });
          }
        }
      }
    }

    // 4a. Build cohesive lush swaying bush hedges for each 1.5x1.5 m sub-bush (4 sub-bushes per original 3x3 square):
    // - ONE GPU-instanced organic rounded undergrowth cushion per sub-bush (scaled 0.5 in XZ!)
    // - ONE GPU-instanced field of 10 broad 5-blade fanned grass/wheat-ear sheaves per sub-bush (40 per original tile!)
    const SHEAVES_PER_QUAD = 10;
    const QUAD_SIZE = GEM_TILE * 0.5;
    stalkMaxCount = bushBoxes.length * SHEAVES_PER_QUAD;
    if (bushBoxes.length > 0) {
      const moundGeo = buildOrganicBushMoundGeometry();
      bushMoundMat = createStalkFieldMaterial({ isMound: true });
      bushMoundMesh = new THREE.InstancedMesh(moundGeo, bushMoundMat, bushBoxes.length);
      bushMoundMesh.raycast = () => {};
      bushMoundMesh.frustumCulled = false;
      const moundPalette = [
        new THREE.Color(0x0d5c74),
        new THREE.Color(0x116b82),
        new THREE.Color(0x0e6678),
        new THREE.Color(0x147288),
      ];
      const mDummy = new THREE.Object3D();
      for (let bi = 0; bi < bushBoxes.length; bi++) {
        const bb = bushBoxes[bi];
        mDummy.position.set(bb.cx, 0, bb.cz);
        mDummy.rotation.set(0, ((bi * 1.5708) % (Math.PI * 2)), 0);
        mDummy.scale.set(
          0.52 + ((bi * 7) % 5) * 0.012,
          0.95 + ((bi * 11) % 6) * 0.03,
          0.52 + ((bi * 13) % 5) * 0.012,
        );
        mDummy.updateMatrix();
        bb.moundMatrix = mDummy.matrix.clone();
        bushMoundMesh.setMatrixAt(bi, mDummy.matrix);
        bushMoundMesh.setColorAt(bi, moundPalette[bi % moundPalette.length]);
      }
      bushMoundMesh.instanceMatrix.needsUpdate = true;
      if (bushMoundMesh.instanceColor) bushMoundMesh.instanceColor.needsUpdate = true;
      root.add(bushMoundMesh);
    }
    if (stalkMaxCount > 0) {
      const sheafGeo = buildTuftSheafGeometry();
      stalkFieldMat = createStalkFieldMaterial({ isMound: false });
      stalkFieldMesh = new THREE.InstancedMesh(sheafGeo, stalkFieldMat, stalkMaxCount);
      stalkFieldMesh.raycast = () => {};
      stalkFieldMesh.frustumCulled = false;
      const dummy = new THREE.Object3D();
      const colPalette = [
        new THREE.Color(0x127892),
        new THREE.Color(0x1996b0),
        new THREE.Color(0x23b6ca),
        new THREE.Color(0x158a84),
        new THREE.Color(0x30cad6),
      ];
      let idx = 0;
      // Interleave by layer s = 0..SHEAVES_PER_QUAD-1 across all sub-bushes so every graphics tier covers every sub-bush!
      for (let s = 0; s < SHEAVES_PER_QUAD; s++) {
        for (let bi = 0; bi < bushBoxes.length; bi++) {
          const bb = bushBoxes[bi];
          const h1 = ((s * 0.6180339887 + bi * 0.371) % 1);
          const h2 = ((s * 0.3819660113 + bi * 0.713) % 1);
          let ox = (h1 - 0.5) * (QUAD_SIZE + 0.06);
          let oz = (h2 - 0.5) * (QUAD_SIZE + 0.06);
          if (s < 4) {
            const side = s % 4;
            const along = (h1 - 0.5) * (QUAD_SIZE * 0.88);
            const edge = 0.44 + h2 * 0.24;
            if (side === 0) { ox = edge; oz = along; }
            else if (side === 1) { ox = -edge; oz = along; }
            else if (side === 2) { ox = along; oz = edge; }
            else { ox = along; oz = -edge; }
          }
          const hScale = 0.80 + ((s * 17 + bi * 7) % 10) * 0.036;
          const wScale = 0.62 + ((s * 11 + bi * 13) % 7) * 0.045;
          dummy.position.set(bb.cx + ox, 0, bb.cz + oz);
          dummy.rotation.set(
            (((s * 7 + bi) % 9) - 4) * 0.03,
            ((s * 2.39996 + bi * 1.1) % (Math.PI * 2)),
            (((s * 5 + bi * 3) % 9) - 4) * 0.03,
          );
          dummy.scale.set(wScale, hScale, wScale);
          dummy.updateMatrix();
          bb.sheafIndices.push(idx);
          bb.sheafMatrices.push(dummy.matrix.clone());
          stalkFieldMesh.setMatrixAt(idx, dummy.matrix);
          stalkFieldMesh.setColorAt(idx, colPalette[(s + bi) % colPalette.length]);
          idx++;
        }
      }
      stalkFieldMesh.instanceMatrix.needsUpdate = true;
      if (stalkFieldMesh.instanceColor) stalkFieldMesh.instanceColor.needsUpdate = true;
      root.add(stalkFieldMesh);
    }

    // 4b. Corner Base Pickups (for EACH team: 1 Medkit in right corner + 1 Shield/Fire-Rate Boost in left corner, 25 s respawn!).
    const pickupDefs = [
      { kind: 'medkit', x: -21.0, z: -38.0 }, // Blue base right corner (facing map)
      { kind: 'boost',  x:  26.5, z: -38.0 }, // Blue base left corner (facing map)
      { kind: 'medkit', x:  21.0, z:  38.0 }, // Red base right corner (180° mirror)
      { kind: 'boost',  x: -26.5, z:  38.0 }, // Red base left corner (180° mirror)
    ];
    for (const def of pickupDefs) {
      const isMed = def.kind === 'medkit';
      const pg = new THREE.Group();
      pg.position.set(def.x, 0, def.z);
      const padCol = isMed ? 0x32e88a : 0xffc838;
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.96, 28),
        new THREE.MeshBasicMaterial({ color: padCol, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.04;
      pg.add(padRing);

      const icon = new THREE.Group();
      icon.position.y = 0.78;
      if (isMed) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.42), new THREE.MeshStandardMaterial({ color: 0xf4fff8, roughness: 0.35 }));
        const cMat = new THREE.MeshBasicMaterial({ color: 0x16c768 });
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.45), cMat);
        const cv = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.45), cMat);
        icon.add(box, ch, cv);
      } else {
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.38, 0),
          new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xff9d1a, emissiveIntensity: 1.25, roughness: 0.2, metalness: 0.35 }),
        );
        const aura = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.04, 6, 22),
          new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        aura.rotation.x = Math.PI / 3;
        icon.add(gem, aura);
      }
      pg.add(icon);
      pg.traverse((m) => (m.raycast = () => {}));
      root.add(pg);
      basePickups.push({ kind: def.kind, x: def.x, y: 0, z: def.z, cd: 0, group: pg, icon, padRing });
    }

    // 5. Real Physical Wooden Mine Support Beams & Pillars (grappleable & standable on ALL graphics tiers!) + Balanced-Tier rocks & lanterns.
    for (let i = -3; i <= 3; i++) {
      const zPos = i * 12;
      for (const sx of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 14, 1.1), woodDarkMat);
        pillar.position.set(sx * (GEM_HALF_W + 0.3), 7, zPos);
        root.add(pillar);
        mapSolids.push(pillar);

        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), cliffRimMat);
        rock.position.set(sx * (GEM_HALF_W + 2.6), 4.5 + (Math.abs(i) % 2) * 2.0, zPos + 3);
        rock.scale.set(1.1, 2.1, 1.4);
        rock.raycast = () => {};
        tierBalancedGroup.add(rock);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(GEM_HALF_W * 2 + 2, 0.9, 1.0), woodDarkMat);
      beam.position.set(0, 14.0, zPos);
      beam.userData.isBeam = true;
      root.add(beam);
      mapSolids.push(beam);
      mapColliders.push({ x: 0, z: zPos, hw: GEM_HALF_W + 1, hd: 0.5, y0: 13.55, y1: 14.45 });

      // Warm mine lanterns hanging on side walls!
      for (const sx of [-1, 1]) {
        const lGroup = new THREE.Group();
        lGroup.position.set(sx * (GEM_HALF_W - 0.15), 4.6, zPos);
        const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: 0xffd36e }));
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffa833,
          transparent: true,
          opacity: 0.38,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 8), haloMat);
        lGroup.add(lamp, halo);
        lGroup.traverse((m) => (m.raycast = () => {}));
        tierBalancedGroup.add(lGroup);
        lanternHalos.push({ halo, mat: haloMat, phase: i * 1.4 + sx });
      }
    }

    // 6. HIGH-TIER Ultra-Rich Living Cavern Atmosphere (floating amethyst fireflies, dramatic skylight shafts, crystal spires high on cliffs!).
    for (let i = 0; i < 110; i++) {
      const col = i % 3 === 0 ? 0xff70f7 : i % 3 === 1 ? 0x62f5ff : 0xffd86b;
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mat);
      const bx = ((i * 29) % 58) - 29;
      const bz = ((i * 43) % 74) - 37;
      const by = 0.8 + ((i * 17) % 85) / 10;
      dot.position.set(bx, by, bz);
      dot.raycast = () => {};
      tierHighGroup.add(dot);
      fireflies.push({ mesh: dot, mat, bx, by, bz, phase: i * 0.83, speed: 0.6 + (i % 5) * 0.22 });
    }
    // Giant glowing ceiling crystal formations & atmospheric violet skylight beams on High tier!
    for (const [cx, cz] of [[-24, -22], [24, 22], [-22, 18], [22, -18], [0, 0]]) {
      const beamMat = new THREE.MeshBasicMaterial({
        color: cx === 0 && cz === 0 ? 0xe879f9 : 0x7c3aed,
        transparent: true,
        opacity: cx === 0 && cz === 0 ? 0.14 : 0.08,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(cx === 0 ? 1.8 : 2.6, cx === 0 ? 3.8 : 5.4, 22, 18, 1, true), beamMat);
      beam.position.set(cx, 11, cz);
      beam.raycast = () => {};
      tierHighGroup.add(beam);
    }
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -34 + Math.floor(i / 2) * 9.5;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.2, 6), crystalMat);
      spire.position.set(side * (GEM_HALF_W + 0.6), 6.5 + (i % 3) * 1.4, z);
      spire.rotation.z = side * 0.45;
      spire.raycast = () => {};
      tierHighGroup.add(spire);
    }

    // 3D wind-swaying perimeter grass stalks + deep dark foliage shadow backing (seals outside view with real 3D grass!)
    const edgeStalks = createBushEdgeStalksMesh(bushBoxes, { hueBase: 0.51, sat: 0.72, lightBase: 0.34 });
    bushEdgeStalkMesh = edgeStalks.mesh;
    bushEdgeStalkMat = edgeStalks.mat;
    bushWallMat = createBushBoundaryWallMaterial({
      bottomCol: 0x03141c,
      midCol: 0x05242e,
      topCol: 0x0a3b45,
      rimCol: 0x269ea0,
    });
    bushWallMesh = new THREE.Mesh(buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22), bushWallMat);
    bushWallMesh.raycast = () => {};
    bushWallMesh.visible = false;
    const { lineGeo } = buildBushPerimeterBorderGeometry(bushBoxes, 0.34);
    bushBorderLine = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0x8ef5e4, transparent: true, opacity: 0.55 }),
    );
    bushBorderLine.raycast = () => {};
    bushBorderLine.visible = false;
    root.add(bushWallMesh, bushEdgeStalkMesh, bushBorderLine);

    o.scene.add(root, cameraBushRig);
  }

  function setGraphics(tier) {
    currentTier = tier;
    tierFastGroup.visible = tier !== 'ultra';
    tierBalancedGroup.visible = tier === 'balanced' || tier === 'high';
    tierHighGroup.visible = tier === 'high';
    if (stalkFieldMesh) {
      const frac = tier === 'high' ? 1.0 : tier === 'balanced' ? 0.65 : tier === 'fast' ? 0.35 : 0;
      stalkFieldMesh.count = Math.floor(stalkMaxCount * frac);
      stalkFieldMesh.visible = stalkFieldMesh.count > 0;
    }
    if (bushMoundMesh) {
      bushMoundMesh.visible = tier !== 'ultra';
    }
    if (stalkFieldMat) {
      stalkFieldMat.uniforms.uWindAmp.value = tier === 'high' ? 0.22 : tier === 'balanced' ? 0.16 : 0.09;
    }
    if (bushMoundMat) {
      bushMoundMat.uniforms.uWindAmp.value = tier === 'high' ? 0.11 : tier === 'balanced' ? 0.08 : 0.04;
    }
    // On 'ultra' (lowest graphics), show painted stalk-imitation boxes (ONLY for uncut bushes); on fast/balanced/high hide sharp boxes!
    const useBoxImitation = tier === 'ultra';
    for (const b of bushBoxes) {
      if (b.core) {
        b.core.visible = useBoxImitation && !b.cut;
        if (useBoxImitation) b.core.scale.set(1.14, 1.10, 1.14);
      }
    }
    for (const m of crystalGlowMats) {
      m.emissiveIntensity = tier === 'high' ? 1.55 : tier === 'balanced' ? 1.05 : tier === 'fast' ? 0.72 : 0.45;
    }
  }

  // ── DESTRUCTIBLE 2×2 BUSHES (1000 HP each, NO HP bar, bullets pass through without stopping!) ──
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

  function rebuildBushPerimeter() {
    if (bushWallMesh) {
      const nextWall = buildBushBoundaryGeometry(bushBoxes, 2.55, 0.22);
      bushWallMesh.geometry?.dispose?.();
      bushWallMesh.geometry = nextWall;
    }
    if (bushEdgeStalkMesh) {
      updateBushEdgeStalksMesh(bushEdgeStalkMesh, bushBoxes, { hueBase: 0.51, sat: 0.72, lightBase: 0.34 });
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
      o.fx?.shatterBush?.(p, 0x34c759, 14);
      o.fx?.sparks?.(p, null, 'heal', 12, 4.2);
      o.sound?.('hit', p, 0.45);
      return true;
    }
    if (fxPos && Math.random() < 0.35) {
      o.fx?.sparks?.(fxPos, null, 'heal', 3, 2.2);
    }
    return false;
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

  // Damages EVERY uncut sub-bush intersected by a bullet/beam ray (NEVER stops or absorbs the bullet!).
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

  // Damages EVERY uncut sub-bush within `radius` of an AoE/Molotov/explosive/melee impact!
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

  // ── BUSH STEALTH & VISIBILITY (identical smoke mechanics; cut bushes do NOT conceal!) ──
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
    // Both eyes above bush canopy -> clear view over bushes
    if (from.y > 2.45 && to.y > 2.45) return false;
    // Extremely close (< 2.1 m) inside a bush -> barely visible (just like smoke!)
    if (from.distanceToSquared(to) <= BUSH_VISIBLE_DIST * BUSH_VISIBLE_DIST) return false;
    for (const b of bushBoxes) {
      if (b.cut) continue;
      if (segIntersectsBox2D(from.x, from.z, to.x, to.z, b.minX, b.maxX, b.minZ, b.maxZ)) return true;
    }
    return false;
  }

  // ── GEM SPAWNING, PICKUP, & DEATH DROPS ──
  function spawnGem(startPos, landPos) {
    const group = new THREE.Group();
    const crystal = new THREE.Mesh(gemGeo, gemGlowMat);
    crystal.scale.set(0.85, 1.35, 0.85);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xf472ff,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(gemHaloGeo, haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.58;
    group.add(crystal, halo);
    group.traverse((m) => (m.raycast = () => {}));
    group.position.copy(startPos);
    o.scene.add(group);
    looseGems.push({
      id: gemSeq++,
      start: startPos.clone(),
      land: landPos.clone(),
      p: startPos.clone(),
      flightT: 0,
      flightDur: 0.55,
      age: 0,
      group,
      crystal,
      halo,
      haloMat,
    });
  }

  function findClearLanding(cx, cz, minR = 2.1, maxR = 3.6) {
    for (let k = 0; k < 14; k++) {
      const a = Math.random() * Math.PI * 2;
      const r = minR + Math.random() * (maxR - minR);
      const lx = THREE.MathUtils.clamp(cx + Math.cos(a) * r, -GEM_HALF_W + 1.5, GEM_HALF_W - 1.5);
      const lz = THREE.MathUtils.clamp(cz + Math.sin(a) * r, -GEM_HALF_L + 1.5, GEM_HALF_L - 1.5);
      const hitWall = mapColliders.some((c) => Math.abs(lx - c.x) < c.hw + 0.45 && Math.abs(lz - c.z) < c.hd + 0.45);
      if (!hitWall) return new THREE.Vector3(lx, 0.72, lz);
    }
    return new THREE.Vector3(THREE.MathUtils.clamp(cx, -GEM_HALF_W + 2, GEM_HALF_W - 2), 0.72, THREE.MathUtils.clamp(cz + 2.4, -GEM_HALF_L + 2, GEM_HALF_L - 2));
  }

  function dropGemsAt(pos, count) {
    if (!active || count <= 0) return;
    const origin = new THREE.Vector3(pos.x, Math.max(0.8, (pos.y || 0) + 0.8), pos.z);
    for (let i = 0; i < count; i++) {
      const land = findClearLanding(pos.x, pos.z, 0.9, 2.8);
      spawnGem(origin, land);
    }
    o.sound?.('gemSpawn', origin, 0.9);
  }

  function removeGem(i) {
    const gm = looseGems[i];
    o.scene.remove(gm.group);
    gm.haloMat.dispose();
    looseGems.splice(i, 1);
  }

  const remoteGemsById = new Map();
  const getRemotes = () => (o.remotes ? o.remotes() : (o.remote?.() ? [o.remote()] : []));

  function teamGemTotals() {
    let blue = o.myTeam() === 'blue' ? playerGems : 0;
    let red = o.myTeam() === 'red' ? playerGems : 0;
    const rems = getRemotes();
    if (rems.length) {
      for (const r of rems) {
        const cnt = remoteGemsById.get(r.id || 'remote') || 0;
        if (cnt > 0) {
          if (r.team === 'blue') blue += cnt;
          else if (r.team === 'red') red += cnt;
        }
      }
    } else if (remoteGems > 0) {
      if (o.myTeam() === 'blue') red += remoteGems;
      else blue += remoteGems;
    }
    for (const b of o.bots) {
      if (!b.alive || !(b.gems > 0)) continue;
      if (b.team === 'blue') blue += b.gems;
      else red += b.gems;
    }
    return { blue, red };
  }

  function resetMatchState() {
    while (looseGems.length) removeGem(looseGems.length - 1);
    spawnTimer = 3.0;
    playerGems = 0;
    remoteGems = 0;
    remoteGemsById.clear();
    holdTeam = null;
    holdTimer = GEM_HOLD_SECONDS;
    splashTeam = null;
    splashTimer = 0;
    lastCountdownBeep = -1;
    cameraBushRig.visible = false;
    if (typeof document !== 'undefined') {
      const bigT = document.querySelector('#gemBigTimer');
      if (bigT) bigT.style.display = 'none';
      const sp = document.querySelector('#gemCountdownSplash');
      if (sp) sp.style.display = 'none';
    }
    if (bushWallMesh) bushWallMesh.visible = false;
    if (bushEdgeStalkMesh) bushEdgeStalkMesh.visible = false;
    if (bushBorderLine) bushBorderLine.visible = false;
    for (const pk of basePickups) {
      pk.cd = 0;
      pk.icon.visible = true;
    }
    for (const b of o.bots) {
      b.gems = 0;
      if (b.gemBadge) b.gemBadge.visible = false;
    }
    let anyRestored = false;
    for (const b of bushBoxes) {
      if (b.cut) { setBushCut(b, false, true); anyRestored = true; }
      else b.hp = BUSH_MAX_HP;
    }
    if (anyRestored) rebuildBushPerimeter();
  }

  function activate(tier, mapId = 'map1') {
    activeMapId = GEM_MAPS[mapId] ? mapId : 'map1';
    buildArenaGeometry();
    active = true;
    root.visible = true;
    setGraphics(tier || 'balanced');
    resetMatchState();
    return { solids: mapSolids, colliders: mapColliders };
  }

  function deactivate() {
    active = false;
    root.visible = false;
    cameraBushRig.visible = false;
    resetMatchState();
  }

  function onPlayerDied(deathPos) {
    if (!active || playerGems <= 0) return 0;
    const dropped = playerGems;
    playerGems = 0;
    dropGemsAt(deathPos, dropped);
    return dropped;
  }

  function onBotDied(b) {
    if (!active || !(b.gems > 0)) return 0;
    const dropped = b.gems;
    b.gems = 0;
    if (b.gemBadge) b.gemBadge.visible = false;
    dropGemsAt(b.g.position, dropped);
    return dropped;
  }

  function onRemoteDied(idOrPos, maybePos) {
    if (!active) return 0;
    if (typeof idOrPos === 'string') {
      const dropped = remoteGemsById.get(idOrPos) || 0;
      if (dropped <= 0) return 0;
      remoteGemsById.set(idOrPos, 0);
      remoteGems = Math.max(0, remoteGems - dropped);
      if (maybePos) dropGemsAt(maybePos, dropped);
      return dropped;
    }
    if (remoteGems <= 0) return 0;
    const dropped = remoteGems;
    remoteGems = 0;
    remoteGemsById.clear();
    dropGemsAt(idOrPos, dropped);
    return dropped;
  }

  function getNetState() {
    const { blue, red } = teamGemTotals();
    return {
      b: blue,
      r: red,
      pg: playerGems,
      rg: remoteGems,
      hid: o.myId?.() || null,
      rgById: Object.fromEntries(remoteGemsById),
      ht: holdTeam,
      hm: Number(holdTimer.toFixed(2)),
      st: splashTimer > 0 ? splashTeam : null,
      lg: looseGems.map((gm) => [gm.id, Number(gm.p.x.toFixed(2)), Number(gm.p.y.toFixed(2)), Number(gm.p.z.toFixed(2))]),
      bg: o.bots.map((b) => b.gems || 0),
      cb: bushBoxes.filter((b) => b.cut).map((b) => b.id),
      pk: basePickups.map((pk) => Number(pk.cd.toFixed(1))),
    };
  }

  function applyNetState(ns) {
    if (!active || !ns) return;
    // Sync host-authoritative gem counts & countdown for Guest display
    const prevLocalGems = playerGems;
    const myId = o.myId?.();
    if (ns.rgById && myId) {
      playerGems = ns.rgById[myId] || 0;
      remoteGemsById.clear();
      if (ns.hid && ns.hid !== myId) remoteGemsById.set(ns.hid, ns.pg || 0);
      for (const [k, v] of Object.entries(ns.rgById)) {
        if (k !== myId) remoteGemsById.set(k, v || 0);
      }
      remoteGems = [...remoteGemsById.values()].reduce((s, n) => s + n, 0);
    } else if (o.myTeam() === 'red') {
      playerGems = ns.rg || 0;
      remoteGems = ns.pg || 0;
    } else {
      playerGems = ns.pg || 0;
      remoteGems = ns.rg || 0;
    }
    if (playerGems > prevLocalGems) {
      o.sound?.('gemPickup', null, 1.15);
    }
    if (ns.ht && holdTeam !== ns.ht) {
      splashTeam = ns.ht;
      splashTimer = 2.6;
    } else if (!ns.ht) {
      splashTeam = null;
      splashTimer = 0;
    }
    holdTeam = ns.ht || null;
    holdTimer = Number.isFinite(ns.hm) ? ns.hm : GEM_HOLD_SECONDS;
    if (Array.isArray(ns.bg)) {
      o.bots.forEach((b, i) => { b.gems = ns.bg[i] || 0; });
    }
    if (Array.isArray(ns.cb)) {
      const cutSet = new Set(ns.cb);
      for (const b of bushBoxes) {
        if (cutSet.has(b.id) && !b.cut) setBushCut(b, true);
      }
    }
    if (Array.isArray(ns.pk)) {
      ns.pk.forEach((cd, i) => {
        const pk = basePickups[i];
        if (!pk) return;
        const nextCd = Number(cd) || 0;
        if ((pk.localLockUntil || 0) > ageClock && nextCd <= 0.1) return;
        if (nextCd > 0.1) pk.localLockUntil = 0;
        pk.cd = nextCd;
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.82 : 0.22;
      });
    }
    if (Array.isArray(ns.lg)) {
      const wantIds = new Set(ns.lg.map((it) => it[0]));
      for (let i = looseGems.length - 1; i >= 0; i--) {
        if (!wantIds.has(looseGems[i].id)) removeGem(i);
      }
      for (const [id, x, y, z] of ns.lg) {
        let gm = looseGems.find((g) => g.id === id);
        if (!gm) {
          const p = new THREE.Vector3(x, y, z);
          spawnGem(p, p);
          gm = looseGems[looseGems.length - 1];
          gm.id = id;
          gm.flightT = gm.flightDur;
        } else {
          gm.land.set(x, y, z);
          gm.p.set(x, y, z);
          gm.group.position.set(x, y, z);
        }
      }
    }
  }

  function update(dt) {
    if (!active) return null;
    ageClock += dt;
    const isGuestClient = !!o.isGuest?.();

    // 1. Animate cavern atmosphere (GPU swaying cohesive grass-tuft hedges, shaft glow, fireflies, lanterns).
    if (stalkFieldMat && stalkFieldMesh?.visible) {
      stalkFieldMat.uniforms.uTime.value = ageClock;
    }
    if (bushMoundMat && bushMoundMesh?.visible) {
      bushMoundMat.uniforms.uTime.value = ageClock;
    }
    if (shaftRingMat) {
      const chargeFrac = 1 - Math.max(0, spawnTimer) / GEM_SPAWN_INTERVAL;
      shaftRingMat.opacity = 0.42 + 0.45 * chargeFrac + 0.1 * Math.sin(ageClock * 8);
    }
    if (currentTier === 'balanced' || currentTier === 'high') {
      for (const sp of shaftParticles) {
        sp.t = (sp.t + dt * 0.45) % 1;
        const a = sp.a + ageClock * 1.4;
        sp.mesh.position.set(Math.cos(a) * sp.r, 0.25 + sp.t * 2.8, Math.sin(a) * sp.r);
        sp.mesh.rotation.y += dt * 4;
        sp.mat.opacity = Math.sin(sp.t * Math.PI) * 0.85;
      }
      for (const lh of lanternHalos) {
        lh.mat.opacity = 0.30 + 0.12 * Math.sin(ageClock * 5.5 + lh.phase);
      }
    }
    if (currentTier === 'high') {
      for (const fr of swayingFronds) {
        fr.g.rotation.z = Math.sin(ageClock * 2.1 + fr.phase) * 0.045;
      }
      for (const ff of fireflies) {
        ff.mesh.position.set(
          ff.bx + Math.sin(ageClock * ff.speed + ff.phase) * 1.1,
          ff.by + Math.cos(ageClock * ff.speed * 1.3 + ff.phase) * 0.55,
          ff.bz + Math.cos(ageClock * ff.speed * 0.9 + ff.phase) * 1.1,
        );
        ff.mat.opacity = 0.35 + 0.45 * Math.abs(Math.sin(ageClock * 2.4 + ff.phase));
      }
    }

    // 2. Inside-bush visibility: smooth opaque outer perimeter wall seals outside view completely; long corridors sealed past 5.0 m!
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
      for (const b of bushBoxes) {
        if (b.core) b.core.visible = !b.cut;
      }
    }

    // 3. Central Mine Shaft gem spawner (host/solo authoritative; guest receives synced loose gems!).
    if (!isGuestClient) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = GEM_SPAWN_INTERVAL;
        const land = findClearLanding(0, 0, 2.1, 3.6);
        spawnGem(new THREE.Vector3(0, 0.75, 0), land);
        o.sound?.('gemSpawn', new THREE.Vector3(0, 1.2, 0), 0.95);
        o.fx?.flash?.(new THREE.Vector3(0, 1.2, 0), 0xf052ff, 2.2, 0.3);
      }
    }

    // 4. Animate loose gems + handle player, remote players, & bot pickups!
    const playerAlive = o.playerAlive();
    const cp = o.camera.position;
    const rems = getRemotes();
    for (let i = looseGems.length - 1; i >= 0; i--) {
      const gm = looseGems[i];
      gm.age += dt;
      if (gm.flightT < gm.flightDur) {
        gm.flightT = Math.min(gm.flightDur, gm.flightT + dt);
        const u = gm.flightT / gm.flightDur;
        gm.p.lerpVectors(gm.start, gm.land, u);
        gm.p.y += Math.sin(u * Math.PI) * 2.2;
      } else {
        gm.p.copy(gm.land);
        gm.p.y = gm.land.y + Math.sin(gm.age * 3.8 + gm.id) * 0.14;
      }
      gm.group.position.copy(gm.p);
      gm.crystal.rotation.y += dt * 2.6;
      gm.haloMat.opacity = 0.55 + 0.25 * Math.sin(gm.age * 5);

      // Can pick up once landed (or past 60% flight) — host/solo authoritative!
      if (!isGuestClient && gm.flightT >= gm.flightDur * 0.65) {
        if (playerAlive && Math.hypot(cp.x - gm.p.x, cp.z - gm.p.z) <= 1.65 && Math.abs(cp.y - gm.p.y) <= 2.2) {
          playerGems++;
          o.sound?.('gemPickup', null, 1.15);
          o.fx?.sparks?.(gm.p, null, 'heal', 12, 3.5);
          removeGem(i);
          continue;
        }
        let pickedByRemote = false;
        for (const rem of rems) {
          if (!rem?.alive || rem.invulnerable) continue;
          if (Math.hypot(rem.eye.x - gm.p.x, rem.eye.z - gm.p.z) <= 1.65 && Math.abs(rem.eye.y - gm.p.y) <= 2.2) {
            const rid = rem.id || 'remote';
            remoteGemsById.set(rid, (remoteGemsById.get(rid) || 0) + 1);
            remoteGems++;
            o.sound?.('gemPickup', gm.p, 0.75);
            o.fx?.sparks?.(gm.p, null, 'heal', 12, 3.5);
            removeGem(i);
            pickedByRemote = true;
            break;
          }
        }
        if (pickedByRemote) continue;
        let pickedByBot = false;
        for (const b of o.bots) {
          if (!b.alive) continue;
          if (Math.hypot(b.g.position.x - gm.p.x, b.g.position.z - gm.p.z) <= 1.5) {
            b.gems = (b.gems || 0) + 1;
            o.sound?.('gemPickup', gm.p, 0.55);
            removeGem(i);
            pickedByBot = true;
            break;
          }
        }
        if (pickedByBot) continue;
      }
    }

    // 4b. Update corner Medkit & Shield/Fire-Rate Boost pads (25 s respawn, host-synced in MP!)
    for (let pkIdx = 0; pkIdx < basePickups.length; pkIdx++) {
      const pk = basePickups[pkIdx];
      if (pk.cd > 0) {
        pk.cd = Math.max(0, pk.cd - dt);
        pk.icon.visible = pk.cd <= 0;
        pk.padRing.material.opacity = pk.cd <= 0 ? 0.82 : 0.22;
        continue;
      }
      pk.icon.visible = true;
      pk.padRing.material.opacity = 0.82;
      pk.icon.rotation.y += dt * 2.2;
      pk.icon.position.y = 0.78 + Math.sin(ageClock * 3.4 + pk.x) * 0.1;
      if (playerAlive && Math.hypot(cp.x - pk.x, cp.z - pk.z) <= 1.65 && Math.abs(cp.y - 1.7) <= 1.8) {
        if (pk.kind === 'medkit') {
          if (o.needsHeal?.() ?? true) {
            pk.cd = 25;
            pk.localLockUntil = ageClock + 0.85;
            pk.icon.visible = false;
            pk.padRing.material.opacity = 0.22;
            if (isGuestClient) o.send?.({ t: 'modePickup', mode: 'gemgrab', idx: pkIdx });
            o.onPickMedkit?.({ x: pk.x, y: 0, z: pk.z });
          }
        } else {
          pk.cd = 25;
          pk.localLockUntil = ageClock + 0.85;
          pk.icon.visible = false;
          pk.padRing.material.opacity = 0.22;
          if (isGuestClient) o.send?.({ t: 'modePickup', mode: 'gemgrab', idx: pkIdx });
          o.onPickBoost?.({ x: pk.x, y: 0, z: pk.z });
        }
      }
    }

    // 5. Update glowing floating gem crystal icon above bots carrying gems!
    for (const b of o.bots) {
      if (b.alive && (b.gems || 0) > 0) {
        if (!b.gemBadge) {
          const badge = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.22, 0),
            new THREE.MeshBasicMaterial({ color: 0xff5ef7 }),
          );
          badge.position.set(0, 2.58, 0);
          badge.raycast = () => {};
          b.g.add(badge);
          b.gemBadge = badge;
        }
        b.gemBadge.visible = !obscureBush(o.camera.position, b.g.position.clone().add(new THREE.Vector3(0, 1.4, 0)));
        b.gemBadge.rotation.y += dt * 3.6;
        b.gemBadge.scale.setScalar(0.85 + Math.min(1.0, (b.gems || 1) * 0.12));
      } else if (b.gemBadge) {
        b.gemBadge.visible = false;
      }
    }

    // 6. Check 10-gem + 15-second hold victory condition!
    const { blue, red } = teamGemTotals();
    let leader = null;
    if (blue >= GEM_WIN_COUNT && blue > red) leader = 'blue';
    else if (red >= GEM_WIN_COUNT && red > blue) leader = 'red';

    if (splashTimer > 0) splashTimer = Math.max(0, splashTimer - dt);
    let winner = null;
    if (!isGuestClient && leader) {
      if (holdTeam !== leader) {
        const stolen = !!holdTeam;
        holdTeam = leader;
        holdTimer = GEM_HOLD_SECONDS;
        splashTeam = leader;
        splashTimer = 2.6;
        lastCountdownBeep = Math.ceil(holdTimer);
        if (stolen) {
          o.notify?.(leader === 'blue' ? 'СИНЯЯ КОМАНДА ПЕРЕХВАТИЛА ОТСЧЁТ (26 С)!' : 'КРАСНАЯ КОМАНДА ПЕРЕХВАТИЛА ОТСЧЁТ (26 С)!');
        }
      } else {
        holdTimer = Math.max(0, holdTimer - dt);
        const sec = Math.ceil(holdTimer);
        if (sec <= 5 && sec > 0 && sec !== lastCountdownBeep) {
          lastCountdownBeep = sec;
          o.sound?.('gemSpawn', null, 0.7);
        }
        if (holdTimer <= 0) {
          winner = leader;
        }
      }
    } else if (!isGuestClient) {
      if (holdTeam) {
        holdTeam = null;
        holdTimer = GEM_HOLD_SECONDS;
        splashTeam = null;
        splashTimer = 0;
        o.notify?.('ОБРАТНЫЙ ОТСЧЁТ СБРОШЕН!');
      }
    }

    return {
      blue,
      red,
      playerGems,
      holdTeam,
      holdTimer,
      holdSec: Math.max(1, Math.ceil(holdTimer)),
      splashTeam: splashTimer > 0 ? splashTeam : null,
      spawnTimer,
      winner,
      looseCount: looseGems.length,
    };
  }

  function listLooseGems() {
    return looseGems.map((gm) => ({ id: gm.id, x: gm.land.x, z: gm.land.z }));
  }

  function nearestLooseGem(pos, maxDist = 14) {
    let best = null, bestD = maxDist * maxDist;
    for (const gm of looseGems) {
      const d = (gm.land.x - pos.x) ** 2 + (gm.land.z - pos.z) ** 2;
      if (d < bestD) { bestD = d; best = gm.land; }
    }
    return best;
  }

  function nearestReadyMedkit(pos, maxDist = 26) {
    let best = null, bestD = maxDist * maxDist;
    for (const pk of basePickups) {
      if (pk.kind !== 'medkit' || pk.cd > 0) continue;
      const d = (pk.x - pos.x) ** 2 + (pk.z - pos.z) ** 2;
      if (d < bestD) { bestD = d; best = { x: pk.x, z: pk.z }; }
    }
    return best;
  }

  function tryBotPickupMedkit(b) {
    if (!active || !b?.alive || b.health >= (b.maxHealth || 150)) return false;
    for (const pk of basePickups) {
      if (pk.kind !== 'medkit' || pk.cd > 0) continue;
      if (Math.hypot(b.g.position.x - pk.x, b.g.position.z - pk.z) <= 1.65) {
        pk.cd = 25;
        pk.icon.visible = false;
        b.health = b.maxHealth || 150;
        b.fg.scale.x = 1;
        b.fg.position.x = 0;
        o.fx?.sparks?.(new THREE.Vector3(pk.x, 0.8, pk.z), null, 'heal', 16, 3.2);
        return true;
      }
    }
    return false;
  }

  function receivePickup(idx) {
    if (!active || !Number.isInteger(idx)) return false;
    const pk = basePickups[idx];
    if (!pk || pk.cd > 0) return false;
    pk.cd = 25;
    pk.icon.visible = false;
    pk.padRing.material.opacity = 0.22;
    return true;
  }

  function onLadder(x, z) {
    if (!active) return null;
    for (const L of gemLadders) {
      const out = (z - L.faceZ) * L.dir;
      if (Math.abs(x - L.x) < 0.85 && out >= -0.08 && out < 1.35) return L;
    }
    return null;
  }

  function getMapFeatures() {
    return {
      halfW: GEM_HALF_W,
      halfL: GEM_HALF_L,
      walls: mapColliders,
      bushes: bushBoxes.filter((b) => !b.cut),
      ladders: gemLadders,
      pickups: basePickups.map((pk) => ({ x: pk.x, z: pk.z, kind: pk.kind, ready: pk.cd <= 0 })),
      looseGems: looseGems.map((gm) => ({ x: gm.p.x, z: gm.p.z })),
    };
  }

  return {
    activate,
    deactivate,
    setGraphics,
    resetMatchState,
    update,
    isActive: () => active,
    isInBush,
    obscureBush,
    damageBushesAlongSegment,
    damageBushesInRadius,
    receiveBushDamage,
    getBushes: () => bushBoxes,
    onLadder,
    getLadders: () => gemLadders,
    onPlayerDied,
    onRemoteDied,
    onBotDied,
    getNetState,
    applyNetState,
    dropGemsAt,
    nearestLooseGem,
    listLooseGems,
    nearestReadyMedkit,
    tryBotPickupMedkit,
    receivePickup,
    teamGemTotals,
    getMapFeatures,
    getState: () => ({
      active,
      ...teamGemTotals(),
      playerGems,
      holdTeam,
      holdTimer,
      spawnTimer,
      looseGems: looseGems.length,
      bushes: bushBoxes.length,
      stalkCount: stalkFieldMesh ? stalkFieldMesh.count : 0,
      colliders: mapColliders.length,
    }),
  };
}
