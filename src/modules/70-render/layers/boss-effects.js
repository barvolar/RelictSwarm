// Boss attacks share their geometry with active hazards. Local +X is the launch axis.
function bossShard(x,y,a,r,col){
 cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(r,r);
 poly([[-.9,0],[-.2,-.48],[1,0],[-.2,.48]],col,'#170e29',.11);
 poly([[1,0],[-.2,-.48],[-.54,0]],'#fff4dc');
 poly([[1,0],[-.2,.48],[-.54,0]],'#2a185caa');
 cx.restore();
}
function bossFlare(x,y,r,col){
 glow(x,y,r,col,.8);circ(x,y,r*.16,'#fff6de');
}
function drawBossWarning(h,col){
 cx.save();cx.translate(h.x,h.y);cx.rotate(h.ang);
 const jump=h.type==='dash',w=jump?6:h.r;
 cx.globalAlpha=.16;rect(0,-w,h.len,w*2,col);
 cx.globalAlpha=.8;cx.setLineDash([12,10]);cx.lineDashOffset=-ambient*45;
 for(const d of [-1,1])line(0,w*d,h.len,w*d,col,1.8);
 cx.setLineDash([]);
 for(let x=28;x<h.len;x+=65){
  line(x-7,-6,x,0,col,2);line(x,0,x-7,6,col,2);
 }
 if(jump){
  circ(h.len,0,h.r,'#ff401d33',col,2);
  for(const s of [-1,1])for(let i=-1;i<=1;i++){
   const y=s*h.r*.75,x=h.len+i*h.r*.38;
   poly([[x-8,y],[x+8,y],[x,y*.55]],'#fff0d5',col,1);
  }
 }else if(h.owner.id==='boss3'){
  for(const s of [-1,1])poly([[-26,0],[-20,20*s],[8,15*s],[15,6*s]],'#49374d','#ff8d8a',2);
  bossFlare(0,0,25,h.col);
 }
 cx.restore();
}
function drawBossShot(h){
 const id=h.owner.id,r=h.r,c=h.col,x=h.len*h.travel;
 cx.save();cx.translate(h.x,h.y);cx.rotate(h.ang);cx.translate(x,0);
 cx.globalAlpha=1;
 const tail=Math.min(x,5*r),g=cx.createLinearGradient(-tail-1,0,0,0);
 g.addColorStop(0,c+'00');g.addColorStop(1,c+'cf');
 for(let i=-1;i<=1;i++){
  const y=i*r*.46;
  line(-tail,y,0,y,g,i===0?r*.56:r*.14);
 }
 glow(0,0,r*1.9,c,.75);
 if(id==='boss1'||id==='synth1'){
  // A flying crescent with a hot cutting edge.
  cx.beginPath();cx.moveTo(-r*.76,-r);
  cx.quadraticCurveTo(r*1.45,0,-r*.76,r);
  cx.quadraticCurveTo(r*.28,0,-r*.76,-r);
  cx.fillStyle=c;cx.fill();cx.strokeStyle='#fff5b8';cx.lineWidth=2;cx.stroke();
  if(id==='synth1')for(const s of [-1,1])bossShard(-r*.4,s*r*.5,s*.4,r*.5,c);
 }else if(id==='boss3'){
  // Twin-finned siege torpedo.
  cx.scale(r/20,r/20);
  for(const d of [-1,1]){
   poly([[-6,d*6],[-24,d*19],[-5,d*16],[9,d*6]],'#e44d4e','#20162b',2);
   line(-16,9*d,-31,9*d,'#ffb747',4);
  }
  poly([[-21,-9],[7,-9],[23,0],[7,9],[-21,9]],'#b9cad5','#261934',2);
  poly([[7,-9],[23,0],[7,9]],'#ff383f','#381a29',1.5);
  rect(-15,-8,6,16,'#37405c');line(-4,0,8,0,'#ff5c32',5);bossFlare(-23,0,20,'#ff9323');
 }else if(id==='synth2'){
  cx.rotate(h.travel*9);
  for(let i=0;i<6;i++){cx.rotate(TAU/6);bossShard(r*.58,0,.4,r*.6,c)}
  circ(0,0,r*.5,'#2c3951',c,3);bossFlare(0,0,r*.75,c);
 }else{
  const solar=id==='omega';
  cx.rotate(h.travel*8);
  for(let i=0;i<(solar?8:4);i++){
   cx.rotate(TAU/(solar?8:4));
   bossShard(r*.62,0,.44,r*.45,c);
  }
  circ(0,0,r*.64,solar?'#ff741b':'#9e176c',c,2);
  bossFlare(0,0,r*1.36,c);circ(0,0,r*.39,'#fffadc');
 }
 cx.restore();
}
function drawBossBolt(b){
 const a=Math.atan2(b.vy,b.vx),r=b.r;
 glow(b.x,b.y,r*3,b.col,.58);
 line(b.x,b.y,b.x-Math.cos(a)*r*3,b.y-Math.sin(a)*r*3,b.col+'87',r*.68);
 bossShard(b.x,b.y,a,r*1.48,b.col);
}
function drawBossPayload(h){
 const id=h.owner?.id,c=h.col,progress=clamp(1-h.delay/(h.warning||1),0,1);
 if(h.inner){
  const n=16;
  for(let i=0;i<n;i++){
   const a=TAU*i/n+ambient*.46,d=h.r-(h.r-h.inner)*progress*.5;
   const x=h.x+Math.cos(a)*d,y=h.y+Math.sin(a)*d;
   glow(x,y,18,c,.52);
   if(id==='boss2'){
    const lift=32*(1-progress);
    line(x,y,x,y-lift,'#c082ff99',2);
    bossShard(x,y-lift,a+Math.PI,13+9*progress,c);
   }
   else bossShard(x,y,a+Math.PI/2,9+4*progress,c);
  }
  return;
 }
 const fall=1-progress*progress;
 const x=h.x+fall*65,y=h.y-fall*210;
 if(h.type==='forgeMeteor'){
  line(x,y,x+14,y-50,'#ff682790',18);
  glow(x,y,52,'#ff7218',.8);
  circ(x,y,20,'#532b2a','#ffb538',3);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+ambient*4;
   bossShard(x+Math.cos(a)*13,y+Math.sin(a)*13,a,9,'#ff6b25');
  }
 }else{
  const col=id==='boss2'?'#d894ff':c;
  glow(x,y,38,col,.9);
  for(const q of [-1,1])bossShard(x+q*12,y-11,q*.34+Math.PI/2,12,col);
  bossShard(x,y,Math.PI/2,23,col);
 }
}
function drawForgeCrater(h){
 cx.save();cx.translate(h.x,h.y);
 cx.globalAlpha=.8*clamp(h.life/.42,0,1);
 circ(0,0,h.r,'#4d1f25ae','#ff702c',2);
 for(let i=0;i<11;i++){
  cx.rotate(2.4);
  const x=h.r*(.45+.28*Math.sin(i*37));
  line(x*.46,9,x,-7,'#ff6b2a',3);line(x,-7,h.r*.87,5,'#ffb079',1.4);
  glow(x,0,19,'#ff5d13',.55+.24*Math.sin(i+ambient*10));
 }
 cx.restore();
}
function drawBossImpact(f){
 const u=1-f.life/f.max,c=f.col,r=f.r;
 cx.save();cx.translate(f.x,f.y);
 if(f.kind==='dash'){
  cx.rotate(f.ang);
  const gap=r*(.14+.68*Math.exp(-u*12)+u*.22);
  for(const d of [-1,1]){
   for(let j=-1;j<=1;j++){
    const x=j*r*.46,y=gap*d;
    poly([[x-12,y+12*d],[x+11,y+14*d],[x+5,y+2*d],[x+1,y-9*d]],'#ffe5b6','#742920',1.6);
    line(x-8,y+10*d,x+1,y-8*d,'#fffef1',2);
   }
   line(-r*.75,gap*d+15*d,r*.75,gap*d+15*d,'#ff5816',3);
  }
  glow(0,0,r*1.45,'#ff4a19',.75*(1-u));
 }else if(f.inner){
  const n=renderIsLite()?16:28;
  for(let j=0;j<n;j++){
   const a=j*TAU/n,d=f.inner+(r-f.inner)*(.12+.74*((j*.618+u*.44)%1));
   const x=d*Math.cos(a),y=d*Math.sin(a);
   glow(x,y,28,c,.64*(1-u));
   if(f.id==='boss2'){
    // Archon crystal spikes rise out of the warned ring and splinter.
    const height=72*Math.sin(Math.PI*Math.min(1,u*1.15));
    cx.save();cx.translate(x,y);cx.rotate(.27*Math.cos(a));
    poly([[-10,1],[-13,-height*.55],[0,-height],[10,-height*.5],[8,2]],'#6b29a6','#ecacff',1.7);
    poly([[0,0],[0,-height],[10,-height*.5]],'#d876ff');
    line(-9,-height*.52,0,-height,'#fff6ff',2);cx.restore();
   }else if(f.id==='omega'){
    const q=r*.085*(1-u*.6);circ(x,y,q,'#ff7329','#ffda7c',2);circ(x,y,q*.55,'#fffed4');
   }else if(f.id==='synth3'){
    line(x,y,x+Math.cos(a+.6)*32,y+Math.sin(a+.6)*32,'#ff59bf',4);
    bossShard(x,y,a+Math.PI/2,15,c);
   }else bossShard(x,y,a+u*1.3,Math.min(24,(r-f.inner)*.28)*(1-u*.58),c);
  }
 }else{
  glow(0,0,r*1.45,c,1-u);
  for(let j=0;j<12;j++){
   const a=j*TAU/12,d=r*(.12+.85*Math.sqrt(u));
   bossShard(d*Math.cos(a),d*Math.sin(a),a,r*.29*(1-u*.6),c);
  }
 }
 cx.restore();
}
