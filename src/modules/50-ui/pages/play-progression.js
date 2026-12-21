function hangarBonus(role){
 if(role.speed)return '+10% к скорости движения';
 return role.min?'+20% к урону с дистанции от 240 ед.':
  '+20% к урону в радиусе 140 ед.';
}
function showPlayMenu(){
 setMode('menu');
 const pick=hangarSelection(save.loadout);
 const name=item=>tacticLanguage(item.en,item.ru);
 const root=$('modalContent');
 const options=(items,selected)=>items.map(item=>`<option value="${item.id}" ${item===selected?'selected':''}>${name(item)}</option>`).join('');
 root.innerHTML=`<section class="hangar">
  <header><button class="hg-back" id="backHome">‹ &nbsp;МЕНЮ</button>
   <h1>Ангар</h1><span class="hg-money">✧ ${save.shards.toLocaleString('ru')}</span>
  </header>
  <div class="hg-main">
   <div class="hg-left">
    <div class="hg-bay home-unit">
     <canvas width="760" height="520" aria-hidden="true"></canvas>
     <div class="hg-craft">${skinSvg(save.skin)}</div>
     <div id="hgEquipped"></div>
     <span class="hg-serial">RS &nbsp; / &nbsp; 01</span>
     <b>${equippedSkin().name}</b>
    </div>
    <div class="hg-contract">
     <div class="hg-line"><label for="hgMission">МИССИЯ</label><span>◷ &nbsp;${formatTime(pick.mission.duration)}</span></div>
     <select id="hgMission">${options(HANGAR_MISSIONS,pick.mission)}</select>
     <p>Переживи атаки роя и победи финального босса.</p>
     <div class="hg-line"><label for="threatMode">УГРОЗА</label>
     <select id="threatMode">${THREAT_MODES.map((x,i)=>`<option value="${i+1}" ${i+1>save.threatUnlocked?'disabled':''} ${i+1===selectedThreat?'selected':''}>${x.name}${i+1>save.threatUnlocked?' 🔒':''}</option>`).join('')}</select></div>
     <small id="threatHint"></small>
    </div>
   </div>
   <div class="hg-right">
    <h2>Основной класс</h2>
    <div class="hg-roles">${HANGAR_CLASSES.map(c=>`<button data-role="${c.id}"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${c.path}"/></svg>${name(c)}</button>`).join('')}</div>
    <p class="hg-bonus" id="hgBonus" aria-live="polite"></p>
    <h2>Стартовое оружие</h2>
    <div class="hg-weapons">${BASE_WEAPONS.map(id=>`<button data-gun="${id}" title="${DRONES[id].name}" aria-label="${DRONES[id].name}">${iceIcon(id,DRONES[id].glyph)}</button>`).join('')}</div>
    <div class="hg-detail" aria-live="polite"><strong id="hgGun"></strong><p id="hgDesc"></p></div>
    <button class="btn primary" id="startBtn">▶ &nbsp;НАЧАТЬ МИССИЮ</button>
   </div>
  </div>
 </section>`;
 root.scrollTop=0;
 const stage=root.querySelector('.hg-bay canvas');
 function paintDeck(){
  if(!stage.isConnected)return;
  const g=stage.getContext('2d');
  if(!g)return;
  const w=stage.width,h=stage.height;
  g.fillStyle='#0c2437';g.fillRect(0,0,w,h);
  if(iceReady('ice')){g.globalAlpha=.6;g.drawImage(arcticArt.ice,0,0,w,h);g.globalAlpha=1}
  g.save();g.translate(w/2,h/2);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   g.fillStyle='#081526';g.fillRect(287,-260,100,520);
   g.fillStyle='#41627a';g.fillRect(288,-260,5,520);
   for(let j=-2;j<=2;j++){
    g.fillStyle='#19364d';g.fillRect(305,106*j-50,68,100);
    g.fillStyle='#6bf5eb';g.fillRect(310,106*j-26,5,52);
   }
   if(iceReady('base')){
    const img=arcticArt.base,s=img.width/1254;
    for(const dir of [-1,1])g.drawImage(img,...stationFrames[dir===1?0:1].map(n=>n*s),230,dir*160-76,152,152);
   }
   g.restore();
  }
  g.beginPath();
  for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;g.lineTo(232*Math.cos(a),232*Math.sin(a))}
  g.closePath();g.fillStyle='#102939';g.fill();g.strokeStyle='#071323';g.lineWidth=18;g.stroke();
  g.lineWidth=5;g.strokeStyle='#658198';g.stroke();
  for(const [r,color,l] of [[189,'#061728',22],[183,'#4ba7ad',3],[155,'#386178',2]]){
   g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=color;g.lineWidth=l;g.stroke()
  }
  for(let j=0;j<48;j++){
   g.rotate(TAU/48);g.fillStyle=j%6?'#466a82':'#ffb953';g.fillRect(-3,-197,6,j%6?10:21)
  }
  g.restore();
 }
 paintDeck();
 for(const img of [arcticArt.base,arcticArt.ice])if(img&&!img.complete)img.addEventListener('load',paintDeck,{once:true});
 function update(){
  const gun=DRONES[pick.weapon];
  for(const b of root.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',b.dataset.role===pick.role.id);
  for(const b of root.querySelectorAll('[data-gun]'))b.setAttribute('aria-pressed',b.dataset.gun===pick.weapon);
  $('hgBonus').textContent=hangarBonus(pick.role);
  $('hgGun').textContent=gun.name;$('hgGun').style.color=gun.color;
  $('hgDesc').textContent=gun.desc;
  $('hgEquipped').innerHTML=iceIcon(pick.weapon,gun.glyph);
  const threat=THREAT_MODES[selectedThreat-1];
  $('threatHint').textContent=threat.hint+' · Награда ×'+threat.reward;
 }
 function remember(){
  save.loadout={role:pick.role.id,weapon:pick.weapon,mission:pick.mission.id};
  persist();
 }
 for(const b of root.querySelectorAll('[data-role]'))b.onclick=()=>{pick.role=HANGAR_CLASSES.find(c=>c.id===b.dataset.role);update();remember()};
 for(const b of root.querySelectorAll('[data-gun]'))b.onclick=()=>{pick.weapon=b.dataset.gun;update();remember()};
 $('hgMission').onchange=()=>{pick.mission=HANGAR_MISSIONS.find(m=>m.id===$('hgMission').value);update();remember()};
 $('threatMode').onchange=()=>{selectedThreat=Number($('threatMode').value);update()};
 $('startBtn').onclick=()=>{remember();start()};
 $('backHome').onclick=menu;
 update();
}
function showProgression(tab='upgrades'){
 setMode('menu');
 const upgrade=tab!=='skins';
 $('modalContent').innerHTML=`<div class="section-top"><div><div class="label">[ АНГАР ]</div><div class="panel-title">Прокачка</div></div><button id="backHome" class="btn ghost small-back">◂ НАЗАД</button></div><div class="shop-head"><span class="tiny">Постоянные улучшения и облики</span><div class="wallet">✧ <span id="wallet">${save.shards.toLocaleString("ru")}</span></div></div><div class="garage-tabs"><button id="tabUpgrades" class="btn ${upgrade?'primary':'ghost'}" aria-pressed="${upgrade}">МОДУЛИ</button><button id="tabSkins" class="btn ${!upgrade?'primary':'ghost'}" aria-pressed="${!upgrade}">СКИНЫ</button></div>${upgrade?`<div id="shop"></div><div class="line"></div><div class="label">ИССЛЕДОВАННЫЕ СИНТЕЗЫ</div><p class="tiny">Новые типы вооружения открываются в забегах.</p><div id="lab" class="lab-grid"></div>`:`<p class="tiny skin-info">Скины изменяют только внешний вид робота. Урон, здоровье и скорость не меняются. Выбранный облик сохраняется на устройстве.</p><div id="skinsGrid" class="skins-grid"></div>`}`;
 $('backHome').onclick=menu;
 $('tabUpgrades').onclick=()=>showProgression('upgrades');
 $('tabSkins').onclick=()=>showProgression('skins');
 if(upgrade){renderShop();renderLab();}else renderSkins();
}
