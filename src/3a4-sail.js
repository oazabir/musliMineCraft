/* Burj Al Arab: one white sail on its own island in a lagoon (shaped in raw()), joined to the shore by a straight causeway.
   Plan: a V of two glass wings from the mast at the back (+Z is the causeway side), closed at the front by the curved fabric sail.
   arabCell gives every cell: the blocks use it up to l.h, the exterior mesh uses all of it. */
const ARAB_SKY_HEIGHT=112,ARAB_BODY=96,ARAB_TOP=63,ARAB_PAD=58,ARAB_LOUNGE=54,ARAB_ATRIUM=16;
const ARAB_LIFT={shaft:[1,5],summit:ARAB_SKY_HEIGHT,stops:[
 {name:'Atrium lobby',x:0,y:1,z:5,yaw:Math.PI},
 {name:'Skyview lounge',x:0,y:ARAB_LOUNGE+1,z:5,yaw:Math.PI},
 {name:'Helipad level',x:0,y:ARAB_PAD+1,z:5,yaw:0},
 {name:'Mast summit',x:0,y:ARAB_SKY_HEIGHT,z:5,yaw:0}
]};
/* the sail's leading edge: 12 blocks in front of the mast at the foot, curving back to meet it at the top */
const arabFront=y=>6-18*Math.sqrt(Math.max(0,1-Math.pow(y/ARAB_BODY,1.6)));
const arabMast=(x,z)=>x>=-1&&x<=2&&z>=4&&z<=6;
function arabIn(x,y,z){
 if(y<1)return false;
 if(y>ARAB_BODY)return y<ARAB_SKY_HEIGHT-1&&(x===0||x===1)&&z===5;
 if(arabMast(x,z))return true;
 const zf=arabFront(y),W=Math.max(1.5,10.5*(1-Math.pow(y/ARAB_BODY,1.5))),b=Math.min(3,(6-zf)*.3);
 if(z>6||z<zf+b*(x/W)*(x/W))return false;
 return Math.abs(x)<=W*(6-z)/(6-zf)+.5;
}
/* white mast and fabric front; the two side wings are blue glass behind white X-braced trusses */
function arabMat(x,y,z){
 if(arabMast(x,z))return y%4===0?B.LIMEP:B.MARBLE;
 if(y>ARAB_BODY-2)return B.MARBLE;
 if(!arabIn(x,y,z-1))return y%6===0?B.LIMEP:B.MARBLE;
 if(((z+y)%9+9)%9===0||((z-y)%9+9)%9===0)return B.MARBLE;
 return (y>>1)%3===0?B.BLUE:B.GLASS;
}
const arabLounge=(x,y,z)=>z>=6&&z<=12&&Math.abs(x)<=4&&y>=ARAB_LOUNGE&&y<=ARAB_LOUNGE+3;
function arabCell(x,y,z){
 const ax=Math.abs(x),isl=x*x/256+z*z/196<=1,road=z>=12&&ax<=3&&!isl,terrace=z<=-13&&z>=-20&&ax<=Math.min(9,z+27);
 if(y<=0){
  if(road)return y===0?(ax===3?B.ARCH:B.PATH):ax<=2&&z%6===0?B.STONE:-1;
  if(terrace){if(y<0)return B.SANDSTONE;
   if(z>=-19&&z<=-15&&ax>=3&&ax<=7)return z===-19||z===-15||ax===3||ax===7?B.TURQ:B.WATER;
   return z===-20?B.ARCH:B.PATH}
  if(!isl)return -1;
  if(y<0)return B.SANDSTONE;
  if(x*x/256+z*z/196>.82)return B.ARCH;
  if(x*x+z*z<=4)return B.WATER;
  if(x*x+z*z<=10)return B.TURQ;
  if(z>=4&&ax<=2)return ax===2?B.GOLD:B.PATH;
  return ((x+z)&3)===0?B.LIMEP:B.MARBLE;
 }
 if(x===1&&z===5&&y<=ARAB_TOP)return B.AIR;
 if(ax<=1&&z>=6&&z<=12&&y<=3)return B.AIR;
 if(arabLounge(x,y,z)){
  if(y===ARAB_LOUNGE||y===ARAB_LOUNGE+3)return ax===4||z===12?B.MARBLE:B.LIMEP;
  if(ax===4||z===12)return x%3===0&&ax!==0?B.LIME:B.GLASS;
  if(y===ARAB_LOUNGE+1&&ax===2&&(z===8||z===10))return B.SHELF;
  if(y===ARAB_LOUNGE+1&&ax===3&&z%2)return B.CARPET;
  return B.AIR;
 }
 const pad=z+12,padR=x*x+pad*pad;
 if(y===ARAB_PAD&&padR<=20){
  if(padR>=15)return B.GOLD;
  return ax===1&&Math.abs(pad)<=1||ax===0&&pad===0?B.MARBLE:B.GREEN;
 }
 if(z>=-7&&z<=4&&ax<=1&&y>=ARAB_PAD&&y<=ARAB_PAD+2){
  if(y===ARAB_PAD)return B.MARBLE;
  return y===ARAB_PAD+1&&ax===1?B.GLASS:B.AIR;
 }
 if(arabIn(x,y,z)){
  const edge=!arabIn(x+1,y,z)||!arabIn(x-1,y,z)||!arabIn(x,y,z+1)||!arabIn(x,y,z-1);
  if(edge)return arabMat(x,y,z);
  if(x===0&&z===5&&y<=ARAB_PAD+2){
   if(y===ARAB_LOUNGE||y===ARAB_LOUNGE+3)return B.MARBLE;
   if(ARAB_LIFT.stops.some(s=>y===s.y||y===s.y+1))return B.AIR;
   return y%4===0?B.GOLD:B.GLASS;
  }
  if((x===1&&(z===4||z===6)||x===2&&z===5)&&y<=ARAB_PAD+2)return y%4===0?B.MARBLE:B.GLASS;
  if(y<=ARAB_ATRIUM)return B.AIR;
  if(y===ARAB_ATRIUM+1)return x%3===0&&z%3===0?B.LANTERN:B.LIMEP;
  return B.STONE;
 }
 /* the entrance porch over the end of the causeway */
 if(z>=7&&z<=11&&ax<=4&&y<=4){
  if(y===4)return ax===4||z===11?B.MARBLE:B.LIMEP;
  if(ax===4&&z>=8&&z<=10)return y===3?B.LANTERN:B.GLASS;
  return B.AIR;
 }
 /* a white strut under the helipad */
 if(x===0&&y>=50&&y<ARAB_PAD&&z===43-y)return B.MARBLE;
 if(road&&y<=4)return y===1&&ax===3?(z%4===0?B.LANTERN:B.LATTICE):B.AIR;
 if(terrace&&z===-20&&ax%4===0&&y===1)return B.LANTERN;
 return -1;
}
function burjAlArab(l,x,y,z){return arabCell(x,y,z)}
const ARAB_SHELL={type:'sail',x0:-18,x1:18,z0:-21,z1:12,top:ARAB_SKY_HEIGHT-1,
 cell:(x,y,z)=>{
  if(y>ARAB_TOP)return arabIn(x,y,z)?arabMat(x,y,z):-1;
  const c=arabCell(x,y,z);
  if(c===B.LATTICE||c===B.LANTERN&&!arabIn(x,y,z))return -1;
  return c===0&&!arabIn(x,y,z)&&!arabLounge(x,y,z)?-1:c;
 },
 col:{[B.MARBLE]:[.95,.96,.96],[B.LIMEP]:[.84,.86,.88],[B.GLASS]:[.33,.52,.70],[B.BLUE]:[.22,.38,.60],[B.STONE]:[.70,.72,.74],
  [B.GOLD]:[.86,.68,.30],[B.GREEN]:[.22,.55,.40],[B.LIME]:[.90,.88,.82],[B.ARCH]:[.88,.85,.78]},
 extra:box=>summitDeck(box,ARAB_LIFT.shaft,ARAB_LIFT.summit)};
function silBurjAlArab(l,add,pk,lod){
 add(-16,0,-14,16,0,14,1);add(-9,0,-20,9,0,-13,1);add(-3,0,12,3,0,42,1);
 const step=lod?16:8;
 for(let y=1;y<=ARAB_BODY;y+=step){
  const end=Math.min(ARAB_BODY,y+step-1),zf=Math.ceil(arabFront(end)),w=Math.max(1,Math.floor(10.5*(1-Math.pow(end/ARAB_BODY,1.5))*.6));
  add(-w,y,zf,w,end,3,4);add(-1,y,zf,1,end,zf,2);
 }
 add(-1,1,4,2,ARAB_BODY,6,2);add(0,ARAB_BODY,5,1,ARAB_SKY_HEIGHT-2,5,2);
 pk.push([0,5,63]);
}
