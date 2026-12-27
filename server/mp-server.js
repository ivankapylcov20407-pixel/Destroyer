// Friend match relay: a two-seat room on the Vite dev/preview server (path /mp).
// The first player becomes BLUE (host: simulates bots, batteries and the round timer),
// the second becomes RED (guest). Every message is relayed to the other seat as-is.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { WebSocketServer } from 'ws';

const MODEL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');
export const BEHAVIOR_MODEL_FILE = path.join(MODEL_DIR, 'bot-behavior-model.json');

export async function handleBehaviorModelRequest(req, res) {
  const urlPath = (req.url || '').split('?')[0];
  if (urlPath !== '/api/behavior-model') return false;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  if (req.method === 'GET') {
    try {
      const raw = await readFile(BEHAVIOR_MODEL_FILE, 'utf8');
      res.writeHead(200);
      res.end(raw);
    } catch (e) {
      res.writeHead(e?.code === 'ENOENT' ? 200 : 500);
      res.end(e?.code === 'ENOENT' ? 'null' : JSON.stringify({ error: 'read_failed' }));
    }
    return true;
  }
  if (req.method === 'POST') {
    try {
      const chunks = [];
      let total = 0;
      for await (const chunk of req) {
        total += chunk.length;
        if (total > 64 * 1024) {
          res.writeHead(413);
          res.end(JSON.stringify({ error: 'too_large' }));
          return true;
        }
        chunks.push(chunk);
      }
      const incoming = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      if (!incoming || typeof incoming !== 'object') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'invalid_json' }));
        return true;
      }
      await mkdir(MODEL_DIR, { recursive: true });
      let toWrite = incoming;
      // Never overwrite a more-trained disk file with an older/empty snapshot unless explicit manual reset!
      if (!incoming.__manualReset) {
        try {
          const existing = JSON.parse(await readFile(BEHAVIOR_MODEL_FILE, 'utf8'));
          if (existing && typeof existing === 'object' && (existing.totalSamples || 0) > (incoming.totalSamples || 0)) {
            toWrite = existing;
          }
        } catch {
          // No existing file yet
        }
      }
      const clean = { ...toWrite };
      delete clean.__manualReset;
      await writeFile(BEHAVIOR_MODEL_FILE, JSON.stringify(clean, null, 2), 'utf8');
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, file: 'data/bot-behavior-model.json', model: clean }));
    } catch {
      res.writeHead(400);
      res.end(JSON.stringify({ error: 'write_failed' }));
    }
    return true;
  }
  res.writeHead(405);
  res.end(JSON.stringify({ error: 'method_not_allowed' }));
  return true;
}

function lanIps() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces()))
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  return out;
}

export function attachMp(httpServer) {
  if (!httpServer || httpServer.__destroyerMp) return;
  httpServer.__destroyerMp = true;
  const wss = new WebSocketServer({ noServer: true });
  const MAX_PLAYERS_TEAM = 4;
  const MAX_PLAYERS_SD = 10;
  const MAX_PER_TEAM = 2;
  const SLOTS_PER_TEAM = 3;
  const clients = new Map(); // id -> { id, ws, team, hero, name }
  const VALID_MODES = ['hotzone', 'volley', 'giftsteal', 'showdown', 'destraball', 'gemgrab', 'bounty', 'classic'];
  const VALID_MAPS = {
    hotzone: ['map1', 'map2'],
    volley: ['map1', 'map2', 'map3'],
    giftsteal: ['map1'],
    showdown: ['map1', 'map2'],
    destraball: ['map1', 'map2'],
    gemgrab: ['map1', 'map2'],
    bounty: ['map1', 'map2'],
    classic: ['map1'],
  };
  let hostId = null;
  let roomMode = 'showdown';
  let roomMaps = { hotzone: 'map1', volley: 'map1', giftsteal: 'map1', showdown: 'map1', destraball: 'map1', gemgrab: 'map1', bounty: 'map1', classic: 'map1' };
  let roomBots = 'off';
  let roomTeamBots = { blue: 0, red: 0 };
  const VALID_BOT_HEROES = ['nova', 'bibi', 'barley', '6luX4', 'pulse'];
  let roomTeamBotHeroes = { blue: [], red: [] };
  let roomShowdownBots = 7; // Default: 7 bots + host + 2 free slots = 10 slots!
  let started = false;
  let nextNum = 1;

  const applyRoomSettings = (m) => {
    if (VALID_MODES.includes(m.mode)) roomMode = m.mode;
    if (m.maps && typeof m.maps === 'object') {
      for (const mk of VALID_MODES) {
        if (VALID_MAPS[mk].includes(m.maps[mk])) roomMaps[mk] = m.maps[mk];
      }
    }
    if (typeof m.map === 'string' && VALID_MAPS[roomMode]?.includes(m.map)) {
      roomMaps[roomMode] = m.map;
    }
    if (['easy', 'medium', 'hard', 'off'].includes(m.bots)) roomBots = m.bots;
  };

  const clampTeamBots = () => {
    roomTeamBots.blue = Math.max(0, Math.min(roomTeamBots.blue, Math.max(0, SLOTS_PER_TEAM - teamCount('blue'))));
    roomTeamBots.red = Math.max(0, Math.min(roomTeamBots.red, Math.max(0, SLOTS_PER_TEAM - teamCount('red'))));
    for (const tm of ['blue', 'red']) {
      while (roomTeamBotHeroes[tm].length < roomTeamBots[tm]) {
        roomTeamBotHeroes[tm].push(VALID_BOT_HEROES[roomTeamBotHeroes[tm].length % VALID_BOT_HEROES.length]);
      }
      if (roomTeamBotHeroes[tm].length > roomTeamBots[tm]) {
        roomTeamBotHeroes[tm].length = roomTeamBots[tm];
      }
    }
    roomShowdownBots = Math.max(0, Math.min(roomShowdownBots, Math.max(0, MAX_PLAYERS_SD - clients.size)));
  };

  const send = (ws, o) => ws && ws.readyState === 1 && ws.send(typeof o === 'string' ? o : JSON.stringify(o));
  const broadcastAll = (o) => {
    const raw = typeof o === 'string' ? o : JSON.stringify(o);
    for (const c of clients.values()) send(c.ws, raw);
  };
  const broadcastOthers = (skipId, o) => {
    const raw = typeof o === 'string' ? o : JSON.stringify(o);
    for (const c of clients.values()) if (c.id !== skipId) send(c.ws, raw);
  };
  const teamCount = (team) => {
    let n = 0;
    for (const c of clients.values()) if (c.team === team) n++;
    return n;
  };
  const snapshot = () =>
    [...clients.values()].map((c) => ({ id: c.id, team: c.team, hero: c.hero, name: c.name }));
  const roomPayload = (extra = {}) => ({
    t: 'room',
    hostId,
    mode: roomMode,
    map: roomMaps[roomMode] || 'map1',
    maps: { ...roomMaps },
    bots: roomBots,
    teamBots: { ...roomTeamBots },
    teamBotHeroes: { blue: [...roomTeamBotHeroes.blue], red: [...roomTeamBotHeroes.red] },
    sdBots: roomShowdownBots,
    started,
    players: snapshot(),
    ...extra,
  });

  httpServer.on('upgrade', (req, socket, head) => {
    if (!req.url || !req.url.startsWith('/mp')) return; // leave Vite HMR sockets alone
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });
  wss.on('connection', (ws, req) => {
    const maxCap = roomMode === 'showdown' ? MAX_PLAYERS_SD : MAX_PLAYERS_TEAM;
    if (clients.size >= maxCap || started) {
      send(ws, { t: 'full', reason: started ? 'started' : 'full' });
      ws.close();
      return;
    }
    const num = nextNum++;
    const id = `p${num}`;
    const blueN = teamCount('blue');
    const redN = teamCount('red');
    const team = blueN <= redN && blueN < MAX_PER_TEAM ? 'blue' : redN < MAX_PER_TEAM ? 'red' : 'blue';
    const client = { id, ws, team, hero: 'jet', name: `Игрок ${num}` };
    clients.set(id, client);
    clampTeamBots();
    if (!hostId) hostId = id;
    const port = (req.headers.host || '').split(':')[1] || '5173';
    send(ws, {
      t: 'welcome',
      id,
      hostId,
      team,
      name: client.name,
      ips: lanIps(),
      port,
      mode: roomMode,
      map: roomMaps[roomMode] || 'map1',
      maps: { ...roomMaps },
      bots: roomBots,
      teamBots: { ...roomTeamBots },
      sdBots: roomShowdownBots,
      started,
      players: snapshot(),
    });
    broadcastAll(roomPayload());
    if (clients.size === 2) {
      broadcastAll({ t: 'paired' });
    } else if (clients.size > 2) {
      send(ws, { t: 'paired' });
    }

    ws.on('message', (data) => {
      let m;
      try {
        m = JSON.parse(data.toString());
      } catch {
        return;
      }
      if (!m || typeof m !== 'object') return;
      if (m.t === 'joinTeam') {
        if (!started && (m.team === 'blue' || m.team === 'red') && m.team !== client.team && teamCount(m.team) < MAX_PER_TEAM) {
          client.team = m.team;
          clampTeamBots();
          broadcastAll(roomPayload());
        }
        return;
      }
      if (m.t === 'teamBot') {
        if (client.id === hostId && !started && (m.team === 'blue' || m.team === 'red')) {
          const delta = m.delta === -1 ? -1 : 1;
          roomTeamBots[m.team] = (roomTeamBots[m.team] || 0) + delta;
          clampTeamBots();
          broadcastAll(roomPayload());
        }
        return;
      }
      if (m.t === 'teamBotHero') {
        if (client.id === hostId && !started && (m.team === 'blue' || m.team === 'red')) {
          const idx = Number(m.index);
          if (Number.isInteger(idx) && idx >= 0 && idx < roomTeamBotHeroes[m.team].length && VALID_BOT_HEROES.includes(m.hero)) {
            roomTeamBotHeroes[m.team][idx] = m.hero;
            broadcastAll(roomPayload());
          }
        }
        return;
      }
      if (m.t === 'sdBot') {
        if (client.id === hostId && !started) {
          const delta = m.delta === -1 ? -1 : 1;
          roomShowdownBots = Math.max(0, Math.min(MAX_PLAYERS_SD - clients.size, roomShowdownBots + delta));
          broadcastAll(roomPayload());
        }
        return;
      }
      if (m.t === 'name') {
        if (typeof m.name === 'string') {
          const clean = m.name.trim().slice(0, 18);
          if (clean) {
            client.name = clean;
            broadcastAll(roomPayload());
          }
        }
        return;
      }
      if (m.t === 'hello') {
        if (typeof m.hero === 'string' && m.hero.length < 32) client.hero = m.hero;
        if (client.id === hostId && !started) {
          applyRoomSettings(m);
        }
        broadcastAll(roomPayload());
        broadcastOthers(client.id, { ...m, from: client.id });
        return;
      }
      if (m.t === 'mode') {
        if (client.id === hostId && !started) {
          applyRoomSettings(m);
          broadcastAll(roomPayload());
          broadcastOthers(client.id, { ...m, from: client.id });
        }
        return;
      }
      if (m.t === 'startMatch') {
        if (client.id === hostId && !started) {
          applyRoomSettings(m);
          clampTeamBots();
          const minHumans = roomMode === 'showdown' ? 1 : 2;
          const canSdStart = roomMode !== 'showdown' || (clients.size + roomShowdownBots >= 2);
          if (clients.size >= minHumans && canSdStart) {
            started = true;
            const sdBotHeroes = [];
            for (let i = 0; i < roomShowdownBots; i++) {
              sdBotHeroes.push(VALID_BOT_HEROES[Math.floor(Math.random() * VALID_BOT_HEROES.length)]);
            }
            // Fresh Fisher-Yates shuffled spawn order (0..9) every single match!
            const sdSpawnOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
            for (let i = sdSpawnOrder.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              const tmp = sdSpawnOrder[i]; sdSpawnOrder[i] = sdSpawnOrder[j]; sdSpawnOrder[j] = tmp;
            }
            broadcastAll({
              t: 'startMatch',
              hostId,
              mode: roomMode,
              map: roomMaps[roomMode] || 'map1',
              maps: { ...roomMaps },
              bots: roomBots,
              teamBots: { ...roomTeamBots },
              teamBotHeroes: { blue: [...roomTeamBotHeroes.blue], red: [...roomTeamBotHeroes.red] },
              sdBots: roomShowdownBots,
              sdBotHeroes,
              sdSpawnOrder,
              players: snapshot(),
            });
          }
        }
        return;
      }
      if (m.t === 'returnLobby') {
        if (client.id === hostId) {
          started = false;
          broadcastOthers(client.id, { t: 'returnLobby', from: client.id });
          broadcastAll(roomPayload());
        } else {
          send(ws, roomPayload());
        }
        return;
      }
      if ((m.t === 'sdEnd' || m.t === 'end') && client.id === hostId) {
        started = false;
      }
      const out = { ...m, from: client.id };
      if (typeof m.to === 'string') {
        const target = clients.get(m.to);
        if (target) send(target.ws, out);
      } else {
        broadcastOthers(client.id, out);
      }
    });

    ws.on('close', () => {
      if (clients.get(id) !== client) return;
      clients.delete(id);
      if (clients.size === 0) {
        hostId = null;
        started = false;
        roomTeamBots = { blue: 0, red: 0 };
        roomTeamBotHeroes = { blue: [], red: [] };
        roomShowdownBots = 6;
        nextNum = 1;
        return;
      }
      const wasHost = hostId === id;
      if (wasHost) hostId = clients.keys().next().value;
      broadcastAll({
        t: 'playerLeft',
        id,
        name: client.name,
        team: client.team,
        wasHost,
        hostId,
        mode: roomMode,
        map: roomMaps[roomMode] || 'map1',
        maps: { ...roomMaps },
        bots: roomBots,
        teamBots: { ...roomTeamBots },
        started,
        players: snapshot(),
      });
      if (clients.size < 2) {
        if (started) started = false;
        broadcastAll({ t: 'left', id });
      }
    });
  });
  const addr = httpServer.address?.();
  console.log(`[destroyer] friend match room ready on /mp${addr && addr.port ? ' (port ' + addr.port + ')' : ''}`);
}

// Vite plugin: the room + persistent AI behavior-model file API run inside `npm run dev` and `npm run preview`.
export function destroyerMp() {
  const attachMiddleware = (server) => {
    server.middlewares.use((req, res, next) => {
      if ((req.url || '').split('?')[0] !== '/api/behavior-model') return next();
      handleBehaviorModelRequest(req, res).catch(() => next());
    });
  };
  return {
    name: 'destroyer-mp',
    configureServer(server) {
      attachMp(server.httpServer);
      attachMiddleware(server);
    },
    configurePreviewServer(server) {
      attachMp(server.httpServer);
      attachMiddleware(server);
    },
  };
}
