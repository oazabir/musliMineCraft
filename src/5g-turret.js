/* ===== 8f. Fixed, non-lethal machine-gun post ===== */
const MG_POST={x:GZ.x,z:GZ.z};
const MG_RADIUS=2.7;
const MG_RATE=.08,MG={on:false,back:null,fireHeld:false,fireT:0,owner:null};
function machinePostBase(){return Math.round(raw(MG_POST.x,MG_POST.z))}
function machinePostBlock(x,y,z){return y>=machinePostBase()+1&&y<=machinePostBase()+2&&x>=MG_POST.x-1&&x<=MG_POST.x&&z>=MG_POST.z-1&&z<=MG_POST.z}
function genMachinePost(x0,z0){
 const b=machinePostBase();for(let z=MG_POST.z-1;z<=MG_POST.z;z++)for(let x=MG_POST.x-1;x<=MG_POST.x;x++)if(x>=x0&&x<x0+16&&z>=z0&&z<z0+16){put(x,b+1,z,B.STONE,1);put(x,b+2,z,B.STONE,1)}
}
function mgHint(on){$('mgHint').classList.toggle('on',on)}
function mgInUseByOther(){
 if(!NET||!NET.on)return false;
 for(const p of (NET.players?NET.players.values():[]))if(p&&p.mg)return true;
 return false;
}
function mgSelfId(){return (NET&&NET.on)?(NET.me||(NET.role==='host'?'h':'g1')):'local'}
function enterMachinePost(){
 if(MG.on||!playing)return;
 if(mgInUseByOther())return;
 const back={x:player.x,y:player.y,z:player.z,yaw:player.yaw,pitch:player.pitch};
 if(!teleport(MG_POST.x,MG_POST.z+MG_RADIUS,0,-.08))return;
 player.y=machinePostBase()+3;player.hold=false;player.ground=true;player.water=false;player.vx=player.vy=player.vz=0;
 MG.back=back;MG.on=true;MG.owner=mgSelfId();MG.fireHeld=false;mgHint(true);input.jx=input.jy=0;input.jump=false;
}
function leaveMachinePost(){
 if(!MG.on)return;
 const p=MG.back;MG.on=false;MG.owner=null;MG.back=null;MG.fireHeld=false;mgHint(false);
 if(p)Object.assign(player,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,vx:0,vy:0,vz:0,hold:false});qCx=-9999;
}
function machineFire(px,py){
 if(!MG.on)return;
 const r=playerRay(px,py),h=cast(r.o,r.d,96,0,true),d=h?Math.max(1,h.t):64;gzShoot(r.o,r.d,d);
 // Animate from the model's front face to the existing pointer selection.
 const reach=MG_TIP*Math.cos(player.pitch),x=MG_POST.x-reach*Math.sin(player.yaw),
  y=machinePostBase()+3+MG_PIVOT+MG_TIP*Math.sin(player.pitch),z=MG_POST.z-reach*Math.cos(player.yaw);
 const dx=r.o[0]+r.d[0]*d-x,dy=r.o[1]+r.d[1]*d-y,dz=r.o[2]+r.d[2]*d-z;
 const travel=Math.max(.001,Math.hypot(dx,dy,dz)/120);
 for(let i=0;i<3;i++)gzFx.push({k:2,x,y,z,vx:dx/travel,vy:dy/travel,vz:dz/travel,t:-i*.002,life:Math.min(.5,travel),s:.075,fresh:true});
}
window.__machinePost=()=>({on:MG.on,x:MG_POST.x,z:MG_POST.z,owner:MG.owner});
const MG_BLACK=[0,0,0],MG_PIVOT=1.48,MG_FRONT=.72,MG_HALF=.58,MG_TIP=MG_FRONT+MG_HALF;
function machinePostDraw(){
 const base=machinePostBase(),pad={x:MG_POST.x,y:base+2,z:MG_POST.z,yaw:0},b={x:MG_POST.x,y:base+3,z:MG_POST.z,yaw:MG.on?player.yaw:0},p=MG.on?player.pitch:0,v=MG_PIVOT;
 part(pad,0,0,0,1.003,1.003,1.003,MG_BLACK);
 part(b,0,.12,0,.28,.12,.28,MG_BLACK);
 part(b,0,.77,0,.085,.67,.085,MG_BLACK);
 part(b,0,v,-.04,.2,.14,.34,MG_BLACK,p,v);
 part(b,0,v,-MG_FRONT,.075,.075,MG_HALF,MG_BLACK,p,v);
 part(b,0,v,.42,.12,.09,.24,MG_BLACK,p,v);
 part(b,0,1.19,.04,.055,.18,.07,MG_BLACK,p,v);
 part(b,0,1.67,-.1,.045,.05,.07,MG_BLACK,p,v);
}
