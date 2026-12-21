function update(dt){if(!S)return;if(trainingMode){updateTraining(dt);return;}S.t+=dt;const freezeActive=S.timeStopTimer>0;S.timeStopTimer=Math.max(0,S.timeStopTimer-dt);S.spawn-=freezeActive?0:dt;S.rageTimer=Math.max(0,S.rageTimer-dt);S.invulnTimer=Math.max(0,S.invulnTimer-dt);S.magnetTimer=Math.max(0,S.magnetTimer-dt);S.powerupClock-=dt;if(S.powerupClock<=0){spawnPowerup();S.powerupClock=rand(60,85)}S.player.inv=Math.max(0,S.player.inv-dt);S.player.hit=Math.max(0,S.player.hit-dt);S.player.dashCd=Math.max(0,S.player.dashCd-dt);const wasDashing=S.player.dashTime>0;S.player.dashTime=Math.max(0,S.player.dashTime-dt);let p=S.player,inp=getInput(),mag=hypot(inp.x,inp.y);p.moving=Math.abs(inp.x)+Math.abs(inp.y)>.12;if(p.moving){p.dx=inp.x/mag;p.dy=inp.y/mag}if(p.dashTime>0){p.x+=p.dx*900*dt;p.y+=p.dy*900*dt;if(Math.random()<dt*90)burst(p.x,p.y,TEAL,1,40)}else{p.x+=inp.x*p.speed*dt;p.y+=inp.y*p.speed*dt}containInSector(p,S.sortie.mission,34);if(wasDashing&&p.dashTime===0)tacticAfterDash();tacticUpdate(dt);
 if(S.player.regen){S.player.hp=Math.min(S.player.maxHp,S.player.hp+S.player.regen*dt)}
 S.cam.x=lerp(S.cam.x,p.x,Math.min(1,dt*5));S.cam.y=lerp(S.cam.y,p.y,Math.min(1,dt*5));
 if(!freezeActive)missionWaves();
 droneUpdate(dt);updateAreaWeapons(dt);updateProjectiles(dt);if(mode!=='playing')return;if(!freezeActive)updateEnemies(dt);if(mode!=='playing')return;if(!freezeActive)updateHazards(dt);if(mode!=='playing')return;updateDrops(dt);updateMission(dt);if(mode!=='playing')return;balTick(dt);
 shake=Math.max(0,shake-dt*26);if(S.t>showToastUntil)$('toast').classList.add('hidden');if(S.t>showBannerUntil)$('wavebanner').classList.add('hidden');if(S.bosses.length){const b=S.bosses[S.bosses.length-1];$('bossWrap').classList.remove('hidden');const bossPct=clamp(100*b.hp/Math.max(1,b.maxHp),0,100);$('bossName').textContent=ENEMY[b.id].name+' · '+Math.ceil(bossPct)+'%';$('bossFill').style.width=bossPct+'%'}else $('bossWrap').classList.add('hidden');S.clock-=dt;if(S.clock<=0){S.clock=.15;updateHUD()}}

const relaySites=[{x:-360,y:-120},{x:390,y:110}];
function fieldEnemy(id,range,angle=rand(0,TAU)){
 const q=S.sortie,p=S.player;
 let point;
 for(let j=0;j<8;j++){
  const a=angle+j*2.4;
  point=containInSector({x:p.x+range*Math.cos(a),y:p.y+range*Math.sin(a)},q.mission,65);
  if(Math.hypot(point.x-p.x,point.y-p.y)>range*.65)break;
 }
 const e=spawnEnemy(id,angle,range);
 if(!e)return;
 Object.assign(e,point);
 const boss=id==='boss1';
 e.maxHp=e.hp=boss?840:id==='brute'?96:ENEMY[id].hp*.76;
 e.dmg=boss?19:ENEMY[id].dmg*(q.mission.id==='arctic'?.5:.8);
 e.champion=false;
 return e;
}
function missionKill(e){
 const q=S.sortie;
 const type=S.kills%3===0?'cell':'scrap';
 S.pickups.push(containInSector({x:e.x,y:e.y,type,r:10,life:80},q.mission,40));
 if(e===q.guard)q.guardDown=true;
 if(e===q.commander){q.commanderDown=true;S.bosses=S.bosses.filter(b=>b!==e);sfx('bossDown')}
 if(q.mods.includes('nova')&&S.kills%5===0&&!q.pulsing){
  q.pulsing=true;
  damageArea(e.x,e.y,110,38,{source:S.drones[0].id,color:'#64fce1',indirect:true});
  q.pulsing=false;
 }
}
function missionWaves(){
 const q=S.sortie,id=q.mission.id;
 if(q.evac||q.commanderDown)return;
 if(id==='arctic'&&q.scrap>=10&&q.cell>=5){
  if(!q.guard)q.guard=fieldEnemy('brute',290);
  return;
 }
 if(id==='reaper'&&S.kills>=10&&!q.commander){
  q.commander=fieldEnemy('boss1',365);return;
 }
 if(S.spawn>0||S.enemy.length>=22)return;
 const first=id==='arctic';
 const kind=first?'scarab':S.spawnCount%4===2?'hunter':'scarab';
 fieldEnemy(kind,rand(260,380));
 S.spawnCount++;
 S.spawn=q.commander?4:first?1.45:1.16;
}
function updateMission(dt){
 const q=S.sortie,p=S.player,id=q.mission.id;
 for(const e of S.enemy)containInSector(e,q.mission,e.r);
 const target=id==='relay'?relaySites[q.stage]:null;
 if(target&&Math.hypot(p.x-target.x,p.y-target.y)<85){
  q.hold+=dt;
  if(q.hold>=6){q.stage++;q.hold=0;sfx('level',.6)}
 }
 if(!q.evac&&(q.guardDown||q.stage>=2||q.commanderDown)){
  q.evac={x:p.x>0?-155:155,y:0};
  S.magnetTimer=4;sfx('level',.75);
 }
 if(q.evac&&Math.hypot(p.x-q.evac.x,p.y)<66){finish(true);return}
 let nearest=null,best=Infinity;
 for(const o of S.pickups){
  if(!['scrap','cell'].includes(o.type)||id==='arctic'&&q[o.type]>=(o.type==='scrap'?10:5))continue;
  const d=Math.hypot(o.x-p.x,o.y-p.y);
  if(d<best){nearest=o;best=d}
 }
 q.guide=q.evac||q.guard||q.commander||(id==='relay'?relaySites[q.stage]:nearest);
}
function missionPrompt(q){
 const t=tacticLanguage;
 if(q.evac)return t('Reach the green evacuation pad','Войди на зелёную площадку эвакуации');
 if(q.guard)return t('Destroy the armored guard','Уничтожь бронированного стража');
 if(q.commander)return q.commander.bossDashWind>0?
  t('Evade sideways · leave the marked zone','Уходи в сторону из зоны удара'):
  t('Defeat the Reaper · keep moving','Победи Жнеца · не стой на месте');
 if(q.mission.id==='relay'&&S.t<5&&!campaign().skipped)return touching?t('Tap dash to evade','Кнопка рывка для уклонения'):t('Press Space to dash to the beacon','Пробел — рывок к маяку');
 if(q.mission.id==='relay')return t('Hold relay ','Удерживай маяк ')+(q.stage+1)+'/2 · '+Math.floor(q.hold)+' / 6 '+t('s','с');
 if(q.mission.id==='reaper')return t('Clear the approach','Расчисти путь')+' · '+Math.min(10,S.kills)+'/10';
 if(S.t<6&&!campaign().skipped&&!campaign().cleared)return touching?t('Drag to move · auto-fire','Веди пальцем для движения · автоогонь'):t('Move with WASD or arrows · auto-fire','Двигайся WASD или стрелками · автоогонь');
 if(S.t<11&&!campaign().skipped&&!campaign().cleared)return t('Follow the arrow · orange scrap, blue cells','Следуй за стрелкой · оранжевый лом, голубые ячейки');
 return t('Collect scrap ','Собери лом ')+Math.min(q.scrap,10)+'/10 · '+t('cells ','ячейки ')+Math.min(q.cell,5)+'/5';
}
function missionProgress(q){
 if(q.evac)return 1;
 if(q.mission.id==='relay')return (q.stage+q.hold/6)/2;
 if(q.mission.id==='arctic')return (Math.min(q.scrap,10)+Math.min(q.cell,5))/16;
 return q.commander?.hp>0?1-.6*q.commander.hp/q.commander.maxHp:Math.min(S.kills,10)*.04;
}
