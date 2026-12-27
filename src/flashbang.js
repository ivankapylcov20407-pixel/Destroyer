import * as THREE from 'three';
import{wallSegment}from'./penetration.js';
export const FLASH_FUSE=1;
export const FLASH_DURATION=2;
export const FLASH_RECOVERY=.65;
export function flashThrowVelocity(direction){return direction.clone().multiplyScalar(11).add(new THREE.Vector3(0,2.5,0));}
export function createFlashbang(o){
 const grenades=[],faces=new Map(),faceMaterial=new THREE.MeshBasicMaterial({color:0xfff5bd}),ray=new THREE.Raycaster();
 let blindTime=0,recoveryTime=0,serial=0,throwTime=0,activeTheme='reyn',flashElapsed=0,originNx=.5,originNy=.5;
 const overlay=document.createElement('div');
 overlay.id='flashBlind';
 overlay.style.cssText='position:fixed;inset:0;z-index:70;display:none;pointer-events:none;overflow:hidden';
 overlay.setAttribute('aria-label','Ослепление');
 overlay.dataset.theme='reyn';
 const fxCanvas=document.createElement('canvas');
 fxCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
 overlay.appendChild(fxCanvas);
 document.body.appendChild(overlay);

 // Precomputed ray & ember descriptors for crisp, silky 60fps real-time procedural flash animation.
 const primaryRays=Array.from({length:20},(_,i)=>({
  base:(i/20)*Math.PI*2+Math.sin(i*2.9)*.08,
  spread:.036+((i*13)%7)*.0055,
  lenMul:.84+((i*19)%10)*.032,
  speed:.10+((i*7)%5)*.022,
  phase:i*1.73,
  major:i%2===0,
 }));
 const shimmerRays=Array.from({length:16},(_,i)=>({
  base:(i/16)*Math.PI*2+.14+Math.cos(i*3.3)*.07,
  spread:.017+((i*11)%5)*.0032,
  lenMul:.68+((i*23)%9)*.042,
  speed:-.16-((i*5)%4)*.025,
  phase:i*2.41,
 }));
 const sparks=Array.from({length:28},(_,i)=>({
  ang:(i/28)*Math.PI*2+Math.sin(i*5.1)*.18,
  speed:.32+((i*17)%11)*.055,
  size:2.2+((i*13)%5)*1.15,
  phase:i*1.3,
 }));

 function syncCanvasSize(){
  const vw=typeof window!=='undefined'&&window.innerWidth?window.innerWidth:1280;
  const vh=typeof window!=='undefined'&&window.innerHeight?window.innerHeight:720;
  const dpr=Math.min(1.5,typeof window!=='undefined'&&window.devicePixelRatio?window.devicePixelRatio:1);
  const w=Math.max(480,Math.min(1440,Math.round(vw*dpr)));
  const h=Math.max(270,Math.min(810,Math.round(vh*dpr)));
  if(fxCanvas.width!==w||fxCanvas.height!==h){fxCanvas.width=w;fxCanvas.height=h;}
 }

 function drawFeatheredBeam(g,ox,oy,ang,halfSpread,len,theme,alpha,major){
  const isSkye=theme==='skye',isLux=theme==='lux';
  const tx=ox+Math.cos(ang)*len,ty=oy+Math.sin(ang)*len;
  // Outer soft halo wedge
  const outerS=halfSpread*2.05;
  const ox1=ox+Math.cos(ang-outerS)*len,oy1=oy+Math.sin(ang-outerS)*len;
  const ox2=ox+Math.cos(ang+outerS)*len,oy2=oy+Math.sin(ang+outerS)*len;
  const og=g.createLinearGradient(ox,oy,tx,ty);
  if(isSkye){
   og.addColorStop(0,`rgba(220,255,175,${(.48*alpha).toFixed(3)})`);
   og.addColorStop(.32,`rgba(96,242,190,${(.28*alpha).toFixed(3)})`);
   og.addColorStop(.72,`rgba(48,196,172,${(.12*alpha).toFixed(3)})`);
   og.addColorStop(1,'rgba(24,96,92,0)');
  }else if(isLux){
   og.addColorStop(0,`rgba(255,212,248,${(.52*alpha).toFixed(3)})`);
   og.addColorStop(.32,`rgba(255,88,214,${(.32*alpha).toFixed(3)})`);
   og.addColorStop(.72,`rgba(196,38,162,${(.14*alpha).toFixed(3)})`);
   og.addColorStop(1,'rgba(92,16,78,0)');
  }else{
   og.addColorStop(0,`rgba(255,255,255,${(.46*alpha).toFixed(3)})`);
   og.addColorStop(.34,`rgba(210,228,252,${(.26*alpha).toFixed(3)})`);
   og.addColorStop(.74,`rgba(154,182,218,${(.11*alpha).toFixed(3)})`);
   og.addColorStop(1,'rgba(90,115,152,0)');
  }
  g.fillStyle=og;
  g.beginPath();g.moveTo(ox,oy);g.lineTo(ox1,oy1);g.lineTo(ox2,oy2);g.closePath();g.fill();

  // Crisp luminous inner shaft
  const ix1=ox+Math.cos(ang-halfSpread*.68)*len,iy1=oy+Math.sin(ang-halfSpread*.68)*len;
  const ix2=ox+Math.cos(ang+halfSpread*.68)*len,iy2=oy+Math.sin(ang+halfSpread*.68)*len;
  const ig=g.createLinearGradient(ox,oy,tx,ty);
  if(isSkye){
   ig.addColorStop(0,`rgba(255,255,224,${((major?.94:.72)*alpha).toFixed(3)})`);
   ig.addColorStop(.26,`rgba(218,255,150,${((major?.76:.52)*alpha).toFixed(3)})`);
   ig.addColorStop(.62,`rgba(116,244,202,${((major?.38:.22)*alpha).toFixed(3)})`);
   ig.addColorStop(1,'rgba(52,165,154,0)');
  }else if(isLux){
   ig.addColorStop(0,`rgba(255,244,254,${((major?.96:.76)*alpha).toFixed(3)})`);
   ig.addColorStop(.26,`rgba(255,152,236,${((major?.80:.56)*alpha).toFixed(3)})`);
   ig.addColorStop(.62,`rgba(232,68,196,${((major?.42:.24)*alpha).toFixed(3)})`);
   ig.addColorStop(1,'rgba(128,22,106,0)');
  }else{
   ig.addColorStop(0,`rgba(255,255,255,${((major?.95:.74)*alpha).toFixed(3)})`);
   ig.addColorStop(.28,`rgba(238,246,255,${((major?.74:.50)*alpha).toFixed(3)})`);
   ig.addColorStop(.64,`rgba(188,210,238,${((major?.34:.19)*alpha).toFixed(3)})`);
   ig.addColorStop(1,'rgba(126,148,180,0)');
  }
  g.fillStyle=ig;
  g.beginPath();g.moveTo(ox,oy);g.lineTo(ix1,iy1);g.lineTo(ix2,iy2);g.closePath();g.fill();
 }

 function renderFlashFrame(intensity){
  const isSkye=activeTheme==='skye',isLux=activeTheme==='lux';
  const oxPct=(originNx*100).toFixed(1)+'%';
  const oyPct=(originNy*100).toFixed(1)+'%';
  overlay.dataset.theme=activeTheme;
  overlay.style.background=isSkye
   ?`radial-gradient(circle at ${oxPct} ${oyPct}, rgba(226,255,165,0.92) 0%, rgba(74,196,164,0.82) 22%, rgba(22,68,66,0.94) 60%, rgba(12,34,38,0.98) 100%)`
   :isLux
    ?`radial-gradient(circle at ${oxPct} ${oyPct}, rgba(255,222,250,0.94) 0%, rgba(244,82,204,0.86) 24%, rgba(88,16,74,0.95) 60%, rgba(36,8,34,0.98) 100%)`
    :`radial-gradient(circle at ${oxPct} ${oyPct}, rgba(255,255,255,0.94) 0%, rgba(212,226,246,0.82) 22%, rgba(44,56,74,0.94) 60%, rgba(22,28,40,0.98) 100%)`;
  syncCanvasSize();
  const g=fxCanvas.getContext?.('2d');
  if(!g)return;
  const w=fxCanvas.width,h=fxCanvas.height;
  // Subtle organic breathing sway around the true detonation coordinate
  const swayX=Math.sin(flashElapsed*2.7)*w*.006;
  const swayY=Math.cos(flashElapsed*2.2)*h*.006;
  const ox=originNx*w+swayX,oy=originNy*h+swayY;
  const maxR=Math.hypot(Math.max(ox,w-ox),Math.max(oy,h-oy))*1.08;
  // Explosive expansion in first 0.16 s (smooth easeOutExpo so it visibly bursts outward!)
  const burstRaw=Math.min(1,flashElapsed/.16);
  const burst=.12+.88*(1-Math.pow(2,-10*burstRaw));
  const fadeScale=.78+.22*intensity;

  g.globalCompositeOperation='source-over';
  g.clearRect(0,0,w,h);

  // 1. Eye-friendly dark muted backdrop anchored to detonation point (NO full-screen white rectangle!)
  const bg=g.createRadialGradient(ox,oy,0,ox,oy,maxR);
  if(isSkye){
   bg.addColorStop(0,`rgba(46,118,98,${(.92*intensity).toFixed(3)})`);
   bg.addColorStop(.28,`rgba(26,76,72,${(.95*intensity).toFixed(3)})`);
   bg.addColorStop(.68,`rgba(16,46,48,${(.97*intensity).toFixed(3)})`);
   bg.addColorStop(1,`rgba(10,26,30,${(.98*intensity).toFixed(3)})`);
  }else if(isLux){
   bg.addColorStop(0,`rgba(156,42,126,${(.92*intensity).toFixed(3)})`);
   bg.addColorStop(.28,`rgba(96,22,82,${(.95*intensity).toFixed(3)})`);
   bg.addColorStop(.68,`rgba(54,12,48,${(.97*intensity).toFixed(3)})`);
   bg.addColorStop(1,`rgba(28,6,28,${(.98*intensity).toFixed(3)})`);
  }else{
   bg.addColorStop(0,`rgba(98,116,142,${(.92*intensity).toFixed(3)})`);
   bg.addColorStop(.28,`rgba(48,60,78,${(.95*intensity).toFixed(3)})`);
   bg.addColorStop(.68,`rgba(28,36,48,${(.97*intensity).toFixed(3)})`);
   bg.addColorStop(1,`rgba(16,21,30,${(.98*intensity).toFixed(3)})`);
  }
  g.fillStyle=bg;
  g.fillRect(0,0,w,h);

  // 2. Additive animated multi-layer feathered starburst beams
  g.globalCompositeOperation='lighter';
  const rayReach=maxR*burst*fadeScale;
  for(const r of primaryRays){
   const ang=r.base+flashElapsed*r.speed+Math.sin(flashElapsed*3.8+r.phase)*.022;
   const pulse=.84+.16*Math.sin(flashElapsed*6.2+r.phase);
   const len=rayReach*r.lenMul*pulse;
   drawFeatheredBeam(g,ox,oy,ang,r.spread*pulse,len,activeTheme,intensity*.92,r.major);
  }
  for(const r of shimmerRays){
   const ang=r.base+flashElapsed*r.speed;
   const flick=.52+.48*Math.sin(flashElapsed*10.5+r.phase);
   const len=rayReach*r.lenMul*(.82+.18*flick);
   drawFeatheredBeam(g,ox,oy,ang,r.spread,len,activeTheme,intensity*flick*.72,false);
  }

  // 3. Expanding explosive shockwave ring during initial 0.42 s
  if(flashElapsed<.45){
   const waveT=flashElapsed/.45;
   const waveR=maxR*(.06+waveT*.86);
   const waveA=(1-waveT)*(1-waveT)*intensity*.72;
   g.strokeStyle=isSkye?`rgba(182,255,196,${waveA.toFixed(3)})`:isLux?`rgba(255,136,232,${waveA.toFixed(3)})`:`rgba(240,248,255,${waveA.toFixed(3)})`;
   g.lineWidth=Math.max(2,(1-waveT)*22);
   g.beginPath();g.arc(ox,oy,waveR,0,Math.PI*2);g.stroke();
  }

  // 4. Anamorphic cross-flare streaks centered right on detonation origin
  const flareLen=w*(.36+.08*Math.sin(flashElapsed*8))*burst*fadeScale;
  const flareH=Math.max(6,h*.026*intensity);
  const fg=g.createLinearGradient(ox-flareLen,oy,ox+flareLen,oy);
  if(isSkye){
   fg.addColorStop(0,'rgba(72,226,184,0)');fg.addColorStop(.5,`rgba(245,255,204,${(.78*intensity).toFixed(3)})`);fg.addColorStop(1,'rgba(72,226,184,0)');
  }else if(isLux){
   fg.addColorStop(0,'rgba(244,64,204,0)');fg.addColorStop(.5,`rgba(255,226,250,${(.84*intensity).toFixed(3)})`);fg.addColorStop(1,'rgba(244,64,204,0)');
  }else{
   fg.addColorStop(0,'rgba(176,204,244,0)');fg.addColorStop(.5,`rgba(255,255,255,${(.82*intensity).toFixed(3)})`);fg.addColorStop(1,'rgba(176,204,244,0)');
  }
  g.fillStyle=fg;
  g.fillRect(ox-flareLen,oy-flareH*.5,flareLen*2,flareH);

  // 5. Outward-drifting luminous spark particles from the burst point
  for(const sp of sparks){
   const dist=((.05+flashElapsed*sp.speed)%1.15)*maxR*burst;
   const px=ox+Math.cos(sp.ang+flashElapsed*.18)*dist;
   const py=oy+Math.sin(sp.ang+flashElapsed*.18)*dist;
   const sa=Math.max(0,1-dist/(maxR*.95))*intensity*.85*(.65+.35*Math.sin(flashElapsed*12+sp.phase));
   if(sa<.02)continue;
   g.fillStyle=isSkye?`rgba(225,255,176,${sa.toFixed(3)})`:isLux?`rgba(255,170,242,${sa.toFixed(3)})`:`rgba(242,248,255,${sa.toFixed(3)})`;
   g.beginPath();g.arc(px,py,sp.size*(.7+.3*intensity),0,Math.PI*2);g.fill();
  }

  // 6. Soft pulsing luminous core at detonation point
  const coreR=Math.min(w,h)*(.22+.035*Math.sin(flashElapsed*9.5))*burst*fadeScale;
  const core=g.createRadialGradient(ox,oy,0,ox,oy,coreR);
  if(isSkye){
   core.addColorStop(0,`rgba(255,255,232,${(.98*intensity).toFixed(3)})`);
   core.addColorStop(.28,`rgba(232,255,164,${(.84*intensity).toFixed(3)})`);
   core.addColorStop(.62,`rgba(116,242,196,${(.32*intensity).toFixed(3)})`);
   core.addColorStop(1,'rgba(32,90,82,0)');
  }else if(isLux){
   core.addColorStop(0,`rgba(255,246,255,${(.98*intensity).toFixed(3)})`);
   core.addColorStop(.28,`rgba(255,156,238,${(.86*intensity).toFixed(3)})`);
   core.addColorStop(.62,`rgba(224,58,192,${(.36*intensity).toFixed(3)})`);
   core.addColorStop(1,'rgba(78,14,68,0)');
  }else{
   core.addColorStop(0,`rgba(255,255,255,${(.98*intensity).toFixed(3)})`);
   core.addColorStop(.30,`rgba(240,247,255,${(.84*intensity).toFixed(3)})`);
   core.addColorStop(.64,`rgba(186,210,240,${(.28*intensity).toFixed(3)})`);
   core.addColorStop(1,'rgba(44,56,74,0)');
  }
  g.fillStyle=core;
  g.beginPath();g.arc(ox,oy,coreR,0,Math.PI*2);g.fill();
  g.globalCompositeOperation='source-over';
 }

 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=32;const ctx=haloCanvas.getContext('2d'),gradient=ctx.createRadialGradient(16,16,2,16,16,16);gradient.addColorStop(0,'rgba(255,255,220,.6)');gradient.addColorStop(.4,'rgba(255,245,170,.25)');gradient.addColorStop(1,'rgba(255,240,140,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,32,32);const haloTexture=new THREE.CanvasTexture(haloCanvas);
 function clearFace(target){const f=faces.get(target);if(!f)return;for(const[m,material]of f.materials)if(m.material===faceMaterial)m.material=material;f.halo.parent?.remove(f.halo);f.halo.material.dispose();faces.delete(target);}
 function showFace(target,root,headOnly=false){if(!root)return;const old=faces.get(target);if(old?.root===root&&old.materials.length)return;if(old)clearFace(target);const materials=[];root.traverse(m=>{if(!m.isMesh||m.material?.side===THREE.BackSide||m.userData.blindDecoration)return;if(!headOnly&&!m.userData.isHead&&m!==target.head&&!/face|visor|head|helmet|eye/i.test(m.name))return;materials.push([m,m.material]);m.material=faceMaterial;});const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTexture,transparent:true,depthWrite:false,opacity:.7}));halo.name='BlindFaceGlow';halo.userData.blindDecoration=true;halo.raycast=()=>{};halo.scale.set(.85,.85,1);halo.position.set(0,headOnly?.25:1.58,.23);root.add(halo);faces.set(target,{root,materials,halo});}
 function hearing(){const t=blindTime>0?0:1-recoveryTime/FLASH_RECOVERY;return Math.max(0,Math.min(1,t*t*(3-2*t)));}
 function present(){
  const gain=hearing(),intensity=1-gain;
  overlay.style.display=intensity>0.001?'block':'none';
  overlay.style.opacity=String(intensity);
  if(intensity>0.001)renderFlashFrame(intensity);
  o.setHearing?.(gain);
 }
 function clearPlayer(){blindTime=0;recoveryTime=0;flashElapsed=0;present();}
 function visibleFrom(point,eye){if(o.obscure?.(point,eye))return false;const delta=eye.clone().sub(point),len=delta.length();if(len<.05)return true;delta.divideScalar(len);return !o.solids.some(m=>wallSegment(point,delta,m,len-.03));}
 function inView(point){o.camera.updateMatrixWorld(true);const ndc=point.clone().project(o.camera);return ndc.z>=-1&&ndc.z<=1&&Math.abs(ndc.x)<=1&&Math.abs(ndc.y)<=1;}
 function botInView(point,b){const d=point.clone().sub(b.g.position.clone().add(new THREE.Vector3(0,1.5,0))),yaw=Math.atan2(d.x,d.z),error=Math.abs(Math.atan2(Math.sin(yaw-b.g.rotation.y),Math.cos(yaw-b.g.rotation.y)));return error<=Math.PI*50/180&&Math.abs(Math.atan2(d.y,Math.hypot(d.x,d.z)))<=Math.PI/3;}
 function explode(d){
  const theme=d?.theme==='skye'?'skye':d?.theme==='lux'?'lux':'reyn',point=d.p.clone();
  const smokeCombo=theme==='reyn'&&d?.team?o.findReynSmoke?.(point,d.team):null;
  const inComboSmoke=(pos)=>!!smokeCombo&&((pos.x-smokeCombo.center.x)**2+(pos.z-smokeCombo.center.z)**2<=smokeCombo.radius*smokeCombo.radius)&&pos.y>=smokeCombo.center.y-1.2&&pos.y<=smokeCombo.center.y+smokeCombo.radius+1.8;
  let affected=false;
  if(o.playerAlive()){
   if(d?.forceLocal){
    affected=true;
   }else if(smokeCombo){
    // Throwing flash into your own Reyn Blue Smoke blinds ALL enemies in the smoke, NEVER Reyn/teammates even if inside!
    affected=d.team!==o.team()&&(inComboSmoke(o.camera.position)||(visibleFrom(point,o.camera.position)&&inView(point)));
   }else{
    affected=visibleFrom(point,o.camera.position)&&inView(point);
   }
  }
  o.fx?.flash(point,smokeCombo?0x9ad4ff:theme==='skye'?0xa6ffbc:theme==='lux'?0xff52dc:0xeef5ff,smokeCombo?Math.max(3.6,smokeCombo.radius*.55):2.6,.18);
  // The causative bang keeps its 3D position and bypasses only the stunned hearing bus.
  o.sound('flashbang',point,1.3,{bypassHearing:affected});
  if(affected){
   o.camera.updateMatrixWorld(true);
   const ndc=point.clone().project(o.camera);
   originNx=smokeCombo?.5:THREE.MathUtils.clamp(ndc.x*.5+.5,.06,.94);
   originNy=smokeCombo?.5:THREE.MathUtils.clamp(-ndc.y*.5+.5,.06,.94);
   activeTheme=theme;
   flashElapsed=0;
   blindTime=FLASH_DURATION;
   recoveryTime=FLASH_RECOVERY;
   present();
  }
  if(!o.isGuest())for(const b of o.bots){
   if(!b.alive)continue;
   const eye=b.g.position.clone().add(new THREE.Vector3(0,1.5,0));
   let botBlinded=false;
   if(smokeCombo){
    if(b.team!==d.team&&(inComboSmoke(eye)||inComboSmoke(b.g.position)))botBlinded=true;
    else if(b.team!==d.team&&botInView(point,b)&&visibleFrom(point,eye))botBlinded=true;
   }else{
    botBlinded=botInView(point,b)&&visibleFrom(point,eye);
   }
   if(!botBlinded)continue;
   b.blindTime=FLASH_DURATION;b.deafTime=FLASH_DURATION;b.flashRecovery=FLASH_RECOVERY;b.hearingGain=0;b.aimTime=0;b.aggro=0;b.foe=null;b.foeT=0;b.lastSeen=null;b.seenV=null;b.path=[];b.fight=b.chase=false;b.chaseGoal=null;showFace(b,b.g);
  }
 }
 function model(){const root=new THREE.Group(),body=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.19,10),new THREE.MeshToonMaterial({color:0xeeeacb}));root.name='RaynFlashGrenade';root.add(body);for(const y of[-.055,.055]){const band=new THREE.Mesh(new THREE.CylinderGeometry(.071,.071,.025,10),new THREE.MeshBasicMaterial({color:0xffd65c}));band.position.y=y;root.add(band);}const pin=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,4,12),new THREE.MeshToonMaterial({color:0x303c45}));pin.position.y=.13;root.add(pin);return root;}
 function remove(d){o.scene.remove(d.model);d.model.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});const i=grenades.indexOf(d);if(i>=0)grenades.splice(i,1);}
 function spawn(data){if(grenades.some(d=>d.id===data.id))return;const d={id:data.id,team:data.team,p:new THREE.Vector3(...data.p),v:new THREE.Vector3(...data.v),landed:!!data.landed,landTime:0,age:0,model:model()};d.model.position.copy(d.p);o.scene.add(d.model);grenades.push(d);return d;}
 function throwGrenade(){const direction=o.camera.getWorldDirection(new THREE.Vector3()),data={id:o.team()+'-flash-'+Date.now()+'-'+serial++,team:o.team(),p:o.camera.position.clone().addScaledVector(direction,.15).toArray(),v:flashThrowVelocity(direction).toArray()};spawn(data);throwTime=.42;o.send({t:'flashSpawn',...data});return data;}
 function update(dt){const held=Math.min(blindTime,dt);blindTime=Math.max(0,blindTime-dt);recoveryTime=Math.max(0,recoveryTime-(dt-held));if(blindTime>0||recoveryTime>0)flashElapsed+=dt;present();throwTime=Math.max(0,throwTime-dt);
  for(const b of o.bots){const spent=Math.min(b.blindTime||0,dt);b.blindTime=Math.max(0,(b.blindTime||0)-dt);b.deafTime=b.blindTime;b.flashRecovery=Math.max(0,(b.flashRecovery||0)-(dt-spent));const t=b.blindTime>0?0:1-b.flashRecovery/FLASH_RECOVERY;b.hearingGain=t*t*(3-2*t);if(b.alive&&(b.blindTime>0||b.flashRecovery>0))showFace(b,b.g);else clearFace(b);}
  const remote=o.remote();if(remote?.alive&&Number(remote.target?.fl)>0)showFace(remote,remote.head,true);else if(remote)clearFace(remote);
  for(let i=grenades.length-1;i>=0;i--){const d=grenades[i];const flightDt=Math.min(dt,Math.max(0,FLASH_FUSE-d.age));d.age+=dt;if(!d.landed){let rem=flightDt;for(let step=0;step<3&&rem>1e-5;step++){d.v.y-=18*rem;const delta=d.v.clone().multiplyScalar(rem),len=delta.length();if(len<1e-6){rem=0;break;}const dir=delta.clone().divideScalar(len);ray.set(d.p,dir);ray.far=len+.04;const hit=ray.intersectObjects(o.solids,false)[0];if(!hit){d.p.add(delta);rem=0;break;}const n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize():dir.clone().negate();const frac=Math.max(0,Math.min(1,(hit.distance-.03)/len));d.p.copy(hit.point).addScaledVector(n,.04);const vn=d.v.dot(n);if(vn<0)d.v.addScaledVector(n,-2*vn);if(Math.abs(n.y)<.7){d.v.multiplyScalar(.72);}else{d.v.x*=.85;d.v.z*=.85;d.v.y*=.62;if(n.y>=.7&&d.v.lengthSq()<.9){d.landed=true;d.v.set(0,0,0);break;}}rem*=1-frac;}d.model.position.copy(d.p);d.model.rotation.x+=dt*7;d.model.rotation.z+=dt*4;}if(d.landed)d.landTime+=dt;if(d.age>=FLASH_FUSE-1e-8){explode(d);remove(d);}}
 }
 return{throwGrenade,spawn,update,clearPlayer,inView,visibleFrom,explode,receive(data){return spawn(data);},get blindTime(){return blindTime;},get effectTime(){return blindTime+recoveryTime;},get throwTime(){return throwTime;},inspect:()=>({blindTime,recoveryTime,hearing:hearing(),opacity:1-hearing(),theme:activeTheme,origin:[originNx,originNy],elapsed:flashElapsed,throwTime,grenades:grenades.map(d=>({id:d.id,p:d.p.toArray(),v:d.v.toArray(),age:d.age,landed:d.landed,landTime:d.landTime})),glowingFaces:faces.size})};
}
