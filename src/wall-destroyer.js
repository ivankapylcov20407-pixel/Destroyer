// Universal 2x2 / 4-quadrant Destructible Wall System across ALL maps & modes!
// When Brock's Q Mega-Rocket explodes at (cx, cy, cz) with radius R (3.0 m):
// - Every overlapping destructible wall/cover block is subdivided into 4 smaller blocks (2x2 quadrants, or 4x1 for long walls).
// - Every sub-block overlapping the explosion radius R ceases to exist (visual, collider & solid removed!).
// - Surviving sub-blocks outside radius R remain standing with matching material, exact sub-colliders & sub-solids!
// - Supports clean full restoration via reset() when starting a new match or switching modes.
import * as THREE from 'three';

export function subdivideWallFootprint(c) {
  const { x, z, hw, hd } = c;
  // Long thin wall along X -> divide into 4 lengthwise blocks
  if (hw >= 2.4 * hd) {
    const shw = hw / 4;
    return [-3, -1, 1, 3].map((k) => ({ x: x + k * shw, z, hw: shw, hd }));
  }
  // Long thin wall along Z -> divide into 4 lengthwise blocks
  if (hd >= 2.4 * hw) {
    const shd = hd / 4;
    return [-3, -1, 1, 3].map((k) => ({ x, z: z + k * shd, hw, hd: shd }));
  }
  // Standard square/boxy wall block -> divide into 2x2 = 4 equal quadrants!
  const shw = hw / 2;
  const shd = hd / 2;
  return [
    { x: x - shw, z: z - shd, hw: shw, hd: shd },
    { x: x + shw, z: z - shd, hw: shw, hd: shd },
    { x: x - shw, z: z + shd, hw: shw, hd: shd },
    { x: x + shw, z: z + shd, hw: shw, hd: shd },
  ];
}

export function circleOverlapsAABB(cx, cz, radius, x, z, hw, hd) {
  const qx = Math.max(x - hw, Math.min(cx, x + hw));
  const qz = Math.max(z - hd, Math.min(cz, z + hd));
  const dx = cx - qx, dz = cz - qz;
  return dx * dx + dz * dz <= radius * radius;
}

export function createWallDestroyer(scene, fx) {
  const subGroup = new THREE.Group();
  subGroup.name = 'DestroyedWallSubBlocks';
  subGroup.userData.keepInAllModes = true;
  scene.add(subGroup);

  const hiddenMeshes = [];         // { mesh, prevVisible, prevCastShadow }
  const hiddenRenderBatches = [];  // { batch, revealedBoxes }
  const removedColliders = [];     // Original colliders removed
  const removedExtraColliders = []; // Original colliders removed from mode-specific list (e.g. Destraball ball obstacles)
  const removedSolids = [];        // Original solids removed
  const spawnedSubMeshes = [];     // Sub-block meshes added to subGroup
  const spawnedSubColliders = [];  // Sub-block colliders pushed into colliders
  const sharedSubGeo = new THREE.BoxGeometry(1, 1, 1);
  sharedSubGeo.computeBoundingBox();
  sharedSubGeo.computeBoundingSphere();
  let lastCollidersRef = null;
  let lastExtraCollidersRef = null;
  let lastSolidsRef = null;
  const _box = new THREE.Box3();
  const _center = new THREE.Vector3();
  const _size = new THREE.Vector3();

  function hideVisualMesh(mesh) {
    if (!mesh || mesh.userData._wdHidden) return;
    mesh.userData._wdHidden = true;
    hiddenMeshes.push({ mesh, prevVisible: mesh.visible, prevCastShadow: mesh.castShadow });
    mesh.visible = false;
    if ('castShadow' in mesh) mesh.castShadow = false;
  }

  // Unbatch ONLY the exact renderBatch(es) that contain this Classic staticBox,
  // revealing all of their sibling sourceBoxes so NO neighboring floor/wall/building disappears!
  function unbatchClassicMesh(solidMesh) {
    const refs = solidMesh?.userData?.renderBatchRefs;
    if (!Array.isArray(refs) || !refs.length) return;
    for (const batch of refs) {
      if (!batch || !batch.visible || batch.userData._wdUnbatched) continue;
      batch.userData._wdUnbatched = true;
      batch.visible = false;
      const revealed = [];
      const srcs = batch.userData.sourceBoxes || [];
      for (const sb of srcs) {
        if (!sb || sb.userData._wdHidden) continue;
        sb.visible = true;
        revealed.push(sb);
      }
      hiddenRenderBatches.push({ batch, revealedBoxes: revealed });
    }
  }

  function cloneSubMaterial(candidates) {
    const list = Array.isArray(candidates) ? candidates : [candidates];
    for (const srcMesh of list) {
      if (!srcMesh) continue;
      const mat = Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material;
      if (mat && mat.isMaterial && mat.visible !== false && !(mat.transparent && (mat.opacity ?? 1) < 0.2)) {
        return mat;
      }
    }
    return new THREE.MeshStandardMaterial({ color: 0xa88464, roughness: 0.78 });
  }

  function destroyInRadius(center, radius, { colliders, extraColliders = null, solids, gameMode, halfW = 36, halfL = 44, destroyWhole = false, onChanged } = {}) {
    if (!center || !Number.isFinite(radius) || radius <= 0 || !Array.isArray(colliders) || !Array.isArray(solids)) return 0;
    lastCollidersRef = colliders;
    if (Array.isArray(extraColliders)) lastExtraCollidersRef = extraColliders;
    lastSolidsRef = solids;
    const cx = center.x, cz = center.z;
    const hitCols = [];
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (!c || c.isWater || c.water || c.isSdBox || c.oneWayBarrier || c.indestructible) continue;
      const y0 = c.y0 ?? 0;
      const y1 = c.y1 ?? 2.8;
      // Skip floor plates, underground/tunnel parts, massive outer arena perimeter borders, and non-tower elevated roofs/catwalks!
      if (y1 <= 0.25 || y0 < -0.1) continue;
      if (y0 >= 2.2 && !c.isTowerBlock) continue;
      if (gameMode !== 'classic') {
        // Protect outer perimeter walls touching arena edge
        if (c.hw > 14 || c.hd > 14) continue;
        if (Math.abs(c.x) + c.hw >= halfW - 0.15 && c.hd > 8) continue;
        if (Math.abs(c.z) + c.hd >= halfL - 0.15 && c.hw > 8) continue;
      } else {
        // Classic mode: protect outer perimeter fences, bases & bridge/tunnel parapets
        if (c.hw > 14 || c.hd > 14) continue;
        if (Math.abs(c.z) >= 34.5) continue;
      }
      if (circleOverlapsAABB(cx, cz, radius, c.x, c.z, c.hw, c.hd)) {
        hitCols.push(c);
      }
    }
    if (!hitCols.length) return 0;

    let destroyedSubCount = 0;
    let shatterBurstCount = 0;
    const MAX_SHATTER_BURSTS = 3;

    // Precompute candidate solids ONCE within the blast bounding box (avoids O(hitCols * solids) freeze on big barrels!)
    let maxColHalf = 2.0;
    for (let i = 0; i < hitCols.length; i++) {
      const ch = hitCols[i];
      if (ch.hw > maxColHalf) maxColHalf = ch.hw;
      if (ch.hd > maxColHalf) maxColHalf = ch.hd;
    }
    const prePad = radius + maxColHalf + 3.0;
    const solidCandidates = [];
    for (let i = solids.length - 1; i >= 0; i--) {
      const m = solids[i];
      if (!m || !m.geometry || m.userData?.sdBox || m.userData?.oneWayBarrier) continue;
      if (Math.abs(m.position.x - cx) > prePad && !m.parent) continue;
      if (m.matrixAutoUpdate !== false) m.updateWorldMatrix(true, false);
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      _box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      _box.getCenter(_center);
      if (Math.abs(_center.x - cx) > prePad || Math.abs(_center.z - cz) > prePad) continue;
      _box.getSize(_size);
      if (_size.y <= 0.25 || _size.x > 24 || _size.z > 24) continue;
      solidCandidates.push({
        m,
        cx: _center.x,
        cy: _center.y,
        cz: _center.z,
        sx: _size.x,
        sy: _size.y,
        sz: _size.z,
        minY: _box.min.y,
      });
    }

    for (const c of hitCols) {
      const y0 = c.y0 ?? 0;
      const y1 = c.y1 ?? 2.75;
      const h = Math.max(0.5, y1 - y0);

      // Locate matching solid mesh(es) from pre-filtered candidates
      const matchedSolids = [];
      for (let ci = solidCandidates.length - 1; ci >= 0; ci--) {
        const sc = solidCandidates[ci];
        if (gameMode === 'classic' && (sc.minY < -0.15 || (sc.minY >= 2.2 && !c.isTowerBlock))) continue;
        if (
          Math.abs(sc.cx - c.x) <= Math.max(0.55, c.hw * (c.isTowerBlock ? 0.98 : 0.55)) &&
          Math.abs(sc.cz - c.z) <= Math.max(0.55, c.hd * (c.isTowerBlock ? 0.98 : 0.55)) &&
          (!c.isTowerBlock || Math.abs(sc.cy - (y0 + h * 0.5)) <= Math.max(1.0, h * 0.65)) &&
          sc.sx <= c.hw * 2 + 1.2 &&
          sc.sz <= c.hd * 2 + 1.2
        ) {
          const m = sc.m;
          matchedSolids.push(m);
          removedSolids.push(m);
          const sIdx = solids.indexOf(m);
          if (sIdx >= 0) solids.splice(sIdx, 1);
          solidCandidates.splice(ci, 1);
          if (gameMode === 'classic' && m.userData?.staticBox) unbatchClassicMesh(m);
          hideVisualMesh(m);
        }
      }

      // Skip breaking classic structural collider if no visual wall solid matched it (prevents invisible holes).
      if (gameMode === 'classic' && !matchedSolids.length && !c.isSubBlock) continue;

      // Also hide decorative cap/trim meshes resting strictly inside this destroyed tile footprint!
      // NEVER scan all of scene.children in Classic mode (would hide ramps, floors, parapets, ladders & lights!).
      const hiddenDecoMeshes = [];
      if (matchedSolids.length && matchedSolids[0].parent && matchedSolids[0].parent !== subGroup && matchedSolids[0].parent !== scene) {
        const parentGrp = matchedSolids[0].parent;
        // If parent is a small prop group (e.g. barrel, cactus, tire stack, log fence), hide the whole prop in O(1)!
        if (parentGrp.children.length <= 16 && !parentGrp.name) {
          hideVisualMesh(parentGrp);
          for (const ch of parentGrp.children) {
            if (ch.isMesh) hiddenDecoMeshes.push(ch);
          }
        } else {
          const checkChildren = parentGrp.children;
          for (let ci = 0; ci < checkChildren.length; ci++) {
            const ch = checkChildren[ci];
            if (!ch.isMesh || ch.userData._wdHidden || ch.userData.renderBatch || ch.isInstancedMesh || !ch.geometry) continue;
            // Fast spatial pre-filter before Box3 math
            if (Math.abs(ch.position.x - c.x) > c.hw + 2.6 || Math.abs(ch.position.z - c.z) > c.hd + 2.6) continue;
            if (!ch.geometry.boundingBox) ch.geometry.computeBoundingBox();
            _box.copy(ch.geometry.boundingBox).applyMatrix4(ch.matrixWorld);
            _box.getCenter(_center);
            _box.getSize(_size);
            if (_size.x > c.hw * 2 + 0.65 || _size.z > c.hd * 2 + 0.65 || _size.y > h + 1.6) continue;
            if (Math.abs(_center.x - c.x) <= c.hw + 0.2 && Math.abs(_center.z - c.z) <= c.hd + 0.2 && _center.y >= y0 - 0.1 && _center.y <= y1 + 1.2) {
              hideVisualMesh(ch);
              hiddenDecoMeshes.push(ch);
            }
          }
        }
      }

      // Remove original collider from main colliders and any mode-specific obstacle list (e.g. Destraball ball obstacles)
      const cIdx = colliders.indexOf(c);
      if (cIdx >= 0) {
        colliders.splice(cIdx, 1);
        removedColliders.push(c);
      }
      if (Array.isArray(extraColliders)) {
        const eIdx = extraColliders.indexOf(c);
        if (eIdx >= 0) {
          extraColliders.splice(eIdx, 1);
          removedExtraColliders.push(c);
        }
      }

      // In Destraball (destroyWhole) or already-tiny sub-blocks (< 0.75 m), destroy the entire block completely (0 leftover meshes/colliders!).
      const alreadySmall = destroyWhole || (c.isSubBlock && c.hw < 0.75 && c.hd < 0.75);
      const subMat = cloneSubMaterial([...matchedSolids, ...hiddenDecoMeshes]);
      const wallColHex = subMat?.color?.getHex?.() ?? 0xb87648;
      if (alreadySmall) {
        destroyedSubCount++;
        if (shatterBurstCount < MAX_SHATTER_BURSTS) {
          shatterBurstCount++;
          const wp = new THREE.Vector3(c.x, y0 + h * 0.5, c.z);
          fx?.shatterWall?.(wp, [c.hw * 2, h, c.hd * 2], wallColHex, 6, true);
          fx?.sparks?.(wp, null, 'wall', 4, 4.6);
        }
        continue;
      }

      const subs = subdivideWallFootprint(c);
      const penRes = matchedSolids[0]?.userData?.penetrationResistance ?? 1.25;

      for (const sb of subs) {
        if (circleOverlapsAABB(cx, cz, radius, sb.x, sb.z, sb.hw, sb.hd)) {
          // Inside blast radius -> this sub-block shatters & ceases to exist!
          destroyedSubCount++;
          if (shatterBurstCount < MAX_SHATTER_BURSTS) {
            shatterBurstCount++;
            const wp = new THREE.Vector3(sb.x, y0 + h * 0.5, sb.z);
            fx?.shatterWall?.(wp, [sb.hw * 2, h, sb.hd * 2], wallColHex, 6, true);
            fx?.sparks?.(wp, null, 'wall', 4, 4.6);
          }
        } else {
          // Outside blast radius -> survives as a lightweight shared-geometry sub-block (no dynamic shadow pass overhead!)
          subGroup.visible = true;
          const subMesh = new THREE.Mesh(sharedSubGeo, subMat);
          subMesh.position.set(sb.x, y0 + h * 0.5, sb.z);
          subMesh.scale.set(sb.hw * 2, h, sb.hd * 2);
          subMesh.castShadow = false;
          subMesh.receiveShadow = true;
          subMesh.matrixAutoUpdate = false;
          subMesh.updateMatrix();
          subMesh.updateMatrixWorld(true);
          subMesh.userData.penetrationResistance = penRes;
          subGroup.add(subMesh);
          spawnedSubMeshes.push(subMesh);
          solids.push(subMesh);
          const subCol = {
            x: sb.x, z: sb.z,
            hw: sb.hw, hd: sb.hd,
            y0, y1,
            isSubBlock: true,
            ...(c.isTowerBlock ? { isTowerBlock: true } : {}),
          };
          colliders.push(subCol);
          spawnedSubColliders.push(subCol);
        }
      }
    }

    if (destroyedSubCount > 0) onChanged?.();
    return destroyedSubCount;
  }

  function reset(restoreIntoLive = false) {
    if (restoreIntoLive) {
      if (lastSolidsRef) {
        for (const m of spawnedSubMeshes) {
          const idx = lastSolidsRef.indexOf(m);
          if (idx >= 0) lastSolidsRef.splice(idx, 1);
        }
        for (const m of removedSolids) {
          if (!lastSolidsRef.includes(m)) lastSolidsRef.push(m);
        }
      }
      if (lastCollidersRef) {
        for (const sc of spawnedSubColliders) {
          const idx = lastCollidersRef.indexOf(sc);
          if (idx >= 0) lastCollidersRef.splice(idx, 1);
        }
        for (const c of removedColliders) {
          if (!lastCollidersRef.includes(c)) lastCollidersRef.push(c);
        }
      }
      if (lastExtraCollidersRef) {
        for (const c of removedExtraColliders) {
          if (!lastExtraCollidersRef.includes(c)) lastExtraCollidersRef.push(c);
        }
      }
    }
    for (const m of spawnedSubMeshes) {
      subGroup.remove(m);
    }
    spawnedSubMeshes.length = 0;
    spawnedSubColliders.length = 0;
    subGroup.visible = false;
    for (const rec of hiddenMeshes) {
      rec.mesh.visible = rec.prevVisible;
      if ('castShadow' in rec.mesh && rec.prevCastShadow !== undefined) rec.mesh.castShadow = rec.prevCastShadow;
      delete rec.mesh.userData._wdHidden;
    }
    hiddenMeshes.length = 0;
    for (const rb of hiddenRenderBatches) {
      rb.batch.visible = true;
      delete rb.batch.userData._wdUnbatched;
      for (const sb of rb.revealedBoxes) sb.visible = false;
    }
    hiddenRenderBatches.length = 0;
    removedColliders.length = 0;
    removedExtraColliders.length = 0;
    removedSolids.length = 0;
  }

  return { destroyInRadius, reset };
}
