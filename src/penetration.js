// Exact segment length inside transformed wall boxes, in WORLD metres.
import * as THREE from 'three';
const cache = new WeakMap();
const _o = new THREE.Vector3();
const _d = new THREE.Vector3();

function getCached(mesh) {
  if (mesh.matrixAutoUpdate !== false) mesh.updateWorldMatrix(true, false);
  const e = mesh.matrixWorld.elements;
  let c = cache.get(mesh);
  if (c && c.m12 === e[12] && c.m13 === e[13] && c.m14 === e[14] && c.m0 === e[0] && c.m5 === e[5] && c.m10 === e[10]) {
    return c;
  }
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const bounds = mesh.geometry.boundingBox.clone();
  const worldBox = bounds.clone().applyMatrix4(mesh.matrixWorld);
  const isAxisAligned =
    Math.abs(e[1]) < 1e-6 && Math.abs(e[2]) < 1e-6 &&
    Math.abs(e[4]) < 1e-6 && Math.abs(e[6]) < 1e-6 &&
    Math.abs(e[8]) < 1e-6 && Math.abs(e[9]) < 1e-6;
  c = {
    m0: e[0], m5: e[5], m10: e[10], m12: e[12], m13: e[13], m14: e[14],
    inv: isAxisAligned ? null : mesh.matrixWorld.clone().invert(),
    bounds,
    minX: worldBox.min.x, maxX: worldBox.max.x,
    minY: worldBox.min.y, maxY: worldBox.max.y,
    minZ: worldBox.min.z, maxZ: worldBox.max.z,
  };
  cache.set(mesh, c);
  return c;
}

export function wallSegment(origin, direction, mesh, maxDistance = 70) {
  if (!mesh.geometry) return null;
  // Spawn barrier: blocks rays crossing it in either direction.
  if (mesh.userData.oneWayBarrier) {
    const ow = mesh.userData.oneWayBarrier;
    if (Math.abs(direction.z) < 1e-9) return null;
    const t = (ow.z - origin.z) / direction.z;
    if (!(t >= 0 && t <= maxDistance)) return null;
    const hx = origin.x + direction.x * t, hy = origin.y + direction.y * t;
    if (Math.abs(hx - ow.x) > ow.hw || hy < 0 || hy > ow.h) return null;
    return { start: t - 0.05, end: t + 0.05, length: 0.1, resistance: 1000, mesh };
  }
  const c = getCached(mesh);
  // Fast zero-allocation world-AABB slab test for axis-aligned static boxes (99% of all walls!)
  if (!c.inv) {
    let start = 0, end = maxDistance;
    // X axis
    if (Math.abs(direction.x) < 1e-10) {
      if (origin.x < c.minX || origin.x > c.maxX) return null;
    } else {
      let a = (c.minX - origin.x) / direction.x, b = (c.maxX - origin.x) / direction.x;
      if (a > b) { const t = a; a = b; b = t; }
      if (a > start) start = a;
      if (b < end) end = b;
      if (end <= start + 1e-7) return null;
    }
    // Z axis
    if (Math.abs(direction.z) < 1e-10) {
      if (origin.z < c.minZ || origin.z > c.maxZ) return null;
    } else {
      let a = (c.minZ - origin.z) / direction.z, b = (c.maxZ - origin.z) / direction.z;
      if (a > b) { const t = a; a = b; b = t; }
      if (a > start) start = a;
      if (b < end) end = b;
      if (end <= start + 1e-7) return null;
    }
    // Y axis
    if (Math.abs(direction.y) < 1e-10) {
      if (origin.y < c.minY || origin.y > c.maxY) return null;
    } else {
      let a = (c.minY - origin.y) / direction.y, b = (c.maxY - origin.y) / direction.y;
      if (a > b) { const t = a; a = b; b = t; }
      if (a > start) start = a;
      if (b < end) end = b;
      if (end <= start + 1e-7) return null;
    }
    return { start, end, length: end - start, resistance: mesh.userData.penetrationResistance ?? mesh.material?.userData?.penetrationResistance ?? 1.15, mesh };
  }
  _o.copy(origin).applyMatrix4(c.inv);
  _d.copy(origin).add(direction).applyMatrix4(c.inv).sub(_o);
  let start = 0, end = maxDistance;
  for (const k of ['x', 'y', 'z']) {
    if (Math.abs(_d[k]) < 1e-10) {
      if (_o[k] < c.bounds.min[k] || _o[k] > c.bounds.max[k]) return null;
      continue;
    }
    let a = (c.bounds.min[k] - _o[k]) / _d[k], b = (c.bounds.max[k] - _o[k]) / _d[k];
    if (a > b) { const t = a; a = b; b = t; }
    start = Math.max(start, a);
    end = Math.min(end, b);
    if (end <= start + 1e-7) return null;
  }
  return { start, end, length: end - start, resistance: mesh.userData.penetrationResistance ?? mesh.material?.userData?.penetrationResistance ?? 1.15, mesh };
}

export function penetrationTrace(origin, direction, distance, solids, damage = 32, penetration = 1) {
  const segments = [];
  for (let i = 0; i < solids.length; i++) {
    const seg = wallSegment(origin, direction, solids[i], distance);
    if (seg) segments.push(seg);
  }
  if (!segments.length) return { damage, factor: 1, path: 0, stop: distance, segments };
  const edges = [...new Set(segments.flatMap((s) => [s.start, s.end]))].sort((a, b) => a - b);
  let cost = 0, path = 0, stop = distance;
  // Overlapping wall primitives represent a union, not duplicate thickness.
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1], b = edges[i], mid = (a + b) / 2;
    let maxRes = 0;
    for (let k = 0; k < segments.length; k++) {
      const s = segments[k];
      if (s.start <= mid && s.end >= mid && s.resistance > maxRes) maxRes = s.resistance;
    }
    if (maxRes <= 0) continue;
    const resistance = maxRes / penetration, length = b - a;
    path += length;
    if (cost + length * resistance >= 1) {
      stop = a + (1 - cost) / resistance;
      cost = 1;
      break;
    }
    cost += length * resistance;
  }
  return { damage: damage * Math.max(0, 1 - cost), factor: Math.max(0, 1 - cost), path, stop, segments };
}
