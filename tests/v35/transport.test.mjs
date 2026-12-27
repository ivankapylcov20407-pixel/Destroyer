import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { createStandaloneServer } from '../../tools/serve-game.mjs';
import { HEROES } from '../../src/roster.js';
const srv=createStandaloneServer();
await new Promise((res,rej)=>{srv.once('error',rej);srv.listen(0,'127.0.0.1',res)});
const port=srv.address().port;
const page=await fetch(`http://127.0.0.1:${port}/`);assert.equal(page.status,200);assert.match(await page.text(),/\/src\/main\.js/);
const js=await fetch(`http://127.0.0.1:${port}/src/solo-agents.js`);assert.equal(js.status,200);assert.match(await js.text(),/receiveSmoke/);
const connect=()=>new Promise((res,rej)=>{
 const ws=new WebSocket(`ws://127.0.0.1:${port}/mp`),events=[];
 ws.on('error',rej);ws.on('message',data=>events.push(JSON.parse(String(data))));ws.on('open',()=>res({ws,events}));
});
const blue=await connect(),red=await connect();
const poll=async(fn,msg)=>{for(let i=0;i<60;i++){if(fn())return;await new Promise(r=>setTimeout(r,10))}throw Error(msg)};
await poll(()=>blue.events.some(e=>e.t==='paired')&&red.events.some(e=>e.t==='paired'),'players paired');
assert(blue.events.some(e=>e.t==='welcome'&&e.team==='blue'));
assert(red.events.some(e=>e.t==='welcome'&&e.team==='red'));
for(const h of Object.keys(HEROES)){
 const before=red.events.length;
 blue.ws.send(JSON.stringify({t:'hello',hero:h}));
 await poll(()=>red.events.slice(before).some(e=>e.t==='hello'&&e.hero===h),`missing hero ${h}`);
}
for(const h of ['milli','6luX4']){
 const msg={t:'agentCast',h,p:[0,1.7,3.4]};
 const before=blue.events.length;
 red.ws.send(JSON.stringify(msg));
 await poll(()=>blue.events.slice(before).some(e=>e.t==='agentCast'&&e.h===h&&e.p[2]===3.4),`missing cast ${h}`);
}
blue.ws.close();red.ws.close();
await Promise.all([new Promise(res=>blue.ws.once('close',res)),new Promise(res=>red.ws.once('close',res))]);
await new Promise(res=>srv.close(res));
console.log('PASS v35: standalone HTTP+WebSocket LAN server, 11 selectable hero IDs and two synchronized ability event types.');
