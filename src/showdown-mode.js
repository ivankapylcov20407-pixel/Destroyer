// Showdown ("Столкновение") — 10-fighter Free-for-All Battle Royale mode!
// Map faithfully recreated from the Acid Lakes Showdown reference:
// - 45x45 square desert-oasis arena with 10 perimeter spawns (white circles),
//   central golden bush square with 8 power boxes, 4 flanking turquoise lakes,
//   diagonal L-lakes, brick covers, wooden crates/barrels, flowering cacti, and 38 candidate Power Box spots!
// Rules:
// - Every fighter plays solo (FFA) with NO respawn; eliminated players enter First-Person Spectator Mode (LMB switches target).
// - Power Boxes (500 HP) spawn at each candidate spot with 0.7 probability; breaking one drops a glowing green Power Cube.
// - Eliminated fighters also drop Power Cubes (1 + floor(cubes/2), capped at 5).
// - Each Power Cube permanently grants +10% Max HP (+immediate bonus heal), +10% to ALL damage dealt, and +10% to ability healing!
// - Shrinking Square Poison Cloud: 0..30 s grace period, then closes smoothly from outer perimeter to center over 6 minutes (360 s),
//   dealing 50 HP/s to anyone outside the safe square!
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { subdivideWallFootprint, circleOverlapsAABB } from './wall-destroyer.js';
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

export const SD_TILE = 2.6;
export const SD_BUSH_MAX_HP = Math.round(BUSH_MAX_HP * 0.6); // 40% less bush HP in Showdown (600 vs 1000 in other modes)
export const SD_INNER_SIZE = 45;                // Original 45x45 Acid Lakes core preserved in center
export const SD_OUTER_PAD = 9;                  // +9 tiles on every side => 45 + 18 = 63 (+40% L & +40% W = ~2x area!)
export const SD_SIZE = SD_INNER_SIZE + SD_OUTER_PAD * 2; // 63x63 tiles
export const SD_HALF = (SD_SIZE * SD_TILE) / 2; // 81.9 m (163.8 m x 163.8 m arena!)
export const SD_CEIL_Y = 24.0;
export const SD_MAX_FOOT_Y = 21.0;
export const SD_POISON_DELAY = 20.0;            // First 20 s: NO poison gas
export const SD_POISON_SHRINK_DUR = 360.0;      // 6 minutes at +40% faster speed (0.2275 m/s vs 0.1625 m/s) to fill entire map!
export const SD_POISON_SPEED = SD_HALF / SD_POISON_SHRINK_DUR; // 0.2275 m/s per edge (+40%)
export const SD_POISON_DPS = 50.0;              // 50 HP/s inside poison cloud
export const SD_BOX_HP = 500;                   // 500 HP per Power Box
export const SD_BOX_SPAWN_PROB = 0.7;           // 70% spawn chance per candidate spot
export const SD_CUBE_PICKUP_R = 2.15;
export const SD_CUBE_BONUS = 0.10;              // +10% of base HP, Damage, and Ability Heal per cube

// 63x63 Expanded Showdown Grid (+40% Length & +40% Width = ~2x Area!):
// - Preserves the EXACT 45x45 Acid Lakes arena in the center (rows 9..53, cols 9..53)
// - Adds a 9-tile outer expansion ring on ALL 4 sides in matching desert-oasis style:
//   NO lakes in the outer ring, staggered brown boulder/brick walls breaking up long sightlines,
//   golden bush patches, wooden crates/barrels, flowering cacti, outer Power Boxes, and 10 far-spaced perimeter spawns!
// Legend:
//   . = sandy floor, W = terracotta brick wall, B = golden-amber bush, A = turquoise water lake,
//   C = wooden crate, R = wooden barrel, K = flowering cactus, P = Power Cube Box candidate (0.7 spawn),
//   S = 10 perimeter fighter spawn points (white circles)
function buildNormalizedGrid() {
  const N = SD_SIZE; // 63
  const PAD = SD_OUTER_PAD; // 9
  const IN = SD_INNER_SIZE; // 45
  const grid = Array.from({ length: N }, () => Array(N).fill('.'));
  const put = (c, r, ch) => {
    if (r >= 0 && r < N && c >= 0 && c < N) grid[r][c] = ch;
  };
  const sym = (c, r, ch) => {
    put(c, r, ch);
    put(N - 1 - c, N - 1 - r, ch);
  };
  const symRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) sym(c, r, ch);
    }
  };
  // Helpers targeting the preserved inner 45x45 core (shifted by +PAD = +9 on both axes!)
  const inPut = (c, r, ch) => put(c + PAD, r + PAD, ch);
  const inSym = (c, r, ch) => {
    inPut(c, r, ch);
    inPut(IN - 1 - c, IN - 1 - r, ch);
  };
  const inSymRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) inSym(c, r, ch);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PART A: EXACT EXISTING 45x45 ACID LAKES CORE IN CENTER (cols 9..53, rows 9..53)
  // ═══════════════════════════════════════════════════════════════════════════
  inSymRect(0, 0, 10, 0, 'B');
  inSymRect(15, 0, 29, 0, 'B');
  inSymRect(34, 0, 41, 0, 'B');
  inSymRect(0, 0, 0, 10, 'B');
  inSymRect(0, 15, 0, 22, 'B');
  inSymRect(44, 3, 44, 10, 'B');
  inSymRect(44, 15, 44, 22, 'B');

  // Inner top-left corner bush + small water wedge + cactus
  inSymRect(0, 0, 2, 2, 'B');
  inSym(2, 2, '.');
  inSym(0, 4, 'A'); inSym(0, 5, 'A');
  inSym(0, 6, 'B'); inSym(1, 6, 'B'); inSym(0, 7, 'B');
  inSym(5, 1, 'K');
  inSym(8, 1, 'R'); inSym(8, 2, 'C'); inSym(9, 2, 'R');

  // Inner top-left & top-right edge lakes
  inSymRect(11, 0, 11, 2, 'W');
  inSymRect(12, 0, 13, 2, 'A');
  inSym(14, 0, 'B'); inSym(14, 1, 'B'); inSym(15, 1, 'B');
  inSym(29, 1, 'B'); inSym(30, 0, 'B'); inSym(30, 1, 'B');
  inSymRect(31, 0, 32, 2, 'A');
  inSymRect(33, 0, 33, 2, 'W');

  // Inner top-right corner crates/barrels + corner water notch
  inSym(36, 2, 'C'); inSym(37, 2, 'C'); inSym(38, 2, 'R'); inSym(39, 1, 'R'); inSym(39, 2, 'C');
  inSymRect(42, 0, 44, 0, 'A');
  inSymRect(43, 1, 44, 2, 'A');
  inSym(41, 1, '.'); inSym(41, 2, '.'); inSym(42, 2, '.');

  // Inner top-center twin brick pillars
  inSymRect(20, 1, 20, 4, 'W');
  inSymRect(19, 3, 19, 4, 'B');
  inSymRect(24, 1, 24, 4, 'W');
  inSymRect(25, 3, 25, 4, 'B');

  // Inner upper 2x2 brick squares & cacti
  inSym(14, 4, 'K');
  inSymRect(15, 5, 16, 6, 'W');
  inSymRect(28, 5, 29, 6, 'W');
  inSym(30, 4, 'K');

  // Inner small diagonal pond + big L-lake + brick inverted-L wall
  inSym(6, 5, 'A'); inSym(7, 5, 'A');
  inSym(5, 6, 'A'); inSym(6, 6, 'A');
  inSymRect(11, 7, 12, 10, 'A');
  inSymRect(8, 10, 12, 11, 'A');
  inSym(10, 9, 'B');
  inSymRect(33, 6, 36, 6, 'W');
  inSymRect(36, 6, 36, 10, 'W');
  inSym(38, 8, 'K');

  // Inner upper-center horizontal wall + T-wall + pond
  inSymRect(20, 7, 24, 7, 'W');
  inSymRect(20, 8, 24, 8, 'B');
  inSymRect(19, 12, 25, 12, 'W');
  inSymRect(21, 11, 23, 11, 'W');
  inSym(19, 11, 'B'); inSym(20, 11, 'B');
  inSym(24, 11, 'B'); inSym(25, 11, 'B');
  inSymRect(27, 10, 29, 11, 'A');
  inSym(30, 10, 'K');
  inSym(29, 11, 'B'); inSym(30, 11, 'B');

  // Inner left/right water bays & mid-upper scattered walls
  inSymRect(0, 11, 2, 13, 'A');
  inSymRect(0, 14, 2, 14, 'W');
  inSymRect(0, 15, 2, 15, 'B');
  inSymRect(42, 11, 44, 13, 'A');
  inSymRect(42, 14, 44, 14, 'W');
  inSymRect(42, 15, 44, 15, 'B');
  inSymRect(5, 12, 5, 14, 'W');
  inSym(6, 12, 'B'); inSym(6, 13, 'B');
  inSymRect(10, 14, 11, 14, 'W'); inSym(11, 15, 'W'); inSym(11, 16, 'W'); inSym(10, 15, 'B');
  inSymRect(32, 12, 32, 14, 'W'); inSym(33, 14, 'W'); inSym(34, 14, 'W'); inSym(33, 13, 'B');
  inSymRect(39, 12, 39, 14, 'W'); inSym(38, 12, 'B'); inSym(38, 13, 'B');

  // Inner mid-upper L-lake, brick corner, pond, crates, brackets
  inSymRect(14, 14, 16, 14, 'A');
  inSymRect(14, 14, 14, 16, 'A');
  inSym(13, 14, 'B'); inSym(13, 15, 'B');
  inSymRect(28, 14, 29, 14, 'W');
  inSymRect(29, 14, 29, 16, 'W');
  inSymRect(32, 16, 35, 17, 'A');
  inSymRect(32, 15, 35, 15, 'B');
  inSym(2, 16, 'C'); inSym(2, 17, 'C'); inSym(3, 17, 'R');
  inSym(42, 16, 'C'); inSym(42, 17, 'C'); inSym(41, 17, 'R');
  inSym(9, 17, 'K');
  inSymRect(5, 18, 5, 20, 'W'); inSym(5, 21, 'R');
  inSym(5, 23, 'R'); inSym(5, 24, 'W'); inSym(5, 25, 'W');
  inSymRect(12, 19, 12, 25, 'W');
  inSym(11, 19, 'W'); inSym(11, 25, 'W');
  inSym(11, 22, 'B');
  inSym(9, 21, 'R'); inSym(9, 22, 'C'); inSym(9, 23, 'R');

  // 4 Central Turquoise Lakes framing the center golden bush square
  inSymRect(20, 17, 24, 17, 'A');
  inSym(20, 16, 'A'); inSym(24, 16, 'A');
  inSymRect(21, 16, 23, 16, 'B');
  inSym(20, 15, 'K'); inSym(24, 15, 'K');
  inSymRect(17, 20, 17, 24, 'A');
  inSym(16, 20, 'A'); inSym(16, 24, 'A');
  inSymRect(16, 21, 16, 23, 'B');
  inSym(15, 20, 'K'); inSym(15, 24, 'K');

  // Center 7x7 Golden Bush Square + 3x3 brick core
  for (let r = 19; r <= 25; r++) {
    for (let c = 19; c <= 25; c++) inPut(c, r, 'B');
  }
  for (let r = 21; r <= 23; r++) {
    for (let c = 21; c <= 23; c++) inPut(c, r, 'W');
  }
  inPut(22, 22, '.');

  // Inner extra brown cover boulders in open clearings
  const innerExtraWalls = [
    [4, 3], [5, 3], [9, 4], [9, 5],
    [35, 4], [36, 4], [40, 4], [40, 5],
    [15, 8], [16, 8], [17, 10],
    [28, 8], [29, 8], [31, 8],
    [13, 12], [14, 12], [17, 13], [27, 12], [28, 12],
    [7, 18], [8, 18], [14, 18], [15, 18], [29, 18], [30, 18], [35, 18], [36, 18], [39, 18],
    [8, 7], [7, 20], [7, 24],
  ];
  for (const [wc, wr] of innerExtraWalls) {
    if (grid[wr + PAD][wc + PAD] === '.') inSym(wc, wr, 'W');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PART B: NEW 9-TILE OUTER EXPANSION RING (NO LAKES! Dense staggered cover!)
  // Breaks up long sightlines along all 4 outer corridors & corners!
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. Outer perimeter golden bushes (rows 0..1, cols 0..1) + corner bush pockets
  symRect(0, 0, 17, 0, 'B');
  symRect(25, 0, 37, 0, 'B');
  symRect(45, 0, 62, 0, 'B');
  symRect(0, 0, 0, 10, 'B');
  symRect(0, 17, 0, 27, 'B');
  symRect(0, 35, 0, 45, 'B');
  symRect(62, 1, 62, 10, 'B');
  symRect(62, 17, 62, 27, 'B');

  // 2. Top-left & Top-right corner boulder forts (rows 1..8, cols 1..8 & cols 54..61)
  symRect(1, 1, 3, 2, 'B');
  symRect(5, 2, 7, 2, 'W'); sym(5, 3, 'W'); sym(5, 4, 'W'); // Corner L-wall #1
  sym(2, 5, 'W'); sym(3, 5, 'W'); sym(3, 6, 'W');           // Corner L-wall #2
  sym(6, 6, 'C'); sym(7, 6, 'R'); sym(7, 7, 'C');
  sym(4, 7, 'B'); sym(5, 7, 'B'); sym(4, 8, 'B');
  // Top-right outer corner (54..61, 1..8)
  symRect(59, 1, 61, 2, 'B');
  symRect(55, 2, 57, 2, 'W'); sym(57, 3, 'W'); sym(57, 4, 'W');
  sym(59, 5, 'W'); sym(60, 5, 'W'); sym(59, 6, 'W');
  sym(55, 6, 'R'); sym(56, 6, 'C'); sym(55, 7, 'R');
  sym(57, 7, 'B'); sym(58, 7, 'B'); sym(58, 8, 'B');

  // 3. TOP OUTER BAND (rows 1..8, cols 9..53) — staggered walls blocking horizontal & vertical long-range sightlines!
  // Between col 9..19 (left of top-left spawn at (21, 3))
  symRect(10, 2, 13, 2, 'W'); sym(10, 3, 'W');               // Upper baffle
  symRect(11, 3, 13, 3, 'B');
  symRect(13, 6, 16, 6, 'W'); sym(16, 7, 'W');               // Lower offset baffle
  sym(14, 7, 'B'); sym(15, 7, 'B');
  sym(9, 5, 'W'); sym(9, 6, 'W'); sym(10, 5, 'R');           // Seam cover
  sym(17, 2, 'W'); sym(17, 3, 'W'); sym(18, 2, 'C');         // Shield right beside spawn (21,3)
  sym(18, 7, 'W'); sym(19, 7, 'W'); sym(19, 8, 'B');
  sym(15, 3, 'K');

  // Between top spawns (21, 3) and (41, 3): cols 24..38, rows 1..8
  symRect(25, 2, 27, 2, 'W'); sym(25, 3, 'W');               // Left spawn shield
  symRect(25, 6, 27, 7, 'W'); sym(24, 6, 'B'); sym(24, 7, 'B');
  symRect(29, 4, 33, 4, 'W');                                // Center cross-corridor sightline blocker!
  symRect(29, 3, 33, 3, 'B');
  sym(31, 1, 'W'); sym(31, 2, 'W');                          // Center pillar
  sym(30, 7, 'W'); sym(31, 7, 'W'); sym(32, 7, 'W');         // Lower center baffle
  sym(29, 7, 'C'); sym(33, 7, 'R');
  symRect(35, 2, 37, 2, 'W'); sym(37, 3, 'W');               // Right spawn shield
  symRect(35, 6, 37, 7, 'W'); sym(38, 6, 'B'); sym(38, 7, 'B');
  sym(28, 2, 'K'); sym(34, 2, 'K');
  sym(21, 7, 'W'); sym(22, 7, 'W');                          // Blocks straight north-south sniper lane from spawn (21,3)!
  sym(40, 7, 'W'); sym(41, 7, 'W');                          // Blocks straight north-south sniper lane from spawn (41,3)!

  // Between col 43..53 (right of top-right spawn at (41, 3))
  sym(44, 2, 'C'); sym(45, 2, 'W'); sym(45, 3, 'W');
  sym(43, 7, 'B'); sym(44, 7, 'W'); sym(45, 7, 'W');
  symRect(47, 5, 49, 5, 'W'); sym(47, 6, 'W');
  sym(48, 6, 'B'); sym(49, 6, 'B');
  symRect(50, 2, 52, 2, 'W'); sym(52, 3, 'W');
  sym(50, 3, 'B'); sym(51, 3, 'B');
  sym(52, 7, 'W'); sym(53, 7, 'W'); sym(52, 6, 'R');
  sym(47, 2, 'K');

  // 4. LEFT & RIGHT OUTER BANDS (cols 1..8 & cols 54..61, rows 9..31; mirrored into rows 31..53!)
  // Left band (cols 1..8, rows 9..30) — spawn at (3, 13) and (3, 31)
  sym(2, 9, 'W'); sym(3, 9, 'W');                            // Above spawn (3, 13)
  sym(6, 10, 'W'); sym(7, 10, 'W'); sym(7, 11, 'W');         // Blocks sightline into inner map from spawn (3, 13)
  sym(6, 11, 'B'); sym(6, 12, 'B');
  sym(7, 14, 'W'); sym(7, 15, 'W'); sym(6, 15, 'W');         // Offset inner baffle
  symRect(2, 17, 3, 18, 'W'); sym(2, 19, 'B'); sym(3, 19, 'B'); // Blocks vertical lane below spawn (3, 13)!
  sym(5, 19, 'R'); sym(6, 19, 'C');
  symRect(6, 21, 7, 22, 'W'); sym(5, 22, 'B');               // Mid-upper outer baffle
  sym(2, 22, 'K');
  symRect(2, 24, 2, 26, 'W'); sym(3, 24, 'W');               // Mid-lower outer L-wall
  sym(3, 25, 'B'); sym(3, 26, 'B');
  symRect(6, 26, 7, 28, 'W'); sym(5, 27, 'B');               // Shields spawn (3, 31) from inner map
  sym(7, 30, 'W'); sym(7, 31, 'W'); sym(7, 32, 'W');         // Direct sniper-blocker right in front of mid-left spawn (3, 31)!
  sym(6, 31, 'B');

  // Right band (cols 54..61, rows 9..30) — spawn at (59, 13) and (59, 31); mirrors into Left rows 32..53!
  sym(59, 9, 'W'); sym(60, 9, 'W');
  sym(55, 10, 'W'); sym(56, 10, 'W'); sym(55, 11, 'W');
  sym(56, 11, 'B'); sym(56, 12, 'B');
  sym(55, 14, 'W'); sym(55, 15, 'W'); sym(56, 15, 'W');
  symRect(59, 17, 60, 18, 'W'); sym(59, 19, 'B'); sym(60, 19, 'B');
  sym(56, 19, 'C'); sym(57, 19, 'R');
  symRect(55, 21, 56, 22, 'W'); sym(57, 22, 'B');
  sym(60, 22, 'K');
  symRect(60, 24, 60, 26, 'W'); sym(59, 24, 'W');
  sym(59, 25, 'B'); sym(59, 26, 'B');
  symRect(55, 26, 56, 28, 'W'); sym(57, 27, 'B');
  // Note: sym(7, 30..32) already mirrors cleanly to (55, 30..32)!

  // 5. Staggered sightline-breaking rock baffles across outer lanes & inner-outer seam (rows 1,4,5,8 & cols 1,4,8)!
  // Eliminates ALL long outer sniper corridors so enemies cannot spot each other from far away!
  const outerSightlineBreakers = [
    // Horizontal top/bottom corridor breakers (rows 1, 4, 5, 8 -> mirrored into 61, 58, 57, 54)
    [13, 1], [24, 1], [38, 1], [49, 1],
    [12, 4], [13, 4], [24, 4], [38, 4], [50, 4],
    [16, 5], [26, 5], [36, 5], [44, 5],
    [12, 8], [22, 8], [31, 8], [40, 8], [50, 8],
    // Vertical left/right corridor & seam breakers (cols 1, 4, 8 -> mirrored into 61, 58, 54)
    [1, 10], [1, 19], [1, 27], [1, 36], [1, 45],
    [61, 10], [61, 19], [61, 27], [61, 36], [61, 45],
    [4, 10], [4, 18], [4, 25], [4, 35], [4, 44], [4, 52],
    [58, 10], [58, 18], [58, 25], [58, 35], [58, 44], [58, 52],
    [8, 4], [8, 12], [8, 20], [8, 28], [8, 36], [8, 44], [8, 52],
  ];
  for (const [wc, wr] of outerSightlineBreakers) {
    if (grid[wr][wc] === '.') sym(wc, wr, 'W');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PART C: POWER BOXES (38 original inner + 14 outer ring = 52 candidates, all 0.7 spawn & 100% dry!)
  // ═══════════════════════════════════════════════════════════════════════════
  const innerSymBoxes = [
    [1, 1], [42, 1], [21, 2], [23, 2],
    [10, 8], [9, 9], [34, 7], [35, 9],
    [21, 10], [23, 10], [15, 15], [28, 15],
    [4, 19], [11, 20], [33, 20],
  ];
  for (const [bc, br] of innerSymBoxes) inSym(bc, br, 'P');
  for (const [bc, br] of [
    [21, 20], [23, 20],
    [21, 24], [23, 24],
    [20, 21], [20, 23],
    [24, 21], [24, 23],
  ]) inPut(bc, br, 'P');

  // 14 outer-ring Power Boxes (7 symmetric pairs tucked behind outer cover near the new far spawns!)
  const outerSymBoxes = [
    [6, 3],   // Outer top-left & bottom-right corner forts (2)
    [56, 3],  // Outer top-right & bottom-left corner forts (2)
    [14, 5],  // Outer upper-left & lower-right lanes (2)
    [30, 2],  // Outer top-center & bottom-center pillars (2)
    [48, 4],  // Outer upper-right & lower-left lanes (2)
    [4, 21],  // Outer mid-upper-left & mid-lower-right flanks (2)
    [58, 21], // Outer mid-upper-right & mid-lower-left flanks (2)
  ];
  for (const [bc, br] of outerSymBoxes) sym(bc, br, 'P');

  // ═══════════════════════════════════════════════════════════════════════════
  // PART D: 10 FAR-SPACED PERIMETER SPAWNS (white circles in the new outer ring!)
  // ═══════════════════════════════════════════════════════════════════════════
  const exactSpawns = [
    [21, 3], [41, 3],   // Top pair (52 m apart!)
    [3, 13], [59, 13],  // Upper flanks
    [3, 31], [59, 31],  // Mid flanks
    [3, 49], [59, 49],  // Lower flanks
    [21, 59], [41, 59], // Bottom pair
  ];
  for (const [sc, sr] of exactSpawns) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = sr + dr, cc = sc + dc;
        if (rr >= 1 && rr < N - 1 && cc >= 1 && cc < N - 1) {
          if (grid[rr][cc] !== 'B') grid[rr][cc] = '.';
        }
      }
    }
    put(sc, sr, 'S');
  }

  return grid.map((row) => row.join(''));
}

export const SD_GRID = buildNormalizedGrid();

// 63x63 Expanded Showdown Map 2 — «Тысяча озёр» (Thousand Lakes, Spooky Mortuary Theme!):
// - Preserves the faithful 45x45 Thousand Lakes core in the center (cols 9..53, rows 9..53):
//   central twin crescent emerald lakes enclosing the 8-box island & stone walls, 4 quadrant cross-shaped emerald lakes
//   rimmed by lush cyan bushes & 2 boxes each, 4 inner diagonal 2x2 square ponds, twin left/right C-flank ponds,
//   top/bottom central crypt vaults, edge diamond/semicircle stone+bush bastions, and crimson tree stumps!
// - Adds a +40% linear (+9 tiles per side) outer Mortuary expansion ring with FEWER lakes (only 4 small corner ponds)
//   and dense staggered stone walls, tomb crates, cyan bushes, & crimson stumps breaking up all long-range sightlines!
function buildThousandLakesGrid() {
  const N = SD_SIZE; // 63
  const PAD = SD_OUTER_PAD; // 9
  const IN = SD_INNER_SIZE; // 45
  const grid = Array.from({ length: N }, () => Array(N).fill('.'));
  const put = (c, r, ch) => {
    if (r >= 0 && r < N && c >= 0 && c < N) grid[r][c] = ch;
  };
  const sym = (c, r, ch) => {
    put(c, r, ch);
    put(N - 1 - c, N - 1 - r, ch);
  };
  const symRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) sym(c, r, ch);
    }
  };
  const inPut = (c, r, ch) => put(c + PAD, r + PAD, ch);
  const inRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) inPut(c, r, ch);
    }
  };
  const inSym = (c, r, ch) => {
    inPut(c, r, ch);
    inPut(IN - 1 - c, IN - 1 - r, ch);
  };
  const inSymRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) inSym(c, r, ch);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PART A: FAITHFUL 45x45 THOUSAND LAKES CORE IN CENTER (cols 9..53, rows 9..53)
  // ═══════════════════════════════════════════════════════════════════════════

  // 1. Core perimeter cyan bush trim & 4 iconic cardinal stone+bush bastions (N, S, W, E)
  inSymRect(0, 0, 17, 0, 'B');
  inSymRect(27, 0, 44, 0, 'B');
  inSymRect(0, 0, 0, 17, 'B');
  inSymRect(0, 27, 0, 44, 'B');
  inSymRect(44, 1, 44, 17, 'B');
  inSymRect(44, 27, 44, 44, 'B');

  // Top & Bottom diamond stone+bush bastions (cols 18..26, rows 0..4 and mirrored bottom)
  inSymRect(20, 0, 24, 2, 'W');
  inSymRect(21, 3, 23, 3, 'W');
  inSymRect(19, 0, 19, 2, 'B'); inSymRect(25, 0, 25, 2, 'B');
  inSymRect(20, 3, 20, 3, 'B'); inSymRect(24, 3, 24, 3, 'B');
  inSymRect(21, 4, 23, 4, 'B');
  inSym(15, 1, 'B'); inSym(16, 1, 'B'); inSym(17, 1, 'B');
  inSym(27, 1, 'B'); inSym(28, 1, 'B'); inSym(29, 1, 'B');
  inSym(17, 4, 'W'); inSym(18, 4, 'W'); inSym(26, 4, 'W'); inSym(27, 4, 'W');

  // Left & Right semi-circular stone+bush bastions (cols 0..3, rows 19..25 and mirrored right)
  inSymRect(0, 20, 2, 24, 'W');
  inSymRect(3, 21, 3, 23, 'W');
  inSymRect(0, 19, 2, 19, 'B'); inSymRect(0, 25, 2, 25, 'B');
  inSym(3, 20, 'B'); inSym(3, 24, 'B');
  inSymRect(4, 21, 4, 23, 'B');
  inSym(1, 16, 'B'); inSym(1, 17, 'B'); inSym(1, 18, 'B');
  inSym(1, 26, 'B'); inSym(1, 27, 'B'); inSym(1, 28, 'B');
  // Mid-edge bush bulges flanking left & right
  inSymRect(0, 11, 2, 14, 'B');
  inSymRect(0, 30, 2, 33, 'B');
  inSym(3, 12, 'B'); inSym(3, 13, 'B');

  // 2. Iconic Top-Left emerald corner lake + 3 other corner vaults
  inRect(0, 0, 2, 2, 'B');
  inRect(4, 0, 6, 1, 'A'); inPut(5, 2, 'A');
  inRect(0, 4, 2, 5, 'A'); inPut(1, 6, 'B'); inPut(2, 6, 'B');
  inRect(5, 5, 6, 6, 'A'); inPut(5, 7, 'R');
  // Top-Right corner vault
  inRect(42, 0, 44, 2, 'W'); inPut(42, 2, 'B'); inPut(43, 3, 'B');
  inRect(38, 3, 39, 3, 'W'); inPut(37, 4, 'R');
  inRect(41, 5, 41, 7, 'W'); inPut(40, 7, 'R');
  // Bottom-Left corner vault
  inRect(0, 42, 2, 44, 'W'); inPut(2, 42, 'B'); inPut(1, 41, 'B');
  inRect(4, 41, 6, 44, 'W'); inPut(7, 43, 'W'); inPut(7, 44, 'W');
  // Bottom-Right corner vault
  inRect(42, 42, 44, 44, 'W'); inPut(42, 42, 'B');
  inRect(38, 42, 40, 44, 'W'); inPut(37, 44, 'W');
  inRect(39, 38, 41, 39, 'W'); inPut(41, 40, 'W');

  // 3. CENTRAL RING EMERALD LAKES + 8-BOX ISLAND (cols 16..28, rows 17..27)
  // Left emerald crescent lake
  inRect(16, 19, 18, 25, 'A');
  inRect(17, 18, 21, 18, 'A'); inRect(18, 17, 20, 17, 'A'); inRect(19, 19, 20, 19, 'A');
  inRect(17, 26, 21, 26, 'A'); inRect(18, 27, 20, 27, 'A'); inRect(19, 25, 20, 25, 'A');
  // Right emerald crescent lake
  inRect(26, 19, 28, 25, 'A');
  inRect(23, 18, 27, 18, 'A'); inRect(24, 17, 26, 17, 'A'); inRect(24, 19, 25, 19, 'A');
  inRect(23, 26, 27, 26, 'A'); inRect(24, 27, 26, 27, 'A'); inRect(24, 25, 25, 25, 'A');
  // Keep North & South central bridges strictly dry at col 22!
  inPut(22, 17, '.'); inPut(22, 18, '.'); inPut(22, 19, '.');
  inPut(22, 25, '.'); inPut(22, 26, '.'); inPut(22, 27, '.');
  // Iconic crimson stumps tucking the rounded outer corners of the central lakes
  inPut(16, 18, 'R'); inPut(16, 26, 'R'); inPut(18, 16, 'R'); inPut(18, 28, 'R');
  inPut(28, 18, 'R'); inPut(28, 26, 'R'); inPut(26, 16, 'R'); inPut(26, 28, 'R');
  // Central island twin vertical lavender stone walls flanking the 8-box cluster
  inRect(19, 20, 19, 24, 'W');
  inRect(25, 20, 25, 24, 'W');
  // Horizontal 5-tile stone+bush shields directly North & South of central ring
  inRect(20, 14, 24, 14, 'W'); inRect(20, 15, 24, 15, 'B');
  inRect(20, 29, 24, 29, 'B'); inRect(20, 30, 24, 30, 'W');

  // 4. 4 QUADRANT CROSS-SHAPED EMERALD LAKES (NW, NE, SW, SE) + LUSH CYAN BUSHES + STUMPS
  const drawCrossLake = (cx, cy, bushStyle) => {
    inRect(cx - 1, cy - 1, cx + 1, cy + 1, 'A');
    inPut(cx, cy - 2, 'A'); inPut(cx, cy + 2, 'A');
    inPut(cx - 2, cy, 'A'); inPut(cx + 2, cy, 'A');
    inPut(cx - 1, cy - 2, 'W'); inPut(cx + 1, cy - 2, 'W');
    inPut(cx - 1, cy + 2, 'W'); inPut(cx + 1, cy + 2, 'W');
    inPut(cx - 2, cy - 1, 'R'); inPut(cx + 2, cy + 1, 'R');
    if (bushStyle === 'NE') {
      inRect(cx - 3, cy - 1, cx - 2, cy + 2, 'B');
      inRect(cx - 2, cy + 2, cx + 2, cy + 3, 'B');
      inPut(cx + 2, cy - 1, 'R');
    } else if (bushStyle === 'SW') {
      inRect(cx - 2, cy - 3, cx + 2, cy - 2, 'B');
      inRect(cx + 2, cy - 2, cx + 3, cy + 1, 'B');
      inPut(cx - 2, cy + 1, 'R');
    } else if (bushStyle === 'NW') {
      inPut(cx - 2, cy + 1, 'R');
      inPut(cx + 2, cy - 1, 'B'); inPut(cx + 2, cy - 2, 'B');
    } else if (bushStyle === 'SE') {
      inPut(cx + 2, cy - 1, 'R');
      inPut(cx - 2, cy + 1, 'B'); inPut(cx - 2, cy + 2, 'B');
    }
  };
  drawCrossLake(10, 11, 'NW');
  drawCrossLake(34, 11, 'NE');
  drawCrossLake(10, 33, 'SW');
  drawCrossLake(34, 33, 'SE');

  // 5. 4 INNER DIAGONAL 2x2 SQUARE EMERALD PONDS + WALL/BUSH SHELVES
  inRect(12, 18, 13, 19, 'A'); inRect(12, 20, 14, 20, 'W'); inRect(12, 21, 14, 21, 'B'); inPut(14, 18, 'R');
  inRect(31, 18, 32, 19, 'A'); inRect(30, 20, 32, 20, 'B'); inPut(30, 18, 'R'); inPut(32, 20, 'R');
  inRect(12, 25, 13, 26, 'A'); inRect(12, 24, 14, 24, 'B'); inPut(12, 24, 'R'); inPut(14, 26, 'R');
  inRect(31, 25, 32, 26, 'A'); inRect(30, 24, 32, 24, 'W'); inRect(30, 23, 32, 23, 'B'); inPut(30, 26, 'R');

  // 6. LEFT & RIGHT TWIN C-SHAPED MID-FLANK PONDS
  inRect(7, 20, 9, 20, 'A'); inPut(9, 21, 'A');
  inRect(7, 24, 9, 24, 'A'); inPut(9, 23, 'A');
  inPut(5, 22, 'R');
  inRect(35, 20, 37, 20, 'A'); inPut(35, 21, 'A');
  inRect(35, 24, 37, 24, 'A'); inPut(35, 23, 'A');
  inPut(39, 22, 'R');

  // 7. TOP & BOTTOM CENTRAL CRYPTS + FLANKING L-POCKETS + DIAGONAL BUSH TRIANGLES
  inRect(19, 8, 19, 11, 'W'); inRect(25, 8, 25, 11, 'W');
  inPut(19, 7, 'B'); inPut(20, 7, 'B'); inPut(24, 7, 'B'); inPut(25, 7, 'B');
  inPut(19, 12, 'B'); inPut(20, 12, 'B'); inPut(24, 12, 'B'); inPut(25, 12, 'B');
  inRect(19, 32, 25, 37, 'B');
  inRect(21, 33, 23, 35, '.');
  inPut(19, 32, 'W'); inPut(20, 32, 'W'); inPut(24, 32, 'W'); inPut(25, 32, 'W');
  inRect(19, 36, 20, 37, 'W'); inRect(24, 36, 25, 37, 'W');
  inPut(20, 38, 'R'); inPut(24, 38, 'R');

  // 4 Flanking stone+bush L-pockets around top & bottom crypts
  inRect(14, 5, 17, 5, 'B'); inRect(17, 5, 17, 8, 'W'); inRect(15, 6, 16, 6, 'W'); inPut(15, 8, 'K');
  inRect(27, 5, 30, 5, 'B'); inRect(27, 5, 27, 8, 'W'); inRect(28, 6, 29, 6, 'W'); inPut(29, 8, 'K');
  inRect(14, 39, 17, 39, 'B'); inRect(17, 36, 17, 39, 'W'); inRect(15, 38, 16, 38, 'W');
  inRect(27, 39, 30, 39, 'B'); inRect(27, 36, 27, 39, 'W'); inRect(28, 38, 29, 38, 'W');

  // 2 Iconic diagonal cyan-bush wedges (NW of center & SE of center)
  inRect(14, 13, 17, 15, 'B'); inPut(14, 13, '.'); inPut(15, 13, 'R');
  inRect(27, 29, 30, 31, 'B'); inPut(30, 31, '.'); inPut(29, 31, 'R');

  // Side corridor cover ledges & scattered stumps/candles matching reference
  inRect(4, 14, 7, 14, 'W'); inRect(3, 16, 6, 16, 'W');
  inRect(38, 14, 40, 14, 'W'); inRect(39, 16, 41, 16, 'W'); inPut(39, 17, 'K');
  inRect(3, 28, 6, 28, 'W'); inRect(4, 30, 7, 30, 'W'); inPut(6, 31, 'K');
  inRect(39, 28, 41, 28, 'W'); inRect(37, 30, 40, 30, 'W');
  inRect(4, 35, 6, 36, 'B'); inRect(38, 35, 40, 36, 'B'); inPut(38, 37, 'K');
  inRect(38, 9, 40, 10, 'B');
  for (const [sc, sr] of [
    [10, 6], [13, 3], [31, 3], [34, 6], [28, 13], [31, 14], [10, 17], [34, 17],
    [10, 27], [34, 27], [16, 30], [18, 31], [11, 38], [33, 38], [22, 6], [22, 39],
  ]) {
    if (grid[sr + PAD][sc + PAD] === '.') inPut(sc, sr, 'R');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PART B: +40% LINEAR (9-TILE) OUTER MORTUARY EXPANSION RING
  // Fewer lakes (only 4 tiny 2x2 corner ponds!) + dense staggered stones/walls/stumps
  // specifically placed to eliminate long-range open sightlines!
  // ═══════════════════════════════════════════════════════════════════════════
  symRect(0, 0, 16, 0, 'B');
  symRect(25, 0, 37, 0, 'B');
  symRect(46, 0, 62, 0, 'B');
  symRect(0, 0, 0, 10, 'B');
  symRect(0, 17, 0, 27, 'B');
  symRect(0, 35, 0, 45, 'B');
  symRect(62, 1, 62, 10, 'B');
  symRect(62, 17, 62, 27, 'B');

  // 4 small 2x2 decorative emerald reflection ponds tucked cleanly in the 4 outer corners
  symRect(5, 5, 6, 6, 'A');
  symRect(56, 5, 57, 6, 'A');

  // Outer corner gothic crypt forts (cols 1..8 & 54..61, rows 1..8)
  symRect(1, 1, 3, 2, 'B');
  symRect(5, 2, 7, 2, 'W'); sym(5, 3, 'W'); sym(7, 3, 'R');
  sym(2, 5, 'W'); sym(2, 6, 'W'); sym(3, 6, 'C');
  sym(3, 8, 'B'); sym(4, 8, 'B'); sym(7, 7, 'R');
  symRect(59, 1, 61, 2, 'B');
  symRect(55, 2, 57, 2, 'W'); sym(57, 3, 'W'); sym(55, 3, 'R');
  sym(60, 5, 'W'); sym(60, 6, 'W'); sym(59, 6, 'C');
  sym(58, 8, 'B'); sym(59, 8, 'B'); sym(55, 7, 'R');

  // TOP & BOTTOM OUTER BANDS (rows 1..8 & mirrored 54..61) — staggered crypt walls, tomb crates & crimson stumps!
  symRect(10, 2, 12, 2, 'W'); sym(10, 3, 'W'); symRect(11, 3, 13, 3, 'B');
  sym(9, 5, 'W'); sym(9, 6, 'C'); sym(10, 6, 'R');
  symRect(13, 6, 15, 6, 'W'); sym(15, 7, 'W'); sym(13, 7, 'B'); sym(14, 7, 'B');
  sym(17, 2, 'W'); sym(17, 3, 'C'); sym(18, 2, 'R');
  sym(17, 7, 'W'); sym(18, 7, 'W'); sym(18, 8, 'B');
  sym(14, 3, 'K');

  symRect(25, 2, 27, 2, 'W'); sym(25, 3, 'W'); sym(24, 6, 'B'); symRect(25, 6, 27, 7, 'W');
  symRect(29, 4, 33, 4, 'W'); symRect(29, 3, 33, 3, 'B');
  sym(31, 1, 'W'); sym(31, 2, 'C');
  sym(29, 7, 'C'); sym(30, 7, 'W'); sym(31, 7, 'W'); sym(32, 7, 'W'); sym(33, 7, 'R');
  symRect(35, 2, 37, 2, 'W'); sym(37, 3, 'W'); sym(38, 6, 'B'); symRect(35, 6, 37, 7, 'W');
  sym(28, 2, 'R'); sym(34, 2, 'R');
  sym(21, 7, 'W'); sym(22, 7, 'W');
  sym(40, 7, 'W'); sym(41, 7, 'W');

  sym(44, 2, 'R'); sym(45, 2, 'W'); sym(45, 3, 'C');
  sym(44, 7, 'W'); sym(45, 7, 'W'); sym(43, 7, 'B');
  symRect(47, 5, 49, 5, 'W'); sym(47, 6, 'W'); sym(48, 6, 'B'); sym(49, 6, 'B');
  symRect(50, 2, 52, 2, 'W'); sym(52, 3, 'W'); sym(50, 3, 'B'); sym(51, 3, 'B');
  sym(52, 7, 'W'); sym(53, 7, 'C'); sym(51, 7, 'R');
  sym(48, 2, 'K');

  // LEFT & RIGHT OUTER BANDS (cols 1..8 & 54..61, rows 9..31; mirrored into 31..53!)
  sym(2, 9, 'W'); sym(3, 9, 'C');
  sym(6, 10, 'W'); sym(7, 10, 'W'); sym(7, 11, 'W'); sym(6, 11, 'B'); sym(6, 12, 'B');
  sym(7, 14, 'W'); sym(7, 15, 'W'); sym(6, 15, 'R');
  symRect(2, 17, 3, 18, 'W'); sym(2, 19, 'B'); sym(3, 19, 'B');
  sym(5, 19, 'R'); sym(6, 19, 'C');
  symRect(6, 21, 7, 22, 'W'); sym(5, 22, 'B'); sym(2, 22, 'K');
  symRect(2, 24, 2, 26, 'W'); sym(3, 24, 'W'); sym(3, 25, 'B'); sym(3, 26, 'B');
  symRect(6, 26, 7, 28, 'W'); sym(5, 27, 'B');
  sym(7, 30, 'W'); sym(7, 31, 'W'); sym(7, 32, 'W'); sym(6, 31, 'B');

  sym(59, 9, 'C'); sym(60, 9, 'W');
  sym(55, 10, 'W'); sym(56, 10, 'W'); sym(55, 11, 'W'); sym(56, 11, 'B'); sym(56, 12, 'B');
  sym(55, 14, 'W'); sym(55, 15, 'W'); sym(56, 15, 'R');
  symRect(59, 17, 60, 18, 'W'); sym(59, 19, 'B'); sym(60, 19, 'B');
  sym(56, 19, 'C'); sym(57, 19, 'R');
  symRect(55, 21, 56, 22, 'W'); sym(57, 22, 'B'); sym(60, 22, 'K');
  symRect(60, 24, 60, 26, 'W'); sym(59, 24, 'W'); sym(59, 25, 'B'); sym(59, 26, 'B');
  symRect(55, 26, 56, 28, 'W'); sym(57, 27, 'B');

  // Extra staggered sightline-breaking stones & crimson stumps across EVERY outer corridor & seam!
  const outerSightlineBreakers = [
    [7, 1, 'R'], [13, 1, 'W'], [24, 1, 'W'], [38, 1, 'W'], [49, 1, 'W'], [55, 1, 'R'],
    [12, 4, 'W'], [13, 4, 'R'], [24, 4, 'W'], [38, 4, 'W'], [50, 4, 'W'], [51, 4, 'R'],
    [16, 5, 'C'], [26, 5, 'R'], [36, 5, 'R'], [44, 5, 'C'],
    [12, 8, 'W'], [22, 8, 'R'], [31, 8, 'W'], [40, 8, 'R'], [50, 8, 'W'],
    [1, 10, 'W'], [1, 19, 'W'], [1, 27, 'W'], [1, 36, 'W'], [1, 45, 'W'],
    [61, 10, 'W'], [61, 19, 'W'], [61, 27, 'W'], [61, 36, 'W'], [61, 45, 'W'],
    [3, 28, 'R'], [59, 28, 'R'],
    [4, 10, 'R'], [4, 18, 'W'], [4, 25, 'C'], [4, 35, 'W'], [4, 44, 'R'], [4, 52, 'W'],
    [58, 10, 'R'], [58, 18, 'W'], [58, 25, 'C'], [58, 35, 'W'], [58, 44, 'R'], [58, 52, 'W'],
    [5, 13, 'W'], [5, 25, 'W'], [5, 31, 'R'], [5, 37, 'C'], [5, 49, 'W'],
    [57, 13, 'W'], [57, 25, 'W'], [57, 31, 'R'], [57, 37, 'C'], [57, 49, 'W'],
    [8, 4, 'W'], [8, 12, 'R'], [8, 20, 'W'], [8, 28, 'C'], [8, 36, 'W'], [8, 44, 'R'], [8, 52, 'W'],
  ];
  for (const [wc, wr, ch] of outerSightlineBreakers) {
    if (grid[wr][wc] === '.') sym(wc, wr, ch);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PART C: POWER BOXES (40 faithful inner Thousand Lakes + 14 outer ring = 54 dry candidates!)
  // ═══════════════════════════════════════════════════════════════════════════
  for (const [bc, br] of [
    [21, 20], [23, 20],
    [21, 21], [23, 21],
    [21, 22], [23, 22],
    [21, 23], [23, 23],
  ]) inPut(bc, br, 'P');

  for (const [bc, br] of [
    [2, 1], [1, 2], [42, 1], [43, 2],
    [1, 42], [2, 43], [42, 43], [43, 42],
    [12, 12], [11, 13],
    [32, 12], [33, 13],
    [12, 32], [11, 31],
    [32, 32], [33, 31],
    [21, 9], [23, 10],
    [21, 34], [23, 35],
    [16, 7], [28, 7],
    [16, 37], [28, 37],
    [7, 21], [7, 23],
    [37, 21], [37, 23],
    [6, 15], [38, 15],
    [6, 29], [38, 29],
  ]) inPut(bc, br, 'P');

  for (const [bc, br] of [
    [6, 3], [56, 3], [14, 5], [30, 2], [48, 4], [4, 21], [58, 21],
  ]) sym(bc, br, 'P');

  // ═══════════════════════════════════════════════════════════════════════════
  // PART D: 10 FAR-SPACED PERIMETER SPAWNS (guaranteed dry 3x3 clearings!)
  // ═══════════════════════════════════════════════════════════════════════════
  const exactSpawns = [
    [21, 3], [41, 3],
    [3, 13], [59, 13],
    [3, 31], [59, 31],
    [3, 49], [59, 49],
    [21, 59], [41, 59],
  ];
  for (const [sc, sr] of exactSpawns) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = sr + dr, cc = sc + dc;
        if (rr >= 1 && rr < N - 1 && cc >= 1 && cc < N - 1) {
          if (grid[rr][cc] !== 'B') grid[rr][cc] = '.';
        }
      }
    }
    put(sc, sr, 'S');
  }

  return grid.map((row) => row.join(''));
}

export const SD_MAP2_GRID = buildThousandLakesGrid();

// 63x63 Showdown Map 3 — «Роковое кольцо» (Feast Ring, Arcade Indigo + Magenta + Emerald Theme!):
// Based on the uploaded reference:
// - Iconic central circular green bush ring with 8 Power Cube Boxes in the middle & 8 perimeter magenta wall pairs
// - Left chunky 3x3 magenta blocks + upper-left turquoise pond; twin upper horizontal brackets + crystals;
//   right L-covers + lower-right turquoise pond; lower X-arena + 4 bottom L-covers + scattered pink cones
// - Top lake REMOVED and huge outer-edge bush carpets REMOVED per user request
// - Expanded to full 63x63 with dense staggered cover blocks and modest 2-4 tile bush pockets along all 4 sides
//   so there are ZERO long open sniper corridors!
function buildFeastRingGrid() {
  const N = SD_SIZE; // 63
  const PAD = SD_OUTER_PAD; // 9
  const grid = Array.from({ length: N }, () => Array(N).fill('.'));
  const put = (c, r, ch) => {
    if (r >= 0 && r < N && c >= 0 && c < N) grid[r][c] = ch;
  };
  const rect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) put(c, r, ch);
    }
  };
  const inPut = (c, r, ch) => put(c + PAD, r + PAD, ch);
  const inRect = (c0, r0, c1, r1, ch) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) inPut(c, r, ch);
    }
  };

  // PART A: CENTRAL CIRCULAR BUSH RING + 8 INNER POWER BOXES (exact reference!)
  for (let r = 14; r <= 30; r++) {
    for (let c = 14; c <= 30; c++) {
      const d = Math.hypot(c - 22, r - 22);
      if (d <= 6.85) inPut(c, r, 'B');
    }
  }
  inRect(20, 20, 24, 24, '.');
  for (const [wc, wr] of [[20, 20], [24, 20], [20, 24], [24, 24]]) inPut(wc, wr, 'W');
  for (const [pc, pr] of [
    [21, 20], [23, 20], [21, 24], [23, 24],
    [20, 21], [20, 23], [24, 21], [24, 23],
  ]) inPut(pc, pr, 'P');

  // 8 outer magenta wall studs ringing the central bush circle (N, S, W, E, NW, NE, SW, SE)
  for (const [wc, wr] of [
    [21, 15], [22, 15], [23, 15], [22, 14],
    [21, 29], [22, 29], [23, 29], [22, 30],
    [15, 21], [15, 22], [15, 23], [14, 22],
    [29, 21], [29, 22], [29, 23], [30, 22],
    [17, 17], [18, 17], [17, 18],
    [26, 17], [27, 17], [27, 18],
    [17, 26], [17, 27], [18, 27],
    [27, 26], [26, 27], [27, 27],
  ]) inPut(wc, wr, 'W');

  // PART B: INNER 45x45 SECTORS (faithful to reference, NO top lake & NO edge giant bushes!)
  // 1. Upper sector: twin horizontal magenta brackets + purple crystals + stepped wall + small bushes
  inRect(15, 5, 19, 6, 'W'); inRect(17, 7, 19, 7, 'W');
  inRect(26, 5, 31, 6, 'W'); inRect(26, 7, 28, 7, 'W');
  for (const [kc, kr] of [[15, 9], [16, 9], [16, 10], [20, 9], [21, 9], [21, 10], [22, 10]]) inPut(kc, kr, 'K');
  inRect(23, 7, 24, 9, 'B'); inPut(24, 7, 'P'); inPut(24, 9, 'P');
  inRect(31, 8, 32, 11, 'W'); inRect(30, 11, 31, 13, 'W');
  inRect(27, 9, 29, 11, 'B');
  inRect(36, 7, 40, 8, 'B'); inRect(40, 7, 41, 10, 'W');
  inPut(36, 10, 'P'); inPut(37, 11, 'P');
  inRect(10, 6, 13, 7, 'B'); inRect(10, 8, 11, 9, 'B');
  inPut(13, 9, 'P'); inPut(14, 10, 'P');
  inRect(5, 9, 7, 10, 'B');

  // Replace former top lake area (r=0..4) with staggered anti-sniper magenta blocks & compact bushes!
  inRect(5, 1, 7, 2, 'W'); inRect(8, 2, 9, 3, 'B');
  inRect(12, 1, 14, 2, 'W'); inRect(15, 1, 16, 2, 'B');
  inRect(20, 1, 23, 2, 'W'); inRect(24, 2, 25, 3, 'B');
  inRect(28, 1, 30, 2, 'W'); inRect(32, 2, 34, 3, 'W');
  inRect(37, 1, 39, 2, 'W'); inRect(35, 1, 36, 2, 'B');

  // 2. Left sector: small upper-left turquoise pond + chunky 3x3 magenta blocks + small bushes
  inRect(8, 12, 12, 13, 'A');
  for (const [kc, kr] of [[7, 12], [13, 12], [10, 11]]) inPut(kc, kr, 'K');
  inRect(3, 17, 5, 19, 'W');
  inRect(5, 22, 7, 24, 'W');
  inRect(9, 22, 11, 24, 'W');
  inRect(7, 26, 9, 28, 'W');
  inRect(1, 23, 3, 25, 'W');
  inRect(6, 15, 7, 16, 'B');
  inRect(11, 17, 12, 18, 'W'); inRect(11, 19, 12, 19, 'B');
  inRect(14, 14, 15, 15, 'W'); inRect(14, 13, 15, 13, 'B');
  inRect(11, 26, 13, 27, 'B'); inPut(13, 26, 'W');
  inPut(7, 17, 'P'); inPut(7, 19, 'P');

  // 3. Right sector: L-shaped wall/bush cover + 2x2 magenta blocks + lower-right turquoise pond
  inRect(32, 15, 33, 18, 'W'); inRect(34, 15, 38, 16, 'B');
  inRect(37, 18, 38, 19, 'W'); inRect(35, 20, 36, 21, 'W');
  inRect(34, 23, 35, 24, 'W');
  inRect(32, 27, 36, 28, 'A');
  for (const [kc, kr] of [[33, 26], [34, 26], [35, 26], [34, 29]]) inPut(kc, kr, 'K');
  inRect(28, 25, 30, 26, 'B'); inPut(29, 25, 'W');
  inRect(27, 14, 29, 15, 'W'); inRect(27, 16, 28, 16, 'B');
  inPut(39, 23, 'P'); inPut(39, 25, 'P');
  inRect(38, 24, 40, 24, 'B');

  // 4. Lower sector: iconic X-shaped magenta arena + vertical wall bar + 4 bottom L-covers + pink cones (R)
  inRect(22, 33, 24, 34, 'W'); inRect(26, 33, 28, 34, 'W');
  inRect(22, 37, 24, 38, 'W'); inRect(26, 37, 28, 38, 'W');
  inPut(24, 35, 'K'); inPut(25, 35, 'K'); inPut(26, 35, 'K');
  inPut(24, 36, 'K'); inPut(25, 36, 'K'); inPut(26, 36, 'K');
  inRect(30, 33, 30, 38, 'W');
  inRect(17, 33, 19, 34, 'B'); inRect(18, 36, 20, 37, 'B');
  inPut(17, 38, 'P'); inPut(19, 38, 'P');
  inRect(32, 33, 34, 34, 'B'); inPut(33, 35, 'P'); inPut(34, 36, 'P');
  for (const lc of [17, 22, 27, 32]) {
    inRect(lc, 40, lc + 2, 40, 'W');
    inRect(lc + 2, 41, lc + 2, 42, 'W');
  }
  inRect(13, 41, 14, 42, 'W');
  for (const [rc, rr] of [
    [6, 31], [10, 31], [13, 30], [7, 35], [11, 34], [14, 34], [9, 38], [13, 37], [6, 39],
    [35, 31], [38, 32], [36, 36], [39, 36], [37, 40],
  ]) inPut(rc, rr, 'R');
  inPut(8, 32, 'P'); inPut(9, 33, 'P');
  inRect(20, 31, 21, 32, 'B'); inPut(20, 31, 'W');
  inRect(27, 30, 28, 31, 'W'); inRect(27, 32, 29, 32, 'B');

  // PART C: OUTER 9-TILE EXPANSION RING (63x63) — DENSE ANTI-SNIPER BLOCKS & MODEST BUSHES!
  const topBlocks = [
    [3, 2, 5, 3], [10, 4, 12, 5], [16, 2, 18, 3], [23, 5, 25, 6],
    [29, 2, 32, 3], [36, 5, 38, 6], [42, 2, 44, 3], [49, 4, 51, 5], [56, 2, 58, 3],
  ];
  for (const [c0, r0, c1, r1] of topBlocks) rect(c0, r0, c1, r1, 'W');
  for (const [bc, br] of [[7, 2], [14, 5], [20, 2], [34, 2], [46, 5], [53, 2]]) rect(bc, br, bc + 1, br + 1, 'B');
  for (const [cc, cr] of [[8, 6], [27, 4], [40, 6], [52, 6]]) put(cc, cr, 'C');
  for (const [pc, pr] of [[6, 5], [21, 5], [41, 5], [55, 5]]) put(pc, pr, 'P');

  const botBlocks = [
    [4, 56, 6, 58], [11, 59, 13, 60], [17, 55, 19, 57], [24, 58, 26, 60],
    [30, 55, 33, 56], [37, 58, 39, 60], [43, 55, 45, 57], [50, 58, 52, 60], [56, 56, 58, 58],
  ];
  for (const [c0, r0, c1, r1] of botBlocks) rect(c0, r0, c1, r1, 'W');
  for (const [bc, br] of [[8, 56], [15, 59], [28, 58], [41, 58], [47, 55], [54, 59]]) rect(bc, br, bc + 1, br + 1, 'B');
  for (const [rc, rr] of [[10, 55], [21, 59], [35, 55], [48, 59], [59, 55]]) put(rc, rr, 'R');
  for (const [pc, pr] of [[7, 59], [22, 56], [40, 56], [55, 59]]) put(pc, pr, 'P');

  const leftBlocks = [
    [2, 10, 4, 12], [6, 15, 7, 17], [2, 20, 4, 22], [5, 25, 7, 27],
    [2, 30, 4, 32], [6, 35, 7, 37], [2, 40, 4, 42], [5, 45, 7, 47], [2, 50, 4, 52],
  ];
  for (const [c0, r0, c1, r1] of leftBlocks) rect(c0, r0, c1, r1, 'W');
  for (const [bc, br] of [[5, 11], [2, 16], [5, 21], [2, 26], [5, 31], [2, 36], [5, 41], [2, 46], [5, 51]]) rect(bc, br, bc + 1, br + 1, 'B');
  for (const [pc, pr] of [[3, 14], [3, 28], [3, 44]]) put(pc, pr, 'P');

  const rightBlocks = [
    [58, 10, 60, 12], [55, 15, 56, 17], [58, 20, 60, 22], [55, 25, 57, 27],
    [58, 30, 60, 32], [55, 35, 56, 37], [58, 40, 60, 42], [55, 45, 57, 47], [58, 50, 60, 52],
  ];
  for (const [c0, r0, c1, r1] of rightBlocks) rect(c0, r0, c1, r1, 'W');
  for (const [bc, br] of [[55, 11], [59, 16], [55, 21], [59, 26], [55, 31], [59, 36], [55, 41], [59, 46], [55, 51]]) rect(bc, br, bc + 1, br + 1, 'B');
  for (const [pc, pr] of [[59, 14], [59, 28], [59, 44]]) put(pc, pr, 'P');

  for (const [c0, r0, c1, r1] of [
    [9, 9, 10, 10], [52, 9, 53, 10], [9, 52, 10, 53], [52, 52, 53, 53],
    [12, 19, 13, 20], [50, 19, 51, 20], [12, 42, 13, 43], [50, 42, 51, 43],
    // Fill Gap 1 (right flank vertical corridor c=49..54, r=17..43)
    [50, 22, 52, 23], [52, 28, 53, 30], [49, 34, 51, 35], [52, 39, 53, 41],
    // Fill Gap 2 (lower-left open sector c=10..21, r=41..51)
    [11, 44, 13, 45], [15, 48, 16, 49], [19, 47, 21, 48], [11, 48, 12, 49],
    // Fill Gap 3 (upper-left open sector c=8..16, r=11..21)
    [10, 13, 12, 14], [13, 17, 14, 18], [9, 18, 10, 20],
  ]) rect(c0, r0, c1, r1, 'W');

  // Compact 2x2 bush pockets in the 3 filled gaps (modest, not overgrown)
  for (const [bc, br] of [
    [50, 25], [50, 37],
    [13, 46],
    [11, 16],
  ]) rect(bc, br, bc + 1, br + 1, 'B');

  // +30% extra Power Box spots (35 -> 47 total) distributed across outer & newly filled sectors!
  for (const [pc, pr] of [
    [11, 12], [14, 20], [51, 29], [50, 41],
    [14, 42], [18, 50], [31, 11], [31, 51],
    [15, 55], [47, 55], [15, 7], [47, 7],
  ]) put(pc, pr, 'P');

  // PART D: 10 WELL-SPACED SPAWNS SPREAD ACROSS THE 63x63 ARENA (guaranteed 3x3 clearings!)
  const exactSpawns = [
    [16, 6], [46, 6],
    [6, 19], [56, 19],
    [6, 33], [56, 33],
    [6, 47], [56, 47],
    [20, 56], [42, 56],
  ];
  for (const [sc, sr] of exactSpawns) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = sr + dr, cc = sc + dc;
        if (rr >= 1 && rr < N - 1 && cc >= 1 && cc < N - 1) {
          if (grid[rr][cc] !== 'B') grid[rr][cc] = '.';
        }
      }
    }
    put(sc, sr, 'S');
  }

  return grid.map((row) => row.join(''));
}

export const SD_MAP3_GRID = buildFeastRingGrid();

export const SD_MAPS = {
  map1: { id: 'map1', name: 'Кислотные озёра', grid: SD_GRID, theme: 'desert' },
  map2: { id: 'map2', name: 'Тысяча озёр', grid: SD_MAP2_GRID, theme: 'mortuary' },
  map3: { id: 'map3', name: 'Роковое кольцо', grid: SD_MAP3_GRID, theme: 'arcade' },
};

export const sdTileToWorld = (col, row) => ({
  x: (col - (SD_SIZE - 1) / 2) * SD_TILE,
  z: ((SD_SIZE - 1) / 2 - row) * SD_TILE,
});

function makeSdRng(seed = 4201) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTexPair(size, drawBoth, { repeatX = 1, repeatY = 1, clampT = false } = {}) {
  if (typeof document === 'undefined') return { map: null, bumpMap: null };
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cMap.width = cMap.height = size;
  cBump.width = cBump.height = size;
  const gm = cMap.getContext('2d');
  const gb = cBump.getContext('2d');
  if (!gm || !gb) return { map: null, bumpMap: null };
  drawBoth(gm, gb, size);
  const setup = (canvas, isColor) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = clampT ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  return { map: setup(cMap, true), bumpMap: setup(cBump, false) };
}

function createShowdownFloorTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(1013);
    const half = S / 2;
    const baseCols = ['#de9d67', '#d28d57'];
    gb.fillStyle = '#808080';
    gb.fillRect(0, 0, S, S);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * half, oy = ty * half;
        gm.fillStyle = baseCols[(tx + ty) % 2];
        gm.fillRect(ox, oy, half, half);
        // Subtle sunlit sandstone tonal mottling per tile
        const grad = gm.createRadialGradient(ox + half * 0.45, oy + half * 0.4, 18, ox + half * 0.5, oy + half * 0.5, half * 0.78);
        grad.addColorStop(0, 'rgba(255, 224, 182, 0.16)');
        grad.addColorStop(1, 'rgba(130, 62, 24, 0.14)');
        gm.fillStyle = grad;
        gm.fillRect(ox, oy, half, half);
      }
    }
    // Wind-blown desert sand ripples (wrapped seamlessly across edges)
    for (let i = 0; i < 64; i++) {
      const y = (i / 64) * S + (rng() - 0.5) * 4;
      const amp = 2.5 + rng() * 4;
      const ph = rng() * Math.PI * 2;
      const light = rng() > 0.45;
      gm.strokeStyle = light ? 'rgba(255, 226, 188, 0.11)' : 'rgba(145, 76, 36, 0.10)';
      gm.lineWidth = 2 + rng() * 2.5;
      gb.strokeStyle = light ? 'rgba(205, 205, 205, 0.18)' : 'rgba(60, 60, 60, 0.16)';
      gb.lineWidth = gm.lineWidth;
      gm.beginPath(); gb.beginPath();
      for (let x = 0; x <= S; x += 16) {
        const yy = y + Math.sin((x / S) * Math.PI * 4 + ph) * amp;
        if (x === 0) { gm.moveTo(x, yy); gb.moveTo(x, yy); }
        else { gm.lineTo(x, yy); gb.lineTo(x, yy); }
      }
      gm.stroke(); gb.stroke();
    }
    // Mineral sand grains & tiny desert pebbles
    for (let i = 0; i < 4200; i++) {
      const x = rng() * S, y = rng() * S;
      const r = rng() < 0.85 ? 1.2 : 2.1 + rng() * 1.8;
      const tone = rng();
      if (tone < 0.4) {
        gm.fillStyle = 'rgba(116, 54, 22, 0.22)';
        gb.fillStyle = 'rgba(42, 42, 42, 0.35)';
      } else if (tone < 0.78) {
        gm.fillStyle = 'rgba(255, 232, 198, 0.24)';
        gb.fillStyle = 'rgba(220, 220, 220, 0.35)';
      } else {
        gm.fillStyle = 'rgba(164, 92, 52, 0.30)';
        gb.fillStyle = 'rgba(185, 185, 185, 0.45)';
      }
      gm.fillRect(x, y, r, r);
      gb.fillRect(x, y, r, r);
    }
    // Natural sun-baked clay hairline cracks
    for (let i = 0; i < 24; i++) {
      let cx = rng() * S, cy = rng() * S;
      let ang = rng() * Math.PI * 2;
      gm.strokeStyle = 'rgba(104, 48, 20, 0.22)';
      gm.lineWidth = 1.2;
      gb.strokeStyle = 'rgba(28, 28, 28, 0.48)';
      gb.lineWidth = 1.6;
      gm.beginPath(); gb.beginPath();
      gm.moveTo(cx, cy); gb.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        ang += (rng() - 0.5) * 1.1;
        cx += Math.cos(ang) * (8 + rng() * 14);
        cy += Math.sin(ang) * (8 + rng() * 14);
        gm.lineTo(cx, cy); gb.lineTo(cx, cy);
      }
      gm.stroke(); gb.stroke();
    }
    // Weathered tile border mortar grooves (subtle, organic)
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * half, oy = ty * half;
        gm.strokeStyle = 'rgba(112, 54, 22, 0.16)';
        gm.lineWidth = 3;
        gm.strokeRect(ox + 1.5, oy + 1.5, half - 3, half - 3);
        gb.strokeStyle = 'rgba(40, 40, 40, 0.32)';
        gb.lineWidth = 4;
        gb.strokeRect(ox + 2, oy + 2, half - 4, half - 4);
      }
    }
  }, { repeatX: SD_SIZE / 2, repeatY: SD_SIZE / 2 });
}

function createSandstoneWallTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(2027);
    // Exact original warm terracotta desert sandstone color (#c46740) — NO bricks, natural smooth weathered rock!
    const baseGrad = gm.createLinearGradient(0, 0, 0, S);
    baseGrad.addColorStop(0.0, '#cf744b');
    baseGrad.addColorStop(0.18, '#c46740');
    baseGrad.addColorStop(0.84, '#bc603a');
    baseGrad.addColorStop(1.0, '#b25934');
    gm.fillStyle = baseGrad;
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080';
    gb.fillRect(0, 0, S, S);

    // Subtle natural horizontal wind-swept sandstone striations (smooth & organic, zero brick lines)
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * S + (rng() - 0.5) * 6;
      const h = 4 + rng() * 14;
      const light = rng() > 0.48;
      gm.fillStyle = light ? 'rgba(235, 168, 128, 0.10)' : 'rgba(138, 62, 32, 0.09)';
      gm.fillRect(0, y, S, h);
      gb.fillStyle = light ? 'rgba(165, 165, 165, 0.16)' : 'rgba(92, 92, 92, 0.16)';
      gb.fillRect(0, y, S, h);
    }
    // Fine natural desert sandstone mineral grain & subtle tactile surface pitting
    for (let i = 0; i < 4500; i++) {
      const x = rng() * S, y = rng() * S;
      const sz = rng() < 0.8 ? 1.5 : 2.5;
      const d = rng() < 0.52;
      gm.fillStyle = d ? 'rgba(116, 48, 22, 0.13)' : 'rgba(248, 198, 158, 0.13)';
      gm.fillRect(x, y, sz, sz);
      gb.fillStyle = d ? 'rgba(72, 72, 72, 0.24)' : 'rgba(186, 186, 186, 0.22)';
      gb.fillRect(x, y, sz, sz);
    }
    // Delicate natural weathered stone hairline creases (sparse, organic)
    for (let i = 0; i < 10; i++) {
      let fx = rng() * S, fy = rng() * S;
      let ang = rng() * Math.PI * 2;
      gm.strokeStyle = 'rgba(118, 50, 24, 0.16)';
      gm.lineWidth = 1.1;
      gb.strokeStyle = 'rgba(52, 52, 52, 0.34)';
      gb.lineWidth = 1.4;
      gm.beginPath(); gb.beginPath();
      gm.moveTo(fx, fy); gb.moveTo(fx, fy);
      for (let k = 0; k < 4; k++) {
        ang += (rng() - 0.5) * 0.9;
        fx += Math.cos(ang) * (12 + rng() * 18);
        fy += Math.sin(ang) * (10 + rng() * 14);
        gm.lineTo(fx, fy); gb.lineTo(fx, fy);
      }
      gm.stroke(); gb.stroke();
    }
    // Subtle sun-warmed dust near the ground base
    const dust = gm.createLinearGradient(0, S * 0.78, 0, S);
    dust.addColorStop(0, 'rgba(224, 158, 108, 0)');
    dust.addColorStop(1, 'rgba(224, 158, 108, 0.22)');
    gm.fillStyle = dust;
    gm.fillRect(0, S * 0.78, S, S * 0.22);
  });
}

function createStoneCapTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(3037);
    // Exact original warm light-terracotta capstone color (#e39368) with smooth fine desert rock grain
    gm.fillStyle = '#e39368';
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#888888';
    gb.fillRect(0, 0, S, S);
    // Soft sun-bleached bevel highlight near edges
    gm.strokeStyle = 'rgba(255, 224, 192, 0.26)';
    gm.lineWidth = 6;
    gm.strokeRect(5, 5, S - 10, S - 10);
    gb.strokeStyle = '#b4b4b4';
    gb.lineWidth = 6;
    gb.strokeRect(5, 5, S - 10, S - 10);
    for (let i = 0; i < 2000; i++) {
      const x = rng() * S, y = rng() * S;
      const d = rng() < 0.5;
      gm.fillStyle = d ? 'rgba(155, 82, 46, 0.11)' : 'rgba(255, 232, 206, 0.14)';
      gm.fillRect(x, y, 2, 2);
      gb.fillStyle = d ? 'rgba(78, 78, 78, 0.22)' : 'rgba(182, 182, 182, 0.22)';
      gb.fillRect(x, y, 2, 2);
    }
  });
}

function createCanyonCliffTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(4049);
    // Warm original desert terracotta canyon rock (#8f4726 .. #b85d38) with gentle natural sedimentary bands
    gm.fillStyle = '#9c4f2c';
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080';
    gb.fillRect(0, 0, S, S);
    const strata = ['#964a28', '#a65531', '#8a4323', '#b4603a', '#9f512e', '#843f20'];
    let y = 0;
    while (y < S) {
      const h = 22 + rng() * 44;
      const col = strata[Math.floor(rng() * strata.length)];
      gm.fillStyle = col;
      gm.fillRect(0, y, S, h);
      const bVal = 105 + Math.floor(rng() * 55);
      gb.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      gb.fillRect(0, y, S, h);
      gm.fillStyle = 'rgba(72, 28, 12, 0.14)';
      gm.fillRect(0, y, S, 2);
      y += h;
    }
    for (let i = 0; i < 3600; i++) {
      const x = rng() * S, py = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(62, 24, 10, 0.15)' : 'rgba(246, 188, 142, 0.12)';
      gm.fillRect(x, py, 2, 2);
      gb.fillStyle = rng() < 0.5 ? 'rgba(68, 68, 68, 0.24)' : 'rgba(190, 190, 190, 0.22)';
      gb.fillRect(x, py, 2, 2);
    }
  });
}

function createWoodCrateTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(5051);
    // Planked cedar base
    gm.fillStyle = '#bd7b38';
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#909090';
    gb.fillRect(0, 0, S, S);
    const planks = 5;
    const ph = S / planks;
    for (let p = 0; p < planks; p++) {
      const py = p * ph;
      const shade = ['#c7833e', '#b57230', '#cf8d46', '#ad6b2c', '#c17d38'][p];
      gm.fillStyle = shade;
      gm.fillRect(0, py + 2, S, ph - 4);
      gm.fillStyle = '#5a3110';
      gm.fillRect(0, py, S, 3);
      gb.fillStyle = '#222222';
      gb.fillRect(0, py, S, 4);
      // Wood grain fibers
      for (let g = 0; g < 18; g++) {
        const gy = py + 4 + rng() * (ph - 8);
        gm.strokeStyle = rng() < 0.5 ? 'rgba(92, 46, 14, 0.24)' : 'rgba(255, 215, 160, 0.16)';
        gm.lineWidth = 1 + rng() * 1.4;
        gm.beginPath();
        gm.moveTo(0, gy);
        gm.bezierCurveTo(S * 0.33, gy + (rng() - 0.5) * 6, S * 0.66, gy + (rng() - 0.5) * 6, S, gy);
        gm.stroke();
        gb.strokeStyle = 'rgba(130, 130, 130, 0.35)';
        gb.lineWidth = 1;
        gb.beginPath(); gb.moveTo(0, gy); gb.lineTo(S, gy); gb.stroke();
      }
    }
    // Diagonal wooden cross-brace
    gm.save(); gb.save();
    gm.translate(S / 2, S / 2); gm.rotate(Math.PI / 4);
    gb.translate(S / 2, S / 2); gb.rotate(Math.PI / 4);
    gm.fillStyle = '#a46427'; gm.fillRect(-S * 0.58, -16, S * 1.16, 32);
    gm.strokeStyle = '#542d0e'; gm.lineWidth = 3; gm.strokeRect(-S * 0.58, -16, S * 1.16, 32);
    gb.fillStyle = '#d4d4d4'; gb.fillRect(-S * 0.58, -16, S * 1.16, 32);
    gm.restore(); gb.restore();
    // Heavy outer wooden frame
    gm.strokeStyle = '#995b22'; gm.lineWidth = 24; gm.strokeRect(12, 12, S - 24, S - 24);
    gm.strokeStyle = '#4e290d'; gm.lineWidth = 4; gm.strokeRect(24, 24, S - 48, S - 48);
    gb.strokeStyle = '#e5e5e5'; gb.lineWidth = 24; gb.strokeRect(12, 12, S - 24, S - 24);
    // Forged dark-iron corner brackets + nail rivets
    const corners = [[0, 0], [S - 36, 0], [0, S - 36], [S - 36, S - 36]];
    for (const [cx, cy] of corners) {
      gm.fillStyle = '#383d46'; gm.fillRect(cx, cy, 36, 36);
      gm.strokeStyle = '#1f2329'; gm.lineWidth = 2; gm.strokeRect(cx + 1, cy + 1, 34, 34);
      gb.fillStyle = '#f8f8f8'; gb.fillRect(cx, cy, 36, 36);
      for (const [rx, ry] of [[10, 10], [26, 10], [10, 26], [26, 26]]) {
        gm.fillStyle = '#94a3b8'; gm.beginPath(); gm.arc(cx + rx, cy + ry, 3.2, 0, Math.PI * 2); gm.fill();
        gb.fillStyle = '#ffffff'; gb.beginPath(); gb.arc(cx + rx, cy + ry, 3.4, 0, Math.PI * 2); gb.fill();
      }
    }
  });
}

function createWoodBarrelTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(6067);
    gm.fillStyle = '#8b4e26';
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#888888';
    gb.fillRect(0, 0, S, S);
    // Vertical oak staves
    const staves = 12;
    const sw = S / staves;
    for (let i = 0; i < staves; i++) {
      const sx = i * sw;
      gm.fillStyle = i % 2 === 0 ? '#96562b' : '#804721';
      gm.fillRect(sx + 2, 0, sw - 4, S);
      gm.fillStyle = '#3f1e0a';
      gm.fillRect(sx, 0, 2.5, S);
      gb.fillStyle = '#202020';
      gb.fillRect(sx, 0, 3, S);
      for (let g = 0; g < 10; g++) {
        const gx = sx + 3 + rng() * (sw - 6);
        gm.strokeStyle = rng() < 0.5 ? 'rgba(55, 24, 8, 0.28)' : 'rgba(220, 165, 110, 0.16)';
        gm.lineWidth = 1.1;
        gm.beginPath(); gm.moveTo(gx, 0); gm.lineTo(gx + (rng() - 0.5) * 4, S); gm.stroke();
      }
    }
    // Forged dark-iron barrel hoops with metallic sheen & rivets
    for (const hy of [38, 118, 198]) {
      const hGrad = gm.createLinearGradient(0, hy, 0, hy + 24);
      hGrad.addColorStop(0, '#525b68');
      hGrad.addColorStop(0.45, '#2b313b');
      hGrad.addColorStop(1, '#181c22');
      gm.fillStyle = hGrad;
      gm.fillRect(0, hy, S, 24);
      gb.fillStyle = '#f2f2f2';
      gb.fillRect(0, hy, S, 24);
      for (let rx = 16; rx < S; rx += 32) {
        gm.fillStyle = '#9aa6b5';
        gm.beginPath(); gm.arc(rx, hy + 12, 3.2, 0, Math.PI * 2); gm.fill();
        gb.fillStyle = '#ffffff';
        gb.beginPath(); gb.arc(rx, hy + 12, 3.6, 0, Math.PI * 2); gb.fill();
      }
    }
  });
}

function createCactusTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(7079);
    gm.fillStyle = '#247f35';
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#707070';
    gb.fillRect(0, 0, S, S);
    const ribs = 10;
    const rw = S / ribs;
    for (let i = 0; i < ribs; i++) {
      const rx = i * rw;
      const g = gm.createLinearGradient(rx, 0, rx + rw, 0);
      g.addColorStop(0, '#145222');
      g.addColorStop(0.5, '#34a348');
      g.addColorStop(1, '#145222');
      gm.fillStyle = g;
      gm.fillRect(rx, 0, rw, S);
      const bg = gb.createLinearGradient(rx, 0, rx + rw, 0);
      bg.addColorStop(0, '#222222');
      bg.addColorStop(0.5, '#efefef');
      bg.addColorStop(1, '#222222');
      gb.fillStyle = bg;
      gb.fillRect(rx, 0, rw, S);
      // Tiny desert cactus spine areoles along the rib ridge
      for (let sy = 12; sy < S; sy += 22) {
        const cx = rx + rw * 0.5;
        gm.fillStyle = '#fef3c7';
        gm.beginPath(); gm.arc(cx, sy, 2.2, 0, Math.PI * 2); gm.fill();
        gm.strokeStyle = 'rgba(254, 249, 195, 0.75)';
        gm.lineWidth = 1;
        for (let a = 0; a < 4; a++) {
          const ang = a * 1.57 + 0.4 + rng() * 0.3;
          gm.beginPath(); gm.moveTo(cx, sy); gm.lineTo(cx + Math.cos(ang) * 5, sy + Math.sin(ang) * 5); gm.stroke();
        }
        gb.fillStyle = '#ffffff';
        gb.beginPath(); gb.arc(cx, sy, 2.6, 0, Math.PI * 2); gb.fill();
      }
    }
  });
}

function createAcidLakeTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(8087);
    const bg = gm.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#1490d8');
    bg.addColorStop(0.5, '#1ab0ec');
    bg.addColorStop(1, '#1285cc');
    gm.fillStyle = bg;
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#787878';
    gb.fillRect(0, 0, S, S);
    // Shimmering seamless turquoise aquatic caustic rings & specular wavelets
    for (let i = 0; i < 65; i++) {
      const cx = rng() * S, cy = rng() * S, r = 18 + rng() * 44;
      for (const ox of [-S, 0, S]) {
        for (const oy of [-S, 0, S]) {
          if (cx + ox + r < 0 || cx + ox - r > S || cy + oy + r < 0 || cy + oy - r > S) continue;
          gm.strokeStyle = rng() < 0.55 ? 'rgba(155, 240, 255, 0.32)' : 'rgba(85, 215, 255, 0.24)';
          gm.lineWidth = 2.2 + rng() * 2.5;
          gm.beginPath(); gm.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); gm.stroke();
          gb.strokeStyle = 'rgba(225, 225, 225, 0.28)';
          gb.lineWidth = 3;
          gb.beginPath(); gb.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); gb.stroke();
        }
      }
    }
    // Deep water shadows + bright sunlit caustic glints
    for (let i = 0; i < 45; i++) {
      const x = rng() * S, y = rng() * S, r = 16 + rng() * 32;
      const rad = gm.createRadialGradient(x, y, 2, x, y, r);
      rad.addColorStop(0, 'rgba(6, 78, 128, 0.32)');
      rad.addColorStop(1, 'rgba(6, 78, 128, 0)');
      gm.fillStyle = rad;
      gm.beginPath(); gm.arc(x, y, r, 0, Math.PI * 2); gm.fill();
    }
    for (let i = 0; i < 140; i++) {
      const x = rng() * S, y = rng() * S, l = 14 + rng() * 34;
      gm.strokeStyle = 'rgba(224, 252, 255, 0.34)';
      gm.lineWidth = 2;
      gm.beginPath(); gm.moveTo(x, y); gm.quadraticCurveTo(x + l * 0.5, y - 5, x + l, y); gm.stroke();
      gb.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      gb.lineWidth = 2.5;
      gb.beginPath(); gb.moveTo(x, y); gb.quadraticCurveTo(x + l * 0.5, y - 5, x + l, y); gb.stroke();
    }
  });
}

function createPowerBoxTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(9091);
    // UNMISTAKABLE Armored Dark-Steel + Neon Emerald-Green & Gold Power Vault (ZERO brown wood!)
    const bg = gm.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#243652');
    bg.addColorStop(0.5, '#19263b');
    bg.addColorStop(1, '#111a2b');
    gm.fillStyle = bg;
    gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#787878';
    gb.fillRect(0, 0, S, S);

    // Brushed steel horizontal micro-grain
    for (let i = 0; i < 240; i++) {
      const y = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(148, 197, 255, 0.06)' : 'rgba(6, 12, 24, 0.12)';
      gm.fillRect(0, y, S, 1.5);
    }

    // Thick glowing neon emerald-green armored outer energy frame!
    gm.strokeStyle = '#22c55e';
    gm.lineWidth = 22;
    gm.strokeRect(11, 11, S - 22, S - 22);
    gm.strokeStyle = '#86efac';
    gm.lineWidth = 5;
    gm.strokeRect(20, 20, S - 40, S - 40);
    gb.strokeStyle = '#f0f0f0';
    gb.lineWidth = 22;
    gb.strokeRect(11, 11, S - 22, S - 22);

    // Bold bright-gold corner armor guards with steel bolts!
    for (const [cx, cy] of [[0, 0], [S - 44, 0], [0, S - 44], [S - 44, S - 44]]) {
      gm.fillStyle = '#facc15';
      gm.fillRect(cx, cy, 44, 44);
      gm.strokeStyle = '#854d0e';
      gm.lineWidth = 3;
      gm.strokeRect(cx + 2, cy + 2, 40, 40);
      gb.fillStyle = '#ffffff';
      gb.fillRect(cx, cy, 44, 44);
      gm.fillStyle = '#1e293b';
      gm.beginPath(); gm.arc(cx + 22, cy + 22, 5.5, 0, Math.PI * 2); gm.fill();
    }

    // Radiant neon-green energy core halo in center
    const coreGlow = gm.createRadialGradient(128, 128, 10, 128, 128, 86);
    coreGlow.addColorStop(0, 'rgba(74, 222, 128, 0.72)');
    coreGlow.addColorStop(0.55, 'rgba(34, 197, 94, 0.34)');
    coreGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
    gm.fillStyle = coreGlow;
    gm.fillRect(24, 24, S - 48, S - 48);

    // Hexagonal armored energy shield badge
    gm.fillStyle = '#0f1c2e';
    gm.strokeStyle = '#4ade80';
    gm.lineWidth = 7;
    gm.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      const hx = 128 + Math.cos(a) * 66, hy = 128 + Math.sin(a) * 66;
      if (k === 0) gm.moveTo(hx, hy); else gm.lineTo(hx, hy);
    }
    gm.closePath();
    gm.fill(); gm.stroke();
    gb.strokeStyle = '#ffffff'; gb.lineWidth = 9;
    gb.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      const hx = 128 + Math.cos(a) * 66, hy = 128 + Math.sin(a) * 66;
      if (k === 0) gb.moveTo(hx, hy); else gb.lineTo(hx, hy);
    }
    gb.closePath();
    gb.stroke();

    // Giant unmistakable electric-yellow Power Cube lightning bolt!
    gm.fillStyle = '#fef08a';
    gm.strokeStyle = '#eab308';
    gm.lineWidth = 4;
    gm.beginPath();
    gm.moveTo(140, 74); gm.lineTo(94, 134); gm.lineTo(125, 134); gm.lineTo(114, 184);
    gm.lineTo(164, 121); gm.lineTo(132, 121); gm.closePath();
    gm.fill(); gm.stroke();
    gb.fillStyle = '#ffffff';
    gb.beginPath();
    gb.moveTo(140, 74); gb.lineTo(94, 134); gb.lineTo(125, 134); gb.lineTo(114, 184);
    gb.lineTo(164, 121); gb.lineTo(132, 121); gb.closePath();
    gb.fill();
  });
}

function createToxicSmokeWallTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 512, 256);
  const bg = g.createLinearGradient(0, 256, 0, 0);
  bg.addColorStop(0.0, 'rgba(21, 128, 61, 0.80)');
  bg.addColorStop(0.45, 'rgba(34, 197, 94, 0.60)');
  bg.addColorStop(0.80, 'rgba(74, 222, 128, 0.28)');
  bg.addColorStop(1.0, 'rgba(134, 239, 172, 0.0)');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  const rng = makeSdRng(3313);
  for (let i = 0; i < 42; i++) {
    const cx = rng() * 512;
    const cy = 72 + rng() * 145;
    const r = 34 + rng() * 52;
    for (const ox of [-512, 0, 512]) {
      if (cx + ox + r < 0 || cx + ox - r > 512) continue;
      const rad = g.createRadialGradient(cx + ox, cy, 6, cx + ox, cy, r);
      rad.addColorStop(0, i % 3 === 0 ? 'rgba(187, 247, 208, 0.42)' : 'rgba(74, 222, 128, 0.46)');
      rad.addColorStop(0.55, 'rgba(34, 197, 94, 0.22)');
      rad.addColorStop(1, 'rgba(22, 163, 74, 0)');
      g.fillStyle = rad;
      g.beginPath(); g.arc(cx + ox, cy, r, 0, Math.PI * 2); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(8, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ── Spooky Mortuary PBR Texture Suite for Map 2 («Тысяча озёр») ──
function createMortuaryFloorTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(1409);
    const half = S / 2;
    const baseCols = ['#564168', '#473558'];
    gb.fillStyle = '#808080';
    gb.fillRect(0, 0, S, S);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * half, oy = ty * half;
        gm.fillStyle = baseCols[(tx + ty) % 2];
        gm.fillRect(ox, oy, half, half);
        const grad = gm.createRadialGradient(ox + half * 0.42, oy + half * 0.38, 16, ox + half * 0.5, oy + half * 0.5, half * 0.82);
        grad.addColorStop(0, 'rgba(170, 138, 206, 0.18)');
        grad.addColorStop(1, 'rgba(24, 15, 36, 0.24)');
        gm.fillStyle = grad;
        gm.fillRect(ox, oy, half, half);
        // Subtle inner stone bevel highlight + deep flagstone mortar groove
        gm.strokeStyle = 'rgba(165, 140, 202, 0.18)';
        gm.lineWidth = 2;
        gm.strokeRect(ox + 6, oy + 6, half - 12, half - 12);
        gm.strokeStyle = 'rgba(18, 12, 30, 0.48)';
        gm.lineWidth = 4;
        gm.strokeRect(ox + 2, oy + 2, half - 4, half - 4);
        gb.strokeStyle = '#2e2e2e';
        gb.lineWidth = 5;
        gb.strokeRect(ox + 2, oy + 2, half - 4, half - 4);
      }
    }
    // Subtle swamp moss patches tucked into flagstone corners & cracks
    for (let i = 0; i < 18; i++) {
      const mx = rng() * S, my = rng() * S, mr = 6 + rng() * 14;
      const mg = gm.createRadialGradient(mx, my, 1, mx, my, mr);
      mg.addColorStop(0, 'rgba(34, 158, 108, 0.24)');
      mg.addColorStop(1, 'rgba(20, 110, 78, 0)');
      gm.fillStyle = mg;
      gm.beginPath(); gm.arc(mx, my, mr, 0, Math.PI * 2); gm.fill();
    }
    for (let i = 0; i < 3800; i++) {
      const x = rng() * S, y = rng() * S;
      const sz = rng() < 0.82 ? 1.4 : 2.3;
      const light = rng() > 0.52;
      gm.fillStyle = light ? 'rgba(176, 148, 214, 0.16)' : 'rgba(22, 12, 34, 0.20)';
      gb.fillStyle = light ? 'rgba(198, 198, 198, 0.28)' : 'rgba(46, 46, 46, 0.28)';
      gm.fillRect(x, y, sz, sz);
      gb.fillRect(x, y, sz, sz);
    }
    for (let i = 0; i < 20; i++) {
      let cx = rng() * S, cy = rng() * S, ang = rng() * Math.PI * 2;
      gm.strokeStyle = 'rgba(20, 12, 32, 0.34)'; gm.lineWidth = 1.3;
      gb.strokeStyle = 'rgba(24, 24, 24, 0.55)'; gb.lineWidth = 1.7;
      gm.beginPath(); gb.beginPath(); gm.moveTo(cx, cy); gb.moveTo(cx, cy);
      for (let k = 0; k < 5; k++) {
        ang += (rng() - 0.5) * 1.05;
        cx += Math.cos(ang) * (8 + rng() * 14);
        cy += Math.sin(ang) * (8 + rng() * 14);
        gm.lineTo(cx, cy); gb.lineTo(cx, cy);
      }
      gm.stroke(); gb.stroke();
    }
  }, { repeatX: SD_SIZE / 2, repeatY: SD_SIZE / 2 });
}

function createCryptWallTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(2417);
    const grad = gm.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0.0, '#858cc2');
    grad.addColorStop(0.22, '#6f77ad');
    grad.addColorStop(0.80, '#5a6091');
    grad.addColorStop(1.0, '#444872');
    gm.fillStyle = grad; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
    gm.strokeStyle = 'rgba(28, 30, 58, 0.50)'; gm.lineWidth = 14; gm.strokeRect(24, 24, S - 48, S - 48);
    gm.strokeStyle = 'rgba(190, 198, 245, 0.34)'; gm.lineWidth = 5; gm.strokeRect(36, 36, S - 72, S - 72);
    gb.strokeStyle = '#343434'; gb.lineWidth = 14; gb.strokeRect(24, 24, S - 48, S - 48);
    gb.strokeStyle = '#d0d0d0'; gb.lineWidth = 6; gb.strokeRect(36, 36, S - 72, S - 72);
    gm.fillStyle = 'rgba(34, 38, 68, 0.28)'; gm.fillRect(0, S * 0.48, S, 18);
    gb.fillStyle = '#464646'; gb.fillRect(0, S * 0.48, S, 18);
    // Creeping damp emerald swamp moss near the base of the stone wall
    const mossGrad = gm.createLinearGradient(0, S * 0.72, 0, S);
    mossGrad.addColorStop(0, 'rgba(24, 138, 88, 0)');
    mossGrad.addColorStop(1, 'rgba(22, 128, 82, 0.42)');
    gm.fillStyle = mossGrad; gm.fillRect(0, S * 0.72, S, S * 0.28);
    for (let i = 0; i < 4200; i++) {
      const x = rng() * S, y = rng() * S, sz = rng() < 0.8 ? 1.5 : 2.5;
      const d = rng() < 0.5;
      gm.fillStyle = d ? 'rgba(30, 32, 58, 0.16)' : 'rgba(206, 214, 255, 0.15)';
      gb.fillStyle = d ? 'rgba(60, 60, 60, 0.26)' : 'rgba(194, 194, 194, 0.25)';
      gm.fillRect(x, y, sz, sz); gb.fillRect(x, y, sz, sz);
    }
  });
}

function createDeadTreeBarkTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(7717);
    gm.fillStyle = '#2d242a'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
    for (let i = 0; i < 24; i++) {
      const x = (i / 24) * S;
      const w = 6 + rng() * 8;
      gm.fillStyle = i % 2 === 0 ? '#3a2f35' : '#20191e';
      gm.fillRect(x, 0, w, S);
      gb.fillStyle = i % 2 === 0 ? '#b8b8b8' : '#3a3a3a';
      gb.fillRect(x, 0, w, S);
    }
    // Damp moss tint near lower bark
    const mg = gm.createLinearGradient(0, S * 0.65, 0, S);
    mg.addColorStop(0, 'rgba(26, 98, 68, 0)');
    mg.addColorStop(1, 'rgba(26, 98, 68, 0.45)');
    gm.fillStyle = mg; gm.fillRect(0, S * 0.65, S, S * 0.35);
    for (let i = 0; i < 1200; i++) {
      const x = rng() * S, y = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(14, 10, 14, 0.32)' : 'rgba(110, 96, 104, 0.18)';
      gm.fillRect(x, y, 2, 6);
    }
  });
}

// Procedural gnarled leafless dead swamp tree (multi-segment crooked trunk + spreading roots + forked bare branches & twigs!)
function buildDeadSwampTreeGeo(seed = 1, height = 19) {
  const rng = makeSdRng(9100 + seed * 313);
  const parts = [];
  const up = new THREE.Vector3(0, 1, 0);
  const addLimb = (p0, p1, rBot, rTop, segs = 6) => {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    if (len < 0.15) return;
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    const cyl = new THREE.CylinderGeometry(rTop, rBot, len, segs, 1);
    const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
    parts.push(toNormalizedWorldGeo(cyl, m));
    cyl.dispose();
  };

  const baseR = 0.78 + rng() * 0.38;
  // 4 flared gnarled roots gripping the swamp bog
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const rLen = baseR * (2.6 + rng() * 1.4);
    addLimb(
      new THREE.Vector3(Math.cos(ra) * baseR * 0.35, 1.5 + rng() * 0.8, Math.sin(ra) * baseR * 0.35),
      new THREE.Vector3(Math.cos(ra) * rLen, -0.35, Math.sin(ra) * rLen),
      baseR * 0.42, baseR * 0.16, 5,
    );
  }

  // 3 crooked, leaning trunk segments rising well above the arena wall
  const leanX = (rng() - 0.5) * 2.4;
  const leanZ = (rng() - 0.5) * 2.4;
  const p0 = new THREE.Vector3(0, -0.2, 0);
  const p1 = new THREE.Vector3(leanX * 0.45, height * 0.36, leanZ * 0.45);
  const p2 = new THREE.Vector3(leanX * 0.85 + (rng() - 0.5) * 1.4, height * 0.68, leanZ * 0.85 + (rng() - 0.5) * 1.4);
  const p3 = new THREE.Vector3(leanX + (rng() - 0.5) * 1.8, height, leanZ + (rng() - 0.5) * 1.8);
  addLimb(p0, p1, baseR * 1.05, baseR * 0.72, 7);
  addLimb(p1, p2, baseR * 0.72, baseR * 0.46, 7);
  addLimb(p2, p3, baseR * 0.46, baseR * 0.22, 6);

  // 4-5 gnarled leafless primary limbs + jagged secondary twigs (ZERO leaves!)
  const branchCount = 4 + (seed % 2);
  for (let b = 0; b < branchCount; b++) {
    const ba = (b / branchCount) * Math.PI * 2 + rng() * 0.75;
    const startT = b < 2 ? 0.58 + rng() * 0.18 : 0.76 + rng() * 0.20;
    const origin = startT < 0.70
      ? new THREE.Vector3().lerpVectors(p1, p2, (startT - 0.36) / 0.32)
      : new THREE.Vector3().lerpVectors(p2, p3, (startT - 0.68) / 0.32);
    const bLen = (4.6 + rng() * 3.8) * (height / 19);
    const bMid = origin.clone().add(new THREE.Vector3(
      Math.cos(ba) * bLen * 0.55,
      bLen * (0.28 + rng() * 0.28),
      Math.sin(ba) * bLen * 0.55,
    ));
    const bTip = bMid.clone().add(new THREE.Vector3(
      Math.cos(ba + (rng() - 0.5) * 0.7) * bLen * 0.58,
      bLen * (0.12 + rng() * 0.34),
      Math.sin(ba + (rng() - 0.5) * 0.7) * bLen * 0.58,
    ));
    const rStart = baseR * (0.34 - b * 0.03);
    addLimb(origin, bMid, rStart, rStart * 0.58, 5);
    addLimb(bMid, bTip, rStart * 0.58, Math.max(0.06, rStart * 0.22), 5);

    // 2 crooked leafless twigs forking off each limb
    for (let tw = 0; tw < 2; tw++) {
      const twAng = ba + (tw === 0 ? 0.65 : -0.68) + (rng() - 0.5) * 0.3;
      const twLen = (2.1 + rng() * 1.9) * (height / 19);
      const twStart = tw === 0 ? bMid : new THREE.Vector3().lerpVectors(bMid, bTip, 0.52);
      const twEnd = twStart.clone().add(new THREE.Vector3(
        Math.cos(twAng) * twLen,
        twLen * (0.35 + rng() * 0.45),
        Math.sin(twAng) * twLen,
      ));
      addLimb(twStart, twEnd, Math.max(0.07, rStart * 0.34), 0.04, 4);
    }
  }
  return mergeBucketList(parts);
}

function createCryptCapTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(3433);
    gm.fillStyle = '#8b92c4'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#888888'; gb.fillRect(0, 0, S, S);
    gm.strokeStyle = 'rgba(210, 218, 255, 0.36)'; gm.lineWidth = 8; gm.strokeRect(8, 8, S - 16, S - 16);
    gm.strokeStyle = 'rgba(46, 50, 86, 0.35)'; gm.lineWidth = 4; gm.strokeRect(24, 24, S - 48, S - 48);
    gb.strokeStyle = '#c8c8c8'; gb.lineWidth = 8; gb.strokeRect(8, 8, S - 16, S - 16);
    for (let i = 0; i < 1800; i++) {
      const x = rng() * S, y = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(42, 46, 82, 0.13)' : 'rgba(218, 226, 255, 0.14)';
      gm.fillRect(x, y, 2, 2);
      gb.fillStyle = rng() < 0.5 ? 'rgba(72, 72, 72, 0.22)' : 'rgba(186, 186, 186, 0.22)';
      gb.fillRect(x, y, 2, 2);
    }
  });
}

function createMortuaryCliffTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(4447);
    gm.fillStyle = '#3f3b68'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
    const strata = ['#3a3560', '#484375', '#343058', '#524c82', '#423d6c'];
    let y = 0;
    while (y < S) {
      const h = 24 + rng() * 44;
      gm.fillStyle = strata[Math.floor(rng() * strata.length)];
      gm.fillRect(0, y, S, h);
      const bv = 100 + Math.floor(rng() * 58);
      gb.fillStyle = `rgb(${bv},${bv},${bv})`;
      gb.fillRect(0, y, S, h);
      gm.fillStyle = 'rgba(18, 14, 38, 0.26)'; gm.fillRect(0, y, S, 2);
      y += h;
    }
    for (let i = 0; i < 3200; i++) {
      const x = rng() * S, py = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(18, 14, 36, 0.20)' : 'rgba(155, 160, 224, 0.12)';
      gm.fillRect(x, py, 2, 2);
      gb.fillStyle = rng() < 0.5 ? 'rgba(65, 65, 65, 0.24)' : 'rgba(190, 190, 190, 0.22)';
      gb.fillRect(x, py, 2, 2);
    }
  });
}

function createMortuaryCrateTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(5471);
    gm.fillStyle = '#5c6294'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#868686'; gb.fillRect(0, 0, S, S);
    gm.strokeStyle = '#2b2d47'; gm.lineWidth = 22; gm.strokeRect(11, 11, S - 22, S - 22);
    gb.strokeStyle = '#e8e8e8'; gb.lineWidth = 22; gb.strokeRect(11, 11, S - 22, S - 22);
    gm.fillStyle = '#383b5c'; gm.fillRect(0, S * 0.45, S, 26); gm.fillRect(S * 0.45, 0, 26, S);
    gb.fillStyle = '#d4d4d4'; gb.fillRect(0, S * 0.45, S, 26); gb.fillRect(S * 0.45, 0, 26, S);
    gm.fillStyle = '#9aa3d6';
    gm.beginPath(); gm.moveTo(128, 86); gm.lineTo(170, 128); gm.lineTo(128, 170); gm.lineTo(86, 128); gm.closePath(); gm.fill();
    gm.strokeStyle = '#252842'; gm.lineWidth = 5; gm.stroke();
    gb.fillStyle = '#ffffff';
    gb.beginPath(); gb.moveTo(128, 86); gb.lineTo(170, 128); gb.lineTo(128, 170); gb.lineTo(86, 128); gb.closePath(); gb.fill();
    for (let i = 0; i < 1200; i++) {
      const x = rng() * S, y = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(26, 26, 52, 0.16)' : 'rgba(195, 205, 250, 0.12)';
      gm.fillRect(x, y, 2, 2);
    }
  });
}

function createCrimsonStumpTextures() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    const rng = makeSdRng(6481);
    gm.fillStyle = '#9b2e55'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
    const ribs = 14;
    const rw = S / ribs;
    for (let i = 0; i < ribs; i++) {
      const rx = i * rw;
      const g = gm.createLinearGradient(rx, 0, rx + rw, 0);
      g.addColorStop(0, '#5a1630');
      g.addColorStop(0.5, '#b63b66');
      g.addColorStop(1, '#5a1630');
      gm.fillStyle = g; gm.fillRect(rx, 0, rw, S);
      const bg = gb.createLinearGradient(rx, 0, rx + rw, 0);
      bg.addColorStop(0, '#262626');
      bg.addColorStop(0.5, '#ebebeb');
      bg.addColorStop(1, '#262626');
      gb.fillStyle = bg; gb.fillRect(rx, 0, rw, S);
    }
    for (let i = 0; i < 1600; i++) {
      const x = rng() * S, y = rng() * S;
      gm.fillStyle = rng() < 0.5 ? 'rgba(46, 10, 24, 0.25)' : 'rgba(242, 138, 168, 0.16)';
      gm.fillRect(x, y, 2, 5);
    }
  });
}

function createStumpRingTopTexture() {
  return makeCanvasTexPair(256, (gm, gb, S) => {
    gm.fillStyle = '#dfc3a3'; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#969696'; gb.fillRect(0, 0, S, S);
    for (let r = 116; r >= 14; r -= 14) {
      gm.strokeStyle = r > 106 ? '#7b2243' : 'rgba(136, 86, 56, 0.45)';
      gm.lineWidth = r > 106 ? 12 : 3;
      gm.beginPath(); gm.arc(128, 128, r, 0, Math.PI * 2); gm.stroke();
      gb.strokeStyle = '#484848'; gb.lineWidth = 3;
      gb.beginPath(); gb.arc(128, 128, r, 0, Math.PI * 2); gb.stroke();
    }
  });
}

function createEmeraldLakeTextures() {
  return makeCanvasTexPair(512, (gm, gb, S) => {
    const rng = makeSdRng(8461);
    const bg = gm.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#0a8c4c');
    bg.addColorStop(0.5, '#12b868');
    bg.addColorStop(1, '#087d44');
    gm.fillStyle = bg; gm.fillRect(0, 0, S, S);
    gb.fillStyle = '#787878'; gb.fillRect(0, 0, S, S);
    for (let i = 0; i < 65; i++) {
      const cx = rng() * S, cy = rng() * S, r = 18 + rng() * 42;
      for (const ox of [-S, 0, S]) {
        for (const oy of [-S, 0, S]) {
          if (cx + ox + r < 0 || cx + ox - r > S || cy + oy + r < 0 || cy + oy - r > S) continue;
          gm.strokeStyle = rng() < 0.55 ? 'rgba(110, 255, 186, 0.30)' : 'rgba(52, 232, 148, 0.24)';
          gm.lineWidth = 2.2 + rng() * 2.4;
          gm.beginPath(); gm.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); gm.stroke();
          gb.strokeStyle = 'rgba(225, 225, 225, 0.28)'; gb.lineWidth = 3;
          gb.beginPath(); gb.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); gb.stroke();
        }
      }
    }
    for (let i = 0; i < 45; i++) {
      const x = rng() * S, y = rng() * S, r = 16 + rng() * 30;
      const rad = gm.createRadialGradient(x, y, 2, x, y, r);
      rad.addColorStop(0, 'rgba(4, 62, 34, 0.36)');
      rad.addColorStop(1, 'rgba(4, 62, 34, 0)');
      gm.fillStyle = rad;
      gm.beginPath(); gm.arc(x, y, r, 0, Math.PI * 2); gm.fill();
    }
    for (let i = 0; i < 130; i++) {
      const x = rng() * S, y = rng() * S, l = 14 + rng() * 32;
      gm.strokeStyle = 'rgba(182, 255, 222, 0.34)'; gm.lineWidth = 2;
      gm.beginPath(); gm.moveTo(x, y); gm.quadraticCurveTo(x + l * 0.5, y - 5, x + l, y); gm.stroke();
      gb.strokeStyle = 'rgba(255, 255, 255, 0.42)'; gb.lineWidth = 2.5;
      gb.beginPath(); gb.moveTo(x, y); gb.quadraticCurveTo(x + l * 0.5, y - 5, x + l, y); gb.stroke();
    }
  });
}

function scaleBoxWorldUV(geo, sx, sy, sz, tileU, tileV = tileU) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let i = 0; i < uv.count; i++) {
    const [a, b] = dims[Math.floor(i / 4)] || [sx, sy];
    uv.setXY(i, (uv.getX(i) * a) / tileU, (uv.getY(i) * b) / tileV);
  }
  uv.needsUpdate = true;
  return geo;
}

function toNormalizedWorldGeo(baseGeo, matrix) {
  const g = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo.clone();
  if (matrix) g.applyMatrix4(matrix);
  // Keep only position, normal, uv so mergeGeometries never rejects mismatched attributes
  for (const k of Object.keys(g.attributes)) {
    if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function mergeBucketList(list) {
  if (!list.length) return null;
  const merged = mergeGeometries(list, false);
  for (const g of list) g.dispose();
  if (!merged) return null;
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

// Shared Power Cube geometries & materials (ZERO per-cube GPU allocations!)
let sharedCubeAssets = null;
function getSharedCubeAssets() {
  if (sharedCubeAssets) return sharedCubeAssets;
  sharedCubeAssets = {
    cubeMat: new THREE.MeshStandardMaterial({
      color: 0x22f56e,
      emissive: 0x10b950,
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.15,
    }),
    boltMat: new THREE.MeshBasicMaterial({ color: 0xfef08a, toneMapped: false }),
    glowMat: new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }),
    ringMat: new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
    boxGeo: new THREE.BoxGeometry(0.76, 0.76, 0.76),
    glowGeo: new THREE.BoxGeometry(0.96, 0.96, 0.96),
    b1Geo: new THREE.BoxGeometry(0.80, 0.20, 0.20),
    b2Geo: new THREE.BoxGeometry(0.20, 0.20, 0.80),
    ringGeo: new THREE.RingGeometry(0.55, 0.82, 20),
  };
  return sharedCubeAssets;
}

function createPowerCubeMesh() {
  const a = getSharedCubeAssets();
  const g = new THREE.Group();
  const box = new THREE.Mesh(a.boxGeo, a.cubeMat);
  box.position.y = 0.55;
  const glow = new THREE.Mesh(a.glowGeo, a.glowMat);
  glow.position.y = 0.55;
  const b1 = new THREE.Mesh(a.b1Geo, a.boltMat);
  b1.position.set(0, 0.55, 0); b1.rotation.z = 0.6;
  const b2 = new THREE.Mesh(a.b2Geo, a.boltMat);
  b2.position.set(0, 0.55, 0); b2.rotation.x = 0.6;
  const ring = new THREE.Mesh(a.ringGeo, a.ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(box, glow, b1, b2, ring);
  g.traverse((m) => (m.raycast = () => {}));
  g.userData = { box, glow };
  return g;
}

export function createShowdownMode(o) {
  const root = new THREE.Group();
  root.name = 'ShowdownArena';
  root.visible = false;
  o.scene.add(root);

  const tierBalancedGroup = new THREE.Group();
  const tierHighGroup = new THREE.Group();
  root.add(tierBalancedGroup, tierHighGroup);

  const arenaSolids = [];
  const arenaColliders = [];
  const waterTiles = [];
  const bushBoxes = [];
  const centerBushIds = [];     // Precomputed indices of uncut-candidate bushes inside central 7x7 square!
  const BUSH_SUB_CELL = SD_TILE * 0.5;
  const BUSH_GRID_N = SD_SIZE * 2; // 126x126 exact 1:1 sub-tile lookup grid!
  const bushGrid = new Int16Array(BUSH_GRID_N * BUSH_GRID_N);
  bushGrid.fill(-1);

  const spawnPoints = [];       // 10 perimeter spawns: [{ x, z, yaw, botYaw }]
  const boxCandidates = [];     // All 52 candidate box locations from grid: [{ id, x, z }]
  const activeBoxes = new Map();// id -> { id, x, z, hp, maxHp, mesh, hpFill, collider, solid }
  const groundCubes = new Map();// id -> { id, x, z, mesh, age }
  const cubeCounts = new Map(); // uid -> number of collected Power Cubes
  const dustMoteData = [];
  const ZERO_BUSH_MAT = new THREE.Matrix4().makeScale(0, 0, 0);
  const _moteMat = new THREE.Matrix4();

  // Destructible Showdown wall/cover instances (instant 0.001 ms destruction + 2x2 sub-block splitting!)
  const sdSubWallGroup = new THREE.Group();
  root.add(sdSubWallGroup);
  const sdSubSharedGeo = new THREE.BoxGeometry(1, 1, 1);
  sdSubSharedGeo.computeBoundingBox();
  sdSubSharedGeo.computeBoundingSphere();
  const sdDestructTiles = [];  // { kind, idx, x, z, hw, hd, y0, y1, origMat, capMat, plinthMat, collider, proxy, broken }
  const sdSubBlocks = [];      // { x, z, hw, hd, y0, y1, mesh, capMesh, collider, proxy }
  let sdWallInst = null, sdCapInst = null, sdPlinthInst = null;
  let sdCrateInst = null, sdBarrelInst = null, sdBarrelCapInst = null, sdCactusInst = null, sdFlowerInst = null;
  let sdWallMatRef = null, sdWallCapMatRef = null, sdCrateMatRef = null, sdBarrelMatRef = null, sdCactusMatRef = null;
  let sdProxyMatRef = null;

  let built = false;
  let activeMapId = 'map1';
  let builtMapId = null;
  let active = false;
  let graphicsTier = 'balanced';
  let ageClock = 0;
  let matchElapsed = 0;
  let safeHalf = SD_HALF + 0.5;
  let cubeSeq = 1;
  let bushVersion = 0;
  let cachedWalls = null;
  let cachedMapBushes = null;
  let cachedMapBushesVer = -1;

  let bushBoundaryMesh = null;
  let bushPerimeterMesh = null;
  let bushEdgeStalksMesh = null;
  let bushMoundMesh = null;
  let bushSheafMesh = null;
  let bushCoreMesh = null;
  let bushMoundMat = null;
  let stalkFieldMat = null;
  let bushWallMat = null;
  let cutStumpMat = null;
  let cutStemMat = null;
  let waterMapTex = null;
  let waterBumpTex = null;
  let poisonWallTex = null;
  let dustMoteMesh = null;
  let swampSkyDome = null;
  let swampSkyMat = null;

  // Shared Power Box GPU assets (ZERO per-box geometry/material allocations!)
  let boxBodyGeo = null;
  let boxBodyMat = null;
  let boxTrimGeo = null;
  let boxTrimMat = null;
  let boxHpBgGeo = null;
  let boxHpBgMat = null;
  let boxHpFillGeo = null;
  let boxHpFillMat = null;

  // 4 shrinking square poison curtains + outer toxic mist sheets!
  const poisonGroup = new THREE.Group();
  poisonGroup.visible = false;
  root.add(poisonGroup);
  const poisonWalls = [];
  const poisonSheets = [];

  // Inside-bush golden-amber stealth fog rig — crystal-clear up to exact BUSH_VISIBLE_DIST (5.0 m) for 100% symmetric vision!
  const cameraBushRig = new THREE.Group();
  const cameraBushLayers = [
    { r: 4.98, base: 0.14, order: 58 },
    { r: 5.14, base: 0.36, order: 59 },
    { r: 5.32, base: 0.72, order: 60 },
    { r: 5.58, base: 0.99, order: 61 },
  ].map(({ r, base, order }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x6b470c,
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
    if (Math.abs(dx) < 1e-8) {
      if (a.x < minX || a.x > maxX) return null;
    } else {
      let t1 = (minX - a.x) / dx, t2 = (maxX - a.x) / dx;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
    if (Math.abs(dy) < 1e-8) {
      if (a.y < minY || a.y > maxY) return null;
    } else {
      let t1 = (minY - a.y) / dy, t2 = (maxY - a.y) / dy;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
    if (Math.abs(dz) < 1e-8) {
      if (a.z < minZ || a.z > maxZ) return null;
    } else {
      let t1 = (minZ - a.z) / dz, t2 = (maxZ - a.z) / dz;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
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
    const bGeo = buildBushBoundaryGeometry(aliveBushes, 2.55 * 1.15, 0.22);
    if (bGeo && bushWallMat) {
      bushBoundaryMesh = new THREE.Mesh(bGeo, bushWallMat);
      bushBoundaryMesh.raycast = () => {};
      bushBoundaryMesh.frustumCulled = false;
      bushBoundaryMesh.visible = false;
      root.add(bushBoundaryMesh);
    }
    const isArcade = SD_MAPS[activeMapId]?.theme === 'arcade';
    const isMort = (SD_MAPS[activeMapId]?.theme === 'mortuary');
    const perimRes = buildBushPerimeterBorderGeometry(aliveBushes, 0.34);
    if (perimRes?.lineGeo) {
      const pMat = new THREE.LineBasicMaterial({ color: isArcade ? 0x4ade80 : isMort ? 0x5ee8ff : 0xfcd34d, transparent: true, opacity: 0.55 });
      bushPerimeterMesh = new THREE.LineSegments(perimRes.lineGeo, pMat);
      bushPerimeterMesh.raycast = () => {};
      bushPerimeterMesh.visible = false;
      root.add(bushPerimeterMesh);
    }
    if (bushEdgeStalksMesh) updateBushEdgeStalksMesh(bushEdgeStalksMesh, aliveBushes, isArcade ? { hueBase: 0.355, sat: 0.82, lightBase: 0.45 } : isMort ? { hueBase: 0.535, sat: 0.86, lightBase: 0.48 } : { hueBase: 0.11, sat: 0.84, lightBase: 0.48 });
  }

  function setBushCut(b, cut, skipRebuild = false) {
    if (!b || b.cut === cut) return;
    b.cut = cut;
    b.hp = cut ? 0 : SD_BUSH_MAX_HP;
    bushVersion++;
    // Lazy-create cut stump ONLY when a bush is actually destroyed (eliminates ~11,000 idle scene nodes!)
    if (cut && !b.stump && cutStumpMat && cutStemMat) {
      const stump = buildCutBushStumpMesh(cutStumpMat, cutStemMat);
      stump.position.set(b.cx, 0, b.cz);
      stump.rotation.y = (b.idx * 1.13) % (Math.PI * 2);
      stump.matrixAutoUpdate = false;
      stump.updateMatrix();
      root.add(stump);
      b.stump = stump;
    }
    if (b.stump) b.stump.visible = cut;
    if (bushCoreMesh && b.coreMat) {
      bushCoreMesh.setMatrixAt(b.idx, cut ? ZERO_BUSH_MAT : b.coreMat);
      bushCoreMesh.instanceMatrix.needsUpdate = true;
    }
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
      const isArcade = SD_MAPS[activeMapId]?.theme === 'arcade';
      const isMort = SD_MAPS[activeMapId]?.theme === 'mortuary';
      o.fx?.shatterBush?.(p, isArcade ? 0x22c55e : isMort ? 0x22c8f5 : 0xe59d24, 13);
      o.fx?.sparks?.(p, null, 'heal', 9, 3.6);
      o.sound?.('hit', p, 0.42);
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

  function clearBuiltArenaForRebuild() {
    clearBoxesAndCubes(true);
    restoreDestroyedWalls();
    const keepGroups = new Set([tierBalancedGroup, tierHighGroup, sdSubWallGroup, poisonGroup, cameraBushRig]);
    for (const ch of [...root.children]) {
      if (keepGroups.has(ch)) continue;
      root.remove(ch);
      ch.geometry?.dispose?.();
    }
    for (const grp of [tierBalancedGroup, tierHighGroup, sdSubWallGroup]) {
      for (const ch of [...grp.children]) {
        grp.remove(ch);
        ch.geometry?.dispose?.();
      }
    }
    arenaSolids.length = 0;
    arenaColliders.length = 0;
    waterTiles.length = 0;
    bushBoxes.length = 0;
    centerBushIds.length = 0;
    bushGrid.fill(-1);
    spawnPoints.length = 0;
    boxCandidates.length = 0;
    sdDestructTiles.length = 0;
    sdSubBlocks.length = 0;
    dustMoteData.length = 0;
    sdWallInst = sdCapInst = sdPlinthInst = sdCrateInst = sdBarrelInst = sdBarrelCapInst = sdCactusInst = sdFlowerInst = null;
    bushBoundaryMesh = bushPerimeterMesh = bushEdgeStalksMesh = bushMoundMesh = bushSheafMesh = bushCoreMesh = null;
    dustMoteMesh = null;
    swampSkyDome = null;
    swampSkyMat = null;
    cachedWalls = null;
    cachedMapBushes = null;
    cachedMapBushesVer = -1;
    bushVersion++;
  }

  function buildArenaOnce(mapId = activeMapId) {
    const resolvedId = SD_MAPS[mapId] ? mapId : 'map1';
    activeMapId = resolvedId;
    if (built && builtMapId === resolvedId) return;
    if (built) clearBuiltArenaForRebuild();
    built = true;
    builtMapId = resolvedId;
    const mapCfg = SD_MAPS[resolvedId];
    const gridData = mapCfg.grid;
    const isArcade = mapCfg.theme === 'arcade';
    const isMort = mapCfg.theme === 'mortuary' || isArcade;
    for (const l of cameraBushLayers) l.mat.color.setHex(isArcade ? 0x0c4a1e : isMort ? 0x093b56 : 0x6b470c);

    // 1. Rich, realistic procedural PBR textures (diffuse + bump maps) tailored to active map theme!
    const floorTex = isMort ? createMortuaryFloorTextures() : createShowdownFloorTextures();
    const wallTex = isMort ? createCryptWallTextures() : createSandstoneWallTextures();
    const capTex = isMort ? createCryptCapTextures() : createStoneCapTextures();
    const cliffTex = isMort ? createMortuaryCliffTextures() : createCanyonCliffTextures();
    const crateTex = isMort ? createMortuaryCrateTextures() : createWoodCrateTextures();
    const barrelTex = isMort ? createCrimsonStumpTextures() : createWoodBarrelTextures();
    const stumpTopTex = isMort ? createStumpRingTopTexture() : null;
    const cactusTex = isMort ? null : createCactusTextures();
    const lakeTex = (isMort && !isArcade) ? createEmeraldLakeTextures() : createAcidLakeTextures();
    waterMapTex = lakeTex.map;
    waterBumpTex = lakeTex.bumpMap;
    if (!poisonWallTex) poisonWallTex = createToxicSmokeWallTexture();

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex.map, bumpMap: floorTex.bumpMap, bumpScale: 0.14,
      color: isArcade ? 0x7674d6 : isMort ? 0xeadcf7 : 0xf7dfc4, roughness: 0.90, metalness: 0.02,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex.map, bumpMap: wallTex.bumpMap, bumpScale: 0.10,
      color: isArcade ? 0xff70cc : 0xffffff, roughness: isMort ? 0.76 : 0.80, metalness: isMort ? 0.06 : 0.02,
    });
    const wallCapMat = new THREE.MeshStandardMaterial({
      map: capTex.map, bumpMap: capTex.bumpMap, bumpScale: 0.07,
      color: isArcade ? 0xffa6e2 : 0xffffff, roughness: 0.72, metalness: isMort ? 0.06 : 0.02,
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      map: cliffTex.map, bumpMap: cliffTex.bumpMap, bumpScale: 0.12,
      color: isArcade ? 0xd94da8 : isMort ? 0x565285 : 0xc97b52, roughness: 0.88,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      map: lakeTex.map, bumpMap: lakeTex.bumpMap, bumpScale: 0.09,
      color: isArcade ? 0x38bdf8 : isMort ? 0x2ce888 : 0x5bd4ff,
      emissive: isArcade ? 0x0284c7 : isMort ? 0x076b3a : 0x0a5e8f,
      emissiveIntensity: isMort ? 0.44 : 0.36,
      roughness: 0.14, metalness: 0.22,
    });
    const shoreMat = new THREE.MeshStandardMaterial({
      map: capTex.map, bumpMap: capTex.bumpMap, bumpScale: 0.10,
      color: isArcade ? 0x3b3878 : isMort ? 0x263244 : 0xc28658, roughness: 0.82,
    });
    const crateMat = new THREE.MeshStandardMaterial({
      map: crateTex.map, bumpMap: crateTex.bumpMap, bumpScale: 0.18,
      color: isArcade ? 0xd8b4fe : isMort ? 0xebeeff : 0xfbe6cc, roughness: 0.78, metalness: isMort ? 0.16 : 0.08,
    });
    const barrelMat = new THREE.MeshStandardMaterial({
      map: barrelTex.map, bumpMap: barrelTex.bumpMap, bumpScale: 0.18,
      color: isArcade ? 0xff7cc2 : isMort ? 0xffdfea : 0xf2dac0, roughness: 0.78, metalness: isMort ? 0.04 : 0.14,
    });
    const stumpTopMat = isMort
      ? new THREE.MeshStandardMaterial({ map: stumpTopTex?.map || null, bumpMap: stumpTopTex?.bumpMap || null, bumpScale: 0.08, color: 0xf7e6d4, roughness: 0.84 })
      : null;
    const cactusMat = isMort
      ? new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.42, roughness: 0.38, metalness: 0.15 })
      : new THREE.MeshStandardMaterial({
          map: cactusTex.map, bumpMap: cactusTex.bumpMap, bumpScale: 0.15,
          color: 0xe6ffe8, roughness: 0.78, metalness: 0.02,
        });
    const flowerMat = new THREE.MeshStandardMaterial({
      color: isMort ? 0xa3e635 : 0xff3b5c,
      emissive: isMort ? 0x4d7c0f : 0x8a1228,
      emissiveIntensity: isMort ? 0.85 : 0.38,
      roughness: 0.38,
    });
    const borderMat = new THREE.MeshStandardMaterial({
      map: cliffTex.map, bumpMap: cliffTex.bumpMap, bumpScale: 0.16,
      color: isMort ? 0x706ba6 : 0xe6b898, roughness: 0.88,
    });
    const mesaCapMat = new THREE.MeshStandardMaterial({
      map: capTex.map, bumpMap: capTex.bumpMap, bumpScale: 0.12,
      color: isMort ? 0x8f94cc : 0xf5c8a2, roughness: 0.84,
    });

    // Shared Power Box GPU assets (distinct glowing emerald/gold armored energy vault!) — built once!
    if (!boxBodyGeo) {
      const pBoxTex = createPowerBoxTextures();
      boxBodyGeo = new THREE.BoxGeometry(1.75, 1.75, 1.75);
      boxBodyMat = new THREE.MeshStandardMaterial({
        map: pBoxTex.map, bumpMap: pBoxTex.bumpMap, bumpScale: 0.14,
        color: 0xffffff, emissive: 0x166534, emissiveIntensity: 0.42,
        roughness: 0.36, metalness: 0.38,
      });
      boxTrimGeo = new THREE.BoxGeometry(1.86, 0.14, 1.86);
      boxTrimMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, toneMapped: false });
      boxHpBgGeo = new THREE.PlaneGeometry(1.6, 0.22);
      boxHpBgMat = new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.DoubleSide });
      boxHpFillGeo = new THREE.PlaneGeometry(1.52, 0.15);
      boxHpFillMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, toneMapped: false });
    }

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(SD_HALF * 2 + 2, SD_HALF * 2 + 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.matrixAutoUpdate = false;
    floor.updateMatrix();
    floor.updateMatrixWorld(true);
    floor.userData.penetrationResistance = 2.5;
    root.add(floor);
    arenaSolids.push(floor);

    // Outer perimeter stratified canyon walls with crisp world-scaled UVs (unpenetrable)
    const perimH = 9.0;
    for (const [x, z, w, h, d] of [
      [0, -(SD_HALF + 0.8), SD_HALF * 2 + 3.2, perimH, 1.6],
      [0, SD_HALF + 0.8, SD_HALF * 2 + 3.2, perimH, 1.6],
      [-(SD_HALF + 0.8), 0, 1.6, perimH, SD_HALF * 2 + 3.2],
      [SD_HALF + 0.8, 0, 1.6, perimH, SD_HALF * 2 + 3.2],
    ]) {
      const pGeo = scaleBoxWorldUV(new THREE.BoxGeometry(w, h, d), w, h, d, 11.0, 9.0);
      const m = new THREE.Mesh(pGeo, borderMat);
      m.position.set(x, h / 2, z);
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      m.updateMatrixWorld(true);
      m.userData.penetrationResistance = 100;
      root.add(m);
      arenaSolids.push(m);
    }

    // Exact per-tile detached raycast proxies (0 scene nodes, 0 draw calls!) + InstancedMesh visuals (instant 2x2 wall destruction!)
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    sdProxyMatRef = proxyMat;
    sdWallMatRef = wallMat;
    sdWallCapMatRef = wallCapMat;
    sdCrateMatRef = crateMat;
    sdBarrelMatRef = barrelMat;
    sdCactusMatRef = cactusMat;
    const proxyWallGeo = new THREE.BoxGeometry(SD_TILE, 2.75, SD_TILE);
    proxyWallGeo.computeBoundingBox();
    proxyWallGeo.computeBoundingSphere();
    const proxyCrateGeo = new THREE.BoxGeometry(SD_TILE * 0.85, 2.1, SD_TILE * 0.85);
    proxyCrateGeo.computeBoundingBox();
    proxyCrateGeo.computeBoundingSphere();
    const proxyBarrelGeo = new THREE.CylinderGeometry(0.79, 0.74, 2.05, 8);
    proxyBarrelGeo.computeBoundingBox();
    proxyBarrelGeo.computeBoundingSphere();
    const proxyCactusGeo = new THREE.CylinderGeometry(0.55, 0.58, 2.25, 8);
    proxyCactusGeo.computeBoundingBox();
    proxyCactusGeo.computeBoundingSphere();
    const makeRaycastProxy = (geo, x, y, z, resistance) => {
      const pm = new THREE.Mesh(geo, proxyMat);
      pm.position.set(x, y, z);
      pm.visible = false;
      pm.matrixAutoUpdate = false;
      pm.updateMatrix();
      pm.updateMatrixWorld(true);
      pm.userData.penetrationResistance = resistance;
      arenaSolids.push(pm);
      return pm;
    };

    const wallTiles = [];
    const crateTiles = [];
    const barrelTiles = [];
    const cactusTiles = [];
    const waterGeos = [];
    const shoreGeos = [];
    const spawnRingGeos = [];
    const bushTemp = [];

    // Prototype geometries
    const wallProto = new THREE.BoxGeometry(SD_TILE, 2.75, SD_TILE);
    const capProto = new THREE.BoxGeometry(SD_TILE + 0.14, 0.24, SD_TILE + 0.14);
    const plinthProto = new THREE.BoxGeometry(SD_TILE + 0.18, 0.34, SD_TILE + 0.18);
    const waterProto = new THREE.BoxGeometry(SD_TILE, 0.14, SD_TILE);
    const shoreProto = new THREE.BoxGeometry(SD_TILE + 0.26, 0.08, SD_TILE + 0.26);
    const crateProto = new THREE.BoxGeometry(SD_TILE * 0.85, 2.1, SD_TILE * 0.85);
    const barrelProto = (() => {
      if (!isMort) return new THREE.CylinderGeometry(0.79, 0.74, 2.05, 12);
      // Gnarled swamp stump with 4 flared root buttresses baked cleanly into 1 prototype!
      const sp = [];
      const trunkG = new THREE.CylinderGeometry(0.68, 0.88, 1.72, 12);
      sp.push(toNormalizedWorldGeo(trunkG, new THREE.Matrix4().makeTranslation(0, 0, 0)));
      trunkG.dispose();
      const rootG = new THREE.CylinderGeometry(0.16, 0.30, 0.78, 6);
      for (let ri = 0; ri < 4; ri++) {
        const ra = (ri / 4) * Math.PI * 2 + 0.35;
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(ra) * 0.78, -0.58, Math.sin(ra) * 0.78),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(ra) * 0.72, 0, -Math.cos(ra) * 0.72)),
          new THREE.Vector3(1, 1, 1),
        );
        sp.push(toNormalizedWorldGeo(rootG, m));
      }
      rootG.dispose();
      return mergeBucketList(sp);
    })();
    const stumpTopProto = isMort ? new THREE.CylinderGeometry(0.66, 0.66, 0.08, 12) : null;
    const cactusParts = [];
    if (isMort) {
      const stalkA = new THREE.CylinderGeometry(0.18, 0.28, 1.45, 7);
      cactusParts.push(toNormalizedWorldGeo(stalkA, new THREE.Matrix4().compose(
        new THREE.Vector3(-0.22, 0.72, 0.08),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, 0.14)),
        new THREE.Vector3(1, 1, 1),
      )));
      stalkA.dispose();
      const stalkB = new THREE.CylinderGeometry(0.15, 0.24, 1.15, 7);
      cactusParts.push(toNormalizedWorldGeo(stalkB, new THREE.Matrix4().compose(
        new THREE.Vector3(0.24, 0.58, -0.06),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, 0, -0.16)),
        new THREE.Vector3(1, 1, 1),
      )));
      stalkB.dispose();
    } else {
      const stemG = new THREE.CylinderGeometry(0.45, 0.52, 2.1, 10);
      cactusParts.push(toNormalizedWorldGeo(stemG, new THREE.Matrix4().makeTranslation(0, 1.05, 0)));
      stemG.dispose();
      const capG = new THREE.SphereGeometry(0.45, 10, 6);
      cactusParts.push(toNormalizedWorldGeo(capG, new THREE.Matrix4().makeTranslation(0, 2.08, 0)));
      capG.dispose();
      const armG = new THREE.CylinderGeometry(0.24, 0.27, 0.85, 8);
      for (const side of [-1, 1]) {
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(side * 0.56, side > 0 ? 1.38 : 1.08, 0),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, side * -0.22)),
          new THREE.Vector3(1, 1, 1),
        );
        cactusParts.push(toNormalizedWorldGeo(armG, m));
      }
      armG.dispose();
    }
    const cactusMergedProto = mergeBucketList(cactusParts);
    const flowerProto = isMort ? new THREE.OctahedronGeometry(0.24, 0) : new THREE.DodecahedronGeometry(0.30, 0);
    const spawnRingProto = new THREE.RingGeometry(0.95, 1.25, 24);
    spawnRingProto.rotateX(-Math.PI / 2);

    const tmpMat = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3(1, 1, 1);

    for (let r = 0; r < SD_SIZE; r++) {
      const line = gridData[r];
      for (let c = 0; c < SD_SIZE; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const { x, z } = sdTileToWorld(c, r);

        if (ch === 'S') {
          const yaw = Math.atan2(x, z);       // camera looks (-sin, -cos) -> faces center (0, 0)!
          const botYaw = Math.atan2(-x, -z);  // bot mesh looks (+sin, +cos) -> faces center (0, 0)!
          spawnPoints.push({ x, z, yaw, botYaw });
          tmpMat.makeTranslation(x, 0.04, z);
          spawnRingGeos.push(toNormalizedWorldGeo(spawnRingProto, tmpMat));
        } else if (ch === 'P') {
          boxCandidates.push({ id: boxCandidates.length, x, z });
        } else if (ch === 'W') {
          const proxy = makeRaycastProxy(proxyWallGeo, x, 1.375, z, 1.55);
          const collider = { x, z, hw: SD_TILE / 2, hd: SD_TILE / 2, y0: 0, y1: 2.75 };
          arenaColliders.push(collider);
          wallTiles.push({ x, z, collider, proxy });
        } else if (ch === 'A') {
          tmpMat.makeTranslation(x, 0.02, z);
          const wg = toNormalizedWorldGeo(waterProto, tmpMat);
          const posA = wg.attributes.position, uvA = wg.attributes.uv;
          for (let vi = 0; vi < posA.count; vi++) {
            uvA.setXY(vi, posA.getX(vi) / 10.5, posA.getZ(vi) / 10.5);
          }
          waterGeos.push(wg);
          tmpMat.makeTranslation(x, 0.015, z);
          shoreGeos.push(toNormalizedWorldGeo(shoreProto, tmpMat));
          const col = { x, z, hw: SD_TILE / 2, hd: SD_TILE / 2, y0: 0, y1: 1.9, water: true, isWater: true };
          arenaColliders.push(col);
          waterTiles.push({ x, z, hw: SD_TILE / 2, hd: SD_TILE / 2 });
        } else if (ch === 'C') {
          const proxy = makeRaycastProxy(proxyCrateGeo, x, 1.05, z, 0.95);
          const collider = { x, z, hw: SD_TILE * 0.44, hd: SD_TILE * 0.44, y0: 0, y1: 2.1 };
          arenaColliders.push(collider);
          crateTiles.push({ x, z, collider, proxy });
        } else if (ch === 'R') {
          const proxy = makeRaycastProxy(proxyBarrelGeo, x, 1.025, z, 1.05);
          const collider = { x, z, hw: 0.84, hd: 0.84, y0: 0, y1: 2.05 };
          arenaColliders.push(collider);
          barrelTiles.push({ x, z, collider, proxy });
        } else if (ch === 'K') {
          const proxy = makeRaycastProxy(proxyCactusGeo, x, 1.125, z, 1.25);
          const collider = { x, z, hw: 0.54, hd: 0.54, y0: 0, y1: 2.3 };
          arenaColliders.push(collider);
          const yaw = ((r * 7 + c * 13) % 8) * (Math.PI / 4);
          cactusTiles.push({ x, z, yaw, collider, proxy });
        } else if (ch === 'B') {
          const qHalf = SD_TILE * 0.25;
          for (const [qxOff, qzOff] of [[-qHalf, -qHalf], [qHalf, -qHalf], [-qHalf, qHalf], [qHalf, qHalf]]) {
            bushTemp.push({ x: x + qxOff, z: z + qzOff, hw: qHalf, hd: qHalf });
          }
        }
      }
    }

    // Dispose temp non-instanced prototypes
    for (const pg of [waterProto, shoreProto, spawnRingProto]) pg.dispose();

    // Commit ultra-fast InstancedMeshes (1 draw call per obstacle type + 0.001 ms instant wall destruction!)
    if (wallTiles.length) {
      sdWallInst = new THREE.InstancedMesh(wallProto, wallMat, wallTiles.length);
      sdWallInst.castShadow = true; sdWallInst.receiveShadow = true; sdWallInst.raycast = () => {}; sdWallInst.frustumCulled = false;
      sdCapInst = new THREE.InstancedMesh(capProto, wallCapMat, wallTiles.length);
      sdCapInst.receiveShadow = true; sdCapInst.raycast = () => {}; sdCapInst.frustumCulled = false;
      sdPlinthInst = new THREE.InstancedMesh(plinthProto, plinthMat, wallTiles.length);
      sdPlinthInst.receiveShadow = true; sdPlinthInst.raycast = () => {}; sdPlinthInst.frustumCulled = false;
      for (let i = 0; i < wallTiles.length; i++) {
        const t = wallTiles[i];
        const mWall = new THREE.Matrix4().makeTranslation(t.x, 1.375, t.z);
        const mCap = new THREE.Matrix4().makeTranslation(t.x, 2.83, t.z);
        const mPlinth = new THREE.Matrix4().makeTranslation(t.x, 0.17, t.z);
        sdWallInst.setMatrixAt(i, mWall);
        sdCapInst.setMatrixAt(i, mCap);
        sdPlinthInst.setMatrixAt(i, mPlinth);
        sdDestructTiles.push({
          kind: 'W', idx: i, x: t.x, z: t.z, hw: SD_TILE / 2, hd: SD_TILE / 2, y0: 0, y1: 2.75,
          origMat: mWall, capMat: mCap, plinthMat: mPlinth, collider: t.collider, proxy: t.proxy, broken: false,
        });
      }
      sdWallInst.instanceMatrix.needsUpdate = true;
      sdCapInst.instanceMatrix.needsUpdate = true;
      sdPlinthInst.instanceMatrix.needsUpdate = true;
      root.add(sdWallInst);
      tierBalancedGroup.add(sdCapInst);
      tierHighGroup.add(sdPlinthInst);
    }
    if (crateTiles.length) {
      sdCrateInst = new THREE.InstancedMesh(crateProto, crateMat, crateTiles.length);
      sdCrateInst.castShadow = true; sdCrateInst.receiveShadow = true; sdCrateInst.raycast = () => {}; sdCrateInst.frustumCulled = false;
      for (let i = 0; i < crateTiles.length; i++) {
        const t = crateTiles[i];
        const m = new THREE.Matrix4().makeTranslation(t.x, 1.05, t.z);
        sdCrateInst.setMatrixAt(i, m);
        sdDestructTiles.push({
          kind: 'C', idx: i, x: t.x, z: t.z, hw: SD_TILE * 0.44, hd: SD_TILE * 0.44, y0: 0, y1: 2.1,
          origMat: m, collider: t.collider, proxy: t.proxy, broken: false,
        });
      }
      sdCrateInst.instanceMatrix.needsUpdate = true;
      root.add(sdCrateInst);
    }
    if (barrelTiles.length) {
      sdBarrelInst = new THREE.InstancedMesh(barrelProto, barrelMat, barrelTiles.length);
      sdBarrelInst.castShadow = true; sdBarrelInst.receiveShadow = true; sdBarrelInst.raycast = () => {}; sdBarrelInst.frustumCulled = false;
      if (isMort && stumpTopProto && stumpTopMat) {
        sdBarrelCapInst = new THREE.InstancedMesh(stumpTopProto, stumpTopMat, barrelTiles.length);
        sdBarrelCapInst.receiveShadow = true; sdBarrelCapInst.raycast = () => {}; sdBarrelCapInst.frustumCulled = false;
      }
      const bY = isMort ? 0.86 : 1.025;
      for (let i = 0; i < barrelTiles.length; i++) {
        const t = barrelTiles[i];
        const m = new THREE.Matrix4().makeTranslation(t.x, bY, t.z);
        const mCap = isMort ? new THREE.Matrix4().makeTranslation(t.x, 1.72, t.z) : null;
        sdBarrelInst.setMatrixAt(i, m);
        if (sdBarrelCapInst && mCap) sdBarrelCapInst.setMatrixAt(i, mCap);
        sdDestructTiles.push({
          kind: 'R', idx: i, x: t.x, z: t.z, hw: 0.84, hd: 0.84, y0: 0, y1: isMort ? 1.82 : 2.05,
          origMat: m, capMat: mCap, collider: t.collider, proxy: t.proxy, broken: false,
        });
      }
      sdBarrelInst.instanceMatrix.needsUpdate = true;
      root.add(sdBarrelInst);
      if (sdBarrelCapInst) {
        sdBarrelCapInst.instanceMatrix.needsUpdate = true;
        root.add(sdBarrelCapInst);
      }
    }
    if (cactusTiles.length && cactusMergedProto) {
      sdCactusInst = new THREE.InstancedMesh(cactusMergedProto, cactusMat, cactusTiles.length);
      sdCactusInst.receiveShadow = true; sdCactusInst.raycast = () => {}; sdCactusInst.frustumCulled = false;
      sdFlowerInst = new THREE.InstancedMesh(flowerProto, flowerMat, cactusTiles.length);
      sdFlowerInst.raycast = () => {}; sdFlowerInst.frustumCulled = false;
      for (let i = 0; i < cactusTiles.length; i++) {
        const t = cactusTiles[i];
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(t.x, 0, t.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -t.yaw, 0)),
          new THREE.Vector3(1, 1, 1),
        );
        const mf = new THREE.Matrix4().makeTranslation(t.x, isMort ? 1.56 : 2.52, t.z);
        sdCactusInst.setMatrixAt(i, m);
        sdFlowerInst.setMatrixAt(i, mf);
        sdDestructTiles.push({
          kind: 'K', idx: i, x: t.x, z: t.z, hw: 0.54, hd: 0.54, y0: 0, y1: isMort ? 1.65 : 2.3,
          origMat: m, capMat: mf, collider: t.collider, proxy: t.proxy, broken: false,
        });
      }
      sdCactusInst.instanceMatrix.needsUpdate = true;
      sdFlowerInst.instanceMatrix.needsUpdate = true;
      root.add(sdCactusInst, sdFlowerInst);
    }

    const addVisualMerged = (list, material, parentGroup, receiveShadow = false) => {
      const geo = mergeBucketList(list);
      if (!geo) return null;
      const m = new THREE.Mesh(geo, material);
      m.receiveShadow = receiveShadow;
      m.raycast = () => {};
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      parentGroup.add(m);
      return m;
    };
    addVisualMerged(waterGeos, waterMat, root, false);
    addVisualMerged(shoreGeos, shoreMat, tierBalancedGroup, true);
    addVisualMerged(
      spawnRingGeos,
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
      root,
      false,
    );

    // High-tier scattered desert pebbles/small rocks OR mossy swamp cobblestones merged into 1 draw call!
    const rockRng = makeSdRng(5197);
    const rockProto = new THREE.DodecahedronGeometry(0.28, 0);
    const rockGeos = [];
    for (let i = 0; i < (isMort ? 210 : 160); i++) {
      const rx = (rockRng() - 0.5) * (SD_HALF * 1.9);
      const rz = (rockRng() - 0.5) * (SD_HALF * 1.9);
      const sc = 0.55 + rockRng() * 0.95;
      tmpPos.set(rx, 0.08 * sc, rz);
      tmpEuler.set(rockRng() * 3, rockRng() * 6, rockRng() * 3);
      tmpQuat.setFromEuler(tmpEuler);
      tmpScale.set(sc * 1.25, sc * 0.55, sc);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      rockGeos.push(toNormalizedWorldGeo(rockProto, tmpMat));
    }
    tmpScale.set(1, 1, 1);
    rockProto.dispose();
    addVisualMerged(rockGeos, plinthMat, tierHighGroup, true);

    // Map 2 («Тысяча озёр») Swamp Playable-Map High/Balanced Details:
    // Floating lily pads, swamp lotus blossoms, shoreline cattail reeds, & perimeter stone pilasters with glowing swamp lanterns!
    if (isMort) {
      const swRng = makeSdRng(8831);
      const lilyGeos = [];
      const lotusGeos = [];
      const reedStalkGeos = [];
      const reedHeadGeos = [];
      const lilyProto = new THREE.CircleGeometry(0.46, 10, 0.24, Math.PI * 1.84);
      lilyProto.rotateX(-Math.PI / 2);
      const lotusProto = new THREE.OctahedronGeometry(0.16, 0);
      const reedStalkProto = new THREE.CylinderGeometry(0.032, 0.048, 1.35, 5);
      const reedHeadProto = new THREE.CylinderGeometry(0.068, 0.068, 0.34, 6);

      for (let wi = 0; wi < waterTiles.length; wi++) {
        const wt = waterTiles[wi];
        // 1-2 floating lily pads on ~65% of emerald water tiles (Balanced + High)
        if (swRng() < 0.68) {
          const padN = swRng() < 0.45 ? 2 : 1;
          for (let k = 0; k < padN; k++) {
            const lx = wt.x + (swRng() - 0.5) * (SD_TILE * 0.62);
            const lz = wt.z + (swRng() - 0.5) * (SD_TILE * 0.62);
            const lsc = 0.72 + swRng() * 0.62;
            tmpPos.set(lx, 0.115, lz);
            tmpEuler.set(0, swRng() * Math.PI * 2, 0);
            tmpQuat.setFromEuler(tmpEuler);
            tmpScale.set(lsc, 1, lsc);
            tmpMat.compose(tmpPos, tmpQuat, tmpScale);
            lilyGeos.push(toNormalizedWorldGeo(lilyProto, tmpMat));
            // Occasional pale swamp lotus blossom resting on a lily pad (High)
            if (swRng() < 0.26) {
              tmpPos.set(lx, 0.21, lz);
              tmpScale.set(1.05, 0.85, 1.05);
              tmpMat.compose(tmpPos, tmpQuat, tmpScale);
              lotusGeos.push(toNormalizedWorldGeo(lotusProto, tmpMat));
            }
          }
        }
        // Slender cattail reeds tucked on select lake rims (High, visual-only, zero collision!)
        if (swRng() < 0.28) {
          const edgeAng = swRng() * Math.PI * 2;
          const rx = wt.x + Math.cos(edgeAng) * (SD_TILE * 0.44);
          const rz = wt.z + Math.sin(edgeAng) * (SD_TILE * 0.44);
          for (let rc = 0; rc < 3; rc++) {
            const jx = rx + (swRng() - 0.5) * 0.34;
            const jz = rz + (swRng() - 0.5) * 0.34;
            const rh = 0.78 + swRng() * 0.52;
            const tiltX = (swRng() - 0.5) * 0.26;
            const tiltZ = (swRng() - 0.5) * 0.26;
            tmpPos.set(jx, 0.68 * rh, jz);
            tmpEuler.set(tiltX, swRng() * 6, tiltZ);
            tmpQuat.setFromEuler(tmpEuler);
            tmpScale.set(1, rh, 1);
            tmpMat.compose(tmpPos, tmpQuat, tmpScale);
            reedStalkGeos.push(toNormalizedWorldGeo(reedStalkProto, tmpMat));
            if (rc === 0) {
              tmpPos.set(jx + tiltZ * 0.45, 1.18 * rh, jz - tiltX * 0.45);
              tmpScale.set(1, 1, 1);
              tmpMat.compose(tmpPos, tmpQuat, tmpScale);
              reedHeadGeos.push(toNormalizedWorldGeo(reedHeadProto, tmpMat));
            }
          }
        }
      }
      tmpScale.set(1, 1, 1);
      lilyProto.dispose(); lotusProto.dispose(); reedStalkProto.dispose(); reedHeadProto.dispose();

      const lilyMat = new THREE.MeshStandardMaterial({ color: 0x1e8f55, emissive: 0x07361e, emissiveIntensity: 0.25, roughness: 0.62, side: THREE.DoubleSide });
      const lotusMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0x9d4edd, emissiveIntensity: 0.35, roughness: 0.45 });
      const reedMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.82 });
      const cattailMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.90 });
      addVisualMerged(lilyGeos, lilyMat, tierBalancedGroup, false);
      addVisualMerged(lotusGeos, lotusMat, tierHighGroup, false);
      addVisualMerged(reedStalkGeos, reedMat, tierHighGroup, false);
      addVisualMerged(reedHeadGeos, cattailMat, tierHighGroup, false);

      // Perimeter gothic stone pilasters + glowing eerie swamp lanterns framing all 4 arena walls!
      const pilGeos = [];
      const lanternGlassGeos = [];
      const pilProto = new THREE.BoxGeometry(2.2, 10.6, 2.2);
      const lanProto = new THREE.OctahedronGeometry(0.55, 0);
      const step = 18.0;
      const sides = [
        [0, -(SD_HALF + 0.1), 1, 0, 0, 1],
        [0, SD_HALF + 0.1, 1, 0, 0, -1],
        [-(SD_HALF + 0.1), 0, 0, 1, 1, 0],
        [SD_HALF + 0.1, 0, 0, 1, -1, 0],
      ];
      for (const [bx, bz, dx, dz, inX, inZ] of sides) {
        for (let t = -SD_HALF + 12; t <= SD_HALF - 12; t += step) {
          const px = bx + dx * t, pz = bz + dz * t;
          tmpPos.set(px, 5.3, pz);
          tmpQuat.identity();
          tmpScale.set(1, 1, 1);
          tmpMat.compose(tmpPos, tmpQuat, tmpScale);
          pilGeos.push(toNormalizedWorldGeo(pilProto, tmpMat));

          tmpPos.set(px + inX * 1.15, 7.6, pz + inZ * 1.15);
          tmpMat.compose(tmpPos, tmpQuat, tmpScale);
          lanternGlassGeos.push(toNormalizedWorldGeo(lanProto, tmpMat));
        }
      }
      pilProto.dispose(); lanProto.dispose();
      addVisualMerged(pilGeos, wallCapMat, tierBalancedGroup, false);
      addVisualMerged(
        lanternGlassGeos,
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7, toneMapped: false }),
        tierHighGroup,
        false,
      );
    }

    // Golden-amber (Desert) or Spooky Cyan-Blue (Mortuary) Showdown destructible bushes (SD_BUSH_MAX_HP = 600!)
    if (bushTemp.length) {
      const SHEAVES_PER_SUB = 4;
      const QUAD_SIZE = SD_TILE * 0.5;
      const scaleRatio = (SD_TILE / 3.0) * 0.5;
      const SD_BUSH_H_MUL = 1.15;
      const bushHue = isArcade ? 0.355 : isMort ? 0.535 : 0.11;
      const bushSat = isArcade ? 0.82 : isMort ? 0.86 : 0.84;
      const bushCoreGeo = new THREE.BoxGeometry(SD_TILE * 0.46, 1.88 * SD_BUSH_H_MUL, SD_TILE * 0.46);
      const moundGeo = buildOrganicBushMoundGeometry();
      const sheafGeo = buildTuftSheafGeometry();
      bushMoundMat = createStalkFieldMaterial({ isMound: true });
      stalkFieldMat = createStalkFieldMaterial({ isMound: false });
      cutStumpMat = new THREE.MeshStandardMaterial({ color: isArcade ? 0x0d4a1e : isMort ? 0x0b3954 : 0x6b470c, roughness: 0.92 });
      cutStemMat = new THREE.MeshStandardMaterial({ color: isArcade ? 0x16803c : isMort ? 0x1680b0 : 0xb57c16, roughness: 0.85 });

      bushCoreMesh = new THREE.InstancedMesh(bushCoreGeo, bushMoundMat, bushTemp.length);
      bushCoreMesh.raycast = () => {};
      bushCoreMesh.frustumCulled = false;
      bushCoreMesh.visible = graphicsTier === 'ultra';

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
        dummy.scale.set(scaleRatio * 1.05, (0.96 + ((i * 7) % 5) * 0.025) * SD_BUSH_H_MUL, scaleRatio * 1.05);
        dummy.updateMatrix();
        const mMat = dummy.matrix.clone();
        bushMoundMesh.setMatrixAt(i, mMat);
        bCol.setHSL(bushHue + ((i % 5) - 2) * 0.006, bushSat, 0.46 + (i % 3) * 0.03);
        bushMoundMesh.setColorAt(i, bCol);

        dummy.position.set(b.x, 0.94 * SD_BUSH_H_MUL, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        const cMat = dummy.matrix.clone();
        bushCoreMesh.setMatrixAt(i, cMat);
        bushCoreMesh.setColorAt(i, bCol);

        bushBoxes.push({
          id: i, idx: i, x: b.x, z: b.z, cx: b.x, cz: b.z, hw: b.hw, hd: b.hd,
          minX: b.x - b.hw, maxX: b.x + b.hw, minZ: b.z - b.hd, maxZ: b.z + b.hd,
          hp: SD_BUSH_MAX_HP, maxHp: SD_BUSH_MAX_HP, cut: false,
          coreMat: cMat, moundMat: mMat, sheafIndices: [], sheafMats: [], stump: null,
        });

        const gx = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((b.x + SD_HALF) / BUSH_SUB_CELL)));
        const gz = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((b.z + SD_HALF) / BUSH_SUB_CELL)));
        bushGrid[gz * BUSH_GRID_N + gx] = i;
        if (Math.abs(b.x) <= 18.5 && Math.abs(b.z) <= 18.5) centerBushIds.push(i);
      }
      bushCoreMesh.instanceMatrix.needsUpdate = true;
      if (bushCoreMesh.instanceColor) bushCoreMesh.instanceColor.needsUpdate = true;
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
          dummy.scale.set(0.68, 0.84 * SD_BUSH_H_MUL, 0.68);
          dummy.updateMatrix();
          const sm = dummy.matrix.clone();
          b.sheafIndices.push(sIdx);
          b.sheafMats.push(sm);
          bushSheafMesh.setMatrixAt(sIdx, sm);
          bCol.setHSL(bushHue + ((s + bi) % 4) * 0.008, bushSat + 0.02, 0.50 + ((s + bi) % 3) * 0.03);
          bushSheafMesh.setColorAt(sIdx, bCol);
          sIdx++;
        }
      }
      bushSheafMesh.instanceMatrix.needsUpdate = true;
      if (bushSheafMesh.instanceColor) bushSheafMesh.instanceColor.needsUpdate = true;
      root.add(bushCoreMesh, bushMoundMesh, bushSheafMesh);

      const edgeRes = createBushEdgeStalksMesh(bushBoxes, { hueBase: bushHue, sat: bushSat, lightBase: 0.48 });
      bushEdgeStalksMesh = edgeRes?.mesh || null;
      if (bushEdgeStalksMesh) { bushEdgeStalksMesh.scale.y = SD_BUSH_H_MUL; bushEdgeStalksMesh.visible = false; root.add(bushEdgeStalksMesh); }
      bushWallMat = createBushBoundaryWallMaterial(
        isArcade
          ? { bottomCol: 0x083516, midCol: 0x146e2e, topCol: 0x22b84a, maxH: 2.55 * SD_BUSH_H_MUL, fogColor: 0x262056, fogNear: 84, fogFar: 260 }
          : isMort
            ? { bottomCol: 0x052033, midCol: 0x0b4b6e, topCol: 0x1688b8, maxH: 2.55 * SD_BUSH_H_MUL, fogColor: 0x1b3538, fogNear: 84, fogFar: 260 }
            : { bottomCol: 0x3b2505, midCol: 0x6b450b, topCol: 0x9c6812, maxH: 2.55 * SD_BUSH_H_MUL, fogColor: 0xf2bd80, fogNear: 90, fogFar: 280 },
      );
      rebuildBushBoundary();
    }

    // Shrinking Square Poison Cloud Curtains — built ONCE!
    if (poisonWalls.length === 0) {
      const pWallMat = new THREE.MeshBasicMaterial({
        map: poisonWallTex || null,
        color: 0x4ade80,
        transparent: true,
        opacity: 0.84,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      });
      const pSheetMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      for (let i = 0; i < 4; i++) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 7.5), pWallMat);
        wall.position.y = 3.75;
        wall.raycast = () => {};
        poisonGroup.add(wall);
        poisonWalls.push(wall);

        const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pSheetMat);
        sheet.rotation.x = -Math.PI / 2;
        sheet.position.y = 1.6;
        sheet.raycast = () => {};
        poisonGroup.add(sheet);
        poisonSheets.push(sheet);
      }
    }

    // Balanced & High graphics:
    // - Map 1 (Desert): Stratified Outer Canyon Rim Mesas + 40 sunlit dust motes
    // - Map 2 («Тысяча озёр»): Atmospheric Swamp Twilight Sky Dome + Moon + Clouds + Stars,
    //   Outer Swamp Mire & Bog Mist, 40 Gnarled Dead Leafless Swamp Trees outside the arena, & 70 glowing swamp fireflies!
    if (isMort) {
      // 1. Atmospheric Moonlit Swamp Twilight Sky Dome (follows camera, visible on ALL tiers!)
      swampSkyMat = new THREE.ShaderMaterial({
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
          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }
          void main() {
            vec3 d = normalize(vPos);
            float h = clamp(d.y, -0.2, 1.0);
            // Rich swamp twilight gradient: eerie emerald-teal mist horizon -> misty plum -> midnight indigo zenith
            vec3 bogBelow = vec3(0.06, 0.14, 0.15);
            vec3 horizon  = vec3(0.14, 0.34, 0.32);
            vec3 midPlum  = vec3(0.20, 0.15, 0.33);
            vec3 zenith   = vec3(0.05, 0.07, 0.17);
            vec3 col = mix(bogBelow, horizon, smoothstep(-0.12, 0.04, h));
            col = mix(col, midPlum, smoothstep(0.03, 0.30, h));
            col = mix(col, zenith, smoothstep(0.26, 0.82, h));

            // Soft animated drifting moonlit swamp clouds
            if (d.y > 0.01) {
              vec2 uv = d.xz / (d.y + 0.24) * 1.15;
              float drift = uTime * 0.014;
              float c1 = sin(uv.x * 1.6 + drift) * cos(uv.y * 1.3 - drift * 0.7);
              float c2 = sin(uv.x * 3.1 - uv.y * 2.2 + drift * 1.4) * 0.5;
              float c3 = cos(uv.x * 5.2 + uv.y * 4.4 - drift * 0.9) * 0.25;
              float cloud = smoothstep(0.18, 0.82, (c1 + c2 + c3) * 0.5 + 0.42);
              float bandMask = smoothstep(0.02, 0.22, d.y) * (1.0 - smoothstep(0.55, 0.92, d.y));
              vec3 cloudCol = mix(vec3(0.17, 0.36, 0.35), vec3(0.42, 0.36, 0.58), smoothstep(0.05, 0.45, d.y));
              col = mix(col, cloudCol, cloud * bandMask * 0.42);
            }

            // Luminous Full Swamp Moon with subtle maria craters + eerie jade-silver atmospheric halo
            vec3 moonDir = normalize(vec3(-0.38, 0.34, -0.86));
            float mDot = max(dot(d, moonDir), 0.0);
            col += vec3(0.24, 0.58, 0.54) * pow(mDot, 8.0) * 0.34;
            col += vec3(0.62, 0.88, 0.82) * pow(mDot, 55.0) * 0.52;
            float moonDisc = smoothstep(0.9962, 0.9978, mDot);
            if (moonDisc > 0.001) {
              float crater = sin(d.x * 95.0) * cos(d.y * 110.0) * sin(d.z * 88.0);
              vec3 moonSurf = mix(vec3(0.76, 0.88, 0.84), vec3(0.96, 0.99, 0.94), 0.55 + crater * 0.25);
              col = mix(col, moonSurf, moonDisc);
            }

            // Crisp twinkling twilight stars high in the upper dome
            if (d.y > 0.16) {
              vec2 sGrid = floor((d.xz / (d.y + 0.15)) * 78.0);
              float sr = hash21(sGrid);
              if (sr > 0.992) {
                float tw = 0.55 + 0.45 * sin(uTime * (2.2 + sr * 4.0) + sr * 120.0);
                col += vec3(0.76, 0.95, 1.0) * tw * smoothstep(0.16, 0.48, d.y) * 0.85;
              }
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      swampSkyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 20), swampSkyMat);
      swampSkyDome.name = 'SwampSkyDome';
      swampSkyDome.raycast = () => {};
      swampSkyDome.frustumCulled = false;
      swampSkyDome.renderOrder = -5;
      root.add(swampSkyDome);

      // 2. Outer Swamp Bog Mire Ground Plane surrounding the arena (extending to +-225 m!)
      const bogOuterMat = new THREE.MeshStandardMaterial({
        map: lakeTex.map, bumpMap: lakeTex.bumpMap, bumpScale: 0.06,
        color: 0x0b4a33, emissive: 0x04261c, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.18,
      });
      const bogPlane = new THREE.Mesh(new THREE.PlaneGeometry(450, 450), bogOuterMat);
      bogPlane.rotation.x = -Math.PI / 2;
      bogPlane.position.y = -0.14;
      bogPlane.raycast = () => {};
      bogPlane.matrixAutoUpdate = false;
      bogPlane.updateMatrix();
      tierBalancedGroup.add(bogPlane);

      // 3. 40 Gnarled Dead Leafless Swamp Trees («деревья без листочков») outside the arena perimeter!
      const barkTex = createDeadTreeBarkTextures();
      const deadBarkMat = new THREE.MeshStandardMaterial({
        map: barkTex.map, bumpMap: barkTex.bumpMap, bumpScale: 0.22,
        color: 0x7c6e76, roughness: 0.92, metalness: 0.02,
      });
      const treeVariants = [
        buildDeadSwampTreeGeo(1, 18.5),
        buildDeadSwampTreeGeo(2, 22.0),
        buildDeadSwampTreeGeo(3, 15.8),
      ];
      const deadTreeBal = [], deadTreeHigh = [];
      const bogMoundBal = [], bogMoundHigh = [];
      const bogMoundProto = new THREE.DodecahedronGeometry(4.2, 1);
      const tRng = makeSdRng(6113);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2 + (tRng() - 0.5) * 0.08;
        const ca = Math.cos(a), sa = Math.sin(a);
        const maxAxis = Math.max(Math.abs(ca), Math.abs(sa)) || 1;
        // Strictly outside perimeter walls (SD_HALF + 10..44 m) so no branch ever enters the arena!
        const ringPad = (i % 2 === 0 ? 11.5 : 22.0) + tRng() * 19.0;
        const dist = (SD_HALF + ringPad) / maxAxis;
        const tx = ca * dist, tz = sa * dist;
        const sc = 0.82 + tRng() * 0.58;
        const variant = treeVariants[i % treeVariants.length];
        tmpPos.set(tx, -0.1, tz);
        tmpEuler.set(0, tRng() * Math.PI * 2, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(sc, sc * (0.92 + tRng() * 0.28), sc);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        const tg = toNormalizedWorldGeo(variant, tmpMat);

        // Mossy swamp mudbank hummock under each dead tree
        tmpPos.set(tx, -0.45, tz);
        tmpScale.set(sc * 1.45, 0.34, sc * 1.35);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        const mg = toNormalizedWorldGeo(bogMoundProto, tmpMat);

        if (i < 18) { deadTreeBal.push(tg); bogMoundBal.push(mg); }
        else { deadTreeHigh.push(tg); bogMoundHigh.push(mg); }
      }
      tmpScale.set(1, 1, 1);
      bogMoundProto.dispose();
      for (const tv of treeVariants) tv.dispose();

      const mossBankMat = new THREE.MeshStandardMaterial({ color: 0x263b36, roughness: 0.94 });
      addVisualMerged(deadTreeBal, deadBarkMat, tierBalancedGroup, false);
      addVisualMerged(bogMoundBal, mossBankMat, tierBalancedGroup, false);
      addVisualMerged(deadTreeHigh, deadBarkMat, tierHighGroup, false);
      addVisualMerged(bogMoundHigh, mossBankMat, tierHighGroup, false);

      // 4. Low-lying eerie glowing swamp mist bands drifting outside the perimeter walls (High tier)
      const mistMat = new THREE.MeshBasicMaterial({
        color: 0x34d399, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false,
      });
      const mistGeos = [];
      const mistProto = new THREE.PlaneGeometry(34, 6.5);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.18;
        const ca = Math.cos(a), sa = Math.sin(a);
        const maxAxis = Math.max(Math.abs(ca), Math.abs(sa)) || 1;
        const dist = (SD_HALF + 16 + (i % 3) * 10) / maxAxis;
        tmpPos.set(ca * dist, 3.0 + (i % 2) * 1.4, sa * dist);
        tmpEuler.set(0, Math.atan2(-ca, -sa), 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(1, 1, 1);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        mistGeos.push(toNormalizedWorldGeo(mistProto, tmpMat));
      }
      mistProto.dispose();
      addVisualMerged(mistGeos, mistMat, tierHighGroup, false);
    } else {
      const mesaBalBase = [], mesaBalCap = [], mesaHighBase = [], mesaHighCap = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const h = 18 + (i % 4) * 7;
        const w = 16 + (i % 3) * 6;
        const ca = Math.cos(a), sa = Math.sin(a);
        const maxAxis = Math.max(Math.abs(ca), Math.abs(sa)) || 1;
        const dist = (SD_HALF + w * 0.78 + 16 + (i % 3) * 9) / maxAxis;
        const mx = ca * dist, mz = sa * dist;

        const g1 = scaleBoxWorldUV(new THREE.BoxGeometry(w, h, w), w, h, w, 14, 12);
        tmpPos.set(mx, h * 0.5, mz);
        tmpEuler.set(0, a, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        const w1 = toNormalizedWorldGeo(g1, tmpMat);
        g1.dispose();

        const w2s = w * 0.68, h2s = h * 0.35;
        const g2 = scaleBoxWorldUV(new THREE.BoxGeometry(w2s, h2s, w2s), w2s, h2s, w2s, 10, 8);
        tmpPos.set(mx, h + h2s * 0.45, mz);
        tmpEuler.set(0, a + 0.3, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        const w2 = toNormalizedWorldGeo(g2, tmpMat);
        g2.dispose();

        if (i % 2 === 0) { mesaBalBase.push(w1); mesaBalCap.push(w2); }
        else { mesaHighBase.push(w1); mesaHighCap.push(w2); }
      }
      addVisualMerged(mesaBalBase, borderMat, tierBalancedGroup, false);
      addVisualMerged(mesaBalCap, mesaCapMat, tierBalancedGroup, false);
      addVisualMerged(mesaHighBase, borderMat, tierHighGroup, false);
      addVisualMerged(mesaHighCap, mesaCapMat, tierHighGroup, false);
    }

    // 40 sunlit dust motes (Desert) OR 70 glowing emerald-gold & cyan swamp fireflies (Thousand Lakes) in ONE InstancedMesh!
    const moteCount = isMort ? 70 : 40;
    const moteGeo = new THREE.OctahedronGeometry(isMort ? 0.16 : 0.14, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: isMort ? 0xffffff : 0xffe49e, transparent: true, opacity: isMort ? 0.82 : 0.62, toneMapped: false });
    dustMoteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    dustMoteMesh.raycast = () => {};
    dustMoteMesh.frustumCulled = false;
    const fCol = new THREE.Color();
    for (let i = 0; i < moteCount; i++) {
      const bx = ((i * 0.61803) % 1 - 0.5) * (SD_HALF * 1.85);
      const bz = ((i * 0.38196 + 0.19) % 1 - 0.5) * (SD_HALF * 1.85);
      const by = isMort ? (0.85 + (i % 7) * 0.65) : (1.8 + (i % 8) * 1.1);
      dustMoteData.push({ bx, by, bz, phase: i * 0.9 });
      _moteMat.makeTranslation(bx, by, bz);
      dustMoteMesh.setMatrixAt(i, _moteMat);
      if (isMort) {
        fCol.setHex(i % 3 === 0 ? 0x67e8f9 : i % 3 === 1 ? 0xbef264 : 0x5eead4);
        dustMoteMesh.setColorAt(i, fCol);
      }
    }
    dustMoteMesh.instanceMatrix.needsUpdate = true;
    if (dustMoteMesh.instanceColor) dustMoteMesh.instanceColor.needsUpdate = true;
    tierHighGroup.add(dustMoteMesh);

    // Cache static walls once for fast minimap queries
    cachedWalls = arenaColliders.filter((c) => !c.isWater && !c.water && !c.isSdBox && c.hw < 10 && c.hd < 10);
  }

  function clearBoxesAndCubes(deferNotify = false) {
    for (const bx of activeBoxes.values()) {
      bx.mesh.visible = false;
      bx.solid.userData.sdBox = null;
      root.remove(bx.mesh);
      const sIdx = arenaSolids.indexOf(bx.solid);
      if (sIdx >= 0) arenaSolids.splice(sIdx, 1);
      const cIdx = arenaColliders.indexOf(bx.collider);
      if (cIdx >= 0) arenaColliders.splice(cIdx, 1);
    }
    activeBoxes.clear();
    for (const cb of groundCubes.values()) root.remove(cb.mesh);
    groundCubes.clear();
    cubeCounts.clear();
    if (!deferNotify) o.onBoxesChanged?.();
  }

  function spawnBoxById(id, hp = SD_BOX_HP, deferNotify = false) {
    const cand = boxCandidates[id];
    if (!cand || activeBoxes.has(id)) return null;
    const grp = new THREE.Group();
    grp.position.set(cand.x, 0, cand.z);
    const body = new THREE.Mesh(boxBodyGeo, boxBodyMat);
    body.position.y = 0.875;
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.penetrationResistance = 1.4;
    // Glowing neon-green energy cap rim on top so Power Boxes stand out instantly from brown crates!
    const trim = new THREE.Mesh(boxTrimGeo, boxTrimMat);
    trim.position.y = 1.78;
    trim.raycast = () => {};

    // Floating HP bar above the Power Box (shared geo/mat)
    const hpBg = new THREE.Mesh(boxHpBgGeo, boxHpBgMat);
    hpBg.position.set(0, 2.28, 0);
    hpBg.raycast = () => {};
    const hpFill = new THREE.Mesh(boxHpFillGeo, boxHpFillMat);
    hpFill.position.set(0, 2.28, 0.01);
    hpFill.raycast = () => {};
    const hpGroup = new THREE.Group();
    hpGroup.add(hpBg, hpFill);
    grp.add(body, trim, hpGroup);
    root.add(grp);
    grp.updateMatrixWorld(true);

    const collider = { x: cand.x, z: cand.z, hw: 0.95, hd: 0.95, y0: 0, y1: 1.85, isSdBox: true, boxId: id };
    const boxObj = { id, x: cand.x, z: cand.z, hp, maxHp: SD_BOX_HP, mesh: grp, solid: body, hpGroup, hpFill, collider };
    body.userData.sdBox = boxObj;
    activeBoxes.set(id, boxObj);
    arenaSolids.push(body);
    arenaColliders.push(collider);
    if (!deferNotify) o.onBoxesChanged?.();
    updateBoxHpVisual(boxObj);
    return boxObj;
  }

  function updateBoxHpVisual(bx) {
    const f = Math.max(0.001, Math.min(1, bx.hp / bx.maxHp));
    bx.hpFill.scale.x = f;
    bx.hpFill.position.x = -(1 - f) * 0.76;
    bx.hpGroup.visible = bx.hp < bx.maxHp;
  }

  function removeBoxById(id, dropCube = false, deferNotify = false) {
    const bx = activeBoxes.get(id);
    if (!bx) return;
    bx.mesh.visible = false;
    bx.solid.userData.sdBox = null;
    root.remove(bx.mesh);
    const sIdx = arenaSolids.indexOf(bx.solid);
    if (sIdx >= 0) arenaSolids.splice(sIdx, 1);
    const cIdx = arenaColliders.indexOf(bx.collider);
    if (cIdx >= 0) arenaColliders.splice(cIdx, 1);
    activeBoxes.delete(id);
    if (!deferNotify) o.onBoxesChanged?.();
    o.fx?.sparks?.(new THREE.Vector3(bx.x, 0.9, bx.z), null, 'battery', 16, 4.5);
    o.sound?.('boom', new THREE.Vector3(bx.x, 0.9, bx.z), 0.55);
    if (dropCube && !o.isGuest?.()) {
      spawnCube(bx.x, bx.z);
    }
  }

  function damageBox(boxOrId, dmg, syncMp = true) {
    if (!active || !Number.isFinite(dmg) || dmg <= 0) return false;
    const id = typeof boxOrId === 'number' ? boxOrId : boxOrId?.id;
    const bx = activeBoxes.get(id);
    if (!bx) return false;
    if (syncMp && o.isGuest?.()) {
      o.send?.({ t: 'sdBoxDmg', id, n: Number(dmg.toFixed(1)) });
      // Optimistic visual feedback on guest
      bx.hp = Math.max(1, bx.hp - dmg);
      updateBoxHpVisual(bx);
      o.fx?.sparks?.(new THREE.Vector3(bx.x, 1.0, bx.z), null, 'hit', 5, 2.5);
      return true;
    }
    bx.hp = Math.max(0, bx.hp - dmg);
    updateBoxHpVisual(bx);
    o.fx?.sparks?.(new THREE.Vector3(bx.x, 1.0, bx.z), null, 'hit', 6, 2.8);
    if (bx.hp <= 0) {
      removeBoxById(id, true);
      return true;
    }
    return true;
  }

  function damageBoxesInRadius(center, radius, dmg, syncMp = true) {
    if (!active || !center || radius <= 0 || dmg <= 0) return 0;
    let hits = 0;
    for (const bx of [...activeBoxes.values()]) {
      if (Math.hypot(bx.x - center.x, bx.z - center.z) <= radius + 0.95) {
        damageBox(bx.id, dmg, syncMp);
        hits++;
      }
    }
    return hits;
  }

  function spawnCube(x, z, explicitId = null) {
    const id = explicitId != null ? explicitId : cubeSeq++;
    if (groundCubes.has(id)) return groundCubes.get(id);
    const mesh = createPowerCubeMesh();
    mesh.position.set(x, 0, z);
    root.add(mesh);
    const cb = { id, x, z, mesh, age: 0 };
    groundCubes.set(id, cb);
    return cb;
  }

  function removeCube(id) {
    const cb = groundCubes.get(id);
    if (!cb) return;
    root.remove(cb.mesh);
    groundCubes.delete(id);
  }

  function awardCube(uid, cubeId) {
    removeCube(cubeId);
    const next = (cubeCounts.get(uid) || 0) + 1;
    cubeCounts.set(uid, next);
    o.onCubePicked?.(uid, next);
  }

  function receiveBoxDamage(id, dmg) {
    if (!active || o.isGuest?.()) return;
    damageBox(Number(id), Number(dmg), false);
  }

  function receiveCubePickup(uid, cubeId) {
    if (!active || o.isGuest?.()) return;
    if (!groundCubes.has(cubeId)) return;
    awardCube(uid, cubeId);
  }

  function onFighterEliminated(uid, x, z) {
    if (!active || o.isGuest?.()) return;
    const had = cubeCounts.get(uid) || 0;
    const dropCount = Math.max(1, Math.min(5, Math.floor(had / 2) + 1));
    for (let i = 0; i < dropCount; i++) {
      const a = (i / dropCount) * Math.PI * 2;
      const r = dropCount === 1 ? 0 : 0.95;
      const cx = THREE.MathUtils.clamp(x + Math.cos(a) * r, -(SD_HALF - 1.5), SD_HALF - 1.5);
      const cz = THREE.MathUtils.clamp(z + Math.sin(a) * r, -(SD_HALF - 1.5), SD_HALF - 1.5);
      spawnCube(cx, cz);
    }
  }

  function getCubes(uid) {
    return cubeCounts.get(uid) || 0;
  }

  function getStatMultipliers(uid) {
    const n = getCubes(uid);
    const m = 1 + n * SD_CUBE_BONUS;
    return { cubes: n, hpMul: m, dmgMul: m, healMul: m };
  }

  function isInPoison(pos) {
    if (!active || !pos || matchElapsed < SD_POISON_DELAY) return false;
    return Math.abs(pos.x) > safeHalf || Math.abs(pos.z) > safeHalf;
  }

  function updatePoisonVisuals(dt) {
    const activeGas = matchElapsed >= SD_POISON_DELAY;
    poisonGroup.visible = activeGas;
    if (!activeGas) return;
    if (poisonWallTex) poisonWallTex.offset.x = (ageClock * 0.08) % 1;
    const sh = Math.max(0.05, safeHalf);
    const span = Math.max(0.1, sh * 2);
    // 4 inner curtains framing the safe square
    poisonWalls[0].position.set(0, 3.75, -sh); poisonWalls[0].rotation.y = 0; poisonWalls[0].scale.set(span, 1, 1);
    poisonWalls[1].position.set(0, 3.75, sh);  poisonWalls[1].rotation.y = Math.PI; poisonWalls[1].scale.set(span, 1, 1);
    poisonWalls[2].position.set(-sh, 3.75, 0); poisonWalls[2].rotation.y = Math.PI / 2; poisonWalls[2].scale.set(span, 1, 1);
    poisonWalls[3].position.set(sh, 3.75, 0);  poisonWalls[3].rotation.y = -Math.PI / 2; poisonWalls[3].scale.set(span, 1, 1);
    // 4 outer ground-to-eye green mist sheets covering poisoned zones
    const padOut = Math.max(0.1, SD_HALF - sh);
    poisonSheets[0].position.set(0, 1.4, -(sh + padOut * 0.5)); poisonSheets[0].scale.set(SD_HALF * 2, padOut, 1);
    poisonSheets[1].position.set(0, 1.4, sh + padOut * 0.5);    poisonSheets[1].scale.set(SD_HALF * 2, padOut, 1);
    poisonSheets[2].position.set(-(sh + padOut * 0.5), 1.4, 0); poisonSheets[2].scale.set(padOut, span, 1);
    poisonSheets[3].position.set(sh + padOut * 0.5, 1.4, 0);    poisonSheets[3].scale.set(padOut, span, 1);
  }

  function restoreDestroyedWalls() {
    let dirtyWall = false, dirtyCrate = false, dirtyBarrel = false, dirtyCactus = false;
    for (let i = sdSubBlocks.length - 1; i >= 0; i--) {
      const sb = sdSubBlocks[i];
      if (sb.mesh) sdSubWallGroup.remove(sb.mesh);
      if (sb.capMesh) sdSubWallGroup.remove(sb.capMesh);
      const sIdx = arenaSolids.indexOf(sb.proxy);
      if (sIdx >= 0) arenaSolids.splice(sIdx, 1);
      const cIdx = arenaColliders.indexOf(sb.collider);
      if (cIdx >= 0) arenaColliders.splice(cIdx, 1);
    }
    sdSubBlocks.length = 0;

    let anyRestored = false;
    for (let i = 0; i < sdDestructTiles.length; i++) {
      const t = sdDestructTiles[i];
      if (!t.broken) continue;
      t.broken = false;
      anyRestored = true;
      if (t.kind === 'W') {
        sdWallInst?.setMatrixAt(t.idx, t.origMat);
        sdCapInst?.setMatrixAt(t.idx, t.capMat);
        sdPlinthInst?.setMatrixAt(t.idx, t.plinthMat);
        dirtyWall = true;
      } else if (t.kind === 'C') {
        sdCrateInst?.setMatrixAt(t.idx, t.origMat); dirtyCrate = true;
      } else if (t.kind === 'R') {
        sdBarrelInst?.setMatrixAt(t.idx, t.origMat);
        if (sdBarrelCapInst && t.capMat) sdBarrelCapInst.setMatrixAt(t.idx, t.capMat);
        dirtyBarrel = true;
      } else if (t.kind === 'K') {
        sdCactusInst?.setMatrixAt(t.idx, t.origMat);
        sdFlowerInst?.setMatrixAt(t.idx, t.capMat);
        dirtyCactus = true;
      }
      if (!arenaColliders.includes(t.collider)) arenaColliders.push(t.collider);
      if (!arenaSolids.includes(t.proxy)) arenaSolids.push(t.proxy);
    }
    if (dirtyWall) {
      if (sdWallInst) sdWallInst.instanceMatrix.needsUpdate = true;
      if (sdCapInst) sdCapInst.instanceMatrix.needsUpdate = true;
      if (sdPlinthInst) sdPlinthInst.instanceMatrix.needsUpdate = true;
    }
    if (dirtyCrate && sdCrateInst) sdCrateInst.instanceMatrix.needsUpdate = true;
    if (dirtyBarrel) {
      if (sdBarrelInst) sdBarrelInst.instanceMatrix.needsUpdate = true;
      if (sdBarrelCapInst) sdBarrelCapInst.instanceMatrix.needsUpdate = true;
    }
    if (dirtyCactus) {
      if (sdCactusInst) sdCactusInst.instanceMatrix.needsUpdate = true;
      if (sdFlowerInst) sdFlowerInst.instanceMatrix.needsUpdate = true;
    }
    if (anyRestored) {
      cachedWalls = arenaColliders.filter((c) => !c.isWater && !c.water && !c.isSdBox && c.hw < 10 && c.hd < 10);
      bushVersion++;
    }
  }

  function destroyWallsInRadius(center, radius) {
    if (!active || !center || !Number.isFinite(radius) || radius <= 0) return 0;
    const cx = center.x, cz = center.z;
    let destroyed = 0;
    let dirtyWall = false, dirtyCrate = false, dirtyBarrel = false, dirtyCactus = false;

    const isArcade = SD_MAPS[activeMapId]?.theme === 'arcade';
    const isMort = SD_MAPS[activeMapId]?.theme === 'mortuary';
    const subColHex = isArcade ? 0xff70cc : isMort ? 0x7278a8 : 0xb87648;
    let shatterBurstCount = 0;
    const MAX_SHATTER_BURSTS = 3;

    // 1. Destroy already-split sub-blocks inside blast radius
    for (let i = sdSubBlocks.length - 1; i >= 0; i--) {
      const sb = sdSubBlocks[i];
      if (!circleOverlapsAABB(cx, cz, radius, sb.x, sb.z, sb.hw, sb.hd)) continue;
      if (sb.mesh) sdSubWallGroup.remove(sb.mesh);
      if (sb.capMesh) sdSubWallGroup.remove(sb.capMesh);
      const sIdx = arenaSolids.indexOf(sb.proxy);
      if (sIdx >= 0) arenaSolids.splice(sIdx, 1);
      const cIdx = arenaColliders.indexOf(sb.collider);
      if (cIdx >= 0) arenaColliders.splice(cIdx, 1);
      sdSubBlocks.splice(i, 1);
      destroyed++;
      if (shatterBurstCount < MAX_SHATTER_BURSTS) {
        shatterBurstCount++;
        const sp = new THREE.Vector3(sb.x, sb.y1 * 0.5, sb.z);
        o.fx?.shatterWall?.(sp, [sb.hw * 2, sb.y1 - sb.y0, sb.hd * 2], subColHex, 6, true);
        o.fx?.sparks?.(sp, null, 'wall', 4, 4.6);
      }
    }

    // 2. Subdivide intact tiles overlapping blast radius into 4 quadrants (2x2); erase quadrants inside radius!
    for (let i = 0; i < sdDestructTiles.length; i++) {
      const t = sdDestructTiles[i];
      if (t.broken || !circleOverlapsAABB(cx, cz, radius, t.x, t.z, t.hw, t.hd)) continue;
      t.broken = true;
      if (t.kind === 'W') {
        sdWallInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        sdCapInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        sdPlinthInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        dirtyWall = true;
      } else if (t.kind === 'C') {
        sdCrateInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT); dirtyCrate = true;
      } else if (t.kind === 'R') {
        sdBarrelInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        sdBarrelCapInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        dirtyBarrel = true;
      } else if (t.kind === 'K') {
        sdCactusInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        sdFlowerInst?.setMatrixAt(t.idx, ZERO_BUSH_MAT);
        dirtyCactus = true;
      }
      const sIdx = arenaSolids.indexOf(t.proxy);
      if (sIdx >= 0) arenaSolids.splice(sIdx, 1);
      const cIdx = arenaColliders.indexOf(t.collider);
      if (cIdx >= 0) arenaColliders.splice(cIdx, 1);

      // Small round obstacles (cacti/barrels/stumps) vanish cleanly; boxy walls & crates subdivide into 2x2 sub-blocks!
      if (t.kind === 'K' || t.kind === 'R') {
        destroyed++;
        if (shatterBurstCount < MAX_SHATTER_BURSTS) {
          shatterBurstCount++;
          const tp = new THREE.Vector3(t.x, t.y1 * 0.5, t.z);
          const smallCol = t.kind === 'K' ? (isMort ? 0x38bdf8 : 0x2ea043) : (isMort ? 0xa33258 : 0x8f5b34);
          o.fx?.shatterWall?.(tp, [t.hw * 2, t.y1 - t.y0, t.hd * 2], smallCol, 6, true);
          o.fx?.sparks?.(tp, null, 'wall', 4, 4.6);
        }
        continue;
      }

      const h = t.y1 - t.y0;
      const mat = t.kind === 'W' ? sdWallMatRef : sdCrateMatRef;
      const penRes = t.kind === 'W' ? 1.55 : 0.95;
      const colHex = t.kind === 'W' ? subColHex : (isMort ? 0x5c6294 : 0xc68a4c);
      const subs = subdivideWallFootprint(t);
      for (const sb of subs) {
        if (circleOverlapsAABB(cx, cz, radius, sb.x, sb.z, sb.hw, sb.hd)) {
          destroyed++;
          if (shatterBurstCount < MAX_SHATTER_BURSTS) {
            shatterBurstCount++;
            const sp = new THREE.Vector3(sb.x, h * 0.5, sb.z);
            o.fx?.shatterWall?.(sp, [sb.hw * 2, h, sb.hd * 2], colHex, 6, true);
            o.fx?.sparks?.(sp, null, 'wall', 4, 4.6);
          }
        } else {
          // Shared unit BoxGeometry scaled per sub-block (zero GPU allocation/dispose freeze!) + castShadow=false!
          const mesh = new THREE.Mesh(sdSubSharedGeo, mat);
          mesh.position.set(sb.x, h * 0.5, sb.z);
          mesh.scale.set(sb.hw * 2, h, sb.hd * 2);
          mesh.castShadow = false;
          mesh.receiveShadow = true;
          mesh.raycast = () => {};
          mesh.matrixAutoUpdate = false;
          mesh.updateMatrix();
          sdSubWallGroup.add(mesh);

          let capMesh = null;
          if (t.kind === 'W' && sdWallCapMatRef) {
            capMesh = new THREE.Mesh(sdSubSharedGeo, sdWallCapMatRef);
            capMesh.position.set(sb.x, h + 0.08, sb.z);
            capMesh.scale.set(sb.hw * 2 + 0.08, 0.22, sb.hd * 2 + 0.08);
            capMesh.raycast = () => {};
            capMesh.matrixAutoUpdate = false;
            capMesh.updateMatrix();
            sdSubWallGroup.add(capMesh);
          }

          const proxy = new THREE.Mesh(sdSubSharedGeo, sdProxyMatRef);
          proxy.position.set(sb.x, h * 0.5, sb.z);
          proxy.scale.set(sb.hw * 2, h, sb.hd * 2);
          proxy.visible = false;
          proxy.matrixAutoUpdate = false;
          proxy.updateMatrix();
          proxy.updateMatrixWorld(true);
          proxy.userData.penetrationResistance = penRes;

          const collider = { x: sb.x, z: sb.z, hw: sb.hw, hd: sb.hd, y0: t.y0, y1: t.y1, isSubBlock: true };
          arenaSolids.push(proxy);
          arenaColliders.push(collider);
          sdSubBlocks.push({ x: sb.x, z: sb.z, hw: sb.hw, hd: sb.hd, y0: t.y0, y1: t.y1, mesh, capMesh, collider, proxy });
        }
      }
    }

    if (dirtyWall) {
      if (sdWallInst) sdWallInst.instanceMatrix.needsUpdate = true;
      if (sdCapInst) sdCapInst.instanceMatrix.needsUpdate = true;
      if (sdPlinthInst) sdPlinthInst.instanceMatrix.needsUpdate = true;
    }
    if (dirtyCrate && sdCrateInst) sdCrateInst.instanceMatrix.needsUpdate = true;
    if (dirtyBarrel) {
      if (sdBarrelInst) sdBarrelInst.instanceMatrix.needsUpdate = true;
      if (sdBarrelCapInst) sdBarrelCapInst.instanceMatrix.needsUpdate = true;
    }
    if (dirtyCactus) {
      if (sdCactusInst) sdCactusInst.instanceMatrix.needsUpdate = true;
      if (sdFlowerInst) sdFlowerInst.instanceMatrix.needsUpdate = true;
    }
    if (destroyed > 0) {
      cachedWalls = arenaColliders.filter((c) => !c.isWater && !c.water && !c.isSdBox && c.hw < 10 && c.hd < 10);
      bushVersion++;
      o.onBoxesChanged?.();
    }
    return destroyed;
  }

  function resetMatchState() {
    matchElapsed = 0;
    safeHalf = SD_HALF + 0.5;
    cubeSeq = 1;
    restoreDestroyedWalls();
    clearBoxesAndCubes(true);
    poisonGroup.visible = false;
    let restored = false;
    for (const b of bushBoxes) {
      if (b.cut) { setBushCut(b, false, true); restored = true; }
      else b.hp = SD_BUSH_MAX_HP;
    }
    if (restored) rebuildBushBoundary();
    // Authoritative 70% Power Box spawn roll on Solo / MP Host — defer sync until ALL boxes spawned (1 rebuild instead of 36!)
    if (!o.isGuest?.()) {
      for (const cand of boxCandidates) {
        if (Math.random() < SD_BOX_SPAWN_PROB) {
          spawnBoxById(cand.id, SD_BOX_HP, true);
        }
      }
    }
    o.onBoxesChanged?.();
  }

  function update(dt) {
    if (!active) return null;
    ageClock += dt;
    const isGuestClient = !!o.isGuest?.();
    if (!isGuestClient) {
      matchElapsed += dt;
      if (matchElapsed < SD_POISON_DELAY) {
        safeHalf = SD_HALF + 0.5;
      } else {
        const frac = Math.min(1, (matchElapsed - SD_POISON_DELAY) / SD_POISON_SHRINK_DUR);
        safeHalf = Math.max(0, SD_HALF * (1 - frac));
      }
    }
    updatePoisonVisuals(dt);

    // Subtle organic turquoise lake caustic shimmer
    if (waterMapTex) {
      waterMapTex.offset.set((ageClock * 0.018) % 1, (ageClock * 0.012) % 1);
      if (waterBumpTex) waterBumpTex.offset.set((-ageClock * 0.014) % 1, (ageClock * 0.020) % 1);
    }

    const camP = o.camera?.position;
    if (swampSkyMat?.uniforms?.uTime) swampSkyMat.uniforms.uTime.value = ageClock;
    if (swampSkyDome && camP) swampSkyDome.position.set(camP.x, 0, camP.z);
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

    if (graphicsTier === 'high' && dustMoteMesh) {
      for (let i = 0; i < dustMoteData.length; i++) {
        const dm = dustMoteData[i];
        _moteMat.makeTranslation(
          dm.bx + Math.sin(ageClock * 0.9 + dm.phase) * 0.9,
          dm.by + Math.cos(ageClock * 1.1 + dm.phase) * 0.4,
          dm.bz,
        );
        dustMoteMesh.setMatrixAt(i, _moteMat);
      }
      dustMoteMesh.instanceMatrix.needsUpdate = true;
    }

    // Billboard Power Box HP bars toward camera
    if (camP) {
      for (const bx of activeBoxes.values()) {
        if (bx.hpGroup.visible) bx.hpGroup.lookAt(camP);
      }
    }

    // Animate Power Cubes & check pickups (Host + Guest + Bots!)
    const localU = o.localUid?.() || 'local';
    const localAlive = !!o.playerAlive?.();
    for (const cb of [...groundCubes.values()]) {
      cb.age += dt;
      cb.mesh.userData.box.rotation.y += dt * 2.2;
      cb.mesh.userData.box.position.y = 0.55 + Math.sin(ageClock * 3.8 + cb.id) * 0.12;
      cb.mesh.userData.glow.position.y = cb.mesh.userData.box.position.y;
      if (cb.age < 0.18) continue;

      // Local player pickup
      if (localAlive && camP && Math.hypot(camP.x - cb.x, camP.z - cb.z) <= SD_CUBE_PICKUP_R) {
        if (isGuestClient) {
          o.send?.({ t: 'sdCubePick', id: cb.id });
          removeCube(cb.id);
        } else {
          awardCube(localU, cb.id);
        }
        continue;
      }
      if (!isGuestClient) {
        // Remote human pickups on host
        let picked = false;
        for (const r of o.remotes?.() || []) {
          if (!r?.alive || (!r.eye && !r.g)) continue;
          const rx = r.eye ? r.eye.x : r.g.position.x;
          const rz = r.eye ? r.eye.z : r.g.position.z;
          if (Math.hypot(rx - cb.x, rz - cb.z) <= SD_CUBE_PICKUP_R) {
            awardCube(r.id, cb.id);
            picked = true;
            break;
          }
        }
        if (picked) continue;
        // Bot pickups on host
        for (const b of o.bots || []) {
          if (!b?.alive) continue;
          if (Math.hypot(b.g.position.x - cb.x, b.g.position.z - cb.z) <= SD_CUBE_PICKUP_R) {
            awardCube(`bot_${b.index}`, cb.id);
            break;
          }
        }
      }
    }

    // Apply 50 DPS poison damage outside safe square!
    if (matchElapsed >= SD_POISON_DELAY) {
      if (localAlive && camP && isInPoison(camP)) {
        o.onLocalPoisonDamage?.(SD_POISON_DPS * dt);
      }
      if (!isGuestClient) {
        for (const b of o.bots || []) {
          if (b?.alive && isInPoison(b.g.position)) {
            o.onBotPoisonDamage?.(b, SD_POISON_DPS * dt);
          }
        }
      }
    }

    return {
      elapsed: matchElapsed,
      poisonStartsIn: Math.max(0, SD_POISON_DELAY - matchElapsed),
      safeHalf,
      localCubes: getCubes(localU),
      inPoison: !!(localAlive && camP && isInPoison(camP)),
    };
  }

  // Ultra-fast O(activeBoxes <= 36) query for per-frame bot Power Box shooting (avoids full getBotObjective!)
  function getNearestSafeBox(pos, maxDist = 11.0) {
    if (!active || !pos || activeBoxes.size === 0) return null;
    let best = null, bestD = maxDist;
    for (const bx of activeBoxes.values()) {
      if (isInPoison(bx)) continue;
      const d = Math.hypot(bx.x - pos.x, bx.z - pos.z);
      if (d < bestD) { bestD = d; best = bx; }
    }
    return best ? { box: best, dist: bestD } : null;
  }

  function getBotObjective(b, enemies = []) {
    if (!active || !b?.alive) return null;
    const p = b.g.position;
    const isMelee = b.heroBot === 'bibi';
    const bMaxHp = b.maxHealth || 300;
    const lowHp = b.health < bMaxHp * 0.44;
    const margin = Math.max(2.0, safeHalf - 4.8);

    // 1. Urgent: escape poison cloud or shrinking edge well before taking ticks!
    if (matchElapsed >= SD_POISON_DELAY && (Math.abs(p.x) > margin || Math.abs(p.z) > margin)) {
      return {
        kind: 'safe',
        x: THREE.MathUtils.clamp(p.x * 0.5, -margin * 0.68, margin * 0.68),
        z: THREE.MathUtils.clamp(p.z * 0.5, -margin * 0.68, margin * 0.68),
        urgent: true,
      };
    }

    // 2. Grab nearest safe dropped Power Cube!
    let bestCube = null, bestCD = isMelee ? 19 : 24;
    for (const cb of groundCubes.values()) {
      if (isInPoison(cb)) continue;
      const d = Math.hypot(cb.x - p.x, cb.z - p.z);
      if (d < bestCD) { bestCD = d; bestCube = cb; }
    }
    if (bestCube) return { kind: 'cube', x: bestCube.x, z: bestCube.z, urgent: true };

    // Interior depth score (0..8): counts uncut bush neighbors around cell (cx, cz).
    // cardinal === 4 means ALL 4 orthogonal neighbors are uncut bushes => bot stands 100% INSIDE the bush, zero body poking out!
    const bushInteriorDepth = (bb) => {
      if (!bb || bb.cut) return { cardinal: 0, diag: 0 };
      const gx = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((bb.cx + SD_HALF) / BUSH_SUB_CELL)));
      const gz = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((bb.cz + SD_HALF) / BUSH_SUB_CELL)));
      const hasUncut = (x, z) => {
        if (x < 0 || x >= BUSH_GRID_N || z < 0 || z >= BUSH_GRID_N) return false;
        const id = bushGrid[z * BUSH_GRID_N + x];
        return id >= 0 && !bushBoxes[id].cut;
      };
      let cardinal = 0;
      if (hasUncut(gx + 1, gz)) cardinal++;
      if (hasUncut(gx - 1, gz)) cardinal++;
      if (hasUncut(gx, gz + 1)) cardinal++;
      if (hasUncut(gx, gz - 1)) cardinal++;
      let diag = 0;
      if (hasUncut(gx + 1, gz + 1)) diag++;
      if (hasUncut(gx - 1, gz + 1)) diag++;
      if (hasUncut(gx + 1, gz - 1)) diag++;
      if (hasUncut(gx - 1, gz - 1)) diag++;
      return { cardinal, diag };
    };

    // Fast spatially-bounded helper to pick a FULLY INTERIOR uncut safe golden bush (zero body sticking out!)
    const findSafeBush = (centerOnly, maxDist = 45, minDistFromSelf = 0) => {
      let bestDeep = null, bestDeepScore = Infinity;
      let bestAny = null, bestAnyScore = Infinity;
      const seed = (b.index || 0) * 1.7 + Math.floor(ageClock / 4) * 2.9;
      const evalCell = (bb) => {
        if (!bb || bb.cut || isInPoison(bb)) return;
        if (Math.abs(bb.cx) > margin || Math.abs(bb.cz) > margin) return;
        const d = Math.hypot(bb.cx - p.x, bb.cz - p.z);
        if (d > maxDist || d < minDistFromSelf) return;
        const depth = bushInteriorDepth(bb);
        const jitter = ((Math.sin(bb.id * 12.9898 + seed) + 1) * 4.2);
        // Strictly prioritize interior cells with all 4 cardinal neighbors intact so bot never protrudes!
        if (depth.cardinal === 4) {
          const sc = d - depth.diag * 1.1 + jitter;
          if (sc < bestDeepScore) { bestDeepScore = sc; bestDeep = bb; }
        }
        const edgePenalty = (4 - depth.cardinal) * 14 + (4 - depth.diag) * 2.5;
        const scAny = d + edgePenalty + jitter;
        if (scAny < bestAnyScore) { bestAnyScore = scAny; bestAny = bb; }
      };
      if (centerOnly) {
        for (let k = 0; k < centerBushIds.length; k++) evalCell(bushBoxes[centerBushIds[k]]);
        return bestDeep || bestAny;
      }
      const gx0 = Math.max(0, Math.floor((p.x - maxDist + SD_HALF) / BUSH_SUB_CELL));
      const gx1 = Math.min(BUSH_GRID_N - 1, Math.floor((p.x + maxDist + SD_HALF) / BUSH_SUB_CELL));
      const gz0 = Math.max(0, Math.floor((p.z - maxDist + SD_HALF) / BUSH_SUB_CELL));
      const gz1 = Math.min(BUSH_GRID_N - 1, Math.floor((p.z + maxDist + SD_HALF) / BUSH_SUB_CELL));
      for (let gz = gz0; gz <= gz1; gz++) {
        const rowOff = gz * BUSH_GRID_N;
        for (let gx = gx0; gx <= gx1; gx++) {
          const id = bushGrid[rowOff + gx];
          if (id >= 0) evalCell(bushBoxes[id]);
        }
      }
      return bestDeep || bestAny;
    };

    // Connected interior patrol waypoint inside the bot's current large uncut bush cluster!
    const pickBushPatrolPoint = () => {
      const gx0 = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((p.x + SD_HALF) / BUSH_SUB_CELL)));
      const gz0 = Math.max(0, Math.min(BUSH_GRID_N - 1, Math.floor((p.z + SD_HALF) / BUSH_SUB_CELL)));
      const startId = bushGrid[gz0 * BUSH_GRID_N + gx0];
      if (startId < 0 || bushBoxes[startId].cut) return null;
      // Bounded BFS inside the same uncut bush patch (max 85 cells) to collect deep-interior patrol candidates!
      const visited = new Set([startId]);
      const queue = [[gx0, gz0]];
      const deepCands = [];
      const fallbackCands = [];
      while (queue.length && visited.size < 85) {
        const [cx, cz] = queue.shift();
        const cid = bushGrid[cz * BUSH_GRID_N + cx];
        const bb = bushBoxes[cid];
        if (!bb.cut && !isInPoison(bb) && Math.abs(bb.cx) <= margin && Math.abs(bb.cz) <= margin) {
          const dSelf = Math.hypot(bb.cx - p.x, bb.cz - p.z);
          if (dSelf >= 2.6) {
            const depth = bushInteriorDepth(bb);
            if (depth.cardinal === 4) deepCands.push(bb);
            else if (depth.cardinal >= 3) fallbackCands.push(bb);
          }
        }
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, nz = cz + dz;
          if (nx < 0 || nx >= BUSH_GRID_N || nz < 0 || nz >= BUSH_GRID_N) continue;
          const nid = bushGrid[nz * BUSH_GRID_N + nx];
          if (nid >= 0 && !visited.has(nid) && !bushBoxes[nid].cut) {
            visited.add(nid);
            queue.push([nx, nz]);
          }
        }
      }
      const pool = deepCands.length ? deepCands : fallbackCands;
      if (!pool.length) return null;
      // Prefer points 3.5..10 m away so Bibi actively sweeps across the entire large bush searching for hidden foes!
      const farPool = pool.filter((bb) => Math.hypot(bb.cx - p.x, bb.cz - p.z) >= 3.5);
      const list = farPool.length ? farPool : pool;
      return list[Math.floor(Math.random() * list.length)];
    };

    // 3. Low HP: duck into a nearby safe bush to stay out of damage for 4 s and trigger 7%/s regen!
    if (lowHp) {
      const hideBush = findSafeBush(isMelee, 28) || findSafeBush(false, 28);
      if (hideBush) {
        return { kind: 'hide', x: hideBush.cx, z: hideBush.cz, urgent: true };
      }
    }

    // 4. MELEE BOT (Bibi) STRATEGY: rush the central golden bush arena, break center Power Boxes,
    //    ambush ONLY visibly detected foes (NEVER wallhack/bush-hack through bushes beyond 5.0 m!), and sit inside center bushes!
    const botEyePt = new THREE.Vector3(p.x, (p.y || 0) + 1.35, p.z);
    if (isMelee) {
      let nearFoe = null, nearFoeD = 11.5;
      for (const e of enemies) {
        if (!e || isInPoison(e)) continue;
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (d >= nearFoeD) continue;
        if (obscureBush(botEyePt, new THREE.Vector3(e.x, (e.y ?? 1.5), e.z))) continue;
        nearFoeD = d; nearFoe = e;
      }
      if (nearFoe) return { kind: 'hunt', x: nearFoe.x, z: nearFoe.z, urgent: true };

      let centerBox = null, centerBoxD = Infinity;
      let closeBox = null, closeBoxD = 4.2;
      for (const bx of activeBoxes.values()) {
        if (isInPoison(bx)) continue;
        const d = Math.hypot(bx.x - p.x, bx.z - p.z);
        if (Math.abs(bx.x) <= 13.5 && Math.abs(bx.z) <= 13.5 && d < centerBoxD) {
          centerBoxD = d; centerBox = bx;
        }
        if (d < closeBoxD) {
          closeBoxD = d; closeBox = bx;
        }
      }
      const targetBox = closeBox || centerBox;
      if (targetBox) {
        return { kind: 'box', box: targetBox, x: targetBox.x, z: targetBox.z, dist: Math.hypot(targetBox.x - p.x, targetBox.z - p.z), urgent: false };
      }

      // Active inside-bush patrolling: NEVER stand still on the edge of a bush!
      // Stay strictly in interior cells AND actively patrol through the uncut bush to sweep for hidden enemies!
      const inBushNow = isInBush(p);
      if (inBushNow) {
        const curPt = b._bushPatrol;
        const curStillValid = curPt &&
          ageClock < curPt.until &&
          !isInPoison(curPt) &&
          isInBush(curPt) &&
          Math.hypot(curPt.x - p.x, curPt.z - p.z) > 1.35;
        if (curStillValid) {
          return { kind: 'bush_patrol', x: curPt.x, z: curPt.z, urgent: false };
        }
        const nextInterior = pickBushPatrolPoint() || findSafeBush(true, 160, 2.5) || findSafeBush(false, 45, 2.5);
        if (nextInterior) {
          b._bushPatrol = { x: nextInterior.cx, z: nextInterior.cz, until: ageClock + 3.2 + Math.random() * 1.8 };
          return { kind: 'bush_patrol', x: nextInterior.cx, z: nextInterior.cz, urgent: false };
        }
      }
      const campBush = findSafeBush(true, 160) || findSafeBush(false, 65);
      if (campBush) {
        b._bushPatrol = { x: campBush.cx, z: campBush.cz, until: ageClock + 4.5 };
        return { kind: 'bush_patrol', x: campBush.cx, z: campBush.cz, urgent: false };
      }
    }

    // 5. RANGED BOTS: farm safe Power Boxes, then actively stalk & flank opponents!
    let bestBox = null, bestBD = 38;
    for (const bx of activeBoxes.values()) {
      if (isInPoison(bx)) continue;
      const d = Math.hypot(bx.x - p.x, bx.z - p.z);
      if (d < bestBD) { bestBD = d; bestBox = bx; }
    }
    if (bestBox) return { kind: 'box', box: bestBox, x: bestBox.x, z: bestBox.z, dist: bestBD, urgent: false };

    let huntFoe = null, huntD = Infinity;
    for (const e of enemies) {
      if (!e || isInPoison(e)) continue;
      if (obscureBush(botEyePt, new THREE.Vector3(e.x, (e.y ?? 1.5), e.z))) continue;
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d < huntD) { huntD = d; huntFoe = e; }
    }
    if (huntFoe) {
      const ang = Math.atan2(p.z - huntFoe.z, p.x - huntFoe.x) + ((b.index % 2 === 0 ? 1 : -1) * 0.45);
      const keepDist = 11.5;
      const tx = THREE.MathUtils.clamp(huntFoe.x + Math.cos(ang) * keepDist, -margin, margin);
      const tz = THREE.MathUtils.clamp(huntFoe.z + Math.sin(ang) * keepDist, -margin, margin);
      return { kind: 'hunt', x: tx, z: tz, urgent: false };
    }

    const roamR = Math.min(margin * 0.65, 22);
    const ang = (b.index * 1.9 + Math.floor(ageClock / 7) * 0.85);
    return { kind: 'roam', x: Math.cos(ang) * roamR, z: Math.sin(ang) * roamR, urgent: false };
  }

  // O(1) spatial grid bush containment lookup (checks 1..4 cells instead of scanning 2,192 bushes!)
  function isInBush(pos) {
    if (!active || !pos) return false;
    if (pos.y !== undefined && pos.y > 2.45 * 1.15) return false;
    const gx0 = Math.max(0, Math.floor((pos.x - 0.15 + SD_HALF) / BUSH_SUB_CELL));
    const gx1 = Math.min(BUSH_GRID_N - 1, Math.floor((pos.x + 0.15 + SD_HALF) / BUSH_SUB_CELL));
    const gz0 = Math.max(0, Math.floor((pos.z - 0.15 + SD_HALF) / BUSH_SUB_CELL));
    const gz1 = Math.min(BUSH_GRID_N - 1, Math.floor((pos.z + 0.15 + SD_HALF) / BUSH_SUB_CELL));
    for (let gz = gz0; gz <= gz1; gz++) {
      const rowOff = gz * BUSH_GRID_N;
      for (let gx = gx0; gx <= gx1; gx++) {
        const id = bushGrid[rowOff + gx];
        if (id < 0) continue;
        const b = bushBoxes[id];
        if (!b.cut && pos.x >= b.minX - 0.15 && pos.x <= b.maxX + 0.15 && pos.z >= b.minZ - 0.15 && pos.z <= b.maxZ + 0.15) return true;
      }
    }
    return false;
  }

  // Fast 2D DDA grid raymarch across bushGrid (checks ~10 cells instead of 2,192 boxes -> ~150x faster!)
  function traverseBushSegment(a, b, onBush) {
    const maxY = 2.35 * 1.15;
    if (a.y > maxY && b.y > maxY) return;
    if (a.y < 0 && b.y < 0) return;
    const ax = (a.x + SD_HALF) / BUSH_SUB_CELL;
    const az = (a.z + SD_HALF) / BUSH_SUB_CELL;
    const bx = (b.x + SD_HALF) / BUSH_SUB_CELL;
    const bz = (b.z + SD_HALF) / BUSH_SUB_CELL;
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
      if (gx >= 0 && gx < BUSH_GRID_N && gz >= 0 && gz < BUSH_GRID_N) {
        const id = bushGrid[gz * BUSH_GRID_N + gx];
        if (id >= 0) {
          const box = bushBoxes[id];
          if (!box.cut && segIntersectsBox3D(a, b, box.minX, box.maxX, 0, maxY, box.minZ, box.maxZ) !== null) {
            if (onBush(box)) return;
          }
        }
      }
      if (gx === endX && gz === endZ) break;
      if (tMaxX < tMaxZ) {
        gx += stepX;
        tMaxX += tDeltaX;
      } else {
        gz += stepZ;
        tMaxZ += tDeltaZ;
      }
    }
  }

  function obscureBush(a, b) {
    if (!active || !a || !b) return false;
    const ddx = a.x - b.x, ddy = a.y - b.y, ddz = a.z - b.z;
    if (ddx * ddx + ddy * ddy + ddz * ddz < BUSH_VISIBLE_DIST * BUSH_VISIBLE_DIST) return false;
    let blocked = false;
    traverseBushSegment(a, b, () => { blocked = true; return true; });
    return blocked;
  }

  function damageBushesInRadius(center, radius, dmg, syncMp = true) {
    if (!active || !center || radius <= 0 || dmg <= 0) return 0;
    const r2 = radius * radius;
    const gx0 = Math.max(0, Math.floor((center.x - radius + SD_HALF) / BUSH_SUB_CELL));
    const gx1 = Math.min(BUSH_GRID_N - 1, Math.floor((center.x + radius + SD_HALF) / BUSH_SUB_CELL));
    const gz0 = Math.max(0, Math.floor((center.z - radius + SD_HALF) / BUSH_SUB_CELL));
    const gz1 = Math.min(BUSH_GRID_N - 1, Math.floor((center.z + radius + SD_HALF) / BUSH_SUB_CELL));
    let hitCount = 0;
    const hitIds = [];
    for (let gz = gz0; gz <= gz1; gz++) {
      const rowOff = gz * BUSH_GRID_N;
      for (let gx = gx0; gx <= gx1; gx++) {
        const id = bushGrid[rowOff + gx];
        if (id < 0) continue;
        const b = bushBoxes[id];
        if (b.cut) continue;
        const cx = THREE.MathUtils.clamp(center.x, b.minX, b.maxX);
        const cz = THREE.MathUtils.clamp(center.z, b.minZ, b.maxZ);
        if ((center.x - cx) ** 2 + (center.z - cz) ** 2 <= r2) {
          applyBushDamage(b, dmg, new THREE.Vector3(b.cx, 0.65, b.cz));
          hitIds.push(b.id);
          hitCount++;
        }
      }
    }
    if (syncMp && hitIds.length && o.isGuest?.()) o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
    return hitCount;
  }

  function damageBushesAlongSegment(from, to, dmg, syncMp = true) {
    if (!active || !from || !to || dmg <= 0) return 0;
    let hitCount = 0;
    const hitIds = [];
    traverseBushSegment(from, to, (b) => {
      applyBushDamage(b, dmg, new THREE.Vector3(b.cx, 0.65, b.cz));
      hitIds.push(b.id);
      hitCount++;
      return false;
    });
    if (syncMp && hitIds.length && o.isGuest?.()) o.send?.({ t: 'bushDmg', ids: hitIds, n: Number(dmg.toFixed(1)) });
    return hitCount;
  }

  function setGraphics(tier = 'balanced') {
    graphicsTier = tier;
    tierBalancedGroup.visible = tier === 'balanced' || tier === 'high';
    tierHighGroup.visible = tier === 'high';
    if (bushMoundMesh) bushMoundMesh.visible = tier !== 'ultra';
    if (bushSheafMesh) bushSheafMesh.visible = tier !== 'ultra';
    if (bushCoreMesh) bushCoreMesh.visible = tier === 'ultra';
  }

  function getNetState() {
    if (!active) return null;
    const bx = [];
    for (const b of activeBoxes.values()) bx.push([b.id, Math.round(b.hp)]);
    const cu = [];
    for (const c of groundCubes.values()) cu.push([c.id, Number(c.x.toFixed(2)), Number(c.z.toFixed(2))]);
    const cb = {};
    for (const [uid, cnt] of cubeCounts.entries()) cb[uid] = cnt;
    const br = [];
    for (const b of bushBoxes) if (b.cut) br.push(b.id);
    return {
      el: Number(matchElapsed.toFixed(1)),
      sh: Number(safeHalf.toFixed(2)),
      bx,
      cu,
      cb,
      br,
    };
  }

  function applyNetState(st) {
    if (!st || !active) return;
    if (Number.isFinite(st.el)) matchElapsed = st.el;
    if (Number.isFinite(st.sh)) safeHalf = st.sh;

    if (Array.isArray(st.bx)) {
      const wantIds = new Set();
      let boxTopologyChanged = false;
      for (const [id, hp] of st.bx) {
        wantIds.add(id);
        const existing = activeBoxes.get(id);
        if (existing) {
          existing.hp = hp;
          updateBoxHpVisual(existing);
        } else {
          spawnBoxById(id, hp, true);
          boxTopologyChanged = true;
        }
      }
      for (const id of [...activeBoxes.keys()]) {
        if (!wantIds.has(id)) {
          removeBoxById(id, false, true);
          boxTopologyChanged = true;
        }
      }
      if (boxTopologyChanged) o.onBoxesChanged?.();
    }
    if (Array.isArray(st.cu)) {
      const wantC = new Set();
      for (const [id, x, z] of st.cu) {
        wantC.add(id);
        if (!groundCubes.has(id)) spawnCube(x, z, id);
      }
      for (const id of [...groundCubes.keys()]) {
        if (!wantC.has(id)) removeCube(id);
      }
    }
    if (st.cb && typeof st.cb === 'object') {
      for (const [uid, cnt] of Object.entries(st.cb)) {
        const prev = cubeCounts.get(uid) || 0;
        const n = Number(cnt) || 0;
        cubeCounts.set(uid, n);
        if (n > prev) o.onCubePicked?.(uid, n);
      }
    }
    if (Array.isArray(st.br)) {
      const cutSet = new Set(st.br);
      let ch = false;
      for (const b of bushBoxes) {
        const w = cutSet.has(b.id);
        if (b.cut !== w) { setBushCut(b, w, true); ch = true; }
      }
      if (ch) rebuildBushBoundary();
    }
  }

  function isInWater(x, z, pad = 0.42) {
    if (!active) return false;
    for (const w of waterTiles) {
      if (Math.abs(x - w.x) < w.hw + pad && Math.abs(z - w.z) < w.hd + pad) return true;
    }
    return false;
  }

  function isDryFreeSpace(x, z, pad = 0.46) {
    if (Math.abs(x) > SD_HALF - pad - 0.25 || Math.abs(z) > SD_HALF - pad - 0.25) return false;
    for (const w of waterTiles) {
      if (Math.abs(x - w.x) < w.hw + pad && Math.abs(z - w.z) < w.hd + pad) return false;
    }
    for (const c of arenaColliders) {
      if (c.isWater || c.water) continue;
      if (Math.abs(x - c.x) < c.hw + pad + 0.06 && Math.abs(z - c.z) < c.hd + pad + 0.06) return false;
    }
    return true;
  }

  function pushOutOfWater(x, z, pad = 0.46) {
    if (!active || !isInWater(x, z, pad)) return null;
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
    return { x: 0, z: 0 };
  }

  function getMapFeatures() {
    if (cachedMapBushesVer !== bushVersion || !cachedMapBushes) {
      cachedMapBushes = [];
      for (let i = 0; i < bushBoxes.length; i++) {
        const b = bushBoxes[i];
        if (!b.cut) cachedMapBushes.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ });
      }
      cachedMapBushesVer = bushVersion;
    }
    const boxes = [];
    for (const b of activeBoxes.values()) boxes.push({ x: b.x, z: b.z });
    const cubes = [];
    for (const c of groundCubes.values()) cubes.push({ x: c.x, z: c.z });
    return {
      mapId: activeMapId,
      theme: SD_MAPS[activeMapId]?.theme || 'desert',
      halfW: SD_HALF,
      halfL: SD_HALF,
      bushVersion,
      walls: cachedWalls || [],
      water: waterTiles,
      bushes: cachedMapBushes,
      boxes,
      cubes,
      safeHalf: matchElapsed >= SD_POISON_DELAY ? safeHalf : SD_HALF + 1,
    };
  }

  function activate(tier = 'balanced', mapId = 'map1') {
    buildArenaOnce(SD_MAPS[mapId] ? mapId : 'map1');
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
  }

  return {
    activate,
    deactivate,
    setGraphics,
    resetMatchState,
    update,
    getSpawnPoints: () => spawnPoints,
    getArenaGeometry: () => ({ solids: arenaSolids, colliders: arenaColliders }),
    getBoxMeshes: () => [...activeBoxes.values()].map((b) => b.solid),
    getActiveBoxes: () => [...activeBoxes.values()],
    getNearestSafeBox,
    damageBox,
    damageBoxesInRadius,
    receiveBoxDamage,
    receiveCubePickup,
    onFighterEliminated,
    getCubes,
    getStatMultipliers,
    isInPoison,
    getSafeHalf: () => safeHalf,
    pushOutOfWater,
    getBotObjective,
    isInBush,
    obscureBush,
    damageBushesInRadius,
    damageBushesAlongSegment,
    receiveBushDamage,
    destroyWallsInRadius,
    getNetState,
    applyNetState,
    getMapFeatures,
    getState: () => ({
      mapId: activeMapId,
      theme: SD_MAPS[activeMapId]?.theme || 'desert',
      elapsed: matchElapsed,
      safeHalf,
      boxCount: activeBoxes.size,
      candidateCount: boxCandidates.length,
      cubeCount: groundCubes.size,
      spawnCount: spawnPoints.length,
      bushMaxHp: SD_BUSH_MAX_HP,
      solidCount: arenaSolids.length,
    }),
  };
}
