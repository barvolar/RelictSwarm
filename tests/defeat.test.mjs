import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../src/modules/'+p+'.js',import.meta.url),'utf8');

function session(){
 const nodes={},sounds=[];
 const ctx=vm.createContext({
  S:{player:{x:1,y:2,hp:3,inv:0},t:42,kills:5,score:520,lvl:4,shards:3,drones:[],hybrids:[]},
  mode:'playing',save:{runs:0,wins:0,best:0,shards:0,threatUnlocked:1},
  BASE_WEAPONS:['pulse'],tacticLanguage:en=>en,
  trainingMode:false,touching:false,shake:0,RED:'red',musicPreviewMode:null,
  $:id=>nodes[id]??={classList:{add(){},toggle(_,hidden){nodes[id].hidden=hidden}}},
  nodes,sounds,window:{RelicPlatform:{syncGameplay(){},showInterstitial(){ctx.ads++}}},
  ads:0,writes:0,persist(){ctx.writes++},sfx:id=>sounds.push(id),
  tacticAbsorbHit:()=>false,balPlayerHit(){},tacticPlayerDamaged(){},burst(){},floatNum(){},
  resetFloatingJoy(){},stopFlameStream(){},silenceMaintainedLoops(){},perfShow(){},syncMusic(){},
  balFinalize(){},showPlayMenu(){},start(){ctx.restarted=true},menu(){ctx.menuOpened=true},clamp:(v,a,b)=>Math.max(a,Math.min(v,b))
 });
 for(const p of ['10-data/world/progression','50-ui/pages/campaign','40-game/training/simulation','40-game/lifecycle/finish','40-game/entities/player-progression','70-render/layers/defeat'])vm.runInContext(read(p),ctx);
 vm.runInContext("S.sortie={mission:HANGAR_MISSIONS[0],scrap:10,cell:5};",ctx);
 return ctx;
}
test('lethal damage saves immediately, then reveals a single result after the scene',()=>{
 const g=session();g.hitPlayer(10,0,0);
 assert.equal(g.mode,'dying');assert.equal(g.nodes.modal.hidden,true);
 assert.equal(g.save.shards,0);assert.equal(g.save.campaign.scrap,0);assert.equal(g.writes,1);
 g.finish(false);g.advanceDefeat(.42);assert.equal(g.sounds.includes('explosion'),false);
 g.advanceDefeat(.02);g.advanceDefeat(1.95);
 assert.equal(g.ads,0);assert.equal(g.mode,'dying');assert.equal(g.S.t,42);
 g.advanceDefeat(.02);g.advanceDefeat(1);
 assert.equal(g.mode,'end');assert.equal(g.nodes.modal.hidden,false);
 assert.equal(g.sounds.filter(x=>x==='explosion').length,1);
 assert.equal(g.ads,1);assert.equal(g.writes,1);assert.equal(g.save.runs,1);
 assert.match(g.nodes.modalContent.innerHTML,/00:42/);
 g.nodes.againBtn.onclick();assert.equal(g.restarted,true);
});
test('victory and give-up bypass the defeat animation',()=>{
 for(const win of [true,false]){
  const g=session();g.finish(win,!win);
  assert.equal(g.mode,'end');assert.equal(g.S.defeatScene,undefined);
  g.nodes.hangarBtn.onclick();assert.equal(g.menuOpened,true);
 }
});
test('retreat moves visual poses only and nearby bosses recoil less',()=>{
 const g=session(),e=Object.freeze({x:41,y:2,seed:3,spd:90});
 const pose=(enemy,t)=>g.retreatPose(enemy,g.S.player,t);
 assert.equal(pose(e,.3).x,41);assert.ok(pose(e,1).x>pose({...e,elite:true},1).x);
 assert.ok(Math.abs(pose(e,2).turn)>2);assert.equal(e.x,41);
});
