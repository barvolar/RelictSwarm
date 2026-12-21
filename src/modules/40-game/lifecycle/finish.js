function finish(won=false,giveup=false){
 if(!S||S.dead)return;S.dead=true;S.wins=won;if(!S.qaModified)balFinalize(won,giveup);
 finishSortie(won,giveup);
}
function advanceDefeat(dt){
 const scene=S?.defeatScene;
 if(!scene||mode!=='dying')return;
 scene.time=Math.min(2.4,scene.time+dt);
 if(!scene.exploded&&scene.time>=.43){
  scene.exploded=true;
  sfx('explosion',1.1);
 }
 if(scene.time>=2.4){
  const reveal=scene.reveal;
  scene.reveal=null;
  reveal();
 }
}
function formatTime(t){let s=Math.max(0,Math.ceil(t)),m=Math.floor(s/60);return `${String(m).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}

function finishSortie(won,giveup){
 const t=trBase,c=campaign(),q=S.sortie;
 bankSortie(S,c,won);
 const reward=won&&!S.qaModified?10+5*HANGAR_MISSIONS.indexOf(q.mission):0;
 if(!S.qaModified){
  save.shards+=reward;save.runs++;if(won)save.wins++;
  if(won&&save.loadout)save.loadout.mission=HANGAR_MISSIONS[Math.min(2,c.cleared)].id;
  persist();
 }
 for(const id of ['bossWrap','toast','wavebanner'])$(id).classList.add('hidden');
 function reveal(){
  setMode('end');
  const [action,go]=nextAction(c);
  const title=won?t('Evacuation complete','Эвакуация завершена'):giveup?t('Mission aborted','Миссия прервана'):t('Hull destroyed','Корабль уничтожен');
  $('modalContent').innerHTML=`<section class="ops result"><header><h2>${missionTitle(q.mission)}</h2><span>${formatTime(S.t)}</span></header>
   <div class="sheet"><small>${S.kills} × ${t('ENEMIES DESTROYED','ВРАГОВ УНИЧТОЖЕНО')}</small><h1>${title}</h1>
   <p>${won?t('Cargo secured','Добыча доставлена'):t('Cargo lost. Your equipped modules are safe.','Добыча потеряна. Установленные модули сохранены.')}</p>
   <div class="cargo">${stock(q)} ${reward?' · ✧ +'+reward:''}</div>
   <div class="tool-row"><button id="againBtn" class="launch">${won?action:t('Retry','Повторить')} →</button>
   <button id="hangarBtn">${t('Base','База')}</button></div></div></section>`;
  $('againBtn').onclick=won?go:start;$('hangarBtn').onclick=menu;sfx(won?'win':'lose');
  window.RelicPlatform?.showInterstitial?.();
 }
 if(giveup||won){reveal();return}
 S.defeatScene={time:0,reveal,exploded:false};setMode('dying');
}
