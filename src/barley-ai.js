// Smart Coordinated Team AI brains for ALL THREE Enemy Hero Bots in Solo Gem Grab:
// 1. BARLEY (Left Flank Artillery & Primary Gem Carrier: Revolver charge-vs-spam, Q Molotov, X Overcharge)
// 2. 6luX4  (Right Flank Assassin / Pinch Sprayer: M4-S full-auto spray, Q Pink Gravity Orb, X Pink Confusion Mask)
// 3. NOVA   (Center Controller / Smoke Anchor: SMG Вихрь-35, Q Hollow Purple Smoke zoning + sitting in smoke, X Gravity Pulse 20 m)
// Features:
// - 2.4x passive ability charge rate (-20% from 3.0x)
// - Distinct flank lanes + coordinated crystal claiming (NO 3-bots-on-1-pixel clumping!)
// - Guaranteed team-wide sprint rotation to spread-out Red base cover when Red holds 10+ winning crystals
// - Full Wallhack (WH) aggro hunt when Blue holds 10+ winning crystals (shoot through bushes/smokes, rush player!)
// - Adaptive imitation policy driven by the live player behavior learner!

export const HERO_BOT_PASSIVE_CHARGE_MULT = 2.04; // -15% from 2.4x
export const WH_PING_PERIOD = 1.0;    // Pulsed WH ping once every 1.0 second
export const WH_PING_DURATION = 0.1;  // Live WH window lasts 1/10 second (0.10 s) per ping

// Three Bot Difficulty Levels based on delayed-aim reaction lag & angular aim-slew speed:
// - Easy:   0.36 s tracking lag, 2.2 rad/s aim slew
// - Medium: 0.16 s tracking lag, 2.8 rad/s aim slew
// - Hard:   0.08 s tracking lag, 3.4 rad/s aim slew (sharp tracking, but must physically slew aim & wait post-aim delay!)
export const BOT_FIRE_REACT_DELAY = 0.27; // Halved from 0.54 s for snappy, fair firefights across all difficulties!
export const BOT_DIFFICULTIES = {
  easy: { id: 'easy', label: 'ЛЁГКИЕ', aimDelay: 0.34, turnRate: 2.8 },
  medium: { id: 'medium', label: 'СРЕДНИЕ', aimDelay: 0.16, turnRate: 3.1 },
  hard: { id: 'hard', label: 'СЛОЖНЫЕ', aimDelay: 0.08, turnRate: 3.5 },
};

export function botAimDelayForDifficulty(diff) {
  return (BOT_DIFFICULTIES[diff] || BOT_DIFFICULTIES.medium).aimDelay;
}

export function botTurnRateForDifficulty(diff) {
  return (BOT_DIFFICULTIES[diff] || BOT_DIFFICULTIES.medium).turnRate;
}

export const BARLEY_BOT_MAX_CHARGE = 2.02;
export const BARLEY_BOT_MAG = 10;
export const BARLEY_BOT_FIRE_INTERVAL = 0.96; // +0.7 s delay between shots (0.26 -> 0.96 s)

export const LUX_BOT_MAG = 30;
export const LUX_BOT_FIRE_INTERVAL = 0.105;
export const LUX_BOT_DAMAGE = 15;
export const LUX_BOT_RELOAD = 2.25;
export const LUX_BOT_ULT_RADIUS = 16.4;

export const NOVA_BOT_MAG = 35;
export const NOVA_BOT_FIRE_INTERVAL = 0.085;
export const NOVA_BOT_DAMAGE = 10;
export const NOVA_BOT_RELOAD = 1.9;
export const NOVA_BOT_ULT_RADIUS = 20.0;
export const NOVA_BOT_ULT_DAMAGE = 80;

export const HERO_RETREAT_ANCHORS = {
  barley: { x: -12.0, z: 34.5 }, // Left defensive flank behind Red cover
  '6luX4': { x: 1.5, z: 33.8 },  // Center-right anchor behind Red 5-tile stone wall
  nova: { x: 13.5, z: 34.5 },    // Right defensive flank (smoked by Nova!)
};

// Mirror retreat anchor cleanly for Blue (-Z base) vs Red (+Z base) teams!
export function retreatAnchorFor(heroId, team = 'red') {
  const base = HERO_RETREAT_ANCHORS[heroId] || HERO_RETREAT_ANCHORS.barley;
  return team === 'blue' ? { x: -base.x, z: -base.z } : { x: base.x, z: base.z };
}

// Friend Match 3v3 Gem Grab ally roster: default Nova + Barley; if player picked Nova or Barley, swap that slot to 6luX4!
export function pickTeamBotHeroes(playerHero) {
  if (playerHero === 'nova') return ['6luX4', 'barley'];
  if (playerHero === 'barley') return ['nova', '6luX4'];
  return ['nova', 'barley'];
}

export function barleyRevolverDamage(charge) {
  const c = Math.max(0, Math.min(1, Number(charge) || 0));
  return Math.round((50 + 110 * c) * 0.85); // -15% revolver damage (43..136)
}

export function barleyShouldCharge({ dist, enemyHp, ultActive, currentCharge = 0, losBreaking = false }) {
  if (ultActive) {
    return { mode: 'spam_ult', fire: true, effectiveCharge: 1.0, targetCharge: 0 };
  }
  if (enemyHp <= 85 || dist < 9.5) {
    return { mode: 'spam', fire: true, effectiveCharge: currentCharge, targetCharge: 0 };
  }
  const targetCharge = dist < 17.5 ? 0.62 : 0.95;
  if (currentCharge >= targetCharge || (losBreaking && currentCharge >= 0.28)) {
    return { mode: 'release', fire: true, effectiveCharge: currentCharge, targetCharge };
  }
  return { mode: 'charge', fire: false, effectiveCharge: currentCharge, targetCharge };
}

// Own team has 10+ crystals AND strictly leads enemy team -> ALL team hero bots sprint back to own base!
export function shouldTeamRotateToBase({ teamRedGems = 0, teamBlueGems = 0, team = 'red' }) {
  const own = team === 'blue' ? teamBlueGems : teamRedGems;
  const foe = team === 'blue' ? teamRedGems : teamBlueGems;
  return own >= 10 && own > foe;
}

// If enemy team started winning (>= 10 and leading), check if own gems + floor gems > enemy gems:
// If YES -> skip rushing the enemy and immediately scoop the loose crystals on the floor to steal the lead!
export function shouldCollectFloorToOvertake({ teamRedGems = 0, teamBlueGems = 0, looseCount = 0, team = 'red' }) {
  const own = team === 'blue' ? teamBlueGems : teamRedGems;
  const foe = team === 'blue' ? teamRedGems : teamBlueGems;
  return foe >= 10 && foe > own && looseCount > 0 && own + looseCount > foe;
}

// Enemy team has 10+ crystals AND strictly leads own team AND floor gems alone aren't enough -> PULSED WH HUNT!
export function shouldWallhackHuntPlayer({ teamRedGems = 0, teamBlueGems = 0, playerAlive = false, looseCount = 0, team = 'red' }) {
  const own = team === 'blue' ? teamBlueGems : teamRedGems;
  const foe = team === 'blue' ? teamRedGems : teamBlueGems;
  if (!playerAlive || foe < 10 || foe <= own) return false;
  if (shouldCollectFloorToOvertake({ teamRedGems, teamBlueGems, looseCount, team })) return false;
  return true;
}

// Coordinates loose crystal claims across Barley, 6luX4, and Nova so they NEVER clump onto 1 gem!
// - 1 loose gem: assigned ONLY to the best single carrier (Barley preferred if alive & within 26 m, else closest hero).
// - Multiple loose gems: each hero claims a DIFFERENT crystal closest to their own flank!
export function assignHeroGemTargets(heroEntries, looseGems) {
  const out = new Map();
  if (!Array.isArray(looseGems) || looseGems.length === 0 || !Array.isArray(heroEntries) || heroEntries.length === 0) {
    return out;
  }
  const usedGemIds = new Set();
  // Priority order: Barley (designated primary gem carrier) -> Nova (center controller) -> 6luX4 (right flank assassin)
  const rank = { barley: 0, nova: 1, '6luX4': 2 };
  const sorted = [...heroEntries].sort((a, b) => (rank[a.heroId] ?? 9) - (rank[b.heroId] ?? 9));

  if (looseGems.length === 1) {
    const g = looseGems[0];
    // Pick Barley if he is reasonably close, otherwise whoever is closest to the lone gem
    let best = sorted[0];
    let bestScore = Infinity;
    for (const h of sorted) {
      const d = Math.hypot(g.x - h.pos.x, g.z - h.pos.z);
      const score = h.heroId === 'barley' ? d * 0.72 : h.heroId === 'nova' ? d * 0.92 : d * 1.08;
      if (score < bestScore) { bestScore = score; best = h; }
    }
    if (best) out.set(best.heroId, { x: g.x, z: g.z });
    return out;
  }

  // Multiple loose gems (e.g. player died & dropped crystals!): assign distinct gems to each hero!
  for (const h of sorted) {
    let bestGem = null;
    let bestD = Infinity;
    for (const g of looseGems) {
      if (usedGemIds.has(g.id)) continue;
      const d = Math.hypot(g.x - h.pos.x, g.z - h.pos.z);
      if (d < bestD) { bestD = d; bestGem = g; }
    }
    if (bestGem) {
      usedGemIds.add(bestGem.id);
      out.set(h.heroId, { x: bestGem.x, z: bestGem.z });
    }
  }
  return out;
}

// ── 1. BARLEY AI (LEFT FLANK ARTILLERY & PRIMARY GEM CARRIER) ──
export function barleySelectGoal({
  pos,
  health,
  maxHealth = 300,
  myGems = 0,
  team = 'red',
  teamRedGems = 0,
  teamBlueGems = 0,
  playerPos = null,
  playerAlive = false,
  playerGems = 0,
  assignedGem = null,
  nearestGem = null,
  nearestMedkit = null,
  looseCount = 0,
  retreatPos = null,
  policy = null,
  clock = 0,
}) {
  const s = team === 'blue' ? -1 : 1;
  const foeGems = team === 'blue' ? teamRedGems : teamBlueGems;
  const ret = retreatPos || retreatAnchorFor('barley', team);
  const gem = assignedGem ?? nearestGem;
  const retreatHp = policy?.retreatHpFrac ?? 0.44;

  if (shouldCollectFloorToOvertake({ teamRedGems, teamBlueGems, looseCount, team }) && gem) {
    return { goal: gem, intent: 'overtake_gem', retreating: false, wh: false };
  }

  if (shouldWallhackHuntPlayer({ teamRedGems, teamBlueGems, playerAlive, looseCount, team }) && playerPos) {
    return { goal: { x: playerPos.x, z: playerPos.z }, intent: 'wh_hunt', retreating: false, wh: true };
  }

  if (shouldTeamRotateToBase({ teamRedGems, teamBlueGems, team })) {
    if (gem && Math.hypot(gem.x - pos.x, gem.z - pos.z) < 3.6) {
      return { goal: gem, intent: 'gem', retreating: true, wh: false };
    }
    if (health < maxHealth * 0.5 && nearestMedkit && Math.hypot(nearestMedkit.x - pos.x, nearestMedkit.z - pos.z) < 16) {
      return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    }
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (myGems >= 5 && health < maxHealth * Math.max(0.42, retreatHp)) {
    if (nearestMedkit) return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (gem) {
    return { goal: gem, intent: 'gem', retreating: false, wh: false };
  }

  if (health < maxHealth * retreatHp && nearestMedkit) {
    return { goal: nearestMedkit, intent: 'medkit', retreating: false, wh: false };
  }

  // Left-flank artillery patrol (mirrored symmetrically for Blue vs Red!)
  const phase = Math.floor(clock / 5.5) % 3;
  const counterShift = policy?.dominantPlayerLane === 'left' ? -2.2 : 0;
  const leftSpots = [
    { x: (-12.5 + counterShift) * s, z: 7.5 * s },
    { x: -8.5 * s, z: 3.8 * s },
    { x: -15.5 * s, z: 11.5 * s },
  ];
  if (playerAlive && playerPos && (foeGems >= 7 || playerGems >= 4)) {
    return { goal: { x: Math.max(-24, Math.min(24, playerPos.x - 6 * s)), z: Math.max(-18, Math.min(18, playerPos.z + 8 * s)) }, intent: 'flank_hunt', retreating: false, wh: false };
  }
  return { goal: leftSpots[phase], intent: 'left_flank', retreating: false, wh: false };
}

// ── 2. 6luX4 AI (RIGHT FLANK ASSASSIN / DEEP PINCH SPRAYER) ──
export function luxSelectGoal({
  pos,
  health,
  maxHealth = 300,
  myGems = 0,
  team = 'red',
  teamRedGems = 0,
  teamBlueGems = 0,
  playerPos = null,
  playerAlive = false,
  playerGems = 0,
  assignedGem = null,
  nearestGem = null,
  nearestMedkit = null,
  looseCount = 0,
  retreatPos = null,
  policy = null,
  clock = 0,
}) {
  const s = team === 'blue' ? -1 : 1;
  const foeGems = team === 'blue' ? teamRedGems : teamBlueGems;
  const ret = retreatPos || retreatAnchorFor('6luX4', team);
  const overtake = shouldCollectFloorToOvertake({ teamRedGems, teamBlueGems, looseCount, team });
  const gem = assignedGem ?? (nearestGem && (overtake || Math.hypot(nearestGem.x - pos.x, nearestGem.z - pos.z) < 9.5) ? nearestGem : null);
  const retreatHp = policy?.retreatHpFrac ?? 0.38;

  if (overtake && gem) {
    return { goal: gem, intent: 'overtake_gem', retreating: false, wh: false };
  }

  if (shouldWallhackHuntPlayer({ teamRedGems, teamBlueGems, playerAlive, looseCount, team }) && playerPos) {
    return { goal: { x: playerPos.x, z: playerPos.z }, intent: 'wh_hunt', retreating: false, wh: true };
  }

  if (shouldTeamRotateToBase({ teamRedGems, teamBlueGems, team })) {
    if (gem && Math.hypot(gem.x - pos.x, gem.z - pos.z) < 3.6) {
      return { goal: gem, intent: 'gem', retreating: true, wh: false };
    }
    if (health < maxHealth * 0.45 && nearestMedkit && Math.hypot(nearestMedkit.x - pos.x, nearestMedkit.z - pos.z) < 16) {
      return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    }
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (myGems >= 4 && health < maxHealth * Math.max(0.4, retreatHp)) {
    if (nearestMedkit) return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (gem) {
    return { goal: gem, intent: 'gem', retreating: false, wh: false };
  }

  if (playerAlive && playerPos && (foeGems >= 6 || playerGems >= 3)) {
    return { goal: { x: playerPos.x, z: playerPos.z }, intent: 'hunt_carrier', retreating: false, wh: false };
  }

  if (health < maxHealth * retreatHp && nearestMedkit) {
    return { goal: nearestMedkit, intent: 'medkit', retreating: false, wh: false };
  }

  const aggroPush = (policy?.aggression ?? 0.55) > 0.62 ? -4.5 : 0;
  const counterX = policy?.dominantPlayerLane === 'left' ? 18.5 : 14.0;
  const phase = Math.floor((clock + 2.2) / 5.0) % 3;
  const rightSpots = [
    { x: counterX * s, z: (-4.5 + aggroPush) * s },
    { x: 11.5 * s, z: 1.5 * s },
    { x: 20.5 * s, z: (-10.5 + aggroPush * 0.5) * s },
  ];
  return { goal: rightSpots[phase], intent: 'right_flank', retreating: false, wh: false };
}

export function luxShouldUseAbilities({ dist, qReady, xReady, hasLos, wh = false }) {
  return {
    castQ: !!(qReady && (hasLos || wh) && dist <= 32),
    castX: !!(xReady && dist <= LUX_BOT_ULT_RADIUS),
  };
}

// ── 3. NOVA AI (CENTER CONTROLLER / SMOKE ANCHOR / 20 M GRAVITY PULSE) ──
export function novaChooseSmokeTarget({
  pos,
  team = 'red',
  retreating = false,
  wh = false,
  playerPos = null,
  ownSmokes = [],
  nearestGem = null,
}) {
  const s = team === 'blue' ? -1 : 1;
  if (wh && playerPos) {
    const selfCovered = ownSmokes.some(
      (sm) => sm.time > 3.0 && Math.hypot(sm.center.x - pos.x, sm.center.z - pos.z) <= sm.radius * 0.85,
    );
    if (!selfCovered) {
      const mx = pos.x + (playerPos.x - pos.x) * 0.35;
      const mz = pos.z + (playerPos.z - pos.z) * 0.35;
      return { x: mx, y: 0.2, z: mz, reason: 'wh_push_smoke' };
    }
    return null;
  }

  const spawnerCovered = ownSmokes.some(
    (sm) => sm.time > 3.5 && Math.hypot(sm.center.x, sm.center.z) <= sm.radius + 1.4,
  );
  if (retreating && pos.z * s >= 22) {
    const selfCovered = ownSmokes.some(
      (sm) => sm.time > 3.5 && Math.hypot(sm.center.x - pos.x, sm.center.z - pos.z) <= sm.radius * 0.75,
    );
    if (!selfCovered) return { x: pos.x, y: 0.2, z: s * Math.min(35.0, Math.abs(pos.z) + 0.8), reason: 'base_defense' };
  }
  if (!spawnerCovered && Math.hypot(pos.x, pos.z) <= 25) {
    return { x: (pos.x >= 0 ? 1.0 : -1.0), y: 0.2, z: 1.4 * s, reason: 'zone_spawn' };
  }
  if (nearestGem) {
    const gemDist = Math.hypot(nearestGem.x - pos.x, nearestGem.z - pos.z);
    const gemCovered = ownSmokes.some(
      (sm) => sm.time > 3.0 && Math.hypot(sm.center.x - nearestGem.x, sm.center.z - nearestGem.z) <= sm.radius * 0.85,
    );
    if (!gemCovered && gemDist <= 22) {
      return { x: nearestGem.x, y: 0.2, z: nearestGem.z, reason: 'zone_gem' };
    }
  }
  const standingInOwn = ownSmokes.some(
    (sm) => sm.time > 3.0 && Math.hypot(sm.center.x - pos.x, sm.center.z - pos.z) <= sm.radius * 0.8,
  );
  if (!standingInOwn && Math.hypot(pos.x, pos.z) <= 26) {
    return { x: pos.x, y: 0.2, z: pos.z, reason: 'self_buff' };
  }
  return null;
}

export function novaShouldCastUlt({ dist, xReady, hasVisualContact = false }) {
  // Cast Gravity Pulse ONLY when charged AND opponent is in Nova's visual field of view within 20 m (NEVER through smokes/bushes!).
  return !!(xReady && hasVisualContact && dist <= NOVA_BOT_ULT_RADIUS);
}

export function novaSelectGoal({
  pos,
  health,
  maxHealth = 300,
  myGems = 0,
  team = 'red',
  teamRedGems = 0,
  teamBlueGems = 0,
  playerPos = null,
  playerAlive = false,
  playerGems = 0,
  assignedGem = null,
  nearestGem = null,
  nearestMedkit = null,
  looseCount = 0,
  ownSmokes = [],
  retreatPos = null,
  policy = null,
  clock = 0,
}) {
  const s = team === 'blue' ? -1 : 1;
  const foeGems = team === 'blue' ? teamRedGems : teamBlueGems;
  const ret = retreatPos || retreatAnchorFor('nova', team);
  const gem = assignedGem ?? nearestGem;
  const retreatHp = policy?.retreatHpFrac ?? 0.4;

  if (shouldCollectFloorToOvertake({ teamRedGems, teamBlueGems, looseCount, team }) && gem) {
    return { goal: gem, intent: 'overtake_gem', retreating: false, wh: false };
  }

  if (shouldWallhackHuntPlayer({ teamRedGems, teamBlueGems, playerAlive, looseCount, team }) && playerPos) {
    return { goal: { x: playerPos.x, z: playerPos.z }, intent: 'wh_hunt', retreating: false, wh: true };
  }

  if (shouldTeamRotateToBase({ teamRedGems, teamBlueGems, team })) {
    if (gem && Math.hypot(gem.x - pos.x, gem.z - pos.z) < 3.6) {
      return { goal: gem, intent: 'gem', retreating: true, wh: false };
    }
    if (health < maxHealth * 0.48 && nearestMedkit && Math.hypot(nearestMedkit.x - pos.x, nearestMedkit.z - pos.z) < 16) {
      return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    }
    const baseSmoke = ownSmokes.find((sm) => sm.time > 2.5 && sm.center.z * s >= 24);
    if (baseSmoke) {
      return { goal: { x: baseSmoke.center.x, z: baseSmoke.center.z }, intent: 'retreat_smoke', retreating: true, wh: false };
    }
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (myGems >= 4 && health < maxHealth * Math.max(0.4, retreatHp)) {
    if (nearestMedkit) return { goal: nearestMedkit, intent: 'medkit', retreating: true, wh: false };
    return { goal: ret, intent: 'retreat', retreating: true, wh: false };
  }

  if (gem) {
    return { goal: gem, intent: 'gem', retreating: false, wh: false };
  }

  if (playerAlive && playerPos && (foeGems >= 7 || playerGems >= 4)) {
    return { goal: { x: playerPos.x, z: playerPos.z }, intent: 'hunt_carrier', retreating: false, wh: false };
  }

  if (health < maxHealth * retreatHp && nearestMedkit) {
    return { goal: nearestMedkit, intent: 'medkit', retreating: false, wh: false };
  }

  let bestMidSmoke = null;
  let bestD = Infinity;
  for (const sm of ownSmokes) {
    if (sm.time <= 2.2) continue;
    const dToMid = Math.hypot(sm.center.x, sm.center.z);
    if (dToMid <= 14 && dToMid < bestD) {
      bestD = dToMid;
      bestMidSmoke = sm;
    }
  }
  if (bestMidSmoke) {
    const orbitAng = clock * 0.65;
    const ox = Math.cos(orbitAng) * 2.4;
    const oz = 1.0 * s + Math.sin(orbitAng) * 1.8;
    return {
      goal: { x: bestMidSmoke.center.x + ox, z: bestMidSmoke.center.z + oz },
      intent: 'sit_smoke',
      retreating: false,
      wh: false,
    };
  }

  const phase = Math.floor((clock + 1.0) / 4.5) % 2;
  return {
    goal: phase === 0 ? { x: 2.8 * s, z: 3.6 * s } : { x: -2.6 * s, z: 4.4 * s },
    intent: 'mid_control',
    retreating: false,
    wh: false,
  };
}
