/* Burj Khalifa: a Y-shaped plan, three wings round a round core, stepping back in a spiral of 27 setbacks to the spire.
   burjCell gives every cell from the plaza to the summit: the blocks use it up to l.h, the exterior mesh uses all of it. */
const BURJ_SKY_HEIGHT=480,BURJ_BODY=336,BURJ_TOP=63;
const BURJ_LIFT={shaft:[0,0],summit:BURJ_SKY_HEIGHT,stops:[
 {name:'Lobby',x:0,y:2,z:2,yaw:Math.PI},
 {name:'At the Top · Levels 124–125',x:0,y:36,z:2,yaw:Math.PI},
 {name:'At the Top SKY · Level 148',x:0,y:46,z:2,yaw:Math.PI},
 {name:'Spire summit',x:0,y:BURJ_SKY_HEIGHT,z:2,yaw:Math.PI}
]};
/* wing 0 points to the entrance (+Z); setback i (every 12 blocks from y 24) trims wing i%3, so the steps turn round the tower */
const BURJ_WINGS=[[0,1],[-.866,-.5],[.866,-.5]];
const BURJ_ROOMS=[[1,6],[35,40],[45,50]];
function burjIn(x,y,z){
 if(y<1)return false;
 const d=x*x+z*z;
 if(y>BURJ_BODY){const r=y<380?3.2:y<425?1.5:y<BURJ_SKY_HEIGHT-1?.5:-1;return r>0&&d<=r*r}
 const f=y/BURJ_BODY,rc=8.5-5*f,hw=6.2-2.4*f;
 if(d<=rc*rc)return true;
 if(d>625)return false;
 const m=y<24?-1:Math.floor((y-24)/12);
 for(let k=0;k<3;k++){
  const dx=BURJ_WINGS[k][0],dz=BURJ_WINGS[k][1],s=x*dx+z*dz,t=Math.abs(x*dz-z*dx);
  if(s<=0||t>hw)continue;
  const j=m<k?0:Math.min(9,Math.floor((m-k)/3)+1),L=rc+1+(22.6-rc)*(1-j/9);
  if(s<=L-hw||Math.hypot(s-(L-hw),t)<=hw)return true;
 }
 return false;
}
/* the facade: silver fins every third column over blue-grey glass, with dark bands at the mechanical floors */
function burjMat(x,y,z){
 if(y>=425)return B.LIMEP;
 if(y%36<2)return B.STONE;
 if(((x+z)%3+3)%3===0)return B.LIMEP;
 return ((x*5+z*3)&3)===0?B.TURQ:B.GLASS;
}
function burjCell(x,y,z){
 const ax=Math.abs(x);
 if(y<=0){
  if(y<0)return -1;
  if(burjIn(x,1,z))return B.MARBLE;
  if(ax<=1&&z>0)return B.PATH;
  if(ax>=8&&ax<=16&&z>=14&&z<=25)return ax===8||ax===16||z===14||z===25?B.ARCH:B.WATER;
  return (x+z)&1?B.LIME:B.MARBLE;
 }
 if(!burjIn(x,y,z))return y===1&&ax<=1&&z>=24&&z<=25?B.MARBLE:-1;
 if(x===0&&z===0&&y>=2&&y<=BURJ_TOP)return B.AIR;
 if(y>BURJ_TOP)return burjMat(x,y,z);
 const edge=!burjIn(x+1,y,z)||!burjIn(x-1,y,z)||!burjIn(x,y,z+1)||!burjIn(x,y,z-1);
 if(edge){
  if(y<=4&&y>=2&&ax<=1&&z>12)return B.AIR;
  return y===1?B.MARBLE:burjMat(x,y,z);
 }
 for(const [lo,hi] of BURJ_ROOMS){
  if(y<lo||y>hi)continue;
  if(y===lo)return (x+z)&1?B.MARBLE:B.LIME;
  if(y===hi)return x%4===0&&z%4===0?B.LANTERN:B.LIMEP;
  const az=Math.abs(z);
  if(ax<=1&&az<=1&&!(x===0&&z===1))return B.LIMEP;
  if(z===2&&ax===1&&y<=lo+3)return B.LIMEP;
  if(z===2&&x===0&&y===lo+3)return B.LANTERN;
  return B.AIR;
 }
 return B.STONE;
}
function burjKhalifa(l,lx,y,lz){return burjCell(lx,y,lz)}
const BURJ_SHELL={type:'burj',x0:-23,x1:23,z0:-27,z1:27,top:BURJ_SKY_HEIGHT-1,
 cell:(x,y,z)=>y>BURJ_TOP?(burjIn(x,y,z)?burjMat(x,y,z):-1):burjCell(x,y,z),
 col:{[B.GLASS]:[.46,.59,.71],[B.TURQ]:[.39,.52,.65],[B.LIMEP]:[.80,.84,.87],[B.STONE]:[.27,.33,.41],[B.MARBLE]:[.86,.87,.86]},
 roof:[.66,.71,.75],extra:box=>summitDeck(box,BURJ_LIFT.shaft,BURJ_LIFT.summit)};
function silBurjKhalifa(l,add,pk,lod){
 add(-23,0,-27,23,0,27,2);
 add(-6,1,-6,6,63,6,23);add(-5,1,4,5,40,20,23);
 if(!lod){add(-18,1,-12,-7,24,-5,23);add(7,1,-12,18,24,-5,23)}
 pk.push([0,0,63]);
}
