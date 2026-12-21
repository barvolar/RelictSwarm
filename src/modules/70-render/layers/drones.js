const DRONE_ART_SCALE=.75;
function drawHybridLinks(){}
const rotorWeapons=new Set(['saw','fusion_thermal','fusion_tesla','fusion_frostblade','fusion_magnetblade']);
function drawDrone(pos,d,i){
  const color=DRONES[d.id].color,rotor=rotorWeapons.has(d.id);
  cx.save();cx.translate(pos.x,pos.y);
  // A contact blade has no aim direction. Its axle turns independently of the orbit.
  let a;
  if(rotor){
   a=S.t*8.4;
  }else{
   const locked=d.aimUntil>=S.t&&Number.isFinite(d.aimX)&&Number.isFinite(d.aimY);
   const target=locked?{x:d.aimX,y:d.aimY}:typeof weaponTarget==='function'?weaponTarget(pos,d):chooseCombatTarget(pos.x,pos.y,550,d.id);
   a=target?Math.atan2(target.y-pos.y,target.x-pos.x)+Math.PI/2:ambient+i*1.5;
  }
  // Jets follow the actual gun orientation, including its target lock.
  if(d.id==='flame'||d.id==='cryo')d.visualAimAngle=a-Math.PI/2;
  d.displayAngle=a;
  cx.rotate(a);cx.scale(DRONE_ART_SCALE,DRONE_ART_SCALE);let rank=d.lvl,linked=d.id.startsWith('fusion_');if(linked)cx.scale(1.24,1.24);glow(0,0,35+Math.min(12,rank)*3+(linked?15:0),color,linked?.55:.24);if(linked){ring(0,0,31+Math.sin(ambient*7)*2,color,2.4);for(let j=0;j<4;j++){let an=j*TAU/4+ambient*1.7;circ(Math.cos(an)*29,Math.sin(an)*29,2.5,color)}}cx.save();cx.scale(1,.48);ring(0,10,16,color+'66',2);cx.restore();if(linked){ring(0,0,33+3*Math.sin(ambient*5),color,3);glow(0,0,55,color,.37);for(let z=0;z<6;z++){let a=z*TAU/6+ambient;poly([[Math.cos(a)*22,Math.sin(a)*22],[Math.cos(a-.14)*38,Math.sin(a-.14)*38],[Math.cos(a+.14)*38,Math.sin(a+.14)*38]],'#29485b',color,1.8)}glow(0,0,30,color,.6);}
 if(typeof iceGun==='function'&&iceGun(d,linked,color)){cx.restore();return}
 if(rotor){const thermal=d.id==='fusion_thermal',frost=d.id==='fusion_frostblade',magnet=d.id==='fusion_magnetblade';if(thermal){glow(0,0,58,'#ff681c',.58);ring(0,0,29,'#ffb54a',4);}for(let k=0;k<8;k++){let a=k*TAU/8;poly([[Math.cos(a)*14,Math.sin(a)*14],[Math.cos(a+.19)*27,Math.sin(a+.19)*27],[Math.cos(a+.4)*15,Math.sin(a+.4)*15]],thermal?'#ec6626':frost?'#5dbaee':magnet?'#9972c9':'#b7ad97',thermal?'#fff1a6':frost?'#ecffff':magnet?'#ebd2ff':'#ffdaa6',1.4)}circ(0,0,15,thermal?'#6f281c':'#304957',color,3);circ(0,0,7,color);if(rank>=8){ring(0,0,36,color,3.4);for(let j=0;j<5;j++){let a=j*TAU/5-ambient*5;circ(Math.cos(a)*35,Math.sin(a)*35,3.2,'#fff1b1')}}cx.restore();return}
 if(d.id==='rocket'||d.id==='fusion_starfall'){for(let s of [-1,1]){poly([[s*9,-12],[s*17,-17],[s*20,8],[s*10,14]],'#354758',color,1);rect(s*14-3,-12,6,9,'#b8a1a4')}poly([[-11,-8],[0,-20],[11,-8],[9,13],[-9,13]],'#314558','#bfccd1',1.5);poly([[0,-15],[5,-6],[0,6],[-5,-6]],'#ff918a');glow(0,13,15,RED,.24)}
 else if(d.id==='arc'){for(let s of [-1,1]){poly([[s*9,-11],[s*21,-13],[s*20,8],[s*9,5]],'#354a5d',color,1);circ(s*17,-12,3,color)}poly([[-11,-11],[0,-20],[11,-11],[12,10],[0,17],[-12,10]],'#324257',color,1.6);poly([[0,-14],[5,-2],[-1,0],[3,10],[-6,-1],[0,-3]],color)}
 else if(d.id==='rail'||d.id==='fusion_glacier'){poly([[-16,-9],[-10,-19],[10,-19],[16,-9],[13,17],[-13,17]],'#67533e','#ffe8a6',2);rect(-5,-32,10,34,'#e0d19d');rect(-2,-38,4,17,'#ffffff');for(let k=0;k<3;k++){line(-15,-9+k*10,-8,-9+k*10,'#ffe39c',2);line(8,-9+k*10,15,-9+k*10,'#ffe39c',2)}glow(0,-23,22,'#ffe49c',.4)}
 else if(d.id==='cryo'){poly([[-14,9],[-16,-12],[0,-23],[16,-12],[14,9],[0,19]],'#25445c',color,2);for(let k=0;k<6;k++){let an=k*TAU/6;poly([[Math.cos(an)*8,Math.sin(an)*8],[Math.cos(an-.23)*21,Math.sin(an-.23)*21],[Math.cos(an+.23)*21,Math.sin(an+.23)*21]],'#7bdeff','#ddffff',1)}circ(0,0,6,'#e4ffff');}
 else if(d.id==='mine'||d.id==='fusion_singularity'){poly([[-15,-12],[0,-21],[15,-12],[15,14],[0,19],[-15,14]],'#534637','#ffc36c',2);for(let k=0;k<4;k++){let an=k*TAU/4+Math.PI/4;circ(Math.cos(an)*13,Math.sin(an)*13,3,'#ffc36c')}circ(0,0,8,'#242c39','#ffe2b2',2);circ(0,0,3,'#ffc36c');}
 else if(d.id==='boomer'||d.id==='fusion_inferno'){poly([[-18,-18],[-6,-11],[0,-23],[6,-11],[18,-18],[13,11],[0,17],[-13,11]],'#244a3d',color,2);cx.rotate(ambient*2);for(let k=0;k<3;k++){let a=k*TAU/3;line(0,0,Math.cos(a)*15,Math.sin(a)*15,'#b8ffd7',4)}circ(0,0,5,'#d8ffe6');}
 else if(d.id==='gravity'){poly([[-14,-7],[-9,-20],[9,-20],[14,-7],[12,12],[0,20],[-12,12]],'#372f58',color,2);glow(0,0,27,'#c1a5ff',.5);circ(0,0,10,'#13122a','#d5beff',2);circ(0,0,5,'#02030f');for(let k=0;k<3;k++){const a=k*TAU/3+ambient*3;circ(Math.cos(a)*17,Math.sin(a)*17,3,'#e1ceff')}}
 else if(d.id==='flame'){poly([[-13,11],[-13,-14],[0,-24],[13,-14],[13,11],[0,18]],'#5c342f',color,2);poly([[-7,-23],[7,-23],[6,-9],[-6,-9]],'#ffc37c','#ffe2b3',1);glow(0,-15,27,'#ff742a',.45);circ(0,-14,5,'#ffb04a');}
 else if(d.id==='plasma'){poly([[-14,-4],[-7,-17],[8,-17],[15,-4],[9,11],[-9,11]],'#38566f',color,1.4);for(let k=0;k<3;k++){let a=ambient*1.4+k*TAU/3;circ(Math.cos(a)*13,Math.sin(a)*13,4,color)}circ(0,0,9,'#226da1',color,2);circ(0,0,4,'#c7f4ff')}
 else{poly([[-12,-12],[-3,-17],[10,-12],[13,7],[0,16],[-13,7]],'#315064','#7da9ad',1.4);poly([[-4,-23],[4,-23],[7,-8],[-7,-8]],'#a2b2b7',color,2);rect(-3,-24,6,7,color);poly([[0,-8],[8,0],[0,9],[-8,0]],color,'#c8fff7',1)}
 if(rank>=2){circ(-14,11,3,color);circ(14,11,3,color)}if(rank>=3){line(-18,9,-23,-2,color,2);line(18,9,23,-2,color,2)}if(rank>=8){ring(0,0,24,color,.9);for(let k=0;k<4;k++){let q=k*TAU/4+ambient;circ(Math.cos(q)*24,Math.sin(q)*24,2.5,color)}}
 if(linked && !['fusion_ion','fusion_thermal','fusion_tesla','fusion_starfall','fusion_predator','fusion_glacier','fusion_singularity','fusion_inferno'].includes(d.id)){cx.save();circ(0,0,11,'#132a3a',color,2);cx.textAlign='center';cx.textBaseline='middle';cx.font='bold 19px sans-serif';cx.fillStyle=color;cx.fillText(DRONES[d.id].glyph,0,0);cx.restore();}
 if(d.flash>0){const k=d.flash/.18;glow(0,-25,23,color,.38*k);circ(0,-25,3+4*k,'#dffffb');}
 cx.restore()}
