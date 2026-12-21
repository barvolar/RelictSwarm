import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('offline and portal releases embed the complete Arctic atlas',()=>{
 for(const channel of ['','playgama/','crazygames/','yandex/']){
  const html=read('dist/'+channel+'index.html');
  const atlas=JSON.parse(html.match(/const arcticUrls = (.+);/)[1]);
  for(const name of ['hero','tech','bugs','base','ice']){
   const expected=fs.readFileSync(new URL('../assets/arctic/'+name+'.webp',import.meta.url));
   assert.equal(atlas[name]==='data:image/webp;base64,'+expected.toString('base64'),true,name);
  }
 }
});

test('MK2 art stays independent from all five aiming directions and every weapon family',()=>{
 let depth=0,stamps=0,fills=0,rotations=[];
 const ctx=new Proxy({
  drawImage(img,...args){assert.ok(img.naturalWidth);assert.ok(args.every(Number.isFinite));stamps++},
  save(){depth++},restore(){depth--;assert.ok(depth>=0)},
  rotate(r){assert.ok(Number.isFinite(r));rotations.push(r)},
  fill(){fills++},createLinearGradient(){return {addColorStop(){}}},
  createRadialGradient(){return {addColorStop(){}}}
 },{get:(o,k)=>o[k]??(()=>{})});
 const context=vm.createContext({
  cx:ctx,ambient:4,TAU:Math.PI*2,S:{t:3,player:{x:1,y:0}},BLUE:'#99bbff',RED:'#ffaabb',AMBER:'#ffba00',TEAL:'#00ffff',
  document:{createElement:()=>({getContext:()=>ctx,naturalWidth:627})},
  renderSimplifyEnemies:()=>false,renderGlowFactor:()=>1,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),
  wm:()=>0,chooseCombatTarget:()=>null
 });
 const files=['10-data/world/enemies','10-data/world/fusions','10-data/weapons/catalog','20-core/state/skins',
  ...['primitives','skin-cosmetics','arsenal','arctic','robot','enemies','drones'].map(f=>'70-render/layers/'+f)];
 vm.runInContext(files.map(f=>read('src/modules/'+f+'.js')).join('\n')+`
 for(const id of ['ice','hero','bugs','base','tech'])arcticArt[id]={naturalWidth:768,width:768};
 globalThis.game={SKINS,ENEMY,DRONES,drawDrone,drawEnemy,paint:skin=>{
 skinVisualOverride=skin;drawRobot({x:0,y:0,dx:1,dy:0,moving:true});}};
 `,context);
 const {SKINS,ENEMY,DRONES,drawDrone,drawEnemy,paint}=context.game;
 assert.equal(Object.keys(SKINS).length,32);assert.equal(Object.keys(ENEMY).length,13);
 assert.equal(Object.keys(DRONES).length,36);
 for(const skin of Object.values(SKINS))paint(skin);
 for(const [id,meta] of Object.entries(ENEMY)){
  const before=stamps;
  drawEnemy({id,x:0,y:0,t:1,seed:1,r:meta.rad,elite:meta.rad>50,hp:3,maxHp:10,hit:1});
  assert.ok(stamps>before,id);
 }
 let i=0;
 for(const id of Object.keys(DRONES)){
  const angle=i%5*2*Math.PI/5,before=fills;
  rotations=[];
  drawDrone({x:0,y:0},{id,lvl:2,flash:.1,aimUntil:4,aimX:Math.cos(angle),aimY:Math.sin(angle)},i++);
  assert.ok(Math.abs(Math.cos(rotations[0]-angle-Math.PI/2)-1)<1e-6,id);
  assert.ok(fills>before,id);assert.equal(depth,0,id);
 }
});
