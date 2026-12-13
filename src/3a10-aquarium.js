/* Dubai Aquarium: ground-level main tank and tunnel, Level 1 overlook, Level 2 zoo. */
const AQ_TANK={west:-10,east:9,north:-25,south:25,top:11};
const AQ_ZONES=[[-14,'Rainforest',B.GRASS], [0,'Rocky Shore',B.STONE], [14,'Living Ocean',B.TURQ]];
function aquariumTread(x,z){return Math.abs(x)>=16&&Math.abs(x)<=19&&z>=7&&z<=18?19-z:0}
function aquariumStairSurface(x,y,z){
 const l=lmOf('aquarium'),step=aquariumTread(x-l.x,z-l.z);
 if(!step||Math.abs(y-l.y0-step)>2)return null;
 const top=l.y0+step;
 return getB(x,top,z)===B.WATER?top+.37:null;
}
function dubaiAquarium(l,x,y,z){
 const a=Math.abs(x),d=Math.abs(z);
 if(a>22||d>30)return y===0&&z>30&&a<=12?B.PATH:-1;
 if(y===0)return (x+z)%7===0?B.STAR:B.MARBLE;
 if(y===22)return a<=6&&d<=20?B.GLASS:B.BLUE;
 if(a===22||d===30){
  if(z===30&&a<=4&&y<=5)return B.AIR;
  if(y%6===0||((a===22?z:x)%8===0))return B.BLUE;
  return B.GLASS;
 }
 const tank=AQ_TANK;
 if(x>=tank.west&&x<=tank.east&&z>=tank.north&&z<=tank.south&&y<=tank.top){
  const end=z===tank.north||z===tank.south,side=x===tank.west||x===tank.east;
  if(a<3&&y<=4)return B.AIR;
  if(y===5&&a<=3&&z>=-23&&z<=24||y===tank.top&&!end)return B.PANEL_Y;
  if(a===3&&y<=4)return B.PANEL_X;
  if(side&&end)return B.BLUE;
  if(end||a<=3&&y===5)return B.PANEL_Z;
  if(side)return B.PANEL_X;
  if(y===1&&a>=4)return (x+z)%6===0?B.LANTERN:B.SAND;
  if(y===2&&a>=6&&(x*x+z*z)%31<3)return B.TURQ;
  return B.WATER;
 }
 /* The concourse runs beside the long viewing panel and connects to both tunnel ends. */
 if(x>=10&&x<=15&&d<=25&&y===1&&x===15&&z%8===0)return B.LANTERN;
 /* The south face is open at each landing; the other faces are glass. */
 if(x>=11&&x<=15&&z>=-10&&z<=-6&&y<=15){
  if(x>11&&x<15&&z>-10&&z<-6)return y<=13?B.WATER:B.AIR;
  if(z===-6&&x>11&&x<15&&(y%6===1||y%6===2||y%6===3))return B.AIR;
  if(y!==6&&y!==12)return B.GLASS;
 }
 const step=aquariumTread(x,z);
 if(step){
  if(y<=step&&y>(step>6?6:0))return B.WATER;
  if(y<=step+3&&y>step)return B.AIR;
 }
 if(y===6||y===12)return B.MARBLE;
 if(y===7&&a===11&&d<25)return B.LATTICE;
 if(y===8&&a===11&&d<25&&z%8===0)return B.LANTERN;
 if(y>=13&&y<=19&&z>=-24&&z<=-13){
  for(const [cx,,bed] of AQ_ZONES){
   const w=Math.abs(x-cx);
   if(w>5)continue;
   if(y===13)return (x+z)%5===0?B.LANTERN:bed;
   const end=z===-24||z===-13;
   if(w===5&&end)return B.BLUE;
   if(y===19)return B.PANEL_Y;
   if(w===5)return B.PANEL_X;
   if(end)return B.PANEL_Z;
   if(y===14&&w>=3&&z%3===0)return bed;
   if(cx<0&&w===3&&z===-22&&y<=16)return y===16?B.LEAVES:B.WOOD;
   if(cx>0&&w===3&&z===-22&&y<=16)return y===16?B.TURQ:B.ARCH;
   return B.WATER;
  }
 }
 if(y===20&&a<=19&&z%7===0)return B.LANTERN;
 return B.AIR;
}
function silDubaiAquarium(l,add,pk){
 add(-22,0,-30,22,21,30,4);add(-22,22,-30,22,22,30,2);
 add(-6,22,-20,6,22,20,5);pk.push([0,0,22]);
}
const aquariumFish=[];
function aquariumFishDraw(){
 const l=lmOf('aquarium');
 if(Math.abs(player.x-l.x)>42||Math.abs(player.z-l.z)>48||Math.abs(player.y-l.y0)>28)return;
 const now=performance.now(),colors=[[1,.61,.13],[.23,.76,1],[1,.35,.42]],eye=[.07,.09,.12];
 for(let i=0;i<42;i++){
  const upper=i>=30,large=i<6,crossing=i>=24&&!upper;
  if(!aquariumFish[i]){
   const x=upper?AQ_ZONES[i%3][0]:i%2?6.5:-6;
   const bounds=upper?[x-2.5,x+2.5,15.4,18,-21,-15]:
    crossing?[-8,8,6.4,9.7,-23,23]:[x-1.8,x+1.8,3.25,9.7,-23,23];
   aquariumFish[i]={bounds:bounds.map((v,j)=>v+(j<2?l.x:j<4?l.y0:l.z))};
  }
  const p=swimFish(aquariumFish[i],now,large?2:1.4);
  if(getB(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))!==B.WATER)continue;
  const c=large?[.33,.48,.55]:colors[i%3],k=large?2.1:1;
  part(p,0,0,0,.14*k,.19*k,.39*k,c);
  part(p,0,0,.45*k,.06*k,.25*k,.13*k,c);
  part(p,0,.19*k,.02,.048*k,.12*k,.14*k,c);
  part(p,-.14*k,.075,-.23*k,.017,.044,.044,eye);
  part(p,.14*k,.075,-.23*k,.017,.044,.044,eye);
  if(large)part(p,0,-.09,.025,.49,.045,.18,c);
 }
}

const AQ_LABELS=[[0,9,30.06,'Dubai Aquarium & Underwater Zoo'],
 [0,3,25.8,'Ground Level: Aquarium Tunnel'], [13,4,-5.94,'Swim-up Water Elevator'], [0,16,3,'Level 2: Underwater Zoo'], ...AQ_ZONES.map(([x,name])=>[x,18,-12.92,name])];
function aquariumLabels(){
 const l=lmOf('aquarium'),near=playing&&!curModal&&Math.abs(player.x-l.x)<38&&Math.abs(player.z-l.z)<60;
 for(const label of AQ_LABELS){
  const [x,y,z,name]=label,d=player.z-l.z-z;
  const p=near&&d>1&&d<25&&Math.abs(player.x-l.x-x)<18&&Math.abs(player.y-l.y0-y)<11
   ?project(l.x+x+.5,l.y0+y,l.z+z):null;
  if(!p||Math.abs(p[0])>1||Math.abs(p[1])>1){if(label.el)label.el.hidden=true;continue}
  if(!label.el){
   label.el=document.createElement('div');label.el.className='aquariumLabel';label.el.textContent=name;
   $('tags').appendChild(label.el);
  }
  label.el.hidden=false;
  label.el.style.left=((p[0]+1)*vw/2)+'px';label.el.style.top=((1-p[1])*vh/2)+'px';
 }
}
