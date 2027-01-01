import { PLAYER_MAX_HP, PLAYER_MOVE_SPEED_SCALE, BOT_PISTOL_DAMAGE } from './balance.js';
import{createTurrets}from'./turret.js';
import{createFlashbang}from'./flashbang.js';
import{buildLmg,buildKnife}from'./echo-weapons.js';
import{createEchoCombat}from'./echo-combat.js';
import { penetrationTrace } from './penetration.js';
import { createCameraRecoil } from './camera-recoil.js';
import { buildPulseRifle } from './pulse-rifle.js';
import { createAccuracy } from './accuracy.js';
import { buildSmg } from './smg.js';
import { buildBizon, buildSuppressedM4, buildBibiBat, buildBarleyRevolver, buildNecroStaff, buildUsp, applyUspMortisSkin, buildDesertEagle, buildShorty, buildIceStaff, buildAlchemistStaff, buildToyBlaster, buildBulldog, buildCardDeck, buildRocketLauncher } from './agent-weapons.js';
import { createSoloAgents, validAgentCast } from './solo-agents.js';
import { createBrawlAgents, BIBI_ULT_RANGE, BARLEY_SLOW_RANGE, BARLEY_SLOW_FACTOR } from './brawl-agents.js';
import { createNecroAgent } from './necro-agent.js';
import { createEngineerStations } from './engineer-station.js';
import { createHeroUltimates, buildEchoBowViewmodel, buildFireballViewmodel, buildFragViewmodel, buildNovaSmokeViewmodel, ECHO_BOW_ANIM_TIME, ECHO_BOW_FIRE_AT } from './hero-ultimates.js';
import { createKuferAgent, KUFER_SMOKE_SLOW_FACTOR } from './kufer-agent.js';
import { createSkyeAgent, buildWolfFirstPersonRig, SKYE_WOLF_VISION_RADIUS } from './skye-agent.js';
import {
  createDinodedAgent,
  buildDinoDualSticksViewmodel,
  animateDinoDualSticks,
  buildDinoBarrelViewmodel,
  buildDinoHandBombViewmodel,
  DINODED_BARREL_COST,
} from './dinoded-agent.js';
import { createDinodedChicken, DINODED_CHICKEN_COST } from './dinoded-chicken.js';
import {
  createIcemageAgent,
  applyFrostEffect,
  applyIceSkisVisual,
  buildIceSkisMesh,
  animateIceStaffViewmodel,
  ICEMAGE_Q_COST,
  ICEMAGE_SKIS_DURATION,
  ICEMAGE_SKIS_FWD_MUL,
  ICEMAGE_SKIS_JUMP_MUL,
} from './icemage-agent.js';
import {
  createTesakAgent,
  buildTesakFistsViewmodel,
  animateTesakFistsViewmodel,
  computeTesakFallDamage,
  TESAK_HOOK_COST,
} from './tesak-agent.js';
import {
  createAlchemistAgent,
  buildAlchPotionViewmodel,
  ALCH_FIRE_RATE_MS,
  ALCH_WALL_COST,
  ALCH_POTION_SPEED_MUL,
  ALCH_POTION_FURY_MUL,
  ALCH_POTION_IRON_SHIELD,
  ALCH_POTION_META,
} from './alchemist-agent.js';
import {
  createMortisAgent,
  buildMortisShovelViewmodel,
  MORTIS_Q_COST,
  MORTIS_RATE_MS,
} from './mortis-agent.js';
import {
  createBarrelAgent,
  buildBarrelDualShotgunsViewmodel,
  BARREL_Q_COST,
  BARREL_SHOTGUN_RATE_MS,
  BARREL_SHOTGUN_SPREAD_MUL,
  BARREL_SHOTGUN_PELLET_DMG_MUL,
} from './barrel-agent.js';
import {
  createHeroEAbilities,
  buildPulsePillViewmodel,
} from './hero-e-abilities.js';
import {
  createHeroEAbilities2,
  buildNeonFingerViewmodel,
  buildEngineerMineViewmodel,
  ECHO_SHOCK_COST,
} from './hero-e-abilities-2.js';
import {
  createFortuneAgent,
  buildFortuneVortexOrbVm,
  FORTUNE_CARD_RATE_MS,
  FORTUNE_CARD_CAP,
  FORTUNE_Q_COST,
} from './fortune-agent.js';
import {
  createFadeAgent,
  buildFadeOrbViewmodel,
  FADE_PROWLER_COST,
  FADE_PROWLER_SLOW_MUL,
} from './fade-agent.js';
import {
  createBrockAgent,
  BROCK_RATE_MS,
  BROCK_CAP,
  BROCK_Q_COST,
  BROCK_E_COST,
  BROCK_ULT_COST,
  BROCK_ULT_DURATION,
} from './brock-agent.js';
import { createWallDestroyer } from './wall-destroyer.js';
import {
  createPandaAgent,
  buildPandaHandsViewmodel,
  animatePandaHandsViewmodel,
  PANDA_ORB_DMG,
  PANDA_ORB_HEAD_DMG,
  PANDA_ORB_RATE_MS,
  PANDA_ORB_CAP,
  PANDA_Q_COST,
  PANDA_Q_SPEED_MUL,
  PANDA_Q_LIFESTEAL_RATIO,
} from './panda-agent.js';
import { createGemGrabMode, setGlobalBushXray, GEM_HALF_W, GEM_HALF_L, GEM_MAX_FOOT_Y, GEM_MAPS, GEM_COLS, GEM_ROWS } from './gem-grab.js';
import { createBountyMode, BOUNTY_HALF_W, BOUNTY_HALF_L, BOUNTY_MAX_FOOT_Y, BOUNTY_DURATION, BOUNTY_GRID, BOUNTY_MAPS, BOUNTY_COLS, BOUNTY_ROWS } from './bounty-mode.js';
import { createDestraballMode, BALL_HALF_W, BALL_HALF_L, BALL_MAX_FOOT_Y, DESTRABALL_DURATION, GOAL_HALF_W, GOAL_LINE_Z, GOAL_BACK_Z, GOAL_SPAWN_Z, DESTRABALL_GRID, DESTRABALL_MAPS, BALL_COLS, BALL_ROWS } from './destraball-mode.js';
import { createHotZoneMode, HZ_HALF_W, HZ_HALF_L, HZ_MAX_FOOT_Y, HZ_DURATION, HZ_MAPS, HZ_COLS, HZ_ROWS, HZ_ZONE_RADIUS } from './hotzone-mode.js';
import { createVolleyMode, VOLLEY_HALF_W, VOLLEY_HALF_L, VOLLEY_MAX_FOOT_Y, VOLLEY_DURATION, VOLLEY_GRID, VOLLEY_MAPS, VOLLEY_COLS, VOLLEY_ROWS } from './volley-mode.js';
import { createGiftMode, GIFT_HALF_W, GIFT_HALF_L, GIFT_MAX_FOOT_Y, GIFT_DURATION, GIFT_GRID, GIFT_COLS, GIFT_ROWS } from './gift-mode.js';
import { createShowdownMode, SD_HALF, SD_MAX_FOOT_Y, SD_GRID, SD_MAPS, SD_SIZE, SD_POISON_DELAY, SD_POISON_SHRINK_DUR, SD_CUBE_BONUS } from './showdown-mode.js';
import { buildSoloAgentHero } from './agent-heroes.js';
import {
  HERO_BOT_PASSIVE_CHARGE_MULT,
  WH_PING_PERIOD,
  WH_PING_DURATION,
  BOT_DIFFICULTIES,
  BOT_FIRE_REACT_DELAY,
  botAimDelayForDifficulty,
  botTurnRateForDifficulty,
  BARLEY_BOT_MAX_CHARGE,
  BARLEY_BOT_MAG,
  BARLEY_BOT_FIRE_INTERVAL,
  LUX_BOT_MAG,
  LUX_BOT_FIRE_INTERVAL,
  LUX_BOT_DAMAGE,
  LUX_BOT_RELOAD,
  LUX_BOT_ULT_RADIUS,
  NOVA_BOT_MAG,
  NOVA_BOT_FIRE_INTERVAL,
  NOVA_BOT_DAMAGE,
  NOVA_BOT_RELOAD,
  NOVA_BOT_ULT_RADIUS,
  NOVA_BOT_ULT_DAMAGE,
  HERO_RETREAT_ANCHORS,
  retreatAnchorFor,
  pickTeamBotHeroes,
  barleyRevolverDamage,
  barleyShouldCharge,
  barleySelectGoal,
  luxSelectGoal,
  luxShouldUseAbilities,
  novaChooseSmokeTarget,
  novaShouldCastUlt,
  novaSelectGoal,
  shouldTeamRotateToBase,
  shouldCollectFloorToOvertake,
  shouldWallhackHuntPlayer,
  assignHeroGemTargets,
} from './barley-ai.js';
import { createBehaviorLearner } from './behavior-learner.js';
import { createTacticalMap, targetVisibleToTeam } from './tactical-map.js';
import { installSceneryDetail } from './scenery-detail.js';
import { createVoltOrb, disposeVoltOrb, transitDuration } from './volt-transit.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createPreview, recolorBlaster, buildHero, renderHeroPortraits, getHeroPortrait } from './heroes.js';
import { HEROES, Q_HEROES, E_HEROES, ULT_HEROES } from './roster.js';
import { buildShotgun } from './neon.js';
import { ABILITY_COST, createAbilityCharge } from './ability-charge.js';
import { batchStaticBoxes, makeVisibilityQuery } from './performance.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';
import { zoomFov, spreadOffset, findPath, shotgunPelletDamage, shotgunPattern } from './combat-utils.js';
import { sound, unlockAudio, setVolume, setMusicVolume, setSfxVolume, setStepsVolume, setShotsVolume, setJet, setListener, suspendAudio, resumeAudio, footstep, setFootstepLevels, setHearing, startMenuMusic, stopMenuMusic, startBattleMusic, stopBattleMusic } from './sound.js';
import { createEffects } from './effects.js';
import { createMedkits, createBoostPickup } from './pickups.js';
import { createHealFx, createSpeedFx } from './heal-fx.js';
const healFx = createHealFx();
const speedFx = createSpeedFx();
import { connectMp, createRemote, isRemoteMesh, remoteIdOf, buildRifle, silentNetworkShot } from './mp.js';
import {
  blueMat,
  botMat,
  coverMat,
  darkMat,
  floorMat,
  jointMat,
  mat,
  neon,
  outlineMat,
  redMat,
  rnd,
  roofTex,
  texMat,
  tileFloorMat,
  toonRamp,
  towerTex,
  visorMat,
  wallMat,
  waterTex,
  worldUV,
} from './materials.js';
import { HUD_HTML, clockText, renderSummary } from './hud.js';
import { createKillfeed, getWeaponIconSvg } from './killfeed.js';

const app = document.querySelector('#app');
app.innerHTML = HUD_HTML;
const killfeed = createKillfeed(document.querySelector('#killfeed'));
const WEAPON_SHORT = ['GLOCK', 'АК-47', 'SR-1', 'ДУАЛ', 'SG-8', 'ВИХРЬ-35', 'ОПЛОТ-20', 'ТАЙФУН', 'НОЖ', 'PP-BIZON', 'M4-S', 'БИТА', 'РЕВОЛЬВЕР', 'ПОСОХ', 'USP-S', 'ДИНАМИТ', 'ПОСОХ ЛЬДА', 'КУЛАКИ', 'ПОСОХ АЛХИМИКА', 'ЛОПАТА', 'ШОРТИ', 'ДВОЙНЫЕ ДРОБОВИКИ', 'БЛАСТЕР', 'БУЛЬДОГ', 'КОЛОДА КАРТ', 'РАКЕТНИЦА', 'DESERT EAGLE', 'СФЕРА ПАНДЫ'];
const weaponShort = (idx) => WEAPON_SHORT[idx] || 'ОРУЖИЕ';
let lastHitMeta = null;
let gameMode = 'classic';
let selectedMode = 'showdown'; // Showdown is the default mode every time you launch the game!
let selectedHzMap = 'map1'; // 'map1' (Пружины) | 'map2' (Параллельная игра)
let selectedGemMap = 'map1'; // 'map1' (Роковая шахта) | 'map2' (Кристальный форт)
let selectedBallMap = 'map1'; // 'map1' (Стадион) | 'map2' (Перекрёсток)
let selectedVolleyMap = 'map1'; // 'map1' (Пляж) | 'map2' (Аркада)
let selectedBountyMap = 'map1'; // 'map1' (Каньон) | 'map2' (Телепорты)
let selectedSdMap = 'map1'; // 'map1' (Кислотные озёра) | 'map2' (Тысяча озёр)
const behaviorLearner = createBehaviorLearner();
if (typeof window !== 'undefined') window.__destroyerBehaviorLearner = behaviorLearner;
let whAlertActive = false;
let whPingClock = 0;
let whLastPingPos = null;
let lastKilledWasHeroBot = false;
let lastKilledVictimName = null;
let botDifficulty = (() => {
  try {
    const saved = localStorage.getItem('destroyer-bot-diff');
    return saved === 'off' || BOT_DIFFICULTIES[saved] ? saved : 'medium';
  } catch {
    return 'medium';
  }
})();
let friendBots = 'off';
const activeBotDifficulty = () => {
  const d = mp ? friendBots : botDifficulty;
  return BOT_DIFFICULTIES[d] ? d : 'medium';
};
const botAimDelay = () => botAimDelayForDifficulty(activeBotDifficulty());
const botTurnRate = () => botTurnRateForDifficulty(activeBotDifficulty());
const GEM_BOT_WEAPONS = [
  { name: 'АК-47', rate: 0.14, dmg: 14, pellets: 1, spread: 0.015, sound: 'rifle', color: 0xff586a, mag: 28 },
  { name: 'ДРОБОВИК', rate: 0.72, dmg: 8, pellets: 5, spread: 0.085, sound: 'shotgun', color: 0xff9e3d, mag: 6 },
  { name: 'ВИХРЬ-35', rate: 0.085, dmg: 8.5, pellets: 1, spread: 0.028, sound: 'rifle', color: 0xc084fc, mag: 35 },
  { name: 'SR-1', rate: 0.78, dmg: 34, pellets: 1, spread: 0.004, sound: 'sniper', color: 0xffe478, mag: 10 },
];

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9cbd5);
scene.fog = new THREE.Fog(0xa9cbd5, 84, 430);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.08, 520);
camera.position.set(0, 1.7, -27);
camera.rotation.order = 'YXZ';
camera.rotation.y = Math.PI;
const GRAPHICS = {
  ultra: { label: 'МИНИМУМ', ratio: 0.65, maxPixels: 650000, shadow: 0, bloom: false },
  fast: { label: 'БЫСТРО', ratio: 0.8, maxPixels: 1000000, shadow: 0, bloom: false },
  balanced: { label: 'БАЛАНС', ratio: 1, maxPixels: 1500000, shadow: 0, bloom: false },
  high: { label: 'ВЫСОКОЕ', ratio: 1.5, maxPixels: 2400000, shadow: 1024, bloom: true },
};
let graphicsName = 'balanced';
try { const saved = localStorage.getItem('destroyer-graphics-v18'); if (Object.hasOwn(GRAPHICS, saved)) graphicsName = saved; } catch {}
let graphics = GRAPHICS[graphicsName];
const renderRatio = () => Math.min(devicePixelRatio || 1, graphics.ratio, Math.sqrt(graphics.maxPixels / Math.max(1, innerWidth * innerHeight)));
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(renderRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !!graphics.shadow;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x7fae6a, 1.05));
const key = new THREE.DirectionalLight(0xfff4e0, 2.5);
key.position.set(-34, 52, 22);
key.castShadow = true;
key.shadow.mapSize.set(graphics.shadow || 1024, graphics.shadow || 1024);
Object.assign(key.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 5, far: 160 });
key.shadow.camera.updateProjectionMatrix();
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.035;
key.shadow.radius = 2;
scene.add(key);
const fill = new THREE.DirectionalLight(0xcfe4ff, 0.6);
fill.position.set(30, 20, -26);
scene.add(fill);
const fx = createEffects(scene);
// Medkits stand in the middle of both covered bridges.
const medkits = createMedkits(scene, [
  [-16, 0, 0],
  [16, 0, 0],
]);
// Underground tunnel boost pickup right in the middle of the through-tunnel (respawns every 30 s).
const tunnelBoost = createBoostPickup(scene, [0, -4.0, 0]);
const BOOST_DURATION = 15;
const boost = { time: 0, shield: 0 };
const alchPotion = { speed: 0, fury: 0, iron: 0, shield: 0 };
const solids = [],
  colliders = [],
  PR = 0.35;
let visibility = makeVisibilityQuery(solids);
const wallProfiles=[{t:.22,r:.45,color:0xb89a6d},{t:.4,r:1.1,color:0xb3bac1},{t:.65,r:1.8,color:0x7c8997}].map(p=>{const m=wallMat.clone();m.color.setHex(p.color);m.userData={...m.userData,penetrationResistance:p.r};return{...p,material:m};});
function wallProfile(x,z){return wallProfiles[Math.abs(Math.round(x*3+z*5))%3];}
function box(x, y, z, sx, sy, sz, material, solid = true) {
  const o = new THREE.Mesh(worldUV(new THREE.BoxGeometry(sx, sy, sz), sx, sy, sz, material), material);
  if (material.userData?.outline) {
    const ol = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.06, sy + 0.06, sz + 0.06), outlineMat);
    ol.raycast = () => {};
    ol.userData.staticOutline = true;
    o.add(ol);
  }
  o.userData.staticBox = true;
  o.userData.penetrationResistance=material.userData?.penetrationResistance??(material===floorMat?2.5:material===darkMat?2.2:1.15);
  o.position.set(x, y, z);
  o.castShadow = solid;
  o.receiveShadow = true;
  scene.add(o);
  if (solid) solids.push(o);
  return o;
}
floorMat.polygonOffset = true;
floorMat.polygonOffsetFactor = 2;
floorMat.polygonOffsetUnits = 2;
for (const sz of [-1, 1]) {
  box(-19.1, -0.2, sz * 19.5, 33.8, 0.4, 33, floorMat);
  box(19.1, -0.2, sz * 19.5, 33.8, 0.4, 33, floorMat);
  box(0, -0.2, sz * 6, 4.4, 0.4, 6, floorMat);
  box(0, -0.2, sz * 26.75, 4.4, 0.4, 18.5, floorMat);
}
const waterMat = new THREE.MeshStandardMaterial({
  map: waterTex,
  roughness: 0.08,
  metalness: 0.1,
  transparent: true,
  opacity: 0.9,
  emissive: 0x0a7fa0,
  emissiveIntensity: 0.45,
});
box(0, -0.8, 0, 72, 0.15, 6, waterMat, false);
box(0, -1.25, 0, 72, 0.2, 6, mat(0xf0e2b8), false);
for (const bank of [-1, 1]) box(0, -0.65, bank * 2.95, 72, 1.2, 0.1, wallMat, false);
for (const x of [-16, 16]) {
  box(x, -0.12, 0, 6, 0.24, 7, wallMat);
  for (const side of [-1, 1]) box(x + side * 2.8, 0.12, 0, 0.15, 0.24, 7, darkMat, false);
}
const riverBlocks = [
  { x: -27.5, z: 0, hw: 8.5, hd: 3 },
  { x: 0, z: 0, hw: 13, hd: 3 },
  { x: 27.5, z: 0, hw: 8.5, hd: 3 },
];
const isBrawlMode = () => gameMode === 'gemgrab' || gameMode === 'bounty' || gameMode === 'destraball' || gameMode === 'hotzone' || gameMode === 'volley' || gameMode === 'giftsteal' || gameMode === 'showdown';
function inRiver(x, z) {
  if (isBrawlMode()) return false;
  return Math.abs(z) < 3 && Math.abs(x - 16) > 3 && Math.abs(x + 16) > 3;
}
// ── Safe respawn bases behind the north/south walls (replace the stands there) ──
// Each team's base is closed by walls and a roof; the only ways out are two gates in the arena wall.
// Enemies cannot enter (clamped for players, gates blocked in bot pathing) and fresh spawns get a short shield + speed boost.
const BASE = { hw: 17, z0: 36.5, z1: 48.2, gates: [-15, -5, 5, 15], gateW: 3 };
function barrierTexture(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#05080f';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.globalAlpha = 0.85;
  for (let i = 0; i <= 128; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.5, 1.6);
  return t;
}
const baseSide = (team) => (team === 'red' ? 1 : -1);
const inOwnBase = (x, z, team) => !isBrawlMode() && Math.abs(x) < BASE.hw + 0.3 && z * baseSide(team) > BASE.z0;
const gateBlocks = { red: [], blue: [] };
const SPAWN_SHIELD = 4;
function buildBase(sz) {
  const team = sz > 0 ? 'red' : 'blue',
    lineColor = neon(sz > 0 ? 0xff2f45 : 0x2f8bff),
    zc = sz * ((35.5 + BASE.z1 + 1) / 2),
    zLen = BASE.z1 + 1 - 35.5,
    solidBox = (x, y, z, w, h, d, m) => {
      box(x, y, z, w, h, d, m);
      colliders.push({ x, z, hw: w / 2 + 0.06, hd: d / 2 + 0.06, y1: y + h / 2, indestructible: true });
    };
  // Arena wall: pieces and lintels leave four 3 m gates, spread wide: two inner (x = ±5) and two flank exits (x = ±15).
  for (const sx of [-1, 1]) {
    solidBox(sx * 26.25, 3.5, sz * 36, 19.5, 7, 1, wallMat);
    solidBox(sx * 10, 3.5, sz * 36, 7, 7, 1, wallMat);
  }
  solidBox(0, 3.5, sz * 36, 7, 7, 1, wallMat);
  // Energy barrier: nothing can be shot through it from either side; it is opaque from the arena and see-through from the base.
  const barrierMat = new THREE.MeshBasicMaterial({ map: barrierTexture(sz > 0 ? '#ff2f45' : '#2f8bff'), side: THREE.FrontSide }),
    barrierHitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false });
  for (const gx of BASE.gates) {
    box(gx, 5.1, sz * 36, BASE.gateW, 3.8, 1, wallMat);
    const barrierGeo = new THREE.PlaneGeometry(BASE.gateW, 3.2),
      barrierView = new THREE.Mesh(barrierGeo, barrierMat), // visual only: opaque from the arena, transparent from the base
      barrier = new THREE.Mesh(barrierGeo, barrierHitMat); // invisible, stops every bullet / sight line from both sides
    for (const m of [barrierView, barrier]) {
      m.position.set(gx, 1.6, sz * 36);
      m.rotation.y = sz > 0 ? Math.PI : 0; // front face looks at the arena
      scene.add(m);
    }
    barrierView.raycast = () => {};
    barrier.userData.oneWayBarrier = { z: sz * 36, x: gx, hw: BASE.gateW / 2, h: 3.2 };
    solids.push(barrier);
    box(gx, 3.22, sz * 35.44, BASE.gateW + 0.2, 0.1, 0.06, lineColor, false);
    for (const e of [-1, 1]) box(gx + e * (BASE.gateW / 2 + 0.05), 1.6, sz * 35.44, 0.1, 3.2, 0.06, lineColor, false);
    // Glowing lane leading out of the gate.
    box(gx, 0.04, sz * 31.5, 1.2, 0.03, 9, lineColor, false);
    gateBlocks[team === 'red' ? 'blue' : 'red'].push({ x: gx, z: sz * 36, hw: BASE.gateW / 2 + 0.3, hd: 0.6 });
  }
  // Base shell.
  const W = BASE.hw * 2;
  // Floor and roof start inside the arena wall (z = 36) so no faces are coplanar with the arena floor / wall face.
  const zIn = sz * ((36 + BASE.z1 + 1) / 2),
    zInLen = BASE.z1 + 1 - 36,
    zSide = sz * ((BASE.z0 + BASE.z1 + 0.5) / 2);
  box(0, -0.2, zIn, W + 2.2, 0.4, zInLen, floorMat);
  for (const sx of [-1, 1]) solidBox(sx * (BASE.hw + 0.5), 2.25, zSide, 1, 4.5, BASE.z1 + 0.5 - BASE.z0, wallMat);
  solidBox(0, 2.25, sz * (BASE.z1 + 0.5), W + 2, 4.5, 1, wallMat);
  box(0, 4.65, zIn, W + 2.6, 0.3, zInLen, darkMat);
  // Neon trim and spawn pad inside.
  for (const sx of [-1, 1]) box(sx * (BASE.hw - 0.06), 3.8, zc, 0.06, 0.12, BASE.z1 - BASE.z0, lineColor, false);
  box(0, 3.8, sz * (BASE.z1 - 0.06), W - 0.1, 0.12, 0.06, lineColor, false);
  box(0, 0.03, sz * 42.3, 30, 0.06, 7, mat(sz > 0 ? 0x5a1a26 : 0x123552, 0.7, 0.1, 0.05), false);
}
buildBase(-1);
buildBase(1);
box(-36, 3.5, 0, 1, 7, 72, wallMat);
box(36, 3.5, 0, 1, 7, 72, wallMat);
for (const [x, z, w, d, h] of [
  [-12, -10, 8, 5, 2.2],
  [11, -11.5, 7, 4, 2.4],
  [-21, 7, 5, 7, 2.6],
  [20, 7.9, 5, 7, 2.6],
  [-5, -13.5, 3, 2.5, 1.7],
  [5, -13.5, 3, 2.5, 1.7],
  [-5, 12.5, 3, 2.5, 1.8],
  [5, 12.5, 3, 2.5, 1.8],
]) {
  box(x, h / 2, z, w, h, d, coverMat);
  colliders.push({ x, z, hw: (w + 0.12) / 2, hd: (d + 0.12) / 2, y1: h + 0.05 });
}
// ── Objective buildings ──────────────────────────────────────────────
// Each team has two single-storey box buildings in the corners of its half of the arena.
// Breakable targets stand inside; every destroyed red target gives points.
// Walls lie on even coordinates, so the 2 m bot path grid treats them as solid and only doorways stay open.
const TARGET_HP = 389, // 324 * 1.2 (+20% battery health)
  BATTERY_DESTROY_SELF_DAMAGE = 50,
  TARGET_POINTS = 100,
  WALL_H = 3.4,
  WALL_T = 0.3,
  DOOR_W = 3,
  DOOR_H = 2.5;
let score = 0;
// Friend match (v15). mp === null means solo: you alone against the red team, exactly as before.
let mp = null,
  link = null,
  deadT = 0,
  playerShield = 0,
  spawnInvuln = 0,
  wasInOwnBase = true,
  pvpKills = 0,
  pvpDeaths = 0;
const ME = { kind: 'me' },
  REMOTE = { kind: 'remote' },
  NOWHERE = new THREE.Vector3(0, -500, 0),
  mpShots = [];
const EMPTY_REMOTE = { id: null, name: '', team: null, alive: false, eye: NOWHERE, g: null, moving: false, foeToken: REMOTE };
const remotes = new Map(); // id -> RemoteAvatar (supports up to 3 remote players in 2v2!)
let remote = EMPTY_REMOTE;
let lastDamagerId = null;
const allRemotes = () => [...remotes.values()];
const enemyRemotes = () =>
  allRemotes().filter((r) => r.alive && !r.invulnerable && (r.team !== myTeam() || soloAgents.isDisoriented()));
const hittableRemoteMeshes = () => enemyRemotes().filter((r) => r.g).map((r) => r.g);
const remoteOfMesh = (obj) => {
  if (!isRemoteMesh(obj)) return null;
  const rid = remoteIdOf(obj);
  if (rid && remotes.has(rid)) return remotes.get(rid);
  return remote && remote !== EMPTY_REMOTE ? remote : null;
};
const isRemoteFoe = (f) => !!(f && f.kind === 'remote');
const remoteFromFoe = (f) => (f?.r ? f.r : remote);
function syncPrimaryRemote() {
  const list = allRemotes();
  if (!list.length) { remote = EMPTY_REMOTE; return; }
  const enemies = list.filter((r) => r.team !== myTeam());
  const livingEnemies = enemies.filter((r) => r.alive && !r.invulnerable);
  const pool = livingEnemies.length ? livingEnemies : enemies.length ? enemies : list;
  let best = pool[0], bestD = Infinity;
  for (const r of pool) {
    const d = r.eye.distanceToSquared(camera.position);
    if (d < bestD) { bestD = d; best = r; }
  }
  remote = best || EMPTY_REMOTE;
}
const r2 = (v) => Math.round(v * 100) / 100;
const isGuest = () => !!mp && (mp.hostId ? mp.id !== mp.hostId : mp.team === 'red');
const myTeam = () => (gameMode === 'showdown' ? `sd_${mp ? mp.id : 'local'}` : (mp ? mp.team : 'blue'));
const myId = () => (mp ? mp.id : null);
const isFoeGen = (g) => g.enemy === (myTeam() === 'blue');
const foeGens = (team) => generators.filter((g) => g.enemy === (team === 'blue') && g.health > 0);
let sdCombatChargeBoostT = 0;
function markLocalDealtDamage() {
  if (gameMode === 'showdown') sdCombatChargeBoostT = 4.0;
}
function mpSend(o) {
  if (!mp) return;
  if (o && (o.t === 'dmg' || o.t === 'hb') && !o.botUid && Number(o.n) > 0) {
    markLocalDealtDamage();
  }
  if (gameMode === 'showdown' && o && o.t === 'dmg' && Number.isFinite(o.n) && !o._sdScaled) {
    const srcUid = o.botUid || localUid();
    const mul = showdownMode?.getStatMultipliers?.(srcUid)?.dmgMul || 1;
    if (mul > 1) o = { ...o, n: Number((o.n * mul).toFixed(1)), _sdScaled: true };
  }
  mp.net.send(o);
}
const ROUND_TIME = 360;
const stats = { shots: 0, hits: 0, kills: 0, heads: 0, batteries: 0, lost: 0, healed: 0, time: 0 };
let roundLeft = ROUND_TIME;
const generators = []; // breakable objective targets (old name kept for bot logic and dev checks)
const roofMat = texMat(roofTex, true).clone(),
  targetBodyMat = mat(0x2a3440, 0.45, 0.6),
  debrisMat = mat(0x151c22, 0.9, 0.3);
roofMat.color.set(0xd0d6de);
const parapetMat = wallMat.clone();
parapetMat.color.set(0xb4bdc9);
const standMat = wallMat.clone();
standMat.color.set(0x8f9bab);
function signMesh(text, w, h) {
  const t = document.createElement('canvas');
  t.width = 512;
  t.height = 128;
  const ctx = t.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 60px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 86);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(t), transparent: true }),
  );
}
function wallX(x1, x2, z, material) {
  const cx = (x1 + x2) / 2,
    w = x2 - x1;
  const profile=wallProfile(cx,z);box(cx,WALL_H/2,z,w,WALL_H,profile.t,profile.material);
  colliders.push({ x:cx,z,hw:w/2+.06,hd:profile.t/2+.06,y1:WALL_H+.3 });
}
function wallZ(z1, z2, x, material) {
  const cz = (z1 + z2) / 2,
    d = z2 - z1;
  const profile=wallProfile(x,cz);box(x,WALL_H/2,cz,profile.t,WALL_H,d,profile.material);
  colliders.push({ x,z:cz,hw:profile.t/2+.06,hd:d/2+.06,y1:WALL_H+.3 });
}
function target(x, z, sideways, color, enemy, approach, building, y = 0, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = sideways ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : z < 0 ? 0 : Math.PI;
  if (rotY !== undefined) g.rotation.y = rotY; // panel faces into the room
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.6, 0.8), targetBodyMat);
  body.position.y = 0.8;
  body.castShadow = true;
  g.add(body);
  const panelMat = mat(color, 0.3, 0.2, 1.1);
  for (const y of [0.5, 0.8, 1.1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.03), panelMat);
    strip.position.set(0, y, 0.41);
    g.add(strip);
  }
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), panelMat);
  lamp.position.y = 1.66;
  g.add(lamp);
  const bar = new THREE.Group();
  bar.position.y = 2.05;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.08), darkMat);
  bar.add(bg);
  const fg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.045),
    new THREE.MeshBasicMaterial({ color: enemy ? 0xff5470 : 0x58b7ff }),
  );
  fg.position.z = 0.006;
  bar.add(fg);
  bar.visible = false;
  g.add(bar);
  const debris = new THREE.Group();
  debris.position.set(x, y, z);
  debris.visible = false;
  for (const [dx, dz, w, h, d, r] of [
    [0, 0, 0.9, 0.3, 0.7, 0.25],
    [0.45, 0.3, 0.45, 0.22, 0.35, -0.6],
    [-0.35, -0.25, 0.35, 0.45, 0.3, 0.9],
  ]) {
    const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), debrisMat);
    piece.position.set(dx, h / 2, dz);
    piece.rotation.set(r * 0.3, r, r * 0.2);
    piece.castShadow = true;
    debris.add(piece);
  }
  scene.add(g, debris);
  const collider = sideways ? { x, z, hw: 0.46, hd: 0.56 } : { x, z, hw: 0.56, hd: 0.46 };
  Object.assign(collider, { y0: y, y1: y + 1.6, indestructible: true });
  colliders.push(collider);
  const item = {
    g,
    health: TARGET_HP,
    enemy,
    panelMat,
    bar,
    fg,
    debris,
    collider,
    approach,
    building,
    flash: 0,
    points: TARGET_POINTS,
    tower: false,
    aimH: 1.3,
  };
  generators.push(item);
  return item;
}
// sx / sz = -1 or 1 choose the arena corner. Layout is written in absolute coordinates: |x| 20..32, |z| 14..24 (front wall 11 m from the river).
function building(sx, sz, enemy, name) {
  const color = enemy ? 0xe2384d : 0x1677d2,
    trim = enemy ? redMat : blueMat,
    h = WALL_T / 2,
    X = (v) => sx * v,
    Z = (v) => sz * v;
  const outerX = X(32),
    innerX = X(20),
    frontZ = Z(14),
    backZ = Z(24),
    doorX = X(26);
  const xmin = Math.min(outerX, innerX) - h,
    xmax = Math.max(outerX, innerX) + h,
    zmin = Math.min(frontZ, backZ) - h,
    zmax = Math.max(frontZ, backZ) + h;
  const cx = (xmin + xmax) / 2,
    cz = (zmin + zmax) / 2,
    zIn1 = zmin + WALL_T,
    zIn2 = zmax - WALL_T;
  // Front wall (faces the river) with a doorway.
  wallX(xmin, Math.min(doorX - DOOR_W / 2, doorX + DOOR_W / 2), frontZ, wallMat);
  wallX(Math.max(doorX - DOOR_W / 2, doorX + DOOR_W / 2), xmax, frontZ, wallMat);
  box(doorX, (DOOR_H + WALL_H) / 2, frontZ, DOOR_W, WALL_H - DOOR_H, WALL_T, wallMat);
  // Back wall has a second doorway (v6); outer wall is solid.
  wallX(xmin, Math.min(doorX - DOOR_W / 2, doorX + DOOR_W / 2), backZ, wallMat);
  wallX(Math.max(doorX - DOOR_W / 2, doorX + DOOR_W / 2), xmax, backZ, wallMat);
  box(doorX, (DOOR_H + WALL_H) / 2, backZ, DOOR_W, WALL_H - DOOR_H, WALL_T, wallMat);
  wallZ(zIn1, zIn2, outerX, wallMat);
  // Inner wall (faces the arena centre) is solid: the only way in is the front door.
  wallZ(zIn1, zIn2, innerX, wallMat);
  // Entry vestibule behind the front door (two short side walls + a screen) and two short walls that
  // shield the back corners. Together they hide all four corner targets from every point outside.
  const wx = (a, b, z) => wallX(Math.min(X(a), X(b)), Math.max(X(a), X(b)), Z(z), wallMat),
    wz = (a, b, x) => wallZ(Math.min(Z(a), Z(b)), Math.max(Z(a), Z(b)), X(x), wallMat);
  wz(14 + h, 17.2, 23);
  wz(14 + h, 17.2, 29);
  wx(23.8, 28.2, 19);
  wx(20 + h, 22, 22.3);
  wx(30, 32 - h, 22.3);
  // Back vestibule: stubs beside the back door + an inner screen block every view from behind.
  wz(22.7, 24 - h, 24.65);
  wz(22.7, 24 - h, 27.35);
  wx(23.6, 28.4, 21);
  // Flat roof: one storey.
  box(cx, WALL_H + 0.15, cz, xmax - xmin + 0.3, 0.3, zmax - zmin + 0.3, roofMat);
  // Team-coloured trim and a sign over the main door.
  box(cx, WALL_H - 0.28, frontZ - sz * (h + 0.03), xmax - xmin, 0.3, 0.04, trim, false);
  box(innerX - sx * (h + 0.03), WALL_H - 0.28, cz, 0.04, 0.3, zmax - zmin, trim, false);
  const sign = signMesh(name, 3, 0.75);
  sign.position.set(doorX, DOOR_H + 0.4, frontZ - sz * (h + 0.06));
  sign.rotation.y = sz < 0 ? 0 : Math.PI;
  scene.add(sign);
  const light = new THREE.PointLight(color, 16, 14);
  light.position.set(cx, WALL_H - 0.5, cz);
  scene.add(light);
  // Targets: one in every corner, panel facing into the room. approach = free path-grid cell next to it.
  const faceX = (d) => (d * sx * Math.PI) / 2,
    faceBack = sz > 0 ? Math.PI : 0;
  for (const [tx, tz, sideways, ax, az, rot] of [
    [20.65, 14.75, true, 22, 16, faceX(1)],
    [31.35, 14.75, true, 30, 16, faceX(-1)],
    [20.75, 23.35, false, 24, 22, faceBack],
    [31.25, 23.35, false, 28, 22, faceBack],
  ])
    target(X(tx), Z(tz), sideways, color, enemy, { x: X(ax), z: Z(az) }, name, 0, rot);
}
building(-1, -1, false, 'BLUE · A');
building(1, -1, false, 'BLUE · B');
building(-1, 1, true, 'RED · A');
building(1, 1, true, 'RED · B');
// ── Towers ────────────────────────────────────────────────────────────
// Behind each pair of buildings, in the middle, stands a tower. The room on top holds one more target.
// The only way up is the ladder on the back side: stand at the ladder and hold Space to climb.
const TOWER_Z = 22,
  TOWER_HALF = 2.5,
  TOWER_H = 6,
  ROOM_H = 2.6,
  TOWER_POINTS = 200;
const LADDERS = [],
  ROOF_Y = WALL_H + 0.3,
  PARAPET_H = 1.1;
const towerMat = texMat(towerTex, true),
  ladderMat = mat(0x1fd0e0, 0.7, 0, 0.1);
function groundAt(x, z, y = 0) {
  if (isBrawlMode()) return 0;
  const ax = Math.abs(x),
    az = Math.abs(z);
  if (y > 0.55 && ((Math.abs(ax - 2.35) < 0.2 && Math.abs(az - 13.25) < 4.4) || (ax < 2.55 && Math.abs(az - 9) < 0.2)))
    return 0.8;
  if (ax < TOWER_HALF && Math.abs(az - TOWER_Z) < TOWER_HALF) return TOWER_H;
  if (y > ROOF_Y - 0.6 && ax <= 19.86 && az > 14.3 && az < 16.7) return ROOF_Y;
  if (ax < 2.2 && az >= 9 && az < 17.5 && y < 0.5) return (-4 * (17.5 - az)) / 8.5;
  if (ax < 2.2 && az < 9 && y < -1) return -4;
  if (y > ROOF_Y - 0.6 && ax > 19.85 && ax < 32.15 && az > 13.85 && az < 24.15) return ROOF_Y;
  return 0;
}
// Flat roofs the player can stand on (kept out of colliders so bot paths are unchanged).
const roofTops = [];
// Highest standable top under (x, z) that the feet are at or just above (step tolerance 0.35 m).
// Thin fences (< 0.5 m thick) are not standable: the player slides off them to one side.
function topAt(x, z, y) {
  let best = -Infinity;
  for (const list of [colliders, roofTops])
    for (const c of list) {
      if (c.isWater || c.y1 === undefined || c.y1 <= best || Math.min(c.hw, c.hd) < 0.25) continue;
      if (Math.abs(x - c.x) < c.hw + 0.05 && Math.abs(z - c.z) < c.hd + 0.05 && y >= c.y1 - 0.35) best = c.y1;
    }
  return best;
}
const towerBarriers = { red: null, blue: null };
const towerLocked = (enemy) => generators.some((g) => g.enemy === enemy && !g.tower && g.health > 0);
let towerWarnAt = 0;
function syncTowerBarriers(announce = false) {
  for (const enemy of [false, true]) {
    const key = enemy ? 'red' : 'blue';
    const b = towerBarriers[key];
    if (!b) continue;
    const isEnemyTower = enemy === (myTeam() === 'blue');
    const locked = towerLocked(enemy);
    const active = !isBrawlMode() && isEnemyTower && locked;
    const wasLocked = b.locked;
    b.locked = locked;
    for (const m of b.meshes) m.visible = active;
    for (const s of b.solids) {
      const idx = solids.indexOf(s);
      if (active && idx < 0) solids.push(s);
      else if (!active && idx >= 0) solids.splice(idx, 1);
    }
    for (const c of b.colliders) {
      const idx = colliders.indexOf(c);
      if (active && idx < 0) colliders.push(c);
      else if (!active && idx >= 0) colliders.splice(idx, 1);
    }
    if (wasLocked !== locked) noBarrierQuery = null;
    if (announce && wasLocked && !locked && isEnemyTower) {
      notify('БАРЬЕР БАШНИ СНЯТ! ШТУРМУЙТЕ ПОСЛЕДНЮЮ БАТАРЕЮ!');
    }
  }
}
function onLadder(x, z) {
  if (gameMode === 'gemgrab') return gemGrab.onLadder(x, z);
  if (gameMode === 'bounty' || gameMode === 'destraball' || gameMode === 'hotzone' || gameMode === 'volley' || gameMode === 'giftsteal' || gameMode === 'showdown') return null;
  const L = LADDERS.find(
    (L) => Math.sign(z) === L.sz && Math.abs(x - L.x) < 0.6 && z * L.sz - L.face >= -0.05 && z * L.sz - L.face < 1.3,
  );
  if (L && !L.building && (L.sz > 0) === (myTeam() === 'blue') && towerLocked(L.sz > 0)) {
    const now = performance.now();
    if (now - towerWarnAt > 1800) {
      towerWarnAt = now;
      notify('БАШНЯ ВРАГА ЗАКРЫТА БАРЬЕРОМ — СНАЧАЛА СЛОМАЙТЕ ВСЕ 8 БАТАРЕЙ');
    }
    return null;
  }
  return L;
}
function solidBox(x, y, z, w, h, d, material) {
  box(x, y, z, w, h, d, material);
  colliders.push({ x, z, hw: w / 2 + 0.06, hd: d / 2 + 0.06, y0: y - h / 2, y1: y + h / 2, indestructible: true });
}
function towerSolidBox(x, y, z, w, h, d, material) {
  box(x, y, z, w, h, d, material);
  colliders.push({ x, z, hw: w / 2 + 0.06, hd: d / 2 + 0.06, y0: y - h / 2, y1: y + h / 2, isTowerBlock: true });
}
function tower(sz, enemy, name) {
  const color = enemy ? 0xe2384d : 0x1677d2,
    trim = enemy ? redMat : blueMat,
    Z0 = sz * TOWER_Z,
    front = sz * (TOWER_Z - TOWER_HALF),
    back = sz * (TOWER_Z + TOWER_HALF),
    y = TOWER_H,
    t = WALL_T;
  towerSolidBox(0, y / 2, Z0, TOWER_HALF * 2, y, TOWER_HALF * 2, towerMat); // column; its top is the room floor
  for (const ty of [1.2, 3.6]) box(0, ty, Z0, TOWER_HALF * 2 + 0.04, 0.18, TOWER_HALF * 2 + 0.04, trim, false);
  const fz = front + (sz * t) / 2,
    bz = back - (sz * t) / 2;
  // Front wall (towards the river) with a viewing slit at eye height.
  box(0, y + 0.775, fz, TOWER_HALF * 2, 1.55, t, wallMat);
  box(0, y + 2.275, fz, TOWER_HALF * 2, 0.65, t, wallMat);
  for (const s of [-1, 1]) box(s * 2, y + 1.75, fz, 1, 0.4, t, wallMat);
  colliders.push({ x: 0, z: fz, hw: TOWER_HALF + 0.06, hd: t / 2 + 0.06, y0: y, y1: y + ROOM_H, isTowerBlock: true });
  // Back wall with the doorway at the top of the ladder.
  for (const s of [-1, 1]) towerSolidBox(s * 1.65, y + ROOM_H / 2, bz, 1.7, ROOM_H, t, wallMat);
  box(0, y + 2.4, bz, 1.6, 0.4, t, wallMat);
  // Side walls and roof.
  for (const s of [-1, 1])
    towerSolidBox(s * (TOWER_HALF - t / 2), y + ROOM_H / 2, Z0, t, ROOM_H, TOWER_HALF * 2 - t * 2, wallMat);
  box(0, y + ROOM_H + 0.15, Z0, TOWER_HALF * 2 + 0.4, 0.3, TOWER_HALF * 2 + 0.4, roofMat);
  box(0, y + ROOM_H + 0.34, Z0, TOWER_HALF * 2 + 0.44, 0.08, TOWER_HALF * 2 + 0.44, trim, false);
  roofTops.push({ x: 0, z: Z0, hw: TOWER_HALF + 0.22, hd: TOWER_HALF + 0.22, y1: y + ROOM_H + 0.38 });
  // Ladder on the back side (decorative meshes; climbing is handled by onLadder()).
  const lz = back + sz * 0.2;
  LADDERS.push({ x: 0, sz, face: TOWER_Z + TOWER_HALF, top: TOWER_H, inset: 1.5 });
  for (const s of [-1, 1]) box(s * 0.45, (y + 0.9) / 2, lz, 0.07, y + 0.9, 0.07, ladderMat, false);
  for (let ry = 0.35; ry < y + 0.1; ry += 0.35) box(0, ry, lz, 0.9, 0.05, 0.07, ladderMat, false);
  const sign = signMesh(name, 3, 0.75);
  sign.position.set(0, y - 0.8, front - sz * 0.06);
  sign.rotation.y = sz < 0 ? 0 : Math.PI;
  scene.add(sign);
  const light = new THREE.PointLight(color, 10, 7);
  light.position.set(0, y + 2.1, Z0);
  scene.add(light);
  // Target stands against the front wall, below the slit, so it can't be shot from the ground.
  const item = target(
    0,
    front + sz * (t + 0.45),
    false,
    color,
    enemy,
    { x: 0, z: sz * 26 },
    name,
    y,
    sz < 0 ? Math.PI : 0,
  );
  item.tower = true;
  item.points = TOWER_POINTS;
  item.g.scale.y = 0.7;
  item.collider.y1 = y + 1.12;
  item.aimH = 0.8;
  // Energy barrier sealing the tower until all 8 other batteries of this team are destroyed.
  const tbMat = new THREE.MeshBasicMaterial({
    map: barrierTexture(enemy ? '#ff2f45' : '#2f8bff'),
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const doorBarrier = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.2), tbMat);
  doorBarrier.position.set(0, y + 1.1, bz);
  const ladderGate = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.2), tbMat);
  ladderGate.position.set(0, 1.6, lz + sz * 0.25);
  const slitBarrier = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.5), tbMat);
  slitBarrier.position.set(0, y + 1.75, fz);
  scene.add(doorBarrier, ladderGate, slitBarrier);
  const doorCol = { x: 0, z: bz, hw: 1.0, hd: 0.45, y0: y, y1: y + ROOM_H, indestructible: true };
  const ladderCol = { x: 0, z: lz + sz * 0.25, hw: 0.95, hd: 0.35, y0: 0, y1: 3.2, indestructible: true };
  solids.push(doorBarrier, slitBarrier);
  colliders.push(doorCol, ladderCol);
  towerBarriers[enemy ? 'red' : 'blue'] = {
    locked: true,
    meshes: [doorBarrier, ladderGate, slitBarrier],
    solids: [doorBarrier, slitBarrier],
    colliders: [doorCol, ladderCol],
  };
}
tower(-1, false, 'BLUE · TOWER');
tower(1, true, 'RED · TOWER');
syncTowerBarriers(false);
installSceneryDetail(scene); // decorative rounded environment only; no collision or network changes
// Roof defences on every building: a crenellated parapet to hide behind and shoot from, and a ladder on the back wall.
function parapet(alongX, fixed, a1, a2, gaps = []) {
  const y = ROOF_Y,
    mid = (a1 + a2) / 2,
    segs = [];
  let s = a1;
  for (const [g1, g2] of gaps) {
    segs.push([s, g1]);
    s = g2;
  }
  segs.push([s, a2]);
  for (const [s1, s2] of segs) {
    const c = (s1 + s2) / 2,
      len = s2 - s1;
    if (len > 0.05) {
      if (alongX) solidBox(c, y + PARAPET_H / 2, fixed, len, PARAPET_H, WALL_T, parapetMat);
      else solidBox(fixed, y + PARAPET_H / 2, c, WALL_T, PARAPET_H, len, parapetMat);
    }
  }
  for (let k = -8; k <= 8; k++) {
    const m = mid + k * 1.6;
    if (m - 0.4 < a1 - 0.01 || m + 0.4 > a2 + 0.01 || gaps.some(([g1, g2]) => m + 0.4 > g1 && m - 0.4 < g2)) continue;
    if (alongX) box(m, y + PARAPET_H + 0.3, fixed, 0.8, 0.6, WALL_T, parapetMat);
    else box(fixed, y + PARAPET_H + 0.3, m, WALL_T, 0.6, 0.8, parapetMat);
  }
}
function roofDefenses(sx, sz, enemy) {
  const trim = enemy ? redMat : blueMat,
    x1 = Math.min(sx * 20, sx * 32) - WALL_T / 2,
    x2 = Math.max(sx * 20, sx * 32) + WALL_T / 2,
    z1 = Math.min(sz * 14, sz * 24) + WALL_T / 2,
    z2 = Math.max(sz * 14, sz * 24) - WALL_T / 2,
    lx = sx * 23;
  parapet(true, sz * 14, x1, x2);
  parapet(true, sz * 24, x1, x2, [[lx - 0.8, lx + 0.8]]);
  parapet(false, sx * 20, z1, z2, [[Math.min(sz * 14.3, sz * 16.7), Math.max(sz * 14.3, sz * 16.7)]]);
  parapet(false, sx * 32, z1, z2);
  box((x1 + x2) / 2, ROOF_Y + PARAPET_H - 0.06, sz * 14 - sz * (WALL_T / 2 + 0.02), x2 - x1, 0.12, 0.04, trim, false);
  const lz = sz * (24 + WALL_T / 2 + 0.2);
  for (const s of [-1, 1]) box(lx + s * 0.45, (ROOF_Y + 0.9) / 2, lz, 0.07, ROOF_Y + 0.9, 0.07, ladderMat, false);
  for (let ry = 0.35; ry < ROOF_Y + 0.1; ry += 0.35) box(lx, ry, lz, 0.9, 0.05, 0.07, ladderMat, false);
  LADDERS.push({ x: lx, sz, face: 24 + WALL_T / 2, top: ROOF_Y, inset: 1, building: true });
}
for (const [sx, sz, en] of [
  [-1, -1, false],
  [1, -1, false],
  [-1, 1, true],
  [1, 1, true],
])
  roofDefenses(sx, sz, en);
// ── v7 arena architecture ──
// Covered bridges: side walls with loophole slits, a flat roof and neon trims.
for (const x of [-16, 16]) {
  const glow = neon(0x22d3ff),
    warm = neon(0xff7a1a);
  for (const s of [-1, 1]) {
    const wx = x + s * 2.85;
    box(wx, 0.6, 0, 0.3, 1.2, 7, wallMat);
    box(wx, 2.4, 0, 0.3, 1.4, 7, wallMat);
    for (const [z, d] of [
      [-3.35, 0.3],
      [-1.15, 1.2],
      [1.15, 1.2],
      [3.35, 0.3],
    ])
      box(wx, 1.45, z, 0.3, 0.5, d, wallMat);
    box(wx + s * 0.17, 1.15, 0, 0.04, 0.08, 7, warm, false);
    box(wx + s * 0.17, 2.95, 0, 0.04, 0.1, 7, glow, false);
    colliders.push({ x: wx, z: 0, hw: 0.21, hd: 3.56, y1: 3.1, indestructible: true });
  }
  box(x, 3.25, 0, 6.4, 0.3, 7.6, roofMat);
  roofTops.push({ x, z: 0, hw: 3.2, hd: 3.8, y1: 3.4 });
  for (const z of [-3.75, 3.75]) box(x, 3.06, z, 6.4, 0.1, 0.1, glow, false);
}
// Elevated sniper walkways link each team's two roof bases.
for (const sz of [-1, 1]) {
  const zc = sz * 15.5,
    trim = sz > 0 ? redMat : blueMat,
    glow = neon(sz > 0 ? 0xff7a1a : 0x22d3ff);
  box(0, ROOF_Y - 0.15, zc, 39.7, 0.3, 2.4, roofMat);
  box(0, ROOF_Y - 0.33, zc, 39.7, 0.06, 2.44, trim, false);
  for (const e of [-1, 1]) {
    const rz = zc + e * 1.1;
    box(0, ROOF_Y + 0.5, rz, 39.7, 1, 0.16, parapetMat);
    box(0, ROOF_Y + 1.03, rz, 39.7, 0.06, 0.2, glow, false);
    colliders.push({ x: 0, z: rz, hw: 19.5, hd: 0.14, y0: ROOF_Y - 0.2, y1: ROOF_Y + 1, indestructible: true });
  }
  for (const px of [-17, -11, 11, 17]) {
    solidBox(px, (ROOF_Y - 0.3) / 2, zc, 0.6, ROOF_Y - 0.3, 0.6, parapetMat);
    box(px, 0.1, zc, 0.8, 0.2, 0.8, glow, false);
  }
}
// Underground level: a ramp in each half's central lawn drops into a through-tunnel under the canal.
const tunnelWalls = [];
for (const sz of [-1, 1]) {
  const zc = sz * 13.25,
    glow = neon(sz > 0 ? 0xff7a1a : 0x22d3ff),
    a = Math.atan2(4, 8.5);
  const ramp = box(0, -2.15, zc, 4.4, 0.3, Math.hypot(8.5, 4), tileFloorMat);
  ramp.rotation.x = -sz * a;
  for (const s of [-1, 1]) {
    box(s * 2.35, -2, zc, 0.3, 4, 8.5, wallMat);
    box(s * 2.35, 0.4, zc, 0.3, 0.8, 8.5, parapetMat);
    box(s * 2.35, 0.83, zc, 0.34, 0.06, 8.5, glow, false);
    colliders.push({ x: s * 2.35, z: zc, hw: 0.21, hd: 4.31, y1: 0.8, indestructible: true });
  }
  box(0, -0.7, sz * 9, 4.4, 1.4, 0.3, wallMat);
  box(0, 0.4, sz * 9, 5, 0.8, 0.3, parapetMat);
  box(0, 0.83, sz * 9, 5.04, 0.06, 0.34, glow, false);
  colliders.push({ x: 0, z: sz * 9, hw: 2.56, hd: 0.21, y0: -0.5, y1: 0.8, indestructible: true });
  riverBlocks.push({ x: 0, z: zc, hw: 2.2, hd: 4.25 });
  const lamp = new THREE.PointLight(0x9fefff, 6, 11);
  lamp.position.set(0, -2.2, sz * 4.5);
  scene.add(lamp);
}
box(0, -4.15, 0, 4.4, 0.3, 18.2, tileFloorMat);
box(0, -1.25, 0, 4.7, 0.3, 18, darkMat);
for (const s of [-1, 1]) {
  box(s * 2.35, -2.7, 0, 0.3, 2.6, 18, wallMat);
  box(s * 2.17, -1.75, 0, 0.05, 0.1, 18, neon(0x22d3ff), false);
  box(s * 1.6, -3.98, 0, 0.12, 0.04, 18, neon(0xff7a1a), false);
  tunnelWalls.push({ x: s * 2.35, z: 0, hw: 0.21, hd: 9.2, y1: -1 });
}
// Spawn pads now live inside the respawn bases (see buildBase).
function updateObjectives() {
  const red = generators.filter((g) => isFoeGen(g)),
    blue = generators.filter((g) => !isFoeGen(g)),
    left = (list) => list.filter((g) => g.health > 0).length;
  document.querySelector('#enemyObjective').textContent = `${left(red)} / ${red.length}`;
  document.querySelector('#blueObjective').textContent = `${left(blue)} / ${blue.length}`;
  document.querySelector('#score').textContent = score;
  const set = (id, v) => {
    const e = document.querySelector(id);
    if (e) e.textContent = v;
  };
  set('#sbRed', left(red));
  set('#sbBlue', left(blue));
  set('#sbScore', score);
  set('#sbKills', stats.kills);
  set('#sbAcc', (stats.shots ? Math.round((stats.hits / stats.shots) * 100) : 0) + '%');
}
function playerHitBattery(gen, amount) {
  if (isBrawlMode()) return false;
  if (!gen || gen.health <= 0 || !isFoeGen(gen)) return false;
  if (gen.tower && towerLocked(gen.enemy)) return false;
  const dealt = Math.min(amount, gen.health);
  if (dealt > 0) hurtPlayer((BATTERY_DESTROY_SELF_DAMAGE * dealt) / TARGET_HP, 'battery');
  if (isGuest()) mpSend({ t: 'hg', i: generators.indexOf(gen), n: amount });
  else damageTarget(gen, amount);
  return true;
}
function damageTarget(t, amount) {
  if (isBrawlMode() || !t || t.health <= 0 || ended) return;
  if (t.tower && towerLocked(t.enemy)) return;
  t.health = Math.max(0, t.health - amount);
  t.flash = 0.12;
  t.bar.visible = true;
  t.fg.scale.x = Math.max(0.001, t.health / TARGET_HP);
  t.fg.position.x = -(1 - t.health / TARGET_HP) * 0.48;
  if (t.health <= 0) {
    t.g.visible = false;
    t.debris.visible = true;
    const center = t.g.getWorldPosition(new THREE.Vector3());
    center.y += t.aimH || 0.7;
    fx.explode(center);
    sound('boom', center);
    const i = colliders.indexOf(t.collider);
    if (i >= 0) colliders.splice(i, 1);
    if (isFoeGen(t)) {
      score += t.points;
      stats.batteries++;
      notify(`+${t.points} ОЧКОВ · ${t.tower ? 'ЦЕЛЬ НА БАШНЕ' : 'ЦЕЛЬ'} РАЗРУШЕНА`);
    } else {
      stats.lost++;
      notify(`${t.building}: ЦЕЛЬ ПОТЕРЯНА`);
    }
    syncTowerBarriers(true);
    for (const b of bots) if (b.alive) b.repath = 0;
  }
  updateObjectives();
  if (isGuest()) return; // the host decides the end of a friend match
  const redGens = generators.filter((g) => g.enemy);
  const blueGens = generators.filter((g) => !g.enemy);
  if (redGens.length && redGens.every((g) => g.health <= 0)) endGame(true);
  else if (blueGens.length && blueGens.every((g) => g.health <= 0)) endGame(false);
}
function resetTargets() {
  score = 0;
  if (!isBrawlMode()) {
    for (const t of generators) {
      t.health = TARGET_HP;
      t.flash = 0;
      t.g.visible = true;
      t.debris.visible = false;
      t.bar.visible = false;
      t.fg.scale.x = 1;
      t.fg.position.x = 0;
      if (!colliders.includes(t.collider)) colliders.push(t.collider);
    }
    syncTowerBarriers(false);
    tunnelBoost?.reset();
  }
  boost.time = 0; boost.shield = 0;
  Object.assign(alchPotion, { speed: 0, fury: 0, iron: 0, shield: 0 });
  updateObjectives();
}
updateObjectives();
const bots = [];
function botPistol() {
  const gun = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.28), darkMat);
  body.position.z = 0.08;
  gun.add(body);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), darkMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = -0.13;
  gun.add(barrel);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.09), darkMat);
  grip.position.set(0, -0.13, 0.08);
  grip.rotation.x = -0.18;
  gun.add(grip);
  gun.userData.botWeapon = true;
  return gun;
}
function humanoid() {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.6, 5, 10), botMat);
  torso.position.y = 1.13;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.189, 12, 10), jointMat); // -30% smaller head hitbox & visual
  head.position.y = 1.76;
  head.userData.isHead = true;
  g.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.224, 0.063, 0.056), visorMat);
  visor.position.set(0, 1.775, 0.155);
  visor.userData.isHead = true;
  g.add(visor);
  const limbs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.48, 4, 8), jointMat);
    arm.position.set(side * 0.48, 1.1, -0.02);
    g.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.62, 4, 8), jointMat);
    leg.position.set(side * 0.19, 0.43, 0);
    g.add(leg);
    limbs.push(arm, leg);
  }
  const hp = new THREE.Group();
  hp.position.y = 2.3;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.08), darkMat);
  hp.add(bg);
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.045), new THREE.MeshBasicMaterial({ color: 0xff5470 }));
  fg.position.z = 0.006;
  hp.add(fg);
  g.add(hp);
  scene.add(g);
  g.traverse((o) => {
    if (o.isMesh && o !== bg && o !== fg) o.userData.botOwner = null;
  });
  const bot = {
    g,
    head,
    hp,
    fg,
    limbs,
    health: 150,
    target: new THREE.Vector3(),
    speed: 1.1 + Math.random() * 0.45,
    phase: Math.random() * 5,
    alive: true,
    respawn: 0,
    cooldown: Math.random() * 2,
  };
  g.traverse((o) => {
    if (o.isMesh && o !== bg && o !== fg) o.userData.botOwner = bot;
  });
  return bot;
}
function spawn(b) {
  b.lastPos = null;
  b.footDistance = 0;
  b.slowTime = 0;
  b.kuferSlowTime = 0;
  b.stunColor = 0xb86bff;
  if (b.stunSpot) b.stunSpot.visible = false;
  b.role = b.baseRole || b.role;
  // Bots start near their flank, then run out through their own gate (each role/lane uses a different exit).
  const lane = b.side || (Math.random() < 0.5 ? -1 : 1);
  if (gameMode === 'showdown') {
    const spList = showdownMode.getSpawnPoints();
    const humanCount = mp ? (1 + remotes.size) : 1;
    const slotIdx = sdSpawnOrder[(humanCount + (b.index || 0)) % Math.max(1, sdSpawnOrder.length)] ?? (humanCount + (b.index || 0));
    const sp = spList[slotIdx % Math.max(1, spList.length)] || { x: 0, z: -45, yaw: Math.PI, botYaw: 0 };
    b.g.position.set(sp.x, 0, sp.z);
    b.springFlight = null;
    b.shield = 2.0;
    b.bibiHealTime = 0;
    b.bibiRegenTime = 0;
    b.bibiBatSwing = 0;
    b.rush = false;
    b.gems = 0;
    b.heroRetreating = false;
    b.heroIntent = null;
    b.knifeSprintTime = 0;
    b.knifeRotating = false;
    b.whActive = false;
    b.lastSeenAge = 99;
    b.jumpY = 0;
    b.jumpVy = 0;
    b.crouchAnim = 0;
    if (b.botKnife) b.botKnife.visible = false;
    if (b.gemBadge) b.gemBadge.visible = false;
    if (b.isBarleyHero) {
      b.barleyCharge = 0;
      b.barleyUltTime = 0;
      if (b.barleyAura) b.barleyAura.visible = false;
      if (b.barleyChargeGlow) b.barleyChargeGlow.visible = false;
    }
    b._sdSpawnYaw = sp.botYaw ?? ((sp.yaw || 0) + Math.PI);
  } else if (isBrawlMode()) {
    const teamS = b.team === 'blue' ? -1 : 1;
    const ballPadX = (b.heroBot === 'barley' ? -3.0 : (b.heroBot === '6luX4' || b.heroBot === 'bibi') ? 0 : b.heroBot === 'nova' ? 3.0 : [-3.0, 3.0][b.index % 2]) * teamS;
    const padX = gameMode === 'destraball'
      ? ballPadX
      : (b.heroBot === 'barley' ? -5.0 : (b.heroBot === '6luX4' || b.heroBot === 'bibi') ? 0 : b.heroBot === 'nova' ? 5.0 : [-5.0, 5.0][b.index % 2]) * teamS;
    const spawnZ = gameMode === 'destraball' ? GOAL_SPAWN_Z : gameMode === 'volley' ? 19.0 : gameMode === 'giftsteal' ? 35.0 : (gameMode === 'bounty' || gameMode === 'hotzone') ? 39.0 : (b.heroBot ? 36.2 : 37.5);
    b.g.position.set(padX, 0, teamS * spawnZ);
    b.springFlight = null;
    b.shield = 2.0;
    b.bibiHealTime = 0;
    b.bibiRegenTime = 0;
    b.bibiBatSwing = 0;
    b.rush = false;
    b.gems = 0;
    b.heroRetreating = false;
    b.heroIntent = null;
    b.knifeSprintTime = 0;
    b.knifeRotating = false;
    b.whActive = false;
    b.lastSeenAge = 99;
    b.jumpY = 0;
    b.jumpVy = 0;
    b.crouchAnim = 0;
    if (b.botKnife) b.botKnife.visible = false;
    if (b.gemBadge) b.gemBadge.visible = false;
    b.gemLane = [-18, 18, 8, 0, -8][b.index % 5];
    b.gemSweepTarget = { x: b.gemLane, z: -24 - (b.index % 2) * 8 };
    if (b.isBarleyHero) {
      b.barleyCharge = 0;
      b.barleyUltTime = 0;
      if (b.barleyAura) b.barleyAura.visible = false;
      if (b.barleyChargeGlow) b.barleyChargeGlow.visible = false;
    }
  } else {
    b.g.position.set(lane * (2 + Math.random() * 12), 0, (b.sz || 1) * (39.5 + Math.random() * 6));
    b.shield = SPAWN_SHIELD;
    b.rush = true;
  }
  if (!b.spawnShieldDome) {
    const sd = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd633, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    sd.position.y = 1.02;
    sd.raycast = () => {};
    sd.visible = false;
    b.g.add(sd);
    b.spawnShieldDome = sd;
  }
  b.spawnShieldDome.visible = isBrawlMode() && b.shield > 0;
  b.rushT = 0;
  b.rushGoal = null;
  b.exitGate = lane * (b.role === 'guard' ? 15 : b.role === 'sentry' ? 5 : Math.random() < 0.5 ? 15 : 5);
  b.target.set((Math.random() - 0.5) * 48, 0, (Math.random() - 0.5) * 45);
  b.repath = 0;
  b.path = [];
  b.climb = null;
  b.aimTime = 0;
  b.tracking = 0;
  b.aimHistory = [];
  b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || 24);
  b.reloading = 0;
  b.chase = false;
  b.aggro = 0;
  b.investigateT = 0;
  b.chaseElapsed = 0;
  b.fight = false;
  b.wasChasing = false;
  b.g.rotation.y = gameMode === 'showdown' && Number.isFinite(b._sdSpawnYaw) ? b._sdSpawnYaw : ((b.sz || 1) > 0 ? Math.PI : 0);
  b.g.rotation.x = 0;
  b.dying = -1;
  if (b.hp) b.hp.visible = true;
  b.health = b.maxHealth || 150;
  b.necroShield = 0;
  b.stunTime = 0;
  b.blindTime=0;b.deafTime=0;b.flashRecovery=0;b.hearingGain=1;
  b.confusionTime=0;b.confusedPickT=0;
  b.healEpoch=(b.healEpoch||0)+1;
  b.fg.scale.x = 1;
  b.fg.position.x = 0;
  b.alive = true;
  b.g.visible = true;
}
// Team colours: red bots defend +z, blue bots (friend match only) defend -z.
const TEAM_TINT = { red: new THREE.Color(0xe8333a), blue: new THREE.Color(0x2f86ff) };
function tintBot(b) {
  const c = TEAM_TINT[b.team] || TEAM_TINT.red;
  b.g.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.color || o === b.fg || o.parent === b.hp || o.userData.tinted) return;
    if (o.material === darkMat || o.material === visorMat || /visor|eye|lens/i.test(o.name + (o.material.name || '')))
      return;
    o.material = o.material.clone();
    o.material.color.lerp(c, 0.6);
    o.userData.tinted = true;
  });
  b.fg.material.color.set(b.team === 'blue' ? 0x4da3ff : 0xff5470);
}
let botModel = null;
function makeBot(i, team) {
  const b = humanoid();
  // 1 roof sentry on left box (i=2) and 1 on right box (i=3); remaining 4 bots guard inside left/right boxes (2+2).
  b.baseRole = i === 2 || i === 3 ? 'sentry' : 'guard';
  b.role = b.baseRole;
  b.homeSide = i % 2 === 0 ? -1 : 1;
  b.side = b.homeSide;
  b.slot = Math.floor(i / 2);
  b.teamSlot = i;
  b.index = bots.length;
  b.patrol = 0;
  b.team = team;
  b.sz = team === 'blue' ? -1 : 1;
  spawn(b);
  bots.push(b);
  if (botModel) dressBot(b);
  else tintBot(b);
  return b;
}
for (let i = 0; i < 6; i++) makeBot(i, 'red');
document.querySelector('#bots').textContent = bots.length;
function dressBot(b) {
  const model = botModel;
  {
    const visual = model.clone(true);
    visual.scale.setScalar(0.95);
    visual.rotation.y = Math.PI;
    visual.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.userData.botOwner = b;
        o.userData.isHead = /helmet|visor|head/i.test(o.name);
        if (o.userData.isHead) o.scale.multiplyScalar(0.7); // -30% head visual & hitbox
        if (/rifle|stock|receiver|weapon|sword|blade/i.test(o.name)) o.visible = false;
        if (o.material) o.material = o.material.clone();
      }
    });
    for (const child of [...b.g.children]) if (child !== b.hp) b.g.remove(child);
    b.g.add(visual);
    const oldArms = [];
    visual.traverse((o) => {
      if (o.isMesh && /upper[\s_]*arm/i.test(o.name)) oldArms.push(o);
    });
    const armMat = oldArms[0]?.material || jointMat;
    oldArms.forEach((o) => o.parent && o.parent.remove(o));
    const V = (x, y, z) => new THREE.Vector3(x, y, z),
      rH = V(-0.29, 1.27, 0.58),
      lH = V(0.29, 1.27, 0.58);
    for (const [sh, h] of [
      [V(-0.41, 1.4, 0), rH],
      [V(0.41, 1.4, 0), lH],
    ]) {
      const elbow = sh
        .clone()
        .lerp(h, 0.5)
        .add(V(0, -0.09, 0));
      for (const [a, c] of [
        [sh, elbow],
        [elbow, h],
      ]) {
        const m = limbBetween(b.g, a, c, 0.095, armMat);
        m.castShadow = true;
        m.userData.botOwner = b;
      }
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), armMat);
      hand.position.copy(h);
      hand.castShadow = true;
      hand.userData.botOwner = b;
      b.g.add(hand);
    }
    const role = b.baseRole || b.role;
    const weapon = role === 'guard' ? buildSmg() : role === 'sentry' ? buildPulseRifle() : buildRifle(false);
    weapon.name = role === 'guard' ? 'BotSmg' : role === 'sentry' ? 'BotDmr' : 'BotRifle';
    weapon.position.set(0.14, 1.32, 0.72);
    weapon.scale.setScalar(role === 'guard' ? 0.95 : role === 'sentry' ? 0.9 : 1.0);
    weapon.traverse((o) => {
      if (o.isMesh) o.userData.botOwner = b;
    });
    b.g.add(weapon);
    b.weaponMesh = weapon;
    b.pistols = [weapon, weapon];
    b.visual = visual;
    visual.updateMatrixWorld(true);
    {
      const root = visual.getObjectByName('DestroyerBot_Root');
      b.legs = [];
      if (root)
        for (const s of [-1, 1]) {
          const pivot = new THREE.Group();
          pivot.position.set(s * 0.19, 0, -0.87);
          root.add(pivot);
          pivot.updateMatrixWorld(true);
          const parts = root.children.filter(
            (o) => o.isMesh && /thigh|shin|boot/i.test(o.name) && Math.sign(o.position.x) === s,
          );
          parts.forEach((o) => pivot.attach(o));
          if (parts.length) b.legs.push(pivot);
        }
    }
    b.headParts = [];
    visual.traverse((o) => {
      if (o.isMesh && o.userData.isHead) b.headParts.push(o);
    });
  }
  tintBot(b);
}
new GLTFLoader().load(`${import.meta.env.BASE_URL}models/greybox-bot.glb`, ({ scene: model }) => {
  botModel = model;
  bots.forEach((b) => { if (!b.heroBot) dressBot(b); });
});
const botOf = (o) => {
  for (; o; o = o.parent) if (o.userData.botOwner) return o.userData.botOwner;
  return null;
};
const weapons = [
  { name: 'GLOCK // ПИСТОЛЕТ', info: '30 / 60 ур. · полуавтомат', damage: 30, rate: Math.round(280 / 3), capacity: 20 },
  { name: 'АК-47 // АВТОМАТ', info: '50 / 150 ур. · автоогонь', damage: 50, headDamage: 150, rate: 105, capacity: 30 },
  { name: 'SR-1 // СНАЙПЕРСКАЯ', info: '200 / 300 ур. · зум ×2 · 52.5 м', damage: 200, headDamage: 300, rate: 1075, capacity: 10 },
  {
    name: 'ДУАЛ-БЛАСТЕРЫ // ФЛЭЙР',
    info: '60 / 100 ур. · два бластера',
    damage: 60,
    headDamage: 100,
    rate: 150,
    capacity: 40,
  },
  { name: 'SG-8 // ДРОБОВИК', info: '8 дробин (+15% ур.) · КД 0.6 с', damage: 25.3, rate: 600, capacity: 6 },
  { name:'ВИХРЬ-35 // ПП',info:'24 / 48 ур. · 750 в/м',damage:24,rate:80,capacity:35 },
  {name:'ОПЛОТ-20 // ДМР',info:'100 / 200 ур. · зум ×1.5',damage:100,headDamage:200,rate:300,capacity:20},
  {name:'ТАЙФУН-100 // ПУЛЕМЁТ',info:'57 / 113 ур. · 100 патр.',damage:56.6,rate:105,capacity:100},
  {name:'НЕОНОВЫЙ НОЖ',info:'160 / 300 ур. · скор. ×1.3 (+8%)',damage:160,rate:550,capacity:1},
  {name:'PP-BIZON // MILLI',info:'35 / 70 ур. · 40 патр.',damage:35,headDamage:70,rate:83,capacity:40},
  {name:'M4-S // 6luX4',info:'60 / 150 ур. · глушитель',damage:60,headDamage:150,rate:103,capacity:25},
  {name:'БИТА // БИБИ',info:'105 / 180 ур. · комбо ЛКМ',damage:105,headDamage:180,rate:Math.round(420 * 1.35),capacity:1},
  {name:'РЕВОЛЬВЕР // БАРЛЕЙ',info:'43–136 (×2 гол.) · зажать ЛКМ',damage:43,rate:100,capacity:10},
  {name:'ПОСОХ // НЕКРОМАНТ',info:'100 / 200 ур. · рикошет 85 м',damage:100,headDamage:200,rate:400,capacity:12},
  {name:'USP-S // ГЛУШИТЕЛЬ',info:'40 / 80 ур. · тихий полуавтомат',damage:40,headDamage:80,rate:0,capacity:12},
  {name:'ДИНАМИТ // ДИНОДЕД',info:'130 / 90 ур. · R=4.5 м · 0.55 с · +18% скор.',damage:130,rate:320,capacity:6},
  {name:'ЛЕДЯНОЙ ПОСОХ // АЙСМАГ',info:'66 ур. · авто ЛКМ · до 70 м',damage:66,rate:Math.round(760 * 0.85),capacity:10},
  {name:'ЖЕЛЕЗНЫЕ КУЛАКИ // ТЕСАК',info:'80 / 80 / 120 ур. · скор. как с ножом',damage:80,rate:288,capacity:1},
  {name:'ПОСОХ АЛХИМИКА',info:'3×40 (+60 гол.) · союзн. 3×25',damage:40,rate:ALCH_FIRE_RATE_MS,capacity:12},
  {name:'ЛОПАТА // МОРТИС',info:'100 ур. · рывок 5.5 м · авто-наведение',damage:100,rate:MORTIS_RATE_MS,capacity:1},
  {name:'ШОРТИ // ДВУСТВОЛКА',info:'150/200 (<5 м) · 80/120 (5–10 м) · 40/60 (>10 м)',damage:150,headDamage:200,rate:300,capacity:2},
  {name:'ДВОЙНЫЕ ДРОБОВИКИ // БОЧОНОК',info:'8 дробин ×1.5 ур. · разброс ×2 · по очереди',damage:33,rate:BARREL_SHOTGUN_RATE_MS,capacity:8},
  {name:'ИГРУШЕЧНЫЙ БЛАСТЕР // БАРЛЕЙ',info:'70 / 140 ур. · авто-рикошет ×2 · 20 патр.',damage:70,headDamage:140,rate:200,capacity:20},
  {name:'БУЛЬДОГ // ФЕЙДА',info:'60 / 160 ур. · 25 патр. · прицел ×1.5 (3-выстр. очередь)',damage:60,headDamage:160,rate:131,capacity:25},
  {name:'КОЛОДА КАРТ // ГАДАЛКА',info:'3 карты × 90 ур. · угол 20° · 20 м · 6 патр.',damage:90,headDamage:90,rate:FORTUNE_CARD_RATE_MS,capacity:FORTUNE_CARD_CAP},
  {name:'РАКЕТНИЦА // БРОК',info:'120 ур. · взрыв R=2 м + лужа 40/с (3 с) · 33 м · 5 рак.',damage:120,headDamage:120,rate:BROCK_RATE_MS,capacity:BROCK_CAP},
  {name:'DESERT EAGLE // ПИСТОЛЕТ',info:'100 / 150 ур. · пауза +30% · разброс в движ. как АК-47 · отдача ×1.5',damage:100,headDamage:150,rate:Math.round((280 / 3) * 1.3),capacity:7},
  {name:'СИНЯЯ СФЕРА // ПАНДА',info:'95 / 145 ур. · насквозь · 51 м · 8 зар.',damage:PANDA_ORB_DMG,headDamage:PANDA_ORB_HEAD_DMG,rate:PANDA_ORB_RATE_MS,capacity:PANDA_ORB_CAP},
];
let hero = 'soldier',
  dualSide = 1,
  dualParts = null;
const dualKick = [0, 0];
const JET_TIME = 5,
  JET_MAX = 13;
const ability = { cooldown: 0, active: 0, shield: 0, slow: 0 };
const ultimate = { active: 0 };
const bastionShields = [];
let necroHealTime = 0;
let voltRegenTime = 0;
let bibiRegenTime = 0;
let bibiEHealTime = 0;
let bastionInvisTime = 0;
let bastionHealTime = 0;
let pulseBonusMaxHp = 0;
let pulseOrbDropCd = 0;
let luxLastVictim = null; // { hero, team, name } for 6luX4's Spy Disguise ultimate!
let luxActiveDisguise = null; // Frozen disguise snapshot taken once when pressing X (kills mid-ult never overwrite it!)
let luxDisguiseTime = 0;
let kuferSlowTime = 0;
let kuferStunTime = 0;
let milliWallSlowTime = 0;
let milliWallBoostTime = 0;
let ricochetETime = 0;
let ricochetQWaves = 0;
let ricochetQTimer = 0;
let ricochetQYaw = 0;
let ricochetUltShots = 0;
let ricochetUltTimer = 0;
let bulldogBurstLeft = 0;
let bulldogBurstTimer = 0;
let fadeProwlerSteering = false;
let frostSlowTime = 0;
let iceSkiTime = 0;
let iceSkiFxCd = 0;
let tesakEBoostTime = 0;
let eActiveTimer = 0;
const frostScreenFx = (() => {
  const el = document.createElement('div');
  el.id = 'frostScreenFx';
  el.style.cssText = 'position:fixed;inset:0;z-index:44;pointer-events:none;display:none;background:radial-gradient(circle, rgba(140,235,255,0.06) 44%, rgba(56,217,255,0.38) 100%);box-shadow:inset 0 0 90px rgba(130,238,255,0.65);overflow:hidden';
  el.innerHTML = Array.from({ length: 18 }, (_, i) => {
    const left = ((i * 37 + 7) % 96) + 2;
    const top = ((i * 53 + 11) % 88) + 4;
    const size = 14 + (i % 4) * 7;
    return `<span style="position:absolute;left:${left}%;top:${top}%;font-size:${size}px;color:rgba(220,250,255,0.85);text-shadow:0 0 10px #38d9ff">❄</span>`;
  }).join('');
  document.body.appendChild(el);
  return el;
})();
const spawnShieldFx = (() => {
  const el = document.createElement('div');
  el.id = 'spawnShieldFx';
  el.style.cssText = 'position:fixed;inset:0;z-index:43;pointer-events:none;display:none;background:radial-gradient(circle, rgba(255,224,72,0.03) 48%, rgba(255,212,51,0.34) 100%);box-shadow:inset 0 0 95px rgba(255,216,58,0.72), inset 0 0 18px rgba(255,244,168,0.55);border:3px solid rgba(255,224,82,0.65);border-radius:12px';
  document.body.appendChild(el);
  return el;
})();
let dinoThrowAnim = 0;
const DINO_THROW_ANIM_DUR = 0.32;
let dinoReloadStage = 0;
let gemWinRevealClock = 0;
let lastKilledPos = null;
let lastDamageAt = -1e9;
const HEAL_COMBAT_DELAY_MS = 1500;
const playerMaxHp = () => {
  const base = (hero === 'bibi' || hero === 'tesak' || hero === 'mortis' || hero === 'barrel' || hero === 'dinoded' ? 350 : PLAYER_MAX_HP) + (hero === 'pulse' ? pulseBonusMaxHp : 0);
  const sdMul = gameMode === 'showdown' ? (showdownMode?.getStatMultipliers?.(localUid())?.hpMul || 1) : 1;
  return Math.round(base * sdMul);
};
const canHealPlayer = () => performance.now() - lastDamageAt >= HEAL_COMBAT_DELAY_MS;
function applyPlayerHeal(amount, ignoreCombatDelay = false) {
  const maxHp = playerMaxHp();
  if (hp <= 0 || deadT > 0 || amount <= 0) return false;
  if (!ignoreCombatDelay && !canHealPlayer()) return false;
  if (hp >= maxHp) return false;
  const healMul = gameMode === 'showdown' ? (showdownMode?.getStatMultipliers?.(localUid())?.healMul || 1) : 1;
  hp = Math.min(maxHp, hp + amount * healMul);
  updateHp();
  return true;
}

// ── Match Scoreboard (TAB), Assists (>= 100 dmg), Star Player (MVP), & Minimap Sound Pings ──
const PLAYER_NAME_KEY = 'destroyer-player-name';
let savedPlayerName = (() => {
  try { return (localStorage.getItem(PLAYER_NAME_KEY) || '').trim().slice(0, 18); } catch { return ''; }
})();
function savePlayerName(name) {
  const clean = String(name || '').trim().slice(0, 18);
  if (!clean) return;
  savedPlayerName = clean;
  try { localStorage.setItem(PLAYER_NAME_KEY, clean); } catch {}
}
const scoreboard = new Map(); // uid -> { uid, name, hero, team, isBot, kills, deaths, assists, dmg }
const botDmgLedger = new WeakMap(); // bot -> Map<attackerUid, { dmg, team }>
const myDamagers = new Map(); // attackerUid -> total damage dealt to local player since last spawn
const localUid = () => (mp ? mp.id : 'local');
const localDisplayName = () => (mp?.name || savedPlayerName || 'Вы');
function ensureSbEntry(uid, defaults = {}) {
  if (!uid) return null;
  let row = scoreboard.get(uid);
  if (!row) {
    row = {
      uid,
      name: defaults.name || uid,
      hero: defaults.hero || 'soldier',
      team: defaults.team || 'blue',
      isBot: !!defaults.isBot,
      kills: 0,
      deaths: 0,
      assists: 0,
      dmg: 0,
    };
    scoreboard.set(uid, row);
  } else {
    if (defaults.name) row.name = defaults.name;
    if (defaults.hero) row.hero = defaults.hero;
    if (defaults.team) row.team = defaults.team;
  }
  return row;
}
function syncScoreboardRoster() {
  ensureSbEntry(localUid(), { name: localDisplayName(), hero, team: myTeam(), isBot: false });
  if (mp) {
    for (const r of remotes.values()) {
      ensureSbEntry(r.id, { name: r.name || r.id, hero: r.hero || 'jet', team: r.team || 'red', isBot: false });
    }
  }
  for (const b of bots) {
    const bid = `bot_${b.index}`;
    const bName = b.heroBot ? `${HEROES[b.heroBot]?.name || b.heroBot} (бот)` : `Бот #${b.index + 1}`;
    ensureSbEntry(bid, { name: bName, hero: b.heroBot || 'soldier', team: b.team || 'red', isBot: true });
  }
}
function broadcastScoreboard() {
  if (!mp || isGuest()) return;
  syncScoreboardRoster();
  mpSend({ t: 'sb', rows: [...scoreboard.values()] });
}
function recordBotDamage(b, attackerUid, attackerTeam, dmg) {
  if (!b || !attackerUid || !Number.isFinite(dmg) || dmg <= 0) return;
  let ledger = botDmgLedger.get(b);
  if (!ledger) { ledger = new Map(); botDmgLedger.set(b, ledger); }
  const prev = ledger.get(attackerUid) || { dmg: 0, team: attackerTeam };
  prev.dmg += dmg;
  prev.team = attackerTeam;
  ledger.set(attackerUid, prev);
  const row = ensureSbEntry(attackerUid, { team: attackerTeam });
  if (row) row.dmg += dmg;
}
function recordKillAndAssists({ killerUid, killerTeam, victimUid, victimTeam, assistUids = [] }) {
  syncScoreboardRoster();
  if (killerUid && killerUid !== victimUid) {
    const kr = ensureSbEntry(killerUid, { team: killerTeam });
    if (kr) kr.kills++;
  }
  if (victimUid) {
    const vr = ensureSbEntry(victimUid, { team: victimTeam });
    if (vr) vr.deaths++;
  }
  const seen = new Set([killerUid, victimUid]);
  for (const aUid of assistUids) {
    if (!aUid || seen.has(aUid)) continue;
    seen.add(aUid);
    const ar = scoreboard.get(aUid);
    if (ar && ar.team === killerTeam) {
      ar.assists++;
      if (aUid === localUid()) notify('+ ПОМОЩЬ (≥100 УРОНА)');
    }
  }
  if (gameMode === 'bounty') {
    bountyMode.onKill({ killerUid, killerTeam, victimUid, victimTeam });
  } else if (gameMode === 'destraball') {
    destraballMode.onCarrierDied(victimUid);
  } else if (gameMode === 'giftsteal') {
    giftMode.dropGiftFor(victimUid);
  }
  broadcastScoreboard();
  if (document.querySelector('#scoreboard')?.classList.contains('open')) renderScoreboard();
}
function renderScoreboard() {
  const body = document.querySelector('#scoreboardBody');
  if (!body) return;
  syncScoreboardRoster();
  const rows = [...scoreboard.values()];
  const sortRows = (list) => list.sort((a, b) => (b.kills - a.kills) || (b.assists - a.assists) || (a.deaths - b.deaths));
  const blueRows = sortRows(rows.filter((r) => r.team === 'blue'));
  const redRows = sortRows(rows.filter((r) => r.team === 'red'));
  const myU = localUid();
  const renderTeam = (title, cls, list) => `
    <div class="sb-team ${cls}">
      <div class="sb-team-title"><span>${title}</span><span>${list.length} уч.</span></div>
      <table class="sb-table">
        <thead><tr><th>ИГРОК</th><th>ПЕРСОНАЖ</th><th class="num">УБИЙСТВА</th><th class="num">СМЕРТИ</th><th class="num">ПОМОЩИ</th></tr></thead>
        <tbody>${list.length ? list.map((r) => `
          <tr class="${r.uid === myU ? 'me' : ''}">
            <td>${escHtml(r.name)}${r.uid === myU ? ' (вы)' : ''}</td>
            <td><span class="sb-hero-pill">${escHtml(HEROES[r.hero]?.name || r.hero)}</span></td>
            <td class="num">${r.kills}</td>
            <td class="num">${r.deaths}</td>
            <td class="num">${r.assists}</td>
          </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;color:#7f93a8">Нет игроков</td></tr>'}</tbody>
      </table>
    </div>`;
  body.innerHTML = renderTeam('СИНЯЯ КОМАНДА', 'blue', blueRows) + renderTeam('КРАСНАЯ КОМАНДА', 'red', redRows);
}
function pickStarPlayer() {
  syncScoreboardRoster();
  const list = [...scoreboard.values()];
  if (!list.length) return null;
  // Prefer human players & hero bots; score = kills*2 + assists - deaths*0.4
  const scoreOf = (r) => r.kills * 2 + r.assists - r.deaths * 0.4 + (r.dmg || 0) * 0.0005;
  list.sort((a, b) => scoreOf(b) - scoreOf(a) || b.kills - a.kills || b.assists - a.assists);
  return list[0];
}
const soundPings = []; // { x, z, ttl, maxTtl } for heard enemy footsteps/gunshots/abilities on minimap
function addSoundPing(x, z, sourceTeam, maxHearDist = 36, ttl = 1.15) {
  const refTeam = (gameMode === 'showdown' && sdEliminated && sdSpectatedMeta) ? sdSpectatedMeta.team : myTeam();
  if (!started || ended || sourceTeam === refTeam) return;
  if (Math.hypot(x - camera.position.x, z - camera.position.z) > maxHearDist) return;
  for (const p of soundPings) {
    if (Math.hypot(p.x - x, p.z - z) < 1.8) {
      p.x = x; p.z = z; p.ttl = Math.max(p.ttl, ttl); p.maxTtl = Math.max(p.maxTtl, ttl);
      return;
    }
  }
  soundPings.push({ x, z, ttl, maxTtl: ttl });
}
const bastionUltOn = () => hero === 'bastion' && ultimate.active > 0;
let ultHeldItem = null; // null | 'voltFireball' | 'reynFrag'
let wasEchoBowActive = false;
let wasNeonLaserActive = false;
let novaDeafTime = 0;
let playerPull = null;
function syncBastionShields() {
  if (hero !== 'bastion') return;
  let total = 0, maxT = 0;
  for (const s of bastionShields) {
    total += s.hp;
    if (s.time > maxT) maxT = s.time;
  }
  ability.shield = total;
  ability.active = maxT;
}
const KNIFE_THEMES = {
  jet:      { blade: 0xff5a1f, stripe: 0xd9261c, guard: 0xf2f6fa, handle: 0x22252b, wrap: 0x33f5ff, glow: 0.35 },
  soldier:  { blade: 0x5aa4ff, stripe: 0x1b66ff, guard: 0xe8edf3, handle: 0x152540, wrap: 0xff7a1a, glow: 0.28 },
  bastion:  { blade: 0x6b7c8f, stripe: 0xf0b243, guard: 0xb57428, handle: 0x1c232d, wrap: 0xd7e1ea, glow: 0.25 },
  pulse:    { blade: 0xeefaf6, stripe: 0x2ee89a, guard: 0x185c49, handle: 0x162b28, wrap: 0x62f5c0, glow: 0.35 },
  volt:     { blade: 0x1e2638, stripe: 0x3df5ff, guard: 0xffe135, handle: 0x121622, wrap: 0xffe135, glow: 0.45 },
  nova:     { blade: 0x9b6bff, stripe: 0xf05cff, guard: 0x321c5e, handle: 0x1b1233, wrap: 0xd9b8ff, glow: 0.38 },
  neon:     { blade: 0x1cd8d8, stripe: 0xff5ec4, guard: 0x142a46, handle: 0x15334b, wrap: 0x43f7ed, glow: 0.42 },
  echo:     { blade: 0x5c7a3e, stripe: 0xcaff52, guard: 0x1e281d, handle: 0x2c3b24, wrap: 0xd9c579, glow: 0.35 },
  engineer: { blade: 0xc97b3e, stripe: 0x52d8ff, guard: 0x3a4654, handle: 0x1f2730, wrap: 0xffb732, glow: 0.32 },
  milli:    { blade: 0x9aeae2, stripe: 0x289994, guard: 0xe6f4f5, handle: 0x193d47, wrap: 0x52ebd8, glow: 0.32 },
  '6luX4':  { blade: 0xff96ce, stripe: 0xff3898, guard: 0x441a38, handle: 0x1e121f, wrap: 0xffd9ee, glow: 0.38 },
  bibi:     { blade: 0x7c3aed, stripe: 0xff66cc, guard: 0xdce4f0, handle: 0x14111c, wrap: 0xc084fc, glow: 0.40 },
  barley:   { blade: 0xe83a1e, stripe: 0xffe14d, guard: 0x2f7a38, handle: 0x3b2116, wrap: 0xff7b1a, glow: 0.42 },
  necromancer: { blade: 0x1b2229, stripe: 0x22ff99, guard: 0xe8e4d8, handle: 0x251438, wrap: 0x34d399, glow: 0.46 },
  kufer:       { blade: 0xeef4f8, stripe: 0x38e8ff, guard: 0x634131, handle: 0x1f2230, wrap: 0x3162b8, glow: 0.45 },
  skye:        { blade: 0x34d399, stripe: 0xf6c945, guard: 0x6b4b32, handle: 0x1b3b2c, wrap: 0xd9363a, glow: 0.45 },
  dinoded:     { blade: 0xe63946, stripe: 0xffd41f, guard: 0x7c4620, handle: 0x20232b, wrap: 0xffe45e, glow: 0.45 },
  icemage:     { blade: 0xbaf6ff, stripe: 0x38d9ff, guard: 0xd4e6f5, handle: 0x163254, wrap: 0x6ce8ff, glow: 0.52 },
  tesak:       { blade: 0x5be823, stripe: 0xffe824, guard: 0xc89a4e, handle: 0x263248, wrap: 0x5beaff, glow: 0.50 },
  alchemist:   { blade: 0x22e074, stripe: 0xe82595, guard: 0x8a72c2, handle: 0x0d354d, wrap: 0x9ad932, glow: 0.48 },
  mortis:      { blade: 0x9c27f5, stripe: 0xe9298c, guard: 0xffcc28, handle: 0x2b2029, wrap: 0xd946ef, glow: 0.52 },
  barrel:      { blade: 0xb0bccd, stripe: 0xffd829, guard: 0xc85a1c, handle: 0x47178c, wrap: 0xe83b5c, glow: 0.50 },
  ricochet:    { blade: 0x7c3aed, stripe: 0xffdf22, guard: 0xd4dce8, handle: 0x363b4a, wrap: 0x38bdf8, glow: 0.55 },
  fade:        { blade: 0x9333ea, stripe: 0xec4899, guard: 0x9fb0c7, handle: 0x181a24, wrap: 0x3b82f6, glow: 0.55 },
  brock:       { blade: 0xd8e2f0, stripe: 0xe62946, guard: 0x2c5ce0, handle: 0x1c2540, wrap: 0xff8a1a, glow: 0.52 },
  panda:       { blade: 0xf4efe2, stripe: 0x38bdf8, guard: 0xe62424, handle: 0x1b1e25, wrap: 0xfac828, glow: 0.55 },
};
function applyKnifeTheme(h) {
  const knifeVm = viewmodels[8];
  const th = KNIFE_THEMES[h] || KNIFE_THEMES.soldier;
  if (!knifeVm?.userData?.bladeMat) return;
  knifeVm.userData.bladeMat.color.setHex(th.blade);
  knifeVm.userData.stripeMat.color.setHex(th.stripe);
  knifeVm.userData.stripeMat.emissive.setHex(th.stripe);
  knifeVm.userData.stripeMat.emissiveIntensity = th.glow;
  knifeVm.userData.guardMat.color.setHex(th.guard);
  knifeVm.userData.guardMat.emissive.setHex(th.guard);
  knifeVm.userData.guardMat.emissiveIntensity = 0.08;
  knifeVm.userData.handleMat.color.setHex(th.handle);
  knifeVm.userData.wrapMat.color.setHex(th.wrap);
  knifeVm.userData.wrapMat.emissive.setHex(th.wrap);
  knifeVm.userData.wrapMat.emissiveIntensity = 0.14;
}
const charge = createAbilityCharge(ABILITY_COST, { allowPending: false });
const eCharge = createAbilityCharge(7, { allowPending: false });
const ultCharge = createAbilityCharge(10);
const aimRecoil=createCameraRecoil();
let pulseHealTime=0;const botHealWaves=[];
const accuracy=createAccuracy();let lastSpreadScale=1;let discardAimUntil=0;
const abilityWaves = [];
const transit={active:false,elapsed:0,duration:0,from:new THREE.Vector3(),to:new THREE.Vector3(),orb:null};
const beacon = { position: null, life: 0, model: null, yaw: 0 };
const slide = { time: 0, duration: 0.85, direction: new THREE.Vector3(), amount: 0 };
const BIBI_BAT_SWING_DUR = 0.42 * 1.35; // +35% Bibi swing duration (0.567 s)
let shotgunPump = 0,knifeSwing=0,batSwing=0,batDir=1,batNextDir=1;
const REVOLVER_MAX_CHARGE = 3.5 / (1.15 * 1.15 * 1.15);
let revolverCharging = false, revolverCharge = 0;
const REV_KICK_DURATION = 0.3;
let revKickAge = 1, revKickDur = REV_KICK_DURATION, revKickBase = 0, revKickPeak = 0, revKickApplied = 0;
const jet = { fuel: JET_TIME, active: false, glide: false, time: 0, request: false };
const upRay = new THREE.Raycaster(),
  UP = new THREE.Vector3(0, 1, 0);
const jetFuelEl = document.querySelector('#jetfuel'),
  jetBarEl = document.querySelector('#jetbar'),
  jetSecEl = document.querySelector('#jetsec');
let selected = 0,
  lastShot = 0,
  hp = PLAYER_MAX_HP,
  locked = false,
  started = false,
  paused = false,
  ended = false,
  mouseHeld = false,
  scopeHeld = false,
  pitch = 0,
  scoped = false,
  recoil = 0,
  vy = 0,
  jy = 0,
  onGround = true;
const blastVel = new THREE.Vector3();
let tesakFallPeakY = 0,
  tesakUltFallSafe = false,
  tesakPunchRateMs = 360;
const keys = {};
let playerMoving = false,
  playerFastMoving = false,
  crouchHeight = 1.7,
  reloadTime = 0,
  reloadTotal = 3,
  reloadWeapon = -1,
  reloadPhase = 0,
  boltTime = 0;
function weaponCapacity(i){return hero==='bastion'&&i===1?25:weapons[i].capacity;}
const ammo = weapons.map((w) => w.capacity);
const weaponReload = weapons.map(() => ({ time: 0, total: 0, phase: 0 }));
function syncActiveReloadVars() {
  const wr = weaponReload[selected];
  if (wr && wr.time > 0) {
    reloadTime = wr.time;
    reloadTotal = wr.total > 0 ? wr.total : 2.0;
    reloadWeapon = selected;
    reloadPhase = wr.phase;
  } else {
    reloadTime = 0;
    reloadWeapon = -1;
    reloadPhase = 0;
  }
}
function clearWeaponReload(w) {
  if (weaponReload[w]) {
    weaponReload[w].time = 0;
    weaponReload[w].total = 0;
    weaponReload[w].phase = 0;
  }
  syncActiveReloadVars();
}
function clearAllReloads() {
  for (let i = 0; i < weaponReload.length; i++) {
    weaponReload[i].time = 0;
    weaponReload[i].total = 0;
    weaponReload[i].phase = 0;
  }
  syncActiveReloadVars();
}
const gun = new THREE.Group();
camera.add(gun);
const wolfFpRig = buildWolfFirstPersonRig();
camera.add(wolfFpRig);
scene.add(camera);
const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.62), mat(0x454a4e, 0.35, 0.65));
gunBody.position.set(0.32, -0.28, -0.46);
gun.add(gunBody);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 10), mat(0x858c90, 0.3, 0.75));
barrel.rotation.x = Math.PI / 2;
barrel.position.set(0.32, -0.25, -0.9);
gun.add(barrel);
const grip = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.3, 0.16), darkMat);
grip.position.set(0.32, -0.48, -0.34);
grip.rotation.x = -0.18;
gun.add(grip);
// Simple first-person reload props, shown only during the animation.
const reloadHand = new THREE.Group();
const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.27, 4, 8), mat(0x31516a));
sleeve.rotation.z = -0.8;
reloadHand.add(sleeve);
const palm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(0xc99b7c));
palm.position.set(0.12, 0.11, 0);
reloadHand.add(palm);
gun.add(reloadHand);
const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.18, 0.085), darkMat);
gun.add(magazine);
reloadHand.visible = magazine.visible = false;
const rightHand = new THREE.Group();
const rightPalm = new THREE.Group();
rightHand.add(rightPalm);
const skinMat = mat(0xc99b7c, 0.7, 0);
function limbBetween(parent, a, b, r, material) {
  const dir = new THREE.Vector3().subVectors(b, a),
    len = dir.length();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 5, 10), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  parent.add(m);
  return m;
}
const HAND_GRIPS = [
  [0, -0.06, 0.005, -0.21],
  [0, -0.1, 0.1, -0.31],
  [0, -0.1, 0.17, -0.31],
  [0, -0.06, 0.005, -0.21],
  [0, -0.12, 0.12, -0.2],
];
{
  const H = (x, y, z) => new THREE.Vector3(x, y, z),
    sleeveMat = mat(0x2a7fff, 0.8, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.078, 0.072), skinMat);
  back.position.set(0.026, -0.004, 0.002);
  back.rotation.y = -0.12;
  rightPalm.add(back);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0098, 0.03, 4, 8), skinMat);
    f.rotation.z = Math.PI / 2;
    f.position.set(0.006, 0.028 - i * 0.019, -0.035);
    rightPalm.add(f);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0098, 8, 6), skinMat);
    tip.position.set(-0.017, 0.028 - i * 0.019, -0.028);
    rightPalm.add(tip);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.034, 4, 8), skinMat);
  thumb.rotation.x = Math.PI / 2 - 0.35;
  thumb.position.set(-0.018, 0.03, -0.006);
  rightPalm.add(thumb);
  limbBetween(rightHand, H(0.028, 0.018, 0.03), H(0.05, -0.012, 0.1), 0.023, skinMat);
  limbBetween(rightHand, H(0.048, -0.01, 0.088), H(0.27, -0.53, 0.53), 0.036, sleeveMat);
  rightHand.traverse((o) => {
    if (o.isMesh) {
      o.frustumCulled = false;
      o.castShadow = false;
    }
  });
}
gun.add(rightHand);
const leftHand = rightHand.clone(true);
leftHand.visible = false;
gun.add(leftHand);
const sleeveMats = [];
rightHand.traverse((o) => {
  if (o.isMesh && o.material?.color?.getHex() === 0x2a7fff && !sleeveMats.includes(o.material))
    sleeveMats.push(o.material);
});
function heroLoadout(h) {
  if (h === 'soldier') return [8, 0, 1]; // 1: Knife, 2: Glock, 3: AK-47
  if (h === 'engineer') return [8, 14, 2]; // 1: Knife, 2: USP-S, 3: SR-1 Sniper
  if (h === 'kufer') return [8, 14, 10]; // 1: Knife, 2: USP-S, 3: M4-S
  if (h === 'skye') return [8, 0, 1]; // 1: Knife, 2: Glock, 3: AK-47
  if (h === 'jet') return [8, 20, 3]; // 1: Knife, 2: Shorty, 3: Dual Blasters
  if (h === 'pulse') return [8, 20, 6]; // 1: Knife, 2: Shorty, 3: Oplot-20
  if (h === 'mortis') return [19, 14]; // 1: Shovel (replaces Knife), 2: Purple Mortis USP-S
  if (h === 'barrel') return [8, 26, 21]; // 1: Knife, 2: Desert Eagle, 3: Dual Pirate Shotguns
  if (h === 'barley') return [8, 12, 22]; // 1: Knife, 2: Revolver, 3: Toy Blaster (20 rounds, 2x auto bouncing balls)
  if (h === 'fade') return [8, 0, 23]; // 1: Knife, 2: Glock, 3: Bulldog (Aggressive Initiator)
  if (h === 'fortune') return [8, 0, 24]; // 1: Knife, 2: Glock, 3: Tarot Card Deck (Fortune Teller)
  if (h === 'brock') return [8, 14, 25]; // 1: Knife, 2: USP-S (Silenced), 3: Rocket Launcher (Brock)
  if (h === 'neon') return [8, 26, 4]; // 1: Knife, 2: Desert Eagle, 3: SG-8 Shotgun
  if (h === 'panda') return [8, 12, 27]; // 1: Knife, 2: Revolver, 3: Blue Spirit Sphere
  const main = HEROES[h]?.weapon ?? 0;
  return [8, main]; // 1: Knife, 2: Main weapon
}
function applyHero(h) {
  camera.rotation.x-=aimRecoil.offset;pitch=camera.rotation.x;aimRecoil.reset();pulseHealTime=0;
  cancelTransit();
  clearBeacon(false);
  soloAgents.reset();
  slide.time = slide.amount = 0;
  hero = Object.hasOwn(HEROES, h) ? h : 'soldier';
  selected = hero === 'engineer' ? 2 : hero === 'kufer' ? 10 : hero === 'skye' ? 1 : hero === 'fade' ? 23 : hero === 'fortune' ? 24 : hero === 'brock' ? 25 : hero === 'panda' ? 27 : hero === 'jet' ? 3 : hero === 'pulse' ? 6 : hero === 'mortis' ? 19 : hero === 'barrel' ? 21 : hero === 'barley' ? 22 : hero === 'neon' ? 4 : heroLoadout(hero)[1];
  clearAllReloads();
  applyUspMortisSkin(viewmodels[14], hero === 'mortis');
  ammo.forEach((_, i) => (ammo[i] = weaponCapacity(i)));
  boltTime = 0;
  lastShot = 0;
  recoil = 0;
  bulldogBurstLeft = 0;
  bulldogBurstTimer = 0;
  setScope(false);
  charge.setCost(hero==='dinoded'?DINODED_BARREL_COST:hero==='icemage'?ICEMAGE_Q_COST:hero==='tesak'?TESAK_HOOK_COST:hero==='alchemist'?ALCH_WALL_COST:hero==='mortis'?MORTIS_Q_COST:hero==='barrel'?BARREL_Q_COST:hero==='fade'?FADE_PROWLER_COST:hero==='fortune'?FORTUNE_Q_COST:hero==='brock'?BROCK_Q_COST:hero==='panda'?PANDA_Q_COST:hero==='echo'?ECHO_SHOCK_COST:hero==='soldier'||hero==='milli'||hero==='jet'||hero==='nova'?6:['pulse','bastion','engineer','bibi','barley','necromancer','6luX4','kufer','skye','volt','ricochet'].includes(hero)?5:4);charge.reset();accuracy.reset();
  eCharge.setCost(HEROES[hero].eAbility?.cost ?? 7); eCharge.reset();
  ultCharge.setCost(HEROES[hero].ultimate?.cost ?? 10); ultCharge.reset();
  ultimate.active = 0; sdCombatChargeBoostT = 0; necroHealTime = 0; voltRegenTime = 0; bibiRegenTime = 0; bibiEHealTime = 0; bastionInvisTime = 0; bastionHealTime = 0; pulseBonusMaxHp = 0; pulseOrbDropCd = 0; luxLastVictim = null; luxActiveDisguise = null; luxDisguiseTime = 0; kuferSlowTime = 0; kuferStunTime = 0; milliWallSlowTime = 0; milliWallBoostTime = 0; ricochetETime = 0; ricochetQWaves = 0; ricochetQTimer = 0; ricochetUltShots = 0; ricochetUltTimer = 0; frostSlowTime = 0; iceSkiTime = 0; tesakEBoostTime = 0; eActiveTimer = 0; novaDeafTime = 0; setHearing(1); wasNeonLaserActive = false; dinoThrowAnim = 0; dinoReloadStage = 0; lastDamageAt = -1e9; ultHeldItem = null; wasEchoBowActive = false; playerPull = null; blastVel.set(0, 0, 0); tesakFallPeakY = 0; tesakUltFallSafe = false; tesakPunchRateMs = 288;
  hp = playerMaxHp();
  updateHp();
  revolverCharging = false; revolverCharge = 0; revKickAge = 1; revKickDur = REV_KICK_DURATION; revKickBase = 0; revKickPeak = 0; revKickApplied = 0; batSwing = 0; batNextDir = 1;
  brawlAgents?.reset();
  necroAgent?.reset();
  fadeAgent?.reset();
  fortuneAgent?.reset();
  brockAgent?.reset();
  pandaAgent?.reset();
  engineerStations?.reset();
  heroUltimates?.reset();
  kuferAgent?.reset();
  skyeAgent?.reset();
  dinodedAgent?.reset();
  dinodedChicken?.reset?.();
  icemageAgent?.reset();
  tesakAgent?.reset();
  alchemistAgent?.reset();
  mortisAgent?.reset();
  barrelAgent?.reset();
  heroEAbilities?.reset();
  heroEAbilities2?.reset();
  Object.assign(alchPotion, { speed: 0, fury: 0, iron: 0, shield: 0 });
  syncTowerBarriers(false);
  bastionShields.length = 0;
  Object.assign(ability, { cooldown: 0, active: 0, shield: 0, slow: 0 });
  footTimer = 0;
  updateAbilityHud();
  mouseHeld = false;
  jet.active = jet.glide = jet.request = false;
  jet.fuel = 0;
  for (const sm of sleeveMats) sm.color.setHex(HEROES[hero].color);
  // Apply each character's unique multi-color knife skin.
  applyKnifeTheme(hero);
  jetFuelEl.style.display = 'none';
  document.querySelector('#heroHint').textContent =
    hero === 'jet'
      ? 'ФЛЭЙР: Q — ранец · E — рывок 19.5 м · X — ракеты'
      : hero==='soldier'?'РЕЙН: Q — граната · E — флешка · X — синий смог R=8.7 м':hero==='bastion'?'БАСТИОН: Q — щит · E — подвижный щит · X — берсерк (C — сфера)':hero==='pulse'?'ПУЛЬС: Q — поглотить сферу (5 п.) · E — пилюля 16 м (±60) · X — станция':hero==='volt'?'ВОЛЬТ: Q — маячок (и в воздухе) · E — молотов · X — вторая жизнь 15 с':hero==='nova'?'НОВА: Q — сфера дыма · E — грави-импульс · X — сектор 20 м / 60°':hero==='neon'?'NEON: 2 — Desert Eagle · 3 — дробовик SG-8 (+15% ур.) · Q — подкат · E — рикошет-стан · X — лазер из пальцев 10 с':hero==='echo'?'ЭХО: Q — шоковая стрела (R=7 м) · E — ревил · X — лазерный лук':hero==='engineer'?'ИНЖЕНЕР: Q — турель · E — ЭМИ-станция · X — скрытая мина 200 ур.':hero==='milli'?'milli: Q — дым · E — дымовая стена · X — притяжение 12 м → 6 м':hero==='kufer'?'КУФЕР: Q — клетка · E — скрытая растяжка (<3 м) · X — шляпа на труп (2× ревил)':hero==='skye'?'СКАЙ: Q — птица (Q — флешка) · E — зелёные медузы · X — волк 170 HP':hero==='dinoded'?'ДИНОДЕД: ЛКМ — динамит · Q — бочка · E — цыплёнок-камикадзе (7 п.) · X — динамит в руки':hero==='icemage'?'АЙСМАГ: ЛКМ — руль сферой · Q — 6 снежков · E — гигантский снежок · X — ледяные лыжи (7 с, ×3)':hero==='tesak'?'ТЕСАК: ЛКМ — 80/80/120 · Q — крюк 23 м · E — адреналин (+240 HP / 6 с, ×1.4) · X — прыжок R=8 м': hero==='alchemist'?'АЛХИМИК: ЛКМ — капли · Q — быстрая стена 19.2 м · E — зелье 9 м (R=8 м: 200/+150) · X — зелье-бафф':hero==='mortis'?'МОРТИС: 1 — лопата (5.5 м, 100 ур.) · 2 — USP-S · Q — рывок 12.5 м (150 ур.) · E — вращение лопатой (R=6 м, 120 ур.) · X — рой мышей 4×11 м':hero==='barrel'?'БОЧОНОК: 1 — нож · 2 — Desert Eagle (100/150) · 3 — двойные дробовики · Q — таран 13 кл. (отскок от стен и вода) · E — щит (−70%) · X (9 п.) — лужа замедления + ярость 6 с':hero==='ricochet'?'РИКОШЕТ: 2 — игрушечный бластер · Q (5 п.) — 4×8 шариков · E (7 п.) — турбо 6 с (+60% бег, +70% снаряды, +25% темп) · X (9 п.) — 20 светящихся шариков (свап — отмена)':hero==='fade'?'ФЕЙДА: Q (6 п.) — Хищник 150 HP (ЛКМ руль, 3.5 с, <5 м агр) · E (7 п.) — Захват (7 м, −100 ур., глухота 4.5 с) · X (8 п.) — Призрак (1 HP голова, фиол. ревил 25 м)':hero==='fortune'?'ГАДАЛКА: 3 — колода карт (3×90 ур., 20°, 20 м) · Q (6 п.) — прозрачные кусты 3 с · E (8 п.) — фиол. воронка 9 м (90 ур., стан 1.5 с) · X (10 п.) — 7 гигант. карт 25 м':hero==='brock'?'БРОК: 2 — USP-S · 3 — ракетница (33 м, 5 рак., 120 ур., R=2 м + огонь 40/с) · Q (7 п.) — Мегаракета (×1.8, R=3.6 м, ломает стены и кусты) · E (5 п.) — Ракетный прыжок · X (9 п.) — Ракетный дождь (ЛКМ прицел R=7 кл., 3 с)':hero==='necromancer'?'НЕКРОМАНТ: Q — реген+щит · E — призыв нежити · X — проклятая земля (10 скелетов)':hero==='bibi'?'БИБИ: ЛКМ — бита · Q — жвачка · E — хил +150 HP/4 с · X — удар-притяжение':hero==='6luX4'?'6luX4: Q — розовая стяжка 6.5 м · E — розовая флешка (ЛКМ — рывок 6 м) · X — маскировка':hero==='barley'?'БАРЛЕЙ: ЛКМ — револьвер · Q — молотов · E — липкая лужа (R=6 м, 7 с) · X — перегрев':Q_HEROES.includes(hero) ? `${HEROES[hero].name}: Q — ${HEROES[hero].ability}` : '';
  updateWeapon();
}

function surfaceAt(x, z, y) {
  if (y > 1 || (Math.abs(z) < 4 && Math.abs(Math.abs(x) - 16) < 3.2)) return 'metal';
  if (y < -0.5 || (Math.abs(x) > 19 && Math.abs(z) > 13 && Math.abs(z) < 25)) return 'hard';
  return 'grass';
}
let lastStatusDisplay='';
let lastAbilityDisplay = '';
const abilityEls = Object.fromEntries(['ability', 'abilityName', 'abilityState', 'abilityCharge', 'abilityFill', 'abilityE', 'abilityEName', 'abilityEState', 'abilityEFill', 'ultimate', 'ultName', 'ultState', 'ultCharge', 'ultFill'].map(id => [id, document.getElementById(id)]));
function updateAbilityHud() {
  updateStatusHud();
  const c = charge.state, ec = eCharge.state, uc = ultCharge.state;
  const hawkOn = hero === 'skye' && !!skyeAgent?.hasActiveHawk?.();
  const wolfOn = hero === 'skye' && !!skyeAgent?.isWolfActive?.();
  const iceCh = hero === 'icemage' ? icemageAgent?.getChargeState?.() : null;
  const voltRet = hero === 'volt' ? heroEAbilities?.getVoltReturnState?.() : null;
  const flareDashing = hero === 'jet' && !!heroEAbilities?.isFlareDashing?.();
  const neonLaserOn = hero === 'neon' && !!heroEAbilities2?.isNeonLaserActive?.();
  const luxFlashOn = hero === '6luX4' && !!soloAgents?.hasActiveLuxFlash?.();
  const brockMegaOn = hero === 'brock' && !!brockAgent?.isMegaArmed?.();
  const brockUltPrep = hero === 'brock' && !!brockAgent?.isUltPrepared?.();
  const brockUltAim = hero === 'brock' && !!brockAgent?.isUltAiming?.();
  const brockBarraging = hero === 'brock' && !!brockAgent?.isUltBarraging?.();
  const stamp = [hero, ability.active.toFixed(1), Math.ceil(ability.shield), c.points, Math.floor(c.elapsed*10), c.pending, ec.points, Math.floor(ec.elapsed*10), eActiveTimer.toFixed(1), bibiEHealTime.toFixed(1), tesakEBoostTime.toFixed(1), iceSkiTime.toFixed(1), luxFlashOn ? 1 : 0, brockMegaOn ? 1 : 0, brockUltPrep ? 1 : 0, brockUltAim ? 1 : 0, brockBarraging ? 1 : 0, ultimate.active.toFixed(1), uc.points, Math.floor(uc.elapsed*10), uc.pending, ultHeldItem || '', heroUltimates?.echoBow?.shotsLeft || 0, hawkOn ? 1 : 0, wolfOn ? 1 : 0, flareDashing ? 1 : 0, neonLaserOn ? 1 : 0, voltRet ? `${voltRet.returning?1:0}:${(voltRet.returning?voltRet.remaining:voltRet.timeLeft).toFixed(1)}` : '', iceCh ? `${iceCh.mode}:${iceCh.ready?1:Math.floor(iceCh.remaining*10)}` : ''].join(':');
  if (stamp === lastAbilityDisplay) return;
  lastAbilityDisplay = stamp;
  const el = abilityEls.ability, h = HEROES[hero];
  const hasQ = Q_HEROES.includes(hero);
  const hasE = !!h.eAbility && !!abilityEls.abilityE;
  const hasX = !!h.ultimate && !!abilityEls.ultimate;
  el.style.display = hasQ ? 'flex' : 'none';
  if (!hasQ && !hasE && !hasX) {
    if (abilityEls.abilityE) abilityEls.abilityE.style.display = 'none';
    if (abilityEls.ultimate) abilityEls.ultimate.style.display = 'none';
    document.querySelector('#voltRecallTimer').style.display='none';
    return;
  }
  const colorHex = '#' + h.color.toString(16).padStart(6, '0');
  if (hasQ) {
    const novaSmokeT = hero === 'nova' ? (heroUltimates?.novaSmokeTime?.(camera.position, myTeam()) || 0) : 0;
    const novaInSmoke = hero === 'nova' && heroUltimates?.isInNovaSmoke?.(camera.position, myTeam());
    el.style.setProperty('--ability-color', colorHex);
    el.classList.toggle('active', ability.active > 0 || ultHeldItem === 'novaSmoke' || ultHeldItem === 'dinoBarrel' || ultHeldItem === 'reynFrag' || ultHeldItem === 'echoShock' || novaInSmoke || novaSmokeT > 0 || hawkOn || brockMegaOn || iceCh?.mode === 'q');
    el.classList.toggle('ready', charge.ready && (ability.active <= 0 || hero === 'bastion' || hero === 'nova' || hero === 'kufer' || hero === 'dinoded') && ultHeldItem !== 'novaSmoke' && ultHeldItem !== 'dinoBarrel' && ultHeldItem !== 'reynFrag' && ultHeldItem !== 'echoShock' && !hawkOn && !brockMegaOn && !iceCh);
    abilityEls.abilityName.textContent = h.ability;
    abilityEls.abilityCharge.textContent='';abilityEls.abilityCharge.style.display='none';
    const qc = charge.state;
    abilityEls.abilityState.textContent = hawkOn
      ? 'Q — ВЗОРВАТЬ ФЛЕШКУ'
      : brockMegaOn
        ? 'МЕГАРАКЕТА · ЛКМ (Q — УБРАТЬ)'
      : iceCh?.mode === 'q'
        ? (iceCh.ready ? 'ГОТОВО: 6 СНЕЖКОВ · ЛКМ' : `ЗАРЯДКА… ${iceCh.remaining.toFixed(1)} с`)
        : ultHeldItem === 'novaSmoke'
          ? 'ЛКМ — БРОСИТЬ · Q — УБРАТЬ'
          : ultHeldItem === 'dinoBarrel'
            ? 'ЗАЖАТЬ ЛКМ — БОЧКА · Q — УБРАТЬ'
          : ultHeldItem === 'reynFrag'
            ? 'ЛКМ — ГРАНАТА · Q — УБРАТЬ'
          : ultHeldItem === 'echoShock'
            ? 'ЛКМ — ШОКОВАЯ СТРЕЛА · Q — УБРАТЬ'
        : hero === 'volt' && beacon.position
          ? `Q — ВЕРНУТЬСЯ · ${beacon.life.toFixed(1)} с`
          : hero === 'nova'
            ? (novaSmokeT > 0 ? novaSmokeT.toFixed(1) : (charge.ready ? 'ГОТОВО · Q' : `${qc.points} / ${charge.cost}`))
            : ability.active > 0 ? (hero === 'bastion' ? `ЩИТ ${Math.ceil(ability.shield)}${bastionShields.length > 1 ? ` ×${bastionShields.length}` : ''} · ` : 'АКТИВНО · ') + ability.active.toFixed(1) + ' с'
            : charge.ready ? 'ГОТОВО · Q' : `${qc.points} / ${charge.cost}`;
    abilityEls.abilityState.style.display=abilityEls.abilityState.textContent?'block':'none';
    abilityEls.abilityFill.style.width = (charge.fraction * 100).toFixed(1) + '%';
    abilityEls.abilityFill.parentElement.setAttribute('aria-valuenow', (charge.fraction * 100).toFixed(1));
  }
  if (abilityEls.abilityE) {
    abilityEls.abilityE.style.display = hasE ? 'flex' : 'none';
    if (hasE) {
      abilityEls.abilityE.style.setProperty('--ability-color', colorHex);
      const eItemHeld = ultHeldItem === 'pulsePill' || ultHeldItem === 'voltFireball' || ultHeldItem === 'alchEPotion';
      const bibiHealing = hero === 'bibi' && bibiEHealTime > 0;
      const tesakBoosting = hero === 'tesak' && tesakEBoostTime > 0;
      const iceGiantCh = hero === 'icemage' && iceCh?.mode === 'e';
      const luxFlashWaiting = hero === '6luX4' && !!soloAgents?.hasActiveLuxFlash?.();
      const eBusy = flareDashing || eItemHeld || bibiHealing || tesakBoosting || iceGiantCh || luxFlashWaiting || eActiveTimer > 0;
      abilityEls.abilityE.classList.toggle('active', eBusy);
      abilityEls.abilityE.classList.toggle('ready', eCharge.ready && !eBusy);
      abilityEls.abilityEName.textContent = h.eAbility.name;
      abilityEls.abilityEState.textContent = iceGiantCh
        ? (iceCh.ready ? 'ГОТОВО: СНЕЖОК E · ЛКМ' : `ЗАРЯДКА… ${iceCh.remaining.toFixed(1)} с`)
        : ultHeldItem === 'pulsePill'
          ? 'ЗАЖАТЬ ЛКМ — ПИЛЮЛЯ · E — УБРАТЬ'
        : ultHeldItem === 'alchEPotion'
          ? 'ЗАЖАТЬ ЛКМ — ЗЕЛЬЕ ДО 9 М (R=8 М) · E — УБРАТЬ'
        : ultHeldItem === 'voltFireball'
          ? 'ЛКМ — МОЛОТОВ · E — УБРАТЬ'
        : flareDashing
          ? 'РЫВОК…'
        : tesakBoosting
          ? `АДРЕНАЛИН · ${tesakEBoostTime.toFixed(1)} с`
        : luxFlashWaiting
          ? 'ЛКМ — РЫВОК ДО 8 М!'
        : bibiHealing
          ? `ХИЛ · ${bibiEHealTime.toFixed(1)} с`
        : eActiveTimer > 0
          ? `АКТИВНО · ${eActiveTimer.toFixed(1)} с`
          : eCharge.ready ? 'ГОТОВО · E' : `${ec.points} / ${eCharge.cost}`;
      abilityEls.abilityEState.style.display = 'block';
      abilityEls.abilityEFill.style.width = (eCharge.fraction * 100).toFixed(1) + '%';
      abilityEls.abilityEFill.parentElement.setAttribute('aria-valuenow', (eCharge.fraction * 100).toFixed(1));
    }
  }
  if (abilityEls.ultimate) {
    const u = h.ultimate;
    abilityEls.ultimate.style.display = u ? 'flex' : 'none';
    abilityEls.ultimate.classList.toggle('has-e', hasE);
    if (u) {
      abilityEls.ultimate.style.setProperty('--ability-color', colorHex);
      const canRecastStation = hero === 'pulse';
      const bowOn = hero === 'echo' && heroUltimates?.echoBow?.active;
      const ultItemHeld = ultHeldItem === 'tesakLeap' || ultHeldItem === 'alchPotion' || ultHeldItem === 'engMine' || ultHeldItem === 'fadeHaunt' || brockUltPrep || brockUltAim || brockBarraging;
      const iceSkiingX = hero === 'icemage' && iceSkiTime > 0;
      abilityEls.ultimate.classList.toggle('active', ultimate.active > 0 || ultItemHeld || !!bowOn || neonLaserOn || iceSkiingX || !!voltRet);
      abilityEls.ultimate.classList.toggle('ready', ultCharge.ready && (ultimate.active <= 0 || canRecastStation) && !ultItemHeld && !bowOn && !neonLaserOn && !iceSkiingX && !voltRet);
      abilityEls.ultName.textContent = u.name;
      abilityEls.ultState.textContent = iceSkiingX
        ? `ЛЫЖИ · ${iceSkiTime.toFixed(1)} с`
        : brockBarraging
          ? `ЗАЛП · ${Math.max(0, ultimate.active).toFixed(1)} с`
        : brockUltAim
          ? 'ОТПУСТИТЬ ЛКМ — ЗАЛП R=7 КЛ!'
        : brockUltPrep
          ? 'ЗАЖАТЬ ЛКМ — ПРИЦЕЛ R=7 КЛ · X — УБРАТЬ'
        : ultHeldItem === 'fadeHaunt'
          ? 'ЛКМ — БРОСОК · X — УБРАТЬ'
        : ultHeldItem === 'tesakLeap'
          ? 'ЗАЖАТЬ ЛКМ — ПРЫЖОК · X — УБРАТЬ'
        : ultHeldItem === 'alchPotion'
          ? 'ЗАЖАТЬ ЛКМ — БРОСОК ДО 10 М · X — УБРАТЬ'
        : ultHeldItem === 'engMine'
          ? 'ЗАЖАТЬ ЛКМ — МИНА ДО 10 М · X — УБРАТЬ'
        : neonLaserOn
          ? `ЛАЗЕР · ${heroEAbilities2.getNeonLaserRemaining().toFixed(1)} с`
        : voltRet
          ? (voltRet.returning ? `ВОЗВРАТ В КОЛЬЦО · ${voltRet.remaining.toFixed(1)} с` : `ВТОРАЯ ЖИЗНЬ · ${voltRet.timeLeft.toFixed(1)} с`)
        : bowOn
          ? `ЛУК ${heroUltimates.echoBow.shotsLeft}/3 · ${heroUltimates.echoBow.time.toFixed(1)} с`
          : hero === 'tesak' && ultimate.active > 0
            ? `ВАМПИРИЗМ 35% · ${ultimate.active.toFixed(1)} с`
          : ultCharge.ready && canRecastStation && ultimate.active > 0
            ? `ГОТОВО · X (${ultimate.active.toFixed(1)} с)`
            : ultimate.active > 0
              ? `АКТИВНО · ${ultimate.active.toFixed(1)} с`
              : ultCharge.ready ? 'ГОТОВО · НАЖМИТЕ X' : `${uc.points} / ${ultCharge.cost}`;
      abilityEls.ultState.style.display = 'block';
      abilityEls.ultFill.style.width = (ultCharge.fraction * 100).toFixed(1) + '%';
      abilityEls.ultFill.parentElement.setAttribute('aria-valuenow', (ultCharge.fraction * 100).toFixed(1));
    }
  }
  const recall=document.querySelector('#voltRecallTimer');recall.style.display=hero==='volt'&&beacon.position?'block':'none';
  if(hero==='volt'&&beacon.position){document.querySelector('#voltRecallTime').textContent=beacon.life.toFixed(1)+' с';document.querySelector('#voltRecallFill').style.width=(100*beacon.life/22).toFixed(1)+'%';}
}
function abilityVisual(type, pos, isUlt = false) {
  const color = HEROES[type]?.color ?? 0xffffff;
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 64), material);
  ring.rotation.x = Math.PI / 2;
  ring.position.copy(pos);
  ring.position.y += 0.16;
  ring.raycast = () => {};
  scene.add(ring);
  abilityWaves.push({ ring, life: 0.7, type: type === 'nova' && !isUlt ? 'novaSmoke' : type });
  fx.flash(pos.clone().add(new THREE.Vector3(0, 0.8, 0)), color, 1.4, 0.25);
  // Thematic per-hero Q & X sound effects (skip heroes whose dedicated modules already play the cast sound).
  let sfx = null;
  if (isUlt) {
    if (type === 'nova') sfx = 'novaPulse';
    else if (type === 'barley') sfx = 'barleyOvercharge';
    else if (type === 'bastion') sfx = 'berserkStart';
  } else {
    if (type === 'bastion' || type === 'necromancer') sfx = 'shieldUp';
    else if (type === 'pulse') sfx = 'pulseHealWave';
    else if (type === 'jet') sfx = 'jetIgnite';
    else if (type === 'neon') sfx = 'neonSlide';
    else if (type === 'volt') sfx = 'voltWarp';
  }
  if (sfx) sound(sfx, pos, 0.9);
}
function waveVisible(from, to) {
  const direction = to.clone().sub(from), length = direction.length();
  if (length < 0.1) return true;
  const r = new THREE.Raycaster(from, direction.normalize(), 0.05, Math.max(0.05, length - 0.2));
  return r.intersectObjects(solids, true).length === 0;
}
function beginBotHeal(){
 botHealWaves.push({time:7,targets:new Map(bots.filter(b=>b.alive).map(b=>[b,b.healEpoch||0]))});
}
function tickPulseHealing(dt){
 healFx.update(dt,pulseHealTime>0&&hp>0&&deadT<=0&&canHealPlayer());
 if(pulseHealTime>0){const part=Math.min(dt,pulseHealTime);pulseHealTime=Math.max(0,pulseHealTime-part);applyPlayerHeal((50*part)/7);}
 if(isGuest())return;
 for(let i=botHealWaves.length-1;i>=0;i--){const w=botHealWaves[i],part=Math.min(dt,w.time);w.time=Math.max(0,w.time-part);for(const[b,epoch]of w.targets){if(!b.alive||(b.healEpoch||0)!==epoch){w.targets.delete(b);continue;}b.health=Math.min(150,b.health+50*part/7);b.fg.scale.x=b.health/150;b.fg.position.x=-(1-b.health/150)*.48;}if(w.time<=0)botHealWaves.splice(i,1);}
}
function clearBeacon(startCooldown = false) {
  if (beacon.model) {
    scene.remove(beacon.model);
    beacon.model.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  }
  beacon.model = null; beacon.position = null; beacon.life = 0;
  if (hero === 'volt') ability.active = 0;
}
function safeReturnPoint(p) {
  return !inRiver(p.x, p.z) || p.y > 0.5 || p.y < -1.5;
}
function placeBeacon() {
  // Allow placing Volt's Return Beacon while standing, jumping, OR mid-air in flight!
  const pos = new THREE.Vector3(camera.position.x, jy, camera.position.z);
  if (!safeReturnPoint(pos)) {
    notify('МАЯЧОК НЕЛЬЗЯ ПОСТАВИТЬ В РЕКЕ'); return false;
  }
  beacon.position = pos;
  beacon.yaw = camera.rotation.y; beacon.life = 22;
  const group = new THREE.Group(); group.position.copy(beacon.position);
  const m = new THREE.MeshBasicMaterial({ color: 0xffd84a });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 32), m); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({color:0xfff3a8})); core.position.y = 0.42;
  group.add(ring, core); group.traverse(o=>{o.raycast=()=>{};}); scene.add(group); beacon.model = group;
  ability.active = 22; ability.cooldown = 0;
  notify('МАЯЧОК ПОСТАВЛЕН · Q — ВЕРНУТЬСЯ · 22 СЕКУНДЫ');
  sound('voltBeacon', null, 0.85); updateAbilityHud(); return true;
}
function recallBeacon() {
  const pos = beacon.position?.clone();
  if (!pos) return false;
  const blocked = colliders.concat(tunnelWalls).some(c =>
    (c.y1 === undefined || pos.y < c.y1 - 0.05) && (c.y0 === undefined || pos.y + 1.7 > c.y0) &&
    Math.abs(pos.x-c.x)<c.hw+PR-0.02 && Math.abs(pos.z-c.z)<c.hd+PR-0.02);
  if (blocked || !safeReturnPoint(pos)) { notify('ТОЧКА ВОЗВРАТА ЗАБЛОКИРОВАНА'); return false; }
  transit.from.set(camera.position.x,jy,camera.position.z);transit.to.copy(pos);
  transit.duration=transitDuration(transit.from.distanceTo(pos));transit.elapsed=0;transit.active=true;
  transit.orb=createVoltOrb();transit.orb.position.copy(transit.from).add(new THREE.Vector3(0,.9,0));scene.add(transit.orb);
  clearBeacon(false);setScope(false);mouseHeld=false;vy=0;jet.active=jet.glide=false;
  gun.visible=false;document.querySelector('#voltTransit').style.display='grid';
  if(mp)mpSend({t:'teleport',f:transit.from.toArray(),p:pos.toArray(),d:transit.duration});
  sound('voltWarp',null,.88);updateAbilityHud();return true;
}
function cancelTransit(){
 transit.active=false;transit.elapsed=0;
 if(transit.orb){scene.remove(transit.orb);disposeVoltOrb(transit.orb);transit.orb=null;}
 document.querySelector('#voltTransit').style.display='none';
}
function tickTransit(dt){
 if(!transit.active)return;
 transit.elapsed=Math.min(transit.duration,transit.elapsed+dt);const u=transit.elapsed/transit.duration,k=u*u*(3-2*u);
 const pos=new THREE.Vector3().lerpVectors(transit.from,transit.to,k);jy=pos.y;vy=0;crouchHeight=1.7;camera.position.set(pos.x,jy+1.7,pos.z);
 transit.orb.position.set(pos.x,jy+.9,pos.z);transit.orb.rotation.y+=dt*12;
 if(u>=1){const target=transit.to.clone();const flY=Math.max(groundAt(target.x,target.z,jy),topAt(target.x,target.z,jy));onGround=jy<=flY+0.05;footTimer=0;cancelTransit();setScope(false);abilityVisual('volt',target);notify('ВОЗВРАТ К МАЯЧКУ');}
}

function beginSlide() {
  if (!onGround) { notify('ПОДКАТ ДОСТУПЕН ТОЛЬКО НА ЗЕМЛЕ'); return false; }
  slide.direction.set(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
  const dx = (keys.KeyD?1:0)-(keys.KeyA?1:0), dz=(keys.KeyW?1:0)-(keys.KeyS?1:0);
  if (dx || dz) {
    const f=slide.direction.clone(), r=new THREE.Vector3(Math.cos(camera.rotation.y),0,-Math.sin(camera.rotation.y));
    slide.direction.copy(f).multiplyScalar(dz).addScaledVector(r,dx).normalize();
  }
  slide.time = slide.duration; ability.active = slide.duration; ability.cooldown = 0;
  abilityVisual('neon', new THREE.Vector3(camera.position.x, jy, camera.position.z));
  notify('NEON · ПОДКАТ'); return true;
}
function activateAbility() {
  if (!locked || !started || paused || ended || hp <= 0 || deadT > 0 || transit.active || !Q_HEROES.includes(hero)) return false;
  if (gameMode === 'giftsteal' && giftMode.localHasGift()) return false;
  if (skyeAgent?.isWolfActive?.()) return false;
  // Skye Q second press: detonate the flying hawk as a Reyn flashbang!
  if (hero === 'skye' && skyeAgent.hasActiveHawk()) {
    skyeAgent.detonateHawk();
    ability.active = 0;
    notify('СКАЙ · ФЛЕШКА ПТИЦЫ!');
    updateAbilityHud();
    return true;
  }
  // A return is the second half of the already-paid beacon activation.
  if (hero === 'volt' && beacon.position) return recallBeacon();
  // Nova Q: equip hollow purple smoke orb in right hand; LMB throws in crosshair direction!
  if (hero === 'nova') {
    if (ultHeldItem === 'novaSmoke') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    ultHeldItem = 'novaSmoke';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('НОВА · СФЕРА ДЫМА В РУКЕ (ЛКМ — БРОСОК)');
    return true;
  }
  // Reyn Q (6 pts): equip frag grenade in hand; LMB throws!
  if (hero === 'soldier') {
    if (ultHeldItem === 'reynFrag') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    ultHeldItem = 'reynFrag';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('РЕЙН · ОСКОЛОЧНАЯ ГРАНАТА В РУКЕ (ЛКМ — БРОСОК)');
    return true;
  }
  // Echo Q (6 pts): equip Bow with electric Shock Arrow (7 m sphere, 120 dmg); LMB fires!
  if (hero === 'echo') {
    if (ultHeldItem === 'echoShock') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    ultHeldItem = 'echoShock';
    setScope(false);
    sound('echoBowDraw', null, 0.576); // 20% quieter Shock Arrow draw
    updateWeapon();
    updateAbilityHud();
    notify('ЭХО · ШОКОВАЯ СТРЕЛА НА ЛУКЕ (ЛКМ — ВЫСТРЕЛ, R=7 М · 120 УР.)');
    return true;
  }
  // DinoDed Q: equip giant red TNT barrel in hands; hold LMB to project 10 m blast arc, release to throw!
  if (hero === 'dinoded') {
    if (ultHeldItem === 'dinoBarrel') {
      ultHeldItem = null;
      dinodedAgent.cancelAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    dinodedAgent.cancelAim();
    ultHeldItem = 'dinoBarrel';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ДИНОДЕД · БОЧКА TNT В РУКАХ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ, ОТПУСТИТЬ — БРОСОК)');
    return true;
  }
  // Bastion's Kinetic Shield and Kufer's smoke cylinder can recast whenever charged!
  if (ability.active > 0 && hero !== 'bastion' && hero !== 'kufer') return false;
  if (!charge.ready) { return false; }
  if (hero === 'volt') {
    if (!placeBeacon()) return false;
    charge.consume(); updateAbilityHud(); return true;
  }
  if (hero === 'neon') {
    if (!beginSlide()) return false;
    charge.consume(); updateAbilityHud(); return true;
  }
  // Pulse Q (5 pts): active sphere absorption (+20 max HP & +30 HP / 3 s); spheres ONLY drop while Q is charged!
  if (hero === 'pulse') {
    if (heroUltimates.hasBastionOrb() <= 0) {
      notify('НЕТ ЗЕЛЁНОЙ СФЕРЫ ДЛЯ ПОГЛОЩЕНИЯ');
      return false;
    }
    pulseBonusMaxHp += 20;
    updateHp();
    const res = heroUltimates.startBastionHealTether(camera.position);
    if (res === true) {
      charge.consume();
      ability.active = 3.0;
      bastionHealTime = 3.0;
      if (canHealPlayer()) healFx.burst(1.0);
      sound('berserkDevour', null, 0.95);
      notify(`ПУЛЬС · ПОГЛОЩЕНИЕ СФЕРЫ (+20 МАКС. HP (${playerMaxHp()}) И +30 HP / 3 С)`);
      updateAbilityHud();
      return true;
    }
    pulseBonusMaxHp = Math.max(0, pulseBonusMaxHp - 20);
    updateHp();
    notify(res === 'full' ? 'ЗДОРОВЬЕ УЖЕ МАКСИМУМ' : 'НЕТ ПРЯМОЙ ВИДИМОСТИ СФЕРЫ');
    return false;
  }
  if (hero === 'panda') {
    if (!charge.ready) return false;
    if (!pandaAgent.castQBuff()) return false;
    charge.consume();
    ability.active = HEROES.panda.duration;
    updateAbilityHud();
    return true;
  }
  if (hero === 'fortune') {
    if (!charge.ready || fortuneAgent.isBushSightActive()) return false;
    charge.consume();
    ability.active = HEROES.fortune.duration;
    fortuneAgent.castBushSight();
    updateAbilityHud();
    return true;
  }
  if (hero === 'brock') {
    if (brockAgent.isMegaArmed()) {
      brockAgent.cancelMega();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    brockAgent.cancelUlt();
    ultHeldItem = null;
    selected = 25;
    clearWeaponReload(25);
    setScope(false);
    brockAgent.armMegaRocket();
    updateWeapon();
    updateAbilityHud();
    return true;
  }
  if (hero === 'fade') {
    if (ultHeldItem === 'fadeProwler') {
      ultHeldItem = null;
      fadeProwlerSteering = false;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!charge.ready) return false;
    ultHeldItem = 'fadeProwler';
    fadeProwlerSteering = false;
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ФЕЙДА · ХИЩНИК В РУКЕ (ЗАЖАТЬ ЛКМ — ЗАПУСК И РУЛЬ; ОТПУСТИТЬ — БУЛЬДОГ)');
    return true;
  }
  const h = HEROES[hero];
  charge.consume();
  ability.cooldown = 0;
  if (hero === 'bastion') {
    bastionShields.push({ hp: 50, time: h.duration });
    syncBastionShields();
  } else if (hero === 'milli') {
    // Milli Q starts recharging immediately (0/6) upon casting!
    ability.active = 0;
  } else {
    ability.active = h.duration;
  }
  if (hero === 'jet') {
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    jet.fuel = JET_TIME; jet.active = true; jet.glide = false; jet.time = 0;
    jet.active=false;jet.glide=!onGround;vy=Math.min(vy,0);
  }
  if(hero==='engineer'){turrets.throwDevice();sound('turretThrow',camera.position,0.85);}
  if(hero==='milli')soloAgents.smoke();
  if(hero==='6luX4')soloAgents.castGravityOrb();
  if(hero==='bibi')brawlAgents.castBubble();
  if(hero==='barley'){if(!brawlAgents.castMolotov()){ability.active=0;charge.add(charge.cost);notify('НЕТ ВРАГА В ПОЛЕ ЗРЕНИЯ');updateAbilityHud();return false;}}
  if(hero==='kufer')kuferAgent.castSmoke();
  if(hero==='skye')skyeAgent.launchHawk();
  if(hero==='icemage'){icemageAgent.castBarrage();notify('АЙСМАГ · ЗАРЯДКА 6 СНЕЖКОВ (1.0 С)…');}
  if(hero==='tesak'){if(!tesakAgent.castHook()){ability.active=0;charge.add(charge.cost);updateAbilityHud();return false;}if(tesakAgent.isSelfGrappling())dropDestraBallFor(localUid(),camera.position.x,camera.position.z);}
  if(hero==='alchemist'){alchemistAgent.castSmokeWall();}
  if(hero==='mortis'){mortisAgent.primeQ();ability.active=0;}
  if(hero==='barrel'){if(!barrelAgent.castRoll()){ability.active=0;charge.add(charge.cost);updateAbilityHud();return false;}}
  if(hero==='ricochet'){ricochetQWaves=4;ricochetQTimer=0;ricochetQYaw=camera.rotation.y;}
  if(hero==='necromancer'){
    necroHealTime = 8;
    const posNow = new THREE.Vector3(camera.position.x, jy, camera.position.z);
    for (const b of bots) {
      if (b.alive && b.team === myTeam() && b.g.position.distanceTo(posNow) <= 6) {
        b.necroShield = (b.necroShield || 0) + 50;
        fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'heal', 12, 3);
      }
    }
    necroAgent.grantMinionShields(posNow, 6, 50, myTeam());
    healFx.burst(1.0);
  }
  if(mp&&hero==='milli')mpSend({t:'agentCast',h:hero,p:camera.position.toArray()});
  const pos = new THREE.Vector3(camera.position.x, jy, camera.position.z);
  if(!['echo','soldier','engineer'].includes(hero))abilityVisual(hero,pos,false);
  if (mp&&!['echo','soldier','engineer'].includes(hero)) mpSend({ t: 'ability', h: hero, p: pos.toArray() });
  notify(h.name + ' · ' + h.ability.toUpperCase());
  updateAbilityHud();
  return true;
}
function activateEAbility() {
  if (!locked || !started || paused || ended || hp <= 0 || deadT > 0 || transit.active || !E_HEROES.includes(hero)) return false;
  if (gameMode === 'giftsteal' && giftMode.localHasGift()) return false;
  if (skyeAgent?.isWolfActive?.() || heroEAbilities.isVoltReturning()) return false;
  // Pulse E (6 pts): toggle parabolic medical pill in hand!
  if (hero === 'pulse') {
    if (ultHeldItem === 'pulsePill') {
      ultHeldItem = null;
      heroEAbilities.cancelPillAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    // Alchemist E (7 pts): toggle DinoDed-style parabolic burst/heal potion (9 m throw, R=8 m, 200 dmg / +150 heal)!
  if (hero === 'alchemist') {
    if (ultHeldItem === 'alchEPotion') {
      ultHeldItem = null;
      alchemistAgent.cancelEAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!eCharge.ready) return false;
    if (ultHeldItem === 'alchPotion') alchemistAgent.cancelUltAim();
    ultHeldItem = 'alchEPotion';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('АЛХИМИК · ВЗРЫВНОЕ ЗЕЛЬЕ В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 9 М, R=8 М)');
    return true;
  }
  if (!eCharge.ready) return false;
    ultHeldItem = 'pulsePill';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ПУЛЬС · ПИЛЮЛЯ В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 16 М, ОТПУСТИТЬ — БРОСОК)');
    return true;
  }
  // Volt E (7 pts): toggle fiery Molotov fireball in hand!
  if (hero === 'volt') {
    if (ultHeldItem === 'voltFireball') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    // Alchemist E (7 pts): toggle DinoDed-style parabolic burst/heal potion (9 m throw, R=8 m, 200 dmg / +150 heal)!
  if (hero === 'alchemist') {
    if (ultHeldItem === 'alchEPotion') {
      ultHeldItem = null;
      alchemistAgent.cancelEAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!eCharge.ready) return false;
    if (ultHeldItem === 'alchPotion') alchemistAgent.cancelUltAim();
    ultHeldItem = 'alchEPotion';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('АЛХИМИК · ВЗРЫВНОЕ ЗЕЛЬЕ В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 9 М, R=8 М)');
    return true;
  }
  if (!eCharge.ready) return false;
    ultHeldItem = 'voltFireball';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ВОЛЬТ · ОГНЕННЫЙ МОЛОТОВ В РУКЕ (ЛКМ — БРОСОК)');
    return true;
  }
  // Alchemist E (7 pts): toggle DinoDed-style parabolic burst/heal potion (9 m throw, R=8 m, 200 dmg / +150 heal)!
  if (hero === 'alchemist') {
    if (ultHeldItem === 'alchEPotion') {
      ultHeldItem = null;
      alchemistAgent.cancelEAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!eCharge.ready) return false;
    if (ultHeldItem === 'alchPotion') alchemistAgent.cancelUltAim();
    ultHeldItem = 'alchEPotion';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('АЛХИМИК · ВЗРЫВНОЕ ЗЕЛЬЕ В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 9 М, R=8 М)');
    return true;
  }
  // Mortis E (7 pts): 360° Shovel Spin around Mortis (R = 6 m, 120 dmg to all enemies)!
  if (hero === 'mortis') {
    if (!eCharge.ready || eActiveTimer > 0) return false;
    if (!mortisAgent.castShovelSpin()) return false;
    eCharge.consume();
    eActiveTimer = HEROES[hero].eAbility?.duration || 0.44;
    updateAbilityHud();
    return true;
  }
  if (hero === 'barrel') {
    if (!eCharge.ready || eActiveTimer > 0) return false;
    if (!barrelAgent.castShield()) return false;
    eCharge.consume();
    eActiveTimer = HEROES[hero].eAbility?.duration || 3.0;
    updateAbilityHud();
    return true;
  }
  if (hero === 'ricochet') {
    if (!eCharge.ready || eActiveTimer > 0) return false;
    eCharge.consume();
    ricochetETime = 6.0;
    eActiveTimer = 6.0;
    speedFx.burst(6.0);
    sound('boost', null, 0.95);
    sound('bolt', null, 0.72);
    fx.flash(camera.position.clone(), 0x7c3aed, 2.8, 0.35);
    fx.sparks(camera.position.clone().add(new THREE.Vector3(0, -0.4, 0)), null, 'heal', 18, 4.8);
    if (mp) mpSend({ t: 'ability', h: 'ricochetE', p: camera.position.toArray() });
    notify('РИКОШЕТ · ТУРБО-РЕЖИМ 6 С (+60% БЕГ, +70% СНАРЯДЫ, +25% ТЕМП)');
    updateAbilityHud();
    return true;
  }
  if (hero === 'fortune') {
    if (ultHeldItem === 'fortuneVortex') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!eCharge.ready || eActiveTimer > 0) return false;
    ultHeldItem = 'fortuneVortex';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ГАДАЛКА · ВОРОНКА В РУКЕ (ЛКМ — БРОСОК, R=9 М, 90 УР. + СТАН 1.5 С)');
    return true;
  }
  if (hero === 'fade') {
    if (ultHeldItem === 'fadeSeize') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!eCharge.ready || eActiveTimer > 0) return false;
    ultHeldItem = 'fadeSeize';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ФЕЙДА · ЗАХВАТ В РУКЕ (ЛКМ — БРОСОК, КРУГ 7 М, −100 УР. + ГЛУХОТА 4.5 С)');
    return true;
  }
  if (hero === 'brock') {
    if (!eCharge.ready || eActiveTimer > 0) return false;
    const fwd = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
    const right = new THREE.Vector3(Math.cos(camera.rotation.y), 0, -Math.sin(camera.rotation.y));
    const moveDir = new THREE.Vector3();
    if (keys.KeyW) moveDir.add(fwd);
    if (keys.KeyS) moveDir.sub(fwd);
    if (keys.KeyD) moveDir.add(right);
    if (keys.KeyA) moveDir.sub(right);
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    eCharge.consume();
    eActiveTimer = HEROES.brock.eAbility?.duration || 0.45;
    brockAgent.castRocketJump();
    notify('БРОК · ЗАРЯД ПОД НОГАМИ (0.4 С — СТОЙ: ВВЕРХ, БЕГИ: ВПЕРЁД)!');
    updateAbilityHud();
    return true;
  }
  if (!eCharge.ready || eActiveTimer > 0) return false;
  const setEDur = () => { eActiveTimer = HEROES[hero].eAbility?.duration || 0; };
  if (hero === 'dinoded') {
    if (!dinodedChicken.castChicken()) return false;
    eCharge.consume();
    setEDur();
    updateAbilityHud();
    return true;
  }
  if (hero === 'jet') {
    const fwd = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
    const right = new THREE.Vector3(Math.cos(camera.rotation.y), 0, -Math.sin(camera.rotation.y));
    const moveDir = new THREE.Vector3();
    if (keys.KeyW) moveDir.add(fwd);
    if (keys.KeyS) moveDir.sub(fwd);
    if (keys.KeyD) moveDir.add(right);
    if (keys.KeyA) moveDir.sub(right);
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    if (!heroEAbilities.startFlareDash(moveDir.lengthSq() > 0 ? moveDir : fwd)) return false;
    eCharge.consume();
    setEDur();
    updateAbilityHud();
    return true;
  }
  if (hero === 'soldier') {
    eCharge.consume();
    setEDur();
    flashbang.throwGrenade();
    notify('РЕЙН · СВЕТОВАЯ ГРАНАТА!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'bastion') {
    if (!heroEAbilities.castBastionBarrier()) return false;
    eCharge.consume();
    setEDur();
    updateAbilityHud();
    return true;
  }
  if (hero === 'nova') {
    eCharge.consume();
    setEDur();
    camera.updateMatrixWorld(true);
    const posNow = new THREE.Vector3(camera.position.x, jy, camera.position.z);
    for (const b of bots) if (b.alive && b.team !== myTeam()) {
      const target = botEye(b);
      if (target.distanceTo(camera.position) > 20 || !waveVisible(camera.position, target)) continue;
      const dir = target.clone().sub(camera.position).normalize();
      b.slowTime = 4;
      b.stunColor = 0xb86bff;
      if (isGuest()) mpSend({ t: 'hb', i: b.index, n: 80, head: false, slow: 4, d: dir.toArray(), from: camera.position.toArray() });
      else if (hurtBot(b, 80, dir, camera.position)) creditKill(false);
    }
    if (mp) {
      for (const r of enemyRemotes()) {
        if (r.eye.distanceTo(camera.position) <= 20 && waveVisible(camera.position, r.eye))
          mpSend({ t: 'dmg', to: r.id, n: 80, by: 'player', slow: 4 });
      }
    }
    abilityVisual('nova', posNow, true);
    if (mp) mpSend({ t: 'ability', h: 'nova', p: posNow.toArray(), u: true });
    notify('НОВА · ГРАВИ-ИМПУЛЬС (20 М)!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'neon') {
    eCharge.consume();
    setEDur();
    heroUltimates.castNeonUlt();
    notify('NEON · ИМПУЛЬС-РИКОШЕТ!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'echo') {
    eCharge.consume();
    setEDur();
    expansion.throwScanner();
    notify('ЭХО · ИМПУЛЬСНЫЙ РЕВИЛ!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'engineer') {
    eCharge.consume();
    setEDur();
    engineerStations.throwStation('damage');
    notify('ИНЖЕНЕР · ЭМИ-СТАНЦИЯ!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'milli') {
    eCharge.consume();
    setEDur();
    soloAgents.castSmokeWall();
    notify('milli · ДЫМОВАЯ СТЕНА!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'skye') {
    if (!skyeAgent.launchJellyfish()) return false;
    eCharge.consume();
    setEDur();
    updateAbilityHud();
    return true;
  }
  if (hero === 'bibi') {
    eCharge.consume();
    bibiEHealTime = 4.0;
    setEDur();
    healFx.burst(1.1);
    sound('heal', null, 0.78);
    notify('БИБИ · ВИТАМИННЫЙ БУСТЕР (+150 HP / 4 С)!');
    updateAbilityHud();
    return true;
  }
  if (hero === '6luX4') {
    eCharge.consume();
    setEDur();
    soloAgents.castLuxFlash();
    notify('6luX4 · РОЗОВАЯ ФЛЕШКА (2 С · ЛКМ — РЫВОК ДО 8 М)');
    updateAbilityHud();
    return true;
  }
  if (hero === 'barley') {
    if (!brawlAgents.castBarleySlowBottle()) {
      notify('НЕТ ВРАГОВ В РАДИУСЕ 8 КЛЕТОК');
      return false;
    }
    eCharge.consume();
    setEDur();
    notify('БАРЛЕЙ · ЛИПКАЯ ЛУЖА (R=6 М · 7 С · СКОРОСТЬ ×0.5)!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'kufer') {
    eCharge.consume();
    setEDur();
    kuferAgent.castTripwire();
    notify('КУФЕР · СКРЫТАЯ РАСТЯЖКА (ВИДНА ВРАГАМ <3 М)!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'necromancer') {
    eCharge.consume();
    setEDur();
    necroAgent.castSummon();
    abilityVisual('necromancer', new THREE.Vector3(camera.position.x, jy, camera.position.z), true);
    notify('НЕКРОМАНТ · ПРИЗЫВ НЕЖИТИ!');
    updateAbilityHud();
    return true;
  }
  if (hero === 'icemage') {
    if (icemageAgent.getChargeState()) return false;
    eCharge.consume();
    setEDur();
    icemageAgent.castGiantSnowball();
    notify('АЙСМАГ · ЗАРЯДКА ГИГАНТСКОГО СНЕЖКА (1.5 С)…');
    updateAbilityHud();
    return true;
  }
  if (hero === 'panda') {
    if (!pandaAgent.castPortalPits()) return false;
    eCharge.consume();
    setEDur();
    updateAbilityHud();
    return true;
  }
  if (hero === 'tesak') {
    eCharge.consume();
    tesakEBoostTime = 6.0;
    setEDur();
    healFx.burst(1.2);
    sound('heal', null, 0.85);
    fx.flash(camera.position.clone(), 0x5be823, 1.8, 0.3);
    notify('ТЕСАК · АДРЕНАЛИН (+240 HP ЗА 6 С · СКОРОСТЬ ×1.4)!');
    updateAbilityHud();
    return true;
  }
  return false;
}
function activateUltimate() {
  if (!locked || !started || paused || ended || hp <= 0 || deadT > 0 || transit.active || !ULT_HEROES.includes(hero)) return false;
  if (heroEAbilities.isVoltReturning()) return false;
  // Destraball: pressing X while dribbling unleashes a 3.5x-force ground Super Kick!
  if (gameMode === 'destraball' && destraballMode.localHasBall()) {
    if (!ultCharge.ready) {
      notify('УЛЬТА НЕ ЗАРЯЖЕНА ДЛЯ СУПЕРУДАРА (×3.5)');
      return false;
    }
    ultCharge.consume();
    destraballMode.kickBall(localUid(), -Math.sin(camera.rotation.y), -Math.cos(camera.rotation.y), true);
    updateAbilityHud();
    return true;
  }
  // Gift Steal: pressing X while carrying a gift arms 18 m Ult Throw (hold LMB to aim, release to throw)!
  if (gameMode === 'giftsteal' && giftMode.localHasGift()) {
    if (!ultCharge.ready) {
      notify('УЛЬТА НЕ ЗАРЯЖЕНА ДЛЯ ДАЛЬНЕГО БРОСКА ПОДАРКА (18 М)');
      return false;
    }
    const armed = giftMode.armUltThrow();
    notify(armed ? '🎁 СУПЕРБРОСОК (18 М) ГОТОВ · ЗАЖМИТЕ ЛКМ И ПРИЦЕЛЬТЕСЬ!' : '🎁 ОБЫЧНЫЙ БРОСОК (4.5 М)');
    updateAbilityHud();
    return true;
  }
  // Skye X second press while piloting the wolf: return cleanly to Skye's body!
  if (hero === 'skye' && skyeAgent.isWolfActive()) {
    skyeAgent.endWolf('cancel');
    ultimate.active = 0;
    notify('СКАЙ · ВОЗВРАТ ИЗ ТРАНСА');
    updateAbilityHud();
    return true;
  }
  // Toggle-equip hand ultimates (Tesak Mighty Leap / Alchemist Potion / Engineer Stealth Mine): X arms, LMB aims & throws!
  if (hero === 'tesak' || hero === 'alchemist' || hero === 'engineer') {
    const item = hero === 'tesak' ? 'tesakLeap' : hero === 'alchemist' ? 'alchPotion' : 'engMine';
    if (ultHeldItem === item) {
      ultHeldItem = null;
      if (hero === 'tesak') tesakAgent.cancelUltAim();
      if (hero === 'alchemist') alchemistAgent.cancelUltAim();
      if (hero === 'engineer') heroEAbilities2.cancelMineAim();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!ultCharge.ready) return false;
    if (hero === 'tesak' && tesakAgent.isUltLeaping()) return false;
    ultHeldItem = item;
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify(
      hero === 'tesak'
        ? 'ТЕСАК · ПРИЦЕЛ ПРЫЖКА (ЗАЖАТЬ ЛКМ — ТРАЕКТОРИЯ R=8 М, ОТПУСТИТЬ — ПРЫЖОК)'
        : hero === 'alchemist'
          ? 'АЛХИМИК · ЗЕЛЬЕ В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 10 М, ОТПУСТИТЬ — БРОСОК)'
          : 'ИНЖЕНЕР · СКРЫТАЯ МИНА В РУКЕ (ЗАЖАТЬ ЛКМ — ПРИЦЕЛ ДО 10 М, ОТПУСТИТЬ — БРОСОК)',
    );
    return true;
  }
  if (hero === 'fade') {
    if (ultHeldItem === 'fadeHaunt') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!ultCharge.ready) return false;
    ultHeldItem = 'fadeHaunt';
    setScope(false);
    updateWeapon();
    updateAbilityHud();
    notify('ФЕЙДА · ПРИЗРАК В РУКЕ (ЛКМ — БРОСОК, РЕВИЛ 25 М, 1 HP В ГОЛОВУ)');
    return true;
  }
  if (hero === 'brock') {
    if (brockAgent.isUltPrepared() || brockAgent.isUltAiming()) {
      brockAgent.cancelUlt();
      updateWeapon();
      updateAbilityHud();
      return false;
    }
    if (!ultCharge.ready || ultimate.active > 0) return false;
    ultHeldItem = null;
    selected = 25;
    setScope(false);
    brockAgent.prepareUlt();
    updateWeapon();
    updateAbilityHud();
    return true;
  }
  const canRecastStation = hero === 'pulse';
  if ((ultimate.active > 0 && !canRecastStation) || !ultCharge.ready) return false;
  const h = HEROES[hero], u = h.ultimate;
  ultCharge.consume();
  ultimate.active = u.duration;
  const pos = new THREE.Vector3(camera.position.x, jy, camera.position.z);
  if (hero === 'fortune') {
    fortuneAgent.castCardStorm();
  } else if (hero === 'soldier') {
    heroEAbilities.castReynBlueSmoke();
  } else if (hero === 'volt') {
    heroEAbilities.castVoltSecondLife();
  } else if (hero === 'pulse') {
    engineerStations.throwStation('heal');
  } else if (hero === 'neon') {
    heroEAbilities2.startNeonLaser();
    setScope(false);
    updateWeapon();
  } else if (hero === 'nova') {
    heroEAbilities2.castNovaSector();
  } else if (hero === 'echo') {
    if (ultHeldItem === 'echoShock') ultHeldItem = null;
    heroUltimates.startEchoBow();
    setScope(false);
    updateWeapon();
  } else if (hero === 'necromancer') {
    necroAgent.castUltZone();
    notify('НЕКРОМАНТ · ПРОКЛЯТОЕ КЛАДБИЩЕ (R=10 М · 8 СКЕЛЕТОВ ЗА 8 С)!');
  } else if (hero === 'ricochet') {
    selected = 22;
    clearWeaponReload(22);
    ricochetUltShots = 20;
    ricochetUltTimer = 0;
    setScope(false);
    updateWeapon();
    sound('boost', null, 0.9);
    notify('РИКОШЕТ · МЕГА-ОЧЕРЕДЬ (20 СВЕТЯЩИХСЯ ШАРИКОВ · СВАП ОРУЖИЯ — ОТМЕНА)!');
  } else if (hero === 'barley') {
    fx.flash(camera.position.clone(), 0xff6a1a, 1.5, 0.3);
  } else if (hero === 'bastion') {
    fx.flash(camera.position.clone(), 0xe9a53b, 1.6, 0.35);
  } else if (hero === 'jet') {
    if (!heroUltimates.castJetUlt()) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      notify('НЕТ ВИЗУАЛЬНОГО КОНТАКТА С ВРАГОМ');
      updateAbilityHud();
      return false;
    }
  } else if (hero === 'bibi') {
    const res = brawlAgents.castBibiUlt();
    batDir = 1;
    batSwing = BIBI_BAT_SWING_DUR;
    if (mp) mpSend({ t: 'bibiSwing', dir: batDir, dur: BIBI_BAT_SWING_DUR });
    bibiRegenTime = 4;
    healFx.burst(0.95);
    if (!res?.pulledCount) notify('БИБИ · УДАР-ПРИТЯЖЕНИЕ (НИКОГО В ОБЛАСТИ)');
  } else if (hero === 'milli') {
    heroEAbilities2.castMilliPull();
  } else if (hero === 'kufer') {
    if (!kuferAgent.castHatUlt()) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      notify('НУЖЕН ТРУП ВРАГА (ДО 18 М) ДЛЯ УЛЬТЫ КУФЕРА!');
      updateAbilityHud();
      return false;
    }
  } else if (hero === 'skye') {
    skyeAgent.startWolf();
  } else if (hero === 'dinoded') {
    if (!dinodedAgent.castHandUlt()) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      notify('НЕТ ВИДИМЫХ ПРОТИВНИКОВ В РАДИУСЕ 14 М');
      updateAbilityHud();
      return false;
    }
    notify('ДИНОДЕД · ДИНАМИТ В РУКИ ПРОТИВНИКУ!');
  } else if (hero === 'barrel') {
    if (!brawlAgents.castBarleySlowBottle()) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      notify('НЕТ ВРАГОВ В РАДИУСЕ ДЕЙСТВИЯ');
      updateAbilityHud();
      return false;
    }
    barrelAgent.castRage();
    notify('БОЧОНОК · ЯРОСТЬ 6 С (+35% СКОР., +25% ПЕРЕЗАРЯДКА, −30% ПАУЗА) + ЛУЖА ЗАМЕДЛЕНИЯ!');
  } else if (hero === 'panda') {
    pandaAgent.castSummonBear();
  } else if (hero === 'icemage') {
    iceSkiTime = ICEMAGE_SKIS_DURATION;
    ultimate.active = ICEMAGE_SKIS_DURATION;
    sound('neonSlide', null, 0.9);
    fx.flash(camera.position.clone(), 0x6ce8ff, 1.8, 0.28);
    if (mp) mpSend({ t: 'iceSkis', dur: ICEMAGE_SKIS_DURATION });
    notify('АЙСМАГ · ЛЕДЯНЫЕ ЛЫЖИ (7 С · ВПЕРЁД/НАЗАД ×3 · ПРЫЖОК ×3)!');
  } else if (hero === 'mortis') {
    if (!mortisAgent.castBatSwarm()) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      updateAbilityHud();
      return false;
    }
  } else if (hero === '6luX4') {
    if (!luxLastVictim) {
      ultimate.active = 0;
      ultCharge.add(ultCharge.cost);
      notify('СНАЧАЛА УБЕЙТЕ ПРОТИВНИКА ДЛЯ МАСКИРОВКИ');
      updateAbilityHud();
      return false;
    }
    // Snapshot victim ONCE when pressing X — subsequent kills during disguise do NOT re-disguise!
    luxActiveDisguise = { ...luxLastVictim };
    luxDisguiseTime = u.duration;
    fx.flash(camera.position.clone(), 0xff7ec8, 1.8, 0.35);
    sound('luxMask', camera.position, 0.9);
    notify(`МАСКИРОВКА · ${luxActiveDisguise.name.toUpperCase()} (${HEROES[luxActiveDisguise.hero]?.name || luxActiveDisguise.hero})`);
  }
  abilityVisual(hero, pos, true);
  if (mp) mpSend({ t: 'ability', h: hero, p: pos.toArray(), u: true });
  notify(`УЛЬТА · ${u.name.toUpperCase()}`);
  updateAbilityHud();
  return true;
}
function tickAbilities(dt) {
  flashbang.update(dt);
  turrets.update(dt);
  engineerStations.update(dt);
  heroUltimates.update(dt);
  if (bulldogBurstLeft > 0) {
    if (selected !== 23 || !scoped || reloadTime > 0 || ammo[23] <= 0 || hp <= 0 || deadT > 0 || ended) {
      bulldogBurstLeft = 0;
    } else {
      bulldogBurstTimer -= dt;
      if (bulldogBurstTimer <= 0) {
        bulldogBurstLeft--;
        bulldogBurstTimer = 0.062;
        shoot(true);
      }
    }
  }
  kuferAgent.update(dt);
  fadeAgent.update(dt, { steerHeld: mouseHeld && fadeProwlerSteering });
  fortuneAgent.update(dt);
  brockAgent.update(dt);
  pandaAgent.update(dt);
  {
    const fpBar = document.querySelector('#fadeProwlerBar');
    if (fpBar) {
      const st = hero === 'fade' ? fadeAgent.getProwlerBar() : null;
      if (st && started && !ended && hp > 0 && deadT <= 0) {
        fpBar.style.display = 'block';
        const lbl = document.querySelector('#fadeProwlerLbl');
        const fill = document.querySelector('#fadeProwlerFill');
        if (lbl) lbl.textContent = st.aggro ? 'ХИЩНИК · ПОГОНЯ!' : `ХИЩНИК · ${st.remaining.toFixed(1)} С`;
        if (fill) fill.style.width = `${st.aggro ? 100 : Math.max(0, Math.min(100, (st.remaining / st.max) * 100))}%`;
      } else {
        fpBar.style.display = 'none';
      }
    }
  }
  skyeAgent.update(dt);
  dinodedAgent.update(dt);
  dinodedChicken.update(dt);
  icemageAgent.update(dt);
  tesakAgent.update(dt);
  alchemistAgent.update(dt);
  mortisAgent.update(dt);
  barrelAgent.update(dt);
  {
    const mBar = document.querySelector('#mortisBar');
    if (mBar) {
      const showM = hero === 'mortis' && started && !ended && hp > 0 && deadT <= 0;
      mBar.style.display = showM ? 'flex' : 'none';
      if (showM) {
        const st = mortisAgent.getShovelState();
        mBar.classList.toggle('purple', !!st.qEmpowered);
        const fills = mBar.querySelectorAll('.mb-seg b');
        for (let i = 0; i < fills.length; i++) {
          const pct = Math.max(0, Math.min(1, st.ammo - i)) * 100;
          fills[i].style.width = pct.toFixed(1) + '%';
        }
      }
    }
  }
  heroEAbilities.update(dt);
  heroEAbilities2.update(dt);
  if (hero === 'tesak') {
    ultimate.active = tesakAgent.getLifestealTime();
  }
  // IceMage E: 7-second Ice Skis timer + 3D animated ice skis under feet + frost wake particles!
  if (iceSkiTime > 0) {
    iceSkiTime = (hero === 'icemage' && hp > 0 && deadT <= 0) ? Math.max(0, iceSkiTime - dt) : 0;
  }
  const localSkisOn = hero === 'icemage' && iceSkiTime > 0 && hp > 0 && deadT <= 0 && !transit.active;
  localIceSkisRig.visible = localSkisOn;
  if (localSkisOn) {
    localIceSkisRig.position.set(camera.position.x, jy + 0.02, camera.position.z);
    localIceSkisRig.rotation.y = camera.rotation.y + Math.PI;
    const skiFwdMoving = keys.KeyW || keys.KeyS;
    localIceSkisRig.userData.phase += dt * (skiFwdMoving ? 12.5 : 2.5);
    const amp = skiFwdMoving ? 0.18 : 0.02;
    for (const sk of localIceSkisRig.userData.skis) {
      sk.mesh.position.z = Math.sin(localIceSkisRig.userData.phase + (sk.side > 0 ? Math.PI : 0)) * amp;
      sk.wake.scale.y = skiFwdMoving ? 1.15 + 0.35 * Math.sin(localIceSkisRig.userData.phase * 1.6) : 0.35;
    }
    iceSkiFxCd = Math.max(0, iceSkiFxCd - dt);
    if (skiFwdMoving && onGround && iceSkiFxCd <= 0) {
      iceSkiFxCd = 0.09;
      fx.sparks(new THREE.Vector3(camera.position.x, jy + 0.14, camera.position.z), null, 'battery', 4, 2.2);
    }
  }
  if (mp) {
    for (const r of allRemotes()) {
      if (!r?.g) continue;
      if (r.iceSkiTime > 0) r.iceSkiTime = r.alive ? Math.max(0, r.iceSkiTime - dt) : 0;
      applyIceSkisVisual(r.g, r.alive && r.iceSkiTime > 0, dt, r.iceSkiTime > 0 ? 5.0 : 0);
    }
  }
  if (hero === 'volt') {
    const vr = heroEAbilities.getVoltReturnState();
    ultimate.active = vr ? (vr.returning ? vr.remaining : vr.timeLeft) : 0;
  }
  if (hero === 'neon') {
    ultimate.active = heroEAbilities2.getNeonLaserRemaining();
    const nOn = heroEAbilities2.isNeonLaserActive();
    if (wasNeonLaserActive !== nOn) {
      wasNeonLaserActive = nOn;
      updateWeapon();
      updateAbilityHud();
    }
  }
  if (novaDeafTime > 0) {
    novaDeafTime = deadT > 0 ? 0 : Math.max(0, novaDeafTime - dt);
    if (novaDeafTime > 0) {
      // Muffle world audio while 3 s concussion ringing plays in player's ears (NOT total silence!)
      setHearing(0.16);
    } else if (!flashbang.active) {
      setHearing(1);
    }
  }
  expansion.update(dt);
  kuferSlowTime = Math.max(0, kuferSlowTime - dt);
  kuferStunTime = Math.max(0, kuferStunTime - dt);
  milliWallSlowTime = Math.max(0, milliWallSlowTime - dt);
  milliWallBoostTime = Math.max(0, milliWallBoostTime - dt);
  ricochetETime = Math.max(0, ricochetETime - dt);
  speedFx.update(dt, hero === 'ricochet' && ricochetETime > 0 && hp > 0 && deadT <= 0);
  if (hero === 'ricochet' && ricochetETime > 0 && hp > 0 && deadT <= 0) {
    if (!window._ricoAuraMesh) {
      const auraG = new THREE.Group();
      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.045, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false }),
      );
      r1.rotation.x = Math.PI / 2;
      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.036, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.78, depthWrite: false, toneMapped: false }),
      );
      r2.rotation.x = Math.PI / 2;
      r2.position.y = 0.65;
      auraG.add(r1, r2);
      auraG.traverse((m) => (m.raycast = () => {}));
      scene.add(auraG);
      window._ricoAuraMesh = auraG;
    }
    window._ricoAuraMesh.visible = true;
    window._ricoAuraMesh.position.set(camera.position.x, jy + 0.25, camera.position.z);
    window._ricoAuraMesh.rotation.y += dt * 5.2;
    if (Math.random() < dt * 10) {
      fx.sparks(new THREE.Vector3(camera.position.x, jy + 0.55, camera.position.z), null, 'heal', 2, 2.2);
    }
  } else if (window._ricoAuraMesh) {
    window._ricoAuraMesh.visible = false;
  }
  if (ricochetQWaves > 0) {
    if (hp <= 0 || deadT > 0 || ended) {
      ricochetQWaves = 0;
    } else {
      ricochetQTimer -= dt;
      if (ricochetQTimer <= 0) {
        ricochetQWaves--;
        ricochetQTimer = 0.085;
        const qSpdMul = ricochetETime > 0 ? 1.7 : 1;
        const origin = new THREE.Vector3(camera.position.x, Math.max(0.85, camera.position.y - 0.15), camera.position.z);
        for (let k = 0; k < 8; k++) {
          const ang = ricochetQYaw + (k * Math.PI) / 4;
          const d = new THREE.Vector3(-Math.sin(ang), 0, -Math.cos(ang));
          necroAgent.fireToyBlasterOrb({
            dirOverride: d,
            posOverride: origin.clone().addScaledVector(d, 0.55),
            speedMul: qSpdMul,
          });
        }
        sound('gumBounce', null, 0.55);
      }
    }
  }
  if (ricochetUltShots > 0) {
    if (hp <= 0 || deadT > 0 || ended || selected !== 22) {
      ricochetUltShots = 0;
      if (hero === 'ricochet') ultimate.active = 0;
    } else {
      ricochetUltTimer -= dt;
      if (ricochetUltTimer <= 0) {
        ricochetUltShots--;
        ricochetUltTimer = 0.085;
        recoil = Math.min(0.14, recoil + 0.035);
        sound('gumBounce', null, 0.54);
        alertBots(camera.position, 24, myTeam(), ME);
        necroAgent.fireToyBlasterOrb({
          speedMul: 1.7,
          radiusMul: 1.5,
          maxDistMul: 1.3,
          glow: true,
        });
        applyAimKick(0.004);
        if (ricochetUltShots <= 0) ultimate.active = 0;
      }
    }
  }
  frostSlowTime = Math.max(0, frostSlowTime - dt);
  if (typeof frostScreenFx !== 'undefined') {
    const fOn = frostSlowTime > 0 && hp > 0 && deadT <= 0;
    frostScreenFx.style.display = fOn ? 'block' : 'none';
    if (fOn) frostScreenFx.style.opacity = String(Math.min(1, frostSlowTime * 1.4));
  }
  if (typeof spawnShieldFx !== 'undefined') {
    const sOn = spawnInvuln > 0 && hp > 0 && deadT <= 0;
    spawnShieldFx.style.display = sOn ? 'block' : 'none';
    if (sOn) spawnShieldFx.style.opacity = String(Math.min(1, 0.55 + Math.sin(performance.now() * 0.012) * 0.18) * Math.min(1, spawnInvuln * 2.5));
  }
  tickPulseHealing(dt);
  if (necroHealTime > 0) {
    const part = Math.min(dt, necroHealTime);
    necroHealTime = Math.max(0, necroHealTime - part);
    healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
    applyPlayerHeal((60 * part) / 8);
  }
  if (voltRegenTime > 0) {
    const part = Math.min(dt, voltRegenTime);
    voltRegenTime = Math.max(0, voltRegenTime - part);
    healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
    applyPlayerHeal((100 * part) / 5);
  }
  if (bibiRegenTime > 0) {
    const part = Math.min(dt, bibiRegenTime);
    bibiRegenTime = Math.max(0, bibiRegenTime - part);
    healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
    applyPlayerHeal((60 * part) / 4);
  }
  if (bibiEHealTime > 0) {
    const part = Math.min(dt, bibiEHealTime);
    bibiEHealTime = Math.max(0, bibiEHealTime - part);
    healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
    applyPlayerHeal((150 * part) / 4);
  }
  if (tesakEBoostTime > 0) {
    const part = Math.min(dt, tesakEBoostTime);
    tesakEBoostTime = (hero === 'tesak' && hp > 0 && deadT <= 0) ? Math.max(0, tesakEBoostTime - part) : 0;
    if (tesakEBoostTime > 0 || part > 0) {
      healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
      applyPlayerHeal((240 * part) / 6);
    }
  }
  if (eActiveTimer > 0) {
    eActiveTimer = (hp > 0 && deadT <= 0) ? Math.max(0, eActiveTimer - dt) : 0;
  }
  pulseOrbDropCd = Math.max(0, pulseOrbDropCd - dt);
  luxDisguiseTime = Math.max(0, luxDisguiseTime - dt);
  if (luxDisguiseTime <= 0) luxActiveDisguise = null;
  if (bastionHealTime > 0) {
    const part = Math.min(dt, bastionHealTime);
    bastionHealTime = Math.max(0, bastionHealTime - part);
    healFx.update(dt, hp > 0 && deadT <= 0 && canHealPlayer());
    applyPlayerHeal((30 * part) / 3);
    if (hp >= playerMaxHp()) {
      bastionHealTime = 0;
      heroUltimates.cancelBastionHealTether('full');
    } else if (bastionHealTime <= 0) {
      heroUltimates.cancelBastionHealTether('done');
    }
  }
  if (bastionInvisTime > 0) {
    bastionInvisTime = Math.max(0, bastionInvisTime - dt);
    // Complete immunity to ALL speed, stun, slow, blind, deaf, pull, and health debuffs during invisibility!
    ability.slow = 0;
    kuferSlowTime = 0;
    kuferStunTime = 0;
    milliWallSlowTime = 0;
    frostSlowTime = 0;
    novaDeafTime = 0;
    playerPull = null;
    if (bastionInvisTime <= 0 && !transit.active) gun.visible = !scoped || (hero === 'bastion' && selected === 1) || selected === 6;
  }
  if (typeof bastionBerserkFx !== 'undefined') {
    const bOn = bastionUltOn() && hp > 0 && deadT <= 0;
    const invOn = bastionInvisTime > 0 && hp > 0 && deadT <= 0;
    bastionBerserkFx.style.display = bOn || invOn ? 'block' : 'none';
    if (invOn) {
      bastionBerserkFx.style.background = 'radial-gradient(circle, rgba(255,220,120,0.06) 35%, rgba(255,165,40,0.34) 100%)';
      bastionBerserkFx.style.backdropFilter = 'brightness(0.86) saturate(1.15)';
    } else if (bOn) {
      bastionBerserkFx.style.background = 'radial-gradient(circle, rgba(10,6,14,0.16) 40%, rgba(18,8,12,0.44) 100%)';
      bastionBerserkFx.style.backdropFilter = 'brightness(0.76) contrast(1.08)';
    }
    const aliveNow = hp > 0 && deadT <= 0;
    const handBombT = aliveNow ? (dinodedAgent?.localHandBombRemaining?.() || 0) : 0;
    const orbT = aliveNow && (bOn || hero === 'pulse') ? heroUltimates.hasBastionOrb() : 0;
    const vrNow = hero === 'volt' ? heroEAbilities.getVoltReturnState() : null;
    if (vrNow?.returning) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `ВТОРАЯ ЖИЗНЬ · ВОЗВРАТ В КОЛЬЦО · ${vrNow.remaining.toFixed(1)} С`;
    } else if (novaDeafTime > 0 && aliveNow) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `ОГЛУШЕНИЕ (ЗВОН В УШАХ) · ${novaDeafTime.toFixed(1)} С`;
    } else if (handBombT > 0) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `ДИНАМИТ В РУКАХ! ВЗРЫВ ЧЕРЕЗ ${handBombT.toFixed(2)} С`;
    } else if (gameMode === 'destraball' && destraballMode.localHasBall() && aliveNow) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = ultCharge.ready
        ? '⚽ МЯЧ У ВАС · ЛКМ — УДАР · [X] СУПЕРУДАР (×3.5) ГОТОВ!'
        : '⚽ МЯЧ У ВАС · ЛКМ — УДАР ПО ЗЕМЛЕ';
    } else if (gameMode === 'giftsteal' && giftMode.localHasGift() && aliveNow) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = giftMode.isUltArmed()
        ? '🎁 СУПЕРБРОСОК (18 М) ГОТОВ · ЗАЖМИТЕ ЛКМ, ПРИЦЕЛЬТЕСЬ И ОТПУСТИТЕ!'
        : ultCharge.ready
          ? '🎁 ПОДАРОК В РУКАХ (СКОР. ×0.6) · ЗАЖМИТЕ ЛКМ (4.5 М) · [X] СУПЕРБРОСОК (18 М) ГОТОВ!'
          : '🎁 ПОДАРОК В РУКАХ (СКОР. ×0.6) · ЗАЖМИТЕ ЛКМ ДЛЯ ПРИЦЕЛА (4.5 М)';
    } else if (spawnInvuln > 0 && aliveNow) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `ЖЁЛТЫЙ ЩИТ НЕУЯЗВИМОСТИ · ${spawnInvuln.toFixed(1)} С`;
    } else if (invOn) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `НЕВИДИМОСТЬ · ${bastionInvisTime.toFixed(1)} С · [C] ВЫЙТИ`;
    } else if (hero === '6luX4' && luxDisguiseTime > 0 && luxActiveDisguise && aliveNow) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `МАСКИРОВКА: ${luxActiveDisguise.name} (${HEROES[luxActiveDisguise.hero]?.name || luxActiveDisguise.hero}) · ${luxDisguiseTime.toFixed(1)} С`;
    } else if (hero === 'pulse' && bastionHealTime > 0 && heroUltimates.isBastionHealTethered()) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `СВЯЗЬ С ЗЕЛЁНОЙ СФЕРОЙ · +30 HP · ${bastionHealTime.toFixed(1)} С`;
    } else if (orbT > 0 && hero === 'pulse') {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `ЗЕЛЁНАЯ СФЕРА (${orbT.toFixed(1)} с) · [Q] +30 HP / 3 с и +20 МАКС. HP`;
    } else if (orbT > 0 && bOn) {
      bastionOrbPrompt.style.display = 'block';
      bastionOrbPrompt.textContent = `СФЕРА (${orbT.toFixed(1)} с) · [C] НЕВИДИМОСТЬ 2 с (×1.8 СКОР.)`;
    } else {
      bastionOrbPrompt.style.display = 'none';
    }
  }
  if (wasEchoBowActive !== heroUltimates.echoBow.active) {
    wasEchoBowActive = heroUltimates.echoBow.active;
    updateWeapon();
  }
  tickTransit(dt);
  soloAgents.update(dt);
  const qActiveNow = ability.active > 0 || (hero === 'volt' && (!!beacon.position || transit.active)) || (hero === 'necromancer' && necroHealTime > 0) || (hero === 'skye' && !!skyeAgent?.hasActiveHawk?.()) || (hero === 'icemage' && icemageAgent?.getChargeState?.()?.mode === 'q') || (hero === 'brock' && !!brockAgent?.isMegaArmed?.()) || (hero === 'panda' && !!pandaAgent?.isQBuffActive?.());
  const eActiveNow = eActiveTimer > 0 || (hero === 'bibi' && bibiEHealTime > 0) || (hero === 'tesak' && tesakEBoostTime > 0) || (hero === 'icemage' && icemageAgent?.getChargeState?.()?.mode === 'e') || (hero === 'jet' && !!heroEAbilities?.isFlareDashing?.()) || (hero === '6luX4' && !!soloAgents?.hasActiveLuxFlash?.()) || (hero === 'mortis' && !!mortisAgent?.isTpChanneling?.()) || (hero === 'barrel' && !!barrelAgent?.isShieldActive?.());
  const xActiveNow = ultimate.active > 0 || bastionUltOn() || (hero === 'icemage' && iceSkiTime > 0) || (hero === 'echo' && !!heroUltimates?.echoBow?.active) || (hero === 'neon' && !!heroEAbilities2?.isNeonLaserActive?.()) || (hero === 'skye' && !!skyeAgent?.isWolfActive?.()) || (hero === 'volt' && !!heroEAbilities?.getVoltReturnState?.()) || (hero === 'brock' && (!!brockAgent?.isUltPrepared?.() || !!brockAgent?.isUltAiming?.())) || (hero === 'barrel' && !!barrelAgent?.isRageActive?.());
  // Showdown passive ability charge modifiers:
  // - Sitting inside a bush -> 2x slower passive charging (x0.5)
  // - Dealing damage to enemies -> +30% faster passive charging (x1.3) for the next 4.0 seconds!
  if (sdCombatChargeBoostT > 0) sdCombatChargeBoostT = Math.max(0, sdCombatChargeBoostT - dt);
  let chargeDt = dt;
  if (gameMode === 'showdown' && started && !ended && hp > 0 && deadT <= 0) {
    if (isInActiveBush(camera.position)) chargeDt *= 0.5;
    if (sdCombatChargeBoostT > 0) chargeDt *= 1.3;
  }
  // All abilities (Q, E, X) begin recharging ONLY after their active timer finishes!
  if (Q_HEROES.includes(hero) && !qActiveNow) charge.tick(chargeDt);
  if (E_HEROES.includes(hero) && !eActiveNow) eCharge.tick(chargeDt);
  if (ULT_HEROES.includes(hero) && !xActiveNow) ultCharge.tick(chargeDt);
  if (hero === 'engineer') ultimate.active = engineerStations.activeTimeFor(myTeam(), 'damage');
  else if (hero === 'pulse') ultimate.active = engineerStations.activeTimeFor(myTeam(), 'heal');
  else if (hero === 'echo') ultimate.active = heroUltimates.echoBow.active ? heroUltimates.echoBow.time : 0;
  else if (hero === 'skye') ultimate.active = skyeAgent.isWolfActive() ? (skyeAgent.inspect().wolf?.life || 0) : 0;
  else if (hero === 'icemage') ultimate.active = iceSkiTime;
  else if (hero === 'panda') ultimate.active = pandaAgent.bearTimeLeft();
  else ultimate.active = Math.max(0, ultimate.active - dt);
  if (beacon.position) {
    beacon.life = Math.max(0, beacon.life - dt);
    ability.active = beacon.life;
    if (beacon.model) { beacon.model.children[1].rotation.y += dt * 2; beacon.model.children[1].position.y = 0.42 + Math.sin(beacon.life * 4) * 0.05; }
    if (beacon.life <= 0) { clearBeacon(true); notify('ВРЕМЯ МАЯЧКА ИСТЕКЛО'); }
  }
  slide.time = Math.max(0, slide.time - dt);
  const elapsed = slide.duration - slide.time;
  const targetSlide = slide.time > 0 ? Math.min(1, elapsed / 0.1, slide.time / 0.16) : 0;
  slide.amount = THREE.MathUtils.damp(slide.amount, targetSlide, 22, dt);
  for (let i = abilityWaves.length - 1; i >= 0; i--) {
    const w = abilityWaves[i];
    w.life -= dt;
    const t = 1 - Math.max(0, w.life) / 0.7;
    w.ring.scale.setScalar(0.4 + t * (w.type === 'nova' ? 19.6 : w.type === '6luX4' ? 17.2 : 2));
    w.ring.material.opacity = (1 - t) * 0.8;
    if (w.life <= 0) { scene.remove(w.ring); w.ring.geometry.dispose(); w.ring.material.dispose(); abilityWaves.splice(i, 1); }
  }
  ability.slow = Math.max(0, ability.slow - dt);
  if (hero === 'bastion') {
    for (let i = bastionShields.length - 1; i >= 0; i--) {
      bastionShields[i].time -= dt;
      if (bastionShields[i].time <= 0 || bastionShields[i].hp <= 0) bastionShields.splice(i, 1);
    }
    syncBastionShields();
  } else {
    if (!(hero === 'volt' && beacon.position)) ability.active = Math.max(0, ability.active - dt);
    if (ability.active <= 0) ability.shield = 0;
  }
  if (hero === 'jet') jet.fuel = Math.max(0, ability.active);
  updateAbilityHud();
  updateStatusHud();
}

const smokeObscure = (a, b) => soloAgents.obscure(a, b) || heroUltimates.obscureNovaSmoke(a, b) || kuferAgent.obscure(a, b) || (!(typeof fortuneAgent !== 'undefined' && fortuneAgent?.isBushSightActive?.()) && (gemGrab.obscureBush(a, b) || bountyMode.obscureBush(a, b) || destraballMode.obscureBush(a, b) || hotzoneMode.obscureBush(a, b) || volleyMode.obscureBush(a, b) || giftMode.obscureBush(a, b) || showdownMode.obscureBush(a, b))) || (alchemistAgent?.obscure(a, b) || false) || (heroEAbilities?.obscureBlueSmoke(a, b) || false);
const damageBushesSeg = (a, b, d, syncMp = true) => gameMode === 'gemgrab' ? gemGrab?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'bounty' ? bountyMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'destraball' ? destraballMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'hotzone' ? hotzoneMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'volley' ? volleyMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'giftsteal' ? giftMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : gameMode === 'showdown' ? showdownMode?.damageBushesAlongSegment?.(a, b, d, syncMp) : 0;
const getSdBoxesLocal = () => (gameMode === 'showdown' ? showdownMode.getActiveBoxes() : []);
const damageSdBoxLocal = (boxOrId, dmg, syncMp = true) => {
  if (gameMode !== 'showdown' || !boxOrId || !Number.isFinite(dmg) || dmg <= 0) return false;
  const mul = showdownMode.getStatMultipliers(localUid()).dmgMul || 1;
  return showdownMode.damageBox(boxOrId, dmg * mul, syncMp);
};
const damageSdBoxesRadLocal = (center, radius, dmg, syncMp = true) => {
  if (gameMode !== 'showdown' || !center || radius <= 0 || !Number.isFinite(dmg) || dmg <= 0) return 0;
  const mul = showdownMode.getStatMultipliers(localUid()).dmgMul || 1;
  return showdownMode.damageBoxesInRadius(center, radius, dmg * mul, syncMp);
};
const damageBushesRad = (c, r, d, syncMp = true, skipSdBoxes = false) => {
  if (gameMode === 'showdown' && !skipSdBoxes) damageSdBoxesRadLocal(c, r, d, syncMp);
  return gameMode === 'gemgrab' ? gemGrab?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'bounty' ? bountyMode?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'destraball' ? destraballMode?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'hotzone' ? hotzoneMode?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'volley' ? volleyMode?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'giftsteal' ? giftMode?.damageBushesInRadius?.(c, r, d, syncMp) : gameMode === 'showdown' ? showdownMode?.damageBushesInRadius?.(c, r, d, syncMp) : 0;
};
const isInActiveBush = (pos) => (gameMode === 'gemgrab' && gemGrab.isInBush(pos)) || (gameMode === 'bounty' && bountyMode.isInBush(pos)) || (gameMode === 'destraball' && destraballMode.isInBush(pos)) || (gameMode === 'hotzone' && hotzoneMode.isInBush(pos)) || (gameMode === 'volley' && volleyMode.isInBush(pos)) || (gameMode === 'giftsteal' && giftMode.isInBush(pos)) || (gameMode === 'showdown' && showdownMode.isInBush(pos));
function buildKillMeta({ head = false, wall = false, weapon = selected, point = null } = {}) {
  const smoke = !!(point && smokeObscure(camera.position, point));
  const flash = flashbang.effectTime > 0;
  const air = !onGround;
  const noscope = weapon === 2 && !scoped;
  return { weapon: weaponShort(weapon), mods: { wall: !!wall, smoke, flash, air, noscope, head: !!head } };
}
function pushKillEvent(ev, relay = true) {
  if (ev && ev.victim === 'БОТ' && lastKilledVictimName) {
    ev = { ...ev, victim: lastKilledVictimName };
    lastKilledVictimName = null;
  }
  killfeed.push(ev);
  if (relay && mp) mpSend({ t: 'kf', ev });
}
const expansion=createEchoCombat({scene,camera,solids,bots,generators,fx,botOf,isRemoteMesh,lmgDamage:56.6,lmgPenetration:1.38,obscure:smokeObscure,
 remote:()=>remote,remotes:allRemotes,isMp:()=>!!mp,isGuest,team:myTeam,send:mpSend,sound,extraTargets:()=>[...turrets.meshes(),...necroAgent.minionRoots(myTeam()),...engineerStations.meshes(myTeam()),...heroUltimates.jetMissileMeshes(myTeam()),...kuferAgent.anchorMeshes(myTeam()),...skyeAgent.remoteWolfMeshes(myTeam()),...pandaAgent.getTargetMeshes(),...dinodedChicken.getTargetMeshes(myTeam()),...(gameMode==='showdown'?showdownMode.getBoxMeshes():[])],damageExtra:(object,n)=>object.userData.sdBox?showdownMode.damageBox(object.userData.sdBox,n*(showdownMode.getStatMultipliers(localUid()).dmgMul||1)):object.userData.turret?turrets.damage(object.userData.turret,n):object.userData.engStation?engineerStations.damage(object.userData.engStation,n):object.userData.jetMissile?heroUltimates.damageJetMissile(object.userData.jetMissile,n):object.userData.kuferAnchor?kuferAgent.damageAnchor(object.userData.kuferAnchor,n):object.userData.skyeWolf?skyeAgent.damageRemoteWolf(n):object.userData.necroMinion?(necroAgent.damageMinion(object.userData.necroMinion,n),true):object.userData.pandaBearHitbox?pandaAgent.damageTarget(object,n):object.userData.dinoChickenHitbox?dinodedChicken.damageTarget(object,n):false,
 onDeviceDone:()=>{if(hero==='echo'){ability.active=0;updateAbilityHud();}},
 killMeta:buildKillMeta,
 friendlyFire:()=>soloAgents.isDisoriented(),damageBot:(b,n,head,dir,from,meta={})=>{const km=buildKillMeta({head,wall:meta.wall,weapon:meta.weapon??selected,point:meta.point||b.g.position});if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});return false;}const killed=hurtBot(b,n,dir,from);if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}return killed;},
 damageGen:(g,n)=>playerHitBattery(g,n)
});
const flashbang=createFlashbang({scene,camera,solids,bots,fx,sound,setHearing,obscure:smokeObscure,findReynSmoke:(pt,team)=>heroEAbilities?.findBlueSmokeAt?.(pt,team),remote:()=>remote,isGuest,team:myTeam,send:mpSend,playerAlive:()=>started&&!ended&&deadT<=0&&hp>0&&!transit.active});
const isBlockedBotPos = (x, z, y = 0) => (gameMode === 'gemgrab' ? (Math.abs(x) > GEM_HALF_W - 0.8 || Math.abs(z) > GEM_HALF_L - 0.8) : gameMode === 'bounty' ? (Math.abs(x) > BOUNTY_HALF_W - 0.8 || Math.abs(z) > BOUNTY_HALF_L - 0.8) : gameMode === 'hotzone' ? (Math.abs(x) > HZ_HALF_W - 0.8 || Math.abs(z) > HZ_HALF_L - 0.8) : gameMode === 'volley' ? (Math.abs(x) > VOLLEY_HALF_W - 0.8 || Math.abs(z) > VOLLEY_HALF_L - 0.8) : gameMode === 'giftsteal' ? (Math.abs(x) > GIFT_HALF_W - 0.8 || Math.abs(z) > GIFT_HALF_L - 0.8) : gameMode === 'showdown' ? (Math.abs(x) > SD_HALF - 0.8 || Math.abs(z) > SD_HALF - 0.8) : gameMode === 'destraball' ? (Math.abs(x) > BALL_HALF_W - 0.8 || Math.abs(z) > (Math.abs(x) < GOAL_HALF_W - 0.5 ? GOAL_BACK_Z - 0.8 : BALL_HALF_L - 0.8)) : (Math.abs(x) > 34.2 || Math.abs(z) > 34.2 || inRiver(x, z))) || colliders.some((c) => (c.y0 || 0) < y + 1.6 && (c.y1 === undefined || c.y1 > y + 0.15) && Math.abs(x - c.x) < c.hw + 0.42 && Math.abs(z - c.z) < c.hd + 0.42);
const isWallBlockedNoWater = (x, z, y = 0) => (gameMode === 'gemgrab' ? (Math.abs(x) > GEM_HALF_W - 0.72 || Math.abs(z) > GEM_HALF_L - 0.72) : gameMode === 'bounty' ? (Math.abs(x) > BOUNTY_HALF_W - 0.72 || Math.abs(z) > BOUNTY_HALF_L - 0.72) : gameMode === 'hotzone' ? (Math.abs(x) > HZ_HALF_W - 0.72 || Math.abs(z) > HZ_HALF_L - 0.72) : gameMode === 'volley' ? (Math.abs(x) > VOLLEY_HALF_W - 0.72 || Math.abs(z) > VOLLEY_HALF_L - 0.72) : gameMode === 'giftsteal' ? (Math.abs(x) > GIFT_HALF_W - 0.72 || Math.abs(z) > GIFT_HALF_L - 0.72) : gameMode === 'showdown' ? (Math.abs(x) > SD_HALF - 0.72 || Math.abs(z) > SD_HALF - 0.72) : gameMode === 'destraball' ? (Math.abs(x) > BALL_HALF_W - 0.72 || Math.abs(z) > (Math.abs(x) < GOAL_HALF_W - 0.5 ? GOAL_BACK_Z - 0.72 : BALL_HALF_L - 0.72)) : (Math.abs(x) > 34.8 || Math.abs(z) > 34.8)) || colliders.some((c) => !c.isWater && !c.water && (c.y0 || 0) < y + 1.6 && (c.y1 === undefined || c.y1 > y + 0.15) && Math.abs(x - c.x) < c.hw + 0.45 && Math.abs(z - c.z) < c.hd + 0.45);
const isOnWaterAt = (x, z, pad = 0.45) => {
  if (gameMode === 'showdown') return !!showdownMode?.isInWater?.(x, z, pad);
  if (gameMode === 'hotzone') return !!hotzoneMode?.isInWater?.(x, z, pad);
  if (gameMode === 'classic') return inRiver(x, z);
  return false;
};
const findSafeDrySpot = (x, z, pad = 0.45) => {
  if (gameMode === 'showdown') return showdownMode?.pushOutOfWater?.(x, z, pad) || null;
  if (gameMode === 'hotzone') return hotzoneMode?.pushOutOfWater?.(x, z, pad) || null;
  if (gameMode === 'classic' && inRiver(x, z)) {
    const bankZ = z >= 0 ? 5.2 : -5.2;
    if (!isWallBlockedNoWater(x, bankZ, 0)) return { x, z: bankZ };
    return { x: x >= 0 ? 16 : -16, z: bankZ };
  }
  return null;
};
const BOT_COL_R = 0.44;
function botArenaBounds(x) {
  if (gameMode === 'gemgrab') return [GEM_HALF_W - 0.72, GEM_HALF_L - 0.72];
  if (gameMode === 'bounty') return [BOUNTY_HALF_W - 0.72, BOUNTY_HALF_L - 0.72];
  if (gameMode === 'hotzone') return [HZ_HALF_W - 0.72, HZ_HALF_L - 0.72];
  if (gameMode === 'volley') return [VOLLEY_HALF_W - 0.72, VOLLEY_HALF_L - 0.72];
  if (gameMode === 'giftsteal') return [GIFT_HALF_W - 0.72, GIFT_HALF_L - 0.72];
  if (gameMode === 'showdown') return [SD_HALF - 0.72, SD_HALF - 0.72];
  if (gameMode === 'destraball') return [BALL_HALF_W - 0.72, Math.abs(x) < GOAL_HALF_W - 0.5 ? GOAL_BACK_Z - 0.78 : BALL_HALF_L - 0.72];
  return [34.8, 34.8];
}
function depenetrateBot(b) {
  if (!b?.g || !b.alive || b.climb || b.springFlight) return;
  const p = b.g.position;
  const by = p.y + (b.jumpY || 0);
  let rx = p.x, rz = p.z;
  if ((gameMode === 'hotzone' || gameMode === 'showdown') && (b.jumpY || 0) < 0.85) {
    const dry = gameMode === 'showdown'
      ? showdownMode.pushOutOfWater(rx, rz, BOT_COL_R)
      : hotzoneMode.pushOutOfWater(rx, rz, BOT_COL_R);
    if (dry) { rx = dry.x; rz = dry.z; }
  }
  const inBase = !isBrawlMode() && (inOwnBase(rx, rz, b.team) || rz * (b.sz || 1) > 34.5);
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (!c) continue;
      if (c.oneWayBarrier && inBase) continue;
      if ((c.y0 || 0) >= by + 1.65 || (c.y1 !== undefined && c.y1 <= by + 0.15)) continue;
      const penX = c.hw + BOT_COL_R - Math.abs(rx - c.x);
      const penZ = c.hd + BOT_COL_R - Math.abs(rz - c.z);
      if (penX <= 0 || penZ <= 0) continue;
      if (c.isWater && (gameMode === 'hotzone' || gameMode === 'showdown')) {
        const dry = gameMode === 'showdown'
          ? showdownMode.pushOutOfWater(rx, rz, BOT_COL_R)
          : hotzoneMode.pushOutOfWater(rx, rz, BOT_COL_R);
        if (dry) { rx = dry.x; rz = dry.z; moved = true; continue; }
      }
      if (penX <= penZ) {
        const sgn = rx >= c.x ? 1 : -1;
        rx = c.x + sgn * (c.hw + BOT_COL_R + 0.004);
      } else {
        const sgn = rz >= c.z ? 1 : -1;
        rz = c.z + sgn * (c.hd + BOT_COL_R + 0.004);
      }
      moved = true;
    }
    if (!moved) break;
  }
  if (!inBase) {
    const [mx, mz] = botArenaBounds(rx);
    rx = THREE.MathUtils.clamp(rx, -mx, mx);
    rz = THREE.MathUtils.clamp(rz, -mz, mz);
  }
  p.x = rx;
  p.z = rz;
}
function moveBotWithCollision(b, dx, dz) {
  if (!b?.g) return 0;
  const p = b.g.position;
  const startX = p.x, startZ = p.z;
  const by = p.y + (b.jumpY || 0);
  const totalStep = Math.hypot(dx, dz);
  if (totalStep < 1e-6) { depenetrateBot(b); return 0; }
  const subSteps = Math.min(10, Math.max(1, Math.ceil(totalStep / 0.18)));
  const sdx = dx / subSteps, sdz = dz / subSteps;
  const inBase = !isBrawlMode() && (inOwnBase(p.x, p.z, b.team) || p.z * (b.sz || 1) > 34.5);
  let nx = p.x, nz = p.z;
  for (let st = 0; st < subSteps; st++) {
    const prevX = nx;
    nx += sdx;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (!c || (c.oneWayBarrier && inBase)) continue;
      if ((c.y0 || 0) >= by + 1.65 || (c.y1 !== undefined && c.y1 <= by + 0.15)) continue;
      if (Math.abs(nx - c.x) < c.hw + BOT_COL_R && Math.abs(nz - c.z) < c.hd + BOT_COL_R) {
        const sgn = prevX < c.x ? -1 : 1;
        nx = c.x + sgn * (c.hw + BOT_COL_R + 0.002);
      }
    }
    const prevZ = nz;
    nz += sdz;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (!c || (c.oneWayBarrier && inBase)) continue;
      if ((c.y0 || 0) >= by + 1.65 || (c.y1 !== undefined && c.y1 <= by + 0.15)) continue;
      if (Math.abs(nx - c.x) < c.hw + BOT_COL_R && Math.abs(nz - c.z) < c.hd + BOT_COL_R) {
        const sgn = prevZ < c.z ? -1 : 1;
        nz = c.z + sgn * (c.hd + BOT_COL_R + 0.002);
      }
    }
    if (!isBrawlMode() && !inBase && inRiver(nx, nz)) {
      nx = prevX;
      nz = prevZ;
    }
  }
  p.x = nx;
  p.z = nz;
  depenetrateBot(b);
  return Math.hypot(p.x - startX, p.z - startZ);
}
const dropDestraBallFor = (uid, x, z) => {
  if (gameMode === 'destraball' && typeof destraballMode !== 'undefined') {
    destraballMode?.dropBallAt?.(uid, x, z);
  }
};
const soloAgents=createSoloAgents({
  scene,camera,bots,remote:()=>remote,remotes:allRemotes,myTeam,isMp:()=>!!mp,isGuest,
  solids,wallBlocked:(a,b)=>visibility.blocked(a,b),isBlockedPos:isBlockedBotPos,
  fx,sound,send:mpSend,
  onSmokeReveal:(target,root,dur)=>expansion.reveal(target,root,dur),
  onTargetDisplaced:dropDestraBallFor,
  onLuxFlashExplode:(d)=>flashbang.explode(d),
  onWallSlow:(sec)=>{if(bastionInvisTime<=0)milliWallSlowTime=Math.max(milliWallSlowTime,sec);},
  onWallBoost:(sec)=>{milliWallBoostTime=Math.max(milliWallBoostTime,sec);},
  playerAlive:()=>started&&!ended&&deadT<=0&&hp>0&&!transit.active,
  hurtLocal:(n,by)=>skyeAgent.isWolfActive()?skyeAgent.damageLocalWolf(n):hurtPlayer(n,by),
  healLocal:(n)=>{if(applyPlayerHeal(n)){healFx.burst(0.95);sound('heal',null,0.65);}},
  pullLocal:(cx,cz,dur=0.70,speed=16.25,multi=false)=>{dropDestraBallFor(localUid(),camera.position.x,camera.position.z);playerPull={x:cx,z:cz,speed,time:dur,holdAtEnd:true,multi:!!multi,stunnedPeer:false,kind:'gravity'};notify('6luX4 · РОЗОВАЯ СТЯЖКА!');},
  damageBot:(b,n,head,dir,from,meta={})=>{
    const km={weapon:meta.weaponName||'АБИЛКА',mods:{head:!!head}};
    if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});return false;}
    const killed=hurtBot(b,n,dir,from,!!meta.dot);
    if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}
    return killed;
  },
  damageRemote:(n,wName)=>{mpSend({t:'dmg',...(remote?.id?{to:remote.id}:{}),n,by:'player',kf:{weapon:wName||'АБИЛКА',mods:{}}});},
});
const brawlAgents=createBrawlAgents({
  scene,camera,solids,bots,generators,fx,sound,
  onBushBlast:(c,r,d)=>damageBushesRad(c,r,d),
  remote:()=>remote,remotes:allRemotes,myTeam,isMp:()=>!!mp,isGuest,send:mpSend,
  blocked:(a,b)=>visibility.blocked(a,b)||smokeObscure(a,b),
  isBlockedPos:isBlockedBotPos,
  playerAlive:()=>started&&!ended&&deadT<=0&&hp>0&&!transit.active,
  hurtLocal:(n,by)=>skyeAgent.isWolfActive()?skyeAgent.damageLocalWolf(n):hurtPlayer(n,by),
  onTargetDisplaced:dropDestraBallFor,
  pullLocal:(pullCfg)=>{dropDestraBallFor(localUid(),camera.position.x,camera.position.z);playerPull=pullCfg;notify('БИБИ ПРИТЯНУЛА ВАС УЛЬТОЙ!');},
  damageBotByBot:(targetBot,n,ownerBot,dir,from)=>{
    const botUid = ownerBot ? `bot_${ownerBot.index}` : null;
    const bTeam = ownerBot?.team || 'red';
    const killed=hurtBot(targetBot,n,dir,from,false,botUid,bTeam);
    if(killed&&ownerBot){
      ownerBot.qCharge?.add(3);ownerBot.eCharge?.add(3);ownerBot.xCharge?.add(3);
    }
    return killed;
  },
  damageBot:(b,n,head,dir,from,meta={})=>{
    const km={weapon:meta.weaponName||'АБИЛКА',mods:{head:!!head}};
    if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});return false;}
    const killed=hurtBot(b,n,dir,from,!!meta.dot);
    if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}
    return killed;
  },
  damageRemote:(n,wName)=>{mpSend({t:'dmg',...(remote?.id?{to:remote.id}:{}),n,by:'player',kf:{weapon:wName||'АБИЛКА',mods:{}}});},
  damageRemoteTarget:(r,n,wName)=>{mpSend({t:'dmg',...(r?.id?{to:r.id}:{}),n,by:'player',kf:{weapon:wName||'ЖВАЧКА',mods:{}}});},
  damageGen:(g,n)=>playerHitBattery(g,n),
  damageSdBox:damageSdBoxLocal,
  triggerVoltRegen:()=>{if(voltRegenTime<=0.1)healFx.burst(0.95);voltRegenTime=5;},
});
const necroAgent=createNecroAgent({
  scene,camera,solids,bots,generators,fx,sound,
  remote:()=>remote,myTeam,isMp:()=>!!mp,isGuest,send:mpSend,
  blocked:(a,b)=>visibility.blocked(a,b)||smokeObscure(a,b),
  playerAlive:()=>started&&!ended&&deadT<=0&&hp>0&&!transit.active,
  friendlyFire:()=>soloAgents.isDisoriented(),
  turretMeshes:()=>turrets.meshes(),
  damageTurret:(td,n)=>turrets.damage(td,n),
  hurtLocal:(n,by)=>skyeAgent.isWolfActive()?skyeAgent.damageLocalWolf(n):hurtPlayer(n,by),
  hurtBotDirect:(b,n,dir,from)=>hurtBot(b,n,dir,from),
  damageBot:(b,n,head,dir,from,meta={})=>{
    const km=meta.weaponName==='ПОСОХ'?buildKillMeta({head,wall:false,weapon:13,point:b.g.position}):{weapon:meta.weaponName||'АБИЛКА',mods:{head:!!head}};
    if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});if(meta.hitFeedback){stats.hits++;sound('hitmark');}return false;}
    const killed=hurtBot(b,n,dir,from);
    if(meta.hitFeedback){stats.hits++;sound(killed?'kill':'hitmark');}
    if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}
    return killed;
  },
  damageRemote:(n,wName,head=false,targetRem=null)=>{const rid=targetRem?.id||remote?.id;mpSend({t:'dmg',...(rid?{to:rid}:{}),n,by:'player',kf:{weapon:wName||'АБИЛКА',mods:{head:!!head}}});stats.hits++;sound('hitmark');},
  remotes:allRemotes,
  damageGen:(g,n)=>playerHitBattery(g,n),
  damageSdBox:damageSdBoxLocal,
  damageSdBoxesInRadius:damageSdBoxesRadLocal,
  throwMolotov:(s,e,team,ownerIsLocal,dpsScale=1)=>brawlAgents.throwMolotov(s,e,team,ownerIsLocal,dpsScale),
  groundAt:(x,z,y)=>Math.max(0,groundAt(x,z,y)),
  isBlockedPos:isBlockedBotPos,
  findPath:(from,goal)=>findPath(from,goal,[...colliders,...riverBlocks]),
});
const turrets=createTurrets({scene,camera,solids,bots,remote:()=>remote,isGuest,isMp:()=>!!mp,team:myTeam,send:mpSend,sound,blocked:(a,b)=>visibility.blocked(a,b)||smokeObscure(a,b),playerAlive:()=>started&&!ended&&hp>0&&deadT<=0&&!transit.active,playerMoving:()=>playerMoving,hurtPlayer,
 damageBot:(b,n,owner,dir,from)=>{if(hurtBot(b,n,dir,from)){const killerName=owner===myTeam()?(HEROES[hero]?.name||'ИНЖЕНЕР'):(HEROES[remote.hero]?.name||'ИНЖЕНЕР');pushKillEvent({killer:killerName,killerTeam:owner,victim:'БОТ',victimTeam:b.team||'red',weapon:'ТУРЕЛЬ',mods:{}});if(owner===myTeam())creditKill(false);else mpSend({t:'kill',head:false});}}
});
const engineerStations=createEngineerStations({
  scene,camera,solids,bots,fx,sound,
  team:myTeam,isMp:()=>!!mp,isGuest,send:mpSend,
  groundAt:(x,z,y)=>Math.max(0,groundAt(x,z,y)),
  playerAlive:()=>started&&!ended&&hp>0&&deadT<=0&&!transit.active,
  hurtLocal:(n,by)=>hurtPlayer(n,by),
  healLocal:(n)=>{applyPlayerHeal(n);},
  damageMinionsInRadius:(c,r,d,t)=>necroAgent.damageMinionsInRadius(c,r,d,t),
  damageBot:(b,n,head,dir,from,meta={})=>{
    const km={weapon:meta.weaponName||'СТАНЦИЯ',mods:{head:!!head}};
    if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});return false;}
    const killed=hurtBot(b,n,dir,from,!!meta.dot);
    if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИНЖЕНЕР',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}
    return killed;
  },
});
const heroUltimates=createHeroUltimates({
  scene,camera,solids,bots,generators,fx,sound,
  onBushBlast:(c,r,d)=>damageBushesRad(c,r,d),
  remote:()=>remote,myTeam,isMp:()=>!!mp,isGuest,send:mpSend,
  playerAlive:()=>started&&!ended&&hp>0&&deadT<=0&&!transit.active&&bastionInvisTime<=0,
  hurtLocal:(n,by)=>hurtPlayer(n,by),
  groundAt:(x,z,y)=>Math.max(0,groundAt(x,z,y)),
  findPath:(from,goal)=>findPath(from,goal,[...colliders,...riverBlocks]),
  losBlocked:(a,b)=>visibility.blocked(a,b)||smokeObscure(a,b),
  isFullHp:()=>hp>=playerMaxHp(),
  onBastionHealStop:(reason)=>{bastionHealTime=0;if(reason==='los')notify('ХИЛ ПРЕРВАН · ПОТЕРЯН КОНТАКТ СО СФЕРОЙ');},
  stunLocal:(s)=>{ability.slow=Math.max(ability.slow,s);notify('ОГЛУШЕНИЕ · ИМПУЛЬС NEON');updateStatusHud();},
  revealTarget:(target,root)=>expansion.reveal(target,root),
  spawnVoltMolotov:(pt,team,own)=>brawlAgents.spawnVoltMolotov(pt,team,own),
  damageMinionsInBeam:(a,b,r,d,t)=>necroAgent.damageMinionsInBeam(a,b,r,d,t),
  damageMinionsInSphere:(c,r,fn,t)=>necroAgent.damageMinionsInSphere(c,r,fn,t),
  enemyMinionPoints:(t)=>necroAgent.enemyMinionPoints(t),
  damageBot:(b,n,head,dir,from,meta={})=>{
    const km={weapon:meta.weaponName||'УЛЬТА',mods:{head:!!head,wall:!!meta.wall}};
    if(isGuest()){mpSend({t:'hb',i:b.index,n,head,d:dir.toArray(),from:from.toArray(),kf:km});return false;}
    const killed=hurtBot(b,n,dir,from);
    if(killed){creditKill(head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});}
    return killed;
  },
  damageRemote:(n,wName)=>{mpSend({t:'dmg',...(remote?.id?{to:remote.id}:{}),n,by:'player',kf:{weapon:wName||'УЛЬТА',mods:{}}});},
  damageGen:(g,n)=>playerHitBattery(g,n),
});
const kuferAgent = createKuferAgent({
  scene, camera, solids, bots, fx, sound, notify,
  remote: () => remote,
  remotes: allRemotes,
  myTeam,
  isLocalKufer: () => hero === 'kufer',
  isMp: () => !!mp,
  isGuest,
  send: mpSend,
  friendlyFire: () => soloAgents.isDisoriented(),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  revealTarget: (target, root, dur = 3) => expansion.reveal(target, root, dur),
  applyLocalSmokeSlow: (sec) => { kuferSlowTime = Math.max(kuferSlowTime, sec); },
  applyLocalStun: (sec) => { kuferStunTime = Math.max(kuferStunTime, sec); updateStatusHud(); },
});
const fadeAgent = createFadeAgent({
  scene, camera, solids, bots, fx, sound, notify, setHearing,
  remotes: allRemotes,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  send: mpSend,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  localInvulnerable: () => spawnInvuln > 0 || (playerShield > 0 && inOwnBase(camera.position.x, camera.position.z, myTeam())),
  isBlockedPos: isBlockedBotPos,
  isBotInvulnerable: (b) => (b.shield || 0) > 0 || !!b.invulnerable,
  wallBlocked: (a, b) => visibility.blocked(a, b),
  smokeObscure,
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ЗАХВАТ', mods: { head: !!head } };
    if (isGuest()) { mpSend({ t: 'hb', i: b.index, n, head, d: dir.toArray(), from: from.toArray(), kf: km }); return false; }
    const killed = hurtBot(b, n, dir, from);
    if (killed) creditKill(false, km);
    return killed;
  },
  damageRemote: (r, n, wName = 'ЗАХВАТ') => {
    if (!r || !r.alive || r.invulnerable) return;
    mpSend({ t: 'dmg', ...(r.id ? { to: r.id } : {}), n, by: 'player', kf: { weapon: wName, mods: {} } });
    stats.hits++;
    sound('hitmark');
  },
  damagePlayer: (n, src) => damagePlayer(n, src),
  revealTarget: (target, root, dur = 2.5, theme = 'purple') => expansion.reveal(target, root, dur, theme),
  clearRevealTarget: (target) => expansion.clearReveal(target),
});
const fortuneAgent = createFortuneAgent({
  scene, camera, solids, bots, generators, fx, sound, notify,
  remotes: allRemotes,
  myTeam,
  myId,
  isMp: () => !!mp,
  send: mpSend,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  localInvulnerable: () => spawnInvuln > 0 || (playerShield > 0 && inOwnBase(camera.position.x, camera.position.z, myTeam())),
  isBlockedPos: isBlockedBotPos,
  blockedByBarrier: (a, b, team) => heroEAbilities.blockedByBarrier(a, b, team),
  damageBushesSeg: (a, b, d) => damageBushesSeg(a, b, d),
  setBushReveal: (on) => setGlobalBushXray(on),
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'КОЛОДА КАРТ', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head: false, slow: meta.stun || 0, d: dir.toArray(), from: from.toArray(), kf: km });
      if (meta.hitFeedback) { stats.hits++; sound('hitmark'); }
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (meta.hitFeedback) { stats.hits++; sound(killed ? 'kill' : 'hitmark'); }
    if (killed) {
      creditKill(false, km);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ГАДАЛКА', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, wName = 'КОЛОДА КАРТ', stun = 0) => {
    if (!r || !r.alive || r.invulnerable) return;
    mpSend({ t: 'dmg', ...(r.id ? { to: r.id } : {}), n, by: 'player', slow: stun, stun, kf: { weapon: wName, mods: {} } });
    stats.hits++;
    sound('hitmark');
  },
  damagePlayer: (n, src) => damagePlayer(n, src),
  damageGen: (g, n) => playerHitBattery(g, n),
  damageSdBox: damageSdBoxLocal,
  damageSdBoxesInRadius: damageSdBoxesRadLocal,
  getSdBoxes: getSdBoxesLocal,
  pullLocal: ({ cx, cz, dur, stun, popUp }) => {
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    playerPull = { x: cx, z: cz, speed: 20, time: dur || 0.72, holdAtEnd: true, multi: false, stunnedPeer: false, kind: 'gravity' };
    if (popUp && hp > 0 && deadT <= 0) {
      vy = Math.max(vy, 2.65); // ~25-30 cm upward pop!
      onGround = false;
      const odx = camera.position.x - cx, odz = camera.position.z - cz;
      const ol = Math.hypot(odx, odz) || 1;
      blastVel.x += (odx / ol) * 2.2;
      blastVel.z += (odz / ol) * 2.2;
    }
    if (stun) {
      kuferStunTime = Math.max(kuferStunTime, Math.min(3, stun));
      ability.slow = Math.max(ability.slow, Math.min(3, stun));
      updateStatusHud();
    }
    notify('ГАДАЛКА · ФИОЛЕТОВАЯ ВОРОНКА (СТАН 1.5 С)!');
  },
});
const localIceSkisRig = buildIceSkisMesh();
localIceSkisRig.visible = false;
scene.add(localIceSkisRig);
const skyeAgent = createSkyeAgent({
  scene, camera, solids, bots, generators, fx, sound, notify,
  wolfFpRig,
  remote: () => remote,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  isGuest,
  send: mpSend,
  getJy: () => jy,
  buildTranceBody: () => buildHero('skye'),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  isBlockedPos: isBlockedBotPos,
  findPath: (from, goal) => findPath(from, goal, colliders),
  wallBlocked: (a, b) => visibility.blocked(a, b),
  explodeFlashAt: (pt, theme = 'skye') => flashbang.explode({ p: pt, theme }),
  onWolfEnter: () => {
    setScope(false);
    mouseHeld = false;
    gun.visible = false;
    ultHeldItem = null;
    updateAbilityHud();
  },
  onWolfExit: ({ jy: savedJy, pitch: savedPitch }) => {
    jy = savedJy;
    vy = 0;
    pitch = savedPitch;
    gun.visible = !scoped || (hero === 'bastion' && selected === 1) || selected === 6;
    ultimate.active = 0;
    updateAbilityHud();
  },
  damageMinionsInSphere: (c, r, fn, t) => necroAgent.damageMinionsInSphere(c, r, fn, t),
  onDestroyWalls: (pos, radius, ownerIsLocal) => destroyWallsAt(pos, radius, !!ownerIsLocal),
  onBushBlast: (c, r, d, skipSdBoxes = false) => damageBushesRad(c, r, d, true, skipSdBoxes),
  damageSdBoxesInRadius: (c, r, d, syncMp = true) => damageSdBoxesRadLocal(c, r, d, syncMp),
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ВОЛК СКАЙ', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, slow: meta.stun || 0, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'СКАЙ', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (n, wName, stun = 0, targetRem = null) => {
    const rid = targetRem?.id || remote?.id;
    mpSend({ t: 'dmg', ...(rid ? { to: rid } : {}), n, by: 'skye_wolf', slow: stun, kf: { weapon: wName || 'ВОЛК СКАЙ', mods: {} } });
  },
  damageGen: (g, n) => playerHitBattery(g, n),
  myId,
  getAllEnemyRemotes: enemyRemotes,
  findRemoteById: (id) => remotes.get(id),
  localAlive: () => started && !ended && deadT <= 0 && hp > 0 && !transit.active,
  localInvulnerable: () => spawnInvuln > 0 || (playerShield > 0 && inOwnBase(camera.position.x, camera.position.z, myTeam())),
  isBotSpawnProtected: (b) => (b.shield || 0) > 0,
  getTeamSpawnPoint: (team) => gameMode === 'gemgrab' ? new THREE.Vector3(0, 0, team === 'blue' ? -36.5 : 36.5) : gameMode === 'volley' ? new THREE.Vector3(0, 0, team === 'blue' ? -19.0 : 19.0) : gameMode === 'giftsteal' ? new THREE.Vector3(0, 0, team === 'blue' ? -35.0 : 35.0) : (gameMode === 'bounty' || gameMode === 'hotzone') ? new THREE.Vector3(0, 0, team === 'blue' ? -39.0 : 39.0) : gameMode === 'destraball' ? new THREE.Vector3(0, 0, team === 'blue' ? -GOAL_SPAWN_Z : GOAL_SPAWN_Z) : new THREE.Vector3(0, 0, baseSide(team) * 41.5),
  onJellyBiteLocal: ({ pos, blind = 2.0, stun = 3.0 }) => {
    flashbang.explode({ p: pos.clone(), theme: 'skye', forceLocal: true, duration: blind });
    ability.slow = Math.max(ability.slow, stun);
    updateStatusHud();
    notify('МЕДУЗА СКАЙ · ОСЛЕПЛЕНИЕ 2 С + СТАН 3 С!');
  },
});
const wallDestroyer = createWallDestroyer(scene, fx);
function destroyWallsAt(pos, radius, broadcast = false) {
  if (!pos || !Number.isFinite(radius) || radius <= 0) return 0;
  let broken = 0;
  if (gameMode === 'showdown') {
    broken = showdownMode.destroyWallsInRadius(pos, radius);
  } else {
    const halfW = gameMode === 'gemgrab' ? GEM_HALF_W : gameMode === 'bounty' ? BOUNTY_HALF_W : gameMode === 'destraball' ? BALL_HALF_W : gameMode === 'hotzone' ? HZ_HALF_W : gameMode === 'volley' ? VOLLEY_HALF_W : gameMode === 'giftsteal' ? GIFT_HALF_W : 36;
    const halfL = gameMode === 'gemgrab' ? GEM_HALF_L : gameMode === 'bounty' ? BOUNTY_HALF_L : gameMode === 'destraball' ? BALL_HALF_L : gameMode === 'hotzone' ? HZ_HALF_L : gameMode === 'volley' ? VOLLEY_HALF_L : gameMode === 'giftsteal' ? GIFT_HALF_L : 44;
    broken = wallDestroyer.destroyInRadius(pos, radius, {
      colliders,
      extraColliders: gameMode === 'destraball' ? destraballMode.getObstacleColliders() : null,
      solids,
      gameMode,
      halfW,
      halfL,
      destroyWhole: gameMode === 'destraball',
      onChanged: () => {
        visibility = makeVisibilityQuery(solids);
        noBarrierQuery = null;
      },
    });
  }
  if (broadcast && mp) {
    mpSend({ t: 'wallBlast', p: [r2(pos.x), r2(pos.y), r2(pos.z)], r: r2(radius) });
  }
  return broken;
}
const pandaAgent = createPandaAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  fx,
  sound,
  notify,
  myTeam,
  isMp: () => !!mp,
  enemyRemotes,
  send: mpSend,
  friendlyFire: () => soloAgents.isDisoriented(),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  getJy: () => jy,
  getColliders: () => colliders,
  findPath: (from, goal) => findPath(from, goal, colliders),
  getArenaBounds: () => ({
    halfW: gameMode === 'gemgrab' ? GEM_HALF_W : gameMode === 'bounty' ? BOUNTY_HALF_W : gameMode === 'destraball' ? BALL_HALF_W : gameMode === 'hotzone' ? HZ_HALF_W : gameMode === 'volley' ? VOLLEY_HALF_W : gameMode === 'giftsteal' ? GIFT_HALF_W : gameMode === 'showdown' ? SD_HALF : 35,
    halfL: gameMode === 'gemgrab' ? GEM_HALF_L : gameMode === 'bounty' ? BOUNTY_HALF_L : gameMode === 'destraball' ? BALL_HALF_L : gameMode === 'hotzone' ? HZ_HALF_L : gameMode === 'volley' ? VOLLEY_HALF_L : gameMode === 'giftsteal' ? GIFT_HALF_L : gameMode === 'showdown' ? SD_HALF : 42,
  }),
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  getSdBoxes: getSdBoxesLocal,
  damageSdBox: damageSdBoxLocal,
  teleportPlayer: (tx, tz, ty = 0) => {
    camera.position.x = tx;
    camera.position.z = tz;
    jy = Math.max(0, ty);
    camera.position.y = jy + crouchHeight;
    vy = 0;
  },
  killMeta: buildKillMeta,
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = buildKillMeta({ head, wall: meta.wall, weapon: meta.weapon ?? 27, point: meta.point || b.g.position });
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ПАНДА', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageGen: (g, n) => playerHitBattery(g, n),
  onLifesteal: (healAmt) => {
    if (healAmt > 0 && applyPlayerHeal(healAmt, true)) {
      healFx.burst(0.5);
      sound('heal', null, 0.45);
    }
  },
  onHit: (killed) => {
    stats.hits++;
    sound(killed ? 'kill' : 'hitmark');
  },
});
const brockAgent = createBrockAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  fx,
  sound,
  notify,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  isGuest,
  enemyRemotes,
  send: mpSend,
  isDisoriented: () => soloAgents.isDisoriented(),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  groundAtRaw: (x, z, y) => groundAt(x, z, y),
  launchPlayer: (vx, launchVy, vz) => {
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    vy = onGround ? launchVy : Math.min(28, Math.max(vy, 0) * 0.35 + launchVy);
    onGround = false;
    blastVel.x += vx;
    blastVel.z += vz;
  },
  applyBotBlastImpulse: (b, imp) => {
    if (!b || !imp) return;
    dropDestraBallFor(`bot_${b.index}`, b.g.position.x, b.g.position.z);
    b.jumpVy = Math.max(b.jumpVy || 0, imp.vy);
    b.blastVx = (b.blastVx || 0) + imp.vx;
    b.blastVz = (b.blastVz || 0) + imp.vz;
  },
  hurtLocal: (dmg, by) => {
    if (bastionInvisTime > 0 || spawnInvuln > 0) return;
    hurtPlayer(dmg, by || 'brock_rocket');
  },
  damageBushesInRadius: (c, r, d, syncMp = true) => damageBushesRad(c, r, d, syncMp, true),
  damageSdBoxesInRadius: (c, r, d, syncMp = true) => damageSdBoxesRadLocal(c, r, d, syncMp),
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weapon || 'РАКЕТНИЦА', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head: false, ...(meta.kb ? { kb: [meta.kb.vx, meta.kb.vy, meta.kb.vz] } : {}), d: dir.toArray(), from: from.toArray(), kf: km });
      if (meta.hitFeedback) { stats.hits++; sound('hitmark'); }
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (meta.hitFeedback) { stats.hits++; sound(killed ? 'kill' : 'hitmark'); }
    if (killed) {
      creditKill(false);
      pushKillEvent({ killer: HEROES[hero]?.name || 'БРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, meta = {}) => {
    if (!r || !r.alive || r.invulnerable) return;
    mpSend({ t: 'dmg', ...(r.id ? { to: r.id } : {}), n, by: 'player', ...(meta.kb ? { kb: [meta.kb.vx, meta.kb.vy, meta.kb.vz] } : {}), kf: { weapon: meta.weapon || 'РАКЕТНИЦА', mods: {} } });
    if (meta.hitFeedback) { stats.hits++; sound('hitmark'); }
  },
  damageGen: (g, n) => playerHitBattery(g, n),
  onConsumeQ: () => {
    charge.consume();
    ability.active = 0;
    updateWeapon();
    updateAbilityHud();
  },
  onConsumeUlt: () => {
    ultCharge.consume();
    ultimate.active = BROCK_ULT_DURATION;
    selected = 25;
    updateWeapon();
    updateAbilityHud();
  },
  onUltRocketFired: (muzzlePos) => {
    recoil = Math.min(0.22, recoil + 0.11);
    if (muzzlePos) fx.flash(muzzlePos, 0xffaa33, 1.45, 0.08);
  },
  onDestroyWalls: (pos, radius, ownerIsLocal) => {
    destroyWallsAt(pos, radius, !!ownerIsLocal);
  },
});
const dinoHandBombVm = buildDinoHandBombViewmodel();
camera.add(dinoHandBombVm);
const dinodedAgent = createDinodedAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  myTeam,
  myId,
  isMp: () => !!mp,
  isGuest,
  remote: () => remote,
  remotes: allRemotes,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  groundAtRaw: (x, z, y) => groundAt(x, z, y),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  canSeeTarget: (from, to) => !visibility.blocked(from, to) && !smokeObscure(from, to),
  handBombVm: dinoHandBombVm,
  applyBlastImpulse: (imp) => {
    if (!imp) return;
    dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
    vy = onGround ? imp.vy : Math.min(28, Math.max(vy, 0) * 0.35 + imp.vy);
    onGround = false;
    blastVel.x += imp.vx;
    blastVel.z += imp.vz;
  },
  applyBotBlastImpulse: (b, imp) => {
    if (!b || !imp) return;
    dropDestraBallFor(`bot_${b.index}`, b.g.position.x, b.g.position.z);
    b.jumpVy = Math.max(b.jumpVy || 0, imp.vy);
    b.blastVx = (b.blastVx || 0) + imp.vx;
    b.blastVz = (b.blastVz || 0) + imp.vz;
  },
  damageMinionsInSphere: (c, r, fn, t) => necroAgent.damageMinionsInSphere(c, r, fn, t),
  onDestroyWalls: (pos, radius, ownerIsLocal) => destroyWallsAt(pos, radius, !!ownerIsLocal),
  onBushBlast: (c, r, d, skipSdBoxes = false) => damageBushesRad(c, r, d, true, skipSdBoxes),
  damageSdBoxesInRadius: (c, r, d, syncMp = true) => damageSdBoxesRadLocal(c, r, d, syncMp),
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ДИНАМИТ', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, ...(meta.kb ? { kb: [meta.kb.vx, meta.kb.vy, meta.kb.vz] } : {}), d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ДИНОДЕД', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (rid, n, wName, kb = null) => {
    mpSend({ t: 'dmg', ...(rid ? { to: rid } : {}), n, by: 'player', ...(kb ? { kb: [kb.vx, kb.vy, kb.vz] } : {}), kf: { weapon: wName || 'ДИНАМИТ', mods: {} } });
  },
  damageGen: (g, n) => playerHitBattery(g, n),
});
const dinodedChicken = createDinodedChicken({
  scene,
  camera,
  bots,
  generators,
  fx,
  sound,
  notify,
  myTeam,
  isMp: () => !!mp,
  enemyRemotes,
  send: mpSend,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  isBlockedPos: isBlockedBotPos,
  findPath: (from, goal) => findPath(from, goal, colliders),
  damageBushesInRadius: (c, r, d, syncMp = true) => damageBushesRad(c, r, d, syncMp, true),
  damageSdBoxesInRadius: (c, r, d, syncMp = true) => damageSdBoxesRadLocal(c, r, d, syncMp),
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ЦЫПЛЁНОК-КАМИКАДЗЕ', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ДИНОДЕД', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (rid, n, wName) => {
    mpSend({ t: 'dmg', ...(rid ? { to: rid } : {}), n, by: 'player', kf: { weapon: wName || 'ЦЫПЛЁНОК-КАМИКАДЗЕ', mods: {} } });
  },
  damageGen: (g, n) => playerHitBattery(g, n),
  hurtLocal: (dmg, by) => {
    if (bastionInvisTime > 0 || spawnInvuln > 0) return;
    hurtPlayer(dmg, by || 'dinoded_chicken');
  },
});
const icemageAgent = createIcemageAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  isGuest,
  remote: () => remote,
  remotes: allRemotes,
  send: mpSend,
  sound,
  fx,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  onChargeReady: (mode) => {
    updateWeapon();
    updateAbilityHud();
    notify(mode === 'q' ? 'АЙСМАГ · 6 СНЕЖКОВ ГОТОВЫ (ЗАЖАТЬ ЛКМ — ЗАПУСК И РУЛЬ)' : 'АЙСМАГ · ГИГАНТСКИЙ СНЕЖОК ГОТОВ (ЗАЖАТЬ ЛКМ — ЗАПУСК)');
  },
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'СНЕЖНАЯ СФЕРА', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, slow: meta.slow || 0, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'АЙСМАГ', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (rid, n, wName, slow = 0) => {
    mpSend({ t: 'dmg', ...(rid ? { to: rid } : {}), n, by: slow > 0 ? 'icemage_ult' : 'player', slow, kf: { weapon: wName || 'СНЕЖНАЯ СФЕРА', mods: {} } });
  },
  damageGen: (g, n) => playerHitBattery(g, n),
  damageSdBox: damageSdBoxLocal,
});
const tesakAgent = createTesakAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  myTeam,
  myId,
  isMp: () => !!mp,
  isGuest,
  remotes: allRemotes,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y), topAt(x, z, y)),
  isBlockedBotPos,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  canSeeTarget: (from, to) => !visibility.blocked(from, to),
  healLocal: (n) => {
    if (applyPlayerHeal(n)) {
      healFx.burst(0.85);
      sound('heal', null, 0.55);
    }
  },
  onCameraKick: (amt) => {
    recoil = Math.min(0.24, recoil + amt);
  },
  onTargetDisplaced: dropDestraBallFor,
  applyBotBlastImpulse: (b, imp) => {
    if (!b || !imp) return;
    dropDestraBallFor(`bot_${b.index}`, b.g.position.x, b.g.position.z);
    b.jumpVy = Math.max(b.jumpVy || 0, imp.vy);
    b.blastVx = (b.blastVx || 0) + imp.vx;
    b.blastVz = (b.blastVz || 0) + imp.vz;
  },
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'КУЛАКИ', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head: false, slow: meta.slow || 0, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(false);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ТЕСАК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, wName, kb = null, slow = 0) => {
    mpSend({ t: 'dmg', ...(r?.id ? { to: r.id } : {}), n, by: slow > 0 ? 'tesak_hook' : 'player', ...(slow > 0 ? { slow } : {}), ...(kb ? { kb } : {}), kf: { weapon: wName || 'КУЛАКИ', mods: {} } });
  },
  damageGenerator: (g, n) => playerHitBattery(g, n),
  damageSdBox: damageSdBoxLocal,
  damageSdBoxesInRadius: damageSdBoxesRadLocal,
  getSdBoxes: getSdBoxesLocal,
  onDestroyWalls: (pos, radius, ownerIsLocal) => destroyWallsAt(pos, radius, !!ownerIsLocal),
  damageBushesInRadius: (c, r, d, syncMp = true) => damageBushesRad(c, r, d, syncMp, true),
});
const mortisAgent = createMortisAgent({
  scene,
  camera,
  solids,
  bots,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  isGuest,
  enemyRemotes,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  setJy: (y) => { jy = y; vy = 0; onGround = true; },
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y)),
  isBlockedPos: isBlockedBotPos,
  isBotInvulnerable: (b) => (b.shield || 0) > 0 || !!b.invulnerable,
  wallBlocked: (a, b) => visibility.blocked(a, b),
  smokeObscure,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  onBushBlast: (c, r, d, skipSdBoxes = false) => damageBushesRad(c, r, d, true, skipSdBoxes),
  healLocal: (n) => {
    if (applyPlayerHeal(n)) {
      healFx.burst(1.1);
      sound('heal', null, 0.72);
    }
  },
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ЛОПАТА', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'МОРТИС', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, meta = {}) => {
    if (!r?.id) return;
    mpSend({ t: 'dmg', to: r.id, n, by: 'player', kf: { weapon: meta.weaponName || 'ЛОПАТА', mods: {} } });
  },
  damageSdBox: damageSdBoxLocal,
  getSdBoxes: getSdBoxesLocal,
});
const barrelAgent = createBarrelAgent({
  scene,
  camera,
  bots,
  myTeam,
  isShowdown: () => gameMode === 'showdown',
  isMp: () => !!mp,
  isGuest,
  enemyRemotes,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  isBlockedPos: isBlockedBotPos,
  isWallBlocked: isWallBlockedNoWater,
  isOnWater: (x, z) => isOnWaterAt(x, z, PR),
  pushOutOfWater: (x, z) => findSafeDrySpot(x, z, PR),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  onTargetDisplaced: dropDestraBallFor,
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'БОЧОНОК-ТАРАН', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head, slow: meta.stun || 0, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from);
    if (killed) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'БОЧОНОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, meta = {}) => {
    if (!r?.id) return;
    mpSend({ t: 'dmg', to: r.id, n, by: 'player', slow: meta.stun || 0, stun: meta.stun || 0, kf: { weapon: meta.weaponName || 'БОЧОНОК-ТАРАН', mods: {} } });
  },
});
const alchemistAgent = createAlchemistAgent({
  scene,
  camera,
  solids,
  bots,
  generators,
  myTeam,
  myId,
  isMp: () => !!mp,
  isGuest,
  remotes: allRemotes,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y), topAt(x, z, y)),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  onDrinkPotion: (kind, dur) => {
    const meta = ALCH_POTION_META[kind] || ALCH_POTION_META.speed;
    if (kind === 'speed') alchPotion.speed = Math.max(alchPotion.speed, dur);
    else if (kind === 'fury') alchPotion.fury = Math.max(alchPotion.fury, dur);
    else if (kind === 'iron') {
      alchPotion.iron = Math.max(alchPotion.iron, dur);
      alchPotion.shield = ALCH_POTION_IRON_SHIELD;
    }
    healFx.burst(1.1);
    sound('heal', null, 0.9);
    updateStatusHud();
    notify(`ВЫПИТО ${meta.name} (${meta.desc} · ${Math.round(dur)} С)!`);
  },
  onBotDrinkPotion: (b, kind, dur) => {
    if (!b?.alive) return;
    if (kind === 'speed') b.potionSpeedTime = Math.max(b.potionSpeedTime || 0, dur);
    else if (kind === 'fury') b.potionFuryTime = Math.max(b.potionFuryTime || 0, dur);
    else if (kind === 'iron') {
      b.potionIronTime = Math.max(b.potionIronTime || 0, dur);
      b.necroShield = Math.max(b.necroShield || 0, ALCH_POTION_IRON_SHIELD);
    }
    sound('heal', b.g.position, 0.65);
    fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'battery', 16, 3.2);
  },
  hurtLocal: (n, by) => (skyeAgent.isWolfActive() ? skyeAgent.damageLocalWolf(n) : hurtPlayer(n, by)),
  healLocal: (n) => {
    if (applyPlayerHeal(n)) {
      healFx.burst(0.8);
      sound('heal', null, 0.55);
    }
  },
  healBot: (b, n) => {
    if (!b?.alive) return;
    const maxHp = b.maxHealth || 150;
    b.health = Math.min(maxHp, b.health + n);
    if (b.fg) {
      b.fg.scale.x = Math.max(0, b.health / maxHp);
      b.fg.position.x = -(1 - b.health / maxHp) * 0.48;
    }
  },
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'ПОСОХ АЛХИМИКА', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head: !!head, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from, !!meta.dot);
    if (killed) {
      creditKill(!!head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'АЛХИМИК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  damageRemote: (r, n, wName, head = false) => {
    mpSend({ t: 'dmg', ...(r?.id ? { to: r.id } : {}), n, by: 'player', kf: { weapon: wName || 'ПОСОХ АЛХИМИКА', mods: { head: !!head } } });
  },
  healRemote: (r, n) => {
    if (mp && r?.id) mpSend({ t: 'alchEffect', to: r.id, kind: 'heal', perTick: n, ticks: 1, dur: 0.1, weapon: 'ПОСОХ АЛХИМИКА' });
  },
  damageGenerator: (g, n) => playerHitBattery(g, n),
  damageSdBox: damageSdBoxLocal,
  damageSdBoxesInRadius: damageSdBoxesRadLocal,
});
const heroEAbilities = createHeroEAbilities({
  scene,
  camera,
  solids,
  bots,
  myTeam,
  myId,
  isMp: () => !!mp,
  isGuest,
  send: mpSend,
  sound,
  fx,
  notify,
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(0, groundAt(x, z, y), topAt(x, z, y)),
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  hurtLocal: (n, by) => (skyeAgent.isWolfActive() ? skyeAgent.damageLocalWolf(n) : hurtPlayer(n, by)),
  healLocal: (n) => {
    if (applyPlayerHeal(n, true)) {
      healFx.burst(0.95);
      sound('heal', null, 0.72);
      return true;
    }
    return false;
  },
  healBot: (b, n) => {
    if (!b?.alive) return;
    const maxHp = b.maxHealth || 150;
    b.health = Math.min(maxHp, b.health + n);
    if (b.fg) {
      b.fg.scale.x = Math.max(0, b.health / maxHp);
      b.fg.position.x = -(1 - b.health / maxHp) * 0.48;
    }
  },
  damageBot: (b, n, head, dir, from, meta = {}) => {
    const km = { weapon: meta.weaponName || 'АБИЛКА', mods: { head: !!head } };
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n, head: false, d: dir.toArray(), from: from.toArray(), kf: km });
      return false;
    }
    const killed = hurtBot(b, n, dir, from, !!meta.dot);
    if (killed) {
      creditKill(false);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
    }
    return killed;
  },
  onVoltReturnComplete: (finalPos, finalYaw, restoreFullHp) => {
    jy = finalPos.y;
    camera.position.set(finalPos.x, jy + crouchHeight, finalPos.z);
    camera.rotation.y = finalYaw;
    vy = 0;
    onGround = true;
    blastVel.set(0, 0, 0);
    if (restoreFullHp) {
      hp = playerMaxHp();
      updateHp();
      healFx.burst(1.2);
    }
    document.querySelector('#voltTransit').style.display = 'none';
    gun.visible = !scoped || (hero === 'bastion' && selected === 1) || selected === 6;
    fx.flash(finalPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xffd84a, 2.6, 0.35);
    sound('voltWarp', null, 0.9);
    notify(restoreFullHp ? 'ВОЛЬТ · ВОЗРОЖДЁН В ЖЁЛТОМ КОЛЬЦЕ!' : 'ВОЛЬТ · ВОЗВРАЩЁН В ЖЁЛТОЕ КОЛЬЦО!');
    updateAbilityHud();
  },
});
const applyNovaSectorHitLocal = ({ launchVy = 11.5, stun = 0, deaf = 3.0, ally = false }) => {
  if (deadT > 0 || ended || transit.active || heroEAbilities.isVoltReturning()) return;
  dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
  vy = Math.max(vy, launchVy);
  onGround = false;
  if (stun > 0) {
    ability.slow = Math.max(ability.slow, stun);
  }
  if (deaf > 0) {
    novaDeafTime = Math.max(novaDeafTime, deaf);
    setHearing(0.16);
    sound('concussionRing', null, 0.95, { bypassHearing: true });
  }
  updateStatusHud();
  notify(ally ? 'НОВА · ПОДБРОС И ОГЛУШЕНИЕ (ЗВОН 3 С)!' : 'НОВА · ПОДБРОС + СТАН + ЗВОН В УШАХ (3 С)!');
};
const heroEAbilities2 = createHeroEAbilities2({
  scene,
  camera,
  solids,
  bots,
  fx,
  sound,
  notify,
  onTargetDisplaced: dropDestraBallFor,
  myTeam,
  isGuest,
  isMp: () => !!mp,
  send: mpSend,
  playerAlive: () => started && !ended && deadT <= 0 && hp > 0 && !transit.active && !heroEAbilities.isVoltReturning(),
  getJy: () => jy,
  groundAt: (x, z, y) => Math.max(groundAt(x, z, y), topAt(x, z, y)),
  isBlockedBotPos: (x, z, y) => isBlockedBotPos(x, z, y),
  blockedByBarrier: (a, b, t) => heroEAbilities.blockedByBarrier(a, b, t),
  botOf,
  isRemoteMesh,
  remoteOfMesh,
  hittableRemoteMeshes,
  enemyRemotes,
  getAllRemotes: allRemotes,
  damageSdBox: damageSdBoxLocal,
  getExtraLaserTargets: () => [
    ...necroAgent.minionRoots(myTeam()),
    ...engineerStations.meshes(myTeam()),
    ...heroUltimates.jetMissileMeshes(myTeam()),
    ...kuferAgent.anchorMeshes(myTeam()),
    ...skyeAgent.remoteWolfMeshes(myTeam()),
    ...skyeAgent.jellyMeshes(myTeam()),
    ...dinodedChicken.getTargetMeshes(myTeam()),
    ...turrets.meshes(),
    ...expansion.deviceMeshes(),
    ...generators.filter((g) => g.health > 0).map((g) => g.g),
  ],
  isExtraLaserObject: (obj) => !!(obj.userData?.engStation || obj.userData?.jetMissile || obj.userData?.kuferAnchor || obj.userData?.skyeWolf || obj.userData?.skyeJelly || obj.userData?.dinoChickenHitbox || obj.userData?.necroMinion || obj.userData?.turret || obj.userData?.revealDevice || generators.find((g) => g.g === obj || g.g.getObjectById(obj.id))),
  handleExtraLaserHit: (obj, dmg, point) => {
    if (obj.userData?.sdBox) { showdownMode.damageBox(obj.userData.sdBox, dmg * (showdownMode.getStatMultipliers(localUid()).dmgMul || 1)); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.dinoChickenHitbox) { dinodedChicken.damageTarget(obj, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
if (obj.userData?.engStation) { engineerStations.damage(obj.userData.engStation, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.jetMissile) { heroUltimates.damageJetMissile(obj.userData.jetMissile, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.kuferAnchor) { kuferAgent.damageAnchor(obj.userData.kuferAnchor, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.skyeWolf) { skyeAgent.damageRemoteWolf(dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.skyeJelly) { skyeAgent.damageJelly(obj.userData.skyeJelly, dmg); return true; }
    if (obj.userData?.necroMinion) { necroAgent.damageMinion(obj.userData.necroMinion, obj.userData.isHead ? dmg * 2 : dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.turret) { turrets.damage(obj.userData.turret, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    if (obj.userData?.revealDevice) { expansion.damageDevice(obj.userData.revealDevice, dmg); fx.sparks(point, null, 'bot', 8, 3); return true; }
    const gen = generators.find((g) => g.g === obj || g.g.getObjectById(obj.id));
    if (gen) { playerHitBattery(gen, dmg); fx.batteryHit(point); return true; }
    return false;
  },
  onBushSegment: (a, b, d) => damageBushesSeg(a, b, d),
  onBushBlast: (c, r, d, skipSdBoxes = false) => damageBushesRad(c, r, d, true, skipSdBoxes),
  hurtLocal: (dmg, by) => hurtPlayer(dmg, by),
  damageBot: (b, dmg, head, dir, fromPos, meta = {}) => {
    const km = buildKillMeta({ head: !!head, wall: false, weaponName: meta.weaponName || 'СПОСОБНОСТЬ', point: b.g.position });
    if (isGuest()) {
      mpSend({ t: 'hb', i: b.index, n: dmg, head: !!head, d: (dir || new THREE.Vector3(0, 1, 0)).toArray(), from: (fromPos || camera.position).toArray(), kf: km });
      sound('hitmark');
      return false;
    }
    const killed = hurtBot(b, dmg, dir || new THREE.Vector3(0, 1, 0), fromPos || camera.position, false);
    if (killed) {
      creditKill(!!head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
      sound('kill');
    } else {
      sound('hitmark');
    }
    return killed;
  },
  damageRemote: (rem, dmg, meta = {}) => {
    if (!rem || !rem.alive || rem.invulnerable) return;
    const km = buildKillMeta({ head: !!meta.head, wall: false, weaponName: meta.weaponName || 'СПОСОБНОСТЬ', point: meta.point || rem.eye });
    mpSend({ t: 'dmg', to: rem.id, n: dmg, by: 'player', kf: km });
    sound('hitmark');
  },
  onNovaSectorHit: applyNovaSectorHitLocal,
});
const gemGrab = createGemGrabMode({
  scene, camera, bots, fx, sound, notify, myTeam, myId, isGuest, send: mpSend, remote: () => remote, remotes: allRemotes,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  needsHeal: () => hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  onPickBoost: (p) => pickTunnelBoost(p),
});
const bountyMode = createBountyMode({
  scene, camera, bots, fx, sound, notify, myTeam, localUid, isGuest, send: mpSend, remote: () => remote, remotes: allRemotes,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  needsHeal: () => hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  teleportLocal: (x, z) => {
    camera.position.x = x;
    camera.position.z = z;
    camera.position.y = 1.7;
    jy = 0;
    vy = 0;
    blastVel.set(0, 0, 0);
    playerPull = null;
    fx.flash(camera.position.clone(), 0xffd700, 1.9, 0.32);
    sound('voltBlink', null, 0.9);
    notify('ТЕЛЕПОРТ!');
  },
});
const destraballMode = createDestraballMode({
  scene, camera, bots, fx, sound, notify, myTeam, localUid, isGuest, send: mpSend, remote: () => remote, remotes: allRemotes,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  needsHeal: () => hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  wallBlocked: (a, b) => visibility.blocked(a, b),
  nameOfUid: (uid) => {
    if (!uid) return 'Игрок';
    if (uid === localUid()) {
      const n = (mp?.name || document.querySelector('#lobbyName')?.value || '').trim();
      return n || 'Игрок';
    }
    for (const r of allRemotes()) {
      if (r?.id === uid) return (r.name || 'Игрок').trim() || 'Игрок';
    }
    for (const b of bots) {
      if (`bot_${b.index}` === uid) {
        if (b.heroBot === 'barley') return 'Бот Барлей';
        if (b.heroBot === 'nova') return 'Бот Нова';
        if (b.heroBot === '6luX4') return 'Бот 6luX4';
        if (b.heroBot === 'bibi') return 'Бот Биби';
        return `Бот ${b.index + 1}`;
      }
    }
    return 'Игрок';
  },
  onRoundReset: () => {
    for (const b of bots) spawn(b);
    respawnPlayer();
  },
});
let playerSpringFlight = null;
let playerWaterHop = null;
let tesakPostHookWaterSafe = 0;
let springFallSafe = false;
let waterSplashCd = 0;
function triggerTesakWaterHop(fromX, fromY, fromZ) {
  if (!isOnWaterAt(fromX, fromZ, PR)) return false;
  const dry = findSafeDrySpot(fromX, fromZ, PR);
  if (!dry) return false;
  const startY = Math.max(0, fromY || 0);
  const dist = Math.hypot(dry.x - fromX, dry.z - fromZ);
  playerWaterHop = {
    sx: fromX,
    sy: startY,
    sz: fromZ,
    tx: dry.x,
    ty: 0,
    tz: dry.z,
    peakH: startY + Math.min(2.1, 1.05 + dist * 0.16),
    elapsed: 0,
    duration: THREE.MathUtils.clamp(0.28 + dist * 0.048, 0.28, 0.58),
  };
  springFallSafe = true;
  tesakPostHookWaterSafe = 0;
  onGround = false;
  footTimer = 0;
  vy = 0;
  blastVel.set(0, 0, 0);
  sound('jump', null, 0.72);
  fx.sparks(new THREE.Vector3(fromX, 0.25, fromZ), null, 'heal', 12, 3.8);
  return true;
}
const hotzoneMode = createHotZoneMode({
  scene, camera, bots, fx, sound, notify, myTeam, localUid, isGuest, isMp: () => !!mp, send: mpSend, remote: () => remote, remotes: allRemotes,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  getLocalFeetY: () => jy,
  needsHeal: () => hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  onLaunchLocal: (cfg) => {
    playerSpringFlight = { ...cfg, elapsed: 0 };
    springFallSafe = true;
    onGround = false;
    footTimer = 0;
    vy = 0;
    blastVel.set(0, 0, 0);
    playerPull = null;
    sound('springFlight', null, 0.92);
    notify('ПРУЖИНА · ПОЛЁТ К ЗОНЕ!');
  },
  onLaunchBot: (b, cfg) => {
    b.springFlight = { ...cfg, elapsed: 0 };
    b.footDistance = 0;
    b.path = [];
    b.repath = 0.25;
    sound('springFlight', b.g.position, 0.72);
  },
});
const volleyMode = createVolleyMode({
  scene,
  camera,
  bots,
  remotes: allRemotes,
  myTeam,
  localUid,
  isGuest,
  sound,
  fx,
  notify,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  needsHeal: () => hp > 0 && hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  nameOfUid: (uid) => {
    if (!uid) return 'Игрок';
    if (uid === localUid()) {
      const n = (mp?.name || document.querySelector('#lobbyName')?.value || '').trim();
      return n || 'Игрок';
    }
    for (const r of allRemotes()) {
      if (r?.id === uid) return (r.name || 'Игрок').trim() || 'Игрок';
    }
    for (const b of bots) {
      if (`bot_${b.index}` === uid) {
        const hName = b.heroBot && HEROES[b.heroBot]?.name;
        return hName ? `Бот ${hName}` : `Бот ${b.index + 1}`;
      }
    }
    return 'Игрок';
  },
  onRoundReset: () => {
    // Full new-round respawn: every bot and player respawns at their spawn point with MAXIMUM HP!
    for (const b of bots) spawn(b);
    respawnPlayer();
  },
  onLocalGasDamage: (dmg) => {
    if (bastionInvisTime > 0 || spawnInvuln > 0) return;
    hurtPlayer(dmg, 'alch_smoke');
  },
  onBotGasDamage: (b, dmg) => {
    if (!b?.alive || (b.shield || 0) > 0) return;
    hurtBot(b, dmg, new THREE.Vector3(0, 1, 0), b.g.position);
  },
  onMatchEnd: (win, reason) => endGame(win, reason),
});
const giftMode = createGiftMode({
  scene,
  camera,
  bots,
  remotes: allRemotes,
  myTeam,
  localUid,
  isGuest,
  send: mpSend,
  sound,
  fx,
  notify,
  playerAlive: () => started && !ended && hp > 0 && deadT <= 0 && !transit.active,
  needsHeal: () => hp > 0 && hp < playerMaxHp(),
  onPickMedkit: (p) => pickMedkit(p),
  onMatchEnd: (win, reason) => endGame(win, reason),
});
let sdEliminated = false;
let sdSpectateIdx = 0;
let sdSpectatedObj = null;
let sdSpectatedMeta = null;
const specCam = { uid: null, x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0, initialized: false };
let lastSpecRenderAt = 0;
let sdTotalFighters = 0;
let sdMyPlacement = 0;
let sdMySpawnIdx = 0;
let sdSpawnOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
let sdRegenFxT = 0;
function resetMatchTransientState() {
  clearAllReloads();
  ammo.forEach((_, i) => (ammo[i] = weaponCapacity(i)));
  boltTime = 0;
  lastShot = 0;
  recoil = 0;
  bulldogBurstLeft = 0;
  bulldogBurstTimer = 0;
  mouseHeld = false;
  scopeHeld = false;
  setScope(false);
  setJet(false);
  while (drops.length) scene.remove(drops.pop().o);
  while (abilityWaves.length) {
    const w = abilityWaves.pop();
    scene.remove(w.ring);
    w.ring.geometry?.dispose?.();
    w.ring.material?.dispose?.();
  }
  botHealWaves.length = 0;
  soundPings.length = 0;
  myDamagers.clear();
  scoreboard.clear();
  mpShots.length = 0;
  killfeed.clear();
  fx.clearDebris?.();
  flashbang?.clearPlayer?.();
  healFx?.clear?.();
  speedFx?.clear?.();
  specCam.initialized = false;
  specCam.uid = null;
  sdSpectatedMeta = null;
  playerWaterHop = null;
  tesakPostHookWaterSafe = 0;
  sdCombatChargeBoostT = 0;
  restoreSdSpectatedVisual();
  for (const sel of ['#sdDeathCenter', '#ballGoalBanner', '#volleyGoalBanner', '#gemBigTimer', '#gemCountdownSplash']) {
    const el = document.querySelector(sel);
    if (el) el.style.display = 'none';
  }
}
function shuffleSpawnOrder(n = 10) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}
function syncReturnLobbyButtons() {
  const pauseBtn = document.querySelector('#pauseReturnLobby');
  const resBtn = document.querySelector('#resultReturnLobby');
  const deathBtn = document.querySelector('#sdDeathLobbyBtn');
  const specBtn = document.querySelector('#specLobbyBtn');
  const isNet = !!(mp || link);
  const label = isNet ? 'В СЕТЕВОЕ ЛОББИ' : 'В ЛОББИ';
  const showInPause = !!started;
  const showInRes = true;
  if (pauseBtn) {
    pauseBtn.textContent = label;
    pauseBtn.style.display = showInPause ? 'block' : 'none';
  }
  if (resBtn) {
    resBtn.textContent = label;
    resBtn.style.display = showInRes ? 'inline-flex' : 'none';
  }
  if (deathBtn) deathBtn.textContent = label;
  if (specBtn) specBtn.textContent = label;
}
function returnToNetworkLobby(fromNet = false) {
  const isNet = !!(mp || link);
  const activeNet = (mp || link)?.net;
  resetMatchTransientState();
  started = false;
  ended = false;
  paused = false;
  sdEliminated = false;
  deadT = 0;
  wallDestroyer?.reset?.(gameMode === 'classic');
  brockAgent?.reset?.();
  pandaAgent?.reset?.();
  dinodedChicken?.reset?.();
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch {}
  showdownMode?.deactivate?.();
  hotzoneMode?.deactivate?.();
  volleyMode?.deactivate?.();
  giftMode?.deactivate?.();
  destraballMode?.deactivate?.();
  bountyMode?.deactivate?.();
  gemGrab?.deactivate?.();
  for (const nm of ['HotZoneArena', 'DestraballStadium', 'BountyDesertArena']) {
    const ar = scene.getObjectByName(nm);
    if (ar) ar.visible = false;
  }
  gameMode = null;
  for (const b of bots) scene.remove(b.g);
  bots.length = 0;
  for (const r of remotes.values()) r.dispose?.();
  remotes.clear();
  syncPrimaryRemote();
  mp = null;
  for (const sel of ['#pause', '#result', '#spectatorHud', '#sdDeathCenter', '#showdownHud', '#gemHud', '#bountyHud', '#ballHud', '#hotzoneHud', '#volleyHud', '#weaponSlots', '#mortisBar', '#fadeProwlerBar', '#novaDebuff']) {
    const el = document.querySelector(sel);
    if (el) el.style.display = 'none';
  }
  deathEl.style.display = 'none';
  stopBattleMusic();
  if (isNet) {
    if (!fromNet && activeNet) activeNet.send({ t: 'returnLobby' });
    const introEl = document.querySelector('#intro');
    if (introEl) introEl.style.display = 'none';
    renderLobbyRoom();
    lobby.style.display = 'grid';
  } else {
    // Return directly to the Solo Lobby (#intro) keeping selected mode, hero & 10-slot bot count!
    document.querySelector('#intro').style.display = 'grid';
    setModeViewOpen(false);
    renderSdSoloSlots();
    renderModeMapPreview();
    mountHeroPreview(menuHero);
    startMenuMusic();
  }
}
function restoreSdSpectatedVisual() {
  if (!sdSpectatedObj) return;
  sdSpectatedObj.spectatedHidden = false;
  if (sdSpectatedObj.g) sdSpectatedObj.g.visible = !!sdSpectatedObj.alive;
  sdSpectatedObj = null;
}
function sampleBotSpectatorPose(b, nowMs, delayMs = 115) {
  const buf = b.snapBuf;
  if (isGuest() && Array.isArray(buf) && buf.length >= 2) {
    const renderT = nowMs - delayMs;
    let i0 = 0;
    while (i0 + 1 < buf.length && buf[i0 + 1].t <= renderT) i0++;
    const a = buf[i0];
    const c = buf[Math.min(buf.length - 1, i0 + 1)];
    const u = THREE.MathUtils.clamp((renderT - a.t) / Math.max(1, c.t - a.t), 0, 1);
    const yawA = a.ry + Math.PI, yawC = c.ry + Math.PI;
    const dYaw = Math.atan2(Math.sin(yawC - yawA), Math.cos(yawC - yawA));
    return {
      x: a.x + (c.x - a.x) * u,
      y: a.y + (c.y - a.y) * u + 1.62,
      z: a.z + (c.z - a.z) * u,
      yaw: yawA + dYaw * u,
      pitch: 0,
      hp: Math.max(1, Math.round(c.hp)),
    };
  }
  return {
    x: b.g.position.x,
    y: b.g.position.y + (b.jumpY || 0) + 1.62,
    z: b.g.position.z,
    yaw: b.g.rotation.y + Math.PI,
    pitch: 0,
    hp: Math.max(1, Math.round(b.health)),
  };
}
function applyShowdownSpectatorCamera(dt = 0.016) {
  if (gameMode !== 'showdown' || !sdEliminated || !started || ended) return;
  gun.visible = false;
  const nowMs = performance.now();
  const aliveTargets = [];
  if (mp) {
    for (const r of allRemotes()) {
      if (r?.alive && (r.eye || r.g)) {
        const pose = typeof r.sampleSpectatorPose === 'function'
          ? r.sampleSpectatorPose(nowMs, 115)
          : {
              x: (r.eye || r.g.position).x,
              y: Math.max(1.55, r.eye?.y || 1.7),
              z: (r.eye || r.g.position).z,
              yaw: r.target?.ry ?? ((r.g?.rotation?.y || 0) - Math.PI),
              pitch: r.target?.pi || 0,
              hp: Math.max(1, Math.round(r.target?.hp || 100)),
            };
        aliveTargets.push({
          uid: r.id,
          team: r.team || `sd_${r.id}`,
          obj: r,
          name: r.name || r.id,
          hero: HEROES[r.hero]?.name || r.hero || 'Боец',
          ...pose,
        });
      }
    }
  }
  for (const b of bots) {
    if (b?.alive) {
      const pose = sampleBotSpectatorPose(b, nowMs, 115);
      aliveTargets.push({
        uid: `bot_${b.index}`,
        team: b.team || `sd_bot_${b.index}`,
        obj: b,
        name: b.heroBot ? `Бот ${HEROES[b.heroBot]?.name || b.heroBot}` : `Бот #${b.index + 1}`,
        hero: HEROES[b.heroBot]?.name || 'Бот',
        ...pose,
      });
    }
  }
  if (aliveTargets.length > 0) {
    const tgt = aliveTargets[sdSpectateIdx % aliveTargets.length];
    const switched = sdSpectatedObj !== tgt.obj || !specCam.initialized || specCam.uid !== tgt.uid;
    if (sdSpectatedObj !== tgt.obj) {
      restoreSdSpectatedVisual();
      sdSpectatedObj = tgt.obj;
    }
    if (sdSpectatedObj) {
      sdSpectatedObj.spectatedHidden = true;
      if (sdSpectatedObj.g) sdSpectatedObj.g.visible = false;
      if (sdSpectatedObj.hp) sdSpectatedObj.hp.visible = false;
      if (sdSpectatedObj.stunSpot) sdSpectatedObj.stunSpot.visible = false;
      if (sdSpectatedObj.spawnShieldDome) sdSpectatedObj.spawnShieldDome.visible = false;
      expansion?.clearReveal?.(sdSpectatedObj);
    }
    if (switched || Math.hypot(tgt.x - specCam.x, tgt.z - specCam.z) > 8) {
      specCam.uid = tgt.uid;
      specCam.x = tgt.x;
      specCam.y = tgt.y;
      specCam.z = tgt.z;
      specCam.yaw = tgt.yaw;
      specCam.pitch = tgt.pitch;
      specCam.initialized = true;
    } else {
      const safeDt = Math.max(0.001, Math.min(dt, 0.08));
      const posK = 1 - Math.exp(-safeDt * 18);
      const angK = 1 - Math.exp(-safeDt * 15);
      specCam.x += (tgt.x - specCam.x) * posK;
      specCam.y += (tgt.y - specCam.y) * posK;
      specCam.z += (tgt.z - specCam.z) * posK;
      const dYaw = Math.atan2(Math.sin(tgt.yaw - specCam.yaw), Math.cos(tgt.yaw - specCam.yaw));
      specCam.yaw += dYaw * angK;
      specCam.pitch += (tgt.pitch - specCam.pitch) * angK;
    }
    camera.position.set(specCam.x, specCam.y, specCam.z);
    camera.rotation.set(specCam.pitch, specCam.yaw, 0);
    if (!sdSpectatedMeta) {
      sdSpectatedMeta = { uid: tgt.uid, team: tgt.team, obj: tgt.obj, pos: new THREE.Vector3(), yaw: 0, pitch: 0 };
    }
    sdSpectatedMeta.uid = tgt.uid;
    sdSpectatedMeta.team = tgt.team;
    sdSpectatedMeta.obj = tgt.obj;
    sdSpectatedMeta.pos.set(specCam.x, specCam.y, specCam.z);
    sdSpectatedMeta.yaw = specCam.yaw;
    sdSpectatedMeta.pitch = specCam.pitch;
    const snEl = document.querySelector('#specTargetName');
    const siEl = document.querySelector('#specTargetInfo');
    if (snEl) snEl.textContent = tgt.name;
    if (siEl) siEl.textContent = `⚡ ${showdownMode.getCubes(tgt.uid)} · ♥ ${tgt.hp} HP`;
  } else {
    sdSpectatedMeta = null;
    specCam.initialized = false;
    restoreSdSpectatedVisual();
  }
}
const showdownMode = createShowdownMode({
  scene,
  camera,
  bots,
  remotes: allRemotes,
  localUid,
  isGuest,
  send: mpSend,
  sound,
  fx,
  notify,
  playerAlive: () => started && !ended && !sdEliminated && hp > 0 && deadT <= 0 && !transit.active,
  onBoxesChanged: () => {
    if (gameMode === 'showdown') {
      const geo = showdownMode.getArenaGeometry();
      solids.length = 0;
      solids.push(...geo.solids);
      colliders.length = 0;
      colliders.push(...geo.colliders);
      visibility = makeVisibilityQuery(solids);
    }
  },
  onCubePicked: (uid, newCount) => {
    if (uid === localUid()) {
      const base = (hero === 'bibi' || hero === 'tesak' || hero === 'mortis' || hero === 'barrel' || hero === 'dinoded' ? 350 : PLAYER_MAX_HP) + (hero === 'pulse' ? pulseBonusMaxHp : 0);
      const bonusHp = Math.round(base * SD_CUBE_BONUS);
      hp = Math.min(playerMaxHp(), hp + bonusHp);
      updateHp();
      healFx.burst(0.9);
      sound('gemPickup', null, 0.95);
      notify(`⚡ БАНКА УСИЛЕНИЯ ×${newCount} (+${Math.round(newCount * SD_CUBE_BONUS * 100)}% HP / УРОН / ХИЛ)!`);
    } else if (typeof uid === 'string' && uid.startsWith('bot_')) {
      const b = bots[Number(uid.slice(4))];
      if (b?.alive) {
        const baseMax = b.baseMaxHealth || b.maxHealth || PLAYER_MAX_HP;
        b.baseMaxHealth = baseMax;
        b.maxHealth = Math.round(baseMax * (1 + newCount * SD_CUBE_BONUS));
        b.health = Math.min(b.maxHealth, b.health + Math.round(baseMax * SD_CUBE_BONUS));
        b.fg.scale.x = Math.max(0.001, b.health / b.maxHealth);
        b.fg.position.x = -(1 - b.health / b.maxHealth) * 0.48;
      }
    }
  },
  onLocalPoisonDamage: (dmg) => {
    if (bastionInvisTime > 0 || spawnInvuln > 0) return;
    hurtPlayer(dmg, 'alch_smoke');
  },
  onBotPoisonDamage: (b, dmg) => {
    if (!b?.alive || (b.shield || 0) > 0) return;
    hurtBot(b, dmg, new THREE.Vector3(0, 1, 0), b.g.position, true, 'poison', 'poison');
  },
});
let classicArenaSnapshot = null;
function captureClassicArenaOnce() {
  if (classicArenaSnapshot) return;
  const keepSet = new Set([camera]);
  for (const b of bots) keepSet.add(b.g);
  for (const r of remotes.values()) if (r?.g) keepSet.add(r.g);
  if (remote?.g) keepSet.add(remote.g);
  const brawlNames = new Set(['HotZoneArena', 'VolleyBrawlArena', 'GiftStealArena', 'ShowdownArena', 'DestraballStadium', 'BountyDesertArena', 'HardRockMineArena']);
  const genMeshSet = new Set();
  for (const gen of generators) {
    if (gen.g) genMeshSet.add(gen.g);
    if (gen.debris) genMeshSet.add(gen.debris);
  }
  const childrenVis = [];
  for (const ch of scene.children) {
    if (keepSet.has(ch) || ch.isLight || brawlNames.has(ch.name) || ch.userData?.keepInAllModes || genMeshSet.has(ch)) continue;
    childrenVis.push({ obj: ch, visible: ch.visible });
  }
  classicArenaSnapshot = {
    childrenVis,
    solids: [...solids],
    colliders: [...colliders],
    tunnelWalls: [...tunnelWalls],
    riverBlocks: [...riverBlocks],
    gateBlocksRed: [...gateBlocks.red],
    gateBlocksBlue: [...gateBlocks.blue],
    roofTops: [...roofTops],
    generators: [...generators],
  };
}
function restoreClassicArena() {
  gameMode = 'classic';
  wallDestroyer?.reset?.(true);
  brockAgent?.reset?.();
  pandaAgent?.reset?.();
  dinodedChicken?.reset?.();
  scene.background = new THREE.Color(0xa9cbd5);
  scene.fog = new THREE.Fog(0xa9cbd5, 84, 430);
  if (classicArenaSnapshot) {
    for (const { obj, visible } of classicArenaSnapshot.childrenVis) {
      if (obj) obj.visible = visible;
    }
    solids.length = 0;
    solids.push(...classicArenaSnapshot.solids);
    colliders.length = 0;
    colliders.push(...classicArenaSnapshot.colliders);
    tunnelWalls.length = 0;
    tunnelWalls.push(...classicArenaSnapshot.tunnelWalls);
    riverBlocks.length = 0;
    riverBlocks.push(...classicArenaSnapshot.riverBlocks);
    gateBlocks.red.length = 0;
    gateBlocks.red.push(...classicArenaSnapshot.gateBlocksRed);
    gateBlocks.blue.length = 0;
    gateBlocks.blue.push(...classicArenaSnapshot.gateBlocksBlue);
    roofTops.length = 0;
    roofTops.push(...classicArenaSnapshot.roofTops);
    generators.length = 0;
    for (const gen of classicArenaSnapshot.generators) {
      gen.health = TARGET_HP;
      gen.flash = 0;
      if (gen.g) {
        gen.g.visible = true;
        if (!gen.g.parent) scene.add(gen.g);
      }
      if (gen.debris) {
        gen.debris.visible = false;
        if (!gen.debris.parent) scene.add(gen.debris);
      }
      if (gen.bar) gen.bar.visible = false;
      if (gen.fg) { gen.fg.scale.x = 1; gen.fg.position.x = 0; }
      if (!colliders.includes(gen.collider)) colliders.push(gen.collider);
      generators.push(gen);
    }
  } else {
    resetTargets();
  }
  syncTowerBarriers(false);
  visibility = makeVisibilityQuery(solids);
  noBarrierQuery = null;
  document.querySelector('#hud')?.classList.remove('hz-active');
  document.querySelector('.objective').style.display = 'block';
  document.querySelector('#classicScorebar').style.display = 'flex';
  for (const sel of ['#gemHud', '#bountyHud', '#ballHud', '#hotzoneHud', '#volleyHud', '#showdownHud', '#spectatorHud', '#sdDeathCenter', '#ballGoalBanner', '#volleyGoalBanner', '#gemBigTimer', '#gemCountdownSplash']) {
    const el = document.querySelector(sel);
    if (el) el.style.display = 'none';
  }
  document.querySelector('.top span').textContent = ' // FRONTLINE 01';
  roundLeft = ROUND_TIME;
  clockShown = -1;
  updateClock();
  updateObjectives();
}
function enterBrawlArena(targetMode, mpRoster = null) {
  if (gameMode === targetMode) return;
  captureClassicArenaOnce();
  gameMode = targetMode;
  const isBounty = targetMode === 'bounty';
  const isBall = targetMode === 'destraball';
  const isHotZone = targetMode === 'hotzone';
  const isVolley = targetMode === 'volley';
  const isGift = targetMode === 'giftsteal';
  const isShowdown = targetMode === 'showdown';
  wallDestroyer?.reset?.(false);
  brockAgent?.reset?.();
  pandaAgent?.reset?.();
  dinodedChicken?.reset?.();
  syncTowerBarriers(false);
  const keepSet = new Set([camera]);
  for (const b of bots) keepSet.add(b.g);
  for (const r of remotes.values()) if (r?.g) keepSet.add(r.g);
  if (remote?.g) keepSet.add(remote.g);
  const arenaName = isHotZone ? 'HotZoneArena' : isVolley ? 'VolleyBrawlArena' : isGift ? 'GiftStealArena' : isShowdown ? 'ShowdownArena' : isBall ? 'DestraballStadium' : isBounty ? 'BountyDesertArena' : 'HardRockMineArena';
  for (const child of [...scene.children]) {
    if (keepSet.has(child) || child.isLight || child.name === arenaName || child.userData?.keepInAllModes) continue;
    child.visible = false;
  }
  // Fully remove classic batteries from the scene and shared generators array
  // so invisible battery meshes can never intercept raycasts, projectiles, or AoE in Gem Grab / Bounty / Destraball.
  for (const gen of generators) {
    gen.health = 0;
    if (gen.g) {
      gen.g.visible = false;
      scene.remove(gen.g);
    }
    if (gen.debris) {
      gen.debris.visible = false;
      scene.remove(gen.debris);
    }
  }
  generators.length = 0;
  updateObjectives();
  if (isHotZone) {
    scene.background = new THREE.Color(0x23173d);
    scene.fog = new THREE.Fog(0x281b44, 58, 195);
  } else if (isVolley) {
    scene.background = new THREE.Color(0xf6c78d);
    scene.fog = new THREE.Fog(0xf2bd80, 68, 205);
  } else if (isGift) {
    scene.background = new THREE.Color(0x162244);
    scene.fog = new THREE.Fog(0x1a284e, 60, 205);
  } else if (isShowdown) {
    const sdTheme = SD_MAPS[selectedSdMap]?.theme || 'desert';
    const isMortSd = sdTheme === 'mortuary';
    const isArcSd = sdTheme === 'arcade';
    scene.background = new THREE.Color(isArcSd ? 0x221d4d : isMortSd ? 0x1b3337 : 0xf2be82);
    scene.fog = new THREE.Fog(isArcSd ? 0x262056 : isMortSd ? 0x1b3538 : 0xf0ba7a, isArcSd || isMortSd ? 84 : 90, isArcSd || isMortSd ? 260 : 290);
  } else if (isBall) {
    scene.background = new THREE.Color(0x7ac4ff);
    scene.fog = new THREE.Fog(0x98d4ff, 75, 225);
  } else if (isBounty) {
    scene.background = new THREE.Color(selectedBountyMap === 'map2' ? 0x262052 : 0xf2be82);
    scene.fog = new THREE.Fog(selectedBountyMap === 'map2' ? 0x2c2560 : 0xf0ba7a, 62, 195);
  } else {
    scene.background = new THREE.Color(0x1b1228);
    scene.fog = new THREE.Fog(0x211533, 42, 165);
  }
  const { solids: modeSolids, colliders: modeCols } = isHotZone
    ? hotzoneMode.activate(graphicsName, selectedHzMap)
    : isVolley
      ? volleyMode.activate(graphicsName, selectedVolleyMap)
      : isGift
        ? giftMode.activate(graphicsName)
        : isShowdown
          ? showdownMode.activate(graphicsName, selectedSdMap)
          : isBall
            ? destraballMode.activate(graphicsName, selectedBallMap)
            : isBounty
              ? bountyMode.activate(graphicsName, selectedBountyMap)
              : gemGrab.activate(graphicsName, selectedGemMap);
  solids.length = 0;
  solids.push(...modeSolids);
  colliders.length = 0;
  colliders.push(...modeCols);
  tunnelWalls.length = 0;
  riverBlocks.length = 0;
  gateBlocks.red.length = 0;
  gateBlocks.blue.length = 0;
  roofTops.length = 0;
  visibility = makeVisibilityQuery(solids);
  noBarrierQuery = null;

  // Build Hero Bot roster:
  // - Solo Gem Grab: 3 Red Hero Bots (Nova, 6luX4, Barley)
  // - Solo Bounty & Solo Destraball: 2 Blue Hero Bots + 3 Red Hero Bots (3v3!)
  // - Friend Match: mpRoster squads
  const plan = isShowdown
    ? (mpRoster?.sd || []).map((h, i) => ({ team: `sd_bot_${i}`, heroId: h }))
    : mpRoster
    ? [
        ...mpRoster.blue.map((h) => ({ team: 'blue', heroId: isBall && h === '6luX4' ? 'bibi' : h })),
        ...mpRoster.red.map((h) => ({ team: 'red', heroId: isBall && h === '6luX4' ? 'bibi' : h })),
      ]
    : isHotZone || isVolley || isGift
      ? [
          { team: 'blue', heroId: 'nova' },
          { team: 'blue', heroId: 'bibi' },
          { team: 'red', heroId: 'nova' },
          { team: 'red', heroId: '6luX4' },
          { team: 'red', heroId: 'barley' },
        ]
    : isBall
      ? [
          { team: 'blue', heroId: 'nova' },
          { team: 'blue', heroId: 'bibi' },
          { team: 'red', heroId: 'nova' },
          { team: 'red', heroId: 'bibi' },
          { team: 'red', heroId: 'barley' },
        ]
      : isBounty
        ? [
            { team: 'blue', heroId: 'nova' },
            { team: 'blue', heroId: 'barley' },
            { team: 'red', heroId: 'nova' },
            { team: 'red', heroId: '6luX4' },
            { team: 'red', heroId: 'barley' },
          ]
        : [
            { team: 'red', heroId: 'nova' },
            { team: 'red', heroId: '6luX4' },
            { team: 'red', heroId: 'barley' },
          ];
  // Never spawn a teammate bot with the same hero as the local player (or duplicate teammates)!
  const playerTeamNow = myTeam();
  const botHeroPool = isBall ? ['nova', 'bibi', 'barley', 'pulse'] : ['nova', 'bibi', 'barley', '6luX4', 'pulse'];
  const usedOnMyTeam = new Set([hero]);
  if (mp) {
    for (const r of allRemotes()) {
      if (r?.team === playerTeamNow && r?.hero) usedOnMyTeam.add(r.hero);
    }
  }
  for (const slot of plan) {
    if (slot.team === playerTeamNow) {
      if (usedOnMyTeam.has(slot.heroId)) {
        const alt = botHeroPool.find((h) => !usedOnMyTeam.has(h)) || botHeroPool.find((h) => h !== hero) || slot.heroId;
        slot.heroId = alt;
      }
      usedOnMyTeam.add(slot.heroId);
    }
  }
  while (bots.length > plan.length) {
    const extra = bots.pop();
    scene.remove(extra.g);
  }
  while (bots.length < plan.length) {
    makeBot(bots.length, plan[bots.length].team);
  }
  const dressHeroBot = (b, heroId, team) => {
    const cfg =
      heroId === 'barley'
        ? { model: buildSoloAgentHero('barley'), color: 0xffa726, qCost: 5, eCost: 7, xCost: 7, speed: 4.25, hp: PLAYER_MAX_HP }
        : heroId === '6luX4'
          ? { model: buildSoloAgentHero('6luX4'), color: 0xff7ec8, qCost: 5, eCost: 7, xCost: 8, speed: 4.45, hp: PLAYER_MAX_HP }
          : heroId === 'bibi'
            ? { model: buildSoloAgentHero('bibi'), color: 0xc084fc, qCost: 5, eCost: 7, xCost: 9, speed: 5.05, hp: 350 }
            : heroId === 'pulse'
              ? { model: buildHero('pulse'), color: 0x39ff8c, qCost: 5, eCost: 6, xCost: 9, speed: 4.55, hp: PLAYER_MAX_HP }
              : { model: buildHero('nova'), color: 0xba8cff, qCost: 6, eCost: 0, xCost: 7, speed: 4.45, hp: PLAYER_MAX_HP };
    b.team = team;
    b.sz = team === 'blue' ? -1 : 1;
    b.heroBot = heroId;
    b.isBarleyHero = heroId === 'barley';
    b.baseRole = heroId;
    b.role = heroId;
    b.maxHealth = cfg.hp;
    b.speed = cfg.speed;
    b.qCharge = createAbilityCharge(cfg.qCost, { allowPending: false });
    b.eCharge = cfg.eCost ? createAbilityCharge(cfg.eCost, { allowPending: false }) : null;
    b.xCharge = createAbilityCharge(cfg.xCost);
    b.bibiHealTime = 0;
    b.bibiRegenTime = 0;
    b.bibiBatSwing = 0;
    b.botBat = null;
    for (const ch of [...b.g.children]) {
      if (ch !== b.hp) b.g.remove(ch);
    }
    b.spawnShieldDome = null;
    const model = cfg.model;
    model.scale.setScalar(1.19);
    model.traverse((m) => {
      if (m.isMesh) {
        m.userData.botOwner = b;
        if (!m.userData.isHead && m.position.y >= 1.16) m.userData.isHead = true;
      }
    });
    b.g.add(model);
    b.baseVisual = model;
    b.disguiseVisual = null;
    b.visual = model;
    b.luxLastVictim = null;
    b.luxActiveDisguise = null;
    b.luxDisguiseTime = 0;
    b._netDgKey = '';
    b.legs = null;
    b.headParts = null;
    b.pistols = null;
  const hasAllyBots = plan.some((p) => p.team === 'blue');
  const hpColor = (mpRoster || hasAllyBots) ? (team === 'blue' ? 0x38a3ff : 0xff4d6a) : cfg.color;
  b.baseHpColor = hpColor;
  b.fg.material.color.setHex(hpColor);
  b.teamRing = null;
  if (mpRoster || hasAllyBots) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.52, 0.70, 24),
        new THREE.MeshBasicMaterial({ color: hpColor, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      ring.raycast = () => {};
      b.g.add(ring);
      b.teamRing = ring;
    }
    // Sleek neon melee knife prop shown whenever the hero bot sprints with knife!
    const bKnife = new THREE.Group();
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.42), new THREE.MeshBasicMaterial({ color: hpColor }));
    kBlade.position.set(0, 0, 0.24);
    const kHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.16), new THREE.MeshBasicMaterial({ color: 0x1b2135 }));
    bKnife.add(kBlade, kHandle);
    bKnife.position.set(0.36, 1.05, 0.44);
    bKnife.rotation.set(-0.22, -0.15, 0.12);
    bKnife.traverse((m) => (m.raycast = () => {}));
    bKnife.visible = false;
    b.g.add(bKnife);
    b.botKnife = bKnife;
    b.knifeSprintTime = 0;
    b.knifeRotating = false;
    b.jumpY = 0;
    b.jumpVy = 0;
    b.crouchAnim = 0;
    if (heroId === 'bibi') {
      // Reuse the SINGLE bat already held in buildBibiHero() — never spawn a duplicate second bat!
      b.botBat = model.userData?.bat || null;
      if (b.botBat) {
        const rp = b.botBat.userData?.restPos || [0.24, 0.86, 0.38];
        const rr = b.botBat.userData?.restRot || [-0.25, -0.2, -0.45];
        b.botBat.position.set(rp[0], rp[1], rp[2]);
        b.botBat.rotation.set(rr[0], rr[1], rr[2]);
      }
    }
    if (heroId === 'barley') {
      b.barleyCharge = 0;
      b.barleyUltTime = 0;
      const aura = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.78, 2.0, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.36, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      aura.position.y = 1.05;
      aura.raycast = () => {};
      aura.visible = false;
      b.g.add(aura);
      b.barleyAura = aura;
      const chargeGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xff2e2e, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      chargeGlow.position.set(0.32, 1.32, 0.65);
      chargeGlow.raycast = () => {};
      chargeGlow.visible = false;
      b.g.add(chargeGlow);
      b.barleyChargeGlow = chargeGlow;
    } else {
      b.barleyAura = null;
      b.barleyChargeGlow = null;
    }
  };
  bots.forEach((b, idx) => {
    b.index = idx;
    dressHeroBot(b, plan[idx].heroId, plan[idx].team);
    spawn(b);
  });
  document.querySelector('#bots').textContent = bots.filter((b) => b.team !== myTeam()).length;
  document.querySelector('.objective').style.display = 'none';
  document.querySelector('#classicScorebar').style.display = 'none';
  if (isHotZone) {
    roundLeft = HZ_DURATION;
    clockShown = -1;
    updateClock();
    hotzoneMode.resetMatchState();
    const hzMapTitle = (HZ_MAPS[selectedHzMap]?.name || 'Пружины').toUpperCase();
    document.querySelector('.top span').textContent = mpRoster ? ` // ${hzMapTitle} · ЗАХВАТ ЗОНЫ 3×3` : ` // ${hzMapTitle} · ЗАХВАТ ЗОНЫ`;
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'block';
    document.querySelector('#hud')?.classList.add('hz-active');
  } else if (isVolley) {
    document.querySelector('#hud')?.classList.remove('hz-active');
    roundLeft = VOLLEY_DURATION;
    clockShown = -1;
    updateClock();
    volleyMode.resetMatchState();
    const volMapTitle = (VOLLEY_MAPS[selectedVolleyMap]?.name || 'Пляж').toUpperCase();
    document.querySelector('.top span').textContent = ` // ${volMapTitle} · ВОЛЕЙ-БОЙ 3×3`;
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'flex';
  } else if (isGift) {
    document.querySelector('#hud')?.classList.remove('hz-active');
    roundLeft = GIFT_DURATION;
    clockShown = -1;
    updateClock();
    giftMode.resetMatchState();
    document.querySelector('.top span').textContent = ' // ЛЕДЯНАЯ АРЕНА · КРАЖА ПОДАРКОВ 3×3';
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#showdownHud').style.display = 'none';
    document.querySelector('#spectatorHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'flex';
  } else if (isShowdown) {
    document.querySelector('#hud')?.classList.remove('hz-active');
    restoreSdSpectatedVisual();
    sdEliminated = false;
    sdSpectateIdx = 0;
    sdMyPlacement = 0;
    roundLeft = SD_POISON_DELAY + SD_POISON_SHRINK_DUR;
    clockShown = -1;
    updateClock();
    const sdSpawns = showdownMode.getSpawnPoints();
    const humanCount = mp ? (1 + remotes.size) : 1;
    sdTotalFighters = humanCount + bots.length;
    // Place each bot cleanly on its own unique randomized perimeter white spawn circle!
    bots.forEach((b, i) => {
      b.team = `sd_bot_${i}`;
      b.baseMaxHealth = b.maxHealth || PLAYER_MAX_HP;
      const slotIdx = sdSpawnOrder[(humanCount + i) % Math.max(1, sdSpawnOrder.length)] ?? (humanCount + i);
      const sp = sdSpawns[slotIdx % Math.max(1, sdSpawns.length)] || { x: 0, z: 0, yaw: 0, botYaw: Math.PI };
      b.g.position.set(sp.x, 0, sp.z);
      b.g.rotation.y = sp.botYaw ?? ((sp.yaw || 0) + Math.PI);
      b.alive = true;
      b.health = b.maxHealth;
      b.shield = 2.0;
      b.repath = 0.08 * i; // Stagger initial Showdown A* pathfinding across frames
    });
    const sdMapTitle = (SD_MAPS[selectedSdMap]?.name || 'Кислотные озёра').toUpperCase();
    document.querySelector('.top span').textContent = ` // ${sdMapTitle} · СТОЛКНОВЕНИЕ`;
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'none';
    document.querySelector('#spectatorHud').style.display = 'none';
    document.querySelector('#showdownHud').style.display = 'flex';
  } else if (isBall) {
    document.querySelector('#hud')?.classList.remove('hz-active');
    roundLeft = DESTRABALL_DURATION;
    clockShown = -1;
    updateClock();
    destraballMode.resetMatchState();
    const ballMapTitle = (DESTRABALL_MAPS[selectedBallMap]?.name || 'Стадион').toUpperCase();
    document.querySelector('.top span').textContent = mpRoster ? ` // ${ballMapTitle} · DESTRABALL 3×3` : ` // ${ballMapTitle} · DESTRABALL`;
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'flex';
  } else if (isBounty) {
    roundLeft = BOUNTY_DURATION;
    clockShown = -1;
    updateClock();
    bountyMode.resetMatchState();
    const btyMapTitle = (BOUNTY_MAPS[selectedBountyMap]?.name || 'Каньон').toUpperCase();
    document.querySelector('.top span').textContent = mpRoster ? ` // ${btyMapTitle} · BOUNTY 3×3` : ` // ${btyMapTitle} · BOUNTY`;
    document.querySelector('#gemHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'none';
    document.querySelector('#bountyHud').style.display = 'flex';
    document.querySelector('#hud')?.classList.remove('hz-active');
  } else {
    const gemMapTitle = (GEM_MAPS[selectedGemMap]?.name || 'Роковая шахта').toUpperCase();
    document.querySelector('.top span').textContent = mpRoster ? ` // ${gemMapTitle} · ЗАХВАТ КРИСТАЛЛОВ 3×3` : ` // ${gemMapTitle} · ЗАХВАТ КРИСТАЛЛОВ`;
    document.querySelector('#bountyHud').style.display = 'none';
    document.querySelector('#ballHud').style.display = 'none';
    document.querySelector('#hotzoneHud').style.display = 'none';
    document.querySelector('#volleyHud').style.display = 'none';
    document.querySelector('#gemHud').style.display = 'flex';
    document.querySelector('#hud')?.classList.remove('hz-active');
  }
  placePlayer();
}
function enterGemGrabMode(mpRoster = null) { return enterBrawlArena('gemgrab', mpRoster); }
function enterBountyMode(mpRoster = null) { return enterBrawlArena('bounty', mpRoster); }
function enterDestraballMode(mpRoster = null) { return enterBrawlArena('destraball', mpRoster); }
function enterHotZoneMode(mpRoster = null) { return enterBrawlArena('hotzone', mpRoster); }
function enterVolleyMode(mpRoster = null) { return enterBrawlArena('volley', mpRoster); }
function enterGiftMode(mpRoster = null) { return enterBrawlArena('giftsteal', mpRoster); }
function enterShowdownMode(mpRoster = null) { return enterBrawlArena('showdown', mpRoster); }
const viewmodels = Array(weapons.length).fill(null);
const modelDefs = [
  { f: 'pistol', p: [0.24, -0.22, -0.58], s: 0.82, grip: [0.24, -0.08, -0.56], mag: [0.24, -0.08, -0.56] },
  { f: 'rifle', p: [0.24, -0.23, -0.66], s: 0.66, grip: [0.24, -0.08, -0.63], mag: [0.24, -0.1, -0.78] },
  { f: 'sniper', p: [0.24, -0.23, -0.8], s: 0.52, grip: [0.24, -0.07, -0.77], mag: [0.24, -0.08, -0.91] },
  { f: 'dual', p: [0.24, -0.22, -0.58], s: 0.82, grip: [0.24, -0.08, -0.56], mag: [0.24, -0.08, -0.56] },
  { f: 'shotgun', p: [0.24, -0.24, -0.65], s: 0.84, grip: [0.24, -0.08, -0.56], mag: [0.24, -0.1, -0.65] },
  { f:'smg',p:[.24,-.23,-.66],s:.82,grip:[.24,-.08,-.63],mag:[.24,-.1,-.78] },
  {f:'marksman',p:[.24,-.23,-.66],s:.74,grip:[.24,-.08,-.63],mag:[.24,-.1,-.78]},
  {f:'lmg',p:[.25,-.25,-.66],s:.78,grip:[.25,-.08,-.63],mag:[.25,-.1,-.78]},
  {f:'knife',p:[.28,-.26,-.48],s:1.05,grip:[.28,-.26,-.4],mag:[0,0,0]},
  { f:'bizon',p:[.24,-.21,-.64],s:1.06,grip:[.24,-.10,-.61],mag:[.24,-.23,-.71]},
  { f:'suppressed',p:[.24,-.21,-.66],s:1.02,grip:[.24,-.11,-.63],mag:[.24,-.21,-.67]},
  { f:'bat',p:[.26,-.24,-.62],s:1.05,grip:[.26,-.24,-.62],mag:[.26,-.24,-.62]},
  { f:'revolver',p:[.24,-.20,-.62],s:1.08,grip:[.24,-.14,-.58],mag:[.24,-.22,-.62]},
  { f:'staff',p:[.26,-.22,-.56],s:.96,grip:[.26,-.18,-.54],mag:[.26,-.18,-.50]},
  { f:'usp',p:[.24,-.21,-.55],s:1.08,grip:[.24,-.12,-.52],mag:[.24,-.20,-.53]},
  { f:'dinosticks',p:[0,0,0],s:1.0,grip:[.24,-.16,-.52],mag:[0,0,0]},
  { f:'icestaff',p:[.26,-.22,-.56],s:.96,grip:[.26,-.18,-.54],mag:[.26,-.18,-.50]},
  { f:'tesakfists',p:[0,0,0],s:1.0,grip:[0,0,0],mag:[0,0,0]},
  { f:'alchstaff',p:[.26,-.22,-.56],s:.96,grip:[.26,-.18,-.54],mag:[.26,-.18,-.50]},
  { f:'mortisshovel',p:[.30,-.24,-.34],s:1.0,grip:[.28,-.22,-.34],mag:[0,0,0]},
  { f:'shorty',p:[.24,-.22,-.56],s:1.02,grip:[.24,-.14,-.52],mag:[.24,-.14,-.52]},
  { f:'barrelshotguns',p:[0,0,0],s:1.0,grip:[0,0,0],mag:[0,0,0]},
  { f:'toyblaster',p:[.24,-.21,-.58],s:1.05,grip:[.24,-.12,-.54],mag:[.24,-.12,-.58]},
  { f:'bulldog',p:[.24,-.22,-.62],s:0.96,grip:[.24,-.10,-.58],mag:[.24,-.18,-.74]},
  { f:'carddeck',p:[.22,-.19,-.46],s:1.0,grip:[.22,-.22,-.44],mag:[0,0,0]},
  { f:'rocketlauncher',p:[.30,-.21,-.50],s:0.94,grip:[.28,-.24,-.46],mag:[0,0,0]},
  { f:'deagle',p:[.24,-.21,-.56],s:1.06,grip:[.24,-.12,-.52],mag:[.24,-.20,-.54]},
  { f:'pandahands',p:[0,0,0],s:1.0,grip:[0,0,0],mag:[0,0,0]},
];

// ── v11: real magazines + reload animation (eject from the mag well, insert a fresh one) ──
const RELOAD_T = [1.8, 2.3, 2.6, 2.5, 1.8], // Shotgun SG-8 reload reduced by 0.6 s (2.4 -> 1.8 s)
  RELOAD_EJECT = [0.2, 0.2, 0.2, 0.125, 0.2],
  RELOAD_SEAT = [0.565, 0.565, 0.565, 0.5, 0.65];
const MAG_LEN = [0.1, 0.2, 0.14],
  MAG_HOLD = [0.09, 0.08, 0.06],
  MAG_ROCK = [0, 0.38, 0.12],
  AX = new THREE.Vector3(1, 0, 0),
  TG = new THREE.Vector3(0, -0.025, -0.06);
let reloadPitch = 0;
const drops = [],
  downRay = new THREE.Raycaster(),
  DOWN = new THREE.Vector3(0, -1, 0),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler();
HAND_GRIPS.push([...HAND_GRIPS[1]]);RELOAD_T.push(1.9);RELOAD_EJECT.push(.2);RELOAD_SEAT.push(.58);MAG_LEN[5]=.16;MAG_HOLD[5]=.08;MAG_ROCK[5]=.12;
HAND_GRIPS.push([...HAND_GRIPS[1]]);RELOAD_T.push(2.3);RELOAD_EJECT.push(.2);RELOAD_SEAT.push(.58);MAG_LEN[6]=.18;MAG_HOLD[6]=.08;MAG_ROCK[6]=.12;
HAND_GRIPS.push([...HAND_GRIPS[1]],[0,-.02,.08,0]);RELOAD_T.push(4.2,0);RELOAD_EJECT.push(.24,0);RELOAD_SEAT.push(.72,0);MAG_LEN[7]=.27;MAG_HOLD[7]=.12;MAG_ROCK[7]=.1;
HAND_GRIPS.push([...HAND_GRIPS[5]],[...HAND_GRIPS[1]]);RELOAD_T.push(2.8,2.25);RELOAD_EJECT.push(.20,.2);RELOAD_SEAT.push(.64,.60);MAG_LEN[9]=.31;MAG_LEN[10]=.20;MAG_HOLD[9]=.14;MAG_HOLD[10]=.1;MAG_ROCK[9]=.12;MAG_ROCK[10]=.12;
HAND_GRIPS.push([0,-.02,.03,0],[...HAND_GRIPS[0]],[0,-.04,.04,-.16],[...HAND_GRIPS[0]],[0,-.02,.03,0],[0,-.04,.04,-.16],[0,0,0,0],[0,-.04,.04,-.16],[0,0,0,0],[...HAND_GRIPS[4]],[0,0,0,0],[...HAND_GRIPS[0]],[...HAND_GRIPS[1]],[0,0,0,0],[0,-.02,.04,0],[...HAND_GRIPS[0]]);RELOAD_T.push(0,2.2,2.1,1.75,2.45,2.1,0,2.1,0,1.0,1.8,2.4,2.3,1.95,2.15,1.85);RELOAD_EJECT.push(0,.2,.22,.2,.2,.22,0,.22,0,.22,.2,.2,.2,0,0,.2);RELOAD_SEAT.push(0,.60,.62,.56,.60,.62,0,.62,0,.68,.64,.60,.58,0,0,.58);MAG_LEN[11]=.1;MAG_LEN[12]=.12;MAG_LEN[13]=.12;MAG_LEN[14]=.11;MAG_LEN[15]=.12;MAG_LEN[16]=.12;MAG_LEN[17]=.1;MAG_LEN[18]=.12;MAG_LEN[19]=.1;MAG_LEN[20]=.1;MAG_LEN[21]=.1;MAG_LEN[22]=.12;MAG_LEN[23]=.20;MAG_LEN[24]=.1;MAG_LEN[25]=.14;MAG_LEN[26]=.11;MAG_HOLD[11]=.06;MAG_HOLD[12]=.08;MAG_HOLD[13]=.06;MAG_HOLD[14]=.08;MAG_HOLD[15]=.08;MAG_HOLD[16]=.06;MAG_HOLD[17]=.06;MAG_HOLD[18]=.06;MAG_HOLD[19]=.06;MAG_HOLD[20]=.06;MAG_HOLD[21]=.06;MAG_HOLD[22]=.08;MAG_HOLD[23]=.10;MAG_HOLD[24]=.06;MAG_HOLD[25]=.08;MAG_HOLD[26]=.08;MAG_ROCK[11]=0;MAG_ROCK[12]=.1;MAG_ROCK[13]=.08;MAG_ROCK[14]=.08;MAG_ROCK[15]=.06;MAG_ROCK[16]=.08;MAG_ROCK[17]=0;MAG_ROCK[18]=.08;MAG_ROCK[19]=0;MAG_ROCK[20]=0;MAG_ROCK[21]=0;MAG_ROCK[22]=.08;MAG_ROCK[23]=.12;MAG_ROCK[24]=0;MAG_ROCK[25]=0;MAG_ROCK[26]=.08;
const magInfo=Array(9).fill(null);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
  seg = (u, a, b) => ease((u - a) / (b - a));
function addPistolMag(m) {
  const grip = m.getObjectByName('Grip');
  if (!grip || m.getObjectByName('Magazine')) return;
  const g = new THREE.Group();
  g.name = 'Magazine';
  g.position.copy(grip.position);
  g.quaternion.copy(grip.quaternion);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.1, 0.044), mat(0x2a2d33, 0.6, 0.3));
  body.name = 'ClipBody';
  body.position.y = -0.02;
  g.add(body);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.062), mat(0x16181c, 0.6, 0.2));
  base.name = 'ClipBase';
  base.position.y = -0.066;
  g.add(base);
  g.traverse((o) => {
    if (o.isMesh) {
      o.frustumCulled = false;
      o.castShadow = false;
    }
  });
  grip.parent.add(g);
}
function getMags(w) {
  if (magInfo[w]) return magInfo[w];
  const roots = w === 3 ? dualParts : viewmodels[w] ? [viewmodels[w]] : null;
  if (!roots) return [];
  const list = [];
  for (const root of roots) {
    const mag = root.getObjectByName('Magazine');
    if (!mag) return [];
    mag.visible = true;
    const fresh = mag.clone(true);
    fresh.visible = false;
    mag.parent.add(fresh);
    const e = {
      root,
      mag,
      fresh,
      home: mag.position.clone(),
      quat: mag.quaternion.clone(),
      down: new THREE.Vector3(0, -1, 0).applyQuaternion(mag.quaternion),
    };
    if (w === 3) {
      const belt = new THREE.Group(),
        inner = new THREE.Group();
      belt.scale.setScalar(0.82);
      inner.quaternion.copy(e.quat);
      belt.add(inner);
      const bm = mag.clone(true);
      bm.position.set(0, 0, 0);
      bm.quaternion.identity();
      bm.visible = true;
      inner.add(bm);
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.075), mat(0x222222, 0.8, 0));
      pouch.position.y = -0.08;
      inner.add(pouch);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.012, 0.079), mat(0xff4500, 0.5, 0));
      band.position.y = -0.044;
      inner.add(band);
      belt.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = false;
          o.castShadow = false;
        }
      });
      belt.visible = false;
      gun.add(belt);
      e.belt = belt;
      e.beltMag = bm;
    }
    list.push(e);
  }
  return (magInfo[w] = list);
}
function startReload() {
  if(selected===8||selected===11||selected===17||selected===19)return false;
  const wr = weaponReload[selected];
  if (transit.active || (wr && wr.time > 0) || ended || ammo[selected] >= weaponCapacity(selected)) return false;
  getMags(selected);
  const boostReloadMul = boost.time > 0 ? 1 / 1.15 : 1;
  const potionReloadMul = alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1;
  const ultReloadMul = hero === 'barley' && ultimate.active > 0 ? 0.5 : 1;
  const barrelRageReloadMul = hero === 'barrel' ? barrelAgent.rageReloadDurationMultiplier() : 1;
  const novaSmokeReloadMul = hero === 'nova' && heroUltimates.isInNovaSmoke(camera.position, myTeam()) ? 1 / 1.5 : 1;
  const dur = (selected === 27 ? 1.4 : (RELOAD_T[selected] ?? 2.0)) * boostReloadMul * potionReloadMul * ultReloadMul * barrelRageReloadMul * novaSmokeReloadMul; // Panda sphere reload -0.6 s (2.0 -> 1.4 s)
  wr.total = dur;
  wr.time = dur;
  wr.phase = 0;
  syncActiveReloadVars();
  dinoReloadStage = 0;
  if (selected === 2) boltTime = 0;
  mouseHeld = false;
  setScope(false);
  updateWeapon();
  return true;
}
function ejectMags(w) {
  for (const e of getMags(w)) {
    e.mag.updateWorldMatrix(true, false);
    const c = e.mag.clone(true);
    e.mag.matrixWorld.decompose(c.position, c.quaternion, c.scale);
    c.visible = true;
    c.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.frustumCulled = true;
      }
    });
    scene.add(c);
    downRay.set(c.position, DOWN);
    downRay.far = 40;
    const hit = downRay.intersectObjects(solids, true)[0];
    const dir = new THREE.Vector3(0, -1, 0).applyQuaternion(c.quaternion).multiplyScalar(1.6);
    drops.push({
      o: c,
      v: dir,
      spin: new THREE.Vector3(Math.random() * 8 - 4, Math.random() * 4 - 2, Math.random() * 8 - 4),
      floor: hit ? hit.point.y : jy,
      life: 9,
      rest: false,
    });
    if (drops.length > 14) scene.remove(drops.shift().o);
  }
}
function singleReload(u, e, w, T) {
  const vm = viewmodels[w],
    s = modelDefs[w].s,
    len = MAG_LEN[w],
    hold = MAG_HOLD[w],
    ue = RELOAD_EJECT[w],
    us = RELOAD_SEAT[w];
  const a = seg(u, 0, 0.13) * (1 - seg(u, 0.7, 0.9)),
    jolt = u > us ? Math.exp(-(u - us) * T * 10) : 0;
  gun.rotation.z = -0.32 * a;
  reloadPitch = 0.1 * a;
  gun.position.x = -0.05 * a;
  gun.position.y = 0.03 * a + 0.014 * jolt;
  const at = (dist) => e.home.clone().addScaledVector(e.down, dist),
    toGun = (p) => p.clone().multiplyScalar(s).add(vm.position);
  e.mag.visible = u < ue || u >= us;
  e.mag.position.copy(u < ue ? at(len * 0.06 * seg(u, 0.13, ue)) : e.home);
  const freshOn = u >= 0.37 && u < us;
  e.fresh.visible = freshOn;
  let held = null;
  if (freshOn) {
    const off = at(len * 3 + 0.3 / s).add(new THREE.Vector3(-0.22 / s, 0, 0.18 / s)),
      ready = at(len * 1.05),
      k2 = seg(u, 0.5, us);
    held = u < 0.5 ? off.lerp(ready, seg(u, 0.37, 0.5)) : ready.lerp(e.home, k2);
    e.fresh.position.copy(held);
    e.fresh.quaternion.copy(e.quat).multiply(_q.setFromAxisAngle(AX, -MAG_ROCK[w] * (1 - k2)));
  }
  const offG = new THREE.Vector3(vm.position.x - 0.2, -0.62, vm.position.z + 0.2),
    grab = toGun(at(hold)),
    k = s / 0.82;
  let hp;
  if (u < 0.13) hp = offG.clone().lerp(grab, seg(u, 0, 0.13));
  else if (u < ue) hp = toGun(at(hold + len * 0.06 * seg(u, 0.13, ue)));
  else if (u < 0.37) hp = toGun(at(hold + len * 0.06)).lerp(offG, seg(u, ue, 0.37));
  else if (u < us) hp = toGun(held.clone().addScaledVector(e.down, hold));
  else if (u < 0.63) hp = grab.clone().addScaledVector(e.down, -len * 0.12 * s * Math.sin(seg(u, us, 0.63) * Math.PI));
  else hp = grab.clone().lerp(offG, seg(u, 0.63, 0.8));
  leftHand.visible = u < 0.8;
  leftHand.position.copy(hp);
  leftHand.rotation.set(-0.3, 0, 0);
  leftHand.scale.set(-k, k, k);
}
function dualReload(u, mags) {
  const d = viewmodels[3],
    hg = HAND_GRIPS[3],
    ue = RELOAD_EJECT[3],
    us = RELOAD_SEAT[3];
  const tilt = seg(u, 0, 0.11) * (1 - seg(u, 0.14, 0.3)),
    ready = seg(u, 0.14, 0.3),
    push = seg(u, 0.42, us),
    rise = seg(u, us, 0.62);
  const dy = u < 0.42 ? 0.02 * ready : u < us ? 0.02 - 0.09 * push : -0.07 * (1 - rise);
  for (let s = 0; s < 2; s++) {
    const p = dualParts[s],
      e = mags[s],
      sign = s ? -1 : 1,
      sc = p.scale.clone();
    const q = new THREE.Quaternion().setFromEuler(_e.set(0.2 * dualKick[s] + 0.6 * tilt, 0, 0.3 * tilt * sign));
    const qt = new THREE.Quaternion().setFromAxisAngle(AX, -Math.PI * 2 * seg(u, 0.66 + s * 0.05, 0.84 + s * 0.05));
    const B = new THREE.Vector3(s ? -0.48 : 0, dy + dualKick[s] * 0.03, dualKick[s] * 0.08);
    const piv = TG.clone().multiply(sc),
      pivT = piv.clone().applyQuaternion(qt);
    p.position.copy(B).add(piv.sub(pivT).applyQuaternion(q));
    p.quaternion.copy(q).multiply(qt);
    const hand = s ? leftHand : rightHand;
    hand.position.copy(new THREE.Vector3(0, hg[1], hg[2]).multiply(sc).applyQuaternion(q).add(B).add(d.position));
    hand.quaternion.copy(q).multiply(_q.setFromAxisAngle(AX, hg[3]));
    e.mag.visible = u < ue || u >= us;
    e.mag.position.copy(e.home);
    const target = e.home
      .clone()
      .multiply(sc)
      .add(new THREE.Vector3(s ? -0.48 : 0, -0.07, 0))
      .add(d.position);
    e.belt.visible = u >= 0.15 && u < 0.72;
    e.belt.position.copy(target);
    e.belt.position.y += -0.45 * (1 - seg(u, 0.15, 0.38)) - 0.5 * seg(u, 0.52, 0.72);
    e.beltMag.visible = u < us;
  }
}
function animateReload(reloading, dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.life -= dt;
    if (d.life <= 0) {
      scene.remove(d.o);
      drops.splice(i, 1);
      continue;
    }
    if (d.rest) continue;
    d.v.y -= 16 * dt;
    d.o.position.addScaledVector(d.v, dt);
    d.o.rotation.x += d.spin.x * dt;
    d.o.rotation.y += d.spin.y * dt;
    d.o.rotation.z += d.spin.z * dt;
    if (d.o.position.y <= d.floor + 0.02) {
      d.o.position.y = d.floor + 0.02;
      if (d.v.y < -2.2) {
        d.v.y *= -0.28;
        d.v.x *= 0.5;
        d.v.z *= 0.5;
        d.spin.multiplyScalar(0.5);
      } else {
        d.rest = true;
        d.o.rotation.set(0, d.o.rotation.y, Math.PI / 2);
        d.o.position.y = d.floor + 0.016;
      }
    }
  }
  reloadPitch = 0;
  gun.position.x = gun.position.y = 0;
  gun.rotation.y = gun.rotation.z = 0;
  if (dualParts)
    for (const p of dualParts) {
      p.rotation.y = p.rotation.z = 0;
    }
  for (let i = 0; i < magInfo.length; i++)
    for (const e of magInfo[i] || [])
      if (!reloading || i !== selected) {
        e.mag.visible = true;
        e.mag.position.copy(e.home);
        e.mag.quaternion.copy(e.quat);
        e.fresh.visible = false;
        if (e.belt) e.belt.visible = false;
      }
  if (!reloading) return;
  if (selected === 4) {
    const u = THREE.MathUtils.clamp((reloadTotal - reloadTime) / reloadTotal, 0, 1);
    reloadPitch = Math.sin(u * Math.PI) * 0.5;
    gun.position.y = -Math.sin(u * Math.PI) * 0.1;
    reloadHand.visible = true;
    reloadHand.position.set(-0.09, -0.28 + Math.sin(u * Math.PI * 6) * 0.045, -0.72);
    return;
  }
  const mags = getMags(selected);
  if (!mags.length) return;
  const u = THREE.MathUtils.clamp((reloadTotal - reloadTime) / reloadTotal, 0, 1);
  if (selected === 3) {
    if (dualParts) dualReload(u, mags);
  } else singleReload(u, mags[0], selected, reloadTotal);
}
function buildDual(src) {
  const d = new THREE.Group();
  d.position.set(0.24, -0.22, -0.58);
  dualParts = [0, 1].map((s) => {
    const p = src.clone(true);
    p.position.set(s ? -0.48 : 0, 0, 0);
    p.rotation.set(0, 0, 0);
    p.scale.set(s ? -0.82 : 0.82, 0.82, 0.82);
    recolorBlaster(p);
    p.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false;
        o.castShadow = false;
      }
    });
    d.add(p);
    return p;
  });
  d.visible = false;
  gun.add(d);
  viewmodels[3] = d;
  updateWeapon();
}
const bastionKit=new THREE.Group();bastionKit.name='Strazh47Kit';
const kitGold=new THREE.MeshStandardMaterial({color:0xd6a347,roughness:.55,metalness:.45}),kitDark=new THREE.MeshStandardMaterial({color:0x243141,roughness:.6,metalness:.3});
for(const [x,y,z,w,h,d,m] of [[.24,-.25,-.94,.11,.075,.21,kitGold],[.24,-.145,-.78,.14,.025,.2,kitDark],[.182,-.09,-.81,.018,.11,.03,kitGold],[.298,-.09,-.81,.018,.11,.03,kitGold],[.24,-.036,-.81,.134,.018,.03,kitGold],[.24,-.19,-1.13,.075,.075,.09,kitDark]]){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.frustumCulled=false;bastionKit.add(mesh);}bastionKit.visible=false;gun.add(bastionKit);
// A single unidentifiable pink prop replaces the FPS weapon only for a
// disoriented victim. Casting 6luX4 never changes the caster's own viewmodel.
let agentIllusionActive=false;
const illusionWeapon=new THREE.Group();
const illusionPink=new THREE.MeshStandardMaterial({color:0xffb2d9,emissive:0x7c2757,emissiveIntensity:.28});
const illusionBarrel=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.54,8,16),illusionPink);
illusionBarrel.rotation.x=Math.PI/2;illusionBarrel.position.set(.22,-.21,-.67);illusionWeapon.add(illusionBarrel);
const illusionGrip=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.15,6,12),illusionPink);
illusionGrip.position.set(.22,-.34,-.43);illusionWeapon.add(illusionGrip);
illusionWeapon.visible=false;gun.add(illusionWeapon);
// First-person Ultimate hand viewmodels (Echo Energy Bow, Volt Fireball, Reyn Frag Grenade).
const echoBowVm = buildEchoBowViewmodel();
echoBowVm.position.set(0.18, -0.14, -0.58);
echoBowVm.rotation.set(0.06, 0.08, -0.22);
echoBowVm.visible = false;
gun.add(echoBowVm);
const voltFireballVm = buildFireballViewmodel();
voltFireballVm.position.set(0.24, -0.22, -0.52);
voltFireballVm.visible = false;
gun.add(voltFireballVm);
const reynFragVm = buildFragViewmodel();
reynFragVm.position.set(0.24, -0.22, -0.52);
reynFragVm.visible = false;
gun.add(reynFragVm);
const novaSmokeVm = buildNovaSmokeViewmodel();
novaSmokeVm.position.set(0.24, -0.22, -0.52);
novaSmokeVm.visible = false;
gun.add(novaSmokeVm);
const dinoBarrelVm = buildDinoBarrelViewmodel();
dinoBarrelVm.visible = false;
gun.add(dinoBarrelVm);
const alchPotionVm = buildAlchPotionViewmodel();
alchPotionVm.position.set(0.24, -0.22, -0.52);
alchPotionVm.visible = false;
gun.add(alchPotionVm);
const pulsePillVm = buildPulsePillViewmodel();
pulsePillVm.position.set(0.24, -0.22, -0.52);
pulsePillVm.visible = false;
gun.add(pulsePillVm);
const neonFingerVm = buildNeonFingerViewmodel();
neonFingerVm.visible = false;
gun.add(neonFingerVm);
const engMineVm = buildEngineerMineViewmodel();
engMineVm.visible = false;
gun.add(engMineVm);
const fadeOrbVm = buildFadeOrbViewmodel();
fadeOrbVm.visible = false;
gun.add(fadeOrbVm);
let adsBlend=0;
function updateWeapon() {
  syncActiveReloadVars();
  if (gameMode === 'showdown' && sdEliminated) {
    gun.visible = false;
    const wsElHide = document.querySelector('#weaponSlots');
    if (wsElHide) wsElHide.style.display = 'none';
    return;
  }
  if (selected !== 3) leftHand.visible = false;
  const echoShockOn = ultHeldItem === 'echoShock';
  const bowOn = (hero === 'echo' && !!heroUltimates?.echoBow?.active) || echoShockOn;
  const neonLaserOn = hero === 'neon' && !!heroEAbilities2?.isNeonLaserActive?.();
  const usingUltVm = bowOn || neonLaserOn || (!!ultHeldItem && ultHeldItem !== 'tesakLeap' && ultHeldItem !== 'mortisTp');
  document.querySelector('#cross').classList.toggle('shotgun', (selected === 4 || selected === 20 || selected === 21) && !usingUltVm);
  const guardRifle=hero==='bastion'&&selected===1;bastionKit.visible=guardRifle && !usingUltVm;
  const brockUltMode = hero === 'brock' && (!!brockAgent?.isUltPrepared?.() || !!brockAgent?.isUltAiming?.() || !!brockAgent?.isUltBarraging?.());
  const brockMegaMode = hero === 'brock' && selected === 25 && !!brockAgent?.isMegaArmed?.();
  document.querySelector('#wname').textContent=echoShockOn?'ШОКОВАЯ СТРЕЛА // ЭХО':bowOn?'ЛАЗЕРНЫЙ ЛУК // ЭХО':neonLaserOn?'ЛАЗЕР ИЗ ПАЛЬЦЕВ // NEON':brockUltMode?'РАКЕТНЫЙ ДОЖДЬ // БРОК':brockMegaMode?'МЕГАРАКЕТА // БРОК':ultHeldItem==='voltFireball'?'ОГНЕННЫЙ ШАР // ВОЛЬТ':ultHeldItem==='reynFrag'?'ГРАНАТА // РЕЙН':ultHeldItem==='novaSmoke'?'СФЕРА ДЫМА // НОВА':ultHeldItem==='dinoBarrel'?'БОЧКА TNT // ДИНОДЕД':ultHeldItem==='tesakLeap'?'МОЩНЫЙ ПРЫЖОК // ТЕСАК':ultHeldItem==='alchEPotion'?'ВЗРЫВНОЕ ЗЕЛЬЕ // АЛХИМИК':ultHeldItem==='alchPotion'?'АЛХИМИЧЕСКОЕ ЗЕЛЬЕ // АЛХИМИК':ultHeldItem==='pulsePill'?'ПИЛЮЛЯ // ПУЛЬС':ultHeldItem==='engMine'?'СКРЫТАЯ МИНА // ИНЖЕНЕР':ultHeldItem==='mortisTp'?'ТЕНЕВОЙ ТЕЛЕПОРТ // МОРТИС':guardRifle?'СТРАЖ-47 // СТАБИЛИЗИРОВАННЫЙ':weapons[selected].name;
  document.querySelector('#winfo').textContent=echoShockOn?'ЛКМ — электрическая стрела (сфера R=7 м, 120 ур.)':bowOn?'3 выстрела · 100 ур. сквозь стены':neonLaserOn?'Беск. луч · 40 ур. / 0.15 с · ×2 в голову':brockUltMode?(brockAgent?.isUltBarraging?.()?'Залп из ракетницы (3 с · 9 ракет с огнём · стрельба заблокирована)':'Зажать ЛКМ — прицел R=7 клеток · Отпустить — 3 с залп из ракетницы'):brockMegaMode?'ЛКМ — Мегаракета ×1.8 (+25% скор., ломает стены и кусты в R=3.6 м)':ultHeldItem==='voltFireball'?'ЛКМ — огненный молотов':ultHeldItem==='reynFrag'?'ЛКМ — граната (R=6 м)':ultHeldItem==='novaSmoke'?'ЛКМ — сфера дыма (R=6 м)':ultHeldItem==='dinoBarrel'?'Зажать ЛКМ — бочка TNT (R=6.5 м, 200 ур.)':ultHeldItem==='tesakLeap'?'Зажать ЛКМ — прыжок до 32 м (R=8 м)':ultHeldItem==='alchEPotion'?'Зажать ЛКМ — зелье до 9 м (R=8 м: 200 ур. врагу / +150 HP своим)':ultHeldItem==='alchPotion'?'Зажать ЛКМ — зелье до 10 м (70 ур. в 4 м)':ultHeldItem==='pulsePill'?'Зажать ЛКМ — пилюля до 16 м (R=2.5 м: ±60 HP)':ultHeldItem==='engMine'?'Зажать ЛКМ — мина до 10 м (стройка 2 с, 200 ур.)':ultHeldItem==='mortisTp'?'ЛКМ — телепорт в точку до 20 м (и на возвышенности, каст 0.7 с)':guardRifle?'25 патр. · 50 / 150 ур. · зум ×1.5':weapons[selected].info;
  const iceChNow = hero === 'icemage' ? icemageAgent?.getChargeState?.() : null;
  document.querySelector('#ammo').textContent =
    echoShockOn ? 'ШОК · ЛКМ' : bowOn ? `${heroUltimates.echoBow.shotsLeft} / 3` : neonLaserOn ? `${heroEAbilities2.getNeonLaserRemaining().toFixed(1)} С` : brockUltMode ? (brockAgent?.isUltBarraging?.() ? 'ЗАЛП…' : 'ДОЖДЬ · ЛКМ') : brockMegaMode ? 'МЕГА · ЛКМ' : ultHeldItem === 'novaSmoke' ? 'СФЕРА · ЛКМ' : ultHeldItem === 'dinoBarrel' ? 'БОЧКА · ЛКМ' : ultHeldItem === 'tesakLeap' ? 'ПРЫЖОК · ЛКМ' : ultHeldItem === 'alchEPotion' ? 'ЗЕЛЬЕ E · ЛКМ' : ultHeldItem === 'alchPotion' ? 'ЗЕЛЬЕ · ЛКМ' : ultHeldItem === 'pulsePill' ? 'ПИЛЮЛЯ · ЛКМ' : ultHeldItem === 'engMine' ? 'МИНА · ЛКМ' : ultHeldItem === 'mortisTp' ? 'ТЕЛЕПОРТ · ЛКМ' : ultHeldItem ? 'УЛЬТА · ЛКМ' : selected === 16 && iceChNow ? (iceChNow.ready ? (iceChNow.mode === 'q' ? '6 СНЕЖКОВ · ЛКМ' : 'СНЕЖОК E · ЛКМ') : `ЗАРЯД ${iceChNow.remaining.toFixed(1)} с`) : selected===8||selected===11||selected===17||selected===19?'БЛИЖНИЙ БОЙ':reloadWeapon === selected ? 'ПЕРЕЗАРЯДКА…' : `${ammo[selected]} / ${weaponCapacity(selected)}`;
  for (const o of [gunBody, barrel, grip]) o.visible = !viewmodels[selected] && !agentIllusionActive && !usingUltVm;
  viewmodels.forEach((m, i) => {
    if (m) m.visible = i === selected && !agentIllusionActive && !usingUltVm;
  });
  echoBowVm.visible = bowOn && !agentIllusionActive;
  if (echoBowVm.userData?.lime) {
    echoBowVm.userData.lime.color.setHex(echoShockOn ? 0x38d9ff : 0xb7ff4a);
    echoBowVm.userData.lime.emissive.setHex(echoShockOn ? 0x1298cc : 0x55aa10);
  }
  voltFireballVm.visible = ultHeldItem === 'voltFireball' && !agentIllusionActive;
  reynFragVm.visible = ultHeldItem === 'reynFrag' && !agentIllusionActive;
  novaSmokeVm.visible = ultHeldItem === 'novaSmoke' && !agentIllusionActive;
  dinoBarrelVm.visible = ultHeldItem === 'dinoBarrel' && !agentIllusionActive;
  alchPotionVm.visible = (ultHeldItem === 'alchPotion' || ultHeldItem === 'alchEPotion') && !agentIllusionActive;
  pulsePillVm.visible = ultHeldItem === 'pulsePill' && !agentIllusionActive;
  neonFingerVm.visible = neonLaserOn && !agentIllusionActive;
  engMineVm.visible = ultHeldItem === 'engMine' && !agentIllusionActive;
  fadeOrbVm.visible = (ultHeldItem === 'fadeSeize' || ultHeldItem === 'fadeHaunt' || ultHeldItem === 'fadeProwler' || ultHeldItem === 'fortuneVortex') && !agentIllusionActive;
  gun.scale.setScalar(usingUltVm || viewmodels[selected] ? 1 : ([0.88, 1.15, 1.32, 0.88, 1][selected] ?? 1));
  illusionWeapon.visible=agentIllusionActive;
  if(scoped&&(usingUltVm||!(selected===2||selected===6||selected===23||(hero==='bastion'&&selected===1))))setScope(false);
  const wsEl = document.querySelector('#weaponSlots');
  if (wsEl) {
    const loadout = heroLoadout(hero);
    wsEl.style.display = started && !ended ? 'flex' : 'none';
    wsEl.innerHTML = loadout
      .map((wIdx, idx) => {
        const lbl = weaponShort(wIdx);
        const activeCls = wIdx === selected && !ultHeldItem ? ' active' : '';
        return `<div class="ws-slot${activeCls}"><span class="ws-key">${idx + 1}</span><span class="ws-ico">${getWeaponIconSvg(lbl)}</span><span class="ws-lbl">${lbl}</span></div>`;
      })
      .join('');
  }
}
modelDefs.forEach(
  (c, i) =>
    !['dual', 'shotgun','smg','marksman','lmg','knife','bizon','suppressed','bat','revolver','staff','usp','dinosticks','icestaff','tesakfists','alchstaff','mortisshovel','shorty','barrelshotguns','toyblaster','bulldog','carddeck','rocketlauncher','deagle','pandahands'].includes(c.f) &&
    new GLTFLoader().load(`${import.meta.env.BASE_URL}models/weapon-${c.f}.glb`, ({ scene: m }) => {
      m.position.set(...c.p);
      m.scale.setScalar(c.s);
      m.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = false;
          o.castShadow = false;
        }
      });
      gun.add(m);
      viewmodels[i] = m;
      if (i === 0) {
        addPistolMag(m);
        buildDual(m);
      }
      m.traverse((o) => {
        if (o.name === 'Magazine') o.userData.weaponMagazine = true;
      });
      updateWeapon();
    }),
);
{
  for(const[i,build]of[[7,buildLmg],[8,buildKnife]]){const m=build();m.rotation.order='YXZ';m.rotation.y=Math.PI;if(i===8)m.rotation.set(-.28,Math.PI+.56,.36);m.position.set(...modelDefs[i].p);m.scale.setScalar(modelDefs[i].s);m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});gun.add(m);viewmodels[i]=m;}
  applyKnifeTheme(hero);
  const dmr=buildPulseRifle();dmr.rotation.y=Math.PI;dmr.position.set(...modelDefs[6].p);dmr.scale.setScalar(modelDefs[6].s);gun.add(dmr);viewmodels[6]=dmr;
  const smg=buildSmg();smg.rotation.y=Math.PI;smg.position.set(...modelDefs[5].p);smg.scale.setScalar(modelDefs[5].s);gun.add(smg);viewmodels[5]=smg;
  for(const [i,factory] of [[9,buildBizon],[10,buildSuppressedM4],[12,buildBarleyRevolver],[13,buildNecroStaff],[14,buildUsp],[16,buildIceStaff],[18,buildAlchemistStaff],[20,buildShorty],[22,buildToyBlaster],[23,buildBulldog],[24,buildCardDeck],[25,buildRocketLauncher],[26,buildDesertEagle]]){const weapon=factory();weapon.rotation.y=Math.PI;weapon.position.set(...modelDefs[i].p);weapon.scale.setScalar(modelDefs[i].s);weapon.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});gun.add(weapon);viewmodels[i]=weapon;}
  applyUspMortisSkin(viewmodels[14], hero === 'mortis');
  {
    const dinoVm = buildDinoDualSticksViewmodel();
    gun.add(dinoVm);
    viewmodels[15] = dinoVm;
  }
  {
    const tesakVm = buildTesakFistsViewmodel();
    gun.add(tesakVm);
    viewmodels[17] = tesakVm;
  }
  {
    const pandaVm = buildPandaHandsViewmodel();
    gun.add(pandaVm);
    viewmodels[27] = pandaVm;
  }
  {
    const mortisVm = buildMortisShovelViewmodel();
    mortisVm.position.set(0.30, -0.24, -0.34);
    gun.add(mortisVm);
    viewmodels[19] = mortisVm;
  }
  {
    const barrelVm = buildBarrelDualShotgunsViewmodel();
    gun.add(barrelVm);
    viewmodels[21] = barrelVm;
  }
  {
    // Pivot sits at the exact hand grip point so the bat stays attached to the hand and its tip sweeps a clean circular sector!
    const batPivot = new THREE.Group();
    batPivot.name = 'BatPivot';
    batPivot.rotation.order = 'YXZ';
    batPivot.position.set(...modelDefs[11].p);
    const batModel = buildBibiBat();
    batModel.rotation.y = Math.PI;
    batModel.position.set(0, 0, 0);
    batModel.scale.setScalar(modelDefs[11].s);
    batModel.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
    batPivot.add(batModel);
    gun.add(batPivot);
    viewmodels[11] = batPivot;
  }
  const vm = buildShotgun();
  vm.rotation.y = Math.PI; // first-person weapons point down camera -Z
  vm.position.set(...modelDefs[4].p); vm.scale.setScalar(modelDefs[4].s);
  vm.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});
  gun.add(vm); viewmodels[4]=vm;
}
updateWeapon();
function setScope(on) {
 const guardRifle=(hero==='bastion'&&selected===1)||selected===6||selected===23;
 scoped=!!on&&(selected===2||guardRifle)&&started&&!paused&&!ended&&reloadTime<=0&&!(selected===2&&boltTime>0);
 const open=scoped&&guardRifle;
 document.querySelector('#scope').classList.toggle('active',scoped&&!open);
 document.querySelector('#bastionAds').classList.toggle('active',open);
 document.querySelector('#bastionAds').classList.toggle('pulse-optic',selected===6);
 document.querySelector('.cross').style.opacity=scoped?0:1;
 camera.fov=scoped?zoomFov(74,open?1.5:2):74;gun.visible=!scoped||open;camera.updateProjectionMatrix();
}
function notify(text) {
  const f = document.querySelector('#feed');
  f.textContent = text;
  f.classList.remove('pulse');
  void f.offsetWidth;
  f.classList.add('pulse');
  setTimeout(() => {
    if (f.textContent === text) f.textContent = '';
  }, 1500);
}
function endGame(win, reason, fromNet, customText = null) {
  if (ended) return;
  ended = true;
  stopBattleMusic();
  restoreSdSpectatedVisual();
  const specHudEnd = document.querySelector('#spectatorHud');
  if (specHudEnd) specHudEnd.style.display = 'none';
  const sdDeathEnd = document.querySelector('#sdDeathCenter');
  if (sdDeathEnd) sdDeathEnd.style.display = 'none';
  behaviorLearner.endSession();
  if (mp && !isGuest() && !fromNet) {
    const winTeam = reason === 'draw' ? null : (win ? myTeam() : (myTeam() === 'blue' ? 'red' : 'blue'));
    mpSend({ t: 'end', win: !win, winTeam, reason });
  }
  deathEl.style.display = 'none';
  const foeWord = myTeam() === 'blue' ? 'красные' : 'синие',
    foeCap = foeWord[0].toUpperCase() + foeWord.slice(1);
  mouseHeld = false;
  setScope(false);
  document.exitPointerLock();
  document.querySelector('#scoreboard')?.classList.remove('open');
  document.querySelector('#result').style.display = 'grid';
  syncReturnLobbyButtons();
  document.querySelector('#resultTitle').textContent = reason === 'showdown'
    ? (win ? '🏆 #1 МЕСТО · ПОБЕДА!' : `#${sdMyPlacement || 2} МЕСТО`)
    : reason === 'draw' ? 'НИЧЬЯ' : win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ';
  const starEl = document.querySelector('#starPlayer');
  if (starEl) {
    const mvp = pickStarPlayer();
    if (mvp) {
      const mvpHero = HEROES[mvp.hero]?.name || mvp.hero;
      starEl.textContent = `★ ЗВЁЗДНЫЙ ИГРОК: ${mvp.name} (${mvpHero}) · ${mvp.kills} уб. / ${mvp.assists} пом.`;
      starEl.style.display = 'block';
    } else {
      starEl.style.display = 'none';
    }
  }
  document.querySelector('#resultText').textContent =
    (reason === 'showdown'
      ? (customText ? `${customText} ` : win ? 'Вы остались последним выжившим в Столкновении! ' : `Вы заняли #${sdMyPlacement || 2} место в Столкновении. `)
      : reason === 'gems'
      ? win
        ? 'Вы собрали 10+ кристаллов и удержали их 26 секунд! '
        : 'Противники собрали 10+ кристаллов и удержали их 26 секунд. '
      : reason === 'hotzone100'
        ? win
          ? 'Ваша команда первой захватила обе зоны на 100%! '
          : 'Соперники первыми захватили обе зоны на 100%. '
      : reason === 'goals'
        ? win
          ? 'Ваша команда забила 3 гола в ворота соперника! '
          : 'Соперники забили 3 гола и выиграли матч. '
      : reason === 'bounty50'
        ? win
          ? 'Ваша команда первой набрала 50 звёзд! '
          : 'Соперники первыми набрали 50 звёзд. '
      : reason === 'bluestar'
        ? win
          ? 'Время вышло — равный счёт по звёздам, победа по Синей звезде! '
          : 'Время вышло — равный счёт по звёздам, соперники победили по Синей звезде. '
        : reason === 'left'
          ? 'Соперник отключился. '
          : reason === 'draw'
            ? (gameMode === 'hotzone' ? 'Время вышло — ничья по процентам захвата. ' : gameMode === 'destraball' ? 'Время вышло — ничья по голам. ' : gameMode === 'bounty' ? 'Время вышло — ничья по звёздам. ' : 'Время вышло — по целям ничья. ')
            : reason === 'time'
              ? gameMode === 'hotzone'
                ? win
                  ? 'Время вышло — ваша команда захватила больший процент зон! '
                  : `Время вышло — ${foeWord} захватили больший процент зон. `
                : gameMode === 'destraball'
                ? win
                  ? 'Время вышло — ваша команда забила больше голов! '
                  : `Время вышло — ${foeWord} забили больше голов. `
                : gameMode === 'bounty'
                ? win
                  ? 'Время вышло — ваша команда набрала больше звёзд! '
                  : `Время вышло — ${foeWord} набрали больше звёзд. `
                : win
                  ? 'Время вышло — вы разрушили больше целей. '
                  : `Время вышло — ${foeWord} разрушили больше целей. `
              : win
                ? `Все ${foeWord} цели разрушены. `
                : hp <= 0 && !mp
                  ? 'Вы погибли. '
                  : `${foeCap} бойцы разрушили ваши цели. `) +
    `Очки: ${score}.` +
    (mp ? ` Дуэль: убийств ${pvpKills}, смертей ${pvpDeaths}.` : '');
  showSummary(win, reason);
}
// Hearing uses distance rather than line of sight; normal tracking resumes afterward.
function playerSound(type, radius) {
  sound(type);
  alertBots(camera.position, radius, myTeam(), ME);
}
let footTimer = 0;
const ray = new THREE.Raycaster();
const DUAL_ORB_RADIUS = 0.27; // Enlarged dual blaster plasma orbs (2x radius -> forgiving hit volume!)
function dualOrbTracer(start, end, color = 0x38e8ff) {
  const delta = end.clone().sub(start), len = delta.length();
  if (len < 0.05) return;
  const dir = delta.clone().divideScalar(len);
  const group = new THREE.Group();
  const beamGeo = new THREE.CylinderGeometry(0.055, 0.055, len, 8);
  const beamMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, depthWrite: false });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.copy(start).addScaledVector(dir, len * 0.5);
  beam.quaternion.setFromUnitVectors(UP, dir);
  beam.raycast = () => {};
  group.add(beam);
  const orbGeo = new THREE.SphereGeometry(DUAL_ORB_RADIUS, 12, 10);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.raycast = () => {};
  group.add(orb);
  const haloGeo = new THREE.SphereGeometry(DUAL_ORB_RADIUS * 1.25, 12, 10);
  const haloMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.raycast = () => {};
  group.add(halo);
  scene.add(group);
  const t0 = performance.now(), dur = 95;
  const step = () => {
    const u = Math.min(1, (performance.now() - t0) / dur);
    const pos = start.clone().lerp(end, Math.min(1, u * 1.35));
    orb.position.copy(pos);
    halo.position.copy(pos);
    beamMat.opacity = 0.45 * (1 - u);
    orbMat.opacity = 0.95 * (1 - u * u);
    haloMat.opacity = 0.55 * (1 - u);
    if (u < 1) requestAnimationFrame(step);
    else {
      scene.remove(group);
      beamGeo.dispose(); beamMat.dispose();
      orbGeo.dispose(); orbMat.dispose();
      haloGeo.dispose(); haloMat.dispose();
    }
  };
  step();
}
function shortyTierDamage(dist, head) {
  if (dist < 5.0) return head ? 200 : 150;
  if (dist <= 10.0) return head ? 120 : 80;
  return head ? 60 : 40;
}
function fireBarrelShotgun() {
  ammo[21]--; stats.shots++; recoil = 0.16;
  const side = barrelAgent.nextShotgunSide(); // Alternates 0 (left) <-> 1 (right)
  playerSound('shotgun', 32);
  const crossEl = document.querySelector('#cross'); crossEl.classList.add('kick');
  clearTimeout(crossEl._kick); crossEl._kick = setTimeout(() => crossEl.classList.remove('kick'), 100);
  document.querySelector('#flash').style.opacity = '.2';
  setTimeout(() => (document.querySelector('#flash').style.opacity = '0'), 60);
  camera.updateMatrixWorld(true);
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
    up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const from = camera.position.clone().addScaledVector(right, side === 0 ? -0.18 : 0.18);
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const forward = ray.ray.direction.clone();
  const targets = [
    ...solids,
    ...necroAgent.minionRoots(myTeam()),
    ...engineerStations.meshes(myTeam()),
    ...heroEAbilities2.mineMeshes(myTeam()),
    ...heroUltimates.jetMissileMeshes(myTeam()),
    ...kuferAgent.anchorMeshes(myTeam()),
    ...skyeAgent.remoteWolfMeshes(myTeam()),
    ...skyeAgent.jellyMeshes(myTeam()),
    ...fadeAgent.prowlerMeshes(myTeam()),
    ...fadeAgent.hauntHeadMeshes(myTeam()),
    ...dinodedChicken.getTargetMeshes(myTeam()),
    ...expansion.deviceMeshes(),
    ...turrets.meshes(),
    ...bots.filter((b) => b.alive && (b.team !== myTeam() || soloAgents.isDisoriented())).map((b) => b.g),
    ...(mp ? hittableRemoteMeshes() : []),
    ...generators.filter((g) => g.health > 0).map((g) => g.g),
  ];
  for (const b of bots) if (b.alive) b.g.updateMatrixWorld(true);
  if (mp) for (const r of remotes.values()) if (r.g) r.g.updateMatrixWorld(true);

  const botDamage = new Map(), genDamage = new Map(), remoteDamage = new Map(), tracerPoints = [];
  let hitAny = false, killed = false, impactCount = 0;
  // Exact 2x solid angle (cone radius * sqrt(2)) & 1.5x damage per pellet!
  const spreadMul = Math.max(0.65, lastSpreadScale) * BARREL_SHOTGUN_SPREAD_MUL;
  for (const [x, y] of shotgunPattern()) {
    const dir = forward.clone().addScaledVector(right, x * spreadMul).addScaledVector(up, y * spreadMul).normalize();
    ray.set(from, dir); ray.far = 36;
    let end = from.clone().addScaledVector(dir, 36);
    const barHit = heroEAbilities.blockedByBarrier(from, end, myTeam());
    const barDist = barHit ? barHit.distanceTo(from) : Infinity;
    let pelletStopped = false;
    for (const hit of ray.intersectObjects(targets, true)) {
      if (hit.distance >= barDist) { fx.sparks(barHit, null, 'heal', 5, 2.8); end = barHit; pelletStopped = true; break; }
      if (hit.object.userData.necroShield) { fx.sparks(hit.point, null, 'heal', 6, 3); end = hit.point; pelletStopped = true; break; }
      const pDmg = shotgunPelletDamage(hit.distance) * BARREL_SHOTGUN_PELLET_DMG_MUL;
      if (hit.object.userData.engMine) { if (heroEAbilities2.damageMine(hit.object.userData.engMine, pDmg)) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.sdBox) { if (showdownMode.damageBox(hit.object.userData.sdBox, pDmg * (showdownMode.getStatMultipliers(localUid()).dmgMul || 1))) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.engStation) { if (engineerStations.damage(hit.object.userData.engStation, pDmg)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.jetMissile) { if (heroUltimates.damageJetMissile(hit.object.userData.jetMissile, pDmg)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.kuferAnchor) { if (kuferAgent.damageAnchor(hit.object.userData.kuferAnchor, pDmg)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.skyeWolf) { if (skyeAgent.damageRemoteWolf(pDmg)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.dinoChickenHitbox) { if (dinodedChicken.damageTarget(hit.object, pDmg)) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.fadeProwler) { if (fadeAgent.damageProwler(hit.object.userData.fadeProwler, pDmg)) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.fadeHauntHead) { if (fadeAgent.damageHauntHead(hit.object.userData.fadeHauntHead, 1)) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.skyeJelly) { if (skyeAgent.damageJelly(hit.object.userData.skyeJelly, pDmg)) hitAny = true; end = hit.point; pelletStopped = true; break; }
      if (hit.object.userData.necroMinion) { necroAgent.damageMinion(hit.object.userData.necroMinion, pDmg * (hit.object.userData.isHead ? 1.75 : 1)); hitAny = true; end = hit.point; break; }
      if (hit.object.userData.turret) { turrets.damage(hit.object.userData.turret, pDmg); end = hit.point; break; }
      if (hit.object.userData.revealDevice) { expansion.damageDevice(hit.object.userData.revealDevice, pDmg); end = hit.point; break; }
      const b = botOf(hit.object), gen = generators.find((g) => g.g === hit.object || g.g.getObjectById(hit.object.id));
      if (b && !b.alive) continue;
      if (mp && isRemoteMesh(hit.object)) {
        const hitRem = remoteOfMesh(hit.object);
        if (hitRem && hitRem.alive && !hitRem.invulnerable && (hitRem.team !== myTeam() || soloAgents.isDisoriented())) {
          remoteDamage.set(hitRem, (remoteDamage.get(hitRem) || 0) + pDmg * (hit.object.userData.isHead ? 1.75 : 1));
          hitAny = true;
        }
        end = hit.point; break;
      }
      if (b) {
        const head = !!hit.object.userData.isHead || hit.object === b.head;
        const prev = botDamage.get(b) || { damage: 0, head: false, point: hit.point, dir };
        prev.damage += pDmg * (head ? 1.75 : 1); prev.head ||= head;
        botDamage.set(b, prev);
        hitAny = true; end = hit.point; break;
      }
      if (gen) { if (isFoeGen(gen)) { genDamage.set(gen, (genDamage.get(gen) || 0) + pDmg); hitAny = true; } end = hit.point; break; }
      if (impactCount++ < 2) fx.impact(hit, dir);
      end = hit.point; pelletStopped = true; break;
    }
    if (!pelletStopped && barHit && end.distanceTo(from) > barDist) {
      fx.sparks(barHit, null, 'heal', 5, 2.8);
      end = barHit;
    }
    damageBushesSeg(from, end, 33);
    tracerPoints.push(from, end);
  }
  ray.far = Infinity;
  for (const [b, h] of botDamage) {
    const km = buildKillMeta({ head: h.head, wall: false, weapon: 21, point: h.point });
    if (isGuest()) mpSend({ t: 'hb', i: b.index, n: h.damage, head: h.head, d: h.dir.toArray(), from: from.toArray(), kf: km });
    else if (hurtBot(b, h.damage, h.dir, from)) { creditKill(h.head); pushKillEvent({ killer: HEROES[hero]?.name || 'БОЧОНОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km }); killed = true; }
    fx.sparks(h.point, null, 'bot', 8, 3);
  }
  for (const [hitRem, totalDmg] of remoteDamage) {
    const km = buildKillMeta({ head: false, wall: false, weapon: 21, point: hitRem.eye });
    mpSend({ t: 'dmg', to: hitRem.id, n: totalDmg, by: 'player', kf: km });
    fx.sparks(hitRem.eye, null, 'bot', 8, 3);
  }
  for (const [g, totalDmg] of genDamage) playerHitBattery(g, totalDmg);
  const geo = new THREE.BufferGeometry().setFromPoints(tracerPoints);
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffc84a, transparent: true, opacity: 0.72 }));
  scene.add(lines);
  setTimeout(() => { scene.remove(lines); geo.dispose(); lines.material.dispose(); }, 65);
  if (mp && tracerPoints.length >= 2) mpSend({ t: 'shot', w: 21, f: tracerPoints[0].toArray().map(r2), e: tracerPoints[1].toArray().map(r2) });
  if (hitAny) { stats.hits++; sound(killed ? 'kill' : 'hitmark'); }
  applyAimKick(0.018);
  if (ammo[21] === 0) startReload();
  updateObjectives();
  updateWeapon();
}
function fireShorty() {
  ammo[20]--; stats.shots++; recoil = 0.24;
  playerSound('shotgun', 30);
  const crossEl = document.querySelector('#cross'); crossEl.classList.add('kick');
  clearTimeout(crossEl._kick); crossEl._kick = setTimeout(() => crossEl.classList.remove('kick'), 100);
  document.querySelector('#flash').style.opacity = '.22';
  setTimeout(() => (document.querySelector('#flash').style.opacity = '0'), 65);
  camera.updateMatrixWorld(true);
  const from = camera.position.clone(),
    right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
    up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const forward = ray.ray.direction.clone();
  const targets = [
    ...solids,
    ...necroAgent.minionRoots(myTeam()),
    ...engineerStations.meshes(myTeam()),
    ...heroEAbilities2.mineMeshes(myTeam()),
    ...heroUltimates.jetMissileMeshes(myTeam()),
    ...kuferAgent.anchorMeshes(myTeam()),
    ...skyeAgent.remoteWolfMeshes(myTeam()),
    ...skyeAgent.jellyMeshes(myTeam()),
    ...fadeAgent.prowlerMeshes(myTeam()),
    ...fadeAgent.hauntHeadMeshes(myTeam()),
    ...dinodedChicken.getTargetMeshes(myTeam()),
    ...expansion.deviceMeshes(),
    ...turrets.meshes(),
    ...bots.filter((b) => b.alive && (b.team !== myTeam() || soloAgents.isDisoriented())).map((b) => b.g),
    ...(mp ? hittableRemoteMeshes() : []),
    ...generators.filter((g) => g.health > 0).map((g) => g.g),
  ];
  for (const b of bots) if (b.alive) b.g.updateMatrixWorld(true);
  if (mp) for (const r of remotes.values()) if (r.g) r.g.updateMatrixWorld(true);

  const botHits = new Map(), remoteHits = new Map(), genHits = new Map(), tracerPoints = [];
  let hitAny = false, killed = false, impactCount = 0;
  const pattern = [[0, 0], [0.032, 0], [-0.032, 0], [0, 0.032], [0, -0.032], [0.022, 0.022], [-0.022, -0.022]];
  for (const [px, py] of pattern) {
    const dir = forward.clone().addScaledVector(right, px).addScaledVector(up, py).normalize();
    ray.set(from, dir); ray.far = 36;
    let end = from.clone().addScaledVector(dir, 36);
    const barHit = heroEAbilities.blockedByBarrier(from, end, myTeam());
    const barDist = barHit ? barHit.distanceTo(from) : Infinity;
    let stopped = false;
    for (const hit of ray.intersectObjects(targets, true)) {
      if (hit.distance >= barDist) { fx.sparks(barHit, null, 'heal', 5, 2.8); end = barHit; stopped = true; break; }
      if (hit.object.userData.necroShield) { fx.sparks(hit.point, null, 'heal', 6, 3); end = hit.point; stopped = true; break; }
      const dTier = shortyTierDamage(hit.distance, !!hit.object.userData.isHead);
      if (hit.object.userData.engMine) { if (heroEAbilities2.damageMine(hit.object.userData.engMine, dTier)) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.sdBox) { if (showdownMode.damageBox(hit.object.userData.sdBox, (dTier / pattern.length) * (showdownMode.getStatMultipliers(localUid()).dmgMul || 1))) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.engStation) { if (engineerStations.damage(hit.object.userData.engStation, dTier / pattern.length)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.jetMissile) { if (heroUltimates.damageJetMissile(hit.object.userData.jetMissile, dTier)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.kuferAnchor) { if (kuferAgent.damageAnchor(hit.object.userData.kuferAnchor, dTier)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.skyeWolf) { if (skyeAgent.damageRemoteWolf(dTier / pattern.length)) hitAny = true; end = hit.point; break; }
      if (hit.object.userData.dinoChickenHitbox) { if (dinodedChicken.damageTarget(hit.object, dTier / pattern.length)) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.fadeProwler) { if (fadeAgent.damageProwler(hit.object.userData.fadeProwler, dTier / pattern.length)) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.fadeHauntHead) { if (fadeAgent.damageHauntHead(hit.object.userData.fadeHauntHead, 1)) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.skyeJelly) { if (skyeAgent.damageJelly(hit.object.userData.skyeJelly, dTier / pattern.length)) hitAny = true; end = hit.point; stopped = true; break; }
      if (hit.object.userData.necroMinion) { necroAgent.damageMinion(hit.object.userData.necroMinion, dTier / pattern.length); hitAny = true; end = hit.point; break; }
      if (hit.object.userData.turret) { turrets.damage(hit.object.userData.turret, dTier / pattern.length); end = hit.point; break; }
      if (hit.object.userData.revealDevice) { expansion.damageDevice(hit.object.userData.revealDevice, dTier); end = hit.point; break; }
      const b = botOf(hit.object), gen = generators.find((g) => g.g === hit.object || g.g.getObjectById(hit.object.id));
      if (b && !b.alive) continue;
      if (mp && isRemoteMesh(hit.object)) {
        const hitRem = remoteOfMesh(hit.object);
        if (hitRem && hitRem.alive && !hitRem.invulnerable && (hitRem.team !== myTeam() || soloAgents.isDisoriented())) {
          const prev = remoteHits.get(hitRem) || { dist: hit.distance, head: false, point: hit.point };
          prev.dist = Math.min(prev.dist, hit.distance);
          prev.head = prev.head || !!hit.object.userData.isHead;
          remoteHits.set(hitRem, prev);
          hitAny = true;
        }
        end = hit.point; break;
      }
      if (b) {
        const head = !!hit.object.userData.isHead || hit.object === b.head;
        const prev = botHits.get(b) || { dist: hit.distance, head: false, point: hit.point, dir };
        prev.dist = Math.min(prev.dist, hit.distance);
        prev.head = prev.head || head;
        botHits.set(b, prev);
        hitAny = true; end = hit.point; break;
      }
      if (gen) {
        if (isFoeGen(gen)) {
          genHits.set(gen, Math.max(genHits.get(gen) || 0, shortyTierDamage(hit.distance, false)));
          hitAny = true;
        }
        end = hit.point; break;
      }
      if (impactCount++ < 2) fx.impact(hit, dir);
      end = hit.point; stopped = true; break;
    }
    if (!stopped && barHit && end.distanceTo(from) > barDist) {
      fx.sparks(barHit, null, 'heal', 5, 2.8);
      end = barHit;
    }
    damageBushesSeg(from, end, 40);
    tracerPoints.push(from, end);
  }
  ray.far = Infinity;
  for (const [b, h] of botHits) {
    const dmg = shortyTierDamage(h.dist, h.head);
    const km = buildKillMeta({ head: h.head, wall: false, weapon: 20, point: h.point });
    if (isGuest()) mpSend({ t: 'hb', i: b.index, n: dmg, head: h.head, d: h.dir.toArray(), from: from.toArray(), kf: km });
    else if (hurtBot(b, dmg, h.dir, from)) { creditKill(h.head); pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km }); killed = true; }
    fx.sparks(h.point, null, 'bot', h.head ? 12 : 8, 3.2);
  }
  for (const [hitRem, h] of remoteHits) {
    const dmg = shortyTierDamage(h.dist, h.head);
    const km = buildKillMeta({ head: h.head, wall: false, weapon: 20, point: h.point });
    mpSend({ t: 'dmg', to: hitRem.id, n: dmg, head: h.head, by: 'player', kf: km });
    fx.sparks(h.point, null, 'bot', h.head ? 12 : 8, 3.2);
  }
  for (const [g, dmg] of genHits) playerHitBattery(g, dmg);
  const geo = new THREE.BufferGeometry().setFromPoints(tracerPoints);
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.72 }));
  scene.add(lines);
  setTimeout(() => { scene.remove(lines); geo.dispose(); lines.material.dispose(); }, 65);
  if (mp && tracerPoints.length >= 2) mpSend({ t: 'shot', w: 20, f: tracerPoints[0].toArray().map(r2), e: tracerPoints[1].toArray().map(r2) });
  if (hitAny) { stats.hits++; sound(killed ? 'kill' : 'hitmark'); }
  applyAimKick(0.022);
  if (ammo[20] === 0) startReload();
  updateObjectives();
  updateWeapon();
}
const NEON_SHOTGUN_DMG_MUL = 1.15;
function fireShotgun() {
  ammo[4]--; stats.shots++; shotgunPump = 0.3; recoil = 0.2;
  playerSound('shotgun', 32);
  const crossEl = document.querySelector('#cross'); crossEl.classList.add('kick');
  clearTimeout(crossEl._kick); crossEl._kick = setTimeout(()=>crossEl.classList.remove('kick'),100);
  document.querySelector('#flash').style.opacity = '.2';
  setTimeout(()=>document.querySelector('#flash').style.opacity='0',65);
  camera.updateMatrixWorld(true);
  const from=camera.position.clone(), right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0), up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
  ray.setFromCamera(new THREE.Vector2(0,0),camera);const forward=ray.ray.direction.clone();
  const targets=[...solids,...necroAgent.minionRoots(myTeam()),...engineerStations.meshes(myTeam()),...heroEAbilities2.mineMeshes(myTeam()),...heroUltimates.jetMissileMeshes(myTeam()),...kuferAgent.anchorMeshes(myTeam()),...skyeAgent.remoteWolfMeshes(myTeam()),...skyeAgent.jellyMeshes(myTeam()),...fadeAgent.prowlerMeshes(myTeam()),...fadeAgent.hauntHeadMeshes(myTeam()),...dinodedChicken.getTargetMeshes(myTeam()),...expansion.deviceMeshes(),...turrets.meshes(),...bots.filter(b=>b.alive&&(b.team!==myTeam()||soloAgents.isDisoriented())).map(b=>b.g),...(mp?hittableRemoteMeshes():[]),...generators.filter(g=>g.health>0).map(g=>g.g)];
  for(const b of bots) if(b.alive)b.g.updateMatrixWorld(true);
  if(mp) for(const r of remotes.values()) if(r.g) r.g.updateMatrixWorld(true);
  const botDamage=new Map(), genDamage=new Map(), remoteDamage=new Map(), tracerPoints=[];
  let hitAny=false,killed=false,impactCount=0;
  const sgDmg = (d) => shotgunPelletDamage(d) * NEON_SHOTGUN_DMG_MUL;
  for(const [x,y] of shotgunPattern()) {
    const dir=forward.clone().addScaledVector(right,x*Math.max(.65,lastSpreadScale)).addScaledVector(up,y*Math.max(.65,lastSpreadScale)).normalize();
    ray.set(from,dir);ray.far=36;
    let end=from.clone().addScaledVector(dir,36);
    const barHit = heroEAbilities.blockedByBarrier(from, end, myTeam());
    const barDist = barHit ? barHit.distanceTo(from) : Infinity;
    let pelletStopped = false;
    for(const hit of ray.intersectObjects(targets,true)) {
      if (hit.distance >= barDist) { fx.sparks(barHit, null, 'heal', 5, 2.8); end = barHit; pelletStopped = true; break; }
      if(hit.object.userData.necroShield){fx.sparks(hit.point,null,'heal',6,3);end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.engMine){if(heroEAbilities2.damageMine(hit.object.userData.engMine,sgDmg(hit.distance)))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.sdBox){if(showdownMode.damageBox(hit.object.userData.sdBox,sgDmg(hit.distance)*(showdownMode.getStatMultipliers(localUid()).dmgMul||1)))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.engStation){if(engineerStations.damage(hit.object.userData.engStation,sgDmg(hit.distance)))hitAny=true;end=hit.point;break;}
   if(hit.object.userData.jetMissile){if(heroUltimates.damageJetMissile(hit.object.userData.jetMissile,sgDmg(hit.distance)))hitAny=true;end=hit.point;break;}
      if(hit.object.userData.kuferAnchor){if(kuferAgent.damageAnchor(hit.object.userData.kuferAnchor,sgDmg(hit.distance)))hitAny=true;end=hit.point;break;}
      if(hit.object.userData.skyeWolf){if(skyeAgent.damageRemoteWolf(sgDmg(hit.distance)))hitAny=true;end=hit.point;break;}
      if(hit.object.userData.dinoChickenHitbox){if(dinodedChicken.damageTarget(hit.object,sgDmg(hit.distance)))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.fadeProwler){if(fadeAgent.damageProwler(hit.object.userData.fadeProwler,sgDmg(hit.distance)))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.fadeHauntHead){if(fadeAgent.damageHauntHead(hit.object.userData.fadeHauntHead,1))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.skyeJelly){if(skyeAgent.damageJelly(hit.object.userData.skyeJelly,sgDmg(hit.distance)))hitAny=true;end=hit.point;pelletStopped=true;break;}
      if(hit.object.userData.necroMinion){const dmg=sgDmg(hit.distance)*(hit.object.userData.isHead?1.75:1);necroAgent.damageMinion(hit.object.userData.necroMinion,dmg);hitAny=true;end=hit.point;break;}
      if(hit.object.userData.turret){turrets.damage(hit.object.userData.turret,sgDmg(hit.distance));end=hit.point;break;}
      if(hit.object.userData.revealDevice){expansion.damageDevice(hit.object.userData.revealDevice,sgDmg(hit.distance));end=hit.point;break;}
      const b=botOf(hit.object),gen=generators.find(g=>g.g===hit.object||g.g.getObjectById(hit.object.id));
      if(b&&!b.alive)continue;
      const damage=sgDmg(hit.distance);
      if(mp&&isRemoteMesh(hit.object)) {
        const hitRem = remoteOfMesh(hit.object);
        if (hitRem && hitRem.alive && !hitRem.invulnerable && (hitRem.team !== myTeam() || soloAgents.isDisoriented())) {
          remoteDamage.set(hitRem, (remoteDamage.get(hitRem) || 0) + damage * (hit.object.userData.isHead ? 1.75 : 1));
          hitAny = true;
        }
        end=hit.point;break;
      }
      if(b) {
        const head=!!hit.object.userData.isHead||hit.object===b.head;
        const previous=botDamage.get(b)||{damage:0,head:false,point:hit.point,dir};
        previous.damage+=damage*(head?1.75:1);previous.head ||= head;botDamage.set(b,previous);
        hitAny=true;end=hit.point;break;
      }
      if(gen) {if(isFoeGen(gen)){genDamage.set(gen,(genDamage.get(gen)||0)+damage);hitAny=true;}end=hit.point;break;}
      if(impactCount++<2)fx.impact(hit,dir);
      end=hit.point;pelletStopped=true;break;
    }
    if (!pelletStopped && barHit && end.distanceTo(from) > barDist) {
      fx.sparks(barHit, null, 'heal', 5, 2.8);
      end = barHit;
    }
    damageBushesSeg(from, end, 22);
    tracerPoints.push(from,end);
  }
  ray.far=Infinity;
  for(const [b,h] of botDamage) {
    const km = buildKillMeta({ head: h.head, wall: false, weapon: 4, point: h.point });
    if(isGuest())mpSend({t:'hb',i:b.index,n:h.damage,head:h.head,d:h.dir.toArray(),from:from.toArray(),kf:km});
    else if(hurtBot(b,h.damage,h.dir,from)){creditKill(h.head);pushKillEvent({killer:HEROES[hero]?.name||'ИГРОК',killerTeam:myTeam(),victim:'БОТ',victimTeam:b.team||'red',...km});killed=true;}
    fx.sparks(h.point,null,'bot',8,3);
  }
  for(const [gen,damage] of genDamage) {
    playerHitBattery(gen, damage);
  }
  if(mp) for(const [hitRem, dmgVal] of remoteDamage) {
    if(dmgVal>0) mpSend({t:'dmg',to:hitRem.id,n:dmgVal,by:'player',kf:buildKillMeta({head:false,wall:false,weapon:4,point:hitRem.eye})});
  }
  if(hitAny){stats.hits++;sound(killed?'kill':'hitmark');}
  if(mp)mpSend({t:'shot',w:4,f:from.toArray().map(r2),e:tracerPoints[1].toArray().map(r2)});
  const geometry=new THREE.BufferGeometry().setFromPoints(tracerPoints);
  const material=new THREE.LineBasicMaterial({color:0xffd4a0,transparent:true,opacity:.55});
  const streaks=new THREE.LineSegments(geometry,material);streaks.raycast=()=>{};scene.add(streaks);
  setTimeout(()=>{scene.remove(streaks);geometry.dispose();material.dispose();},70);
  applyAimKick(.03);updateObjectives();if(ammo[4]===0)startReload();updateWeapon();
}
function applyAimKick(amount){pitch=aimRecoil.kick(camera.rotation.x,amount);camera.rotation.x=pitch;}
function fireBibiBat() {
  batDir = batNextDir;
  batNextDir = mouseHeld ? -batDir : 1;
  batSwing = BIBI_BAT_SWING_DUR;
  if (mp) mpSend({ t: 'bibiSwing', dir: batDir, dur: BIBI_BAT_SWING_DUR });
  stats.shots++;
  playerSound('batSwing', 6);
  const from = camera.position.clone();
  const fwd = camera.getWorldDirection(new THREE.Vector3()).normalize();
  damageBushesRad(from.clone().addScaledVector(fwd, 2.1), 2.5, 105);
  // Expanded 3D spherical sector hitbox: radius 4.2 m, wide ~148 deg spherical cone.
  const BAT_RANGE = 4.2;
  const BAT_CONE_COS = 0.28;
  // Crosshair raycast + head-sphere proximity: guarantees 180 headshot whenever opponent's head is in crosshair!
  camera.updateMatrixWorld(true);
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  ray.far = BAT_RANGE + 0.4;
  const headRayTargets = [
    ...bots.filter((b) => b.alive && (b.team !== myTeam() || soloAgents.isDisoriented())).map((b) => b.g),
    ...(mp ? hittableRemoteMeshes() : []),
  ];
  for (const b of bots) if (b.alive) b.g.updateMatrixWorld(true);
  if (mp) for (const r of remotes.values()) if (r.g) r.g.updateMatrixWorld(true);
  const aimHeadHits = ray.intersectObjects(headRayTargets, true);
  ray.far = Infinity;
  const crosshairHeadBot = aimHeadHits.find((h) => h.object.userData.isHead || h.object === botOf(h.object)?.head);
  const aimedBotHead = crosshairHeadBot ? botOf(crosshairHeadBot.object) : null;
  const aimedRemoteHead = crosshairHeadBot && mp && isRemoteMesh(crosshairHeadBot.object) ? remoteOfMesh(crosshairHeadBot.object) : null;
  const headInCrosshair = (headPos, radius = 0.36) => {
    const toHead = headPos.clone().sub(from);
    const proj = toHead.dot(fwd);
    if (proj <= 0 || proj > BAT_RANGE + 0.35) return false;
    const closest = from.clone().addScaledVector(fwd, proj);
    return closest.distanceTo(headPos) <= radius;
  };
  let hitBody = false, hitHard = false, killed = false;
  for (const b of bots) {
    if (!b.alive || (b.team === myTeam() && !soloAgents.isDisoriented())) continue;
    const bCenter = b.g.position.clone().add(new THREE.Vector3(0, 1.05, 0));
    const bHeadPos = b.g.position.clone().add(new THREE.Vector3(0, 1.55, 0));
    const delta = bCenter.clone().sub(from);
    const dist = delta.length();
    if (dist > BAT_RANGE) continue;
    if (dist > 0.35 && delta.dot(fwd) / dist < BAT_CONE_COS) continue;
    if (visibility.blocked(from, bCenter) && visibility.blocked(from, bHeadPos)) continue;
    const head = aimedBotHead === b || headInCrosshair(bHeadPos, 0.25);
    const dmg = head ? 180 : 105;
    const km = buildKillMeta({ head, wall: false, weapon: 11, point: head ? bHeadPos : bCenter });
    if (isGuest()) mpSend({ t: 'hb', i: b.index, n: dmg, head, d: fwd.toArray(), from: from.toArray(), kf: km });
    else if (hurtBot(b, dmg, fwd, from)) {
      creditKill(head);
      pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
      killed = true;
    }
    fx.sparks(head ? bHeadPos : bCenter, null, 'bot', 12, 4.5);
    hitBody = true;
  }
  if (mp) {
    for (const r of enemyRemotes()) {
      const rCenter = r.eye.clone().add(new THREE.Vector3(0, -0.5, 0));
      const delta = rCenter.clone().sub(from);
      const dist = delta.length();
      if (dist <= BAT_RANGE && (dist <= 0.35 || delta.dot(fwd) / dist >= BAT_CONE_COS) && (!visibility.blocked(from, rCenter) || !visibility.blocked(from, r.eye))) {
        const head = aimedRemoteHead === r || headInCrosshair(r.eye, 0.25);
        const dmg = head ? 180 : 105;
        mpSend({ t: 'dmg', to: r.id, n: dmg, by: 'player', kf: buildKillMeta({ head, wall: false, weapon: 11, point: head ? r.eye : rCenter }) });
        fx.sparks(head ? r.eye : rCenter, null, 'bot', 12, 4.5);
        hitBody = true;
      }
    }
  }
  for (const gen of generators) {
    if (gen.health <= 0 || !isFoeGen(gen)) continue;
    const gPos = gen.g.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    const delta = gPos.clone().sub(from);
    const dist = delta.length();
    if (dist <= BAT_RANGE + 0.3 && (dist <= 0.4 || delta.dot(fwd) / dist >= BAT_CONE_COS) && !visibility.blocked(from, gPos)) {
      if (playerHitBattery(gen, 105)) hitHard = true;
      fx.batteryHit(gPos);
    }
  }
  for (const mRoot of heroUltimates.jetMissileMeshes(myTeam())) {
    const m = mRoot.children[0]?.userData?.jetMissile || mRoot.children[1]?.userData?.jetMissile;
    if (!m) continue;
    const delta = m.p.clone().sub(from);
    const dist = delta.length();
    if (dist <= BAT_RANGE + 0.4 && (dist <= 0.5 || delta.dot(fwd) / dist >= BAT_CONE_COS)) {
      if (heroUltimates.damageJetMissile(m, 105)) hitHard = true;
    }
  }
  for (const aRoot of kuferAgent.anchorMeshes(myTeam())) {
    const ref = aRoot.children[0]?.userData?.kuferAnchor;
    if (!ref) continue;
    const aPos = aRoot.position.clone().add(new THREE.Vector3(0, 0.25, 0));
    const delta = aPos.clone().sub(from);
    const dist = delta.length();
    if (dist <= BAT_RANGE + 0.4 && (dist <= 0.6 || delta.dot(fwd) / dist >= BAT_CONE_COS)) {
      if (kuferAgent.damageAnchor(ref, 105)) hitHard = true;
    }
  }
  for (const wRoot of skyeAgent.remoteWolfMeshes(myTeam())) {
    const wPos = wRoot.position.clone().add(new THREE.Vector3(0, 0.6, 0));
    const delta = wPos.clone().sub(from);
    const dist = delta.length();
    if (dist <= BAT_RANGE + 0.4 && (dist <= 0.6 || delta.dot(fwd) / dist >= BAT_CONE_COS)) {
      if (skyeAgent.damageRemoteWolf(105)) hitBody = true;
    }
  }
  // Check wall / surface collision across the swing sector for crisp wall-impact sound & sparks.
  if (!hitBody && !hitHard) {
    camera.updateMatrixWorld(true);
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    for (const yawOff of [0, -0.35, 0.35]) {
      const dir = fwd.clone().addScaledVector(right, yawOff).normalize();
      ray.set(from, dir);
      ray.far = BAT_RANGE - 0.3;
      const wh = ray.intersectObjects(solids, false)[0];
      if (wh) {
        fx.impact(wh, dir);
        hitHard = true;
        break;
      }
    }
    ray.far = Infinity;
  }
  if (hitBody) {
    stats.hits++;
    playerSound('batHitBody', 10);
    sound(killed ? 'kill' : 'hitmark');
  } else if (hitHard) {
    playerSound('batHitWall', 10);
  }
  if (mp) mpSend({ t: 'shot', w: 11, f: from.toArray().map(r2), e: from.clone().addScaledVector(fwd, 3.0).toArray().map(r2) });
  updateObjectives();
  updateWeapon();
}
function fireBarleyRevolver(chargeRatio) {
  if (!locked || paused || !started || ended || deadT > 0 || transit.active || heroEAbilities.isVoltReturning() || heroEAbilities2.isNeonLaserActive() || reloadTime > 0 || ammo[12] <= 0) return;
  if (performance.now() - lastShot < weapons[12].rate * (ability.slow > 0 ? 2 : 1)) return;
  const c = THREE.MathUtils.clamp(chargeRatio, 0, 1);
  const bodyDmg = Math.round((50 + 110 * c) * 0.85);
  const headDmg = bodyDmg * 2;
  lastShot = performance.now();
  ammo[12]--;
  stats.shots++;
  playerSound(c > 0.6 ? 'sniper' : 'pistol', 32);
  recoil = 0.1 + 0.08 * c;
  // Smooth upward recoil kick that automatically returns aim to origin over 300 ms.
  revKickBase = revKickApplied;
  revKickAge = 0;
  revKickDur = REV_KICK_DURATION;
  revKickPeak = Math.min(0.32, revKickBase + 0.055 + 0.065 * c);
  camera.updateMatrixWorld(true);
  ray.setFromCamera(new THREE.Vector2(), camera);
  const from = camera.position.clone();
  let end = from.clone().addScaledVector(ray.ray.direction, 80), hitAny = false, killed = false;
  const revBarHit = heroEAbilities.blockedByBarrier(from, end, myTeam());
  const revBarDist = revBarHit ? revBarHit.distanceTo(from) : Infinity;
  let revStopped = false;
  const targets = [
    ...solids,
    ...necroAgent.minionRoots(myTeam()),
    ...engineerStations.meshes(myTeam()),
    ...heroEAbilities2.mineMeshes(myTeam()),
    ...heroUltimates.jetMissileMeshes(myTeam()),
    ...kuferAgent.anchorMeshes(myTeam()),
    ...skyeAgent.remoteWolfMeshes(myTeam()),
    ...skyeAgent.jellyMeshes(myTeam()),
    ...fadeAgent.prowlerMeshes(myTeam()),
    ...fadeAgent.hauntHeadMeshes(myTeam()),
    ...dinodedChicken.getTargetMeshes(myTeam()),
    ...bots.filter((b) => b.alive && (b.team !== myTeam() || soloAgents.isDisoriented())).map((b) => b.g),
    ...(mp ? hittableRemoteMeshes() : []),
    ...generators.filter((g) => g.health > 0).map((g) => g.g),
    ...expansion.deviceMeshes(),
    ...turrets.meshes(),
  ];
  for (const b of bots) if (b.alive) b.g.updateMatrixWorld(true);
  if (mp) for (const r of remotes.values()) if (r.g) r.g.updateMatrixWorld(true);
  for (const h of ray.intersectObjects(targets, true)) {
    if (h.distance >= revBarDist) { fx.sparks(revBarHit, null, 'heal', 8, 3.2); end = revBarHit; revStopped = true; break; }
    if (h.object.userData.necroShield) { fx.sparks(h.point, null, 'heal', 8, 3.2); end = h.point; revStopped = true; break; }
    if (h.object.userData.engMine) { if (heroEAbilities2.damageMine(h.object.userData.engMine, bodyDmg)) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.sdBox) { if (showdownMode.damageBox(h.object.userData.sdBox, bodyDmg * (showdownMode.getStatMultipliers(localUid()).dmgMul || 1))) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.engStation) { if (engineerStations.damage(h.object.userData.engStation, bodyDmg)) hitAny = true; end = h.point; break; }
    if (h.object.userData.jetMissile) { if (heroUltimates.damageJetMissile(h.object.userData.jetMissile, bodyDmg)) hitAny = true; end = h.point; break; }
    if (h.object.userData.kuferAnchor) { if (kuferAgent.damageAnchor(h.object.userData.kuferAnchor, bodyDmg)) hitAny = true; end = h.point; break; }
    if (h.object.userData.skyeWolf) { if (skyeAgent.damageRemoteWolf(bodyDmg)) hitAny = true; end = h.point; break; }
    if (h.object.userData.dinoChickenHitbox) { if (dinodedChicken.damageTarget(h.object, bodyDmg)) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.fadeProwler) { if (fadeAgent.damageProwler(h.object.userData.fadeProwler, bodyDmg)) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.fadeHauntHead) { if (fadeAgent.damageHauntHead(h.object.userData.fadeHauntHead, 1)) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.skyeJelly) { if (skyeAgent.damageJelly(h.object.userData.skyeJelly, bodyDmg)) hitAny = true; end = h.point; revStopped = true; break; }
    if (h.object.userData.necroMinion) { necroAgent.damageMinion(h.object.userData.necroMinion, h.object.userData.isHead ? headDmg : bodyDmg); hitAny = true; fx.sparks(h.point, null, 'bot', 10, 4); end = h.point; break; }
    if (h.object.userData.turret) { if (turrets.damage(h.object.userData.turret, bodyDmg)) hitAny = true; end = h.point; break; }
    if (h.object.userData.revealDevice) { expansion.damageDevice(h.object.userData.revealDevice, bodyDmg); end = h.point; break; }
    const b = botOf(h.object), gen = generators.find((g) => g.g === h.object || g.g.getObjectById(h.object.id));
    if (b && !b.alive) continue;
    if (mp && isRemoteMesh(h.object)) {
      const hitRem = remoteOfMesh(h.object);
      if (!hitRem || !hitRem.alive || hitRem.invulnerable || (hitRem.team === myTeam() && !soloAgents.isDisoriented())) continue;
      const head = !!h.object.userData.isHead;
      mpSend({ t: 'dmg', to: hitRem.id, n: head ? headDmg : bodyDmg, by: 'player', kf: buildKillMeta({ head, wall: false, weapon: 12, point: h.point }) });
      hitAny = true; fx.sparks(h.point, null, 'bot', 12, 4); end = h.point; break;
    }
    if (b && b.alive) {
      const head = !!h.object.userData.isHead || h.object === b.head;
      const dmg = head ? headDmg : bodyDmg;
      const km = buildKillMeta({ head, wall: false, weapon: 12, point: h.point });
      if (isGuest()) mpSend({ t: 'hb', i: b.index, n: dmg, head, d: ray.ray.direction.toArray(), from: from.toArray(), kf: km });
      else if (hurtBot(b, dmg, ray.ray.direction, from)) {
        creditKill(head);
        pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
        killed = true;
      }
      hitAny = true; fx.sparks(h.point, null, 'bot', 12, 4); end = h.point; break;
    }
    if (gen) {
      if (playerHitBattery(gen, bodyDmg)) hitAny = true;
      fx.batteryHit(h.point); end = h.point; break;
    }
    fx.impact(h, ray.ray.direction); end = h.point; revStopped = true; break;
  }
  if (!revStopped && revBarHit && end.distanceTo(from) > revBarDist) {
    fx.sparks(revBarHit, null, 'heal', 8, 3.2);
    end = revBarHit;
  }
  damageBushesSeg(from, end, bodyDmg);
  const tColor = new THREE.Color(0xffb464).lerp(new THREE.Color(0xff1a24), c);
  const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: tColor, transparent: true, opacity: 0.85 }));
  line.raycast = () => {};
  scene.add(line);
  setTimeout(() => { scene.remove(line); geo.dispose(); line.material.dispose(); }, 80);
  if (mp) mpSend({ t: 'shot', w: 12, f: from.toArray().map(r2), e: end.toArray().map(r2) });
  if (hitAny) { stats.hits++; sound(killed ? 'kill' : 'hitmark'); }
  if (ammo[12] === 0) startReload();
  updateObjectives();
  updateWeapon();
}
function shoot(burstStep = false) {
  if (!locked || paused || !started || ended || deadT > 0 || transit.active || heroEAbilities.isVoltReturning() || heroEAbilities2.isNeonLaserActive() || destraballMode.localHasBall() || (gameMode === 'giftsteal' && giftMode.localHasGift()) || bastionInvisTime > 0 || kuferStunTime > 0 || skyeAgent.isWolfActive() || (hero === 'brock' && brockAgent.isUltBarraging())) return;
  if (selected === 12) return; // Barley's revolver fires ONLY on releasing RMB!
  const now = performance.now(),
    w = weapons[selected];
  const novaRateMul = hero === 'nova' && heroUltimates.isInNovaSmoke(camera.position, myTeam()) ? 1 / 1.1 : 1;
  const enemyNovaSlow = heroUltimates.isInEnemyNovaSmoke(camera.position, myTeam()) ? 1 / 0.9 : 1;
  const ricoRateMul = hero === 'ricochet' && ricochetETime > 0 ? 1 / 1.25 : 1;
  const barrelRageRateMul = hero === 'barrel' ? barrelAgent.rageFireRateMultiplier() : 1;
  const brockMegaReadyShot = selected === 25 && hero === 'brock' && brockAgent.isMegaArmed();
  if ((!burstStep && now - lastShot < w.rate * (ability.slow>0?2:1) * (boost.time>0?1/1.15:1) * (alchPotion.fury>0?1/ALCH_POTION_FURY_MUL:1) * novaRateMul * enemyNovaSlow * ricoRateMul * barrelRageRateMul) || (!brockMegaReadyShot && (reloadTime > 0 || (selected === 2 && boltTime > 0) || ammo[selected] <= 0))) return;
  const crouched=crouchHeld()&&onGround&&!(hero==='neon'&&slide.time>0);
  lastSpreadScale=accuracy.shot(!!crouched,now,w.rate);
  if (selected === 23 && scoped && !burstStep) {
    bulldogBurstLeft = Math.min(2, ammo[23] - 1);
    bulldogBurstTimer = 0.062;
    lastShot = now + 220;
  } else {
    lastShot = now;
  }
  if (selected === 4) { fireShotgun(); return; }
  if (selected === 20) { fireShorty(); return; }
  if (selected === 21) { fireBarrelShotgun(); return; }
  if (selected === 11) { fireBibiBat(); return; }
  if (selected === 27) {
    ammo[27]--;
    stats.shots++;
    recoil = 0.045;
    alertBots(camera.position, 22, myTeam(), ME);
    pandaAgent.firePrimary();
    if (ammo[27] === 0) startReload();
    updateObjectives();
    updateWeapon();
    return;
  }
  if (selected === 25) {
    const res = brockAgent.fireRocket();
    if (!res.mega) ammo[25] = Math.max(0, ammo[25] - 1);
    stats.shots++;
    recoil = res.mega ? 0.16 : 0.11;
    applyAimKick(res.mega ? 0.024 : 0.015);
    alertBots(camera.position, res.mega ? 34 : 26, myTeam(), ME);
    if (!res.mega && ammo[25] === 0) startReload();
    updateObjectives();
    updateWeapon();
    return;
  }
  if (selected === 24) {
    ammo[24]--;
    stats.shots++;
    recoil = 0.065;
    alertBots(camera.position, 18, myTeam(), ME);
    fortuneAgent.fireCards();
    if (ammo[24] === 0) startReload();
    updateObjectives();
    updateWeapon();
    return;
  }
  if (selected === 22) {
    ammo[22]--;
    stats.shots++;
    recoil = 0.055;
    sound('gumBounce', null, 0.61); // -15% volume (0.72 * 0.85 = 0.612)
    alertBots(camera.position, 20, myTeam(), ME);
    necroAgent.fireToyBlasterOrb({ speedMul: hero === 'ricochet' && ricochetETime > 0 ? 1.7 : 1 });
    applyAimKick(0.005);
    if (ammo[22] === 0) startReload();
    updateObjectives();
    updateWeapon();
    return;
  }
  if (selected === 13) {
    ammo[13]--;
    stats.shots++;
    recoil = 0.08;
    sound('bolt', null, 0.95);
    alertBots(camera.position, 22, myTeam(), ME);
    necroAgent.fireStaffOrb();
    applyAimKick(0.008);
    if (ammo[13] === 0) startReload();
    updateObjectives();
    updateWeapon();
    return;
  }
  const isMovingShot = playerMoving || !onGround || keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD;
  if(selected===7||selected===8){if(selected===7)ammo[7]--;stats.shots++;playerSound(selected===7?'lmg':'knife',selected===7?34:4);recoil=selected===7?.072:0;if(selected===8)knifeSwing=.42;const lmgSpread=selected===7&&isMovingShot?.026*lastSpreadScale:0;const hit=expansion.fire(selected,lmgSpread);const bDir=camera.getWorldDirection(new THREE.Vector3());damageBushesSeg(camera.position,camera.position.clone().addScaledVector(bDir,selected===8?3.2:65),weapons[selected].damage);if(hit.hit){stats.hits++;sound(hit.killed?'kill':'hitmark');}if(selected===7)applyAimKick(.0144);if(selected===7&&ammo[7]===0)startReload();updateObjectives();updateWeapon();return; }
  ammo[selected]--;
  stats.shots++;
  const crossEl = document.querySelector('#cross');
  crossEl.classList.add('kick');
  clearTimeout(crossEl._kick);
  crossEl._kick = setTimeout(() => crossEl.classList.remove('kick'), 70);
  let hitAny = false,
    killed = false,
    headHit = false;
  if (selected === 3) {
    dualSide = 1 - dualSide;
    dualKick[dualSide] = 1;
  }
  if (selected === 10 || selected === 14) playerSound('silenced', 10);
  else if (selected === 26) playerSound('deagle', 36);
  else if (selected === 23) playerSound('rifle', 30);
  else playerSound(['pistol', 'rifle', 'sniper', 'pistol','shotgun','rifle','rifle',null,null,'rifle'][selected], [22, 30, 38, 22,32,28,34,0,0,28][selected]);
  recoil = selected===26?.17:selected===14?.075:selected===9?.099:hero==='6luX4'&&selected===10?.042:hero==='bastion'&&selected===1?.0315:selected===3?.11:.09;
  document.querySelector('#flash').style.opacity = selected === 14 ? '.05' : selected === 26 ? '.22' : '.14';
  setTimeout(() => (document.querySelector('#flash').style.opacity = '0'), 45);
  camera.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  if ((selected === 2 && !scoped) || selected === 0 || selected === 26 || (selected === 1 && isMovingShot) || (selected === 23 && (!scoped && isMovingShot)) || selected === 3 || selected === 5 || selected === 9 || selected === 10 || (selected===6&&isMovingShot) || (selected===14&&isMovingShot)) {
    const [x, y] = spreadOffset(Math.random,(selected===26?(isMovingShot?.026:.004):selected===0?(isMovingShot?.022:.009):selected===1?(hero==='bastion'?.022:.026):selected===23?.022:selected===3?.014:selected===5?.006:selected===9?.010:selected===10?(isMovingShot?.024:.0065):selected===6?.025:selected===14?.004:.045)*lastSpreadScale);
    const d = ray.ray.direction;
    d.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), x)
      .addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), y)
      .normalize();
  }
  const penPower = selected === 2 ? 1.25 : selected === 6 ? 1.15 : 0;
  const targets = [
    ...(penPower > 0 ? [] : solids),
    ...(gameMode === 'showdown' && penPower > 0 ? showdownMode.getBoxMeshes() : []),
    ...necroAgent.minionRoots(myTeam()),
    ...engineerStations.meshes(myTeam()),
    ...heroEAbilities2.mineMeshes(myTeam()),
    ...heroUltimates.jetMissileMeshes(myTeam()),
    ...kuferAgent.anchorMeshes(myTeam()),
    ...skyeAgent.remoteWolfMeshes(myTeam()),
    ...skyeAgent.jellyMeshes(myTeam()),
    ...fadeAgent.prowlerMeshes(myTeam()),
    ...fadeAgent.hauntHeadMeshes(myTeam()),
    ...dinodedChicken.getTargetMeshes(myTeam()),
    ...expansion.deviceMeshes(),
    ...turrets.meshes(),
    ...bots.filter((b) => b.team !== myTeam() || soloAgents.isDisoriented()).map((b) => b.g),
    ...(mp ? hittableRemoteMeshes() : []),
    ...generators.filter((g) => g.health > 0).map((g) => g.g),
  ];
  if (mp) for (const r of remotes.values()) if (r.g) r.g.updateMatrixWorld(true);
  const maxShotRange = selected === 2 ? 52.5 : 70; // SR-1 Sniper range reduced by 25% (70 m -> 52.5 m)
  ray.far = maxShotRange;
  const hits = ray.intersectObjects(targets, true);
  ray.far = Infinity;
  const from = camera.position.clone();
  const penetrated = new Map();
  const fullWallTrace = penPower > 0 ? penetrationTrace(from, ray.ray.direction, maxShotRange, solids, 1, penPower) : null;
  let end = from.clone().add(ray.ray.direction.clone().multiplyScalar(fullWallTrace ? fullWallTrace.stop : maxShotRange));
  const shootBarHit = heroEAbilities.blockedByBarrier(from, end, myTeam());
  const shootBarDist = shootBarHit ? shootBarHit.distanceTo(from) : Infinity;
  let shootStopped = false;
  if (fullWallTrace && fullWallTrace.segments.length > 0) {
    const firstWall = fullWallTrace.segments[0];
    if (firstWall.start > 0.05 && firstWall.start <= fullWallTrace.stop + 0.05) {
      fx.sparks(from.clone().addScaledVector(ray.ray.direction, firstWall.start), null, 'wall', 6, 2.5);
    }
  }
  const calcWeaponHitDmg = (head, throughWall, penFactor) => {
    if (selected === 2 && throughWall) return head ? 150 : 80;
    return (head ? (w.headDamage ?? w.damage * 2) : w.damage) * penFactor;
  };
  for (const h of hits) {
    if (h.distance >= shootBarDist) { fx.sparks(shootBarHit, null, 'heal', 8, 3.2); end = shootBarHit; shootStopped = true; break; }
    const tr = penPower > 0 ? penetrationTrace(from, ray.ray.direction, h.distance, solids, 1, penPower) : null;
    const penFactor = tr ? tr.factor : 1;
    const throughWall = !!(tr && tr.path > 0.01);
    if (penFactor < 0.001) break;
    if (h.object.userData.necroShield) { fx.sparks(h.point, null, 'heal', 8, 3.2); end = h.point; shootStopped = true; break; }
    if (h.object.userData.engMine) { if (heroEAbilities2.damageMine(h.object.userData.engMine, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; shootStopped = true; break; }
    if (h.object.userData.sdBox) { if (showdownMode.damageBox(h.object.userData.sdBox, calcWeaponHitDmg(false, throughWall, penFactor) * (showdownMode.getStatMultipliers(localUid()).dmgMul || 1))) hitAny = true; end = h.point; shootStopped = true; break; }
    if (h.object.userData.engStation) { if (engineerStations.damage(h.object.userData.engStation, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; break; }
    if (h.object.userData.jetMissile) { if (heroUltimates.damageJetMissile(h.object.userData.jetMissile, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; break; }
    if (h.object.userData.kuferAnchor) { if (kuferAgent.damageAnchor(h.object.userData.kuferAnchor, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; break; }
    if (h.object.userData.skyeWolf) { if (skyeAgent.damageRemoteWolf(calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; break; }
    if (h.object.userData.dinoChickenHitbox) { if (dinodedChicken.damageTarget(h.object, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; shootStopped = true; break; }
    if (h.object.userData.fadeProwler) { if (fadeAgent.damageProwler(h.object.userData.fadeProwler, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; shootStopped = true; break; }
    if (h.object.userData.fadeHauntHead) { if (fadeAgent.damageHauntHead(h.object.userData.fadeHauntHead, 1)) { hitAny = true; headHit = true; } end = h.point; shootStopped = true; break; }
    if (h.object.userData.skyeJelly) { if (skyeAgent.damageJelly(h.object.userData.skyeJelly, calcWeaponHitDmg(false, throughWall, penFactor))) hitAny = true; end = h.point; shootStopped = true; break; }
    if (h.object.userData.necroMinion) {
      const mHead = !!h.object.userData.isHead;
      const mDmg = calcWeaponHitDmg(mHead, throughWall, penFactor);
      necroAgent.damageMinion(h.object.userData.necroMinion, mDmg);
      hitAny = true;
      fx.sparks(h.point, null, 'bot', 10, 4);
      end = h.point;
      break;
    }
    if(h.object.userData.turret){turrets.damage(h.object.userData.turret,calcWeaponHitDmg(false,throughWall,penFactor));hitAny=true;end=h.point;break;}
    if(h.object.userData.revealDevice){expansion.damageDevice(h.object.userData.revealDevice,calcWeaponHitDmg(false,throughWall,penFactor));hitAny=true;end=h.point;break;}
    const b = botOf(h.object);
    const gen = generators.find((g) => g.g === h.object || g.g.getObjectById(h.object.id));
    if (mp && isRemoteMesh(h.object)) {
      const hitRem = remoteOfMesh(h.object);
      if (!hitRem || !hitRem.alive || hitRem.invulnerable || (hitRem.team === myTeam() && !soloAgents.isDisoriented())) continue;
      const head = !!h.object.userData.isHead;
      const km = buildKillMeta({ head, wall: throughWall, weapon: selected, point: h.point });
      mpSend({ t: 'dmg', to: hitRem.id, n: calcWeaponHitDmg(head, throughWall, penFactor), by: 'player', kf: km });
      hitAny = true;
      if (head) headHit = true;
      fx.sparks(h.point, null, 'bot', 12, 4);
      end = h.point;
      break;
    }
    if (b && b.alive && !penetrated.has(b)) {
      const headshot = !!h.object.userData.isHead || h.object === b.head;
      const falloff = penetrated.size ? (penetrated.get('lastHead') ? 0.9 : 0.8) : 1;
      const dmg = calcWeaponHitDmg(headshot, throughWall, penFactor) * falloff;
      penetrated.set(b, true);
      penetrated.set('lastHead', headshot);
      hitAny = true;
      if (headshot) headHit = true;
      fx.sparks(h.point, null, 'bot', 12, 4);
      const km = buildKillMeta({ head: headshot, wall: throughWall, weapon: selected, point: h.point });
      if (isGuest())
        mpSend({
          t: 'hb',
          i: b.index,
          n: dmg,
          head: headshot,
          d: ray.ray.direction.toArray(),
          from: camera.position.toArray(),
          kf: km,
        });
      else if (hurtBot(b, dmg, ray.ray.direction, camera.position)) {
        creditKill(headshot);
        pushKillEvent({ killer: HEROES[hero]?.name || 'ИГРОК', killerTeam: myTeam(), victim: 'БОТ', victimTeam: b.team || 'red', ...km });
        killed = true;
      }
      end = h.point;
      if(selected===6)break;
    } else if (gen) {
      if (playerHitBattery(gen, w.damage * penFactor)) {
        hitAny = true;
      }
      fx.batteryHit(h.point);
      end = h.point;
      break;
    } else if (!b) {
      fx.impact(h, ray.ray.direction);
      end = h.point;
      shootStopped = true;
      break;
    }
  }
  if (!shootStopped && shootBarHit && end.distanceTo(from) > shootBarDist) {
    fx.sparks(shootBarHit, null, 'heal', 8, 3.2);
    end = shootBarHit;
  }
  damageBushesSeg(from, end, w.damage);
  if (selected === 3 && !hitAny) {
    const seg = new THREE.Line3(from, end), tmp = new THREE.Vector3();
    let bestT = Infinity, bestHit = null;
    const checkSphere = (center, radius, info) => {
      seg.closestPointToPoint(center, true, tmp);
      const dist = tmp.distanceTo(center);
      if (dist <= radius && !visibility.blocked(tmp, center)) {
        const t = tmp.distanceTo(from);
        if (t < bestT) { bestT = t; bestHit = { ...info, point: tmp.clone() }; }
      }
    };
    for (const b of bots) {
      if (!b.alive || (b.team === myTeam() && !soloAgents.isDisoriented())) continue;
      checkSphere(botEye(b), 0.19 + DUAL_ORB_RADIUS, { kind: 'bot', b, head: true });
      const bodyCenter = b.g.position.clone().add(new THREE.Vector3(0, (b.jumpY || 0) + 0.95, 0));
      checkSphere(bodyCenter, 0.42 + DUAL_ORB_RADIUS, { kind: 'bot', b, head: false });
    }
    if (mp) {
      for (const r of enemyRemotes()) {
        checkSphere(r.eye, 0.19 + DUAL_ORB_RADIUS, { kind: 'remote', r, head: true });
        if (r.g) checkSphere(r.g.position.clone().add(new THREE.Vector3(0, 0.95, 0)), 0.42 + DUAL_ORB_RADIUS, { kind: 'remote', r, head: false });
      }
    }
    if (bestHit) {
      hitAny = true;
      end = bestHit.point;
      if (bestHit.head) headHit = true;
      fx.sparks(end, null, 'bot', 12, 4);
      const dmg = bestHit.head ? (w.headDamage ?? w.damage * 2) : w.damage;
      if (bestHit.kind === 'remote') mpSend({ t: 'dmg', to: bestHit.r.id, n: dmg, by: 'player' });
      else if (isGuest()) mpSend({ t: 'hb', i: bestHit.b.index, n: dmg, head: bestHit.head, d: ray.ray.direction.toArray(), from: from.toArray() });
      else if (hurtBot(bestHit.b, dmg, ray.ray.direction, from)) { creditKill(bestHit.head); killed = true; }
    }
  }
  if (hitAny) {
    stats.hits++;
    sound(killed ? 'kill' : 'hitmark');
  }
  const tRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const tUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const shotDist = from.distanceTo(end);
  const muzzleOrigin = shotDist > 0.85
    ? (scoped
      ? from.clone().addScaledVector(tUp, -0.065).addScaledVector(ray.ray.direction, 0.65)
      : from.clone().addScaledVector(tRight, 0.21).addScaledVector(tUp, -0.13).addScaledVector(ray.ray.direction, 0.65))
    : from.clone().addScaledVector(ray.ray.direction, Math.min(0.18, shotDist * 0.25));
  if (mp && !silentNetworkShot(hero,selected)) mpSend({ t: 'shot', w: selected, f: muzzleOrigin.toArray().map(r2), e: end.toArray().map(r2) });
  updateObjectives();
  if (selected === 3) {
    const muzzle = from.clone().addScaledVector(tRight, (dualSide ? 1 : -1) * 0.16).addScaledVector(tUp, -0.1).addScaledVector(ray.ray.direction, 0.45);
    dualOrbTracer(muzzle, end, 0x38e8ff);
  } else if(!(hero==='6luX4'&&selected===10)) {
    const geo = new THREE.BufferGeometry().setFromPoints([muzzleOrigin, end]);
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: selected === 2 || selected === 26 ? 0xffe7b4 : 0x6ed8ff, transparent: true, opacity: 0.95 }),
    );
    scene.add(line);
    setTimeout(() => {
      scene.remove(line);
      geo.dispose();
      line.material.dispose();
    }, 95);
  }
  if (selected === 26) {
    // Desert Eagle: 1.5x stronger upward kick than Revolver (0.12 * 1.5 = 0.18 rad), smoothly stabilizing back down!
    revKickBase = revKickApplied;
    revKickAge = 0;
    revKickDur = 0.36;
    revKickPeak = Math.min(0.44, revKickBase + 0.12 * 1.5);
  } else {
    applyAimKick(
      selected === 14 ? 0.0158125
      : selected === 0 ? 0.009
      : selected === 2 ? 0.028
      : selected === 3 ? 0.0158125
      : selected === 5 ? 0.0207
      : selected === 9 ? 0.0154
      : selected === 10 ? 0.0158125
      : hero === 'bastion' && selected === 1 ? 0.0126
      : selected === 23 ? (scoped ? 0.011 : 0.017)
      : selected === 1 ? 0.02187
      : 0.018
    );
  }
  if (selected === 2) {
    setScope(false);
    boltTime = 1.075; // Reduced by 0.2 s (was 1.275 s)
    sound('bolt');
  }
  if (ammo[selected] === 0) startReload();
  updateWeapon();
}
renderer.domElement.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    if (gameMode === 'showdown' && sdEliminated && started && !paused && !ended) {
      sdSpectateIdx++;
      applyShowdownSpectatorCamera(0.016);
      tacticalMapRedrawClock = 0;
      return;
    }
    if (gameMode === 'destraball' && destraballMode.localHasBall() && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      destraballMode.kickBall(localUid(), -Math.sin(camera.rotation.y), -Math.cos(camera.rotation.y), false);
      mouseHeld = false;
      return;
    }
    if (gameMode === 'giftsteal' && giftMode.localHasGift() && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      giftMode.startAim();
      mouseHeld = false;
      return;
    }
    if (hero === '6luX4' && soloAgents.hasActiveLuxFlash() && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      soloAgents.redirectLuxFlash();
      updateAbilityHud();
      mouseHeld = false;
      return;
    }
    if (heroEAbilities.isVoltReturning() || heroEAbilities2.isNeonLaserActive()) return;
    if (skyeAgent.isWolfActive() && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      skyeAgent.triggerWolfLunge();
      return;
    }
    if (bastionInvisTime > 0) return; // Cannot shoot while invisible/invulnerable in Bastion Berserk!
    if (hero === 'brock' && brockAgent.isUltPrepared() && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      brockAgent.startUltAim();
      mouseHeld = false;
      updateAbilityHud();
      return;
    }
    if (ultHeldItem && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      if (ultHeldItem === 'dinoBarrel') {
        dinodedAgent.startAim('barrel');
        return;
      }
      if (ultHeldItem === 'tesakLeap') {
        tesakAgent.startUltAim();
        return;
      }
      if (ultHeldItem === 'alchPotion') {
        alchemistAgent.startUltAim();
        return;
      }
      if (ultHeldItem === 'alchEPotion') {
        alchemistAgent.startEAim();
        return;
      }
      if (ultHeldItem === 'pulsePill') {
        heroEAbilities.startPillAim();
        return;
      }
      if (ultHeldItem === 'engMine') {
        heroEAbilities2.startMineAim();
        return;
      }
      if (ultHeldItem === 'fadeProwler') {
        if (!fadeProwlerSteering) {
          charge.consume();
          fadeAgent.castProwler();
          fadeProwlerSteering = true;
          mouseHeld = true;
          updateAbilityHud();
        }
        return;
      }
      if (ultHeldItem === 'fortuneVortex') {
        ultHeldItem = null;
        eCharge.consume();
        eActiveTimer = HEROES.fortune.eAbility.duration;
        fortuneAgent.throwVortex();
        updateWeapon();
        updateAbilityHud();
        return;
      }
      if (ultHeldItem === 'fadeSeize') {
        ultHeldItem = null;
        eCharge.consume();
        eActiveTimer = HEROES.fade.eAbility.duration;
        fadeAgent.throwSeize();
        updateWeapon();
        updateAbilityHud();
        return;
      }
      if (ultHeldItem === 'fadeHaunt') {
        ultHeldItem = null;
        ultCharge.consume();
        ultimate.active = HEROES.fade.ultimate.duration;
        fadeAgent.throwHaunt();
        updateWeapon();
        updateAbilityHud();
        return;
      }
      if (ultHeldItem === 'mortisTp') {
        if (mortisAgent.confirmTpAim()) {
          ultHeldItem = null;
          eCharge.consume();
          eActiveTimer = 0.7;
          updateWeapon();
          updateAbilityHud();
        }
        return;
      }
      const item = ultHeldItem;
      ultHeldItem = null;
      if (item === 'novaSmoke') {
        charge.consume();
        ability.active = 18;
        heroUltimates.throwNovaSmoke();
        notify('НОВА · СФЕРА ДЫМА (18 С)');
      } else if (item === 'reynFrag') {
        charge.consume();
        ability.active = 0.42;
        const forwardMove = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
        heroUltimates.throwFragGrenade(forwardMove);
      } else if (item === 'echoShock') {
        charge.consume();
        ability.active = 0.45;
        heroEAbilities2.fireEchoShockArrow();
        recoil = Math.min(0.18, recoil + 0.08);
      } else if (item === 'voltFireball') {
        eCharge.consume();
        heroUltimates.throwVoltFireball();
      } else {
        ultCharge.consume();
        ultimate.active = 0.4;
      }
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (hero === 'echo' && heroUltimates.echoBow.active && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      heroUltimates.triggerEchoBowShot();
      updateWeapon();
      return;
    }
    if (selected === 15) {
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0 && ammo[15] > 0) {
        if (performance.now() - lastShot >= weapons[15].rate * (ability.slow > 0 ? 2 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1)) {
          dinodedAgent.startAim('sticks');
        }
      }
      return;
    }
    if (selected === 16) {
      mouseHeld = true;
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0) {
        const icCh = icemageAgent.getChargeState();
        if (icCh && !icCh.ready) return; // Wait for 1.0 s Q or 1.5 s X staff charge animation to finish!
        if (icCh && icCh.ready) {
          const fired = icemageAgent.firePrimary();
          if (fired === 'q' || fired === 'e' || fired === 'x') {
            lastShot = performance.now();
            recoil = Math.min(0.18, recoil + (fired === 'q' ? 0.08 : 0.11));
            updateWeapon();
            updateAbilityHud();
          }
          return;
        }
        if (ammo[16] <= 0) {
          startReload();
          return;
        }
        if (performance.now() - lastShot >= weapons[16].rate * (ability.slow > 0 ? 2 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1)) {
          lastShot = performance.now();
          ammo[16] = Math.max(0, ammo[16] - 1);
          icemageAgent.firePrimary();
          recoil = Math.min(0.14, recoil + 0.06);
          updateWeapon();
          if (ammo[16] <= 0) startReload();
        }
      }
      return;
    }
    if (selected === 17) {
      mouseHeld = true;
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
        if (performance.now() - lastShot >= tesakPunchRateMs * (ability.slow > 0 ? 2 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1)) {
          const res = tesakAgent.performPunch();
          if (res) {
            lastShot = performance.now();
            tesakPunchRateMs = res.rateMs;
            recoil = Math.min(0.18, recoil + (res.step === 2 ? 0.12 : 0.06));
            const pFwd = camera.getWorldDirection(new THREE.Vector3());
            damageBushesRad(camera.position.clone().addScaledVector(pFwd, 2.0), 2.2, res.step === 2 ? 120 : 80);
          }
        }
      }
      return;
    }
    if (selected === 18) {
      mouseHeld = true;
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0) {
        if (ammo[18] <= 0) {
          startReload();
          return;
        }
        const rateMul = (ability.slow > 0 ? 2 : 1) * (boost.time > 0 ? 1 / 1.15 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1);
        if (performance.now() - lastShot >= weapons[18].rate * rateMul) {
          lastShot = performance.now();
          ammo[18] = Math.max(0, ammo[18] - 1);
          alchemistAgent.firePrimary();
          recoil = Math.min(0.14, recoil + 0.055);
          updateWeapon();
          if (ammo[18] <= 0) startReload();
        }
      }
      return;
    }
    if (selected === 19) {
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active && !mortisAgent.isTpChanneling()) {
        const rateMul = (ability.slow > 0 ? 2 : 1) * (boost.time > 0 ? 1 / 1.15 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1);
        if (performance.now() - lastShot >= weapons[19].rate * rateMul) {
          if (mortisAgent.startDash(false)) {
            lastShot = performance.now();
            recoil = Math.min(0.16, recoil + 0.07);
          }
        }
      }
      return;
    }
    if (selected === 12) {
      // During Barley's X Ultimate (8 s), every click fires an instant 100% max-charged shot!
      if (locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0 && ammo[12] > 0) {
        if (performance.now() - lastShot < weapons[12].rate * (ability.slow > 0 ? 2 : 1)) return;
        if (hero === 'barley' && ultimate.active > 0) {
          fireBarleyRevolver(1.0);
          return;
        }
        revolverCharging = true;
        revolverCharge = 0;
      }
      return;
    }
    mouseHeld = true;
    shoot();
  }
  if (e.button === 2) {
    e.preventDefault();
    if (ultHeldItem === 'tesakLeap') {
      ultHeldItem = null;
      tesakAgent.cancelUltAim();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (ultHeldItem === 'alchPotion') {
      ultHeldItem = null;
      alchemistAgent.cancelUltAim();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (ultHeldItem === 'alchEPotion') {
      ultHeldItem = null;
      alchemistAgent.cancelEAim();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (ultHeldItem === 'pulsePill') {
      ultHeldItem = null;
      heroEAbilities.cancelPillAim();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (ultHeldItem === 'reynFrag' || ultHeldItem === 'echoShock' || ultHeldItem === 'voltFireball') {
      ultHeldItem = null;
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (ultHeldItem === 'engMine') {
      ultHeldItem = null;
      heroEAbilities2.cancelMineAim();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (hero === 'brock' && (brockAgent.isUltPrepared() || brockAgent.isUltAiming())) {
      brockAgent.cancelUlt();
      updateWeapon();
      updateAbilityHud();
      return;
    }
    if (selected === 12 || selected === 15 || selected === 16 || selected === 17 || selected === 18 || selected === 25 || skyeAgent.isWolfActive() || heroEAbilities2.isNeonLaserActive()) return;
    scopeHeld = true;
    setScope(true);
  }
});
document.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    mouseHeld = false;
    batNextDir = 1;
    icemageAgent.releaseSteer();
    if (fadeProwlerSteering) {
      fadeProwlerSteering = false;
      if (ultHeldItem === 'fadeProwler') {
        ultHeldItem = null;
        if (hero === 'fade') selected = 23; // Switch back to strongest weapon (Bulldog) when releasing LMB early!
        updateWeapon();
        updateAbilityHud();
      }
    }
    if (heroEAbilities.isPillAiming()) {
      const thrown = heroEAbilities.releasePillAim();
      if (thrown) {
        ultHeldItem = null;
        eCharge.consume();
        recoil = Math.min(0.20, recoil + 0.08);
        updateWeapon();
        updateAbilityHud();
      }
    }
    if (heroEAbilities2.isMineAiming()) {
      const thrown = heroEAbilities2.releaseMineAim();
      if (thrown) {
        ultHeldItem = null;
        ultCharge.consume();
        recoil = Math.min(0.20, recoil + 0.09);
        updateWeapon();
        updateAbilityHud();
      }
    }
    if (alchemistAgent.isUltAiming()) {
      const thrown = alchemistAgent.releaseUltAim();
      if (thrown) {
        ultHeldItem = null;
        ultCharge.consume();
        recoil = Math.min(0.20, recoil + 0.09);
        updateWeapon();
        updateAbilityHud();
      }
    }
    if (alchemistAgent.isEAiming()) {
      const thrown = alchemistAgent.releaseEAim();
      if (thrown) {
        ultHeldItem = null;
        eCharge.consume();
        recoil = Math.min(0.20, recoil + 0.09);
        updateWeapon();
        updateAbilityHud();
      }
    }
    if (tesakAgent.isUltAiming()) {
      const leap = tesakAgent.releaseUltAim();
      if (leap) {
        dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
        ultHeldItem = null;
        ultCharge.consume();
        vy = leap.vy;
        onGround = false;
        tesakUltFallSafe = true;
        recoil = Math.min(0.22, recoil + 0.12);
        updateWeapon();
        updateAbilityHud();
        notify('ТЕСАК · МОЩНЫЙ ПРЫЖОК!');
      }
    }
    if (gameMode === 'giftsteal' && giftMode.isAiming()) {
      const gRes = giftMode.releaseAim();
      if (gRes?.ultUsed && ultCharge.ready) {
        ultCharge.consume();
        updateAbilityHud();
        notify('🎁 СУПЕРБРОСОК ПОДАРКА (18 М)!');
      }
    }
    if (brockAgent.isUltAiming()) {
      if (brockAgent.releaseUltAim()) {
        recoil = Math.min(0.22, recoil + 0.10);
        updateWeapon();
        updateAbilityHud();
        notify('БРОК · РАКЕТНЫЙ ДОЖДЬ (3 С · R = 7 КЛЕТОК)!');
      }
    }
    if (dinodedAgent.isAiming()) {
      const res = dinodedAgent.releaseAim();
      if (res?.mode === 'barrel') {
        ultHeldItem = null;
        charge.consume();
        ability.active = 0.6;
        recoil = Math.min(0.22, recoil + 0.11);
        updateWeapon();
        updateAbilityHud();
        notify('ДИНОДЕД · БОЧКА С ДИНАМИТОМ!');
      } else if (res?.mode === 'sticks') {
        lastShot = performance.now();
        ammo[15] = Math.max(0, ammo[15] - 1);
        recoil = Math.min(0.18, recoil + 0.08);
        updateWeapon();
        if (ammo[15] <= 0) {
          dinoThrowAnim = 0;
          startReload();
        } else {
          dinoThrowAnim = DINO_THROW_ANIM_DUR;
        }
      }
    }
    if (revolverCharging) {
      const c = revolverCharge;
      revolverCharging = false;
      revolverCharge = 0;
      fireBarleyRevolver(c);
    }
  }
  if (e.button === 2) {
    scopeHeld = false;
    setScope(false);
  }
});
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

const crouchHeld = () => !!(keys.KeyC || keys.ControlLeft || keys.ControlRight);
function clearInputState() {
  mouseHeld = false;
  batNextDir = 1;
  revolverCharging = false;
  revolverCharge = 0;
  dinodedAgent.cancelAim();
  brockAgent.cancelUlt();
  icemageAgent.releaseSteer();
  tesakAgent.cancelUltAim();
  alchemistAgent.cancelUltAim();
  heroEAbilities.cancelPillAim();
  heroEAbilities2.cancelMineAim();
  for (const k in keys) keys[k] = false;
  setScope(false);
  accuracy.release();
}
async function lockBrowserKeys() {
  try {
    await navigator.keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyN', 'ControlLeft', 'ControlRight', 'Tab']);
  } catch {}
}
function updateFullscreenUi() {
  const btn = document.querySelector('#fullscreenBtn');
  if (!btn) return;
  btn.textContent = document.fullscreenElement ? 'ВЫЙТИ ИЗ ПОЛНОГО ЭКРАНА' : 'ПОЛНЫЙ ЭКРАН (ЗАЩИТА ОТ CTRL+W)';
}
async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      await lockBrowserKeys();
    } else {
      navigator.keyboard?.unlock?.();
      await document.exitFullscreen();
    }
  } catch {}
  updateFullscreenUi();
}
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) lockBrowserKeys();
  else try { navigator.keyboard?.unlock?.(); } catch {}
  updateFullscreenUi();
  resizeGraphics();
});
document.querySelector('#fullscreenBtn')?.addEventListener('click', () => { toggleFullscreen(); });
window.addEventListener('beforeunload', (e) => {
  if (started && !ended) {
    e.preventDefault();
    e.returnValue = '';
  }
});
window.addEventListener('blur', clearInputState);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInputState();
});

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || (locked && ['Tab', 'Space', 'F5', 'AltLeft', 'AltRight'].includes(e.code))) e.preventDefault();
  keys[e.code] = true;
  if (e.code === 'KeyQ' && !e.repeat) activateAbility();
  if (e.code === 'KeyX' && !e.repeat) activateUltimate();
  if (e.code === 'KeyE' && !e.repeat && locked && started && !paused && !ended && hp > 0 && deadT <= 0 && !transit.active) {
    if (bastionInvisTime <= 0) {
      activateEAbility();
    }
  }
  if (e.code === 'Tab' && started && !ended) {
    e.preventDefault();
    renderScoreboard();
    document.querySelector('#scoreboard')?.classList.add('open');
  }
  if (e.code === 'KeyC' && !e.repeat && locked && started && !paused && !ended && hp > 0 && deadT <= 0 && !transit.active) {
    if (bastionInvisTime > 0) {
      bastionInvisTime = 0;
      gun.visible = !scoped || (hero === 'bastion' && selected === 1) || selected === 6;
      sound('berserkDismiss', null, 0.7);
      notify('БЕРСЕРК · ВЫХОД ИЗ НЕВИДИМОСТИ');
    } else if (bastionUltOn() && heroUltimates.consumeBastionOrb(camera.position)) {
      bastionInvisTime = 2.0;
      ability.slow = 0;
      kuferSlowTime = 0;
      kuferStunTime = 0;
      milliWallSlowTime = 0;
      frostSlowTime = 0;
      novaDeafTime = 0;
      playerPull = null;
      setHearing(1);
      mouseHeld = false;
      setScope(false);
      gun.visible = false;
      sound('berserkDismiss', null, 0.95);
      updateStatusHud();
      notify('БЕРСЕРК · НЕВИДИМОСТЬ И ИММУНИТЕТ КО ВСЕМ ДЕБАФФАМ · 2.0 С');
    }
  }
  if (e.code === 'KeyR' && !e.repeat && !paused && !(gameMode === 'showdown' && sdEliminated)) startReload();
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) {
    if ((gameMode === 'showdown' && sdEliminated) || skyeAgent.isWolfActive() || heroEAbilities2.isNeonLaserActive() || (hero === 'brock' && brockAgent.isUltBarraging())) return;
    const slot = Number(e.code.slice(-1)) - 1;
    const loadout = heroLoadout(hero);
    if (slot >= 0 && slot < loadout.length && (selected !== loadout[slot] || ultHeldItem)) {
      ultHeldItem = null;
      dinodedAgent.cancelAim();
      brockAgent.cancelUlt();
      icemageAgent.releaseSteer();
      tesakAgent.cancelUltAim();
      alchemistAgent.cancelUltAim();
      heroEAbilities.cancelPillAim();
      heroEAbilities2.cancelMineAim();
      if (ricochetUltShots > 0 && selected !== loadout[slot]) {
        ricochetUltShots = 0;
        if (hero === 'ricochet') ultimate.active = 0;
        notify('РИКОШЕТ · УЛЬТА ПРЕРВАНА СВАПОМ ОРУЖИЯ');
      }
      selected = loadout[slot];
      mouseHeld = false;
      setScope(false);
      updateWeapon();
      updateAbilityHud();
    }
  }
  if (e.code === 'Escape' && started && !ended) {
    e.preventDefault();
    if (paused) {
      if (performance.now() - pauseOpenedAt < 180) return;
      paused = false;
      mouseHeld = false;
      document.activeElement?.blur?.();
      document.querySelector('#pause').style.display = 'none';
      resumeAudio();
      // Try to re-lock pointer silently; if browser blocks pointer lock on Escape, keep pause closed and re-lock on first canvas click.
      try { renderer.domElement.requestPointerLock?.()?.catch?.(() => {}); } catch {}
    } else {
      paused = true;
      pauseOpenedAt = performance.now();
      mouseHeld = false;
      document.querySelector('#pause').style.display = 'grid';
      syncReturnLobbyButtons();
      refreshAiLearningUi();
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }
});
let pauseOpenedAt = 0;
renderer.domElement.addEventListener('mousedown', () => {
  if (started && !ended && !paused && !locked && !(gameMode === 'showdown' && sdEliminated)) {
    try { renderer.domElement.requestPointerLock?.()?.catch?.(() => {}); } catch {}
  }
});
document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')document.querySelector('#scoreboard')?.classList.remove('open');if((e.code==='KeyC'||e.code==='ControlLeft'||e.code==='ControlRight')&&!crouchHeld())accuracy.release();});
window.addEventListener('blur',()=>{document.querySelector('#scoreboard')?.classList.remove('open');});
function handleAimMovement(e){
 const x=e.movementX,y=e.movementY;
 if(!locked||paused||transit.active||(gameMode==='showdown'&&sdEliminated)||performance.now()<discardAimUntil||!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>300||Math.abs(y)>300)return;
 camera.rotation.y-=x*mouseSens;
 pitch=THREE.MathUtils.clamp(camera.rotation.x-y*mouseSens,-1.45,1.45);camera.rotation.x=pitch;
 if (skyeAgent.hasActiveHawk()) skyeAgent.steerHawk(-x * mouseSens, -y * mouseSens);
}
document.addEventListener('mousemove',handleAimMovement);
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === renderer.domElement;
  discardAimUntil=performance.now()+80;pitch=camera.rotation.x;
  if (!locked) {
    mouseHeld = false;
    for (const k in keys) keys[k] = false;
    setScope(false);
    if (started && !ended && !(gameMode === 'showdown' && sdEliminated)) {
      paused = true;
      pauseOpenedAt = performance.now();
      document.querySelector('#pause').style.display = 'grid';
      syncReturnLobbyButtons();
      refreshAiLearningUi();
    }
  }
});
function captureMouse() {
  const fail = () => {
    locked = false;
    paused = true;
    mouseHeld = false;
    setScope(false);
    document.querySelector('#pause .card p').textContent =
      'Не удалось захватить мышь. Откройте игру в отдельной вкладке браузера и нажмите «Продолжить».';
    document.querySelector('#pause').style.display = 'grid';
  };
  try {
    const result = renderer.domElement.requestPointerLock();
    result?.catch(fail);
  } catch {
    fail();
  }
}
let menuHero = 'jet',
  heroPreview = null;
function mountHeroPreview(selectedHero = menuHero) {
  try {
    heroPreview?.dispose();
  } catch {}
  heroPreview = null;
  const oldCanvas = document.querySelector('#heroPreview');
  if (!oldCanvas) return;
  // Always replace with a fresh <canvas> node because dispose() calls forceContextLoss() on the old canvas!
  const freshCanvas = oldCanvas.cloneNode(false);
  oldCanvas.replaceWith(freshCanvas);
  try {
    heroPreview = createPreview(freshCanvas);
    heroPreview?.setHero(selectedHero);
  } catch (err) {
    console.warn('hero preview', err);
  }
  const info = HEROES[selectedHero];
  if (info) {
    const hex = '#' + info.color.toString(16).padStart(6, '0');
    const titleEl = document.querySelector('#heroTitle');
    if (titleEl) titleEl.innerHTML = `${info.name} <small>${info.role}</small>`;
    document.querySelector('#intro')?.style.setProperty('--menu-accent', hex);
    document.querySelector('.hero-stage')?.style.setProperty('border-color', hex);
  }
  const slideBtn = document.querySelector('#previewSlide');
  if (slideBtn) slideBtn.style.display = selectedHero === 'neon' ? 'block' : 'none';
}
mountHeroPreview(menuHero);
renderHeroPortraits((id, url) => {
  document.querySelectorAll(`[data-hero-icon="${id}"]`).forEach((img) => {
    img.src = url;
    img.classList.add('loaded');
  });
});
const heroStripEl = document.querySelector('#heroStrip');
if (heroStripEl) {
  heroStripEl.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      heroStripEl.scrollLeft += e.deltaY * 2.025; // 1.5x faster horizontal scroll (1.35 * 1.5)
    }
  }, { passive: false });
}
document.querySelector('#heroScrollLeft')?.addEventListener('click', () => {
  if (heroStripEl) heroStripEl.scrollBy({ left: -680, behavior: 'smooth' });
});
document.querySelector('#heroScrollRight')?.addEventListener('click', () => {
  if (heroStripEl) heroStripEl.scrollBy({ left: 680, behavior: 'smooth' });
});
const menuAudioToggle = document.querySelector('#menuAudioToggle');
const menuAudioPanel = document.querySelector('#menuAudioPanel');
const setAudioPanelOpen = (open) => {
  if (!menuAudioPanel || !menuAudioToggle) return;
  menuAudioPanel.style.display = open ? 'block' : 'none';
  menuAudioToggle.classList.toggle('active', open);
  menuAudioToggle.setAttribute('aria-expanded', String(open));
};
menuAudioToggle?.addEventListener('click', (e) => {
  e.stopPropagation();
  setAudioPanelOpen(menuAudioPanel?.style.display === 'none');
});
document.querySelector('#menuAudioClose')?.addEventListener('click', () => setAudioPanelOpen(false));
document.addEventListener('click', (e) => {
  if (menuAudioPanel && menuAudioPanel.style.display !== 'none' && !menuAudioPanel.contains(e.target) && e.target !== menuAudioToggle) {
    setAudioPanelOpen(false);
  }
});
const MODE_LABELS = {
  hotzone: '🎯 ЗАХВАТ ЗОНЫ',
  volley: '🏐 ВОЛЕЙ-БОЙ',
  giftsteal: '🎁 КРАЖА ПОДАРКОВ',
  showdown: '💀 СТОЛКНОВЕНИЕ',
  destraball: '⚽ DESTRABALL',
  gemgrab: '💎 ЗАХВАТ КРИСТАЛЛОВ',
  bounty: '⭐ BOUNTY',
  classic: '🔋 БАТАРЕИ',
};
const DIFF_LABELS = { easy: 'Лёгкие', medium: 'Средние', hard: 'Сложные', off: 'Без ботов' };
function currentSoloMapName() {
  if (selectedMode === 'hotzone') return HZ_MAPS[selectedHzMap]?.name || 'Пружины';
  if (selectedMode === 'volley') return VOLLEY_MAPS[selectedVolleyMap]?.name || 'Пляж';
  if (selectedMode === 'giftsteal') return 'Ледяная арена';
  if (selectedMode === 'showdown') return SD_MAPS[selectedSdMap]?.name || 'Кислотные озёра';
  if (selectedMode === 'destraball') return DESTRABALL_MAPS[selectedBallMap]?.name || 'Стадион';
  if (selectedMode === 'gemgrab') return GEM_MAPS[selectedGemMap]?.name || 'Роковая шахта';
  if (selectedMode === 'bounty') return BOUNTY_MAPS[selectedBountyMap]?.name || 'Каньон';
  return 'Frontline 01';
}
const clampSoloBotCount = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(5, Math.round(n))) : fallback;
};
let soloAllyBots = (() => { try { return clampSoloBotCount(localStorage.getItem('destroyer-solo-allies'), 2); } catch { return 2; } })();
let soloEnemyBots = (() => { try { return clampSoloBotCount(localStorage.getItem('destroyer-solo-enemies'), 3); } catch { return 3; } })();
let sdSoloBots = 7; // Default Showdown: 1 player + 7 bots + 2 free slots = 10 slots!
function syncHomeModeSummary() {
  const nameEl = document.querySelector('#homeModeName');
  const mapEl = document.querySelector('#homeMapName');
  const botsEl = document.querySelector('#homeBotsSummary');
  if (nameEl) nameEl.textContent = MODE_LABELS[selectedMode] || '💀 СТОЛКНОВЕНИЕ';
  if (mapEl) mapEl.textContent = `Карта: ${currentSoloMapName()}`;
  if (botsEl) {
    const diffTxt = DIFF_LABELS[botDifficulty] || 'Средние';
    if (botDifficulty === 'off') botsEl.textContent = 'Боты: Без ботов';
    else if (selectedMode === 'showdown') botsEl.textContent = `Боты: ${diffTxt} · ${sdSoloBots} ботов`;
    else botsEl.textContent = `Боты: ${diffTxt} · ${soloAllyBots} союз. / ${soloEnemyBots} враг.`;
  }
  const homeCv = document.querySelector('#homeModePreview');
  if (homeCv) renderModeMapPreview(homeCv, null, selectedMode);
}
function setModeViewOpen(open) {
  const home = document.querySelector('#menuHomeView');
  const sub = document.querySelector('#modeView');
  if (!home || !sub) return;
  home.style.display = open ? 'none' : 'flex';
  sub.style.display = open ? 'flex' : 'none';
  if (open) renderModeMapPreview();
  else {
    syncHomeModeSummary();
    mountHeroPreview(menuHero);
  }
}
document.querySelector('#openModeView')?.addEventListener('click', () => setModeViewOpen(true));
document.querySelector('#closeModeView')?.addEventListener('click', () => setModeViewOpen(false));
document.querySelector('#applyModeView')?.addEventListener('click', () => setModeViewOpen(false));
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && !started) {
    const sub = document.querySelector('#modeView');
    if (sub && sub.style.display !== 'none') setModeViewOpen(false);
    else setAudioPanelOpen(false);
  }
});
for (const card of document.querySelectorAll('.hero-card'))
  card.onclick = () => {
    menuHero = card.dataset.hero;
    document.querySelectorAll('.hero-card').forEach((c) => c.classList.toggle('active', c === card));
    card.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    heroPreview?.setHero(menuHero);
    document.querySelector('#previewSlide').style.display = menuHero === 'neon' ? 'block' : 'none';
    const info = HEROES[menuHero];
    const hex = '#' + info.color.toString(16).padStart(6, '0');
    document.querySelector('#heroTitle').innerHTML = `${info.name} <small>${info.role}</small>`;
    document.querySelector('#intro')?.style.setProperty('--menu-accent', hex);
    document.querySelector('.hero-stage').style.setProperty('border-color', hex);
  };
function renderModeMapPreview(customCv = null, customTitle = null, modeOv = null, mapOv = null) {
  const isCustom = !!customCv;
  const saved = isCustom
    ? { selectedMode, selectedHzMap, selectedGemMap, selectedBallMap, selectedVolleyMap, selectedBountyMap, selectedSdMap }
    : null;
  if (isCustom && modeOv) {
    selectedMode = modeOv;
    if (mapOv) {
      if (modeOv === 'hotzone' && HZ_MAPS[mapOv]) selectedHzMap = mapOv;
      if (modeOv === 'gemgrab' && GEM_MAPS[mapOv]) selectedGemMap = mapOv;
      if (modeOv === 'destraball' && DESTRABALL_MAPS[mapOv]) selectedBallMap = mapOv;
      if (modeOv === 'volley' && VOLLEY_MAPS[mapOv]) selectedVolleyMap = mapOv;
      if (modeOv === 'bounty' && BOUNTY_MAPS[mapOv]) selectedBountyMap = mapOv;
      if (modeOv === 'showdown' && SD_MAPS[mapOv]) selectedSdMap = mapOv;
    }
  }
  try {
  const cv = customCv || document.querySelector('#modeMapPreview');
  const titleEl = customTitle || document.querySelector('#modeMapTitle');
  if (!isCustom) {
    const hzPicker = document.querySelector('#hzMapPicker');
    const gemPicker = document.querySelector('#gemMapPicker');
    const ballPicker = document.querySelector('#ballMapPicker');
    const volleyPicker = document.querySelector('#volleyMapPicker');
    const bountyPicker = document.querySelector('#bountyMapPicker');
    const sdPicker = document.querySelector('#sdMapPicker');
    if (hzPicker) hzPicker.style.display = selectedMode === 'hotzone' ? 'flex' : 'none';
    if (gemPicker) gemPicker.style.display = selectedMode === 'gemgrab' ? 'flex' : 'none';
    if (ballPicker) ballPicker.style.display = selectedMode === 'destraball' ? 'flex' : 'none';
    if (volleyPicker) volleyPicker.style.display = selectedMode === 'volley' ? 'flex' : 'none';
    if (bountyPicker) bountyPicker.style.display = selectedMode === 'bounty' ? 'flex' : 'none';
    if (sdPicker) sdPicker.style.display = selectedMode === 'showdown' ? 'flex' : 'none';
    const sdSoloWrap = document.querySelector('#sdSoloLobby');
    const soloTeamWrap = document.querySelector('#soloBotCountPicker');
    if (sdSoloWrap) sdSoloWrap.style.display = selectedMode === 'showdown' ? 'block' : 'none';
    if (soloTeamWrap) soloTeamWrap.style.display = selectedMode === 'showdown' ? 'none' : 'flex';
  }
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);

  const drawSpawns = () => {
    for (const sx of [0.35, 0.5, 0.65]) {
      ctx.fillStyle = '#ff4d6a';
      ctx.beginPath(); ctx.arc(W * sx, 8, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38b6ff';
      ctx.beginPath(); ctx.arc(W * sx, H - 8, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  };

  if (selectedMode === 'hotzone') {
    const cfg = HZ_MAPS[selectedHzMap] || HZ_MAPS.map1;
    if (titleEl) titleEl.textContent = `ЗАХВАТ ЗОНЫ · ${cfg.name.toUpperCase()}`;
    const cw = W / HZ_COLS, ch = H / HZ_ROWS;
    for (let r = 0; r < HZ_ROWS; r++) {
      for (let c = 0; c < HZ_COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#2b2248' : '#332854';
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    for (let r = 0; r < HZ_ROWS; r++) {
      const row = cfg.grid[r];
      for (let c = 0; c < HZ_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        ctx.fillStyle =
          t === 'W' ? '#8b96d6' :
          t === '~' ? '#2596f3' :
          t === 'B' ? '#29a83c' :
          t === 'R' ? '#e87a24' :
          t === 'C' ? '#f5b027' :
          t === 'G' ? '#d9a441' : '#8b96d6';
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    for (const z of cfg.zones) {
      const zx = ((z.x + HZ_HALF_W) / (HZ_HALF_W * 2)) * W;
      const zy = ((HZ_HALF_L - z.z) / (HZ_HALF_L * 2)) * H;
      const zr = (HZ_ZONE_RADIUS / (HZ_HALF_W * 2)) * W;
      ctx.beginPath(); ctx.arc(zx, zy, zr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 182, 255, 0.34)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#5cd6ff'; ctx.stroke();
    }
    for (const sp of cfg.springs) {
      const sx = ((sp.x + HZ_HALF_W) / (HZ_HALF_W * 2)) * W;
      const sy = ((HZ_HALF_L - sp.z) / (HZ_HALF_L * 2)) * H;
      ctx.fillStyle = '#ffe047';
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
    }
    drawSpawns();
  } else if (selectedMode === 'volley') {
    const vCfg = VOLLEY_MAPS[selectedVolleyMap] || VOLLEY_MAPS.map1;
    const isArc = vCfg.id === 'map2';
    if (titleEl) titleEl.textContent = `ВОЛЕЙ-БОЙ · ${vCfg.name.toUpperCase()}`;
    const cw = W / VOLLEY_COLS, ch = H / VOLLEY_ROWS;
    for (let r = 0; r < VOLLEY_ROWS; r++) {
      for (let c = 0; c < VOLLEY_COLS; c++) {
        ctx.fillStyle = isArc
          ? ((r + c) % 2 === 0 ? '#252357' : '#2f2c6c')
          : ((r + c) % 2 === 0 ? '#e8a670' : '#dd9860');
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    ctx.strokeStyle = isArc ? 'rgba(56,189,248,0.65)' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(2, H / 2); ctx.lineTo(W - 2, H / 2); ctx.stroke();
    for (let r = 0; r < VOLLEY_ROWS; r++) {
      const row = vCfg.grid[r];
      for (let c = 0; c < VOLLEY_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        ctx.fillStyle = isArc
          ? (t === 'W' ? '#e89d22' : t === 'B' ? '#18a8c8' : '#e89d22')
          : (t === 'G' ? '#5ef28e' : t === 'F' ? '#b67242' : t === 'C' ? '#e0a44c' : t === 'R' ? '#8c4c24' : t === 'W' ? '#c86b43' : t === 'B' ? '#249c3c' : t === 'K' ? '#ff3d57' : '#c86b43');
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    // Center white volleyball
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.4; ctx.stroke();
    drawSpawns();
  } else if (selectedMode === 'destraball') {
    const bCfg = DESTRABALL_MAPS[selectedBallMap] || DESTRABALL_MAPS.map1;
    if (titleEl) titleEl.textContent = `DESTRABALL · ${bCfg.name}`;
    const cw = W / BALL_COLS, ch = H / BALL_ROWS;
    for (let r = 0; r < BALL_ROWS; r++) {
      for (let c = 0; c < BALL_COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#2f9e4c' : '#268a40';
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    // White pitch markings + center circle
    ctx.strokeStyle = 'rgba(255,255,255,0.58)'; ctx.lineWidth = 1.3;
    ctx.strokeRect(3, ch * 2, W - 6, H - ch * 4);
    ctx.beginPath(); ctx.moveTo(3, H / 2); ctx.lineTo(W - 3, H / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 15, 0, Math.PI * 2); ctx.stroke();
    // Exact active Destraball map walls, crates, barrels, fences & bushes!
    for (let r = 0; r < BALL_ROWS; r++) {
      const row = bCfg.grid[r];
      for (let c = 0; c < BALL_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        ctx.fillStyle =
          t === 'G' ? '#1e6e2e' :
          t === 'W' ? '#e59a38' :
          t === 'L' ? '#b86b3c' :
          t === 'R' ? '#d97724' :
          t === 'C' ? '#e59a38' :
          t === 'F' ? '#cbd5e1' :
          t === 'T' ? '#f59e0b' : '#94a3b8';
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    // Goals & center soccer ball
    ctx.fillStyle = 'rgba(255,77,106,0.85)'; ctx.fillRect(W * 0.36, 1, W * 0.28, ch * 1.6);
    ctx.fillStyle = 'rgba(56,182,255,0.85)'; ctx.fillRect(W * 0.36, H - ch * 1.6 - 1, W * 0.28, ch * 1.6);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 1; ctx.stroke();
  } else if (selectedMode === 'gemgrab') {
    const cfg = GEM_MAPS[selectedGemMap] || GEM_MAPS.map1;
    if (titleEl) titleEl.textContent = `КРИСТАЛЛЫ · ${cfg.name.toUpperCase()}`;
    const cw = W / GEM_COLS, ch = H / GEM_ROWS;
    for (let r = 0; r < GEM_ROWS; r++) {
      for (let c = 0; c < GEM_COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#3b2b4a' : '#453356';
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    for (let r = 0; r < GEM_ROWS; r++) {
      const row = cfg.grid[r];
      for (let c = 0; c < GEM_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        ctx.fillStyle =
          t === 'W' ? '#9fa3d9' :
          t === 'B' ? '#1799b5' :
          t === 'C' ? '#f042ff' :
          t === 'S' ? '#d8d4e8' :
          t === 'M' ? '#e67e22' : '#9fa3d9';
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    // Glowing gem mine center highlight
    ctx.fillStyle = '#e84dff';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 4.2, 0, Math.PI * 2); ctx.fill();
    drawSpawns();
  } else if (selectedMode === 'bounty') {
    const bCfg = BOUNTY_MAPS[selectedBountyMap] || BOUNTY_MAPS.map1;
    const isTp = bCfg.id === 'map2';
    if (titleEl) titleEl.textContent = `BOUNTY · ${bCfg.name.toUpperCase()}`;
    const cw = W / BOUNTY_COLS, ch = H / BOUNTY_ROWS;
    for (let r = 0; r < BOUNTY_ROWS; r++) {
      for (let c = 0; c < BOUNTY_COLS; c++) {
        ctx.fillStyle = isTp
          ? ((r + c) % 2 === 0 ? '#3e3980' : '#4a4496')
          : ((r + c) % 2 === 0 ? '#c99352' : '#bd8747');
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    for (let r = 0; r < BOUNTY_ROWS; r++) {
      const row = bCfg.grid[r];
      for (let c = 0; c < BOUNTY_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        if (t === 'T') {
          ctx.fillStyle = '#5a6a8a';
          ctx.fillRect(c * cw - 1, r * ch - 1, cw + 2.4, ch + 2.4);
          ctx.fillStyle = '#ffd700';
          ctx.beginPath(); ctx.arc((c + 0.5) * cw, (r + 0.5) * ch, Math.max(2.6, cw * 0.55), 0, Math.PI * 2); ctx.fill();
          continue;
        }
        ctx.fillStyle = isTp
          ? (t === 'B' ? '#1ea82b' : t === 'P' ? '#e83d84' : t === 'F' ? '#c81c4b' : t === 'X' ? '#2590e8' : t === 'K' ? '#d9213c' : '#e83d84')
          : (t === 'B' ? '#2c9c3d' : t === 'W' ? '#8c5a32' : t === 'R' ? '#d97724' : t === 'C' ? '#e0a942' : t === 'K' ? '#38b54a' : '#8c5a32');
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    // Center Blue Star
    ctx.fillStyle = '#38d9ff';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
    drawSpawns();
  } else if (selectedMode === 'giftsteal') {
    if (titleEl) titleEl.textContent = 'КРАЖА ПОДАРКОВ · ЛЕДЯНАЯ АРЕНА';
    const cw = W / GIFT_COLS, ch = H / GIFT_ROWS;
    for (let r = 0; r < GIFT_ROWS; r++) {
      for (let c = 0; c < GIFT_COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#273668' : '#31447f';
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    for (let r = 0; r < GIFT_ROWS; r++) {
      const row = GIFT_GRID[r];
      for (let c = 0; c < GIFT_COLS; c++) {
        const t = row[c];
        if (t === '.') continue;
        ctx.fillStyle =
          t === 'B' ? '#6978f0' :
          t === 'W' ? '#2dc4ff' :
          t === 'F' ? '#4be3ff' :
          t === 'T' ? '#1c9a42' : '#2dc4ff';
        ctx.fillRect(c * cw, r * ch, cw + 0.4, ch + 0.4);
      }
    }
    // Red & Blue Gift markers at bases
    ctx.fillStyle = '#ff3b5c'; ctx.fillRect(W / 2 - 4, 13, 8, 8);
    ctx.fillStyle = '#38b6ff'; ctx.fillRect(W / 2 - 4, H - 21, 8, 8);
    drawSpawns();
  } else if (selectedMode === 'showdown') {
    const sdCfg = SD_MAPS[selectedSdMap] || SD_MAPS.map1;
    const isMort = sdCfg.theme === 'mortuary';
    const isArcade = sdCfg.theme === 'arcade';
    const sdGrid = sdCfg.grid || SD_GRID;
    if (titleEl) titleEl.textContent = `СТОЛКНОВЕНИЕ · ${sdCfg.name.toUpperCase()}`;
    const side = Math.min(W, H);
    const ox = (W - side) / 2, oy = (H - side) / 2;
    const cell = side / SD_SIZE;
    ctx.fillStyle = isArcade ? '#1d1b4a' : isMort ? '#1b132b' : '#2e1b0f'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = isArcade ? '#3e3d84' : isMort ? '#483558' : '#e09d6b'; ctx.fillRect(ox, oy, side, side);
    for (let r = 0; r < SD_SIZE; r++) {
      const row = sdGrid[r];
      for (let c = 0; c < SD_SIZE; c++) {
        const t = row[c];
        if (t === '.') continue;
        if (t === 'S') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ox + (c + 0.5) * cell, oy + (r + 0.5) * cell, Math.max(2.2, cell * 0.75), 0, Math.PI * 2); ctx.fill();
          continue;
        }
        ctx.fillStyle = isArcade
          ? (t === 'B' ? '#22c55e' :
             t === 'A' ? '#29b6f6' :
             t === 'P' ? '#fde047' :
             t === 'R' ? '#f472b6' :
             t === 'K' ? '#c084fc' : '#ff6ec7')
          : isMort
            ? (t === 'B' ? '#19b5e6' :
               t === 'A' ? '#10b464' :
               t === 'P' ? '#fde047' :
               t === 'R' ? '#b63b66' :
               t === 'K' ? '#a3e635' : '#7076a8')
            : (t === 'B' ? '#eab308' :
               t === 'A' ? '#1ea8f5' :
               t === 'P' ? '#fde047' :
               t === 'K' ? '#22c55e' : '#a8512f');
        ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.3, cell + 0.3);
      }
    }
    ctx.strokeStyle = 'rgba(74,222,128,0.85)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(ox + 1, oy + 1, side - 2, side - 2);
  } else {
    if (titleEl) titleEl.textContent = 'FRONTLINE 01 · БАТАРЕИ';
    ctx.fillStyle = '#2d3748'; ctx.fillRect(0, 0, W, H);
    // Central river + 2 bridges
    ctx.fillStyle = '#1c7ed6'; ctx.fillRect(0, H * 0.45, W, H * 0.10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(W * 0.18, H * 0.43, W * 0.16, H * 0.14);
    ctx.fillRect(W * 0.66, H * 0.43, W * 0.16, H * 0.14);
    // Red & Blue twin buildings + tower
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(W * 0.14, 20, W * 0.24, 30);
    ctx.fillRect(W * 0.62, 20, W * 0.24, 30);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(W * 0.14, H - 50, W * 0.24, 30);
    ctx.fillRect(W * 0.62, H - 50, W * 0.24, 30);
    // Center towers
    ctx.fillStyle = '#ef4444'; ctx.fillRect(W * 0.44, 30, W * 0.12, 16);
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(W * 0.44, H - 46, W * 0.12, 16);
    drawSpawns();
  }
  if (!isCustom) syncHomeModeSummary();
  } finally {
    if (saved) {
      selectedMode = saved.selectedMode;
      selectedHzMap = saved.selectedHzMap;
      selectedGemMap = saved.selectedGemMap;
      selectedBallMap = saved.selectedBallMap;
      selectedVolleyMap = saved.selectedVolleyMap;
      selectedBountyMap = saved.selectedBountyMap;
      selectedSdMap = saved.selectedSdMap;
    }
  }
}
for (const hzBtn of document.querySelectorAll('.hz-map-btn')) {
  hzBtn.onclick = () => {
    selectedHzMap = HZ_MAPS[hzBtn.dataset.hzmap] ? hzBtn.dataset.hzmap : 'map1';
    document.querySelectorAll('.hz-map-btn').forEach((b) => b.classList.toggle('active', b === hzBtn));
    renderModeMapPreview();
  };
}
for (const gemBtn of document.querySelectorAll('.gem-map-btn')) {
  gemBtn.onclick = () => {
    selectedGemMap = GEM_MAPS[gemBtn.dataset.gemmap] ? gemBtn.dataset.gemmap : 'map1';
    document.querySelectorAll('.gem-map-btn').forEach((b) => b.classList.toggle('active', b === gemBtn));
    renderModeMapPreview();
  };
}
for (const ballBtn of document.querySelectorAll('.ball-map-btn')) {
  ballBtn.onclick = () => {
    selectedBallMap = DESTRABALL_MAPS[ballBtn.dataset.ballmap] ? ballBtn.dataset.ballmap : 'map1';
    document.querySelectorAll('.ball-map-btn').forEach((b) => b.classList.toggle('active', b === ballBtn));
    renderModeMapPreview();
  };
}
for (const vBtn of document.querySelectorAll('.volley-map-btn')) {
  vBtn.onclick = () => {
    selectedVolleyMap = VOLLEY_MAPS[vBtn.dataset.volleymap] ? vBtn.dataset.volleymap : 'map1';
    document.querySelectorAll('.volley-map-btn').forEach((b) => b.classList.toggle('active', b === vBtn));
    renderModeMapPreview();
  };
}
for (const bBtn of document.querySelectorAll('.bounty-map-btn')) {
  bBtn.onclick = () => {
    selectedBountyMap = BOUNTY_MAPS[bBtn.dataset.bountymap] ? bBtn.dataset.bountymap : 'map1';
    document.querySelectorAll('.bounty-map-btn').forEach((b) => b.classList.toggle('active', b === bBtn));
    renderModeMapPreview();
  };
}
for (const sdBtn of document.querySelectorAll('.sd-map-btn')) {
  sdBtn.onclick = () => {
    selectedSdMap = SD_MAPS[sdBtn.dataset.sdmap] ? sdBtn.dataset.sdmap : 'map1';
    document.querySelectorAll('.sd-map-btn').forEach((b) => b.classList.toggle('active', b === sdBtn));
    renderModeMapPreview();
  };
}
renderModeMapPreview();
for (const modeBtn of document.querySelectorAll('.mode-btn'))
  modeBtn.onclick = () => {
    const m = modeBtn.dataset.mode;
    selectedMode = ['hotzone', 'volley', 'giftsteal', 'showdown', 'destraball', 'gemgrab', 'bounty', 'classic'].includes(m) ? m : 'showdown';
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b === modeBtn));
    renderModeMapPreview();
    const desc = document.querySelector('#modeDesc');
    if (desc) {
      desc.textContent = selectedMode === 'hotzone'
        ? 'Захват зоны 3×3! Удерживайте обе круглые зоны (по 50% в каждой, +1% за 2 секунды) — первой побеждает команда, набравшая 100%! Наступите на пружину со стрелкой — через 1 с она перебросит вас через полкарты прямо к зоне!'
        : selectedMode === 'volley'
        ? 'Волей-бой 3×3! Коснитесь мяча в центре, чтобы подать его на половину врага (полёт 8 с, −5% каждый удар). Встаньте в подсвеченный круг радиусом 7 м на своей половине, чтобы отбить мяч! Можно заходить на чужую сторону. Матч до 3 очков или 6 минут!'
        : selectedMode === 'giftsteal'
        ? 'Кража подарков 3×3! Украдите вражеский подарок с базы соперника и донесите на свою базу (+1 очко). Подарок несёте в руках (скорость ×0.6), оружие и Q/E недоступны. Зажмите ЛКМ для прицела и отпустите (4.5 м), а ульта [X] даёт бросок на 18 м! Со своим подарком взаимодействовать нельзя. До 3 подарков или 6 минут!'
        : selectedMode === 'showdown'
        ? 'Столкновение (Battle Royale до 10 бойцов, каждый сам за себя)! Возрождения нет — после смерти можно наблюдать за оставшимися игроками от 1-го лица (ЛКМ — переключить). Через 20 с квадрат яда (50 урона/с) сужается к центру за 6 минут. Ломайте ящики с молнией (500 HP, 70% спавн) ради банок (+10% от базовых HP, урона и хила за каждую)!'
        : selectedMode === 'destraball'
        ? 'Destraball на 3D-стадионе 3×3! Подойдите к мячу ближе 3 м, чтобы вести его в ногах (стрелять с мячом нельзя). ЛКМ пинает мяч по земле по прицелу, а ульта X запускает суперудар в 3 раза сильнее! Игра идёт до 3 голов или по итогам 7 минут!'
        : selectedMode === 'gemgrab'
          ? 'Захват кристаллов на 3D-карте «Роковая шахта»! Из центральной шахты каждые 10 с вылетают кристаллы: соберите 10+ кристаллов (больше соперника) и удержите их 26 секунд. При гибели кристаллы выпадают на землю. Против вас 3 обучаемых ИИ-героя: Барлей, 6luX4 и Нова!'
          : selectedMode === 'bounty'
            ? 'Режим Bounty (Награда) на пустынной карте 3×3! Первая команда, набравшая 50 звёзд, сразу побеждает (или по итогам 6 минут + Синяя звезда при ничьей). Награда каждого игрока растёт от 2 до 7 звёзд за убийства; в центре появляется Синяя звезда (+1 к счёту, переходит убийце).'
            : 'Прорвитесь к двум красным зданиям у реки и разрушьте цели внутри — за каждую +100 очков. Ещё одна цель (+200) стоит в комнате на вершине башни: заберитесь по лестнице сзади, удерживая пробел. Красные бойцы охраняют свои позиции и штурмуют ваши.';
    }
  };
function clearAllBots() {
  while (bots.length) {
    const b = bots.pop();
    scene.remove(b.g);
  }
  const botsEl = document.querySelector('#bots');
  if (botsEl) botsEl.textContent = '0';
}
function tryStartIntroMusic() {
  if (ended) return;
  unlockAudio();
  if (started) startBattleMusic();
  else startMenuMusic();
}
window.addEventListener('pointerdown', tryStartIntroMusic, { passive: true });
window.addEventListener('keydown', tryStartIntroMusic, { passive: true });
const SD_RANDOM_BOT_POOL = ['nova', 'bibi', 'barley', '6luX4', 'pulse'];
function pickRandomSdBotHeroes(count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(SD_RANDOM_BOT_POOL[Math.floor(Math.random() * SD_RANDOM_BOT_POOL.length)]);
  return out;
}
function renderSdSoloSlots() {
  const wrap = document.querySelector('#sdSoloSlots');
  if (!wrap) return;
  const cells = [];
  for (let i = 0; i < 10; i++) {
    if (i === 0) {
      cells.push('<div class="lobby-slot me" style="padding:4px 6px;font-size:11px"><span><b>👤 Вы</b></span></div>');
    } else if (i <= sdSoloBots) {
      cells.push(`<div class="lobby-slot bot" style="padding:4px 6px;font-size:11px"><span><b>🤖 Бот ${i}</b></span><button type="button" class="lobby-slot-del" data-sd-solo-del="1" title="Убрать бота">×</button></div>`);
    } else {
      cells.push('<div class="lobby-slot empty" style="padding:4px 6px;font-size:11px"><span>Свободно</span><button type="button" class="lobby-slot-add" data-sd-solo-add="1" title="Добавить бота">+</button></div>');
    }
  }
  wrap.innerHTML = cells.join('');
  wrap.querySelectorAll('[data-sd-solo-add]').forEach((b) => {
    b.onclick = () => { sdSoloBots = Math.min(9, sdSoloBots + 1); renderSdSoloSlots(); syncHomeModeSummary(); };
  });
  wrap.querySelectorAll('[data-sd-solo-del]').forEach((b) => {
    b.onclick = () => { sdSoloBots = Math.max(1, sdSoloBots - 1); renderSdSoloSlots(); syncHomeModeSummary(); };
  });
}
renderSdSoloSlots();
function buildBotHeroList(count, isBall = false) {
  const pool = isBall ? ['nova', 'bibi', 'barley'] : ['nova', 'bibi', 'barley', '6luX4'];
  const out = [];
  for (let i = 0; i < count; i++) out.push(pool[i % pool.length]);
  return out;
}
function syncSoloBotCountUi() {
  const aEl = document.querySelector('#allyBotsVal');
  const eEl = document.querySelector('#enemyBotsVal');
  if (aEl) aEl.textContent = String(soloAllyBots);
  if (eEl) eEl.textContent = String(soloEnemyBots);
  const wrap = document.querySelector('#soloBotCountPicker');
  if (wrap) wrap.classList.toggle('disabled', botDifficulty === 'off');
  syncHomeModeSummary();
}
document.querySelector('#allyBotsMinus')?.addEventListener('click', () => {
  soloAllyBots = Math.max(0, soloAllyBots - 1);
  try { localStorage.setItem('destroyer-solo-allies', String(soloAllyBots)); } catch {}
  syncSoloBotCountUi();
});
document.querySelector('#allyBotsPlus')?.addEventListener('click', () => {
  soloAllyBots = Math.min(5, soloAllyBots + 1);
  try { localStorage.setItem('destroyer-solo-allies', String(soloAllyBots)); } catch {}
  syncSoloBotCountUi();
});
document.querySelector('#enemyBotsMinus')?.addEventListener('click', () => {
  soloEnemyBots = Math.max(0, soloEnemyBots - 1);
  try { localStorage.setItem('destroyer-solo-enemies', String(soloEnemyBots)); } catch {}
  syncSoloBotCountUi();
});
document.querySelector('#enemyBotsPlus')?.addEventListener('click', () => {
  soloEnemyBots = Math.min(5, soloEnemyBots + 1);
  try { localStorage.setItem('destroyer-solo-enemies', String(soloEnemyBots)); } catch {}
  syncSoloBotCountUi();
});
syncSoloBotCountUi();

function startSoloMatch() {
  for (const sel of ['#intro', '#result', '#pause', '#spectatorHud', '#sdDeathCenter']) {
    const el = document.querySelector(sel);
    if (el) el.style.display = 'none';
  }
  deathEl.style.display = 'none';
  showdownMode?.deactivate?.();
  hotzoneMode?.deactivate?.();
  volleyMode?.deactivate?.();
  giftMode?.deactivate?.();
  destraballMode?.deactivate?.();
  bountyMode?.deactivate?.();
  gemGrab?.deactivate?.();
  // Reset gameMode BEFORE entering so enterBrawlArena(selectedMode) ALWAYS re-activates the arena & spawns fresh bots!
  gameMode = null;
  const allyN = botDifficulty === 'off' ? 0 : soloAllyBots;
  const enemyN = botDifficulty === 'off' ? 0 : soloEnemyBots;
  const isBall = selectedMode === 'destraball';
  const soloRoster = { blue: buildBotHeroList(allyN, isBall), red: buildBotHeroList(enemyN, isBall) };
  if (selectedMode === 'hotzone') enterHotZoneMode(soloRoster);
  else if (selectedMode === 'volley') enterVolleyMode(soloRoster);
  else if (selectedMode === 'giftsteal') enterGiftMode(soloRoster);
  else if (selectedMode === 'showdown') {
    sdSpawnOrder = shuffleSpawnOrder(10);
    sdMySpawnIdx = sdSpawnOrder[0];
    enterShowdownMode({ sd: pickRandomSdBotHeroes(botDifficulty === 'off' ? 1 : sdSoloBots) });
  }
  else if (selectedMode === 'destraball') enterDestraballMode(soloRoster);
  else if (selectedMode === 'gemgrab') enterGemGrabMode(soloRoster);
  else if (selectedMode === 'bounty') enterBountyMode(soloRoster);
  else {
    restoreClassicArena();
    clearAllBots();
    for (let i = 0; i < enemyN; i++) makeBot(i, 'red');
    for (let i = 0; i < allyN; i++) makeBot(i, 'blue');
    document.querySelector('#bots').textContent = enemyN;
  }
  resetMatchTransientState();
  applyHero(menuHero);
  blastVel.set(0, 0, 0);
  vy = 0;
  playerPull = null;
  onGround = true;
  respawnPlayer();
  ended = false;
  paused = false;
  deadT = 0;
  sdEliminated = false;
  sdMyPlacement = 0;
  lastDamageAt = -1e9;
  hp = playerMaxHp();
  updateHp();
  gun.visible = true;
  score = 0;
  pvpKills = 0;
  pvpDeaths = 0;
  Object.assign(stats, { shots: 0, hits: 0, kills: 0, heads: 0, batteries: 0, lost: 0, healed: 0, time: 0 });
  syncScoreboardRoster();
  heroPreview?.dispose();
  heroPreview = null;
  unlockAudio();
  stopMenuMusic();
  startBattleMusic();
  started = true;
  syncReturnLobbyButtons();
  updateWeapon();
  captureMouse();
}
document.querySelector('#start').onclick = () => startSoloMatch();
document.querySelector('#resume').onclick = () => {
  paused = false;
  resumeAudio();
  document.querySelector('#pause').style.display = 'none';
  if (!(gameMode === 'showdown' && sdEliminated)) captureMouse();
};
document.querySelector('#pauseReturnLobby')?.addEventListener('click', () => returnToNetworkLobby(false));
document.querySelector('#resultReturnLobby')?.addEventListener('click', () => returnToNetworkLobby(false));
document.querySelector('#sdDeathLobbyBtn')?.addEventListener('mousedown', (e) => e.stopPropagation());
document.querySelector('#sdDeathLobbyBtn')?.addEventListener('click', (e) => { e.stopPropagation(); returnToNetworkLobby(false); });
document.querySelector('#specLobbyBtn')?.addEventListener('mousedown', (e) => e.stopPropagation());
document.querySelector('#specLobbyBtn')?.addEventListener('click', (e) => { e.stopPropagation(); returnToNetworkLobby(false); });
document.querySelector('#sdDeathWatchBtn')?.addEventListener('mousedown', (e) => e.stopPropagation());
document.querySelector('#sdDeathWatchBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const el = document.querySelector('#sdDeathCenter');
  if (el) el.style.display = 'none';
});
document.querySelector('#restart').onclick = () => {
  if (!mp && !link) startSoloMatch();
  else returnToNetworkLobby(false);
};
// Pause-menu settings: master volume and mouse sensitivity, saved between sessions.
const savedSettings = (() => {
  try {
    return JSON.parse(localStorage.getItem('destroyer-settings') || '{}');
  } catch {
    return {};
  }
})();
document.querySelector('#pause .settings').insertAdjacentHTML('beforeend', `
<label><span>СВОИ ШАГИ <b id="ownStepVal">80%</b></span><input id="ownStep" type="range" min="0" max="150" step="5" value="80"></label>
<label><span>ШАГИ БОТОВ <b id="worldStepVal">100%</b></span><input id="worldStep" type="range" min="0" max="150" step="5" value="100"></label>
<label class="map-enabled-label"><span>МИНИКАРТА <b id="mapEnabledVal">ВКЛ</b></span><input id="mapEnabled" type="checkbox" checked></label>
<label><span>РАДИУС МИНИКАРТЫ <b id="mapRadiusVal">105 м</b></span><input id="mapRadius" type="range" min="30" max="140" step="5" value="105"></label>
<div id="pauseBotDiffWrap" class="diff-picker" style="justify-content:flex-start;margin:2px 0"><span>СЛОЖНОСТЬ БОТОВ:</span><button type="button" class="pause-diff-btn" data-diff="easy">ЛЁГКИЕ</button><button type="button" class="pause-diff-btn" data-diff="medium">СРЕДНИЕ</button><button type="button" class="pause-diff-btn" data-diff="hard">СЛОЖНЫЕ</button></div>
<div class="ai-learn-box" style="margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(139,92,246,0.12);border:1px solid rgba(167,139,250,0.35);font-size:11px;line-height:1.45;color:#e9d5ff"><div style="font-weight:700;letter-spacing:.05em;margin-bottom:3px">ИИ-ОБУЧЕНИЕ БОТОВ НА ВАШЕЙ ИГРЕ</div><div id="aiLearningStatus">${behaviorLearner.summaryText()}</div><button id="resetAiModel" type="button" style="margin-top:6px;padding:4px 8px;font-size:11px;width:auto">СБРОСИТЬ ОБУЧЕНИЕ ИИ</button></div>`);
const BOT_SETTING_LABELS = { easy: 'Лёгкие', medium: 'Средние', hard: 'Сложные', off: 'Без ботов (1×1)' };
const pauseBotDiffWrap = document.querySelector('#pauseBotDiffWrap');
const syncDifficultyUi = () => {
  if (pauseBotDiffWrap) pauseBotDiffWrap.style.display = mp ? 'none' : '';
  document.querySelectorAll('.diff-btn, .pause-diff-btn[data-diff]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.diff === botDifficulty);
  });
  syncSoloBotCountUi();
};
const setBotDifficulty = (diff) => {
  if (diff !== 'off' && !BOT_DIFFICULTIES[diff]) return;
  botDifficulty = diff;
  try { localStorage.setItem('destroyer-bot-diff', diff); } catch {}
  syncDifficultyUi();
};
document.querySelectorAll('.diff-btn, .pause-diff-btn[data-diff]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (mp && btn.classList.contains('pause-diff-btn')) return;
    setBotDifficulty(btn.dataset.diff);
    if (started) notify(`БОТЫ: ${(BOT_SETTING_LABELS[botDifficulty] || 'Средние').toUpperCase()}`);
  });
});
syncDifficultyUi();
const aiLearningStatusEl = document.querySelector('#aiLearningStatus');
const refreshAiLearningUi = () => { if (aiLearningStatusEl) aiLearningStatusEl.textContent = behaviorLearner.summaryText(); };
document.querySelector('#resetAiModel')?.addEventListener('click', () => { behaviorLearner.reset(); refreshAiLearningUi(); notify('МОДЕЛЬ ПОВЕДЕНИЯ БОТОВ СБРОШЕНА'); });
document.querySelector('#previewSlide').onclick = () => heroPreview?.playSlide();
const ownStepInput = document.querySelector('#ownStep'), worldStepInput = document.querySelector('#worldStep');
const mapEnabledInput = document.querySelector('#mapEnabled'), mapRadiusInput = document.querySelector('#mapRadius');
const tacticalMap = createTacticalMap(document.querySelector('#mapCanvas'), document.querySelector('#tacticalMap'));
let footPingClock = 0;
let tacticalMapRedrawClock = 0;
function updateTacticalMap(dt = 0.016) {
  tacticalMap.setEnabled(mapEnabledInput.checked && started && !ended);
  if (!started || ended || !mapEnabledInput.checked || deadT > 0 || hp <= 0) return;
  // Decay heard enemy sound pings
  for (let i = soundPings.length - 1; i >= 0; i--) {
    soundPings[i].ttl -= dt;
    if (soundPings[i].ttl <= 0) soundPings.splice(i, 1);
  }
  // Throttle minimap LOS checks & canvas redraw to ~20 Hz (smooth radar, 3x lower CPU cost!)
  tacticalMapRedrawClock -= dt;
  if (tacticalMapRedrawClock > 0) return;
  tacticalMapRedrawClock = 0.05;
  const isSpecView = gameMode === 'showdown' && sdEliminated && !!sdSpectatedMeta;
  const viewPos = isSpecView ? sdSpectatedMeta.pos : camera.position;
  const viewYaw = isSpecView ? sdSpectatedMeta.yaw : camera.rotation.y;
  const viewTeam = isSpecView ? sdSpectatedMeta.team : myTeam();
  const skipObj = isSpecView ? sdSpectatedMeta.obj : null;

  // Detect audible enemy footsteps (moving bots & remote players nearby — crouched movement is 100% SILENT!)
  footPingClock -= dt;
  if (footPingClock <= 0) {
    footPingClock = 0.32;
    for (const b of bots) {
      if (!b.alive || b === skipObj || b.team === viewTeam) continue;
      const bCrouched = (b.crouchAnim || 0) > 0.35 || (b.crouchTarget || 0) > 0.5 || !!b.sneakCrouch;
      if (!bCrouched && (b.moving || b.knifeSprintTime > 0)) {
        addSoundPing(b.g.position.x, b.g.position.z, b.team, b.knifeSprintTime > 0 ? 24 : 16, 0.85);
      }
    }
    if (mp) {
      for (const r of remotes.values()) {
        if (!r.alive || r.invulnerable || r === skipObj || r.team === viewTeam) continue;
        const rCrouched = !!(r.eye && r.g && (r.eye.y - r.g.position.y) < 1.38);
        // Disguised 6luX4 walking quietly still blends in as ally; crouched remotes are 100% silent!
        if (!rCrouched && r.moving && r.apparentTeam !== viewTeam) {
          addSoundPing(r.eye.x, r.eye.z, r.team, 22, 0.9);
        }
      }
    }
  }
  const friends = isSpecView ? [] : bots.filter(b => b.alive && b.team === viewTeam);
  const allyRemotes = isSpecView ? [] : (mp ? allRemotes().filter(r => r.alive && r.team === viewTeam) : []);
  const mapRange = isBrawlMode() ? Math.min(+mapRadiusInput.value, 56) : +mapRadiusInput.value;
  const observers = [
    {pos:viewPos,yaw:viewYaw,forwardSign:-1,range:Math.max(120,mapRange),fov:135,alive:true},
    ...friends.filter(b=>b.blindTime<=0).map(b=>({pos:b.g.position.clone().add(new THREE.Vector3(0,1.35,0)),yaw:b.g.rotation.y,forwardSign:1,range:55,fov:145,alive:true})),
    ...allyRemotes.map(r=>({pos:r.eye.clone(),yaw:r.target?.ry||0,forwardSign:-1,range:Math.max(95,mapRange),fov:145,alive:true}))
  ];
  // Echo's active reveals are team intel, not omniscient bot-state queries.
  const echoIntel = isSpecView ? new Set() : new Set(expansion.inspect().reveals.map(r=>r.index));
  const echoTargets = isSpecView ? new Set() : new Set(expansion.inspect().reveals.map(r=>r.target));
  const canSee = (pos,foe,extra=false) => extra || targetVisibleToTeam(pos,observers,(from,to)=>visibility.blocked(from,to)||smokeObscure(from,to));
  const foes = [];
  const disguisedAsAllies = [];
  for (const b of bots) if (b.alive && b !== skipObj && b.team !== viewTeam) {
    const point=b.g.position.clone().add(new THREE.Vector3(0,1.35,0));
    if (canSee(point,b,echoIntel.has(b.index)||echoTargets.has(b)||(!isSpecView && soloAgents.canXray(b)))) foes.push({x:b.g.position.x,z:b.g.position.z,isPlayer:false});
  }
  if (mp) {
    for (const r of allRemotes()) {
      if (!r.alive || r.invulnerable || r === skipObj || r.team === viewTeam) continue;
      const revealed = (!isSpecView && soloAgents.canXrayRemote()) || echoIntel.has(r.index) || echoTargets.has(r);
      if (r.apparentTeam === viewTeam && !revealed) {
        // 6luX4 disguised as our killed teammate fools our radar as an ally dot!
        disguisedAsAllies.push({ x: r.eye.x, z: r.eye.z });
      } else if (canSee(r.eye, r, revealed)) {
        foes.push({ x: r.eye.x, z: r.eye.z, isPlayer: true });
      }
    }
  }
  const allies = [
    ...friends.map(b => ({ x: b.g.position.x, z: b.g.position.z })),
    ...allyRemotes.map(r => ({ x: r.eye.x, z: r.eye.z })),
    ...disguisedAsAllies,
  ];
  // Filter out sound pings right on top of already-spotted visual foes so the minimap stays clean!
  const visibleSounds = soundPings
    .filter((sp) => !foes.some((f) => Math.hypot(f.x - sp.x, f.z - sp.z) < 2.2))
    .map((sp) => ({ x: sp.x, z: sp.z, alpha: sp.ttl / sp.maxTtl }));
  tacticalMap.draw({
    player: viewPos,
    yaw: viewYaw,
    range: mapRange,
    allies,
    enemies: foes,
    sounds: visibleSounds,
    terrain: colliders,
    mode: gameMode,
    gemMap: gameMode === 'gemgrab' ? gemGrab.getMapFeatures() : gameMode === 'bounty' ? bountyMode.getMapFeatures() : gameMode === 'destraball' ? destraballMode.getMapFeatures() : gameMode === 'hotzone' ? hotzoneMode.getMapFeatures() : gameMode === 'volley' ? volleyMode.getMapFeatures() : gameMode === 'giftsteal' ? giftMode.getMapFeatures() : gameMode === 'showdown' ? showdownMode.getMapFeatures() : null,
  });
}
let mouseSens = 0.0006;
const volInput = document.querySelector('#vol'),
  sensInput = document.querySelector('#sens'),
  menuMusicVolInput = document.querySelector('#menuMusicVol'),
  menuSfxVolInput = document.querySelector('#menuSfxVol'),
  menuStepsVolInput = document.querySelector('#menuStepsVol'),
  menuShotsVolInput = document.querySelector('#menuShotsVol'),
  pauseMusicVolInput = document.querySelector('#pauseMusicVol'),
  pauseSfxVolInput = document.querySelector('#pauseSfxVol'),
  pauseStepsVolInput = document.querySelector('#pauseStepsVol'),
  pauseShotsVolInput = document.querySelector('#pauseShotsVol');
function applySettings() {
  const v = +volInput.value,
    s = +sensInput.value,
    musicVol = menuMusicVolInput ? +menuMusicVolInput.value : 100,
    sfxVol = menuSfxVolInput ? +menuSfxVolInput.value : 100,
    stepsVol = menuStepsVolInput ? +menuStepsVolInput.value : 100,
    shotsVol = menuShotsVolInput ? +menuShotsVolInput.value : 100;
  setVolume(v / 100);
  setMusicVolume(musicVol / 100);
  setSfxVolume(sfxVol / 100);
  setStepsVolume(stepsVol / 100);
  setShotsVolume(shotsVol / 100);
  setFootstepLevels(+ownStepInput.value / 100, +worldStepInput.value / 100);
  if (pauseMusicVolInput) pauseMusicVolInput.value = musicVol;
  if (pauseSfxVolInput) pauseSfxVolInput.value = sfxVol;
  if (pauseStepsVolInput) pauseStepsVolInput.value = stepsVol;
  if (pauseShotsVolInput) pauseShotsVolInput.value = shotsVol;
  for (const [id, val] of [
    ['#menuMusicVolVal', `${musicVol}%`],
    ['#menuSfxVolVal', `${sfxVol}%`],
    ['#menuStepsVolVal', `${stepsVol}%`],
    ['#menuShotsVolVal', `${shotsVol}%`],
    ['#pauseMusicVolVal', `${musicVol}%`],
    ['#pauseSfxVolVal', `${sfxVol}%`],
    ['#pauseStepsVolVal', `${stepsVol}%`],
    ['#pauseShotsVolVal', `${shotsVol}%`],
  ]) {
    const el = document.querySelector(id);
    if (el) el.textContent = val;
  }
  document.querySelector('#ownStepVal').textContent = ownStepInput.value + '%';
  document.querySelector('#worldStepVal').textContent = worldStepInput.value + '%';
  mouseSens = (0.0006 * s) / 10;
  const radius = +mapRadiusInput.value;
  document.querySelector('#mapEnabledVal').textContent = mapEnabledInput.checked ? 'ВКЛ' : 'ВЫКЛ';
  document.querySelector('#mapRadiusVal').textContent = radius + ' м';
  const mapRangeLbl = document.querySelector('#mapRangeLabel');
  if (mapRangeLbl) mapRangeLbl.textContent = radius + ' М';
  mapRadiusInput.disabled = !mapEnabledInput.checked;
  tacticalMap.setEnabled(mapEnabledInput.checked && started && !ended);
  document.querySelector('#volVal').textContent = `${v}%`;
  document.querySelector('#sensVal').textContent = (s / 10).toFixed(1);
  try {
    localStorage.setItem('destroyer-settings', JSON.stringify({
      vol: v,
      sens: s,
      musicVol,
      sfxVol,
      stepsVol,
      shotsVol,
      ownStep: +ownStepInput.value,
      worldStep: +worldStepInput.value,
      mapEnabled: mapEnabledInput.checked,
      mapRadius: +mapRadiusInput.value,
    }));
  } catch {}
}
if (savedSettings.vol !== undefined) volInput.value = savedSettings.vol;
if (savedSettings.sens !== undefined) sensInput.value = savedSettings.sens;
if (savedSettings.musicVol !== undefined && menuMusicVolInput) menuMusicVolInput.value = savedSettings.musicVol;
if (savedSettings.sfxVol !== undefined && menuSfxVolInput) menuSfxVolInput.value = savedSettings.sfxVol;
if (savedSettings.stepsVol !== undefined && menuStepsVolInput) menuStepsVolInput.value = savedSettings.stepsVol;
if (savedSettings.shotsVol !== undefined && menuShotsVolInput) menuShotsVolInput.value = savedSettings.shotsVol;
if (savedSettings.ownStep !== undefined) ownStepInput.value = savedSettings.ownStep;
if (savedSettings.worldStep !== undefined) worldStepInput.value = savedSettings.worldStep;
if (savedSettings.mapEnabled !== undefined) mapEnabledInput.checked = !!savedSettings.mapEnabled;
if (Number.isFinite(savedSettings.mapRadius) && savedSettings.mapRadius !== 45) mapRadiusInput.value = Math.min(140,Math.max(30,savedSettings.mapRadius));
const bindAudioPair = (menuEl, pauseEl, previewFn) => {
  if (menuEl) {
    menuEl.oninput = () => {
      if (pauseEl) pauseEl.value = menuEl.value;
      applySettings();
    };
    if (previewFn) menuEl.onchange = () => { unlockAudio(); previewFn(); };
  }
  if (pauseEl) {
    pauseEl.oninput = () => {
      if (menuEl) menuEl.value = pauseEl.value;
      applySettings();
    };
    if (previewFn) pauseEl.onchange = () => { unlockAudio(); previewFn(); };
  }
};
bindAudioPair(menuMusicVolInput, pauseMusicVolInput, () => {
  if (started && !ended) startBattleMusic();
  else if (!ended) startMenuMusic();
});
bindAudioPair(menuSfxVolInput, pauseSfxVolInput, () => sound('gemPickup'));
bindAudioPair(menuStepsVolInput, pauseStepsVolInput, () => footstep('hard', null, 1, false));
bindAudioPair(menuShotsVolInput, pauseShotsVolInput, () => sound('pistol'));
volInput.oninput = sensInput.oninput = ownStepInput.oninput = worldStepInput.oninput = mapRadiusInput.oninput = applySettings;
mapEnabledInput.onchange = applySettings;
volInput.onchange = () => {
  unlockAudio();
  sound('pistol');
};
applySettings();
const graphicsLabel = document.createElement('label');
graphicsLabel.innerHTML = `<span>ГРАФИКА <b id="graphicsValue">${graphics.label}</b></span><select id="graphicsMode" aria-label="Качество графики"><option value="ultra">Минимум — максимум FPS</option><option value="fast">Быстро — слабый ПК</option><option value="balanced">Баланс — рекомендуется</option><option value="high">Высокое — тени и свечение</option></select>`;
document.querySelector('#pause .settings').append(graphicsLabel);
const graphicsSelect = document.querySelector('#graphicsMode');
graphicsSelect.value = graphicsName;
graphicsSelect.onchange = () => applyGraphics(graphicsSelect.value);
graphicsSelect.addEventListener('keydown', e => { if (e.code !== 'Escape') e.stopPropagation(); });
for (const el of [volInput, sensInput, menuMusicVolInput, menuSfxVolInput, menuStepsVolInput, menuShotsVolInput, pauseMusicVolInput, pauseSfxVolInput, pauseStepsVolInput, pauseShotsVolInput].filter(Boolean))
  el.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') e.stopPropagation();
  });
// Ensure idle/patrolling bots never stare straight into a wall right in front of their nose.
function pickClearYaw(b, desiredYaw, probeDist = 2.0) {
  const p = b?.g?.position;
  if (!p) return desiredYaw;
  const eyeY = p.y + (b.jumpY || 0) + 1.25;
  const from = new THREE.Vector3(p.x, eyeY, p.z);
  const to = new THREE.Vector3();
  const isClear = (yaw) => {
    to.set(p.x + Math.sin(yaw) * probeDist, eyeY, p.z + Math.cos(yaw) * probeDist);
    return !visibility.blocked(from, to);
  };
  if (isClear(desiredYaw)) return desiredYaw;
  const offsets = [1.05, -1.05, 1.9, -1.9, 2.6, -2.6, Math.PI];
  for (const off of offsets) {
    const cand = desiredYaw + off;
    if (isClear(cand)) return cand;
  }
  return desiredYaw + Math.PI;
}
function turnBot(b, angle, dt) {
  const delta = Math.atan2(Math.sin(angle - b.g.rotation.y), Math.cos(angle - b.g.rotation.y));
  b.g.rotation.y += THREE.MathUtils.clamp(delta, -2.5 * dt, 2.5 * dt);
  return Math.abs(delta);
}
// Limited 3D aim-slew (both horizontal yaw & vertical head pitch) so bots must physically sweep their crosshair onto you!
function slewBotAim(b, aimDelta, dt, maxRadPerSec) {
  const targetYaw = Math.atan2(aimDelta.x, aimDelta.z);
  const horiz = Math.max(0.001, Math.hypot(aimDelta.x, aimDelta.z));
  const targetPitch = Math.atan2(aimDelta.y, horiz);
  const yawDiff = Math.atan2(Math.sin(targetYaw - b.g.rotation.y), Math.cos(targetYaw - b.g.rotation.y));
  const maxStep = maxRadPerSec * dt;
  b.g.rotation.y += THREE.MathUtils.clamp(yawDiff, -maxStep, maxStep);
  const curPitch = b.aimPitch || 0;
  const pitchDiff = targetPitch - curPitch;
  b.aimPitch = THREE.MathUtils.clamp(curPitch + THREE.MathUtils.clamp(pitchDiff, -maxStep, maxStep), -1.2, 1.2);
  const remYaw = Math.abs(Math.atan2(Math.sin(targetYaw - b.g.rotation.y), Math.cos(targetYaw - b.g.rotation.y)));
  const remPitch = Math.abs(targetPitch - b.aimPitch);
  return Math.hypot(remYaw, remPitch);
}
// Ladders for bots: attackers climb towers, sentries climb onto their building roof and jump down when the player gets inside.
function playerInBuilding(sx, sz) {
  const x = camera.position.x * sx,
    z = camera.position.z * sz;
  return x > 20 && x < 32 && z > 14 && z < 24 && camera.position.y < 3.2;
}
function foeInBuilding(sx, sz, team) {
  if (!mp) return playerInBuilding(sx, sz);
  const ps = [];
  if (myTeam() !== team && !(deadT > 0)) ps.push(camera.position);
  for (const r of remotes.values()) if (r.team !== team && r.alive) ps.push(r.eye);
  return ps.some((q) => {
    const x = q.x * sx,
      z = q.z * sz;
    return x > 20 && x < 32 && z > 14 && z < 24 && q.y < 3.2;
  });
}
const botEye = (o) => o.g.position.clone().setY(o.g.position.y + 1.5);
function foePos(f) {
  if (!f) return NOWHERE;
  if (f === ME) return skyeAgent?.tranceEye?.() || camera.position;
  if (isRemoteFoe(f)) return remoteFromFoe(f).eye;
  return botEye(f);
}
// Bots see human players within reduced sight range (-10% further from 0.65 -> 0.585), and opposing bots within BOT_BOT_SIGHT_RADIUS.
// In Showdown, bot sight range is set strictly to 42 m (both vs players and vs other bots; bushes remain 5.0 m!).
const BOT_SIGHT_SCALE = 0.585;
const BOT_BOT_SIGHT_RADIUS = 20 * BOT_SIGHT_SCALE;
const SD_BOT_SIGHT_RADIUS = 42.0;
const ownAliveGens = (team) => generators.filter((g) => g.enemy === (team === 'red') && g.health > 0);
function botDefensePost(b) {
  const S = b.sz || 1;
  const alive = ownAliveGens(b.team || 'red');
  const leftAlive = alive.some((g) => !g.tower && g.g.position.x < 0);
  const rightAlive = alive.some((g) => !g.tower && g.g.position.x > 0);
  if (leftAlive && rightAlive) {
    const side = b.homeSide || b.side || 1;
    b.side = side;
    if (b.baseRole === 'sentry') {
      if (foeInBuilding(side, S, b.team)) {
        b.role = 'guard';
        return { x: side * 26, z: 17 * S };
      }
      b.role = 'sentry';
      const L = buildingLadder(side, S);
      return { x: L.x, z: 26 * S };
    }
    b.role = 'guard';
    // Verified open floor cells inside each building (clear of interior walls x=23/29, z=19/21 and corner batteries).
    const spots = [
      { x: side * 26, z: 17 * S },
      { x: side * 22, z: 18 * S },
      { x: side * 30, z: 18 * S },
    ];
    return spots[(b.slot || 0) % spots.length];
  }
  if (leftAlive || rightAlive) {
    // One box's batteries are destroyed: all 6 bots converge to defend the remaining box.
    const side = leftAlive ? -1 : 1;
    b.side = side;
    if (b.baseRole === 'sentry' && b.homeSide === side && !foeInBuilding(side, S, b.team)) {
      b.role = 'sentry';
      const L = buildingLadder(side, S);
      return { x: L.x, z: 26 * S };
    }
    b.role = 'guard';
    const spots = [
      { x: side * 26, z: 17 * S },
      { x: side * 22, z: 18 * S },
      { x: side * 30, z: 18 * S },
      { x: side * 22, z: 20 * S },
      { x: side * 30, z: 20 * S },
      { x: side * 26, z: 12 * S },
    ];
    return spots[(b.teamSlot ?? b.index) % spots.length];
  }
  // All 8 box batteries are destroyed: all 6 bots defend the unlocked central tower.
  b.role = 'guard';
  const towerSpots = [
    { x: 0, z: 27 * S },
    { x: -4, z: 22 * S },
    { x: 4, z: 22 * S },
    { x: -4, z: 18 * S },
    { x: 4, z: 18 * S },
    { x: 0, z: 17 * S },
  ];
  return towerSpots[(b.teamSlot ?? b.index) % towerSpots.length];
}
function pickFoe(b, dt) {
  if(b.confusionTime>0){
    b.confusedPickT=(b.confusedPickT||0)-dt;
    const valid=(f)=>f===ME?hp>0&&deadT<=0:isRemoteFoe(f)?!!(remoteFromFoe(f).alive):!!(f&&f.alive&&f!==b);
    if(b.confusedPickT<=0||!valid(b.foe)){
      const nearby=bots.filter(o=>o!==b&&o.alive&&o.g.position.distanceTo(b.g.position)<24);
      const humans=[];
      if(hp>0&&deadT<=0&&camera.position.distanceTo(b.g.position)<24)humans.push(ME);
      if(mp) for (const r of remotes.values()) if (r.alive && r.eye.distanceTo(b.g.position) < 24) humans.push(r.foeToken);
      const all=[...nearby,...humans];
      b.foe=all.length?all[Math.floor(Math.random()*all.length)]:null;
      b.confusedPickT=1.5+Math.random()*.8;b.aimTime=0;
    }
    b.aggro=Math.max(b.aggro||0,2.5);
    return foePos(b.foe);
  }
  const botBotSight = gameMode === 'showdown' ? SD_BOT_SIGHT_RADIUS : BOT_BOT_SIGHT_RADIUS;
  const maxHumanSight = gameMode === 'showdown' ? SD_BOT_SIGHT_RADIUS : 144;
  const valid = (f) =>
    f === ME
      ? myTeam() !== b.team && !(deadT > 0) && hp > 0 && !transit.active && bastionInvisTime <= 0 && !isPlayerDisguisedFromBots()
      : isRemoteFoe(f)
        ? remoteFromFoe(f).team !== b.team && remoteFromFoe(f).alive && !remoteFromFoe(f).invulnerable
        : !!(f && f.alive && f.team !== b.team && f.g.position.distanceTo(b.g.position) <= botBotSight);
  b.foeT = (b.foeT || 0) - dt;
  if (b.foeT <= 0 || !valid(b.foe)) {
    b.foeT = 0.3 + Math.random() * 0.2;
    const from = b.g.position,
      humans = [],
      botCands = [];
    if (valid(ME)) humans.push({ f: ME, q: skyeAgent?.tranceEye?.() || camera.position, d: camera.position.distanceTo(from) });
    if (mp) {
      for (const r of remotes.values()) {
        if (valid(r.foeToken)) humans.push({ f: r.foeToken, q: r.eye, d: r.eye.distanceTo(from) });
      }
    }
    for (const o of bots) {
      if (o !== b && o.alive && o.team !== b.team) {
        const d = o.g.position.distanceTo(from);
        if (d <= botBotSight) botCands.push({ f: o, q: botEye(o), d });
      }
    }
    humans.sort((a, c) => a.d - c.d);
    botCands.sort((a, c) => a.d - c.d);
    let pick = null;
    // Destraball: defending bots ALWAYS prioritize shooting the visible enemy carrying the ball first!
    if (gameMode === 'destraball') {
      const dSt = destraballMode.getState();
      if (dSt.carrierUid && dSt.carrierTeam !== b.team) {
        let carrierCand = null;
        if (dSt.carrierUid === localUid()) {
          carrierCand = humans.find((c) => c.f === ME) || null;
        } else {
          carrierCand =
            humans.find((c) => isRemoteFoe(c.f) && remoteFromFoe(c.f)?.id === dSt.carrierUid) ||
            botCands.find((c) => `bot_${c.f.index}` === dSt.carrierUid) ||
            null;
        }
        if (carrierCand && carrierCand.d < maxHumanSight && botSeesPoint(from, carrierCand.q)) {
          pick = carrierCand.f;
        }
      }
    }
    // Visible human players take priority over regular bots.
    if (!pick) {
      for (const c of humans)
        if (c.d <= maxHumanSight && botSeesPoint(from, c.q)) {
          pick = c.f;
          break;
        }
    }
    if (!pick && b.aggro > 0 && valid(b.foe)) pick = b.foe;
    if (!pick) {
      for (const c of botCands.slice(0, 4))
        if (botSeesPoint(from, c.q)) {
          pick = c.f;
          break;
        }
    }
    if (!pick) pick = (humans[0] || botCands[0] || {}).f || null;
    if (pick !== b.foe) {
      b.aggro = 0;
      b.holdWait = false;
      b.soundHunt = false;
      b.flankGoal = null;
      b.sneakCrouch = false;
      b.lastSeen = null;
      b.seenV = null;
      b.aimTime = 0;
    }
    b.foe = pick;
  }
  return foePos(b.foe);
}
// Compute a wide flanking waypoint along the farther wall perpendicular to (from -> target) so bots do NOT run predictably down the shortest line!
function computeFarWallFlankGoal(fromPos, targetPos, botIdx = 0) {
  const dx = targetPos.x - fromPos.x;
  const dz = targetPos.z - fromPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 7.0) return null;
  const px = -dz / dist;
  const pz = dx / dist;
  const midX = (fromPos.x + targetPos.x) * 0.5;
  const midZ = (fromPos.z + targetPos.z) * 0.5;
  const [mx, mz] = botArenaBounds(midX);
  let bestPt = null;
  let bestScore = -1e9;
  for (const side of [-1, 1]) {
    for (const off of [10.5, 7.5, 5.2]) {
      const fx = THREE.MathUtils.clamp(midX + px * side * off, -(mx - 1.2), mx - 1.2);
      const fz = THREE.MathUtils.clamp(midZ + pz * side * off, -(mz - 1.2), mz - 1.2);
      if (isBlockedBotPos(fx, fz, 0)) continue;
      // Prefer the side closer to the outer / farther wall so the bot arcs widely around cover to peek!
      const wallProximity = Math.max(Math.abs(fx) / Math.max(1, mx), Math.abs(fz) / Math.max(1, mz));
      const bias = ((botIdx % 2 === 0 ? 1 : -1) === side) ? 0.15 : 0;
      const sc = off * 0.65 + wallProximity * 5.0 + bias;
      if (sc > bestScore) {
        bestScore = sc;
        bestPt = { x: fx, z: fz };
      }
      break;
    }
  }
  return bestPt;
}
function alertBots(pos, radius, team, foe, kind = 'shot') {
  if (isGuest() || (foe !== ME && !isRemoteFoe(foe))) return;
  const nowMs = performance.now();
  for (const b of bots) {
    if (!b.alive || b.blindTime>0 || b.team === team || b.g.position.distanceTo(pos) > radius*1.3225*(b.hearingGain??1)) continue;
    b.repath = 0;
    b.aimTime = 0;
    const wasAggro = (b.aggro || 0) > 0;
    b.aggro = Math.max(b.aggro || 0, 1);
    b.investigateT = 0;
    b.chaseElapsed = 0;
    b.heardSoundPos = { x: pos.x, z: pos.z };
    b.heardSoundAt = nowMs;
    b.heardSoundKind = kind;
    b.lastSeen = { x: pos.x, z: pos.z };
    b.seenV = { x: 0, z: 0 };
    // If the bot wasn't actively holding a visual peek angle, immediately start flanking toward the sound!
    if (!wasAggro || !b.holdWait) {
      b.lostT = Math.max(b.lostT || 0, 2.55);
      b.flankGoal = computeFarWallFlankGoal(b.g.position, pos, b.index);
    }
    // No instant 180-degree snap! Bot must physically slew its aim toward the sound at limited speed.
    if (mp) {
      b.foe = foe;
      b.foeT = 0.8;
    }
  }
}
function buildingLadder(sx, sz) {
  return LADDERS.find((L) => L.building && L.x * sx > 0 && L.sz === sz);
}
function towerLadder(sz) {
  return LADDERS.find((L) => !L.building && L.sz === sz);
}
function botClimb(b, dt, engaged) {
  const p = b.g.position,
    c = b.climb,
    L = c.ladder,
    sz = L.sz,
    lz = sz * (L.face + 0.45),
    inZ = sz * (L.face - L.inset);
  const moveTo = (x, z) => {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz),
      s = b.speed * dt;
    if (d > 0.05) turnBot(b, Math.atan2(dx, dz), dt);
    if (d <= s) {
      p.x = x;
      p.z = z;
      return true;
    }
    p.x += (dx / d) * s;
    p.z += (dz / d) * s;
    return false;
  };
  const finish = () => {
    b.climb = null;
    b.goalTarget = null;
    b.repath = 0;
    b.path = [];
    if (c.mode === 'post' && !c.chaseDrop) b.role = 'guard';
  };
  const boxHasBatteries = ownAliveGens(b.team || 'red').some((g) => !g.tower && Math.sign(g.g.position.x) === b.side);
  if (c.mode === 'post' && (foeInBuilding(b.side, sz, b.team) || !boxHasBatteries)) {
    c.chaseDrop = false;
    if (c.stage === 'up') c.stage = 'down';
    else if (c.stage === 'in' || c.stage === 'post' || c.stage === 'watch') c.stage = 'leave';
  }
  if (c.stage === 'up') {
    if (moveTo(L.x, lz)) {
      turnBot(b, sz < 0 ? 0 : Math.PI, dt);
      p.y = Math.min(L.top, p.y + 2.2 * dt);
      if (p.y >= L.top) c.stage = 'in';
    }
  } else if (c.stage === 'in') {
    p.y = L.top;
    if (moveTo(L.x, inZ)) c.stage = c.mode === 'post' ? 'post' : 'room';
  } else if (c.stage === 'post') {
    if (moveTo(c.post.x, c.post.z)) c.stage = 'watch';
  } else if (c.stage === 'watch') {
    if (!engaged) turnBot(b, Math.atan2(b.side * 16 - p.x, -p.z) + Math.sin(b.phase * 0.3) * 0.35, dt);
    p.x += THREE.MathUtils.clamp(c.post.x - p.x, -1.6 * dt, 1.6 * dt);
  } else if (c.stage === 'room') {
    if (c.target.health <= 0) c.stage = 'out';
  } else if (c.stage === 'out') {
    if (moveTo(L.x, lz)) c.stage = 'down';
  } else if (c.stage === 'leave') {
    if (moveTo(L.x, sz * (L.face - 0.5))) {
      c.stage = 'drop';
      c.vy = 2.5;
    }
  } else if (c.stage === 'drop') {
    const out = sz * (L.face + 1.1);
    p.z += THREE.MathUtils.clamp(out - p.z, -3.5 * dt, 3.5 * dt);
    p.x = L.x;
    c.vy -= 16 * dt;
    p.y = Math.max(0, p.y + c.vy * dt);
    if (p.y <= 0) {
      if (Math.abs(p.z) < L.face + 0.6) p.z = out;
      finish();
    }
  } else {
    p.y = Math.max(0, p.y - 2.6 * dt);
    if (p.y <= 0) finish();
  }
}
// Side-step left/right while fighting; flips direction on a timer or when blocked.
const sightFrom = new THREE.Vector3();
function botSeesPoint(q, t) {
  sightFrom.set(q.x, q.y + 1.5, q.z);
  return !visibility.blocked(sightFrom, t) && !smokeObscure(sightFrom,t);
}
function botStrafe(b, dt) {
  const p = b.g.position;
  const pol = b.heroBot ? behaviorLearner.getPolicy() : null;
  b.strafeT = (b.strafeT || 0) - dt;
  if (b.strafeT <= 0) {
    b.strafeDir = b.strafeDir ? -b.strafeDir : Math.random() < 0.5 ? -1 : 1;
    b.strafeT = pol
      ? pol.strafeMinT + Math.random() * Math.max(0.08, pol.strafeMaxT - pol.strafeMinT)
      : 0.45 + Math.random() * 0.55;
  }
  // Learned player combat habits: jump-peeking & crouch-dueling for Hero Bots!
  if (pol) {
    if ((b.jumpY || 0) <= 0.01 && Math.random() < pol.jumpCombatProbPerSec * dt) {
      b.jumpVy = 6.2;
    }
    if (Math.random() < dt * 2.2) {
      b.crouchTarget = Math.random() < pol.crouchCombatProb ? 1 : 0;
    }
  }
  const a = b.g.rotation.y,
    s = (b.strafeDir || 1) * 3.2 * Math.min(dt, 0.1),
    nx = p.x + Math.cos(a) * s,
    nz = p.z - Math.sin(a) * s,
    R = 0.45;
  const maxX = gameMode === 'gemgrab' ? GEM_HALF_W - 0.8 : gameMode === 'bounty' ? BOUNTY_HALF_W - 0.8 : gameMode === 'hotzone' ? HZ_HALF_W - 0.8 : gameMode === 'volley' ? VOLLEY_HALF_W - 0.8 : gameMode === 'giftsteal' ? GIFT_HALF_W - 0.8 : gameMode === 'showdown' ? SD_HALF - 0.8 : gameMode === 'destraball' ? BALL_HALF_W - 0.8 : 35.0;
  const maxZ = gameMode === 'gemgrab' ? GEM_HALF_L - 0.8 : gameMode === 'bounty' ? BOUNTY_HALF_L - 0.8 : gameMode === 'hotzone' ? HZ_HALF_L - 0.8 : gameMode === 'volley' ? VOLLEY_HALF_L - 0.8 : gameMode === 'giftsteal' ? GIFT_HALF_L - 0.8 : gameMode === 'showdown' ? SD_HALF - 0.8 : gameMode === 'destraball' ? (Math.abs(nx) < GOAL_HALF_W - 0.5 ? GOAL_BACK_Z - 0.8 : BALL_HALF_L - 0.8) : 35.0;
  const blocked =
    Math.abs(nx) > maxX ||
    Math.abs(nz) > maxZ ||
    inRiver(nx, nz) ||
    colliders.some(
      (c) =>
        (c.y0 || 0) < 1.8 &&
        (c.y1 === undefined || c.y1 > 0.1) &&
        Math.abs(nx - c.x) < c.hw + R &&
        Math.abs(nz - c.z) < c.hd + R,
    ) ||
    riverBlocks.some((c) => Math.abs(nx - c.x) < c.hw + R && Math.abs(nz - c.z) < c.hd + R);
  if (blocked) {
    b.strafeDir = -(b.strafeDir || 1);
    b.strafeT = 0.4 + Math.random() * 0.5;
    return;
  }
  p.x = nx;
  p.z = nz;
}
// Procedural walk / run / side-step: hip-pivot leg swing, bob and a forward lean when sprinting.
const speedForStep = (vx, vz) => Math.hypot(vx, vz);
function animateBot(b, dt) {
  b.pistols?.forEach(p=>p.rotation.x*=Math.exp(-dt*14));
  const p = b.g.position,
    last = b.lastPos || (b.lastPos = p.clone()),
    inv = 1 / Math.max(dt, 1e-4),
    vx = (p.x - last.x) * inv,
    vz = (p.z - last.z) * inv;
  const distance = Math.hypot(p.x - last.x, p.z - last.z), dy = Math.abs(p.y - last.y);
  const botCrouchedNow = (b.crouchAnim || 0) > 0.35 || (b.crouchTarget || 0) > 0.5 || !!b.sneakCrouch;
  if (b.alive && !botCrouchedNow && !b.springFlight && (b.jumpY || 0) <= 0.08 && distance > 0.001 && distance < 1.5 && dy < 0.12 && started && !ended && !paused) {
    b.footDistance = (b.footDistance || 0) + distance;
    const stride = speedForStep(vx, vz) > 3 ? 1.65 : 1.35;
    if (b.footDistance >= stride) {
      b.footDistance %= stride;
      if (p.distanceToSquared(camera.position) < 52 * 52) {
        const isEnemyBot = (b.team || 'red') !== myTeam();
        footstep(surfaceAt(p.x, p.z, p.y), p, (speedForStep(vx, vz) > 3 ? 1.35 : 1.05) * (isEnemyBot ? 1.4 : 0.9), true);
      }
    }
  } else b.footDistance = 0;
  last.copy(p);
  const a = b.g.rotation.y,
    speed = Math.min(6, Math.hypot(vx, vz)),
    moving = speed > 0.2 ? 1 : 0,
    running = speed > 3;
  const fa = speed > 0.01 ? (vx * Math.sin(a) + vz * Math.cos(a)) / speed : 0,
    sa = speed > 0.01 ? (vx * Math.cos(a) - vz * Math.sin(a)) / speed : 0;
  b.stride = (b.stride || 0) + dt * (moving ? 2.6 + speed * 1.7 : 0);
  const sw = Math.sin(b.stride),
    amp = 0.32 + 0.58 * Math.min(1, speed / 4.8);
  if (b.legs)
    b.legs.forEach((leg, i) => {
      const k = i ? 1 : -1;
      leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, k * sw * amp * fa * moving, 20, dt);
      leg.rotation.y = THREE.MathUtils.damp(leg.rotation.y, k * sw * 0.38 * sa * moving, 20, dt);
    });
  if (b.g.rotation.order !== 'YXZ') b.g.rotation.order = 'YXZ';
  b.g.rotation.x = THREE.MathUtils.damp(b.g.rotation.x, running ? 0.14 * Math.max(0, fa) : 0, 8, dt);
  // Hot Zone Spring Jump Pad parabolic flight for bots (soars cleanly over walls & water!)
  if (b.springFlight) {
    const sf = b.springFlight;
    sf.elapsed += dt;
    const u = Math.min(1, sf.elapsed / sf.duration);
    b.g.position.x = sf.sx + (sf.tx - sf.sx) * u;
    b.g.position.z = sf.sz + (sf.tz - sf.sz) * u;
    b.jumpY = 4 * sf.peakH * u * (1 - u);
    b.jumpVy = 0;
    if (u >= 1) {
      b.jumpY = 0;
      b.springFlight = null;
      b.repath = 0;
    }
  } else if ((b.jumpY || 0) > 0 || (b.jumpVy || 0) > 0) {
    b.jumpVy = (b.jumpVy || 0) - 16 * dt;
    b.jumpY = (b.jumpY || 0) + b.jumpVy * dt;
    if (b.jumpY <= 0) { b.jumpY = 0; b.jumpVy = 0; }
  }
  if ((gameMode === 'hotzone' || gameMode === 'showdown') && !b.springFlight && (b.jumpY || 0) < 0.85) {
    const dryBot = gameMode === 'showdown'
      ? showdownMode.pushOutOfWater(b.g.position.x, b.g.position.z, 0.45)
      : hotzoneMode.pushOutOfWater(b.g.position.x, b.g.position.z, 0.45);
    if (dryBot) {
      b.g.position.x = dryBot.x;
      b.g.position.z = dryBot.z;
      b.blastVx = 0;
      b.blastVz = 0;
      b.repath = 0;
    }
  }
  if ((b.blastVx || 0) !== 0 || (b.blastVz || 0) !== 0) {
    const bdx = (b.blastVx || 0) * dt;
    const bdz = (b.blastVz || 0) * dt;
    const moved = moveBotWithCollision(b, bdx, bdz);
    if (moved < Math.hypot(bdx, bdz) * 0.25) {
      b.blastVx = 0;
      b.blastVz = 0;
    }
    const bDrag = (b.jumpY || 0) > 0.05 ? Math.exp(-1.15 * dt) : Math.exp(-9 * dt);
    b.blastVx = (b.blastVx || 0) * bDrag;
    b.blastVz = (b.blastVz || 0) * bDrag;
    if (Math.hypot(b.blastVx, b.blastVz) < 0.08) { b.blastVx = 0; b.blastVz = 0; }
  }
  depenetrateBot(b);
  if (b.heroBot) {
    b.crouchAnim = THREE.MathUtils.damp(b.crouchAnim || 0, (b.fight || b.sneakCrouch) ? (b.crouchTarget || 0) : 0, 12, dt);
  }
  if (b.visual) {
    const bob = moving ? Math.abs(Math.cos(b.stride)) * (running ? 0.1 : 0.045) : 0;
    const baseOffset = (b.jumpY || 0) - (b.crouchAnim || 0) * 0.34;
    b.visual.position.y = moving || baseOffset !== 0
      ? baseOffset + bob
      : THREE.MathUtils.damp(b.visual.position.y, 0, 10, dt);
  } else if (!b.climb) {
    b.g.position.y = b.jumpY || 0;
  }
}
const BOT_AIM_DELAY = 0.16;
const BOT_HIT_RADIUS = 0.42;
const BOT_MAG_CAP = 24;
const BOT_RELOAD_TIME = 1.8;
function botHumanVisible(b){
 const from=b.g.position.clone().add(new THREE.Vector3(0,1.3,0)),humans=[];
 if(b.team!==myTeam()&&hp>0&&deadT<=0&&!transit.active&&bastionInvisTime<=0&&!isPlayerDisguisedFromBots())humans.push(skyeAgent?.tranceEye?.()||camera.position);
 if(mp) for (const r of remotes.values()) if (r.alive && !r.invulnerable && r.team !== b.team) humans.push(r.eye);
 return humans.some(point=>{if(smokeObscure(from,point))return false;const d=point.clone().sub(from);return d.length()<144*BOT_SIGHT_SCALE&&!visibility.blocked(from,point);});
}
let noBarrierQuery = null;
function sightNoBarrier() {
  return (noBarrierQuery ??= makeVisibilityQuery(solids.filter((m) => !m.userData.oneWayBarrier)));
}
function botAttackSkeleton(b, dt) {
  const from = b.g.position.clone().add(new THREE.Vector3(0, 1.48, 0));
  const list = necroAgent.enemyMinions(b.team || 'red');
  if (!list.length) return false;
  let best = null, bestD = 68;
  for (const sk of list) {
    // Against shield skeletons, aim straight at their exposed HEAD (y = 1.56, above riot shield top 1.38)!
    const aimPt = sk.kind === 'shield' ? sk.head : sk.body;
    const d = aimPt.distanceTo(from);
    if (d < bestD && !visibility.blocked(from, aimPt) && !smokeObscure(from, aimPt)) {
      bestD = d;
      best = { sk, aimPt };
    }
  }
  if (!best) return false;
  const { sk, aimPt } = best;
  const delta = aimPt.clone().sub(from);
  const error = turnBot(b, Math.atan2(delta.x, delta.z), dt * (b.heroBot ? 3.4 : 2.6));
  b.aimTime = error < 0.16 ? (b.aimTime || 0) + dt : 0;
  if (b.reloading > 0) {
    b.reloading = Math.max(0, b.reloading - dt);
    if (b.reloading <= 0) {
      b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || BOT_MAG_CAP);
    }
    return true;
  }
  if (b.aimTime < 0.16 || b.cooldown > 0) return true;
  if (b.mag === undefined) b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : BOT_MAG_CAP;
  const isShieldHeadshot = sk.kind === 'shield';
  let dmg = 16, rate = 0.14, col = 0xff586a, sfx = 'rifle';
  if (b.heroBot === 'barley') { dmg = isShieldHeadshot ? 115 : 85; rate = 0.34; col = 0xffb838; sfx = 'pistol'; }
  else if (b.heroBot === '6luX4') { dmg = isShieldHeadshot ? 30 : 18; rate = LUX_BOT_FIRE_INTERVAL; col = 0xff91cb; sfx = 'silenced'; }
  else if (b.heroBot === 'nova') { dmg = isShieldHeadshot ? 20 : 12; rate = NOVA_BOT_FIRE_INTERVAL; col = 0xc084fc; sfx = 'rifle'; }
  else { dmg = isShieldHeadshot ? 26 : 16; rate = b.gemWeapon?.rate || 0.14; col = b.gemWeapon?.color || 0xff586a; sfx = b.gemWeapon?.sound || 'rifle'; }
  b.cooldown = rate;
  b.mag--;
  if (b.mag <= 0) b.reloading = b.heroBot === 'barley' ? 2.0 : b.heroBot === '6luX4' ? LUX_BOT_RELOAD : b.heroBot === 'nova' ? NOVA_BOT_RELOAD : BOT_RELOAD_TIME;
  // Scale headshot accuracy slightly by bot difficulty (Hard = 94%, Medium = 82%, Easy = 65%)
  const effDiff = activeBotDifficulty();
  const hitProb = effDiff === 'hard' ? 0.94 : effDiff === 'easy' ? 0.65 : 0.82;
  let hit = Math.random() < hitProb;
  let end = aimPt.clone();
  if (!hit) {
    end.x += (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.4);
    end.y += (Math.random() - 0.5) * 0.25;
  } else {
    // Only non-headshot rays can be blocked by riot shield; Bastion's 3.4 m energy barrier blocks everything!
    const barPt = heroEAbilities.blockedByBarrier(from, end, b.team);
    if (barPt) {
      end = barPt;
      hit = false;
    } else if (!isShieldHeadshot) {
      const shPt = necroAgent.blockedByShield(from, end, b.team);
      if (shPt) { end = shPt; hit = false; }
    }
  }
  const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
  const mat = new THREE.LineBasicMaterial({ color: col });
  const tr = new THREE.Line(geo, mat);
  scene.add(tr);
  setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 85);
  sound(sfx, from, 0.7);
  if (hit) {
    necroAgent.damageMinion(sk.minion, dmg);
    fx.sparks(end, null, 'bot', 8, 3.5);
  }
  return true;
}

function botShootKuferAnchor(b, dt) {
  const trap = kuferAgent.activeTrapForBot(b);
  if (!trap) {
    b.trapAimTime = 0;
    return false;
  }
  const from = b.g.position.clone().add(new THREE.Vector3(0, 1.38, 0));
  if (visibility.blocked(from, trap.anchorPos)) {
    b.trapAimTime = 0;
    return false;
  }
  const delta = trap.anchorPos.clone().sub(from);
  const error = slewBotAim(b, delta, dt, botTurnRate() * 1.35);
  if (error < 0.24) b.trapAimTime = Math.min(2.0, (b.trapAimTime || 0) + dt);
  else b.trapAimTime = Math.max(0, (b.trapAimTime || 0) - dt * 0.6);
  if (b.reloading > 0) {
    b.reloading = Math.max(0, b.reloading - dt);
    if (b.reloading <= 0) {
      b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || BOT_MAG_CAP);
    }
    return true;
  }
  if ((b.trapAimTime || 0) < BOT_FIRE_REACT_DELAY || b.cooldown > 0) return true;
  if (b.mag === undefined) b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : BOT_MAG_CAP;
  let dmg = 18, rate = 0.14, col = 0x38e8ff, sfx = 'rifle';
  if (b.heroBot === 'barley') { dmg = 55; rate = 0.30; col = 0xffb838; sfx = 'pistol'; }
  else if (b.heroBot === '6luX4') { dmg = 20; rate = LUX_BOT_FIRE_INTERVAL; col = 0xff91cb; sfx = 'silenced'; }
  else if (b.heroBot === 'nova') { dmg = 14; rate = NOVA_BOT_FIRE_INTERVAL; col = 0xc084fc; sfx = 'rifle'; }
  b.cooldown = rate;
  b.mag--;
  if (b.mag <= 0) b.reloading = b.heroBot === 'barley' ? 2.0 : b.heroBot === '6luX4' ? LUX_BOT_RELOAD : b.heroBot === 'nova' ? NOVA_BOT_RELOAD : BOT_RELOAD_TIME;
  const effDiff = activeBotDifficulty();
  const hitProb = effDiff === 'hard' ? 0.92 : effDiff === 'easy' ? 0.60 : 0.78;
  const hit = Math.random() < hitProb;
  const end = trap.anchorPos.clone();
  if (!hit) {
    end.x += (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.35);
    end.z += (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.35);
  }
  const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
  const mat = new THREE.LineBasicMaterial({ color: col });
  const tr = new THREE.Line(geo, mat);
  scene.add(tr);
  setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 80);
  if (mp) mpShots.push([r2(from.x), r2(from.y), r2(from.z), r2(end.x), r2(end.y), r2(end.z), b.team === 'blue' ? 1 : 0]);
  sound(sfx, from, 0.72);
  if (hit) kuferAgent.damageAnchor({ trip: trap.trip, side: trap.side }, dmg);
  return true;
}

// Bots dynamically engage & kill Skye's 120 HP Wolf when they see it (independent of Skye's HP!),
// while still prioritizing Skye's standing trance body if Skye herself is visible and closer!
function botShootSkyeWolf(b, dt) {
  const bTeam = b.team || 'red';
  const wt = skyeAgent.wolfTargetForBot(bTeam);
  if (!wt) {
    b.wolfAimTime = 0;
    return false;
  }
  const from = b.g.position.clone().add(new THREE.Vector3(0, 1.38, 0));
  const wDist = wt.pos.distanceTo(from);
  if (wDist > 42 || visibility.blocked(from, wt.pos) || smokeObscure(from, wt.pos)) {
    b.wolfAimTime = 0;
    return false;
  }
  // If enemy Skye's standing trance body is ALSO clearly visible and closer than the wolf, kill Skye first!
  const foeHumans = [];
  if (bTeam !== myTeam() && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0) {
    foeHumans.push(skyeAgent?.tranceEye?.() || camera.position);
  }
  if (mp) {
    for (const r of remotes.values()) if (r.alive && !r.invulnerable && r.team !== bTeam) foeHumans.push(r.eye);
  }
  const foeHumanPt = foeHumans.sort((a, c) => a.distanceTo(from) - c.distanceTo(from))[0] || null;
  if (foeHumanPt && foeHumanPt.distanceTo(from) + 1.5 < wDist && !visibility.blocked(from, foeHumanPt) && !smokeObscure(from, foeHumanPt)) {
    b.wolfAimTime = 0;
    return false;
  }
  const delta = wt.pos.clone().sub(from);
  const error = slewBotAim(b, delta, dt, botTurnRate() * 1.15);
  if (error < 0.24) b.wolfAimTime = Math.min(2.0, (b.wolfAimTime || 0) + dt);
  else b.wolfAimTime = Math.max(0, (b.wolfAimTime || 0) - dt * 0.6);
  if (b.reloading > 0) {
    b.reloading = Math.max(0, b.reloading - dt);
    if (b.reloading <= 0) {
      b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || BOT_MAG_CAP);
    }
    return true;
  }
  if ((b.wolfAimTime || 0) < BOT_FIRE_REACT_DELAY || b.cooldown > 0) return true;
  if (b.mag === undefined) b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : BOT_MAG_CAP;
  let dmg = 16, rate = 0.14, col = 0xff586a, sfx = 'rifle';
  if (b.heroBot === 'barley') { dmg = 60; rate = 0.30; col = 0xffb838; sfx = 'pistol'; }
  else if (b.heroBot === '6luX4') { dmg = 18; rate = LUX_BOT_FIRE_INTERVAL; col = 0xff91cb; sfx = 'silenced'; }
  else if (b.heroBot === 'nova') { dmg = 12; rate = NOVA_BOT_FIRE_INTERVAL; col = 0xc084fc; sfx = 'rifle'; }
  b.cooldown = rate;
  b.mag--;
  if (b.mag <= 0) b.reloading = b.heroBot === 'barley' ? 2.0 : b.heroBot === '6luX4' ? LUX_BOT_RELOAD : b.heroBot === 'nova' ? NOVA_BOT_RELOAD : BOT_RELOAD_TIME;
  const effDiff = activeBotDifficulty();
  const hitProb = effDiff === 'hard' ? 0.88 : effDiff === 'easy' ? 0.56 : 0.74;
  const hit = Math.random() < hitProb;
  const end = wt.pos.clone();
  if (!hit) {
    end.x += (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.4);
    end.z += (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.4);
  }
  const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
  const mat = new THREE.LineBasicMaterial({ color: col });
  const tr = new THREE.Line(geo, mat);
  scene.add(tr);
  setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 80);
  if (mp) mpShots.push([r2(from.x), r2(from.y), r2(from.z), r2(end.x), r2(end.y), r2(end.z), bTeam === 'blue' ? 1 : 0]);
  sound(sfx, from, 0.72);
  if (hit) {
    if (wt.kind === 'local') skyeAgent.damageLocalWolf(dmg);
    else skyeAgent.damageRemoteWolf(dmg);
  }
  return true;
}

// Bots also target and shoot Panda's summoned Bear when they see it!
function botShootPandaBear(b, dt) {
  const bTeam = b.team || 'red';
  const bt = pandaAgent.bearTargetForBot(bTeam);
  if (!bt) {
    b.bearAimTime = 0;
    return false;
  }
  const from = b.g.position.clone().add(new THREE.Vector3(0, 1.38, 0));
  const bDist = bt.pos.distanceTo(from);
  if (bDist > 42 || visibility.blocked(from, bt.pos) || smokeObscure(from, bt.pos)) {
    b.bearAimTime = 0;
    return false;
  }
  // If an enemy human is clearly visible and noticeably closer, target the human first.
  const foeHumans = [];
  if (bTeam !== myTeam() && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0) {
    foeHumans.push(skyeAgent?.tranceEye?.() || camera.position);
  }
  if (mp) {
    for (const r of remotes.values()) if (r.alive && !r.invulnerable && r.team !== bTeam) foeHumans.push(r.eye);
  }
  const foeHumanPt = foeHumans.sort((a, c) => a.distanceTo(from) - c.distanceTo(from))[0] || null;
  if (foeHumanPt && foeHumanPt.distanceTo(from) + 2.5 < bDist && !visibility.blocked(from, foeHumanPt) && !smokeObscure(from, foeHumanPt)) {
    b.bearAimTime = 0;
    return false;
  }
  const delta = bt.pos.clone().sub(from);
  const error = slewBotAim(b, delta, dt, botTurnRate() * 1.15);
  if (error < 0.24) b.bearAimTime = Math.min(2.0, (b.bearAimTime || 0) + dt);
  else b.bearAimTime = Math.max(0, (b.bearAimTime || 0) - dt * 0.6);
  if (b.reloading > 0) {
    b.reloading = Math.max(0, b.reloading - dt);
    if (b.reloading <= 0) {
      b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || BOT_MAG_CAP);
    }
    return true;
  }
  if ((b.bearAimTime || 0) < BOT_FIRE_REACT_DELAY || b.cooldown > 0) return true;
  if (b.mag === undefined) b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : BOT_MAG_CAP;
  let dmg = 16, rate = 0.14, col = 0xff586a, sfx = 'rifle';
  if (b.heroBot === 'barley') { dmg = 60; rate = 0.30; col = 0xffb838; sfx = 'pistol'; }
  else if (b.heroBot === '6luX4') { dmg = 18; rate = LUX_BOT_FIRE_INTERVAL; col = 0xff91cb; sfx = 'silenced'; }
  else if (b.heroBot === 'nova') { dmg = 12; rate = NOVA_BOT_FIRE_INTERVAL; col = 0xc084fc; sfx = 'rifle'; }
  b.cooldown = rate;
  b.mag--;
  if (b.mag <= 0) b.reloading = b.heroBot === 'barley' ? 2.0 : b.heroBot === '6luX4' ? LUX_BOT_RELOAD : b.heroBot === 'nova' ? NOVA_BOT_RELOAD : BOT_RELOAD_TIME;
  const effDiff = activeBotDifficulty();
  const hitProb = effDiff === 'hard' ? 0.90 : effDiff === 'easy' ? 0.60 : 0.78;
  const hit = Math.random() < hitProb;
  const end = bt.pos.clone();
  if (!hit) {
    end.x += (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45);
    end.z += (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45);
  }
  const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
  const mat = new THREE.LineBasicMaterial({ color: col });
  const tr = new THREE.Line(geo, mat);
  scene.add(tr);
  setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 80);
  if (mp) mpShots.push([r2(from.x), r2(from.y), r2(from.z), r2(end.x), r2(end.y), r2(end.z), bTeam === 'blue' ? 1 : 0]);
  sound(sfx, from, 0.72);
  if (hit) pandaAgent.damageBear(dmg);
  return true;
}

function botAttack(b, dt) {
  // Gift Steal: a bot carrying a gift CANNOT shoot or swing melee!
  if (gameMode === 'giftsteal' && giftMode.botHasGift(b)) {
    b.fight = false;
    b.aimTime = 0;
    return false;
  }
  // Destraball: a bot carrying the ball CANNOT shoot its gun.
  // Uses the real physics trajectory & ricochet solver (0.54 m ball radius + all walls/crates/barrels/boards!):
  // 1) In own defensive final third -> ONLY kicks if a clean lane or bank-shot ricochet actually clears the ball far away from own goal!
  // 2) Otherwise -> ONLY shoots if a direct shot past walls OR clean bank-shot ricochet is simulated to score into enemy goal!
  if (gameMode === 'destraball' && destraballMode.botHasBall(b)) {
    b.fight = false;
    b.aimTime = 0;
    b._ballEvalT = (b._ballEvalT || 0) - dt;
    if (b._ballEvalT > 0) return false;
    b._ballEvalT = 0.12;

    const bTeam = b.team || 'red';
    const ownGoalSign = bTeam === 'blue' ? -1 : 1;
    const canSuper = !!b.xCharge?.ready;

    // 1. Defensive final third: find a physically verified clearance past walls (or via clean bank ricochet)
    if (ownGoalSign * b.g.position.z >= BALL_HALF_L / 3) {
      const enemyClose =
        (bTeam !== myTeam() && started && hp > 0 && deadT <= 0 && camera.position.distanceTo(b.g.position) < 11) ||
        bots.some((ob) => ob.alive && (ob.team || 'red') !== bTeam && ob.g.position.distanceTo(b.g.position) < 11);
      const useSuperClear = canSuper && enemyClose;
      const clearKick =
        destraballMode.findBestClearanceKick(b.g.position.x, b.g.position.z, bTeam, useSuperClear) ||
        (useSuperClear ? destraballMode.findBestClearanceKick(b.g.position.x, b.g.position.z, bTeam, false) : null);
      if (clearKick) {
        b.g.rotation.y = Math.atan2(clearKick.dx, clearKick.dz);
        if (clearKick.isSuper) b.xCharge.consume();
        destraballMode.kickBall(`bot_${b.index}`, clearKick.dx, clearKick.dz, clearKick.isSuper);
      }
      // If no angle clears the wall from here, keep dribbling around the wall on A* path instead of smashing into the wall!
      return false;
    }

    // 2. Attacking shot: shoot ONLY when the physics solver verifies the ball goes past walls (or cleanly banks in) to SCORE!
    const shot = destraballMode.findBestGoalShot(b.g.position.x, b.g.position.z, bTeam, canSuper);
    if (shot) {
      b.g.rotation.y = Math.atan2(shot.dx, shot.dz);
      if (shot.isSuper) b.xCharge.consume();
      destraballMode.kickBall(`bot_${b.index}`, shot.dx, shot.dz, shot.isSuper);
    }
    return false;
  }
  // Never stall fighting behind the spawn barrier — exit the base first (classic mode only)!
  if (!isBrawlMode() && (inOwnBase(b.g.position.x, b.g.position.z, b.team || 'red') || b.g.position.z * (b.sz || 1) > 34.5)) {
    b.fight = b.chase = false;
    b.aimTime = 0;
    return false;
  }
  const wh = !!b.whActive;
  const whLive = !!(b.whActive && b.whPulseLive);
  const whPingPt = wh && b.whTargetPos ? b.whTargetPos : null;
  if(b.blindTime>0){b.aimTime=0;b.fight=b.chase=false;return false;}
  // Bot Bibi: pure melee bat brawler! Respects exact same 5.0 m bush & wall visibility as players + 42 m Showdown sight + post-LOS 2.5 s hold & sound flanking!
  if (b.heroBot === 'bibi') {
    b.cooldown -= dt * (b.slowTime > 0 ? 0.5 : 1) * (b.boostTime > 0 ? 1.15 : 1);
    const foePt = pickFoe(b, dt);
    if (!foePt || !b.foe) { b.fight = false; b.chase = false; b.holdWait = false; b.soundHunt = false; b.sneakCrouch = false; b.chaseGoal = null; return false; }
    const p = b.g.position;
    const fromEye = p.clone().add(new THREE.Vector3(0, 1.35, 0));
    const dx = foePt.x - p.x, dz = foePt.z - p.z;
    const dist = Math.hypot(dx, dz);
    const maxBibiSight = gameMode === 'showdown' ? SD_BOT_SIGHT_RADIUS : 65;
    const seesFoe = dist <= maxBibiSight && !visibility.blocked(fromEye, foePt) && !smokeObscure(fromEye, foePt);
    if (!seesFoe) {
      b.fight = false;
      if (b.aggro > 0 && b.lastSeen) {
        b.lostT = (b.lostT || 0) + dt;
        const heardRecent = !!(b.heardSoundPos && (performance.now() - (b.heardSoundAt || 0)) < 6500);
        if (b.lostT <= 2.5) {
          b.holdWait = true;
          b.chase = false;
          b.soundHunt = false;
          b.sneakCrouch = false;
          b.chaseGoal = null;
        } else if (heardRecent) {
          b.holdWait = false;
          b.chase = true;
          b.soundHunt = true;
          const soundDist = Math.hypot(b.heardSoundPos.x - p.x, b.heardSoundPos.z - p.z);
          b.sneakCrouch = b.heardSoundKind === 'step' && soundDist <= 10.5;
          b.crouchTarget = b.sneakCrouch ? 1 : 0;
          if (!b.flankGoal && soundDist > 7.5) b.flankGoal = computeFarWallFlankGoal(p, b.heardSoundPos, b.index);
          if (b.flankGoal && Math.hypot(b.flankGoal.x - p.x, b.flankGoal.z - p.z) <= 3.2) b.flankGoal = null;
          b.chaseGoal = b.flankGoal || { x: b.heardSoundPos.x, z: b.heardSoundPos.z };
          if (soundDist <= 1.3) {
            b.aggro = 0; b.chase = false; b.soundHunt = false; b.sneakCrouch = false; b.crouchTarget = 0; b.chaseGoal = null; b.heardSoundPos = null;
          }
        } else {
          b.aggro = 0;
          b.holdWait = false;
          b.chase = false;
          b.soundHunt = false;
          b.sneakCrouch = false;
          b.crouchTarget = 0;
          b.lastSeen = null;
          b.chaseGoal = null;
        }
      } else {
        b.holdWait = false;
        b.chase = false;
        b.soundHunt = false;
        b.sneakCrouch = false;
        b.chaseGoal = null;
      }
      return false;
    }
    b.aggro = 1;
    b.lostT = 0;
    b.holdWait = false;
    b.soundHunt = false;
    b.sneakCrouch = false;
    b.flankGoal = null;
    b.chaseElapsed = 0;
    b.lastSeen = { x: foePt.x, z: foePt.z };
    if (dist > 4.35) {
      b.fight = false;
      b.chase = true;
      b.chaseGoal = { x: foePt.x, z: foePt.z };
      return false;
    }
    b.fight = true;
    b.chase = false;
    turnBot(b, Math.atan2(dx, dz), dt * 4.5);
    if (b.cooldown <= 0) {
      b.cooldown = 1.0;
      b.bibiBatSwing = BIBI_BAT_SWING_DUR;
      b.bibiBatDir = -(b.bibiBatDir || -1);
      const swingDir = new THREE.Vector3(dx, 0, dz).normalize();
      sound('batSwing', p, 0.72);
      // Bot Bibi: normal body hit (105 dmg) 80% of the time, headshot (180 dmg) with 20% probability!
      const isHead = Math.random() < 0.20;
      const BAT_BOT_DMG = isHead ? 180 : 105;
      const botUid = `bot_${b.index}`;
      const bTeam = b.team || 'red';
      if (b.foe === ME) {
        if (skyeAgent.isWolfActive()) skyeAgent.damageLocalWolf(BAT_BOT_DMG);
        else {
          const wasAlive = hp > 0 && deadT <= 0;
          hurtPlayer(BAT_BOT_DMG, 'bibi_bat', botUid);
          if (wasAlive && (hp <= 0 || deadT > 0)) { b.qCharge?.add(3); b.eCharge?.add(3); b.xCharge?.add(3); }
        }
        fx.sparks(foePt, null, 'bot', isHead ? 14 : 10, 4);
      } else if (isRemoteFoe(b.foe)) {
        const rf = remoteFromFoe(b.foe);
        if (rf?.id) mpSend({ t: 'dmg', to: rf.id, n: BAT_BOT_DMG, head: isHead, by: 'bibi_bat', botUid });
        fx.sparks(foePt, null, 'bot', isHead ? 14 : 10, 4);
      } else if (b.foe?.alive) {
        const killed = hurtBot(b.foe, BAT_BOT_DMG, swingDir, fromEye, false, botUid, bTeam);
        fx.sparks(foePt, null, 'bot', isHead ? 14 : 10, 4);
        if (killed) {
          b.qCharge?.add(3); b.eCharge?.add(3); b.xCharge?.add(3);
        }
      }
      damageBushesRad(p.clone().addScaledVector(swingDir, 1.9), 2.3, 105, false);
    }
    return true;
  }
  const botNovaSlow = heroUltimates.isInEnemyNovaSmoke(b.g.position, b.team || 'red') ? 0.9 : 1;
  const botNovaBuff = b.heroBot === 'nova' && heroUltimates.isInNovaSmoke(b.g.position, b.team || 'red') ? 1.1 : 1;
  b.cooldown -= dt * (b.slowTime > 0 ? .5 : 1) * (b.boostTime > 0 ? 1.15 : 1) * (b.potionFuryTime > 0 ? ALCH_POTION_FURY_MUL : 1) * botNovaSlow * botNovaBuff;
  // If trapped inside a Kufer tripwire, prioritize aiming at & destroying one of the two anchor mounts before the 3 s stun hits!
  if (botShootKuferAnchor(b, dt)) { b.fight = false; b.chase = false; return true; }
  // Shoot Skye's 120 HP Wolf or Panda's summoned Bear if visible!
  if (botShootSkyeWolf(b, dt)) { b.fight = true; b.chase = false; return true; }
  if (botShootPandaBear(b, dt)) { b.fight = true; b.chase = false; return true; }
  // Do NOT wipe b.aggro immediately on smoke/bush LOS loss — let the tactical 2.5 s hold & sound-flank system manage aggro!
  if(!wh&&!botHumanVisible(b)&&turrets.botAttack(b,dt))return true;
  if(b.turretTarget){b.turretTarget=null;b.aimTime=0;}
  const bTeam = b.team || 'red';
  let whEnemyHuman = null;
  if (wh) {
    const cands = [];
    if (bTeam !== myTeam() && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0 && !isPlayerDisguisedFromBots()) {
      cands.push({ foe: ME, pos: skyeAgent?.tranceEye?.() || camera.position });
    }
    if (mp) {
      for (const r of remotes.values()) {
        if (r.alive && !r.invulnerable && r.team !== bTeam) cands.push({ foe: r.foeToken, pos: r.eye });
      }
    }
    if (cands.length) {
      cands.sort((a, c) => a.pos.distanceTo(b.g.position) - c.pos.distanceTo(b.g.position));
      whEnemyHuman = cands[0];
    }
  }
  const T = wh && whEnemyHuman
    ? ((b.foe = whEnemyHuman.foe), whEnemyHuman.pos)
    : pickFoe(b, dt);
  // If no living foe exists (e.g. player died or Bastion stealthed), kill visible Necromancer skeletons first before resuming patrol!
  if (!b.foe || T === NOWHERE || (b.foe === ME && (deadT > 0 || hp <= 0 || transit.active || bastionInvisTime > 0 || isPlayerDisguisedFromBots())) || (isRemoteFoe(b.foe) && (!remoteFromFoe(b.foe).alive || remoteFromFoe(b.foe).invulnerable))) {
    b.aggro = 0;
    b.fight = false;
    b.chase = false;
    b.aimTime = 0;
    b.aimHistory = [];
    return botAttackSkeleton(b, dt);
  }
  const from = b.g.position.clone().add(new THREE.Vector3(0, 1.3, 0));
  // Pulsed WH: during the 0.1s live ping bots see real T through bushes/smokes; between pings (0.9s) if T is hidden
  // in bushes/smoke they only know & blind-fire at the LAST PINGED SPOT (whPingPt), NOT live movement!
  const realSeesT = !visibility.blocked(from, T) && !smokeObscure(from, T);
  const usingPingBlindFire = !!(wh && !realSeesT && !whLive && whPingPt && !visibility.blocked(from, whPingPt));
  const aimFocus = usingPingBlindFire ? whPingPt : T;
  const playerDelta = aimFocus.clone().sub(from),
    playerAngle = Math.atan2(playerDelta.x, playerDelta.z);
  const angleError = Math.abs(
    Math.atan2(Math.sin(playerAngle - b.g.rotation.y), Math.cos(playerAngle - b.g.rotation.y)),
  );
  let currentClear;
  const clear = (target) => {
    if (target === T) return currentClear ??= realSeesT || (whLive && !visibility.blocked(from, target)) || usingPingBlindFire;
    return !visibility.blocked(from, target) && (whLive || !smokeObscure(from, target));
  };
  const scan = Math.sin(b.phase * 0.7 + b.index) * 0.35;
  const scanError = Math.abs(
    Math.atan2(Math.sin(playerAngle - b.g.rotation.y - scan), Math.cos(playerAngle - b.g.rotation.y - scan)),
  );
  const isBotFoe = !!(b.foe && b.foe !== ME && !isRemoteFoe(b.foe));
  const sdSightNow = gameMode === 'showdown';
  const maxSight = wh ? 999 : sdSightNow ? SD_BOT_SIGHT_RADIUS : isBotFoe ? BOT_BOT_SIGHT_RADIUS : (b.role !== 'attacker' ? 108 : 72) * BOT_SIGHT_SCALE;
  const maxAggroDist = wh ? 999 : sdSightNow ? SD_BOT_SIGHT_RADIUS : isBotFoe ? BOT_BOT_SIGHT_RADIUS : 144 * BOT_SIGHT_SCALE;
  const distance = playerDelta.length();
  // 360-degree vision within sight radius (detects enemies even from behind).
  const seesPlayer = distance < maxSight && clear(T);
  const sentryWatch = b.role === 'sentry' && b.climb?.stage === 'watch';
  // Tactical Post-LOS Memory:
  // - While enemy is visible -> fight & track lastSeen.
  // - When enemy breaks LOS -> stay aggroed: for the first 2.5 s HOLD & STRAFE waiting for a re-peek!
  // - After 2.5 s -> if NO sounds heard, return to normal duties; if enemy sounds heard, flank via the FAR WALL
  //   (and crouch-walk silently on Ctrl if enemy footsteps are very close!).
  const los = clear(T),
    aggroed = b.aggro > 0 || wh,
    sees = aggroed ? los && distance < maxAggroDist : seesPlayer;
  if (wh && !sees && whPingPt) {
    // Pulsed WH behind walls: bots rush straight to the last pinged coordinate!
    b.aggro = 1;
    b.holdWait = false;
    b.soundHunt = false;
    b.lastSeen = { x: whPingPt.x, z: whPingPt.z };
    b.lastSeenAge = 0;
    b.chaseGoal = { x: whPingPt.x, z: whPingPt.z };
    b.seenV = { x: 0, z: 0 };
    b.chaseElapsed = 0;
  }
  if (sees) {
    if (!aggroed) {
      b.repath = 0;
      b.strafeT = 0;
    }
    b.aggro = 1;
    b.lostT = 0;
    b.holdWait = false;
    b.soundHunt = false;
    b.sneakCrouch = false;
    b.flankGoal = null;
    b.investigateT = 0;
    b.chaseElapsed = 0;
    const ls = b.lastSeen,
      cx = T.x,
      cz = T.z;
    b.seenV =
      ls && !(b.lostT > 0)
        ? {
            x: THREE.MathUtils.clamp((cx - ls.x) / Math.max(dt, 0.001), -10, 10),
            z: THREE.MathUtils.clamp((cz - ls.z) / Math.max(dt, 0.001), -10, 10),
          }
        : { x: 0, z: 0 };
    b.lastSeen = { x: cx, z: cz };
    b.lastSeenAge = 0;
  } else if (aggroed) {
    if (isBotFoe && distance > (sdSightNow ? SD_BOT_SIGHT_RADIUS : BOT_BOT_SIGHT_RADIUS)) {
      b.aggro = 0;
      b.holdWait = false;
      b.soundHunt = false;
      b.sneakCrouch = false;
      b.flankGoal = null;
      b.repath = 0;
      b.path = [];
    } else if (sentryWatch) {
      // Roof sentry stays on watch and relaxes after scanning from the roof for 4 s.
      b.investigateT = (b.investigateT || 0) + dt;
      if (b.investigateT >= 4) {
        b.aggro = 0;
        b.investigateT = 0;
      }
    } else {
      b.chaseElapsed = (b.chaseElapsed || 0) + dt;
      if (b.chaseElapsed >= 16) {
        b.aggro = 0;
        b.holdWait = false;
        b.chase = false;
        b.soundHunt = false;
        b.sneakCrouch = false;
        b.crouchTarget = 0;
        b.flankGoal = null;
        b.chaseGoal = null;
        b.investigateT = 0;
        b.chaseElapsed = 0;
        b.repath = 0;
        b.path = [];
      }
    }
  }
  // Inside the base the barrier hides the enemy: a bot that would otherwise notice you is aggroed anyway and runs out first.
  if (!isBotFoe && !sees && !los && distance < 70 * BOT_SIGHT_SCALE && inOwnBase(b.g.position.x, b.g.position.z, b.team || 'red') && !sightNoBarrier().blocked(from, T)) {
    b.aggro = 1;
    b.investigateT = 0;
    b.chaseElapsed = 0;
    b.lastSeen = { x: T.x, z: T.z };
    b.seenV = { x: 0, z: 0 };
  }
  b.lostT = sees ? 0 : (b.lostT || 0) + dt;
  const heardSoundRecent = !!(b.heardSoundPos && (performance.now() - (b.heardSoundAt || 0)) < 6500);
  if (!sentryWatch && b.aggro > 0 && !sees) {
    if (wh && whPingPt) {
      b.holdWait = false;
      b.chase = true;
      b.soundHunt = false;
      b.sneakCrouch = false;
    } else if (b.lostT <= 2.5) {
      // First 2.5 s after losing LOS: hold angle & strafe waiting for the enemy to peek!
      b.holdWait = true;
      b.chase = false;
      b.soundHunt = false;
      b.sneakCrouch = false;
    } else if (heardSoundRecent) {
      // After 2.5 s: heard enemy sounds -> flank via FAR WALL (and sneak on Ctrl if close footsteps!)
      b.holdWait = false;
      b.chase = true;
      b.soundHunt = true;
      const sp = b.heardSoundPos;
      const distSound = Math.hypot(sp.x - b.g.position.x, sp.z - b.g.position.z);
      b.sneakCrouch = b.heardSoundKind === 'step' && distSound <= 10.5;
      b.crouchTarget = b.sneakCrouch ? 1 : 0;
      if (!b.flankGoal && distSound > 7.5) {
        b.flankGoal = computeFarWallFlankGoal(b.g.position, sp, b.index);
      }
      if (b.flankGoal && Math.hypot(b.flankGoal.x - b.g.position.x, b.flankGoal.z - b.g.position.z) <= 3.2) {
        b.flankGoal = null;
        b.repath = 0;
      }
      b.chaseGoal = b.flankGoal || { x: sp.x, z: sp.z };
      b.searchYaw = Math.atan2(sp.x - b.g.position.x, sp.z - b.g.position.z);
    } else {
      // After 2.5 s with NO sounds heard -> drop aggro cleanly and resume normal mode duties!
      b.aggro = 0;
      b.holdWait = false;
      b.chase = false;
      b.soundHunt = false;
      b.sneakCrouch = false;
      b.crouchTarget = 0;
      b.flankGoal = null;
      b.chaseGoal = null;
      b.repath = 0;
      b.path = [];
    }
  } else {
    b.holdWait = false;
    b.chase = false;
    b.soundHunt = false;
    b.sneakCrouch = false;
  }
  b.fight = b.aggro > 0 && sees && !b.chase && !b.holdWait;
  if (!b.chase) b.chaseGoal = null;
  b.wasChasing = b.chase;
  if (b.holdWait) {
    if (botAttackSkeleton(b, dt)) return true;
    b.aimTime = 0;
    b.sprayCount = 0;
    return false;
  }
  if (b.chase) {
    if (botAttackSkeleton(b, dt)) return true;
    b.aimTime = 0;
    b.sprayCount = 0;
    return false;
  }
  const friendly =
    b.role === 'attacker' &&
    foeGens(b.team).sort((a, c) => a.g.position.distanceTo(from) - c.g.position.distanceTo(from))[0];
  const baseTarget =
    friendly &&
    friendly.g.position.distanceTo(from) < 10 &&
    clear(friendly.g.position.clone().setY(friendly.g.position.y + friendly.aimH));
  const target =
    b.fight && los ? T : baseTarget ? friendly.g.position.clone().setY(friendly.g.position.y + friendly.aimH) : null;
  if (!target) {
    // Player is NOT visible -> shoot Necromancer skeletons instead (headshotting shield skeletons)!
    if (botAttackSkeleton(b, dt)) return true;
    b.aimTime = 0;
    b.sprayCount = 0;
    b.aimHistory = [];
    return !!b.fight;
  }
  const nowSec = performance.now() / 1000;
  if (!b.aimHistory) b.aimHistory = [];
  const aimPointSample = target === T ? aimFocus : target;
  b.aimHistory.push({ t: nowSec, x: aimPointSample.x, y: aimPointSample.y, z: aimPointSample.z });
  while (b.aimHistory.length > 2 && nowSec - b.aimHistory[0].t > 0.85) b.aimHistory.shift();
  if (b.reloading > 0) {
    const reloadRate = b.heroBot === 'nova' && heroUltimates.isInNovaSmoke(b.g.position, b.team || 'red') ? 1.5 : 1;
    b.reloading = Math.max(0, b.reloading - dt * reloadRate);
    if (b.reloading <= 0) {
      b.mag = b.heroBot === 'barley' ? BARLEY_BOT_MAG : b.heroBot === '6luX4' ? LUX_BOT_MAG : b.heroBot === 'nova' ? NOVA_BOT_MAG : (b.gemWeapon?.mag || BOT_MAG_CAP);
    }
  }
  const delta = target.clone().sub(from);
  const aimDelta = aimPointSample.clone().sub(from);
  const error = slewBotAim(b, aimDelta, dt, botTurnRate());
  // Keep 3x post-aim reaction delay for initial acquisition, without resetting to 0 on tiny 1v1 strafes!
  if (error < 0.22) b.aimTime = Math.min(2.0, (b.aimTime || 0) + dt);
  else if (error > 0.48) b.aimTime = 0;
  else b.aimTime = Math.max(0, (b.aimTime || 0) - dt * 0.7);

  const applyHeroBotHit = (dmg, byTag, endPt, didHit) => {
    if (mp) mpShots.push([r2(from.x), r2(from.y), r2(from.z), r2(endPt.x), r2(endPt.y), r2(endPt.z), bTeam === 'blue' ? 1 : 0]);
    if (!didHit || dmg <= 0) return;
    const foe = b.foe;
    if (!foe) return;
    const botUid = `bot_${b.index}`;
    if (foe === ME) {
      if (bTeam === myTeam() && !(b.confusionTime > 0)) return;
      const wasAlive = hp > 0 && deadT <= 0;
      hurtPlayer(dmg, byTag, botUid);
      if (wasAlive && (hp <= 0 || deadT > 0)) {
        b.qCharge?.add(3);
        if (!(b.heroBot === '6luX4' && b.luxDisguiseTime > 0)) b.xCharge?.add(3);
        if (b.heroBot === '6luX4') {
          b.luxLastVictim = { hero, team: myTeam(), name: savedPlayerName || HEROES[hero]?.name || 'ИГРОК' };
        }
      }
    } else if (isRemoteFoe(foe)) {
      mpSend({ t: 'dmg', to: foe.id, n: dmg, by: byTag, botUid });
    } else if (foe && foe.alive) {
      if (hurtBot(foe, dmg, delta.clone().normalize(), from, false, botUid, bTeam)) {
        b.qCharge?.add(3);
        if (!(b.heroBot === '6luX4' && b.luxDisguiseTime > 0)) b.xCharge?.add(3);
        if (b.heroBot === '6luX4') {
          b.luxLastVictim = {
            hero: foe.heroBot || 'soldier',
            team: foe.team || (bTeam === 'blue' ? 'red' : 'blue'),
            name: foe.heroBot ? (HEROES[foe.heroBot]?.name || foe.heroBot) : `Бот #${foe.index + 1}`,
          };
        }
      }
    }
  };
  // Strict per-shot wall check for ALL bot weapons: non-penetrating guns NEVER deal damage through walls!
  // Penetrating rifles (e.g. Oplot-style roof sentries) scale damage through wall thickness via penetrationTrace!
  const checkBotShotWall = (shotDir, endPt, hitFlag, rawDmg, penPower = 0) => {
    const shotDist = from.distanceTo(endPt);
    if (shotDist <= 0.1 || !visibility.blocked(from, endPt)) {
      return { hit: hitFlag, end: endPt, dmg: rawDmg };
    }
    if (penPower > 0) {
      const tr = penetrationTrace(from, shotDir, shotDist, solids, rawDmg, penPower);
      if (tr.factor < 0.001) {
        const stopPt = from.clone().addScaledVector(shotDir, Math.max(0.15, tr.stop));
        fx.sparks(stopPt, null, 'wall', 4, 2.2);
        return { hit: false, end: stopPt, dmg: 0 };
      }
      return { hit: hitFlag, end: endPt, dmg: tr.damage };
    }
    // Non-penetrating weapon: clip bullet & tracer directly at the wall surface!
    ray.set(from, shotDir);
    ray.far = shotDist;
    const wh = ray.intersectObjects(solids, false)[0];
    ray.far = Infinity;
    const stopPt = wh ? wh.point : from.clone().addScaledVector(shotDir, Math.max(0.2, shotDist * 0.5));
    fx.sparks(stopPt, null, 'wall', 4, 2.2);
    return { hit: false, end: stopPt, dmg: 0 };
  };
  const foeHpNow = b.foe === ME ? hp : isRemoteFoe(b.foe) ? 200 : (b.foe?.health || 200);

  // ── SMART AI HERO 6luX4 COMBAT (M4-S Full-Auto Spray, Q Pink Gravity Orb, X Spy Disguise!) ──
  if (b.heroBot === '6luX4' && target === T) {
    const distNow = delta.length();
    const ab = luxShouldUseAbilities({
      dist: distNow,
      qReady: b.qCharge?.ready,
      xReady: false, // X Disguise is cast cleanly in the bot ult loop (once per ult when luxLastVictim is set)
      hasLos: true,
      wh: !!b.whActive,
    });
    if (ab.castQ) {
      b.qCharge.consume();
      const predT = aimFocus.clone();
      if (!usingPingBlindFire) {
        predT.x += (b.seenV?.x || 0) * 0.22;
        predT.z += (b.seenV?.z || 0) * 0.22;
      }
      const orbDir = predT.sub(from).normalize();
      const orbPos = from.clone().addScaledVector(orbDir, 0.7).toArray();
      const orbDirArr = orbDir.toArray();
      soloAgents.throwGravityOrb(orbPos, orbDirArr, bTeam);
      if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'luxOrb', p: orbPos, d: orbDirArr, team: bTeam });
      if (bTeam !== myTeam()) notify('6luX4 БРОСИЛА РОЗОВУЮ СТЯЖКУ!');
    }
    if (b.aimTime < BOT_FIRE_REACT_DELAY || b.cooldown > 0 || b.reloading > 0) return true;
    if (b.mag === undefined) b.mag = LUX_BOT_MAG;
    b.sprayCount = (b.sprayCount || 0) + 1;
    b.cooldown = LUX_BOT_FIRE_INTERVAL;
    b.mag--;
    if (b.mag <= 0) { b.reloading = LUX_BOT_RELOAD; b.sprayCount = 0; }
    let delayed = b.aimHistory[0];
    const desiredT = nowSec - botAimDelay();
    for (let i = b.aimHistory.length - 1; i >= 0; i--) {
      if (b.aimHistory[i].t <= desiredT) { delayed = b.aimHistory[i]; break; }
    }
    const aimDir = new THREE.Vector3(delayed.x, delayed.y, delayed.z).sub(from).normalize();
    // Controlled M4-S spray pattern (tight opening 3 shots -> subtle progressive spray bloom)
    const bloom = b.sprayCount <= 3 ? 0.006 : Math.min(0.022, 0.008 + (b.sprayCount - 3) * 0.0018);
    aimDir.x += (Math.random() - 0.5) * bloom;
    aimDir.y += (Math.random() - 0.5) * bloom * 0.7;
    aimDir.z += (Math.random() - 0.5) * bloom;
    aimDir.normalize();
    let hit = false;
    let end = from.clone().addScaledVector(aimDir, Math.max(1, distNow + 4));
    const proj = delta.dot(aimDir);
    if (proj > 0) {
      const closest = from.clone().addScaledVector(aimDir, proj);
      if (Math.hypot(target.x - closest.x, target.z - closest.z) <= BOT_HIT_RADIUS && Math.abs(target.y - closest.y) <= 0.95) {
        hit = true;
        end = closest;
      }
    }
    const shieldHitPt = necroAgent.blockedByShield(from, end, b.team) || heroEAbilities.blockedByBarrier(from, end, b.team);
    if (shieldHitPt) { end = shieldHitPt; hit = false; }
    const luxWall = checkBotShotWall(aimDir, end, hit, LUX_BOT_DAMAGE, 0);
    end = luxWall.end; hit = luxWall.hit;
    const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xff91cb, transparent: true, opacity: 0.45 });
    const tr = new THREE.Line(geo, mat);
    scene.add(tr);
    setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 65);
    sound('silenced', from, 0.65);
    if (!isGuest()) damageBushesSeg(from, end, LUX_BOT_DAMAGE, false);
    applyHeroBotHit(luxWall.dmg, '6luX4', end, hit);
    return true;
  }

  // ── SMART AI HERO NOVA COMBAT (SMG Вихрь-35 Rapid Spray with Own-Smoke Fire-Rate & Reload Buffs!) ──
  if (b.heroBot === 'nova' && target === T) {
    if (b.aimTime < BOT_FIRE_REACT_DELAY || b.cooldown > 0 || b.reloading > 0) return true;
    if (b.mag === undefined) b.mag = NOVA_BOT_MAG;
    b.sprayCount = (b.sprayCount || 0) + 1;
    b.cooldown = NOVA_BOT_FIRE_INTERVAL;
    b.mag--;
    if (b.mag <= 0) { b.reloading = NOVA_BOT_RELOAD; b.sprayCount = 0; }
    const distNow = delta.length();
    let delayed = b.aimHistory[0];
    const desiredT = nowSec - botAimDelay();
    for (let i = b.aimHistory.length - 1; i >= 0; i--) {
      if (b.aimHistory[i].t <= desiredT) { delayed = b.aimHistory[i]; break; }
    }
    const aimDir = new THREE.Vector3(delayed.x, delayed.y, delayed.z).sub(from).normalize();
    const bloom = 0.022;
    aimDir.x += (Math.random() - 0.5) * bloom;
    aimDir.y += (Math.random() - 0.5) * bloom * 0.65;
    aimDir.z += (Math.random() - 0.5) * bloom;
    aimDir.normalize();
    let hit = false;
    let end = from.clone().addScaledVector(aimDir, Math.max(1, distNow + 4));
    const proj = delta.dot(aimDir);
    if (proj > 0) {
      const closest = from.clone().addScaledVector(aimDir, proj);
      if (Math.hypot(target.x - closest.x, target.z - closest.z) <= BOT_HIT_RADIUS && Math.abs(target.y - closest.y) <= 0.95) {
        hit = true;
        end = closest;
      }
    }
    const shieldHitPt = necroAgent.blockedByShield(from, end, b.team) || heroEAbilities.blockedByBarrier(from, end, b.team);
    if (shieldHitPt) { end = shieldHitPt; hit = false; }
    const novaWall = checkBotShotWall(aimDir, end, hit, NOVA_BOT_DAMAGE, 0);
    end = novaWall.end; hit = novaWall.hit;
    const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xc084fc });
    const tr = new THREE.Line(geo, mat);
    scene.add(tr);
    setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 80);
    sound('rifle', from, 0.72);
    if (!isGuest()) damageBushesSeg(from, end, NOVA_BOT_DAMAGE, false);
    applyHeroBotHit(novaWall.dmg, 'nova', end, hit);
    return true;
  }

  // ── SMART AI HERO BARLEY COMBAT (Q Molotov, X Overcharge, Smart Revolver Charge vs Spam!) ──
  if (b.isBarleyHero && target === T) {
    const distNow = delta.length();
    // Cast Q (Molotov) immediately upon seeing opponent!
    if (b.qCharge?.ready && distNow <= 52) {
      b.qCharge.consume();
      const leadMul = usingPingBlindFire ? 0 : 0.35;
      const predX = THREE.MathUtils.clamp(aimFocus.x + (b.seenV?.x || 0) * leadMul, -GEM_HALF_W + 1.5, GEM_HALF_W - 1.5);
      const predZ = THREE.MathUtils.clamp(aimFocus.z + (b.seenV?.z || 0) * leadMul, -GEM_HALF_L + 1.5, GEM_HALF_L - 1.5);
      const molStart = [from.x, from.y + 0.15, from.z];
      const molEnd = [predX, 0, predZ];
      brawlAgents.throwMolotov(molStart, molEnd, bTeam, false, 1.0);
      if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'molotov', s: molStart, e: molEnd, team: bTeam });
      if (bTeam !== myTeam()) notify('БАРЛЕЙ БРОСИЛ МОЛОТОВ!');
    }
    // Cast X (Revolver Overcharge) immediately upon seeing opponent!
    if (b.xCharge?.ready && (b.barleyUltTime || 0) <= 0) {
      b.xCharge.consume();
      b.barleyUltTime = 6.5;
      b.barleyCharge = 0;
      sound('barleyOvercharge', from, 0.95);
      fx.flash(from, 0xff6a1a, 1.6, 0.3);
      if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'barleyUlt', p: from.toArray(), team: bTeam });
      if (bTeam !== myTeam()) notify('БАРЛЕЙ АКТИВИРОВАЛ ПЕРЕГРЕВ РЕВОЛЬВЕРА!');
    }
    if (b.aimTime < BOT_FIRE_REACT_DELAY || b.reloading > 0) return true;
    const dec = barleyShouldCharge({
      dist: distNow,
      enemyHp: foeHpNow,
      ultActive: (b.barleyUltTime || 0) > 0,
      currentCharge: b.barleyCharge || 0,
      losBreaking: error > 0.22,
    });
    if (dec.mode === 'charge') {
      b.barleyCharge = Math.min(1, (b.barleyCharge || 0) + dt / BARLEY_BOT_MAX_CHARGE);
      return true;
    }
    if (!dec.fire || b.cooldown > 0) return true;
    if (b.mag === undefined) b.mag = BARLEY_BOT_MAG;
    b.cooldown = BARLEY_BOT_FIRE_INTERVAL;
    b.mag--;
    if (b.mag <= 0) b.reloading = (b.barleyUltTime || 0) > 0 ? 1.1 : 2.2;
    const effCharge = dec.effectiveCharge;
    b.barleyCharge = 0;
    const dmg = barleyRevolverDamage(effCharge);
    // Exact same delayed-aim accuracy algorithm as regular bots!
    let delayed = b.aimHistory[0];
    const desiredT = nowSec - botAimDelay();
    for (let i = b.aimHistory.length - 1; i >= 0; i--) {
      if (b.aimHistory[i].t <= desiredT) { delayed = b.aimHistory[i]; break; }
    }
    const aimDir = new THREE.Vector3(delayed.x, delayed.y, delayed.z).sub(from).normalize();
    let hit = false;
    let end = from.clone().addScaledVector(aimDir, Math.max(1, distNow + 4));
    const proj = delta.dot(aimDir);
    if (proj > 0) {
      const closest = from.clone().addScaledVector(aimDir, proj);
      if (Math.hypot(target.x - closest.x, target.z - closest.z) <= BOT_HIT_RADIUS && Math.abs(target.y - closest.y) <= 0.95) {
        hit = true;
        end = closest;
      }
    }
    const shieldHitPt = necroAgent.blockedByShield(from, end, b.team) || heroEAbilities.blockedByBarrier(from, end, b.team);
    if (shieldHitPt) { end = shieldHitPt; hit = false; }
    const barWall = checkBotShotWall(aimDir, end, hit, dmg, 0);
    end = barWall.end; hit = barWall.hit;
    const geo = new THREE.BufferGeometry().setFromPoints([from, end]);
    const mat = new THREE.LineBasicMaterial({ color: effCharge > 0.7 ? 0xff4518 : 0xffb838 });
    const tr = new THREE.Line(geo, mat);
    scene.add(tr);
    setTimeout(() => { scene.remove(tr); geo.dispose(); mat.dispose(); }, 115);
    sound(effCharge > 0.65 ? 'sniper' : 'pistol', from, 0.9);
    if (!isGuest()) damageBushesSeg(from, end, dmg, false);
    applyHeroBotHit(barWall.dmg, 'barley', end, hit);
    return true;
  }
  if (b.aimTime < 0.33 || b.cooldown > 0 || b.reloading > 0) return true;
  if (b.mag === undefined) b.mag = BOT_MAG_CAP;
  // Roof sentries fire Oplot-style semi-auto shots; ground guards spray full-auto; Gem Grab's 4 bots each use their own distinct weapon!
  const gw = gameMode === 'gemgrab' ? b.gemWeapon : null;
  const isSentryShot = !gw && b.baseRole === 'sentry' && b.climb?.stage === 'watch';
  b.sprayCount = (b.sprayCount || 0) + 1;
  b.cooldown = gw ? gw.rate : isSentryShot ? 0.55 : 0.1;
  b.mag--;
  if (b.mag <= 0) b.reloading = BOT_RELOAD_TIME;
  b.dualSide=1-(b.dualSide||0);if(b.pistols?.[b.dualSide])b.pistols[b.dualSide].rotation.x=-.16;
  const isPlayer = target === T,
    foe = b.foe || ME,
    botDamage = gw ? gw.dmg : isSentryShot ? 27 : 6;
  // Delayed aim: bot aims perfectly at where the target was BOT_AIM_DELAY ago.
  let delayed = b.aimHistory[0];
  const desiredT = nowSec - botAimDelay();
  for (let i = b.aimHistory.length - 1; i >= 0; i--) {
    if (b.aimHistory[i].t <= desiredT) { delayed = b.aimHistory[i]; break; }
  }
  const aimPoint = new THREE.Vector3(delayed.x, delayed.y, delayed.z);
  const baseAimDir = aimPoint.clone().sub(from).normalize();
  const pellets = gw ? gw.pellets : 1;
  const pelletSpread = gw ? gw.spread : 0;
  const tracerColor = gw ? gw.color : b.team === 'blue' ? 0x5ab4ff : 0xff586a;
  let totalHitDmg = 0;
  for (let pi = 0; pi < pellets; pi++) {
    const aimDir = baseAimDir.clone();
    if (pelletSpread > 0) {
      aimDir.x += (Math.random() - 0.5) * pelletSpread;
      aimDir.y += (Math.random() - 0.5) * pelletSpread * 0.6;
      aimDir.z += (Math.random() - 0.5) * pelletSpread;
      aimDir.normalize();
    }
    let hit = !isPlayer;
    let end = from.clone().addScaledVector(aimDir, Math.max(1, delta.length() + 4));
    if (isPlayer) {
      const proj = delta.dot(aimDir);
      if (proj > 0) {
        const closest = from.clone().addScaledVector(aimDir, proj);
        const horizErr = Math.hypot(target.x - closest.x, target.z - closest.z);
        if (horizErr <= BOT_HIT_RADIUS + (pellets > 1 ? 0.16 : 0) && Math.abs(target.y - closest.y) <= 0.95) {
          hit = true;
          end = closest;
        }
      }
    } else {
      end = target.clone();
    }
    const shieldHitPt = necroAgent.blockedByShield(from, end, b.team) || heroEAbilities.blockedByBarrier(from, end, b.team);
    if (shieldHitPt) {
      end = shieldHitPt;
      hit = false;
    }
    const wallCheck = checkBotShotWall(aimDir, end, hit, botDamage, isSentryShot ? 1.15 : 0);
    end = wallCheck.end;
    hit = wallCheck.hit;
    if (!isGuest()) damageBushesSeg(from, end, botDamage, false);
    const geometry = new THREE.BufferGeometry().setFromPoints([from, end]);
    const material = new THREE.LineBasicMaterial({ color: tracerColor });
    const tracer = new THREE.Line(geometry, material);
    scene.add(tracer);
    setTimeout(() => {
      scene.remove(tracer);
      geometry.dispose();
      material.dispose();
    }, 100);
    if (mp && pi === 0)
      mpShots.push([r2(from.x), r2(from.y), r2(from.z), r2(end.x), r2(end.y), r2(end.z), b.team === 'blue' ? 1 : 0]);
    if (pi === 0) addSoundPing(from.x, from.z, b.team || 'red', 40, 1.15);
    if (hit) totalHitDmg += wallCheck.dmg;
  }
  sound(gw ? gw.sound : 'rifle', from, 0.8);
  if (!isPlayer) damageTarget(friendly, totalHitDmg);
  else if (totalHitDmg > 0) {
    const botUid = `bot_${b.index}`;
    if (foe === ME && (bTeam !== myTeam() || b.confusionTime > 0)) hurtPlayer(totalHitDmg, 'bot', botUid);
    else if (isRemoteFoe(foe)) mpSend({ t: 'dmg', to: foe.id, n: totalHitDmg, by: 'bot', botUid });
    else hurtBot(foe, totalHitDmg, delta.clone().normalize(), from, false, botUid, b.team || 'red');
  }
  return true;
}
let lastDotHitSoundAt = 0;
const isPlayerDisguisedFromBots = () => hero === '6luX4' && luxDisguiseTime > 0 && !!luxActiveDisguise;
let hitFlash = 0;
let clockShown = -1;
function updateStatusHud(){
 const shield=(hero==='bastion'&&ability.active>0?ability.shield:0)+(boost.shield>0?boost.shield:0)+(alchPotion.iron>0&&alchPotion.shield>0?alchPotion.shield:0);
 const shieldTime=hero==='bastion'&&ability.active>0?ability.active:alchPotion.iron>0&&alchPotion.shield>0?alchPotion.iron:boost.time;
 const tripT=kuferAgent?.localTripAlert?.()||0;
 const inBarleySlow=!!brawlAgents?.isInBarleySlowPuddle?.(camera.position,myTeam());
 const debuffMode=kuferStunTime>0?'kstun':tripT>0?'ktrip':ability.slow>0?'nova':inBarleySlow?'bslow':kuferSlowTime>0?'kslow':iceSkiTime>0?'iskis':tesakEBoostTime>0?'tboost':alchPotion.speed>0?'pspeed':alchPotion.fury>0?'pfury':'';
 const debuffTime=kuferStunTime>0?kuferStunTime:tripT>0?tripT:ability.slow>0?ability.slow:inBarleySlow?1:kuferSlowTime>0?kuferSlowTime:iceSkiTime>0?iceSkiTime:tesakEBoostTime>0?tesakEBoostTime:alchPotion.speed>0?alchPotion.speed:alchPotion.fury;
 const shieldOn=shield>0;
 const stamp=[hero,shieldOn?1:0,Math.ceil(shield),shieldTime.toFixed(1),debuffMode,debuffTime.toFixed(1),inBarleySlow?1:0,boost.time>0?1:0,boost.time.toFixed(1),iceSkiTime.toFixed(1),tesakEBoostTime.toFixed(1),alchPotion.speed.toFixed(1),alchPotion.fury.toFixed(1),alchPotion.iron.toFixed(1)].join(':');if(stamp===lastStatusDisplay)return;lastStatusDisplay=stamp;
 document.querySelector('#shieldInfo').style.display=shieldOn?'inline-flex':'none';
 document.querySelector('#shieldValue').textContent='+'+Math.ceil(shield);
 document.querySelector('#shieldTime').textContent=shieldTime.toFixed(1)+' с';
 const debuffEl=document.querySelector('#novaDebuff');
 debuffEl.style.display=debuffMode?'block':'none';
 if(debuffMode==='kstun')debuffEl.textContent='ОГЛУШЕНИЕ · РАСТЯЖКА КУФЕРА · '+kuferStunTime.toFixed(1)+' с';
 else if(debuffMode==='ktrip')debuffEl.textContent='РАСТЯЖКА КУФЕРА! СЛОМАЙТЕ КРЕПЛЕНИЕ · '+tripT.toFixed(1)+' с';
 else if(debuffMode==='bslow')debuffEl.textContent='ЛИПКАЯ ЛУЖА БАРЛЕЯ · СКОРОСТЬ ×0.5';
 else if(debuffMode==='kslow')debuffEl.textContent='КЛЕТКА КУФЕРА · ЗАМЕДЛЕНИЕ ×1.5 · '+kuferSlowTime.toFixed(1)+' с';
 else if(debuffMode==='nova')debuffEl.textContent='ОГЛУШЕНИЕ · СКОРОСТЬ И СТРЕЛЬБА ×0.5 · '+ability.slow.toFixed(1)+' с';
 else if(debuffMode==='iskis')debuffEl.textContent='ЛЕДЯНЫЕ ЛЫЖИ · ВПЕРЁД/НАЗАД ×2.4 · ПРЫЖОК ×3 · '+iceSkiTime.toFixed(1)+' с';
 else if(debuffMode==='tboost')debuffEl.textContent='ТЕСАК · АДРЕНАЛИН (+240 HP · СКОРОСТЬ ×1.4) · '+tesakEBoostTime.toFixed(1)+' с';
 else if(debuffMode==='pspeed')debuffEl.textContent='ЗЕЛЬЕ СКОРОСТИ · СКОРОСТЬ ×1.7 · '+alchPotion.speed.toFixed(1)+' с';
 else if(debuffMode==='pfury')debuffEl.textContent='ЗЕЛЬЕ ЯРОСТИ · ОГОНЬ И ПЕРЕЗАРЯДКА ×1.7 · '+alchPotion.fury.toFixed(1)+' с';
}
function updateHp() {
  updateStatusHud();
  const maxHp = playerMaxHp();
  document.querySelector('#hp').textContent = Math.round(hp);
  const maxEl = document.querySelector('#maxHp');
  if (maxEl) maxEl.textContent = Math.round(maxHp);
  document.querySelector('#hpbar').style.width = `${Math.min(100, (hp / maxHp) * 100)}%`;
}
function updateClock() {
  const s = Math.ceil(roundLeft);
  if (s === clockShown) return;
  clockShown = s;
  const txt = clockText(s);
  const el = document.querySelector('#roundTime');
  el.textContent = txt;
  el.classList.toggle('low', s <= 30);
  const bEl = document.querySelector('#bountyTimer');
  if (bEl) {
    bEl.textContent = txt;
    bEl.classList.toggle('low', s <= 30);
  }
  const ballEl = document.querySelector('#ballTimer');
  if (ballEl) {
    ballEl.textContent = txt;
    ballEl.classList.toggle('low', s <= 30);
  }
  const hzEl = document.querySelector('#hzTimer');
  if (hzEl) {
    hzEl.textContent = txt;
    hzEl.classList.toggle('low', s <= 30);
  }
}
// Round timer: when it runs out, whoever destroyed more enemy batteries (or earned more Bounty stars / Destraball goals) wins.
function roundTick(dt) {
  if (gameMode === 'gemgrab' || gameMode === 'showdown') {
    stats.time += dt;
    return false;
  }
  if (isGuest()) {
    stats.time += dt; // the host owns the clock
    updateClock();
    return false;
  }
  stats.time += dt;
  roundLeft = Math.max(0, roundLeft - dt);
  updateClock();
  if (roundLeft > 0) return false;
  if (gameMode === 'hotzone') {
    const res = hotzoneMode.evaluateWinner(myTeam());
    endGame(res.won, res.draw ? 'draw' : 'time');
    return true;
  }
  if (gameMode === 'destraball') {
    const res = destraballMode.evaluateWinner(myTeam());
    endGame(res.win, res.reason);
    return true;
  }
  if (gameMode === 'bounty') {
    const res = bountyMode.evaluateWinner(myTeam());
    endGame(res.win, res.reason);
    return true;
  }
  const red = generators.filter((g) => g.enemy && g.health <= 0).length,
    blue = generators.filter((g) => !g.enemy && g.health <= 0).length;
  endGame(red > blue, red === blue ? 'draw' : 'time');
  return true;
}
function showSummary(win, reason) {
  const acc = stats.shots ? Math.round((stats.hits / stats.shots) * 100) : 0,
    red = generators.filter((g) => g.enemy).length,
    t = Math.round(stats.time),
    tf = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  if (gameMode === 'gemgrab') {
    const gt = gemGrab.teamGemTotals();
    renderSummary([
      [score, 'ОЧКИ', 'gold'],
      [stats.kills, 'УБИЙСТВА'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ', 'gold'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [gt.blue, 'КРИСТАЛЛЫ СИНИХ', 'blue'],
      [gt.red, 'КРИСТАЛЛЫ КРАСНЫХ', 'red'],
      [tf, 'ВРЕМЯ'],
    ]);
  } else if (gameMode === 'hotzone') {
    const hz = hotzoneMode.getState();
    renderSummary([
      [stats.kills, 'УБИЙСТВА', 'gold'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ', 'gold'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [`${Math.round(hz.bluePct)}%`, 'ЗОНЫ СИНИХ', 'blue'],
      [`${Math.round(hz.redPct)}%`, 'ЗОНЫ КРАСНЫХ', 'red'],
      [tf, 'ВРЕМЯ'],
    ]);
  } else if (gameMode === 'destraball') {
    const ds = destraballMode.getState();
    renderSummary([
      [stats.kills, 'УБИЙСТВА', 'gold'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ', 'gold'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [ds.blueGoals, 'ГОЛЫ СИНИХ', 'blue'],
      [ds.redGoals, 'ГОЛЫ КРАСНЫХ', 'red'],
      [tf, 'ВРЕМЯ'],
    ]);
  } else if (gameMode === 'bounty') {
    const bs = bountyMode.getState();
    const tieLbl = bs.blueStarTeam === 'blue' ? 'СИНИЕ' : bs.blueStarTeam === 'red' ? 'КРАСНЫЕ' : 'НЕТ';
    renderSummary([
      [stats.kills, 'УБИЙСТВА', 'gold'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ', 'gold'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [bs.blueScore, 'ЗВЁЗДЫ СИНИХ', 'blue'],
      [bs.redScore, 'ЗВЁЗДЫ КРАСНЫХ', 'red'],
      [tieLbl, 'СИНЯЯ ЗВЕЗДА', bs.blueStarTeam === 'red' ? 'red' : 'blue'],
      [tf, 'ВРЕМЯ'],
    ]);
  } else if (gameMode === 'showdown') {
    const place = win ? 1 : (sdMyPlacement || 2);
    const cubes = showdownMode.getCubes(localUid());
    renderSummary([
      [`#${place} / ${Math.max(sdTotalFighters, place)}`, 'МЕСТО', win ? 'gold' : 'red'],
      [`⚡ ${cubes}`, 'БАНКИ УСИЛЕНИЯ', 'gold'],
      [stats.kills, 'УБИЙСТВА'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [tf, 'ВРЕМЯ'],
    ]);
  } else {
    renderSummary([
      [score, 'ОЧКИ', 'gold'],
      [stats.kills, 'УБИЙСТВА'],
      [stats.heads, 'В ГОЛОВУ'],
      [acc + '%', 'ТОЧНОСТЬ', 'gold'],
      [`${stats.hits}/${stats.shots}`, 'ПОПАДАНИЯ'],
      [`${stats.batteries}/${red}`, 'БАТАРЕИ РАЗРУШЕНО', 'blue'],
      [stats.lost, 'ПОТЕРЯНО СВОИХ', 'red'],
      [tf, 'ВРЕМЯ'],
    ]);
  }
  document.querySelector('#result .card').classList.toggle('lose', !win && reason !== 'draw');
}
// Swap Bot 6luX4's 3D model, HP bar & team ring to match her disguised victim (or restore original model).
function applyBotDisguise(b, disguise) {
  if (!b || !b.baseVisual) return;
  if (b.disguiseVisual) {
    b.g.remove(b.disguiseVisual);
    b.disguiseVisual.traverse((m) => { if (m.isMesh) m.geometry?.dispose?.(); });
    b.disguiseVisual = null;
  }
  if (!disguise || !disguise.hero) {
    b.baseVisual.visible = true;
    b.visual = b.baseVisual;
    if (b.fg?.material?.color && b.baseHpColor !== undefined) b.fg.material.color.setHex(b.baseHpColor);
    if (b.teamRing?.material?.color && b.baseHpColor !== undefined) b.teamRing.material.color.setHex(b.baseHpColor);
    return;
  }
  const dh = Object.hasOwn(HEROES, disguise.hero) ? disguise.hero : 'soldier';
  const dm = SOLO_HEROES.includes(dh) ? buildSoloAgentHero(dh) : buildHero(dh);
  dm.scale.setScalar(1.19);
  dm.traverse((m) => {
    if (m.isMesh) {
      m.userData.botOwner = b;
      if (!m.userData.isHead && m.position.y >= 1.16) m.userData.isHead = true;
    }
  });
  b.baseVisual.visible = false;
  b.g.add(dm);
  b.disguiseVisual = dm;
  b.visual = dm;
  const disguiseColor = disguise.team === 'blue' ? 0x38a3ff : 0xff4d6a;
  if (b.fg?.material?.color) b.fg.material.color.setHex(disguiseColor);
  if (b.teamRing?.material?.color) b.teamRing.material.color.setHex(disguiseColor);
}
// Bot death: the body tips over away from the shot, bounces, then sinks before disappearing.
function killBot(b, dir) {
  if (b.frostTime > 0) {
    b.frostTime = 0;
    applyFrostEffect(b.g, false, 0, null);
  }
  if (b.luxActiveDisguise || b.luxDisguiseTime > 0) {
    b.luxDisguiseTime = 0;
    b.luxActiveDisguise = null;
    applyBotDisguise(b, null);
  }
  b.dying = 0;
  b.deathBase = b.g.position.y;
  b.g.rotation.order = 'YXZ';
  const ry = b.g.rotation.y;
  b.deathDir = Math.sin(ry) * dir.x + Math.cos(ry) * dir.z > 0 ? 1 : -1;
  if (b.hp) b.hp.visible = false;
  const c = b.g.position.clone();
  c.y += 1;
  fx.sparks(c, null, 'bot', 22, 5);
  sound('death', c);
}
function animateDeath(b, dt) {
  b.dying += dt;
  const t = b.dying,
    k = Math.min(1, t / 0.55);
  b.g.rotation.x = b.deathDir * (Math.PI / 2) * 0.96 * k * k;
  const bounce = t > 0.55 && t < 0.8 ? Math.sin(((t - 0.55) / 0.25) * Math.PI) * 0.06 : 0,
    sink = t > 2.2 ? (t - 2.2) * 0.6 : 0;
  b.g.position.y = b.deathBase + 0.12 * k + bounce - sink;
  if (t >= 3) {
    b.g.visible = false;
    b.dying = -1;
  }
}
function pickTunnelBoost(customPos = null) {
  boost.time = BOOST_DURATION;
  boost.shield = 25;
  notify('БУСТ! +20% СКОРОСТЬ · +15% ОГОНЬ И ПЕРЕЗАРЯДКА · +25 ЩИТ');
  sound('heal');
  healFx.burst(1.1);
  const p = customPos ? new THREE.Vector3(customPos.x, (customPos.y || 0) + 0.8, customPos.z) : new THREE.Vector3(0, -3.2, 0);
  fx.sparks(p, null, 'battery', 28, 4);
  fx.flash(p, 0xffd24a, 2.0, 0.35);
  if (mp && !customPos) mpSend({ t: 'boostPick' });
  updateStatusHud();
}
function pickMedkit(k) {
  const healed = applyPlayerHeal(playerMaxHp() - hp, true);
  if (healed) {
    stats.healed++;
    notify('+ АПТЕЧКА · ЗДОРОВЬЕ ВОССТАНОВЛЕНО');
    sound('heal');
    healFx.burst(1.3);
  }
  const p = new THREE.Vector3(k.x, k.y + 0.6, k.z);
  fx.sparks(p, null, 'heal', 26, 3);
  fx.flash(p, 0x4dff8a, 1.8, 0.3);
}
// ── Friend match helpers (v15) ──
function hurtBot(b, dmg, dir, from, dot = false, attackerUid = null, attackerTeam = null) {
  if (!b.alive) return false;
  if (b.shield > 0 && (isBrawlMode() || inOwnBase(b.g.position.x, b.g.position.z, b.team || 'red'))) return false;
  if (b.necroShield > 0) {
    const ab = Math.min(dmg, b.necroShield);
    b.necroShield -= ab;
    dmg -= ab;
    if (dmg <= 0) {
      fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'heal', 8, 3);
      return false;
    }
  }
  const effAttUid = attackerUid || localUid();
  const effAttTeam = attackerTeam || myTeam();
  if (effAttUid === localUid() && b.team !== myTeam() && effAttUid !== 'poison' && dmg > 0) {
    markLocalDealtDamage();
    if (hero === 'panda' && pandaAgent.isQBuffActive() && applyPlayerHeal(dmg * PANDA_Q_LIFESTEAL_RATIO, true)) {
      healFx.burst(0.45);
    }
  }
  if (gameMode === 'showdown' && effAttUid !== 'poison') {
    dmg *= showdownMode.getStatMultipliers(effAttUid).dmgMul || 1;
  }
  b.lastHurtAt = performance.now();
  recordBotDamage(b, effAttUid, effAttTeam, dmg);
  b.health -= dmg;
  // Damage-over-time (e.g. Molotov burn) must NOT reset bot aim/path or spin them away from the player.
  if (!dot) {
    b.repath = 0;
    // Never wipe b.aimTime when taking damage in a 1v1 — otherwise spraying a bot freezes its firing timer!
    if (from && !(b.blindTime > 0)) {
      b.aggro = Math.max(b.aggro || 0, 1);
      b.lastSeen = { x: from.x, z: from.z };
      b.lastSeenAge = 0;
    }
  }
  const maxHp = b.maxHealth || 150;
  b.fg.scale.x = Math.max(0, b.health / maxHp);
  b.fg.position.x = -(1 - b.health / maxHp) * 0.48;
  if (b.health > 0) return false;
  b.alive = false;
  if (gameMode === 'showdown') {
    b.respawn = 999999;
    showdownMode.onFighterEliminated(`bot_${b.index}`, b.g.position.x, b.g.position.z);
  } else {
    b.respawn = (gameMode === 'gemgrab' || gameMode === 'bounty') ? 6 : (gameMode === 'destraball' || gameMode === 'hotzone') ? 5 : 7;
  }
  lastKilledPos = b.g.position.clone();
  lastKilledWasHeroBot = !!b.heroBot;
  lastKilledVictimName = b.heroBot ? (HEROES[b.heroBot]?.name || 'БОТ') : null;
  if (effAttUid === localUid() && hero === '6luX4') {
    luxLastVictim = { hero: b.heroBot || 'soldier', team: b.team || 'red', name: b.heroBot ? (HEROES[b.heroBot]?.name || b.heroBot) : `Бот #${b.index + 1}` };
  }
  const ledger = botDmgLedger.get(b);
  const assistUids = [];
  if (ledger) {
    for (const [uid, rec] of ledger) {
      if (uid !== effAttUid && rec.team === effAttTeam && rec.dmg >= 100) assistUids.push(uid);
    }
    botDmgLedger.delete(b);
  }
  recordKillAndAssists({ killerUid: effAttUid, killerTeam: effAttTeam, victimUid: `bot_${b.index}`, victimTeam: b.team || 'red', assistUids });
  // Always show bot-vs-bot (and poison-vs-bot) eliminations in the top-left killfeed!
  if (effAttUid === 'poison' || (typeof effAttUid === 'string' && effAttUid.startsWith('bot_'))) {
    const victimName = b.heroBot ? (HEROES[b.heroBot]?.name || 'БОТ') : 'БОТ';
    let killerName = 'БОТ';
    let weaponLabel = 'ОГНЕСТРЕЛ';
    if (effAttUid === 'poison') {
      killerName = 'ЯД';
      weaponLabel = 'ЯД';
    } else {
      const kIdx = Number(effAttUid.slice(4));
      const kb = Number.isInteger(kIdx) ? bots[kIdx] : null;
      if (kb?.heroBot) {
        killerName = HEROES[kb.heroBot]?.name || 'БОТ';
        weaponLabel = kb.heroBot === 'bibi' ? 'БИТА' : (HEROES[kb.heroBot]?.weapons?.[0]?.name?.toUpperCase?.() || 'ОГНЕСТРЕЛ');
      }
    }
    pushKillEvent({
      killer: killerName,
      killerTeam: effAttTeam === 'poison' ? 'red' : effAttTeam,
      victim: victimName,
      victimTeam: b.team || 'red',
      weapon: weaponLabel,
      mods: {},
    });
  }
  if (gameMode === 'gemgrab') gemGrab.onBotDied(b);
  kuferAgent.registerCorpse(b.g.position, b.team || 'red');
  killBot(b, dir);
  return true;
}
function creditKill(head, pvp) {
  const wasHeroBot = lastKilledWasHeroBot;
  lastKilledWasHeroBot = false;
  // Hero Bots imitate real players -> killing one awards FULL PvP points (+3 Q & +3 X charge, same as killing a real player!)
  const countsAsPlayer = !!(pvp || wasHeroBot);
  const qActiveNow = ability.active > 0 || (hero === 'volt' && (!!beacon.position || transit.active)) || (hero === 'necromancer' && necroHealTime > 0) || (hero === 'skye' && !!skyeAgent?.hasActiveHawk?.()) || (hero === 'icemage' && icemageAgent?.getChargeState?.()?.mode === 'q') || (hero === 'brock' && !!brockAgent?.isMegaArmed?.()) || (hero === 'panda' && !!pandaAgent?.isQBuffActive?.());
  const eActiveNow = eActiveTimer > 0 || (hero === 'bibi' && bibiEHealTime > 0) || (hero === 'tesak' && tesakEBoostTime > 0) || (hero === 'icemage' && icemageAgent?.getChargeState?.()?.mode === 'e') || (hero === 'jet' && !!heroEAbilities?.isFlareDashing?.()) || (hero === '6luX4' && !!soloAgents?.hasActiveLuxFlash?.()) || (hero === 'mortis' && !!mortisAgent?.isTpChanneling?.()) || (hero === 'barrel' && !!barrelAgent?.isShieldActive?.());
  const xActiveNow = ultimate.active > 0 || bastionUltOn() || (hero === 'icemage' && iceSkiTime > 0) || (hero === 'echo' && !!heroUltimates?.echoBow?.active) || (hero === 'neon' && !!heroEAbilities2?.isNeonLaserActive?.()) || (hero === 'skye' && !!skyeAgent?.isWolfActive?.()) || (hero === 'volt' && !!heroEAbilities?.getVoltReturnState?.()) || (hero === 'brock' && (!!brockAgent?.isUltPrepared?.() || !!brockAgent?.isUltAiming?.()));
  if (Q_HEROES.includes(hero) && !qActiveNow) { charge.add(countsAsPlayer ? 3 : 1); }
  if (E_HEROES.includes(hero) && !eActiveNow) { eCharge.add(countsAsPlayer ? 3 : 1); }
  if (ULT_HEROES.includes(hero) && !xActiveNow) { ultCharge.add(countsAsPlayer ? 3 : 1); }
  if (bastionUltOn()) {
    const orbPos = pvp && !wasHeroBot && remote?.g ? remote.g.position.clone() : (lastKilledPos || camera.position.clone());
    heroUltimates.spawnBastionOrb(orbPos, 'bastion');
  } else if (hero === 'pulse' && charge.ready && pulseOrbDropCd <= 0) {
    pulseOrbDropCd = 8.0; // Green heal/max-HP orb drops ONLY when Pulse's Q (5 pts) is charged!
    const orbPos = pvp && !wasHeroBot && remote?.g ? remote.g.position.clone() : (lastKilledPos || camera.position.clone());
    heroUltimates.spawnBastionOrb(orbPos, 'pulse');
  }
  updateAbilityHud();
  stats.kills++;
  behaviorLearner.observeKill();
  if (head) stats.heads++;
  if (countsAsPlayer) pvpKills++;
  notify(
    countsAsPlayer
      ? head
        ? 'В ГОЛОВУ! · СОПЕРНИК УСТРАНЁН'
        : 'СОПЕРНИК УСТРАНЁН'
      : head
        ? 'В ГОЛОВУ! · ЦЕЛЬ УСТРАНЕНА'
        : 'ЦЕЛЬ УСТРАНЕНА',
  );
}
function hurtPlayer(n, by, attackerUid = null) {
  if (deadT > 0 || ended || transit.active || heroEAbilities.isVoltReturning() || bastionInvisTime > 0) return;
  if (!Number.isFinite(n) || n <= 0) return;
  // Spawn shield: inside base or 2 s invulnerability after crossing the spawn grid barrier.
  if (spawnInvuln > 0) return;
  if (playerShield > 0 && inOwnBase(camera.position.x, camera.position.z, myTeam())) return;
  const nowMs = performance.now();
  lastDamageAt = nowMs;
  let effBotAttUid = attackerUid;
  if (attackerUid) {
    lastDamagerId = attackerUid;
    myDamagers.set(attackerUid, (myDamagers.get(attackerUid) || 0) + n);
  } else if (by === 'molotov' || by === 'barley' || by === '6luX4' || by === 'nova' || by === 'nova_ult') {
    const hKey = by === 'molotov' ? 'barley' : by === 'nova_ult' ? 'nova' : by;
    const hBot = bots.find((bb) => bb.heroBot === hKey && (bb.team || 'red') !== myTeam());
    if (hBot) {
      const bUid = `bot_${hBot.index}`;
      effBotAttUid = bUid;
      lastDamagerId = bUid;
      myDamagers.set(bUid, (myDamagers.get(bUid) || 0) + n);
    }
  }
  if (gameMode === 'showdown' && by !== 'alch_smoke' && effBotAttUid && effBotAttUid.startsWith('bot_')) {
    n *= showdownMode.getStatMultipliers(effBotAttUid).dmgMul || 1;
  }
  if (hero === 'barrel' && barrelAgent.isShieldActive()) {
    // Barrel Q Yellow Shield: reduces ALL incoming damage by 70%!
    n *= barrelAgent.damageMultiplier();
  }
  if (boost.shield > 0) {
    const absorb = Math.min(n, boost.shield);
    boost.shield -= absorb;
    n -= absorb;
    updateStatusHud();
  }
  if (alchPotion.iron > 0 && alchPotion.shield > 0 && n > 0) {
    const absorb = Math.min(n, alchPotion.shield);
    alchPotion.shield -= absorb;
    n -= absorb;
    updateStatusHud();
  }
  if (hero === 'bastion' && bastionShields.length > 0) {
    // Absorb damage starting from the shield stack that expires soonest.
    bastionShields.sort((a, b) => a.time - b.time);
    for (let i = 0; i < bastionShields.length && n > 0; ) {
      const s = bastionShields[i];
      const absorb = Math.min(n, s.hp);
      s.hp -= absorb;
      n -= absorb;
      if (s.hp <= 0) bastionShields.splice(i, 1);
      else i++;
    }
    syncBastionShields();
    updateAbilityHud();
  }
  hp = Math.max(0, hp - n);
  const isContinuousDot = by === 'molotov' || by === 'station' || by === 'reyn_smoke' || by === 'alch_poison' || by === 'alch_smoke' || by === 'smokewall';
  if (isContinuousDot) {
    hitFlash = Math.max(hitFlash, 0.42);
    if (nowMs - lastDotHitSoundAt >= 450) {
      lastDotHitSoundAt = nowMs;
      sound('hit', null, 0.18);
    }
  } else {
    hitFlash = 1;
    sound('hit', null, 0.35);
  }
  updateHp();
  if (hp <= 0 && hero === 'volt' && heroEAbilities.interceptVoltDeath()) {
    hp = 1;
    updateHp();
    mouseHeld = false;
    setScope(false);
    gun.visible = false;
    document.querySelector('#voltTransit').style.display = 'grid';
    return;
  }
  if (hp <= 0) playerDied(by);
}
const deathEl = document.createElement('div');
deathEl.id = 'deathScreen';
deathEl.innerHTML = '<div><h2>ВЫ ПОГИБЛИ</h2><p>Возрождение через <b>5</b> с</p></div>';
document.body.appendChild(deathEl);
function playerDied(by) {
  flashbang.clearPlayer();
  healFx.clear();
  speedFx.clear();
  if (gameMode === 'gemgrab') {
    gemGrab.onPlayerDied(camera.position);
    // For the next 5 seconds after killing the player, hero bots pull out their knife and sprint to grab dropped crystals / reposition!
    for (const b of bots) {
      if (b.alive && b.heroBot) {
        b.knifeSprintTime = 5.0;
        b.repath = 0;
        b.aggro = 0;
        b.chase = false;
        b.fight = false;
      }
    }
  }
  pulseHealTime=0;aimRecoil.reset();cancelTransit(); clearBeacon(false); slide.time = slide.amount = 0;
  ability.active = 0; jet.active = jet.glide = false; jet.fuel = 0;
  if(!mp)soloAgents.reset();else soloAgents.clearPersonal();
  // Solo: respawn in 5 s; friend match: 7 s. Either way you come back in your own base.
  pulseBonusMaxHp = 0; // Reset Pulse's bonus max HP on death back to 300!
  hp = 0;
  updateHp();
  bastionShields.length = 0;
  ultimate.active = 0;
  necroHealTime = 0;
  voltRegenTime = 0;
  bibiRegenTime = 0;
  bibiEHealTime = 0;
  bastionInvisTime = 0;
  bastionHealTime = 0;
  luxActiveDisguise = null;
  luxDisguiseTime = 0;
  lastDamageAt = -1e9;
  heroUltimates.cancelBastionHealTether();
  skyeAgent.reset();
  dinodedAgent.cancelAim();
  icemageAgent.onOwnerDied(); // Keep already-launched IceMage snowballs flying after death!
  tesakAgent.reset();
  alchemistAgent.onOwnerDied();
  mortisAgent.reset();
  barrelAgent.reset();
  heroEAbilities.cancelPillAim();
  heroEAbilities.clearVoltRing();
  heroEAbilities2.stopNeonLaser();
  heroEAbilities2.cancelMineAim();
  novaDeafTime = 0;
  setHearing(1);
  iceSkiTime = 0;
  tesakEBoostTime = 0;
  eActiveTimer = 0;
  tesakFallPeakY = 0;
  tesakUltFallSafe = false;
  blastVel.set(0, 0, 0);
  ultHeldItem = null;
  wasEchoBowActive = false;
  heroUltimates.echoBow.active = false;
  playerPull = null;
  playerSpringFlight = null;
  playerWaterHop = null;
  tesakPostHookWaterSafe = 0;
  springFallSafe = false;
  Object.assign(ability, { active: 0, shield: 0, slow: 0 });
  boost.time = 0; boost.shield = 0;
  Object.assign(alchPotion, { speed: 0, fury: 0, iron: 0, shield: 0 });
  if (gameMode === 'destraball') destraballMode.onCarrierDied(localUid());
  if (gameMode === 'giftsteal') giftMode.dropGiftFor(localUid());
  if (gameMode === 'showdown') {
    sdEliminated = true;
    deadT = 99999;
    gun.visible = false;
    if (isGuest()) mpSend({ t: 'sdElim', uid: localUid(), x: camera.position.x, z: camera.position.z });
    else showdownMode.onFighterEliminated(localUid(), camera.position.x, camera.position.z);
    const remAlive = bots.filter((b) => b.alive).length + (mp ? allRemotes().filter((r) => r.alive).length : 0);
    sdMyPlacement = remAlive + 1;
    pvpDeaths++;
    mouseHeld = false;
    setScope(false);
    setJet(false);
    deathEl.style.display = 'none';
    const specHud = document.querySelector('#spectatorHud');
    if (specHud) specHud.style.display = 'block';
    const sdDeathCenter = document.querySelector('#sdDeathCenter');
    const sdDeathPlace = document.querySelector('#sdDeathPlace');
    if (sdDeathPlace) sdDeathPlace.textContent = `#${sdMyPlacement} МЕСТО`;
    if (sdDeathCenter) sdDeathCenter.style.display = 'block';
    syncReturnLobbyButtons();
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch {}
    applyShowdownSpectatorCamera(0.016);
    notify(`💀 ВЫ ВЫБЫЛИ (#${sdMyPlacement} МЕСТО) · ЛКМ — НАБЛЮДЕНИЕ`);
  } else {
    deadT = gameMode === 'gemgrab' ? 6 : gameMode === 'bounty' ? 6 : (gameMode === 'destraball' || gameMode === 'hotzone' || gameMode === 'volley' || gameMode === 'giftsteal') ? 5 : (mp ? 7 : 5);
    pvpDeaths++;
    mouseHeld = false;
    setScope(false);
    setJet(false);
    deathEl.style.display = 'grid';
  }
  const assistUids = [...myDamagers.entries()]
    .filter(([uid, dmg]) => dmg >= 100 && uid !== lastDamagerId)
    .map(([uid]) => uid);
  myDamagers.clear();
  mpSend({ t: 'died', by, killerId: lastDamagerId, assists: assistUids });
  if (!mp || !isGuest()) {
    const killerRec = lastDamagerId ? remotes.get(lastDamagerId) : null;
    const isBotKill = typeof lastDamagerId === 'string' && lastDamagerId.startsWith('bot_');
    const resolvedKillerUid = by === 'player' ? lastDamagerId : (isBotKill ? lastDamagerId : null);
    recordKillAndAssists({
      killerUid: resolvedKillerUid,
      killerTeam: killerRec?.team || (myTeam() === 'blue' ? 'red' : 'blue'),
      victimUid: localUid(),
      victimTeam: myTeam(),
      assistUids,
    });
  }
  const myName = HEROES[hero]?.name || 'ИГРОК';
  const oppTeam = myTeam() === 'blue' ? 'red' : 'blue';
  const killerBot = typeof lastDamagerId === 'string' && lastDamagerId.startsWith('bot_') ? bots[Number(lastDamagerId.slice(4))] : null;
  const botTag = (fallbackName) =>
    killerBot
      ? (killerBot.heroBot ? `${HEROES[killerBot.heroBot]?.name || killerBot.heroBot} (БОТ)` : `БОТ #${killerBot.index + 1}`)
      : fallbackName;
  const botWeapon = killerBot
    ? (killerBot.heroBot ? weaponShort(HEROES[killerBot.heroBot]?.weapon) : (killerBot.gemWeapon?.name || 'АВТОМАТ'))
    : 'АВТОМАТ';
  if (by === 'player') {
    const km = lastHitMeta || { weapon: 'ОРУЖИЕ', mods: {} };
    const killerRem = (lastDamagerId && remotes.get(lastDamagerId)) || remote;
    pushKillEvent({ killer: HEROES[killerRem?.hero]?.name || killerRem?.name || 'СОПЕРНИК', killerTeam: killerRem?.team || oppTeam, victim: myName, victimTeam: myTeam(), ...km });
  } else if (by === 'bot') {
    pushKillEvent({ killer: botTag('БОТ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: botWeapon, mods: {} });
  } else if (by === 'bibi_bat') {
    pushKillEvent({ killer: botTag('БИБИ (БОТ)'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'БИТА', mods: {} });
  } else if (by === 'bubble') {
    pushKillEvent({ killer: botTag('БИБИ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ЖВАЧКА', mods: {} });
  } else if (by === 'turret') {
    pushKillEvent({ killer: 'ТУРЕЛЬ', killerTeam: oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ТУРЕЛЬ', mods: {} });
  } else if (by === 'battery') {
    pushKillEvent({ killer: 'БАТАРЕЯ', killerTeam: oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'РАЗРЯД', mods: {} });
  } else if (by === 'barley') {
    pushKillEvent({ killer: botTag('БАРЛЕЙ (БОТ)'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'РЕВОЛЬВЕР', mods: {} });
  } else if (by === '6luX4') {
    pushKillEvent({ killer: botTag('6luX4 (БОТ)'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'M4-S', mods: {} });
  } else if (by === 'nova') {
    pushKillEvent({ killer: botTag('НОВА (БОТ)'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ВИХРЬ-35', mods: {} });
  } else if (by === 'nova_ult') {
    pushKillEvent({ killer: botTag('НОВА (БОТ)'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ГРАВИ-ИМПУЛЬС', mods: {} });
  } else if (by === 'molotov') {
    pushKillEvent({ killer: botTag('БАРЛЕЙ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'МОЛОТОВ', mods: {} });
  } else if (by === 'dynamite') {
    pushKillEvent({ killer: botTag('НЕКРОМАНТ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ДИНАМИТ', mods: {} });
  } else if (by === 'smokewall') {
    pushKillEvent({ killer: botTag('milli'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ДЫМ. СТЕНА', mods: {} });
  } else if (by === 'fall') {
    pushKillEvent({ killer: 'ПАДЕНИЕ', killerTeam: oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ПАДЕНИЕ', mods: {} });
  } else if (by === 'river') {
    pushKillEvent({ killer: 'РЕКА', killerTeam: oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'РЕКА', mods: {} });
  } else if (by === 'alch_poison') {
    pushKillEvent({ killer: botTag('АЛХИМИК'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ПОСОХ АЛХИМИКА', mods: {} });
  } else if (by === 'alch_smoke') {
    pushKillEvent({ killer: botTag('АЛХИМИК'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ЗЕЛЁНЫЙ СМОГ', mods: {} });
  } else if (by === 'reyn_smoke') {
    pushKillEvent({ killer: botTag('РЕЙН'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'СИНИЙ СМОГ', mods: {} });
  } else if (by === 'pulse_pill') {
    pushKillEvent({ killer: botTag('ПУЛЬС'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ПИЛЮЛЯ ПУЛЬСА', mods: {} });
  } else if (by === 'echo_shock') {
    pushKillEvent({ killer: botTag('ЭХО'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ШОКОВАЯ СТРЕЛА', mods: {} });
  } else if (by === 'eng_mine') {
    pushKillEvent({ killer: botTag('ИНЖЕНЕР'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'МИНА ИНЖЕНЕРА', mods: {} });
  } else if (by === 'station') {
    pushKillEvent({ killer: botTag('ИНЖЕНЕР'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'СТАНЦИЯ', mods: {} });
  } else if (by === 'skye_wolf') {
    pushKillEvent({ killer: botTag('СКАЙ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ВОЛК СКАЙ', mods: {} });
  } else if (by === 'icemage_ult') {
    pushKillEvent({ killer: botTag('АЙСМАГ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'ГИГ. СНЕЖОК', mods: {} });
  } else if (by === 'minion' || by === 'necro_sk' || by === 'skeleton') {
    pushKillEvent({ killer: botTag('НЕКРОМАНТ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: 'НЕЖИТЬ', mods: {} });
  } else {
    pushKillEvent({ killer: botTag('БОТ'), killerTeam: killerBot?.team || oppTeam, victim: myName, victimTeam: myTeam(), weapon: killerBot ? botWeapon : String(by || 'АБИЛКА').toUpperCase(), mods: {} });
  }
  lastHitMeta = null;
  notify(by === 'player' ? 'ВАС УБИЛ СОПЕРНИК' : by === 'river' ? 'ВЫ УПАЛИ В РЕКУ' : by === 'battery' ? 'ВАС УДАРИЛО ТОКОМ ОТ БАТАРЕИ' : by === 'molotov' ? 'ВЫ СГОРЕЛИ В МОЛОТОВЕ' : by === 'dynamite' ? 'ВАС ПОДОРВАЛ ДИНАМИТ' : by === 'brock_rocket' ? 'ВАС ВЗОРВАЛА РАКЕТА БРОКА' : by === 'brock_fire' ? 'ВЫ СГОРЕЛИ В ОГНЕ БРОКА' : by === 'smokewall' ? 'ВАС УБИЛА ДЫМОВАЯ СТЕНА' : by === 'reyn_smoke' ? 'ВАС УБИЛ СИНИЙ СМОГ РЕЙНА' : by === 'pulse_pill' ? 'ВАС УБИЛА ПИЛЮЛЯ ПУЛЬСА' : by === 'echo_shock' ? 'ВАС УБИЛА ШОКОВАЯ СТРЕЛА ЭХО' : by === 'eng_mine' ? 'ВЫ ПОДОРВАЛИСЬ НА МИНЕ ИНЖЕНЕРА' : by === 'station' ? 'ВАС УНИЧТОЖИЛА СТАНЦИЯ ИНЖЕНЕРА' : 'ВЫ ПОГИБЛИ');
}
// Blue spawns at z = -27 looking at +z, red at z = +27 looking at -z.
function placePlayer() {
  flashbang.clearPlayer();
  aimRecoil.reset();pulseHealTime=0;
  if(!mp)soloAgents.reset();else soloAgents.clearPersonal();
  const s = myTeam() === 'red' ? 1 : -1;
  const slotOff = mp ? ((mp.teamSlot || 0) === 0 ? -2.4 : 2.4) : 0;
  if (gameMode === 'showdown') {
    const spList = showdownMode.getSpawnPoints();
    const sp = spList[sdMySpawnIdx % Math.max(1, spList.length)] || { x: 0, z: -45, yaw: Math.PI };
    camera.position.set(sp.x, 1.7, sp.z);
    camera.rotation.set(0, sp.yaw || 0, 0);
    playerShield = 0;
    spawnInvuln = 2.0;
    wasInOwnBase = false;
    pitch = 0;
    jy = 0;
    vy = 0;
    onGround = true;
    jet.active = jet.glide = jet.request = false;
    jet.fuel = 0;
    return;
  }
  if (isBrawlMode()) {
    const spawnZ = gameMode === 'destraball' ? GOAL_SPAWN_Z : gameMode === 'volley' ? 19.0 : gameMode === 'giftsteal' ? 35.0 : (gameMode === 'bounty' || gameMode === 'hotzone') ? 39.0 : 37.5;
    playerSpringFlight = null;
    playerWaterHop = null;
    tesakPostHookWaterSafe = 0;
    springFallSafe = false;
    const spawnX = gameMode === 'destraball'
      ? (mp ? THREE.MathUtils.clamp(slotOff, -3.2, 3.2) : 0)
      : (mp ? slotOff : (Math.random() - 0.5) * 5.0);
    camera.position.set(spawnX, 1.7, s * spawnZ);
    playerShield = 0;
    spawnInvuln = 2.0;
    wasInOwnBase = false;
  } else {
    camera.position.set(mp ? slotOff * 2.5 : (Math.random() - 0.5) * 24, 1.7, s * 42.5);
    playerShield = SPAWN_SHIELD;
    spawnInvuln = 2.0;
    wasInOwnBase = true;
  }
  camera.rotation.set(0, s > 0 ? 0 : Math.PI, 0);
  pitch = 0;
  jy = 0;
  vy = 0;
  onGround = true;
  jet.active = jet.glide = jet.request = false;
  jet.fuel = 0;
}
function respawnPlayer() {
  deadT = 0;
  hp = playerMaxHp();
  myDamagers.clear();
  kuferSlowTime = 0;
  kuferStunTime = 0;
  milliWallSlowTime = 0;
  milliWallBoostTime = 0;
  ricochetETime = 0;
  ricochetQWaves = 0;
  ricochetUltShots = 0;
  frostSlowTime = 0;
  brockAgent?.cancelUlt?.();
  clearAllReloads();
  Object.assign(ability, { cooldown: 0, active: 0, shield: 0, slow: 0 });
  updateHp();
  placePlayer();
  deathEl.style.display = 'none';
  ammo.forEach((_, i) => (ammo[i] = weaponCapacity(i)));
  updateWeapon();
}
let blueWhPingClock = 0;
let blueWhLastPingPos = null;
// Bastion Berserk Ultimate enemy highlight: preserve each enemy's exact original colors, just significantly brighter (NO fire overlay!).
function setBerserkBrightness(root, on, skipObj = null) {
  if (!root) return;
  const want = !!on;
  if (!!root.userData._berserkBrightOn === want) return;
  root.userData._berserkBrightOn = want;
  const white = new THREE.Color(0xffffff);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    if (skipObj) {
      let cur = obj;
      while (cur && cur !== root) {
        if (cur === skipObj) return;
        cur = cur.parent;
      }
    }
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (want) {
      let clonedArr = null;
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (!m || m.side === THREE.BackSide || m.blending === THREE.AdditiveBlending || (m.transparent && (m.opacity ?? 1) < 0.85)) continue;
        if (!obj.userData._berserkCloned) {
          if (!clonedArr) clonedArr = mats.slice();
          clonedArr[i] = m.clone();
        }
      }
      if (clonedArr) {
        obj.material = Array.isArray(obj.material) ? clonedArr : clonedArr[0];
        obj.userData._berserkCloned = true;
      }
      const activeMats = Array.isArray(obj.material) ? obj.material : [obj.material];
      if (!obj.userData._berserkOrig) {
        obj.userData._berserkOrig = activeMats.map((m) =>
          m && m.color
            ? {
                colorHex: m.color.getHex(),
                emissiveHex: m.emissive ? m.emissive.getHex() : null,
                emissiveIntensity: m.emissiveIntensity ?? 1,
              }
            : null,
        );
      }
      for (let i = 0; i < activeMats.length; i++) {
        const m = activeMats[i];
        const orig = obj.userData._berserkOrig[i];
        if (!m || !orig || m.side === THREE.BackSide || m.blending === THREE.AdditiveBlending || (m.transparent && (m.opacity ?? 1) < 0.85)) continue;
        if (m.emissive) {
          const baseCol = new THREE.Color(orig.colorHex);
          const luma = 0.2126 * baseCol.r + 0.7152 * baseCol.g + 0.0722 * baseCol.b;
          if (luma < 0.14) baseCol.lerp(white, 0.16);
          m.emissive.copy(baseCol);
          m.emissiveIntensity = Math.max(orig.emissiveIntensity || 0, 1.05);
        } else if (m.color) {
          m.color.setHex(orig.colorHex).multiplyScalar(1.38);
        }
      }
    } else if (obj.userData._berserkOrig) {
      const activeMats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < activeMats.length; i++) {
        const m = activeMats[i];
        const orig = obj.userData._berserkOrig[i];
        if (!m || !orig) continue;
        if (m.color) m.color.setHex(orig.colorHex);
        if (m.emissive && orig.emissiveHex !== null) {
          m.emissive.setHex(orig.emissiveHex);
          m.emissiveIntensity = orig.emissiveIntensity;
        }
      }
    }
  });
}
// Guest: bots are simulated by the host; here they only follow snapshots and animate.
function guestBots(dt) {
  const k = 1 - Math.exp(-dt * 14);
  for (const b of bots) {
    const n = b.net;
    if (!n) {
      b.shield = Math.max(0, (b.shield || 0) - dt);
      if (b.spawnShieldDome) b.spawnShieldDome.visible = isBrawlMode() && b.alive && b.shield > 0;
      continue;
    }
    if (b.alive && !n.alive) {
      b.alive = false;
      b.shield = 0;
      if (b.spawnShieldDome) b.spawnShieldDome.visible = false;
      setBerserkBrightness(b.g, false, b.hp);
      killBot(b, new THREE.Vector3(Math.sin(b.g.rotation.y), 0, Math.cos(b.g.rotation.y)).negate());
    } else if (!b.alive && n.alive) {
      b.alive = true;
      b.dying = -1;
      b.g.rotation.x = 0;
      b.g.visible = true;
      if (b.hp) b.hp.visible = true;
      b.g.position.set(n.x, n.y, n.z);
      b.lastPos = null;
    }
    if (!b.alive) {
      b.shield = 0;
      if (b.spawnShieldDome) b.spawnShieldDome.visible = false;
      setBerserkBrightness(b.g, false, b.hp);
      if (b.dying >= 0) animateDeath(b, dt);
      continue;
    }
    const p = b.g.position;
    if (Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z) > 4) p.set(n.x, n.y, n.z);
    else {
      p.x += (n.x - p.x) * k;
      p.y += (n.y - p.y) * k;
      p.z += (n.z - p.z) * k;
    }
    b.g.rotation.y += Math.atan2(Math.sin(n.ry - b.g.rotation.y), Math.cos(n.ry - b.g.rotation.y)) * k;
    b.health = n.hp;
    b.shield = n.shield || 0;
    b.blindTime=n.blind||0;b.flashRecovery=n.recovery||0;b.confusionTime=n.confusion||0;
    const dgKey = n.dg ? `${n.dg.h}:${n.dg.t}` : '';
    if (b.baseVisual && b._netDgKey !== dgKey) {
      b._netDgKey = dgKey;
      applyBotDisguise(b, n.dg ? { hero: n.dg.h, team: n.dg.t, name: n.dg.n } : null);
    }
    const maxHp = b.maxHealth || 150;
    b.fg.scale.x = Math.max(0.001, n.hp / maxHp);
    b.fg.position.x = -(1 - n.hp / maxHp) * 0.48;
    const botMid = p.clone().add(new THREE.Vector3(0, 1.35, 0));
    const wolfNearsightHidden = skyeAgent.isWolfActive() && b.team !== myTeam() && botMid.distanceTo(camera.position) > SKYE_WOLF_VISION_RADIUS;
    b.g.visible = !wolfNearsightHidden && !b.spectatedHidden;
    const smokeHidden = wolfNearsightHidden || smokeObscure(camera.position, botMid);
    if (b.hp) b.hp.visible = !smokeHidden;
    if (b.spawnShieldDome) b.spawnShieldDome.visible = isBrawlMode() && b.alive && b.shield > 0 && !smokeHidden;
    setBerserkBrightness(b.g, bastionUltOn() && b.team !== myTeam() && !smokeHidden, b.hp);
    applyFrostEffect(b.g, (n.frost || 0) > 0 && !smokeHidden, dt, camera.position);
    animateBot(b, dt);
    b.hp.lookAt(camera.position);
  }
}
let mpSendT = 0;
function myState() {
  const tr = skyeAgent?.tranceState?.();
  return {
    x: r2(tr ? tr.x : camera.position.x),
    y: r2(tr ? tr.y : jy),
    z: r2(tr ? tr.z : camera.position.z),
    ey: r2(tr ? tr.ey : camera.position.y),
    ry: r2(tr ? tr.ry : camera.rotation.y),
    pi: r2(tr ? tr.pi : pitch),
    a: started && !ended && !(deadT > 0) && hp > 0 ? 1 : 0,
    hp: Math.max(0, Math.round(hp)),
    h: hero,
    w: selected,
    m: playerMoving && locked ? 1 : 0,
    j: jet.active ? 1 : 0,
    tp:transit.active?1:0,
    bu:bastionUltOn()?1:0,
    inv:bastionInvisTime>0?1:0,
    dg:hero==='6luX4'&&luxDisguiseTime>0&&luxActiveDisguise?{h:luxActiveDisguise.hero,t:luxActiveDisguise.team,n:luxActiveDisguise.name}:null,
    fr:frostSlowTime>0?1:0,
    si:spawnInvuln>0?1:0,
    fl:r2(flashbang.effectTime),
    fb:fadeAgent.isLocalBlinded()?1:0,
    sl: hero === 'neon' ? slide.amount : 0,
  };
}
// 20 Hz: guests send their player; the single host sends its player + world (bots, batteries, clock, shots, gems).
function mpTick(dt) {
  for (const r of remotes.values()) {
    r.update?.(dt);
    if (r?.g) applyFrostEffect(r.g, !!(r.alive && r.target?.fr), dt, camera.position);
  }
  syncPrimaryRemote();
  mpSendT -= dt;
  if (mpSendT > 0) return;
  mpSendT = 0.05;
  if (isGuest()) {
    mpSend({ t: 'p', p: myState() });
    return;
  }
  mpSend({
    t: 's',
    p: myState(),
    r: r2(roundLeft),
    g: generators.map((g) => r2(g.health)),
    b: bots.map((b) => [
      r2(b.g.position.x),
      r2(b.g.position.y),
      r2(b.g.position.z),
      r2(b.g.rotation.y),
      b.alive ? 1 : 0,
      Math.round(b.health),
      r2(b.blindTime||0),
      r2(b.flashRecovery||0),
      r2(b.confusionTime||0),
      b.luxActiveDisguise ? { h: b.luxActiveDisguise.hero, t: b.luxActiveDisguise.team, n: b.luxActiveDisguise.name } : null,
      r2(b.frostTime || 0),
      r2(b.shield || 0),
    ]),
    sh: mpShots.splice(0),
    u:turrets.state(),
    gg: gameMode === 'gemgrab' ? gemGrab.getNetState() : null,
    bt: gameMode === 'bounty' ? bountyMode.getNetState() : null,
    db: gameMode === 'destraball' ? destraballMode.getNetState() : null,
    hz: gameMode === 'hotzone' ? hotzoneMode.getNetState() : null,
    vl: gameMode === 'volley' ? volleyMode.getNetState() : null,
    gs: gameMode === 'giftsteal' ? giftMode.getNetState() : null,
    sd: gameMode === 'showdown' ? showdownMode.getNetState() : null,
  });
}
function mpTracer(a, b, color) {
  const geometry = new THREE.BufferGeometry().setFromPoints([a, b]);
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
  const line = new THREE.Line(geometry, material);
  scene.add(line);
  setTimeout(() => {
    scene.remove(line);
    geometry.dispose();
    material.dispose();
  }, 100);
}
const HERO_NAMES = Object.fromEntries(Object.entries(HEROES).map(([k,h]) => [k,h.name]));
function mpMessage(m, net) {
  if (!link || net !== link.net) return;
  if (!mp && !['welcome', 'full', 'paired', 'hello', 'left', 'mode', 'room', 'playerLeft', 'startMatch'].includes(m.t)) return;
  const senderRemote = (m.from && remotes.get(m.from)) || remote;
  if (m.t === 'welcome') {
    link.id = m.id || 'p1';
    link.hostId = m.hostId || link.id;
    link.team = m.team;
    link.name = savedPlayerName || m.name || 'Игрок';
    link.ips = m.ips || [];
    link.port = m.port || location.port || '5173';
    link.players = Array.isArray(m.players) ? m.players : [];
    if (link.id !== link.hostId) {
      applyFriendRoomSettings(m);
    } else {
      // Push host's selected main-menu mode, map & bot setting to the room right away.
      link.net.send({ t: 'hello', hero: friendHero, mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
    }
    link.teamBots = m.teamBots && typeof m.teamBots === 'object' ? { blue: Number(m.teamBots.blue) || 0, red: Number(m.teamBots.red) || 0 } : { blue: 0, red: 0 };
    link.teamBotHeroes = m.teamBotHeroes && typeof m.teamBotHeroes === 'object' ? { blue: Array.isArray(m.teamBotHeroes.blue) ? [...m.teamBotHeroes.blue] : [], red: Array.isArray(m.teamBotHeroes.red) ? [...m.teamBotHeroes.red] : [] } : { blue: [], red: [] };
    if (Number.isFinite(m.sdBots)) link.sdBots = Number(m.sdBots);
    const nameInput = document.querySelector('#lobbyName');
    if (nameInput) nameInput.value = link.name;
    if (savedPlayerName) link.net.send({ t: 'name', name: savedPlayerName });
    renderLobbyRoom();
  } else if (m.t === 'full') {
    lobbyShow(
      m.reason === 'started' ? 'МАТЧ УЖЕ ИДЁТ' : 'ЛОББИ ЗАПОЛНЕНО',
      m.reason === 'started'
        ? 'В этой комнате матч уже начался. Дождитесь окончания или откройте новую комнату.'
        : 'В комнате уже 4 игрока (максимум 2 на 2). Попробуйте позже.',
      [],
    );
  } else if (m.t === 'paired') {
    link.paired = true;
    link.net.send({ t: 'hello', hero: friendHero, mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
  } else if (m.t === 'room') {
    if (mp) return;
    link.hostId = m.hostId || link.hostId;
    link.players = Array.isArray(m.players) ? m.players : [];
    if (m.teamBots && typeof m.teamBots === 'object') {
      link.teamBots = { blue: Number(m.teamBots.blue) || 0, red: Number(m.teamBots.red) || 0 };
    }
    if (m.teamBotHeroes && typeof m.teamBotHeroes === 'object') {
      link.teamBotHeroes = { blue: Array.isArray(m.teamBotHeroes.blue) ? [...m.teamBotHeroes.blue] : [], red: Array.isArray(m.teamBotHeroes.red) ? [...m.teamBotHeroes.red] : [] };
    }
    if (Number.isFinite(m.sdBots)) link.sdBots = Number(m.sdBots);
    const me = link.players.find((p) => p.id === link.id);
    if (me) {
      link.team = me.team;
      link.name = me.name;
    }
    if (link.id !== link.hostId) {
      applyFriendRoomSettings(m);
    }
    link.ready = link.players.length >= 2;
    renderLobbyRoom();
  } else if (m.t === 'hello') {
    if (mp) return;
    link.remoteHero = m.hero;
    if (link.id !== link.hostId) {
      applyFriendRoomSettings(m);
    }
    renderLobbyRoom();
  } else if (m.t === 'mode') {
    if (mp) return;
    applyFriendRoomSettings(m);
    renderLobbyRoom();
  } else if (m.t === 'startMatch') {
    if (mp) return;
    beginMatch(m);
  } else if (m.t === 'playerLeft') {
    link.hostId = m.hostId || link.hostId;
    link.players = Array.isArray(m.players) ? m.players : [];
    if (m.teamBots && typeof m.teamBots === 'object') {
      link.teamBots = { blue: Number(m.teamBots.blue) || 0, red: Number(m.teamBots.red) || 0 };
    }
    if (m.teamBotHeroes && typeof m.teamBotHeroes === 'object') {
      link.teamBotHeroes = { blue: Array.isArray(m.teamBotHeroes.blue) ? [...m.teamBotHeroes.blue] : [], red: Array.isArray(m.teamBotHeroes.red) ? [...m.teamBotHeroes.red] : [] };
    }
    if (Number.isFinite(m.sdBots)) link.sdBots = Number(m.sdBots);
    if (!mp) {
      link.ready = link.players.length >= 2;
      renderLobbyRoom();
      return;
    }
    const dropped = remotes.get(m.id);
    if (dropped) {
      if (!isGuest() && gameMode === 'gemgrab') gemGrab.onRemoteDied(dropped.id, dropped.eye);
      dropped.dispose?.();
      remotes.delete(m.id);
      syncPrimaryRemote();
    }
    if (started && !ended) {
      notify(`${(m.name || 'ИГРОК').toUpperCase()} ВЫШЕЛ ИЗ БОЯ`);
      if (m.wasHost) {
        notify('ХОСТ ОТКЛЮЧИЛСЯ — МАТЧ ЗАВЕРШЁН');
        endGame(false, 'left', true);
      }
    }
  } else if (m.t === 'left') {
    if (mp && started && !ended) {
      notify('СОПЕРНИКИ ВЫШЛИ');
      endGame(true, 'left', true);
    } else if (!mp && link.team) {
      link.ready = false;
      renderLobbyRoom();
    }
  } else if (m.t === 's') {
    if (senderRemote && senderRemote !== EMPTY_REMOTE) senderRemote.setState(m.p);
    if(Array.isArray(m.u))turrets.applyState(m.u);
    if(m.gg && gameMode === 'gemgrab') gemGrab.applyNetState(m.gg);
    if(m.bt && gameMode === 'bounty') bountyMode.applyNetState(m.bt);
    if(m.db && gameMode === 'destraball') destraballMode.applyNetState(m.db);
    if(m.hz && gameMode === 'hotzone') hotzoneMode.applyNetState(m.hz);
    if(m.vl && gameMode === 'volley') volleyMode.applyNetState(m.vl);
    if(m.gs && gameMode === 'giftsteal') giftMode.applyNetState(m.gs);
    if(m.sd && gameMode === 'showdown') showdownMode.applyNetState(m.sd);
    roundLeft = m.r;
    const snapNowMs = performance.now();
    m.b.forEach((a, i) => {
      if (bots[i]) {
        bots[i].net = { x: a[0], y: a[1], z: a[2], ry: a[3], alive: !!a[4], hp: a[5],blind:a[6]||0,recovery:a[7]||0,confusion:a[8]||0,dg:a[9]||null,frost:a[10]||0,shield:a[11]||0 };
        if (!bots[i].snapBuf) bots[i].snapBuf = [];
        const sb = bots[i].snapBuf;
        const prev = sb[sb.length - 1];
        if (!a[4] || (prev && Math.hypot(a[0] - prev.x, a[2] - prev.z) > 6.5)) sb.length = 0;
        if (a[4]) {
          sb.push({ t: snapNowMs, x: a[0], y: a[1], z: a[2], ry: a[3], hp: a[5] });
          if (sb.length > 20) sb.shift();
        }
      }
    });
    if (started && gameMode !== 'gemgrab' && Array.isArray(m.g))
      m.g.forEach((h, i) => {
        const t = generators[i];
        if (t && h < t.health) damageTarget(t, t.health - h);
      });
    for (const a of m.sh) {
      const from = new THREE.Vector3(a[0], a[1], a[2]);
      mpTracer(from, new THREE.Vector3(a[3], a[4], a[5]), a[6] ? 0x5ab4ff : 0xff586a);
      sound('pistol', from, 0.8);
      addSoundPing(from.x, from.z, a[6] ? 'blue' : 'red', 40, 1.15);
    }
  } else if (m.t === 'sb' && Array.isArray(m.rows)) {
    scoreboard.clear();
    for (const row of m.rows) if (row?.uid) scoreboard.set(row.uid, row);
    if (document.querySelector('#scoreboard')?.classList.contains('open')) renderScoreboard();
  } else if (m.t === 'p') {
    if (senderRemote && senderRemote !== EMPTY_REMOTE) senderRemote.setState(m.p);
  } else if (m.t === 'shot') {
    if(!senderRemote || senderRemote === EMPTY_REMOTE || silentNetworkShot(senderRemote.hero,m.w))return;
    const from = new THREE.Vector3(...m.f), to = new THREE.Vector3(...m.e);
    if (m.w === 3) dualOrbTracer(from, to, senderRemote.team === 'blue' ? 0x38e8ff : 0xff7b3b);
    else mpTracer(from, to, senderRemote.team === 'blue' ? 0x6ed8ff : 0xff9a6e);
    sound(['pistol','rifle','sniper','pistol','shotgun','rifle','rifle','lmg','knife'][m.w] || 'pistol', from);
    senderRemote.shotFlash();
    addSoundPing(from.x, from.z, senderRemote.team, 44, 1.25);
    alertBots(senderRemote.eye, [22,30,38,22,32,28,34,34,4,28,0][m.w] || 22, senderRemote.team, senderRemote.foeToken);
  } else if (m.t === 'dmg') {
    if (started && !ended && !transit.active) {
      // Never let untargeted teammate ability damage hit allies in 2v2!
      if (!m.to && m.by === 'player' && senderRemote && senderRemote.team === myTeam()) return;
      if (m.kf) lastHitMeta = m.kf;
      if (m.botUid) {
        lastDamagerId = m.botUid;
        myDamagers.set(m.botUid, (myDamagers.get(m.botUid) || 0) + (Number(m.n) || 0));
      } else if (m.from && m.by === 'player') {
        lastDamagerId = m.from;
        myDamagers.set(m.from, (myDamagers.get(m.from) || 0) + (Number(m.n) || 0));
      }
      hurtPlayer(m.n, m.by);
      if (Array.isArray(m.kb) && m.kb.length === 3 && m.kb.every(Number.isFinite) && hp > 0 && deadT <= 0) {
        dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
        const [kx, ky, kz] = m.kb;
        vy = onGround ? Math.min(28, ky) : Math.min(28, Math.max(vy, 0) * 0.35 + ky);
        onGround = false;
        blastVel.x += kx;
        blastVel.z += kz;
      }
      if (m.slow && (senderRemote?.hero === 'nova' || m.by === 'nova_ult' || m.by === 'icemage_ult' || m.by === 'tesak_hook' || senderRemote?.hero === 'tesak')) {
        const sDur = Math.min(5, m.slow);
        ability.slow = Math.max(ability.slow, sDur);
        if (m.by === 'icemage_ult') {
          frostSlowTime = Math.max(frostSlowTime, sDur);
          notify('ЗАМОРОЗКА · ГИГАНТСКИЙ СНЕЖОК!');
        } else if (m.by === 'tesak_hook') {
          notify('ОГЛУШЕНИЕ · АППЕРКОТ ТЕСАКА (3 С)!');
        }
        updateStatusHud();
      }
      if ((m.slow || m.stun) && m.by === 'skye_wolf') {
        // Unified stun mechanic: halves movement & fire rate (NOT total freeze!).
        ability.slow = Math.max(ability.slow, Math.min(4, m.slow || m.stun));
        notify('ОГЛУШЕНИЕ · ВОЛК СКАЙ!');
        updateStatusHud();
      } else if (m.stun && (senderRemote?.hero === 'barrel' || m.kf?.weapon === 'БОЧОНОК-ТАРАН')) {
        const sDur = Math.min(3, m.stun);
        kuferStunTime = Math.max(kuferStunTime, sDur);
        ability.slow = Math.max(ability.slow, sDur);
        notify('ОГЛУШЕНИЕ · БОЧОНОК-ТАРАН (1 С)!');
        updateStatusHud();
      }
    }
  } else if (m.t === 'kf') {
    if (m.ev) killfeed.push(m.ev);
  } else if (m.t === 'died') {
    if (senderRemote?.g?.position) kuferAgent.registerCorpse(senderRemote.g.position, senderRemote.team || 'red');
    if (!isGuest() && gameMode === 'gemgrab' && senderRemote?.eye) {
      gemGrab.onRemoteDied(senderRemote.id || m.from, senderRemote.eye);
    }
    const iKilled = !m.killerId ? (senderRemote?.team !== myTeam()) : (m.killerId === myId());
    if (iKilled && (m.by === 'player' || m.by === 'turret')) {
      if (hero === '6luX4' && senderRemote && senderRemote !== EMPTY_REMOTE) {
        luxLastVictim = { hero: senderRemote.hero || 'jet', team: senderRemote.team || 'red', name: senderRemote.name || HEROES[senderRemote.hero]?.name || 'ИГРОК' };
      }
      creditKill(false, true);
      sound('kill');
    }
    if (!isGuest()) {
      if (m.by === '6luX4' && senderRemote && senderRemote !== EMPTY_REMOTE) {
        const luxBot = bots.find((bb) => bb.heroBot === '6luX4' && bb.team !== senderRemote.team);
        if (luxBot) {
          luxBot.luxLastVictim = { hero: senderRemote.hero || 'jet', team: senderRemote.team || 'red', name: senderRemote.name || HEROES[senderRemote.hero]?.name || 'ИГРОК' };
          luxBot.qCharge?.add(3);
          if (!(luxBot.luxDisguiseTime > 0)) luxBot.xCharge?.add(3);
        }
      }
      const kIsBot = typeof m.killerId === 'string' && m.killerId.startsWith('bot_');
      const kRem = m.killerId === myId() ? null : (m.killerId && remotes.get(m.killerId));
      const kTeam = m.killerId === myId() ? myTeam() : (kRem?.team || (senderRemote?.team === 'blue' ? 'red' : 'blue'));
      recordKillAndAssists({
        killerUid: (m.by === 'player' || m.by === 'turret' || kIsBot) ? (m.killerId || null) : null,
        killerTeam: kTeam,
        victimUid: m.from,
        victimTeam: senderRemote?.team || 'red',
        assistUids: Array.isArray(m.assists) ? m.assists : [],
      });
    }
  } else if (m.t === 'hb') {
    if (isGuest()) return;
    const b = bots[m.i];
    if (b && Array.isArray(m.kb) && m.kb.length === 3 && m.kb.every(Number.isFinite)) {
      dropDestraBallFor(`bot_${b.index}`, b.g.position.x, b.g.position.z);
      b.jumpVy = Math.max(b.jumpVy || 0, Math.min(28, m.kb[1]));
      b.blastVx = (b.blastVx || 0) + m.kb[0];
      b.blastVz = (b.blastVz || 0) + m.kb[2];
    }
    if (b && m.slow && (senderRemote?.hero === 'nova' || senderRemote?.hero === 'skye' || senderRemote?.hero === 'icemage' || senderRemote?.hero === 'tesak')) {
      const sDur = Math.min(5, m.slow);
      b.slowTime = Math.max(b.slowTime || 0, sDur);
      if (senderRemote?.hero === 'icemage') b.frostTime = Math.max(b.frostTime || 0, sDur);
      b.stunColor = senderRemote?.hero === 'skye' ? 0x34d399 : (senderRemote?.hero === 'icemage' || senderRemote?.hero === 'tesak') ? 0x38d9ff : 0xb86bff;
    }
    if (b && m.stun) { b.slowTime = Math.max(b.slowTime || 0, Math.min(4, m.stun)); b.stunColor = 0x34d399; }
    if (b && (b.team !== senderRemote?.team || soloAgents.isRemoteDisoriented()) && hurtBot(b, m.n, new THREE.Vector3(...m.d), new THREE.Vector3(...m.from), false, m.from, senderRemote?.team)) {
      mpSend({ t: 'kill', to: m.from, head: m.head, victimHero: b.heroBot || 'soldier', victimTeam: b.team || 'blue', victimName: b.heroBot ? (HEROES[b.heroBot]?.name || b.heroBot) : `Бот #${b.index + 1}` });
      const km = m.kf || { weapon: 'ОРУЖИЕ', mods: { head: !!m.head } };
      pushKillEvent({ killer: HEROES[senderRemote?.hero]?.name || senderRemote?.name || 'ИГРОК', killerTeam: senderRemote?.team || 'red', victim: 'БОТ', victimTeam: b.team || 'blue', ...km });
    }
  } else if (m.t === 'kill') {
    if (hero === '6luX4' && m.victimHero) {
      luxLastVictim = { hero: m.victimHero, team: m.victimTeam || (myTeam() === 'blue' ? 'red' : 'blue'), name: m.victimName || HEROES[m.victimHero]?.name || 'БОТ' };
    }
    creditKill(m.head);
    sound('kill');
  } else if (m.t === 'hg') {
    if (isGuest() || gameMode === 'gemgrab') return;
    const t = generators[m.i];
    if (t && t.enemy === (senderRemote?.team === 'blue')) damageTarget(t, m.n);
  } else if (m.t === 'ability') {
    if(m.h==='pulse'&&senderRemote?.hero==='pulse'&&senderRemote?.alive&&!isGuest())beginBotHeal();
    if (m.h === 'ricochetE' && Array.isArray(m.p) && m.p.length === 3) {
      const rp = new THREE.Vector3(...m.p);
      sound('boost', rp, 0.9);
      fx.sparks(rp, null, 'heal', 18, 4.4);
      fx.flash(rp, 0x38bdf8, 2.2, 0.35);
      if (senderRemote) addSoundPing(m.p[0], m.p[2], senderRemote.team, 36, 1.15);
    }
    if (Q_HEROES.includes(m.h) && Array.isArray(m.p) && m.p.length === 3 && m.p.every(Number.isFinite)) {
      abilityVisual(m.h, new THREE.Vector3(...m.p), !!m.u);
      if (senderRemote) addSoundPing(m.p[0], m.p[2], senderRemote.team, 36, 1.15);
    }
  } else if(m.t==='agentCast'){
    if(!senderRemote?.alive||m.h!==senderRemote.hero||!validAgentCast(m.h,m.p,senderRemote.eye.toArray(),7))return;
    if(m.h==='milli')soloAgents.receiveSmoke(m.p,senderRemote.team);
    else if(m.h==='6luX4')soloAgents.receiveMask(m.p,senderRemote.team);
  } else if(m.t==='bibiBubble'&&Array.isArray(m.p)&&Array.isArray(m.v)){
    brawlAgents.receiveBubble(m.p,m.v,senderRemote.team);
  } else if(m.t==='barleyMolotov'&&Array.isArray(m.s)&&Array.isArray(m.e)){
    brawlAgents.receiveMolotov(m.s,m.e,senderRemote.team,Number.isFinite(m.sc)?m.sc:1);
  } else if(m.t==='barleySlow'&&Array.isArray(m.s)&&Array.isArray(m.e)){
    brawlAgents.receiveBarleySlow(m.s,m.e,senderRemote.team);
  } else if(m.t==='milliWall'&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&Number.isFinite(m.dx)&&Number.isFinite(m.dz)){
    soloAgents.receiveSmokeWall(m.x,m.z,m.dx,m.dz,senderRemote.team);
  } else if(m.t==='luxOrb'&&Array.isArray(m.p)&&Array.isArray(m.d)){
    soloAgents.receiveGravityOrb(m.p,m.d,senderRemote.team);
  } else if(m.t==='luxFlashSpawn'){
    soloAgents.receiveLuxFlashSpawn(m,senderRemote.team);
  } else if(m.t==='luxFlashRedirect'){
    soloAgents.receiveLuxFlashRedirect(m);
  } else if(m.t==='pullTo'&&Number.isFinite(m.x)&&Number.isFinite(m.z)){
    if (senderRemote?.team !== myTeam()) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      playerPull={x:m.x,z:m.z,speed:Number(m.speed)||19,time:0.45,kind:'bibi'};
    }
  } else if(m.t==='gravityPull'&&Number.isFinite(m.cx)&&Number.isFinite(m.cz)){
    if ((!m.to || m.to === myId()) && senderRemote?.team !== myTeam()) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      playerPull={x:m.cx,z:m.cz,speed:Number(m.speed)||16.25,time:Number(m.dur)||0.70,holdAtEnd:true,multi:!!m.multi,stunnedPeer:false,kind:'gravity'};
      notify('6luX4 · РОЗОВАЯ СТЯЖКА!');
    }
  } else if(m.t==='necroOrb'&&Array.isArray(m.p)&&Array.isArray(m.d)){
    necroAgent.receiveOrb(m.p,m.d,senderRemote.team,m.k||'necro',m.o||{});
  } else if(m.t==='necroSummon'&&Array.isArray(m.items)){
    necroAgent.receiveSummon(m.items,senderRemote.team);
  } else if(m.t==='necroUltZone'){
    necroAgent.receiveUltZone(m,senderRemote.team);
  } else if(m.t==='engStation'||m.t==='engStationHit'){
    engineerStations.receive({...m,team:senderRemote.team});
  } else if(m.t==='neonUlt'&&Array.isArray(m.p)&&Array.isArray(m.d)){
    heroUltimates.receiveNeonUlt(m.p,m.d,senderRemote.team);
  } else if(m.t==='neonStun'){
    if (senderRemote?.team !== myTeam()) { ability.slow=Math.max(ability.slow,4);notify('ОГЛУШЕНИЕ · ИМПУЛЬС NEON');updateStatusHud(); }
  } else if(m.t==='echoBeam'&&Array.isArray(m.o)&&Array.isArray(m.d)){
    heroUltimates.receiveEchoBeam(m.o,m.d);
  } else if(m.t==='voltFireball'&&Array.isArray(m.p)&&Array.isArray(m.v)){
    heroUltimates.receiveVoltFireball(m.p,m.v,senderRemote.team);
  } else if(m.t==='reynFrag'&&Array.isArray(m.p)&&Array.isArray(m.v)){
    heroUltimates.receiveFragGrenade(m.p,m.v,senderRemote.team);
  } else if(m.t==='novaSmoke'&&Array.isArray(m.p)&&Array.isArray(m.v)){
    heroUltimates.receiveNovaSmoke(m.p,m.v,senderRemote.team);
  } else if (m.t === 'kuferSmoke' && Array.isArray(m.p) && Array.isArray(m.v)) {
    kuferAgent.receiveSmoke(m.p, m.v, senderRemote.team);
  } else if (m.t === 'kuferTrip' && Array.isArray(m.p) && Array.isArray(m.v) && Array.isArray(m.perp)) {
    kuferAgent.receiveTripwire(m, senderRemote.team);
  } else if (m.t === 'kuferAnchorHit' && typeof m.id === 'string' && Number.isFinite(m.n)) {
    kuferAgent.receiveAnchorHit(m.id, m.side, m.n);
  } else if (m.t === 'kuferHatUlt') {
    kuferAgent.receiveHatUlt(m, senderRemote.team);
  } else if (m.t === 'skyeHawk') {
    skyeAgent.receiveHawk(m);
  } else if (m.t === 'skyeWolf') {
    skyeAgent.receiveWolf(m);
  } else if (m.t === 'skyeJelly') {
    skyeAgent.receiveJelly(m, senderRemote.team);
  } else if (m.t === 'bushDmg') {
    if (gameMode === 'gemgrab') gemGrab.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'bounty') bountyMode.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'destraball') destraballMode.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'hotzone') hotzoneMode.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'volley') volleyMode.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'giftsteal') giftMode.receiveBushDamage(m.ids, m.n);
    else if (gameMode === 'showdown') showdownMode.receiveBushDamage(m.ids, m.n);
  } else if (m.t === 'sdBoxDmg') {
    if (!isGuest() && gameMode === 'showdown') showdownMode.receiveBoxDamage(m.id, m.n);
  } else if (m.t === 'sdCubePick') {
    if (!isGuest() && gameMode === 'showdown') showdownMode.receiveCubePickup(m.from || senderRemote?.id, m.id);
  } else if (m.t === 'sdElim') {
    if (!isGuest() && gameMode === 'showdown') showdownMode.onFighterEliminated(m.uid || m.from, Number(m.x) || 0, Number(m.z) || 0);
  } else if (m.t === 'returnLobby') {
    if (mp) returnToNetworkLobby(true);
  } else if (m.t === 'sdEnd') {
    if (gameMode === 'showdown' && !ended) {
      const won = m.winnerUid === localUid();
      const specHud = document.querySelector('#spectatorHud');
      if (specHud) specHud.style.display = 'none';
      endGame(won, 'showdown', true, won ? '🏆 #1 МЕСТО! ПОБЕДА В СТОЛКНОВЕНИИ!' : `Вы заняли #${sdMyPlacement || 2} место · Победитель: ${m.winnerName || 'Боец'}`);
    }
  } else if (m.t === 'giftThrow') {
    if (!isGuest() && gameMode === 'giftsteal') giftMode.receiveGiftThrow(m.from || senderRemote?.id, m);
  } else if (m.t === 'ballKick') {
    if (!isGuest() && gameMode === 'destraball') destraballMode.receiveBallKick(m.from || senderRemote?.id, m);
  } else if (m.t === 'ballDrop') {
    if (!isGuest() && gameMode === 'destraball') destraballMode.receiveBallDrop(m.from || senderRemote?.id, m);
  } else if (m.t === 'hzSpring') {
    if (gameMode === 'hotzone') hotzoneMode.receiveSpringTrigger(m.idx);
  } else if (m.t === 'bountyTp') {
    if (gameMode === 'bounty') bountyMode.receiveBountyTp(m.seq);
  } else if (m.t === 'modePickup') {
    if (!isGuest()) {
      if (m.mode === 'destraball' && gameMode === 'destraball') destraballMode.receivePickup(m.idx);
      else if (m.mode === 'bounty' && gameMode === 'bounty') bountyMode.receivePickup(m.idx);
      else if (m.mode === 'gemgrab' && gameMode === 'gemgrab') gemGrab.receivePickup(m.idx);
      else if (m.mode === 'hotzone' && gameMode === 'hotzone') hotzoneMode.receivePickup(m.idx);
    }
  } else if (m.t === 'dinoSticks') {
    dinodedAgent.receiveSticks(m, senderRemote.team);
  } else if (m.t === 'dinoBarrel') {
    dinodedAgent.receiveBarrel(m, senderRemote.team);
  } else if (m.t === 'dinoUlt') {
    dinodedAgent.receiveUlt(m, senderRemote.team);
  } else if (m.t === 'dinoChicken' || m.t === 'dinoChickenHit') {
    dinodedChicken.receive(m, senderRemote?.team, senderRemote);
  } else if (m.t === 'iceOrb') {
    icemageAgent.receiveOrb(m, senderRemote.team);
  } else if (m.t === 'iceSkis' && senderRemote) {
    senderRemote.iceSkiTime = Math.max(senderRemote.iceSkiTime || 0, Number(m.dur) || ICEMAGE_SKIS_DURATION);
  } else if (m.t === 'bibiSwing') {
    senderRemote?.triggerBibiSwing?.(m.dir, m.dur);
  } else if (m.t === 'tesakHook') {
    if (m.kind === 'pull' && m.to === myId() && Number.isFinite(m.x) && Number.isFinite(m.z)) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      playerPull = { x: m.x, z: m.z, speed: 32, time: 0.65, kind: 'hook' };
      notify('ТЕСАК ПРИТЯГИВАЕТ ВАС КРЮКОМ!');
    } else {
      tesakAgent.receiveHook(m);
    }
  } else if (m.t === 'tesakUltSlam') {
    tesakAgent.receiveUltSlam(m);
  } else if (m.t === 'alchDrop') {
    alchemistAgent.receiveDroplet(m, senderRemote.team);
  } else if (m.t === 'alchWall') {
    alchemistAgent.receiveSmokeWall(m, senderRemote.team);
  } else if (m.t === 'alchEffect') {
    if (!m.to || m.to === myId()) alchemistAgent.receiveEffect(m);
  } else if (m.t === 'alchPotionThrow') {
    alchemistAgent.receivePotionThrow(m, senderRemote.team);
  } else if (m.t === 'alchEPotionThrow') {
    alchemistAgent.receiveEPotionThrow(m, senderRemote.team);
  } else if (m.t === 'alchPotionPick') {
    alchemistAgent.receivePotionPick(m);
  } else if (m.t === 'mortisTp') {
    mortisAgent.receiveTpFx?.(m);
  } else if (m.t === 'mortisSpin') {
    mortisAgent.receiveShovelSpin(m);
  } else if (m.t === 'mortisBats') {
    mortisAgent.receiveBatSwarm(m);
  } else if (m.t === 'barrelShield') {
    barrelAgent.receiveShield(senderRemote, Number(m.dur) || 3.0);
  } else if (m.t === 'barrelRage') {
    barrelAgent.receiveRage(senderRemote, Number(m.dur) || 6.0);
  } else if (m.t === 'barrelRoll') {
    senderRemote?.triggerBarrelRoll?.(Number(m.dur) || 0.78);
    sound('neonSlide', senderRemote?.g?.position || camera.position, 0.85);
  } else if (m.t === 'fadeProwler') {
    fadeAgent.receiveProwler(m, senderRemote?.team);
  } else if (m.t === 'fadeProwlerDir') {
    fadeAgent.receiveProwlerDir(m);
  } else if (m.t === 'fadeProwlerDmg') {
    fadeAgent.receiveProwlerDmg(m);
  } else if (m.t === 'fadeProwlerBite') {
    if (!m.to || m.to === myId()) fadeAgent.receiveProwlerBite(m);
  } else if (m.t === 'fadeOrb') {
    fadeAgent.receiveOrb(m, senderRemote?.team);
  } else if (m.t === 'fadeSeizeHit') {
    if (!m.to || m.to === myId()) fadeAgent.receiveSeizeHit(m, senderRemote?.team);
  } else if (m.t === 'fadeHauntDestroy') {
    fadeAgent.receiveHauntDestroy(m);
  } else if (m.t === 'fortuneCards') {
    fortuneAgent.receiveCards(m, senderRemote?.team);
  } else if (m.t === 'fortuneUlt') {
    fortuneAgent.receiveUlt(m, senderRemote?.team);
  } else if (m.t === 'fortuneUltCancel') {
    fortuneAgent.receiveUltCancel(m);
  } else if (m.t === 'fortuneVortex') {
    fortuneAgent.receiveVortex(m, senderRemote?.team);
  } else if (m.t === 'brockRocket') {
    brockAgent.receiveRocket(m, senderRemote?.team);
  } else if (m.t === 'brockJump') {
    brockAgent.receiveJump(m, senderRemote?.team);
  } else if (m.t === 'brockUlt') {
    brockAgent.receiveUlt(m, senderRemote?.team, senderRemote);
  } else if (m.t === 'pandaOrb' || m.t === 'pandaPortal' || m.t === 'pandaBear') {
    pandaAgent.receive(m, senderRemote?.team);
  } else if (m.t === 'wallBlast' && Array.isArray(m.p) && Number.isFinite(m.r)) {
    destroyWallsAt(new THREE.Vector3(Number(m.p[0]) || 0, Number(m.p[1]) || 1, Number(m.p[2]) || 0), Math.min(6, Math.max(0.5, Number(m.r))), false);
  } else if (m.t === 'fortuneVortexPull') {
    if (!m.to || m.to === myId()) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      const cx = Number(m.cx) || 0, cz = Number(m.cz) || 0;
      playerPull = { x: cx, z: cz, speed: 20, time: Number(m.dur) || 0.72, holdAtEnd: true, multi: !!m.multi, stunnedPeer: false, kind: 'gravity' };
      if (m.popUp && hp > 0 && deadT <= 0) {
        vy = Math.max(vy, 2.65);
        onGround = false;
        const odx = camera.position.x - cx, odz = camera.position.z - cz;
        const ol = Math.hypot(odx, odz) || 1;
        blastVel.x += (odx / ol) * 2.2;
        blastVel.z += (odz / ol) * 2.2;
      }
      const sDur = Math.min(3, Number(m.stun) || 1.5);
      kuferStunTime = Math.max(kuferStunTime, sDur);
      ability.slow = Math.max(ability.slow, sDur);
      notify('ГАДАЛКА · ФИОЛЕТОВАЯ ВОРОНКА (СТАН 1.5 С)!');
      updateStatusHud();
    }
  } else if (m.t === 'flareDash') {
    heroEAbilities.receiveFlareDash(m);
  } else if (m.t === 'reynBlueSmoke') {
    heroEAbilities.receiveReynBlueSmoke(m, senderRemote.team);
  } else if (m.t === 'bastionBarrier') {
    heroEAbilities.receiveBastionBarrier(m, senderRemote.team);
  } else if (m.t === 'pulsePillThrow') {
    heroEAbilities.receivePillThrow(m, m.team || senderRemote.team);
  } else if (m.t === 'pulsePillPick') {
    heroEAbilities.receivePillPick(m);
  } else if (m.t === 'voltRing') {
    heroEAbilities.receiveVoltRing(m);
  } else if (m.t === 'novaSector') {
    heroEAbilities2.receiveNovaSector(m, senderRemote.team);
  } else if (m.t === 'novaSectorHit') {
    if (!m.to || m.to === myId()) applyNovaSectorHitLocal(m);
  } else if (m.t === 'neonLaserBeam') {
    heroEAbilities2.receiveNeonLaserBeam(m);
  } else if (m.t === 'echoShock') {
    heroEAbilities2.receiveEchoShockArrow(m, senderRemote.team);
  } else if (m.t === 'engMineThrow') {
    heroEAbilities2.receiveMineThrow(m, senderRemote.team);
  } else if (m.t === 'engMineBoom') {
    heroEAbilities2.receiveMineBoom(m);
  } else if (m.t === 'milliPullTo' && Number.isFinite(m.x) && Number.isFinite(m.z)) {
    if ((!m.to || m.to === myId()) && senderRemote?.team !== myTeam()) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      const dist = Math.hypot(m.x - camera.position.x, m.z - camera.position.z);
      const dur = Math.max(0.25, Number(m.dur) || 0.42);
      playerPull = { x: m.x, z: m.z, speed: dist / dur, time: dur + 0.05, kind: 'milli' };
      notify('milli · ГРАВИ-ИМПУЛЬС!');
    }
  } else if (m.t === 'milliPullFx') {
    heroEAbilities2.receiveMilliPullFx(m);
  } else if (m.t === 'milliSlamFx') {
    heroEAbilities2.receiveMilliSlamFx(m);
  } else if (m.t === 'botAbility' && isGuest()) {
    const bt = m.team === 'blue' || m.team === 'red' ? m.team : 'blue';
    if (m.kind === 'molotov' && Array.isArray(m.s) && Array.isArray(m.e)) {
      brawlAgents.receiveMolotov(m.s, m.e, bt, 1);
    } else if (m.kind === 'barleySlow' && Array.isArray(m.s) && Array.isArray(m.e)) {
      brawlAgents.receiveBarleySlow(m.s, m.e, bt);
    } else if (m.kind === 'luxOrb' && Array.isArray(m.p) && Array.isArray(m.d)) {
      soloAgents.receiveGravityOrb(m.p, m.d, bt);
    } else if (m.kind === 'luxMask' && Array.isArray(m.p)) {
      soloAgents.receiveMask(m.p, bt);
      abilityVisual('6luX4', new THREE.Vector3(...m.p), true);
    } else if (m.kind === 'novaSmoke' && Array.isArray(m.p) && Array.isArray(m.e)) {
      heroUltimates.throwNovaSmokeAt(m.p, m.e, bt);
    } else if (m.kind === 'novaUlt' && Array.isArray(m.p)) {
      abilityVisual('nova', new THREE.Vector3(...m.p), true);
    } else if (m.kind === 'barleyUlt' && Array.isArray(m.p)) {
      const vp = new THREE.Vector3(...m.p);
      sound('barleyOvercharge', vp, 0.9);
      fx.flash(vp, 0xff6a1a, 1.6, 0.3);
    }
  } else if(m.t==='jetUlt'&&Array.isArray(m.items)){
    heroUltimates.receiveJetUlt(m.items,senderRemote.team);
  } else if(m.t==='jetMissileHit'&&typeof m.id==='string'&&Number.isFinite(m.n)){
    heroUltimates.receiveJetMissileHit(m.id,m.n);
  } else if(m.t==='boostPick'){
    tunnelBoost.consume();
  } else if (m.t === 'restoreBots') {
    // Legacy instant-heal/respawn requests are no longer supported.
  } else if(m.t==='turretThrow'){
    if(senderRemote?.hero==='engineer'&&senderRemote.alive&&typeof m.id==='string'&&m.id.length<100&&Array.isArray(m.p)&&Array.isArray(m.v)&&m.p.length===3&&m.v.length===3&&[...m.p,...m.v].every(Number.isFinite)&&new THREE.Vector3(...m.p).distanceTo(senderRemote.eye)<4&&new THREE.Vector3(...m.v).length()<40)turrets.receive({...m,team:senderRemote.team,deployed:false});
  } else if(m.t==='turretHit'){if(!isGuest()&&Number.isFinite(m.n)&&m.n>0&&m.n<=300)turrets.receive(m);
  } else if(m.t==='turretShot'){if(isGuest()&&Array.isArray(m.f)&&Array.isArray(m.e)&&m.f.length===3&&m.e.length===3&&[...m.f,...m.e].every(Number.isFinite))turrets.receive(m);
  } else if(m.t==='flashSpawn'){
    if(senderRemote?.hero==='soldier'&&senderRemote.alive&&typeof m.id==='string'&&m.id.length<100&&Array.isArray(m.p)&&Array.isArray(m.v)&&m.p.length===3&&m.v.length===3&&[...m.p,...m.v].every(Number.isFinite)&&new THREE.Vector3(...m.p).distanceTo(senderRemote.eye)<4&&new THREE.Vector3(...m.v).length()<20)flashbang.receive({...m,team:senderRemote.team,landed:false});
  } else if(m.t==='scanSpawn'){
    if(senderRemote?.hero==='echo'&&senderRemote.alive&&typeof m.id==='string'&&m.id.length<100&&Array.isArray(m.p)&&Array.isArray(m.v)&&m.p.length===3&&m.v.length===3&&[...m.p,...m.v].every(Number.isFinite)&&new THREE.Vector3(...m.p).distanceTo(senderRemote.eye)<4)expansion.receive({...m,team:senderRemote.team,landed:false});
  } else if(m.t==='scanHit'){if(Number.isFinite(m.n)&&m.n>0&&m.n<=200)expansion.receive(m);
  } else if (m.t === 'teleport') {
    if(senderRemote?.hero==='volt'&&Array.isArray(m.f)&&Array.isArray(m.p)&&m.f.length===3&&m.p.length===3&&m.f.every(Number.isFinite)&&m.p.every(Number.isFinite))senderRemote.startTransit(m.f,m.p,m.d);
  } else if (m.t === 'end') {
    if (isGuest()) {
      const iWon = m.reason === 'draw' ? false : m.winTeam ? m.winTeam === myTeam() : !!m.win;
      endGame(iWon, m.reason, true);
    }
  }
}
// ── Lobby: «ИГРАТЬ ОДНОМУ» keeps solo play, «СЕТЕВОЕ ЛОББИ (ДО 2×2)» opens a 2..4 player team-pick room. ──
const startBtn = document.querySelector('#start');
startBtn.textContent = 'ИГРАТЬ ОДНОМУ';
const friendBtn = document.createElement('button');
friendBtn.id = 'startFriend';
friendBtn.textContent = 'СЕТЕВОЕ ЛОББИ (ДО 2×2)';
startBtn.after(friendBtn);
const FRIEND_HEROES = Object.keys(HEROES);
const ALL_MP_MODES = ['hotzone', 'volley', 'giftsteal', 'showdown', 'destraball', 'gemgrab', 'bounty', 'classic'];
const MP_MODE_MAPS = {
  hotzone: [
    { id: 'map1', name: HZ_MAPS.map1?.name || 'Пружины' },
    { id: 'map2', name: HZ_MAPS.map2?.name || 'Параллельная игра' },
  ],
  volley: [
    { id: 'map1', name: VOLLEY_MAPS.map1?.name || 'Пляж' },
    { id: 'map2', name: VOLLEY_MAPS.map2?.name || 'Аркада' },
    { id: 'map3', name: VOLLEY_MAPS.map3?.name || 'Ядовитый каньон' },
  ],
  giftsteal: [
    { id: 'map1', name: 'Ледяная арена' },
  ],
  showdown: [
    { id: 'map1', name: SD_MAPS.map1?.name || 'Кислотные озёра' },
    { id: 'map2', name: SD_MAPS.map2?.name || 'Тысяча озёр' },
    { id: 'map3', name: SD_MAPS.map3?.name || 'Роковое кольцо' },
  ],
  destraball: [
    { id: 'map1', name: DESTRABALL_MAPS.map1?.name || 'Стадион' },
    { id: 'map2', name: DESTRABALL_MAPS.map2?.name || 'Перекрёсток' },
  ],
  gemgrab: [
    { id: 'map1', name: GEM_MAPS.map1?.name || 'Роковая шахта' },
    { id: 'map2', name: GEM_MAPS.map2?.name || 'Кристальный форт' },
  ],
  bounty: [
    { id: 'map1', name: BOUNTY_MAPS.map1?.name || 'Каньон' },
    { id: 'map2', name: BOUNTY_MAPS.map2?.name || 'Телепорты' },
  ],
  classic: [
    { id: 'map1', name: 'Frontline 01' },
  ],
};
let friendHero = 'jet';
let friendMode = 'showdown';
let friendMaps = { hotzone: 'map1', volley: 'map1', giftsteal: 'map1', showdown: 'map1', destraball: 'map1', gemgrab: 'map1', bounty: 'map1', classic: 'map1' };
function applyFriendRoomSettings(m) {
  if (!m || typeof m !== 'object') return;
  if (ALL_MP_MODES.includes(m.mode)) friendMode = m.mode;
  if (m.maps && typeof m.maps === 'object') {
    for (const mk of ALL_MP_MODES) {
      const validIds = (MP_MODE_MAPS[mk] || []).map((x) => x.id);
      if (validIds.includes(m.maps[mk])) friendMaps[mk] = m.maps[mk];
    }
  }
  if (typeof m.map === 'string') {
    const validIds = (MP_MODE_MAPS[friendMode] || []).map((x) => x.id);
    if (validIds.includes(m.map)) friendMaps[friendMode] = m.map;
  }
  if (['easy', 'medium', 'hard', 'off'].includes(m.bots)) friendBots = m.bots;
  if (HZ_MAPS[friendMaps.hotzone]) selectedHzMap = friendMaps.hotzone;
  if (DESTRABALL_MAPS[friendMaps.destraball]) selectedBallMap = friendMaps.destraball;
  if (VOLLEY_MAPS[friendMaps.volley]) selectedVolleyMap = friendMaps.volley;
  if (GEM_MAPS[friendMaps.gemgrab]) selectedGemMap = friendMaps.gemgrab;
  if (BOUNTY_MAPS[friendMaps.bounty]) selectedBountyMap = friendMaps.bounty;
  if (SD_MAPS[friendMaps.showdown]) selectedSdMap = friendMaps.showdown;
}
function getFriendMapName(mode = friendMode) {
  const list = MP_MODE_MAPS[mode] || [];
  const curId = friendMaps[mode] || 'map1';
  return (list.find((x) => x.id === curId) || list[0])?.name || 'Стандарт';
}
const lobby = document.createElement('div');
lobby.id = 'lobby';
lobby.className = 'overlay';
lobby.innerHTML =
  '<div class="card lobby-card"><div class="tag">FRONTLINE // СЕТЕВОЕ ЛОББИ · ДО 2×2 (МАКС. 4 ИГРОКА)</div><h1 id="lobbyTitle">ПОДКЛЮЧЕНИЕ…</h1><p id="lobbyText"></p><div class="lobby-teams" id="lobbyTeamsGrid"><div class="lobby-team-col blue"><div class="lobby-team-head"><span class="blueTxt">СИНЯЯ КОМАНДА</span><span id="blueCount">0 / 2</span></div><div id="blueTeamSlots" class="lobby-team-slots"></div><button type="button" id="joinBlueBtn" class="lobby-join-btn">ЗАЙТИ ЗА СИНИХ</button></div><div class="lobby-team-col red"><div class="lobby-team-head"><span class="redTxt">КРАСНАЯ КОМАНДА</span><span id="redCount">0 / 2</span></div><div id="redTeamSlots" class="lobby-team-slots"></div><button type="button" id="joinRedBtn" class="lobby-join-btn">ЗАЙТИ ЗА КРАСНЫХ</button></div></div><div id="sdMpLobby" style="display:none;margin:6px 0 10px"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#4ade80;margin-bottom:5px">СТОЛКНОВЕНИЕ · 10 ЯЧЕЕК (ИГРОКИ + БОТЫ СО СЛУЧАЙНЫМИ ГЕРОЯМИ)</div><div id="sdMpSlots" style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px"></div></div><div style="display:flex;gap:10px;align-items:center;margin:4px 0 8px"><label style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#a4dce0;white-space:nowrap">ВАШЕ ИМЯ:</label><input id="lobbyName" type="text" maxlength="18" placeholder="Игрок" style="flex:1;padding:6px 10px;border-radius:7px;border:1px solid rgba(148,163,184,.35);background:rgba(6,12,20,.85);color:#fff;font-size:13px"></div><div class="friend-hero-title">РЕЖИМ СЕТЕВОГО БОЯ</div><div id="friendModeChoices" class="diff-picker" style="justify-content:flex-start;flex-wrap:wrap;margin:0 0 8px"><button type="button" class="pause-diff-btn" data-friend-mode="hotzone">🎯 ЗАХВАТ ЗОНЫ</button><button type="button" class="pause-diff-btn" data-friend-mode="volley">🏐 ВОЛЕЙ-БОЙ</button><button type="button" class="pause-diff-btn" data-friend-mode="giftsteal">🎁 КРАЖА ПОДАРКОВ</button><button type="button" class="pause-diff-btn active" data-friend-mode="showdown">💀 СТОЛКНОВЕНИЕ</button><button type="button" class="pause-diff-btn" data-friend-mode="destraball">⚽ DESTRABALL</button><button type="button" class="pause-diff-btn" data-friend-mode="gemgrab">💎 ЗАХВАТ КРИСТАЛЛОВ</button><button type="button" class="pause-diff-btn" data-friend-mode="bounty">⭐ BOUNTY</button><button type="button" class="pause-diff-btn" data-friend-mode="classic">🔋 БАТАРЕИ</button></div><div class="friend-hero-title">КАРТА</div><div style="display:flex;gap:12px;align-items:flex-start;margin:0 0 8px"><div id="friendMapChoices" class="diff-picker" style="justify-content:flex-start;flex-wrap:wrap;margin:0;flex:1"></div><div class="mode-map-preview-wrap" style="flex-shrink:0"><canvas id="friendMapPreview" width="102" height="160" aria-label="Мини-карта выбранной карты"></canvas><small id="friendMapTitle"></small></div></div><div class="friend-hero-title">БОТЫ В СЕТЕВОМ БОЮ</div><div id="friendBotChoices" class="diff-picker" style="justify-content:flex-start;margin:0 0 8px"><button type="button" class="pause-diff-btn" data-friend-bots="easy">ЛЁГКИЕ</button><button type="button" class="pause-diff-btn" data-friend-bots="medium">СРЕДНИЕ</button><button type="button" class="pause-diff-btn" data-friend-bots="hard">СЛОЖНЫЕ</button><button type="button" class="pause-diff-btn active" data-friend-bots="off">БЕЗ БОТОВ</button></div><div class="friend-hero-title">ВАШ ПЕРСОНАЖ ДЛЯ СЕТЕВОГО БОЯ</div><div id="friendHeroChoices" class="friend-hero-choices"></div><small class="friend-hero-note">Собирайте лобби до 4 человек (1×1, 2×1 или 2×2 — максимум по 2 игрока в команде). Каждый сам выбирает команду и героя, а хост выбирает режим, карту и запускает матч для всех сразу.</small><div id="lobbyLinks"></div><div class="lobby-actions"><button id="lobbyGo" disabled>НАЧАТЬ МАТЧ</button><button id="lobbyCancel">НАЗАД</button></div></div>';
document.body.appendChild(lobby);
const friendModeChoices = document.querySelector('#friendModeChoices');
const friendMapChoices = document.querySelector('#friendMapChoices');
const friendBotChoices = document.querySelector('#friendBotChoices');
const isLobbyHost = () => !!(link && link.id && link.id === link.hostId);
function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function syncFriendModeUi() {
  const lockedForGuest = !!(link && link.id && link.id !== link.hostId);
  if (friendModeChoices) {
    for (const btn of friendModeChoices.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.friendMode === friendMode);
      btn.disabled = lockedForGuest;
      btn.style.opacity = lockedForGuest ? '0.65' : '1';
    }
  }
  if (friendMapChoices) {
    const mapsList = MP_MODE_MAPS[friendMode] || [];
    const curMapId = friendMaps[friendMode] || 'map1';
    friendMapChoices.innerHTML = mapsList
      .map((mpItem) => `<button type="button" class="pause-diff-btn${mpItem.id === curMapId ? ' active' : ''}" data-friend-map="${mpItem.id}">${escHtml(mpItem.name)}</button>`)
      .join('');
    for (const btn of friendMapChoices.querySelectorAll('button')) {
      btn.disabled = lockedForGuest;
      btn.style.opacity = lockedForGuest ? '0.65' : '1';
      btn.onclick = () => {
        if (!isLobbyHost()) return;
        const mapId = btn.dataset.friendMap;
        friendMaps[friendMode] = mapId;
        if (friendMode === 'hotzone' && HZ_MAPS[mapId]) selectedHzMap = mapId;
        if (friendMode === 'destraball' && DESTRABALL_MAPS[mapId]) selectedBallMap = mapId;
        if (friendMode === 'volley' && VOLLEY_MAPS[mapId]) selectedVolleyMap = mapId;
        if (friendMode === 'gemgrab' && GEM_MAPS[mapId]) selectedGemMap = mapId;
        if (friendMode === 'bounty' && BOUNTY_MAPS[mapId]) selectedBountyMap = mapId;
        if (friendMode === 'showdown' && SD_MAPS[mapId]) selectedSdMap = mapId;
        renderLobbyRoom();
        if (link && !mp) link.net.send({ t: 'mode', mode: friendMode, map: mapId, maps: { ...friendMaps }, bots: friendBots });
      };
    }
  }
  if (friendBotChoices) {
    for (const btn of friendBotChoices.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.friendBots === friendBots);
      btn.disabled = lockedForGuest;
      btn.style.opacity = lockedForGuest ? '0.65' : '1';
    }
  }
  const fCv = document.querySelector('#friendMapPreview');
  const fTitle = document.querySelector('#friendMapTitle');
  if (fCv) renderModeMapPreview(fCv, fTitle, friendMode, friendMaps[friendMode] || 'map1');
}
function renderLobbyRoom() {
  if (!link) return;
  const players = Array.isArray(link.players) ? link.players : [];
  const bluePs = players.filter((p) => p.team === 'blue');
  const redPs = players.filter((p) => p.team === 'red');
  const tb = link.teamBots || { blue: 0, red: 0 };
  const tbh = link.teamBotHeroes || { blue: [], red: [] };
  const MP_BOT_HERO_OPTIONS = [
    { id: 'nova', name: 'Нова' },
    { id: 'bibi', name: 'Биби' },
    { id: 'barley', name: 'Барлей' },
    { id: '6luX4', name: '6luX4' },
    { id: 'pulse', name: 'Пульс' },
  ];
  const hostNow = isLobbyHost();
  const renderSlots = (list, team) => {
    const out = [];
    const botN = Math.max(0, Math.min(3 - list.length, Number(tb[team]) || 0));
    for (let i = 0; i < 3; i++) {
      const p = list[i];
      if (p) {
        const isMe = p.id === link.id;
        const isH = p.id === link.hostId;
        const heroLbl = HERO_NAMES[p.hero] || 'ДЖЕТ';
        out.push(`<div class="lobby-slot${isMe ? ' me' : ''}"><span><b>${escHtml(p.name || p.id)}</b>${isMe ? ' (вы)' : ''}${isH ? '<span class="lobby-host-tag">★ ХОСТ</span>' : ''}</span><span class="lobby-slot-hero">${escHtml(heroLbl)}</span></div>`);
      } else if (i < list.length + botN) {
        const botIdx = i - list.length;
        const curH = (tbh[team] && tbh[team][botIdx]) || MP_BOT_HERO_OPTIONS[botIdx % MP_BOT_HERO_OPTIONS.length].id;
        const curName = MP_BOT_HERO_OPTIONS.find((x) => x.id === curH)?.name || curH;
        const selHtml = hostNow
          ? `<select class="lobby-bot-hero-sel" data-bot-team="${team}" data-bot-idx="${botIdx}" style="background:#0c1726;color:#d8f6f8;border:1px solid rgba(148,163,184,.4);border-radius:5px;padding:2px 4px;font-size:11px;margin-right:4px">${MP_BOT_HERO_OPTIONS.map((o) => `<option value="${o.id}"${o.id === curH ? ' selected' : ''}>${o.name}</option>`).join('')}</select><button type="button" class="lobby-slot-del" data-bot-del="${team}" title="Убрать бота">×</button>`
          : `<span class="lobby-slot-hero">${escHtml(curName)}</span>`;
        out.push(`<div class="lobby-slot bot"><span><b>🤖 Бот ${botIdx + 1}</b></span><span style="display:flex;align-items:center">${selHtml}</span></div>`);
      } else {
        out.push(`<div class="lobby-slot empty"><span>Свободный слот</span>${hostNow ? `<button type="button" class="lobby-slot-add" data-bot-add="${team}" title="Добавить бота в команду">+</button>` : ''}</div>`);
      }
    }
    return out.join('');
  };
  const blueSlotsEl = document.querySelector('#blueTeamSlots');
  const redSlotsEl = document.querySelector('#redTeamSlots');
  if (blueSlotsEl) blueSlotsEl.innerHTML = renderSlots(bluePs, 'blue');
  if (redSlotsEl) redSlotsEl.innerHTML = renderSlots(redPs, 'red');
  const isSdLobby = friendMode === 'showdown';
  const teamsGridEl = document.querySelector('#lobbyTeamsGrid');
  const sdMpWrap = document.querySelector('#sdMpLobby');
  if (teamsGridEl) teamsGridEl.style.display = isSdLobby ? 'none' : 'grid';
  if (sdMpWrap) sdMpWrap.style.display = isSdLobby ? 'block' : 'none';
  const sdBotCount = Math.max(0, Math.min(10 - players.length, Number.isFinite(link.sdBots) ? link.sdBots : 7));
  if (isSdLobby) {
    const sdSlotsEl = document.querySelector('#sdMpSlots');
    if (sdSlotsEl) {
      const cells = [];
      for (let i = 0; i < 10; i++) {
        if (i < players.length) {
          const p = players[i];
          const isMe = p.id === link.id;
          cells.push(`<div class="lobby-slot${isMe ? ' me' : ''}" style="padding:4px 6px;font-size:11px"><span><b>${escHtml(p.name || p.id)}</b>${isMe ? ' (вы)' : ''}</span></div>`);
        } else if (i < players.length + sdBotCount) {
          const bIdx = i - players.length + 1;
          cells.push(`<div class="lobby-slot bot" style="padding:4px 6px;font-size:11px"><span><b>🤖 Бот ${bIdx}</b></span>${hostNow ? '<button type="button" class="lobby-slot-del" data-sd-mp-del="1" title="Убрать бота">×</button>' : ''}</div>`);
        } else {
          cells.push(`<div class="lobby-slot empty" style="padding:4px 6px;font-size:11px"><span>Свободно</span>${hostNow ? '<button type="button" class="lobby-slot-add" data-sd-mp-add="1" title="Добавить бота">+</button>' : ''}</div>`);
        }
      }
      sdSlotsEl.innerHTML = cells.join('');
      sdSlotsEl.querySelectorAll('[data-sd-mp-add]').forEach((b) => {
        b.onclick = () => { if (link && !mp && isLobbyHost()) link.net.send({ t: 'sdBot', delta: 1 }); };
      });
      sdSlotsEl.querySelectorAll('[data-sd-mp-del]').forEach((b) => {
        b.onclick = () => { if (link && !mp && isLobbyHost()) link.net.send({ t: 'sdBot', delta: -1 }); };
      });
    }
  }
  document.querySelectorAll('.lobby-bot-hero-sel').forEach((sel) => {
    sel.onchange = () => {
      if (link && !mp && isLobbyHost()) {
        link.net.send({ t: 'teamBotHero', team: sel.dataset.botTeam, index: Number(sel.dataset.botIdx), hero: sel.value });
      }
    };
  });
  document.querySelectorAll('[data-bot-add]').forEach((btn) => {
    btn.onclick = () => { if (link && !mp && isLobbyHost()) link.net.send({ t: 'teamBot', team: btn.dataset.botAdd, delta: 1 }); };
  });
  document.querySelectorAll('[data-bot-del]').forEach((btn) => {
    btn.onclick = () => { if (link && !mp && isLobbyHost()) link.net.send({ t: 'teamBot', team: btn.dataset.botDel, delta: -1 }); };
  });
  const blueTotal = bluePs.length + (Number(tb.blue) || 0);
  const redTotal = redPs.length + (Number(tb.red) || 0);
  const bcEl = document.querySelector('#blueCount');
  const rcEl = document.querySelector('#redCount');
  if (bcEl) bcEl.textContent = `${blueTotal} / 3`;
  if (rcEl) rcEl.textContent = `${redTotal} / 3`;
  const joinBlue = document.querySelector('#joinBlueBtn');
  const joinRed = document.querySelector('#joinRedBtn');
  if (joinBlue) {
    joinBlue.disabled = link.team === 'blue' || bluePs.length >= 2;
    joinBlue.textContent = link.team === 'blue' ? 'ВЫ В СИНЕЙ КОМАНДЕ' : bluePs.length >= 2 ? 'МЕСТ НЕТ (2/2)' : 'ЗАЙТИ ЗА СИНИХ';
  }
  if (joinRed) {
    joinRed.disabled = link.team === 'red' || redPs.length >= 2;
    joinRed.textContent = link.team === 'red' ? 'ВЫ В КРАСНОЙ КОМАНДЕ' : redPs.length >= 2 ? 'МЕСТ НЕТ (2/2)' : 'ЗАЙТИ ЗА КРАСНЫХ';
  }
  const hasSlotBots = (Number(tb.blue) || 0) > 0 || (Number(tb.red) || 0) > 0;
  const botLbl = BOT_SETTING_LABELS[friendBots] || 'Сложные';
  const curMapName = getFriendMapName(friendMode);
  const baseModeName = friendMode === 'hotzone'
    ? `🎯 Захват зоны (${curMapName})`
    : friendMode === 'volley'
      ? `🏐 Волей-бой (${curMapName})`
      : friendMode === 'giftsteal'
        ? `🎁 Кража подарков (${curMapName})`
        : friendMode === 'showdown'
          ? `💀 Столкновение (${curMapName} · ${players.length + sdBotCount} / 10)`
          : friendMode === 'destraball'
        ? `⚽ Destraball (${curMapName})`
        : friendMode === 'gemgrab'
          ? `💎 Захват кристаллов (${curMapName})`
          : friendMode === 'bounty'
            ? `⭐ Bounty (${curMapName})`
            : `🔋 Батареи (${curMapName})`;
  const modeLabel = friendBots === 'off' && !hasSlotBots
    ? `${baseModeName} · без ботов`
    : `${baseModeName} · боты: ${friendBots === 'off' ? 'Средние' : botLbl}`;
  const port = link.port || location.port || '5173';
  const links = hostNow ? [...(link.ips || []).map((ip) => `http://${ip}:${port}`), `http://localhost:${port}`] : [];
  const bothSidesHaveFighters = isSdLobby ? (players.length + sdBotCount >= 2) : (blueTotal > 0 && redTotal > 0);
  const canStart = isSdLobby ? (players.length >= 1 && bothSidesHaveFighters) : (players.length >= 2 && (bothSidesHaveFighters || friendBots !== 'off'));
  const title = isSdLobby
    ? `СТОЛКНОВЕНИЕ (${players.length + sdBotCount}/10 · ИГРОКОВ: ${players.length})`
    : players.length < 2
    ? `ЛОББИ (${players.length}/4) — ЖДЁМ ИГРОКОВ…`
    : `ЛОББИ ГОТОВО (${blueTotal}×${redTotal} · ${players.length}/4)`;
  const hint = players.length < 2
    ? 'Отправьте друзьям ссылку ниже — подключиться могут до 4 игроков. Нажмите «+» в свободном слоте, чтобы добавить бота в команду.'
    : !bothSidesHaveFighters && friendBots === 'off'
      ? 'Все игроки в одной команде — перейдите в разные команды или нажмите «+» чтобы добавить ботов!'
      : hostNow
        ? `Режим: <b>${modeLabel}</b>. Нажмите «+» в слоте команды, чтобы добавить бота, затем «НАЧАТЬ МАТЧ».`
        : `Режим: <b>${modeLabel}</b>. Выберите команду и героя и дождитесь старта хоста.`;
  lobbyShow(title, hint, links);
  syncFriendModeUi();
  const goBtn = document.querySelector('#lobbyGo');
  if (goBtn) {
    if (hostNow) {
      goBtn.disabled = !canStart;
      goBtn.textContent = isSdLobby ? `НАЧАТЬ СТОЛКНОВЕНИЕ (${players.length + sdBotCount}/10)` : `НАЧАТЬ МАТЧ (${blueTotal}×${redTotal})`;
    } else {
      goBtn.disabled = true;
      goBtn.textContent = 'ЖДЁМ СТАРТА ХОСТА…';
    }
  }
}
document.querySelector('#joinBlueBtn').onclick = () => {
  if (link && !mp) link.net.send({ t: 'joinTeam', team: 'blue' });
};
document.querySelector('#joinRedBtn').onclick = () => {
  if (link && !mp) link.net.send({ t: 'joinTeam', team: 'red' });
};
const lobbyNameEl = document.querySelector('#lobbyName');
if (lobbyNameEl && savedPlayerName) lobbyNameEl.value = savedPlayerName;
lobbyNameEl?.addEventListener('input', (e) => {
  const v = e.target.value.trim().slice(0, 18);
  if (v) savePlayerName(v);
});
lobbyNameEl?.addEventListener('change', (e) => {
  const v = e.target.value.trim().slice(0, 18);
  if (v) {
    savePlayerName(v);
    if (link && !mp) link.net.send({ t: 'name', name: v });
  }
});
friendModeChoices.querySelectorAll('button').forEach((btn) => {
  btn.onclick = () => {
    if (!isLobbyHost()) return;
    const fm = btn.dataset.friendMode;
    friendMode = ALL_MP_MODES.includes(fm) ? fm : 'showdown';
    renderLobbyRoom();
    if (link && !mp) link.net.send({ t: 'mode', mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
  };
});
friendBotChoices.querySelectorAll('button').forEach((btn) => {
  btn.onclick = () => {
    if (!isLobbyHost()) return;
    const v = btn.dataset.friendBots;
    if (!['easy', 'medium', 'hard', 'off'].includes(v)) return;
    friendBots = v;
    renderLobbyRoom();
    if (link && !mp) link.net.send({ t: 'mode', mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
  };
});
const friendHeroChoices = document.querySelector('#friendHeroChoices');
friendHeroChoices.innerHTML = FRIEND_HEROES.map((h) => {
  const cached = getHeroPortrait(h);
  return `<button type="button" class="friend-hero-choice" data-friend-hero="${h}"><img class="fhc-icon${cached ? ' loaded' : ''}" data-hero-icon="${h}" ${cached ? `src="${cached}"` : ''} alt=""><span>${HEROES[h].name}</span></button>`;
}).join('');
function setFriendHero(h) {
  if (!FRIEND_HEROES.includes(h)) return;
  friendHero = h;
  for (const btn of friendHeroChoices.querySelectorAll('button')) {
    const selected = btn.dataset.friendHero === h;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  }
  // Keep lobby roster synchronised with hero selection before the match starts.
  if (link && !mp) link.net.send({ t: 'hello', hero: friendHero, mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
}
friendHeroChoices.querySelectorAll('button').forEach(btn => {
  btn.onclick = () => setFriendHero(btn.dataset.friendHero);
});
setFriendHero('jet');
function lobbyShow(title, text, links) {
  lobby.style.display = 'grid';
  document.querySelector('#lobbyTitle').textContent = title;
  document.querySelector('#lobbyText').innerHTML = text;
  document.querySelector('#lobbyLinks').innerHTML = links.map((u) => `<code>${u}</code>`).join('');
}
friendBtn.onclick = () => {
  // Sync default mode & maps from main menu; network lobby always defaults to "Без ботов" (off).
  friendMode = ALL_MP_MODES.includes(selectedMode) ? selectedMode : 'showdown';
  friendMaps = {
    hotzone: HZ_MAPS[selectedHzMap] ? selectedHzMap : 'map1',
    volley: VOLLEY_MAPS[selectedVolleyMap] ? selectedVolleyMap : 'map1',
    giftsteal: 'map1',
    showdown: SD_MAPS[selectedSdMap] ? selectedSdMap : 'map1',
    destraball: DESTRABALL_MAPS[selectedBallMap] ? selectedBallMap : 'map1',
    gemgrab: GEM_MAPS[selectedGemMap] ? selectedGemMap : 'map1',
    bounty: BOUNTY_MAPS[selectedBountyMap] ? selectedBountyMap : 'map1',
    classic: 'map1',
  };
  friendBots = 'off';
  syncFriendModeUi();
  setFriendHero(FRIEND_HEROES.includes(menuHero) ? menuHero : friendHero);
  unlockAudio();
  if (link) link.net.close();
  link = null;
  document.querySelector('#lobbyGo').disabled = true;
  const net = connectMp(mpMessage, (n) => {
    if (!link || n !== link.net) return;
    if (mp && started && !ended) {
      notify('СВЯЗЬ ПОТЕРЯНА');
      endGame(false, 'left', true);
    } else if (!mp)
      lobbyShow(
        'НЕТ СВЯЗИ',
        'Не удалось подключиться к комнате. Сетевое лобби работает, когда игра запущена командой <b>npm run dev</b> (exe — только одиночная игра).',
        [],
      );
  });
  if (!net) {
    lobbyShow(
      'НЕДОСТУПНО',
      'Сетевое лобби работает только в браузере через <b>npm run dev</b>. В exe доступна одиночная игра.',
      [],
    );
    return;
  }
  link = { net, id: null, hostId: null, team: null, name: '', ready: false, paired: false, players: [], teamBots: { blue: 0, red: 0 }, ips: [], port: location.port || '5173' };
  lobbyShow('ПОДКЛЮЧЕНИЕ…', 'Соединяемся с лобби…', []);
};
document.querySelector('#lobbyCancel').onclick = () => {
  if (link) link.net.close();
  link = null;
  lobby.style.display = 'none';
};
function swapTeamWords(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    n.textContent = n.textContent
      .replace(/Красные/g, '\u0001')
      .replace(/Синие/g, 'Красные')
      .replace(/\u0001/g, 'Синие')
      .replace(/КРАСНЫХ/g, '\u0002')
      .replace(/СИНИХ/g, 'КРАСНЫХ')
      .replace(/\u0002/g, 'СИНИХ');
}
function pickSquadBotHeroes(humanHeroes) {
  if (!humanHeroes.length) return ['nova', 'barley', '6luX4'];
  if (humanHeroes.length === 1) return pickTeamBotHeroes(humanHeroes[0]);
  for (const h of ['nova', 'barley', '6luX4']) {
    if (!humanHeroes.includes(h)) return [h];
  }
  return ['6luX4'];
}
function beginMatch(startData = null) {
  if (!link || mp) return;
  if (startData) {
    applyFriendRoomSettings(startData);
    if (startData.teamBots && typeof startData.teamBots === 'object') {
      link.teamBots = { blue: Number(startData.teamBots.blue) || 0, red: Number(startData.teamBots.red) || 0 };
    }
    if (startData.teamBotHeroes && typeof startData.teamBotHeroes === 'object') {
      link.teamBotHeroes = { blue: Array.isArray(startData.teamBotHeroes.blue) ? [...startData.teamBotHeroes.blue] : [], red: Array.isArray(startData.teamBotHeroes.red) ? [...startData.teamBotHeroes.red] : [] };
    }
    if (startData.hostId) link.hostId = startData.hostId;
    if (Array.isArray(startData.players)) link.players = startData.players;
  }
  const players = Array.isArray(link.players) && link.players.length
    ? link.players
    : [{ id: link.id || 'p1', team: link.team || 'blue', hero: friendHero, name: link.name || 'Игрок 1' }];
  const meRec = players.find((p) => p.id === link.id);
  if (meRec) {
    link.team = meRec.team;
    link.name = meRec.name;
  }
  const sameTeam = players.filter((p) => p.team === link.team);
  link.teamSlot = Math.max(0, sameTeam.findIndex((p) => p.id === link.id));
  mp = link;
  syncDifficultyUi();

  // Create a distinct 3D avatar for EVERY other human player in the lobby (up to 3 remotes for 2v2!).
  for (const r of remotes.values()) r.dispose?.();
  remotes.clear();
  for (const p of players) {
    if (p.id === mp.id) continue;
    const av = createRemote(scene, p.id);
    av.setTeam(friendMode === 'showdown' ? `sd_${p.id}` : p.team);
    av.setName(p.name || p.id);
    av.hero = p.hero || 'jet';
    remotes.set(p.id, av);
  }
  syncPrimaryRemote();
  const blueHumans = players.filter((p) => p.team === 'blue');
  const redHumans = players.filter((p) => p.team === 'red');
  const tb = link.teamBots || { blue: 0, red: 0 };
  const hasSlotBots = (Number(tb.blue) || 0) > 0 || (Number(tb.red) || 0) > 0;
  if (hasSlotBots && friendBots === 'off') {
    botDifficulty = 'medium';
  }
  showdownMode?.deactivate?.();
  hotzoneMode?.deactivate?.();
  volleyMode?.deactivate?.();
  giftMode?.deactivate?.();
  destraballMode?.deactivate?.();
  bountyMode?.deactivate?.();
  gemGrab?.deactivate?.();
  gameMode = null;
  if (friendMode === 'showdown') {
    sdSpawnOrder = Array.isArray(startData?.sdSpawnOrder) && startData.sdSpawnOrder.length >= 10
      ? [...startData.sdSpawnOrder]
      : shuffleSpawnOrder(10);
    const myPlayerSlot = Math.max(0, players.findIndex((p) => p.id === mp.id));
    sdMySpawnIdx = sdSpawnOrder[myPlayerSlot % sdSpawnOrder.length];
    if (botDifficulty === 'off') botDifficulty = 'medium';
    const sdHeroes = Array.isArray(startData?.sdBotHeroes)
      ? startData.sdBotHeroes
      : pickRandomSdBotHeroes(Number.isFinite(startData?.sdBots) ? startData.sdBots : (Number.isFinite(link.sdBots) ? link.sdBots : 7));
    enterShowdownMode({ sd: sdHeroes });
    sdTotalFighters = players.length + sdHeroes.length;
    const mpSdMapTitle = (SD_MAPS[selectedSdMap]?.name || 'Кислотные озёра').toUpperCase();
    document.querySelector('.top span').textContent = ` // ${mpSdMapTitle} · СТОЛКНОВЕНИЕ (${sdTotalFighters}/10)`;
  } else if (friendMode === 'hotzone' || friendMode === 'volley' || friendMode === 'giftsteal' || friendMode === 'destraball' || friendMode === 'gemgrab' || friendMode === 'bounty') {
    const enterFn = friendMode === 'hotzone'
      ? enterHotZoneMode
      : friendMode === 'volley'
        ? enterVolleyMode
        : friendMode === 'giftsteal'
          ? enterGiftMode
          : friendMode === 'destraball'
            ? enterDestraballMode
            : friendMode === 'bounty'
              ? enterBountyMode
              : enterGemGrabMode;
    const isBall = friendMode === 'destraball';
    let blueBotHeroes = [];
    let redBotHeroes = [];
    if (hasSlotBots) {
      const tbh = link.teamBotHeroes || { blue: [], red: [] };
      const bN = Number(tb.blue) || 0;
      const rN = Number(tb.red) || 0;
      blueBotHeroes = tbh.blue.length >= bN ? tbh.blue.slice(0, bN) : buildBotHeroList(bN, isBall);
      redBotHeroes = tbh.red.length >= rN ? tbh.red.slice(0, rN) : buildBotHeroList(rN, isBall);
    } else if (friendBots !== 'off') {
      blueBotHeroes = pickSquadBotHeroes(blueHumans.map((p) => p.hero || 'jet'));
      redBotHeroes = pickSquadBotHeroes(redHumans.map((p) => p.hero || 'jet'));
    }
    enterFn({ blue: blueBotHeroes, red: redBotHeroes });
    const totalBlue = blueHumans.length + blueBotHeroes.length;
    const totalRed = redHumans.length + redBotHeroes.length;
    const activeMapTitle = getFriendMapName(friendMode).toUpperCase();
    document.querySelector('.top span').textContent = friendMode === 'hotzone'
      ? ` // ${activeMapTitle} · ЗАХВАТ ЗОНЫ ${totalBlue}×${totalRed}`
      : friendMode === 'volley'
        ? ` // ${activeMapTitle} · ВОЛЕЙ-БОЙ ${totalBlue}×${totalRed}`
        : friendMode === 'giftsteal'
          ? ` // ${activeMapTitle} · КРАЖА ПОДАРКОВ ${totalBlue}×${totalRed}`
          : friendMode === 'destraball'
            ? ` // ${activeMapTitle} · DESTRABALL ${totalBlue}×${totalRed}`
            : friendMode === 'bounty'
              ? ` // ${activeMapTitle} · BOUNTY ${totalBlue}×${totalRed}`
            : ` // ${activeMapTitle} · ЗАХВАТ КРИСТАЛЛОВ ${totalBlue}×${totalRed}`;
  } else {
    restoreClassicArena();
    if (hasSlotBots) {
      clearAllBots();
      for (let i = 0; i < (Number(tb.red) || 0); i++) makeBot(i, 'red');
      for (let i = 0; i < (Number(tb.blue) || 0); i++) makeBot(i, 'blue');
      document.querySelector('#bots').textContent = Number(tb.red) || 0;
    } else if (friendBots === 'off') {
      clearAllBots();
    } else {
      clearAllBots();
      for (let i = 0; i < 6; i++) makeBot(i, 'blue');
      document.querySelector('#bots').textContent = 6;
    }
    if (myTeam() === 'red') {
      const box = document.querySelector('#enemyObjective').parentElement;
      swapTeamWords(box.parentElement || box);
    }
    placePlayer();
    roundLeft = ROUND_TIME;
  }
  resetMatchTransientState();
  applyHero(friendHero);
  ended = false;
  paused = false;
  deadT = 0;
  sdEliminated = false;
  sdMyPlacement = 0;
  lastDamageAt = -1e9;
  hp = playerMaxHp();
  updateHp();
  gun.visible = true;
  score = 0;
  pvpKills = 0;
  pvpDeaths = 0;
  Object.assign(stats, { shots: 0, hits: 0, kills: 0, heads: 0, batteries: 0, lost: 0, healed: 0, time: 0 });
  syncScoreboardRoster();
  heroPreview?.dispose();
  heroPreview = null;
  unlockAudio();
  stopMenuMusic();
  startBattleMusic();
  started = true;
  syncReturnLobbyButtons();
  updateWeapon();
  lobby.style.display = 'none';
  document.querySelector('#intro').style.display = 'none';
  updateObjectives();
  const vsTag = `${blueHumans.length}×${redHumans.length}${friendBots === 'off' ? ' · БЕЗ БОТОВ' : ' + БОТЫ'}`;
  const teamWord = myTeam() === 'red' ? 'КРАСНЫЕ' : 'СИНИЕ';
  notify(
    friendMode === 'showdown'
      ? `💀 СТОЛКНОВЕНИЕ (${sdTotalFighters}/10) · ЛОМАЙТЕ ЯЩИКИ И ОСТАНЬТЕСЬ ПОСЛЕДНИМ!`
      : friendMode === 'gemgrab'
      ? `ВЫ — ${teamWord} (${vsTag}) · СОБЕРИТЕ 10+ КРИСТАЛЛОВ!`
      : friendMode === 'volley'
        ? `ВЫ — ${teamWord} (${vsTag}) · ВОЛЕЙ-БОЙ ДО 3 ОЧКОВ!`
        : friendMode === 'giftsteal'
          ? `ВЫ — ${teamWord} (${vsTag}) · УКРАДИТЕ 3 ПОДАРКА!`
          : friendMode === 'hotzone'
          ? `ВЫ — ${teamWord} (${vsTag}) · ЗАХВАТИТЕ ЗОНЫ ДО 100%!`
          : friendMode === 'destraball'
            ? `ВЫ — ${teamWord} (${vsTag}) · ЗАБЕЙТЕ 3 ГОЛА!`
            : friendMode === 'bounty'
              ? `ВЫ — ${teamWord} (${vsTag}) · НАБЕРИТЕ 50 ЗВЁЗД!`
              : myTeam() === 'red'
                ? `ВЫ — КРАСНЫЕ (${vsTag}) · ЛОМАЙТЕ СИНИЕ ЦЕЛИ`
                : `ВЫ — СИНИЕ (${vsTag}) · ЛОМАЙТЕ КРАСНЫЕ ЦЕЛИ`,
  );
  captureMouse();
}
document.querySelector('#lobbyGo').onclick = () => {
  if (!link || mp || !isLobbyHost()) return;
  const nameVal = document.querySelector('#lobbyName')?.value?.trim()?.slice(0, 18);
  if (nameVal) link.net.send({ t: 'name', name: nameVal });
  link.net.send({ t: 'startMatch', mode: friendMode, map: friendMaps[friendMode] || 'map1', maps: { ...friendMaps }, bots: friendBots });
};
const hitVignette = document.createElement('div');
hitVignette.id = 'hitVignette';
document.body.appendChild(hitVignette);
const bastionBerserkFx = document.createElement('div');
bastionBerserkFx.id = 'bastionBerserkFx';
bastionBerserkFx.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;display:none;transition:background .15s;';
document.body.appendChild(bastionBerserkFx);
const bastionOrbPrompt = document.createElement('div');
bastionOrbPrompt.id = 'bastionOrbPrompt';
bastionOrbPrompt.style.cssText = 'position:fixed;left:50%;bottom:136px;transform:translateX(-50%);padding:8px 16px;border-radius:10px;background:rgba(24,14,8,0.86);border:1.5px solid #ffae34;color:#ffe6a3;font:700 13px/1.2 system-ui,sans-serif;letter-spacing:.06em;pointer-events:none;z-index:12;display:none;box-shadow:0 0 18px rgba(255,140,36,0.45);';
document.body.appendChild(bastionOrbPrompt);
function update(dt) {
  if(!crouchHeld())accuracy.release();
  if (!paused) fx.update(dt);
  if (mp) mpTick(dt);
  updateTacticalMap(dt);
  hitFlash = Math.max(0, hitFlash - dt * 1.7);
  hitVignette.style.opacity = (gameMode === 'showdown' && sdEliminated)
    ? '0'
    : Math.max(hitFlash, hp < 50 ? ((50 - hp) / 50) * 0.45 : 0).toFixed(3);
  if ((paused && !mp) || !started || ended) {
    setJet(false);
    return;
  }
  if (!(gameMode === 'showdown' && sdEliminated)) {
    pitch=aimRecoil.update(camera.rotation.x,dt,mouseHeld&&[1,3,5,7,9,10,22,23].includes(selected)&&reloadTime<=0);camera.rotation.x=pitch;
  }
  tickAbilities(dt);
  if(agentIllusionActive!==soloAgents.isDisoriented()){agentIllusionActive=soloAgents.isDisoriented();updateWeapon();}
  if (roundTick(dt)) return;
  if (deadT > 0) {
    if (gameMode === 'showdown' && sdEliminated) {
      // Smooth spectator camera runs once per render frame with jitter buffer (in loop)
    } else {
      deadT -= dt;
      deathEl.querySelector('b').textContent = Math.max(1, Math.ceil(deadT));
      if (deadT <= 0) respawnPlayer();
    }
  }
  if (playerShield > 0) playerShield = deadT > 0 ? 0 : Math.max(0, playerShield - dt);
  if (spawnInvuln > 0) spawnInvuln = deadT > 0 ? 0 : Math.max(0, spawnInvuln - dt);
  // Passive out-of-combat regeneration in all modes:
  // Showdown: 3.3 s without taking damage -> +7% Max HP / sec; all other modes: 4.0 s without taking damage -> +7% Max HP / sec.
  const passiveRegenDelayMs = gameMode === 'showdown' ? 3300 : 4000;
  if (!(gameMode === 'showdown' && sdEliminated) && hp > 0 && deadT <= 0 && hp < playerMaxHp() && (performance.now() - lastDamageAt) >= passiveRegenDelayMs) {
    hp = Math.min(playerMaxHp(), hp + playerMaxHp() * 0.07 * dt);
    updateHp();
    sdRegenFxT = Math.max(0, sdRegenFxT - dt);
    if (sdRegenFxT <= 0) {
      sdRegenFxT = 1.0;
      healFx.burst(0.32);
    }
  } else {
    sdRegenFxT = 0;
  }
  if (!isBrawlMode()) {
    const kit = medkits.update(dt, camera.position, hp > 0 && hp < playerMaxHp());
    if (kit) pickMedkit(kit);
    if (tunnelBoost.update(dt, camera.position, hp > 0 && deadT <= 0)) pickTunnelBoost();
  } else if (gameMode === 'volley') {
    volleyMode.update(dt);
  } else if (gameMode === 'giftsteal') {
    giftMode.update(dt);
    const hasGiftNow = giftMode.localHasGift() && hp > 0 && deadT <= 0;
    if (hasGiftNow) {
      if (scoped) setScope(false);
      gun.visible = false;
    } else if (window._wasCarryingGift) {
      if (!transit.active && bastionInvisTime <= 0 && !skyeAgent.isWolfActive()) {
        gun.visible = !scoped || (hero === 'bastion' && selected === 1) || selected === 6;
      }
    }
    window._wasCarryingGift = hasGiftNow;
  } else if (gameMode === 'showdown') {
    const sds = showdownMode.update(dt);
    if (sds) {
      const aliveFighters = [];
      if (!sdEliminated && hp > 0 && deadT <= 0) {
        aliveFighters.push({ uid: localUid(), name: (mp?.name || document.querySelector('#lobbyName')?.value || 'Вы').trim() || 'Вы' });
      }
      if (mp) {
        for (const r of allRemotes()) if (r?.alive) aliveFighters.push({ uid: r.id, name: r.name || r.id });
      }
      for (const b of bots) {
        if (b?.alive) aliveFighters.push({ uid: `bot_${b.index}`, name: b.heroBot ? `Бот ${HEROES[b.heroBot]?.name || b.heroBot}` : `Бот #${b.index + 1}` });
      }
      const alEl = document.querySelector('#sdAliveCount');
      const ptEl = document.querySelector('#sdPoisonTimer');
      const cbEl = document.querySelector('#sdCubeCount');
      const stEl = document.querySelector('#sdStatus');
      const shownCubes = (sdEliminated && sdSpectatedMeta) ? showdownMode.getCubes(sdSpectatedMeta.uid) : sds.localCubes;
      if (alEl) alEl.textContent = `${aliveFighters.length} / ${Math.max(sdTotalFighters, aliveFighters.length)}`;
      if (cbEl) cbEl.textContent = String(shownCubes);
      if (ptEl) {
        if (sds.poisonStartsIn > 0) {
          const s = Math.ceil(sds.poisonStartsIn);
          ptEl.textContent = `ЯД 0:${String(s).padStart(2, '0')}`;
        } else {
          const rem = Math.max(0, Math.ceil(SD_POISON_DELAY + SD_POISON_SHRINK_DUR - sds.elapsed));
          ptEl.textContent = `☠ ${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`;
        }
      }
      if (stEl) {
        stEl.textContent = sds.inPoison
          ? '☠ ВЫ В ЯДОВИТОМ ДЫМУ (−50 HP/С) — БЕГИТЕ К ЦЕНТРУ!'
          : `💀 СТОЛКНОВЕНИЕ · БАНКИ: ×${sds.localCubes} (+${sds.localCubes * 5}% HP / УРОН / ХИЛ)`;
      }
      if (!isGuest() && sdTotalFighters >= 2 && aliveFighters.length <= 1) {
        const win = aliveFighters[0] || { uid: localUid(), name: 'Вы' };
        if (mp) mpSend({ t: 'sdEnd', winnerUid: win.uid, winnerName: win.name });
        const specHud = document.querySelector('#spectatorHud');
        if (specHud) specHud.style.display = 'none';
        const won = win.uid === localUid();
        endGame(won, 'showdown', true, won ? '🏆 #1 МЕСТО! ПОБЕДА В СТОЛКНОВЕНИИ!' : `Вы заняли #${sdMyPlacement || 2} место · Победитель: ${win.name}`);
        return;
      }
    }
  } else if (gameMode === 'hotzone') {
    const hzs = hotzoneMode.update(dt);
    if (hzs) {
      const bPct = Math.min(100, Math.floor(hzs.bluePct + 1e-4));
      const rPct = Math.min(100, Math.floor(hzs.redPct + 1e-4));
      const bEl = document.querySelector('#hzBluePct');
      const rEl = document.querySelector('#hzRedPct');
      const bFill = document.querySelector('#hzBlueFill');
      const rFill = document.querySelector('#hzRedFill');
      if (bEl) bEl.textContent = `${bPct}%`;
      if (rEl) rEl.textContent = `${rPct}%`;
      if (bFill) bFill.style.width = `${Math.min(100, hzs.bluePct).toFixed(1)}%`;
      if (rFill) rFill.style.width = `${Math.min(100, hzs.redPct).toFixed(1)}%`;
      if (hzs.winner && !isGuest()) {
        endGame(hzs.winner === myTeam(), 'hotzone100');
        return;
      }
    }
  } else if (gameMode === 'destraball') {
    const ds = destraballMode.update(dt);
    if (ds) {
      // Carrying the ball MUST completely block all LMB weapon/melee attacks and auto-release any previously held LMB!
      if (ds.localHasBall) {
        if (mouseHeld) mouseHeld = false;
        if (revolverCharging) { revolverCharging = false; revolverCharge = 0; }
        if (batSwing > 0) batSwing = 0;
        if (knifeSwing > 0) knifeSwing = 0;
        if (dinodedAgent.isAiming()) dinodedAgent.cancelAim();
        if (tesakAgent.isUltAiming()) tesakAgent.cancelUltAim();
        if (alchemistAgent.isUltAiming()) alchemistAgent.cancelUltAim();
        if (heroEAbilities.isPillAiming()) heroEAbilities.cancelPillAim();
        if (heroEAbilities2.isMineAiming()) heroEAbilities2.cancelMineAim();
      }
      const bBlueEl = document.querySelector('#ballBlueScore');
      const bRedEl = document.querySelector('#ballRedScore');
      if (bBlueEl) bBlueEl.textContent = String(ds.blueGoals);
      if (bRedEl) bRedEl.textContent = String(ds.redGoals);
      const posEl = document.querySelector('#ballPossession');
      if (posEl) {
        posEl.textContent = ds.localHasBall
          ? '⚽ МЯЧ У ВАС (ЛКМ / X)'
          : ds.carrierTeam === 'blue'
            ? 'МЯЧ У СИНИХ'
            : ds.carrierTeam === 'red'
              ? 'МЯЧ У КРАСНЫХ'
              : 'МЯЧ СВОБОДЕН';
      }
      const gBan = document.querySelector('#ballGoalBanner');
      if (gBan) {
        if (ds.celebrating && ds.lastScorerTeam) {
          gBan.style.display = 'block';
          const gt = document.querySelector('#ballGoalTeam');
          if (gt) {
            gt.className = ds.lastScorerTeam;
            gt.textContent = ds.lastScorerName || (ds.lastScorerTeam === 'blue' ? 'Синяя команда' : 'Красная команда');
          }
        } else {
          gBan.style.display = 'none';
        }
      }
      if (ds.winner && !ds.celebrating && !isGuest()) {
        endGame(ds.winner === myTeam(), 'goals');
        return;
      }
    }
  } else if (gameMode === 'bounty') {
    const bs = bountyMode.update(dt);
    if (bs) {
      const bBlueEl = document.querySelector('#bountyBlueScore');
      const bRedEl = document.querySelector('#bountyRedScore');
      if (bBlueEl) bBlueEl.textContent = `${bs.blueScore}/50`;
      if (bRedEl) bRedEl.textContent = `${bs.redScore}/50`;
      const bBlueTie = document.querySelector('#bountyBlueTie');
      const bRedTie = document.querySelector('#bountyRedTie');
      if (bBlueTie) bBlueTie.style.display = bs.blueStarTeam === 'blue' ? 'inline' : 'none';
      if (bRedTie) bRedTie.style.display = bs.blueStarTeam === 'red' ? 'inline' : 'none';
      const myStarsEl = document.querySelector('#bountyMyStars');
      if (myStarsEl) {
        const starKey = `${bs.myStars}|${bs.myHasBlueStar ? 1 : 0}`;
        if (myStarsEl.dataset.key !== starKey) {
          myStarsEl.dataset.key = starKey;
          const n = Math.max(1, bs.myStars || 2);
          myStarsEl.innerHTML = (bs.myHasBlueStar ? '<span class="bs-blue">★</span>' : '') + '★'.repeat(bs.myHasBlueStar ? Math.max(0, n - 1) : n);
        }
      }
      if (bs.winner && !isGuest()) {
        endGame(bs.winner === myTeam(), 'bounty50');
        return;
      }
    }
  } else {
    const gs = gemGrab.update(dt);
    if (gs) {
      document.querySelector('#gemBlueCount').textContent = gs.blue;
      document.querySelector('#gemRedCount').textContent = gs.red;
      document.querySelector('#gemBlueFill').style.width = `${Math.min(100, gs.blue * 10)}%`;
      document.querySelector('#gemRedFill').style.width = `${Math.min(100, gs.red * 10)}%`;
      const bigT = document.querySelector('#gemBigTimer');
      if (gs.holdTeam) {
        bigT.style.display = 'block';
        bigT.className = 'gem-big-timer ' + gs.holdTeam;
        bigT.textContent = String(gs.holdSec);
      } else {
        bigT.style.display = 'none';
      }
      // Every 4.0 s while the opposing team has the winning gem count, reveal ALL of them like Echo for 0.5 s!
      if (gs.holdTeam && gs.holdTeam !== myTeam()) {
        gemWinRevealClock -= dt;
        if (gemWinRevealClock <= 0) {
          gemWinRevealClock = 4.0;
          for (const b of bots) {
            if (b.alive && b.team === gs.holdTeam && b.g) expansion.reveal(b, b.g, 0.5);
          }
          if (mp) {
            for (const r of remotes.values()) {
              if (r.alive && r.team === gs.holdTeam && r.g) expansion.reveal(r, r.g, 0.5);
            }
          }
        }
      } else {
        gemWinRevealClock = 0;
      }
      const sp = document.querySelector('#gemCountdownSplash');
      if (gs.splashTeam) {
        sp.style.display = 'block';
        const st = document.querySelector('#gemSplashTeam');
        st.className = 'gem-splash-team ' + gs.splashTeam;
        st.textContent = gs.splashTeam === 'blue' ? 'Синяя команда' : 'Красная команда';
      } else {
        sp.style.display = 'none';
      }
      if (gs.winner) {
        endGame(gs.winner === myTeam(), 'gems');
        return;
      }
    }
  }
  if (boost.time > 0) {
    boost.time = deadT > 0 ? 0 : Math.max(0, boost.time - dt);
    if (boost.time <= 0) boost.shield = 0;
  }
  if (alchPotion.speed > 0 || alchPotion.fury > 0 || alchPotion.iron > 0) {
    alchPotion.speed = deadT > 0 ? 0 : Math.max(0, alchPotion.speed - dt);
    alchPotion.fury = deadT > 0 ? 0 : Math.max(0, alchPotion.fury - dt);
    alchPotion.iron = deadT > 0 ? 0 : Math.max(0, alchPotion.iron - dt);
    if (alchPotion.iron <= 0) alchPotion.shield = 0;
    updateStatusHud();
  }
  const voltRetNow = hero === 'volt' ? heroEAbilities.getVoltReturnState() : null;
  if (voltRetNow?.returning && !(deadT > 0)) {
    mouseHeld = false;
    setScope(false);
    gun.visible = false;
    document.querySelector('#voltTransit').style.display = 'grid';
    vy = 0;
    crouchHeight = 1.7;
    jy = voltRetNow.pos.y;
    camera.position.set(voltRetNow.pos.x, voltRetNow.pos.y + crouchHeight, voltRetNow.pos.z);
    playerMoving = false;
    playerFastMoving = false;
  } else if (locked && !(deadT > 0) && !transit.active && skyeAgent.isWolfActive()) {
    skyeAgent.updateWolfMovement(dt, keys, {
      halfW: gameMode === 'gemgrab' ? GEM_HALF_W - 0.65 : gameMode === 'bounty' ? BOUNTY_HALF_W - 0.65 : gameMode === 'hotzone' ? HZ_HALF_W - 0.65 : gameMode === 'volley' ? VOLLEY_HALF_W - 0.65 : gameMode === 'giftsteal' ? GIFT_HALF_W - 0.65 : gameMode === 'showdown' ? SD_HALF - 0.65 : gameMode === 'destraball' ? BALL_HALF_W - 0.65 : 35.05,
      halfL: gameMode === 'gemgrab' ? GEM_HALF_L - 0.65 : gameMode === 'bounty' ? BOUNTY_HALF_L - 0.65 : gameMode === 'hotzone' ? HZ_HALF_L - 0.65 : gameMode === 'volley' ? VOLLEY_HALF_L - 0.65 : gameMode === 'giftsteal' ? GIFT_HALF_L - 0.65 : gameMode === 'showdown' ? SD_HALF - 0.65 : gameMode === 'destraball' ? GOAL_BACK_Z - 0.85 : 35.05,
    });
    playerMoving = false;
    playerFastMoving = false;
  } else if (locked && !(deadT > 0) && !transit.active && playerSpringFlight) {
    // Smooth parabolic Spring Jump Pad flight (soars over walls & water by exact half map width!)
    const sf = playerSpringFlight;
    sf.elapsed += dt;
    const u = Math.min(1, sf.elapsed / sf.duration);
    const sx = THREE.MathUtils.clamp(sf.sx + (sf.tx - sf.sx) * u, -(HZ_HALF_W - 0.65), HZ_HALF_W - 0.65);
    const sz = THREE.MathUtils.clamp(sf.sz + (sf.tz - sf.sz) * u, -(HZ_HALF_L - 0.65), HZ_HALF_L - 0.65);
    jy = 4 * sf.peakH * u * (1 - u);
    vy = 0;
    onGround = u >= 1;
    footTimer = 0;
    camera.position.set(sx, jy + crouchHeight, sz);
    playerMoving = true;
    playerFastMoving = true;
    if (u >= 1) {
      jy = 0;
      playerSpringFlight = null;
      springFallSafe = false;
      onGround = true;
    }
  } else if (locked && !(deadT > 0) && !transit.active && playerWaterHop) {
    // Smooth animated parabolic hop-out when Tesak's Iron Hook finishes over water next to a wall (NEVER teleports, NEVER traps in water!)
    const wh = playerWaterHop;
    wh.elapsed += dt;
    const u = Math.min(1, wh.elapsed / wh.duration);
    const hx = wh.sx + (wh.tx - wh.sx) * u;
    const hz = wh.sz + (wh.tz - wh.sz) * u;
    const baseY = wh.sy + (wh.ty - wh.sy) * u;
    const arcLift = Math.max(0.75, wh.peakH - Math.max(wh.sy, wh.ty));
    jy = Math.max(0, baseY + 4 * arcLift * u * (1 - u));
    vy = 0;
    onGround = u >= 1;
    footTimer = 0;
    camera.position.set(hx, jy + crouchHeight, hz);
    playerMoving = true;
    playerFastMoving = true;
    if (u >= 1) {
      jy = Math.max(0, wh.ty);
      playerWaterHop = null;
      springFallSafe = false;
      tesakFallPeakY = jy;
      onGround = true;
    }
  } else if (locked && !(deadT > 0) && !transit.active) {
    if (tesakPostHookWaterSafe > 0) tesakPostHookWaterSafe = Math.max(0, tesakPostHookWaterSafe - dt);
    const forward = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y)),
      right = new THREE.Vector3(Math.cos(camera.rotation.y), 0, -Math.sin(camera.rotation.y)),
      dir = new THREE.Vector3();
    const fwdIn = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
    const sideIn = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const crouching = crouchHeld() || (hero === 'neon' && slide.time > 0);
    const invisImmune = bastionInvisTime > 0;
    const novaMoveMul = (hero === 'nova' && heroUltimates.isInNovaSmoke(camera.position, myTeam()) ? 1.1 : 1) * (!invisImmune && heroUltimates.isInEnemyNovaSmoke(camera.position, myTeam()) ? 0.9 : 1);
    const kuferMoveMul = invisImmune ? 1 : kuferStunTime > 0 ? 0 : kuferSlowTime > 0 ? KUFER_SMOKE_SLOW_FACTOR : 1;
    const barleySlowMul = !invisImmune && brawlAgents.isInBarleySlowPuddle(camera.position, myTeam()) ? BARLEY_SLOW_FACTOR : 1;
    const milliWallMoveMul = (!invisImmune && milliWallSlowTime > 0 ? 0.5 : 1) * (milliWallBoostTime > 0 ? 1.7 : 1) * (!invisImmune && fadeAgent.isLocalSlowed() ? FADE_PROWLER_SLOW_MUL : 1) * (gameMode === 'giftsteal' ? giftMode.getCarrySpeedMul(localUid()) : 1);
    const canShiftSprint = gameMode !== 'showdown' && !!keys.ShiftLeft && !crouching;
    const sdMoveMul = gameMode === 'showdown' ? 1.13 : 1;
    const isKnifeOrTesakFists = selected === 8 || selected === 17;
    const sdKnifeMul = gameMode === 'showdown' && isKnifeOrTesakFists ? 1.13 * 1.14 : 1;
    const nonSdKnifeMul = gameMode !== 'showdown' && isKnifeOrTesakFists ? 1.08 : 1;
    const baseMoveSpd =
      (mortisAgent.isTpChanneling() || mortisAgent.isDashing() || barrelAgent.isRolling() ? 0 : 1) * (canShiftSprint ? 9 : 5) * ([1,.8,.7,1,1.012,.8,.8,.75,1.2,.91,.8,1.2,.92,.9,1,1.121,0.92,1.2,0.92,1.05,0.98,0.95,0.95,0.82,1.0,0.95,1.0][selected] ?? 0.95) * sdMoveMul * sdKnifeMul * nonSdKnifeMul * (crouching ? 0.55 : 1) * (!invisImmune && ability.slow > 0 ? 0.5 : 1) * barleySlowMul * milliWallMoveMul * (playerShield > 0 ? 1.3 : 1) * (boost.time > 0 ? 1.2 : 1) * (alchPotion.speed > 0 ? ALCH_POTION_SPEED_MUL : 1) * (hero === 'tesak' && tesakEBoostTime > 0 ? 1.4 : 1) * (hero === 'panda' && pandaAgent.isQBuffActive() ? PANDA_Q_SPEED_MUL : 1) * (hero === 'ricochet' && ricochetETime > 0 ? 1.6 : 1) * (hero === 'barrel' ? barrelAgent.rageMoveMultiplier() : 1) * (invisImmune ? 1.8 : 1) * (hero === 'jet' && (jet.active || jet.glide) ? 0.78 : 1) * novaMoveMul * kuferMoveMul * PLAYER_MOVE_SPEED_SCALE * dt;
    if (fwdIn !== 0 || sideIn !== 0) {
      if (hero === 'icemage' && iceSkiTime > 0) {
        // IceMage E (Ice Skis): exact 3x movement speed FORWARD & BACKWARD ONLY, normal 1x strafe!
        const norm = Math.hypot(fwdIn, sideIn) || 1;
        dir
          .addScaledVector(forward, (fwdIn / norm) * ICEMAGE_SKIS_FWD_MUL * baseMoveSpd)
          .addScaledVector(right, (sideIn / norm) * baseMoveSpd);
      } else {
        if (fwdIn !== 0) dir.addScaledVector(forward, fwdIn);
        if (sideIn !== 0) dir.addScaledVector(right, sideIn);
        dir.normalize().multiplyScalar(baseMoveSpd);
      }
    }
    // Tesak Q self-grapple (to wall or ceiling, ALLOWED across water!) & Ultimate X parabolic leap!
    let tesakGrappling = false;
    let tesakGrappleDy = 0;
    let startedTesakWaterHop = false;
    const tesakUltLeapNow = hero === 'tesak' ? tesakAgent.getUltLeap() : null;
    if (hero === 'tesak' && tesakAgent.isSelfGrappling()) {
      dropDestraBallFor(localUid(), camera.position.x, camera.position.z);
      tesakPostHookWaterSafe = 2.5;
      if (keys.Space) {
        tesakAgent.releaseSelfGrappleWithHop();
        if (isOnWaterAt(camera.position.x, camera.position.z, PR) && jy < 1.35) {
          startedTesakWaterHop = triggerTesakWaterHop(camera.position.x, jy, camera.position.z);
        } else {
          vy = 7.0;
          onGround = false;
        }
      } else {
        const gm = tesakAgent.getSelfGrappleMotion(dt);
        if (gm && !gm.done) {
          tesakGrappling = true;
          dir.set(gm.dx, 0, gm.dz);
          tesakGrappleDy = gm.dy;
          vy = 0;
          onGround = false;
          blastVel.set(0, 0, 0);
        } else if (gm?.done) {
          if (isOnWaterAt(camera.position.x, camera.position.z, PR)) {
            startedTesakWaterHop = triggerTesakWaterHop(camera.position.x, jy, camera.position.z);
          } else {
            vy = Math.max(-2, gm.releaseVel?.y || 0);
            blastVel.x += gm.releaseVel?.x || 0;
            blastVel.z += gm.releaseVel?.z || 0;
            onGround = false;
          }
        }
      }
    } else if (tesakUltLeapNow) {
      dir.set(tesakUltLeapNow.vx * dt, 0, tesakUltLeapNow.vz * dt);
    }
    if (startedTesakWaterHop) {
      dir.set(0, 0, 0);
    }
    if (blastVel.lengthSq() > 0.001) {
      dir.x += blastVel.x * dt;
      dir.z += blastVel.z * dt;
      const blastDrag = onGround ? Math.exp(-10 * dt) : Math.exp(-1.15 * dt);
      blastVel.multiplyScalar(blastDrag);
      if (blastVel.lengthSq() < 0.01) blastVel.set(0, 0, 0);
    }
    if (hero === 'neon' && slide.time > 0) dir.copy(slide.direction).multiplyScalar((7 + 9 * (slide.time / slide.duration)) * 0.85 * dt);
    if (hero === 'jet' && heroEAbilities.isFlareDashing()) {
      const fd = heroEAbilities.getFlareDashStep(dt);
      if (fd) dir.set(fd.dx, 0, fd.dz);
    }
    if (playerPull) {
      playerPull.time -= dt;
      const dx = playerPull.x - camera.position.x, dz = playerPull.z - camera.position.z;
      const dist = Math.hypot(dx, dz);
      if (playerPull.time <= 0 || (!playerPull.holdAtEnd && dist <= 0.25)) {
        playerPull = null;
      } else if (playerPull.holdAtEnd && dist <= 0.12) {
        // Hold pinned right at the center slot for the remaining fixed gravity duration!
        dir.set(0, 0, 0);
        if (playerPull.multi && !playerPull.stunnedPeer) {
          playerPull.stunnedPeer = true;
          ability.slow = Math.max(ability.slow, 4);
          updateStatusHud();
          notify('ОГЛУШЕНИЕ · РОЗОВАЯ СТЯЖКА');
        }
      } else {
        const step = Math.min(dist, playerPull.speed * dt);
        const px = camera.position.x + (dx / dist) * step;
        const pz = camera.position.z + (dz / dist) * step;
        if (playerPull.kind === 'gravity' && isBlockedBotPos(px, pz, jy)) {
          ability.slow = Math.max(ability.slow, 4);
          updateStatusHud();
          notify('ОГЛУШЕНИЕ · РОЗОВАЯ СТЯЖКА');
          // Keep holding in place against the wall for the remaining fixed duration!
          playerPull.x = camera.position.x;
          playerPull.z = camera.position.z;
          dir.set(0, 0, 0);
        } else {
          dir.set((dx / dist) * step, 0, (dz / dist) * step);
        }
      }
    }
    playerMoving = dir.lengthSq() > 0;
    playerFastMoving = playerMoving && (canShiftSprint || (hero === 'neon' && slide.time > 0) || jet.active || !onGround);
    const ignoreWaterNow = tesakGrappling || !!playerWaterHop || (hero === 'barrel' && barrelAgent.isRolling());
    const x0 = camera.position.x,
      z0 = camera.position.z,
      hitsY = (c) => (!ignoreWaterNow || (!c.isWater && !c.water)) && (c.y1 === undefined || jy < c.y1 - 0.05) && (c.y0 === undefined || jy + crouchHeight > c.y0);
    const allColliders = colliders.concat(tunnelWalls);
    if (waterSplashCd > 0) waterSplashCd = Math.max(0, waterSplashCd - dt);
    const depenetrate = (px, pz) => {
      let rx = px, rz = pz;
      // Real water ejection: if landing/standing inside a Hot Zone or Showdown water lake, ALWAYS push to nearest open dry floor (NEVER into a wall!)
      // Skip while Barrel is rolling over water OR while Tesak is grappling/hopping smoothly across water!
      if (!ignoreWaterNow && (gameMode === 'hotzone' || gameMode === 'showdown') && jy < 0.92) {
        if (hero === 'tesak' && tesakPostHookWaterSafe > 0 && isOnWaterAt(rx, rz, PR)) {
          if (triggerTesakWaterHop(rx, jy, rz)) return [rx, rz];
        }
        const dry = gameMode === 'showdown'
          ? showdownMode.pushOutOfWater(rx, rz, PR)
          : hotzoneMode.pushOutOfWater(rx, rz, PR);
        if (dry) {
          const movedDist = Math.hypot(dry.x - px, dry.z - pz);
          rx = dry.x;
          rz = dry.z;
          blastVel.x *= 0.2;
          blastVel.z *= 0.2;
          if (waterSplashCd <= 0 && movedDist > 0.08) {
            waterSplashCd = 0.28;
            fx.sparks(new THREE.Vector3(px, 0.25, pz), null, 'heal', 8, 3.2);
          }
        }
      }
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (const c of allColliders) {
          if (!hitsY(c)) continue;
          const penX = c.hw + PR - Math.abs(rx - c.x);
          const penZ = c.hd + PR - Math.abs(rz - c.z);
          if (penX <= 0 || penZ <= 0) continue;
          if (c.isWater && (gameMode === 'hotzone' || gameMode === 'showdown')) {
            if (hero === 'tesak' && tesakPostHookWaterSafe > 0 && triggerTesakWaterHop(rx, jy, rz)) {
              return [rx, rz];
            }
            const dry = gameMode === 'showdown'
              ? showdownMode.pushOutOfWater(rx, rz, PR)
              : hotzoneMode.pushOutOfWater(rx, rz, PR);
            if (dry) { rx = dry.x; rz = dry.z; moved = true; continue; }
          }
          if (penX <= penZ) {
            const sgn = rx >= c.x ? 1 : -1;
            rx = c.x + sgn * (c.hw + PR + 0.004);
            if (blastVel.x * sgn < 0) blastVel.x = 0;
          } else {
            const sgn = rz >= c.z ? 1 : -1;
            rz = c.z + sgn * (c.hd + PR + 0.004);
            if (blastVel.z * sgn < 0) blastVel.z = 0;
          }
          moved = true;
        }
        if (!moved) break;
      }
      return [rx, rz];
    };
    // Sub-step horizontal movement (max 0.18 m/step) + hard depenetration so high-speed Dyna-Jumps NEVER enter or tunnel walls!
    let [nx, nz] = depenetrate(x0, z0);
    const totalStep = Math.hypot(dir.x, dir.z);
    const subSteps = Math.min(12, Math.max(1, Math.ceil(totalStep / 0.18)));
    const sdx = dir.x / subSteps, sdz = dir.z / subSteps;
    for (let st = 0; st < subSteps; st++) {
      const prevX = nx;
      nx += sdx;
      for (const c of allColliders) {
        if (!hitsY(c)) continue;
        if (Math.abs(nx - c.x) < c.hw + PR && Math.abs(nz - c.z) < c.hd + PR) {
          const sgn = prevX < c.x ? -1 : 1;
          nx = c.x + sgn * (c.hw + PR + 0.002);
          if (blastVel.x * sgn < 0) blastVel.x = 0;
        }
      }
      const prevZ = nz;
      nz += sdz;
      for (const c of allColliders) {
        if (!hitsY(c)) continue;
        if (Math.abs(nx - c.x) < c.hw + PR && Math.abs(nz - c.z) < c.hd + PR) {
          const sgn = prevZ < c.z ? -1 : 1;
          nz = c.z + sgn * (c.hd + PR + 0.002);
          if (blastVel.z * sgn < 0) blastVel.z = 0;
        }
      }
    }
    [nx, nz] = depenetrate(nx, nz);
    [nx, nz] = fadeAgent.clampToSeize(nx, nz, myTeam());
    if (gameMode === 'gemgrab') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(GEM_HALF_W - 0.65), GEM_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(GEM_HALF_L - 0.65), GEM_HALF_L - 0.65);
    } else if (gameMode === 'destraball') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(BALL_HALF_W - 0.65), BALL_HALF_W - 0.65);
      const maxBallZ = Math.abs(camera.position.x) < GOAL_HALF_W - 0.45 ? GOAL_BACK_Z - 0.85 : BALL_HALF_L - 0.65;
      camera.position.z = THREE.MathUtils.clamp(nz, -maxBallZ, maxBallZ);
    } else if (gameMode === 'bounty') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(BOUNTY_HALF_W - 0.65), BOUNTY_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(BOUNTY_HALF_L - 0.65), BOUNTY_HALF_L - 0.65);
    } else if (gameMode === 'hotzone') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(HZ_HALF_W - 0.65), HZ_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(HZ_HALF_L - 0.65), HZ_HALF_L - 0.65);
    } else if (gameMode === 'volley') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(VOLLEY_HALF_W - 0.65), VOLLEY_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(VOLLEY_HALF_L - 0.65), VOLLEY_HALF_L - 0.65);
    } else if (gameMode === 'giftsteal') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(GIFT_HALF_W - 0.65), GIFT_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(GIFT_HALF_L - 0.65), GIFT_HALF_L - 0.65);
    } else if (gameMode === 'showdown') {
      camera.position.x = THREE.MathUtils.clamp(nx, -(SD_HALF - 0.65), SD_HALF - 0.65);
      camera.position.z = THREE.MathUtils.clamp(nz, -(SD_HALF - 0.65), SD_HALF - 0.65);
    } else {
      // Outer arena wall inner faces lie at ±35.5; PR=0.45 lets the player walk flush up to the walls without any invisible barrier.
      const ownSide = baseSide(myTeam()),
        inBaseColumn = Math.abs(nx) < BASE.hw + 0.3;
      camera.position.x = THREE.MathUtils.clamp(nx, -35.05, 35.05);
      camera.position.z = THREE.MathUtils.clamp(
        nz,
        inBaseColumn && ownSide < 0 ? -BASE.z1 + 0.6 : -35.05,
        inBaseColumn && ownSide > 0 ? BASE.z1 - 0.6 : 35.05,
      );
      const nowInBase = inOwnBase(camera.position.x, camera.position.z, myTeam());
      if (wasInOwnBase && !nowInBase) {
        spawnInvuln = 2;
        notify('НЕУЯЗВИМОСТЬ · 2.0 С');
      }
      wasInOwnBase = nowInBase;
    }
    const ladderHere = keys.Space && onLadder(camera.position.x, camera.position.z),
      climbing = !!ladderHere && jy <= ladderHere.top + 0.35;
    if (climbing) {
      vy = 0;
      onGround = false;
      jy = Math.min(ladderHere.top + 0.35, jy + 3.2 * dt);
    } else if (keys.Space && onGround && !(hero === 'neon' && slide.time > 0)) {
      const sdJumpMul = gameMode === 'showdown' ? Math.sqrt(0.6) : 1; // 0.5 * 1.20 = 0.60x jump height (+20% over halved height)!
      vy = 6.4 * sdJumpMul * (hero === 'icemage' && iceSkiTime > 0 ? ICEMAGE_SKIS_JUMP_MUL : 1);
      onGround = false;
      playerSound('jump', 9);
    }
    const walked = Math.hypot(camera.position.x - x0, camera.position.z - z0);
    if (onGround && !climbing && !crouching && walked > 0.001 && walked < 2) {
      footTimer += walked;
      const stride = canShiftSprint ? 2.15 : 1.8;
      if (footTimer >= stride) {
        footTimer %= stride;
        footstep(surfaceAt(camera.position.x, camera.position.z, jy), null, canShiftSprint ? 1.1 : 0.8);
        alertBots(camera.position, canShiftSprint ? 13 : 8, myTeam(), ME, 'step');
      }
    } else footTimer = 0;
    const floorY = Math.max(
      groundAt(camera.position.x, camera.position.z, jy),
      topAt(camera.position.x, camera.position.z, jy),
    );
    jet.request = false;
    {
      const want = hero === 'jet' && ability.active > 0 && !climbing && !!keys.Space;
      if(!want&&!onGround&&(jet.active||(hero==='jet'&&ability.active>0)))jet.glide=true;
      jet.active=want;if(want){jet.glide=false;dropDestraBallFor(localUid(),camera.position.x,camera.position.z);}
    }
    if (climbing && (jet.active || jet.glide)) {
      jet.active = jet.glide = false;
    }
    const wasOnGround = onGround;
    if (tesakGrappling) {
      jy += tesakGrappleDy;
      const ceilFootMax = gameMode === 'gemgrab' ? GEM_MAX_FOOT_Y : gameMode === 'bounty' ? BOUNTY_MAX_FOOT_Y : gameMode === 'hotzone' ? HZ_MAX_FOOT_Y : gameMode === 'destraball' ? BALL_MAX_FOOT_Y : 24;
      if (jy > ceilFootMax) jy = ceilFootMax;
      if (jy < floorY) jy = floorY;
      onGround = false;
    } else if (!climbing) {
      if (jet.active) {
        jet.fuel = Math.max(0, ability.active);
        jet.time += dt;
        const targetVy = keys.KeyS ? -11.5 : crouchHeld() ? -5.5 : 5.52;
        vy = THREE.MathUtils.damp(vy, targetVy, keys.KeyS ? 10 : 4.5, dt);
        if (jet.fuel <= 0) {
          jet.active = false;
          jet.glide = true;
        }
      } else {
        if (jet.glide && keys.KeyS) {
          vy = THREE.MathUtils.damp(vy, -11.5, 10, dt);
        } else {
          vy -= 16 * dt;
          if (jet.glide) vy = Math.max(vy, crouchHeld() ? -6.5 : -2.2);
        }
      }
      if (vy > 0) {
        upRay.set(new THREE.Vector3(camera.position.x, jy + crouchHeight + 0.05, camera.position.z), UP);
        upRay.far = vy * dt + 0.25;
        if (upRay.intersectObjects(solids, true).length) vy = 0;
      }
      jy += vy * dt;
      const maxJumpY = gameMode === 'gemgrab'
        ? GEM_MAX_FOOT_Y
        : gameMode === 'bounty'
          ? BOUNTY_MAX_FOOT_Y
          : gameMode === 'hotzone'
            ? HZ_MAX_FOOT_Y
            : gameMode === 'destraball'
            ? BALL_MAX_FOOT_Y
            : (hero === 'dinoded' || hero === 'tesak' || vy > 12 || blastVel.lengthSq() > 0.1 ? 24 : JET_MAX);
      if (jy > maxJumpY) {
        jy = maxJumpY;
        vy = Math.min(vy, 0);
      }
    }
    if (hero === 'tesak') {
      if (!onGround || tesakGrappling) {
        tesakFallPeakY = Math.max(tesakFallPeakY, jy);
      }
    }
    if (hero === 'jet') {
      jetBarEl.style.width = ((jet.fuel / JET_TIME) * 100).toFixed(1) + '%';
      jetSecEl.textContent = jet.fuel.toFixed(1) + ' с';
      jetFuelEl.classList.toggle('flying', jet.active);
      jetFuelEl.classList.toggle('glide', jet.glide);
    }
    setJet(jet.active);
    if (!tesakGrappling && jy <= floorY) {
      jy = floorY;
      vy = 0;
      onGround = true;
      jet.active = jet.glide = false;
      if (hero === 'tesak') {
        const leapNow = tesakAgent.getUltLeap();
        if (leapNow && leapNow.elapsed >= Math.min(0.14, (leapNow.flightTime || 0.14) * 0.55)) {
          tesakAgent.onUltLanded(new THREE.Vector3(camera.position.x, jy, camera.position.z));
          ultimate.active = tesakAgent.getLifestealTime();
          updateAbilityHud();
        } else if (!wasOnGround && !tesakUltFallSafe && !springFallSafe) {
          const fallHeight = tesakFallPeakY - jy;
          const fallDmg = computeTesakFallDamage(fallHeight);
          if (fallDmg > 0) {
            hurtPlayer(fallDmg, 'fall');
            notify(`УРОН ОТ ПАДЕНИЯ (${fallHeight.toFixed(1)} М) · -${fallDmg} HP`);
          }
        }
        tesakFallPeakY = jy;
        tesakUltFallSafe = false;
        springFallSafe = false;
      }
    } else if (jy > floorY + 0.05) onGround = false;
    if (floorY === TOWER_H && jy > floorY + 0.7) {
      jy = floorY + 0.7;
      vy = Math.min(vy, 0);
    }
    crouchHeight = THREE.MathUtils.damp(crouchHeight, hero === 'neon' && slide.time > 0 ? 0.82 : crouching ? 1.05 : 1.7, hero === 'neon' ? 18 : 9, dt);
    // Final post-gravity depenetration: if a jump arc descended onto a thin wall or wall rim, slide cleanly outside before rendering.
    const [finalX, finalZ] = depenetrate(camera.position.x, camera.position.z);
    if (gameMode === 'gemgrab') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(GEM_HALF_W - 0.65), GEM_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(GEM_HALF_L - 0.65), GEM_HALF_L - 0.65);
    } else if (gameMode === 'destraball') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(BALL_HALF_W - 0.65), BALL_HALF_W - 0.65);
      const maxBallZ = Math.abs(camera.position.x) < GOAL_HALF_W - 0.45 ? GOAL_BACK_Z - 0.85 : BALL_HALF_L - 0.65;
      camera.position.z = THREE.MathUtils.clamp(finalZ, -maxBallZ, maxBallZ);
    } else if (gameMode === 'bounty') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(BOUNTY_HALF_W - 0.65), BOUNTY_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(BOUNTY_HALF_L - 0.65), BOUNTY_HALF_L - 0.65);
    } else if (gameMode === 'hotzone') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(HZ_HALF_W - 0.65), HZ_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(HZ_HALF_L - 0.65), HZ_HALF_L - 0.65);
    } else if (gameMode === 'volley') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(VOLLEY_HALF_W - 0.65), VOLLEY_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(VOLLEY_HALF_L - 0.65), VOLLEY_HALF_L - 0.65);
    } else if (gameMode === 'giftsteal') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(GIFT_HALF_W - 0.65), GIFT_HALF_W - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(GIFT_HALF_L - 0.65), GIFT_HALF_L - 0.65);
    } else if (gameMode === 'showdown') {
      camera.position.x = THREE.MathUtils.clamp(finalX, -(SD_HALF - 0.65), SD_HALF - 0.65);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -(SD_HALF - 0.65), SD_HALF - 0.65);
    } else {
      camera.position.x = THREE.MathUtils.clamp(finalX, -35.05, 35.05);
      camera.position.z = THREE.MathUtils.clamp(finalZ, -35.05, 35.05);
    }
    camera.position.y = jy + crouchHeight;
    if (!ignoreWaterNow && !playerWaterHop && inRiver(camera.position.x, camera.position.z) && jy <= 0 && jy > -1.5) {
      if (hero === 'tesak' && tesakPostHookWaterSafe > 0 && triggerTesakWaterHop(camera.position.x, jy, camera.position.z)) {
        // Smooth hop out of river onto bank instead of dying after hook!
      } else {
        playerDied('river');
        return;
      }
    }
  }
  if (mp) {
    for (const r of remotes.values()) {
      if (!r?.g) continue;
      const isFoe = r.team !== myTeam();
      const wolfFarRem = skyeAgent.isWolfActive() && isFoe && r.g.position.distanceTo(camera.position) > SKYE_WOLF_VISION_RADIUS;
      if (wolfFarRem) r.g.visible = false;
      const obscured = isFoe && (wolfFarRem || smokeObscure(camera.position, r.eye));
      r.setBadgeVisible?.(!obscured);
      const remHi = !obscured && bastionUltOn() && r.alive && !r.invulnerable && isFoe;
      setBerserkBrightness(r.g, remHi);
      // 3D enemy/ally footsteps for remote human players in multiplayer (100% SILENT while crouched on Ctrl!)
      if (r.alive && started && !ended && !paused) {
        const rp = r.g.position;
        const rLast = r._lastStepPos || (r._lastStepPos = rp.clone());
        const rDist = Math.hypot(rp.x - rLast.x, rp.z - rLast.z);
        const rDy = Math.abs(rp.y - rLast.y);
        const rCrouched = !!(r.eye && (r.eye.y - rp.y) < 1.38);
        if (!rCrouched && rDist > 0.002 && rDist < 2.2 && rDy < 0.25 && !(gameMode === 'hotzone' && rp.y > 0.35)) {
          r._stepDist = (r._stepDist || 0) + rDist;
          const rSpd = rDist / Math.max(dt, 1e-4);
          const stride = rSpd > 5.5 ? 1.75 : 1.45;
          if (r._stepDist >= stride) {
            r._stepDist %= stride;
            if (rp.distanceToSquared(camera.position) < 52 * 52) {
              footstep(surfaceAt(rp.x, rp.z, rp.y), rp, (rSpd > 5.5 ? 1.35 : 1.05) * (isFoe ? 1.45 : 0.9), true);
              if (isFoe) {
                addSoundPing(rp.x, rp.z, r.team, 38, 1.0);
                alertBots(rp, rSpd > 5.5 ? 13 : 8, r.team, r.foeToken, 'step');
              }
            }
          }
        } else if (rDist >= 2.2 || rCrouched) {
          r._stepDist = 0;
        }
        rLast.copy(rp);
      }
    }
  }
  if (isGuest()) guestBots(dt);
  else {
    const playerLivingNow = started && !ended && hp > 0 && deadT <= 0 && !transit.active && bastionInvisTime <= 0 && !isPlayerDisguisedFromBots();
    const remoteEnemyNow = mp ? allRemotes().find((r) => r.alive && !r.invulnerable && r.team !== myTeam()) : null;
    const remoteLivingNow = !!(mp && started && !ended && remoteEnemyNow);
    const learnerPolicy = behaviorLearner.getPolicy();
    // Continuously train the imitation-learning model on the player's live actions every frame!
    if (playerLivingNow && locked) {
      let nearestBotDist = 999;
      let anyFighting = false;
      for (const bb of bots) {
        if (!bb.alive || bb.team === myTeam()) continue;
        const d = bb.g.position.distanceTo(camera.position);
        if (d < nearestBotDist) nearestBotDist = d;
        if (bb.fight) anyFighting = true;
      }
      const strafeSign = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      behaviorLearner.observeTick({
        dt,
        pos: camera.position,
        inCombat: anyFighting || performance.now() - lastShot < 1400 || performance.now() - lastDamageAt < 1800,
        moving: playerMoving,
        airborne: !onGround,
        crouching: crouchHeld(),
        strafeSign,
        weapon: selected,
        isKnife: selected === 8,
        inBush: isInActiveBush(camera.position),
        hpFrac: hp / PLAYER_MAX_HP,
        nearestEnemyDist: nearestBotDist,
      });
    }

    // Precompute coordinated Gem Grab squad state ONCE per frame for BOTH teams (Solo 1v3 & Friend Match 3v3)!
    const gState = gameMode === 'gemgrab' ? gemGrab.getState() : null;
    const looseList = gameMode === 'gemgrab' ? gemGrab.listLooseGems() : [];
    const looseCount = looseList.length;
    const teamRetreat = {
      red: !!(gState && shouldTeamRotateToBase({ teamRedGems: gState.red, teamBlueGems: gState.blue, team: 'red' })),
      blue: !!(gState && shouldTeamRotateToBase({ teamRedGems: gState.red, teamBlueGems: gState.blue, team: 'blue' })),
    };
    const teamOvertake = {
      red: !!(gState && shouldCollectFloorToOvertake({ teamRedGems: gState.red, teamBlueGems: gState.blue, looseCount, team: 'red' })),
      blue: !!(gState && shouldCollectFloorToOvertake({ teamRedGems: gState.red, teamBlueGems: gState.blue, looseCount, team: 'blue' })),
    };
    const blueWinningWH = !!(gState && shouldWallhackHuntPlayer({ teamRedGems: gState.red, teamBlueGems: gState.blue, playerAlive: playerLivingNow, looseCount, team: 'red' }));
    const redWinningWH = !!(mp && gState && shouldWallhackHuntPlayer({ teamRedGems: gState.red, teamBlueGems: gState.blue, playerAlive: remoteLivingNow, looseCount, team: 'blue' }));
    let whPingLive = false;
    if (blueWinningWH) {
      if (!whLastPingPos) {
        whPingClock = 0;
        whLastPingPos = camera.position.clone();
      } else {
        whPingClock += dt;
        if (whPingClock >= WH_PING_PERIOD) {
          whPingClock %= WH_PING_PERIOD;
          whLastPingPos = camera.position.clone();
        }
      }
      whPingLive = whPingClock < WH_PING_DURATION; // 1/10 second (0.10 s) WH ping once per 1.0 s!
      if (whPingLive) whLastPingPos = camera.position.clone();
      if (!whAlertActive) {
        whAlertActive = true;
        notify('РАДАР ВРАГОВ: ПИНГ ВАШЕЙ ПОЗИЦИИ РАЗ В СЕКУНДУ!');
      }
    } else {
      whAlertActive = false;
      whPingClock = 0;
      whLastPingPos = null;
    }
    let blueWhPingLive = false;
    if (redWinningWH && remote?.eye) {
      if (!blueWhLastPingPos) {
        blueWhPingClock = 0;
        blueWhLastPingPos = remote.eye.clone();
      } else {
        blueWhPingClock += dt;
        if (blueWhPingClock >= WH_PING_PERIOD) {
          blueWhPingClock %= WH_PING_PERIOD;
          blueWhLastPingPos = remote.eye.clone();
        }
      }
      blueWhPingLive = blueWhPingClock < WH_PING_DURATION;
      if (blueWhPingLive) blueWhLastPingPos = remote.eye.clone();
    } else {
      blueWhPingClock = 0;
      blueWhLastPingPos = null;
    }
    const teamGemClaims = {
      red: gameMode === 'gemgrab' && !teamRetreat.red && !blueWinningWH
        ? assignHeroGemTargets(
            bots.filter((bb) => bb.alive && bb.heroBot && (bb.team || 'red') === 'red').map((bb) => ({ heroId: bb.heroBot, pos: bb.g.position })),
            looseList,
          )
        : new Map(),
      blue: gameMode === 'gemgrab' && !teamRetreat.blue && !redWinningWH
        ? assignHeroGemTargets(
            bots.filter((bb) => bb.alive && bb.heroBot && bb.team === 'blue').map((bb) => ({ heroId: bb.heroBot, pos: bb.g.position })),
            looseList,
          )
        : new Map(),
    };
    const aiClock = performance.now() * 0.001;

    // Precompute coordinated Destraball roles ONCE per frame: exactly ONE designated bot per team takes/carries the ball while teammates escort & cover!
    const destraState = gameMode === 'destraball' ? destraballMode.getState() : null;
    const designatedBallBot = { blue: null, red: null };
    if (destraState) {
      for (const team of ['blue', 'red']) {
        const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === team);
        if (!teamBots.length) continue;
        const holdingBot = teamBots.find((bb) => destraState.carrierUid === `bot_${bb.index}`);
        if (holdingBot) {
          designatedBallBot[team] = holdingBot;
        } else if (destraState.carrierTeam === team) {
          // A human teammate already holds the ball -> all teammate bots escort & shoot enemies!
          designatedBallBot[team] = null;
        } else {
          // Ball is loose or held by enemy -> assign the single closest living bot to claim the ball!
          // If ball is loose right next to a living human teammate (< 4.5 m), let the human take it and escort instead.
          const humanNearLoose =
            !destraState.carrierUid &&
            team === myTeam() &&
            playerLivingNow &&
            Math.hypot(camera.position.x - destraState.ballX, camera.position.z - destraState.ballZ) < 4.5;
          if (!humanNearLoose) {
            let best = null, bestD = Infinity;
            for (const bb of teamBots) {
              const d = Math.hypot(bb.g.position.x - destraState.ballX, bb.g.position.z - destraState.ballZ);
              if (d < bestD) { bestD = d; best = bb; }
            }
            designatedBallBot[team] = best;
          }
        }
      }
    }

    let sdPathBudget = 2; // Cap Showdown A* solves per frame so 9 bots never spike a single frame!
    for (const b of bots) {
      if (!b.alive) {
        setBerserkBrightness(b.g, false, b.hp);
        if (b.stunSpot) b.stunSpot.visible = false;
        if (b.barleyAura) b.barleyAura.visible = false;
        if (b.barleyChargeGlow) b.barleyChargeGlow.visible = false;
        if (b.botKnife) b.botKnife.visible = false;
        if (b.spawnShieldDome) b.spawnShieldDome.visible = false;
        if (b.dying >= 0) animateDeath(b, dt);
        if (gameMode !== 'showdown') {
          b.respawn -= dt;
          if (b.respawn <= 0) spawn(b);
        }
        continue;
      }
      const bTeam = b.team || 'red';
      const isBlueBot = bTeam === 'blue';
      const foeHumanLiving = isBlueBot ? remoteLivingNow : playerLivingNow;
      const foeHumanPos = isBlueBot ? (remote?.eye || NOWHERE) : (skyeAgent?.tranceEye?.() || camera.position);
      const myTeamRetreat = teamRetreat[bTeam];
      const myTeamOvertake = teamOvertake[bTeam];
      const myTeamWH = isBlueBot ? redWinningWH : blueWinningWH;
      const myTeamWhLive = isBlueBot ? blueWhPingLive : whPingLive;
      const myTeamWhPos = isBlueBot ? blueWhLastPingPos : whLastPingPos;
      b.lastSeenAge = Math.min(99, (b.lastSeenAge ?? 99) + dt);
      // Update pulsed WH (0.1 s every 1.0 s) & 10-gem retreat flags BEFORE botAttack!
      b.whActive = gameMode === 'gemgrab' && myTeamWH;
      b.whPulseLive = gameMode === 'gemgrab' && myTeamWH && myTeamWhLive;
      b.whTargetPos = gameMode === 'gemgrab' && myTeamWH ? myTeamWhPos : null;
      if (b.heroBot) {
        const wasRet = !!b.heroRetreating;
        if (myTeamRetreat) {
          b.heroRetreating = true;
          if (!wasRet) { b.repath = 0; b.chase = false; b.path = []; }
        } else if (wasRet && !myTeamRetreat && (b.gems || 0) < 4) {
          b.heroRetreating = false;
        }
        b.knifeSprintTime = Math.max(0, (b.knifeSprintTime || 0) - dt);
        // Passive ability charge rate for Hero Bots! (Nova bots charge Q smoke 1.5x slower)
        b.qCharge?.tick(dt * HERO_BOT_PASSIVE_CHARGE_MULT * (b.heroBot === 'nova' ? (1 / 1.5) : 1));
        b.eCharge?.tick(dt * HERO_BOT_PASSIVE_CHARGE_MULT);
        if (!(b.heroBot === '6luX4' && (b.luxDisguiseTime || 0) > 0)) {
          b.xCharge?.tick(dt * HERO_BOT_PASSIVE_CHARGE_MULT);
        }
        gemGrab.tryBotPickupMedkit(b);
        bountyMode.tryBotPickupMedkit(b);
        destraballMode.tryBotPickupMedkit(b);
        hotzoneMode.tryBotPickupMedkit(b);
        volleyMode.tryBotPickupMedkit(b);
        const botEyePos = b.g.position.clone().add(new THREE.Vector3(0, 1.35, 0));

        // Gather closest living enemy target (opposing human or opposing Hero Bot) for proximity ultimates (6luX4 X / Nova X)
        const findClosestEnemyForUlt = (maxR) => {
          let best = null, bestD = maxR;
          if (foeHumanLiving && foeHumanPos !== NOWHERE) {
            const d = botEyePos.distanceTo(foeHumanPos);
            if (d <= bestD) { bestD = d; best = { kind: isBlueBot ? 'remote' : 'me', pos: foeHumanPos, dist: d }; }
          }
          if (gameMode === 'showdown' && mp) {
            for (const r of allRemotes()) {
              if (!r?.alive || !r.eye || r.team === bTeam) continue;
              const d = botEyePos.distanceTo(r.eye);
              if (d <= bestD) { bestD = d; best = { kind: 'remote', remote: r, pos: r.eye, dist: d }; }
            }
          }
          for (const ob of bots) {
            if (!ob.alive || (ob.team || 'red') === bTeam) continue;
            const op = ob.g.position.clone().add(new THREE.Vector3(0, 1.35, 0));
            const d = botEyePos.distanceTo(op);
            if (d <= bestD) { bestD = d; best = { kind: 'bot', bot: ob, pos: op, dist: d }; }
          }
          return best;
        };

        const botCarryingGift = gameMode === 'giftsteal' && giftMode.botHasGift(b);
        // Gift Steal: bots carrying a gift throw it toward their own base, sprint at full speed to pick it up, and throw again!
        if (botCarryingGift) {
          b._giftThrowCd = Math.max(0, (b._giftThrowCd || 0) - dt);
          if (b._giftThrowCd <= 0) {
            const tRes = giftMode.tryBotThrowGift(b, !!b.xCharge?.ready);
            if (tRes) {
              if (tRes === 'ult') b.xCharge?.consume();
              b._giftThrowCd = 0.85;
              b.repath = 0;
            }
          }
        }
        if (b.heroBot === 'pulse') {
          // Bot Pulse: support its HUMAN (non-bot!) teammate with Medical Pills (E), Healing Station (X), and Pulse Regen (Q)!
          const bMaxHp = b.maxHealth || PLAYER_MAX_HP;
          if ((b.pulseSelfHealTime || 0) > 0) {
            const part = Math.min(dt, b.pulseSelfHealTime);
            b.pulseSelfHealTime = Math.max(0, b.pulseSelfHealTime - part);
            b.health = Math.min(bMaxHp, b.health + (80 * part) / 4);
            b.fg.scale.x = Math.max(0.001, b.health / bMaxHp);
            b.fg.position.x = -(1 - b.health / bMaxHp) * 0.48;
          }
          const findHumanAlly = () => {
            let best = null, bestD = Infinity;
            if (bTeam === myTeam() && playerLivingNow) {
              const d = b.g.position.distanceTo(camera.position);
              if (d < bestD) { bestD = d; best = { pos: new THREE.Vector3(camera.position.x, 0, camera.position.z), isLocal: true, hurt: hp < playerMaxHp() * 0.9, dist: d }; }
            }
            if (mp) {
              for (const r of allRemotes()) {
                if (r?.alive && r.team === bTeam && r.g) {
                  const d = b.g.position.distanceTo(r.g.position);
                  if (d < bestD) { bestD = d; best = { pos: r.g.position.clone(), isLocal: false, hurt: true, dist: d }; }
                }
              }
            }
            return best;
          };
          const humanAlly = findHumanAlly();
          if (!botCarryingGift && !(gameMode === 'destraball' && destraballMode.botHasBall(b))) {
            // 1. X Ultimate (Healing Station, 9 pts): place right near the human teammate (or self if none)!
            if (b.xCharge?.ready) {
              const dropPos = humanAlly && humanAlly.dist <= 22 ? humanAlly.pos.clone() : b.g.position.clone();
              if (humanAlly && humanAlly.dist > 1.5) {
                const toBot = b.g.position.clone().sub(humanAlly.pos).setY(0);
                if (toBot.lengthSq() > 1e-4) dropPos.addScaledVector(toBot.normalize(), Math.min(2.2, humanAlly.dist * 0.3));
              }
              b.xCharge.consume();
              engineerStations.placeForTeam(dropPos, bTeam, 'heal');
              if (bTeam === myTeam()) notify('БОТ ПУЛЬС ПОСТАВИЛ СТАНЦИЮ ХИЛА РЯДОМ С ВАМИ!');
            }
            // 2. E Ability (Medical Pill, 6 pts): lob a ±60 HP healing pill right near the human teammate!
            if (b.eCharge?.ready) {
              const pillTarget = humanAlly && humanAlly.dist <= 18
                ? humanAlly.pos.clone()
                : (() => {
                    const nearE = findClosestEnemyForUlt(15);
                    return nearE && !visibility.blocked(botEyePos, nearE.pos) ? nearE.pos.clone().setY(0) : null;
                  })();
              if (pillTarget) {
                b.eCharge.consume();
                heroEAbilities.throwPillFrom(botEyePos.clone(), pillTarget, bTeam);
                if (humanAlly && bTeam === myTeam()) notify('БОТ ПУЛЬС КИНУЛ ВАМ ЛЕЧЕБНУЮ ПИЛЮЛЮ!');
              }
            }
            // 3. Q Ability (Pulse Regen, 5 pts): self-heal & burst heal nearby human teammate!
            if (b.qCharge?.ready && (b.health < bMaxHp * 0.85 || (humanAlly && humanAlly.hurt && humanAlly.dist <= 14))) {
              b.qCharge.consume();
              b.pulseSelfHealTime = 4.0;
              fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'heal', 12, 3.5);
              sound('heal', b.g.position, 0.7);
              if (humanAlly && humanAlly.isLocal && humanAlly.dist <= 14) {
                applyPlayerHeal(40);
                healFx.burst(0.8);
                notify('БОТ ПУЛЬС ПОДЛЕЧИЛ ВАС (+40 HP)!');
              }
            }
          }
        } else if (b.heroBot === 'barley') {
          b.barleyUltTime = Math.max(0, (b.barleyUltTime || 0) - dt);
          if (!b.fight) b.barleyCharge = Math.max(0, (b.barleyCharge || 0) - dt * 1.5);
          // Bot Barley E (7 pts): throw sticky slow bottle onto closest visible enemy within 8 tiles (24 m)
          if (b.eCharge?.ready && !botCarryingGift && !(gameMode === 'destraball' && destraballMode.botHasBall(b))) {
            const nearS = findClosestEnemyForUlt(BARLEY_SLOW_RANGE);
            if (nearS && !visibility.blocked(botEyePos, nearS.pos) && !smokeObscure(botEyePos, nearS.pos)) {
              const sFrom = [b.g.position.x, b.g.position.y + 1.5, b.g.position.z];
              const sTo = [nearS.pos.x, 0, nearS.pos.z];
              b.eCharge.consume();
              brawlAgents.castBarleySlowBottleFrom(b.g.position, nearS.pos, bTeam);
              if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'barleySlow', s: sFrom, e: sTo, team: bTeam });
            }
          }
          if (b.barleyAura) {
            b.barleyAura.visible = b.barleyUltTime > 0 && !smokeObscure(camera.position, botEyePos);
            if (b.barleyAura.visible) {
              b.barleyAura.rotation.y += dt * 5;
              b.barleyAura.material.opacity = 0.28 + 0.14 * Math.sin(performance.now() * 0.012);
            }
          }
          if (b.barleyChargeGlow) {
            const ch = b.barleyCharge || 0;
            b.barleyChargeGlow.visible = ch > 0.08 && !smokeObscure(camera.position, botEyePos);
            if (b.barleyChargeGlow.visible) b.barleyChargeGlow.scale.setScalar(0.55 + ch * 1.15);
          }
        } else if (b.heroBot === '6luX4') {
          // Bot 6luX4 uses the EXACT same Spy Disguise signature ultimate as Player 6luX4!
          // Disguises ONCE on casting X for 17 s (does NOT re-disguise if she gets another kill while disguised!).
          if ((b.luxDisguiseTime || 0) > 0) {
            b.luxDisguiseTime = Math.max(0, b.luxDisguiseTime - dt);
            if (b.luxDisguiseTime <= 0 && b.luxActiveDisguise) {
              b.luxActiveDisguise = null;
              applyBotDisguise(b, null);
            }
          } else if (b.xCharge?.ready && !botCarryingGift && b.luxLastVictim) {
            b.xCharge.consume();
            b.luxActiveDisguise = { ...b.luxLastVictim };
            b.luxDisguiseTime = HEROES['6luX4'].ultimate.duration;
            applyBotDisguise(b, b.luxActiveDisguise);
            abilityVisual('6luX4', b.g.position.clone(), true);
            sound('luxMask', b.g.position, 0.85);
          }
        } else if (b.heroBot === 'bibi') {
          // Smooth healing ticks for Bot Bibi's E (150 HP / 4 s) and X regen (60 HP / 4 s)
          const bMaxHp = b.maxHealth || PLAYER_MAX_HP;
          let healedBot = false;
          if ((b.bibiHealTime || 0) > 0) {
            const part = Math.min(dt, b.bibiHealTime);
            b.bibiHealTime = Math.max(0, b.bibiHealTime - part);
            b.health = Math.min(bMaxHp, b.health + (150 * part) / 4);
            healedBot = true;
          }
          if ((b.bibiRegenTime || 0) > 0) {
            const part = Math.min(dt, b.bibiRegenTime);
            b.bibiRegenTime = Math.max(0, b.bibiRegenTime - part);
            b.health = Math.min(bMaxHp, b.health + (60 * part) / 4);
            healedBot = true;
          }
          if (healedBot) {
            b.fg.scale.x = Math.max(0.001, b.health / bMaxHp);
            b.fg.position.x = -(1 - b.health / bMaxHp) * 0.48;
            if (Math.random() < dt * 8) fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'heal', 3, 2.2);
          }
          // Animate Bibi's single native bat in her hands (rest pose when idle, wide swing when attacking)
          if (b.botBat) {
            const rp = b.botBat.userData?.restPos || [0.24, 0.86, 0.38];
            const rr = b.botBat.userData?.restRot || [-0.25, -0.2, -0.45];
            if ((b.bibiBatSwing || 0) > 0) {
              b.bibiBatSwing = Math.max(0, b.bibiBatSwing - dt);
              const u = 1 - b.bibiBatSwing / BIBI_BAT_SWING_DUR;
              const dSign = b.bibiBatDir || 1;
              const sweep = Math.sin(u * Math.PI);
              const arc = (u * 2 - 1) * dSign;
              b.botBat.position.set(rp[0] - 0.24 + arc * 0.34, rp[1] + sweep * 0.10, rp[2] + sweep * 0.30);
              b.botBat.rotation.set(rr[0] + sweep * 0.85, rr[1] + arc * 1.45, rr[2] - dSign * sweep * 0.65);
            } else {
              b.botBat.position.set(rp[0], rp[1], rp[2]);
              b.botBat.rotation.set(rr[0], rr[1], rr[2]);
            }
          }
          // 1. E Ability (7 pts): cast self-heal (+150 HP / 4 s) whenever NOT at max HP!
          if (b.eCharge?.ready && !botCarryingGift && b.health < bMaxHp - 0.5 && (b.bibiHealTime || 0) <= 0) {
            b.eCharge.consume();
            b.bibiHealTime = 4.0;
            fx.sparks(b.g.position.clone().add(new THREE.Vector3(0, 1.1, 0)), null, 'heal', 12, 3.6);
            sound('heal', b.g.position, 0.65);
          }
          // 2. X Ultimate (9 pts): if she sees any enemy inside BIBI_ULT_RANGE (14.72 m), pull them in & keep fighting!
          if (b.xCharge?.ready && !botCarryingGift && !(gameMode === 'destraball' && destraballMode.botHasBall(b))) {
            const nearU = findClosestEnemyForUlt(BIBI_ULT_RANGE - 0.4);
            if (nearU && !visibility.blocked(botEyePos, nearU.pos) && !smokeObscure(botEyePos, nearU.pos)) {
              const dir = nearU.pos.clone().sub(botEyePos);
              dir.y = 0;
              if (dir.lengthSq() > 1e-4) {
                dir.normalize();
                b.g.rotation.y = Math.atan2(dir.x, dir.z);
                const pulled = brawlAgents.castBibiUltFrom(b.g.position, dir, bTeam, b);
                if (pulled > 0) {
                  b.xCharge.consume();
                  b.bibiRegenTime = 4.0;
                  b.bibiBatSwing = BIBI_BAT_SWING_DUR;
                  b.bibiBatDir = 1;
                  b.repath = 0;
                }
              }
            }
          }
          // 3. Q Ability (5 pts): launch bouncing pink bubblegum whenever she sees any enemy in line of sight!
          if (b.qCharge?.ready && !botCarryingGift && !(gameMode === 'destraball' && destraballMode.botHasBall(b))) {
            const nearQ = findClosestEnemyForUlt(38);
            if (nearQ && !visibility.blocked(botEyePos, nearQ.pos) && !smokeObscure(botEyePos, nearQ.pos)) {
              const dir = nearQ.pos.clone().sub(botEyePos);
              dir.y = 0;
              if (dir.lengthSq() > 1e-4) {
                dir.normalize();
                b.qCharge.consume();
                brawlAgents.castBubbleFrom(botEyePos, dir, bTeam, b);
              }
            }
          }
        } else if (b.heroBot === 'nova') {
          // 1. Cast X (Gravity Pulse, 20 m) ONLY when an enemy is in Nova's visual FOV within 20 m (NEVER through smokes or bushes!).
          if (b.xCharge?.ready && !botCarryingGift) {
            const nearT = findClosestEnemyForUlt(NOVA_BOT_ULT_RADIUS);
            if (nearT) {
              const toPl = nearT.pos.clone().sub(botEyePos);
              const plYaw = Math.atan2(toPl.x, toPl.z);
              const yawErr = Math.abs(Math.atan2(Math.sin(plYaw - b.g.rotation.y), Math.cos(plYaw - b.g.rotation.y)));
              const inNovaFov = yawErr <= Math.PI * 0.48;
              const novaHasVisual = inNovaFov && !visibility.blocked(botEyePos, nearT.pos) && !smokeObscure(botEyePos, nearT.pos);
              if (novaShouldCastUlt({ dist: nearT.dist, xReady: true, hasVisualContact: novaHasVisual })) {
                b.xCharge.consume();
                abilityVisual('nova', b.g.position.clone(), true);
                if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'novaUlt', p: b.g.position.toArray(), team: bTeam });
                // Hit every enemy within 20 m (against Skye's real trance body, NOT her remote wolf camera)!
                const myRealBodyPos = skyeAgent?.tranceEye?.() || camera.position;
                if (!isBlueBot && playerLivingNow && botEyePos.distanceTo(myRealBodyPos) <= NOVA_BOT_ULT_RADIUS) {
                  ability.slow = Math.max(ability.slow, 4);
                  updateStatusHud();
                  const wasAlive = hp > 0 && deadT <= 0;
                  hurtPlayer(NOVA_BOT_ULT_DAMAGE, 'nova_ult');
                  if (wasAlive && (hp <= 0 || deadT > 0)) { b.qCharge?.add(3); b.xCharge?.add(3); }
                  notify('НОВА ПРИМЕНИЛА ГРАВИ-ИМПУЛЬС!');
                } else if (isBlueBot && remoteLivingNow && botEyePos.distanceTo(remote.eye) <= NOVA_BOT_ULT_RADIUS) {
                  mpSend({ t: 'dmg', n: NOVA_BOT_ULT_DAMAGE, by: 'nova_ult', slow: 4 });
                }
                for (const ob of bots) {
                  if (!ob.alive || (ob.team || 'red') === bTeam) continue;
                  if (ob.g.position.distanceTo(b.g.position) <= NOVA_BOT_ULT_RADIUS) {
                    ob.slowTime = Math.max(ob.slowTime || 0, 4);
                    ob.stunColor = 0xb86bff;
                    if (hurtBot(ob, NOVA_BOT_ULT_DAMAGE, ob.g.position.clone().sub(b.g.position).normalize(), botEyePos)) {
                      b.qCharge?.add(3); b.xCharge?.add(3);
                    }
                  }
                }
              }
            }
          }
          // 2. Throw Q (Hollow Purple Smoke) to zone the gem spawn, support WH push, or protect her defensive base spot!
          if (b.qCharge?.ready && !botCarryingGift) {
            const ownSmokes = heroUltimates.getNovaSmokes(bTeam);
            const smokeTarget = novaChooseSmokeTarget({
              pos: b.g.position,
              retreating: !!b.heroRetreating,
              wh: !!b.whActive,
              playerPos: foeHumanLiving && foeHumanPos !== NOWHERE ? foeHumanPos : null,
              ownSmokes,
              nearestGem: gemGrab.nearestLooseGem(b.g.position, 22),
              team: bTeam,
            });
            if (smokeTarget) {
              b.qCharge.consume();
              const sFrom = [b.g.position.x, 1.45, b.g.position.z];
              const sTo = [smokeTarget.x, smokeTarget.y, smokeTarget.z];
              heroUltimates.throwNovaSmokeAt(sFrom, sTo, bTeam);
              if (mp && !isGuest()) mpSend({ t: 'botAbility', kind: 'novaSmoke', p: sFrom, e: sTo, team: bTeam });
              if (bTeam !== myTeam()) notify('НОВА БРОСИЛА ФИОЛЕТОВЫЙ СМОК!');
            }
          }
        }
      }
      if (b.dying >= 0 || b.g.rotation.x) {
        b.dying = -1;
        b.g.rotation.x = 0;
        if (b.hp) b.hp.visible = true;
      }
      // Passive out-of-combat regeneration for bots: 3.3 s in Showdown, 4.0 s in all other modes -> +7% Max HP / sec!
      {
        const bMaxSd = b.maxHealth || PLAYER_MAX_HP;
        const botRegenDelayMs = gameMode === 'showdown' ? 3300 : 4000;
        if (b.health < bMaxSd && (performance.now() - (b.lastHurtAt || 0)) >= botRegenDelayMs) {
          b.health = Math.min(bMaxSd, b.health + bMaxSd * 0.07 * dt);
          b.fg.scale.x = Math.max(0.001, b.health / bMaxSd);
          b.fg.position.x = -(1 - b.health / bMaxSd) * 0.48;
        }
      }
      // Smoke occlusion & Skye Wolf nearsight (0.5x bot sight = 21 m) hide far enemy bots & HP bars!
      const botMid = b.g.position.clone().add(new THREE.Vector3(0, 1.35, 0));
      const wolfNearsightHidden = skyeAgent.isWolfActive() && b.team !== myTeam() && botMid.distanceTo(camera.position) > SKYE_WOLF_VISION_RADIUS;
      b.g.visible = !wolfNearsightHidden && !b.spectatedHidden;
      const smokeHidden = wolfNearsightHidden || !!b.spectatedHidden || smokeObscure(camera.position, botMid);
      if (b.hp) b.hp.visible = !smokeHidden;
      // Bastion Berserk Ultimate: keep enemy bots in their exact original colors, simply brightened (NO orange fire overlay!).
      const showBerserkHi = bastionUltOn() && b.team !== myTeam() && !smokeHidden;
      setBerserkBrightness(b.g, showBerserkHi, b.hp);
      b.frostTime = Math.max(0, (b.frostTime || 0) - dt);
      applyFrostEffect(b.g, b.alive && b.frostTime > 0 && !smokeHidden, dt, camera.position);
      // Pulsing glowing face spot whenever a bot is stunned/slowed (colored by stun hero: Neon cyan, Nova purple, 6luX4 pink).
      const botStunned = ((b.slowTime || 0) > 0 || (b.stunTime || 0) > 0) && !smokeHidden;
      if (botStunned) {
        if (!b.stunSpot) {
          const sg = new THREE.Group();
          const coreMat = new THREE.MeshBasicMaterial({ color: 0xb86bff, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
          const haloMat = new THREE.MeshBasicMaterial({ color: 0xb86bff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
          const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), coreMat);
          const halo = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.29, 24), haloMat);
          core.raycast = halo.raycast = () => {};
          sg.add(core, halo);
          sg.position.set(0, 1.84, 0.26);
          sg.userData = { coreMat, haloMat, halo };
          b.g.add(sg);
          b.stunSpot = sg;
        }
        const col = b.stunColor || 0xb86bff;
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.016 + b.index * 1.7);
        b.stunSpot.visible = true;
        b.stunSpot.userData.coreMat.color.setHex(col);
        b.stunSpot.userData.haloMat.color.setHex(col);
        b.stunSpot.userData.coreMat.opacity = 0.65 + 0.35 * pulse;
        b.stunSpot.userData.haloMat.opacity = 0.30 + 0.50 * (1 - pulse);
        b.stunSpot.scale.setScalar(0.88 + 0.36 * pulse);
        b.stunSpot.userData.halo.lookAt(camera.position);
      } else if (b.stunSpot) {
        b.stunSpot.visible = false;
      }
      if (b.blindTime > 0) {
        // Blinded bots do NOT stand still: they panic-dodge by jumping & strafing left/right unpredictably!
        b.fight = b.chase = false;
        const bp = b.g.position;
        b.blindStrafeT = (b.blindStrafeT || 0) - dt;
        if (b.blindStrafeT <= 0) {
          b.blindStrafeDir = b.blindStrafeDir ? -b.blindStrafeDir : (Math.random() < 0.5 ? -1 : 1);
          b.blindStrafeT = 0.34 + Math.random() * 0.38;
        }
        b.blindJumpCd = (b.blindJumpCd || 0) - dt;
        if (b.blindJumpCd <= 0 && (b.jumpY || 0) <= 0.01) {
          b.jumpVy = 6.2;
          b.blindJumpCd = 0.48 + Math.random() * 0.36;
        }
        const ba = b.g.rotation.y;
        const blindStep = (b.blindStrafeDir || 1) * 4.2 * Math.min(dt, 0.1) * (b.kuferSlowTime > 0 ? KUFER_SMOKE_SLOW_FACTOR : 1) * (brawlAgents.isInBarleySlowPuddle(bp, bTeam) ? BARLEY_SLOW_FACTOR : 1);
        const bnx = bp.x + Math.cos(ba) * blindStep;
        const bnz = bp.z - Math.sin(ba) * blindStep;
        if (!isBlockedBotPos(bnx, bnz, bp.y)) {
          bp.x = bnx;
          bp.z = bnz;
        } else {
          b.blindStrafeDir = -(b.blindStrafeDir || 1);
          b.blindStrafeT = 0.35;
        }
        animateBot(b, dt);
        b.hp.lookAt(camera.position);
        continue;
      }
      if(b.stunTime>0){b.stunTime=Math.max(0,b.stunTime-dt);b.fight=b.chase=false;animateBot(b,dt);b.hp.lookAt(camera.position);continue;}
      const p = b.g.position,
        S = b.sz || 1;
      b.phase += dt * 2;
      if (b.headParts) for (const part of b.headParts) part.rotation.y = Math.sin(b.phase * 0.7 + b.index) * 0.35;
      b.slowTime = Math.max(0, (b.slowTime || 0) - dt);
      b.boostTime = Math.max(0, (b.boostTime || 0) - dt);
      b.potionSpeedTime = Math.max(0, (b.potionSpeedTime || 0) - dt);
      b.potionFuryTime = Math.max(0, (b.potionFuryTime || 0) - dt);
      if ((b.potionIronTime || 0) > 0) {
        b.potionIronTime = Math.max(0, b.potionIronTime - dt);
        if (b.potionIronTime <= 0) b.necroShield = 0;
      }
      b.milliWallSlowTime = Math.max(0, (b.milliWallSlowTime || 0) - dt);
      b.milliWallBoostTime = Math.max(0, (b.milliWallBoostTime || 0) - dt);
      b.fadeSlowTime = Math.max(0, (b.fadeSlowTime || 0) - dt);
      b.fadeBlindTime = Math.max(0, (b.fadeBlindTime || 0) - dt);
      b.fadeDeafTime = Math.max(0, (b.fadeDeafTime || 0) - dt);
      const botBoostMoveMul = (b.boostTime > 0 ? 1.2 : 1) * (b.potionSpeedTime > 0 ? ALCH_POTION_SPEED_MUL : 1) * (b.milliWallSlowTime > 0 ? 0.5 : 1) * (b.milliWallBoostTime > 0 ? 1.7 : 1) * (b.fadeSlowTime > 0 ? FADE_PROWLER_SLOW_MUL : 1) * (gameMode === 'giftsteal' ? giftMode.getCarrySpeedMul(`bot_${b.index}`) : 1);
      b.kuferSlowTime = Math.max(0, (b.kuferSlowTime || 0) - dt);
      b.shield = Math.max(0, (b.shield || 0) - dt);
      if (b.spawnShieldDome) {
        b.spawnShieldDome.visible = isBrawlMode() && b.alive && b.shield > 0 && !smokeHidden;
      }
      const novaSpeedMul = b.heroBot === 'nova' && heroUltimates.isInNovaSmoke(p, bTeam) ? 1.1 : 1;
      const kuferBotSlowMul = b.kuferSlowTime > 0 ? KUFER_SMOKE_SLOW_FACTOR : 1;
      const barleyBotSlowMul = brawlAgents.isInBarleySlowPuddle(p, bTeam) ? BARLEY_SLOW_FACTOR : 1;
      const inBaseOrBarrier = !isBrawlMode() && (inOwnBase(p.x, p.z, bTeam) || p.z * S > 34.5);
      if (inBaseOrBarrier) {
        const movementDt = dt * (b.slowTime > 0 ? 0.45 : 1) * barleyBotSlowMul * (b.shield > 0 ? 1.3 : 1) * botBoostMoveMul * novaSpeedMul * kuferBotSlowMul;
        const gateX = b.exitGate || (b.homeSide || 1) * 15;
        const targetX = p.z * S > 37.5 ? gateX : p.x;
        const targetZ = p.z * S > 37.5 && Math.abs(p.x - gateX) > 0.6 ? S * 39 : S * 32.5;
        const dx = targetX - p.x, dz = targetZ - p.z, dist = Math.hypot(dx, dz);
        const step = 5.0 * movementDt;
        if (dist > 0.05) {
          turnBot(b, Math.atan2(dx, dz), dt * 2);
          moveBotWithCollision(b, (dx / dist) * Math.min(dist, step), (dz / dist) * Math.min(dist, step));
        }
        b.repath = 0;
        b.path = [];
        animateBot(b, dt);
        b.hp.lookAt(camera.position);
        continue;
      }
      const engaged = botAttack(b, dt);
      // Knife-sprint: guaranteed 5 s after killing the player + learned out-of-combat knife rotation!
      if (b.heroBot) {
        b.knifeRotating = !b.fight && !b.whActive && (b.heroRetreating || (b.path?.length || 0) > 6) && learnerPolicy.knifeRotateProb >= 0.30;
        const runningKnife = !b.fight && ((b.knifeSprintTime || 0) > 0 || b.knifeRotating);
        if (b.botKnife) b.botKnife.visible = runningKnife && !smokeHidden;
        // Learned movement bunny-hop while rotating!
        if (!b.fight && (b.path?.length || 0) > 2 && (b.jumpY || 0) <= 0.01 && Math.random() < learnerPolicy.jumpMoveProbPerSec * dt) {
          b.jumpVy = 6.0;
        }
      }
      const knifeSpeedMul = b.heroBot && !b.fight && !b.sneakCrouch && ((b.knifeSprintTime || 0) > 0 || b.knifeRotating) ? 1.2 : 1.0;
      const sneakSpeedMul = b.sneakCrouch ? 0.55 : 1.0;
      const movementDt = dt * (b.slowTime > 0 ? 0.45 : 1) * barleyBotSlowMul * (b.shield > 0 ? 1.3 : 1) * botBoostMoveMul * novaSpeedMul * kuferBotSlowMul * knifeSpeedMul * sneakSpeedMul;
      // Rush: run to the assigned post while no enemy is seen; any fight or chase ends it.
      if (b.rush && (engaged || b.fight || b.chase || (b.rushT += dt) > 40)) b.rush = false;
      if (b.rush && !b.rushGoal && !inOwnBase(p.x, p.z, bTeam)) b.repath = 0;
      if (b.rush && b.rushGoal && Math.hypot(p.x - b.rushGoal.x, p.z - b.rushGoal.z) < 3) b.rush = false;
      if (b.climb) {
        botClimb(b, dt, engaged);
        animateBot(b, dt);
        b.hp.lookAt(camera.position);
        continue;
      }
      if (b.springFlight) {
        animateBot(b, dt);
        b.hp.lookAt(camera.position);
        continue;
      }
      b.repath = (b.repath || 0) - dt;
      // Keep moving EVEN WHILE SHOOTING during 10-gem base retreat (until behind own base wall) OR during WH hunt!
      const whHuntRef = foeHumanPos !== NOWHERE ? foeHumanPos : camera.position;
      const inBaseDefense = !!(gameMode === 'gemgrab' && b.heroBot && b.heroRetreating && p.z * S >= 29.0);
      const kiteMove = !!(b.heroBot && ((b.heroRetreating && p.z * S < 30.5) || (b.whActive && p.distanceTo(whHuntRef) > 8.5)));
      if ((b.fight || b.holdWait || inBaseDefense) && !kiteMove) {
        const ox = p.x,
          oz = p.z;
        if (b.holdWait && b.lastSeen) {
          turnBot(b, Math.atan2(b.lastSeen.x - p.x, b.lastSeen.z - p.z), dt * 4.2);
        }
        botStrafe(b, movementDt);
        if (b.fight) {
          // While holding winning gems on base, duck behind the stone wall cover if low HP, else peek & kill enemies!
          const wantCoverPeek = inBaseDefense && b.health < (b.maxHealth || PLAYER_MAX_HP) * 0.45;
          if (
            !wantCoverPeek &&
            (p.x !== ox || p.z !== oz) &&
            !botSeesPoint(p, foePos(b.foe || ME)) &&
            botSeesPoint({ x: ox, y: p.y, z: oz }, foePos(b.foe || ME))
          ) {
            p.x = ox;
            p.z = oz;
            b.strafeDir = -(b.strafeDir || 1);
            b.strafeT = 0.45;
          }
        }
      }
      const assignedGemForBot = gameMode === 'gemgrab' && b.heroBot
        ? (teamGemClaims[bTeam].get(b.heroBot) || (myTeamOvertake ? gemGrab.nearestLooseGem(p, 999) : null))
        : null;
      // Showdown: build ONLY visibly detected enemy list within 42 m sight radius (NEVER hand bots bush-hidden enemies beyond 5.0 m!)
      let sdEnemiesForBot = null;
      if (gameMode === 'showdown') {
        sdEnemiesForBot = [];
        const bEyeSd = p.clone().add(new THREE.Vector3(0, 1.35, 0));
        if (playerLivingNow && bEyeSd.distanceTo(camera.position) <= SD_BOT_SIGHT_RADIUS && !visibility.blocked(bEyeSd, camera.position) && !smokeObscure(bEyeSd, camera.position)) {
          sdEnemiesForBot.push({ x: camera.position.x, y: camera.position.y, z: camera.position.z });
        }
        if (mp) {
          for (const r of allRemotes()) {
            if (r?.alive && (r.eye || r.g)) {
              const rp = r.eye || r.g.position;
              const rEye = r.eye || new THREE.Vector3(rp.x, rp.y + 1.5, rp.z);
              if (bEyeSd.distanceTo(rEye) <= SD_BOT_SIGHT_RADIUS && !visibility.blocked(bEyeSd, rEye) && !smokeObscure(bEyeSd, rEye)) {
                sdEnemiesForBot.push({ x: rp.x, y: rEye.y, z: rp.z });
              }
            }
          }
        }
        for (const ob of bots) {
          if (ob.alive && ob !== b) {
            const obEye = botEye(ob);
            if (bEyeSd.distanceTo(obEye) <= SD_BOT_SIGHT_RADIUS && !visibility.blocked(bEyeSd, obEye) && !smokeObscure(bEyeSd, obEye)) {
              sdEnemiesForBot.push({ x: ob.g.position.x, y: obEye.y, z: ob.g.position.z });
            }
          }
        }
      }
      if (gameMode === 'showdown' && !b.fight && !b.holdWait) {
        b._sdBoxFireCd = Math.max(0, (b._sdBoxFireCd || 0) - dt);
        const sdBoxHit = showdownMode.getNearestSafeBox(p, b.heroBot === 'bibi' ? 3.85 : 10.5);
        if (sdBoxHit?.box) {
          const fromPt = p.clone().add(new THREE.Vector3(0, 1.35, 0));
          const toPt = new THREE.Vector3(sdBoxHit.box.x, 1.0, sdBoxHit.box.z);
          const toBoxVec = toPt.clone().sub(fromPt);
          const toBoxDist = toBoxVec.length();
          let hasBoxLos = false;
          if (toBoxDist > 0.05 && sdBoxHit.box.solid) {
            ray.set(fromPt, toBoxVec.divideScalar(toBoxDist));
            ray.far = toBoxDist + 0.6;
            const firstHit = ray.intersectObjects(solids, false)[0];
            ray.far = Infinity;
            hasBoxLos = !!(firstHit && firstHit.object === sdBoxHit.box.solid);
          }
          if (hasBoxLos) {
            const bAng = Math.atan2(sdBoxHit.box.x - p.x, sdBoxHit.box.z - p.z);
            turnBot(b, bAng, dt * 6.0);
            if (b._sdBoxFireCd <= 0) {
              b._sdBoxFireCd = b.heroBot === 'bibi' ? 0.85 : 0.42;
              const bDmg = (b.heroBot === 'bibi' ? 105 : 60) * (showdownMode.getStatMultipliers(`bot_${b.index}`).dmgMul || 1);
              if (b.heroBot === 'bibi') {
                b.bibiBatSwing = BIBI_BAT_SWING_DUR;
                b.bibiBatDir = -(b.bibiBatDir || -1);
                showdownMode.damageBox(sdBoxHit.box, bDmg, false);
                sound('batSwing', p, 0.45);
              } else {
                showdownMode.damageBox(sdBoxHit.box, bDmg, false);
                mpTracer(fromPt, toPt, 0xffd166);
                if (mp && !isGuest()) mpShots.push([[r2(fromPt.x), r2(fromPt.y), r2(fromPt.z)], [r2(toPt.x), r2(toPt.y), r2(toPt.z)], 1]);
                sound('rifle', p, 0.35);
              }
            }
          }
        }
      }
      if ((!engaged || kiteMove) && b.repath <= 0) {
        let goal;
        const canSoundFlank = !!(
          b.soundHunt &&
          b.chaseGoal &&
          !b.heroRetreating &&
          !(gameMode === 'destraball' && destraballMode.botHasBall(b)) &&
          !(gameMode === 'giftsteal' && giftMode.botHasGift(b))
        );
        if (canSoundFlank) {
          const [mx, mz] = botArenaBounds(b.chaseGoal.x);
          goal = {
            x: THREE.MathUtils.clamp(b.chaseGoal.x, -(mx - 1.2), mx - 1.2),
            z: THREE.MathUtils.clamp(b.chaseGoal.z, -(mz - 1.2), mz - 1.2),
          };
          b.path = findPath(p, goal, colliders);
          b.repath = 0.42;
        } else if (gameMode === 'gemgrab') {
          if (b.heroBot) {
            // Coordinated Hero Squad (Red & Blue) + Floor-Gem Overtake + Pulsed WH Hunt + Guaranteed Base Retreat!
            const ctx = {
              pos: p,
              health: b.health,
              maxHealth: b.maxHealth || PLAYER_MAX_HP,
              myGems: b.gems || 0,
              teamRedGems: gState.red,
              teamBlueGems: gState.blue,
              team: bTeam,
              looseCount,
              playerPos: b.whActive && b.whTargetPos ? b.whTargetPos : whHuntRef,
              playerAlive: foeHumanLiving,
              playerGems: isBlueBot ? (gState.remoteGems || 0) : gState.playerGems,
              assignedGem: assignedGemForBot,
              nearestGem: assignedGemForBot,
              nearestMedkit: gemGrab.nearestReadyMedkit(p, 32),
              policy: learnerPolicy,
              clock: aiClock,
            };
            const retPos = retreatAnchorFor(b.heroBot, bTeam);
            let pick;
            if (b.heroBot === 'barley') {
              pick = barleySelectGoal({ ...ctx, retreatPos: retPos });
            } else if (b.heroBot === '6luX4') {
              pick = luxSelectGoal({ ...ctx, retreatPos: retPos });
            } else {
              pick = novaSelectGoal({ ...ctx, ownSmokes: heroUltimates.getNovaSmokes(bTeam), retreatPos: retPos });
            }
            b.heroRetreating = !!pick.retreating;
            b.heroIntent = pick.intent;
            goal = pick.goal;
            b.path = findPath(p, goal, colliders);
            b.repath = pick.wh || pick.intent === 'overtake_gem' ? 0.35 : pick.intent === 'gem' ? 0.45 : pick.retreating ? 0.55 : 0.85;
          } else {
            const chaseCandidate = b.whActive && foeHumanLiving ? { x: whHuntRef.x, z: whHuntRef.z } : (b.chaseGoal || b.lastSeen || foePos(b.foe || ME));
            if ((b.chase || b.whActive) && chaseCandidate) {
              goal = chaseCandidate;
            } else {
              const nearGem = gemGrab.nearestLooseGem(p, 8.5);
              if (nearGem) {
                goal = nearGem;
              } else {
                if (!b.gemSweepTarget || Math.hypot(p.x - b.gemSweepTarget.x, p.z - b.gemSweepTarget.z) < 3.2) {
                  b.gemSweepTarget = {
                    x: THREE.MathUtils.clamp((b.gemLane || 0) + (Math.random() - 0.5) * 14, -26, 26),
                    z: (-15 - Math.random() * 20) * S,
                  };
                }
                goal = b.gemSweepTarget;
              }
            }
            b.path = findPath(p, goal, colliders);
            b.repath = b.whActive ? 0.4 : b.chase ? 0.65 : 1.1;
          }
        } else if (gameMode === 'destraball') {
          const dSt = destraState || destraballMode.getState();
          b.heroRetreating = false;
          const enemyGoalZ = bTeam === 'blue' ? GOAL_LINE_Z : -GOAL_LINE_Z;
          const ownGoalZ = bTeam === 'blue' ? -GOAL_LINE_Z : GOAL_LINE_Z;
          const pushSign = bTeam === 'blue' ? 1 : -1;
          const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === bTeam);
          const teamSlot = Math.max(0, teamBots.indexOf(b));
          if (b.aiLane === undefined || aiClock > (b.aiLaneUntil || 0)) {
            const lanePool = [-1, 1, 0];
            b.aiLane = lanePool[(teamSlot + Math.floor(aiClock / 14)) % lanePool.length];
            b.aiLaneUntil = aiClock + 10 + (b.index % 3) * 3;
          }
          const isBallRunner = designatedBallBot[bTeam] === b;
          const isDefender = !isBallRunner && teamBots.length >= 2 && teamSlot === teamBots.length - 1;
          const lowHp = b.health < (b.maxHealth || PLAYER_MAX_HP) * 0.44;
          const nearMed = !destraballMode.botHasBall(b) && lowHp ? destraballMode.nearestReadyMedkit(p, 24) : null;

          if (destraballMode.botHasBall(b)) {
            // Ball carrier weaves down their chosen flank lane (left/right/center) before cutting into the enemy goal!
            const distToGoal = Math.abs(enemyGoalZ - p.z);
            if (distToGoal > 18) {
              const laneX = THREE.MathUtils.clamp(b.aiLane * 13.5, -20, 20);
              goal = { x: laneX, z: THREE.MathUtils.clamp(p.z + pushSign * 14, -34, 34) };
            } else {
              const aimGoalX = THREE.MathUtils.clamp(p.x * 0.38 + b.aiLane * 1.4, -(GOAL_HALF_W - 1.4), GOAL_HALF_W - 1.4);
              goal = { x: aimGoalX, z: enemyGoalZ };
            }
            b.heroIntent = 'score';
          } else if (nearMed && !isBallRunner) {
            goal = { x: nearMed.x, z: nearMed.z };
            b.heroIntent = 'medkit';
          } else if (isBallRunner && !dSt.carrierUid) {
            goal = { x: dSt.ballX, z: dSt.ballZ };
            b.heroIntent = 'ball';
          } else if (dSt.carrierTeam && dSt.carrierTeam !== bTeam) {
            // Enemy holds ball: runner/Bibi press directly, defender protects goal-line angle, winger cuts off flank!
            if (isBallRunner || b.heroBot === 'bibi') {
              goal = { x: dSt.ballX, z: dSt.ballZ };
            } else if (isDefender) {
              const defZ = THREE.MathUtils.clamp(ownGoalZ - pushSign * 12, -32, 32);
              const defX = THREE.MathUtils.clamp(dSt.ballX * 0.65, -12, 12);
              goal = { x: defX, z: defZ };
            } else {
              const flankSign = b.aiLane !== 0 ? b.aiLane : (teamSlot % 2 === 0 ? -1 : 1);
              const interceptZ = THREE.MathUtils.clamp(dSt.ballZ + (ownGoalZ - dSt.ballZ) * 0.35, -34, 34);
              const interceptX = THREE.MathUtils.clamp(dSt.ballX + flankSign * 9.5, -21, 21);
              goal = { x: interceptX, z: interceptZ };
            }
            b.heroIntent = 'intercept';
          } else if (isDefender) {
            // Sweeper defender holds midfield/backline lane ready to stop counter-attacks!
            const defZ = THREE.MathUtils.clamp(dSt.ballZ - pushSign * 12, -30, 30);
            const defX = THREE.MathUtils.clamp(b.aiLane * 10.5, -18, 18);
            goal = { x: defX, z: defZ };
            b.heroIntent = 'defend';
          } else if (b.heroBot === 'bibi') {
            let bestE = null, bestD = Infinity;
            if (foeHumanLiving && foeHumanPos !== NOWHERE) {
              const d = Math.hypot(foeHumanPos.x - p.x, foeHumanPos.z - p.z);
              bestD = d; bestE = { x: foeHumanPos.x, z: foeHumanPos.z };
            }
            for (const ob of bots) {
              if (!ob.alive || (ob.team || 'red') === bTeam) continue;
              const d = Math.hypot(ob.g.position.x - p.x, ob.g.position.z - p.z);
              if (d < bestD) { bestD = d; bestE = { x: ob.g.position.x, z: ob.g.position.z }; }
            }
            goal = bestE || { x: dSt.ballX, z: dSt.ballZ };
            b.heroIntent = 'brawl';
          } else {
            // Winger/Flanker pushes opposite wing ahead of the ball carrier!
            const flankSign = b.aiLane !== 0 ? b.aiLane : (teamSlot % 2 === 0 ? -1 : 1);
            const escortX = THREE.MathUtils.clamp(flankSign * 15.5, -21, 21);
            const escortZ = THREE.MathUtils.clamp(dSt.ballZ + pushSign * 11.0, -33, 33);
            goal = { x: escortX, z: escortZ };
            b.heroIntent = 'escort';
          }
          b.path = findPath(p, goal, colliders);
          b.repath = destraballMode.botHasBall(b) || (isBallRunner && !dSt.carrierUid) || b.heroBot === 'bibi' ? 0.28 : 0.55;
        } else if (gameMode === 'volley') {
          const vo = volleyMode.getBotObjective(bTeam);
          const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === bTeam);
          const teamSlot = Math.max(0, teamBots.indexOf(b));
          const gasCols = volleyMode.getGasAvoidColliders();
          const safeCols = gasCols.length ? colliders.concat(gasCols) : colliders;
          const inGasNow = volleyMode.isInPoisonGas(p);
          let allowGas = false;
          let goal = { x: (teamSlot - 1) * 5.0, z: 0 };
          if (vo) {
            if (vo.urgent) {
              const spreadA = (teamSlot * 2.1) + (b.index % 3) * 0.5;
              const spreadR = Math.min(2.6, vo.radius * 0.45);
              goal = {
                x: THREE.MathUtils.clamp(vo.x + Math.cos(spreadA) * spreadR, -(VOLLEY_HALF_W - 1.6), VOLLEY_HALF_W - 1.6),
                z: THREE.MathUtils.clamp(vo.z + Math.sin(spreadA) * spreadR, -(VOLLEY_HALF_L - 1.6), VOLLEY_HALF_L - 1.6),
              };
              // If the volleyball is landing inside/touching poison gas, ONLY enter if bot has enough HP to survive & return it!
              if (volleyMode.isInPoisonGas(goal) || volleyMode.isInPoisonGas({ x: vo.x, z: vo.z })) {
                const timeLeft = volleyMode.getBallTimeLeft();
                const needHp = Math.min(2.4, Math.max(0.6, timeLeft + 0.45)) * 50 + 25;
                if (b.health > needHp) {
                  allowGas = true;
                } else {
                  // Too low HP to survive gas — stay safely outside the gas cloud!
                  goal = { x: Math.abs(p.x) > 4 ? p.x * 0.5 : 0, z: bTeam === 'blue' ? -14 : 14 };
                }
              }
            } else {
              // Ball is flying toward enemy half: push & pressure enemy defenders while avoiding poison gas!
              const flankX = (teamSlot % 2 === 0 ? -1 : 1) * 6.5;
              goal = {
                x: THREE.MathUtils.clamp(vo.x + flankX, -(VOLLEY_HALF_W - 1.6), VOLLEY_HALF_W - 1.6),
                z: THREE.MathUtils.clamp(vo.z, -(VOLLEY_HALF_L - 1.6), VOLLEY_HALF_L - 1.6),
              };
              if (volleyMode.isInPoisonGas(goal)) {
                goal = { x: 0, z: THREE.MathUtils.clamp(vo.z * 0.5, -(VOLLEY_HALF_L - 4), VOLLEY_HALF_L - 4) };
              }
            }
          }
          // If standing inside poison gas unnecessarily, immediately retreat to center-safe lane!
          if (inGasNow && !allowGas) {
            goal = { x: 0, z: bTeam === 'blue' ? -10 : 10 };
          }
          b.path = findPath(p, goal, allowGas ? colliders : safeCols);
          if (!b.path.length && !allowGas && gasCols.length) {
            b.path = findPath(p, goal, colliders);
          }
          b.repath = (vo?.urgent || inGasNow) ? 0.28 : 0.60;
        } else if (gameMode === 'giftsteal') {
          const go = giftMode.getBotObjective(bTeam, `bot_${b.index}`);
          const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === bTeam);
          const teamSlot = Math.max(0, teamBots.indexOf(b));
          const flankX = go?.urgent ? 0 : (teamSlot % 2 === 0 ? -1 : 1) * 4.5;
          const goal = go
            ? {
                x: THREE.MathUtils.clamp(go.x + flankX, -(GIFT_HALF_W - 1.6), GIFT_HALF_W - 1.6),
                z: THREE.MathUtils.clamp(go.z, -(GIFT_HALF_L - 1.6), GIFT_HALF_L - 1.6),
              }
            : { x: 0, z: bTeam === 'blue' ? 35 : -35 };
          b.path = findPath(p, goal, colliders);
          b.repath = go?.urgent ? 0.32 : 0.60;
        } else if (gameMode === 'showdown') {
          const sdSafeLimit = Math.min(SD_HALF - 1.6, Math.max(3.5, showdownMode.getSafeHalf() - 3.6));
          if (b.soundHunt && b.chaseGoal) {
            const goal = {
              x: THREE.MathUtils.clamp(b.chaseGoal.x, -sdSafeLimit, sdSafeLimit),
              z: THREE.MathUtils.clamp(b.chaseGoal.z, -sdSafeLimit, sdSafeLimit),
            };
            b.path = findPath(p, goal, colliders);
            b.repath = 0.42;
          } else if (sdPathBudget > 0) {
            sdPathBudget--;
            const sdObj = showdownMode.getBotObjective(b, sdEnemiesForBot || []);
            const goal = sdObj
              ? { x: THREE.MathUtils.clamp(sdObj.x, -sdSafeLimit, sdSafeLimit), z: THREE.MathUtils.clamp(sdObj.z, -sdSafeLimit, sdSafeLimit) }
              : { x: 0, z: 7.5 };
            b.path = findPath(p, goal, colliders);
            b.repath = (sdObj?.urgent ? 0.38 : sdObj?.kind === 'bush_patrol' ? 0.55 : sdObj?.kind === 'camp' ? 1.25 : 0.72) + (b.index % 4) * 0.05;
          } else {
            // Defer to next frame so 9 bots never spike A* on the same tick
            b.repath = 0.016;
          }
        } else if (gameMode === 'hotzone') {
          const hzSt = hotzoneMode.getState();
          const lowHp = b.health < (b.maxHealth || PLAYER_MAX_HP) * 0.42;
          const nearMed = lowHp ? hotzoneMode.nearestReadyMedkit(p, 24) : null;
          b.heroRetreating = false;
          const myKey = bTeam === 'blue' ? 'blue' : 'red';
          const enemyKey = bTeam === 'blue' ? 'red' : 'blue';
          const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === bTeam);
          const teamSlot = Math.max(0, teamBots.indexOf(b));
          if (b.aiLane === undefined || aiClock > (b.aiLaneUntil || 0)) {
            const lanePool = [-1, 1, 0];
            b.aiLane = lanePool[(teamSlot + Math.floor(aiClock / 15)) % lanePool.length];
            b.aiLaneUntil = aiClock + 11 + (b.index % 3) * 3;
          }
          // Split team explicitly across BOTH uncaptured zones (Zone A & Zone B) like real players!
          const uncaptured = hzSt.zones.filter((z) => z[myKey] < 50);
          let targetZone = null;
          if (uncaptured.length === 1) {
            targetZone = uncaptured[0];
          } else if (uncaptured.length === 2) {
            // Even slots capture Zone A, odd slots capture Zone B (so teammates NEVER clump into just one zone!)
            if (b.hzZoneSlot === undefined || aiClock > (b.hzZoneUntil || 0)) {
              b.hzZoneSlot = (teamSlot + Math.floor(aiClock / 28)) % 2;
              b.hzZoneUntil = aiClock + 22 + (b.index % 2) * 6;
            }
            targetZone = uncaptured[b.hzZoneSlot % 2];
          } else {
            targetZone = hzSt.zones.find((z) => z[enemyKey] < 50) || hzSt.zones[0];
          }
          if (nearMed) {
            goal = { x: nearMed.x, z: nearMed.z };
            b.heroIntent = 'medkit';
          } else if (targetZone) {
            const distToZ = Math.hypot(targetZone.x - p.x, targetZone.z - p.z);
            let useSpring = null;
            if (distToZ > 16) {
              for (const sp of hzSt.springs || []) {
                const landDist = Math.hypot(sp.targetX - targetZone.x, sp.targetZ - targetZone.z);
                const padDist = Math.hypot(sp.x - p.x, sp.z - p.z);
                if (landDist < 7.5 && padDist < 17.0) {
                  useSpring = sp;
                  break;
                }
              }
            }
            if (useSpring) {
              goal = { x: useSpring.x, z: useSpring.z };
              b.heroIntent = 'spring';
            } else if (distToZ > 15.5 && b.aiLane !== 0) {
              // Approach target zone via distinct left/right flank corridor instead of marching single-file down the center!
              const flankX = THREE.MathUtils.clamp(b.aiLane * 19.5, -(HZ_HALF_W - 2.5), HZ_HALF_W - 2.5);
              const midZ = THREE.MathUtils.clamp((p.z + targetZone.z) * 0.5, -(HZ_HALF_L - 4), HZ_HALF_L - 4);
              const dFlank = Math.hypot(flankX - p.x, midZ - p.z);
              goal = dFlank > 4.5 ? { x: flankX, z: midZ } : { x: targetZone.x, z: targetZone.z };
              b.heroIntent = 'flank';
            } else if (distToZ > targetZone.radius - 1.2) {
              const ang = (teamSlot * 2.2 + b.aiLane * 0.9 + aiClock * 0.35) % (Math.PI * 2);
              goal = {
                x: targetZone.x + Math.cos(ang) * (targetZone.radius * 0.54),
                z: targetZone.z + Math.sin(ang) * (targetZone.radius * 0.54),
              };
              b.heroIntent = 'capture';
            } else {
              // Inside zone: maneuver & weave along distinct arcs instead of stacking at center!
              const ang = (teamSlot * 2.4 + b.index * 1.1 + aiClock * 0.95) % (Math.PI * 2);
              goal = {
                x: targetZone.x + Math.cos(ang) * (targetZone.radius * 0.68),
                z: targetZone.z + Math.sin(ang) * (targetZone.radius * 0.68),
              };
              b.heroIntent = 'hold';
            }
          } else {
            goal = { x: 0, z: 0 };
          }
          b.path = findPath(p, goal, colliders);
          b.repath = b.heroIntent === 'spring' ? 0.32 : 0.62;
        } else if (gameMode === 'bounty') {
          const bSt = bountyMode.getState();
          const myStars = bountyMode.getStars(`bot_${b.index}`);
          const lowHp = b.health < (b.maxHealth || PLAYER_MAX_HP) * 0.45;
          const nearMed = lowHp ? bountyMode.nearestReadyMedkit(p, 26) : null;
          const teamBots = bots.filter((bb) => bb.alive && (bb.team || 'red') === bTeam);
          const teamSlot = Math.max(0, teamBots.indexOf(b));
          if (b.aiLane === undefined || aiClock > (b.aiLaneUntil || 0)) {
            const lanePool = [-1, 1, 0];
            b.aiLane = lanePool[(teamSlot + Math.floor(aiClock / 14)) % lanePool.length];
            b.aiLaneUntil = aiClock + 11 + (b.index % 3) * 3;
          }
          b.heroRetreating = false;
          if (bSt.centerBlueStarActive) {
            // Split opening: slot 0 races straight for Blue Star, teammates flank left/right bushes to ambush!
            if (teamSlot === 0) {
              goal = { x: 0, z: 0 };
            } else {
              const fSign = teamSlot % 2 === 1 ? -1 : 1;
              goal = { x: fSign * 14.5, z: S * 6.5 };
            }
            b.heroIntent = 'bluestar';
          } else if (nearMed) {
            goal = { x: nearMed.x, z: nearMed.z };
            b.heroIntent = 'medkit';
          } else if (myStars >= 4 && b.health < (b.maxHealth || PLAYER_MAX_HP) * 0.62) {
            // Protect a high 4-7 star bounty by falling back behind flank cover!
            goal = { x: (b.aiLane !== 0 ? b.aiLane * 14 : (teamSlot % 2 === 0 ? -11 : 11)), z: S * 29 };
            b.heroRetreating = true;
            b.heroIntent = 'retreat';
          } else if (b.chase && (b.chaseGoal || b.lastSeen)) {
            goal = b.chaseGoal || b.lastSeen;
            b.heroIntent = 'hunt';
          } else {
            // Spread targets & approach from distinct flanks instead of all bots chasing 1 corridor!
            let bestTarget = null, bestScore = -1e9;
            if (foeHumanLiving && foeHumanPos !== NOWHERE) {
              const targetUid = isBlueBot ? (remote?.id || 'remote') : localUid();
              const st = bountyMode.getStars(targetUid);
              const d = Math.hypot(foeHumanPos.x - p.x, foeHumanPos.z - p.z);
              const laneBonus = b.aiLane !== 0 && Math.sign(foeHumanPos.x) === b.aiLane ? 8 : 0;
              bestScore = st * 11 - d * 0.45 + laneBonus;
              bestTarget = { x: foeHumanPos.x, z: foeHumanPos.z };
            }
            for (const ob of bots) {
              if (!ob.alive || (ob.team || 'red') === bTeam) continue;
              const st = bountyMode.getStars(`bot_${ob.index}`);
              const d = Math.hypot(ob.g.position.x - p.x, ob.g.position.z - p.z);
              const laneBonus = b.aiLane !== 0 && Math.sign(ob.g.position.x) === b.aiLane ? 8 : 0;
              const sc = st * 11 - d * 0.45 + laneBonus;
              if (sc > bestScore) { bestScore = sc; bestTarget = { x: ob.g.position.x, z: ob.g.position.z }; }
            }
            if (bestTarget) {
              const distT = Math.hypot(bestTarget.x - p.x, bestTarget.z - p.z);
              if (distT > 16 && b.aiLane !== 0) {
                const flankX = THREE.MathUtils.clamp(b.aiLane * 18.5, -22, 22);
                const midZ = THREE.MathUtils.clamp((p.z + bestTarget.z) * 0.5, -28, 28);
                goal = Math.hypot(flankX - p.x, midZ - p.z) > 4.5 ? { x: flankX, z: midZ } : bestTarget;
              } else {
                goal = bestTarget;
              }
              b.heroIntent = 'hunt';
            } else {
              if (!b.gemSweepTarget || Math.hypot(p.x - b.gemSweepTarget.x, p.z - b.gemSweepTarget.z) < 3.2) {
                b.gemSweepTarget = {
                  x: THREE.MathUtils.clamp(b.aiLane * 16 + (Math.random() - 0.5) * 8, -22, 22),
                  z: (-12 + Math.random() * 24),
                };
              }
              goal = b.gemSweepTarget;
              b.heroIntent = 'patrol';
            }
          }
          b.path = findPath(p, goal, colliders);
          b.repath = bSt.centerBlueStarActive ? 0.35 : b.chase ? 0.55 : 0.85;
        } else {
          const leavingBase = b.rush && inOwnBase(p.x, p.z, bTeam);
          const defendGoal = botDefensePost(b);
          const chaseCandidate = b.chaseGoal || b.lastSeen || foePos(b.foe || ME);
          const canChase = b.chase && chaseCandidate && !inRiver(chaseCandidate.x, chaseCandidate.z);
          if (b.aiLane === undefined || aiClock > (b.aiLaneUntil || 0)) {
            b.aiLane = [-1, 0, 1][(b.index + Math.floor(aiClock / 16)) % 3];
            b.aiLaneUntil = aiClock + 12 + (b.index % 3) * 4;
          }
          if (leavingBase) {
            goal = { x: b.exitGate, z: S * 33 };
          } else if (canChase) {
            const dc = Math.hypot(chaseCandidate.x - p.x, chaseCandidate.z - p.z);
            if (dc > 18 && b.aiLane !== 0) {
              const fx = THREE.MathUtils.clamp(b.aiLane * 24, -30, 30);
              const fz = THREE.MathUtils.clamp((p.z + chaseCandidate.z) * 0.5, -28, 28);
              goal = !inRiver(fx, fz) && Math.hypot(fx - p.x, fz - p.z) > 5 ? { x: fx, z: fz } : chaseCandidate;
            } else {
              goal = chaseCandidate;
            }
          } else {
            b.chase = false;
            goal = defendGoal;
          }
          b.guardPost = defendGoal;
          b.rushGoal = leavingBase ? null : goal;
          b.path = findPath(p, goal, [...colliders, ...riverBlocks, ...gateBlocks[bTeam === 'blue' ? 'blue' : 'red']]);
          b.repath = b.chase ? 0.65 : 1.4;
        }
      }
      const waypoint = (!engaged && !b.holdWait || kiteMove) && b.path?.[0];
      const gt = b.goalTarget;
      if (
        !waypoint &&
        b.role === 'attacker' &&
        gt?.tower &&
        gt.health > 0 &&
        Math.hypot(p.x - gt.approach.x, p.z - gt.approach.z) < 0.8
      )
        b.climb = { ladder: towerLadder(Math.sign(gt.g.position.z)), target: gt, stage: 'up', mode: 'tower' };
      if (!waypoint && b.role === 'sentry' && !b.climb && !b.chase) {
        const L = buildingLadder(b.side, S);
        if (L && Math.hypot(p.x - L.x, p.z - 26 * S) < 0.85)
          b.climb = { ladder: L, stage: 'up', mode: 'post', post: { x: b.side * 22, z: 14.6 * S } };
      }
      // Tactical Bot Gaze for Hero Bots in Gem Grab: NEVER look away into random walls/corners!
      // Priority: 1) active WH radar ping -> 2) recently seen enemy position (last 8 s, holds angle on bush/cover!) -> 3) loose gem -> 4) central Gem Mine Shaft (0, 0).
      const computeHeroTacticalYaw = () => {
        let gazePt = null;
        if (b.whActive && b.whTargetPos) {
          gazePt = b.whTargetPos;
        } else if (b.lastSeen && (b.lastSeenAge ?? 99) < 8.0) {
          gazePt = b.lastSeen;
        } else if (b.heroRetreating) {
          gazePt = { x: 0, z: 0 };
        } else {
          gazePt = assignedGemForBot || gemGrab.nearestLooseGem(p, 28) || { x: 0, z: 0 };
        }
        const gdx = gazePt.x - p.x;
        const gdz = gazePt.z - p.z;
        if (Math.hypot(gdx, gdz) > 0.75) return Math.atan2(gdx, gdz);
        // If standing right on top of the gem/spot, watch the center or opposing side
        const mdx = -p.x, mdz = -p.z;
        return Math.hypot(mdx, mdz) > 1.0 ? Math.atan2(mdx, mdz) : (S > 0 ? Math.PI : 0);
      };
      if (waypoint) {
        const dx = waypoint.x - p.x,
          dz = waypoint.z - p.z,
          dist = Math.hypot(dx, dz),
          learnedPaceMul = 1 + Math.min(0.24, (learnerPolicy.aggression || 0.55) * 0.22 + (learnerPolicy.knifeRotateProb || 0.28) * 0.16),
          sdBotMoveMul = gameMode === 'showdown' ? 1.13 : 1,
          sdBotKnifeMul = gameMode === 'showdown' && b.botKnife?.visible ? 1.13 * 1.14 : 1,
          baseSpd = (b.whActive || b.heroIntent === 'overtake_gem' ? 6.4 : b.chase || b.rush || b.heroRetreating || (b.knifeSprintTime || 0) > 0 ? 6.0 : b.speed * learnedPaceMul) * sdBotMoveMul * sdBotKnifeMul,
          step = baseSpd * movementDt;
        if (!engaged) {
          const moveYaw = Math.atan2(dx, dz);
          const holdingKnifeNow = !!b.botKnife?.visible;
          const carryingBallNow = (gameMode === 'destraball' && destraballMode.botHasBall(b)) || (gameMode === 'giftsteal' && giftMode.botHasGift(b));
          let desiredYaw = moveYaw;
          // Never walk backwards! Only allow slight tactical head-turn in Gem Grab when NOT sprinting with knife/melee or retreating.
          if (b.heroBot && gameMode === 'gemgrab' && !holdingKnifeNow && !b.heroRetreating) {
            const tactYaw = computeHeroTacticalYaw();
            const angDiff = Math.abs(Math.atan2(Math.sin(tactYaw - moveYaw), Math.cos(tactYaw - moveYaw)));
            if (angDiff < 0.96) desiredYaw = tactYaw;
          }
          turnBot(b, pickClearYaw(b, desiredYaw, 1.9), dt * (carryingBallNow ? 3.8 : b.heroBot ? 2.8 : 1.8));
        }
        if (dist <= step) {
          const moved = moveBotWithCollision(b, dx, dz);
          if (Math.hypot(waypoint.x - p.x, waypoint.z - p.z) <= 0.45) {
            b.path.shift();
            b.stuckTimer = 0;
          } else if (moved < dist * 0.25) {
            b.stuckTimer = (b.stuckTimer || 0) + dt;
            if (b.stuckTimer > 0.22) { b.repath = 0; b.path = []; b.stuckTimer = 0; }
          }
        } else {
          const mx = (dx / dist) * step, mz = (dz / dist) * step;
          const moved = moveBotWithCollision(b, mx, mz);
          if (moved < step * 0.25) {
            b.stuckTimer = (b.stuckTimer || 0) + dt;
            if (b.stuckTimer > 0.22) { b.repath = 0; b.path = []; b.stuckTimer = 0; }
          } else {
            b.stuckTimer = 0;
          }
        }
      } else if (!engaged && b.chase && b.chaseGoal) {
        // Arrived at last-seen spot: Hero Bots keep a tight focused check on the target sector instead of spinning 83 deg away!
        const baseYaw = b.heroBot && isBrawlMode() ? computeHeroTacticalYaw() : b.searchYaw;
        const sweepAmp = b.heroBot && isBrawlMode() ? 0.35 : 1.45;
        turnBot(b, pickClearYaw(b, baseYaw + Math.sin(b.phase * 1.6) * sweepAmp, 2.0), dt * 1.8);
        b.investigateT = (b.investigateT || 0) + dt;
        if (b.investigateT >= 1.8) {
          b.aggro = 0;
          b.chase = false;
          b.chaseGoal = null;
          b.investigateT = 0;
          b.chaseElapsed = 0;
          b.repath = 0;
          b.path = [];
        }
      } else if (!engaged && b.heroBot && gameMode === 'gemgrab') {
        // Holding position (e.g. behind base wall during 10-gem countdown or waiting for gem): stay locked on open sightline!
        turnBot(b, pickClearYaw(b, computeHeroTacticalYaw(), 2.0), dt * 1.8);
      } else if (!engaged && b.role === 'guard' && b.guardPost && Math.hypot(p.x - b.guardPost.x, p.z - b.guardPost.z) < 1.5)
        turnBot(b, pickClearYaw(b, (S > 0 ? Math.PI : 0) + Math.sin(b.phase * 0.35 + b.index) * 0.85, 2.2), dt * 1.5);
      else if (!engaged && !waypoint) {
        // Never leave an idle bot staring into a wall — turn toward the clearest corridor and re-path.
        const openYaw = pickClearYaw(b, b.g.rotation.y, 2.2);
        if (Math.abs(Math.atan2(Math.sin(openYaw - b.g.rotation.y), Math.cos(openYaw - b.g.rotation.y))) > 0.25) {
          turnBot(b, openYaw, dt * 2.2);
          if ((b.repath || 0) > 0.25) b.repath = 0.1;
        }
      }

      // Sustained anti-stuck recovery: if a bot trying to move stays pinned near a wall for > 0.75 s,
      // step outward along the clearest direction and force a fresh path!
      if (!engaged && !b.holdWait && !b.climb && (b.stunTime || 0) <= 0 && (b.blindTime || 0) <= 0) {
        if (b._progX === undefined) { b._progX = p.x; b._progZ = p.z; b._progT = 0; }
        if (Math.hypot(p.x - b._progX, p.z - b._progZ) > 0.72) {
          b._progX = p.x; b._progZ = p.z; b._progT = 0;
        } else {
          b._progT = (b._progT || 0) + dt;
          if (b._progT > 0.75) {
            const escapeYaw = pickClearYaw(b, b.g.rotation.y + Math.PI * 0.5 * (b.index % 2 ? 1 : -1), 2.4);
            moveBotWithCollision(b, Math.sin(escapeYaw) * 0.65, Math.cos(escapeYaw) * 0.65);
            turnBot(b, escapeYaw, dt * 5.0);
            b.path = [];
            b.repath = 0;
            b.stuckTimer = 0;
            b._progX = p.x;
            b._progZ = p.z;
            b._progT = 0;
            b.gemSweepTarget = null;
          }
        }
      } else {
        b._progT = 0;
      }

      // Active Poison & Fire Hazard Avoidance: bots immediately flee Showdown/Volley poison clouds
      // AND Brock / Barley / Volt fire puddles instead of standing in them!
      {
        let hazX = 0, hazZ = 0;
        let inHazard = false;
        if (gameMode === 'showdown') {
          const safeLim = Math.max(2.0, showdownMode.getSafeHalf() - 3.2);
          if (Math.abs(p.x) > safeLim || Math.abs(p.z) > safeLim) {
            inHazard = true;
            if (Math.abs(p.x) > safeLim) hazX += -Math.sign(p.x) * (Math.abs(p.x) - safeLim + 2.5);
            if (Math.abs(p.z) > safeLim) hazZ += -Math.sign(p.z) * (Math.abs(p.z) - safeLim + 2.5);
          }
        } else if (gameMode === 'volley' && volleyMode.isInPoisonGas(p)) {
          inHazard = true;
          hazX += -p.x;
          hazZ += (bTeam === 'blue' ? -10 : 10) - p.z;
        }
        const brockFires = brockAgent?.getFireZones?.() || [];
        const molotovFires = brawlAgents?.getFireZones?.() || [];
        for (let fi = 0; fi < brockFires.length + molotovFires.length; fi++) {
          const fz = fi < brockFires.length ? brockFires[fi] : molotovFires[fi - brockFires.length];
          if (!fz) continue;
          // In Showdown FFA every fire puddle hurts bots; in team modes enemy fire hurts bots
          if (gameMode !== 'showdown' && fz.team === bTeam) continue;
          const fdx = p.x - fz.x, fdz = p.z - fz.z;
          const fd = Math.hypot(fdx, fdz);
          const avoidR = (fz.r || 2.0) + 1.25;
          if (fd < avoidR) {
            inHazard = true;
            const nx = fd > 0.05 ? fdx / fd : Math.sin(b.index * 1.7 + aiClock);
            const nz = fd > 0.05 ? fdz / fd : Math.cos(b.index * 1.7 + aiClock);
            const w = (avoidR - fd + 1.5);
            hazX += nx * w;
            hazZ += nz * w;
          }
        }
        if (inHazard) {
          const hl = Math.hypot(hazX, hazZ) || 1;
          const fleeStep = Math.max(5.6, (b.speed || 5.0) * 1.18) * movementDt;
          const fmx = (hazX / hl) * fleeStep;
          const fmz = (hazZ / hl) * fleeStep;
          const movedHaz = moveBotWithCollision(b, fmx, fmz);
          if (movedHaz < fleeStep * 0.25) {
            // Wall blocking direct escape -> slide along the clearest perpendicular direction
            const perpYaw = pickClearYaw(b, Math.atan2(hazX, hazZ) + Math.PI * 0.45 * (b.index % 2 ? 1 : -1), 2.0);
            moveBotWithCollision(b, Math.sin(perpYaw) * fleeStep, Math.cos(perpYaw) * fleeStep);
          }
          if (!engaged) turnBot(b, Math.atan2(hazX, hazZ), dt * 4.5);
          b.holdWait = 0;
          b.path = [];
          b.repath = Math.min(b.repath || 0, 0.22);
        }
      }

      // Soft anti-clumping separation between Hero Bots so Barley, 6luX4, and Nova NEVER stand in the same pixel!
      if (b.heroBot) {
        let sepX = 0, sepZ = 0;
        for (const other of bots) {
          if (other === b || !other.alive || !other.heroBot) continue;
          const dx = p.x - other.g.position.x, dz = p.z - other.g.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 3.8) {
            const nx = d > 0.05 ? dx / d : (b.index % 2 ? 1 : -1);
            const nz = d > 0.05 ? dz / d : 0;
            const w = (3.8 - d) / 3.8;
            sepX += nx * w;
            sepZ += nz * w;
          }
        }
        const sLen = Math.hypot(sepX, sepZ);
        if (sLen > 0.01) {
          const push = Math.min(1.6 * dt, 0.25);
          const nx = p.x + (sepX / sLen) * push;
          const nz = p.z + (sepZ / sLen) * push;
          if (!isBlockedBotPos(nx, nz, p.y)) { p.x = nx; p.z = nz; }
        }
      }

      animateBot(b, dt);
      b.hp.lookAt(camera.position);
    }
  }
  for (const t of generators) {
    if (t.health <= 0) continue;
    if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
    t.panelMat.emissiveIntensity = t.flash > 0 ? 4 : 1.1;
    if (t.bar.visible) t.bar.lookAt(camera.position);
  }
  let activeReloadFinished = false;
  for (let wi = 0; wi < weaponReload.length; wi++) {
    const wr = weaponReload[wi];
    if (wr.time <= 0) continue;
    wr.time = Math.max(0, wr.time - dt);
    const t = wr.total - wr.time;
    if (wr.phase === 0 && t >= (RELOAD_EJECT[wi] || 0) * wr.total) {
      wr.phase = 1;
      if (wi === selected) {
        playerSound('drop', 7);
        ejectMags(wi);
      }
    }
    if (wr.phase === 1 && t >= (RELOAD_SEAT[wi] || 0) * wr.total) {
      wr.phase = 2;
      if (wi === selected) playerSound('insert', 7);
    }
    if (wr.time <= 0) {
      wr.time = 0;
      wr.phase = 0;
      ammo[wi] = weaponCapacity(wi);
      if (wi === selected) activeReloadFinished = true;
    }
  }
  syncActiveReloadVars();
  if (activeReloadFinished) updateWeapon();
  boltTime = Math.max(0, boltTime - dt);
  const reloading = reloadTime > 0 && reloadWeapon === selected,
    config = modelDefs[selected] || modelDefs[0];
  {
    const vm = viewmodels[selected],
      hg = HAND_GRIPS[selected] || [0, 0, 0, 0];
    rightHand.rotation.order = 'YXZ';
    if (selected === 8 && vm) {
      // Back of hand rests cleanly ON TOP of the tilted knife handle; fingers tuck underneath out of view.
      const gripOff = new THREE.Vector3(0.0, 0.024, -0.082).applyEuler(vm.rotation).multiplyScalar(config.s);
      rightHand.position.copy(vm.position).add(gripOff);
      rightHand.rotation.set(0.28, 0.56, -0.36);
      rightPalm.rotation.set(-0.24, 0, Math.PI / 2);
    } else if (vm) {
      rightHand.position.set(
        vm.position.x + hg[0] * config.s,
        vm.position.y + hg[1] * config.s,
        vm.position.z + hg[2] * config.s,
      );
      rightHand.rotation.set(hg[3], 0, 0);
      rightPalm.rotation.set(0, 0, 0);
    } else {
      rightHand.position.set(0.24, -0.27, -0.58);
      rightHand.rotation.set(hg[3], 0, 0);
      rightPalm.rotation.set(0, 0, 0);
    }
    rightHand.scale.setScalar(config.s / 0.82);
    rightHand.visible = !((selected === 15 && !ultHeldItem) || selected === 17 || selected === 21 || (selected === 24 && !ultHeldItem) || neonFingerVm.visible);
  }
  leftHand.visible = selected === 3 && !!dualParts;
  if (selected === 3 && dualParts) {
    const k = config.s / 0.82;
    for (let s = 0; s < 2; s++) {
      dualKick[s] = Math.max(0, dualKick[s] - dt * 6);
      dualParts[s].position.set(s ? -0.48 : 0, dualKick[s] * 0.03, dualKick[s] * 0.08);
      dualParts[s].rotation.x = dualKick[s] * 0.2;
    }
    leftHand.position.set(
      rightHand.position.x - 0.48,
      rightHand.position.y + dualKick[1] * 0.03,
      rightHand.position.z + dualKick[1] * 0.08,
    );
    rightHand.position.y += dualKick[0] * 0.03;
    rightHand.position.z += dualKick[0] * 0.08;
    leftHand.rotation.copy(rightHand.rotation);
    leftHand.scale.set(-k, k, k);
  }
  reloadHand.visible = !reloading && selected === 2 && boltTime > 0;
  magazine.visible = false;
  if (selected !== 15) animateReload(reloading, dt);
  else reloadPitch = 0;

  if (boltTime > 0) {
    boltTime = Math.max(0, boltTime - dt);
    if (!boltTime) {
      setScope(false);
      scopeHeld = false;
    }
  }
  if (reloadHand.visible && selected !== 4) {
    if (reloading) {
      const t = 3 - reloadTime;
      const drop = THREE.MathUtils.clamp((t - 0.28) / 0.34, 0, 1);
      const insert = THREE.MathUtils.clamp((t - 2.35) / 0.55, 0, 1);
      reloadHand.position.set(0.1, -0.28 + insert * 0.42, -0.7 - drop * 0.12);
      magazine.position.set(0.24, -0.34 + insert * 0.3, -0.78);
    } else {
      reloadHand.position.set(0.1, -0.28, -0.7 - Math.sin(((1.075 - boltTime) / 1.075) * Math.PI) * 0.14);
    }
  }
  if (revKickAge < revKickDur) {
    revKickAge = Math.min(revKickDur, revKickAge + dt);
    const riseT = 0.075;
    let targetOffset = 0;
    if (revKickAge < riseT) {
      const u = revKickAge / riseT;
      const easeUp = 1 - (1 - u) * (1 - u);
      targetOffset = revKickBase + (revKickPeak - revKickBase) * easeUp;
    } else if (revKickAge < revKickDur) {
      const v = (revKickAge - riseT) / Math.max(0.01, revKickDur - riseT);
      targetOffset = revKickPeak * 0.5 * (1 + Math.cos(v * Math.PI));
    }
    const dPitch = targetOffset - revKickApplied;
    revKickApplied = targetOffset;
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + dPitch, -1.45, 1.45);
    pitch = camera.rotation.x;
  }
  brawlAgents.update(dt);
  necroAgent.update(dt);
  const staffVm = viewmodels[13];
  if (staffVm?.userData?.staffRing) {
    staffVm.userData.staffRing.rotation.y += dt * 2.6;
    staffVm.userData.staffRing.rotation.z += dt * 1.4;
    const s = 1 + Math.sin(performance.now() * 0.008) * 0.07;
    staffVm.userData.staffOrb?.scale.setScalar(s);
  }
  if (echoBowVm.visible) {
    const eb = heroUltimates.echoBow;
    const isShockHold = ultHeldItem === 'echoShock';
    const { arrow, chargeRing, strTop, strBot, lime } = echoBowVm.userData;
    let draw = 0, recoilBack = 0;
    if (isShockHold) {
      draw = 0.55 + Math.sin(performance.now() * 0.008) * 0.05;
      arrow.visible = true;
    } else if (eb.animActive) {
      if (eb.animT < ECHO_BOW_FIRE_AT) {
        const u = eb.animT / ECHO_BOW_FIRE_AT;
        draw = u * u * (3 - 2 * u); // Smooth bowstring pull & energy charge over 0.85 s
        arrow.visible = true;
      } else {
        const v = Math.min(1, (eb.animT - ECHO_BOW_FIRE_AT) / (ECHO_BOW_ANIM_TIME - ECHO_BOW_FIRE_AT));
        recoilBack = Math.sin(Math.min(1, v * 2.4) * Math.PI) * 0.14;
        arrow.visible = v > 0.55 && eb.shotsLeft > 0; // Fresh energy arrow reforms for next shot
      }
    } else {
      arrow.visible = eb.shotsLeft > 0;
    }
    arrow.position.z = -0.05 + draw * 0.24;
    chargeRing.rotation.z += dt * (4 + draw * 18);
    chargeRing.scale.setScalar(0.65 + draw * 0.95);
    lime.emissiveIntensity = 1.0 + draw * 2.6;
    // Bend energy bowstring back toward arrow nock as player charges!
    const nockZ = 0.14 + draw * 0.24;
    strTop.position.set(0, 0.24, (0.14 + nockZ) * 0.5);
    strTop.rotation.x = draw * 0.42;
    strBot.position.set(0, -0.24, (0.14 + nockZ) * 0.5);
    strBot.rotation.x = -draw * 0.42;
    echoBowVm.position.set(0.18 - draw * 0.04, -0.14 + recoilBack * 0.3, -0.58 + recoilBack);
    echoBowVm.rotation.set(0.06 + recoilBack * 0.9, 0.08, -0.22 + draw * 0.08);
  }
  if (voltFireballVm.visible) {
    const tNow = performance.now() * 0.006;
    voltFireballVm.userData.aura.rotation.y += dt * 4.5;
    voltFireballVm.userData.aura.rotation.z += dt * 3.0;
    voltFireballVm.userData.outer.scale.setScalar(0.94 + Math.sin(tNow * 2.5) * 0.1);
    voltFireballVm.position.y = -0.22 + Math.sin(tNow) * 0.015;
  }
  if (reynFragVm.visible) {
    reynFragVm.position.y = -0.22 + Math.sin(performance.now() * 0.005) * 0.012;
  }
  if (novaSmokeVm.visible) {
    const tNow = performance.now() * 0.006;
    novaSmokeVm.userData.ring.rotation.y += dt * 3.8;
    novaSmokeVm.userData.ring.rotation.z += dt * 2.4;
    novaSmokeVm.userData.outer.scale.setScalar(0.95 + Math.sin(tNow * 2.2) * 0.08);
    novaSmokeVm.position.y = -0.22 + Math.sin(tNow) * 0.014;
  }
  const carryingDestraBall = (gameMode === 'destraball' && destraballMode.localHasBall()) || (gameMode === 'giftsteal' && giftMode.localHasGift());
  if (carryingDestraBall) {
    mouseHeld = false;
    revolverCharging = false;
    revolverCharge = 0;
  }
  if (revolverCharging) {
    if (selected !== 12 || reloadTime > 0 || deadT > 0 || !locked || paused || ammo[12] <= 0 || carryingDestraBall) {
      revolverCharging = false;
      revolverCharge = 0;
    } else {
      revolverCharge = Math.min(1, revolverCharge + (dt * (boost.time > 0 ? 1.15 : 1)) / REVOLVER_MAX_CHARGE);
    }
  }
  const revChargeEl = document.querySelector('#revolverCharge');
  if (revChargeEl) {
    revChargeEl.style.display = selected === 12 && revolverCharging ? 'block' : 'none';
    document.querySelector('#revolverChargeFill').style.width = `${(revolverCharge * 100).toFixed(1)}%`;
  }
  const revMats = viewmodels[12]?.userData?.chargeMats;
  if (revMats) {
    const c = selected === 12 ? (hero === 'barley' && ultimate.active > 0 ? 1 : revolverCharge) : 0;
    for (const m of revMats) m.emissiveIntensity = c * 3.4;
  }
  if (dinoBarrelVm.visible && dinoBarrelVm.userData?.spark) {
    dinoBarrelVm.userData.spark.scale.setScalar(0.75 + Math.random() * 0.75);
    dinoBarrelVm.position.y = Math.sin(performance.now() * 0.006) * 0.012;
  }
  dinoThrowAnim = Math.max(0, dinoThrowAnim - dt);
  if (selected === 15 && viewmodels[15]) {
    const dinoRel = reloadTime > 0 && reloadWeapon === 15;
    const dinoRelU = dinoRel && reloadTotal > 0 ? Math.max(0, Math.min(1, 1 - reloadTime / reloadTotal)) : 0;
    if (dinoRel) {
      if (dinoReloadStage === 0 && dinoRelU >= 0.23) { dinoReloadStage = 1; sound('hit', null, 0.35); }
      if (dinoReloadStage === 1 && dinoRelU >= 0.43) { dinoReloadStage = 2; sound('hit', null, 0.48); }
      if (dinoReloadStage === 2 && dinoRelU >= 0.66) { dinoReloadStage = 3; sound('jetIgnite', null, 0.38); }
    }
    animateDinoDualSticks(viewmodels[15], {
      aiming: dinodedAgent.isAiming(),
      throwT: dinoThrowAnim,
      throwDur: DINO_THROW_ANIM_DUR,
      reloading: dinoRel,
      reloadU: dinoRelU,
    });
  }
  if (selected === 16 && viewmodels[16]) {
    const icCh = hero === 'icemage' ? icemageAgent.getChargeState() : null;
    animateIceStaffViewmodel(viewmodels[16], icCh, dt);
    if (icCh && !icCh.ready) {
      const vib = 0.004 + icCh.progress * 0.008;
      gun.position.y += 0.03 * icCh.progress + (Math.random() - 0.5) * vib;
      gun.position.x += (Math.random() - 0.5) * vib;
    }
  }
  if (alchPotionVm.visible && alchPotionVm.userData?.swirl) {
    alchPotionVm.userData.swirl.rotation.z += dt * 3.2;
  }
  if (pulsePillVm.visible && pulsePillVm.userData?.body) {
    pulsePillVm.userData.body.rotation.y += dt * 2.2;
    pulsePillVm.position.y = Math.sin(performance.now() * 0.005) * 0.012;
  }
  if (neonFingerVm.visible && neonFingerVm.userData?.tipRing) {
    const tN = performance.now() * 0.012;
    neonFingerVm.userData.tipRing.rotation.z += dt * 16;
    neonFingerVm.userData.tipRing.scale.setScalar(0.85 + Math.sin(tN * 2) * 0.22);
    neonFingerVm.position.y = -0.18 + Math.sin(tN * 0.8) * 0.008;
  }
  if (engMineVm.visible && engMineVm.userData?.led) {
    const s = 0.85 + Math.sin(performance.now() * 0.014) * 0.3;
    engMineVm.userData.led.scale.setScalar(s);
    engMineVm.position.y = -0.16 + Math.sin(performance.now() * 0.005) * 0.012;
  }
  if (fadeOrbVm.visible) {
    fadeOrbVm.userData.ring1.rotation.z += dt * 4.2;
    fadeOrbVm.userData.ring2.rotation.y += dt * 5.0;
    fadeOrbVm.position.y = -0.20 + Math.sin(performance.now() * 0.006) * 0.012;
  }
  // Fortune Teller ("Колода карт"): shimmering violet->pink cards + empty-hand 3-card left-hand reload animation!
  if (selected === 24 && viewmodels[24]?.userData?.fanCards) {
    const { fanCards, fanGroup, leftReloadHand, shimmerMat } = viewmodels[24].userData;
    if (shimmerMat) {
      const sPhase = 0.5 + 0.5 * Math.sin(performance.now() * 0.0055);
      shimmerMat.emissive.setRGB(0.55 + sPhase * 0.45, 0.08 + sPhase * 0.14, 0.88 - sPhase * 0.30);
      shimmerMat.emissiveIntensity = 0.42 + sPhase * 0.22;
    }
    if (reloadWeapon === 24 && reloadTime > 0 && RELOAD_T[24] > 0) {
      const p = THREE.MathUtils.clamp(1 - reloadTime / RELOAD_T[24], 0, 1);
      const drawIdx = Math.min(2, Math.floor(p * 3));
      const cyc = (p * 3) - drawIdx; // 0..1 for each of the 3 cards placed by left hand into empty right hand!
      const placedCount = drawIdx + (cyc >= 0.78 ? 1 : 0);
      for (let ci = 0; ci < fanCards.length; ci++) {
        fanCards[ci].visible = ci < placedCount;
      }
      if (leftReloadHand) {
        leftReloadHand.visible = true;
        // Because viewmodels[24] is rotated Y=PI, +X is LEFT on screen!
        // Left hand sweeps from lower-left (+X) into the right hand card slot (0..0.78), then withdraws back left (0.78..1.0)!
        const reach = cyc < 0.78 ? Math.sin((cyc / 0.78) * (Math.PI * 0.5)) : Math.max(0, 1 - (cyc - 0.78) / 0.22);
        const slotX = (1 - drawIdx) * 0.055;
        leftReloadHand.position.set(0.36 - reach * (0.36 - slotX), -0.24 + reach * 0.26, 0.02 + reach * 0.04);
        leftReloadHand.rotation.set(0.15 * (1 - reach), 0.45 * (1 - reach), -0.25 * (1 - reach));
        if (viewmodels[24].userData.drawCard) {
          viewmodels[24].userData.drawCard.visible = cyc < 0.78;
        }
      }
      if (fanGroup) fanGroup.rotation.z = Math.sin(cyc * Math.PI) * 0.10;
    } else {
      const hasCards = ammo[24] > 0;
      for (let ci = 0; ci < fanCards.length; ci++) fanCards[ci].visible = hasCards;
      if (leftReloadHand) leftReloadHand.visible = false;
      if (fanGroup) fanGroup.rotation.z = 0;
    }
  }
  if (selected === 16 && mouseHeld && !carryingDestraBall && !ultHeldItem && bastionInvisTime <= 0 && locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0) {
    const icCh = icemageAgent.getChargeState();
    if (!icCh) {
      if (ammo[16] <= 0) {
        startReload();
      } else {
        const rateMul = (ability.slow > 0 ? 2 : 1) * (boost.time > 0 ? 1 / 1.15 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1);
        if (performance.now() - lastShot >= weapons[16].rate * rateMul) {
          lastShot = performance.now();
          ammo[16] = Math.max(0, ammo[16] - 1);
          icemageAgent.firePrimary();
          recoil = Math.min(0.14, recoil + 0.06);
          updateWeapon();
          if (ammo[16] <= 0) startReload();
        }
      }
    }
  }
  if (selected === 27 && viewmodels[27]) {
    animatePandaHandsViewmodel(viewmodels[27], { ...pandaAgent.getViewState(), moving: playerMoving }, performance.now() * 0.001);
  }
  if (selected === 17 && viewmodels[17]) {
    animateTesakFistsViewmodel(viewmodels[17], tesakAgent.getViewState(), performance.now() * 0.001);
    if (mouseHeld && !carryingDestraBall && !ultHeldItem && bastionInvisTime <= 0 && locked && started && !paused && !ended && deadT <= 0 && !transit.active) {
      if (performance.now() - lastShot >= tesakPunchRateMs * (ability.slow > 0 ? 2 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1)) {
        const res = tesakAgent.performPunch();
        if (res) {
          lastShot = performance.now();
          tesakPunchRateMs = res.rateMs;
          recoil = Math.min(0.18, recoil + (res.step === 2 ? 0.12 : 0.06));
        }
      }
    }
  }
  if (selected === 18 && viewmodels[18]) {
    const tip = viewmodels[18].userData?.alchTip;
    if (tip) {
      tip.rotation.z += dt * 1.4;
      const p = 1 + Math.sin(performance.now() * 0.005) * 0.06;
      tip.scale.setScalar(p);
    }
    if (mouseHeld && !carryingDestraBall && !ultHeldItem && bastionInvisTime <= 0 && locked && started && !paused && !ended && deadT <= 0 && !transit.active && reloadTime <= 0) {
      if (ammo[18] <= 0) {
        startReload();
      } else {
        const rateMul = (ability.slow > 0 ? 2 : 1) * (boost.time > 0 ? 1 / 1.15 : 1) * (alchPotion.fury > 0 ? 1 / ALCH_POTION_FURY_MUL : 1);
        if (performance.now() - lastShot >= weapons[18].rate * rateMul) {
          lastShot = performance.now();
          ammo[18] = Math.max(0, ammo[18] - 1);
          alchemistAgent.firePrimary();
          recoil = Math.min(0.14, recoil + 0.055);
          updateWeapon();
          if (ammo[18] <= 0) startReload();
        }
      }
    }
  }
  if (selected === 19 && viewmodels[19]) {
    mortisAgent.animateViewmodel(viewmodels[19], [0.30, -0.24, -0.34]);
  }
  if (selected === 21 && viewmodels[21]) {
    const barrelReloadU = reloading ? 1 - reloadTime / Math.max(0.01, reloadTotal) : 0;
    barrelAgent.animateViewmodel(viewmodels[21], dt, reloading, barrelReloadU);
  }
  // Barrel X Ultimate: pulse sleeves bright neon pink in 1st person while Rage Mode is active!
  if (hero === 'barrel' && barrelAgent.isRageActive()) {
    const rp = barrelAgent.getRagePulse();
    for (const sm of sleeveMats) {
      sm.emissive?.setHex(0xff38b4);
      if ('emissiveIntensity' in sm) sm.emissiveIntensity = 0.28 + rp * 0.95;
    }
  } else if (sleeveMats.length && sleeveMats[0]?.emissiveIntensity > 0) {
    for (const sm of sleeveMats) {
      sm.emissive?.setHex(0x000000);
      if ('emissiveIntensity' in sm) sm.emissiveIntensity = 0;
    }
  }
  if (selected === 22 && viewmodels[22]) {
    const vm22 = viewmodels[22];
    const hopper = vm22.userData?.hopper;
    const hopperBalls = vm22.userData?.hopperBalls;
    const pump = vm22.userData?.pumpSlide;
    if (hopper && pump) {
      if (reloading) {
        // 1.9 s Toy Blaster reload: tilt & remove empty hopper -> snap fresh FULL ball-hopper on -> rack orange pump slide!
        const u = 1 - reloadTime / Math.max(0.01, reloadTotal);
        if (hopperBalls) {
          const visN = u >= 0.36 ? hopperBalls.length : Math.ceil((ammo[22] / Math.max(1, weaponCapacity(22))) * hopperBalls.length);
          for (let bi = 0; bi < hopperBalls.length; bi++) hopperBalls[bi].visible = bi < visN;
        }
        if (u < 0.28) {
          const k = u / 0.28;
          vm22.rotation.set(0.14 * k, Math.PI + 0.16 * k, -0.34 * k);
          hopper.visible = true;
          hopper.position.set(-0.08 * k, 0.082 + 0.24 * k, 0.065);
          hopper.rotation.set(0, 0, 0.55 * k);
          pump.position.z = 0.24;
        } else if (u < 0.36) {
          vm22.rotation.set(0.14, Math.PI + 0.16, -0.34);
          hopper.visible = false;
          pump.position.z = 0.24;
        } else if (u < 0.68) {
          const k = (u - 0.36) / 0.32;
          const ease = 1 - Math.pow(1 - k, 3);
          vm22.rotation.set(0.14 * (1 - ease * 0.4), Math.PI + 0.16 * (1 - ease * 0.5), -0.34 * (1 - ease * 0.5));
          hopper.visible = true;
          hopper.position.set(0, 0.082 + 0.26 * (1 - ease), 0.065);
          hopper.rotation.set(0, 0, -0.25 * (1 - ease));
          pump.position.z = 0.24;
        } else if (u < 0.88) {
          const k = (u - 0.68) / 0.20;
          const rack = Math.sin(k * Math.PI);
          vm22.rotation.set(0.08 * (1 - k), Math.PI + 0.08 * (1 - k), -0.17 * (1 - k));
          hopper.visible = true;
          hopper.position.set(0, 0.082, 0.065);
          hopper.rotation.set(0, 0, 0);
          pump.position.z = 0.24 - rack * 0.095;
        } else {
          vm22.rotation.set(0, Math.PI, 0);
          hopper.visible = true;
          hopper.position.set(0, 0.082, 0.065);
          hopper.rotation.set(0, 0, 0);
          pump.position.z = 0.24;
        }
      } else {
        if (hopperBalls) {
          const visN = Math.ceil((ammo[22] / Math.max(1, weaponCapacity(22))) * hopperBalls.length);
          for (let bi = 0; bi < hopperBalls.length; bi++) hopperBalls[bi].visible = bi < visN;
        }
        vm22.rotation.set(0, Math.PI, 0);
        hopper.visible = true;
        hopper.position.set(0, 0.082, 0.065);
        hopper.rotation.set(0, 0, 0);
        pump.position.z = 0.24;
      }
    }
  }
  if (selected === 20 && viewmodels[20]) {
    const bp = viewmodels[20].userData?.barrelPivot;
    const shells = viewmodels[20].userData?.shells;
    if (bp && shells) {
      if (reloading) {
        // 1.0 s Break-Action Reload: break open -> eject 2 spent shells -> insert 2 fresh shells -> snap shut!
        const u = 1 - reloadTime / Math.max(0.01, reloadTotal);
        if (u < 0.20) {
          bp.rotation.x = -(u / 0.20) * 0.88;
          for (const sh of shells) { sh.visible = true; sh.position.y = 0.028; sh.position.z = 0.02; }
        } else if (u < 0.46) {
          bp.rotation.x = -0.88;
          const eu = (u - 0.20) / 0.26;
          for (const sh of shells) { sh.visible = true; sh.position.z = 0.02 - eu * 0.24; sh.position.y = 0.028 - eu * eu * 0.09; }
        } else if (u < 0.54) {
          bp.rotation.x = -0.88;
          for (const sh of shells) { sh.visible = false; }
        } else if (u < 0.78) {
          bp.rotation.x = -0.88;
          const iu = (u - 0.54) / 0.24;
          for (const sh of shells) { sh.visible = true; sh.position.z = -0.20 + iu * 0.22; sh.position.y = 0.068 - iu * 0.04; }
        } else {
          const cu = (u - 0.78) / 0.22;
          bp.rotation.x = -0.88 * (1 - cu);
          for (const sh of shells) { sh.visible = true; sh.position.y = 0.028; sh.position.z = 0.02; }
        }
      } else {
        bp.rotation.x = 0;
        for (const sh of shells) { sh.visible = true; sh.position.y = 0.028; sh.position.z = 0.02; }
      }
    }
  }
  if (selected === 25 && viewmodels[25]) {
    const vm25 = viewmodels[25];
    const warheads = vm25.userData?.warheads;
    const megaVis = vm25.userData?.megaVisual;
    const megaRing = vm25.userData?.megaRing;
    const isMega = hero === 'brock' && brockAgent.isMegaArmed();
    if (megaVis) {
      megaVis.visible = isMega;
      if (isMega) {
        const pulse = 1 + Math.sin(performance.now() * 0.014) * 0.07;
        megaVis.scale.setScalar(pulse);
        if (megaRing) megaRing.rotation.z += dt * 4.5;
      }
    }
    if (warheads) {
      if (reloading && reloadWeapon === 25) {
        const u = THREE.MathUtils.clamp(1 - reloadTime / Math.max(0.01, reloadTotal), 0, 1);
        const tilt = Math.sin(u * Math.PI);
        vm25.rotation.set(0.24 * tilt, Math.PI - 0.14 * tilt, -0.32 * tilt);
        for (let wi = 0; wi < warheads.length; wi++) {
          const t0 = 0.14 + wi * 0.17;
          const k = THREE.MathUtils.clamp((u - t0) / 0.17, 0, 1);
          warheads[wi].visible = k > 0.01;
          warheads[wi].position.z = warheads[wi].userData.homeZ + (1 - k) * 0.22;
        }
      } else {
        const isBarrage = hero === 'brock' && brockAgent.isUltBarraging();
        vm25.rotation.set(isBarrage ? 0.26 : 0, Math.PI, 0);
        for (let wi = 0; wi < warheads.length; wi++) {
          warheads[wi].visible = !isMega && wi < Math.min(warheads.length, ammo[25]);
          warheads[wi].position.z = warheads[wi].userData.homeZ;
        }
      }
    }
  }
  if (mouseHeld && !carryingDestraBall && !ultHeldItem && bastionInvisTime <= 0 && !(hero === 'echo' && heroUltimates.echoBow.active) && !(hero === 'brock' && (brockAgent.isUltPrepared() || brockAgent.isUltAiming() || brockAgent.isUltBarraging())) && !(selected === 23 && scoped) && selected !== 0 && selected !== 6 && selected !== 8 && selected !== 12 && selected !== 14 && selected !== 15 && selected !== 16 && selected !== 17 && selected !== 18 && selected !== 19 && selected !== 20 && selected !== 26 && locked) shoot();
  recoil *= Math.exp(-dt * 16);
  adsBlend=THREE.MathUtils.damp(adsBlend,scoped&&((hero==='bastion'&&selected===1)||selected===6)?1:0,14,dt);
  gun.position.x-=adsBlend*.24;gun.position.y+=adsBlend*.10;gun.position.z=recoil+adsBlend*.05;
  gun.rotation.x = recoil * 0.8 + reloadPitch + (hero === 'neon' ? slide.amount * 0.14 : 0);
  if (selected === 12 && revolverCharge > 0.12) {
    const shake = revolverCharge * revolverCharge * 0.014;
    gun.position.x += (Math.random() - 0.5) * shake;
    gun.position.y += (Math.random() - 0.5) * shake;
    gun.rotation.z += (Math.random() - 0.5) * shake * 2.5;
  }
  if (hero === 'neon') {
    gun.position.y -= slide.amount * 0.08;
    gun.rotation.z -= slide.amount * 0.15;
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, slide.amount * 0.055, 14, dt);
  } else camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, 0, 14, dt);
  if(flashbang.throwTime>0){const k=Math.sin((1-flashbang.throwTime/.42)*Math.PI);gun.position.y-=k*.16;gun.position.z+=k*.12;gun.rotation.z-=k*.45;rightHand.rotation.x-=k*.6;}
  knifeSwing=Math.max(0,knifeSwing-dt);if(selected===8&&knifeSwing>0){const k=Math.sin((1-knifeSwing/.42)*Math.PI);gun.rotation.z-=k*1.15;gun.rotation.x+=k*.5;gun.position.x-=k*.15;gun.position.z-=k*.1;}
  batSwing=Math.max(0,batSwing-dt);
  const batPivot = viewmodels[11];
  if (batPivot) {
    batPivot.position.set(...modelDefs[11].p); // Locked to the hand grip, further forward from camera!
    if (selected === 11 && batSwing > 0) {
      const u = 1 - batSwing / BIBI_BAT_SWING_DUR;
      // Wide far-side circular sector strictly IN FRONT of the player (z = -0.8..-1.5):
      // batDir=1 sweeps far right (-1.35) -> straight forward (0) -> far left (+1.45); batDir=-1 sweeps back!
      const ease = u < 0.16 ? -Math.sin((u / 0.16) * Math.PI * 0.5) * 0.12 : -0.12 + 1.12 * (1 - Math.pow(1 - (u - 0.16) / 0.84, 3));
      const yaw = batDir * (-1.35 + ease * 2.80);
      batPivot.rotation.set(-0.06, yaw, batDir * (-0.15 + ease * 0.30));
      rightHand.rotation.y = yaw * 0.35;
      rightHand.rotation.z = batDir * (-0.1 + ease * 0.2);
    } else {
      batPivot.rotation.set(0.18, -0.64, -0.22);
    }
  }
  shotgunPump = Math.max(0, shotgunPump - dt);
  const pump = viewmodels[4]?.getObjectByName('ShotgunPump');
  if (pump) pump.position.z = 0.34 - Math.sin((1 - shotgunPump / 0.3) * Math.PI) * (shotgunPump > 0 ? 0.15 : 0);
  // Spectator camera now updates smoothly once per render frame in loop(t) using the 115 ms jitter buffer!
}
let prev = performance.now(),
  accumulator = 0;
// ── Stadium scenery: sky, clouds, tiered stands, floodlights, screens, orange copings, neon strips (purely decorative, never solid) ──
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(480, 40, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(0x376e97) },
      mid: { value: new THREE.Color(0x9acbd6) },
      bottom: { value: new THREE.Color(0xc6dddb) },
      sunDir: { value: new THREE.Vector3(-34, 52, 22).normalize() },
    },
    vertexShader:
      'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; varying vec3 vDir; void main(){ vec3 d = normalize(vDir); float h = d.y; vec3 c = mix(mid, top, pow(clamp(h, 0.0, 1.0), 0.55)); c = mix(bottom, c, smoothstep(-0.02, 0.22, h)); float s = max(dot(d, sunDir), 0.0); c += vec3(1.0, 0.92, 0.75) * (pow(s, 900.0) * 10.0 + pow(s, 60.0) * 0.6 + pow(s, 8.0) * 0.25); gl_FragColor = vec4(c, 1.0); }',
  }),
);
sky.renderOrder = -1;
sky.frustumCulled = false;
scene.add(sky);
const cloudMat = new THREE.MeshToonMaterial({
    color: 0xffffff,
    gradientMap: toonRamp,
    emissive: 0xcfe2f7,
    emissiveIntensity: 0.45,
    fog: false,
  }),
  clouds = new THREE.Group(),
  puff = new THREE.IcosahedronGeometry(1, 1);
for (let i = 0; i < 22; i++) {
  const c = new THREE.Group(),
    a = rnd() * Math.PI * 2,
    r = 130 + rnd() * 210;
  c.position.set(Math.cos(a) * r, 60 + rnd() * 45, Math.sin(a) * r);
  const n = 4 + Math.floor(rnd() * 4);
  for (let j = 0; j < n; j++) {
    const m = new THREE.Mesh(puff, cloudMat),
      k = 5 + rnd() * 7;
    m.scale.set(k * 1.3, k * 0.75, k);
    m.position.set((j - n / 2) * 7 + rnd() * 3, rnd() * 3, rnd() * 6);
    c.add(m);
  }
  c.rotation.y = rnd() * 6;
  clouds.add(c);
}
scene.add(clouds);
const plazaMat = mat(0x66727f),
  orangeMat = mat(0xff7a1a, 0.8, 0, 0.12);
orangeMat.userData.outline = true;
const seatBlue = mat(0x1e8bff, 0.8, 0, 0.15),
  seatRed = mat(0xff3448, 0.8, 0, 0.15),
  seatOrange = mat(0xff8a1f, 0.8, 0, 0.12),
  seatTeal = mat(0x14d8e6, 0.8, 0, 0.15);
const neonTeal = neon(0x19e6f0),
  neonGreen = neon(0x5cff4f),
  neonBlue = neon(0x2f8bff),
  neonRed = neon(0xff2f45),
  lampMat = neon(0xfff6e0);
for (const [x, z, w, d] of [
  [0, 160, 520, 248],
  [0, -160, 520, 248],
  [160, 0, 248, 72],
  [-160, 0, 248, 72],
])
  box(x, -0.3, z, w, 0.3, d, plazaMat, false);
// Tiered stands on all four sides, rising behind the arena walls; seat rows in team colours.
for (const [ax, az] of [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
])
  for (let k = 0; k < 8; k++) {
    const d = 38.2 + k * 1.7,
      top = 7.4 + k * 1.25,
      seat = az < 0 ? seatBlue : az > 0 ? seatRed : k % 2 ? seatOrange : seatTeal;
    if (az) {
      // The lower tiers are cut out where the respawn base stands (|x| < hw + 1.5).
      const cutX = BASE.hw + 1.5,
        partW = 51 - cutX,
        parts = k < 7 ? [[-(cutX + partW / 2), partW], [cutX + partW / 2, partW]] : [[0, 102]];
      for (const [px, pw] of parts) {
        box(px, top / 2, az * d, pw, top, 1.7, standMat, false);
        box(px, top + 0.22, az * (d - 0.45), pw, 0.44, 0.6, seat, false);
      }
    } else {
      box(ax * d, top / 2, 0, 1.7, top, 74.6, standMat, false);
      box(ax * (d - 0.45), top + 0.22, 0, 0.6, 0.44, 74.6, seat, false);
    }
  }
for (const az of [-1, 1]) {
  box(0, 17.3, az * 51.4, 102, 0.5, 2.4, orangeMat, false);
  box(0, 16.9, az * 50.25, 100, 0.14, 0.08, az < 0 ? neonBlue : neonRed, false);
}
for (const ax of [-1, 1]) {
  box(ax * 51.4, 17.3, 0, 2.4, 0.5, 76, orangeMat, false);
  box(ax * 50.25, 16.9, 0, 0.08, 0.14, 74, neonTeal, false);
}
// Floodlight masts in the corners.
for (const sx of [-1, 1])
  for (const sz of [-1, 1]) {
    const x = sx * 54,
      z = sz * 54;
    box(x, 15, z, 1.4, 30, 1.4, standMat, false);
    box(x, 29.5, z, 1.8, 0.6, 1.8, orangeMat, false);
    const head = box(x, 31.5, z, 8, 3.6, 1.2, darkMat, false);
    head.lookAt(0, 31.5, 0);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.8), lampMat);
    lamp.position.z = 0.62;
    head.add(lamp);
  }
// Big screens above the side stands.
function screenTex(text) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 448;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 448);
  gr.addColorStop(0, '#0d1b3d');
  gr.addColorStop(1, '#14305f');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 448);
  g.strokeStyle = '#19e6f0';
  g.lineWidth = 14;
  g.strokeRect(10, 10, 1004, 428);
  g.font = 'bold 150px Arial';
  g.textAlign = 'center';
  g.fillStyle = '#ff8a1f';
  g.fillText(text, 512, 230);
  g.font = 'bold 64px Arial';
  g.fillStyle = '#19e6f0';
  g.fillText('BLUE  VS  RED', 512, 340);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const screenMat = new THREE.MeshBasicMaterial({ map: screenTex('DESTROYER'), color: new THREE.Color(1.5, 1.5, 1.5) });
for (const ax of [-1, 1]) {
  box(ax * 53, 23.5, 0, 1, 9, 19, darkMat, false);
  for (const pz of [-6, 6]) box(ax * 53.4, 18.5, pz, 0.8, 3, 0.8, wallMat, false);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.9), screenMat);
  scr.position.set(ax * 52.45, 23.5, 0);
  scr.rotation.y = (-ax * Math.PI) / 2;
  scene.add(scr);
}
// Arena wall copings and neon strips on their inner faces.
for (const s of [-1, 1]) {
  box(0, 7.15, s * 36, 73.3, 0.3, 1.3, orangeMat, false);
  box(s * 36, 7.15, 0, 1.3, 0.3, 73.3, orangeMat, false);
  box(0, 6.55, s * 35.46, 71, 0.14, 0.06, neonTeal, false);
  box(s * 35.46, 6.55, 0, 0.06, 0.14, 71, neonTeal, false);
  box(0, 0.45, s * 35.46, 71, 0.1, 0.06, neonGreen, false);
  box(s * 35.46, 0.45, 0, 0.06, 0.1, 71, neonGreen, false);
}
// Objective buildings: orange roof copings, team-coloured neon bands, clean tiled floors.
for (const sx of [-1, 1])
  for (const sz of [-1, 1]) {
    const X = sx * 26,
      Z = sz * 19,
      band = sz > 0 ? neonRed : neonBlue;
    box(X, 0.011, Z, 11.7, 0.02, 9.7, tileFloorMat, false);
    for (const s of [-1, 1]) {
      box(X, 3.75, Z + s * 5.2, 12.7, 0.5, 0.25, orangeMat, false);
      box(X + s * 6.2, 3.75, Z, 0.25, 0.5, 10.65, orangeMat, false);
      box(X, 3.2, Z + s * 5.19, 12.3, 0.1, 0.06, band, false);
      box(X + s * 6.19, 3.2, Z, 0.06, 0.1, 10.3, band, false);
    }
  }
// Turquoise light strips on the bridge rails.
for (const x of [-16, 16]) for (const side of [-1, 1]) box(x + side * 2.8, 0.27, 0, 0.17, 0.06, 7, neonTeal, false);
// Freeze/batch only permanent arena geometry; original hitboxes and bullet meshes are retained.
const batchStats = batchStaticBoxes(scene);
let composer = null;
function ensureComposer() {
  if (composer) return;
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 0 }));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.32, 0.5, 1.1));
  composer.addPass(new OutputPass());
}
function resizeGraphics() {
  renderer.setPixelRatio(renderRatio());
  renderer.setSize(innerWidth, innerHeight);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
}
function applyGraphics(name) {
  if (!Object.hasOwn(GRAPHICS, name)) return;
  graphicsName = name; graphics = GRAPHICS[name];
  renderer.shadowMap.enabled = !!graphics.shadow;
  key.shadow.mapSize.set(graphics.shadow || 1024, graphics.shadow || 1024);
  if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
  if (graphics.bloom) ensureComposer();
  else if (composer) { for (const pass of composer.passes) pass.dispose?.(); composer.dispose(); composer = null; }
  gemGrab?.setGraphics?.(name);
  bountyMode?.setGraphics?.(name);
  destraballMode?.setGraphics?.(name);
  hotzoneMode?.setGraphics?.(name);
  volleyMode?.setGraphics?.(name);
  giftMode?.setGraphics?.(name);
  showdownMode?.setGraphics?.(name);
  resizeGraphics();
  backgroundDirty = true;
  document.querySelector('#graphicsValue').textContent = graphics.label;
  try { localStorage.setItem('destroyer-graphics-v18', name); } catch {}
}
if (graphics.bloom) ensureComposer();
resizeGraphics();
let backgroundDirty = true, lastPausedFrame = 0, contextLost = false;
let maxStepsObserved = 0, smoothFrameMs = 16.7, lowFpsDuration = 0;
const GRAPHICS_ORDER = ['ultra', 'fast', 'balanced', 'high'];
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  contextLost = true;
  clearInputState();
  if (graphicsName !== 'ultra' && graphicsName !== 'fast') {
    applyGraphics('fast');
    graphicsSelect.value = 'fast';
  }
  notify('ВОССТАНОВЛЕНИЕ ГРАФИКИ WEBGL…');
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  resizeGraphics();
  backgroundDirty = true;
  notify('ГРАФИКА ВОССТАНОВЛЕНА');
});
const renderFrame = () => {
  if (contextLost) return;
  if (graphics.bloom) composer.render();
  else renderer.render(scene, camera);
};
function animateScenery(t) {
  sky.position.copy(camera.position);
  clouds.rotation.y = t * 0.000004;
  waterTex.offset.set(t * 0.000025, Math.sin(t * 0.0005) * 0.03);
}
function loop(t) {
  requestAnimationFrame(loop);
  if (contextLost) return;
  const elapsed = Math.max(0, Math.min((t - prev) / 1000, 0.1));
  prev = t;
  // Do not redraw the whole stadium underneath the independently rendered hero menu.
  if (!started || (paused && !mp) || ended || document.hidden) {
    accumulator = 0;
    lowFpsDuration = 0;
    if (!document.hidden && (backgroundDirty || (started && t - lastPausedFrame > 250))) {
      renderFrame(); backgroundDirty = false; lastPausedFrame = t;
    }
    return;
  }
  // Auto-downgrade graphics tier if the browser sustains <25 FPS for 4 seconds.
  smoothFrameMs = smoothFrameMs * 0.92 + elapsed * 1000 * 0.08;
  if (smoothFrameMs > 40) {
    lowFpsDuration += elapsed;
    const tier = GRAPHICS_ORDER.indexOf(graphicsName);
    if (lowFpsDuration > 4 && tier > 0) {
      const next = GRAPHICS_ORDER[tier - 1];
      applyGraphics(next);
      graphicsSelect.value = next;
      lowFpsDuration = 0;
      smoothFrameMs = 16.7;
      notify(`АВТО-ОПТИМИЗАЦИЯ: ГРАФИКА «${GRAPHICS[next].label}»`);
    }
  } else {
    lowFpsDuration = Math.max(0, lowFpsDuration - elapsed * 0.5);
  }
  accumulator += elapsed;
  let steps = 0;
  // A slow render used to trigger six catch-up AI/physics ticks, making the next frame even slower.
  while (accumulator >= 1 / 60 && steps < 3) {
    update(1 / 60); accumulator -= 1 / 60; steps++;
  }
  if (accumulator >= 1 / 60) accumulator %= 1 / 60;
  maxStepsObserved = Math.max(maxStepsObserved, steps);
  const isMpSpec = gameMode === 'showdown' && sdEliminated && started && !ended;
  if (isMpSpec) {
    // Smooth jitter-buffered spectator sampling + steady ~38 FPS frame pacing in MP to eliminate jerky micro-stutters!
    if (mp && t - lastSpecRenderAt < 26) return;
    const specDt = lastSpecRenderAt > 0 ? Math.min(0.1, (t - lastSpecRenderAt) / 1000) : elapsed;
    lastSpecRenderAt = t;
    applyShowdownSpectatorCamera(specDt);
  }
  animateScenery(t);
  camera.updateMatrixWorld();
  setListener(camera);
  renderFrame();
}
if (import.meta.env.DEV && new URLSearchParams(location.search).has('combat-check')) {
  import('./combat-check.js').then(async ({ checkGame }) => {
    roundLeft = 1e9;
    const report = document.createElement('pre');
    report.id = 'combat-report';
    report.style.cssText =
      'position:fixed;inset:20px;background:#10251f;color:#fff;padding:24px;z-index:100;white-space:pre-wrap';
    document.body.append(report);
    try {
      report.textContent = await checkGame({
        camera,
        scene,
        bots,
        generators,
        colliders,
        solids,
        viewmodels,
        keys,
        canvas: renderer.domElement,
        state: () => ({
          scoped,
          ended,
          hp,
          score,
          locked,
          paused,
          started,
          keys: { ...keys },
          hero,
          selected,
          jy,
          vy,
          onGround,
          jet: { ...jet },
        }),
        hero: (h) => applyHero(h),
        ability: activateAbility,
        creditKill,
        rl: () => ({
          time: reloadTime,
          total: reloadTotal,
          weapon: reloadWeapon,
          ammo: [...ammo],
          drops: drops.length,
          dropY: drops.map((d) => +d.o.position.y.toFixed(2)),
          rest: drops.filter((d) => d.rest).length,
          left: leftHand.visible,
          belt: (magInfo[selected] || []).some((e) => e.belt && e.belt.visible),
          mags: (magInfo[selected] || []).map((e) => ({ on: e.mag.visible, fresh: e.fresh.visible })),
        }),
        sel: (i) => {
          selected = i;
          mouseHeld = false;
          updateWeapon();
        },
        dual: () => ({ kick: [...dualKick], side: dualSide, ready: !!dualParts, left: leftHand.visible }),
        place: (x, y, z) => {
          camera.position.set(x, y + 1.7, z);
          jy = y;
          vy = 0;
          onGround = true;
          jet.active = jet.glide = jet.request = false;
          jet.fuel = 0;
        },
        riverBlocks,
        findPath,
        step: update,
        fire: shoot,
        select: (i) => {
          selected = i;
          updateWeapon();
        },
        start: () => {
          started = true;
  updateWeapon();
          locked = true;
          paused = false;
          document.querySelector('#intro').style.display = 'none';
        },
        scope: setScope,
        resetClock: () => {
          lastShot = -Infinity;
        },
        refill: () => {
          ammo.forEach((_, i) => {
            ammo[i] = weaponCapacity(i);
          });
          clearAllReloads();
        },
        attack: botAttack,
        fx,
        medkits,
        stats: () => ({ ...stats, roundLeft }),
        round: (t) => {
          roundLeft = t;
          clockShown = -1;
        },
        setHp: (v) => {
          hp = v;
          updateHp();
        },
        result: () => document.querySelector('#resultTitle').textContent,
        resetRound: () => {
          ended = false;
          paused = false;
          hp = PLAYER_MAX_HP;
          roundLeft = 1e9;
          for (const k in stats) stats[k] = 0;
          resetTargets();
          updateObjectives();
          document.querySelector('#result').style.display = 'none';
        },
      });
    } catch (error) {
      report.textContent = 'FAIL: ' + error.stack;
      console.error(error);
    }
    paused = true;
  });
}
if (import.meta.env.DEV)
  window.__destroyer = {
    camera,
    hero: applyHero,
    creditKill,
    aim:setScope,
    weaponState:()=>({fov:camera.fov,scoped,recoil,gunVisible:gun.visible,kitVisible:bastionKit.visible,capacity:weaponCapacity(selected),damage:weapons[selected].damage,model:!!viewmodels[selected],interval:weapons[selected].rate*(ability.slow>0?2:1),shots:stats.shots}),
    transitState:()=>({active:transit.active,elapsed:transit.elapsed,duration:transit.duration,orb:!!transit.orb}),
    setSlow:n=>{ability.slow=n;updateStatusHud();},
    attackBot:botAttack,
    maxHp:PLAYER_MAX_HP,
    expansion,solids,flashbang,turrets,botHumanVisible,alertBots,
    movementFactor:()=>[1,.8,.7,1,.88,.8,.8,.75,1.2][selected],
    recoilState:()=>({offset:aimRecoil.offset,pulseHealTime}),
    shotDirection:()=>ray.ray.direction.toArray(),
    aimMove:handleAimMovement,
    accuracyState:()=>({scale:lastSpreadScale}),
    waveCanHit:b=>waveVisible(camera.position,botEye(b)),
    ability: activateAbility,
    chargeState: () => ({ ...charge.state, fraction: charge.fraction, remaining: charge.remaining, cost:charge.cost }),
    abilityState: () => ({ ...ability, hero, selected, hp, jy, crouchHeight, beacon: beacon.position ? { position: beacon.position.toArray(), life: beacon.life } : null, slide: {time:slide.time,amount:slide.amount} }),
    ammoState: () => [...ammo],
    jetState: () => ({ ...jet, jy, vy, onGround }),
    shotgunState: () => ({ rate: weapons[4].rate, shells: ammo[4], leftHand: leftHand.visible, reloadHand: reloadHand.visible, shots: stats.shots }),
    trigger: shoot,
    reload: startReload,
    newMechanicsTick: tickAbilities,
    abilityTick: tickAbilities,
    hurt: hurtPlayer,
    setHp: (v) => { hp = v; updateHp(); },
    animateBot,
    surfaceAt,
    keys,
    remote,
    renderStats: () => ({ ...renderer.info.render, geometries: renderer.info.memory.geometries, programs: renderer.info.programs.length, ...batchStats, graphics: graphicsName, maxStepsObserved, visibility: visibility.stats() }),
    setGraphics: applyGraphics,
    mpState: () => ({
      sel: selected,
      team: mp && mp.team,
      lobby: !!link,
      ready: !!(link && link.ready),
      hp,
      deadT,
      started,
      ended,
      score,
      kills: stats.kills,
      pvpKills,
      pvpDeaths,
      remote: remote.alive ? remote.eye.toArray().map(r2) : null,
      remoteHero: remote.hero,
      bots: bots.map((b) => [b.team, b.alive, r2(b.g.position.x), r2(b.g.position.z), Math.round(b.health)]),
      gens: generators.map((g) => [g.enemy, Math.round(g.health)]),
      roundLeft: Math.round(roundLeft),
      result: document.querySelector('#resultTitle').textContent,
      resultShown: document.querySelector('#result').style.display,
    }),
    mpPlace: (x, y, z) => {
      camera.position.set(x, y + 1.7, z);
      jy = y;
      vy = 0;
      onGround = true;
    },
    mpAim: (x, y, z) => {
      aimRecoil.reset();
      const d = new THREE.Vector3(x, y, z).sub(camera.position);
      camera.rotation.y = Math.atan2(-d.x, -d.z);
      pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
      camera.rotation.x = pitch;
      camera.updateMatrixWorld();
    },
    mpFire: () => {
      lastShot = -Infinity;
      clearWeaponReload(selected);
      boltTime = 0;
      ammo[selected] = weaponCapacity(selected);
      shoot();
    },
    mpRay: () => {
      const r = new THREE.Raycaster();
      if (remote.g) remote.g.updateMatrixWorld(true);
      r.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hs = r.intersectObjects([...solids, ...bots.map((b) => b.g), ...(remote.g ? [remote.g] : [])], true).slice(0, 4);
      return { locked, paused, ra: remote.alive, vis: remote.g && remote.g.visible, cam: camera.position.toArray().map(r2), eye: remote.eye.toArray().map(r2), gpos: remote.g && remote.g.position.toArray().map(r2), hits: hs.map((h) => [h.object.name || h.object.type, isRemoteMesh(h.object), r2(h.distance), botOf(h.object) ? 'bot:' + botOf(h.object).team : solids.includes(h.object) ? 'solid' : 'other', h.object.geometry && h.object.geometry.type]), dir: r.ray.direction.toArray().map(r2), rot: [r2(camera.rotation.x), r2(camera.rotation.y), r2(camera.rotation.z)], hitPts: hs.map((h) => h.point.toArray().map(r2)), shots: stats.shots, only: r.intersectObject(remote.g, true).length, box: remote.g ? new THREE.Box3().setFromObject(remote.g).min.toArray().map(r2).concat(new THREE.Box3().setFromObject(remote.g).max.toArray().map(r2)) : null, meshes: remote.g ? (() => { let n = 0, m = 0; remote.g.traverse((o) => { if (o.isMesh) { n++; if (o.userData.remotePlayer) m++; } }); return [n, m]; })() : null, mw: remote.g && remote.g.matrixWorld.elements.slice(12, 15).map(r2) };
    },
    mpLock: () => {
      locked = true;
      paused = false;
    },
    mpSel: (i) => {
      selected = i;
      updateWeapon();
    },
    scene,
    bots,
    generators,
    step: update,
    start: () => {
      started = true;
  updateWeapon();
      locked = true;
      paused = false;
      document.querySelector('#intro').style.display = 'none';
    },
  };
requestAnimationFrame(loop);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  resizeGraphics();
  backgroundDirty = true;
});
// Minimizing, Alt+Tab or switching tabs pauses the fight.
function autoPause() {
  mouseHeld = false;
  for (const k in keys) keys[k] = false;
  setScope(false);
  setJet(false);
  if (started && !ended && !paused) {
    paused = true;
    document.querySelector('#pause').style.display = 'grid';
    document.exitPointerLock();
  }
}
addEventListener('blur', autoPause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    autoPause();
    suspendAudio();
  } else resumeAudio();
});
window.__pauseGame = autoPause;
// Friend match: a hidden/minimised tab must keep the world running (requestAnimationFrame stops there).
let hiddenPrev = performance.now();
setInterval(() => {
  const now = performance.now();
  if (mp && document.hidden) {
    let n = Math.min(60, Math.round((now - hiddenPrev) / (1000 / 60)));
    while (n-- > 0) update(1 / 60);
  }
  hiddenPrev = now;
}, 50);
