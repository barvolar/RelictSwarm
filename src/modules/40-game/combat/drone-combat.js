function jetLength(d){
 const upgrade=Math.sqrt(wm(d,'range'));
 return d.id==='cryo'?230+22*upgrade:205+24*upgrade;
}
function mineDrop(center,j,n,gravity){
 const angle=S.t*1.7+j*TAU/n,offset=j===0?0:48+Math.min(j*22,64);
 const radius=gravity?Math.min(offset,20):offset;
 return {x:center.x+Math.cos(angle)*radius,y:center.y+Math.sin(angle)*radius};
}
// Filter before boss priority, charge, cooldown, sounds and on-fire bonuses.
// Distances use the same origin and upgrades as the actual attack.
function weaponTarget(pos,d){
 let reachable=null;
 switch(d.id){
  case 'cryo':case 'flame':{
   const muzzle=d.id==='cryo'?15:20,end=muzzle+jetLength(d);
   reachable=(e,dist2)=>dist2>=muzzle*muzzle&&dist2<=(end+(e.r||0))**2;
   break;
  }
  case 'fusion_thermoshock':case 'fusion_plasmamelt':{
   const end=fusionConeLength(d);
   reachable=(e,dist2)=>d.id==='fusion_plasmamelt'?dist2<(end+(e.r||0))**2:dist2<=(end+(e.r||0))**2;
   break;
  }
  case 'boomer':case 'fusion_inferno':case 'fusion_arcdisc':case 'fusion_trapdisc':{
   const special=d.id==='fusion_arcdisc'||d.id==='fusion_trapdisc';
   const end=discTravel(d)+(special?20+15:21+13);
   reachable=(e,dist2)=>dist2<(end+(e.r||0))**2;
   break;
  }
  case 'mine':{
   const n=Math.min(4,1+wm(d,'count')),points=[];
   for(let j=0;j<n;j++)points.push(mineDrop(S.player,j,n,false));
   reachable=e=>points.some(p=>(e.x-p.x)**2+(e.y-p.y)**2<MINE_TRIGGER**2);
   break;
  }
 }
 return chooseCombatTarget(pos.x,pos.y,550,d.id,reachable);
}
function droneUpdate(dt){
 const haste=(S.haste||1)*(S.rageTimer>0?1.45:1)*(S.tacticHasteUntil>S.t?1.25:1);
 for(let i=0;i<S.drones.length;i++){
  const d=S.drones[i],meta=DRONES[d.id],rank=d.lvl;globalThis.activeDamageSource=d.id;
  const pos=getDronePos(d,i),linked=S.hybrids.some(h=>HYBRIDS[h.id].a===d.id||HYBRIDS[h.id].b===d.id);
  d.cd-=dt;d.hitCd-=dt*(S.rageTimer>0?1.45:1);d.flash=Math.max(0,(d.flash||0)-dt);
  const baseDmg=calculateWeaponDamage(S.playerDmg,rank,wm(d,'power'),S.rageTimer>0);
  if(['saw','fusion_thermal','fusion_tesla','fusion_frostblade','fusion_magnetblade'].includes(d.id)){
   const positions=sawPositions(d,i),thermal=d.id==='fusion_thermal',tesla=d.id==='fusion_tesla',frost=d.id==='fusion_frostblade',magnet=d.id==='fusion_magnetblade';
   if(tesla){d.zapCd=(d.zapCd||0)-dt*(S.rageTimer>0?1.45:1);if(d.zapCd<=0){const near=closest(S.player.x,S.player.y,365);if(near){scheduleChain(pos,near,3+Math.min(12,wm(d,'jumps')),22*baseDmg,260,'#ffe5a6',.22);d.zapCd=.95/(S.haste||1)}}}
   if(magnet&&!(S.timeStopTimer>0)){for(const pp of positions)for(const e of S.enemy){if(e.hp<=0||e.elite)continue;const dx=pp.x-e.x,dy=pp.y-e.y,dd=Math.hypot(dx,dy);if(dd>30&&dd<130+wm(d,'radius')*8){let pull=(90+wm(d,'force')*28)*dt;e.x+=dx/dd*pull;e.y+=dy/dd*pull;}}}
   const speedBoost=1+Math.log1p(wm(d,'spin'))*.25,overflow=1+Math.max(0,wm(d,'count')-9)*.14+Math.max(0,wm(d,'radius')-13)*.08;
   if(d.hitCd<=0){let found=0;
    for(const pp of positions){for(const e of S.enemy){
      if(e.hp>0&&Math.hypot(e.x-pp.x,e.y-pp.y)<e.r+(26+Math.min(12,Math.sqrt(rank)*2))){
       if(frost&&e.frost>0)shatterFrozen(e,18*baseDmg,56);
       if(e.hp<=0)continue;
       hurtEnemy(e,(16+Math.sqrt(rank)*4)*baseDmg*speedBoost*overflow*(magnet?1.18:1),{knock:rank>=7?8:4,burn:thermal?1.3:0,stun:tesla?.08:frost?.35:0,slow:frost?2:0});if(frost&&e.hp>0){e.frost=Math.max(e.frost||0,1.8);applyChill(e,15)}found++;
      }
    }}
    if(tesla&&found){const near=closest(pos.x,pos.y,280);if(near)scheduleChain(pos,near,2+Math.min(8,wm(d,'jumps')),22*baseDmg,235,'#ffe9a1',.20)}
    if(found){if(typeof relictUse==='function')relictUse(d.id);sfx('sawHit',.8);d.hitCd=Math.max(.13,(.36-Math.min(rank,12)*.007)/(speedBoost*(S.haste||1)));if(Math.random()<.15)burst(pos.x,pos.y,thermal?'#ff8a45':AMBER,3,65);}
   }
   // THERMOPILA is a *new persistent trail weapon*, not merely a colored ring.
   if(thermal){d.trailTimer=(d.trailTimer||0)-dt;if(d.trailTimer<=0){d.trailTimer=.38;for(const pp of positions){
    if(S.effects.filter(e=>e.thermalTrail).length<25)S.effects.push({source:d.id,x:pp.x,y:pp.y,r:38+Math.min(rank,12)*.9,life:2.3,clock:0,damage:(rank<=4?115:45)*baseDmg,col:'#ff8d43',fire:true,thermalTrail:true});
    if(Math.random()<.13)burst(pp.x,pp.y,'#ff9d42',2,60);
   }}}
   // Glacial blades leave compact cold wakes; this gives the fusion a real
   // defensive zone instead of being only a weaker saw with a freeze colour.
   if(frost){d.frostWakeTimer=(d.frostWakeTimer||0)-dt;if(d.frostWakeTimer<=0){
    d.frostWakeTimer=.56;
    for(const pp of positions){
     if(S.effects.filter(e=>e.frostBladeWake).length<18)
      S.effects.push({source:d.id,x:pp.x,y:pp.y,r:39,life:1.9,clock:0,
       damage:34*baseDmg,col:'#abedff',ice:true,chill:16,frostBladeWake:true});
    }
   }}
   // A fusion consumes two modules; orbital builds must not lose the
   // ranged boss pressure supplied by their original cryo/plasma/gravity part.
   // Distinct visual pulses preserve their primary orbit combat identity.
   if(thermal||frost||magnet){
    d.resonanceCd=(d.resonanceCd||0)-dt;
    if(d.resonanceCd<=0){
     const boss=S.bosses.find(e=>e.hp>0&&Math.hypot(e.x-pos.x,e.y-pos.y)<540);
     if(boss){
      const color=thermal?'#ff9959':frost?'#a5efff':'#c7a2ff';
      const pulse=baseDmg*(thermal?140:frost?42:190);
      hurtEnemy(boss,pulse,{burn:thermal?2.5:0,stun:frost?.22:0,slow:frost?1.5:0});
      if(frost&&boss.hp>0)applyChill(boss,22);
      S.fx.push({type:'beam',a:{x:pos.x,y:pos.y},b:{x:boss.x,y:boss.y},life:.30,max:.30,col:color,width:thermal?6:4});
      d.resonanceCd=thermal?.85:frost?1.25:1.15;
     }
    }
   }
   continue;
  }
  const target=weaponTarget(pos,d);
  // A seeder lays traps on cooldown. Only targeted weapons need a live enemy to fire.
  if(!target&&d.id!=='mine'){d.railCharging=false;continue;}
   if(d.id==='rail'||d.id==='fusion_glacier'){
     // Start charge only with a valid target, then fire when countdown reaches zero.
     if(!d.railCharging&&d.cd<=0){
       const speed=haste*(1+Math.log1p(wm(d,'rate'))*.40)*(1+Math.log1p(rank-1)*.16);
       d.chargeDuration=Math.max(.11,Math.min(.72,.72/Math.sqrt(speed)));
       d.cd=d.chargeDuration;d.railCharging=true;
       sfx('railCharge',.70,false,Math.min(1.65,Math.max(.8,(audioBuffers.railCharge?.duration||.7)/d.chargeDuration)));
       continue;
     }
     if(d.cd>0)continue;
     d.railCharging=false;
   }else if(d.cd>0)continue;
   // Hold the exact fired-at direction until the visible beam fades.
  if(target){d.aimX=target.x;d.aimY=target.y;d.aimUntil=S.t+.23;}
  d.flash=.18;
  if(typeof relictUse==='function')relictUse(d.id);sfxWeapon(d.id);
  // Preserve the .19-second firing floor; excess attack speed becomes extra damage.
  const {cooldown,attackOverflow}=calculateWeaponCooldown(meta.base,haste,wm(d,'rate'),rank);
  d.cd=cooldown;
  if(target)tacticWeaponFired(d,pos,target,baseDmg);
  if(d.id==='fusion_ion'){
   const n=Math.min(5,1+wm(d,'beams'));
   for(let j=0;j<n;j++){
    const off=(j-(n-1)/2)*16,source=weaponMuzzle(pos,target,off,30);
    launchBullet(source.x,source.y,target,42*baseDmg,'fusion_ion',2+Math.floor(rank/8));
    const ionMuzzle=aimGeometry(source,target);S.fx.push({type:'beam',a:source,b:{x:source.x+ionMuzzle.dx*32,y:source.y+ionMuzzle.dy*32},life:.12,max:.12,col:'#cc9bff',width:3.4});
   }
   target.marked=Math.max(target.marked||0,3.5);scheduleChain(weaponMuzzle(pos,target,0,30),target,5+Math.min(10,wm(d,'jumps')),35*baseDmg,250,'#d5afff',.18,1.08);burst(target.x,target.y,'#b6dfff',16,135);continue;
  }
  if(d.id==='fusion_starfall'||d.id==='fusion_predator'){
   const star=d.id==='fusion_starfall',n=Math.min(8,3+wm(d,'salvo'));
   let marks=[target];
   if(!star){
    const maxMarks=1+Math.min(4,wm(d,'beams'));
    marks=S.enemy.filter(e=>e.hp>0&&Math.hypot(e.x-target.x,e.y-target.y)<260)
     .sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y)).slice(0,maxMarks);
    if(!marks.length)marks=[target];
    for(const e of marks){e.marked=4;S.fx.push({type:'beam',a:weaponMuzzle(pos,e,0,30),b:{x:e.x,y:e.y},life:.28,max:.28,col:RED,width:4});}
   }
   for(let j=0;j<n;j++){const angle=j*TAU/n+S.t;
    S.bullets.push({source:d.id,type:'rocket',x:pos.x+Math.cos(angle)*14,y:pos.y+Math.sin(angle)*14,vx:Math.cos(angle)*90,vy:Math.sin(angle)*90,target:star?target:marks[j%marks.length],spd:390,life:4,r:7,dmg:(star?39:47)*baseDmg,col:star?BLUE:RED,blast:Math.min(175,74+wm(d,'blast')*19),hybrid:star?'starfall':'predator'});
   }continue;
  }
  // v0.7: each recipe below is a real alternative combat mechanism, not just a renamed drone.
  if(d.id.startsWith('fusion_') && fireFusionSpecial(d,pos,target,baseDmg,rank))continue;
  if(d.id==='pulse'){
   const total=Math.min(7,1+wm(d,'beams')+(rank>=8?1:0)),pierce=wm(d,'pierce')+(rank>=8?1:0);
   for(let j=0;j<total;j++){
    const offset=(j-(total-1)/2)*13,source=weaponMuzzle(pos,target,offset,24);
    launchBullet(source.x,source.y,target,(17+Math.sqrt(rank)*8)*baseDmg*(1+.14*Math.max(0,wm(d,'beams')-6))/(1+.18*(total-1)),'pulse',pierce);
    const muzzleDir=aimGeometry(source,target);S.fx.push({type:'pulseFlash',a:source,b:{x:source.x+muzzleDir.dx*12,y:source.y+muzzleDir.dy*12},life:.10,max:.10,col:TEAL,width:rank>=8?3.3:1.8});
   }
  }
  if(d.id==='arc'){
   scheduleChain(weaponMuzzle(pos,target,0,24),target,2+Math.min(20,wm(d,'jumps')),(16+Math.sqrt(rank)*5)*baseDmg*attackOverflow*(1+.07*Math.max(0,wm(d,'jumps')-20))/2.2,205+28*Math.sqrt(wm(d,'range')),PURPLE,.09);
   if(rank>=8){const next=closest(target.x+32,target.y+32,260,target);if(next)scheduleChain(weaponMuzzle(pos,next,0,24),next,2+Math.min(20,wm(d,'jumps')),14*baseDmg*attackOverflow*(1+.07*Math.max(0,wm(d,'jumps')-20)),215+28*Math.sqrt(wm(d,'range')),'#d9c1ff',.12);}
  }
  if(d.id==='rail'||d.id==='fusion_glacier'){
   // Railgun: hits every enemy crossing a long, thick laser corridor. Charging flash is visible before the shot.
   const isIce=d.id==='fusion_glacier',a=aimGeometry(pos,target),origin=weaponMuzzle(pos,target,0,27),length=Math.min(1500,640+55*Math.sqrt(wm(d,'pierce'))),width=(isIce?21:11)+6*Math.sqrt(wm(d,'width'));
   const end={x:origin.x+a.dx*length,y:origin.y+a.dy*length};
   let hits=0;
   for(const e of S.enemy){if(e.hp>0&&pointSegmentDist(e.x,e.y,origin.x,origin.y,end.x,end.y)<e.r+width/2){if(isIce&&e.frost>0)shatterFrozen(e,20*baseDmg,60);if(e.hp<=0)continue;hurtEnemy(e,((isIce?155:100)*baseDmg+rank*7)*attackOverflow,{knock:isIce?8:20,stun:isIce?.9+wm(d,'freeze')*.13:.07,slow:isIce?2.2:0});if(isIce&&e.hp>0){e.frost=1.9;applyChill(e,21+wm(d,'freeze')*6);}hits++;}}
   S.fx.push({type:'rail',isIce,a:origin,b:end,life:.44,max:.44,col:isIce?'#a6edff':'#ffd886',width});
   burst(origin.x,origin.y,isIce?'#b6f4ff':'#ffecb9',21,120);if(hits)shake=Math.max(shake,4);continue;
  }
  if(d.id==='cryo'){
   const a=aimGeometry(pos,target),length=jetLength(d),half=Math.PI/6; // Fixed 60-degree cone
   const origin=weaponMuzzle(pos,target,0,15),chillPower=20*(1+Math.log1p(wm(d,'chill'))*.56);
   for(const e of S.enemy){if(e.hp<=0)continue;
    const dx=e.x-origin.x,dy=e.y-origin.y,rr=Math.hypot(dx,dy);if(rr>length+e.r)continue;
    if(Math.atan2(Math.abs(a.dx*dy-a.dy*dx),a.dx*dx+a.dy*dy)<half){
     const extra=e.chill>0?Math.log1p(wm(d,'chill'))*.22:0;
     hurtEnemy(e,(14+Math.sqrt(rank)*6)*baseDmg*attackOverflow*(1+extra),{slow:.7});
     applyChill(e,chillPower);
    }
   }
   const wave={type:'cryo',owner:d,x:origin.x,y:origin.y,ang:Math.atan2(a.dy,a.dx),length,half,life:.44,max:.44,seed:rand(0,500)};
   const live=S.fx.find(f=>f.type==='cryo'&&f.owner===d);
   if(live)Object.assign(live,wave);else S.fx.push(wave);
   burst(origin.x+a.dx*Math.min(length*.65,180),origin.y+a.dy*Math.min(length*.65,180),'#b1f7ff',8,82);continue;
  }
  if(d.id==='mine'||d.id==='fusion_singularity'){
   const gravityMine=d.id==='fusion_singularity',n=Math.min(4,(gravityMine?2:1)+wm(d,'count'));
   // Keep the trail on the flight path. At rest avoid hiding the trap beneath the hull.
   const center=gravityMine?target:(target||S.player.moving?S.player:pos);
   // Mines accumulate strategically but there is a hard cap for mobile performance.
   for(let j=0;j<n;j++){
    const point=mineDrop(center,j,n,gravityMine);
    S.mines.push({source:d.id,x:point.x,y:point.y,r:12,blast:Math.min(200,(gravityMine?86:67)+wm(d,'blast')*17),damage:(gravityMine?140:54)*baseDmg*(1+.12*Math.max(0,wm(d,'count')-3)),life:gravityMine?18:15,arm:.45,col:gravityMine?'#c5a6ff':'#ffc36c',gravityMine,gravRadius:Math.min(280,155+wm(d,'blast')*15),force:Math.min(390,155*Math.pow(1.22,wm(d,'force')))});
   }
   if(S.mines.length>48)S.mines.splice(0,S.mines.length-48);
   burst(pos.x,pos.y,'#ffc36c',6,70);continue;
  }
  if(d.id==='boomer'||d.id==='fusion_inferno'){
   const fireDisc=d.id==='fusion_inferno',n=Math.min(5,(fireDisc?2:1)+wm(d,'count')),a=aimGeometry(pos,target),range=discTravel(d);
   for(let j=0;j<n;j++){const offset=(j-(n-1)/2)*.16,ang=Math.atan2(a.dy,a.dx)+offset,source=weaponMuzzle(pos,target,(j-(n-1)/2)*9,21);
    S.bullets.push({source:d.id,type:'boomer',x:source.x,y:source.y,vx:Math.cos(ang)*510,vy:Math.sin(ang)*510,spd:510,travel:0,range,returning:false,owner:d,damage:(fireDisc?44:32)*baseDmg*(1+.12*Math.max(0,wm(d,'count')-4)+.03*Math.max(0,wm(d,'range')-16))/(1+.12*(n-1)),life:3.5,col:fireDisc?'#ff9c5b':'#8affb2',r:13,hitIds:new Set(),pierce:999,fireDisc,trailClock:0});
   }continue;
  }
  if(d.id==='gravity'){
   // A physical projectile leaves the turret before opening a gravity well at its destination.
   const a=aimGeometry(pos,target),origin=weaponMuzzle(pos,target,0,20);
   const radius=90+20*Math.sqrt(wm(d,'radius'));
   S.bullets.push({source:d.id,type:'gravitySeed',x:origin.x,y:origin.y,vx:a.dx*430,vy:a.dy*430,
    tx:target.x,ty:target.y,life:2.0,r:8,owner:d,spd:430,col:'#be9cff',
    wellRadius:radius,force:115*(1+.22*Math.log1p(wm(d,'force'))),
    wellDamage:(12+Math.sqrt(rank)*4)*baseDmg*attackOverflow,wellLife:2.8+.5*Math.sqrt(wm(d,'duration'))});
   continue;
  }
  if(d.id==='flame'){
   const a=aimGeometry(pos,target),origin=weaponMuzzle(pos,target,0,20),length=jetLength(d),half=Math.PI/9; // 40-degree stream
   const igniteDps=7*S.playerDmg*(1+.25*wm(d,'ignite'));
   for(const e of S.enemy){if(e.hp<=0)continue;
    const dx=e.x-origin.x,dy=e.y-origin.y,rr=Math.hypot(dx,dy);if(rr>length+e.r)continue;
    if(Math.atan2(Math.abs(a.dx*dy-a.dy*dx),a.dx*dx+a.dy*dy)<half)
     hurtEnemy(e,(8+Math.sqrt(rank)*3.7)*baseDmg*attackOverflow,{burn:4,burnPower:igniteDps});
   }
   // Keep one visual jet per flamethrower. Its emitter is resolved from the
   // LIVE drone position when drawing, rather than freezing at the fired position.
   const jet=S.fx.find(f=>f.type==='flame'&&f.owner===d);
   const visual={type:'flame',owner:d,x:origin.x,y:origin.y,ang:Math.atan2(a.dy,a.dx),length,half,life:.35,max:.35,seed:rand(0,500)};
   if(jet)Object.assign(jet,visual);else S.fx.push(visual);
   burst(origin.x+a.dx*Math.min(length*.6,170),origin.y+a.dy*Math.min(length*.6,170),'#ffb04e',7,75);continue;
  }
  if(d.id==='rocket'){
   const count=Math.min(9,1+wm(d,'salvo')+(rank>=8?1:0));
   for(let j=0;j<count;j++){
    const angle=j*TAU/count+S.t,offset=(j-(count-1)/2)*10;
    S.bullets.push({source:d.id,type:'rocket',x:pos.x+offset,y:pos.y+offset*.3,vx:Math.cos(angle)*60,vy:Math.sin(angle)*60,target,spd:315+rank*10,life:3.3,r:6,dmg:(27+Math.sqrt(rank)*12)*baseDmg*(1+.13*Math.max(0,wm(d,'salvo')-8))/(1+.19*(count-1)),col:RED,blast:54+22*Math.sqrt(wm(d,'blast'))});
   }
  }
  if(d.id==='plasma'){
   const radius=Math.min(240,61+Math.min(11,rank)*6+Math.min(9,wm(d,'radius'))*21);
   const duration=Math.min(9,2.1+Math.sqrt(rank)*.25+Math.min(14,wm(d,'duration'))*.65);
   S.effects.push({source:d.id,x:target.x,y:target.y,r:radius,life:duration,clock:0,damage:(9+Math.sqrt(rank)*4)*baseDmg*(1+.07*Math.max(0,wm(d,'radius')-9)+.06*Math.max(0,wm(d,'duration')-14))/1.8,col:BLUE,fire:true});
   if(rank>=8)damageArea(target.x,target.y,radius*.48,14*baseDmg,{color:BLUE,slow:.45});
   burst(target.x,target.y,BLUE,7,95);
  }
 }
 globalThis.activeDamageSource=null;
}
