// Pixel sprites face +X. Each row describes the upper half, mirrored with a shaded underside.
const bossPixels={
 boss1:[
 '31','1431','014431','0015431','00015431','000015431','0000015431',
 '00000195431','00001176431','00013486431','00001275431','00000195431'],
 boss2:[
 '000000003','00000003443','000000145543','0011001433543','00131017323543',
 '000134185415543','0000149455415543','01111271555515543','012674741555555543','0178967414555555553'],
 boss3:[
 '12221','134431','0134431','00134431','000126721111111',
 '001179876887678431','01261766767767455431','0327172211112134455431','05481723455421334444443'],
 synth1:[
 '000000000021','000000001781','00000012781','0000017941','0000117431','000178431',
 '0017943111111','017943177788871','178431724554271','0211172459954271','000011724554271'],
 synth2:[
 '000001271','0000017871','000001741','0000174310011','0121784311781',
 '017832111781','00187988781','00017244271','00012455421','00012499421'],
 synth3:[
 '001','00131','0014431','000154431','00001764310001','011112786111781',
 '01787217133781','00178413455431','000141345995431','001211459995541'],
 omega:[
 '001221','0017841','000174431000121','0000175543117841','0001176432785431',
 '001787211134431','0177723444311271','127812455554317871','1472145999954134871','15721459999954134871'],
 rock:[
 '00000012221','000012677621','0012677633771','01276224312271','016223543166621','126334431277721',
 '121544116776621','01231777722121','0012676223431']
};
const bossColors={
 boss1:['#77152e','#e21c33','#ff8271'],boss2:['#562293','#c342ff','#ffa2ff'],
 boss3:['#a32a15','#ff6325','#ffc04d'],synth1:['#902f0a','#ff7b13','#ffdf77'],
 synth2:['#006480','#08cfdc','#9efaff'],synth3:['#820854','#ee1284','#ff83ea'],
 omega:['#b11904','#ff4b08','#ffbb17'],rock:['#ab240a','#ff6800','#ffe47b']
};
const bossFrames=new Map();
function bossStamp(id,x,y,angle,r){
 let frame=bossFrames.get(id);
 if(!frame){
  const rows=bossPixels[id],w=Math.max(...rows.map(s=>s.length)),h=2*rows.length-1;
  frame=document.createElement('canvas');frame.width=w+2;frame.height=h+2;
  const g=frame.getContext('2d'),colors=['','#090b1e','#272239',...bossColors[id],'#494764','#9092ab','#d3e2f1','#ffffef'];
  for(let pass=0;pass<2;pass++)for(let j=0;j<h;j++){
   const row=rows[Math.min(j,h-1-j)];
   for(let i=0;i<row.length;i++){
    let k=+row[i];if(!k)continue;
    if(j>=rows.length&&[4,5,7,8].includes(k))k--;
    g.fillStyle=colors[pass?k:1];
    g.fillRect(i+pass,j+pass,3-2*pass,3-2*pass);
   }
  }
  bossFrames.set(id,frame);
 }
 cx.save();cx.translate(x,y);cx.rotate(angle);cx.imageSmoothingEnabled=false;
 const w=2*r*frame.width/frame.height;
 cx.drawImage(frame,-w/2,-r,w,2*r);cx.restore();
}
function bossExhaust(x,y,r,id,t){
 const [,hot,light]=bossColors[id];
 glow(x,y,r*1.6,hot,.76);
 for(let i=0;i<(renderIsLite()?7:19);i++){
  const u=(i*.618+t*2.7)%1,q=r*(1-u)*(.26+.17*Math.sin(i*42)**2);
  rect(x-u*r*2.8-q/2,y+Math.sin(i*83)*r*(.24+u*.44)-q/2,q,q,u<.23?'#fffbd9':u<.52?light:hot);
 }
}
function drawBossWarning(h,col){
 if(h.lockTime&&h.delay>h.lockTime)col='#ffb644';
 cx.save();cx.translate(h.x,h.y);cx.rotate(h.ang);
 const jump=h.type==='dash',w=jump?4:h.r;
 cx.globalAlpha=.1;rect(0,-w,h.len,w*2,col);
 cx.globalAlpha=.75;cx.setLineDash([9,9]);cx.lineDashOffset=-ambient*36;
 for(const d of [-1,1])line(0,w*d,h.len,w*d,col,2);
 cx.setLineDash([]);
 if(jump){
  circ(h.len,0,h.r,'#ff401d33',col,2);
 }else{
  const id=h.owner.id,u=clamp(1-h.delay/(h.warning-(h.startAfter||0)),0,1);
  const x=id==='boss3'?0:h.owner.r*.82;
  cx.globalAlpha=1;
  glow(x,0,w*1.8,bossColors[id][1],.4+u*.56);
  bossStamp(id,x,0,0,w*(.48+.55*u));
 }
 cx.restore();
}
function drawBossShot(h){
 const id=h.owner.id,r=h.r,x=h.len*h.travel;
 cx.save();cx.translate(h.x,h.y);cx.rotate(h.ang);cx.translate(x,0);cx.globalAlpha=1;
 bossExhaust(-r*.36,0,r,id,ambient);
 if(id==='synth2'||id==='synth1'){
  cx.rotate(h.travel*13);
  for(let j=0;j<3;j++){cx.rotate(TAU/3);bossStamp(id,r*.33,0,0,r*.78)}
 }else bossStamp(id,0,0,0,r*1.12);
 cx.restore();
}
function drawBossBolt(b){
 const a=Math.atan2(b.vy,b.vx),id=b.bossId;
 glow(b.x,b.y,b.r*2.8,b.col,.58);
 bossStamp(id,b.x,b.y,a,b.r*1.55);
}
function bossMine(h,i,n){
 const a=TAU*i/n,d=h.inner+(h.r-h.inner)*(.53+.17*Math.sin(i*17));
 return [Math.cos(a)*d,Math.sin(a)*d];
}
function drawBossPayload(h){
 const id=h.owner.id,progress=clamp(1-h.delay/h.warning,0,1);
 cx.save();cx.translate(h.x,h.y);
 if(h.inner){
  for(let i=0;i<16;i++){
   const [x,y]=bossMine(h,i,16),u=clamp(progress*2-i%4*.18,0,1);
   const r=(h.r-h.inner)*.19*u;
   if(!r)continue;
   circ(x,y,r*.84,'#09162bbf');
   glow(x,y,r*1.5,bossColors[id][1],.72);
   bossStamp(id,x,y-5*u,id==='boss2'?-Math.PI/2:i*TAU/16+ambient*2,r);
  }
 }else{
  const kind=h.type==='forgeMeteor'?'rock':id;
  const fall=1-progress*progress,x=fall*65,y=-fall*215;
  circ(0,0,8+progress*20,'#040f20a8');
  cx.translate(x,y);cx.rotate(1.86);
  bossExhaust(-12,0,24,kind,ambient);
  bossStamp(kind,0,0,kind==='rock'?ambient*4:0,26);
 }
 cx.restore();
}
function drawForgeCrater(h){
 cx.save();cx.translate(h.x,h.y);
 cx.globalAlpha=.85*clamp(h.life/.42,0,1);
 glow(0,0,h.r*1.35,'#ff4400',.86);
 for(let i=0;i<18;i++){
  cx.rotate(2.4);
  const x=h.r*(.23+.6*Math.sin(i*37)**2);
  bossStamp('rock',x,0,i,10+i%6);
  glow(x,0,17,'#ff6812',.5+.32*Math.sin(i+ambient*10));
 }
 cx.restore();
}
function drawBossImpact(f){
 const u=clamp(1-f.life/f.max,0,1),id=f.kind==='forgeMeteor'?'rock':f.id;
 const [,hot,light]=bossColors[id];
 cx.save();cx.translate(f.x,f.y);
 const n=f.inner?16:1;
 for(let j=0;j<n;j++){
  const [x,y]=f.inner?bossMine(f,j,n):[0,0];
  const r=f.inner?(f.r-f.inner)*.34:f.r;
  const lift=Math.sin(Math.PI*Math.sqrt(u));
  glow(x,y,r*1.55,hot,.88*(1-u));
  if(f.inner&&lift>0){
   const crystal=id==='boss2';
   bossStamp(id,x,y-(crystal?lift*28:0),crystal?-Math.PI/2:j*TAU/n+u*3,r*lift);
  }
  for(let i=0;i<(f.inner?6:26);i++){
   const a=i*2.4+j,d=r*Math.sqrt(u)*(.42+.68*Math.sin(i*51)**2);
   const size=(1-u)*r*(.1+.19*Math.cos(i*13)**2);
   rect(x+d*Math.cos(a)-size/2,y+d*Math.sin(a)-size/2-lift*10,size,size,i%3?i%2?hot:light:'#fff8e4');
  }
 }
 cx.restore();
}
