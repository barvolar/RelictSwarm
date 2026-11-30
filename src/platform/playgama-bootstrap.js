// Runs before the game bundle. All persistence uses Bridge v2 Storage;
// the SDK chooses the available cloud or local backing store automatically.
window.RELICT_PLATFORM='playgama';
window.RelicPlaygamaData=Object.create(null);
window.RelicPlaygamaBoot=(async()=>{
 if(!window.bridge||typeof bridge.initialize!=='function')throw Error('Playgama Bridge SDK was not loaded');
 await bridge.initialize();
 const primary='relictSwarm_v01_save';
 const backup='relictSwarm_v01_save_backup';
 const previous='relictSwarm_v01_save_previous';
 const progressKeys=[primary,backup,previous];
 const keys=[primary,'relictSwarm_audio_v1','relictswarm_render_quality','relictswarm_orientation_v1','relictswarm_ui_locale_v1','relictswarm_mobile_scale_v1',backup,previous];
 const asText=value=>value==null?null:typeof value==='string'?value:JSON.stringify(value);
 function valid(value){
  if(value==null)return null;
  try{
   const raw=typeof value==='string'?JSON.parse(value):value;
   if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
   // Legacy saves may be partial, but an empty/unknown object is not progress.
   const fields=['shards','best','runs','wins'];
   if(!fields.some(k=>Object.prototype.hasOwnProperty.call(raw,k)))return null;
   if(fields.some(k=>Object.prototype.hasOwnProperty.call(raw,k)&&
      ((typeof raw[k]!=='number'&&typeof raw[k]!=='string')||raw[k]===''||!Number.isFinite(Number(raw[k]))||Number(raw[k])<0)))return null;
   if(raw.meta!=null&&(typeof raw.meta!=='object'||Array.isArray(raw.meta)))return null;
   if(raw.skins!=null&&!Array.isArray(raw.skins))return null;
   if(raw.records!=null&&!Array.isArray(raw.records))return null;
   return asText(value);
  }catch{return null}
 }
 async function load(items){
  const values=await bridge.storage.get(items,false);
  if(!Array.isArray(values)||values.length!==items.length||items.some((_,i)=>!(i in values)||values[i]===undefined))
   throw Error('Bridge Storage returned an incomplete save response');
  return values;
 }
 const data=await load(keys);
 keys.forEach((key,index)=>{window.RelicPlaygamaData[key]=data[index]??null;});
 let observed=asText(data[0]);
 let observedBackup=asText(data[6]),observedPrevious=asText(data[7]);
 let confirmed=valid(data[0])||valid(data[6])||valid(data[7]);
 if(!confirmed&&[data[0],data[6],data[7]].some(v=>v!=null))
  throw Error('Stored progress is corrupt and no valid backup exists');
 window.RelicPlaygamaData[primary]=confirmed;
 const state={
  recovered:!!confirmed&&!valid(data[0]),
  status:confirmed?'loaded':'new',
  async write(value){
   const next=valid(value);
   if(!next)throw Error('Refusing to store invalid progress');
   // Best-effort stale-session protection. Bridge does not expose a
   // transactional compare-and-swap; simultaneous writes can still race.
   const current=await load(progressKeys);
   const main=asText(current[0]),mirror=asText(current[1]),older=asText(current[2]);
   const sameMain=main===observed||main===next;
   const sameBackups=(mirror===observedBackup||mirror===next)&&(older===observedPrevious||older===confirmed);
   if(!sameMain||!sameBackups){
    state.status='conflict';
    const error=Error('Progress changed in another session or storage context; reload before saving');
    error.relictConflict=true;throw error;
   }
   if(main===next&&mirror===next){observed=next;observedBackup=mirror;observedPrevious=older;confirmed=next;state.status='saved';return}
   // Mirror the current save and retain the last distinct acknowledged save.
   // Preserve the existing key for backwards compatibility. Never delete data.
   const previousValue=confirmed&&confirmed!==next?confirmed:valid(current[2])||(valid(current[1])!==next?valid(current[1]):null);
   const writeKeys=[primary,backup],writeValues=[next,next];
   if(previousValue&&previousValue!==next){writeKeys.push(previous);writeValues.push(previousValue);}
   await bridge.storage.set(writeKeys,writeValues);
   observed=next;observedBackup=next;
   if(writeKeys.includes(previous))observedPrevious=previousValue;
   confirmed=next;state.status='saved';
  }
 };
 window.RelicPlaygamaProgress=state;
})();
// The loader catches boot failures before initializing the game, so an
// unavailable/corrupt store is not silently treated as a brand-new player.
