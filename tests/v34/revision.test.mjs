import assert from 'node:assert/strict';
import * as THREE from 'three';
import { HEROES, SPECIAL_HEROES } from '../../src/roster.js';
import { createSoloAgents } from '../../src/solo-agents.js';
import { targetVisibleToTeam, createTacticalMap } from '../../src/tactical-map.js';

const emptyNode=()=>({style:{},setAttribute(){},textContent:'',visible:true});
globalThis.document = {
  createElement(tag) {
    if(tag==='canvas')return {width:0,height:0,getContext(){return {fillStyle:'',createRadialGradient(){return {addColorStop(){}}},fillRect(){}}}};
    return emptyNode();
  }, body:{appendChild(){}}
};
const scene = new THREE.Scene(), camera=new THREE.PerspectiveCamera();
camera.position.set(0,1.7,0);
const createBot=(team,x,z)=>{
  const g=new THREE.Group();g.position.set(x,0,z);
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.5),new THREE.MeshBasicMaterial());
  g.add(mesh);scene.add(g);
  return {g,alive:true,team,confusionTime:0};
};
const inside=createBot('red',5,0), outside=createBot('red',18,0), ally=createBot('blue',1,1);
const bots=[inside,outside,ally];
const solo=createSoloAgents({scene,camera,bots});
assert.equal(HEROES.milli.duration,5.5);
assert.match(HEROES.milli.description,/9\.24 м/);
assert.equal(solo.smoke(),true);
assert.equal(solo.inspect().smokeRadius,9.24);
solo.update(.1);
assert.equal(solo.inspect().xrayCount,1,'entering smoke reveals enemy for 1 s');
assert.equal(solo.canXray(inside),true);
assert.equal(solo.canXray(outside),false);
assert.equal(solo.canXray(ally),false);
solo.update(1.0);
assert.equal(solo.canXray(inside),false,'1 s reveal expires while staying inside');
// Exiting smoke triggers another 1 s reveal!
inside.g.position.set(14,0,0);
solo.update(.1);
assert.equal(solo.canXray(inside),true,'exiting smoke triggers 1 s reveal');
inside.g.position.set(5,0,0);
solo.update(1.0);
assert(solo.obscure(new THREE.Vector3(30,1.7,0),camera.position),'hollow smoke obscures sight crossing shell');
assert(!solo.obscure(new THREE.Vector3(2,1.7,0),camera.position),'hollow smoke is clear inside');
assert.equal(solo.mask(),1,'mask hits only enemies within 17.6 metres');
solo.update(.1);
// The marked enemy is visually disguised, but the caster is NOT: friendlies keep their original appearance.
assert.equal(inside.confusionTime,19.9);
assert.equal(inside.disguise.visible,true);
assert.equal(ally.disguise,undefined);
assert.equal(ally.g.children[0].visible,true,'own allies unaffected by caster illusion');
assert.equal(outside.disguise,undefined);
solo.update(20);
assert.equal(inside.confusionTime,0);
assert.equal(inside.g.children[0].visible,true);
assert.equal(inside.disguise.visible,false);

const O=(x,z)=>new THREE.Vector3(x,1.7,z);
const playerView=[{pos:O(0,0),yaw:0,range:45,fov:120,forwardSign:-1,alive:true}];
assert(targetVisibleToTeam(O(0,-20),playerView,()=>false),'visible enemy in the first-person camera cone');
assert(!targetVisibleToTeam(O(0,20),playerView,()=>false),'enemy behind the player is unknown');
assert(!targetVisibleToTeam(O(0,-20),playerView,()=>true),'occlusion suppresses all enemy contacts');
assert(!targetVisibleToTeam(O(0,-46),playerView,()=>false),'outside view range is unknown');
const teamView=[...playerView,{pos:O(2,0),yaw:0,range:30,fov:145,forwardSign:1,alive:true}];
assert(targetVisibleToTeam(O(2,20),teamView,()=>false),'sighting by an allied bot is shared');
assert(!targetVisibleToTeam(O(2,20),teamView,()=>true),'allies cannot see through solid obstacles');
assert(!SPECIAL_HEROES.includes('milli')&&!SPECIAL_HEROES.includes('6luX4'),'multiplayer abilities unchanged');

const wrapper={style:{}},calls=[];
const ctx = new Proxy({save(){},restore(){},beginPath(){},arc(){},clip(){},fillRect(){calls.push('draw');},clearRect(){},stroke(){},moveTo(){},lineTo(){},fill(){},translate(){},rotate(){},closePath(){},fillText(){}},{set(obj,k,v){obj[k]=v;return true;}});
const radar=createTacticalMap({width:240,height:240,getContext(){return ctx;}},wrapper);
radar.setEnabled(true);
radar.draw({player:O(0,0),yaw:Math.PI,range:45,allies:[{x:1,z:2}],enemies:[{x:0,z:-9}]});
assert(calls.length>5,'radar renders terrain and the permitted contacts');
radar.setEnabled(false);
assert.equal(wrapper.style.display,'none');
console.log('PASS: v34 radius x1.5; smoke-only x-ray; solo caster unaffected; allied intel LOS and FOV; minimap rendering; vanilla multiplayer roster.');
