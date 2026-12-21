// Optional offline texture generator. Run with Node and sharp from the project root.
const sharp=require('sharp');
const w=192,h=144,frames=30,cols=6,buf=Buffer.alloc(w*h*frames*4);
const {sin,cos,abs,floor,min,max}=Math;
const sat=x=>min(1,max(0,x)),smooth=x=>x*x*(3-2*x);
let seed=777;
const grid=Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function noise(x,y,period){
 const i=floor(x),j=floor(y),a=smooth(x-i),b=smooth(y-j);
 function row(k){const n=(k&255)*256;return grid[n+(i+period*16)%period]*(1-a)+grid[n+(i+1+period*16)%period]*a}
 return row(j)*(1-b)+row(j+1)*b-.5;
}
for(let frame=0;frame<frames;frame++){
 const t=frame/frames;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=(j-h/2)/w,span=.024+u*.36;
  const x=6*u-8*t,y=v*17+2*sin(6.283*t+u*5)*u;
  const curl=noise(x,y,8),p=x+curl*1.1,q=y+noise(x+4,y,8)*1.5;
  const grain=noise(p,q,8)+noise(2*p,2*q,16)*.54+noise(4*p,4*q,32)*.29+noise(9*p,9*q,72)*.11;
  const off=v+span*(.57*curl+.15*sin(u*13-t*6.283));
  const heat=1.27-u*1.12-.98*abs(off)/span+(.25+u*1.1)*grain;
  const a=smooth(sat((heat+.17)*2.65))*sat((1-u)*7)*sat((.37-abs(v))*30);
  const k=4*((floor(frame/cols)*h+j)*w*cols+(frame%cols)*w+i);
  buf[k]=255;buf[k+1]=floor(41+214*sat(heat*1.37));buf[k+2]=floor(12+220*sat((heat-.44)*1.86));buf[k+3]=floor(255*a);
 }
}
sharp(buf,{raw:{width:w*cols,height:h*frames/cols,channels:4}}).webp({quality:90,alphaQuality:85}).toFile('assets/arctic/flame.webp').catch(e=>{throw e});
