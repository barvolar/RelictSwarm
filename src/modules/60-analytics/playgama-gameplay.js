// Playgama-only, bounded gameplay telemetry. No save keys or private endpoint.
const RELICT_GAME_VERSION='playgama-gameplay-telemetry-v1';
const RELICT_BALANCE_VERSION='0.10.15-online-test';
const RELICT_RUN_CHECKPOINTS=[60,180,360,600,900,1800];
let relictPerfWindow=null;
let activeDamageSource=null;
const relictPerfErrors={js:0,rejection:0,asset:0};
function relictDeviceType(){
 const type=window.bridge?.device?.type;
 return ['mobile','tablet','desktop','tv'].includes(type)?type:'unknown';
}
function relictSend(name,data){
 if(window.RelicPlatform?.provider!=='playgama'||trainingMode||S?.qaModified)return false;
 const send=window.bridge?.analytics?.send;
 if(typeof send!=='function')return false;
 const payload={game_version:RELICT_GAME_VERSION,balance_version:bal?.build||RELICT_BALANCE_VERSION,device_type:relictDeviceType(),...data};
 if(Object.values(payload).some(v=>!['string','number','boolean'].includes(typeof v)||typeof v==='number'&&!Number.isFinite(v)))return false;
 try{send.call(window.bridge.analytics,name,payload);return true}catch{return false}
}
function relictWeapon(id){
 if(!bal||!DRONES[id])return null;
 const stats=bal.weaponStats||(bal.weaponStats=Object.create(null));
 return stats[id]||(stats[id]={id,firstAcquired:balR(S.t),acquisitions:0,level:1,ownedFrom:null,ownedSeconds:0,activeSeconds:0,lastUse:-100,
  modSelections:Object.create(null),hits:0,directRegular:0,directBoss:0,indirectRegular:0,indirectBoss:0,
  damageEarly:0,damageMiddle:0,damageLate:0,activeEarly:0,activeMiddle:0,activeLate:0,freezeCount:0,freezeSeconds:0});
}
function relictAcquire(id,level=1){
 const w=relictWeapon(id);if(!w)return;
 w.acquisitions++;w.level=Math.max(w.level,level);w.ownedFrom=S.t;
 relictSend('weapon_acquired',{weapon_id:id,acquired_sec:balR(S.t),weapon_level:level,player_level:S.lvl});
}
function relictModSelected(id,keys){
 const w=relictWeapon(id);if(!w)return;
 for(const key of keys||[])if(typeof key==='string'&&/^[a-z]{1,24}$/.test(key))w.modSelections[key]=(w.modSelections[key]||0)+1;
}
function relictRelease(id){
 const w=relictWeapon(id);if(w&&w.ownedFrom!==null){w.ownedSeconds+=Math.max(0,S.t-w.ownedFrom);w.ownedFrom=null}
}
function relictUse(id){const w=relictWeapon(id);if(w)w.lastUse=S.t}
function relictWeaponTick(dt){
 if(!bal||trainingMode)return;
 for(const d of S.drones){const w=relictWeapon(d.id);if(w&&S.t-w.lastUse<=1){w.activeSeconds+=dt;if(S.t<300)w.activeEarly+=dt;else if(S.t<600)w.activeMiddle+=dt;else w.activeLate+=dt}}
}
function relictHit(e,actual,opts={},source=null){
 if(!bal||trainingMode||actual<=0)return;
 const id=source||null,w=id&&relictWeapon(id);
 if(!w)return;
 w.hits++;
 const indirect=!!opts.indirect;
 if(e.elite)w[indirect?'indirectBoss':'directBoss']+=actual;
 else w[indirect?'indirectRegular':'directRegular']+=actual;
 if(S.t<300)w.damageEarly+=actual;
 else if(S.t<600)w.damageMiddle+=actual;
 else w.damageLate+=actual;
}
function relictFreezeStart(e,source){
 if(!bal||trainingMode||e.elite||!source||!relictWeapon(source))return;
 relictFreezeEnd(e);
 e.relictFreezeAt=S.t;e.relictFreezeUntil=S.t+.85;e.relictFreezeSource=source;
 const seen=e.relictFrozenBy||(e.relictFrozenBy=new Set());
 if(!seen.has(source)){seen.add(source);relictWeapon(source).freezeCount++}
}
function relictFreezeEnd(e){
 if(!e||e.relictFreezeAt===undefined)return;
 const w=relictWeapon(e.relictFreezeSource);
 if(w)w.freezeSeconds+=Math.max(0,Math.min(S.t,e.relictFreezeUntil)-e.relictFreezeAt);
 delete e.relictFreezeAt;delete e.relictFreezeUntil;delete e.relictFreezeSource;
}
function relictRunStart(){
 if(!bal||trainingMode)return;
 relictAcquire('pulse',1);
 bal.nextTelemetryCheckpoint=0;
 relictSend('progression_started',{step_id:'run',step_index:1,player_level:1,threat:S.threat});
}
function relictRunTick(dt){
 if(!bal||trainingMode)return;
 relictWeaponTick(dt);
 while(bal.nextTelemetryCheckpoint<RELICT_RUN_CHECKPOINTS.length&&S.t>=RELICT_RUN_CHECKPOINTS[bal.nextTelemetryCheckpoint]){
  const second=RELICT_RUN_CHECKPOINTS[bal.nextTelemetryCheckpoint++];
  relictSend('run_checkpoint',{duration_sec:second,player_level:S.lvl,threat:S.threat});
 }
}
function relictRunFinish(status){
 if(!bal||trainingMode)return;
 for(const e of S.enemy)relictFreezeEnd(e);
 for(const d of S.drones)relictRelease(d.id);
 relictSend('run_finished',{duration_sec:balR(S.t),end_reason:status,player_level:S.lvl,threat:S.threat});
 for(const w of Object.values(bal.weaponStats||{})){
  // Bounded weapon catalog gives stable event names. MCP aggregates numeric fields
  // by event type, so one type per catalog weapon makes its damage inspectable.
  const data={
   weapon_id:w.id,first_acquired_sec:w.firstAcquired,acquisitions:w.acquisitions,weapon_level:w.level,
   hits:w.hits,owned_sec:balR(w.ownedSeconds),active_sec:balR(w.activeSeconds),
   direct_regular:balR(w.directRegular),direct_boss:balR(w.directBoss),
   indirect_regular:balR(w.indirectRegular),indirect_boss:balR(w.indirectBoss),
   damage_early:balR(w.damageEarly),damage_middle:balR(w.damageMiddle),damage_late:balR(w.damageLate),
   active_early_sec:balR(w.activeEarly),active_middle_sec:balR(w.activeMiddle),active_late_sec:balR(w.activeLate),
   frozen_enemies:w.freezeCount,freeze_sec:balR(w.freezeSeconds),end_reason:status};
  for(const [key,count] of Object.entries(w.modSelections))data['mod_'+key+'_selected']=count;
  relictSend('weapon_'+w.id+'_summary',data);
 }
}
function relictPerfSecond(sample,intervals){
 if(window.RelicPlatform?.provider!=='playgama'||trainingMode||S?.qaModified)return;
 if(!relictPerfWindow)relictPerfWindow={from:Date.now(),active:0,frames:0,fps:[],framesMs:[]};
 const w=relictPerfWindow;
 const activeMs=intervals.reduce((sum,ms)=>sum+(Number.isFinite(ms)&&ms>0&&ms<1500?ms:0),0);
 if(!activeMs)return;
 w.active+=activeMs;w.frames+=intervals.length;w.fps.push(intervals.length*1000/activeMs);
 for(const ms of intervals)if(Number.isFinite(ms)&&ms>0&&ms<1500)w.framesMs.push(ms);
 if(w.active<30000)return;
 const frames=w.framesMs.sort((a,b)=>a-b);
 const percentile=(a,p)=>a[Math.max(0,Math.ceil(a.length*p)-1)]||0;
 if(frames.length&&w.fps.length){
  const data={
   target_fps:60,window_ms:Math.max(Math.round(w.active),Date.now()-w.from),active_ms:Math.round(w.active),
   frame_count:w.frames,fps_avg:+(w.frames*1000/w.active).toFixed(1),fps_p10:+percentile(w.fps.sort((a,b)=>a-b),.1).toFixed(1),
   frame_time_p50_ms:+percentile(frames,.5).toFixed(1),frame_time_p95_ms:+percentile(frames,.95).toFixed(1),
   frame_time_p99_ms:+percentile(frames,.99).toFixed(1),frame_time_max_ms:+frames.at(-1).toFixed(1),
   frames_over_50ms:frames.filter(x=>x>50).length,frames_over_100ms:frames.filter(x=>x>100).length,
   frames_over_250ms:frames.filter(x=>x>250).length,frames_over_500ms:frames.filter(x=>x>500).length,
   frames_over_1000ms:frames.filter(x=>x>1000).length,
   js_error_count:relictPerfErrors.js,unhandled_rejection_count:relictPerfErrors.rejection,
   asset_load_error_count:relictPerfErrors.asset};
  const device=relictDeviceType();
  if(device==='mobile'||device==='tablet'){data.fps_avg_mobile=data.fps_avg;data.frame_time_p95_mobile_ms=data.frame_time_p95_ms;}
  else if(device==='desktop'){data.fps_avg_pc=data.fps_avg;data.frame_time_p95_pc_ms=data.frame_time_p95_ms;}
  relictSend('performance_sample',data);
 }
 relictPerfWindow=null;relictPerfErrors.js=0;relictPerfErrors.rejection=0;relictPerfErrors.asset=0;
}
function relictRuntimeError(){relictPerfErrors.js++}
function relictAdFailure(kind,reason){
 const allowed=['sdk_failed','display_exception','fullscreen_guard','unsupported'];
 relictSend('ad_request_failed',{ad_kind:kind,reason:allowed.includes(reason)?reason:'unknown'});
}
if(typeof window!=='undefined'){
 window.addEventListener?.('error',event=>{if(event.target&&event.target!==window)relictPerfErrors.asset++;else relictPerfErrors.js++},true);
 window.addEventListener?.('unhandledrejection',()=>{relictPerfErrors.rejection++});
 window.addEventListener?.('pagehide',()=>{if(bal&&S&&!S.dead&&!trainingMode)relictSend('run_interrupted',{duration_sec:balR(S.t),player_level:S.lvl,end_reason:'page_exit'});});
 window.RelicGameTelemetry={send:relictSend,adFailure:relictAdFailure,runtimeError:relictRuntimeError};
}
