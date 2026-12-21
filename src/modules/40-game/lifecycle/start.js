function start(options){
 const practice=options?.practice===true;
 const {mission:selected,role,weapon}=hangarSelection(practice?null:save.loadout);
 const mission=(practice||missionOpen(campaign(),HANGAR_MISSIONS.indexOf(selected)))?selected:HANGAR_MISSIONS[0];
 perfReset();trainingMode=false;runId++;S={missionId:practice?null:mission.id,role:practice?null:role,threat:1,t:0,elapsed:0,player:{x:0,y:0,hp:120,maxHp:120,speed:225*(practice?1:role.speed||1),rad:17,inv:1,hit:0,dx:0,dy:-1,dashCd:0,dashTime:0,regen:0},cam:{x:0,y:0},lvl:1,xp:0,xpNeed:19,playerDmg:1,magnet:100,haste:1,armor:0,healBonus:0,critChance:0,critMultiplier:1.5,xpBonus:0,buffDuration:1,dashCooldown:3.6,score:0,kills:0,shards:0,enemy:[],bullets:[],enemyBullets:[],pickups:[],parts:[],fx:[],floaters:[],drones:[{id:weapon,lvl:1,cd:0,hitCd:0,mods:{}}],mines:[],gravityWells:[],effects:[],chains:[],hazards:[],hybrids:[],fusionCores:0,bossOrder:shuffledBosses('boss'),synthOrder:shuffledBosses('synth'),tactics:{},tacticChoices:[],tacticFiredCount:0,tacticNaniteKills:0,tacticArmor:0,tacticShieldReady:false,tacticShieldAt:0,tacticLastNanoAt:-1000,tacticLastShrapnelAt:-1000,tacticLastChainAt:-1000,tacticLastRetaliationAt:-1000,tacticNextCryoAt:14,tacticFields:[],synthFlags:[false,false,false],powerupClock:rand(45,60),rageTimer:0,timeStopTimer:0,invulnTimer:0,magnetTimer:0,dead:false,wins:false,spawn:0,spawnCount:0,raidFlags:RAID_EVENTS.map(()=>false),upgrades:[],pendingUp:0,rerollsRemaining:1,rerollsUsed:0,bossFlags:BOSS_EVENTS.map(()=>false),bosses:[],clock:0,regenT:0};
 if(!practice)configureSortie(S,mission,weapon,campaign());
 balInit();$('bossWrap').classList.add('hidden');$('wavebanner').classList.add('hidden');$('toast').classList.add('hidden');setMode('playing');sfx('level',.75);
 if(!practice){
  S.spawn=1.6;
  for(let i=0;i<4;i++)fieldEnemy(i===0&&mission.id==='relay'?'brute':'scarab',280,i*TAU/4);
 }
 updateHUD();
}
function weaponSummary(){const owned=Object.entries(S.tactics||{}).filter(([,level])=>level>0).map(([id,level])=>{const m=TACTICS.find(a=>a.id===id);return m?'<span style="white-space:nowrap">'+m.glyph+' '+tacticLanguage(m.en,m.name)+' '+tacticLanguage('LV.','УР.')+level+'</span>':''}).filter(Boolean).join(' · ');return `<div class="line"></div><div class="label">КОНФИГУРАЦИЯ ОРУЖИЯ</div><div class="tiny" style="margin:10px 0;line-height:1.9">${S.drones.map(d=>`<b style="color:${DRONES[d.id].color}">${DRONES[d.id].name} ур. ${d.lvl}</b>: ${weaponBranches(d.id).filter(m=>wm(d,m[0])>0).map(m=>m[1]+' '+wm(d,m[0])).join(', ')||'Без модулей'}`).join('<br>')}</div>${owned?'<div class="line"></div><div class="label">'+tacticLanguage('TACTICAL MODULES','ТАКТИЧЕСКИЕ МОДУЛИ')+'</div><div class="tiny" style="line-height:1.9">'+owned+'</div>':''}`}
