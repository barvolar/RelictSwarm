function drawBackground(camX,camY,zoom=1){rect(0,0,W,H,'#08111d');const viewW=W/zoom,viewH=H/zoom,sx=camX-viewW/2,sy=camY-viewH/2;cx.save();cx.translate(W/2-camX,H/2-camY);
 if(typeof iceGround!=="function"||!iceGround(sx,sy,viewW,viewH)){
 let gx=Math.floor(sx/80)*80,gy=Math.floor(sy/80)*80;cx.lineWidth=1;for(let x=gx;x<sx+viewW+80;x+=80){line(x,sy-100,x,sy+viewH+100,'#16303c',.9);if((Math.round(x/80)%4)===0)line(x,sy-100,x,sy+viewH+100,'#234459',1.3)}for(let y=gy;y<sy+viewH+80;y+=80){line(sx-100,y,sx+viewW+100,y,'#16303c',.9);if((Math.round(y/80)%4)===0)line(sx-100,y,sx+viewW+100,y,'#234459',1.3)}
 for(let x=Math.floor(sx/320)*320;x<sx+viewW+330;x+=320)for(let y=Math.floor(sy/320)*320;y<sy+viewH+330;y+=320){let v=seed(x/9,y/11);if(v<.22)continue;let px=x+seed(x,6+y)*225+20,py=y+seed(y,x)*220+30,k=seed(x+19,y+31);cx.save();cx.translate(px,py);cx.rotate(v*TAU);if(v>.75){poly([[-27,-13],[-6,-22],[25,-4],[18,9],[-17,16]],'#0e202b','#284552',1);poly([[-18,-11],[-4,-15],[12,-4],[-10,3]],'#18323b');line(-7,0,9,8,'#296273',1.4)}else{line(-17,3,3,-8,'#245061',1);line(3,-8,17,-2,'#245061',1);circ(3,-8,2.2,'#23737b')}if(k>.6){glow(28,12,25,'#21dbc7',.12);circ(28,12,2,'#207e8b')}cx.restore()}
 }
 // The arena remains surrounded by the SAME grid: its perimeter is an energy wall,
 // not the edge of the canvas or a 220-unit dark painted strip.
  const edge=1785;
  if(typeof S!=="undefined"&&S?.sortie)drawSector(S.sortie.mission,sx,sy,viewW,viewH);
  else if(sx< -edge+100 || sy< -edge+100 || sx+viewW>edge-100 || sy+viewH>edge-100){
  cx.save();
  cx.strokeStyle='#1c8f9e';cx.lineWidth=14;cx.strokeRect(-edge,-edge,edge*2,edge*2);
  cx.strokeStyle='#8ef9ec';cx.lineWidth=3;cx.strokeRect(-edge+3,-edge+3,edge*2-6,edge*2-6);
  cx.strokeStyle='#ffcc78';cx.lineWidth=2;cx.setLineDash([18,20]);cx.strokeRect(-edge+25,-edge+25,edge*2-50,edge*2-50);cx.setLineDash([]);
  cx.fillStyle='#ffe2a0';cx.font='bold 15px Trebuchet MS';cx.textAlign='center';
  for(let k=-1600;k<=1600;k+=400){
   cx.fillText('⚠ SECTOR BOUNDARY',k,-edge+56);
   cx.fillText('⚠ SECTOR BOUNDARY',k,edge-42);
   cx.save();cx.translate(-edge+53,k);cx.rotate(-Math.PI/2);cx.fillText('⚠ SECTOR BOUNDARY',0,0);cx.restore();
   cx.save();cx.translate(edge-53,k);cx.rotate(Math.PI/2);cx.fillText('⚠ SECTOR BOUNDARY',0,0);cx.restore();
  }
  cx.restore();
  }if(trainingMode){cx.save();for(const r of [150,300,450]){ring(0,0,r,'#355f66',1.5)}for(let q=-4;q<=4;q++){line(q*80,-420,q*80,420,'#244f5633',1);line(-420,q*80,420,q*80,'#244f5633',1)}cx.font='bold 14px Trebuchet MS';cx.fillStyle='#74cfc4aa';cx.textAlign='center';cx.fillText('TRAINING SECTOR // 08',0,-315);cx.restore()}cx.restore()}

function drawSector(m,x,y,w,h){
 const {rx,ry}=m;
 cx.save();
 cx.beginPath();cx.rect(x-1,y-1,w+2,h+2);cx.ellipse(0,0,rx,ry,0,0,TAU);
 cx.fillStyle='#041120bb';cx.fill('evenodd');
 for(const [inset,col,width] of [[0,'#08172a',18],[0,'#2cbec6',8],[2,'#acfff7',2],[17,'#ffc06c',2]]){
  cx.beginPath();cx.ellipse(0,0,rx-inset,ry-inset,0,0,TAU);
  cx.lineWidth=width;cx.strokeStyle=col;
  if(inset===17)cx.setLineDash([14,18]);
  cx.stroke();
 }
 cx.setLineDash([]);
 if(iceReady('base'))for(let i=0;i<24;i++){
  const a=i*TAU/24,px=(rx+81)*Math.cos(a),py=(ry+81)*Math.sin(a);
  if(px<x-145||px>x+w+145||py<y-145||py>y+h+145)continue;
  cx.save();cx.translate(px,py);cx.rotate(a+Math.PI/2);
  const mid=(i+.5)*TAU/24;
  cx.save();cx.rotate(Math.atan2((ry+81)*Math.cos(mid),-(rx+81)*Math.sin(mid))-a-Math.PI/2);
  const len=2*Math.sin(Math.PI/24)*Math.hypot((rx+81)*Math.sin(mid),(ry+81)*Math.cos(mid));
  stamp('base',stationFrames[3],len/2,0,len-75,55);cx.restore();
  cx.scale(.67,.67);iceStation(i%3,i);cx.restore();
 }
 cx.restore();
}
function drawMissionMarker(zoom){
 const q=S.sortie,p=S.player,t=q.guide;
 if(!t)return;
 if(t===q.commander||t===q.guard){
  const visible=Math.abs(t.x-S.cam.x)<W/(2*zoom)-40&&Math.abs(t.y-S.cam.y)<H/(2*zoom)-70;
  if(visible)return;
 }
 const pad=q.evac||q.mission.id==='relay';
 const col=q.evac?'#6dffb2':pad?'#73efff':'#ffc066';
 if(pad){
  const r=q.evac?66:85;
  circ(t.x,t.y,r,col+'35',col,3);
  ring(t.x,t.y,r-9+Math.sin(ambient*4)*4,col,1);
  if(!q.evac){
   cx.beginPath();cx.arc(t.x,t.y,r-4,-Math.PI/2,TAU*q.hold/6-Math.PI/2);
   cx.strokeStyle='#fff';cx.lineWidth=6;cx.stroke();
  }
  cx.save();cx.textAlign='center';cx.font='bold 14px sans-serif';cx.fillStyle='#fff';
  cx.fillText(q.evac?tacticLanguage('EVAC','ВЫХОД'):'0'+(q.stage+1),t.x,t.y-28);cx.restore();
 }
 const dx=t.x-p.x,dy=t.y-p.y;
 if(Math.hypot(dx,dy)>118){
  cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2(dy,dx));
  cx.translate(Math.min(110,Math.min(W,H)/zoom*.29)+3*Math.sin(ambient*5),0);
  poly([[11,0],[-9,-9],[-4,0],[-9,9]],col,'#051827',2);cx.restore();
 }
}
