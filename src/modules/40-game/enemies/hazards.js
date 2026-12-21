function pointSegmentDist(px,py,x0,y0,x1,y1){let dx=x1-x0,dy=y1-y0,t=clamp(((px-x0)*dx+(py-y0)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-(x0+dx*t),py-(y0+dy*t))}
// The last 0.4 seconds of the Reaper warning are airborne. Only the bite deals damage.
function advanceLeap(h){
 const e=h.owner,u=clamp(1-h.delay/.4,0,1),k=u*u*(3-2*u);
 // Put the moving jaws over the mark, not the center of the shell.
 const back=Math.min(h.len*.55,e.r*.8);
 e.x=h.x+(h.biteX-Math.cos(h.ang)*back-h.x)*k;
 e.y=h.y+(h.biteY-Math.sin(h.ang)*back-h.y)*k;
 e.leap=u;e.leapAim=h.ang;
 if(h.delay>0)return;
 e.leap=0;e.biteTime=.32;e.attack=Math.max(e.attack||0,.42);
 h.hit=true;
 if(Math.hypot(S.player.x-h.biteX,S.player.y-h.biteY)<h.r+S.player.rad)hitPlayer(h.dmg,h.biteX,h.biteY);
 bossImpact(h,h.biteX,h.biteY);
 shake=Math.max(shake,9);
}
function bossImpact(h,x,y){
 const duration=.48;
 S.fx.push({type:'bossImpact',x,y,r:h.r,inner:h.inner||0,kind:h.type,id:h.owner?.id,
  ang:h.ang||0,col:h.col,life:duration,max:duration});
 if(!h.inner)burst(x,y,h.col,13,118);
}
function advanceBossShot(h){
 const before=h.travel||0;
 h.travel=Math.min(1,-h.delay/h.flight);
 const dx=Math.cos(h.ang)*h.len,dy=Math.sin(h.ang)*h.len;
 const x=h.x+dx*h.travel,y=h.y+dy*h.travel;
 // Sweep the distance travelled this frame so a fast blade cannot skip the player.
 if(!h.struck&&pointSegmentDist(S.player.x,S.player.y,h.x+dx*before,h.y+dy*before,x,y)<h.r+S.player.rad){
  h.struck=true;hitPlayer(h.dmg,x,y);burst(x,y,h.col,9,90);
 }
 h.life=h.flight+h.delay;
 if(h.travel>=1){h.hit=true;burst(x,y,h.col,7,85)}
}
function updateHazards(dt){
 for(const h of S.hazards){
  h.delay-=dt;h.life-=dt;
  if(h.owner&&h.owner.hp<=0){h.hit=true;h.life=-1;continue;}
  // The telegraphed sweep visibly rotates before the actual strike.
  if(h.type==='sweep'&&h.delay+dt>0)h.ang+=(h.turnSpeed||0)*Math.min(dt,h.delay+dt);
  if(h.type==='dash'&&!h.hit){advanceLeap(h);continue}
  if(h.type==='forgeScorch'){
   // Residual hot ground is hazardous briefly, then disappears.
   h.scorchTick=(h.scorchTick??.4)-dt;
   if(h.life>0&&h.scorchTick<=0){
    h.scorchTick=.45;
    if(Math.hypot(S.player.x-h.x,S.player.y-h.y)<h.r+S.player.rad)
     hitPlayer(Math.max(7,h.dmg*.33),h.x,h.y);
   }
   continue;
  }
  if(h.delay>0||h.hit)continue;
  if(h.type==='slash'||h.type==='sweep'){
   h.flight=h.flight||h.len/940;advanceBossShot(h);continue;
  }
  h.hit=true;
  if(h.type==='annulus'){
   const d=Math.hypot(S.player.x-h.x,S.player.y-h.y);
   if(d+S.player.rad>=h.inner&&d-S.player.rad<=h.r)hitPlayer(h.dmg,h.x,h.y);
   bossImpact(h,h.x,h.y);
  }else if(h.type==='forgeMeteor'){
   // The blast changes into a visible short-lived burn zone.
   if(Math.hypot(S.player.x-h.x,S.player.y-h.y)<h.r+S.player.rad)hitPlayer(h.dmg,h.x,h.y);
   bossImpact(h,h.x,h.y);
   burst(h.x,h.y,'#ffb55a',14,130);
   h.type='forgeScorch';h.life=h.linger||1.35;h.hit=false;h.delay=0;h.scorchTick=.4;
  }else{
   if(Math.hypot(S.player.x-h.x,S.player.y-h.y)<h.r+S.player.rad)hitPlayer(h.dmg,h.x,h.y);
   bossImpact(h,h.x,h.y);
  }
 }
 S.hazards=S.hazards.filter(h=>h.life>-.3);
}
function drawHazards(){
 for(const h of S.hazards){
  if(h.hit)continue;
  // Red/amber indicates incoming enemy damage. Cyan in annuli marks safe centers.
  const k=clamp(1-h.delay/1.7,0,1),imminent=h.delay<.32;
  cx.save();cx.globalAlpha=.58+.35*k;
  if(h.type==='forgeScorch'){
   drawForgeCrater(h);
  }else if(h.type==='dash'||h.type==='slash'||h.type==='sweep'){
   if(h.travel!=null)drawBossShot(h);
   else drawBossWarning(h,imminent?'#ffe4be':'#ff6475');
  }else if(h.type==='annulus'){
   cx.fillStyle=imminent?'#ff495436':'#ff364324';
   cx.strokeStyle=imminent?'#ffe1b1':'#ff6779';cx.lineWidth=imminent?5:3.5;
   cx.beginPath();cx.arc(h.x,h.y,h.r,0,TAU);
   cx.moveTo(h.x+h.inner,h.y);cx.arc(h.x,h.y,h.inner,0,TAU,true);cx.fill('evenodd');cx.stroke();
   ring(h.x,h.y,h.inner,'#76e2d1',3.2);
   ring(h.x,h.y,h.r,'#ff8598',imminent?4:2.5);
   cx.strokeStyle=imminent?'#fff5d9':'#ffccd0';cx.lineWidth=2.8;
   cx.beginPath();cx.arc(h.x,h.y,Math.max(h.inner+2,h.r*(1-k)),0,TAU);cx.stroke();
  }else{
   cx.fillStyle=h.type==='forgeMeteor'?(imminent?'#ff9a523f':'#ff94402e'):(imminent?'#ff495436':'#ff364324');
   cx.strokeStyle=imminent?'#ffe1b1':'#ff6779';
   cx.lineWidth=imminent?5:3.5;
   cx.beginPath();cx.arc(h.x,h.y,h.r,0,TAU);cx.fill();cx.stroke();
   cx.setLineDash([8,8]);
   cx.strokeStyle='#ff9a9c';cx.lineWidth=1.5;
   cx.beginPath();cx.arc(h.x,h.y,h.r+6,0,TAU);cx.stroke();
   cx.setLineDash([]);
   cx.strokeStyle=imminent?'#fff5d9':'#ffccd0';cx.lineWidth=2.8;
   cx.beginPath();cx.arc(h.x,h.y,Math.max(2,h.r*(1-k)),0,TAU);cx.stroke();
   cx.fillStyle=imminent?'#fff5d9':'#ffb2b8';
   cx.beginPath();cx.moveTo(h.x-6,h.y-6);cx.lineTo(h.x+6,h.y+6);
   cx.moveTo(h.x+6,h.y-6);cx.lineTo(h.x-6,h.y+6);cx.lineWidth=2;cx.strokeStyle=cx.fillStyle;cx.stroke();
  }
  if(h.type==='circle'||h.type==='forgeMeteor'||h.type==='annulus')drawBossPayload(h);
  cx.restore();
 }
}
