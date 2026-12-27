// Solo-exclusive silhouettes, built from smooth geometry. Both weapons point towards +Z.
import * as THREE from 'three';
const finish = (color, metalness = .48) => new THREE.MeshStandardMaterial({ color, metalness, roughness: .42 });
const graphite = finish(0x252b35), edge = finish(0x64727c), rubber = finish(0x111923, .12);
const cyan = new THREE.MeshStandardMaterial({color: 0x46ead8, emissive: 0x0c6b62, emissiveIntensity: .44, roughness:.35});
const rose = new THREE.MeshStandardMaterial({color: 0xca87b3, metalness:.26, roughness:.45});
function piece(g, geometry, material, xyz, rotation) { const m = new THREE.Mesh(geometry, material); m.position.set(...xyz); if(rotation)m.rotation.set(...rotation);m.castShadow=true;g.add(m);return m; }
const bar = (r,l) => new THREE.CylinderGeometry(r,r,l,16,1);
const block = (x,y,z) => new THREE.BoxGeometry(x,y,z,1,1,1);
function tube(g, radius, length, mat, xyz) {return piece(g,bar(radius,length),mat,xyz,[Math.PI/2,0,0]);}
function common(g, receiverLength) {
  piece(g, new THREE.CapsuleGeometry(.065, receiverLength-.13, 5, 14), graphite, [0,.02,0], [Math.PI/2,0,0]);
  piece(g,new THREE.CapsuleGeometry(.036,.13,4,12),rubber,[0,-.095,-.1],[-.3,0,0]);
  tube(g,.026,.32,edge,[0,.02,.35]);
  piece(g,new THREE.TorusGeometry(.034,.011,8,18),cyan,[0,.025,.505],[Math.PI/2,0,0]);
  piece(g,new THREE.CapsuleGeometry(.024,.12,4,12),rubber,[0,.105,-.21],[Math.PI/2,0,0]);
  return g;
}
export function buildBizon(){
  const g = common(new THREE.Group(),.44);
  // PP-19 Bizon: unmistakable long helical drum beneath the barrel.
  const magazine=new THREE.Group();magazine.name='Magazine';magazine.position.set(0,-.115,.12);g.add(magazine);
  tube(magazine,.073,.46,rubber,[0,0,0]);
  for(let i=0;i<11;i++)piece(magazine,new THREE.TorusGeometry(.076,.009,6,22),i%2?graphite:edge,[0,0,-.20+i*.04],[Math.PI/2,0,0]);
  tube(g,.036,.24,graphite,[0,.018,.42]);
  piece(g, new THREE.CapsuleGeometry(.022,.28,4,10),edge,[0,.015,-.34],[Math.PI/2,0,0]);
  piece(g, new THREE.SphereGeometry(.048,14,10),graphite,[0,.028,-.52]);
  piece(g,block(.025,.05,.07),cyan,[0,.115,.13]);
  return g;
}
export function buildSuppressedM4(){
  // Crisp angular M4A1-S silhouette matching the game's blocky-tactical weapon style (Pulse/SMG/LMG).
  const g=new THREE.Group();g.name='M4A1S';
  const body=new THREE.MeshStandardMaterial({color:0x1e222b,metalness:.5,roughness:.44});
  const rail=new THREE.MeshStandardMaterial({color:0x323946,metalness:.55,roughness:.38});
  const matte=new THREE.MeshStandardMaterial({color:0x12151b,metalness:.3,roughness:.62});
  const steel=new THREE.MeshStandardMaterial({color:0x76828e,metalness:.72,roughness:.3});
  const accent=new THREE.MeshStandardMaterial({color:0xff87c5,emissive:0x7c2052,emissiveIntensity:.45,roughness:.35});
  // Upper & lower angular receiver + magwell.
  piece(g,block(.092,.105,.30),body,[0,.025,-.02]);
  piece(g,block(.078,.055,.11),rail,[0,-.045,.07]); // trapezoidal magwell
  piece(g,block(.026,.042,.24),steel,[0,.085,-.02]); // flat Picatinny top rail
  // Iconic M4A1-S carry-handle / tactical optic block on top of receiver.
  piece(g,block(.044,.048,.16),body,[0,.122,-.04]);
  piece(g,block(.032,.018,.11),accent,[0,.148,-.04]);
  // Angular ribbed handguard.
  piece(g,block(.084,.086,.26),matte,[0,.032,.25]);
  for(let i=0;i<5;i++)piece(g,block(.092,.014,.022),rail,[0,.032,.15+i*.05]);
  // Triangular front sight gas-block post.
  piece(g,block(.022,.075,.036),body,[0,.10,.36]);
  piece(g,block(.014,.035,.014),accent,[0,.145,.36]);
  // Exposed barrel collar + long straight cylindrical M4A1-S suppressor.
  tube(g,.022,.08,steel,[0,.038,.41]);
  tube(g,.034,.34,matte,[0,.038,.60]);
  piece(g,new THREE.TorusGeometry(.035,.006,6,16),accent,[0,.038,.74],[Math.PI/2,0,0]);
  // Ergonomic angled pistol grip + trigger guard.
  piece(g,block(.048,.14,.072),matte,[0,-.10,-.11],[-.28,0,0]);
  piece(g,block(.016,.014,.09),rail,[0,-.075,-.02]);
  // Compact straight/slightly angled 20/30-round M4A1-S box magazine.
  const magazine=new THREE.Group();magazine.name='Magazine';magazine.position.set(0,-.14,.075);g.add(magazine);
  piece(magazine,block(.054,.16,.082),rail,[0,0,0],[.14,0,0]);
  piece(magazine,block(.062,.022,.09),accent,[0,-.085,.01],[.14,0,0]);
  // Buffer tube + wedge-shaped collapsible tactical crane buttstock.
  tube(g,.026,.22,steel,[0,.042,-.26]);
  piece(g,block(.062,.145,.17),body,[0,-.005,-.38]);
  piece(g,block(.072,.16,.032),matte,[0,-.008,-.47]); // rubber buttpad
  return g;
}
export function buildBibiBat(){
  const g=new THREE.Group();g.name='BibiBat';
  const metal=new THREE.MeshStandardMaterial({color:0x4b2b7a,metalness:.62,roughness:.32});
  const barrel=new THREE.MeshStandardMaterial({color:0x7c3aed,metalness:.55,roughness:.28,emissive:0x2e1065,emissiveIntensity:.35});
  const neonPurple=new THREE.MeshStandardMaterial({color:0xe879f9,emissive:0xc026d3,emissiveIntensity:1.15,roughness:.25});
  const gripMat=new THREE.MeshStandardMaterial({color:0x14111c,roughness:.82,metalness:.1});
  const chrome=new THREE.MeshStandardMaterial({color:0xd8d4e8,metalness:.85,roughness:.2});
  // Origin (0,0,0) is the EXACT hand grip center; POSITIVE +1.22 pitches barrel along +Z so Math.PI Y-flip points it FAR FORWARD (-Z) away from the player!
  const bat=new THREE.Group();bat.rotation.x=1.22;g.add(bat);
  piece(bat,new THREE.SphereGeometry(.036,14,10),chrome,[0,-.15,0]); // pommel cap
  piece(bat,new THREE.CylinderGeometry(.023,.027,.26,14),gripMat,[0,0,0]); // wrapped handle centered at origin
  for(let i=0;i<6;i++)piece(bat,new THREE.TorusGeometry(.026,.0045,6,16),neonPurple,[0,-.10+i*.042,0],[Math.PI/2,0,0]);
  piece(bat,new THREE.CylinderGeometry(.052,.024,.34,18),metal,[0,.30,0]); // tapered neck
  piece(bat,new THREE.CylinderGeometry(.064,.052,.44,20),barrel,[0,.68,0]); // heavy striking barrel
  piece(bat,new THREE.SphereGeometry(.064,18,12),barrel,[0,.90,0]); // rounded tip
  for(const y of [.51,.72,.85])piece(bat,new THREE.TorusGeometry(y>.58?.065:.055,.008,8,24),neonPurple,[0,y,0],[Math.PI/2,0,0]);
  // Punk metallic studs around the hitting end.
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    piece(bat,new THREE.ConeGeometry(.014,.034,8),chrome,[Math.cos(a)*.066,.78,Math.sin(a)*.066],[0,0,-Math.atan2(Math.cos(a),Math.sin(a))]);
  }
  return g;
}
export function buildBarleyRevolver(){
  const g=new THREE.Group();g.name='BarleyRevolver';
  const steel=new THREE.MeshStandardMaterial({color:0x2b2d36,metalness:.75,roughness:.3});
  const brass=new THREE.MeshStandardMaterial({color:0xb88644,metalness:.72,roughness:.32});
  const wood=new THREE.MeshStandardMaterial({color:0x4a241b,roughness:.72,metalness:.08});
  const chargeA=new THREE.MeshStandardMaterial({color:0x522026,emissive:0xff1a24,emissiveIntensity:0,metalness:.4,roughness:.3});
  const chargeB=new THREE.MeshStandardMaterial({color:0x3c2529,emissive:0xff2e2e,emissiveIntensity:0,metalness:.5,roughness:.28});
  // Sculpted revolver grip.
  piece(g,new THREE.CapsuleGeometry(.032,.14,5,12),wood,[0,-.11,-.12],[-.38,0,0]);
  piece(g,new THREE.SphereGeometry(.034,12,10),brass,[0,-.19,-.16]);
  // Frame & trigger guard.
  piece(g,block(.056,.11,.21),steel,[0,.01,-.01]);
  piece(g,new THREE.TorusGeometry(.035,.007,6,16),brass,[0,-.055,.03],[0,Math.PI/2,0]);
  // Fluted 9-shot cylinder (with glowing charge rings).
  const cyl=new THREE.Group();cyl.name='Magazine';cyl.position.set(0,.035,.04);g.add(cyl);
  tube(cyl,.052,.12,chargeB,[0,0,0]);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9;
    tube(cyl,.011,.124,steel,[Math.cos(a)*.038,Math.sin(a)*.038,0]);
  }
  // Heavy hexagonal barrel + underlug + glowing charge strips.
  tube(g,.026,.34,steel,[0,.06,.27]);
  tube(g,.016,.30,brass,[0,.025,.25]);
  for(const s of [-1,1])piece(g,block(.012,.014,.28),chargeA,[s*.028,.055,.26]);
  piece(g,new THREE.TorusGeometry(.029,.007,8,20),chargeA,[0,.06,.42],[Math.PI/2,0,0]);
  // Top rib & hammer.
  piece(g,block(.018,.016,.32),brass,[0,.09,.25]);
  piece(g,block(.014,.024,.02),brass,[0,.105,.41]);
  piece(g,new THREE.BoxGeometry(.018,.045,.03),brass,[0,.085,-.11],[-.4,0,0]);
  g.userData.chargeMats=[chargeA,chargeB];
  return g;
}
export function buildNecroStaff(){
  const g=new THREE.Group();g.name='NecroStaff';
  const wood=new THREE.MeshStandardMaterial({color:0x1b1626,roughness:.58,metalness:.25});
  const iron=new THREE.MeshStandardMaterial({color:0x3b4252,metalness:.75,roughness:.32});
  const bone=new THREE.MeshStandardMaterial({color:0xe2ddd2,roughness:.45,metalness:.1});
  const soul=new THREE.MeshStandardMaterial({color:0x34d399,emissive:0x10b981,emissiveIntensity:1.1,roughness:.2});
  const fire=new THREE.MeshStandardMaterial({color:0xff7a24,emissive:0xff4d0a,emissiveIntensity:1.5,roughness:.18});
  const fireCore=new THREE.MeshBasicMaterial({color:0xfff1a6});
  // Main staff shaft pointing along +Z (becomes -Z in first-person camera).
  tube(g,.026,.92,wood,[0,0,.18]);
  // Ornate butt cap & grip wraps.
  piece(g,new THREE.ConeGeometry(.032,.12,8),iron,[0,0,-.32],[-Math.PI/2,0,0]);
  for(let i=0;i<5;i++)piece(g,new THREE.TorusGeometry(.029,.005,6,16),i%2?soul:iron,[0,0,-.12+i*.06],[Math.PI/2,0,0]);
  // Soul crystal magazine embedded mid-shaft (for reload animation).
  const crystal=new THREE.Group();crystal.name='Magazine';crystal.position.set(0,.038,.12);g.add(crystal);
  piece(crystal,new THREE.OctahedronGeometry(.042,0),soul,[0,0,0]);
  // Iron collar & curved bone prongs cradling the floating fireball at the staff head.
  piece(g,new THREE.CylinderGeometry(.046,.032,.08,10),iron,[0,0,.62],[Math.PI/2,0,0]);
  for(const s of [-1,1]){
    piece(g,block(.022,.026,.16),bone,[s*.055,0,.71],[0,s*-.28,0]);
    piece(g,block(.018,.022,.13),bone,[s*.075,0,.84],[0,s*.24,0]);
    piece(g,block(.020,.020,.14),bone,[0,s*.06,.73],[s*.28,0,0]);
  }
  // Floating blazing fire-orb at tip (+Z = 0.80).
  const orb=piece(g,new THREE.SphereGeometry(.062,16,12),fire,[0,0,.80]);
  piece(g,new THREE.SphereGeometry(.034,12,8),fireCore,[0,0,.80]);
  const ring=piece(g,new THREE.TorusGeometry(.088,.007,6,20),soul,[0,0,.80],[Math.PI/3,0,0]);
  g.userData.staffOrb=orb;
  g.userData.staffRing=ring;
  return g;
}
export function buildUsp(){
  // Tactical suppressed USP-S pistol: dark angular slide, ergonomic grip, cylindrical suppressor.
  const g=new THREE.Group();g.name='UspSuppressed';
  const slide=new THREE.MeshStandardMaterial({color:0x222730,metalness:.62,roughness:.34});
  const frame=new THREE.MeshStandardMaterial({color:0x15181e,metalness:.25,roughness:.62});
  const supp=new THREE.MeshStandardMaterial({color:0x181c22,metalness:.48,roughness:.44});
  const steel=new THREE.MeshStandardMaterial({color:0x7e8996,metalness:.78,roughness:.28});
  const sightDot=new THREE.MeshBasicMaterial({color:0xf4b650});
  g.userData.uspMats={slide,frame,supp,steel,sightDot};
  // Lower polymer frame + trigger guard.
  piece(g,block(.044,.044,.22),frame,[0,-.005,.04]);
  piece(g,block(.014,.012,.08),frame,[0,-.055,.04]);
  piece(g,block(.014,.044,.012),frame,[0,-.032,.08]);
  // Crisp angular USP upper slide + rear serrations.
  piece(g,block(.046,.048,.235),slide,[0,.034,.04]);
  for(let i=0;i<5;i++)piece(g,block(.049,.036,.008),frame,[0,.034,-.055+i*.014]);
  // Ejection port + exposed barrel collar + long cylindrical matte suppressor.
  piece(g,block(.048,.024,.055),steel,[0,.042,.05]);
  tube(g,.014,.04,steel,[0,.036,.175]);
  tube(g,.024,.23,supp,[0,.036,.305]);
  piece(g,new THREE.TorusGeometry(.0245,.0035,6,16),steel,[0,.036,.205],[Math.PI/2,0,0]);
  // Raised suppressor-height iron sights with amber tritium dots.
  piece(g,block(.036,.016,.016),slide,[0,.064,-.062]);
  for(const s of [-1,1])piece(g,block(.007,.007,.006),sightDot,[s*.011,.066,-.07]);
  piece(g,block(.012,.018,.014),slide,[0,.065,.142]);
  piece(g,block(.007,.007,.006),sightDot,[0,.067,.135]);
  // Angled USP pistol grip + removable Magazine inside grip.
  piece(g,block(.042,.135,.064),frame,[0,-.085,-.045],[-.24,0,0]);
  const magazine=new THREE.Group();magazine.name='Magazine';magazine.position.set(0,-.125,-.055);g.add(magazine);
  piece(magazine,block(.034,.11,.048),steel,[0,0,0],[-.24,0,0]);
  piece(magazine,block(.044,.018,.062),frame,[0,-.06,-.014],[-.24,0,0]);
  return g;
}

export function buildDesertEagle(){
  // Iconic heavy .50 AE Desert Eagle: brushed chrome/silver fluted triangular barrel, massive blocky slide,
  // matte-black ribbed ergonomic grip, exposed rear hammer, white-dot combat sights, removable magazine.
  const g=new THREE.Group();g.name='DesertEagle';
  const chrome=new THREE.MeshStandardMaterial({color:0xdce5f0,metalness:.88,roughness:.20});
  const brushed=new THREE.MeshStandardMaterial({color:0xa8b5c4,metalness:.82,roughness:.30});
  const darkSteel=new THREE.MeshStandardMaterial({color:0x232932,metalness:.72,roughness:.36});
  const gripMat=new THREE.MeshStandardMaterial({color:0x14171c,metalness:.14,roughness:.82});
  const bore=new THREE.MeshBasicMaterial({color:0x07090d});
  const sightDot=new THREE.MeshBasicMaterial({color:0xf8fafc});
  // Heavy brushed-chrome lower frame & dust cover extending full length under the barrel!
  piece(g,block(.046,.048,.28),brushed,[0,-.006,.055]);
  // Signature long triangular fluted Desert Eagle fixed barrel shroud + Weaver rail!
  piece(g,block(.042,.042,.20),chrome,[0,.038,.125]);
  piece(g,block(.034,.014,.19),darkSteel,[0,.062,.125]);
  for(const s of [-1,1]) piece(g,block(.007,.014,.14),darkSteel,[s*.022,.038,.145]);
  // Muzzle crown & large .50 AE dark bore hole
  tube(g,.016,.025,darkSteel,[0,.038,.222]);
  tube(g,.011,.012,bore,[0,.038,.232]);
  // Massive rear-slotted Desert Eagle slide + rear serrations + exposed steel chamber/ejection port
  piece(g,block(.050,.052,.135),chrome,[0,.038,-.025]);
  piece(g,block(.040,.026,.064),darkSteel,[0,.048,.055]);
  for(let i=0;i<6;i++) piece(g,block(.053,.036,.007),darkSteel,[0,.038,-.082+i*.012]);
  // Safety wing & skeletonized rear hammer
  for(const s of [-1,1]) piece(g,block(.008,.012,.024),darkSteel,[s*.027,.044,-.074]);
  piece(g,block(.014,.026,.022),darkSteel,[0,.030,-.098],[-.35,0,0]);
  // Large heavy trigger guard + curved trigger
  piece(g,block(.016,.012,.092),brushed,[0,-.056,.048]);
  piece(g,block(.016,.046,.014),brushed,[0,-.032,.092]);
  piece(g,block(.008,.028,.010),darkSteel,[0,-.028,.034],[.28,0,0]);
  // Combat iron sights (white 3-dot rear + tall triangular front blade)
  piece(g,block(.038,.015,.016),darkSteel,[0,.068,-.078]);
  for(const s of [-1,1]) piece(g,block(.007,.007,.005),sightDot,[s*.011,.070,-.086]);
  piece(g,block(.012,.020,.022),darkSteel,[0,.074,.208]);
  piece(g,block(.006,.007,.005),sightDot,[0,.076,.196]);
  // Wide chunky black rubberized grip + finger grooves
  const grip=piece(g,block(.048,.145,.074),gripMat,[0,-.088,-.048],[-.26,0,0]);
  grip.name='Grip';
  for(let i=0;i<3;i++) piece(g,block(.051,.011,.056),darkSteel,[0,-.058-i*.028,-.036-i*.008],[-.26,0,0]);
  // Removable heavy .50 AE magazine inside grip
  const magazine=new THREE.Group();magazine.name='Magazine';magazine.position.set(0,-.128,-.058);g.add(magazine);
  piece(magazine,block(.036,.115,.054),darkSteel,[0,0,0],[-.26,0,0]);
  piece(magazine,block(.048,.020,.072),chrome,[0,-.062,-.016],[-.26,0,0]);
  return g;
}

let mortisUspPrintTex = null;
function getMortisUspPrintTexture() {
  if (mortisUspPrintTex) return mortisUspPrintTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  // Deep royal purple base gradient with diagonal vampire-violet stripes & magenta bat silhouettes!
  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#3a0d68');
  grad.addColorStop(0.5, '#6b1bb8');
  grad.addColorStop(1, '#2a084b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = 'rgba(233, 41, 140, 0.55)';
  ctx.lineWidth = 6;
  for (let x = -64; x < 320; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 64, 128);
    ctx.stroke();
  }
  // Stylized magenta bat-emblem print repeated along slide & suppressor
  const drawBat = (cx, cy, s) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = '#ff44b8';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, -10);
    ctx.lineTo(6, -3);
    ctx.quadraticCurveTo(18, -14, 28, -2);
    ctx.quadraticCurveTo(20, 4, 16, 10);
    ctx.quadraticCurveTo(10, 4, 5, 8);
    ctx.lineTo(0, 12);
    ctx.lineTo(-5, 8);
    ctx.quadraticCurveTo(-10, 4, -16, 10);
    ctx.quadraticCurveTo(-20, 4, -28, -2);
    ctx.quadraticCurveTo(-18, -14, -6, -3);
    ctx.lineTo(-4, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawBat(58, 42, 1.15);
  drawBat(142, 86, 1.0);
  drawBat(214, 44, 0.95);
  // Subtle golden lantern sparkle dots
  ctx.fillStyle = '#ffd644';
  for (const [px, py] of [[28, 96], [104, 28], [182, 98], [238, 88]]) {
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  mortisUspPrintTex = new THREE.CanvasTexture(c);
  mortisUspPrintTex.wrapS = THREE.RepeatWrapping;
  mortisUspPrintTex.wrapT = THREE.RepeatWrapping;
  mortisUspPrintTex.needsUpdate = true;
  return mortisUspPrintTex;
}

export function applyUspMortisSkin(uspGroup, isMortis) {
  const m = uspGroup?.userData?.uspMats;
  if (!m) return;
  if (isMortis) {
    const tex = getMortisUspPrintTexture();
    m.slide.color.setHex(0xc882ff);
    m.slide.map = tex;
    m.slide.emissive.setHex(0x3a0a66);
    m.slide.emissiveIntensity = 0.35;
    m.slide.needsUpdate = true;
    m.supp.color.setHex(0xa855f7);
    m.supp.map = tex;
    m.supp.emissive.setHex(0x2e0854);
    m.supp.emissiveIntensity = 0.28;
    m.supp.needsUpdate = true;
    m.frame.color.setHex(0x2a143d);
    m.steel.color.setHex(0xe9298c);
    m.sightDot.color.setHex(0xffd644);
  } else {
    m.slide.color.setHex(0x222730);
    m.slide.map = null;
    m.slide.emissive.setHex(0x000000);
    m.slide.emissiveIntensity = 0;
    m.slide.needsUpdate = true;
    m.supp.color.setHex(0x181c22);
    m.supp.map = null;
    m.supp.emissive.setHex(0x000000);
    m.supp.emissiveIntensity = 0;
    m.supp.needsUpdate = true;
    m.frame.color.setHex(0x15181e);
    m.steel.color.setHex(0x7e8996);
    m.sightDot.color.setHex(0xf4b650);
  }
}

export function buildShorty() {
  // Shorty (Шорти) — compact break-action sawed-off double-barrel shotgun with animated hinge & twin shells!
  const g = new THREE.Group();
  g.name = 'ShortyDoubleBarrel';
  const steel = new THREE.MeshStandardMaterial({ color: 0x262c36, metalness: 0.78, roughness: 0.30 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x171b22, metalness: 0.65, roughness: 0.42 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a421d, metalness: 0.10, roughness: 0.68 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a841, metalness: 0.85, roughness: 0.24 });
  const shellRed = new THREE.MeshStandardMaterial({ color: 0xd92638, metalness: 0.15, roughness: 0.45 });
  const bore = new THREE.MeshBasicMaterial({ color: 0x050608 });

  // Compact receiver + sawed-off curved wooden pistol grip + twin trigger guard
  piece(g, block(0.068, 0.068, 0.15), steel, [0, 0.015, -0.02]);
  piece(g, block(0.052, 0.085, 0.16), wood, [0, -0.048, -0.15], [-0.46, 0, 0]);
  piece(g, block(0.048, 0.068, 0.08), wood, [0, -0.095, -0.22], [-0.72, 0, 0]);
  // Top break-open thumb lever
  piece(g, block(0.014, 0.014, 0.055), darkMetal, [0, 0.056, -0.065], [0.18, 0, 0]);
  // Trigger guard + double triggers
  piece(g, block(0.022, 0.012, 0.09), darkMetal, [0, -0.042, -0.03]);
  piece(g, block(0.010, 0.028, 0.010), brass, [0, -0.024, -0.045], [0.25, 0, 0]);
  piece(g, block(0.010, 0.028, 0.010), brass, [0, -0.024, -0.025], [0.25, 0, 0]);

  // Hinged barrel assembly (breaks downward around X axis at z = +0.055 during 1.0 s reload!)
  const barrelPivot = new THREE.Group();
  barrelPivot.name = 'ShortyBarrelPivot';
  barrelPivot.position.set(0, -0.005, 0.055);
  g.add(barrelPivot);

  // Twin side-by-side short sawed-off barrels + dark muzzle bores + top rib + brass bead sight
  for (const s of [-1, 1]) {
    tube(barrelPivot, 0.022, 0.34, steel, [s * 0.023, 0.028, 0.17]);
    tube(barrelPivot, 0.017, 0.015, bore, [s * 0.023, 0.028, 0.34]);
  }
  piece(barrelPivot, block(0.016, 0.012, 0.33), darkMetal, [0, 0.051, 0.165]);
  piece(barrelPivot, new THREE.SphereGeometry(0.007, 8, 6), brass, [0, 0.060, 0.32]);
  // Wooden forend under the twin barrels
  piece(barrelPivot, block(0.064, 0.036, 0.17), wood, [0, -0.002, 0.11]);
  // Hinge pin accent
  piece(barrelPivot, new THREE.CylinderGeometry(0.012, 0.012, 0.074, 10), brass, [0, 0, 0], [0, 0, Math.PI / 2]);

  // Twin animated shotgun shells inside the breech chambers (slide out & new ones slide in on reload!)
  const makeShell = (side) => {
    const sg = new THREE.Group();
    sg.position.set(side * 0.023, 0.028, 0.02);
    tube(sg, 0.0155, 0.065, shellRed, [0, 0, 0.02]);
    tube(sg, 0.0165, 0.022, brass, [0, 0, -0.018]);
    barrelPivot.add(sg);
    return sg;
  };
  const shellL = makeShell(-1);
  const shellR = makeShell(1);
  g.userData.barrelPivot = barrelPivot;
  g.userData.shells = [shellL, shellR];
  return g;
}

export function buildAk47() {
  const g = new THREE.Group();
  g.name = 'AK47Rifle';
  const steel = new THREE.MeshStandardMaterial({ color: 0x232930, metalness: 0.72, roughness: 0.34 }),
    dark = new THREE.MeshStandardMaterial({ color: 0x161a20, metalness: 0.55, roughness: 0.48 }),
    wood = new THREE.MeshStandardMaterial({ color: 0x8a4b25, metalness: 0.12, roughness: 0.72 }),
    woodDark = new THREE.MeshStandardMaterial({ color: 0x693518, metalness: 0.12, roughness: 0.78 });
  // Stamped receiver + dust cover.
  piece(g, block(0.056, 0.088, 0.34), steel, [0, 0.01, 0.02]);
  piece(g, block(0.050, 0.032, 0.28), dark, [0, 0.058, 0.01]);
  // Classic wooden buttstock & angled pistol grip.
  piece(g, block(0.048, 0.092, 0.26), wood, [0, -0.012, -0.27], [-0.08, 0, 0]);
  piece(g, block(0.050, 0.098, 0.024), dark, [0, -0.022, -0.405]);
  piece(g, block(0.038, 0.125, 0.056), woodDark, [0, -0.095, -0.085], [-0.26, 0, 0]);
  // Iconic wooden upper & lower handguard.
  piece(g, block(0.056, 0.068, 0.22), wood, [0, 0.014, 0.30]);
  piece(g, block(0.044, 0.034, 0.18), woodDark, [0, 0.054, 0.29]);
  // Gas tube + barrel + front sight post + slant muzzle brake.
  tube(g, 0.012, 0.20, steel, [0, 0.052, 0.44]);
  tube(g, 0.013, 0.34, dark, [0, 0.016, 0.55]);
  piece(g, block(0.014, 0.058, 0.022), dark, [0, 0.046, 0.68]);
  tube(g, 0.017, 0.055, steel, [0, 0.016, 0.73]);
  // Signature curved banana magazine!
  const mag = new THREE.Group();
  mag.name = 'Magazine';
  mag.position.set(0, -0.08, 0.12);
  piece(mag, block(0.036, 0.14, 0.064), dark, [0, -0.03, 0.01], [0.22, 0, 0]);
  piece(mag, block(0.034, 0.12, 0.060), steel, [0, -0.14, 0.055], [0.44, 0, 0]);
  g.add(mag);
  return g;
}

export function buildIceStaff() {
  const g = new THREE.Group();
  g.name = 'IceMageStaff';
  const shaft = new THREE.MeshStandardMaterial({ color: 0x264b6e, roughness: 0.42, metalness: 0.35 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xd4e6f5, roughness: 0.25, metalness: 0.78 });
  const ice = new THREE.MeshStandardMaterial({
    color: 0x6ce8ff,
    emissive: 0x1bb8e6,
    emissiveIntensity: 0.85,
    roughness: 0.14,
    metalness: 0.18,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x38d9ff,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  // Carved frost-wood shaft + silver rune collars
  tube(g, 0.020, 0.82, shaft, [0, -0.02, 0.14]);
  for (const z of [-0.14, 0.08, 0.32, 0.50]) {
    piece(g, new THREE.TorusGeometry(0.025, 0.006, 6, 14), silver, [0, -0.02, z], [0, 0, 0]);
  }
  // Frost crystal magazine embedded mid-shaft (enables Necromancer-style crystal eject/insert reload animation!)
  const crystal = new THREE.Group();
  crystal.name = 'Magazine';
  crystal.position.set(0, 0.038, 0.12);
  g.add(crystal);
  piece(crystal, new THREE.OctahedronGeometry(0.044, 0), ice, [0, 0, 0]);
  piece(crystal, new THREE.OctahedronGeometry(0.024, 0), coreMat, [0, 0, 0]);
  // Crystalline ice prong crown cradling a levitating frost orb at the tip!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.19, 5), ice);
    prong.position.set(Math.cos(a) * 0.052, -0.02 + Math.sin(a) * 0.052, 0.60);
    prong.rotation.set(Math.PI / 2 - Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
    g.add(prong);
  }
  const orb = new THREE.Group();
  orb.position.set(0, -0.02, 0.65);
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), coreMat);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), haloMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.008, 6, 18), new THREE.MeshBasicMaterial({ color: 0x7ae8ff }));
  orb.add(diamond, aura, ring);
  g.add(orb);

  // Q charge rig: 6 glowing snow orbs spiraling into the staff head over 1.0 s!
  const qChargeGroup = new THREE.Group();
  qChargeGroup.position.set(0, -0.02, 0.65);
  qChargeGroup.visible = false;
  const qChargeOrbs = [];
  const qOrbGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const qOrbMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const qHaloGeo = new THREE.SphereGeometry(0.036, 8, 6);
  const qHaloMat = new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const og = new THREE.Group();
    const m = new THREE.Mesh(qOrbGeo, qOrbMat);
    const h = new THREE.Mesh(qHaloGeo, qHaloMat);
    og.add(m, h);
    qChargeGroup.add(og);
    qChargeOrbs.push(og);
  }
  g.add(qChargeGroup);

  // X charge rig: Giant snowball condensing & growing above the staff head over 1.5 s!
  const xChargeGroup = new THREE.Group();
  xChargeGroup.position.set(0, 0.02, 0.67);
  xChargeGroup.visible = false;
  const xBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.115, 2), new THREE.MeshBasicMaterial({ color: 0xebfcff }));
  const xShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.155, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const xRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.012, 6, 22),
    new THREE.MeshBasicMaterial({ color: 0x9ef4ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const xRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.195, 0.010, 6, 22),
    new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  xRing2.rotation.x = Math.PI / 2;
  xChargeGroup.add(xBall, xShell, xRing1, xRing2);
  g.add(xChargeGroup);

  g.userData.iceOrb = orb;
  g.userData.qChargeGroup = qChargeGroup;
  g.userData.qChargeOrbs = qChargeOrbs;
  g.userData.xChargeGroup = xChargeGroup;
  g.userData.xChargeRings = [xRing1, xRing2];
  return g;
}

// Heavy Hextech-inspired mechanical iron gauntlet matching Tesak's reference:
// cobalt-steel armored plates, brushed bronze-gold filigree frames & hydraulic pistons,
// 4 articulated dark-iron knuckle cylinders, glowing ice-blue knuckle crystal, white-cyan spine energy bar,
// circular forearm pressure dial with glowing halo ring & needle, and small status indicator lamps!
// Local orientation: knuckles point along +Z (forward), wrist toward -Z, back of hand faces +Y.
export function buildMechanicalGauntlet(side = 1) {
  const g = new THREE.Group();
  g.name = side > 0 ? 'TesakRightGauntlet' : 'TesakLeftGauntlet';

  const cobaltArmor = new THREE.MeshStandardMaterial({ color: 0x2c4268, roughness: 0.36, metalness: 0.68 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.42, metalness: 0.78 });
  const lightSteel = new THREE.MeshStandardMaterial({ color: 0x6e7b8b, roughness: 0.28, metalness: 0.85 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0xc89a4e, roughness: 0.30, metalness: 0.82 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x8b6731, roughness: 0.40, metalness: 0.75 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x5beaff,
    emissive: 0x1fc4ff,
    emissiveIntensity: 1.45,
    roughness: 0.12,
    metalness: 0.15,
  });
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xe6fbff });
  const dialRingMat = new THREE.MeshBasicMaterial({ color: 0xdff9ff });
  const lampCyan = new THREE.MeshBasicMaterial({ color: 0x4df2ff });
  const lampRed = new THREE.MeshBasicMaterial({ color: 0xff4638 });
  const lampGreen = new THREE.MeshBasicMaterial({ color: 0x63ff59 });

  // Main forearm armored housing (cobalt core + angled steel rear guard)
  piece(g, block(0.175, 0.145, 0.24), cobaltArmor, [0, 0, -0.04]);
  piece(g, block(0.185, 0.036, 0.25), bronze, [0, 0.068, -0.04]);
  piece(g, block(0.192, 0.042, 0.18), darkSteel, [0, -0.062, -0.02]);
  // Rear flared elbow flange (steel bevel + bronze chevrons)
  piece(g, block(0.205, 0.165, 0.075), lightSteel, [0, 0.008, -0.175]);
  piece(g, block(0.214, 0.172, 0.028), bronze, [0, 0.01, -0.145]);
  // Ornate bronze mechanical filigree side rails & cross-ribs
  for (const sx of [-1, 1]) {
    piece(g, block(0.024, 0.135, 0.25), bronze, [sx * 0.095, 0.006, -0.03]);
    piece(g, block(0.018, 0.038, 0.20), cobaltArmor, [sx * 0.102, 0.006, -0.03]);
    // Side hydraulic piston cylinder + metallic rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), lightSteel);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(sx * 0.106, -0.048, 0.01);
    g.add(rod);
    const pistonCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.055, 8), bronzeDark);
    pistonCollar.rotation.x = Math.PI / 2;
    pistonCollar.position.set(sx * 0.106, -0.048, -0.065);
    g.add(pistonCollar);
    // Small glowing status indicator lamps along each hydraulic rail
    piece(g, new THREE.SphereGeometry(0.012, 8, 6), sx > 0 ? lampCyan : lampGreen, [sx * 0.105, 0.055, 0.03]);
    piece(g, new THREE.SphereGeometry(0.010, 8, 6), lampCyan, [sx * 0.105, 0.055, -0.085]);
  }

  // Circular Pressure Gauge / Reactor Dial on the forearm top (matches ref #2!)
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.088, -0.075);
  dialGroup.rotation.x = -Math.PI / 2;
  g.add(dialGroup);
  piece(dialGroup, new THREE.CylinderGeometry(0.058, 0.064, 0.018, 18), bronze, [0, 0, 0], [Math.PI / 2, 0, 0]);
  piece(dialGroup, new THREE.CylinderGeometry(0.044, 0.044, 0.022, 16), darkSteel, [0, 0, 0.002], [Math.PI / 2, 0, 0]);
  piece(dialGroup, new THREE.TorusGeometry(0.049, 0.0065, 8, 22), dialRingMat, [0, 0, 0.012]);
  // Red pressure arc + brass gauge needle
  piece(dialGroup, new THREE.TorusGeometry(0.031, 0.005, 6, 12, Math.PI * 0.65), lampRed, [0, 0, 0.014], [0, 0, -Math.PI * 0.85]);
  const needle = new THREE.Mesh(block(0.008, 0.034, 0.008), bronze);
  needle.position.set(0.006, 0.008, 0.017);
  needle.rotation.z = -0.55 * side;
  dialGroup.add(needle);

  // Glowing white-cyan central energy strip running from dial forward to the knuckle jewel
  piece(g, block(0.026, 0.016, 0.125), stripMat, [0, 0.088, 0.038]);
  piece(g, block(0.044, 0.010, 0.135), bronzeDark, [0, 0.082, 0.038]);

  // Heavy Knuckle Bridge + Glowing Ice-Blue Crystal Gem!
  piece(g, block(0.195, 0.148, 0.105), cobaltArmor, [0, -0.004, 0.115]);
  piece(g, block(0.205, 0.036, 0.112), bronze, [0, 0.068, 0.115]);
  piece(g, block(0.056, 0.034, 0.068), bronze, [0, 0.086, 0.128]);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), crystalMat);
  gem.position.set(0, 0.094, 0.132);
  gem.scale.set(0.95, 0.55, 1.35);
  g.add(gem);

  // 4 Massive Articulated Mechanical Iron Finger/Knuckle Pistons!
  for (let i = 0; i < 4; i++) {
    const fx = (-0.066 + i * 0.044) * side;
    const fCol = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.022, 0.072, 10), darkSteel);
    fCol.rotation.x = Math.PI / 2;
    fCol.position.set(fx, -0.005, 0.188);
    g.add(fCol);
    const fCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.022, 10), bronze);
    fCap.rotation.x = Math.PI / 2;
    fCap.position.set(fx, -0.005, 0.228);
    g.add(fCap);
    // Tiny knuckle impact lamp above each piston
    if (i === 1 || i === 2) {
      piece(g, new THREE.SphereGeometry(0.0085, 6, 6), lampCyan, [fx, 0.044, 0.175]);
    }
  }
  // Articulated mechanical thumb piston on the inner side!
  const thumbX = -0.106 * side;
  piece(g, block(0.046, 0.056, 0.095), darkSteel, [thumbX, -0.045, 0.115], [0.22, -0.25 * side, 0]);
  piece(g, block(0.052, 0.022, 0.052), bronze, [thumbX, -0.038, 0.155], [0.22, -0.25 * side, 0]);

  g.userData.lampMats = [crystalMat, stripMat, dialRingMat, lampCyan, lampGreen];
  g.userData.needle = needle;
  return g;
}

// Alchemist Staff ("Посох Алхимика"):
// Crimson-burgundy apothecary staff with lavender-purple collar rings, glowing green side elixir strip,
// removable green potion-crystal `Magazine` (for standard staff reload animation!), and a bright
// glowing emerald-green alchemical finial tip!
export function buildAlchemistStaff() {
  const g = new THREE.Group();
  g.name = 'AlchemistStaff';
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0xa61d40, roughness: 0.36, metalness: 0.25 });
  const purpleRing = new THREE.MeshStandardMaterial({ color: 0x8a72c2, roughness: 0.32, metalness: 0.45 });
  const silverCap = new THREE.MeshStandardMaterial({ color: 0xd0e0f2, roughness: 0.24, metalness: 0.72 });
  const greenTip = new THREE.MeshStandardMaterial({
    color: 0x26f06a,
    emissive: 0x12b84a,
    emissiveIntensity: 1.05,
    roughness: 0.14,
    metalness: 0.18,
  });
  const greenCore = new THREE.MeshBasicMaterial({ color: 0xd9ff9e });
  const greenHalo = new THREE.MeshBasicMaterial({
    color: 0x22e868,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Crimson apothecary shaft + bottom lavender cap + glowing green side vial gauge
  tube(g, 0.022, 0.84, shaftMat, [0, -0.02, 0.14]);
  piece(g, new THREE.SphereGeometry(0.026, 10, 8), purpleRing, [0, -0.02, -0.28]);
  piece(g, block(0.012, 0.014, 0.16), greenCore, [0, 0.002, 0.28]);
  for (const z of [-0.14, 0.46, 0.52]) {
    piece(g, new THREE.TorusGeometry(0.028, 0.0075, 6, 16), purpleRing, [0, -0.02, z]);
  }
  piece(g, new THREE.CylinderGeometry(0.030, 0.024, 0.07, 12), silverCap, [0, -0.02, 0.56], [Math.PI / 2, 0, 0]);

  // Removable green potion-vial Magazine embedded mid-shaft (standard staff crystal reload animation!)
  const mag = new THREE.Group();
  mag.name = 'Magazine';
  mag.position.set(0, 0.040, 0.12);
  g.add(mag);
  piece(mag, new THREE.CapsuleGeometry(0.024, 0.056, 6, 12), greenTip, [0, 0, 0], [Math.PI / 2, 0, 0]);
  piece(mag, new THREE.CapsuleGeometry(0.013, 0.042, 4, 8), greenCore, [0, 0, 0], [Math.PI / 2, 0, 0]);
  piece(mag, new THREE.TorusGeometry(0.025, 0.005, 6, 12), purpleRing, [0, 0, -0.03]);
  piece(mag, new THREE.TorusGeometry(0.025, 0.005, 6, 12), purpleRing, [0, 0, 0.03]);

  // Glowing emerald-green alchemical serpent/drop finial at the staff tip!
  const tipGroup = new THREE.Group();
  tipGroup.position.set(0, -0.02, 0.65);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), greenTip);
  bulb.scale.set(0.95, 0.88, 1.38);
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), greenCore);
  inner.scale.set(0.85, 0.85, 1.45);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), greenHalo);
  aura.scale.set(0.95, 0.95, 1.35);
  // Stylized metallic fangs/claws framing the green alchemical tip
  for (const s of [-1, 1]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.11, 5), silverCap);
    fang.position.set(s * 0.054, -0.008, -0.015);
    fang.rotation.set(Math.PI / 2 - 0.15, 0, s * -0.35);
    tipGroup.add(fang);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.007, 6, 20), new THREE.MeshBasicMaterial({ color: 0x6bff92 }));
  tipGroup.add(bulb, inner, aura, ring);
  g.add(tipGroup);

  g.userData.alchTip = tipGroup;
  return g;
}

export function buildToyBlaster() {
  // Barley's Toy Blaster (Игрушечный бластер) — upgraded sculpted automatic toy ball-blaster
  // with detachable transparent ball-hopper & animated orange pump slide for reload!
  const g = new THREE.Group();
  g.name = 'BarleyToyBlaster';
  const bodyCyan = new THREE.MeshStandardMaterial({ color: 0x16a8ff, metalness: 0.15, roughness: 0.30 });
  const bodyNavy = new THREE.MeshStandardMaterial({ color: 0x153966, metalness: 0.22, roughness: 0.42 });
  const trimOrange = new THREE.MeshStandardMaterial({ color: 0xff6b1a, metalness: 0.12, roughness: 0.34 });
  const gripYellow = new THREE.MeshStandardMaterial({ color: 0xffd22b, metalness: 0.08, roughness: 0.38 });
  const limeGlow = new THREE.MeshStandardMaterial({ color: 0x52f25b, emissive: 0x24a836, emissiveIntensity: 0.45, roughness: 0.28 });
  const darkPlastic = new THREE.MeshStandardMaterial({ color: 0x1b2535, roughness: 0.55 });
  const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32 });
  const domeGlass = new THREE.MeshStandardMaterial({ color: 0xe8f9ff, transparent: true, opacity: 0.36, roughness: 0.10, metalness: 0.08 });

  // Dual-tone sculpted receiver + top tactical rail + rear iron sight
  piece(g, block(0.086, 0.098, 0.38), bodyCyan, [0, 0.016, 0.04]);
  piece(g, block(0.092, 0.036, 0.32), bodyNavy, [0, -0.018, 0.04]);
  piece(g, block(0.094, 0.016, 0.29), whiteTrim, [0, 0.038, 0.05]);
  piece(g, block(0.096, 0.014, 0.26), limeGlow, [0, 0.016, 0.06]);
  // Side cooling vents
  for (let v = 0; v < 4; v++) {
    piece(g, block(0.092, 0.018, 0.014), darkPlastic, [0, 0.012, -0.04 + v * 0.036]);
  }
  // Rear iron sight + stock bumper
  piece(g, block(0.042, 0.024, 0.028), darkPlastic, [0, 0.072, -0.11]);
  piece(g, block(0.014, 0.014, 0.012), limeGlow, [0, 0.082, -0.11]);
  piece(g, block(0.076, 0.104, 0.048), trimOrange, [0, 0.010, -0.165]);
  piece(g, block(0.080, 0.086, 0.018), darkPlastic, [0, 0.010, -0.194]);

  // Ergonomic yellow grip with black rubberized side pads + trigger guard & orange trigger
  piece(g, block(0.058, 0.148, 0.084), gripYellow, [0, -0.096, -0.078], [-0.26, 0, 0]);
  piece(g, block(0.062, 0.095, 0.048), darkPlastic, [0, -0.098, -0.076], [-0.26, 0, 0]);
  piece(g, block(0.026, 0.014, 0.095), darkPlastic, [0, -0.054, 0.008]);
  piece(g, block(0.014, 0.038, 0.020), trimOrange, [0, -0.028, 0.004], [0.22, 0, 0]);

  // Barrel shroud with twin neon accelerator rails + flared orange safety muzzle
  piece(g, new THREE.CylinderGeometry(0.036, 0.040, 0.21, 14), bodyNavy, [0, 0.022, 0.29], [Math.PI / 2, 0, 0]);
  piece(g, block(0.022, 0.016, 0.18), limeGlow, [0, 0.062, 0.27]);
  piece(g, new THREE.CylinderGeometry(0.046, 0.046, 0.018, 14), whiteTrim, [0, 0.022, 0.34], [Math.PI / 2, 0, 0]);
  piece(g, new THREE.CylinderGeometry(0.050, 0.038, 0.078, 14), trimOrange, [0, 0.022, 0.405], [Math.PI / 2, 0, 0]);
  piece(g, new THREE.CylinderGeometry(0.028, 0.028, 0.014, 14), darkPlastic, [0, 0.022, 0.442], [Math.PI / 2, 0, 0]);

  // Animated forward orange pump-action slide (cycles during reload!)
  const pumpSlide = new THREE.Group();
  pumpSlide.position.set(0, -0.032, 0.24);
  piece(pumpSlide, block(0.068, 0.046, 0.125), trimOrange, [0, 0, 0]);
  for (let r = -1; r <= 1; r++) {
    piece(pumpSlide, block(0.072, 0.036, 0.014), darkPlastic, [0, -0.002, r * 0.032]);
  }
  g.add(pumpSlide);

  // Detachable clear round top hopper filled with 8 colorful bouncy toy balls (lifts off & snaps back during reload!)
  piece(g, new THREE.CylinderGeometry(0.044, 0.038, 0.022, 14), darkPlastic, [0, 0.072, 0.065]);
  const hopper = new THREE.Group();
  hopper.position.set(0, 0.082, 0.065);
  piece(hopper, new THREE.CylinderGeometry(0.044, 0.036, 0.028, 14), trimOrange, [0, 0.008, 0]);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.074, 16, 12), domeGlass);
  dome.position.set(0, 0.062, 0);
  hopper.add(dome);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 8, 16), whiteTrim);
  capRing.rotation.x = Math.PI / 2;
  capRing.position.set(0, 0.126, 0);
  hopper.add(capRing);

  const ballCols = [0xffe033, 0xff4d94, 0x38e8ff, 0x5eff6b, 0xff7b29, 0xc084fc, 0xffe033, 0x38e8ff];
  const ballOffsets = [
    [0, 0.038, 0], [-0.032, 0.046, -0.016], [0.032, 0.046, 0.016], [0, 0.046, 0.034],
    [0.022, 0.078, -0.018], [-0.024, 0.078, 0.018], [0, 0.084, -0.030], [0.008, 0.102, 0.006],
  ];
  const hopperBalls = [];
  for (let i = 0; i < ballOffsets.length; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.020, 10, 8),
      new THREE.MeshStandardMaterial({ color: ballCols[i], roughness: 0.22 }),
    );
    b.position.set(...ballOffsets[i]);
    hopper.add(b);
    hopperBalls.push(b);
  }
  g.add(hopper);

  g.userData.hopper = hopper;
  g.userData.hopperBalls = hopperBalls;
  g.userData.pumpSlide = pumpSlide;
  return g;
}

export function buildBulldog() {
  // Bulldog (Бульдог) — bullpup assault rifle matching uploaded reference:
  // obsidian-black sculpted wave body, glowing cyan energy veins & trigger, brushed silver top rail/blade,
  // antique brass-gold handguard & skeletal stock rails, indigo ribbon wraps, and removable rear bullpup mag!
  const g = new THREE.Group();
  g.name = 'BulldogRifle';
  const obsidian = new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.42, roughness: 0.36 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xb4c0d0, metalness: 0.74, roughness: 0.28 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb8a35c, metalness: 0.62, roughness: 0.38 });
  const indigo = new THREE.MeshStandardMaterial({ color: 0x4338a8, metalness: 0.15, roughness: 0.62 });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x22d3ee, toneMapped: false });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x272e3a, metalness: 0.78, roughness: 0.34 });

  // Main obsidian bullpup body + glowing cyan energy side veins
  piece(g, block(0.068, 0.088, 0.50), obsidian, [0, 0.014, 0.02]);
  piece(g, block(0.074, 0.016, 0.34), cyanGlow, [0, 0.022, 0.05]);
  piece(g, block(0.072, 0.024, 0.18), cyanGlow, [0, 0.030, -0.10], [0.16, 0, 0]);

  // Top brushed-silver blade rail + stylized iron sight
  piece(g, block(0.044, 0.026, 0.56), silver, [0, 0.068, 0.05]);
  piece(g, block(0.028, 0.022, 0.09), obsidian, [0, 0.090, 0.02]);
  piece(g, block(0.016, 0.012, 0.04), cyanGlow, [0, 0.096, 0.00]);

  // Antique brass-gold upper handguard & under-barrel guard rail
  piece(g, block(0.074, 0.028, 0.24), gold, [0, 0.044, 0.16]);
  piece(g, block(0.052, 0.022, 0.30), gold, [0, -0.046, 0.15]);

  // Steel barrel + perforated muzzle brake
  piece(g, new THREE.CylinderGeometry(0.018, 0.020, 0.22, 10), darkSteel, [0, 0.024, 0.38], [Math.PI / 2, 0, 0]);
  piece(g, new THREE.CylinderGeometry(0.024, 0.022, 0.055, 10), silver, [0, 0.024, 0.49], [Math.PI / 2, 0, 0]);

  // Skeletal pistol grip + forward handguard strut + glowing cyan trigger
  piece(g, block(0.044, 0.135, 0.062), obsidian, [0, -0.088, -0.02], [-0.22, 0, 0]);
  piece(g, block(0.048, 0.080, 0.018), cyanGlow, [0, -0.092, -0.01], [-0.22, 0, 0]);
  piece(g, block(0.028, 0.12, 0.028), silver, [0, -0.095, 0.085], [0.34, 0, 0]);
  piece(g, block(0.032, 0.018, 0.12), silver, [0, -0.145, 0.03]);
  piece(g, block(0.012, 0.034, 0.016), cyanGlow, [0, -0.038, 0.035], [0.28, 0, 0]);

  // Rear skeletal brass-gold & silver bullpup stock
  piece(g, block(0.056, 0.052, 0.22), silver, [0, 0.038, -0.28]);
  piece(g, block(0.060, 0.028, 0.18), gold, [0, -0.022, -0.30], [0.10, 0, 0]);
  piece(g, block(0.052, 0.125, 0.036), silver, [0, -0.012, -0.38]);

  // Royal-indigo cloth ribbon wraps tied around barrel, grip & rear stock!
  piece(g, block(0.080, 0.082, 0.032), indigo, [0, 0.018, 0.20], [0, 0, 0.08]);
  piece(g, block(0.076, 0.042, 0.030), indigo, [0, 0.008, 0.30], [0, 0, -0.15]);
  piece(g, block(0.054, 0.022, 0.070), indigo, [0, -0.095, -0.02], [-0.22, 0, 0]);
  piece(g, block(0.070, 0.095, 0.030), indigo, [0, 0.002, -0.22], [0.42, 0, 0]);

  // Removable rear bullpup silver magazine with glowing cyan flame rune (animated during standard rifle reload!)
  const mag = new THREE.Group();
  mag.name = 'Magazine';
  mag.userData.weaponMagazine = true;
  mag.position.set(0, -0.10, -0.17);
  piece(mag, block(0.044, 0.145, 0.072), silver, [0, 0, 0], [0.18, 0, 0]);
  piece(mag, block(0.048, 0.085, 0.030), cyanGlow, [0, -0.01, 0.005], [0.18, 0, 0]);
  piece(mag, block(0.048, 0.022, 0.078), gold, [0, -0.072, -0.012], [0.18, 0, 0]);
  g.add(mag);

  return g;
}

// Shared procedural shimmering violet-to-hot-pink Tarot Card face texture!
function createTarotCardTexture(pale = false) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const g = c.getContext('2d');
  if (!g) return null;
  // Crisp white border
  g.fillStyle = '#fdf4ff';
  g.fillRect(0, 0, 128, 192);
  // Shimmering violet -> magenta -> hot-pink gradient interior
  const grad = g.createLinearGradient(0, 12, 128, 180);
  if (pale) {
    grad.addColorStop(0, '#f5d0fe');
    grad.addColorStop(0.5, '#fbcfe8');
    grad.addColorStop(1, '#f9a8d4');
  } else {
    grad.addColorStop(0, '#7c3aed');
    grad.addColorStop(0.45, '#d946ef');
    grad.addColorStop(1, '#ff1e8e');
  }
  g.fillStyle = grad;
  g.fillRect(11, 11, 106, 170);
  // Subtle diagonal iridescent sheen stripe
  const sheen = g.createLinearGradient(11, 11, 117, 181);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.18)');
  g.fillStyle = sheen;
  g.fillRect(11, 11, 106, 170);
  // Mystical white crown-eye emblem in center (matching reference!)
  g.strokeStyle = pale ? '#d946ef' : '#ffffff';
  g.fillStyle = pale ? '#d946ef' : '#ffffff';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(64, 102, 24, 0, Math.PI * 2);
  g.stroke();
  // 3 crown points above ring
  g.beginPath();
  g.moveTo(46, 80); g.lineTo(54, 62); g.lineTo(64, 74); g.lineTo(74, 62); g.lineTo(82, 80);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Fortune Teller's Tarot Card Deck ("Колода карт"):
// Single stylized right tan-gloved hand (with periwinkle cuff & hot-pink triangle gem) holding 3 shimmering
// violet-to-pink tarot cards + a hidden left hand that reaches in 3 times during reload to place Card 1, 2, 3
// into her empty right hand!
export function buildCardDeck(thirdPerson = false) {
  const g = new THREE.Group();
  g.name = 'CardDeck';
  const cardTex = createTarotCardTexture(false);
  const shimmerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cardTex || null,
    emissive: new THREE.Color(0xc026d3),
    emissiveIntensity: 0.48,
    roughness: 0.22,
    metalness: 0.25,
  });
  const whiteEdge = new THREE.MeshStandardMaterial({ color: 0xfdf4ff, roughness: 0.3 });
  const tanGlove = new THREE.MeshStandardMaterial({ color: 0xb85d19, roughness: 0.62 });
  const cuffSilver = new THREE.MeshStandardMaterial({ color: 0xb8c8f0, roughness: 0.4 });
  const sleevePeri = new THREE.MeshStandardMaterial({ color: 0x8ea8f2, roughness: 0.5 });
  const pinkGem = new THREE.MeshBasicMaterial({ color: 0xff1e8e, toneMapped: false });

  if (!thirdPerson) {
    // Stylized 1P right hand (tan glove + flared silver-periwinkle cuff + hot-pink triangle + ribbed sleeve)
    const rHand = new THREE.Group();
    piece(rHand, new THREE.BoxGeometry(0.088, 0.056, 0.115), tanGlove, [0, -0.068, -0.015]);
    // Curved tan thumb & fingers cradling the cards
    piece(rHand, new THREE.BoxGeometry(0.024, 0.055, 0.032), tanGlove, [-0.048, -0.048, 0.025], [0.25, 0, 0.35]);
    piece(rHand, new THREE.BoxGeometry(0.075, 0.026, 0.048), tanGlove, [0.005, -0.052, 0.048], [-0.35, 0, 0]);
    // Flared cuff + hot-pink triangle gem + periwinkle sleeve
    piece(rHand, new THREE.CylinderGeometry(0.056, 0.066, 0.085, 12), cuffSilver, [0.005, -0.082, -0.105], [Math.PI / 2, 0, 0]);
    piece(rHand, new THREE.ConeGeometry(0.036, 0.058, 3), pinkGem, [0.048, -0.054, -0.105], [Math.PI / 2, 0, -0.5]);
    piece(rHand, new THREE.CylinderGeometry(0.050, 0.054, 0.22, 10), sleevePeri, [0.015, -0.105, -0.24], [Math.PI / 2 + 0.12, 0, 0]);
    g.add(rHand);
  }

  const makeOneCard = (tiltZ, offX, offY, offZ) => {
    const cg = new THREE.Group();
    cg.position.set(offX, offY, offZ);
    cg.rotation.set(-0.20, 0, tiltZ);
    const mats = [whiteEdge, whiteEdge, whiteEdge, whiteEdge, shimmerMat, shimmerMat];
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.152, 0.009), mats);
    cg.add(m);
    return cg;
  };

  const fanGroup = new THREE.Group();
  const c1 = makeOneCard(0.28, -0.062, 0.014, 0.036);
  const c2 = makeOneCard(0.0, 0.0, 0.030, 0.054);
  const c3 = makeOneCard(-0.28, 0.062, 0.014, 0.072);
  fanGroup.add(c1, c2, c3);
  g.add(fanGroup);

  // Left tan-gloved reload hand holding a shimmering card — reaches in from the LEFT (+X in 180°-rotated VM space!)
  // 3 times during reload to place Card 1, 2, 3 into her empty right hand!
  const leftReloadHand = new THREE.Group();
  leftReloadHand.visible = false;
  if (!thirdPerson) {
    piece(leftReloadHand, new THREE.BoxGeometry(0.082, 0.052, 0.105), tanGlove, [0.04, -0.03, -0.01], [0, -0.35, 0.18]);
    piece(leftReloadHand, new THREE.CylinderGeometry(0.052, 0.060, 0.080, 10), cuffSilver, [0.11, -0.05, -0.07], [Math.PI / 2, -0.45, 0]);
    piece(leftReloadHand, new THREE.ConeGeometry(0.032, 0.050, 3), pinkGem, [0.12, -0.02, -0.07], [Math.PI / 2, -0.45, 0]);
    piece(leftReloadHand, new THREE.CylinderGeometry(0.046, 0.050, 0.20, 10), sleevePeri, [0.20, -0.08, -0.15], [Math.PI / 2, -0.55, 0]);
    const drawCard = makeOneCard(0.15, -0.02, 0.03, 0.04);
    leftReloadHand.add(drawCard);
    g.userData.drawCard = drawCard;
  }
  g.add(leftReloadHand);

  g.userData.fanGroup = fanGroup;
  g.userData.fanCards = [c1, c2, c3];
  g.userData.leftReloadHand = leftReloadHand;
  g.userData.shimmerMat = shimmerMat;
  return g;
}

// Brock's Iconic 4-Barrel Shoulder Rocket Launcher ("Ракетница"):
// Boxy silver-grey housing, dark chamfered muzzle face with center X-bolt, 4 individual red rocket warheads
// (that visibly deplete per shot & reload back in!), side blue/red control panel, red pistol grip,
// and an oversized glowing orange-gold Mega-Rocket overlay when Q (Мегаракета) is loaded!
export function buildRocketLauncher(thirdPerson = false) {
  const g = new THREE.Group();
  g.name = 'BrockRocketLauncher';
  const silver = new THREE.MeshStandardMaterial({ color: 0x9aa8bd, roughness: 0.34, metalness: 0.45 });
  const silverLight = new THREE.MeshStandardMaterial({ color: 0xc2cfe0, roughness: 0.28, metalness: 0.42 });
  const darkFace = new THREE.MeshStandardMaterial({ color: 0x2a3346, roughness: 0.55, metalness: 0.35 });
  const darkBolt = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.5 });
  const sideBlue = new THREE.MeshStandardMaterial({ color: 0x2c4278, roughness: 0.48, metalness: 0.25 });
  const redWarhead = new THREE.MeshStandardMaterial({ color: 0xe62946, emissive: 0x5c0c1a, emissiveIntensity: 0.22, roughness: 0.32, metalness: 0.15 });
  const redGrip = new THREE.MeshStandardMaterial({ color: 0xd92644, roughness: 0.5 });
  const megaMat = new THREE.MeshStandardMaterial({
    color: 0xff7b1a,
    emissive: 0xff4500,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.2,
  });
  const megaRingMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.88, toneMapped: false });

  // Main boxy launcher body (+Z is forward in weapon local space, rotated 180 deg in 1P VM)
  piece(g, new THREE.BoxGeometry(0.24, 0.24, 0.62), silver, [0, 0.04, 0.02]);
  // Top & side chamfered highlight plates
  piece(g, new THREE.BoxGeometry(0.21, 0.028, 0.58), silverLight, [0, 0.165, 0.02]);
  // Front recessed dark chamber housing
  piece(g, new THREE.BoxGeometry(0.215, 0.215, 0.03), darkFace, [0, 0.04, 0.325]);
  // Rear exhaust port & metal rim
  piece(g, new THREE.BoxGeometry(0.20, 0.20, 0.04), darkFace, [0, 0.04, -0.295]);
  piece(g, new THREE.CylinderGeometry(0.068, 0.075, 0.06, 12), darkBolt, [0, 0.04, -0.32], [Math.PI / 2, 0, 0]);

  // Center black 'X' cross bolt between the 4 barrels (matching reference!)
  piece(g, new THREE.BoxGeometry(0.068, 0.018, 0.024), darkBolt, [0, 0.04, 0.345], [0, 0, Math.PI / 4]);
  piece(g, new THREE.BoxGeometry(0.068, 0.018, 0.024), darkBolt, [0, 0.04, 0.345], [0, 0, -Math.PI / 4]);

  // 4 individual rocket warhead cones in 2x2 chamber grid
  const warheads = [];
  const chamberOffsets = [
    [-0.055, 0.095],
    [0.055, 0.095],
    [-0.055, -0.015],
    [0.055, -0.015],
  ];
  for (const [cx, cy] of chamberOffsets) {
    // Barrel socket ring
    piece(g, new THREE.CylinderGeometry(0.048, 0.048, 0.03, 12), darkBolt, [cx, cy, 0.335], [Math.PI / 2, 0, 0]);
    // Red rounded rocket warhead protruding from chamber
    const wh = new THREE.Group();
    wh.position.set(cx, cy, 0.34);
    piece(wh, new THREE.CylinderGeometry(0.039, 0.041, 0.045, 12), redWarhead, [0, 0, 0.01], [Math.PI / 2, 0, 0]);
    piece(wh, new THREE.SphereGeometry(0.039, 12, 10), redWarhead, [0, 0, 0.032], null, [1, 1, 1.18]);
    g.add(wh);
    warheads.push(wh);
  }

  // Side accent blue plate + 2 red vent buttons on BOTH sides (matching reference!)
  for (const s of [-1, 1]) {
    piece(g, new THREE.BoxGeometry(0.024, 0.145, 0.24), sideBlue, [s * 0.125, 0.04, 0.16]);
    piece(g, new THREE.CylinderGeometry(0.034, 0.034, 0.026, 12), redWarhead, [s * 0.138, 0.065, 0.21], [0, 0, Math.PI / 2]);
    piece(g, new THREE.CylinderGeometry(0.034, 0.034, 0.026, 12), redWarhead, [s * 0.138, 0.015, 0.11], [0, 0, Math.PI / 2]);
  }

  // Lower mount block & red grip handle
  piece(g, new THREE.BoxGeometry(0.11, 0.065, 0.13), silver, [0, -0.095, 0.14]);
  piece(g, new THREE.CylinderGeometry(0.032, 0.036, 0.13, 10), redGrip, [0, -0.17, 0.13], [0.18, 0, 0]);
  piece(g, new THREE.SphereGeometry(0.044, 10, 8), redGrip, [0, -0.225, 0.12]);

  // Mega-Rocket loaded visual (glowing oversized orange-gold warhead + pulse ring when Q is active!)
  const megaVisual = new THREE.Group();
  megaVisual.position.set(0, 0.04, 0.38);
  piece(megaVisual, new THREE.CylinderGeometry(0.072, 0.088, 0.12, 14), megaMat, [0, 0, 0.02], [Math.PI / 2, 0, 0]);
  piece(megaVisual, new THREE.ConeGeometry(0.072, 0.12, 14), megaMat, [0, 0, 0.14], [Math.PI / 2, 0, 0]);
  const mRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.016, 8, 22), megaRingMat);
  mRing.position.z = 0.03;
  mRing.raycast = () => {};
  megaVisual.add(mRing);
  megaVisual.visible = false;
  g.add(megaVisual);

  if (!thirdPerson) {
    // Dark-skinned hand & white/blue sleeve gripping the bottom launcher handle in 1P view
    const skin = new THREE.MeshStandardMaterial({ color: 0x8a5233, roughness: 0.65 });
    const sleeve = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
    piece(g, new THREE.SphereGeometry(0.052, 10, 8), skin, [0, -0.18, 0.11], null, [1.1, 0.9, 1.1]);
    piece(g, new THREE.CylinderGeometry(0.046, 0.052, 0.22, 10), skin, [-0.04, -0.26, 0.01], [1.1, 0, -0.25]);
    piece(g, new THREE.CylinderGeometry(0.058, 0.062, 0.12, 10), sleeve, [-0.08, -0.34, -0.09], [1.1, 0, -0.25]);
  }

  g.userData.warheads = warheads;
  g.userData.megaVisual = megaVisual;
  g.userData.megaRing = mRing;
  return g;
}
