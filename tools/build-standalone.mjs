// Produce a browser-ready, self-hosted ES-module build without relying on native Rollup binaries.
// This is a second distribution path; it does not modify the Vite/Electron/network configs.
import {cp, mkdir, readdir, readFile, rm, writeFile, copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist');
const src=path.join(root,'src');
const optim=path.join(root,'node_modules','.vite','deps');
const aliases={
  three:'three.js',
  'three/addons/loaders/GLTFLoader.js':'three_addons_loaders_GLTFLoader__js.js',
  'three/addons/postprocessing/EffectComposer.js':'three_addons_postprocessing_EffectComposer__js.js',
  'three/addons/postprocessing/RenderPass.js':'three_addons_postprocessing_RenderPass__js.js',
  'three/addons/postprocessing/UnrealBloomPass.js':'three_addons_postprocessing_UnrealBloomPass__js.js',
  'three/addons/postprocessing/OutputPass.js':'three_addons_postprocessing_OutputPass__js.js',
  'three/addons/utils/BufferGeometryUtils.js':'three_addons_utils_BufferGeometryUtils__js.js'
};
await rm(dist,{force:true,recursive:true});
await mkdir(path.join(dist,'src'),{recursive:true});
await mkdir(path.join(dist,'vendor'),{recursive:true});
for(const f of await readdir(src)){
  if(!f.endsWith('.js')&&!f.endsWith('.css'))continue;
  let code=await readFile(path.join(src,f),'utf8');
  if(f.endsWith('.js')){
    code=code.replaceAll('import.meta.env.BASE_URL',"'./'").replaceAll('import.meta.env.DEV','false');
    if(f==='main.js')code=code.replace(/^import\s+['"]\.\/style\.css['"];?\s*$/m,'');
  }
  await writeFile(path.join(dist,'src',f),code);
}
for(const f of await readdir(optim)) if(f.endsWith('.js')) await copyFile(path.join(optim,f),path.join(dist,'vendor',f));
await cp(path.join(root,'public'),dist,{recursive:true,force:true});
const imports=Object.fromEntries(Object.entries(aliases).map(([key,value])=>[key,`./vendor/${value}`]));
const html=`<!doctype html>\n<html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><meta name="theme-color" content="#10222e"><title>DESTROYER // AGENTS</title><link rel="stylesheet" href="./src/style.css"><script type="importmap">${JSON.stringify({imports})}</script></head><body><div id="app"></div><script type="module" src="./src/main.js"></script></body></html>\n`;
await writeFile(path.join(dist,'index.html'),html);
console.log('Standalone browser files created in dist/');
