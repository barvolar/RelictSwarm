function drawLightning(fx){
 if(!renderIsLite()&&!touching)return arcticArsenal.lightning(cx,fx,ambient);
 const from=fx.a,to=fx.b,dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy)||1;
 const nx=-dy/length,ny=dx/length,segments=Math.min(14,Math.max(5,Math.floor(length/22))),fade=clamp(fx.life/fx.max,0,1);
 const pts=[[from.x,from.y]];
 for(let i=1;i<segments;i++){let t=i/segments,osc=Math.sin(i*127.3+fx.seed*7.13)*Math.cos(i*89.1+fx.seed),power=Math.min(23,length*.095)*(Math.sin(Math.PI*t));pts.push([from.x+dx*t+nx*osc*power,from.y+dy*t+ny*osc*power]);}
 pts.push([to.x,to.y]);
 cx.save();cx.globalAlpha=fade;
 cx.lineCap='round';cx.lineJoin='miter';
 for(const [width,color,blur] of (renderIsLite()||touching?[[10,fx.col,0],[4,fx.col,0],[1.5,'#eaffff',0]]:[[14,fx.col,24],[6,fx.col,11],[2.2,'#eaffff',3]])){
  cx.shadowColor=fx.col;cx.shadowBlur=blur;cx.strokeStyle=color;cx.lineWidth=width;cx.beginPath();cx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)cx.lineTo(...pts[i]);cx.stroke();
 }
 cx.shadowBlur=0;cx.lineWidth=1.5;cx.strokeStyle='#aaf8ff';
 for(let i=2;i<pts.length-2;i+=3){const [x,y]=pts[i],t=Math.sin(i+fx.seed)*15;line(x,y,x+nx*t+dx*.07,y+ny*t+dy*.07,'#d8ffff',1.3);}
 glow(to.x,to.y,35,fx.col,.35);circ(to.x,to.y,4,'#eaffff');cx.restore();
}
// A jet follows its current moving nozzle. Its particles and hit calculations
// are separate: gameplay damage is still computed in droneUpdate().
function flameJetPose(fx){
 if(!fx.owner)return {x:fx.x,y:fx.y,ang:fx.ang};
 const i=S.drones.indexOf(fx.owner);
 if(i<0)return null;
 const pos=getDronePos(fx.owner,i);
 const ang=Number.isFinite(fx.owner.visualAimAngle)?fx.owner.visualAimAngle:fx.ang;
 // Match the vent's local position after recoil in frostUnit().
 const recoil=Math.min(1,(fx.owner.flash||0)/.18);
 const offset=DRONE_ART_SCALE*(fx.type==='cryo'?24-2*recoil:24-3*recoil);
 return {x:pos.x+Math.cos(ang)*offset,y:pos.y+Math.sin(ang)*offset,ang};
}
function drawFireJet(fx,jet,lite){
 const emitter=jet||fx;
 const t=ambient,reach=fx.length,width=2*Math.sin(fx.half)*reach+10;
 const fade=clamp(fx.life/fx.max*2.7,0,1);
 cx.translate(emitter.x,emitter.y);cx.rotate(emitter.ang);
 if(!lite)glow(reach*.36,0,reach*.57,'#ff630b',.42*fade);
 cx.globalAlpha=fade;
 if(iceReady('flame')){
  const frame=Math.floor(t*36)%30;
  cx.drawImage(arcticArt.flame,(frame%6)*192,Math.floor(frame/6)*144,192,144,0,-width/2,reach,width);
 }
 cx.globalCompositeOperation='lighter';
 for(let i=0;i<(lite?10:29);i++){
  const u=(i*.618+t*1.58)%1,a=Math.sin(i*24.3)*fx.half*.86;
  const x=reach*u*Math.cos(a),y=reach*u*Math.sin(a)+u*5*Math.sin(i+u*14);
  if(i%3===0)glow(x,y,9+u*20,'#ff610a',fade*(1-u)*.58);
  cx.globalAlpha=fade*Math.sin(Math.PI*u);
  line(x,y,x-3-u*5,y-a*6,i%2?'#ff8b23':'#ffd765',1+i%2);
 }
 glow(5,0,17,'#ffaa44',fade*.95);
}
function drawPlasmaField(e,lite){
 const r=e.r,t=ambient+e.x*.01+e.y*.007,fade=clamp(e.life*3,0,1);
 cx.save();cx.translate(e.x,e.y);
 const g=cx.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,'#aaeaffad');g.addColorStop(.24,'#436cff65');g.addColorStop(.65,'#4121be59');
 g.addColorStop(.89,'#8e5cff94');g.addColorStop(1,'#379bff00');
 cx.globalAlpha=fade;circ(0,0,r,g);
 cx.globalCompositeOperation='lighter';
 const pulse=.5+.5*Math.sin(t*9);
 glow(0,0,r*.58,'#6635ff',(.43+.28*pulse)*fade);
 for(let j=0;j<(lite?3:6);j++){
  const a=j*2.4+t*(j%2?-.7:.84),span=1.8+.65*Math.sin(t*3+j);
  cx.beginPath();
  for(let i=0;i<=26;i++){
   const u=i/26,theta=a+span*u;
   const d=r*(j<3?.94+.023*Math.sin(theta*8+t*4+j):.1+.77*u+.047*Math.sin(theta*7-t*6));
   cx.lineTo(Math.cos(theta)*d,Math.sin(theta)*d);
  }
  cx.globalAlpha=fade*(.38+.23*Math.sin(t*6+j));
  cx.strokeStyle=j%2?'#526bff':'#7354ff';cx.lineWidth=5;cx.stroke();
  cx.strokeStyle=j%2?'#79eeff':'#a97aff';cx.lineWidth=1.4;cx.stroke();
  const x=Math.cos(a+span)*r*.9,y=Math.sin(a+span)*r*.9;
  if(!lite)glow(x,y,r*.2,'#357aff',fade*.75);
  circ(x,y,1.9,'#bdfaff');
  if(j<3){
   cx.beginPath();cx.moveTo(0,0);
   for(let k=1;k<=12;k++){
    const u=k/12,zig=r*.085*Math.sin(47*k+j*9+Math.floor(t*14))*Math.sin(Math.PI*u);
    cx.lineTo(x*u+zig,y*u-zig);
   }
   cx.strokeStyle='#699dff';cx.lineWidth=1.6;cx.stroke();
  }
 }
 glow(0,0,r*.25,'#58daff',fade);cx.globalAlpha=fade;
 circ(0,0,3+pulse*2,'#dcffff');cx.restore();
}
const exhaustHistory=new WeakMap();
function drawRocket(b,lite){
 const star=b.hybrid==='starfall',pred=b.hybrid==='predator',napalm=b.hybrid==='napalm';
 const paint=star?'#50dcff':pred?'#ff2863':napalm?'#ff8222':'#ff4245';
 const heat=star?'#59eaff':pred?'#ff538e':'#ff942c';
 const ink='#071427',t=ambient;
 if(!lite){
  let trail=exhaustHistory.get(b);
  if(!trail){trail=[];exhaustHistory.set(b,trail)}
  if(!trail.length||t-trail[0].t>.012)trail.unshift({x:b.x,y:b.y,t});
  while(trail.length>16||trail.length&&t-trail[trail.length-1].t>.24)trail.pop();
  cx.save();cx.lineCap='round';
  for(let i=1;i<trail.length;i++){
   const a=trail[i-1],p=trail[i],f=1-(t-p.t)/.24;
   cx.globalAlpha=.22*f;line(a.x,a.y,p.x,p.y,'#b6d6ef',10-6*f);
   cx.globalAlpha=.85*f*f;line(a.x,a.y,p.x,p.y,heat,3*f);
  }
  cx.restore();
 }
 cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);
 const jet=19+Math.sin(t*52+b.life)*3;
 glow(0,12,17,heat,.84);
 poly([[-3,8],[0,jet],[3,8]],heat);poly([[-1.8,9],[0,jet*.81],[1.8,9]],'#fffbe0');
 for(const s of [-1,1]){
  const fin=pred?10:star?9:7;
  poly([[s*3,-3],[s*fin,star?3:7],[s*fin,10],[s*2,7]],paint,ink,1.4);
  line(s*4,2,s*(fin-1),7,'#ffd7bc',.8);
 }
 const w=napalm?5:3.9;
 poly([[0,-14],[w,-6],[w,6],[3,10],[-3,10],[-w,6],[-w,-6]],'#d9ebff',ink,1.65);
 poly([[0,-13],[w,-5],[-w,-5]],paint,ink,1);
 line(w-1,-4,w-1,6,'#4e6088',2);line(-2,-4,-2,5,'#fff',1.3);
 line(-w,4,w,4,ink,2.4);line(-3,8,3,8,'#243452',2);
 if(napalm)rect(-3,-3,6,6,'#ff7820');
 circ(0,-1,1.9,paint,ink,1);cx.restore();
}
// Keep the collision segment and its far endpoint independent of the model scale.
function visualBarrelStart(fx,origin,barrel){
 const dx=fx.b.x-fx.a.x,dy=fx.b.y-fx.a.y;
 const shift=(barrel*DRONE_ART_SCALE-origin)/(Math.hypot(dx,dy)||1);
 return {x:fx.a.x+dx*shift,y:fx.a.y+dy*shift};
}
function drawPulseEffect(fx){
 const life=clamp(fx.life/fx.max,0,1);
 cx.save();cx.globalAlpha=life;
 if(fx.type==='pulseFlash'){
  const start=visualBarrelStart(fx,24,17);
  line(start.x,start.y,fx.b.x,fx.b.y,'#42eee4',4*life);
  line(start.x,start.y,fx.b.x,fx.b.y,'#eaffff',1.8*life);
  glow(start.x,start.y,12,'#50fff0',.7*life);
 }else{
  cx.translate(fx.x,fx.y);cx.rotate(fx.ang);
  const r=3+12*(1-life);
  cx.beginPath();cx.ellipse(0,0,r*.42,r,0,0,TAU);
  cx.strokeStyle='#84fff1';cx.lineWidth=2*life;cx.stroke();
  glow(0,0,r*1.6,'#64fff0',.5*life);
  for(const d of [-1,1])line(-2, d*r*.6,-r*.8,d*r*1.15,'#c9ffff',1.5*life);
 }
 cx.restore();
}
// Ground charge: a short flash, a low plume and eight fragments of the casing.
function drawMineBlast(fx,lite){
 const u=clamp(1-fx.life/fx.max,0,1),r=fx.r;
 const angle=fx.x*.43+fx.y*.27,flash=Math.max(0,1-u*5);
 cx.save();cx.translate(fx.x,fx.y);
 cx.globalAlpha=1;
 glow(0,0,r*(.65+u),fx.col,.95*(1-u)**2);
 if(iceReady('blast')){
  const frame=Math.min(23,Math.floor(u*24)),size=r*(.83+.14*u);
  cx.save();cx.rotate(angle);
  cx.drawImage(arcticArt.blast,frame%6*160,Math.floor(frame/6)*160,160,160,-size,-size,2*size,2*size);
  cx.restore();
 }
 if(flash>0)glow(0,0,r*.78,'#fffce2',flash);
 for(let j=0;j<(lite?8:24);j++){
  const a=angle+j*TAU/8+Math.floor(j/8)*.26;
  const t=Math.min(1,u*(1.15+.65*Math.sin(j*31)**2));
  if(t===1)continue;
  const d=r*(.65+.35*Math.cos(j*16)**2)*(1-(1-t)**3);
  const x=d*Math.cos(a),y=d*Math.sin(a)-r*.21*Math.sin(Math.PI*t);
  cx.globalAlpha=1-t*t;
  if(j<8){
   cx.save();cx.translate(x,y);cx.rotate(a+t*13);
   poly([[-4,-3],[6,0],[-3,4]],'#453c49',fx.col,1.4);
   rect(-3,-2,3,2,'#fff2dc');cx.restore();
  }else{
   const tail=r*.22*(1-t);
   line(x,y,x-tail*Math.cos(a),y-tail*Math.sin(a),fx.col,2);
   rect(x-1,y-1,3,3,'#fffce3');
  }
 }
 cx.restore();
}
function drawRocketBlast(fx,lite){
 const u=clamp(1-fx.life/fx.max,0,1),r=fx.r;
 const tint=fx.hybrid==='starfall'?'#6acbff':fx.hybrid==='predator'?'#ff387c':fx.hybrid==='napalm'?'#ff5a15':'#ffb037';
 const seed=fx.x*.43+fx.y*.27;
 cx.save();cx.translate(fx.x,fx.y);cx.rotate(seed);
 const flash=Math.max(0,1-u*5);
 glow(0,0,r*1.45,tint,.85*(1-u)**3);
 const idx=Math.min(23,Math.floor(u*24));
 cx.globalAlpha=1;
 if(iceReady('blast')){
  cx.drawImage(arcticArt.blast,idx%6*160,Math.floor(idx/6)*160,160,160,-r,-r,2*r,2*r);
 }
 if(u<.55){
  cx.globalCompositeOperation='lighter';
  glow(0,0,r*.88,tint,(1-u/.55)*.76);
  if(flash>0){
   glow(0,0,r*.56,'#fffada',flash);
   for(let j=0;j<7;j++){
    const a=seed+j*2.4,dx=Math.cos(a),dy=Math.sin(a),w=r*.065*flash;
    cx.globalAlpha=flash;
    poly([[-dy*w,dx*w],[dx*r*.94,dy*r*.94],[dy*w,-dx*w]],'#fff4ae');
   }
  }
  cx.globalCompositeOperation='source-over';
 }
 for(let i=0;i<(lite?9:25);i++){
  const a=i*2.399+seed,progress=Math.min(1,u*(1.12+.6*Math.sin(i*12)**2));
  const d=r*(.63+.52*Math.sin(i*7.7)**2)*(1-(1-progress)**4);
  const x=d*Math.cos(a),y=d*Math.sin(a);
  cx.globalAlpha=(1-progress)**1.35;
  if(i%4===0){
   cx.save();cx.translate(x,y);cx.rotate(a+u*18);
   poly([[-3,1],[0,-3],[3,0],[1,2]],'#3b2b35',tint,.9);cx.restore();
  }else{
   const tail=r*.22*(1-progress);
   line(x,y,x-tail*Math.cos(a),y-tail*Math.sin(a),tint,2);
   circ(x,y,1.3,'#fff1c1');
  }
 }
 cx.restore();
}
function drawGravityWells(zoom){
 const lite=renderIsLite();
 for(const g of S.gravityWells){
  if(Math.abs(g.x-S.cam.x)>W/(2*zoom)+g.r||Math.abs(g.y-S.cam.y)>H/(2*zoom)+g.r)continue;
  iceVortex(g,lite,g.prism?g.col:null);
 }
}
function drawBullets(){
 const lite=renderIsLite(),zoom=arenaZoom(),halfW=W/(2*zoom),halfH=H/(2*zoom),camX=S.cam.x,camY=S.cam.y;
 const visible=(x,y,pad=65)=>Math.abs(x-camX)<=halfW+pad&&Math.abs(y-camY)<=halfH+pad;

 for(const m of S.mines){if(!visible(m.x,m.y,m.gravRadius||50))continue;cx.save();cx.translate(m.x,m.y);glow(0,0,m.gravityMine?50:26,m.col,.35);if(m.gravityMine){ring(0,0,m.gravRadius*.38,m.col,1.8);for(let j=0;j<3;j++){let a=j*TAU/3-ambient*.8;circ(Math.cos(a)*25,Math.sin(a)*25,3,m.col)}}cx.rotate(ambient*.9);for(let k=0;k<8;k++){let a=k*TAU/8;poly([[Math.cos(a)*10,Math.sin(a)*10],[Math.cos(a-.2)*17,Math.sin(a-.2)*17],[Math.cos(a+.2)*17,Math.sin(a+.2)*17]],'#9a643b','#ffd29b',1)}circ(0,0,9,m.gravityMine?'#28213e':'#493b32',m.col,2);circ(0,0,3,m.arm>0?'#6b737a':m.col);cx.restore()}
 for(const e of S.effects){if(!visible(e.x,e.y,e.r))continue;
  if(e.source==='plasma'){drawPlasmaField(e,lite);continue}
  const k=Math.max(0,e.life/3);if(!lite)glow(e.x,e.y,e.r*1.25,e.fire?'#ff853f':BLUE,e.fire?.10:.12+Math.sin(ambient*6)*.05);cx.save();cx.globalAlpha=clamp(e.life/2,0,e.fire?.22:.6);circ(e.x,e.y,e.r,e.fire?'#ef621538':'#2c80ad1c',e.fire?'#ffad52':BLUE,e.fire?3:2);if(e.fire){for(let f=0;f<5;f++){let q=ambient*1.8+f*TAU/5;circ(e.x+Math.cos(q)*e.r*.65,e.y+Math.sin(q)*e.r*.65,4+Math.sin(ambient*10+f)*2,'#ff9a37')}}for(let k=0;k<6;k++){let a=TAU*k/6+ambient*.5;let x=e.x+Math.cos(a)*e.r,y=e.y+Math.sin(a)*e.r;circ(x,y,3,e.fire?'#ffb453':BLUE)}cx.restore()}
 for(const b of S.bullets){if(!visible(b.x,b.y,40))continue;if(b.type==='rocket'){drawRocket(b,lite);continue}if(!lite)glow(b.x,b.y,17,b.col,.3);cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);if(b.type==='pulse'){
  // A compact luminous packet with two thin rails and a fading tail.
  cx.save();
  cx.globalAlpha=.52;line(0,15,0,-5,'#38e9dc',5);
  cx.globalAlpha=1;line(0,7,0,-8,'#92fff2',2.8);
  line(0,4,0,-8,'#edffff',1.5);
  line(-4,3,-4,-3,'#61e9e1',1);line(4,3,4,-3,'#61e9e1',1);
  cx.restore();
 }else if(b.type==='gravitySeed'){glow(0,0,28,'#b79aff',.4);ring(0,0,9,'#a88cff',2);circ(0,0,5,'#080514','#dbc7ff',2)}else if(b.type==='boomer'){cx.rotate(ambient*12);for(let k=0;k<5;k++){const a=k*TAU/5;poly([[Math.cos(a)*8,Math.sin(a)*8],[Math.cos(a-.19)*17,Math.sin(a-.19)*17],[Math.cos(a+.19)*17,Math.sin(a+.19)*17]],b.fireDisc?'#7b3f32':'#426f58',b.fireDisc?'#ffb46d':'#8affb2',1)}circ(0,0,7,b.fireDisc?'#fff0be':'#e8fff0',b.col,2)}else{if(!lite){line(0,20,0,-10,'#06ffef66',7);line(0,16,0,-12,'#72fff8',3)}line(0,8,0,-13,'#edffff',2.4);circ(0,-4,3,b.col)}cx.restore()}
 for(const b of S.enemyBullets){if(!visible(b.x,b.y,24))continue;if(b.bossId){drawBossBolt(b);continue}if(!lite)glow(b.x,b.y,19,RED,.25);circ(b.x,b.y,b.r+1,'#ff453d','#541434',1.75);circ(b.x,b.y,b.r*.74,b.col||'#fff1c0');circ(b.x,b.y,b.r*.34,'#fff')}
 for(const fx of S.fx){const stream=fx.type==='flame'||fx.type==='cryo';
  const jet=stream?flameJetPose(fx):null;
  if(stream&&!jet)continue;
  const pt=jet||fx.a||fx;if(!visible(pt.x,pt.y,Math.max(fx.length||0,fx.r||60,90))&&!(fx.b&&visible(fx.b.x,fx.b.y,80)))continue;cx.save();cx.globalAlpha=clamp(fx.life/fx.max,0,1);if(fx.type==='bossImpact'){drawBossImpact(fx)}else if(fx.type==='pulseFlash'||fx.type==='pulseImpact'){drawPulseEffect(fx)}else if(fx.type==='rail'){const start=visualBarrelStart(fx,27,fx.isIce?30*1.24:32);cx.lineCap='round';line(start.x,start.y,fx.b.x,fx.b.y,'#8b5e2b',fx.width*3);line(start.x,start.y,fx.b.x,fx.b.y,'#ffe39b',fx.width);line(start.x,start.y,fx.b.x,fx.b.y,'#ffffff',Math.max(2,fx.width*.3));glow(start.x,start.y,55,'#ffdb86',.6)}else if(fx.type==='flame'){
   drawFireJet(fx,jet,lite);
  }else if(fx.type==='cryo'){
   arcticArsenal.frostWave(cx,fx,ambient,lite,jet);
  }else if(fx.type==='mineBlast'){drawMineBlast(fx,lite)}else if(fx.type==='rocketBlast'){drawRocketBlast(fx,lite)}else if(fx.type==='ring'){ring(fx.x,fx.y,fx.r*(1.65-fx.life/fx.max*.65),fx.col,2.8)}else if(fx.type==='lightning'){drawLightning(fx)}else if(fx.type==='beam'){line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,fx.col,fx.width*3.5);line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#f2ffff',Math.max(.5,fx.width*.55));glow(fx.b.x,fx.b.y,24,fx.col,.23)}cx.restore()}
 if(lite){
  cx.save();
  for(const p of S.parts){if(!visible(p.x,p.y,8))continue;cx.globalAlpha=clamp(p.life/p.max,0,1);cx.fillStyle=p.col;cx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size*1.7)}
  cx.restore();
 }else{
  for(const p of S.parts){if(!visible(p.x,p.y,8))continue;cx.save();cx.globalAlpha=clamp(p.life/p.max,0,1);cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);line(0,0,0,-p.size*2.7,p.col,1.4);if(p.size>3.4){poly([[-3,-4],[2,-3],[3,4],[-1,2]],'#182739',p.col,1)}else rect(-p.size/2,-p.size/2,p.size,p.size*1.7,p.col);cx.restore()}
 }
 for(const p of S.floaters){if(!visible(p.x,p.y,28))continue;cx.save();cx.globalAlpha=clamp(p.t/.7,0,1);cx.textAlign='center';cx.font='bold 15px Trebuchet MS';cx.shadowBlur=lite?0:8;cx.shadowColor=p.col;cx.fillStyle=p.col;cx.fillText(p.val,p.x,p.y);cx.restore()}}
