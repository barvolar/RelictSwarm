const RARITIES=[{id:'common',name:'ОБЫЧНАЯ',steps:1,col:'#8baebd',chance:60},{id:'uncommon',name:'НЕОБЫЧНАЯ',steps:2,col:'#65d9a6',chance:27},{id:'rare',name:'РЕДКАЯ',steps:3,col:'#6baaff',chance:10},{id:'epic',name:'ЭПИЧЕСКАЯ',steps:4,col:'#c18dff',chance:3}];
const saveKey='relictSwarm_v01_save';
const RUN_DURATION=900;
const HANGAR_MISSIONS=[
 {id:'arctic',ru:'Аварийный запуск',en:'Cold start',rx:760,ry:760,
  brief:'Collect 10 scrap and 5 cells. Destroy the guard and evacuate.',info:'Собери 10 лома и 5 ячеек. Уничтожь стража и эвакуируйся.'},
 {id:'relay',ru:'Линия связи',en:'Signal relay',rx:1020,ry:640,
  brief:'Hold each relay for 6 seconds. Use dash to cross the swarm.',info:'Удерживай каждый из двух маяков по 6 секунд. Прорывайся рывком.'},
 {id:'reaper',ru:'Логово Жнеца',en:'Reaper’s nest',rx:750,ry:910,
  brief:'Eliminate 10 scouts, defeat the Reaper and evacuate.',info:'Уничтожь 10 разведчиков, победи Жнеца и эвакуируйся.'}
];
const HANGAR_CLASSES=[
 {id:'allround',ru:'Универсал',en:'All-rounder',speed:1.10,
  path:'M3 19 12 3l9 16-9-4z M12 9v6'},
 {id:'ranged',ru:'Дальний бой',en:'Ranged',min:240,damage:1.2,
  path:'M12 1v6m0 10v6M1 12h6m10 0h6M12 4a8 8 0 1 1 0 16 8 8 0 1 1 0-16M11 12h2'},
 {id:'melee',ru:'Ближний бой',en:'Close combat',max:140,damage:1.2,
  path:'m4 3 3 1 13 15-1 1L4 7zM14 19l5-5M20 3l-3 1-3 4 2 2 4-3zM4 20l5-6 2 2-6 5zM5 14l5 5'}
];
function hangarSelection(raw){
 return {
  mission:HANGAR_MISSIONS.find(m=>m.id===raw?.mission)||HANGAR_MISSIONS[0],
  role:HANGAR_CLASSES.find(c=>c.id===raw?.role)||HANGAR_CLASSES[0],
  weapon:BASE_WEAPONS.includes(raw?.weapon)?raw.weapon:'pulse'
 };
}
function classDamageFactor(role,player,enemy){
 if(!role?.damage)return 1;
 const distance=Math.hypot(enemy.x-player.x,enemy.y-player.y);
 return distance>=(role.min??0)&&distance<=(role.max??Infinity)?role.damage:1;
}

// Campaign state is separate from legacy purchases and records.
const MODULE_PLANS=[
 {id:'power',glyph:'✦',en:'Impact core',ru:'Усилитель удара',enInfo:'+50% weapon damage',ruInfo:'+50% к урону оружия',cost:[10,5],kind:0},
 {id:'crit',glyph:'⌖',en:'Target scanner',ru:'Сканер цели',enInfo:'+15% critical chance',ruInfo:'+15% к шансу критического удара',cost:[12,6],kind:0},
 {id:'focus',glyph:'✧',en:'Focus lens',ru:'Фокусирующая линза',enInfo:'+50% critical damage',ruInfo:'+50% к критическому урону',cost:[14,8],kind:0},
 {id:'shield',glyph:'⬡',en:'Hull plating',ru:'Бронепластины',enInfo:'+35 hull',ruInfo:'+35 к прочности',cost:[8,4],kind:1},
 {id:'magnet',glyph:'◎',en:'Tractor coil',ru:'Магнитная катушка',enInfo:'+90 pickup range',ruInfo:'+90 к радиусу сбора',cost:[10,4],kind:1},
 {id:'drive',glyph:'»',en:'Dash drive',ru:'Маневровый привод',enInfo:'Dash recharges 30% sooner',ruInfo:'Перезарядка рывка на 30% быстрее',cost:[12,6],kind:1},
 {id:'nova',glyph:'✹',en:'Aftershock',ru:'Ударная волна',enInfo:'Every 5th kill releases a damaging shockwave',ruInfo:'Каждая 5-я цель при гибели наносит урон вокруг себя',cost:[20,10],kind:2}
];
const MODULE_CAP=[3,3,1];
function readCampaign(raw={}){
 const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const owned=MODULE_PLANS.map(m=>m.id).filter(id=>Array.isArray(raw?.owned)&&raw.owned.includes(id));
 const fitted={};
 for(const w of BASE_WEAPONS){
  const list=raw?.fitted?.[w];
  fitted[w]=MODULE_CAP.flatMap((cap,k)=>MODULE_PLANS.filter(m=>m.kind===k&&owned.includes(m.id)&&Array.isArray(list)&&list.includes(m.id)).slice(0,cap).map(m=>m.id));
 }
 return {scrap:safe(raw?.scrap),cell:safe(raw?.cell),cleared:Math.min(3,safe(raw?.cleared)),
  skipped:raw?.skipped===true,trained:raw?.trained===true,owned,fitted};
}
function campaign(){
 if(!save.campaign)save.campaign=readCampaign();
 return save.campaign;
}
function lesson(c){
 if(c.skipped||c.trained)return '';
 if(!c.cleared)return 'salvage';
 return c.owned.includes('power')?'fit':'craft';
}
function missionOpen(c,index){
 return index===0||(index<=c.cleared&&!lesson(c));
}
function craftAllowed(c,m){
 return !!m&&!c.owned.includes(m.id)&&c.scrap>=m.cost[0]&&c.cell>=m.cost[1]&&
  (m.kind!==2||c.cleared>=3)&&(!lesson(c)||m.id==='power'&&c.cleared>0);
}
function craftModule(c,id){
 const m=MODULE_PLANS.find(x=>x.id===id);
 if(!craftAllowed(c,m))return false;
 c.scrap-=m.cost[0];c.cell-=m.cost[1];c.owned.push(id);
 return true;
}
function toggleModule(c,w,id){
 const m=MODULE_PLANS.find(x=>x.id===id);
 if(!m||!BASE_WEAPONS.includes(w)||!c.owned.includes(id))return false;
 const list=c.fitted[w],i=list.indexOf(id);
 if(i>=0)list.splice(i,1);
 else{
  if(MODULE_PLANS.filter(x=>x.kind===m.kind&&list.includes(x.id)).length>=MODULE_CAP[m.kind])return false;
  list.push(id);
  if(id==='power')c.trained=true;
 }
 return true;
}
function configureSortie(run,mission,weapon,c){
 const mods=c.fitted[weapon];
 run.sortie={mission,scrap:0,cell:0,stage:0,hold:0,evac:null,guide:null,mods:[...mods]};
 if(mods.includes('power'))run.playerDmg*=1.5;
 if(mods.includes('shield')){run.player.hp+=35;run.player.maxHp+=35}
 if(mods.includes('crit'))run.critChance+=.15;
 if(mods.includes('focus'))run.critMultiplier+=.5;
 if(mods.includes('magnet'))run.magnet+=90;
 if(mods.includes('drive'))run.dashCooldown*=.7;
}
function containInSector(o,mission,pad=0){
 const k=Math.hypot(o.x/(mission.rx-pad),o.y/(mission.ry-pad));
 if(k>1){o.x/=k;o.y/=k}
 return o;
}
function bankSortie(run,c,won){
 const q=run.sortie;
 if(q.banked)return;
 q.banked=true;
 if(!won||run.qaModified)return;
 c.scrap+=q.scrap;c.cell+=q.cell;
 c.cleared=Math.max(c.cleared,HANGAR_MISSIONS.indexOf(q.mission)+1);
}
