// Selected Relict-Arsenal variants. Only the live combat system creates attacks.
const arcticArsenal=(()=>{
const variants=Object.freeze({
 pulse:0,
 arc:1,
 saw:0,
 rocket:0,
 plasma:2,
 rail:1,
 cryo:2,
 mine:0,
 boomer:1,
 gravity:2,
 flame:2,
 fusion_glacier:2,
 fusion_singularity:1,
 fusion_inferno:0,
 fusion_ion:2,
 fusion_thermal:1,
 fusion_starfall:1,
 fusion_predator:1,
 fusion_tesla:2,
 fusion_spear:0,
 fusion_polar:0,
 fusion_prism:2,
 fusion_siege:1,
 fusion_thunder:1,
 fusion_overload:1,
 fusion_frostwell:2,
 fusion_thermoshock:1,
 fusion_napalm:1,
 fusion_frostblade:2,
 fusion_arcdisc:1,
 fusion_trapdisc:2,
 fusion_sunheart:1,
 fusion_frostmine:0,
 fusion_plasmamelt:0,
 fusion_railplasma:2,
 fusion_magnetblade:0,
})
// Family, primary light, secondary light, modules, distinctive feature.
const specs={
 pulse:'gun 29ffe5 85cbff 1 lens',arc:'gun ac71ff 31eaff 2 spark',saw:'blade ffac32 ffe393 9 saw',
 rocket:'gun ff4358 ffba55 3 pod',plasma:'well 248aff 70ffff 3 plasma',rail:'gun ffc137 fff5a9 2 rail',
 cryo:'gun 41dfff b7fcff 3 ice',mine:'mine ff9c27 ffe352 4 stud',boomer:'disc 38f998 dbff59 3 hook',
 gravity:'well 8757ff 55aaff 2 void',flame:'gun ff531b ffcb33 1 fire',
 glacier:'gun 27dbff b9faff 2 ice',singularity:'mine 885bff ffaf52 5 void',inferno:'disc ff4a21 ffce26 5 fire',
 ion:'gun b385ff 2afaff 3 spark',thermal:'blade ff3c1b ffd631 7 fire',starfall:'gun 458aff 84faff 4 pod',
 predator:'gun ff1f61 ff9342 2 pod',tesla:'blade ffbb22 62eaff 6 spark',spear:'gun ffde62 33fcf2 1 rail',
 polar:'gun 77faff 5e9aff 1 ice',prism:'well 23e6bd ec82ff 3 prism',siege:'gun ff8d39 ffe682 1 pod',
 thunder:'gun ffd241 8b7bff 2 spark',overload:'well ab5aff 55daff 4 spark',frostwell:'well 5e96ff aefaff 6 ice',
 thermoshock:'gun ff531e 56eeff 2 dual',napalm:'gun ff4517 ffb523 3 pod',frostblade:'blade 38bbff c2ffff 8 ice',
 arcdisc:'disc ffcc39 806aff 4 spark',trapdisc:'disc ff9034 ffdf64 3 stud',sunheart:'well ff541a ffe73e 8 fire',
 frostmine:'mine 3acfff a5faff 6 ice',plasmamelt:'gun ff378c ffad52 3 fire',railplasma:'gun 378aff ff60de 2 rail',
 magnetblade:'blade c064ff 50e4ff 4 hook'
}
const tau=2*Math.PI,{sin,cos}=Math
function draw(c,key,t,k=0){
 const v=variants[key]
 const id=key.replace('fusion_',''),fusion=id!==key
 let [family,h,b,n,f]=specs[id].split(' ');h='#'+h;b='#'+b;n=+n
 const gun=family==='gun',mine=family==='mine',disc=family==='disc',blade=family==='blade',well=family==='well'
 const ink='#071121',steel='#455973',white='#effcff',gold='#ffab30',metal=['#b2d1e4','#567389','#e9d8bd'][v],dark=['#28475c','#19243b','#554254'][v]
 const spin=t*(v===1?-1:1)
 const {at,path,line,dot,halo,panel,box,led,around,spark}=toolsFor(c,t,metal,dark)
 function crystal(x,y,r,col){path([x,y-r,x+r*.55,y,x,y+r,x-r*.55,y],col,ink);path([x,y-r,x,y+r,x-r*.42,y],white,null);path([x,y+r,x+r*.55,y,x,y],dark,null)}
 c.save();c.lineJoin='round'
 function frostUnit(){
  const breath=.5+.5*sin(t*4),open=k

  halo(0,0,31,h)
  function mirror(fn){for(const s of [-1,1]){c.save();c.scale(s,1);fn();c.restore()}}
  function flake(r){
   around(6,0,()=>{
    line(0,0,0,-r,white,1.3)
    for(const s of [-1,1])line(0,-r*.51,s*r*.32,-r*.79,b,1.1)
   })
  }
  if(v===0){
   // Cryoturbine with six articulated shutters.
   dot(0,0,19,steel,ink,2);dot(0,0,16,dark,white,1)
   around(6,t*.38,()=>{
    at(0,-open*2,-open*.18,()=>{
     panel([-8,-14,-5,-21,2,-23,8,-17,5,-12,-3,-12])
     path([-5,-16,0,-25,4,-17,0,-14],h,ink,.9)
     line(0,-22,-2,-17,white,1.3);dot(5,-16,1,ink)
    })
   })
   dot(0,0,13,ink,b,1.4);dot(0,0,10,'#1359aa',h,1);halo(0,0,12,h)
   at(0,0,-t*.58,()=>flake(9));led(0,0,2.5+breath,h)
  }else if(v===1){
   // Split crescent with a suspended ice prism.
   panel([-15,0,-7,4,0,7,7,4,15,0,9,13,0,19,-9,13])
   mirror(()=>{
    at(8,4,open*.16,()=>{
     panel([-4,5,4,-3,13,-24,18,-12,14,2,2,10,-3,9])
     path([1,1,12,-24,10,-8,6,0],h)
     path([8,-4,14,-13,13,-5,6,5],b,ink,.8)
     line(1,7,12,0,ink,2);led(5,2,1.7,h)
     line(10,-16,-7,-12+breath,b,.75)
    })
   })
   at(0,-6+breath*2,0,()=>{halo(0,0,14,h);crystal(0,0,13,h);line(0,-10,0,8,b,1)})
   led(0,12,2,h)
  }else{
   // Pressurised freezer with transparent coolant tanks and a flared vent.
   box(-12,-11,24,29,steel,5)
   mirror(()=>{
    at(14,2+1.4*k,0,()=>{
     box(-5,-14,10,27,metal,3);box(-4,-10,8,19,dark)
     path([-3,-8,3,-8,3,7,-3,7],'#116cc6',null)
     for(let j=0;j<4;j++)dot(sin(j*2+t)*1.6,6-(j*3.4+t*6)%14,1,b)
     line(-2,-8,-2,6,h,.9);box(-4,9,8,3);led(0,-12,1,h)
    })
   })
   at(0,k*2,0,()=>{
    box(-7,-22,14,20)
    for(let j=0;j<3;j++)box(-9,-17+j*4,18,3,steel)
    panel([-12,-25,12,-25,8,-18,-8,-18]);line(-9,-22,9,-22,ink,3);line(-8,-22,8,-22,b,1.6)
   })
   box(-9,-6,18,20,metal,4);dot(0,3,7,ink,h,1)
   at(0,3,0,()=>flake(5));line(-4,16,4,16,h,1.5)
  }
 }
 if(id==='cryo'){frostUnit();c.restore();return}

 halo(0,0,32,h)
 if(gun){
  const length=(id==='pulse'?17:f==='rail'||id==='glacier'||id==='thunder'?30:22)+(v===1?2:0)
  const count=v===1&&n===1&&id!=='siege'?2:n
  const gap=count===4?8:count===3?10:12
  for(let j=0;j<count;j++){
   let x=(j-(count-1)/2)*gap,col=f==='dual'&&j?b:h
   at(x,3*k,v===2?x*.009:0,()=>{
    const L=length-(v===0?Math.abs(x)*.25:0),w=count===1?13:gap-1
    box(-w/2,-L,w,L,steel)
    if(f==='pod'){box(-w/2,-L+5,w,13,metal);path([-w*.37,-L+5,0,-L-2,w*.37,-L+5],col);line(0,-L+7,0,-L+11,col,2)}
    else if(f==='ice'){crystal(0,-L+5,w*.8,col);box(-w/2,-L+8,w,6)}
    else{
     for(let q=0;q<3;q++)box(-w/2-1,-L+4+q*3,w+2,2.6,f==='fire'?gold:metal)
     box(-w/2,-L-1,w,5);line(-w*.32,-L,w*.32,-L,col,1.8)
     line(0,-L+4,0,-5,ink,3.8);line(0,-L+4,0,-5,col,1.5)
     if(f==='spark')led(0,-L,3,col)
     if(f==='fire'||f==='dual'){
      panel([-w*.44,-L+6,-w*.68,-L-2,w*.68,-L-2,w*.44,-L+6],gold)
      line(-w*.54,-L,w*.54,-L,ink,3);line(-w*.4,-L,w*.4,-L,col,1.7)
     }
    }
    if(k)halo(0,-L,12*k,col)
   })
  }
  if(f==='spark'){const edge=(count-1)*gap/2,y=-length+3*k+(v===0?edge*.25:0);spark(-edge,y,edge,y,h,4,.72)}
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(k*1.6,0)
   if(v===0){box(8,-10,10,24);box(10,-6,6,14,steel);for(let j=0;j<3;j++)line(11,-3+j*3,15,-3+j*3,j===0?h:ink,1.5)}
   if(v===1){panel([8,-5,21,-20,18,4,10,17,6,8]);path([12,-4,19,-14,15,2,11,7],h,ink,.8);led(12,9,1.6,b)}
   if(v===2){panel([8,-8,14,-14,21,-5,21,9,14,18,8,16]);box(12,-7,7,18,f==='fire'?gold:steel);for(let j=0;j<4;j++)line(13,-4+j*3,18,-4+j*3,j%2?h:b,1.6)}
   if(f==='fire'||f==='dual'||id==='napalm'){
    const fuel=f==='dual'&&s>0?b:h
    box(10,-10,8,22,steel);box(11,-8,6,17,fuel)
    for(const y of [-6,5])box(10,y,8,3)
    line(14,-2,14,3,fuel,3)
   }
   if(fusion){crystal(18,9,5,b);led(16,-7,1.4,h)}
   c.restore()
  }
  box(-10,-8,20,25,metal,5);box(-6,10,12,8,dark);line(-3,15,3,15,h,2)
  c.translate(0,2)
 }else{
  const num=n+(v===1&&blade?-2:v===2&&disc?2:0),radius=blade||disc?26:21
  dot(0,0,16,dark,ink,2);dot(0,0,14,null,metal,2);dot(0,0,12,null,h,1)
  around(num,disc?spin*3.1:well?spin*.7:0,j=>{
   const col=j%2&&fusion?b:h
   if(blade||disc){
    const shapes=[[-7,-11,-6,-22,5,-27,2,-19,8,-14,3,-10],[-5,-10,-11,-18,-9,-28,0,-19,7,-17,4,-10],[-6,-10,-9,-18,-4,-25,4,-25,7,-16,4,-10]]
    panel(shapes[v],blade&&j===0?h:metal);line(-4,-15,v===1?-8:-3,-21,col,2)
    // A single marked tooth makes rotation readable even at reduced frame rates.
    if(blade&&j===0){line(-4,-15,v===1?-8:-3,-21,h,4);led(-3,-17,2.1,h)}
    if(f==='ice')crystal(-3,-22,6,b)
    if(f==='stud'||v===2)led(0,-17,2,col)
    if(f==='fire')halo(1,-23,8,h)
    if(f==='spark')spark(-4,-19,5,-23,b,j)
    if(f==='hook')path([-5,-18,-14,-25,-7,-13],col)
   }else if(mine){
    box(-3,-22,6,15,steel)
    if(v===0)box(-5,-21,10,10)
    if(v===1)panel([-5,-11,0,-27,5,-11])
    if(v===2){box(-6,-19,12,9);box(-3,-24,6,6,gold)}
    if(f==='ice')crystal(0,-19,6,b);else led(0,-16,2,col)
   }else{
    const R=radius+sin(t*3+j)*1.3
    if(v===0)panel([-8,-12,-6,-R,6,-R,8,-12,0,-10])
    if(v===1)panel([-4,-12,-10,-R-4,2,-R,7,-13])
    if(v===2){dot(0,-R,6,metal,ink,1.5);box(-3,-R,6,10,steel)}
    if(f==='ice'||f==='prism')crystal(0,-R,6,col);else led(0,2-R,2.8,col)
    if(f==='spark')spark(0,-18,0,-5,h,j)
   }
  })
 }
 dot(0,0,10,ink);dot(0,0,8.6,steel,metal,1.3);dot(0,0,7,ink)
 around(v===0?4:v===1?3:6,blade?0:spin*.8,()=>line(-1.6,-8,1.6,-8,b,1.4))
 if(f==='void'||id==='frostwell'){dot(0,0,5,ink,h,2);halo(-3,-3,4,b)}
 else if(v===1||f==='prism')crystal(0,0,7,h)
 else if(v===2){for(const x of [-2.5,2.5])led(x,0,2.2,x<0?h:b)}
 else led(0,0,4.2+sin(t*4)*.5,h)
 c.restore()
}
function toolsFor(c,t,metal, dark){
 const ink='#071121',steel='#455973',white='#effcff'
 const at=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function path(a,fill,edge=ink,w=1.35){
  c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function line(x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function dot(x,y,r,col,e=null,w=1){c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()}if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke()}}
 function halo(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'bd');g.addColorStop(1,col+'00');dot(x,y,r,g)}
 function panel(a,col=metal){
  const xs=a.filter((_,i)=>!(i%2)),l=Math.min(...xs),r=Math.max(...xs)
  const g=c.createLinearGradient(l,0,r,0);[dark,col,white,col,steel,dark].forEach((z,i)=>g.addColorStop([0,.12,.19,.28,.84,1][i],z))
  path(a,g);line(a[0],a[1],a[2],a[3],white,.6)
 }
 function box(x,y,w,l,col=metal,r=1.4){r=Math.min(w/3,l/3,r);panel([x+r,y,x+w-r,y,x+w,y+r,x+w,y+l-r,x+w-r,y+l,x+r,y+l,x,y+l-r,x,y+r],col)}
 function led(x,y,r,col){dot(x,y,r+1,ink);dot(x,y,r,col);dot(x-r*.2,y-r*.22,r*.48,white);halo(x,y,r*2.7,col)}
 function around(num,rot,fn){for(let j=0;j<num;j++)at(0,0,rot+j*tau/num,()=>fn(j))}
 function spark(x,y,X,Y,col,seed,power=1){
  const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len
  const tick=Math.floor(t*23),steps=Math.max(5,Math.min(24,Math.round(len/3.2)))
  const noise=i=>{const z=sin(i*78.23+seed*127.1+tick*32.1)*4358.12;return z-Math.floor(z)}
  const pts=[[x,y]]
  for(let i=1;i<steps;i++){
   const u=i/steps,off=(noise(i)-.5)*Math.min(30,len*.42,11+len*.09)*Math.pow(sin(Math.PI*u),.45)
   const d=len*u+(noise(i+22)-.5)*len/steps*.86
   pts.push([x+ux*d-uy*off,y+uy*d+ux*off])
  }
  pts.push([X,Y])
  c.save();c.lineCap='round'
  function bolt(points,w,color){
   c.beginPath();for(const [a,b] of points)c.lineTo(a,b)
   c.strokeStyle=color;c.lineWidth=w*power;c.stroke()
  }
  c.lineJoin='bevel';bolt(pts,6,col+'16');bolt(pts,3.1,col+'46');bolt(pts,1.52,col);bolt(pts,.74,white)
  if(len>17)for(let i=2;i<steps-1;i+=3){
   const [a,b]=pts[i],side=noise(i+60)>.5?1:-1
   let px=a,py=b
   for(let j=0;j<4;j++){
    const d=1+noise(i+j+90)*3,q=side*(.6+noise(j+i*7)*2.7)*(j===2?-.4:1)
    const xx=px+ux*d-uy*q,yy=py+uy*d+ux*q
    line(px,py,xx,yy,j<2?'#f4dbff':col+'b0',(.87-j*.2)*power);px=xx;py=yy
   }
  }
  c.restore()
 }
 return {at,path,line,dot,halo,panel,box,led,around,spark}
}
// Mist and ice are simulated in nozzle space, never left at the shot origin.
function frostWave(c,fx,t,lite,jet){
 const age=1-clamp(fx.life/fx.max,0,1),seed=fx.seed||0
 const reach=fx.length-(fx.owner?9:0),front=Math.min(1,.08+age*3.4)
 const fade=Math.min(1,(1-age)*3.3),spread=fx.half
 const {path,line}=toolsFor(c,t)
 c.save();c.translate(jet.x,jet.y);c.rotate(jet.ang)
 function mist(x,y,r,alpha,bright){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,bright?'#ecffff':'#91e7ff')
  g.addColorStop(.48,bright?'#9dfbff99':'#50cfff77')
  g.addColorStop(1,'#52b9ff00')
  c.globalAlpha=fade*alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const clouds=lite?15:38
 for(let i=0;i<clouds;i++){
  const u=(i*.618034+age*.88)%1
  if(u>front)continue
  const a=spread*(.64*sin(i*7.75+seed)+.12*sin(14*u-12*age+i))
  const r=reach*u,x=r*cos(a),y=r*sin(a)
  mist(x,y,10+r*(.12+.065*sin(i*23+age*9)),(.66-.32*u)*Math.min(1,(1-u)*7),i%4===0)
 }
 // Narrow turbulent streams break up into shards as they expand.
 for(let i=0;i<(lite?4:9);i++){
  const a=spread*.83*sin(i*8+seed),end=reach*Math.min(front,.49+.42*cos(i*4.3+age*3))
  const x=end*cos(a),y=end*sin(a),curl=sin(i*13+age*11)*end*.095
  const g=c.createLinearGradient(0,0,x,y)
  g.addColorStop(0,'#ffffff');g.addColorStop(.34,'#97f8ffc0');g.addColorStop(1,'#4abaff00')
  c.globalAlpha=.6*fade;c.strokeStyle=g;c.lineWidth=1.5+i%3
  c.beginPath();c.moveTo(0,(i%3-1)*3);c.bezierCurveTo(x*.34,y*.1,x*.58,y*.72+curl,x,y);c.stroke()
 }
 for(let i=0;i<(lite?24:86);i++){
  const u=(i*.75488+age*(1.15+.34*sin(i*41)))%1
  if(u>front)continue
  const a=spread*.97*sin(i*16.4+seed+.16*sin(age*12+i)),r=reach*u
  c.save();c.translate(r*cos(a),r*sin(a));c.rotate(a)
  c.globalAlpha=fade*(.6+.38*sin(i*7+age*17))*Math.min(1,(1-u)*10)
  if(i%5===0){
   c.rotate(sin(i+age*6)*.65)
   const l=2+u*5
   path([-l,0,0,-2,l,0,0,2],'#85e8ff',null)
   path([-l,0,0,-2,l,0],'#fff',null)
  }else line(-2-u*9,0,1,0,i%3?'#acfbff':'#fff',.65+i%3*.45)
  c.restore()
 }
 mist(4,0,17,.95,true);mist(15,0,16,.68,true)
 c.restore()
}
function lightning(c,fx,t){
 const {a,b}=fx,fade=clamp(fx.life/fx.max,0,1)
 const {spark,halo,dot}=toolsFor(c,t)
 c.save();c.globalAlpha=fade
 spark(a.x,a.y,b.x,b.y,fx.col,fx.seed||0,1.8+fade)
 halo(b.x,b.y,23,fx.col);dot(b.x,b.y,3.8,'#fff')
 dot(b.x,b.y,5+12*(1-fade),null,'#e1ddff',1.25)
 c.restore()
}
return {draw,variants,frostWave,lightning}
})()
