const RARITIES=[{id:'common',name:'ОБЫЧНАЯ',steps:1,col:'#8baebd',chance:60},{id:'uncommon',name:'НЕОБЫЧНАЯ',steps:2,col:'#65d9a6',chance:27},{id:'rare',name:'РЕДКАЯ',steps:3,col:'#6baaff',chance:10},{id:'epic',name:'ЭПИЧЕСКАЯ',steps:4,col:'#c18dff',chance:3}];
const saveKey='relictSwarm_v01_save';
const RUN_DURATION=900;
const THREAT_MODES=[
 {name:'PROTOCOL I',hint:'Обычная сложность. Базовые волны и механики.',hp:1,speed:1,damage:1,score:1,reward:1},
 {name:'PROTOCOL II',hint:'Больше охотников и элиты, враги опаснее.',hp:1.18,speed:1.04,damage:1.13,score:1.3,reward:1.3},
 {name:'PROTOCOL III',hint:'Сложные смешанные группы, усиленные боссы.',hp:1.39,speed:1.08,damage:1.26,score:1.6,reward:1.6},
 {name:'PROTOCOL IV',hint:'Плотные тактические волны, опасные прорывы.',hp:1.64,speed:1.12,damage:1.42,score:2,reward:2},
 {name:'PROTOCOL V',hint:'Высшая угроза. Проверка сборки, мобильности и выживания.',hp:1.94,speed:1.17,damage:1.6,score:2.5,reward:2.5}
];
let selectedThreat=1;

// First playable mission uses the existing Arctic timeline and protocol rewards.
const HANGAR_MISSIONS=[{id:'arctic',ru:'Арктический рубеж',en:'Arctic Front',duration:RUN_DURATION}];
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
