function drawLightning(fx){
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
 return {x:pos.x+Math.cos(ang)*20,y:pos.y+Math.sin(ang)*20,ang};
}
function drawFireJet(fx,jet,lite){
 const emitter=jet||fx;
 const t=ambient,reach=fx.length,spread=Math.tan(fx.half);
 const alpha=Math.min(1,fx.life/fx.max*2.7);
 cx.translate(emitter.x,emitter.y);cx.rotate(emitter.ang);
 // Each tongue moves down the cone in nozzle space, even while turning.
 const count=lite?7:15;
 if(!lite)glow(reach*.4,0,reach*.56,'#ff660c',.38*alpha);
 for(let layer=0;layer<3;layer++){
  cx.globalAlpha=alpha*[.55,.86,.97][layer];
  const color=['#ff4516','#ff9623','#ffe467'][layer];
  const gradient=cx.createLinearGradient(0,0,reach*(1-layer*.18),0);
  gradient.addColorStop(0,'#fff6ab');
  gradient.addColorStop(.42,color);
  gradient.addColorStop(.97,color+'24');
  cx.fillStyle=gradient;
  cx.beginPath();
  for(let i=0;i<count;i++){
   const q=(i*.618+t*1.45)%1;
   const lane=i===0?0:Math.sin(i*17.23)*.76;
   const len=reach*(1-layer*.18)*(.82-.16*Math.cos(q*TAU))*(1-.18*Math.abs(lane));
   const y=len*spread*(lane+.1*Math.sin(t*9+i));
   const r=(5+len*spread*.22)*(1-.19*layer);
   const bend=r*Math.sin(t*12+i*4);
   cx.moveTo(0,-4);
   cx.bezierCurveTo(len*.42,y*.18-r*.4,len*.76,y-r+bend,len,y);
   cx.bezierCurveTo(len*.63,y+r+bend,len*.42,y*.23+r*.4,0,4);
   cx.closePath();
  }
  cx.fill();
 }
 glow(5,0,31,'#ffdb66',alpha);
 poly([[0,-4],[reach*.19,-7],[reach*(.45+.06*Math.sin(t*26)),0],[reach*.21,8],[0,4]],'#fffcd8');
 if(lite)return;
 for(let i=0;i<19;i++){
  const u=(t*1.9+i*.618)%1,a=Math.sin(i*12.7)*fx.half*.94;
  const x=reach*(.32+.67*u)*Math.cos(a),y=x*Math.tan(a)+Math.sin(i+t*13)*4;
  const r=3+6*u;
  cx.globalAlpha=alpha*.85*Math.sin(Math.PI*u);
  poly([[x-3*r,y-r],[x,y-r*.6],[x+r,y+r*a],[x-r,y+r],[x-2*r,y]],
   i%3?'#ff8b1a':'#ffe467');
 }
 for(let i=0;i<32;i++){
  const u=(t*1.65+i*.618)%1,a=Math.sin(i*47)*fx.half;
  const x=reach*u*Math.cos(a),y=reach*u*Math.sin(a);
  cx.globalAlpha=alpha*Math.sin(Math.PI*u);
  line(x,y,x-5-u*6,y-6*a,i%3?'#ffe777':'#ff6116',1+i%3);
 }
}
function drawPulseEffect(fx){
 const life=clamp(fx.life/fx.max,0,1);
 cx.save();cx.globalAlpha=life;
 if(fx.type==='pulseFlash'){
  const dx=fx.b.x-fx.a.x,dy=fx.b.y-fx.a.y;
  line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#42eee4',4*life);
  line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#eaffff',1.8*life);
  glow(fx.a.x,fx.a.y,12,'#50fff0',.7*life);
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
function drawBullets(){
 const lite=renderIsLite(),zoom=arenaZoom(),halfW=W/(2*zoom),halfH=H/(2*zoom),camX=S.cam.x,camY=S.cam.y;
 const visible=(x,y,pad=65)=>Math.abs(x-camX)<=halfW+pad&&Math.abs(y-camY)<=halfH+pad;
 for(const g of S.gravityWells){if(!visible(g.x,g.y,g.r))continue;cx.save();cx.globalAlpha=clamp(g.life/1.5,.25,.9);if(!lite&&typeof iceVortex==='function')iceVortex(g);const wellTint=g.prism?g.col:'#8262ef';glow(g.x,g.y,g.r,wellTint,g.prism?.26:.20);ring(g.x,g.y,g.r,g.prism?'#a5fff1':'#b99aff',g.prism?2.4:1.8);for(let k=0;k<4;k++){const a=ambient*(k%2?-.9:1.2)+k*TAU/4,r=g.r*(.46+.05*Math.sin(ambient*3+k));cx.beginPath();cx.arc(g.x,g.y,r,a,a+1.9);cx.strokeStyle='#b7a4f9';cx.lineWidth=2.5;cx.stroke()}circ(g.x,g.y,Math.max(10,g.r*.15),'#06051e','#ded0ff',2);
  for(let j=0;j<13;j++){const a=ambient*.7+j*2.39996,rr=g.r*(.18+((j*.173+ambient*.14)%1)*.78);
   const xx=g.x+Math.cos(a)*rr,yy=g.y+Math.sin(a)*rr;circ(xx,yy,1.7,'#d3b4ff');}
  cx.restore()}
 for(const m of S.mines){if(!visible(m.x,m.y,m.gravRadius||50))continue;cx.save();cx.translate(m.x,m.y);glow(0,0,m.gravityMine?50:26,m.col,.35);if(m.gravityMine){ring(0,0,m.gravRadius*.38,m.col,1.8);for(let j=0;j<3;j++){let a=j*TAU/3-ambient*.8;circ(Math.cos(a)*25,Math.sin(a)*25,3,m.col)}}cx.rotate(ambient*.9);for(let k=0;k<8;k++){let a=k*TAU/8;poly([[Math.cos(a)*10,Math.sin(a)*10],[Math.cos(a-.2)*17,Math.sin(a-.2)*17],[Math.cos(a+.2)*17,Math.sin(a+.2)*17]],'#9a643b','#ffd29b',1)}circ(0,0,9,m.gravityMine?'#28213e':'#493b32',m.col,2);circ(0,0,3,m.arm>0?'#6b737a':m.col);cx.restore()}
 for(const e of S.effects){if(!visible(e.x,e.y,e.r))continue;const k=Math.max(0,e.life/3);if(!lite)glow(e.x,e.y,e.r*1.25,e.fire?'#ff853f':BLUE,e.fire?.10:.12+Math.sin(ambient*6)*.05);cx.save();cx.globalAlpha=clamp(e.life/2,0,e.fire?.22:.6);circ(e.x,e.y,e.r,e.fire?'#ef621538':'#2c80ad1c',e.fire?'#ffad52':BLUE,e.fire?3:2);if(e.fire){for(let f=0;f<5;f++){let q=ambient*1.8+f*TAU/5;circ(e.x+Math.cos(q)*e.r*.65,e.y+Math.sin(q)*e.r*.65,4+Math.sin(ambient*10+f)*2,'#ff9a37')}}for(let k=0;k<6;k++){let a=TAU*k/6+ambient*.5;let x=e.x+Math.cos(a)*e.r,y=e.y+Math.sin(a)*e.r;circ(x,y,3,e.fire?'#ffb453':BLUE)}cx.restore()}
 for(const b of S.bullets){if(!visible(b.x,b.y,40))continue;if(!lite)glow(b.x,b.y,b.type==='rocket'?26:17,b.col,.3);cx.save();cx.translate(b.x,b.y);cx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);if(b.type==='pulse'){
  // A compact luminous packet with two thin rails and a fading tail.
  cx.save();
  cx.globalAlpha=.52;line(0,15,0,-5,'#38e9dc',5);
  cx.globalAlpha=1;line(0,7,0,-8,'#92fff2',2.8);
  line(0,4,0,-8,'#edffff',1.5);
  line(-4,3,-4,-3,'#61e9e1',1);line(4,3,4,-3,'#61e9e1',1);
  cx.restore();
 }else if(b.type==='gravitySeed'){glow(0,0,28,'#b79aff',.4);ring(0,0,9,'#a88cff',2);circ(0,0,5,'#080514','#dbc7ff',2)}else if(b.type==='boomer'){cx.rotate(ambient*12);for(let k=0;k<5;k++){const a=k*TAU/5;poly([[Math.cos(a)*8,Math.sin(a)*8],[Math.cos(a-.19)*17,Math.sin(a-.19)*17],[Math.cos(a+.19)*17,Math.sin(a+.19)*17]],b.fireDisc?'#7b3f32':'#426f58',b.fireDisc?'#ffb46d':'#8affb2',1)}circ(0,0,7,b.fireDisc?'#fff0be':'#e8fff0',b.col,2)}else if(b.type==='rocket'){poly([[0,-11],[7,-2],[5,9],[-5,9],[-7,-2]],'#bcb3ac','#ffad92',2);glow(0,11,19,AMBER,.4);poly([[0,6],[5,14],[0,18],[-5,14]],AMBER)}else{if(!lite){line(0,20,0,-10,'#06ffef66',7);line(0,16,0,-12,'#72fff8',3)}line(0,8,0,-13,'#edffff',2.4);circ(0,-4,3,b.col)}cx.restore()}
 for(const b of S.enemyBullets){if(!visible(b.x,b.y,24))continue;if(!lite)glow(b.x,b.y,19,RED,.25);circ(b.x,b.y,b.r+1,'#ff453d','#541434',1.75);circ(b.x,b.y,b.r*.74,b.col||'#fff1c0');circ(b.x,b.y,b.r*.34,'#fff')}
 for(const fx of S.fx){const jet=fx.type==='flame'?flameJetPose(fx):null;if(fx.type==='flame'&&!jet)continue;const pt=jet||fx.a||fx;if(!visible(pt.x,pt.y,Math.max(fx.length||0,fx.r||60,90))&&!(fx.b&&visible(fx.b.x,fx.b.y,80)))continue;cx.save();cx.globalAlpha=clamp(fx.life/fx.max,0,1);if(fx.type==='pulseFlash'||fx.type==='pulseImpact'){drawPulseEffect(fx)}else if(fx.type==='rail'){cx.lineCap='round';line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#8b5e2b',fx.width*3);line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#ffe39b',fx.width);line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#ffffff',Math.max(2,fx.width*.3));glow(fx.a.x,fx.a.y,55,'#ffdb86',.6)}else if(jet){
   drawFireJet(fx,jet,lite);
  }else if(fx.type==='cryo'){
   const life=clamp(fx.life/fx.max,0,1),v=Math.max(6,Math.round(27*renderEffectDensity()));
   cx.save();cx.lineCap='round';
   for(let j=0;j<v;j++){
    const u=(j*.61803398875+ambient*.70)%1;
    const transverse=Math.sin(j*78.233+(fx.seed||0))*.90;
    const emitter=fx;
    const sweep=emitter.ang+transverse*fx.half*(.4+.6*u);
    const dist=fx.length*(.09+.90*u),jx=emitter.x+Math.cos(sweep)*dist,jy=emitter.y+Math.sin(sweep)*dist;
    const flow=8+dist*.075,xx=jx-Math.cos(sweep)*flow,yy=jy-Math.sin(sweep)*flow;
    const col=j%3?'#9cf1ff':'#e5ffff';
    cx.globalAlpha=(.27+.63*life)*(1-.26*u);
    cx.strokeStyle=col;cx.lineWidth=1.6*(1-.52*u)+Math.sin(j*42)*.35;
    cx.shadowBlur=lite?0:5;cx.shadowColor='#51c3fa';
    cx.beginPath();cx.moveTo(xx,yy);cx.lineTo(jx,jy);cx.stroke();
    if(j%4===0){cx.fillStyle=col;cx.beginPath();cx.arc(jx,jy,2*(1-.5*u),0,TAU);cx.fill();}
   }
   cx.shadowBlur=0;cx.restore();
  }else if(fx.type==='ring'){ring(fx.x,fx.y,fx.r*(1.65-fx.life/fx.max*.65),fx.col,2.8)}else if(fx.type==='lightning'){drawLightning(fx)}else if(fx.type==='beam'){line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,fx.col,fx.width*3.5);line(fx.a.x,fx.a.y,fx.b.x,fx.b.y,'#f2ffff',Math.max(.5,fx.width*.55));glow(fx.b.x,fx.b.y,24,fx.col,.23)}cx.restore()}
 if(lite){
  cx.save();
  for(const p of S.parts){if(!visible(p.x,p.y,8))continue;cx.globalAlpha=clamp(p.life/p.max,0,1);cx.fillStyle=p.col;cx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size*1.7)}
  cx.restore();
 }else{
  for(const p of S.parts){if(!visible(p.x,p.y,8))continue;cx.save();cx.globalAlpha=clamp(p.life/p.max,0,1);cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);line(0,0,0,-p.size*2.7,p.col,1.4);if(p.size>3.4){poly([[-3,-4],[2,-3],[3,4],[-1,2]],'#182739',p.col,1)}else rect(-p.size/2,-p.size/2,p.size,p.size*1.7,p.col);cx.restore()}
 }
 for(const p of S.floaters){if(!visible(p.x,p.y,28))continue;cx.save();cx.globalAlpha=clamp(p.t/.7,0,1);cx.textAlign='center';cx.font='bold 15px Trebuchet MS';cx.shadowBlur=lite?0:8;cx.shadowColor=p.col;cx.fillStyle=p.col;cx.fillText(p.val,p.x,p.y);cx.restore()}}
