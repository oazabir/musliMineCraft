/* Showcase Tower: six labelled floors of modern things a child can build, a glass lift up the middle and a
   rooftop helipad. Local cells run -16..16; y=0 is the marble plinth, y=48 the roof slab, y=51 the top of the rails. */
const SHOW_HW=14,SHOW_HX=16,SHOW_TOP=51;
/* [slab y, floor name, what the floor's sign lists] — you stand on slab+1 and the next slab is the ceiling */
const SHOW_FLOORS=[
 [0,'Car showroom','Eight cars \u00b7 electric bike \u00b7 charging post'],
 [8,'Garage and charging','Parking bays \u00b7 charging post \u00b7 spare wheels'],
 [16,'Offices','Desks \u00b7 computers \u00b7 big screen'],
 [24,'Living floor','Sofa \u00b7 TV \u00b7 fridge \u00b7 kitchen'],
 [32,'Games room','Big screen \u00b7 consoles \u00b7 arcade'],
 [40,'Clean energy','Solar panels \u00b7 wind turbine \u00b7 batteries'],
 [48,'Helipad','Rooftop \u00b7 helipad \u00b7 views over the city']
];
/* the tower steps back twice, so the slabs below read as terraces */
const showHalf=y=>y<=32?SHOW_HW:y<=40?12:10;
const showSlab=y=>y>=0&&y<=48&&y%8===0;
const showMod4=v=>((v%4)+4)%4;
const SHOW_LIFT={shaft:[0,0],summit:SHOW_TOP,stops:SHOW_FLOORS.map((f,i)=>({name:f[1]+' \u00b7 Level '+(i+1),x:0,y:f[0]+1,z:2,yaw:Math.PI}))};
/* a car on the showroom floor: three wide, five long, dark tyres at the corners, a coloured body and a
   glass cabin over the middle. alongX parks it across the hall instead of nose in. */
function showCar(x,y,z,cx,cz,alongX,col){
 const dx=x-cx,dz=z-cz,w=alongX?dz:dx,l=alongX?dx:dz;
 if(w<-1||w>1||l<-2||l>2)return 0;
 if(y===1)return Math.abs(w)===1&&Math.abs(l)===2?B.STONE:col;
 return y===2&&(Math.abs(w)===1&&Math.abs(l)===1?col:B.GLASS)||0;
}
/* what hangs from a floor's ceiling: k is the cell's height on its floor, so k=7 touches the slab.
   Every floor carries a festoon of gold bulbs on a lattice cable, and each floor hangs its own toys. */
function showHang(f,k,x,z){
 const ax=Math.abs(x),az=Math.abs(z);
 if(k===7&&(ax===0||az===0))return(x+z)%4===0?B.GOLD:B.LATTICE;
 if(f===0){
  /* a chandelier in each quarter of the hall */
  if(ax===7&&az===7)return k===7?B.LATTICE:k===6?B.GOLD:k===5?B.LANTERN:0;
  /* a model aeroplane hangs by a string, nose to the door */
  if(k===7&&ax===0&&az===10)return B.LATTICE;
  if(k===6&&(ax===0&&az>=8&&az<=12||az===10&&ax>=1&&ax<=3))return ax===0?B.BLUE:B.GOLD;
  /* baskets of leaves by the glass */
  if(ax===12&&az===3||ax===3&&az===12)return k===7?B.LATTICE:k===6?B.LEAVES:0;
 }
 if(f===1&&ax===9&&az===3)return k===7?B.LATTICE:k===6?B.STONE:0;
 if(f===2&&(x===6||x===-6)&&az===11&&k>=5)return B.CARPET;
 if(f===3&&x===-5&&z===4)return k===7?B.LATTICE:k===6?B.GOLD:k===5?B.LANTERN:0;
 if(f===4&&ax===0&&az===7&&k===6)return B.STAR;
 if(f===5&&x===-6&&z===6)return k===7?B.LATTICE:k===6?B.STAR:0;
 return 0;
}
function showcaseCell(x,y,z){
 const ax=Math.abs(x),az=Math.abs(z);
 if(y<0)return -1;
 if(y===0){
  /* marble plinth with a path in from every side, so the doors are easy to find */
  if(ax>SHOW_HX||az>SHOW_HX)return -1;
  return ax<=2||az<=2?B.PATH:(ax+az)%2?B.LIME:B.MARBLE;
 }
 if(y>SHOW_TOP||ax>SHOW_HX||az>SHOW_HX)return -1;
 const hw=showHalf(y),f=y>>3;
 if(ax>hw||az>hw)return -1;
 /* the lift shaft stays clear from the plinth to the roof */
 if(ax===0&&az===0)return B.AIR;
 if(y>48){
  if(ax===hw||az===hw)return y<=50?B.LIMEP:y===51&&ax===hw&&az===hw?B.GOLD:-1;
  return B.AIR;
 }
 if(showSlab(y)){
  /* painted markings on the garage floor and the helipad H on the roof */
  if(y===8&&(x===-11||x===-5||x===1||x===7)&&z>=-11&&z<=-2)return B.PATH;
  if(y===48&&((x===-2||x===2)&&z>=4&&z<=8||z===6&&x>=-2&&x<=2))return B.GOLD;
  if(y===48&&Math.max(ax,az)===7)return B.LIMEP;
  return ax===hw||az===hw?B.LIMEP:B.MARBLE;
 }
 /* the core round the shaft: a three by three of limestone with its door side open */
 if(ax<=1&&az<=1)return ax===0&&az===1?B.AIR:B.LIMEP;
 if(ax===hw||az===hw){
  /* the ground floor is open on all four sides */
  if(f===0&&(ax<=2&&az===hw||az<=2&&ax===hw)&&y>=1&&y<=4)return B.AIR;
  if(y%8===7)return B.LIMEP;
  return az===hw&&showMod4(x)===0||ax===hw&&showMod4(z)===0?B.LIMEP:B.GLASS;
 }
 const k=y-f*8;
 if(f===0){
  /* eight cars: the sports car and the family car nose in at the front, four down the sides and two
     parked across the back */
  let c=showCar(x,y,z,-9,-4,0,B.BLUE);if(c)return c;
  c=showCar(x,y,z,5,-4,0,B.GREEN);if(c)return c;
  c=showCar(x,y,z,-11,-9,0,B.GOLD);if(c)return c;
  c=showCar(x,y,z,11,-9,0,B.STAR);if(c)return c;
  c=showCar(x,y,z,-11,8,0,B.CARPET);if(c)return c;
  c=showCar(x,y,z,11,8,0,B.MARBLE);if(c)return c;
  c=showCar(x,y,z,-7,11,1,B.BLUE);if(c)return c;
  c=showCar(x,y,z,7,11,1,B.GREEN);if(c)return c;
  /* the electric bike and a charging post */
  if(k===1&&x===10&&z===-4)return B.WOOD;
  if(k===2&&x===10&&z===-4)return B.LATTICE;
  if(k===1&&x===-12&&z===-6)return B.GOLD;
  if(k===2&&x===-12&&z===-6)return B.LANTERN;
 }
 if(f===1){
  if(k===1&&x>=-11&&x<=-9&&z>=-11&&z<=-8)return B.BLUE;
  if(k===1&&x>=-5&&x<=-3&&z>=-11&&z<=-8)return B.GREEN;
  if(k===1&&x===7&&z===-8)return B.GOLD;
  if(k===2&&x===7&&z===-8)return B.LANTERN;
  if(k===1&&x===11&&z===3)return B.STONE;
  if(k===1&&x===12&&z===3)return B.STONE;
 }
 if(f===2){
  const desk=(dx,dz)=>x>=dx&&x<=dx+2&&z>=dz&&z<=dz+1;
  if(k===1&&(desk(-9,-7)||desk(6,-7)||desk(-9,5)||desk(6,5)))return B.WOOD;
  if(k===2&&(x===-8||x===7)&&(z===-7||z===5))return B.GLASS;
  if(y>=19&&y<=21&&z===-13&&x>=-4&&x<=4)return B.BLUE;
  if(y===18&&z===-13&&x>=-5&&x<=5)return B.GOLD;
 }
 if(f===3){
  if(k===1&&x>=-7&&x<=-3&&z>=3&&z<=4)return B.CARPET;
  if(k===2&&x>=-7&&x<=-3&&z===5)return B.CARPET;
  if(y>=26&&y<=28&&x===-13&&z>=-2&&z<=2)return B.BLUE;
  if((y===25||y===29)&&x===-13&&z>=-3&&z<=3)return B.GOLD;
  if((k===1||k===2)&&x===12&&z===2)return B.LIMEP;
  if(k===2&&x===12&&z===3)return B.GOLD;
  if(k===1&&x>=6&&x<=11&&z===7)return B.MARBLE;
  if(k===2&&x===8&&z===7)return B.LANTERN;
 }
 if(f===4){
  if(y>=35&&y<=37&&z===-11&&x>=-5&&x<=5)return B.BLUE;
  if(y===34&&z===-11&&x>=-6&&x<=6)return B.GOLD;
  if(k===1&&x>=-2&&x<=2&&z===-7)return B.SHELF;
  if(k===2&&x>=-2&&x<=2&&z===-7)return B.GOLD;
  if(k<=3&&(x===-9||x===9)&&z===-2)return k===3?B.STAR:B.BLUE;
 }
 if(f===5){
  if((k===1||k===2)&&z>=-8&&z<=-4&&(x===-8||x===-4||x===0||x===4||x===8))return k===1?B.STAR:B.GLASS;
  if(k<=4&&x===6&&z===6)return B.LIMEP;
  if(k===5&&(Math.abs(x-6)===1&&z===6||x===6&&Math.abs(z-6)===1))return B.LATTICE;
  if(k===5&&x===6&&z===6)return B.GOLD;
  if((k===1||k===2)&&x===-7&&z===7)return B.GREEN;
  if(k===3&&x===-7&&z===7)return B.GOLD;
 }
 const hang=showHang(f,k,x,z);if(hang)return hang;
 return B.AIR;
}
function showcaseTower(l,lx,y,lz){return showcaseCell(lx,y,lz)}
/* the far view: a stepped glass tower on a marble plinth */
function silShowcase(l,add,pk){
 add(-SHOW_HX,0,-SHOW_HX,SHOW_HX,1,SHOW_HX,2);
 add(-SHOW_HW,1,-SHOW_HW,SHOW_HW,9,SHOW_HW,4);
 add(-SHOW_HW,9,-SHOW_HW,SHOW_HW,17,SHOW_HW,4);
 add(-SHOW_HW,17,-SHOW_HW,SHOW_HW,25,SHOW_HW,2);
 add(-SHOW_HW,25,-SHOW_HW,SHOW_HW,33,SHOW_HW,4);
 add(-12,33,-12,12,41,12,4);
 add(-12,41,-12,12,49,12,2);
 add(-10,41,-10,10,49,10,4);
 pk.push([0,0,SHOW_TOP]);
}
