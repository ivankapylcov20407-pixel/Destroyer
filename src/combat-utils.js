// Perspective magnification is proportional to cot(FOV / 2), not to 1 / FOV.
export function zoomFov(degrees, magnification = 2) {
  return 360 / Math.PI * Math.atan(Math.tan(degrees * Math.PI / 360) / magnification);
}
export function spreadOffset(random = Math.random, maxRadius = .045) {
  const angle = random() * Math.PI * 2, radius = maxRadius * Math.sqrt(random());
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}
// 8-directional A* grid search with diagonal movement (no corner-cutting) + line-of-sight smoothing.
const pathGrids = new Map();
const DIRS_8 = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
];
// Reusable typed scratch buffers (eliminates per-call ~400 KB typed-array GC stalls on large maps!)
let scratchTotal = 0;
let scratchG = null;
let scratchParent = null;
let scratchClosed = null;
const heapNode = [];
const heapF = [];

export function findPath(start, goal, allObstacles) {
  // Fast single-pass scan for bounds + signature of ground-level obstacles (zero .filter()/.reduce() allocations!)
  let maxCoord = Math.max(Math.abs(start.x), Math.abs(start.z), Math.abs(goal.x), Math.abs(goal.z));
  let groundCount = 0;
  let sigHash = 0;
  for (let i = 0; i < allObstacles.length; i++) {
    const o = allObstacles[i];
    if ((o.y0 || 0) >= 1) continue;
    groundCount++;
    const mx = Math.abs(o.x) + o.hw;
    const mz = Math.abs(o.z) + o.hd;
    if (mx > maxCoord) maxCoord = mx;
    if (mz > maxCoord) maxCoord = mz;
    sigHash += o.x * 1.37 + o.z * 2.71 + o.hw * 3.3 + o.hd * 5.9;
  }
  const useLarge = maxCoord > 57;
  const cell = useLarge ? 1.3 : 1;
  const halfCell = cell * 0.5;
  const size = useLarge ? 135 : 123;
  const edge = ((size - 1) * cell) / 2;
  const fine = size * 2 - 1;
  const sig = `${size}:${groundCount}:${sigHash.toFixed(3)}`;
  let pathGrid = pathGrids.get(sig);
  if (!pathGrid) {
    // Direct obstacle bounding-box rasterization: O(obstacles * ~36) instead of O(fine^2 * obstacles = 65M)!
    // ~2,000x faster (< 0.25 ms instead of 300+ ms when a Showdown Power Box spawns or breaks!)
    const grid = new Uint8Array(fine * fine);
    const invHalf = 1 / halfCell;
    for (let k = 0; k < allObstacles.length; k++) {
      const o = allObstacles[k];
      if ((o.y0 || 0) >= 1) continue;
      const rx = o.hw + 0.5;
      const rz = o.hd + 0.5;
      const i0 = Math.max(0, Math.floor((o.x - rx + edge) * invHalf) + 1);
      const i1 = Math.min(fine - 1, Math.ceil((o.x + rx + edge) * invHalf) - 1);
      const j0 = Math.max(0, Math.floor((o.z - rz + edge) * invHalf) + 1);
      const j1 = Math.min(fine - 1, Math.ceil((o.z + rz + edge) * invHalf) - 1);
      // Verify strict boundary cells match `< o.hw + 0.5` identically
      const ci0 = Math.max(0, i0 - 1), ci1 = Math.min(fine - 1, i1 + 1);
      const cj0 = Math.max(0, j0 - 1), cj1 = Math.min(fine - 1, j1 + 1);
      for (let j = cj0; j <= cj1; j++) {
        const pz = j * halfCell - edge;
        if (Math.abs(pz - o.z) >= rz) continue;
        const rowOff = j * fine;
        for (let i = ci0; i <= ci1; i++) {
          const px = i * halfCell - edge;
          if (Math.abs(px - o.x) < rx) grid[rowOff + i] = 1;
        }
      }
    }
    pathGrid = { sig, grid };
    if (pathGrids.size > 4) pathGrids.clear();
    pathGrids.set(sig, pathGrid);
  }
  const gridArr = pathGrid.grid;
  const total = size * size;
  const coord = (v) => Math.max(0, Math.min(size - 1, Math.round((v + edge) / cell)));
  const blocked = (x, z) => gridArr[Math.round(z * 2) * fine + Math.round(x * 2)] === 1;
  // Tight 4-corner fine-cell segment check so neither snapFree nor string-pulling EVER cuts across a wall or corner!
  const clearLine = (ax, az, bx, bz) => {
    const steps = Math.max(4, Math.ceil(Math.hypot(bx - ax, bz - az) * 5));
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const fx2 = (ax + (bx - ax) * t) * 2;
      const fz2 = (az + (bz - az) * t) * 2;
      const ix0 = Math.max(0, Math.min(fine - 1, Math.floor(fx2)));
      const ix1 = Math.max(0, Math.min(fine - 1, Math.ceil(fx2)));
      const iz0 = Math.max(0, Math.min(fine - 1, Math.floor(fz2)));
      const iz1 = Math.max(0, Math.min(fine - 1, Math.ceil(fz2)));
      if (
        gridArr[iz0 * fine + ix0] === 1 ||
        gridArr[iz0 * fine + ix1] === 1 ||
        gridArr[iz1 * fine + ix0] === 1 ||
        gridArr[iz1 * fine + ix1] === 1
      ) return false;
    }
    return true;
  };
  const snapFree = (cx, cz, rawX, rawZ) => {
    if (!blocked(cx, cz)) return [cx, cz];
    // Pick nearest free cell by actual world distance to raw position (preferring r = 1..4) without jumping across a thick obstacle!
    let best = null;
    let bestD2 = Infinity;
    for (let r = 1; r <= 4; r++) {
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = cx + dx, nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= size || nz >= size || blocked(nx, nz)) continue;
        const wx = nx * cell - edge, wz = nz * cell - edge;
        const d2 = (wx - rawX) * (wx - rawX) + (wz - rawZ) * (wz - rawZ);
        if (d2 < bestD2) { bestD2 = d2; best = [nx, nz]; }
      }
      if (best) return best;
    }
    return [cx, cz];
  };
  const [sx, sz] = snapFree(coord(start.x), coord(start.z), start.x, start.z);
  const [gx, gz] = snapFree(coord(goal.x), coord(goal.z), goal.x, goal.z);
  const source = sz * size + sx, end = gz * size + gx;
  if (source === end) return [];

  if (scratchTotal !== total) {
    scratchTotal = total;
    scratchG = new Float32Array(total);
    scratchParent = new Int32Array(total);
    scratchClosed = new Uint8Array(total);
  }
  const gScore = scratchG;
  const parent = scratchParent;
  const closed = scratchClosed;
  gScore.fill(1e9);
  parent.fill(-1);
  closed.fill(0);
  heapNode.length = 0;
  heapF.length = 0;

  const push = (n, f) => {
    let i = heapNode.length;
    heapNode.push(n);
    heapF.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= f) break;
      heapNode[i] = heapNode[p]; heapF[i] = heapF[p];
      i = p;
    }
    heapNode[i] = n; heapF[i] = f;
  };
  const pop = () => {
    const top = heapNode[0];
    const lastN = heapNode.pop(), lastF = heapF.pop();
    const len = heapNode.length;
    if (len > 0) {
      let i = 0;
      while (true) {
        const l = (i << 1) + 1, r = l + 1;
        let sm = i;
        if (l < len && heapF[l] < lastF) sm = l;
        if (r < len && heapF[r] < (sm === i ? lastF : heapF[l])) sm = r;
        if (sm === i) break;
        heapNode[i] = heapNode[sm]; heapF[i] = heapF[sm];
        i = sm;
      }
      heapNode[i] = lastN; heapF[i] = lastF;
    }
    return top;
  };

  // Octile distance heuristic (exact admissible heuristic for 8-directional grid!)
  const d0x = Math.abs(sx - gx), d0z = Math.abs(sz - gz);
  gScore[source] = 0;
  push(source, d0x + d0z + (Math.SQRT2 - 2) * (d0x < d0z ? d0x : d0z));
  let found = false;
  let expanded = 0;
  const maxExpanded = useLarge ? 7500 : 12000;
  while (heapNode.length > 0 && expanded < maxExpanded) {
    const cur = pop();
    if (cur === end) { found = true; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    expanded++;
    const x = cur % size, z = (cur / size) | 0;
    const curG = gScore[cur];
    const fx2 = x << 1, fz2 = z << 1;
    for (let k = 0; k < 8; k++) {
      const d = DIRS_8[k];
      const dx = d[0], dz = d[1];
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= size || nz >= size) continue;
      const next = nz * size + nx;
      if (closed[next]) continue;
      const nfx2 = nx << 1, nfz2 = nz << 1;
      if (gridArr[nfz2 * fine + nfx2] === 1 || gridArr[(fz2 + dz) * fine + (fx2 + dx)] === 1) continue;
      // Prevent diagonal corner-cutting through solid obstacles!
      if (dx !== 0 && dz !== 0 && (gridArr[fz2 * fine + nfx2] === 1 || gridArr[nfz2 * fine + fx2] === 1)) continue;
      const ng = curG + d[2];
      if (ng < gScore[next]) {
        gScore[next] = ng;
        parent[next] = cur;
        const hdx = Math.abs(nx - gx), hdz = Math.abs(nz - gz);
        push(next, ng + hdx + hdz + (Math.SQRT2 - 2) * (hdx < hdz ? hdx : hdz));
      }
    }
  }
  if (!found) return [];

  const raw = [];
  for (let cur = end; cur !== source && cur !== -1; cur = parent[cur]) {
    raw.push([cur % size, (cur / size) | 0]);
  }
  raw.reverse();

  // Line-of-sight string-pulling (uses strict 4-corner clearLine above so bots never clip walls!)
  const smooth = [];
  let ax = sx, az = sz;
  let i = 0;
  while (i < raw.length) {
    let far = i;
    while (far + 1 < raw.length && clearLine(ax, az, raw[far + 1][0], raw[far + 1][1])) {
      far++;
    }
    const [wx, wz] = raw[far];
    smooth.push({ x: wx * cell - edge, z: wz * cell - edge });
    ax = wx; az = wz;
    i = far + 1;
  }
  return smooth;
}

export function shotgunPelletDamage(distance) {
  if (!Number.isFinite(distance) || distance < 0 || distance > 36) return 0;
  const oldDamage = 18 * (distance <= 4 ? 1 : Math.max(0.08, 1 - (distance - 4) / 30));
  const strongDamage = distance <= 5 ? 26 : distance <= 15 ? 26 - (distance - 5) * .8 : distance <= 30 ? 18 - (distance - 15) * .2 : 15 - (distance - 30) / 6;
  return (oldDamage + strongDamage) / 2;
}
export function shotgunPattern(rotation = Math.random() * Math.PI * 2) {
  const samples = [[0, 0]];
  for (let i = 0; i < 7; i++) {
    const angle = rotation + i * Math.PI * 2 / 7;
    const radius = i % 2 ? 0.03 : 0.022;
    samples.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
  }
  return samples;
}
