// Online Imitation-Learning Behavior Model for Enemy Hero Bots (Barley, 6luX4, Nova).
// Records player movement, combat jumping, AD-strafe cadence, crouching, post-kill & rotation knife-swapping,
// lane/flank preferences, bush ambushes, and retreat HP threshold across sessions (persisted in localStorage).
// Hero bots continuously adapt their combat movement, jump-peeking, knife-sprinting, and counter-flanking to match & counter you!

export const BEHAVIOR_STORAGE_KEY = 'destroyer-bot-imitation-v1';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createDefaultBehaviorModel() {
  return {
    version: 1,
    sessionsTrained: 0,
    totalSamples: 0,
    jumpsObserved: 0,
    killsObserved: 0,
    knifeSwapsObserved: 0,
    // Learned behavioral probabilities & continuous habits (updated via smooth EMA across sessions):
    jumpCombatRate: 0.16,      // Probability/sec to jump-peek during firefights
    jumpMoveRate: 0.08,        // Probability/sec to bunny-hop while rotating
    strafeSwitchHz: 1.55,      // AD strafe direction reversal frequency in duels (0.9..3.6 Hz)
    crouchCombatRate: 0.12,    // Fraction of combat time spent crouch-shooting
    knifeAfterKillRate: 0.65,  // Probability of swapping to knife right after a kill
    knifeRotateRate: 0.28,     // Probability of running with knife while rotating out of combat
    laneWeights: [0.33, 0.34, 0.33], // Player's observed [left, mid, right] lane occupancy
    bushAmbushRate: 0.22,      // How often player fights/ambushes from bushes
    avgFightDist: 14.5,        // Player's preferred engagement distance (m)
    retreatHpFrac: 0.38,       // HP fraction at which player disengages / heals
    aggression: 0.55,          // Overall forward pressure (0.25..0.92)
  };
}

function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

export function createBehaviorLearner({ storage = null, apiUrl = '/api/behavior-model' } = {}) {
  const store = getSafeStorage(storage);
  let model = loadModel();
  let sessionStarted = false;
  let dirtyTimer = 0;
  let diskSynced = false;
  let lastDiskSaveAt = 0;

  // Short-term per-session observation accumulators
  let prevStrafeSign = 0;
  let strafeSwitches = 0;
  let combatTime = 0;
  let moveTime = 0;
  let crouchCombatTime = 0;
  let bushCombatTime = 0;
  let knifeRotateTime = 0;
  let recentKillWindow = 0;
  let countedKillSwap = false;
  let prevWeapon = -1;
  let wasAirborne = false;

  function sanitizeModel(parsed) {
    const base = createDefaultBehaviorModel();
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      ...parsed,
      laneWeights:
        Array.isArray(parsed.laneWeights) && parsed.laneWeights.length === 3
          ? parsed.laneWeights.map((n) => (Number.isFinite(n) ? clamp(n, 0.05, 0.9) : 0.33))
          : base.laneWeights,
    };
  }

  function loadModel() {
    const base = createDefaultBehaviorModel();
    if (!store) return base;
    try {
      const raw = store.getItem(BEHAVIOR_STORAGE_KEY);
      if (!raw) return base;
      return sanitizeModel(JSON.parse(raw));
    } catch {
      return base;
    }
  }

  function saveToDisk(force = false, manualReset = false) {
    if (!apiUrl || typeof fetch !== 'function' || typeof window === 'undefined') return;
    const now = Date.now();
    if (!force && now - lastDiskSaveAt < 2400) return;
    lastDiskSaveAt = now;
    const payload = manualReset ? { ...model, __manualReset: true } : model;
    fetch(apiUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => { if (r.ok) diskSynced = true; })
      .catch(() => {});
  }

  function save(forceDisk = false, manualReset = false) {
    if (store) {
      try {
        store.setItem(BEHAVIOR_STORAGE_KEY, JSON.stringify(model));
      } catch {
        // Ignore quota errors
      }
    }
    saveToDisk(forceDisk, manualReset);
  }

  // Hydrate from real game disk file `data/bot-behavior-model.json` on startup (never auto-resets; keeps whichever has more training!)
  if (apiUrl && typeof fetch === 'function' && typeof window !== 'undefined') {
    fetch(apiUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((diskModel) => {
        diskSynced = true;
        if (diskModel && typeof diskModel === 'object') {
          const clean = sanitizeModel(diskModel);
          if ((clean.totalSamples || 0) > (model.totalSamples || 0)) {
            model = clean;
            if (store) {
              try { store.setItem(BEHAVIOR_STORAGE_KEY, JSON.stringify(model)); } catch {}
            }
          } else if ((model.totalSamples || 0) > (clean.totalSamples || 0)) {
            saveToDisk(true, false);
          }
        } else if ((model.totalSamples || 0) > 0) {
          saveToDisk(true, false);
        }
      })
      .catch(() => {});
    window.addEventListener('beforeunload', () => {
      flushWindow();
      try {
        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
          navigator.sendBeacon(apiUrl, new Blob([JSON.stringify(model)], { type: 'application/json' }));
        }
      } catch {}
    });
  }

  function beginSession() {
    if (!sessionStarted) {
      sessionStarted = true;
      model.sessionsTrained++;
      save();
    }
  }

  function ema(cur, target, alpha) {
    return cur + (target - cur) * alpha;
  }

  // Called once per frame while the player is alive & active.
  function observeTick({
    dt,
    pos,
    inCombat = false,
    moving = false,
    airborne = false,
    crouching = false,
    strafeSign = 0, // -1 (A), 0, +1 (D)
    weapon = 0,
    isKnife = false,
    inBush = false,
    hpFrac = 1,
    nearestEnemyDist = 30,
  }) {
    if (!Number.isFinite(dt) || dt <= 0 || dt > 0.25) return;
    beginSession();
    model.totalSamples++;

    // 1. Detect jump takeoff events (combat jump-peeking vs movement bunny-hop)
    if (airborne && !wasAirborne) {
      model.jumpsObserved++;
      const a = 0.08;
      if (inCombat) model.jumpCombatRate = clamp(ema(model.jumpCombatRate, 0.85, a), 0.05, 0.85);
      else if (moving) model.jumpMoveRate = clamp(ema(model.jumpMoveRate, 0.65, a), 0.04, 0.65);
    }
    wasAirborne = airborne;

    // 2. Track combat strafe-reversal cadence, crouch-dueling, bush ambush, and fight distance
    if (inCombat) {
      combatTime += dt;
      if (strafeSign !== 0 && prevStrafeSign !== 0 && strafeSign !== prevStrafeSign) {
        strafeSwitches++;
      }
      if (strafeSign !== 0) prevStrafeSign = strafeSign;
      if (crouching) crouchCombatTime += dt;
      if (inBush) bushCombatTime += dt;
      if (Number.isFinite(nearestEnemyDist) && nearestEnemyDist < 45) {
        model.avgFightDist = clamp(ema(model.avgFightDist, nearestEnemyDist, dt * 0.09), 5.0, 28.0);
        const pushScore = clamp(1 - (nearestEnemyDist - 6) / 24, 0.2, 0.95);
        model.aggression = clamp(ema(model.aggression, pushScore, dt * 0.06), 0.25, 0.92);
      }
      // Smoothly decay jump rate if player fights grounded without jumping
      model.jumpCombatRate = clamp(model.jumpCombatRate - dt * 0.008, 0.05, 0.85);
    } else {
      prevStrafeSign = 0;
      if (moving) {
        moveTime += dt;
        if (isKnife) knifeRotateTime += dt;
        model.jumpMoveRate = clamp(model.jumpMoveRate - dt * 0.005, 0.04, 0.65);
      }
    }

    // 3. Track lane occupancy histogram [left (x < -7), mid (-7..7), right (x > 7)]
    if (pos && Number.isFinite(pos.x)) {
      const laneIdx = pos.x < -7 ? 0 : pos.x > 7 ? 2 : 1;
      const lr = dt * 0.045;
      for (let i = 0; i < 3; i++) {
        model.laneWeights[i] = ema(model.laneWeights[i], i === laneIdx ? 1 : 0, lr);
      }
      const sum = model.laneWeights[0] + model.laneWeights[1] + model.laneWeights[2] || 1;
      model.laneWeights = model.laneWeights.map((w) => w / sum);
    }

    // 4. Track weapon swap to knife (both right after a kill and during rotations!)
    if (recentKillWindow > 0) {
      recentKillWindow = Math.max(0, recentKillWindow - dt);
      if (isKnife && !countedKillSwap) {
        countedKillSwap = true;
        model.knifeSwapsObserved++;
        model.knifeAfterKillRate = clamp(ema(model.knifeAfterKillRate, 1.0, 0.22), 0.15, 0.98);
      } else if (recentKillWindow <= 0 && !countedKillSwap) {
        model.knifeAfterKillRate = clamp(ema(model.knifeAfterKillRate, 0.15, 0.12), 0.15, 0.98);
      }
    } else if (isKnife && prevWeapon !== weapon && !inCombat) {
      model.knifeSwapsObserved++;
      model.knifeRotateRate = clamp(ema(model.knifeRotateRate, 0.85, 0.08), 0.10, 0.85);
    }
    prevWeapon = weapon;

    // 5. Track wounded retreat threshold
    if (!inCombat && hpFrac < 0.65 && pos && pos.z < -20) {
      model.retreatHpFrac = clamp(ema(model.retreatHpFrac, hpFrac, dt * 0.08), 0.22, 0.62);
    }

    // 6. Periodically flush short-term rates into persistent EMA weights (every ~2.5 s)
    dirtyTimer += dt;
    if (dirtyTimer >= 2.5) {
      flushWindow();
      dirtyTimer = 0;
    }
  }

  function flushWindow() {
    if (combatTime >= 0.8) {
      const obsHz = clamp(strafeSwitches / combatTime, 0.7, 3.8);
      model.strafeSwitchHz = clamp(ema(model.strafeSwitchHz, obsHz, 0.18), 0.85, 3.6);
      model.crouchCombatRate = clamp(ema(model.crouchCombatRate, crouchCombatTime / combatTime, 0.16), 0.04, 0.75);
      model.bushAmbushRate = clamp(ema(model.bushAmbushRate, bushCombatTime / combatTime, 0.16), 0.05, 0.8);
      combatTime = 0;
      strafeSwitches = 0;
      crouchCombatTime = 0;
      bushCombatTime = 0;
    }
    if (moveTime >= 1.2) {
      model.knifeRotateRate = clamp(ema(model.knifeRotateRate, knifeRotateTime / moveTime, 0.14), 0.1, 0.85);
      moveTime = 0;
      knifeRotateTime = 0;
    }
    save();
  }

  function observeKill() {
    beginSession();
    model.killsObserved++;
    recentKillWindow = 3.2;
    countedKillSwap = false;
  }

  function endSession() {
    flushWindow();
    save(true, false);
  }

  function reset() {
    model = createDefaultBehaviorModel();
    sessionStarted = false;
    combatTime = moveTime = strafeSwitches = crouchCombatTime = bushCombatTime = knifeRotateTime = 0;
    recentKillWindow = 0;
    countedKillSwap = false;
    save(true, true);
  }

  // Translates learned player habits into concrete Hero Bot combat & movement parameters!
  // Imitation strength ramps up smoothly as more sessions & samples are recorded (never resets automatically!).
  function getPolicy() {
    const base = createDefaultBehaviorModel();
    const imitationStrength = clamp(0.35 + 0.65 * (1 - Math.exp(-(model.totalSamples || 0) / 900)), 0.35, 1.0);
    const blend = (learned, def) => def + (learned - def) * imitationStrength;
    const jumpCombat = blend(model.jumpCombatRate, base.jumpCombatRate);
    const jumpMove = blend(model.jumpMoveRate, base.jumpMoveRate);
    const strafeHz = blend(model.strafeSwitchHz, base.strafeSwitchHz);
    const crouchRate = blend(model.crouchCombatRate, base.crouchCombatRate);
    const knifeKill = blend(model.knifeAfterKillRate, base.knifeAfterKillRate);
    const knifeRot = blend(model.knifeRotateRate, base.knifeRotateRate);
    const [lw, mw, rw] = model.laneWeights;
    const dominantPlayerLane = lw >= mw && lw >= rw ? 'left' : rw >= mw && rw >= lw ? 'right' : 'mid';
    const strafeInterval = clamp(1 / Math.max(0.8, strafeHz), 0.24, 0.95);
    return {
      sessionsTrained: model.sessionsTrained,
      totalSamples: model.totalSamples,
      imitationStrength,
      diskSynced,
      jumpCombatProbPerSec: clamp(jumpCombat * 1.15, 0.06, 0.95),
      jumpMoveProbPerSec: clamp(jumpMove * 0.9, 0.04, 0.55),
      strafeMinT: strafeInterval * 0.72,
      strafeMaxT: strafeInterval * 1.25,
      crouchCombatProb: clamp(crouchRate, 0.05, 0.65),
      knifeAfterKillProb: clamp(knifeKill, 0.2, 0.98),
      knifeRotateProb: clamp(knifeRot, 0.1, 0.82),
      dominantPlayerLane,
      laneWeights: [...model.laneWeights],
      bushAmbushBias: model.bushAmbushRate,
      preferredDist: model.avgFightDist,
      retreatHpFrac: model.retreatHpFrac,
      aggression: model.aggression,
    };
  }

  function summaryText() {
    const p = getPolicy();
    const lPct = Math.round(p.laneWeights[0] * 100);
    const mPct = Math.round(p.laneWeights[1] * 100);
    const rPct = Math.round(p.laneWeights[2] * 100);
    const strPct = Math.round(p.imitationStrength * 100);
    return `КАТОК: ${model.sessionsTrained} (ИМИТАЦИЯ ${strPct}%) · ПРЫЖКИ: ${Math.round(model.jumpCombatRate * 100)}% · НОЖ: ${Math.round(model.knifeAfterKillRate * 100)}% · СТРЕЙФ: ${model.strafeSwitchHz.toFixed(1)}/с · ФЛАНГИ Л/Ц/П: ${lPct}/${mPct}/${rPct}% · ФАЙЛ: data/bot-behavior-model.json`;
  }

  return {
    beginSession,
    observeTick,
    observeKill,
    endSession,
    reset,
    getPolicy,
    summaryText,
    inspect: () => ({ ...model, laneWeights: [...model.laneWeights] }),
  };
}
