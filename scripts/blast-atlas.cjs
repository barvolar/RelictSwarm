// Optional offline texture generator. Run with Node and sharp from the project root.
const sharp=require('sharp');
const w=160,h=160,frames=24,cols=6,buf=new Uint8ClampedArray(w*h*frames*4);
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
 const t=(frame+.3)/frames,scale=.12+.83*(1-Math.exp(-7*t));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i/80-1)/scale,y=(j/80-1)/scale;
  const r=Math.hypot(x,y),a=Math.atan2(y,x);
  const u=x*3.1+4,v=y*3.1+5+t*1.6;
  const curl=noise(u,v,32),p=u+.65*curl-t*x,q=v+.68*noise(u+7,v+1,32)-t*y;
  const grain=noise(p,q,32)+.55*noise(2*p,2*q,32)+.28*noise(4*p,4*q,32)+.15*noise(8*p,8*q,32);
  const edge=.77+.078*cos(a*7)+.09*sin(a*5)+.28*grain;
  const heat=sat(1.43-1.94*t-r*.89+grain*.95+.22*curl);
  const alpha=smooth(sat((edge-r)*10))*sat((1-t)*2.1)*sat((1-r)*9);
  const k=4*((floor(frame/cols)*h+j)*w*cols+(frame%cols)*w+i);
  buf[k]=floor(42+213*sat(heat*2.7)+grain*15);
  buf[k+1]=floor(37+218*smooth(sat((heat-.18)*1.44))+grain*15);
  buf[k+2]=floor(47+208*smooth(sat((heat-.55)*2.35))+grain*25);
  buf[k+3]=floor(255*alpha*(.8+.2*heat));
 }
}
sharp(Buffer.from(buf),{raw:{width:w*cols,height:h*frames/cols,channels:4}}).webp({quality:90,alphaQuality:85}).toFile('assets/arctic/blast.webp').catch(e=>{throw e});
