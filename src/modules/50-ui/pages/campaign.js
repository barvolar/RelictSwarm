const trBase=(en,ru)=>tacticLanguage(en,ru);
const missionTitle=m=>trBase(m.en,m.ru);
function stock(c){
 return `<span class="stock"><b>▤ ${c.scrap}</b> <i>▣ ${c.cell}</i></span>`;
}
function basePage(title,content,back=menu){
 setMode('menu');
 $('modalContent').innerHTML=`<section class="ops"><header><button id="backHome">‹ ${trBase('Back','Назад')}</button><h2>${title}</h2>${stock(campaign())}</header>${content}</section>`;
 $('modalContent').scrollTop=0;$('backHome').onclick=back;
}
function nextAction(c){
 switch(lesson(c)){
 case 'craft':return [trBase('Craft the impact core','Создать усилитель удара'),()=>showBench(false)];
 case 'fit':return [trBase('Install the module','Установить модуль'),()=>showBench(true)];
 default:return [trBase('Mission hangar','Ангар миссий'),showPlayMenu];
 }
}
function fieldGuide(){
 const t=trBase;
 basePage(t('Field guide','Инструкция'),`<div class="sheet"><h3>01 · ${t('Missions','Миссии')}</h3>
 <p>${t('Choose one weapon and a class. Move with WASD, arrows or the touch stick. Fire is automatic. Dash with Space or the dash button.','Выбери одно оружие и класс. Двигайся на WASD, стрелками или джойстиком. Стрельба автоматическая. Рывок — пробел или кнопка на экране.')}</p>
 <h3>02 · ${t('Salvage','Добыча')}</h3>
 <p>${t('Follow the arrow. Collect orange scrap and blue cells from enemies. Enter the green pad to keep your haul. Defeat loses only this mission’s cargo.','Следуй за стрелкой. Подбирай оранжевый лом и голубые ячейки. Зайди в зелёную зону, чтобы сохранить груз. При поражении теряется только добыча этой миссии.')}</p>
 <h3>03 · ${t('Modules','Модули')}</h3>
 <p>${t('Craft in the workshop, then install in the arsenal. One copy works on any weapon. Each weapon remembers its own setup. Remove and refit for free.','Создавай модули в мастерской и устанавливай в арсенале. Один экземпляр доступен на любом оружии. Каждое оружие запоминает свою сборку. Замена бесплатна.')}</p>
 <button class="launch" id="guidePlay">${t('Open hangar','Открыть ангар')} →</button></div>`);
 $('guidePlay').onclick=showPlayMenu;
}
function showBench(fit,w=hangarSelection(save.loadout).weapon){
 const c=campaign(),t=trBase,stage=lesson(c);
 const list=c.fitted[w],guide=stage==='craft'&&!fit||stage==='fit'&&fit;
 const names=[t('Combat','Боевые'),t('Technical','Технические'),t('Unique','Уникальный')];
 const rows=MODULE_PLANS.map(m=>{
  const owned=c.owned.includes(m.id),on=list.includes(m.id);
  const label=fit?(on?t('Remove','Снять'):owned?t('Install','Установить'):t('Not crafted','Нет модуля')):owned?t('Crafted','Создан'):m.kind===2&&c.cleared<3?t('After mission 03','После миссии 03'):t('Craft','Создать');
  return `<article class="plan ${on&&fit?'fitted':''} ${guide&&m.id==='power'?'suggest':''}">
   <div class="plan-icon">${m.glyph}</div><div><small>${names[m.kind]} ${m.kind===2?'':' · T5'}</small>
   <b>${missionTitle(m)}</b><p>${t(m.enInfo,m.ruInfo)}</p></div>
   <div>${fit||owned?'':stock({scrap:m.cost[0],cell:m.cost[1]})}
   <button data-plan="${m.id}" ${(fit?!owned:!craftAllowed(c,m))?'disabled':''}>${label}</button></div></article>`;
 }).join('');
 const counts=names.map((n,k)=>n+' '+MODULE_PLANS.filter(m=>m.kind===k&&list.includes(m.id)).length+'/'+MODULE_CAP[k]).join(' · ');
 const tip=guide?(fit?t('Install the impact core to unlock the second mission.','Установи усилитель удара, чтобы открыть вторую миссию.'):t('Spend 10 scrap and 5 cells on your first module.','Потрать 10 лома и 5 ячеек на первый модуль.')):fit?counts+(list.includes('power')?t(' · Damage ×1.5',' · Урон ×1,5'):''):t('Collect scrap ▤ and cells ▣ in missions. Craft once, fit on any weapon.','Собирай лом ▤ и ячейки ▣ в миссиях. Созданный модуль доступен любому оружию.');
 basePage(fit?t('Arsenal','Арсенал'):t('Workshop','Мастерская'),`<div class="sheet">
  <div class="tool-row">${fit?`<select id="weaponSelect" aria-label="${t('Weapon','Оружие')}">${BASE_WEAPONS.map(id=>`<option value="${id}" ${id===w?'selected':''}>${DRONES[id].name}</option>`).join('')}</select>`:''}
  <button id="benchSwap" class="${stage==='fit'&&!fit?'launch':''}">${fit?t('Workshop','Мастерская'):t('Arsenal','Арсенал')} →</button>
  <button id="benchGo" class="${!stage?'launch':''}">${t('Missions','Миссии')} →</button></div>
  <p class="tip">${tip}</p><div class="plans">${rows}</div></div>`);
 if(fit)$('weaponSelect').onchange=e=>{
  const pick=hangarSelection(save.loadout);
  save.loadout={role:pick.role.id,mission:pick.mission.id,weapon:e.target.value};persist();showBench(true,e.target.value);
 };
 $('benchSwap').onclick=()=>showBench(!fit,w);
 $('benchGo').onclick=showPlayMenu;
 for(const btn of $('modalContent').querySelectorAll('[data-plan]'))btn.onclick=()=>{
  const id=btn.dataset.plan;
  if(!(fit?toggleModule(c,w,id):craftModule(c,id)))return;
  if(stage==='fit'&&c.trained&&c.cleared===1)save.loadout={...save.loadout,mission:'relay',weapon:w};
  persist();sfx('level',.5);
  showBench(fit||stage==='craft',w);
 };
}
function updateSortieHUD(){
 const q=S.sortie,p=S.player,d=S.drones[0],gun=DRONES[d.id];
 $('hpfill').style.width=Math.max(0,100*p.hp/p.maxHp)+'%';
 $('hptext').textContent=Math.ceil(p.hp)+'/'+p.maxHp;
 const progress=missionProgress(q);
 $('xpfill').style.width=progress*100+'%';$('leveltext').textContent=Math.floor(progress*100)+'%';
 $('timer').textContent=formatTime(S.t);$('kills').textContent='× '+S.kills;
 $('shards').textContent='▤ '+q.scrap+'  ▣ '+q.cell;
 $('missionGoal').textContent=missionPrompt(q);
 const chip=`<div class="module-chip" style="--c:${gun.color}"><span class="dicon">${iceIcon(d.id,gun.glyph)}</span>${gun.name} · ${q.mods.length}/7</div>`;
 if(!$('modules').dataset.sortie||$('modules').dataset.sortie!==String(runId)){
  $('modules').dataset.sortie=String(runId);$('modules').innerHTML=chip;
  $('mobileModules').innerHTML=chip;
 }
 const buffs=[[S.rageTimer,'ϟ'],[S.timeStopTimer,'❄'],[S.invulnTimer,'⬡'],[S.magnetTimer,'◎']].filter(([v])=>v>0);
 $('buffs').textContent=buffs.map(([v,g])=>g+' '+Math.ceil(v)).join('  ·  ');
 $('buffs').classList.toggle('hidden',!buffs.length);
 $('dashCool').style.transform='scaleY('+clamp(p.dashCd/S.dashCooldown,0,1)+')';
 $('dashBtn').style.opacity=p.dashCd>.1?.65:1;
}
function pauseSortie(){
 setMode('paused');
 const t=trBase,q=S.sortie;
 $('modalContent').innerHTML=`<section class="ops"><header><h2>${t('Paused','Пауза')}</h2>${stock(q)}</header>
 <div class="sheet"><h3>${missionTitle(q.mission)}</h3><p>${missionPrompt(q)}</p>
 <p>${DRONES[S.drones[0].id].name} · ${missionTitle(S.role)} · ${q.mods.length}/7</p>
 ${renderQualityControls()}${orientationPickerHTML()}${mobileScalePauseHTML()}
 <p>${t('Leaving forfeits this mission’s cargo.','При выходе добыча этой миссии потеряется.')}</p>
 <div class="tool-row"><button id="resumeBtn" class="launch">${t('Resume','Продолжить')}</button>
 <button id="quitBtn">${t('Abort mission','Прервать миссию')}</button></div></div></section>`;
 $('resumeBtn').onclick=resume;$('quitBtn').onclick=()=>finish(false,true);
 bindOrientationPicker();bindMobileScaleSettings();
}
