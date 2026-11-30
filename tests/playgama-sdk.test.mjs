import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,root),'utf8');
const adapter=read('src/platform/platform-bridge.js');
const flush=async()=>{await new Promise(resolve=>setImmediate(resolve))};

function harness(){
 const calls=[],listeners={},events={};
 const sdk={
  EVENT_NAME:{
   PAUSE_STATE_CHANGED:'pause',
   AUDIO_STATE_CHANGED:'audio',
   REWARDED_STATE_CHANGED:'rewarded',
   INTERSTITIAL_STATE_CHANGED:'interstitial'
  },
  platform:{
   language:'ru',isAudioEnabled:true,isPaused:false,
   on(event,handler){listeners[event]=handler},
   sendMessage(message){calls.push(['message',message])}
  },
  advertisement:{
   isInterstitialSupported:true,isRewardedSupported:true,
   on(event,handler){listeners[event]=handler},
   showInterstitial(slot){calls.push(['interstitial',slot])},
   showRewarded(slot){calls.push(['rewarded',slot])}
  },
  storage:{
   set(keys,values){calls.push(['storage',keys,values]);return Promise.resolve()}
  }
 };
 const window={RELICT_PLATFORM:'playgama',RelicPlaygamaData:{relictSwarm_v01_save:'{"runs":2}'},bridge:sdk,RelicPlaygamaProgress:{status:'loaded',write:async value=>sdk.storage.set(['relictSwarm_v01_save'],[value])}};
 const document={hidden:false,addEventListener(type,handler){events[type]=handler}};
 const localStorage={getItem(){throw Error('No browser storage allowed')},setItem(){throw Error('No browser storage allowed')}};
 vm.runInNewContext(adapter,{window,document,localStorage,Promise,console,setTimeout},{timeout:3000});
 return {sdk,window,document,calls,listeners,api:window.RelicPlatform};
}

test('bootstrap initializes and loads all persistent keys before the game can run',async()=>{
 const calls=[];
 const keys=['relictSwarm_v01_save','relictSwarm_audio_v1','relictswarm_render_quality','relictswarm_orientation_v1','relictswarm_ui_locale_v1','relictswarm_mobile_scale_v1','relictSwarm_v01_save_backup','relictSwarm_v01_save_previous'];
 const sdk={initialize:async()=>{calls.push('initialize')},storage:{get:async(items,tryParseJson=true)=>{
  calls.push('get');assert.equal(tryParseJson,false,'JSON saves must be read without implicit SDK parsing');assert.deepEqual(Array.from(items),keys);return ['{"runs":3}',null,'minimal','portrait','ru','{"landscape":{"world":35,"hud":80}}',null,null];
 }}};
 const window={bridge:sdk};
 vm.runInNewContext(read('src/platform/playgama-bootstrap.js'),{window,bridge:sdk,Promise,Error},{timeout:3000});
 await window.RelicPlaygamaBoot;
 assert.deepEqual(calls,['initialize','get']);
 assert.equal(window.RELICT_PLATFORM,'playgama');
 assert.equal(window.RelicPlaygamaData.relictSwarm_v01_save,'{"runs":3}');
 assert.equal(window.RelicPlaygamaData.relictswarm_render_quality,'minimal');
 assert.equal(window.RelicPlaygamaData.relictSwarm_audio_v1,null);
 assert.equal(window.RelicPlaygamaData.relictswarm_orientation_v1,'portrait');
 assert.equal(window.RelicPlaygamaData.relictswarm_ui_locale_v1,'ru');
 assert.equal(JSON.parse(window.RelicPlaygamaData.relictswarm_mobile_scale_v1).landscape.world,35);
});

test('Playgama adapter uses Bridge Storage, batches writes and sends game_ready once',async()=>{
 const h=harness();
 assert.equal(h.api.provider,'playgama');
 assert.equal(h.api.language,'ru');
 assert.equal(h.api.readStored('relictSwarm_v01_save'),'{"runs":2}');
 assert.equal(h.api.readStored('missing'),null);
 h.api.writeStored('relictSwarm_v01_save','{"runs":4}');
 h.api.writeStored('relictswarm_render_quality','low');
 await flush();
 const write=h.calls.find(e=>e[0]==='storage');
 assert.ok(write);
 assert.deepEqual(Array.from(write[1]),['relictSwarm_v01_save']);
 assert.deepEqual(Array.from(write[2]),['{"runs":4}']);
 assert.ok(h.calls.some(e=>e[0]==='storage'&&e[1][0]==='relictswarm_render_quality'&&e[2][0]==='low'));
 assert.equal(h.window.RelicPlaygamaData.relictSwarm_v01_save,'{"runs":4}');
 h.api.ready();h.api.ready();
 assert.equal(h.calls.filter(e=>e[0]==='message'&&e[1]==='game_ready').length,1);
 h.api.showInterstitial();
 assert.ok(h.calls.some(e=>e[0]==='interstitial'&&e[1]==='run_end'));
});

test('rewarded ad grants only when rewarded, not on closed or failed',()=>{
 const h=harness();
 let awarded=0;
 assert.equal(h.api.showRewarded(()=>awarded++),true);
 assert.equal(h.api.showRewarded(()=>awarded++),false,'one ad at a time');
 h.listeners.rewarded('closed');
 assert.equal(awarded,0);
 assert.equal(h.api.showRewarded(()=>awarded++),true);
 h.listeners.rewarded('rewarded');
 h.listeners.rewarded('rewarded');
 assert.equal(awarded,1);
});

test('host pause and audio states reach game handlers',()=>{
 const h=harness();
 const seen=[];
 h.api.attachGameHandlers({pause:()=>seen.push('pause'),resume:()=>seen.push('resume'),audioState:value=>seen.push(value?'audio-on':'audio-off')});
 assert.deepEqual(seen,['audio-on']);
 h.listeners.pause(true);
 h.listeners.audio(false);
 assert.equal(h.api.isPaused(),true);
 assert.equal(h.api.isAudioEnabled(),false);
 h.listeners.pause(false);
 assert.deepEqual(seen,['audio-on','pause','audio-off','resume']);
});

test('Playgama build has correct SDK order, config and no developer telemetry client',()=>{
 const html=read('dist/playgama/index.html');
 const index=html.indexOf('<script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>');
 const launch=html.indexOf('window.RelicPlaygamaBoot.then(()=>{');
 assert.ok(index>0&&launch>index);
 assert.ok(index<html.indexOf('bridge.initialize()'));
 assert.ok(html.indexOf('bridge.storage.get(keys)')<launch);
 assert.ok(!html.includes('<script src="./telemetry-config.js"></script>'));
 assert.ok(!html.includes('<script src="./telemetry-client.js"></script>'));
 assert.ok(!html.includes('<script src="/sdk.js"></script>'));
 assert.ok(!html.includes('crazygames-sdk-v3.js'));
 assert.ok(fs.existsSync(new URL('dist/playgama/playgama-bridge-config.json',root)));
 const config=JSON.parse(read('dist/playgama/playgama-bridge-config.json'));
 assert.ok(config.advertisement.interstitial.placements.some(p=>p.id==='run_end'));
 assert.ok(config.advertisement.rewarded.placements.some(p=>p.id==='upgrade_reroll'));
 assert.ok(read('src/modules/40-game/lifecycle/finish.js').includes("showInterstitial?.()"));
 assert.ok(read('src/modules/40-game/upgrades/reroll.js').includes('requestRewardedReroll'));
 assert.ok(!read('src/platform/playgama-privacy.html').includes('workers.dev'));
});

// The actual Bridge SDK's default storage.get() behavior JSON-parses values.
// Previously this returned an object, which the legacy loader then parsed twice,
// silently resetting crystals and best score to zero after F5.
test('stored crystals and high score survive both Bridge JSON return formats',()=>{
 const src=read('src/modules/20-core/state/runtime.js');
 const owned=src.slice(0,src.indexOf('function equippedSkin()'));
 const load=src.slice(src.indexOf('function readSave()'),src.indexOf('function persist()'));
 assert.ok(owned.includes('function ownedSkins')&&load.includes('function readSave'));
 const original={shards:126,best:638,runs:4,wins:1,meta:{hull:2},recipes:{},skins:['relict','ghost'],skin:'relict',threatUnlocked:2,records:[]};
 for(const raw of [JSON.stringify(original),original]){
  const save=vm.runInNewContext(owned+'\n'+load+'\nreadSave()',{
   window:{RelicPlatform:{readStored:()=>raw}},
   localStorage:{getItem(){throw Error('No localStorage fallback for Playgama saves')}},
   saveKey:'relictSwarm_v01_save',
   SKINS:{relict:{},ghost:{}},META:[{id:'hull',max:10}]
  },{timeout:2000});
  assert.equal(save.shards,126,'crystals restored');
  assert.equal(save.best,638,'best score restored');
  assert.equal(save.runs,4,'completed runs restored');
  assert.equal(save.meta.hull,2,'purchased upgrades restored');
 }
});

const primary='relictSwarm_v01_save',backup=primary+'_backup',previous=primary+'_previous';
function storedHarness(initial={}){
 const data=new Map(Object.entries(initial)),writes=[];
 const sdk={initialize:async()=>{},storage:{
  get:async keys=>keys.map(k=>data.get(k)??null),
  set:async(keys,values)=>{writes.push(Array.from(keys));keys.forEach((k,i)=>data.set(k,values[i]))}
 }};
 const window={bridge:sdk};
 vm.runInNewContext(read('src/platform/playgama-bootstrap.js'),{window,bridge:sdk,Promise,Error},{timeout:3000});
 return {data,writes,window,sdk,boot:window.RelicPlaygamaBoot};
}
test('legacy save is preserved and subsequent writes mirror progress and retain previous version',async()=>{
 const old='{"shards":50,"runs":2}',next='{"shards":30,"runs":3}',last='{"shards":80,"runs":4}';
 const h=storedHarness({[primary]:old});await h.boot;
 assert.equal(h.window.RelicPlaygamaData[primary],old);
 await h.window.RelicPlaygamaProgress.write(next);
 assert.equal(h.data.get(primary),next);assert.equal(h.data.get(backup),next);assert.equal(h.data.get(previous),old);
 await h.window.RelicPlaygamaProgress.write(last);
 assert.equal(h.data.get(primary),last);assert.equal(h.data.get(backup),last);assert.equal(h.data.get(previous),next);
});
test('missing or corrupt primary automatically restores mirror without writing during load',async()=>{
 for(const bad of [null,'{broken','{}']){
  const good='{"shards":50,"runs":2}';
  const h=storedHarness({[primary]:bad,[backup]:good});await h.boot;
  assert.equal(h.window.RelicPlaygamaData[primary],good);
  assert.equal(h.window.RelicPlaygamaProgress.recovered,true);assert.equal(h.writes.length,0);
  await h.window.RelicPlaygamaProgress.write('{"shards":55,"runs":3}');
  assert.equal(h.data.get(previous),good);
 }
});
test('corrupt progress without recovery is blocked, but truly absent keys are a new profile',async()=>{
 const bad=storedHarness({[primary]:'{}'});await assert.rejects(bad.boot,/corrupt/);assert.equal(bad.writes.length,0);
 const fresh=storedHarness();await fresh.boot;assert.equal(fresh.window.RelicPlaygamaProgress.status,'new');
 await fresh.window.RelicPlaygamaProgress.write('{"shards":10,"runs":1}');assert.equal(fresh.data.get(backup),'{"shards":10,"runs":1}');
});
test('another session changing the save is detected before overwrite',async()=>{
 const h=storedHarness({[primary]:'{"runs":2}'});await h.boot;
 h.data.set(primary,'{"runs":5}');
 await assert.rejects(h.window.RelicPlaygamaProgress.write('{"runs":3}'),/another session/);
 assert.equal(h.data.get(primary),'{"runs":5}');assert.equal(h.writes.length,0);
 assert.equal(h.window.RelicPlaygamaProgress.status,'conflict');
});
test('incomplete storage response blocks launch instead of manufacturing defaults',async()=>{
 const sdk={initialize:async()=>{},storage:{get:async()=>[]}};
 const window={bridge:sdk};vm.runInNewContext(read('src/platform/playgama-bootstrap.js'),{window,bridge:sdk,Promise,Error},{timeout:3000});
 await assert.rejects(window.RelicPlaygamaBoot,/incomplete/);
});

test('rejected rewarded request during an interstitial does not poison future rerolls',()=>{
 const h=harness();let awarded=0;
 assert.equal(h.api.showInterstitial(),true);
 assert.equal(h.api.showRewarded(()=>awarded++),false);
 h.listeners.interstitial('closed');
 assert.equal(h.api.showRewarded(()=>awarded++),true);
 h.listeners.rewarded('rewarded');
 h.listeners.rewarded('closed');
 assert.equal(awarded,1);
});
test('transient progress write errors retry; permanent errors preserve last stored value',async()=>{
 for(const failures of [2,3]){
  const h=harness();let attempts=0,stored='{"runs":2}';
  h.window.RelicPlaygamaProgress.write=async value=>{
   attempts++;
   if(attempts<=failures)throw Error('offline');
   stored=value;h.window.RelicPlaygamaProgress.status='saved';
  };
  h.api.writeStored('relictSwarm_v01_save','{"runs":3}');
  const deadline=Date.now()+2500;
  while(!['saved','error'].includes(h.api.saveStatus)&&Date.now()<deadline)await new Promise(r=>setTimeout(r,20));
  assert.equal(attempts,3);
  assert.equal(h.api.saveStatus,failures===2?'saved':'error');
  assert.equal(stored,failures===2?'{"runs":3}':'{"runs":2}');
 }
});
test('sequential sessions using the same store load the acknowledged progress',async()=>{
 const h=storedHarness({[primary]:'{"runs":2}'});await h.boot;
 await h.window.RelicPlaygamaProgress.write('{"runs":3}');
 const second=storedHarness(Object.fromEntries(h.data));await second.boot;
 assert.equal(second.window.RelicPlaygamaData[primary],'{"runs":3}');
});
