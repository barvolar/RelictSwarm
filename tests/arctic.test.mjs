import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('offline and portal releases embed the complete Arctic atlas',()=>{
 for(const channel of ['','playgama/','crazygames/','yandex/']){
  const html=read('dist/'+channel+'index.html');
  const atlas=JSON.parse(html.match(/const arcticUrls = (.+);/)[1]);
  for(const name of ['hero','tech','bugs','base','ice','flame','blast']){
   const expected=fs.readFileSync(new URL('../assets/arctic/'+name+'.webp',import.meta.url));
   assert.equal(atlas[name]==='data:image/webp;base64,'+expected.toString('base64'),true,name);
  }
 }
});

test('MK2 art stays independent from all five aiming directions and every weapon family',()=>{
 let depth=0,stamps=0,fills=0,rotations=[];
 const ctx=new Proxy({
  drawImage(img,...args){assert.ok(img.naturalWidth||img.width);assert.ok(args.every(Number.isFinite));stamps++},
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
 context.renderSimplifyEnemies=()=>true;
 for(const id of ['scarab','hunter','brute','sentry','hive','phantom']){
  const before=stamps;
  drawEnemy({id,x:0,y:0,t:1,seed:1,r:ENEMY[id].rad,hp:3,maxHp:10,hit:1});
  assert.equal(stamps-before,1,id+' must use one Arctic sprite on low settings');
  assert.equal(depth,0);
 }
 context.renderSimplifyEnemies=()=>false;
 let i=0;
 for(const id of Object.keys(DRONES)){
  const angle=i%5*2*Math.PI/5,before=fills;
  rotations=[];
  drawDrone({x:0,y:0},{id,lvl:2,flash:.1,aimUntil:4,aimX:Math.cos(angle),aimY:Math.sin(angle)},i++);
  if(['saw','fusion_thermal','fusion_tesla','fusion_frostblade','fusion_magnetblade'].includes(id)){
   const start=rotations[0];
   context.S.t+=.05;
   rotations=[];
   context.weaponTarget=()=>{throw Error('rotor should not acquire a target')};
   drawDrone({x:4,y:3},{id,lvl:2,flash:0},i);
   assert.ok(Math.abs(rotations[0]-start-.42)<1e-6,id);
   delete context.weaponTarget;
   context.S.t=3;
  }else assert.ok(Math.abs(Math.cos(rotations[0]-angle-Math.PI/2)-1)<1e-6,id);
  assert.ok(fills>before,id);assert.equal(depth,0,id);
 }
});

test('plasma, fire and all missile skins render without changing combat state',()=>{
 let depth=0,frames=0;
 const cx=new Proxy({
  save(){depth++},restore(){depth--},
  createRadialGradient(){return {addColorStop(){}}},
  drawImage(img,x,y,w,h){assert.ok(x>=0&&x+w<=1152&&y>=0&&y+h<=720);frames++}
 },{get:(o,k)=>o[k]??(()=>{})});
 const ctx=vm.createContext({cx,ambient:1,TAU:Math.PI*2,arcticArt:{flame:{}},iceReady:()=>true,
  clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),renderGlowFactor:()=>1});
 vm.runInContext(['primitives','projectile-effects'].map(f=>read('src/modules/70-render/layers/'+f+'.js')).join('\n'),ctx);
 for(const lite of [false,true]){
  const field=Object.freeze({x:1,y:2,r:67,life:1.75,source:'plasma',fire:true});
  ctx.drawPlasmaField(field,lite);
  for(const hybrid of [undefined,'starfall','predator','napalm']){
   const b={x:50,y:10,life:2,hybrid,vy:1,vx:4};
   for(let j=0;j<20;j++){
    ctx.ambient+=.02;b.x+=3;
    const before={...b};ctx.drawRocket(b,lite);assert.deepEqual(b,before);
   }
  }
  for(let i=0;i<30;i++){
   ctx.ambient+=1/36;
   ctx.drawFireJet({x:0,y:0,ang:0,length:205,half:Math.PI/9,life:.2,max:.35},null,lite);
  }
  assert.equal(depth,0);
 }
 assert.equal(frames,60);
});

test('Arctic perimeter has a single shared reactor and two connected pipes at every corner',()=>{
 const stations=[],pipes=[],stack=[];
 let x=0,y=0;
 const ctx=vm.createContext({
  ambient:1,glow(){},cx:{
   save(){stack.push([x,y])},restore(){[x,y]=stack.pop()},translate(a,b){x+=a;y+=b},rotate(){}
  },
  station:kind=>stations.push({x,y,kind}),pipe:()=>pipes.push({x,y})
 });
 vm.runInContext(read('src/modules/70-render/layers/arctic.js')+
  '\niceStation=station;stamp=pipe;icePerimeter(-2150,-2150,4300,4300)',ctx);
 assert.equal(stations.length,48);assert.equal(pipes.length,48);
 for(const dx of [-1,1])for(const dy of [-1,1]){
  const X=1900*dx,Y=1900*dy;
  assert.deepEqual(stations.filter(p=>p.x===X&&p.y===Y),[{x:X,y:Y,kind:0}]);
  assert.equal(pipes.filter(p=>p.x===X&&Math.abs(Y-p.y)<165).length,1);
  assert.equal(pipes.filter(p=>p.y===Y&&Math.abs(X-p.x)<165).length,1);
 }
 for(const p of pipes){
  assert.equal(stations.filter(s=>Math.abs(Math.hypot(s.x-p.x,s.y-p.y)-1900/12)<.001).length,2);
 }
});
