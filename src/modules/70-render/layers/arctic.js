/* Sprite coordinates use the unscaled 1254px art boards. Art is embedded at build
   time so the same renderer works from file:// and in all four distributables. */
const arcticArt = {};
const arcticUrls = /*ARCTIC_ASSETS*/{};
if(typeof Image!=='undefined'){
 for(const [name,url] of Object.entries(arcticUrls)){
  const image=new Image();
  arcticArt[name]=image;
  if(name==='hero')image.onload=()=>{
   SKIN_PREVIEW_CACHE.clear();
   const preview=document.querySelector('.home-unit .skin-canvas-preview');
   if(preview)preview.outerHTML=skinSvg(save.skin);
  };
  image.src=url;
 }
}
function iceReady(name){return !!arcticArt[name]?.naturalWidth}
function stamp(name,box,x,y,w,h=w*box[3]/box[2]){
 const img=arcticArt[name],s=img.width/1254;
 cx.drawImage(img,box[0]*s,box[1]*s,box[2]*s,box[3]*s,x-w/2,y-h/2,w,h);
}
const iceUnits={
 scarab:['bugs',[76,33,295,340]],hunter:['bugs',[461,21,326,352]],
 brute:['bugs',[856,22,351,358]],sentry:['bugs',[68,402,312,365]],
 hive:['bugs',[438,403,380,373]],phantom:['bugs',[852,411,371,360]],
 boss1:['bugs',[21,791,401,405],1],boss2:['bugs',[426,790,401,406]],
 boss3:['bugs',[831,794,396,405],1],synth1:['tech',[27,10,394,392],1],
 synth2:['tech',[435,3,399,401],1],synth3:['tech',[854,3,374,400],1],
 omega:['tech',[0,408,454,411],1]
};
function iceEnemy(e){
 const art=iceUnits[e.id];
 if(!art||!iceReady(art[0]))return false;
 const r=e.r,beat=Math.sin(e.t*(e.elite?5:15)+e.seed);
 cx.save();
 if(art[2])cx.rotate(Math.PI);
 cx.rotate(beat*(e.elite?.025:.065));
 const width=r*(e.elite?2.16:2.48);
 if(e.elite){
  // Track the phase of a boss reactor independently of its collision circle.
  for(const side of [-1,1]){
   const y=r*(.54+.05*beat);
   poly([[side*r*.55,y],[side*r*.72,y],[side*r*.65,y+r*(.7+.17*beat)]],ENEMY[e.id].col+'bd');
  }
 }
 stamp(art[0],art[1],0,beat*r*.04,width,width*art[1][3]/art[1][2]);
 cx.restore();
 if(e.elite){
  glow(0,0,r*.63,ENEMY[e.id].col,.2+.12*beat);
  if(e.id.startsWith('synth'))ring(0,0,r*1.25,'#fff5b4',2);
  if(e.phase)ring(0,0,r*1.31,'#fffbcb',3+beat);
  if(e.shield>0){ring(0,0,r*1.18,'#baf9ff',5);glow(0,0,r*1.4,BLUE,.2)}
 }
 if(e.hit>0)glow(0,0,r*1.65,'#fff2d6',.82);
 if(e.frost>0||e.chill>25)ring(0,0,r*1.18,'#a4ffff',2);
 if(e.burn>0)ring(0,0,r*1.14,'#ff8b38',2);
 return true;
}
const stationFrames=[
 [25,31,401,409],[447,53,359,387],[838,75,378,346],[26,541,401,204],
 [430,519,396,252],[841,454,378,362],[65,856,346,354],[448,866,375,345],[835,882,380,315]
];
function iceStation(kind,phase){
 stamp('base',stationFrames[kind],0,0,218);
 stamp('base',stationFrames[3],167,0,145);
 const t=ambient,beat=.5+.5*Math.sin(t*3+phase);
 if(kind===1){
  // Rotate just the rotor inside the stationary grille and snowy frame.
  cx.save();cx.translate(1.5,2.7);
  cx.beginPath();cx.arc(0,0,58,0,TAU);cx.clip();
  cx.rotate(t*1.65+phase);
  stamp('base',[529,151,200,200],0,0,121.45);
  cx.restore();
  glow(1.5,2.7,30,'#ff912a',.18+.28*beat);
 }else if(kind===0){
  glow(2,7,62,'#00ffeb',.15+.6*beat);
  for(let k=0;k<4;k++){
   const a=t*1.6+phase+k*Math.PI/2;
   cx.beginPath();cx.arc(2,7,26,a,a+.48);
   cx.strokeStyle='#baffff';cx.lineWidth=2;cx.stroke();
  }
 }else{
  for(let k=-1;k<=1;k++){
   const heat=.5+.5*Math.sin(t*5+phase-k*1.4);
   rect(k*16-4,10,8,29,'rgba(118,37,8,'+(.56*(1-heat))+')');
   glow(k*16,24,29,'#ffb426',.68*heat);
  }
 }
 const u=(t*.82+phase)%1;
 glow(119+96*u,0,20,'#ffb32a',.72*Math.sin(Math.PI*u));
}
function iceGround(x,y,w,h){
 if(!iceReady('ice'))return false;
 // Mirror neighbouring tiles to keep every seam continuous.
 const tile=768;
 for(let i=Math.floor(x/tile);i*tile<x+w;i++)for(let j=Math.floor(y/tile);j*tile<y+h;j++){
  cx.save();cx.translate((i+(i&1))*tile,(j+(j&1))*tile);
  cx.scale(i&1?-1:1,j&1?-1:1);cx.drawImage(arcticArt.ice,-1,-1,tile+2,tile+2);cx.restore();
 }
 rect(x-1,y-1,w+2,h+2,'#09254442');
 if(iceReady('base')){
  // The perimeter is outside the playable space. Interior props are flat decals only.
  for(let i=-5;i<=5;i++)for(const d of [-1,1]){
   for(const axis of [0,1]){
    let u=axis?d*1900:i*337,v=axis?i*337:d*1900;
    if(u<x-200||u>x+w+200||v<y-200||v>y+h+200)continue;
    cx.save();cx.translate(u,v);if(axis)cx.rotate(Math.PI/2);
    iceStation((i+5+axis)%3,12-i*.18+axis+d);
    cx.restore();
   }
  }
  cx.save();cx.globalAlpha=.38;
  for(let i=Math.floor((x-100)/540);i*540<x+w+100;i++)for(let j=Math.floor((y-100)/440);j*440<y+h+100;j++){
   let n=seed(i+4,j+18),u=i*540+80+320*n,v=j*440+100+230*seed(j+14,i+7);
   if(Math.abs(u)>1650||Math.abs(v)>1640)continue;
   cx.save();cx.translate(u,v);cx.rotate(n*TAU);
   stamp('base',stationFrames[n>.75?8:n>.35?6:7],0,0,62+n*52);
   cx.restore();
  }
  cx.restore();
 }
 return true;
}
// Only the visible paint changes. Keep the 32 existing unlocks and attachments.
const icePaint=new WeakMap(),iceMotion=new WeakMap();
function iceHull(skin){
 if(skin.skinIndex===1)return arcticArt.hero;
 if(!icePaint.has(skin)){
  const tile=document.createElement('canvas');tile.width=tile.height=627;
  const g=tile.getContext('2d');g.drawImage(arcticArt.hero,0,0,627,627);
  g.globalCompositeOperation='source-atop';g.globalAlpha=.54;g.fillStyle=skin.metal||skin.plate;
  g.fillRect(0,0,627,627);icePaint.set(skin,tile);
 }
 return icePaint.get(skin);
}
function iceFacing(p,target,menu){
 if(menu)return target;
 let m=iceMotion.get(p);
 if(!m){m={angle:target,t:ambient,turn:0};iceMotion.set(p,m)}
 const dt=Math.max(0,ambient-m.t),diff=target-m.angle;
 m.t=ambient;
 const drift=Math.atan2(Math.sin(diff),Math.cos(diff));
 m.angle+=drift*(1-Math.exp(-dt*17));
 m.turn=clamp(drift,-1,1);
 return m.angle;
}
function iceRobot(p,skin,menu){
 if(!iceReady('hero'))return false;
 const t=ambient,turn=iceMotion.get(p)?.turn||0,thrust=p.dashTime>0?2:p.moving?1:0;
 const paint=iceHull(skin);
 cx.save();cx.translate(0,Math.sin(t*4)*1.1);cx.rotate(turn*-.08);
 drawSkinDecor(skin,0);
 for(const d of [-1,1]){
  cx.save();cx.translate(d*12,10+Math.sin(t*5+d)*1.1);
  cx.rotate(turn*.4-d*(.17+.08*Math.sin(t*4)-thrust*.06));
  const len=menu?7:(10+thrust*14)*(1+.12*Math.sin(t*38+d));
  glow(0,20,12,skin.core,.55);
  poly([[-4,17],[4,17],[0,20+len]],skin.core);
  poly([[-2,17],[2,17],[0,19+len*.64]],'#edffff');
  cx.drawImage(paint,d<0?178:318,409,130,172,-10,-6,20,26);
  cx.restore();
 }
 // Side housings replace the fixed demo barrels. Actual weapons use getDronePos.
 for(const d of [-1,1]){
  cx.save();cx.translate(d*24,Math.sin(t*4+d)*1.6);cx.rotate(d*.1+turn*.12);
  cx.drawImage(paint,d<0?12:456,410,162,183,-9,-11,18,21);cx.restore();
 }
 cx.drawImage(paint,152,19,328,305,-23.6,-22.75,47.2,43.9);
 if(skin.skinIndex!==1)poly([[0,-6],[5.6,0],[0,6],[-5.6,0]],skin.core,skin.light,1);
 glow(0,0,13,skin.core,.3+.2*Math.sin(t*5));
 drawSkinDecor(skin,1);cx.restore();return true;
}
function iceGun(d){
 if(!Object.hasOwn(arcticArsenal.variants,d.id))return false;
 arcticArsenal.draw(cx,d.id,ambient,clamp((d.flash||0)/.18,0,1));
 return true;
}
const iceIcons=new Map();
function iceIcon(id,fallback){
 if(!Object.hasOwn(arcticArsenal.variants,id))return fallback;
 if(!iceIcons.has(id)){
  const icon=document.createElement('canvas');icon.width=icon.height=112;
  const g=icon.getContext('2d');
  g.translate(56,60);g.scale(1.76,1.76);
  arcticArsenal.draw(g,id,0);
  iceIcons.set(id,icon.toDataURL());
 }
 return '<img class="ice-icon" alt="" src="'+iceIcons.get(id)+'">';
}
function iceVortex(well){
 const radius=well.r;
 cx.save();cx.translate(well.x,well.y);cx.rotate(-ambient*2.9);
 const tint=well.prism?'#43fff9':'#a152ff';
 const grad=cx.createRadialGradient(0,0,0,0,0,radius);
 grad.addColorStop(0,'#03041e');grad.addColorStop(.24,'#1b034af0');
 grad.addColorStop(.45,tint+'99');grad.addColorStop(1,tint+'00');
 circ(0,0,radius,grad);
 for(let i=0;i<6;i++){
  cx.rotate(TAU/6);
  cx.beginPath();cx.moveTo(radius*.18,0);
  cx.bezierCurveTo(radius*.24,radius*.48,-radius*.91,radius*.43,-radius*.9,-radius*.21);
  cx.quadraticCurveTo(-radius*.53,radius*.42,radius*.18,0);
  const ribbon=cx.createLinearGradient(-radius,0,radius*.25,0);
  ribbon.addColorStop(0,tint+'00');ribbon.addColorStop(.7,tint+'9a');ribbon.addColorStop(1,'#eee8ff');
  cx.fillStyle=ribbon;cx.fill();cx.strokeStyle=i%2?tint+'77':'#f1ceff77';cx.lineWidth=1.3;cx.stroke();
 }
 circ(0,0,radius*.17,'#05071b',tint,2);cx.restore();
}
