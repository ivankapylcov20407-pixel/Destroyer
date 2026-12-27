import assert from 'node:assert/strict';
import http from 'node:http';
import { WebSocket } from 'ws';
import { attachMp } from '../../server/mp-server.js';
import { HEROES } from '../../src/roster.js';

const server = http.createServer((_req,res)=>{res.writeHead(404);res.end();});
attachMp(server);
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const port = server.address().port;
const start = () => new Promise((resolve,reject)=>{
  const ws = new WebSocket(`ws://127.0.0.1:${port}/mp`);
  const events=[];
  ws.on('error',reject);
  ws.on('message',msg=>events.push(JSON.parse(String(msg))));
  ws.on('open',()=>resolve({ws,events}));
});
const a = await start(), b = await start();
await new Promise(r=>setTimeout(r,90));
assert(a.events.some(e=>e.t==='welcome'&&e.team==='blue'));
assert(b.events.some(e=>e.t==='welcome'&&e.team==='red'));
assert(a.events.some(e=>e.t==='paired')&&b.events.some(e=>e.t==='paired'));
for(const hero of Object.keys(HEROES).filter(h=>!HEROES[h].soloOnly)){
 a.ws.send(JSON.stringify({t:'hello',hero}));
 await new Promise(r=>setTimeout(r,4));
 assert(b.events.some(e=>e.t==='hello'&&e.hero===hero),`peer received chosen ${hero}`);
}
a.ws.close();b.ws.close();
await Promise.all([new Promise(resolve=>a.ws.once('close',resolve)),new Promise(resolve=>b.ws.once('close',resolve))]);
await new Promise(resolve=>server.close(resolve));
console.log('PASS: original multiplayer WebSocket relay accepts all 9 selectable legacy heroes.');
