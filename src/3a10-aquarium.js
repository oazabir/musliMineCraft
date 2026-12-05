/* Dubai Aquarium-inspired standalone building: a 48-block tunnel and three visitor levels. */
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
 if(a<=10&&d<=24&&y<=11){
  if(y===1&&a>=4)return (x+z)%6===0?B.LANTERN:B.SAND;
  if(a<3&&y<=4)return B.AIR;
  if(y===5&&a<=3||y===11&&d<24)return B.PANEL_Y;
  if(a===3&&y<=4)return B.PANEL_X;
  if(a===10&&d===24)return B.BLUE;
  if(d===24)return B.PANEL_Z;
  if(a===10)return B.PANEL_X;
  if(y<=4&&a>=6&&(x*x+z*z)%31<3)return y===2?B.TURQ:B.WATER;
  return B.WATER;
 }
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
function aquariumFishDraw(){
 const l=lmOf('aquarium');
 if(Math.abs(player.x-l.x)>42||Math.abs(player.z-l.z)>48||Math.abs(player.y-l.y0)>28)return;
 const t=performance.now()*.001,colors=[[1,.61,.13],[.23,.76,1],[1,.35,.42]],eye=[.07,.09,.12];
 for(let i=0;i<42;i++){
  const upper=i>=30,large=i<6,a=t*(.36+i%3*.07)+i*2.4,s=i%2?1:-1;
  const rx=upper?3:2.1,rz=upper?3.6:20-i%3;
  const p={x:l.x+.5+(upper?AQ_ZONES[i%3][0]:s*6.6)+Math.cos(a)*rx,
   y:l.y0+(upper?15.2+i%3*.9:3+i%6+Math.sin(a*2)*.22),
   z:l.z+.5+(upper?-18.5:0)+Math.sin(a)*rz,yaw:Math.atan2(Math.sin(a)*rx,-Math.cos(a)*rz)};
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
 [0,3,25,'Aquarium Tunnel'], [13,4,-5.94,'Swim-up Water Elevator'], ...AQ_ZONES.map(([x,name])=>[x,18,-12.92,name])];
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
