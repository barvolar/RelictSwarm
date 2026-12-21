// Purely visual poses. No combat updates, target selection or changes to the saved run.
function defeatEase(x){
 const u=clamp(x,0,1);
 return u*u*(3-2*u);
}
function retreatPose(e,p,time){
 const dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy);
 const a=dist<.01?e.seed:Math.atan2(dy,dx);
 const side=Math.sin(e.seed*13)>0?1:-1;
 const delay=.43+Math.min(.36,dist/970);
 const age=Math.max(0,time-delay);
 const recoil=(1-Math.exp(-age*10))*Math.max(0,1-dist/410)*(e.elite?32:94);
 const turn=defeatEase((age-.12)/.65);
 const travel=Math.max(0,age-.45)*(e.elite?25:Math.min(112,(e.spd||70)*.96));
 const heading=a+side*(.4+.22*Math.sin(e.seed));
 const x=clamp(e.x+recoil*Math.cos(a)+travel*Math.cos(heading),-1760,1760);
 const y=clamp(e.y+recoil*Math.sin(a)+travel*Math.sin(heading),-1760,1760);
 return {x,y,turn:turn*side*(-Math.PI+.4+.22*Math.sin(e.seed))};
}
function drawDefeatScene(scene){
 const time=scene.time,p=S.player,age=Math.max(0,time-.43);
 const zoom=arenaZoom()*(1+.18*defeatEase(time/.86));
 const pan=defeatEase(time/.56),kick=age>0?9*Math.exp(-age*7):0;
 const x=S.cam.x+(p.x-S.cam.x)*pan+kick*Math.sin(age*90);
 const y=S.cam.y+(p.y-S.cam.y)*pan+kick*Math.sin(age*67);
 cx.save();cx.translate(W/2,H/2);cx.scale(zoom,zoom);cx.translate(-W/2,-H/2);
 drawBackground(x,y,zoom);
 cx.translate(W/2-x,H/2-y);
 for(const item of S.pickups)drawPickup(item);
 for(const enemy of S.enemy){
  if(enemy.hp<=0||Math.abs(enemy.x-x)>W/(2*zoom)+240||Math.abs(enemy.y-y)>H/(2*zoom)+240)continue;
  const pose=retreatPose(enemy,p,time);
  const e={...enemy,retreating:true,x:pose.x,y:pose.y,t:enemy.t+time*.72,hit:0,charge:0,attack:99,
   hunterWind:0,bruteWind:0,bossDashWind:0,burn:0,shock:0,marked:0,fire:99};
  cx.save();cx.translate(e.x,e.y);cx.rotate(pose.turn);cx.translate(-e.x,-e.y);
  drawEnemy(e);cx.restore();
 }
 cx.translate(p.x,p.y);
 if(age>0){
  const scorch=cx.createRadialGradient(0,0,0,0,0,88);
  scorch.addColorStop(0,'#090d1bf0');scorch.addColorStop(.63,'#0712248e');scorch.addColorStop(1,'#0c182300');
  circ(0,0,88,scorch);
 }
 for(let i=0;i<S.drones.length;i++){
  const d=S.drones[i],pos=getDronePos(d,i);
  const dx=pos.x-p.x,dy=pos.y-p.y,a=Math.atan2(dy,dx);
  const distance=(1-Math.exp(-age*3.4))*(58+15*Math.sin(i*3.8));
  cx.save();cx.translate(dx+distance*Math.cos(a),dy+distance*Math.sin(a));
  cx.rotate((d.displayAngle||0)+distance*.07*(i%2?1:-1));
  const size=DRONE_ART_SCALE*(d.id.startsWith('fusion_')?1.24:1)*(1-.55*defeatEase(age/.75));
  cx.scale(size,size);cx.globalAlpha=1-.79*defeatEase(age/.95);
  arcticArsenal.draw(cx,d.id,ambient,0);cx.restore();
 }
 if(time<.43){
  cx.save();cx.translate(Math.sin(time*92)*3,Math.sin(time*68)*2);
  const facing=iceMotion.get(p)?.angle??(Math.atan2(p.dy??-1,p.dx??0)+Math.PI/2);
  drawRobot({...p,dx:Math.sin(facing),dy:-Math.cos(facing),x:0,y:0,moving:false,inv:0,dashTime:0,hit:0});
  glow(0,0,42+time*96,'#ff4328',.36+.32*Math.sin(time*42));
  glow(0,0,18+time*74,'#fff3be',time*2.2);
  cx.restore();
 }else{
  const travel=1-Math.exp(-age*3.8);
  for(let j=0;j<20;j++){
   const a=j*2.4,d=(21+((j*37)%95))*travel;
   const xx=d*Math.cos(a),yy=d*Math.sin(a);
   cx.save();cx.translate(xx,yy);cx.rotate(a+travel*(5+j%6));
   const w=j<5?9:3;
   poly([[-w,-w*.5],[w*.55,-w],[w,w*.45],[-w*.4,w*.6]],'#273645','#0a1122',1.6);
   line(-w,-w*.5,w*.55,-w,j%3?'#8a949d':'#fa7138',1.5);
   cx.restore();
   if(j%3===0)glow(xx,yy,13,'#ff5719',.64*(1-age/2));
  }
  if(age<.72)drawRocketBlast({x:0,y:0,r:129,life:.72-age,max:.72},renderIsLite());
  for(let j=0;j<8;j++){
   const u=(age*.72+j*.137)%1;
   glow(24*Math.sin(j*12+u*2),-12-u*83,18+u*27,'#101725',Math.sin(u*Math.PI)*.52);
  }
  for(let j=0;j<18;j++){
   const u=(age*.9+j*.217)%1;
   circ(Math.sin(j*27+u)*42,-u*78,1.8*(1-u),'#ffa53a');
  }
 }
 cx.restore();drawScreenTint();
 rect(0,0,W,H,'rgba(2,8,18,'+(.61*defeatEase((time-1.42)/.98))+')');
}
