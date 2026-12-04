/* Tower lifts use physical landings and clear shafts reserved for the cabin. */
const LIFT_SITES=[['burj',BURJ_LIFT],['sail',ARAB_LIFT],['kuwait',KUWAIT_LIFT],['showcase',SHOW_LIFT]].map(([type,model])=>{
 const l=lmOf(type),xz=(x,z)=>{const p=[0,0];lm2w(l,x,z,p);return{x:p[0]+.5,z:p[1]+.5}};
 return{name:lmName(l),type,shaft:xz(...model.shaft),stops:model.stops.map(p=>({...p,...xz(p.x,p.z),y:l.y0+p.y,yaw:p.yaw-l.o*Math.PI/2}))};
});
const LIFT_SHAFT_CELLS=new Map(),LIFT_RESERVED=new Set();
for(const e of LIFT_SITES){
 const x=Math.floor(e.shaft.x),z=Math.floor(e.shaft.z),lo=e.stops[0].y,hi=e.stops[e.stops.length-1].y+1;
 LIFT_SHAFT_CELLS.set(x+z*WX,[lo,hi]);
 for(let y=lo;y<=hi;y++)LIFT_RESERVED.add(gkey(x,y,z));
 for(const p of e.stops)for(let y=p.y-1;y<=p.y+1;y++)LIFT_RESERVED.add(gkey(Math.floor(p.x),y,Math.floor(p.z)));
}
function liftShaftSolid(x,y,z){const h=LIFT_SHAFT_CELLS.get(x+z*WX);return h&&y>=h[0]&&y<=h[1]}
const liftProtected=(x,y,z)=>LIFT_RESERVED.has(gkey(x,y,z));
function summitSolid(x,y,z){
 for(const e of LIFT_SITES){
  const p=e.stops[e.stops.length-1];if(p.y<H||y<p.y-1||y>p.y)continue;
  const d=Math.max(Math.abs(x-Math.floor(e.shaft.x)),Math.abs(z-Math.floor(e.shaft.z)));
  if(y===p.y-1?d<=3:d===3)return true;
 }
 return false;
}
function liftDoorCollision(x,y,z,half,height){
 for(const e of LIFT_SITES)for(const p of e.stops){
  if(y>=p.y+2||y+height<=p.y||Math.abs(x-p.x)>1.5||Math.abs(z-p.z)>1.5)continue;
  const {nx,nz}=liftAxes(e,p),dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx*nx+dz*nz+.49)<half+.04&&Math.abs(dx*nz-dz*nx)<half+.48&&liftOpening(p)<.9)return true;
 }
 return false;
}
let LIFT_RIDE=null,LIFT_CABIN=null;
const liftClock=()=>performance.now()/1000;
function liftOpening(p,t=liftClock()){
 const age=t-(p.openAt??-Infinity);
 return sstep(0,.32,age)*(1-sstep(5.32,5.64,age));
}
function liftDoorAction(e,p){
 if(LIFT_CABIN){liftExit();return true}
 if(liftOpening(p)<.9){p.openAt=liftClock();return true}
 if(!liftStanding(p))return true;
 LIFT_CABIN={e,p};
 Object.assign(player,{x:e.shaft.x,y:p.y,z:e.shaft.z,vx:0,vy:0,vz:0,yaw:liftAxes(e,p).yaw,pitch:0});
 input.keys.clear();input.jx=input.jy=0;input.jump=false;
 return true;
}
function liftExit(){
 const c=LIFT_CABIN;if(!c)return;
 LIFT_CABIN=null;c.p.openAt=liftClock();
 Object.assign(player,{x:c.p.x,y:c.p.y,z:c.p.z,yaw:c.p.yaw,pitch:0,vx:0,vy:0,vz:0,ground:true});
}
function liftBoardOnApproach(){
 const n=liftNear();if(!n||LIFT_CABIN||liftOpening(n.p)<.9)return;
 const {nx,nz}=liftAxes(n.e,n.p),dx=player.x-n.p.x,dz=player.z-n.p.z;
 if(dx*nx+dz*nz<-.20&&Math.abs(dx*nz-dz*nx)<.40&&player.vx*nx+player.vz*nz<-.16)liftDoorAction(n.e,n.p);
}
function liftClick(ray,hit){
 if(LIFT_CABIN){
  const {e,p}=LIFT_CABIN,dir=liftAxes(e,p),{o,d}=ray;
  const dot=d[0]*dir.rx+d[2]*dir.rz;
  if(dot<=0)return false;
  const t=(.42-(o[0]-e.shaft.x)*dir.rx-(o[2]-e.shaft.z)*dir.rz)/dot;
  if(t<=0||t>2)return false;
  const side=(o[0]+t*d[0]-e.shaft.x)*dir.nx+(o[2]+t*d[2]-e.shaft.z)*dir.nz;
  if(Math.abs(side)>.18)return false;
  const i=Math.round((o[1]+t*d[1]-p.y-.72)/.29);
  if(i>=0&&i<e.stops.length){if(e.stops[i]!==p)liftStart(e,p,e.stops[i]);return true}
  return false;
 }
 for(const e of LIFT_SITES)for(const p of e.stops){
  if(Math.abs(player.y-p.y)>1||Math.hypot(player.x-p.x,player.z-p.z)>4)continue;
  const {nx,nz}=liftAxes(e,p),x=p.x-nx*.49,z=p.z-nz*.49,{o,d}=ray,den=d[0]*nx+d[2]*nz;
  if(den>=-.01)continue;
  const t=((x-o[0])*nx+(z-o[2])*nz)/den;
  if(t<0||t>4||hit&&hit.t<t-.05)continue;
  const y=o[1]+d[1]*t-p.y,w=(o[0]+d[0]*t-x)*nz-(o[2]+d[2]*t-z)*nx;
  if(y>=0&&y<=2&&Math.abs(w)<=.49)return liftDoorAction(e,p);
 }
 return false;
}
function liftAxes(e,p){
 const nx=Math.sign(p.x-e.shaft.x),nz=Math.sign(p.z-e.shaft.z);
 return{nx,nz,rx:nz,rz:-nx,yaw:Math.atan2(nx,nz)};
}
function liftNear(){
 if(!playing||curModal||FLY||TP||MG.on||mapDialog.open||LIFT_RIDE)return null;
 for(const e of LIFT_SITES)for(const p of e.stops)if(Math.abs(player.y-p.y)<.6&&Math.hypot(player.x-p.x,player.z-p.z)<1.55)return{e,p};
 return null;
}
function liftPanel(){
 if(LIFT_CABIN){liftExit();return true}
 const n=liftNear();return n?liftDoorAction(n.e,n.p):false;
}
function liftStanding(p){return solidAt(Math.floor(p.x),p.y-1,Math.floor(p.z))&&!collides(p.x,p.y,p.z)}
function liftStart(e,from,to){
 if(!liftStanding(from)||!liftStanding(to)){toast('The elevator landing is blocked.');return}
 const boarded=LIFT_CABIN?.p===from;LIFT_CABIN=null;
 input.keys.clear();input.jx=input.jy=0;input.jump=false;aim=null;
 LIFT_RIDE={e,from,to,t:boarded?.38:0,duration:clamp(Math.abs(to.y-from.y)/7,.7,3.6),yaw:player.yaw};
 player.x=boarded?e.shaft.x:from.x;player.y=from.y;player.z=boarded?e.shaft.z:from.z;player.stepOff=0;player.vx=player.vy=player.vz=0;
 $('app').classList.add('lifting');
}
function liftFinish(){LIFT_RIDE=null;$('app').classList.remove('lifting')}
function liftStep(dt){
 const r=LIFT_RIDE,{from,to,e,duration}=r;
 const t=r.t+=dt,door=.38;
 if(t<door){const k=sstep(0,door,t);player.x=lerp(from.x,e.shaft.x,k);player.z=lerp(from.z,e.shaft.z,k);return}
 if(t<duration+door){player.x=e.shaft.x;player.z=e.shaft.z;player.y=lerp(from.y,to.y,sstep(door,duration+door,t));return}
 const k=sstep(duration+door,duration+door*2,t);
 player.x=lerp(e.shaft.x,to.x,k);player.z=lerp(e.shaft.z,to.z,k);player.y=to.y;
 const turn=Math.atan2(Math.sin(to.yaw-r.yaw),Math.cos(to.yaw-r.yaw));player.yaw=r.yaw+turn*k;player.pitch*=1-Math.min(1,dt*8);
 if(k===1){to.openAt=liftClock();Object.assign(player,{ground:true,water:false,hold:false,stepOff:0,pitch:0});input.keys.clear();input.jx=input.jy=0;input.jump=false;liftFinish();queueSave();toast(to.name)}
}
function liftSavePos(){
 let p=LIFT_RIDE?.from||LIFT_CABIN?.p;
 if(!p&&player.y>=H)for(const e of LIFT_SITES){
  const top=e.stops[e.stops.length-1];
  if(top.y>=H&&Math.abs(player.y-top.y)<4&&Math.abs(player.x-e.shaft.x)<3.5&&Math.abs(player.z-e.shaft.z)<3.5){p=top;break}
 }
 return p?[p.x,p.y,p.z,p.yaw,0]:null;
}
function liftRestorePos(pos){
 LIFT_CABIN=null;if(LIFT_RIDE)liftFinish();
 for(const e of LIFT_SITES)for(const p of e.stops){
  if(Math.abs(p.y-pos[1])>.65||Math.hypot(p.x-pos[0],p.z-pos[2])>.75)continue;
  forceLoad(Math.floor(p.x/16),Math.floor(p.z/16),2);
  if(liftStanding(p)){Object.assign(player,{x:p.x,y:p.y,z:p.z,yaw:pos[3],pitch:clamp(pos[4],-1.45,1.45),vx:0,vy:0,vz:0,ground:true,water:false,hold:false,stepOff:0});qCx=-9999;return true}
 }
 return false;
}
let liftHudCabin=null;
function liftHud(){
 const b=$('liftChip'),n=liftNear(),c=LIFT_CABIN,text=LIFT_RIDE?`Going to ${LIFT_RIDE.to.name}`:c?'Exit elevator':n?(liftOpening(n.p)>.9?'Enter elevator':'Open elevator \u00b7 F'):'';
 b.hidden=!text;b.disabled=!!LIFT_RIDE;
 if(b.textContent!==text)b.textContent=text;
 const panel=$('liftControls');panel.hidden=!c;
 if(c===liftHudCabin)return;
 liftHudCabin=c;panel.replaceChildren();if(!c)return;
 const head=document.createElement('div');head.className='liftHead';head.textContent=c.e.name;panel.appendChild(head);
 c.e.stops.forEach((stop,i)=>{
  const button=document.createElement('button'),here=stop===c.p;
  const floor=stop.name.match(/Levels? ([\d\u2013-]+)/)?.[1]||String(i+1),label=liftStopLabel(stop);
  button.type='button';button.className='liftStop';
  button.innerHTML=`<span class="fl">${floor}</span><span class="lb"><b>${label}</b><i>${here?'You are here':'Go to floor'}</i></span>`;
  button.setAttribute('aria-label',stop.name);button.setAttribute('aria-current',here?'true':'false');
  button.disabled=here;button.onclick=()=>liftStart(c.e,c.p,stop);panel.appendChild(button);
 });
}
/* "At the Top \u00b7 Level 148" reads "At the Top" on the button; the floor number sits in the badge. */
function liftStopLabel(stop){const i=stop.name.indexOf(' \u00b7 ');return i<0?stop.name:stop.name.slice(0,i)}
function liftDraw(){
 const metal=[.55,.60,.62],trim=[.27,.31,.33],dark=[.12,.15,.17];
 for(const e of LIFT_SITES)for(const p of e.stops){
  if(Math.abs(player.y-p.y)>15||Math.hypot(player.x-p.x,player.z-p.z)>30||botN+300>botGeo.length/7)continue;
  const {nx,nz,yaw}=liftAxes(e,p),door={x:p.x-nx*.49,z:p.z-nz*.49,y:p.y,yaw};
  if(liftOpening(p)<.01)part(door,0,1.03,-.08,.49,1.03,.035,dark);
  part(door,0,2.025,0,.51,.025,.045,trim);
  const gap=liftOpening(p);
  for(const side of [-1,1]){
   part(door,side*.50,1,0,.027,1,.05,trim);
   const width=.485*(1-gap);
   if(width>.005)part(door,side*(.49-width/2),1,.005,width/2,1,.04,metal);
  }
 }
 const cabin=LIFT_RIDE||LIFT_CABIN;
 if(!cabin||botN+360>botGeo.length/7)return;
 const e=cabin.e,stop=cabin.p||cabin.from,{yaw}=liftAxes(e,stop),p={...e.shaft,y:player.y,yaw};
 part(p,0,-.045,0,.47,.04,.47,metal);part(p,0,2.025,0,.47,.025,.47,metal);
 part(p,0,1,-.45,.47,1,.03,trim);
 part(p,-.45,1,0,.03,1,.47,metal);part(p,.45,1,0,.03,1,.47,metal);
 for(let i=0;i<e.stops.length;i++)part(p,.415,.72+i*.29,0,.015,.078,.10,[.89,.66,.27]);
}
/* The helicopter starts on the Burj Al Arab helipad. */
const HELI=(()=>{
 const l=lmOf('sail'),at=[];lm2w(l,0,-12,at);
 return{x:at[0]+.5,y:l.y0+ARAB_PAD+1,z:at[1]+.5,yaw:Math.PI-l.o*Math.PI/2,on:false,landed:false,descend:false,up:false,vx:0,vy:0,vz:0,tilt:0,agl:0,hdg:0,spd:0};
})();
const HELI_HOME=[HELI.x,HELI.y,HELI.z];
function heliNear(){
 return playing&&!curModal&&!mapDialog.open&&!FLY&&!TP&&!MG.on&&!LIFT_RIDE&&!LIFT_CABIN
  &&Math.abs(player.y-HELI.y)<1.5&&Math.hypot(player.x-HELI.x,player.z-HELI.z)<4;
}
/* solid ground under the skids: the machine is resting */
function heliGrounded(){return !!solidAt(Math.floor(HELI.x),Math.floor(HELI.y-.04),Math.floor(HELI.z))}
function heliAction(){
 if(!HELI.on&&!heliNear())return false;
 if(HELI.on){
  if(!HELI.landed){toast(touchMode?'Hold Descend to touch down.':'Hold Shift or ↓ to touch down.');return true}
  const exit=heliExitSpot();if(!exit){toast('Land near clear ground to exit.');return true}
  HELI.on=HELI.landed=HELI.descend=HELI.up=false;HELI.vx=HELI.vy=HELI.vz=HELI.tilt=0;
  Object.assign(player,{x:exit[0],y:exit[1],z:exit[2],ground:true,hold:false});queueSave();
 }else{
  HELI.on=true;HELI.descend=HELI.up=false;HELI.landed=heliGrounded();HELI.vx=HELI.vy=HELI.vz=HELI.tilt=0;player.yaw=HELI.yaw;player.pitch=0;heliSeat();
  toast(touchMode?'Joystick to fly, Ascend and Descend to change height.':'WASD to fly, ↑ to climb, ↓ to descend, F to get out.');
 }
 input.keys.clear();input.jx=input.jy=0;input.jump=false;
 return true;
}
function heliSeat(){
 Object.assign(player,{x:HELI.x,y:HELI.y+.18,z:HELI.z,stepOff:0,vx:0,vy:0,vz:0,water:false,ground:false});
}
function heliExitSpot(){
 for(const [dx,dz] of [[0,2],[2,0],[0,-2],[-2,0],[0,1],[1,0],[0,-1],[-1,0]]){
  const x=HELI.x+dx,z=HELI.z+dz,y=HELI.y;
  if(solidAt(Math.floor(x),Math.floor(y-.04),Math.floor(z))&&!collides(x,y,z))return[x,y,z];
 }
 return null;
}
function heliStep(dt){
 const keys=input.keys,up=keys.has(' ')||keys.has('pageup')||keys.has('arrowup')||HELI.up;
 const down=keys.has('shift')||keys.has('pagedown')||keys.has('arrowdown')||HELI.descend;
 const forward=clamp(input.jy+Number(keys.has('w'))-Number(keys.has('s')),-1,1);
 const side=clamp(input.jx+Number(keys.has('d'))-Number(keys.has('a')),-1,1);
 const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw),k=Math.min(1,dt*3.2);
 const move=(x,y,z)=>{
  if(y<WL+1||y>680||collides(x,y,z))return false;
  Object.assign(HELI,{x,y,z});return true;
 };
 /* thrust builds speed instead of snapping to it, and the machine keeps some way on while the stick centres */
 HELI.vx+=((-sy*forward+cy*side)*15-HELI.vx)*k;
 HELI.vz+=((-cy*forward-sy*side)*15-HELI.vz)*k;
 HELI.vy+=((up?6:down?-6:0)-HELI.vy)*Math.min(1,dt*4.5);
 if(HELI.vy&&!move(HELI.x,HELI.y+HELI.vy*dt,HELI.z)){
  if(HELI.vy<0)move(HELI.x,Math.floor(HELI.y),HELI.z);
  HELI.vy=0;
 }
 if(!move(HELI.x+HELI.vx*dt,HELI.y,HELI.z+HELI.vz*dt))HELI.vx=HELI.vz=0;
 /* the airframe follows the way it is going: nose down under forward thrust, nose up when reversing */
 const lean=clamp((-HELI.vx*sy-HELI.vz*cy)*.017,-.26,.26);
 HELI.tilt+=(lean-HELI.tilt)*Math.min(1,dt*4);
 HELI.yaw=player.yaw;heliSeat();
 /* skids on solid ground land it: no Land press, no landing mode */
 HELI.landed=heliGrounded();
 HELI.agl=heliAgl();HELI.hdg=(((-player.yaw*180/Math.PI)%360)+360)%360;HELI.spd=Math.hypot(HELI.vx,HELI.vz);
}
let heliUi=null;
/* height above the first solid block under the skids, not sea level */
function heliAgl(){
 const x=Math.floor(HELI.x),z=Math.floor(HELI.z),c=chunkAt(x>>4,z>>4);
 if(!c||c.st!==2)return Math.max(0,Math.round(HELI.y));
 for(let y=Math.floor(HELI.y)-1;y>=0;y--)if(solidAt(x,y,z))return Math.max(0,Math.round(HELI.y-(y+1)));
 return Math.max(0,Math.round(HELI.y));
}
function heliHud(){
 const on=HELI.on,b=$('heliChip');
 b.hidden=on?!HELI.landed:!heliNear();
 if(!b.hidden)b.textContent=on?'Exit helicopter · F':'Fly helicopter · F';
 if(heliUi===on)return;
 heliUi=on;$('selName').style.visibility=on?'hidden':'';
 if(on){$('btnMode').className='ascend';$('btnMode').textContent='Ascend';$('btnJump').textContent='Descend'}
 else{updateMode();$('btnJump').textContent='Jump'}
}
function heliDraw(){
 if(Math.hypot(HELI.x-player.x,HELI.z-player.z)>farFog||botN+3400>botGeo.length/7)return;
 const b=HELI,white=[.93,.94,.93],dark=[.13,.17,.20],grey=[.32,.35,.37];
 const cs=Math.cos(b.yaw),sn=Math.sin(b.yaw),TAU=Math.PI*2;
 /* flat geometry in the machine's own frame: local +z is the tail, the nose is -z */
 const tri=(p1,p2,p3,col,sh)=>{
  if((botN+3)*7>botGeo.length)return;
  const am=partAmb||sky.amb,q=[p1[0],p1[1],p1[2],p2[0],p2[1],p2[2],p3[0],p3[1],p3[2]];
  for(let i=0;i<9;i+=3){
   const o=botN*7,X=q[i],Y=q[i+1],Z=q[i+2];
   botGeo[o]=b.x+X*cs+Z*sn;botGeo[o+1]=b.y+Y;botGeo[o+2]=b.z-X*sn+Z*cs;
   botGeo[o+3]=col[0]*sh*am[0];botGeo[o+4]=col[1]*sh*am[1];botGeo[o+5]=col[2]*sh*am[2];botGeo[o+6]=1;botN++;
  }
 };
 const quad=(p1,p2,p3,p4,col,sh)=>{tri(p1,p2,p3,col,sh);tri(p1,p3,p4,col,sh)};
 if(!b.on){
  /* airframe: eight-sided rings down the fuselage lofted into a rounded nose, a glass cockpit band, a cabin window strip and a tail boom that tapers into the fin */
  const ST=[[-1.62,.14,.60,.96],[-1.46,.36,.50,1.14],[-1.20,.56,.42,1.32],[-.80,.68,.38,1.40],[-.20,.72,.36,1.44],[.45,.70,.38,1.46],[.95,.56,.46,1.42],[1.30,.34,.60,1.32],[1.62,.17,.74,1.18],[2.30,.10,.88,1.10],[2.58,.08,.92,1.18]];
  const glass=[.06,.11,.17],hullBlue=[.10,.34,.56],belly=[.10,.12,.15];
  const ring=s=>{const w=s[1],yb=s[2],h=s[3]-yb,k=h*.18;
   return [[-w*.55,yb,s[0]],[-w,yb+k,s[0]],[-w,s[3]-k,s[0]],[-w*.55,s[3],s[0]],[w*.55,s[3],s[0]],[w,s[3]-k,s[0]],[w,yb+k,s[0]],[w*.55,yb,s[0]]]};
  for(let i=0;i<ST.length-1;i++){
   const a=ring(ST[i]),c=ring(ST[i+1]),z0=ST[i][0],z1=ST[i+1][0],w0=ST[i][1],w1=ST[i+1][1];
   const h0=ST[i][3]-ST[i][2],h1=ST[i+1][3]-ST[i+1][2],y0=ST[i][2],y1=ST[i+1][2],t0=ST[i][3],t1=ST[i+1][3];
   const canopy=z0>=-1.50&&z1<=-.76,cabin=z1<=1.32;
   for(let f=0;f<8;f++){
    if(f===1||f===5){
     const x=f===1?-1:1,l0=y0+h0*.18,l1=y1+h1*.18,u0=t0-h0*.18,u1=t1-h1*.18;
     if(cabin){
      const m0=y0+h0*.40,m1=y1+h1*.40,n0=y0+h0*.68,n1=y1+h1*.68;
      quad([x*w0,l0,z0],[x*w0,m0,z0],[x*w1,m1,z1],[x*w1,l1,z1],hullBlue,.7);
      quad([x*w0,m0,z0],[x*w0,n0,z0],[x*w1,n1,z1],[x*w1,m1,z1],glass,1.12);
      quad([x*w0,n0,z0],[x*w0,u0,z0],[x*w1,u1,z1],[x*w1,n1,z1],white,.95);
     }else quad([x*w0,l0,z0],[x*w0,u0,z0],[x*w1,u1,z1],[x*w1,l1,z1],white,.95);
    }else{
     const p=a[f],q=a[(f+1)%8],r=c[(f+1)%8],t=c[f];
     if(f===3||f===2||f===4)quad(p,q,r,t,canopy?glass:white,canopy?1.08:1);
     else if(f===7)quad(p,q,r,t,belly,.55);
     else quad(p,q,r,t,white,.72);
    }
   }
  }
  /* engine deck behind the mast, exhaust, landing light and door handles */
  part(b,0,1.47,.55,.27,.08,.50,grey);part(b,0,1.38,1.12,.10,.10,.16,dark);
  part(b,0,.66,-1.60,.07,.05,.04,[.92,.86,.55]);
  for(const s of [-1,1])part(b,s*.74,.92,-.30,.012,.13,.022,grey);
 }else{
  /* the cabin sits at the edge of the view and the floor centre is a bare glass frame, so the ground stays in sight */
  const trim=[.24,.27,.28],panel=[.09,.11,.12],leather=[.34,.25,.19],brass=[.78,.62,.30],red=[.72,.17,.14],gold=[.62,.50,.26];
  part(b,0,.43,-1.20,.72,.02,.03,dark);part(b,0,.43,1.20,.72,.02,.03,dark);
  part(b,-.72,.43,0,.03,.02,1.20,dark);part(b,.72,.43,0,.03,.02,1.20,dark);
  for(const s of [-1,1]){
   part(b,s*.73,.84,-.10,.03,.05,.95,trim);
   part(b,s*.73,1.26,-.60,.028,.32,.03,trim);
   part(b,s*.735,.95,.30,.018,.018,.34,gold);
   part(b,s*.55,.45,.30,.14,.01,.45,leather);
  }
  part(b,0,1.56,.10,.60,.035,.52,trim);
  for(let i=0;i<4;i++)part(b,-.34+i*.226,1.52,.10,.048,.02,.048,i?gold:red);
  /* center console: the panel leans back at the pilot, so the three gauges face the eye instead of lying flat */
  part(b,0,.60,-.88,.34,.12,.16,panel);
  part(b,0,.705,-.52,.30,.03,.15,panel);
  for(let i=0;i<3;i++)part(b,-.09+i*.09,.718,-.52,.022,.008,.022,[.55,.56,.50]);
  part(b,0,.945,-.93,.55,.018,.15,panel);
  const PY=.775,PZ=-.775,pt=1.02,su=Math.sin(pt),cu=Math.cos(pt);
  /* a point on the panel: x across, u up the face, w out of it towards the pilot */
  const pp=(x,u,w)=>[x,PY+u*su+w*cu,PZ-u*cu+w*su];
  const W=.50,H=.185,D=.06,edge=[.14,.16,.17];
  quad(pp(-W,H,0),pp(W,H,0),pp(W,-H,0),pp(-W,-H,0),panel,.55);
  quad(pp(-W,H,0),pp(W,H,0),pp(W,H,-D),pp(-W,H,-D),edge,.7);
  quad(pp(-W,-H,0),pp(W,-H,0),pp(W,-H,-D),pp(-W,-H,-D),edge,.5);
  quad(pp(-W,H,0),pp(-W,-H,0),pp(-W,-H,-D),pp(-W,H,-D),edge,.55);
  quad(pp(W,H,0),pp(W,-H,0),pp(W,-H,-D),pp(W,H,-D),edge,.55);
  /* one dial: brass bezel, black face, twelve ticks, a needle and a hub */
  const dial=(gx,ang,needle,ring)=>{
   const R=.118,face=[.05,.06,.07],pt2=(a,r,w)=>pp(gx+Math.cos(a)*r,Math.sin(a)*r,w),c0=pp(gx,0,.006),c1=pp(gx,0,.016);
   for(let i=0;i<20;i++){
    const a0=i/20*TAU,a1=(i+1)/20*TAU;
    tri(c0,pt2(a0,R,.006),pt2(a1,R,.006),ring,.9);
    tri(c1,pt2(a0,R*.8,.016),pt2(a1,R*.8,.016),face,1.25);
   }
   for(let i=0;i<12;i++){
    const a=i/12*TAU,ca=Math.cos(a),sa=Math.sin(a),hw=i%3?.011:.018,r0=R*(i%3?.56:.5),r1=R*(i%3?.72:.8);
    quad(pp(gx+ca*r0+sa*hw,sa*r0-ca*hw,.02),pp(gx+ca*r0-sa*hw,sa*r0+ca*hw,.02),
         pp(gx+ca*r1-sa*hw,sa*r1+ca*hw,.02),pp(gx+ca*r1+sa*hw,sa*r1-ca*hw,.02),[.93,.95,.9],1.1);
   }
   const dx=Math.sin(ang),du=Math.cos(ang);
   quad(pp(gx-du*.022,dx*.022,.026),pp(gx+dx*R*.72-du*.007,du*R*.72+dx*.007,.026),
        pp(gx+dx*R*.72+du*.007,du*R*.72-dx*.007,.026),pp(gx+du*.022,-dx*.022,.026),needle,1.3);
   const hub=pp(gx,0,.03);
   for(let i=0;i<8;i++)tri(hub,pt2(i/8*TAU,R*.22,.03),pt2((i+1)/8*TAU,R*.22,.03),brass,1.15);
  };
  dial(-.30,-2.36+clamp(HELI.spd/15,0,1)*4.72,[.96,.97,.94],brass);
  dial(0,-2.36+(HELI.agl%50)/50*4.72,red,[.72,.55,.26]);
  dial(.30,HELI.hdg*Math.PI/180,[.95,.94,.9],[.66,.50,.24]);
  /* stencilled THR / ALT / DIR above the dials: each letter is a few thick bars on a 3x5 grid */
  const GL={T:[[0,4,2,4],[1,0,1,4]],H:[[0,0,0,4],[2,0,2,4],[0,2,2,2]],R:[[0,0,0,4],[0,4,1.7,4],[2,3.6,2,2.6],[0,2.3,1.6,2.3],[1.4,2.3,2,0]],
   A:[[0,0,0,3.4],[2,0,2,3.4],[0,4,2,4],[0,2,2,2]],L:[[0,0,0,4],[0,0,2,0]],D:[[0,0,0,4],[0,4,1.4,4],[2,3.4,2,.6],[0,0,1.4,0]],I:[[1,0,1,4],[0,4,2,4],[0,0,2,0]]};
  const label=(gx,txt)=>{
   const U=.011,V=.0086,th=.0072,lt=[.87,.83,.70],n=txt.length;
   for(let k=0;k<n;k++){
    const o=gx-n*3*U/2+k*3*U;
    for(const s of GL[txt[k]]){
     const x0=o+s[0]*U,y0=.124+s[1]*V,x1=o+s[2]*U,y1=.124+s[3]*V;
     const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,nx=-dy/len*th/2,ny=dx/len*th/2;
     quad(pp(x0+nx,y0+ny,.022),pp(x1+nx,y1+ny,.022),pp(x1-nx,y1-ny,.022),pp(x0-nx,y0-ny,.022),lt,1.15);
    }
   }
  };
  label(-.30,'THR');label(0,'ALT');label(.30,'DIR');
 }
 /* the boom is part of the lofted airframe outside; from the seat a simple tail cone keeps the machine whole */
 if(b.on)part(b,0,.83,1.53,.16,.16,1.17,white);
 /* swept fin and stabiliser */
 const FN=[[1.00,2.20],[1.62,2.42],[1.62,2.60],[1.02,2.62]];
 for(const x of [-.035,.035])quad([x,FN[0][0],FN[0][1]],[x,FN[1][0],FN[1][1]],[x,FN[2][0],FN[2][1]],[x,FN[3][0],FN[3][1]],white,.95);
 quad([-.035,FN[0][0],FN[0][1]],[.035,FN[0][0],FN[0][1]],[.035,FN[1][0],FN[1][1]],[-.035,FN[1][0],FN[1][1]],white,1);
 quad([-.035,FN[2][0],FN[2][1]],[.035,FN[2][0],FN[2][1]],[.035,FN[3][0],FN[3][1]],[-.035,FN[3][0],FN[3][1]],white,.8);
 part(b,0,1.03,2.26,.34,.025,.13,white);
 /* the tail rotor reads as a disc in a dark blur beside the fin */
 const trx=-.10,try_=1.30,trz=2.38;
 for(let i=0;i<14;i++){
  const a0=i/14*TAU,a1=(i+1)/14*TAU;
  tri([trx,try_,trz],[trx,try_+Math.cos(a0)*.26,trz+Math.sin(a0)*.26],[trx,try_+Math.cos(a1)*.26,trz+Math.sin(a1)*.26],[.09,.11,.13],.6);
 }
 part(b,trx,try_,trz,.035,.05,.05,grey);
 /* skids: rails that curve up at both ends, on two struts each */
 const rail=s=>{
  const P=[[-1.42,.30],[-1.26,.13],[-1.04,.08],[1.00,.08],[1.18,.13],[1.34,.28]],x=s*.66,hx=.055,hy=.05;
  for(let i=0;i<P.length-1;i++){
   const z0=P[i][0],y0=P[i][1],z1=P[i+1][0],y1=P[i+1][1];
   quad([x-hx,y0+hy,z0],[x+hx,y0+hy,z0],[x+hx,y1+hy,z1],[x-hx,y1+hy,z1],grey,1.05);
   quad([x-hx,y0-hy,z0],[x+hx,y0-hy,z0],[x+hx,y1-hy,z1],[x-hx,y1-hy,z1],grey,.55);
   quad([x-hx,y0-hy,z0],[x-hx,y0+hy,z0],[x-hx,y1+hy,z1],[x-hx,y1-hy,z1],grey,.8);
  }
  for(const zc of [-.55,.55])quad([s*.46,.42,zc-.05],[s*.68,.13,zc-.05],[s*.68,.13,zc+.05],[s*.46,.42,zc+.05],grey,.85);
 };
 rail(-1);rail(1);
 /* main rotor: mast, hub and four tapered blades */
 part(b,0,1.58,0,.055,.10,.055,grey);part(b,0,1.72,0,.10,.045,.10,grey);
 const spin=b.on?performance.now()*.016:0;
 for(let k=0;k<4;k++){
  const a=spin+k*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),px=-sa,pz=ca;
  const B=(r,w,y)=>[ca*r+px*w,y,sa*r+pz*w];
  quad(B(.18,.10,1.73),B(2.05,.05,1.70),B(2.05,-.05,1.70),B(.18,-.10,1.73),dark,.95);
 }
}
