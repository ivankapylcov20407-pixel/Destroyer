import { HEROES } from './roster.js';
import { PLAYER_MAX_HP } from './balance.js';

function renderHeroCard(id, h) {
  const hex = `#${h.color.toString(16).padStart(6, '0')}`;
  const w1 = h.weapons?.[0] || { name: 'Оружие', dmg: '—' };
  const w2 = h.weapons?.[1] || null;
  const initials = (h.name || id).slice(0, 2).toUpperCase();
  const abils = [
    h.ability ? `<div class="hc-ab"><span class="hc-key">Q</span><span class="hc-ab-name">${h.ability}</span></div>` : '',
    h.eAbility?.name ? `<div class="hc-ab"><span class="hc-key e">E</span><span class="hc-ab-name">${h.eAbility.name}</span></div>` : '',
    h.ultimate?.name ? `<div class="hc-ab"><span class="hc-key x">X</span><span class="hc-ab-name">${h.ultimate.name}</span></div>` : '',
  ].filter(Boolean).join('');

  return `<button type="button" class="hero-card ${id === 'jet' ? 'active' : ''}" data-hero="${id}" style="--hero-color:${hex}">
    <div class="hc-left">
      <div class="hc-icon-box">
        <span class="hc-icon-fallback">${initials}</span>
        <img class="hc-icon" data-hero-icon="${id}" alt="${h.name}">
      </div>
      <b class="hc-name">${h.name}</b>
      <i class="hc-role">${h.role}</i>
    </div>
    <div class="hc-specs">
      <div class="hc-weapons">
        <div class="hc-wrow"><span class="hc-wtag">1</span><span class="hc-wname">${w1.name}</span><span class="hc-wdmg">${w1.dmg}</span></div>
        ${w2 ? `<div class="hc-wrow"><span class="hc-wtag">2</span><span class="hc-wname">${w2.name}</span><span class="hc-wdmg">${w2.dmg}</span></div>` : ''}
      </div>
      <div class="hc-abilities">${abils}</div>
    </div>
  </button>`;
}

// HUD, menus and overlays markup plus small DOM-only HUD helpers.
export const HUD_HTML = `<div id="hud">
  <div class="top"><b>DESTROYER</b><span> // FRONTLINE 01</span></div>
  <div id="killfeed" class="killfeed" aria-live="polite"></div>
  <div class="hint">WASD — движение · SHIFT — бег · C / CTRL — присед · SPACE — прыжок / лестница<br>ЛКМ — огонь · ПКМ — прицел · 1 — нож · 2 / 3 — оружие<br>Q / E — способности · X — ульта · R — перезарядка · ESC — пауза<br><span id="heroHint"></span></div>
  <div class="objective"><b>ЦЕЛЬ</b><strong>РАЗРУШЬТЕ ЦЕЛИ В КРАСНЫХ ЗДАНИЯХ</strong><span>Красные цели: <i id="enemyObjective">9 / 9</i> · Синие цели: <i id="blueObjective">9 / 9</i></span><span class="score">ОЧКИ: <b id="score">0</b></span></div>
  <aside id="tacticalMap" class="tactical-map" aria-label="Тактическая миникарта"><canvas id="mapCanvas" width="320" height="320" aria-label="Местоположение, союзники и замеченные враги"></canvas></aside>
  <div id="scoreboard" class="scoreboard" aria-label="Таблица матча"><div class="sb-panel"><div class="sb-header"><span>ТАБЛИЦА МАТЧА</span><small>TAB — скрыть · Помощь: ≥ 100 урона</small></div><div id="scoreboardBody" class="sb-body"></div></div></div>
  <div class="cross" id="cross"></div><div id="revolverCharge" class="rev-charge" style="display:none"><i id="revolverChargeFill"></i></div><div class="scorebar" id="classicScorebar"><span class="sb blue" id="sbBlueWrap">СИНИЕ <b id="sbBlue">9</b></span><span class="sb time" id="roundTime">5:00</span><span class="sb red" id="sbRedWrap"><b id="sbRed">9</b> КРАСНЫЕ</span></div><div id="gemHud" class="gem-hud" style="display:none"><div class="gem-bar blue"><div class="gem-hex"><svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,3 58,18 58,46 32,61 6,46 6,18" fill="#8b2cf5" stroke="#180828" stroke-width="4"/><polygon points="32,11 49,21 49,43 32,53 15,43 15,21" fill="#d95bff"/><polygon points="32,11 49,21 32,28 15,21" fill="#ff9eff"/></svg><span id="gemBlueCount">0</span></div><div class="gem-track"><div id="gemBlueFill" class="gem-fill blue"></div></div></div><div class="gem-bar red"><div class="gem-track"><div id="gemRedFill" class="gem-fill red"></div></div><div class="gem-hex"><svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,3 58,18 58,46 32,61 6,46 6,18" fill="#8b2cf5" stroke="#180828" stroke-width="4"/><polygon points="32,11 49,21 49,43 32,53 15,43 15,21" fill="#d95bff"/><polygon points="32,11 49,21 32,28 15,21" fill="#ff9eff"/></svg><span id="gemRedCount">0</span></div></div></div><div id="bountyHud" class="bounty-hud" style="display:none"><div class="bounty-team blue"><span id="bountyBlueTie" class="bounty-blue-star" style="display:none" title="Синяя звезда (тайбрейкер)">★</span><span class="bounty-star-ico">★</span><b id="bountyBlueScore">0</b></div><div class="bounty-mid"><span id="bountyTimer" class="bounty-timer">6:00</span><span id="bountyMyStars" class="bounty-my-stars">★★</span></div><div class="bounty-team red"><b id="bountyRedScore">0</b><span class="bounty-star-ico">★</span><span id="bountyRedTie" class="bounty-blue-star" style="display:none" title="Синяя звезда (тайбрейкер)">★</span></div></div><div id="ballHud" class="ball-hud" style="display:none"><div class="ball-score-box"><span class="ball-dot blue"></span><b id="ballBlueScore" class="ball-num blue">0</b><span class="ball-colon">:</span><b id="ballRedScore" class="ball-num red">0</b><span class="ball-dot red"></span></div><div class="ball-mid"><span id="ballTimer" class="bounty-timer">7:00</span><span id="ballPossession" class="ball-poss">МЯЧ В ЦЕНТРЕ</span></div></div><div id="ballGoalBanner" class="gem-splash ball-goal-splash" style="display:none"><div class="gem-splash-main">⚽ ГОЛ!</div><div id="ballGoalScorer" class="ball-goal-scorer">ГОЛ ЗАБИЛ <b id="ballGoalTeam">Игрок</b></div></div><div id="hotzoneHud" class="hz-hud" style="display:none"><div class="hz-stack"><div class="hz-row blue"><span class="hz-ico"><svg viewBox="0 0 36 36" aria-hidden="true"><ellipse cx="18" cy="24" rx="13" ry="8" fill="#3da4ff" stroke="#0d1526" stroke-width="3"/><ellipse cx="18" cy="23" rx="7" ry="4" fill="#82e4ff"/><rect x="16" y="6" width="3.2" height="17" rx="1.5" fill="#182236"/><path d="M18.5 7 L31 11.5 L18.5 16 Z" fill="#38c8ff" stroke="#0d1526" stroke-width="2" stroke-linejoin="round"/></svg></span><div class="hz-track"><div id="hzBlueFill" class="hz-fill blue"></div><span id="hzBluePct" class="hz-pct">0%</span></div></div><div class="hz-row red"><span class="hz-ico"><svg viewBox="0 0 36 36" aria-hidden="true"><ellipse cx="18" cy="24" rx="13" ry="8" fill="#e8354a" stroke="#1e0a12" stroke-width="3"/><ellipse cx="18" cy="23" rx="7" ry="4" fill="#ff8496"/><rect x="16" y="6" width="3.2" height="17" rx="1.5" fill="#182236"/><path d="M18.5 7 L31 11.5 L18.5 16 Z" fill="#ff3e56" stroke="#1e0a12" stroke-width="2" stroke-linejoin="round"/></svg></span><div class="hz-track"><div id="hzRedFill" class="hz-fill red"></div><span id="hzRedPct" class="hz-pct">0%</span></div></div></div><div class="hz-mid"><span id="hzTimer" class="bounty-timer">6:00</span></div></div><div id="volleyHud" class="volley-hud" style="display:none"><div class="vh-top"><span class="vh-score blue"><b id="volleyBlueScore">0</b></span><span class="vh-clock" id="volleyTimer">6:00</span><span class="vh-score red"><b id="volleyRedScore">0</b></span></div><div class="vh-status" id="volleyStatus">ПОДАЧА · КОСНИТЕСЬ МЯЧА В ЦЕНТРЕ!</div></div><div id="volleyGoalBanner" class="gem-splash ball-goal-splash" style="display:none"><div class="gem-splash-main">🏐 ГОЛ!</div><div class="ball-goal-scorer">ИГРОК <b id="volleyGoalScorer">Игрок</b> ПОЛУЧАЕТ ОЧКО!</div></div><div id="showdownHud" class="volley-hud" style="display:none"><div class="vh-top"><span class="vh-score blue" style="min-width:96px">👤 <b id="sdAliveCount">7</b></span><span class="vh-clock" id="sdPoisonTimer">ЯД 0:20</span><span class="vh-score" style="min-width:96px;color:#4ade80;border-color:rgba(74,222,128,.55)">⚡ <b id="sdCubeCount">0</b></span></div><div class="vh-status" id="sdStatus">💀 СТОЛКНОВЕНИЕ · ОСТАНЬТЕСЬ ПОСЛЕДНИМ ВЫЖИВШИМ!</div></div><div id="spectatorHud" style="display:none;pointer-events:auto;position:fixed;left:50%;bottom:24px;transform:translateX(-50%);padding:10px 18px;border-radius:12px;background:rgba(10,16,28,0.88);border:1.5px solid #4ade80;color:#e2f8ea;font:700 13px/1.3 system-ui,sans-serif;letter-spacing:.05em;z-index:38;text-align:center;box-shadow:0 0 22px rgba(74,222,128,0.35)">👁 <b id="specTargetName">—</b> · <span id="specTargetInfo"></span><div style="font-size:11px;opacity:.82;margin-top:4px;display:flex;align-items:center;justify-content:center;gap:10px"><span>ЛКМ — переключить игрока · ESC — пауза</span><button id="specLobbyBtn" type="button" style="pointer-events:auto;padding:5px 12px;border:none;border-radius:7px;background:#22c55e;color:#052e16;font:800 11px/1.1 system-ui,sans-serif;cursor:pointer">В ЛОББИ</button></div></div><div id="sdDeathCenter" style="display:none;pointer-events:auto;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);padding:20px 28px;border-radius:16px;background:rgba(10,16,28,0.92);border:2px solid #4ade80;color:#eefbf2;font:700 15px/1.35 system-ui,sans-serif;text-align:center;z-index:42;box-shadow:0 12px 42px rgba(0,0,0,0.68),0 0 28px rgba(74,222,128,0.32);min-width:276px"><div style="font-size:20px;margin-bottom:4px">💀 ВЫ ВЫБЫЛИ</div><div id="sdDeathPlace" style="font-size:13px;opacity:.86;margin-bottom:14px">#2 МЕСТО</div><button id="sdDeathLobbyBtn" type="button" style="pointer-events:auto;display:block;width:100%;padding:12px 18px;margin-bottom:9px;border:none;border-radius:10px;background:#22c55e;color:#052e16;font:800 14px/1.2 system-ui,sans-serif;letter-spacing:.05em;cursor:pointer">В ЛОББИ</button><button id="sdDeathWatchBtn" type="button" style="pointer-events:auto;display:block;width:100%;padding:9px 16px;border:1px solid rgba(255,255,255,0.28);border-radius:10px;background:rgba(255,255,255,0.08);color:#e2f8ea;font:700 13px/1.2 system-ui,sans-serif;cursor:pointer">👁 НАБЛЮДАТЬ ЗА БОЕМ</button></div><div id="gemBigTimer" class="gem-big-timer" style="display:none">26</div><div id="gemCountdownSplash" class="gem-splash" style="display:none"><div id="gemSplashTeam" class="gem-splash-team">Синяя команда</div><div id="gemSplashTeamSub" class="gem-splash-main">ОБРАТНЫЙ ОТСЧЁТ</div></div><div class="sbstats">ОЧКИ <b id="sbScore">0</b> · УБИЙСТВА <b id="sbKills">0</b> · ТОЧНОСТЬ <b id="sbAcc">0%</b></div><div id="bastionAds" class="bastion-ads"><i></i></div><div id="scope" class="scope"><div class="scope-ring"></div><div class="scope-dot"></div><span>SR-1 // 2.0x</span></div>
  <div class="stats"><div class="tag">СОСТОЯНИЕ</div><div class="health"><span id="hp">${PLAYER_MAX_HP}</span><small>/ <span id="maxHp">${PLAYER_MAX_HP}</span> HP</small><span id="shieldInfo" class="shield-hp" style="display:none"><b id="shieldValue">+80</b><small>ЩИТ · <i id="shieldTime">6.0 с</i></small></span></div><div class="bar"><i id="hpbar"></i></div><div class="tag mini">КРАСНЫЕ БОТЫ: <b id="bots">0</b></div></div>
  <div id="novaDebuff" class="nova-debuff" style="display:none"></div><div id="mortisBar" class="mortis-bar" style="display:none" aria-label="Заряды лопаты Мортиса"><i class="mb-seg"><b></b></i><i class="mb-seg"><b></b></i><i class="mb-seg"><b></b></i><i class="mb-seg"><b></b></i></div><div id="fadeProwlerBar" class="fade-prowler-bar" style="display:none"><span id="fadeProwlerLbl">ХИЩНИК · 4.5 С</span><div class="fade-prowler-track"><div id="fadeProwlerFill" class="fade-prowler-fill"></div></div></div><div id="fadeBlindVignette" class="fade-blind-vignette"></div><div id="weaponSlots" class="weapon-slots" aria-label="Оружие 1-3"></div><div id="voltTransit" class="volt-transit" style="display:none"></div><div class="weapon"><div class="tag">ТЕКУЩЕЕ ОРУЖИЕ</div><strong id="wname">GLOCK // ПИСТОЛЕТ</strong><small id="winfo"></small><small id="ammo"></small></div>
  <div id="voltRecallTimer" class="volt-recall" style="display:none"><span>МАЯЧОК ВОЗВРАТА <b id="voltRecallTime">22.0 с</b></span><div role="progressbar" aria-label="Время маячка"><i id="voltRecallFill"></i></div><small>Q — вернуться</small></div><div id="ultimate" class="ability ultimate" style="display:none"><span class="ability-key ult-key">X</span><div><strong id="ultName"></strong><small id="ultState" style="display:none"></small><small id="ultCharge" style="display:none"></small><div class="ability-track" role="progressbar" aria-label="Заряд ульты X" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="ultFill"></i></div></div></div><div id="abilityE" class="ability ability-e" style="display:none"><span class="ability-key e-key">E</span><div><strong id="abilityEName"></strong><small id="abilityEState" style="display:none"></small><div class="ability-track" role="progressbar" aria-label="Заряд способности E" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="abilityEFill"></i></div></div></div><div id="ability" class="ability" style="display:none"><span class="ability-key">Q</span><div><strong id="abilityName"></strong><small id="abilityState" style="display:none"></small><small id="abilityCharge" style="display:none"></small><div class="ability-track" role="progressbar" aria-label="Заряд способности Q" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="abilityFill"></i></div></div></div><div id="jetfuel" class="jetfuel"><span>РЕАКТИВНЫЙ РАНЕЦ <b id="jetsec">7.0 с</b></span><div class="jbar"><i id="jetbar"></i></div></div><div class="feed" id="feed"></div><div class="laser" id="flash"></div>
  <div id="pause" class="overlay"><div class="card"><h1>ПАУЗА</h1><p>Нажмите, чтобы продолжить.</p><div class="settings"><label><span>ОБЩАЯ ГРОМКОСТЬ <b id="volVal">100%</b></span><input id="vol" type="range" min="0" max="150" step="5" value="100"></label><label><span>ГРОМКОСТЬ МУЗЫКИ <b id="pauseMusicVolVal">100%</b></span><input id="pauseMusicVol" type="range" min="0" max="100" step="5" value="100"></label><label><span>ГРОМКОСТЬ ЗВУКОВ <b id="pauseSfxVolVal">100%</b></span><input id="pauseSfxVol" type="range" min="0" max="100" step="5" value="100"></label><label><span>ГРОМКОСТЬ ШАГОВ <b id="pauseStepsVolVal">100%</b></span><input id="pauseStepsVol" type="range" min="0" max="100" step="5" value="100"></label><label><span>ГРОМКОСТЬ ВЫСТРЕЛОВ <b id="pauseShotsVolVal">100%</b></span><input id="pauseShotsVol" type="range" min="0" max="100" step="5" value="100"></label><label><span>ЧУВСТВИТЕЛЬНОСТЬ МЫШИ <b id="sensVal">1.0</b></span><input id="sens" type="range" min="1" max="40" value="10"></label></div><button id="fullscreenBtn" type="button">ПОЛНЫЙ ЭКРАН (ЗАЩИТА ОТ CTRL+W)</button><button id="pauseReturnLobby" type="button" style="display:none;background:#16a34a;color:#052e16;font-weight:800">В СЕТЕВОЕ ЛОББИ</button><button id="resume">ПРОДОЛЖИТЬ</button></div></div>
  <div id="result" class="overlay"><div class="card"><div class="tag">FRONTLINE // РЕЗУЛЬТАТ</div><h1 id="resultTitle">ПОБЕДА</h1><div id="starPlayer" class="star-player" style="display:none"></div><p id="resultText"></p><div id="resultStats" class="rstats"></div><div class="result-actions"><button id="resultReturnLobby" type="button">В ЛОББИ</button><button id="restart" type="button">ИГРАТЬ СНОВА</button></div></div></div>
  <div id="intro" class="overlay intro-fullscreen">
    <div class="intro-shell">
      <header class="menu-topbar">
        <div class="menu-brand">
          <h1>DESTROYER</h1>
          <span class="menu-sub">ARENA HERO SHOOTER</span>
        </div>
        <div class="menu-topbar-right">
          <button type="button" id="menuAudioToggle" class="menu-top-btn" aria-expanded="false">🔊 ЗВУК</button>
        </div>
        <div id="menuAudioPanel" class="intro-audio-popover" style="display:none" aria-label="Настройки звука">
          <div class="intro-audio-head"><span>🔊 НАСТРОЙКИ ЗВУКА</span><button type="button" id="menuAudioClose" class="audio-close-btn">✕</button></div>
          <div class="intro-audio-grid">
            <label><span>🎵 МУЗЫКА <b id="menuMusicVolVal">100%</b></span><input id="menuMusicVol" type="range" min="0" max="100" step="5" value="100"></label>
            <label><span>🔊 ЗВУКИ <b id="menuSfxVolVal">100%</b></span><input id="menuSfxVol" type="range" min="0" max="100" step="5" value="100"></label>
            <label><span>👣 ШАГИ <b id="menuStepsVolVal">100%</b></span><input id="menuStepsVol" type="range" min="0" max="100" step="5" value="100"></label>
            <label><span>🔫 ВЫСТРЕЛЫ <b id="menuShotsVolVal">100%</b></span><input id="menuShotsVol" type="range" min="0" max="100" step="5" value="100"></label>
          </div>
        </div>
      </header>

      <div id="menuHomeView" class="menu-home-view">
        <div class="menu-upper">
          <div class="hero-stage">
            <div id="heroTitle" class="stage-title">ФЛЭЙР <small>ПИЛОТ</small></div>
            <canvas id="heroPreview"></canvas>
            <button id="previewSlide" type="button">ПОКАЗАТЬ ПОДКАТ</button>
            <span class="hero-drag">Мышь — вращать модель</span>
          </div>

          <div class="menu-side">
            <button type="button" id="openModeView" class="mode-entry-card">
              <div class="mode-entry-preview">
                <canvas id="homeModePreview" width="96" height="148" aria-label="Мини-карта выбранного режима"></canvas>
              </div>
              <div class="mode-entry-body">
                <span class="mode-entry-kicker">РЕЖИМ ИГРЫ</span>
                <strong id="homeModeName">💀 СТОЛКНОВЕНИЕ</strong>
                <div class="mode-entry-meta">
                  <span id="homeMapName">Карта: Кислотные озёра</span>
                  <span id="homeBotsSummary">Боты: Средние · 7 ботов</span>
                </div>
                <span class="mode-entry-cta">РЕЖИМ, КАРТА И БОТЫ ▸</span>
              </div>
            </button>

            <div class="menu-play-actions">
              <button id="start" type="button">ИГРАТЬ ОДНОМУ</button>
            </div>
          </div>
        </div>

        <section class="hero-roster-bar" aria-label="Выбор персонажа">
          <div class="hero-roster-head">
            <div class="hero-title">ВЫБЕРИТЕ ПЕРСОНАЖА <span>${Object.keys(HEROES).length}</span></div>
            <div class="hero-scroll-btns">
              <button type="button" id="heroScrollLeft" class="hero-arrow-btn" aria-label="Листать влево">◀</button>
              <button type="button" id="heroScrollRight" class="hero-arrow-btn" aria-label="Листать вправо">▶</button>
            </div>
          </div>
          <div id="heroStrip" class="hero-list">${Object.entries(HEROES).map(([id, h]) => renderHeroCard(id, h)).join('')}</div>
        </section>
      </div>

      <div id="modeView" class="mode-subview" style="display:none">
        <div class="mode-subview-head">
          <button type="button" id="closeModeView" class="mode-back-btn">← НАЗАД</button>
          <div class="mode-subview-title">РЕЖИМ, КАРТА И БОТЫ</div>
          <button type="button" id="applyModeView" class="mode-apply-btn">ГОТОВО</button>
        </div>

        <div class="mode-subview-grid">
          <div class="mode-subview-left">
            <div class="mode-section-label">ВЫБЕРИТЕ РЕЖИМ</div>
            <div class="mode-picker" role="tablist" aria-label="Выбор режима игры">
              <button type="button" class="mode-btn hz-mode" data-mode="hotzone"><b>🎯 ЗАХВАТ ЗОНЫ</b><small>2 ЗОНЫ ПО 50% · 2 карты · +1% / 2 с · до 100%</small></button>
              <button type="button" class="mode-btn volley-mode" data-mode="volley"><b>🏐 ВОЛЕЙ-БОЙ</b><small>Мяч 8 с (−5% за удар) · Круг 7 м · До 3 очков / 6 мин</small></button>
              <button type="button" class="mode-btn gift-mode" data-mode="giftsteal"><b>🎁 КРАЖА ПОДАРКОВ</b><small>Укради подарок врага · ЛКМ 4.5 м / X 18 м · До 3 / 6 мин</small></button>
              <button type="button" class="mode-btn sd-mode active" data-mode="showdown"><b>💀 СТОЛКНОВЕНИЕ</b><small>10 бойцов · Каждый за себя · Яд + Банки усиления</small></button>
              <button type="button" class="mode-btn ball-mode" data-mode="destraball"><b>⚽ DESTRABALL</b><small>СТАДИОН · До 3 голов · ЛКМ удар / X ×3 · 7 мин</small></button>
              <button type="button" class="mode-btn gem-mode" data-mode="gemgrab"><b>💎 ЗАХВАТ КРИСТАЛЛОВ</b><small>РОКОВАЯ ШАХТА · 10+ кристаллов · удержать 26 с</small></button>
              <button type="button" class="mode-btn bounty-mode" data-mode="bounty"><b>⭐ BOUNTY</b><small>ПУСТЫННЫЙ КАНЬОН · До 50 звёзд · Синяя звезда</small></button>
              <button type="button" class="mode-btn" data-mode="classic"><b>🔋 БАТАРЕИ</b><small>FRONTLINE 01 · Разрушьте 9 целей врага</small></button>
            </div>
            <p id="modeDesc" class="mode-desc-box">Столкновение (Battle Royale до 10 бойцов, каждый сам за себя)! Возрождения нет — после смерти можно наблюдать за оставшимися игроками от 1-го лица (ЛКМ — переключить). Через 20 с квадрат яда (50 урона/с) сужается к центру за 6 минут. Ломайте ящики с молнией (500 HP, 70% спавн) ради банок (+10% от базовых HP, урона и хила за каждую)!</p>
          </div>

          <div class="mode-subview-right">
            <div class="mode-section-label">КАРТА И БОТЫ</div>
            <div class="mode-map-row" id="modeMapRow">
              <div class="mode-map-controls">
                <div class="hz-map-picker" id="hzMapPicker" role="radiogroup" aria-label="Выбор карты Захвата зоны" style="display:none"><span>КАРТА:</span><button type="button" class="hz-map-btn active" data-hzmap="map1">1 · ПРУЖИНЫ</button><button type="button" class="hz-map-btn" data-hzmap="map2">2 · ПАРАЛЛЕЛЬНАЯ ИГРА</button></div>
                <div class="hz-map-picker" id="gemMapPicker" role="radiogroup" aria-label="Выбор карты Захвата кристаллов" style="display:none"><span>КАРТА:</span><button type="button" class="gem-map-btn active" data-gemmap="map1">1 · РОКОВАЯ ШАХТА</button><button type="button" class="gem-map-btn" data-gemmap="map2">2 · КРИСТАЛЬНЫЙ ФОРТ</button></div>
                <div class="hz-map-picker" id="ballMapPicker" role="radiogroup" aria-label="Выбор карты Destraball" style="display:none"><span>КАРТА:</span><button type="button" class="ball-map-btn active" data-ballmap="map1">1 · СТАДИОН</button><button type="button" class="ball-map-btn" data-ballmap="map2">2 · ПЕРЕКРЁСТОК</button></div>
                <div class="hz-map-picker" id="volleyMapPicker" role="radiogroup" aria-label="Выбор карты Волей-боя" style="display:none"><span>КАРТА:</span><button type="button" class="volley-map-btn active" data-volleymap="map1">1 · ПЛЯЖ</button><button type="button" class="volley-map-btn" data-volleymap="map2">2 · АРКАДА</button><button type="button" class="volley-map-btn" data-volleymap="map3">3 · ЯДОВИТЫЙ КАНЬОН</button></div>
                <div class="hz-map-picker" id="bountyMapPicker" role="radiogroup" aria-label="Выбор карты Bounty" style="display:none"><span>КАРТА:</span><button type="button" class="bounty-map-btn active" data-bountymap="map1">1 · КАНЬОН</button><button type="button" class="bounty-map-btn" data-bountymap="map2">2 · ТЕЛЕПОРТЫ</button></div>
                <div class="hz-map-picker" id="sdMapPicker" role="radiogroup" aria-label="Выбор карты Столкновения" style="display:flex"><span>КАРТА:</span><button type="button" class="sd-map-btn active" data-sdmap="map1">1 · КИСЛОТНЫЕ ОЗЁРА</button><button type="button" class="sd-map-btn" data-sdmap="map2">2 · ТЫСЯЧА ОЗЁР</button><button type="button" class="sd-map-btn" data-sdmap="map3">3 · РОКОВОЕ КОЛЬЦО</button></div>
                <div class="diff-picker" role="radiogroup" aria-label="Сложность ботов"><span>БОТЫ:</span><button type="button" class="diff-btn" data-diff="easy">ЛЁГКИЕ</button><button type="button" class="diff-btn active" data-diff="medium">СРЕДНИЕ</button><button type="button" class="diff-btn" data-diff="hard">СЛОЖНЫЕ</button><button type="button" class="diff-btn" data-diff="off">БЕЗ БОТОВ</button></div>
                <div class="bot-count-picker" id="soloBotCountPicker" aria-label="Количество ботов в командах" style="display:none"><div class="bot-stepper ally"><span>СОЮЗНЫЕ БОТЫ:</span><button type="button" id="allyBotsMinus" aria-label="Меньше союзных ботов">−</button><b id="allyBotsVal">2</b><button type="button" id="allyBotsPlus" aria-label="Больше союзных ботов">+</button></div><div class="bot-stepper enemy"><span>ВРАЖЕСКИЕ БОТЫ:</span><button type="button" id="enemyBotsMinus" aria-label="Меньше вражеских ботов">−</button><b id="enemyBotsVal">3</b><button type="button" id="enemyBotsPlus" aria-label="Больше вражеских ботов">+</button></div></div>
                <div id="sdSoloLobby" style="display:block;margin-top:8px"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#4ade80;margin-bottom:6px">УЧАСТНИКИ СТОЛКНОВЕНИЯ (10 ЯЧЕЕК · БОТЫ СО СЛУЧАЙНЫМИ ГЕРОЯМИ)</div><div id="sdSoloSlots" style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px"></div></div>
              </div>
              <div class="mode-map-preview-wrap">
                <canvas id="modeMapPreview" width="300" height="472" aria-label="Мини-карта выбранного режима"></canvas>
                <small id="modeMapTitle">СТОЛКНОВЕНИЕ · КИСЛОТНЫЕ ОЗЁРА</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`;

export const clockText = (s) => (s > 5999 ? '∞' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

export function renderSummary(tiles) {
  document.querySelector('#resultStats').innerHTML = tiles
    .map(([v, l, c = '']) => `<div class="rs ${c}"><b>${v}</b><span>${l}</span></div>`)
    .join('');
}
