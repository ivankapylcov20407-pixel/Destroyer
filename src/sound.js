// Web Audio engine: one master bus with a compressor, HRTF 3D panning for world sounds,
// pre-built buffers (no allocation per shot) and a voice limit so rapid fire never stutters.
// Weapon recordings are CC0 assets in public/audio; other sounds are synthesized once and cached.
let context, bus, gameplayBus;
let hearingLevel=1,lastRoute=null;
export function setHearing(v){hearingLevel=Math.max(0,Math.min(1,Number(v)||0));if(gameplayBus)gameplayBus.gain.value=hearingLevel;}
const buffers = new Map();
const synth = new Map();
const files = { pistol: 'pistol.wav', rifle: 'rifle.wav', sniper: 'sniper.wav', hit: 'hit.wav', shotgun:'shotgun.wav',knife:'knife.wav',lmg:'lmg.wav',scan:'scan.wav',flashbang:'flashbang.wav' };
for (const surface of ['grass', 'hard', 'metal'])
  for (let i = 1; i <= 6; i++) files[`step-${surface}-${i}`] = `step-${surface}-${i}.wav`;
let ownStepLevel = 0.8, worldStepLevel = 1, stepVoices = 0;
const lastSteps = new Map();
const audioStats = { steps: 0, worldSteps: 0, lastStep: null };
export function setFootstepLevels(own, world) {
  ownStepLevel = Math.max(0, Math.min(1.5, Number(own) || 0));
  worldStepLevel = Math.max(0, Math.min(1.5, Number(world) || 0));
}
export function footstep(surface = 'grass', pos = null, intensity = 1, world = false) {
  surface = ['grass', 'hard', 'metal'].includes(surface) ? surface : 'hard';
  const volume = world ? worldStepLevel : ownStepLevel;
  if (volume <= 0 || stepVoices >= 12) return false;
  let variant = 1 + Math.floor(Math.random() * 6);
  if (variant === lastSteps.get(surface)) variant = variant % 6 + 1;
  lastSteps.set(surface, variant);
  const type = `step-${surface}-${variant}`;
  const played = sound(type, pos, intensity * volume);
  if (played) { audioStats.steps++; if (world) audioStats.worldSteps++; audioStats.lastStep = type; }
  return played;
}
export function soundDiagnostics() { return { ...audioStats, voices, stepVoices, hearing:hearingLevel,gameplayGain:gameplayBus?.gain.value??hearingLevel,master,musicVolume,sfxVolume,stepsVolume,shotsVolume,lastRoute,loadedSteps: [...buffers.keys()].filter(k => k.startsWith('step-') && buffers.get(k)).length }; }
const levels = {
  pistol: 0.3,
  deagle: 0.44,
  rifle: 0.34,
  sniper: 0.42,
  shotgun: 0.36,
  knife: 0.38,
  knifeHitWall: 0.44,
  knifeHitBody: 0.50,
  lmg: .3, scan: .2, flashbang: 1,
  hit: 0.62,
  step: 0.0525,
  jump: 0.0675,
  drop: 0.0825,
  insert: 0.09,
  bolt: 0.0675,
  hitmark: 0.08,
  kill: 0.11,
  heal: 0.12,
  boom: 0.6,
  death: 0.34,
  batSwing: 0.336,
  batHitWall: 0.448,
  batHitBody: 0.544,
  silenced: 0.16,
  necroSummon: 0.56,
  shieldUp: 0.44,
  fireIgnite: 0.58,
  gumBounce: 0.52,
  stationBuild: 0.52,
  molotovFly: 0.36,
  molotovBreak: 0.62,
  bibiPull: 0.54,
  mortisSwing: 0.48,
  mortisTeleport: 0.62,
  mortisBats: 0.56,
  barleyOvercharge: 0.46,
  smokePuff: 0.44,
  smokeWall: 0.52,
  luxOrbThrow: 0.38,
  luxGravity: 0.56,
  luxMask: 0.48,
  neonSlide: 0.42,
  neonStunOrb: 0.42,
  neonStunZap: 0.58,
  novaPulse: 0.58,
  echoBowDraw: 0.44,
  echoBowFire: 0.68,
  voltBeacon: 0.42,
  voltWarp: 0.54,
  jetIgnite: 0.44,
  tesakSlam: 0.46,
  fragPin: 0.46,
  pulseHealWave: 0.42,
  turretThrow: 0.42,
  berserkStart: 0.54,
  berserkDismiss: 0.46,
  berserkDevour: 0.46,
  missileLaunch: 0.58,
  missileFly: 0.52,
  megaRocketLaunch: 0.78,
  megaRocketBoom: 0.86,
  gemPickup: 0.78,
  gemSpawn: 0.44,
  concussionRing: 0.42,
  neonLaserTick: 0.36,
  shockArrowBlast: 0.432, // 20% quieter (was 0.54)
  mineBlast: 0.62,
  milliPull: 0.54,
};
// [duration s, base frequency Hz, noise share 0..1]
const SPECS = {
  step: [0.13, 95, 1],
  jump: [0.13, 120, 1],
  drop: [0.15, 500, 1],
  insert: [0.12, 850, 1],
  bolt: [0.12, 650, 1],
  hit: [0.16, 140, 1],
  hitmark: [0.06, 2100, 0.12],
  kill: [0.24, 1250, 0.08],
  heal: [0.65, 520, 0],
  boom: [0.8, 60, 0.95],
  death: [0.38, 190, 0.6],
};
export const MAX_VOICES = 32;
let master = 1,
  musicVolume = 1,
  sfxVolume = 1,
  stepsVolume = 1,
  shotsVolume = 1,
  voices = 0;
const MENU_MUSIC_BASE_GAIN = 0.24;
const BATTLE_MUSIC_BASE_GAIN = 0.18;
const SHOT_SOUNDS = new Set([
  'pistol',
  'deagle',
  'rifle',
  'sniper',
  'shotgun',
  'lmg',
  'silenced',
  'echoBowFire',
  'neonLaserTick',
  'missileLaunch',
  'megaRocketLaunch',
]);

function ensure() {
  context ||= new (window.AudioContext || window.webkitAudioContext)();
  if (!bus) {
    const comp = context.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 12;
    comp.ratio.value = 2.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;
    bus = context.createGain();
    bus.gain.value = master;
    bus.connect(comp).connect(context.destination);
    gameplayBus=context.createGain();gameplayBus.gain.value=hearingLevel;gameplayBus.connect(bus);
  }
}

export function setVolume(v) {
  master = Math.max(0, Number(v) || 0);
  if (bus) bus.gain.setTargetAtTime(master, context.currentTime, 0.02);
}

export function setMusicVolume(v) {
  musicVolume = Math.max(0, Math.min(1.5, Number(v) || 0));
  if (!context) return;
  const t = context.currentTime;
  if (menuMusicNode) {
    const target = musicVolume <= 0 ? 0.0001 : MENU_MUSIC_BASE_GAIN * musicVolume;
    menuMusicNode.g.gain.cancelScheduledValues(t);
    menuMusicNode.g.gain.setTargetAtTime(target, t, 0.03);
  }
  if (battleMusicNode) {
    const target = musicVolume <= 0 ? 0.0001 : BATTLE_MUSIC_BASE_GAIN * musicVolume;
    battleMusicNode.g.gain.cancelScheduledValues(t);
    battleMusicNode.g.gain.setTargetAtTime(target, t, 0.03);
  }
}

export function setSfxVolume(v) {
  sfxVolume = Math.max(0, Math.min(1.5, Number(v) || 0));
  if (jetNode && context) {
    jetNode.g.gain.setTargetAtTime(0.2 * sfxVolume, context.currentTime, 0.03);
  }
}

export function setStepsVolume(v) {
  stepsVolume = Math.max(0, Math.min(1.5, Number(v) || 0));
}

export function setShotsVolume(v) {
  shotsVolume = Math.max(0, Math.min(1.5, Number(v) || 0));
}

export function unlockAudio() {
  try {
    ensure();
    context.resume();
    for (const [name, file] of Object.entries(files))
      if (!buffers.has(name)) {
        buffers.set(name, null);
        fetch(`${import.meta.env.BASE_URL}audio/${file}`)
          .then((r) => r.arrayBuffer())
          .then((data) => context.decodeAudioData(data))
          .then((buffer) => buffers.set(name, buffer))
          .catch(() => buffers.delete(name));
      }
  } catch {
    /* Audio is optional. */
  }
}

export function suspendAudio() {
  if (context && context.state === 'running') context.suspend();
}
export function resumeAudio() {
  if (context && context.state === 'suspended') context.resume();
}

// Build a synthesized buffer once per sound type and reuse it for every play.
function synthBuffer(type) {
  if (synth.has(type)) return synth.get(type);
  const sr = context.sampleRate;
  if (type === 'silenced') {
    // Quieter tactical suppressed rifle shot ("pff-thwip" + crisp mechanical bolt click).
    const duration = 0.14, n = Math.ceil(sr * duration), buf = context.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let lp = 0, hp = 0, prev = 0, ph = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n, white = Math.random() * 2 - 1;
      const puffEnv = Math.pow(1 - p, 4.8);
      const clickEnv = p < 0.18 ? Math.pow(1 - p / 0.18, 2.5) : 0;
      lp += 0.22 * (white - lp);
      hp = 0.85 * (hp + lp - prev);
      prev = lp;
      ph += (2 * Math.PI * (240 - 130 * p)) / sr;
      d[i] = Math.tanh((hp * 1.65 * puffEnv + Math.sin(ph) * 0.45 * Math.pow(1 - p, 7) + white * 0.45 * clickEnv));
    }
    synth.set(type, buf);
    return buf;
  }
  if (type === 'knife' || type === 'knifeHitWall' || type === 'knifeHitBody') {
    const duration = type === 'knife' ? 0.16 : type === 'knifeHitWall' ? 0.24 : 0.20;
    const n = Math.ceil(sr * duration), buf = context.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let lp1 = 0, lp2 = 0, hp = 0, prevW = 0, prevLp = 0;
    let ph1 = 0, ph2 = 0, ph3 = 0, ph4 = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n, t = i / sr, white = Math.random() * 2 - 1;
      hp = 0.86 * (hp + white - prevW);
      prevW = white;
      if (type === 'knife') {
        // Sharp tactical steel-blade air cut (tight high-frequency sweep + subtle cold-steel glint, zero dull broom mud).
        const env = (p < 0.24 ? Math.pow(p / 0.24, 0.75) : Math.pow(1 - (p - 0.24) / 0.76, 2.4));
        const sweepHz = 4400 * Math.pow(0.34, p);
        const aCut = Math.min(1, (2 * Math.PI * sweepHz) / sr);
        lp1 += aCut * (hp - lp1);
        const band = lp1 - prevLp;
        prevLp = lp1 * 0.72;
        ph1 += (2 * Math.PI * (3180 - 620 * p)) / sr;
        ph2 += (2 * Math.PI * (5240 - 980 * p)) / sr;
        ph3 += (2 * Math.PI * (7680 - 1400 * p)) / sr;
        const steelGlint = (Math.sin(ph1) * 0.45 + Math.sin(ph2) * 0.35 + Math.sin(ph3) * 0.2) * 0.22 * Math.pow(Math.sin(p * Math.PI), 1.4);
        const airSlice = (band * 3.1 + hp * 0.55) * env;
        d[i] = Math.tanh((airSlice + steelGlint) * 1.15);
      } else if (type === 'knifeHitWall') {
        // Crisp steel blade spark/scrape + bright inharmonic metallic ping on concrete or metal.
        const scrapeEnv = t < 0.032 ? Math.pow(1 - t / 0.032, 1.8) : 0;
        const thudEnv = t < 0.045 ? Math.pow(1 - t / 0.045, 3.2) : 0;
        ph1 += (2 * Math.PI * 2180) / sr;
        ph2 += (2 * Math.PI * 3610) / sr;
        ph3 += (2 * Math.PI * 5390) / sr;
        ph4 += (2 * Math.PI * (185 - 95 * Math.min(1, t / 0.045))) / sr;
        const ring =
          Math.sin(ph1) * 0.46 * Math.exp(-t * 14) +
          Math.sin(ph2) * 0.38 * Math.exp(-t * 20) +
          Math.sin(ph3) * 0.26 * Math.exp(-t * 28);
        const scrape = (hp * 1.85 + white * 0.6) * scrapeEnv;
        const thud = Math.sin(ph4) * 0.55 * thudEnv;
        d[i] = Math.tanh((ring + scrape + thud) * 1.1);
      } else {
        // Crisp blade-on-body slice: sharp metallic zip transient + tight punchy impact.
        const sliceEnv = t < 0.055 ? Math.sin(Math.min(1, t / 0.008) * Math.PI * 0.5) * Math.pow(1 - t / 0.055, 1.9) : 0;
        const bodyEnv = Math.sin(Math.min(1, t * 180) * Math.PI * 0.5) * Math.pow(1 - p, 4.2);
        const snapEnv = Math.pow(1 - p, 9.5);
        lp2 += 0.24 * (white - lp2);
        ph1 += (2 * Math.PI * (155 - 100 * p)) / sr;
        ph2 += (2 * Math.PI * (390 - 240 * p)) / sr;
        ph3 += (2 * Math.PI * (3420 - 1100 * Math.min(1, t / 0.05))) / sr;
        ph4 += (2 * Math.PI * (5640 - 1800 * Math.min(1, t / 0.05))) / sr;
        const bladeCut = (hp * 1.65 + (Math.sin(ph3) * 0.32 + Math.sin(ph4) * 0.22)) * sliceEnv;
        const punch = (Math.sin(ph1) * 1.15 * bodyEnv + Math.sin(ph2) * 0.48 * snapEnv + lp2 * 1.1 * snapEnv);
        d[i] = Math.tanh((bladeCut + punch) * 1.12);
      }
    }
    synth.set(type, buf);
    return buf;
  }
  if (type === 'batSwing' || type === 'batHitWall' || type === 'batHitBody') {
    const duration = type === 'batSwing' ? 0.22 : type === 'batHitWall' ? 0.24 : 0.19;
    const n = Math.ceil(sr * duration), buf = context.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let lp = 0, hp = 0, prev = 0, ph1 = 0, ph2 = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n, white = Math.random() * 2 - 1;
      if (type === 'batSwing') {
        // Airy baseball bat whoosh: band-passed noise swelling in the middle with subtle low air pitch.
        const env = Math.pow(Math.sin(p * Math.PI), 1.6);
        const cutoff = 320 + Math.sin(p * Math.PI) * 950;
        const a = Math.min(1, (2 * Math.PI * cutoff) / sr);
        lp += a * (white - lp);
        hp = 0.92 * (hp + lp - prev);
        prev = lp;
        ph1 += (2 * Math.PI * (120 + Math.sin(p * Math.PI) * 140)) / sr;
        d[i] = (hp * 1.9 + Math.sin(ph1) * 0.22) * env;
      } else if (type === 'batHitWall') {
        // Solid concrete/metal thud + metallic bat clang ring.
        const thudEnv = Math.pow(1 - p, 5.5);
        const ringEnv = Math.pow(1 - p, 2.4);
        ph1 += (2 * Math.PI * (145 - 65 * p)) / sr;
        ph2 += (2 * Math.PI * 740) / sr;
        const clang = Math.sin(ph2) * 0.45 + Math.sin(ph2 * 1.53) * 0.3;
        lp += 0.28 * (white - lp);
        d[i] = Math.tanh((Math.sin(ph1) * 1.15 * thudEnv + lp * 1.4 * Math.pow(1 - p, 8) + clang * ringEnv * 0.65));
      } else {
        // Punchy, meaty bat-on-body thwack + deep sub impact.
        const bodyEnv = Math.pow(1 - p, 4.2);
        const slapEnv = Math.pow(1 - p, 11);
        ph1 += (2 * Math.PI * (115 - 68 * p)) / sr;
        ph2 += (2 * Math.PI * (340 - 160 * p)) / sr;
        lp += 0.38 * (white - lp);
        d[i] = Math.tanh((Math.sin(ph1) * 1.45 * bodyEnv + Math.sin(ph2) * 0.65 * slapEnv + lp * 1.35 * slapEnv));
      }
    }
    synth.set(type, buf);
    return buf;
  }
  // Custom procedural ability sound effects for every hero's Q & X!
  const customDur = {
    necroSummon: 1.05, shieldUp: 0.48, fireIgnite: 0.55, gumBounce: 0.28, stationBuild: 0.96,
    molotovFly: 0.62, molotovBreak: 0.72, bibiPull: 0.52, barleyOvercharge: 0.68,
    smokePuff: 0.52, smokeWall: 0.85, luxOrbThrow: 0.26, luxGravity: 0.68, luxMask: 0.72,
    neonSlide: 0.46, neonStunOrb: 0.32, neonStunZap: 0.52, novaPulse: 0.64,
    echoBowDraw: 0.78, echoBowFire: 0.82, voltBeacon: 0.36, voltWarp: 0.54,
    jetIgnite: 0.38, fragPin: 0.30, pulseHealWave: 0.72, turretThrow: 0.38,
    berserkStart: 0.92, berserkDismiss: 0.48, berserkDevour: 0.58,
    missileLaunch: 0.65, missileFly: 0.34,
    megaRocketLaunch: 0.95, megaRocketBoom: 1.45,
    gemPickup: 0.32, gemSpawn: 0.42,
    tesakSlam: 1.05,
    concussionRing: 3.0,
    neonLaserTick: 0.22,
    shockArrowBlast: 0.68,
    mineBlast: 0.95,
    milliPull: 0.62,
    springLaunch: 0.58,
    springFlight: 0.98,
    deagle: 0.34,
    mortisSwing: 0.28,
    mortisTeleport: 0.70,
    mortisBats: 0.78,
  }[type];
  if (customDur) {
    const n = Math.ceil(sr * customDur), buf = context.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let lp = 0, hp = 0, prev = 0, ph1 = 0, ph2 = 0, ph3 = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n, t = i / sr, w = Math.random() * 2 - 1;
      lp += 0.14 * (w - lp);
      hp = 0.88 * (hp + w - prev);
      prev = w;
      if (type === 'necroSummon') {
        // Eerie undead resurrection: deep rising dark drone + ghostly shimmer + bone chime!
        ph1 += (2 * Math.PI * (68 + 52 * p + Math.sin(t * 9) * 5)) / sr;
        ph2 += (2 * Math.PI * (196 * (1 + 0.18 * Math.sin(t * 4.5)))) / sr;
        ph3 += (2 * Math.PI * (587 - 110 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * Math.pow(1 - p, 1.3);
        const chime = p > 0.35 ? Math.sin(ph3) * Math.pow(1 - (p - 0.35) / 0.65, 2.2) * 0.35 : 0;
        d[i] = Math.tanh((Math.sin(ph1) * 0.7 + Math.sin(ph2) * 0.35 + lp * 0.55) * env + chime);
      } else if (type === 'shieldUp') {
        // Resonant crystalline/metallic energy shield lock-in!
        ph1 += (2 * Math.PI * (340 + 380 * Math.pow(p, 0.7))) / sr;
        ph2 += (2 * Math.PI * (680 + 520 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 14) * Math.PI * 0.5) * Math.pow(1 - p, 1.9);
        const ping = Math.sin(ph1) * 0.65 + Math.sin(ph2) * 0.38;
        d[i] = Math.tanh((ping + hp * 0.18 * Math.pow(1 - p, 6)) * env);
      } else if (type === 'fireIgnite') {
        // Sharp sudden fire whoosh ignition ("FWOOOSH!") + crackling flare.
        const env = Math.pow(Math.sin(Math.min(1, p * 5.5) * Math.PI * 0.5), 0.7) * Math.pow(1 - p, 1.8);
        ph1 += (2 * Math.PI * (110 - 55 * p)) / sr;
        const crackle = Math.random() < 0.04 ? w * 0.9 : 0;
        d[i] = Math.tanh((lp * 2.1 + hp * 0.55 + Math.sin(ph1) * 0.45 + crackle * 0.45) * env);
      } else if (type === 'gumBounce') {
        // Elastic rubbery bubblegum "BOING-POP!" clearly audible on launch and wall bounces!
        const f = 180 + 440 * Math.exp(-p * 9) + 120 * Math.sin(p * 28);
        ph1 += (2 * Math.PI * f) / sr;
        ph2 += (2 * Math.PI * f * 1.5) / sr;
        const pop = p < 0.14 ? Math.sin(p / 0.14 * Math.PI) * 0.9 : 0;
        const env = Math.pow(1 - p, 2.0);
        d[i] = Math.tanh((Math.sin(ph1) * 0.95 + Math.sin(ph2) * 0.35 + pop * 0.5) * env);
      } else if (type === 'stationBuild') {
        // ~1s rapid 3-tap metallic hammer construction ("clink-clink-clank") + servo lock!
        let tap = 0;
        for (const hitT of [0.05, 0.32, 0.58]) {
          const dtH = t - hitT;
          if (dtH >= 0 && dtH < 0.22) {
            const u = dtH / 0.22;
            const e = Math.pow(1 - u, 4.5);
            const fTap = hitT > 0.5 ? 1120 : 880;
            tap += (Math.sin(dtH * 2 * Math.PI * fTap) * 0.6 + Math.sin(dtH * 2 * Math.PI * fTap * 1.63) * 0.35 + w * 0.5 * Math.pow(1 - u, 9)) * e;
          }
        }
        const whir = t > 0.65 ? Math.sin(t * 2 * Math.PI * (240 + (t - 0.65) * 900)) * 0.32 * Math.pow(1 - (t - 0.65) / 0.32, 1.4) : 0;
        d[i] = Math.tanh(tap + whir);
      } else if (type === 'molotovFly') {
        // Spinning airborne glass bottle whistle + flame flutter swoosh.
        const mod = 0.6 + 0.4 * Math.sin(t * 26);
        const env = Math.sin(p * Math.PI) * 0.9;
        ph1 += (2 * Math.PI * (420 - 150 * p)) / sr;
        d[i] = Math.tanh((hp * 1.15 * mod + Math.sin(ph1) * 0.22) * env);
      } else if (type === 'molotovBreak') {
        // Shattering glass bottle crash + sudden fiery burst!
        let glass = 0;
        if (t < 0.28) {
          const u = t / 0.28;
          glass = (Math.sin(t * 2 * Math.PI * 3400) * 0.35 + Math.sin(t * 2 * Math.PI * 5100) * 0.3 + hp * 1.6) * Math.pow(1 - u, 3.2);
        }
        const fireEnv = t > 0.04 ? Math.sin(Math.min(1, (t - 0.04) * 10) * Math.PI * 0.5) * Math.pow(1 - p, 1.5) : 0;
        ph1 += (2 * Math.PI * (95 - 40 * p)) / sr;
        d[i] = Math.tanh(glass * 1.1 + (lp * 1.9 + Math.sin(ph1) * 0.55) * fireEnv);
      } else if (type === 'mortisSwing') {
        // Heavy metallic shovel cleave whoosh + dark wind rush
        const env = Math.sin(Math.min(1, p * 4.5) * Math.PI * 0.5) * Math.pow(1 - p, 1.7);
        ph1 += (2 * Math.PI * (260 - 150 * p)) / sr;
        d[i] = Math.tanh((hp * 1.45 + lp * 0.9 + Math.sin(ph1) * 0.55) * env);
      } else if (type === 'mortisTeleport') {
        // Smooth organic non-pixelated shadow teleport: airy wind swell + deep resonant sub-bass + velvety arrival shimmer
        const swell = Math.pow(Math.sin(p * Math.PI), 0.85);
        const popIn = p > 0.78 ? Math.sin(((p - 0.78) / 0.22) * Math.PI) * 0.95 : 0;
        const fSub = 68 + 85 * Math.sin(p * Math.PI) - 24 * p;
        const fAir = 310 + 190 * Math.pow(p, 1.4);
        const fShim = 520 + 260 * p;
        ph1 += (2 * Math.PI * fSub) / sr;
        ph2 += (2 * Math.PI * fAir) / sr;
        ph3 += (2 * Math.PI * fShim) / sr;
        const breath = (lp * 1.65 + hp * 0.55) * swell;
        const tonal = Math.sin(ph1) * 0.62 + Math.sin(ph2) * 0.22 * swell + Math.sin(ph3) * 0.14 * popIn;
        d[i] = Math.tanh((breath + tonal + lp * 0.9 * popIn) * 0.88);
      } else if (type === 'mortisBats') {
        // Fluttering leathery wings + eerie choral bat harmonics
        const env = Math.sin(Math.min(1, p * 5) * Math.PI * 0.5) * Math.pow(1 - p, 1.25);
        const flutter = 0.55 + 0.45 * Math.sin(t * 58);
        ph1 += (2 * Math.PI * (780 + 340 * Math.sin(t * 28))) / sr;
        ph2 += (2 * Math.PI * (1420 - 420 * p)) / sr;
        d[i] = Math.tanh((hp * 1.15 * flutter + lp * 0.65 * flutter + Math.sin(ph1) * 0.24 + Math.sin(ph2) * 0.16) * env);
      } else if (type === 'bibiPull') {
        // Sweeping bass slash + inward suction whoosh.
        ph1 += (2 * Math.PI * (220 - 140 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * Math.pow(1 - p, 1.6);
        d[i] = Math.tanh((Math.sin(ph1) * 0.85 + hp * 1.3 * Math.sin(p * Math.PI)) * env);
      } else if (type === 'barleyOvercharge') {
        // Revving fiery cylinder spin-up!
        ph1 += (2 * Math.PI * (180 + 620 * p * p)) / sr;
        ph2 += (2 * Math.PI * (90 + 260 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 6) * Math.PI * 0.5) * Math.pow(1 - p, 1.3);
        d[i] = Math.tanh((Math.sin(ph1) * 0.55 + Math.sin(ph2) * 0.5 + lp * 0.6) * env);
      } else if (type === 'smokePuff' || type === 'smokeWall') {
        // Pressurized tactical canister hiss-poof (longer & deeper for Milli's wall).
        const env = Math.sin(Math.min(1, p * 7) * Math.PI * 0.5) * Math.pow(1 - p, type === 'smokeWall' ? 1.2 : 1.7);
        ph1 += (2 * Math.PI * (type === 'smokeWall' ? 130 : 210)) / sr;
        d[i] = Math.tanh((hp * 1.4 + lp * 1.1 + Math.sin(ph1) * 0.25) * env);
      } else if (type === 'luxOrbThrow' || type === 'voltBeacon' || type === 'turretThrow' || type === 'fragPin') {
        const f0 = type === 'luxOrbThrow' ? 660 : type === 'voltBeacon' ? 880 : type === 'fragPin' ? 1450 : 520;
        ph1 += (2 * Math.PI * (f0 - f0 * 0.35 * p)) / sr;
        const env = Math.pow(1 - p, 3.0);
        d[i] = Math.tanh((Math.sin(ph1) * 0.65 + hp * 0.7 * Math.pow(1 - p, 5)) * env);
      } else if (type === 'luxGravity' || type === 'novaPulse') {
        // Deep gravity implosion / shockwave pulse!
        const f0 = type === 'luxGravity' ? 320 - 240 * p : 165 - 110 * p;
        ph1 += (2 * Math.PI * Math.max(40, f0)) / sr;
        ph2 += (2 * Math.PI * Math.max(80, f0 * 2.1)) / sr;
        const env = Math.sin(Math.min(1, p * 8) * Math.PI * 0.5) * Math.pow(1 - p, 1.5);
        d[i] = Math.tanh((Math.sin(ph1) * 0.95 + Math.sin(ph2) * 0.35 + lp * 0.85) * env);
      } else if (type === 'luxMask' || type === 'pulseHealWave') {
        // Shimmering harmonic chord (dreamy pink for 6luX4, bright warm triad for Pulse).
        const base = type === 'luxMask' ? 415 : 523;
        ph1 += (2 * Math.PI * base) / sr;
        ph2 += (2 * Math.PI * base * (type === 'luxMask' ? 1.19 : 1.26)) / sr;
        ph3 += (2 * Math.PI * base * 1.5) / sr;
        const env = Math.sin(Math.min(1, p * 5) * Math.PI * 0.5) * Math.pow(1 - p, 1.3);
        d[i] = Math.tanh((Math.sin(ph1) * 0.45 + Math.sin(ph2) * 0.4 + Math.sin(ph3) * 0.35) * env);
      } else if (type === 'neonSlide' || type === 'voltWarp' || type === 'jetIgnite') {
        // High-speed electric skid / plasma warp / thruster pop.
        const f0 = type === 'voltWarp' ? 280 + 720 * p : type === 'neonSlide' ? 420 - 240 * p : 140 + 280 * p;
        ph1 += (2 * Math.PI * f0) / sr;
        const env = Math.sin(Math.min(1, p * 8) * Math.PI * 0.5) * Math.pow(1 - p, 1.8);
        d[i] = Math.tanh((Math.sin(ph1) * 0.6 + hp * 1.15) * env);
      } else if (type === 'neonStunOrb' || type === 'neonStunZap') {
        // High-voltage electric stun launch & crackling shock discharge!
        const f0 = type === 'neonStunOrb' ? 920 - 380 * p : 180 + 980 * Math.pow(1 - p, 3);
        ph1 += (2 * Math.PI * f0) / sr;
        const buzz = Math.sign(Math.sin(ph1)) * 0.45;
        const env = Math.pow(1 - p, type === 'neonStunZap' ? 1.7 : 2.6);
        d[i] = Math.tanh((buzz + hp * 1.25 + Math.sin(ph1 * 0.5) * 0.45) * env);
      } else if (type === 'echoBowDraw') {
        // Rising harmonic energy bowstring charge!
        ph1 += (2 * Math.PI * (260 + 680 * p * p)) / sr;
        ph2 += (2 * Math.PI * (520 + 1040 * p * p)) / sr;
        const env = Math.pow(p, 0.7) * Math.pow(1 - Math.max(0, (p - 0.85) / 0.15), 1.2);
        d[i] = Math.tanh((Math.sin(ph1) * 0.55 + Math.sin(ph2) * 0.35 + hp * 0.25) * env);
      } else if (type === 'echoBowFire') {
        // Massive piercing laser cylinder beam roar!
        ph1 += (2 * Math.PI * (140 - 80 * p)) / sr;
        ph2 += (2 * Math.PI * (760 - 480 * p)) / sr;
        const env = Math.pow(1 - p, 1.5);
        d[i] = Math.tanh((Math.sin(ph1) * 1.1 + Math.sin(ph2) * 0.55 + lp * 1.3 + hp * 0.65) * env);
      } else if (type === 'berserkStart') {
        // Deep golden-crimson berserk power roar + rising harmonic chord!
        ph1 += (2 * Math.PI * (82 + 78 * p * p)) / sr;
        ph2 += (2 * Math.PI * (246 + 180 * p)) / sr;
        ph3 += (2 * Math.PI * (492 + 120 * Math.sin(t * 7))) / sr;
        const env = Math.sin(Math.min(1, p * 5) * Math.PI * 0.5) * Math.pow(1 - p, 1.25);
        d[i] = Math.tanh((Math.sin(ph1) * 0.95 + Math.sin(ph2) * 0.45 + Math.sin(ph3) * 0.28 + lp * 0.9) * env);
      } else if (type === 'berserkDismiss') {
        // Ghostly phase-shift invisibility swoosh!
        ph1 += (2 * Math.PI * (620 - 410 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 9) * Math.PI * 0.5) * Math.pow(1 - p, 1.7);
        d[i] = Math.tanh((Math.sin(ph1) * 0.55 + hp * 1.45) * env);
      } else if (type === 'berserkDevour') {
        // Warm surging soul-siphon heal chime!
        ph1 += (2 * Math.PI * (330 + 220 * p)) / sr;
        ph2 += (2 * Math.PI * (495 + 330 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 6) * Math.PI * 0.5) * Math.pow(1 - p, 1.4);
        d[i] = Math.tanh((Math.sin(ph1) * 0.6 + Math.sin(ph2) * 0.45 + lp * 0.35) * env);
      } else if (type === 'missileLaunch') {
        // Twin rocket pod ignition pop + roaring thruster whoosh!
        ph1 += (2 * Math.PI * (160 + 240 * Math.pow(1 - p, 2))) / sr;
        ph2 += (2 * Math.PI * (640 - 380 * p)) / sr;
        const pop = p < 0.12 ? Math.sin((p / 0.12) * Math.PI) * 0.9 : 0;
        const env = Math.sin(Math.min(1, p * 8) * Math.PI * 0.5) * Math.pow(1 - p, 1.35);
        d[i] = Math.tanh((lp * 2.0 + hp * 0.95 + Math.sin(ph1) * 0.55 + Math.sin(ph2) * 0.25 + pop) * env);
      } else if (type === 'missileFly') {
        // Continuous 3D incoming rocket thruster roar + turbine whistle so targets clearly hear approaching missiles!
        ph1 += (2 * Math.PI * (520 + 60 * Math.sin(t * 24))) / sr;
        ph2 += (2 * Math.PI * 135) / sr;
        const env = Math.sin(p * Math.PI);
        d[i] = Math.tanh((lp * 1.45 + hp * 0.9 + Math.sin(ph1) * 0.28 + Math.sin(ph2) * 0.45) * env);
      } else if (type === 'megaRocketLaunch') {
        // Heavy artillery Mega-Rocket launch: deep sub-bass ignition thump + pressurized metallic tube blast + dense roaring booster!
        const subF = 24 + 68 * Math.exp(-t * 9.0);
        ph1 += (2 * Math.PI * subF) / sr;
        ph2 += (2 * Math.PI * (145 * Math.exp(-t * 4.5) + 46)) / sr;
        ph3 += (2 * Math.PI * (320 - 190 * p)) / sr;
        const kick = t < 0.14 ? Math.sin((t / 0.14) * Math.PI) * 1.35 : 0;
        const metalClank = t < 0.08 ? (hp * 1.5 + Math.sin(ph3 * 2.2) * 0.6) * Math.pow(1 - t / 0.08, 2.0) : 0;
        const subEnv = Math.sin(Math.min(1, t * 55) * Math.PI * 0.5) * Math.pow(1 - p, 1.15);
        const roarEnv = Math.sin(Math.min(1, p * 6.5) * Math.PI * 0.5) * Math.pow(1 - p, 1.25);
        d[i] = Math.tanh(((Math.sin(ph1) * 1.35 + Math.sin(ph2) * 0.65 + kick) * subEnv + (lp * 2.75 + hp * 0.72 + Math.sin(ph3) * 0.3) * roarEnv + metalClank) * 1.25);
      } else if (type === 'megaRocketBoom') {
        // Massive seismic Mega-Rocket detonation: chest-shaking sub-bass wave + supersonic crack + long rolling shockwave & crumbling debris!
        const subF = 18 + 64 * Math.exp(-t * 5.8);
        ph1 += (2 * Math.PI * subF) / sr;
        ph2 += (2 * Math.PI * (112 * Math.exp(-t * 7.5) + 32)) / sr;
        ph3 += (2 * Math.PI * (42 + 14 * Math.sin(t * 11))) / sr;
        const snap = t < 0.065 ? (w * 1.35 + hp * 1.85) * Math.pow(1 - t / 0.065, 1.8) : 0;
        const subEnv = Math.sin(Math.min(1, t * 75) * Math.PI * 0.5) * Math.pow(1 - p, 1.15);
        const rumbleEnv = Math.sin(Math.min(1, t * 18) * Math.PI * 0.5) * Math.pow(1 - p, 1.35);
        const debris = p > 0.12 && p < 0.88 && Math.random() < 0.055 ? (Math.random() * 2 - 1) * 0.85 * Math.pow(1 - p, 1.1) : 0;
        d[i] = Math.tanh((Math.sin(ph1) * 1.65 * subEnv + Math.sin(ph2) * 0.82 * subEnv + Math.sin(ph3) * 0.35 * rumbleEnv + lp * 3.15 * rumbleEnv + snap + debris) * 1.35);
      } else if (type === 'gemPickup') {
        // Bright sparkling 3-note crystalline amethyst gem pickup chime (A5 -> C#6 -> E6)!
        const f = p < 0.28 ? 880 : p < 0.56 ? 1108.7 : 1318.5;
        ph1 += (2 * Math.PI * f) / sr;
        ph2 += (2 * Math.PI * f * 2.0) / sr;
        ph3 += (2 * Math.PI * f * 1.5) / sr;
        const env = Math.sin(Math.min(1, p * 22) * Math.PI * 0.5) * Math.pow(1 - p, 1.55);
        d[i] = Math.tanh((Math.sin(ph1) * 0.85 + Math.sin(ph2) * 0.38 + Math.sin(ph3) * 0.25) * env);
      } else if (type === 'gemSpawn') {
        // Rising crystalline mine-shaft pop when a fresh gem ejects!
        ph1 += (2 * Math.PI * (420 + 560 * p)) / sr;
        ph2 += (2 * Math.PI * (630 + 780 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 12) * Math.PI * 0.5) * Math.pow(1 - p, 1.8);
        d[i] = Math.tanh((Math.sin(ph1) * 0.6 + Math.sin(ph2) * 0.32) * env);
      } else if (type === 'tesakSlam') {
        // Heavy seismic superhero ground-slam BOOM ("БАБАХ!"):
        // 1. Massive chest-thumping sub-bass drop (118 Hz -> 26 Hz)
        const subFreq = 26 + 92 * Math.exp(-t * 9.5);
        ph1 += (2 * Math.PI * subFreq) / sr;
        const subEnv = Math.sin(Math.min(1, t * 90) * Math.PI * 0.5) * Math.pow(1 - p, 1.35);
        const sub = Math.sin(ph1) * 1.45 * subEnv;
        // 2. Heavy iron-gauntlet & stone-crater impact crunch + shockwave rumble
        ph2 += (2 * Math.PI * (235 * Math.exp(-t * 14) + 58)) / sr;
        ph3 += (2 * Math.PI * 368) / sr;
        const crack = t < 0.09 ? (hp * 1.65 + w * 0.9) * Math.pow(1 - t / 0.09, 2.2) : 0;
        const metal = t < 0.24 ? (Math.sin(ph2) * 0.65 + Math.sin(ph3) * 0.35) * Math.pow(1 - t / 0.24, 2.8) : 0;
        const rumbleEnv = Math.sin(Math.min(1, t * 28) * Math.PI * 0.5) * Math.pow(1 - p, 1.45);
        const rumble = lp * 2.6 * rumbleEnv;
        d[i] = Math.tanh((sub + rumble + crack + metal) * 1.2);
      } else if (type === 'concussionRing') {
        // 3.0 s concussion ear-ringing (tinnitus whistle + muffled low pressure throb — sounds stunned/deafened, NOT silent!).
        ph1 += (2 * Math.PI * (2680 + 18 * Math.sin(t * 4.5))) / sr;
        ph2 += (2 * Math.PI * 5360) / sr;
        ph3 += (2 * Math.PI * (68 - 18 * p)) / sr;
        const ringEnv = Math.sin(Math.min(1, t * 14) * Math.PI * 0.5) * Math.pow(1 - p, 0.72);
        const thumpEnv = t < 0.35 ? Math.pow(1 - t / 0.35, 2.2) : 0;
        const heartbeat = 0.78 + 0.22 * Math.sin(t * 7.5);
        d[i] = Math.tanh((Math.sin(ph1) * 0.42 + Math.sin(ph2) * 0.14) * ringEnv * heartbeat + (Math.sin(ph3) * 0.85 + lp * 1.3) * thumpEnv);
      } else if (type === 'neonLaserTick') {
        // Crisp high-voltage cyan finger-laser pulse!
        ph1 += (2 * Math.PI * (1120 - 380 * p)) / sr;
        ph2 += (2 * Math.PI * (2240 + 420 * Math.sin(t * 95))) / sr;
        const env = Math.sin(Math.min(1, p * 18) * Math.PI * 0.5) * Math.pow(1 - p, 1.8);
        d[i] = Math.tanh((Math.sin(ph1) * 0.6 + Math.sin(ph2) * 0.32 + hp * 0.65) * env);
      } else if (type === 'shockArrowBlast') {
        // Cracking 7 m electric shock-arrow detonation sphere!
        ph1 += (2 * Math.PI * (180 + 520 * Math.pow(1 - p, 2.5))) / sr;
        ph2 += (2 * Math.PI * (1640 + 680 * Math.sin(t * 110))) / sr;
        const crackle = (Math.random() < 0.14 ? (Math.random() * 2 - 1) * 1.6 : 0) * Math.pow(1 - p, 1.2);
        const env = Math.sin(Math.min(1, t * 45) * Math.PI * 0.5) * Math.pow(1 - p, 1.5);
        d[i] = Math.tanh((Math.sin(ph1) * 0.9 + Math.sin(ph2) * 0.35 + lp * 1.7 + hp * 1.2 + crackle) * env);
      } else if (type === 'mineBlast') {
        // Tall upward anti-personnel mine blast: crisp initial click-crack + rising fireball roar!
        const subF = 34 + 120 * Math.exp(-t * 11);
        ph1 += (2 * Math.PI * subF) / sr;
        ph2 += (2 * Math.PI * (420 + 280 * p)) / sr;
        const pop = t < 0.08 ? (hp * 1.8 + w * 0.9) * Math.pow(1 - t / 0.08, 2) : 0;
        const roarEnv = Math.sin(Math.min(1, t * 30) * Math.PI * 0.5) * Math.pow(1 - p, 1.35);
        d[i] = Math.tanh((Math.sin(ph1) * 1.35 * roarEnv + lp * 2.4 * roarEnv + Math.sin(ph2) * 0.25 * roarEnv + pop) * 1.15);
      } else if (type === 'milliPull') {
        // Magnetic teal vacuum suction wave pulling enemies inward!
        ph1 += (2 * Math.PI * (120 + 460 * p * p)) / sr;
        ph2 += (2 * Math.PI * (240 + 680 * p)) / sr;
        const env = Math.sin(Math.min(1, p * 7) * Math.PI * 0.5) * Math.pow(1 - p, 1.4);
        d[i] = Math.tanh((Math.sin(ph1) * 0.8 + Math.sin(ph2) * 0.4 + hp * 1.15 + lp * 0.9) * env);
      } else if (type === 'springLaunch') {
        // Mechanical Hot Zone jump-pad spring release: crisp metallic latch snap + coiled "BOING-TWANG!"
        const latch = t < 0.045 ? (Math.sin(t * 2 * Math.PI * 1680) * 0.65 + hp * 1.35) * Math.pow(1 - t / 0.045, 2.2) : 0;
        const springSweep = 155 + 390 * Math.pow(Math.min(1, p * 2.2), 0.55) * Math.exp(-p * 1.55);
        const wobble = 1 + 0.14 * Math.sin(t * 2 * Math.PI * 24) * Math.exp(-t * 4.2);
        ph1 += (2 * Math.PI * springSweep * wobble) / sr;
        ph2 += (2 * Math.PI * springSweep * 2.02 * wobble) / sr;
        ph3 += (2 * Math.PI * (92 + 130 * Math.exp(-t * 9))) / sr;
        const env = Math.sin(Math.min(1, p * 18) * Math.PI * 0.5) * Math.pow(1 - p, 1.35);
        d[i] = Math.tanh(latch + (Math.sin(ph1) * 0.88 + Math.sin(ph2) * 0.34 + Math.sin(ph3) * 0.42 + lp * 0.45) * env);
      } else if (type === 'deagle') {
        // Crisp upfront .50 AE Desert Eagle gunshot: sharp muzzle crack + punchy midrange bark + clean slide snap!
        const boomF = 78 + 165 * Math.exp(-t * 36);
        ph1 += (2 * Math.PI * boomF) / sr;
        ph2 += (2 * Math.PI * (420 * Math.exp(-t * 22) + 145)) / sr;
        const crack = t < 0.042 ? (w * 1.55 + hp * 2.25) * Math.pow(1 - t / 0.042, 1.35) : 0;
        const slideSnap = t > 0.036 && t < 0.088 ? Math.sin((t - 0.036) * 2 * Math.PI * 2450) * Math.exp(-(t - 0.036) * 52) * 0.52 : 0;
        const bodyEnv = Math.sin(Math.min(1, t * 220) * Math.PI * 0.5) * Math.pow(1 - p, 2.2);
        const tailEnv = Math.pow(1 - p, 2.6);
        d[i] = Math.tanh(((Math.sin(ph1) * 0.85 + Math.sin(ph2) * 0.65) * bodyEnv + hp * 1.15 * tailEnv + lp * 0.72 * tailEnv + crack + slideSnap) * 1.12);
      } else if (type === 'springFlight') {
        // Smooth airborne wind-rush whoosh for the ~1 s parabolic spring arc!
        const arc = Math.sin(p * Math.PI);
        const airEnv = Math.pow(arc, 0.78);
        const whistleF = 240 + 260 * arc;
        ph1 += (2 * Math.PI * whistleF) / sr;
        ph2 += (2 * Math.PI * (whistleF * 1.49)) / sr;
        const breeze = hp * (0.85 + 0.55 * arc) + lp * 1.45;
        d[i] = Math.tanh((breeze + Math.sin(ph1) * 0.14 + Math.sin(ph2) * 0.07) * airEnv * 0.92);
      }
    }
    synth.set(type, buf);
    return buf;
  }
  const [duration, f, noise] = SPECS[type] || [0.12, 160, 1];
  const n = Math.ceil(sr * duration),
    buf = context.createBuffer(1, n, sr),
    d = buf.getChannelData(0),
    a = Math.min(1, (f * 10 * 2 * Math.PI) / sr);
  let lp = 0,
    ph = 0;
  for (let i = 0; i < n; i++) {
    const p = i / n,
      env = type === 'heal' ? Math.sin(Math.min(1, p * 12) * Math.PI * 0.5) * Math.pow(1 - p, 1.6) : Math.pow(1 - p, 4);
    lp += a * (Math.random() * 2 - 1 - lp);
    const freq =
      type === 'heal' ? f * (p < 0.33 ? 1 : p < 0.66 ? 1.26 : 1.5) : type === 'kill' ? (p < 0.4 ? f : f * 1.5) : f * (1 - 0.55 * p);
    ph += (2 * Math.PI * freq) / sr;
    const tone = noise < 0.5 ? Math.sin(ph) : (2 / Math.PI) * Math.asin(Math.sin(ph));
    d[i] = (lp * noise * 1.8 + tone * (1 - noise * 0.45)) * env;
  }
  synth.set(type, buf);
  return buf;
}

// Live camera basis for crisp, reliable 3D directional panning (works identically on headphones & speakers!)
const listenerState = {
  lx: 0, ly: 1.7, lz: 0,
  fx: 0, fy: 0, fz: -1,
  rx: 1, ry: 0, rz: 0,
  ready: false,
};

// Keep the Web Audio listener & cached camera basis synced to the camera every frame.
export function setListener(camera) {
  const e = camera.matrixWorld.elements;
  const rLen = Math.hypot(e[0], e[1], e[2]) || 1;
  const fLen = Math.hypot(e[8], e[9], e[10]) || 1;
  listenerState.lx = e[12];
  listenerState.ly = e[13];
  listenerState.lz = e[14];
  listenerState.rx = e[0] / rLen;
  listenerState.ry = e[1] / rLen;
  listenerState.rz = e[2] / rLen;
  listenerState.fx = -e[8] / fLen;
  listenerState.fy = -e[9] / fLen;
  listenerState.fz = -e[10] / fLen;
  listenerState.ready = true;
  if (!context) return;
  const l = context.listener,
    t = context.currentTime;
  if (l.positionX) {
    l.positionX.setValueAtTime(e[12], t);
    l.positionY.setValueAtTime(e[13], t);
    l.positionZ.setValueAtTime(e[14], t);
    l.forwardX.setValueAtTime(-e[8], t);
    l.forwardY.setValueAtTime(-e[9], t);
    l.forwardZ.setValueAtTime(-e[10], t);
    l.upX.setValueAtTime(e[4], t);
    l.upY.setValueAtTime(e[5], t);
    l.upZ.setValueAtTime(e[6], t);
  } else {
    l.setPosition(e[12], e[13], e[14]);
    l.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]);
  }
}

export function activeVoices() {
  return voices;
}

// sound(type) plays in the player's head; sound(type, position) plays in 3D at that world point.
export function sound(type, pos, mul = 1, options = {}) {
  if (!context || context.state !== 'running' || master <= 0 || voices >= MAX_VOICES) return false;
  const isStep = type.startsWith('step-');
  const isStepCategory = isStep || type === 'step';
  const isShot = !isStepCategory && SHOT_SOUNDS.has(type);
  const categoryMul = isStepCategory ? stepsVolume : isShot ? shotsVolume : sfxVolume;
  if (categoryMul <= 0) return false;
  if (isStep && (stepVoices >= 12 || voices >= MAX_VOICES - 6)) return false;
  // Don't replace missing/loading foley with the old tonal synthesis.
  if (isStep && !buffers.get(type)) return false;

  // Hard distance cull & directional spatial math BEFORE allocating Web Audio nodes!
  let spatialAtt = 1;
  let stereoPan = 0;
  let behindCutoff = 0;
  const px = pos ? Number(pos.x) || 0 : 0;
  const py = pos ? Number(pos.y) || 0 : 0;
  const pz = pos ? Number(pos.z) || 0 : 0;
  if (pos && listenerState.ready) {
    const dx = px - listenerState.lx;
    const dy = py - listenerState.ly;
    const dz = pz - listenerState.lz;
    const dist = Math.hypot(dx, dy, dz);
    const maxDist = isStep ? 36 : type === 'silenced' ? 24 : type === 'flashbang' ? 48 : 78;
    if (dist > maxDist) return false;
    const refDist = isStep ? 3.5 : type === 'silenced' ? 2.4 : 5.5;
    if (dist > refDist) {
      const frac = Math.max(0, 1 - (dist - refDist) / Math.max(0.1, maxDist - refDist));
      spatialAtt = Math.pow(frac, 1.65);
    }
    if (spatialAtt < 0.015) return false;
    if (dist > 0.15) {
      const invD = 1 / dist;
      const rightDot = (dx * listenerState.rx + dy * listenerState.ry + dz * listenerState.rz) * invD;
      const frontDot = (dx * listenerState.fx + dy * listenerState.fy + dz * listenerState.fz) * invD;
      // Smooth proximity taper within 1.4 m so sounds right on top of you don't jump left/right abruptly
      const nearBlend = Math.min(1, dist / 1.4);
      stereoPan = Math.max(-0.96, Math.min(0.96, rightDot * nearBlend));
      // Psychoacoustic pinna cue: sounds behind your head lose crisp highs so front vs back is immediately clear!
      if (frontDot < 0.1) {
        const backAmt = Math.min(1, (0.1 - frontDot) / 1.1);
        behindCutoff = 14000 - backAmt * 11200; // down to ~2800 Hz directly behind
      }
    }
  }

  const src = context.createBufferSource(),
    g = context.createGain();
  const usePistolWavForDeagle = type === 'deagle' && !!buffers.get('pistol');
  src.buffer = usePistolWavForDeagle ? buffers.get('pistol') : (buffers.get(type) || synthBuffer(type));
  if (isStep) src.playbackRate.value = 0.94 + Math.random() * 0.12;
  else if (usePistolWavForDeagle) src.playbackRate.value = 0.98 + Math.random() * 0.04;
  g.gain.value = (isStep ? (pos ? 0.42 : 0.06) : (levels[type] || 0.12)) * mul * spatialAtt * categoryMul;
  src.connect(g);
  const cleanupNodes = [src, g];
  let out = g;
  if (usePistolWavForDeagle && typeof context.createBiquadFilter === 'function') {
    const presence = context.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2400;
    presence.Q.value = 0.85;
    presence.gain.value = 3.5;
    out.connect(presence);
    cleanupNodes.push(presence);
    out = presence;
  }
  if (pos) {
    // Force mono downmix BEFORE panning so 2-channel stereo WAVs (rifle/pistol/sniper) pan cleanly Left <-> Right!
    const mono = context.createGain();
    mono.channelCount = 1;
    mono.channelCountMode = 'explicit';
    mono.channelInterpretation = 'speakers';
    out.connect(mono);
    cleanupNodes.push(mono);
    out = mono;
    if (behindCutoff > 0) {
      const lpf = context.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = behindCutoff;
      lpf.Q.value = 0.7;
      out.connect(lpf);
      cleanupNodes.push(lpf);
      out = lpf;
    }
    if (typeof context.createStereoPanner === 'function') {
      const sp = context.createStereoPanner();
      sp.pan.value = stereoPan;
      out.connect(sp);
      cleanupNodes.push(sp);
      out = sp;
    } else {
      const p = context.createPanner();
      p.panningModel = 'equalpower';
      p.distanceModel = 'linear';
      p.refDistance = 3.5;
      p.maxDistance = 78;
      p.setPosition(px, py, pz);
      out.connect(p);
      cleanupNodes.push(p);
      out = p;
    }
  }
  const bypass=(type==='flashbang'||type==='concussionRing')&&options.bypassHearing===true;out.connect(bypass?bus:gameplayBus);lastRoute={type,bypassHearing:bypass,position:pos?[px,py,pz]:null,pan:Number(stereoPan.toFixed(2))};
  voices++;
  if (isStep) stepVoices++;
  src.onended = () => {
    voices--;
    if (isStep) stepVoices--;
    for (let i = 0; i < cleanupNodes.length; i++) {
      try { cleanupNodes[i].disconnect(); } catch {}
    }
  };
  src.start();
  return true;
}

let jetNode = null;
export function setJet(on) {
  if (!context || context.state !== 'running') return;
  const t = context.currentTime;
  if (on && !jetNode) {
    const len = context.sampleRate,
      buf = context.createBuffer(1, len, context.sampleRate),
      d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.9 + (Math.random() * 2 - 1) * 0.1;
      d[i] = last * 3.2;
    }
    const src = context.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = context.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 820;
    const g = context.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2 * sfxVolume, t + 0.15);
    src.connect(f).connect(g).connect(gameplayBus);
    src.start();
    jetNode = { src, g };
  } else if (!on && jetNode) {
    const { src, g } = jetNode;
    jetNode = null;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + 0.25);
    src.stop(t + 0.3);
  }
}

// Atmospheric looping electronic/synthwave background music for the main menu (#intro).
let menuMusicNode = null;
let menuMusicBuffer = null;

function buildMenuMusicBuffer() {
  if (menuMusicBuffer) return menuMusicBuffer;
  const sr = context.sampleRate;
  const bpm = 112;
  const beat = 60 / bpm; // ~0.5357 s
  const beatsTotal = 16; // 4 bars seamless loop (~8.57 s)
  const dur = beat * beatsTotal;
  const len = Math.floor(sr * dur);
  const buf = context.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Chord progression: Am -> F -> C -> G (deep cyberpunk-arena vibe!)
  const roots = [110.0, 87.31, 130.81, 98.0]; // A2, F2, C3, G2
  const chords = [
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 261.63, 329.63, 392.0],  // C
    [196.0, 246.94, 293.66, 392.0],  // G
  ];
  const arpPattern = [0, 1, 2, 3, 2, 1, 3, 2];

  let lpNoise = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const bPos = t / beat;
    const bar = Math.min(3, Math.floor(bPos / 4));
    const beatInBar = bPos % 4;
    const eighth = Math.floor(bPos * 2);
    const eighthFrac = (bPos * 2) % 1;
    const sixteenthFrac = (bPos * 4) % 1;

    // 1. Warm pulsing synth bass on eighth notes
    const bassFreq = roots[bar];
    const bassEnv = Math.exp(-eighthFrac * 4.5);
    const bass = (Math.sin(2 * Math.PI * bassFreq * t) * 0.72 + Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.28) * bassEnv * 0.34;

    // 2. Lush stereo pad chord
    const ch = chords[bar];
    const barFrac = beatInBar / 4;
    const padEnv = Math.sin(Math.min(1, barFrac * 6) * Math.PI * 0.5) * (0.78 + 0.22 * Math.sin(t * 1.4));
    let padL = 0, padR = 0;
    for (let k = 0; k < ch.length; k++) {
      const detune = (k % 2 ? 1 : -1) * 0.45;
      padL += Math.sin(2 * Math.PI * (ch[k] + detune) * t) * 0.085;
      padR += Math.sin(2 * Math.PI * (ch[k] - detune) * t) * 0.085;
    }
    padL *= padEnv;
    padR *= padEnv;

    // 3. Shimmering stereo pentatonic arpeggio lead (16th notes)
    const arpStep = Math.floor(bPos * 4) % arpPattern.length;
    const arpFreq = ch[arpPattern[arpStep]] * 2.0;
    const arpEnv = Math.sin(Math.min(1, sixteenthFrac * 14) * Math.PI * 0.5) * Math.exp(-sixteenthFrac * 6.5);
    const arpTone = (Math.sin(2 * Math.PI * arpFreq * t) + 0.35 * Math.sin(2 * Math.PI * arpFreq * 2 * t)) * arpEnv * 0.14;
    const pan = 0.5 + 0.35 * Math.sin(bPos * 0.8);

    // 4. Soft electronic kick on beats 0 & 2 + gentle hi-hat tick on off-beats
    const kickFrac = bPos % 2;
    const kickEnv = kickFrac < 0.22 ? Math.exp(-kickFrac * 22) : 0;
    const kick = kickEnv > 0 ? Math.sin(2 * Math.PI * (42 + 88 * Math.exp(-kickFrac * 26)) * t) * kickEnv * 0.38 : 0;
    const w = Math.random() * 2 - 1;
    lpNoise += 0.35 * (w - lpNoise);
    const hatEnv = (eighth % 2 === 1 && eighthFrac < 0.16) ? Math.exp(-eighthFrac * 35) * 0.09 : 0;
    const hat = (w - lpNoise) * hatEnv;

    // Smooth micro-fade at loop edges so looping is 100% click-free
    const edgeFade = Math.min(1, i / 400, (len - 1 - i) / 400);
    L[i] = Math.tanh((bass + padL + arpTone * (1 - pan * 0.45) + kick + hat) * edgeFade);
    R[i] = Math.tanh((bass + padR + arpTone * (0.55 + pan * 0.45) + kick + hat) * edgeFade);
  }
  menuMusicBuffer = buf;
  return buf;
}

export function startMenuMusic() {
  try {
    ensure();
    if (!context || context.state !== 'running' || menuMusicNode) return false;
    const src = context.createBufferSource();
    src.buffer = buildMenuMusicBuffer();
    src.loop = true;
    const g = context.createGain();
    const t = context.currentTime;
    const targetGain = musicVolume <= 0 ? 0.0001 : MENU_MUSIC_BASE_GAIN * musicVolume;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(targetGain, t + 0.8);
    src.connect(g).connect(bus);
    src.start();
    menuMusicNode = { src, g };
    return true;
  } catch {
    return false;
  }
}

export function stopMenuMusic() {
  if (!menuMusicNode || !context) return;
  const { src, g } = menuMusicNode;
  menuMusicNode = null;
  try {
    const t = context.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.55);
    src.stop(t + 0.6);
  } catch {}
}

// High-energy 140 BPM Arena-Trap battle music for all matches (brass/synth fanfare lead + 808 bass + trap hi-hat rolls).
let battleMusicNode = null;
let battleMusicBuffer = null;

function buildBattleMusicBuffer() {
  if (battleMusicBuffer) return battleMusicBuffer;
  const sr = context.sampleRate;
  const bpm = 140;
  const beat = 60 / bpm; // ~0.42857 s
  const beatsTotal = 32; // 8 bars seamless loop (~13.71 s)
  const dur = beat * beatsTotal;
  const len = Math.floor(sr * dur);
  const buf = context.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // D minor arena-trap progression across 8 bars: Dm - Bb - C - A7 | Dm - Bb - Gm - A7
  const bassRoots = [73.42, 58.27, 65.41, 55.00, 73.42, 58.27, 49.00, 55.00];
  const stabChords = [
    [293.66, 349.23, 440.00], // Dm
    [233.08, 293.66, 349.23], // Bb
    [261.63, 329.63, 392.00], // C
    [220.00, 277.18, 329.63], // A
    [293.66, 349.23, 440.00], // Dm
    [233.08, 293.66, 349.23], // Bb
    [196.00, 233.08, 293.66], // Gm
    [220.00, 277.18, 329.63], // A
  ];
  // Heroic staccato brass/synth hook (eighth-note grid: 8 steps per bar, 0 = rest)
  const leadNotes = [
    // Bars 1-4 (A-section fanfare)
    587.33, 0, 698.46, 880.00, 0, 783.99, 698.46, 587.33,
    466.16, 0, 587.33, 698.46, 0, 659.25, 587.33, 466.16,
    523.25, 0, 659.25, 783.99, 0, 698.46, 659.25, 523.25,
    440.00, 554.37, 659.25, 0, 880.00, 0, 659.25, 554.37,
    // Bars 5-8 (B-section octave lift + energetic turnaround)
    587.33, 880.00, 0, 1046.50, 880.00, 783.99, 698.46, 0,
    932.33, 0, 880.00, 698.46, 587.33, 0, 698.46, 587.33,
    783.99, 0, 698.46, 587.33, 466.16, 587.33, 698.46, 783.99,
    880.00, 0, 659.25, 554.37, 440.00, 554.37, 659.25, 880.00,
  ];
  // Trap kick hits in beats within each 4-beat bar
  const kickBeats = [0.0, 0.75, 1.5, 2.75, 3.5];

  let lpNoise = 0, hpNoise = 0, prevW = 0;
  let brassLpL = 0, brassLpR = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const bPos = t / beat;
    const bar = Math.min(7, Math.floor(bPos / 4));
    const beatInBar = bPos % 4;
    const eighthIdx = Math.min(63, Math.floor(bPos * 2));
    const eighthFrac = (bPos * 2) % 1;
    const sixteenthFrac = (bPos * 4) % 1;
    const w = Math.random() * 2 - 1;
    lpNoise += 0.22 * (w - lpNoise);
    hpNoise = 0.84 * (hpNoise + w - prevW);
    prevW = w;

    // 1. Punchy Trap Kick + Deep 808 Sub-Bass
    let kickDist = 9;
    for (let k = 0; k < kickBeats.length; k++) {
      const d = beatInBar - kickBeats[k];
      if (d >= 0 && d < kickDist) kickDist = d;
    }
    const kickSec = kickDist * beat;
    const kickEnv = kickSec < 0.14 ? Math.exp(-kickSec * 28) : 0;
    const kick = kickEnv > 0 ? Math.sin(2 * Math.PI * (42 + 128 * Math.exp(-kickSec * 42)) * kickSec) * kickEnv * 0.62 : 0;

    const rootHz = bassRoots[bar];
    const subEnv = Math.min(1, kickSec * 90) * Math.exp(-kickSec * 2.4);
    const sub808 = (Math.sin(2 * Math.PI * rootHz * t) * 0.78 + Math.sin(2 * Math.PI * rootHz * 2 * t) * 0.24) * subEnv * 0.44;

    // 2. Crisp Trap Snare / Clap on beat 2.0 (plus energetic snare roll on bar 7 beat 3.5)
    let snareSec = beatInBar - 2.0;
    if (bar === 7 && beatInBar >= 3.5) snareSec = ((beatInBar - 3.5) % 0.25) * beat;
    else snareSec *= beat;
    const snareEnv = snareSec >= 0 && snareSec < 0.16 ? Math.exp(-snareSec * 26) : 0;
    const snareTone = snareEnv > 0 ? Math.sin(2 * Math.PI * (195 * Math.exp(-snareSec * 18) + 120) * snareSec) * snareEnv * 0.28 : 0;
    const snareNoise = snareEnv > 0 ? (hpNoise * 0.52 + lpNoise * 0.18) * snareEnv : 0;
    const snare = snareTone + snareNoise;

    // 3. Driving Trap Hi-Hats with 32nd-note rolls on beats 1.5..2.0 & 3.5..4.0
    const isRoll = (beatInBar >= 1.5 && beatInBar < 2.0) || (beatInBar >= 3.5 && beatInBar < 4.0);
    const hatFrac = isRoll ? (bPos * 8) % 1 : sixteenthFrac;
    const hatGate = isRoll ? true : ((Math.floor(bPos * 4) % 2) === 0);
    const hatEnv = hatGate && hatFrac < 0.28 ? Math.exp(-hatFrac * 24) * (isRoll ? 0.12 : 0.095) : 0;
    const hat = hpNoise * hatEnv;

    // 4. Heroic Staccato Brass / Synth Fanfare Lead (stereo detuned saw/harmonic stack)
    const leadHz = leadNotes[eighthIdx];
    let leadL = 0, leadR = 0;
    if (leadHz > 0) {
      const lEnv = Math.sin(Math.min(1, eighthFrac * 18) * Math.PI * 0.5) * Math.exp(-eighthFrac * 3.8);
      const sawL = ((leadHz * t) % 1) * 2 - 1;
      const sawR = (((leadHz * 1.004) * t) % 1) * 2 - 1;
      const sq = Math.sign(Math.sin(2 * Math.PI * leadHz * t)) * 0.28;
      const rawL = (sawL * 0.65 + sq + Math.sin(2 * Math.PI * leadHz * 2 * t) * 0.2) * lEnv;
      const rawR = (sawR * 0.65 + sq + Math.sin(2 * Math.PI * leadHz * 2 * t) * 0.2) * lEnv;
      const cutoff = 0.22 + 0.35 * lEnv;
      brassLpL += cutoff * (rawL - brassLpL);
      brassLpR += cutoff * (rawR - brassLpR);
      leadL = brassLpL * 0.28;
      leadR = brassLpR * 0.28;
    } else {
      brassLpL *= 0.94;
      brassLpR *= 0.94;
    }

    // 5. Rhythmic Off-Beat Brass Chord Stabs (beats 0.0 & 2.5)
    const ch = stabChords[bar];
    const stabFrac = beatInBar < 1.0 ? beatInBar : (beatInBar >= 2.5 && beatInBar < 3.5 ? beatInBar - 2.5 : -1);
    let chordL = 0, chordR = 0;
    if (stabFrac >= 0 && stabFrac < 0.45) {
      const cEnv = Math.sin(Math.min(1, stabFrac * 24) * Math.PI * 0.5) * Math.exp(-stabFrac * 7.5) * 0.09;
      for (let k = 0; k < ch.length; k++) {
        const det = (k % 2 ? 1 : -1) * 0.7;
        chordL += Math.sin(2 * Math.PI * (ch[k] + det) * t) * cEnv;
        chordR += Math.sin(2 * Math.PI * (ch[k] - det) * t) * cEnv;
      }
    }

    const edgeFade = Math.min(1, i / 400, (len - 1 - i) / 400);
    const monoCore = kick + sub808 + snare;
    L[i] = Math.tanh((monoCore + hat * 0.85 + leadL + chordL) * edgeFade);
    R[i] = Math.tanh((monoCore + hat * 1.15 + leadR + chordR) * edgeFade);
  }
  battleMusicBuffer = buf;
  return buf;
}

export function startBattleMusic() {
  try {
    ensure();
    if (!context || context.state !== 'running' || battleMusicNode) return false;
    stopMenuMusic();
    const src = context.createBufferSource();
    src.buffer = buildBattleMusicBuffer();
    src.loop = true;
    const g = context.createGain();
    const t = context.currentTime;
    const targetGain = musicVolume <= 0 ? 0.0001 : BATTLE_MUSIC_BASE_GAIN * musicVolume;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(targetGain, t + 0.65);
    src.connect(g).connect(bus);
    src.start();
    battleMusicNode = { src, g };
    return true;
  } catch {
    return false;
  }
}

export function stopBattleMusic() {
  if (!battleMusicNode || !context) return;
  const { src, g } = battleMusicNode;
  battleMusicNode = null;
  try {
    const t = context.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.45);
    src.stop(t + 0.5);
  } catch {}
}
