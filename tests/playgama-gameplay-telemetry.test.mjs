import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../src/modules/60-analytics/playgama-gameplay.js',import.meta.url),'utf8');
function harness(){
 const sent=[],listeners={};
 const bridge={device:{type:'mobile'},analytics:{send(name,data){sent.push({name,data})}}};
 const window={bridge,RelicPlatform:{provider:'playgama'},addEventListener(name,fn){listeners[name]=fn}};
 const context=vm.createContext({window,document:{},trainingMode:false,DRONES:{pulse:{},saw:{},cryo:{}},
  balR:n=>Math.round(n*10)/10,console,Date,Math,Number,Object,Set});
 vm.runInContext('let S={t:0,lvl:1,threat:1,drones:[{id:"pulse",lvl:1}],enemy:[],dead:false};let bal={weaponStats:Object.create(null)};',context);
 vm.runInContext(source,context);
 return {context,sent,listeners,run(code){return vm.runInContext(code,context)}};
}
test('weapon totals use actual post-cap damage, preserve direct and indirect sources, and split run stages',()=>{
 const h=harness();
 h.run("relictAcquire('saw',1);relictHit({elite:false},7,{},'saw');relictHit({elite:true},4,{indirect:true},'saw');S.t=320;relictHit({elite:false},3,{},'saw');S.t=650;relictHit({elite:true},2,{},'saw');relictRelease('saw');relictRunFinish('defeat')");
 const summary=h.sent.find(x=>x.name==='weapon_saw_summary')?.data;
 assert.ok(summary);
 assert.equal(summary.hits,4);
 assert.equal(summary.direct_regular,10);
 assert.equal(summary.direct_boss,2);
 assert.equal(summary.indirect_boss,4);
 assert.equal(summary.damage_early,11);
 assert.equal(summary.damage_middle,3);
 assert.equal(summary.damage_late,2);
 assert.equal(summary.owned_sec,650);
 assert.equal(summary.balance_version,'0.10.15-online-test');
 assert.equal(summary.device_type,'mobile');
 for(const value of Object.values(summary))assert.ok(['string','number','boolean'].includes(typeof value));
});
test('damage hook credits only HP actually removed after boss limits and overkill',()=>{
 const h=harness();
 const events=fs.readFileSync(new URL('../src/modules/60-analytics/balance/events.js',import.meta.url),'utf8');
 const damage=fs.readFileSync(new URL('../src/modules/40-game/entities/damage-status.js',import.meta.url),'utf8');
 Object.assign(h.context,{calculateBossDamage:(e,n)=>({damage:Math.min(n,6),damageSecondAt:0,damageSecond:0,
  blockedByHitCap:0,blockedByShield:0,blockedByDpsCap:0,blockedTotal:0}),
  tacticModifyDamage:(e,n)=>n,tacticOnEnemyHit:()=>{},sfx:()=>{},floatNum:()=>{},killEnemy:()=>{},burst:()=>{},rand:()=>0});
 h.run("bal.totals={damageToBoss:0,damageToOthers:0,bossDamageBlocked:0};bal.bosses=[];S.critChance=0;S.critMultiplier=1.5;S.playerDmg=1");
 vm.runInContext(events,h.context);
 vm.runInContext(damage,h.context);
 h.run("relictAcquire('saw',1);hurtEnemy({hp:4,maxHp:4,elite:false},100,{source:'saw'});hurtEnemy({hp:5,maxHp:5,elite:true},100,{source:'saw'});relictRunFinish('defeat')");
 const summary=h.sent.find(x=>x.name==='weapon_saw_summary').data;
 assert.equal(summary.direct_regular,4);
 assert.equal(summary.direct_boss,5);
 assert.equal(summary.hits,2);
});
test('freeze counts unique enemies and accumulates only the observed frozen duration',()=>{
 const h=harness();
 h.run("relictAcquire('cryo',1);let e={elite:false};relictFreezeStart(e,'cryo');S.t=.4;relictFreezeEnd(e);S.t=4;relictFreezeStart(e,'cryo');S.t=4.85;relictFreezeEnd(e);relictRunFinish('defeat')");
 const summary=h.sent.find(x=>x.name==='weapon_cryo_summary')?.data;
 assert.equal(summary.frozen_enemies,1);
 assert.ok(Math.abs(summary.freeze_sec-1.25)<=.1);
});
test('unfinished runs have bounded progress checkpoints without inventing a session id',()=>{
 const h=harness();
 h.run("relictRunStart();S.t=605;relictRunTick(.016)");
 const checkpoints=h.sent.filter(x=>x.name==='run_checkpoint');
 assert.deepEqual(checkpoints.map(x=>x.data.duration_sec),[60,180,360,600]);
 assert.ok(h.sent.every(x=>!Object.hasOwn(x.data,'session_id')));
 h.listeners.pagehide();
 assert.equal(h.sent.at(-1).name,'run_interrupted');
});
test('performance samples are aggregated for about 30 active seconds and contain the required flat fields',()=>{
 const h=harness();
 for(let i=0;i<32;i++)h.run("relictPerfSecond({fps:60},Array(60).fill(1000/60))");
 const samples=h.sent.filter(x=>x.name==='performance_sample');
 assert.equal(samples.length,1);
 const data=samples[0].data;
 for(const field of ['target_fps','window_ms','active_ms','frame_count','fps_avg','fps_p10',
  'frame_time_p50_ms','frame_time_p95_ms','frame_time_p99_ms','frame_time_max_ms',
  'frames_over_50ms','frames_over_100ms','frames_over_250ms','frames_over_500ms','frames_over_1000ms'])
  assert.equal(typeof data[field],'number',field);
 assert.equal(data.target_fps,60);
 assert.equal(data.frames_over_50ms,0);
});
test('non-Playgama builds do not emit Bridge telemetry',()=>{
 const h=harness();
 h.context.window.RelicPlatform.provider='web';
 h.run("relictRunStart();relictAdFailure('interstitial','sdk_failed')");
 assert.equal(h.sent.length,0);
});
