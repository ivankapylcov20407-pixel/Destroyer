// v34: a view-only local HUD. This module NEVER receives a raw omniscient enemy roster.
// The caller first applies the current team's vision and scanning rules.
export function targetVisibleToTeam(target, observers, blocked) {
  for (const o of observers) {
    if (!o.alive || !o.pos) continue;
    const dx = target.x - o.pos.x, dz = target.z - o.pos.z;
    const distance = Math.hypot(dx, dz);
    if (distance > o.range) continue;
    // First-person camera faces -Z at yaw=0; AI bodies face +Z at yaw=0.
    const forwardSign = o.forwardSign ?? -1;
    const fwdX = forwardSign * Math.sin(o.yaw);
    const fwdZ = forwardSign * Math.cos(o.yaw);
    const cosine = distance < 0.01 ? 1 : (dx * fwdX + dz * fwdZ) / distance;
    const halfAngle = ((o.fov ?? 120) / 2) * Math.PI / 180;
    if (distance > 2 && cosine < Math.cos(halfAngle)) continue;
    if (blocked(o.pos, target)) continue;
    return true;
  }
  return false;
}

export function createTacticalMap(canvas, wrapper) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width, mid = size / 2, mapR = mid - 6;
  // Offscreen static terrain cache for large Showdown 63x63 map (1 drawImage instead of 3,000 fillRects/frame!)
  let sdStaticCanvas = null;
  let sdStaticKey = '';
  function setEnabled(value) { wrapper.style.display = value ? 'block' : 'none'; }
  function draw({ player, yaw, range, allies = [], enemies = [], sounds = [], terrain = [], mode = 'classic', gemMap = null }) {
    if (!ctx || wrapper.style.display === 'none') return;
    const scale = mapR / range;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath(); ctx.arc(mid, mid, mapR, 0, Math.PI * 2); ctx.clip();
    const px = (x) => mid + (x - player.x) * scale;
    const pz = (z) => mid - (z - player.z) * scale;
    const tile = (x, z, w, d, color) => {
      ctx.fillStyle = color; ctx.fillRect(px(x - w / 2), pz(z + d / 2), w * scale, d * scale);
    };

    if (mode === 'hotzone' && gemMap) {
      // Dedicated Hot Zone (Захват зоны) circular minimap!
      ctx.fillStyle = '#18112b'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 27.3, hl = gemMap.halfL || 42.9;
      tile(0, 0, hw * 2, hl * 2, '#493e66');
      // Team spawn pads (Blue -Z, Red +Z)
      tile(0, -hl + 4.5, hw * 1.4, 7.5, 'rgba(38, 153, 255, 0.25)');
      tile(0, hl - 4.5, hw * 1.4, 7.5, 'rgba(230, 57, 70, 0.25)');
      // Green bushes
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = 'rgba(28, 158, 96, 0.72)';
        ctx.fillRect(x1, y1, w, h);
      }
      // L-shaped turquoise water pools
      for (const w of gemMap.water || []) {
        tile(w.x, w.z, w.hw * 2, w.hd * 2, '#22b2ff');
      }
      // Purple walls & crates
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 24 || d > 24) continue;
        // Skip water colliders (y1 <= 1.3) since water is already drawn in blue
        if (ob.y1 !== undefined && ob.y1 <= 1.3) continue;
        ctx.fillStyle = '#a65e9e';
        ctx.fillRect(px(ob.x - w / 2), pz(ob.z + d / 2), w * scale, d * scale);
      }
      // Two Hot Zones with live Blue & Red semicircle progress arcs!
      for (const z of gemMap.zones || []) {
        const zx = px(z.x), zy = pz(z.z), zr = (z.radius || 5.4) * scale;
        ctx.fillStyle = 'rgba(56, 152, 255, 0.22)';
        ctx.beginPath(); ctx.arc(zx, zy, zr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(130, 200, 255, 0.55)'; ctx.lineWidth = 1.5;
        ctx.stroke();
        // Blue semicircle (top half: -PI .. 0 in canvas Y-down)
        const bFrac = Math.min(1, (z.blue || 0) / 50);
        if (bFrac > 0.01) {
          ctx.strokeStyle = '#38b6ff'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(zx, zy, zr, Math.PI, Math.PI + bFrac * Math.PI); ctx.stroke();
        }
        // Red semicircle (bottom half: 0 .. +PI in canvas Y-down)
        const rFrac = Math.min(1, (z.red || 0) / 50);
        if (rFrac > 0.01) {
          ctx.strokeStyle = '#ff4d6a'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(zx, zy, zr, 0, rFrac * Math.PI); ctx.stroke();
        }
      }
      // Spring Jump Pads with yellow directional arrows!
      for (const sp of gemMap.springs || []) {
        const sx = px(sp.x), sy = pz(sp.z);
        ctx.fillStyle = '#253459';
        ctx.fillRect(sx - 4.5, sy - 4.5, 9, 9);
        ctx.strokeStyle = '#ffd72e'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - sp.dirX * 3.2, sy + sp.dirZ * 3.2);
        ctx.lineTo(sx + sp.dirX * 4.0, sy - sp.dirZ * 4.0);
        ctx.stroke();
      }
      // Arena border
      ctx.strokeStyle = 'rgba(165, 130, 255, 0.72)'; ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      // Corner medkit pads
      for (const pk of gemMap.pickups || []) {
        ctx.fillStyle = pk.ready ? '#34f59a' : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(px(pk.x), pz(pk.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (mode === 'destraball' && gemMap) {
      // Dedicated Destraball Stadium circular minimap!
      ctx.fillStyle = '#0d2618'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 26.25, hl = gemMap.halfL || 41.25;
      const ghw = gemMap.goalHalfW || 6.25, glz = gemMap.goalLineZ || 38.9;
      tile(0, 0, hw * 2, hl * 2, '#278d42');
      // White midfield line & center circle
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px(-hw), pz(0)); ctx.lineTo(px(hw), pz(0)); ctx.stroke();
      ctx.beginPath(); ctx.arc(px(0), pz(0), 4.5 * scale, 0, Math.PI * 2); ctx.stroke();
      // Goals (Red +Z, Blue -Z)
      tile(0, glz + 2.2, ghw * 2, 4.4, 'rgba(230, 57, 70, 0.55)');
      tile(0, -(glz + 2.2), ghw * 2, 4.4, 'rgba(38, 138, 255, 0.55)');
      // Green bushes
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = 'rgba(22, 118, 42, 0.72)';
        ctx.fillRect(x1, y1, w, h);
      }
      // Obstacles (orange crates, fences, barrels, tires)
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 24 || d > 24) continue;
        ctx.fillStyle = '#f29024';
        ctx.fillRect(px(ob.x - w / 2), pz(ob.z + d / 2), w * scale, d * scale);
      }
      // Stadium border
      ctx.strokeStyle = 'rgba(130, 255, 160, 0.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      // 4 Corner Medkit pads
      for (const pk of gemMap.pickups || []) {
        ctx.fillStyle = pk.ready ? '#34f59a' : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(px(pk.x), pz(pk.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Soccer ball pulsing white/team marker
      if (gemMap.ball) {
        const bx = px(gemMap.ball.x), by = pz(gemMap.ball.z);
        ctx.beginPath(); ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = gemMap.ball.team === 'blue' ? 'rgba(56,182,255,0.45)' : gemMap.ball.team === 'red' ? 'rgba(255,77,106,0.45)' : 'rgba(255,255,255,0.45)';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    } else if (mode === 'volley' && gemMap) {
      // Dedicated Volley-Brawl circular minimap (Beach / Arcade / Toxic Canyon!)
      const isArc = gemMap.theme === 'arcade';
      const isTox = gemMap.theme === 'toxic';
      ctx.fillStyle = isArc ? '#16143b' : '#4a2b17'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 26.25, hl = gemMap.halfL || 41.25;
      tile(0, 0, hw * 2, hl * 2, isArc ? '#2b2866' : '#dfa16e');
      // Center dividing line
      ctx.strokeStyle = isArc ? 'rgba(56,189,248,0.65)' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(px(-hw), pz(0)); ctx.lineTo(px(hw), pz(0)); ctx.stroke();
      // Poison gas zones (Map 3)
      for (const g of gemMap.gasZones || []) {
        const x1 = px(g.x0), y1 = pz(g.z1), w = (g.x1 - g.x0) * scale, h = (g.z1 - g.z0) * scale;
        ctx.fillStyle = 'rgba(74, 222, 128, 0.58)';
        ctx.fillRect(x1, y1, w, h);
      }
      // Bushes
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = isArc ? 'rgba(24, 168, 200, 0.78)' : 'rgba(30, 145, 52, 0.78)';
        ctx.fillRect(x1, y1, w, h);
      }
      // Walls, fences, crates, barrels
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 24 || d > 24) continue;
        ctx.fillStyle = isArc ? '#e89d22' : isTox ? '#b6693a' : '#c86b43';
        ctx.fillRect(px(ob.x - w / 2), pz(ob.z + d / 2), w * scale, d * scale);
      }
      // Court border
      ctx.strokeStyle = isArc ? 'rgba(56,189,248,0.72)' : 'rgba(255,220,175,0.72)'; ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      // Corner medkits
      for (const pk of gemMap.pickups || []) {
        ctx.fillStyle = pk.ready ? '#34f59a' : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(px(pk.x), pz(pk.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Ball & landing ring
      if (gemMap.ball) {
        if (gemMap.ball.state === 'flying') {
          ctx.strokeStyle = gemMap.ball.targetTeam === 'blue' ? '#38b6ff' : '#ff4d6a';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(px(gemMap.ball.landX), pz(gemMap.ball.landZ), 7.0 * scale, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px(gemMap.ball.x), pz(gemMap.ball.z), 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    } else if (mode === 'giftsteal' && gemMap) {
      // Dedicated Gift Steal Winter Ice Arena circular minimap!
      ctx.fillStyle = '#101a36'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 26.25, hl = gemMap.halfL || 41.25;
      tile(0, 0, hw * 2, hl * 2, '#273866');
      // Base delivery rings (Blue -Z, Red +Z)
      ctx.strokeStyle = 'rgba(56,182,255,0.65)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(px(0), pz(-35), 6.5 * scale, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,77,106,0.65)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(px(0), pz(35), 6.5 * scale, 0, Math.PI * 2); ctx.stroke();
      // Frosty periwinkle bushes
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = 'rgba(105, 120, 240, 0.72)';
        ctx.fillRect(x1, y1, w, h);
      }
      // Ice walls, fences, pine trees
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 24 || d > 24) continue;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px(ob.x - w / 2), pz(ob.z + d / 2), w * scale, d * scale);
      }
      ctx.strokeStyle = 'rgba(125,211,252,0.72)'; ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      for (const pk of gemMap.pickups || []) {
        ctx.fillStyle = pk.ready ? '#34f59a' : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(px(pk.x), pz(pk.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Live Blue & Red Gift boxes
      if (gemMap.blueGift) {
        const gx = px(gemMap.blueGift.x), gy = pz(gemMap.blueGift.z);
        ctx.fillStyle = '#38b6ff'; ctx.fillRect(gx - 4, gy - 4, 8, 8);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.strokeRect(gx - 4, gy - 4, 8, 8);
      }
      if (gemMap.redGift) {
        const gx = px(gemMap.redGift.x), gy = pz(gemMap.redGift.z);
        ctx.fillStyle = '#ff4d6a'; ctx.fillRect(gx - 4, gy - 4, 8, 8);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.2; ctx.strokeRect(gx - 4, gy - 4, 8, 8);
      }
    } else if (mode === 'showdown' && gemMap) {
      // Dedicated Showdown ("Столкновение") Battle Royale circular minimap — offscreen-cached terrain for 60+ FPS!
      const isArcade = gemMap.theme === 'arcade' || gemMap.mapId === 'map3';
      const isMort = gemMap.theme === 'mortuary' || gemMap.mapId === 'map2';
      ctx.fillStyle = isArcade ? '#1d1b4a' : isMort ? '#211830' : '#3b2012'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 81.9, hl = gemMap.halfL || 81.9;
      const cacheKey = `${gemMap.mapId || 'map1'}:${hw}:${hl}:${gemMap.bushVersion ?? (gemMap.bushes?.length || 0)}:${gemMap.walls?.length || 0}`;
      if (typeof document !== 'undefined') {
        if (!sdStaticCanvas) {
          sdStaticCanvas = document.createElement('canvas');
          sdStaticCanvas.width = sdStaticCanvas.height = 512;
        }
        if (sdStaticKey !== cacheKey) {
          sdStaticKey = cacheKey;
          const sctx = sdStaticCanvas.getContext('2d');
          if (sctx) {
            const CW = sdStaticCanvas.width, CH = sdStaticCanvas.height;
            const sx = (x) => ((x + hw) / (hw * 2)) * CW;
            const sy = (z) => ((hl - z) / (hl * 2)) * CH;
            const sw = CW / (hw * 2), shSc = CH / (hl * 2);
            sctx.fillStyle = isArcade ? '#3e3d84' : isMort ? '#483558' : '#e09d6b';
            sctx.fillRect(0, 0, CW, CH);
            sctx.fillStyle = isArcade ? 'rgba(34, 197, 94, 0.85)' : isMort ? 'rgba(26, 184, 235, 0.82)' : 'rgba(235, 168, 28, 0.78)';
            for (const b of gemMap.bushes || []) {
              sctx.fillRect(sx(b.x0), sy(b.z1), (b.x1 - b.x0) * sw, (b.z1 - b.z0) * shSc);
            }
            sctx.fillStyle = isArcade ? '#29b6f6' : isMort ? '#10b464' : '#1ea8f5';
            for (const w of gemMap.water || []) {
              sctx.fillRect(sx(w.x - w.hw), sy(w.z + w.hd), w.hw * 2 * sw, w.hd * 2 * shSc);
            }
            sctx.fillStyle = isArcade ? '#ff6ec7' : isMort ? '#7076a8' : '#a8512f';
            for (const ob of gemMap.walls || []) {
              if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
              const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
              if (w <= 0 || d <= 0 || w > 24 || d > 24) continue;
              sctx.fillRect(sx(ob.x - w / 2), sy(ob.z + d / 2), w * sw, d * shSc);
            }
          }
        }
        // Single blit of entire 63x63 arena terrain!
        ctx.drawImage(sdStaticCanvas, px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      } else {
        tile(0, 0, hw * 2, hl * 2, isMort ? '#483558' : '#e09d6b');
      }
      // Active Power Boxes (culled to radar range)
      const cullR = range + 4;
      for (const bx of gemMap.boxes || []) {
        if (Math.abs(bx.x - player.x) > cullR || Math.abs(bx.z - player.z) > cullR) continue;
        const x = px(bx.x), y = pz(bx.z);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 2.6, y - 2.6, 5.2, 5.2);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1; ctx.strokeRect(x - 2.6, y - 2.6, 5.2, 5.2);
      }
      // Dropped Power Cubes (culled to radar range)
      for (const cb of gemMap.cubes || []) {
        if (Math.abs(cb.x - player.x) > cullR || Math.abs(cb.z - player.z) > cullR) continue;
        ctx.fillStyle = '#22ff66';
        ctx.beginPath(); ctx.arc(px(cb.x), pz(cb.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Shrinking square poison cloud overlay!
      const sh = Number.isFinite(gemMap.safeHalf) ? gemMap.safeHalf : hw + 1;
      if (sh < hw) {
        const xL = px(-hw), xR = px(hw), yT = pz(hl), yB = pz(-hl);
        const sL = px(-sh), sR = px(sh), sT = pz(sh), sB = pz(-sh);
        ctx.fillStyle = 'rgba(34, 197, 94, 0.44)';
        ctx.fillRect(xL, yT, xR - xL, Math.max(0, sT - yT));
        ctx.fillRect(xL, sB, xR - xL, Math.max(0, yB - sB));
        ctx.fillRect(xL, sT, Math.max(0, sL - xL), Math.max(0, sB - sT));
        ctx.fillRect(sR, sT, Math.max(0, xR - sR), Math.max(0, sB - sT));
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
        ctx.strokeRect(sL, sT, sR - sL, sB - sT);
      }
      ctx.strokeStyle = 'rgba(255,220,175,0.68)'; ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
    } else if (mode === 'bounty' && gemMap) {
      // Dedicated Bounty circular minimap (Map 1 Canyon & Map 2 Teleporters!)
      const isTp = gemMap.mapId === 'map2';
      ctx.fillStyle = isTp ? '#1f1b4d' : '#3b2012'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 27.3, hl = gemMap.halfL || 42.9;
      tile(0, 0, hw * 2, hl * 2, isTp ? '#423d8f' : '#d8935b');
      // Team spawn zones (Blue -Z, Red +Z)
      tile(0, -hl + 4.5, hw * 1.4, 7.5, 'rgba(38, 153, 255, 0.28)');
      tile(0, hl - 4.5, hw * 1.4, 7.5, 'rgba(230, 57, 70, 0.28)');
      // Green bushes
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = 'rgba(36, 156, 56, 0.72)';
        ctx.fillRect(x1, y1, w, h);
      }
      // L-shaped turquoise water ponds
      for (const w of gemMap.water || []) {
        tile(w.x, w.z, w.hw * 2, w.hd * 2, '#1ea8f5');
      }
      // Walls, barriers & crates
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 30 || d > 30) continue;
        const rx = px(ob.x - w / 2), ry = pz(ob.z + d / 2);
        ctx.fillStyle = isTp ? '#e11d74' : '#9c4c30';
        ctx.fillRect(rx, ry, w * scale, d * scale);
        ctx.strokeStyle = isTp ? '#f9a8d4' : '#d98862';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, w * scale, d * scale);
      }
      // Yellow Teleporters (Map 2)
      for (const tp of gemMap.teleporters || []) {
        const tx = px(tp.x), ty = pz(tp.z);
        ctx.fillStyle = '#64748b';
        ctx.beginPath(); ctx.arc(tx, ty, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = tp.active ? '#fff75e' : '#facc15';
        ctx.beginPath(); ctx.arc(tx, ty, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // Flowering cacti
      for (const ct of gemMap.cacti || []) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(px(ct.x), pz(ct.z), 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // Arena border
      ctx.strokeStyle = 'rgba(255, 207, 72, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      // Medkit pads
      for (const pk of gemMap.pickups || []) {
        ctx.fillStyle = pk.ready ? '#34f59a' : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(px(pk.x), pz(pk.z), 3.4, 0, Math.PI * 2); ctx.fill();
      }
      // Center Blue Star (when unpicked)
      if (gemMap.centerBlueStar) {
        const sx = px(0), sy = pz(0);
        ctx.beginPath(); ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 217, 255, 0.35)'; ctx.fill();
        ctx.lineWidth = 1.8; ctx.strokeStyle = '#38d9ff'; ctx.stroke();
        ctx.fillStyle = '#8ceeff';
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (mode === 'gemgrab' && gemMap) {
      // Dedicated Hard Rock Mine (Захват кристаллов) circular minimap!
      ctx.fillStyle = '#120b1f'; ctx.fillRect(0, 0, size, size);
      const hw = gemMap.halfW || 25, hl = gemMap.halfL || 42;
      tile(0, 0, hw * 2, hl * 2, '#221736');
      // Team base spawn pads (Blue -Z, Red +Z)
      tile(0, -hl + 5.5, hw * 1.45, 9, 'rgba(46, 134, 255, 0.24)');
      tile(0, hl - 5.5, hw * 1.45, 9, 'rgba(255, 68, 102, 0.24)');
      // Subtle cavern grid
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(180,145,255,.08)';
      const startX = Math.floor((player.x - range) / 8) * 8, endX = player.x + range;
      const startZ = Math.floor((player.z - range) / 8) * 8, endZ = player.z + range;
      for (let x = startX; x <= endX; x += 8) { ctx.beginPath(); ctx.moveTo(px(x), 0); ctx.lineTo(px(x), size); ctx.stroke(); }
      for (let z = startZ; z <= endZ; z += 8) { ctx.beginPath(); ctx.moveTo(0, pz(z)); ctx.lineTo(size, pz(z)); ctx.stroke(); }
      // Green bush corridors
      for (const b of gemMap.bushes || []) {
        const x1 = px(b.x0), y1 = pz(b.z1), w = (b.x1 - b.x0) * scale, h = (b.z1 - b.z0) * scale;
        ctx.fillStyle = 'rgba(38, 152, 78, 0.62)';
        ctx.fillRect(x1, y1, w, h);
        ctx.strokeStyle = 'rgba(86, 224, 128, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x1, y1, w, h);
      }
      // Stone walls & pillars
      for (const ob of gemMap.walls || []) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? 0) * 2, d = (ob.hd ?? 0) * 2;
        if (w <= 0 || d <= 0 || w > 30 || d > 30) continue;
        const rx = px(ob.x - w / 2), ry = pz(ob.z + d / 2);
        ctx.fillStyle = '#6c5c82';
        ctx.fillRect(rx, ry, w * scale, d * scale);
        ctx.strokeStyle = '#9c8ab5';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, w * scale, d * scale);
      }
      // Arena border outline
      ctx.strokeStyle = 'rgba(196, 138, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px(-hw), pz(hl), hw * 2 * scale, hl * 2 * scale);
      // Corner medkit & boost pads
      for (const pk of gemMap.pickups || []) {
        const x = px(pk.x), y = pz(pk.z);
        ctx.fillStyle = pk.ready ? (pk.kind === 'medkit' ? '#34f59a' : '#ffcf48') : 'rgba(150,150,170,0.35)';
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      // Central Crystal Mine Shaft at (0, 0)
      const sx = px(0), sy = pz(0);
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(6, 2.2 * scale), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(217, 91, 255, 0.25)'; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#e879ff'; ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ff9eff'; ctx.fill();
      // Loose crystals on the floor
      for (const gm of gemMap.looseGems || []) {
        const gx = px(gm.x), gy = pz(gm.z);
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ff66ff'; ctx.fillRect(-2.6, -2.6, 5.2, 5.2);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#0b1924'; ctx.fillRect(0, 0, size, size);
      tile(0, 0, 75, 100, '#152a33');
      for (const side of [-1, 1]) tile(0, side * 42, 35, 14, '#1f3540');
      tile(0, 0, 75, 6, '#145367');
      for (const bx of [-16, 16]) tile(bx, 0, 6, 7, '#526a71');
      for (const z of [-36, 36]) tile(0, z, 74, 0.6, '#567078');
      ctx.fillStyle = 'rgba(130,168,169,.21)';
      for (const ob of terrain) {
        if (!Number.isFinite(ob.x) || !Number.isFinite(ob.z)) continue;
        const w = (ob.hw ?? ob.w ?? 0) * 2, d = (ob.hd ?? ob.d ?? 0) * 2;
        if (w && d && w < 32 && d < 32) ctx.fillRect(px(ob.x - w / 2), pz(ob.z + d / 2), w * scale, d * scale);
      }
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(154,205,206,.12)';
      const startX = Math.floor((player.x - range) / 10) * 10, endX = player.x + range;
      const startZ = Math.floor((player.z - range) / 10) * 10, endZ = player.z + range;
      for (let x = startX; x <= endX; x += 10) { ctx.beginPath(); ctx.moveTo(px(x), 0); ctx.lineTo(px(x), size); ctx.stroke(); }
      for (let z = startZ; z <= endZ; z += 10) { ctx.beginPath(); ctx.moveTo(0, pz(z)); ctx.lineTo(size, pz(z)); ctx.stroke(); }
    }

    // Heard enemy sound pings (footsteps / gunshots / abilities)
    for (const sp of sounds) {
      if (Math.hypot(sp.x - player.x, sp.z - player.z) > range) continue;
      const x = px(sp.x), y = pz(sp.z);
      const a = Math.max(0, Math.min(1, sp.alpha ?? 1));
      const rippleR = 5 + (1 - a) * 11;
      ctx.beginPath(); ctx.arc(x, y, rippleR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 138, 66, ${(a * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 96, 72, ${(a * 0.9).toFixed(2)})`; ctx.fill();
    }

    const point = (p, color, rad, halo = false) => {
      if (Math.hypot(p.x - player.x, p.z - player.z) > range) return;
      const x = px(p.x), y = pz(p.z);
      if (halo) { ctx.beginPath(); ctx.arc(x, y, rad + 4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#081521'; ctx.stroke();
    };
    for (const a of allies) point(a, '#5cbbff', 5.0);
    for (const e of enemies) {
      if (e.isPlayer) {
        if (Math.hypot(e.x - player.x, e.z - player.z) > range) continue;
        const x = px(e.x), y = pz(e.z);
        ctx.beginPath(); ctx.arc(x, y, 10.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,190,46,.24)'; ctx.fill();
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ffbe2e'; ctx.fillRect(-5.2, -5.2, 10.4, 10.4);
        ctx.lineWidth = 1.6; ctx.strokeStyle = '#1c1204'; ctx.strokeRect(-5.2, -5.2, 10.4, 10.4);
        ctx.restore();
      } else point(e, '#ff567b', 5.2, true);
    }
    // Self marker and heading, independent of all spotted contacts.
    ctx.save(); ctx.translate(mid, mid); ctx.rotate(Math.PI + yaw);
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7.5, 8.5); ctx.lineTo(0, 4.5); ctx.lineTo(-7.5, 8.5); ctx.closePath();
    ctx.fillStyle = '#bafcf3'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0a323a'; ctx.stroke(); ctx.restore();
    ctx.restore();
    ctx.beginPath(); ctx.arc(mid, mid, mapR, 0, Math.PI * 2); ctx.lineWidth = 2.5;
    ctx.strokeStyle = mode === 'gemgrab' ? '#b87dff' : '#6ed2d5'; ctx.stroke();
    ctx.fillStyle = '#e5eef5'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText('N', mid, 16);
  }
  setEnabled(false);
  return { setEnabled, draw };
}
