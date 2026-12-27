// Materials and procedural textures for the stylized sci-fi stadium (cel shading, panels, neon).
import * as THREE from 'three';

export const toonRamp = new THREE.DataTexture(
  new Uint8Array([96, 96, 96, 255, 152, 152, 152, 255, 200, 200, 200, 255, 232, 232, 232, 255]),
  4,
  1,
);
toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter;
toonRamp.needsUpdate = true;
export const mat = (c, r = 0.8, m = 0, e = 0) =>
  new THREE.MeshToonMaterial({ color: c, gradientMap: toonRamp, emissive: e ? c : 0, emissiveIntensity: e }); // cel-shaded; r/m kept for call compatibility
// ── Stylized sci-fi stadium look: clean cel-shaded panels, white/orange modules, bright lawn, neon accents. ──
// box() scales UVs by world size, so panels never stretch; materials flagged with outline get a dark inverted-hull contour.
export const maxAniso = 16; // three.js clamps this to the GPU limit
export let seed = 1337;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function canvasTex(tile, draw, size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, maxAniso);
  t.userData.tile = tile;
  return t;
}
export function worldUV(geo, sx, sy, sz, m) {
  const t = m?.map?.userData?.tile;
  if (!t) return geo;
  const uv = geo.attributes.uv,
    dims = [
      [sz, sy],
      [sz, sy],
      [sx, sz],
      [sx, sz],
      [sx, sy],
      [sx, sy],
    ];
  for (let i = 0; i < uv.count; i++) {
    const [a, b] = dims[Math.floor(i / 4)];
    uv.setXY(i, (uv.getX(i) * a) / t, (uv.getY(i) * b) / t);
  }
  uv.needsUpdate = true;
  return geo;
}
export const panels = (base, seam, n, accent) => (g, s) => {
  g.fillStyle = seam;
  g.fillRect(0, 0, s, s);
  const w = s / n;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const x = c * w,
        y = r * w,
        gr = g.createLinearGradient(0, y, 0, y + w);
      gr.addColorStop(0, base[0]);
      gr.addColorStop(1, base[1]);
      g.fillStyle = gr;
      g.fillRect(x + 4, y + 4, w - 8, w - 8);
      if (accent) {
        g.fillStyle = accent;
        g.fillRect(x + 14, y + w - 26, w * 0.22, 8);
      }
    }
};
export const lawnTex = canvasTex(8, (g, s) => {
  g.fillStyle = '#4c947e';
  g.fillRect(0, 0, s / 2, s);
  g.fillStyle = '#67a98c';
  g.fillRect(s / 2, 0, s / 2, s);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '20,90,20' : '210,255,170'},${0.05 * rnd()})`;
    g.fillRect(rnd() * s, rnd() * s, 3, 3);
  }
});
export const whiteTex = canvasTex(2.4, panels(['#e1e4e2', '#b8c9cd'], '#869faa', 2, '#ff7a1a'));
export const towerTex = canvasTex(2.4, panels(['#ff9a3c', '#ff6f12'], '#fff1e2', 2));
export const roofTex = canvasTex(3, panels(['#abb8bf', '#95a9b6'], '#748c9a', 3));
export const tileTex = canvasTex(2, panels(['#cedcd9', '#abbfbd'], '#809fa5', 4));
export const coverTex = canvasTex(2, (g, s) => {
  const gr = g.createLinearGradient(0, 0, 0, s);
  gr.addColorStop(0, '#d8dfe7');
  gr.addColorStop(1, '#c5ced9');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = '#ff7a1a';
  g.lineWidth = 34;
  g.strokeRect(17, 17, s - 34, s - 34);
  g.strokeStyle = '#c4cdd9';
  g.lineWidth = 4;
  g.strokeRect(56, 56, s - 112, s - 112);
  g.fillStyle = '#19d6e6';
  g.fillRect(s / 2 - 40, s / 2 - 6, 80, 12);
});
export const waterTex = canvasTex(5, (g, s) => {
  g.fillStyle = '#4ea8b8';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 80; i++) {
    const x = rnd() * s,
      y = rnd() * s,
      l = 25 + rnd() * 70;
    g.strokeStyle = `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
    g.lineWidth = 3 + rnd() * 3;
    g.lineCap = 'round';
    for (const ox of [-s, 0, s])
      for (const oy of [-s, 0, s]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + l / 2, y + oy - 7, x + ox + l, y + oy);
        g.stroke();
      }
  }
});
export const texMat = (map, outline = false) => {
  const m = new THREE.MeshToonMaterial({ map, gradientMap: toonRamp });
  m.userData.outline = outline;
  return m;
};
export const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1b2135, side: THREE.BackSide });
export const neon = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.4) });
export const floorMat = texMat(lawnTex),
  tileFloorMat = texMat(tileTex),
  wallMat = texMat(whiteTex, true),
  coverMat = texMat(coverTex, true),
  darkMat = mat(0x262d42),
  blueMat = mat(0x1e8bff, 0.35, 0, 0.3),
  redMat = mat(0xff3348, 0.35, 0, 0.3),
  botMat = mat(0xff4256),
  jointMat = mat(0x2a3046),
  visorMat = mat(0x33f5ff, 0.2, 0, 0.9);
