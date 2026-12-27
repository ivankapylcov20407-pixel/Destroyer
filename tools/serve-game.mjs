// Serve the already-built standalone browser game and the friend-match WebSocket
// on the SAME port. No native Rollup/Vite binary required to launch a LAN game.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { attachMp, handleBehaviorModelRequest } from '../server/mp-server.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.txt':'text/plain; charset=utf-8'};
export function createStandaloneServer(){
  const server=createServer(async(req,res)=>{
    try{
      if(await handleBehaviorModelRequest(req,res))return;
      if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end('Method Not Allowed');return;}
      const url=new URL(req.url,'http://localhost');
      const pathname=decodeURIComponent(url.pathname);
      if(pathname.includes('\\')||pathname.includes('\0')){res.writeHead(400).end();return;}
      const full=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
      if(full!==root&&!full.startsWith(root+path.sep)){res.writeHead(403).end('Forbidden');return;}
      const data=await readFile(full);
      res.writeHead(200,{'content-type':mime[path.extname(full)]||'application/octet-stream','cache-control':'no-store','content-length':data.length});
      res.end(req.method==='HEAD'?undefined:data);
    }catch(e){res.writeHead(e.code==='ENOENT'?404:500).end(e.code==='ENOENT'?'Not Found':'Server Error');}
  });
  attachMp(server);
  return server;
}
function openBrowser(url){
  if(process.platform==='win32')spawn('cmd',['/c','start','',url],{detached:true,stdio:'ignore'}).unref();
  else if(process.platform==='darwin')spawn('open',[url],{detached:true,stdio:'ignore'}).unref();
  else spawn('xdg-open',[url],{detached:true,stdio:'ignore'}).unref();
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const startPort=Number(process.env.PORT)||4173;
  const shouldOpen=process.argv.includes('--open');
  const server=createStandaloneServer();
  let port=startPort;
  const onError=(err)=>{
    if(err&&err.code==='EADDRINUSE'&&port<startPort+20){
      console.log(`Порт ${port} занят, пробуем ${port+1}...`);
      port+=1;
      server.listen(port,'0.0.0.0');
      return;
    }
    console.error('Ошибка запуска сервера:',err);
    process.exit(1);
  };
  server.on('error',onError);
  server.listen(port,'0.0.0.0',()=>{
    server.off('error',onError);
    const localUrl=`http://localhost:${port}`;
    console.log(`DESTROYER v35 · игра: ${localUrl}`);
    for(const group of Object.values(os.networkInterfaces()))for(const ip of group||[])if(ip.family==='IPv4'&&!ip.internal)console.log(`Игра с другом (LAN): http://${ip.address}:${port}`);
    console.log('Откройте ссылку в браузере. Для остановки: Ctrl+C.');
    if(shouldOpen)openBrowser(localUrl);
  });
}
