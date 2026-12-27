// Rendering batches and exact, bounded line-of-sight queries. Gameplay colliders stay unchanged.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function batchStaticBoxes(scene) {
  scene.updateMatrixWorld(true);
  const buckets = new Map();
  let originals = 0;
  for (const o of [...scene.children]) {
    if (!o.userData.staticBox || Array.isArray(o.material) || o.material.transparent || o.children.some(c => !c.userData.staticOutline || Array.isArray(c.material) || c.material.transparent)) continue;
    const meshes = [o, ...o.children];
    for (const m of meshes) {
      const mat = m.material;
      if (!m.isMesh || Array.isArray(mat) || mat.transparent) continue;
      // Keep spatial chunks for culling; merge only identical visual material settings.
      const signature = [mat.type, mat.color?.getHex(), mat.emissive?.getHex(), mat.emissiveIntensity,
        mat.map?.uuid, mat.gradientMap?.uuid, mat.side, mat.opacity, mat.depthWrite,
        mat.polygonOffset, mat.polygonOffsetFactor, mat.polygonOffsetUnits,
        Math.floor(o.position.x/24), Math.floor(o.position.z/24), m.castShadow, m.receiveShadow].join(':');
      let group = buckets.get(signature);
      if (!group) { group = { material: mat, cast: m.castShadow, receive: m.receiveShadow, list: [], sourceBoxes: new Set() }; buckets.set(signature, group); }
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      group.list.push(geo);
      group.sourceBoxes.add(o);
    }
    // Originals remain queryable for bullets and the existing combat checks.
    o.visible = false;
    o.matrixAutoUpdate = false;
    o.matrixWorldAutoUpdate = false;
    originals++;
  }
  let batches = 0;
  for (const b of buckets.values()) {
    const geometry = mergeGeometries(b.list, false);
    for (const g of b.list) g.dispose();
    if (!geometry) throw new Error('Static geometry attributes do not match');
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, b.material);
    mesh.castShadow = b.cast; mesh.receiveShadow = b.receive;
    mesh.matrixAutoUpdate = false;
    mesh.userData.renderBatch = true;
    const srcList = [...b.sourceBoxes];
    mesh.userData.sourceBoxes = srcList;
    for (const sb of srcList) {
      if (!sb.userData.renderBatchRefs) sb.userData.renderBatchRefs = [];
      sb.userData.renderBatchRefs.push(mesh);
    }
    mesh.raycast = () => {}; // Original meshes provide unchanged gameplay raycasts.
    scene.add(mesh); batches++;
  }
  return { originals, batches };
}

export function makeVisibilityQuery(solids) {
  let entries = null;
  let lastLen = -1, lastFirst = null, lastMid = null, lastEnd = null;
  let grid = null, gridCols = 0, gridRows = 0, gridMinX = 0, gridMinZ = 0, gridCell = 8;
  let visitStamp = null, curStamp = 0;
  const ray = new THREE.Raycaster(), direction = new THREE.Vector3(), point = new THREE.Vector3(), hits = [];
  let calls = 0, exactTests = 0;

  function rebuild() {
    const n = solids.length;
    entries = new Array(n);
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < n; i++) {
      const mesh = solids[i];
      mesh.updateWorldMatrix(true, false);
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      const e = {
        mesh,
        box,
        minX: box.min.x, maxX: box.max.x,
        minY: box.min.y, maxY: box.max.y,
        minZ: box.min.z, maxZ: box.max.z,
      };
      entries[i] = e;
      if (e.minX < minX) minX = e.minX;
      if (e.maxX > maxX) maxX = e.maxX;
      if (e.minZ < minZ) minZ = e.minZ;
      if (e.maxZ > maxZ) maxZ = e.maxZ;
    }
    lastLen = n;
    lastFirst = n > 0 ? solids[0] : null;
    lastMid = n > 0 ? solids[n >> 1] : null;
    lastEnd = n > 0 ? solids[n - 1] : null;

    // Build 2D spatial acceleration grid whenever solids count is large (e.g., 700+ walls in Showdown)
    if (n >= 48 && Number.isFinite(minX) && maxX > minX && maxZ > minZ) {
      gridCell = 8;
      gridMinX = minX - 1;
      gridMinZ = minZ - 1;
      gridCols = Math.min(48, Math.max(1, Math.ceil((maxX - minX + 2) / gridCell)));
      gridRows = Math.min(48, Math.max(1, Math.ceil((maxZ - minZ + 2) / gridCell)));
      // Expand cell size if arena is wider than 48*8 = 384 m
      if (gridCols === 48) gridCell = Math.max(gridCell, (maxX - minX + 2) / 48);
      if (gridRows === 48) gridCell = Math.max(gridCell, (maxZ - minZ + 2) / 48);
      gridCols = Math.max(1, Math.ceil((maxX - minX + 2) / gridCell));
      gridRows = Math.max(1, Math.ceil((maxZ - minZ + 2) / gridCell));
      grid = new Array(gridCols * gridRows);
      visitStamp = new Int32Array(n);
      curStamp = 0;
      for (let i = 0; i < n; i++) {
        const e = entries[i];
        // Skip full-arena floor plane (y <= 0.05 & huge footprint) from horizontal wall buckets? Keep it in grid if ray dips to floor!
        const c0 = Math.max(0, Math.min(gridCols - 1, Math.floor((e.minX - gridMinX) / gridCell)));
        const c1 = Math.max(0, Math.min(gridCols - 1, Math.floor((e.maxX - gridMinX) / gridCell)));
        const r0 = Math.max(0, Math.min(gridRows - 1, Math.floor((e.minZ - gridMinZ) / gridCell)));
        const r1 = Math.max(0, Math.min(gridRows - 1, Math.floor((e.maxZ - gridMinZ) / gridCell)));
        for (let r = r0; r <= r1; r++) {
          const rowOff = r * gridCols;
          for (let c = c0; c <= c1; c++) {
            const k = rowOff + c;
            let bucket = grid[k];
            if (!bucket) { bucket = []; grid[k] = bucket; }
            bucket.push(i);
          }
        }
      }
    } else {
      grid = null;
      visitStamp = null;
    }
  }

  function testEntry(e, from, lengthSq, sMinX, sMaxX, sMinY, sMaxY, sMinZ, sMaxZ) {
    if (e.maxX < sMinX || e.minX > sMaxX || e.maxZ < sMinZ || e.minZ > sMaxZ || e.maxY < sMinY || e.minY > sMaxY) return false;
    // CRITICAL: When `from` is inside e.box, Ray.intersectBox returns the FAR exit point (which can exceed lengthSq)!
    // Only skip via intersectBox distance when `from` is strictly outside e.box.
    const inside =
      from.x >= e.minX && from.x <= e.maxX &&
      from.y >= e.minY && from.y <= e.maxY &&
      from.z >= e.minZ && from.z <= e.maxZ;
    if (!inside) {
      if (!ray.ray.intersectBox(e.box, point) || point.distanceToSquared(from) > lengthSq) return false;
    }
    hits.length = 0; exactTests++;
    e.mesh.raycast(ray, hits);
    return hits.length > 0;
  }

  function blocked(from, to) {
    const n = solids.length;
    if (
      !entries ||
      n !== lastLen ||
      (n > 0 && (solids[0] !== lastFirst || solids[n >> 1] !== lastMid || solids[n - 1] !== lastEnd))
    ) {
      rebuild();
    }
    calls++;
    direction.subVectors(to, from);
    const lengthSq = direction.lengthSq();
    if (lengthSq <= 0.01) return false;
    const length = Math.sqrt(lengthSq);
    const sMinX = from.x < to.x ? from.x : to.x;
    const sMaxX = from.x > to.x ? from.x : to.x;
    const sMinY = from.y < to.y ? from.y : to.y;
    const sMaxY = from.y > to.y ? from.y : to.y;
    const sMinZ = from.z < to.z ? from.z : to.z;
    const sMaxZ = from.z > to.z ? from.z : to.z;
    ray.set(from, direction.multiplyScalar(1 / length));
    ray.near = 0; ray.far = length - 0.1;

    if (grid) {
      // Fast 2D DDA grid raymarch: tests ONLY the ~3-15 solid boxes the ray actually crosses!
      curStamp++;
      if (curStamp >= 0x7ffffff0) { visitStamp.fill(0); curStamp = 1; }
      const invCell = 1 / gridCell;
      const ax = (from.x - gridMinX) * invCell;
      const az = (from.z - gridMinZ) * invCell;
      const bx = (to.x - gridMinX) * invCell;
      const bz = (to.z - gridMinZ) * invCell;
      let gx = Math.floor(ax), gz = Math.floor(az);
      const endX = Math.floor(bx), endZ = Math.floor(bz);
      const dx = bx - ax, dz = bz - az;
      const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
      const stepZ = dz > 0 ? 1 : dz < 0 ? -1 : 0;
      const tDeltaX = stepX !== 0 ? Math.abs(1 / dx) : 1e9;
      const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dz) : 1e9;
      let tMaxX = stepX > 0 ? (gx + 1 - ax) * tDeltaX : stepX < 0 ? (ax - gx) * tDeltaX : 1e9;
      let tMaxZ = stepZ > 0 ? (gz + 1 - az) * tDeltaZ : stepZ < 0 ? (az - gz) * tDeltaZ : 1e9;
      const maxSteps = Math.abs(endX - gx) + Math.abs(endZ - gz) + 2;
      for (let s = 0; s <= maxSteps; s++) {
        if (gx >= 0 && gx < gridCols && gz >= 0 && gz < gridRows) {
          const bucket = grid[gz * gridCols + gx];
          if (bucket) {
            for (let k = 0; k < bucket.length; k++) {
              const idx = bucket[k];
              if (visitStamp[idx] === curStamp) continue;
              visitStamp[idx] = curStamp;
              if (testEntry(entries[idx], from, lengthSq, sMinX, sMaxX, sMinY, sMaxY, sMinZ, sMaxZ)) return true;
            }
          }
        }
        if (gx === endX && gz === endZ) break;
        if (tMaxX < tMaxZ) { gx += stepX; tMaxX += tDeltaX; }
        else { gz += stepZ; tMaxZ += tDeltaZ; }
      }
      return false;
    }

    for (let i = 0; i < entries.length; i++) {
      if (testEntry(entries[i], from, lengthSq, sMinX, sMaxX, sMinY, sMaxY, sMinZ, sMaxZ)) return true;
    }
    return false;
  }
  return { blocked, stats: () => ({ calls, exactTests }) };
}
