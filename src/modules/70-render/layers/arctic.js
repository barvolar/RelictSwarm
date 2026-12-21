/* Sprite coordinates use the unscaled 1254px art boards. Art is embedded at build
   time so the same renderer works from file:// and in all four distributables. */
const arcticArt = {};
const arcticUrls = /*ARCTIC_ASSETS*/{};
if(typeof Image!=='undefined'){
 for(const [name,url] of Object.entries(arcticUrls)){
  const image=new Image();
  arcticArt[name]=image;
  if(name==='hero'&&typeof SKIN_PREVIEW_CACHE!=='undefined')image.onload=()=>{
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
// Joint and cutline coordinates are percentages of each atlas frame.
// Draw the mirrored appendages beneath the shell with an overlapping hinge.
const iceJoints={
 scarab:[[29,39,.32,[0,27,32,31,32,50,18,53,0,63]],[29,59,.28,[0,63,18,53,32,50,32,67,22,69,16,77,0,90]],[31,74,.28,[0,90,16,77,22,69,32,67,37,100,0,100]]],
 hunter:[[26,33,.24,[0,12,34,26,22,51,13,72,0,72]],[32,70,.23,[0,83,34,54,39,100,0,100]]],
 brute:[[21,40,.16,[0,26,27,38,16,51,0,59]],[33,61,.24,[0,59,16,51,31,49,39,66,34,100,0,100]]],
 sentry:[[31,44,.21,[0,28,37,33,33,48,20,58,0,60]],[24,63,.25,[0,60,20,58,33,48,30,73,20,75,0,94]],[31,79,.21,[0,94,20,75,30,73,39,76,37,100,0,100]]],
 hive:[[24,48,.25,[0,23,30,40,22,59,0,59]],[21,64,.13,[0,59,22,55,34,76,0,85]],[32,78,.21,[0,85,32,71,42,100,0,100]]],
 phantom:[[43,40,.28,[0,19,44,37,39,63,31,92,0,92]]],
 // Cut through the transparent valleys up to the knuckle, including the curled tips.
 boss1:[[27,31,.13,[0,9,21,14,30,26,26,39,20,40,12,43,0,56]],[27,50,.14,[0,56,12,43,20,40,26,39,33,51,28,58,18,68,16,85,0,86]],[33,63,.18,[16,100,16,85,18,68,28,58,32,54,39,60,41,71,35,100]]],
 boss2:[[27,32,.14,[0,0,39,0,29,12,30,22,35,29,33,38,25,38,16,38,8,51,6,69,0,70]],[27,51,.14,[8,100,9,59,19,51,29,45,33,50,30,61,24,76,23,100]]],
 boss3:[[25,50,.12,[0,51,9,39,26,38,31,45,26,51,17,60,16,84,0,84]],[32,57,.16,[16,100,16,84,17,60,26,51,32,46,39,50,39,63,29,83,29,100]]],
 synth1:[[26,46,.13,[0,47,10,37,20,36,32,47,29,55,17,60,10,78,0,78]],[31,63,.16,[10,100,10,78,17,60,29,55,34,58,39,67,35,100]]],
 synth2:[[28,56,.14,[0,65,9,48,15,45,25,47,33,54,28,59,22,65,21,86,0,86]],[32,64,.15,[21,100,21,86,22,65,28,59,34,55,40,63,36,100]]],
 synth3:[[26,66,.19,[0,67,13,60,20,60,25,65,32,61,38,68,32,77,41,100,0,100]]],
 omega:[[26,65,.16,[0,100,0,73,9,71,14,59,23,53,32,58,36,68,41,100]]]

};
const jointCache=new Map();
// A curved blade can graze a neighbouring cut. Keep only the connected piece
// of each boss layer when constructing the rig, never during frame rendering.
function trimJointLayer(canvas){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const pixels=g.getImageData?.(0,0,w,h);
 if(!pixels)return;
 const rgba=pixels.data;
 const labels=new Uint32Array(w*h),queue=new Uint32Array(w*h);
 let largest=0,size=0;
 for(let i=0;i<labels.length;i++){
  if(labels[i]||rgba[i*4+3]<64)continue;
  const tag=i+1;
  let end=1;queue[0]=i;labels[i]=tag;
  for(let j=0;j<end;j++){
   const k=queue[j],x=k%w;
   for(let y=k-w;y<=k+w;y+=w){
    for(let n=y-(x>0);n<=y+(x<w-1);n++){
     if(!labels[n]&&rgba[n*4+3]>=64){labels[n]=tag;queue[end++]=n}
    }
   }
  }
  if(end>size){size=end;largest=tag}
 }
 for(let i=0;i<labels.length;i++)if(labels[i]!==largest)rgba[i*4+3]=0;
 g.putImageData(pixels,0,0);
}
function enemyRig(id,art){
 if(jointCache.has(id))return jointCache.get(id);
 const img=arcticArt[art[0]],s=img.width/1254;
 const [x,y,w,h]=art[1].map(n=>n*s),bands=iceJoints[id];
 const body=document.createElement('canvas');
 body.width=Math.ceil(w);body.height=Math.ceil(h);
 const g=body.getContext('2d'),parts=[];
 g.drawImage(img,x,y,w,h,0,0,w,h);
 for(let j=0;j<bands.length;j++){
  const [pivot,top,amplitude,points]=bands[j];
  for(const side of [-1,1]){
   const px=(side<0?pivot:100-pivot)*w/100,py=top*h/100;
   const limb=document.createElement('canvas');
   const left=side<0?0:Math.floor(w/2),y0=Math.floor(Math.min(...points.filter((_,i)=>i%2))*h/100);
   limb.width=Math.ceil(w/2);limb.height=Math.ceil(h-y0);
   const l=limb.getContext('2d');
   function outline(ctx){
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx.lineTo((side<0?points[i]:100-points[i])*w/100,points[i+1]*h/100);
    ctx.closePath();
   }
   l.save();l.translate(-left,-y0);outline(l);l.clip();l.drawImage(img,x,y,w,h,0,0,w,h);
   l.restore();g.save();outline(g);g.clip();
   // Keep the shell over the attachment point.
   const join=/^(boss|synth|omega)/.test(id)?w/2:Math.min(px,w-px);
   g.clearRect(side<0?0:w-join,0,join,h);g.restore();
   parts.push({limb,left,y0,px,py,side,j,amplitude});
  }
 }
 if(/^(boss|synth|omega)/.test(id)){
  trimJointLayer(body);
  for(const p of parts)trimJointLayer(p.limb);
 }
 const rig={body,parts,w,h};jointCache.set(id,rig);
 return rig;
}
function drawIceRig(e,art,width,beat){
 const {body,parts,w,h}=enemyRig(e.id,art);
 const wing=e.id==='phantom',heavy=e.id==='brute'||e.id==='hive'||e.elite;
 const phase=e.t*(wing?32:heavy?7:e.id==='hunter'?21:15)+e.seed;
 const braced=e.stun>0||e.frost>0;
 const wind=e.hunterWind>0||e.bruteWind>0||e.bossDashWind>0;
 cx.save();cx.scale(width/w,width/w);cx.translate(-w/2,-h/2+beat*h*.015);
 for(const p of parts){
  const step=Math.sin(phase+p.j*(wing?.7:Math.PI));
  const swing=braced?0:wind?-.8*p.side:step*(wing||e.elite&&p.j===0?p.side:1);
  cx.save();cx.translate(p.px,p.py);const jaw=e.id==='boss1'&&p.j===2;
  const gape=jaw?(e.leap>0?.44*Math.sin(Math.PI*e.leap):e.biteTime>0?-.29*e.biteTime/.32:0):0;
  if(e.elite){
   // A socket underneath both layers keeps the hinge covered at full extension.
   circ(0,0,w*.061,'#151326','#07091b',w*.009);
   circ(0,0,w*.042,'#413858');
  }
  const brace=e.elite&&!jaw&&e.castTime>0?Math.min(1,e.castTime*3)*(.09+.055*Math.sin(e.t*9+p.j)):0;
  cx.rotate(swing*p.amplitude*.78-p.side*(gape+brace-(e.kick||0)*.86));
  if(wing&&!braced)cx.scale(.86+.14*Math.cos(phase+p.j*.65),1);
  cx.drawImage(p.limb,p.left-p.px,p.y0-p.py);cx.restore();
 }
 cx.drawImage(body,0,0);
 cx.restore();
}
function iceEnemy(e){
 const art=iceUnits[e.id];
 if(!art||!iceReady(art[0]))return false;
 const r=e.r,beat=e.stun>0||e.frost>0?0:Math.sin(e.t*(e.elite?5:15)+e.seed);
 cx.save();
 if(e.lockAim!=null&&e.castTime>0)cx.rotate(e.lockAim-Math.atan2(S.player.y-e.y,S.player.x-e.x));
 if(e.kick>0)cx.translate(0,r*.18*(e.kick/.22)**2);
 if(e.leap>0||e.biteTime>0){
  const height=Math.sin(Math.PI*(e.leap||0)),scale=1+height*.31;
  cx.rotate(e.leapAim-Math.atan2(S.player.y-e.y,S.player.x-e.x));
  cx.translate(-Math.cos(e.leapAim)*height*72,Math.sin(e.leapAim)*height*72);
  cx.scale(scale,scale);
 }
 if(art[2])cx.rotate(Math.PI);
 cx.rotate(beat*(e.elite?.025:.065));
 const width=r*(e.elite?2.16:2.48);
 if(e.elite){
  // Track the phase of a boss reactor independently of its collision circle.
  for(const side of [-1,1]){
   const y=r*(.54+.05*beat);
   glow(side*r*.59,y,r*(.42+.08*beat),ENEMY[e.id].col,.78);
  }
 }
 drawIceRig(e,art,width,beat);
 if(e.castTime>0){
  const power=.55+.35*Math.sin(e.t*24);
  glow(0,0,r*.78,ENEMY[e.id].col,power);
  glow(0,0,r*.27,'#fff8cd',power);
 }
 if(e.id==='sentry'||e.id==='phantom'){
  const thrust=e.charge>0?1.6:1,light=e.id==='sentry'?'#38c8ff':'#40ffbd';
  for(const side of [-1,1])glow(side*r*.29,r*.76,r*.42*thrust,light,.53+.21*beat);
 }
 if(e.id==='sentry')glow(0,-r*1.14,r*.46,'#49eaff',e.fire<.35?.9:.16);
 if(e.id==='hive')glow(0,0,r*.78,'#ff4bfb',.38+.19*beat);
 cx.restore();
 if(e.elite){
  glow(0,0,r*.63,ENEMY[e.id].col,.2+.12*beat);

  if(e.phase)glow(0,0,r*.8,'#ff5417',.36+.2*beat);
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
}
// Twelve equal spans meet at a shared reactor in each corner.
// Lay pipework first, so both ends disappear behind their housings.
function icePerimeter(x,y,w,h){
 const edge=1900,pitch=edge/6;
 const visible=(u,v)=>u>=x-132&&u<=x+w+132&&v>=y-132&&v<=y+h+132;
 for(const d of [-1,1])for(const axis of [0,1]){
  for(let i=-6;i<6;i++){
   const along=(i+.5)*pitch,u=axis?d*edge:along,v=axis?along:d*edge;
   if(!visible(u,v))continue;
   cx.save();cx.translate(u,v);if(axis)cx.rotate(Math.PI/2);
   stamp('base',stationFrames[3],0,0,174,76);
   const k=(ambient*.82+12-i*.18+axis+d)%1;
   glow(96*(k-.5),0,20,'#ffb32a',.72*Math.sin(Math.PI*k));
   cx.restore();
  }
 }
 for(const d of [-1,1])for(const axis of [0,1]){
  for(let i=-5;i<=5;i++){
   const along=i*pitch,u=axis?d*edge:along,v=axis?along:d*edge;
   if(!visible(u,v))continue;
   cx.save();cx.translate(u,v);if(axis)cx.rotate(Math.PI/2);
   iceStation((Math.abs(i)+2)%3,12-i*.18+axis+d);
   cx.restore();
  }
 }
 for(const dx of [-1,1])for(const dy of [-1,1]){
  if(!visible(dx*edge,dy*edge))continue;
  cx.save();cx.translate(dx*edge,dy*edge);
  iceStation(0,5+dx+dy);
  cx.restore();
 }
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
  if(!S?.sortie)icePerimeter(x,y,w,h);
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
function iceVortex(well,lite,prismTint){
 const t=ambient,fade=clamp(well.life*4,0,1),r=well.r;
 const hot=well.source==='fusion_sunheart',cold=well.coldCollapse;
 const tint=well.prism?prismTint:cold?'#71ceff':hot?'#ff6025':'#9061ff';
 const light=well.prism?'#d1fff5':cold?'#d5fcff':hot?'#ffce60':'#ffc38e';
 cx.save();cx.translate(well.x,well.y);cx.rotate(-.29);
 const scale=r/100*(.72+.28*fade);
 cx.scale(scale,scale);
 const shade=cx.createRadialGradient(0,0,0,0,0,100);
 shade.addColorStop(0,'#000009');shade.addColorStop(.38,'#050417f5');
 shade.addColorStop(.67,'#150c337f');shade.addColorStop(.94,tint+'38');shade.addColorStop(1,tint+'00');
 cx.globalAlpha=fade;circ(0,0,100,shade);
 // Matter spirals inward over the actual attraction radius.
 for(let i=0;i<(lite?14:42);i++){
  const u=(i*.618+t*.29)%1,a=i*1.73+u*(2.5+u*3.4),d=99-u*67;
  const x=d*Math.cos(a),y=d*Math.sin(a);
  cx.globalAlpha=fade*Math.sin(Math.PI*u);
  line(x,y,(d+2)*Math.cos(a-.025-u*.09),(d+2)*Math.sin(a-.025-u*.09),i%4?tint:'#ffe7cb',.72+i%2*.54);
 }
 // The far side of the disk bends over the shadow. The near side crosses it.
 function orbit(rx,ry,a,end,col,width,alpha){
  cx.globalAlpha=alpha*fade;cx.beginPath();cx.ellipse(0,0,rx,ry,0,a,end);
  cx.strokeStyle=col;cx.lineWidth=width;cx.stroke();
 }
 const pi=Math.PI;
 for(let j=0;j<2;j++){
  const side=j?0:pi;
  for(let n=0;n<5;n++){
   orbit(42,40,side,side+pi,n<3?tint:light,21-n*4.8,(.09+n*.11)*(j?.52:1));
  }
 }
 cx.globalAlpha=fade;circ(0,0,34,'#010108','#fff2dd',1.45);
 circ(0,0,31,'#000006');
 cx.save();cx.globalCompositeOperation='lighter';
 for(let i=0;i<(lite?12:26);i++){
  const u=i/(lite?12:26),d=37+u*61;
  const a=t*(3.3-u*2.4)+i*2.39;
  const y=3+u*15;
  orbit(d,y,0,pi,u<.55?light:tint,4.7,(1-u)*.13);
  const start=a%pi;
  orbit(d,y,start,Math.min(pi,start+1.6),u<.35?'#fff5db':i%2?tint:light,.65+i%3*.45,(1-u)*.68);
  if(!lite)orbit(37+u*13,36+u*10,pi+u*1.6,pi*2-u*.6,i%2?light:tint,.7,(1-u)*.4);
 }
 glow(-39,-4,30,light,.72*fade);
 glow(42,2,24,tint,.64*fade);
 cx.restore();cx.restore();
}
