'use strict';
/* ===== 1. Constants and helpers ===== */
const GAME='musliMineCraft', SAVE_KEY='musliMineCraft_save_v1', OLD_KEY='islaminecraft_save_v1';
const WX=2048, WZ=2048, H=80, CS=16, NC=128, CV=CS*CS*H, WL=12;
const OX=971, OZ=973, SPAWN={x:1024,z:1024}, LAKE={x:1011,z:1021};
const SPAWN_YAW=1.3, SPAWN_PITCH=.1;
const START={x:1025,z:1024},PLOT_X=1042.5,PLOT_Z=1024.5;
const PLOT={x0:1026,x1:1059,z0:1014,z1:1034}, PLOT_Y=15;
/* the Open Air Prison: a sandy strip east of spawn, walled on its three land sides with one gate (the Rafah
   Crossing, in the south wall) and open sea to the east (see 5d-prison.js); clr = the margin kept clear round it */
const GZ={x:1199,z:1024,hx:10,hz:24,clr:10};
const GZ_SEA={x:1219,z:1036,r:40},GZ_WALL={w:GZ.x-GZ.hx-2,n:GZ.z-GZ.hz-2,s:GZ.z+GZ.hz+1,e:GZ.x+GZ.hx+3,y:WL+8},RAFAH={x:GZ.x-4,z:GZ.z+GZ.hz+1};
/* the Burj Al Arab lagoon: island to isl, open sea to sea, a beach to shore, then the desert again by end */
const LAGOON={x:1214,z:944,isl:15,sea:32,shore:38,end:52};
const DAY_SECONDS=600, BREAK_SECONDS=1200, REACH=6, SEED=20240611;
const $=id=>document.getElementById(id);
const inb=(x,y,z)=>x>=0&&x<WX&&z>=0&&z<WZ&&y>=0&&y<H;
const gkey=(x,y,z)=>(y*WZ+z)*WX+x;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const sstep=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function hash2(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),u=smooth(x-xi),v=smooth(y-yi);
 return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v)}
/* signed distance to the edge of the Open Air Prison (negative inside): straight walled land sides, a ragged sea coast */
const gzCoast=(x,z)=>GZ.x+GZ.hx+1.4*(vnoise(x/7,z/7,71)-.5);
function gzD(x,z){const qx=Math.max(GZ.x-GZ.hx-x,x-gzCoast(x,z)),qz=Math.abs(z-GZ.z)-GZ.hz;
 return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)}
/* signed distance to the open sea east of it (negative in the water): the strip's coast, then a round bay
   (kept clear of the Burj Al Arab's return gate to the north-east) */
const gzSea=(x,z)=>Math.max(gzCoast(x,z)-x,Math.hypot(x-GZ_SEA.x,z-GZ_SEA.z)-GZ_SEA.r);
/* the wall round the land sides, running into the sea at both ends: 0 none, 1 wall, 2 the Rafah Crossing gate */
function gzWall(x,z){const W=GZ_WALL;
 if(z===W.s&&Math.abs(x-RAFAH.x)<=1)return 2;
 return(x===W.w&&z>=W.n&&z<=W.s)||((z===W.n||z===W.s)&&x>=W.w&&x<=W.e)?1:0}
function mulberry(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ===== 2. Blocks and texture atlas ===== */
const B={AIR:0,SAND:1,SANDSTONE:2,STONE:3,DIRT:4,GRASS:5,WOOD:6,LEAVES:7,WATER:8,MUD:9,MARBLE:10,BLUE:11,GREEN:12,STAR:13,GOLD:14,LANTERN:15,GLASS:16,CARPET:17,LATTICE:18,SHELF:19,CHEST:20,
 PATH:21,ARCH:22,TURQ:23,RROCK:24,TRELLIS:25,ORANGE:26,POM:27,OLIVE:28,GRAPE:29,VINE:30,DATES:31,AWR:32,AWB:33,AWG:34,AWY:35,FL0:36,TUFT:42,REED:43,LIME:44,LIMEP:45,SIGN:46,PANEL_X:47,PANEL_Z:48,PANEL_Y:49,GLOW:50,KISWAH:51,KISWAHB:52};
const T={SAND:0,SSIDE:1,STOP:2,STONE:3,DIRT:4,GTOP:5,GSIDE:6,WSIDE:7,WTOP:8,LEAF:9,WATER:10,MUD:11,MARBLE:12,BLUE:13,GREEN:14,STAR:15,GOLD:16,LANT:17,GLASS:18,CARPET:19,LATTICE:20,SHELF:21,PLANK:22,CHEST:23,
 PATH:24,ARCH:25,TURQ:26,RROCK:27,TRELLIS:28,ORANGE:29,POM:30,OLIVE:31,GRAPE:32,VINE:33,DATES:34,AWR:35,AWB:36,AWG:37,AWY:38,FL0:39,TUFT:45,REED:46,LIME:47, LIMEP:48,SIGN:49,PANEL:50,GLOWG:51,KISWAH:52,KISWAHB:53};
const DEFS=[];
const OPQ=new Uint8Array(256);
DEFS[0]={name:'Air',t:[0,0,0],kind:'a',trans:false,emis:false,solid:false,h:16};
function def(id,name,top,bot,side,kind,h){DEFS[id]={name,t:[top,bot,side],kind,trans:kind==='t',emis:kind==='e',solid:id!==B.WATER&&kind!=='x',h:h||16};OPQ[id]=(kind==='o'||kind==='e')?1:0}
def(B.SAND,'Sand',T.SAND,T.SAND,T.SAND,'o');def(B.SANDSTONE,'Sandstone',T.STOP,T.STOP,T.SSIDE,'o');
def(B.STONE,'Stone',T.STONE,T.STONE,T.STONE,'o');def(B.DIRT,'Dirt',T.DIRT,T.DIRT,T.DIRT,'o');
def(B.GRASS,'Grass',T.GTOP,T.DIRT,T.GSIDE,'o');def(B.WOOD,'Palm wood',T.WTOP,T.WTOP,T.WSIDE,'o');
def(B.LEAVES,'Palm leaves',T.LEAF,T.LEAF,T.LEAF,'c');def(B.WATER,'Water',T.WATER,T.WATER,T.WATER,'t');
def(B.MUD,'Mud brick',T.MUD,T.MUD,T.MUD,'o');def(B.MARBLE,'White marble',T.MARBLE,T.MARBLE,T.MARBLE,'o');
def(B.BLUE,'Blue tile',T.BLUE,T.BLUE,T.BLUE,'o');def(B.GREEN,'Green tile',T.GREEN,T.GREEN,T.GREEN,'o');
def(B.GLOW,'Green light',T.GLOWG,T.GLOWG,T.GLOWG,'e');
def(B.STAR,'Star tile',T.STAR,T.STAR,T.STAR,'o');def(B.GOLD,'Gold block',T.GOLD,T.GOLD,T.GOLD,'o');
def(B.LANTERN,'Lantern',T.LANT,T.LANT,T.LANT,'e');def(B.GLASS,'Glass',T.GLASS,T.GLASS,T.GLASS,'t');
def(B.CARPET,'Red carpet',T.CARPET,T.CARPET,T.CARPET,'o');def(B.LATTICE,'Lattice',T.LATTICE,T.LATTICE,T.LATTICE,'c');
def(B.SHELF,'Bookshelf',T.PLANK,T.PLANK,T.SHELF,'o');def(B.CHEST,'Knowledge chest',T.CHEST,T.CHEST,T.CHEST,'o');
def(B.PATH,'Stone path',T.PATH,T.PATH,T.PATH,'o');def(B.ARCH,'Arch stone',T.ARCH,T.ARCH,T.ARCH,'o');
def(B.TURQ,'Turquoise tile',T.TURQ,T.TURQ,T.TURQ,'o');def(B.RROCK,'Red rock',T.RROCK,T.RROCK,T.RROCK,'o');
def(B.TRELLIS,'Trellis wood',T.TRELLIS,T.TRELLIS,T.TRELLIS,'o');
def(B.ORANGE,'Orange tree',T.ORANGE,T.ORANGE,T.ORANGE,'c');def(B.POM,'Pomegranate tree',T.POM,T.POM,T.POM,'c');
def(B.OLIVE,'Olive tree',T.OLIVE,T.OLIVE,T.OLIVE,'c');def(B.GRAPE,'Grapes',T.GRAPE,T.GRAPE,T.GRAPE,'c');
def(B.VINE,'Grapevine',T.VINE,T.VINE,T.VINE,'c');def(B.DATES,'Dates',T.DATES,T.DATES,T.DATES,'c');
['Red awning','Blue awning','Green awning','Yellow awning'].forEach((n,i)=>def(B.AWR+i,n,T.AWR+i,T.AWR+i,T.AWR+i,'o'));
['Red tulip','Yellow flower','Purple flower','White daisy','Pink rose','Blue flower'].forEach((n,i)=>def(B.FL0+i,n,T.FL0+i,T.FL0+i,T.FL0+i,'x',i%2?11:12));
def(B.LIME,'Limestone',T.LIME,T.LIME,T.LIME,'o');def(B.LIMEP,'Carved limestone',T.LIMEP,T.LIMEP,T.LIMEP,'o');
def(B.SIGN,'Signpost',T.PLANK,T.PLANK,T.SIGN,'o');
[B.PANEL_X,B.PANEL_Z,B.PANEL_Y].forEach((id,i)=>{
 def(id,'Glass panel',T.PANEL,T.PANEL,T.PANEL,'t');DEFS[id].panel=i*2;
});
def(B.TUFT,'Grass tuft',T.TUFT,T.TUFT,T.TUFT,'x',9);def(B.REED,'Reeds',T.REED,T.REED,T.REED,'x',16);
def(B.KISWAH,'Kaaba kiswah',T.KISWAH,T.KISWAH,T.KISWAH,'o');
def(B.KISWAHB,'Kaaba base',T.KISWAHB,T.KISWAHB,T.KISWAHB,'o');
const DECOR_IDS=[21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,8];
const HOTBAR_IDS=[1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19].concat(DECOR_IDS,[44,45]);
const STARTER=[1,2,3,4,5,6,7,9].concat(DECOR_IDS);
const GHOST_COL=[];
/* texels per block face; the atlas is 8 x 8 tiles */
const ATS=32;
let atlasCanvas;

function buildAtlas(){
 const W=ATS*8,cv=document.createElement('canvas');cv.width=W;cv.height=W;
 const g=cv.getContext('2d'),img=g.createImageData(W,W),d=img.data;
 const px=(t,x,y,c)=>{const o=(((t>>3)*ATS+y)*W+(t&7)*ATS+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=c[3]===undefined?255:c[3]};
 /* paint: the classic 16-texel designs, each texel doubled; paintHi: full-resolution designs */
 const paint=(t,fn)=>{for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++)px(t,x,y,fn(x>>1,y>>1))};
 const paintHi=(t,fn)=>{for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++)px(t,x,y,fn(x,y))};
 const n=(t,x,y)=>hash2(x,y,t+7);
 const jit=(c,a,t,x,y)=>{const k=(n(t,x,y)-.5)*a;return[c[0]+k,c[1]+k,c[2]+k]};
 const shade=(c,k)=>[c[0]+k,c[1]+k,c[2]+k];
 paint(T.WSIDE,(x,y)=>jit(shade([112,78,46],x%4===0?-20:0),10,T.WSIDE,x,y));
 paint(T.WTOP,(x,y)=>{const r=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return r>6.5?jit([92,64,38],10,T.WTOP,x,y):jit(Math.floor(r)%2?[150,110,70]:[124,88,54],10,T.WTOP,x,y)});
 paint(T.LEAF,(x,y)=>{const c=jit([46,128,62],36,T.LEAF,x,y);c[3]=n(T.LEAF,x+31,y)>.78?0:255;return c});
 const star=(x,y)=>{const dx=x-7.5,dy=y-7.5;return(Math.abs(dx)<=5&&Math.abs(dy)<=5)||(Math.abs(dx+dy)<=7&&Math.abs(dx-dy)<=7)};
 paint(T.STAR,(x,y)=>{if(x===0||y===0||x===15||y===15)return[200,160,60];
  if(Math.abs(x-7.5)<2&&Math.abs(y-7.5)<2)return[226,178,60];return star(x,y)?[20,110,120]:jit([242,232,206],8,T.STAR,x,y)});
 paint(T.GOLD,(x,y)=>{const e=x===0||y===0||x===15||y===15;return jit(e?[178,134,30]:[232,184,48],12,T.GOLD,x,y).map((v,i)=>i<3&&(x+y)%9===0&&!e?v+28:v)});
 paint(T.LANT,(x,y)=>{if(x<2||x>13||y<2||y>13||((x===7||x===8)&&y%5===0))return[86,56,24];
  const k=1-Math.hypot(x-7.5,y-7.5)/10;return[255,150+k*90,60+k*110]});
 paint(T.PANEL,()=>[214,241,250,22]);
 paint(T.GLASS,(x,y)=>x===0||y===0||x===15||y===15?[205,238,248,215]:(x+y===9||x+y===11)&&x>2&&x<8?[255,255,255,150]:[190,225,240,55]);
 paint(T.CARPET,(x,y)=>{const e=Math.min(x,y,15-x,15-y);if(e<=1)return[222,172,52];if(e===2)return[100,16,28];
  return(x+y)%4===0||(x-y+16)%4===0?[196,64,64]:jit([150,28,40],10,T.CARPET,x,y)});
 paint(T.LATTICE,(x,y)=>x%4===0||y%4===0?jit([152,102,58],14,T.LATTICE,x,y):[0,0,0,0]);
 const books=[[170,50,50],[40,110,150],[222,182,60],[60,140,90],[120,70,140]];
 paint(T.SHELF,(x,y)=>{const row=y<8?0:1;const yy=y-row*8;if(yy<1||yy>6||x<1||x>14)return jit([110,76,44],12,T.SHELF,x,y);
  const bk=Math.floor(n(T.SHELF,x>>1,row)*5);return(x&1)?shade(books[bk],-26):books[bk]});
 paint(T.PLANK,(x,y)=>jit(shade([178,134,84],y%4===0?-26:0),12,T.PLANK,x,y));
 paint(T.CHEST,(x,y)=>{if(Math.min(x,y,15-x,15-y)<2)return[226,178,60];
  const dx=x-7.5,dy=y-7.5;return Math.abs(dx)+Math.abs(dy)<4?[250,220,110]:star(x,y)&&Math.abs(dx)+Math.abs(dy)<8?[30,130,140]:[18,92,102]});
 /* landscape tiles */
 paint(T.RROCK,(x,y)=>jit(y%8<3?[160,84,56]:y%8<6?[190,112,70]:[176,98,62],16,T.RROCK,x,y));
 paint(T.TRELLIS,(x,y)=>jit(shade([104,70,42],x%5===0?-18:0),10,T.TRELLIS,x,y));
 const fruit=(t,leaf,col,dens,big)=>paint(t,(x,y)=>{const c=jit(leaf,30,t,x,y);const k=big?(x>>1)*7+(y>>1):x*5+y*3;
  const f=hash2(x>>(big?1:0),y>>(big?1:0),t*3)>dens;
  c[3]=n(t,x+31,y)>.86?0:255;return f?[col[0]+(n(t,x,y)-.5)*20,col[1]+(n(t,x,y)-.5)*16,col[2],255]:c});
 fruit(T.ORANGE,[40,120,58],[246,140,28],.74,1);fruit(T.POM,[52,128,60],[200,30,44],.78,1);
 fruit(T.OLIVE,[104,132,84],[58,48,72],.84,0);fruit(T.GRAPE,[58,128,52],[104,44,138],.68,1);
 paint(T.VINE,(x,y)=>{const c=jit([72,142,56],34,T.VINE,x,y);c[3]=n(T.VINE,x+31,y)>.8?0:255;return(x+y)%7===0?[44,100,40]:c});
 paint(T.DATES,(x,y)=>{const dx=x-7.5,dy=y-7;if(Math.abs(dx)<4+(y>8?0:0)&&y>3&&y<14&&Math.hypot(dx*1.2,y-9)<5.2)return jit(y%3?[168,84,24]:[132,60,20],18,T.DATES,x,y);
  if(x===7||x===8)return y<4?[90,60,30]:[0,0,0,0];const c=jit([46,128,62],30,T.DATES,x,y);c[3]=y<4&&n(T.DATES,x,y)>.3?255:0;return c});
 const awn=(t,c)=>paint(t,(x,y)=>(x>>2)%2?jit([238,230,208],10,t,x,y):jit(c,12,t,x,y));
 awn(T.AWR,[196,52,48]);awn(T.AWB,[40,92,170]);awn(T.AWG,[34,134,84]);awn(T.AWY,[232,180,40]);
 const fcol=[[214,46,52],[244,204,40],[146,74,178],[246,246,240],[240,122,166],[70,112,206]];
 for(let i=0;i<6;i++)paint(T.FL0+i,(x,y)=>{const c=fcol[i],dx=x-7.5;
  if(i%2===0?(y>=2&&y<=6&&Math.abs(dx)<=2.3-(y===2?1:0)):Math.hypot(dx,y-4.5)<3.2){return i===3&&Math.hypot(dx,y-4.5)<1.2?[240,200,40]:c}
  if(y>6&&(x===7||x===8))return[52,120,48];if(y>9&&Math.abs(dx+(y>11?2:-2))<1.2&&y<13)return[60,140,56];return[0,0,0,0]});
 paint(T.TUFT,(x,y)=>{const hh=4+Math.floor(n(T.TUFT,x,3)*10);return y>=16-hh&&n(T.TUFT,x,9)>.25?jit([84,152,60],34,T.TUFT,x,y):[0,0,0,0]});
 paint(T.REED,(x,y)=>{const s=x===3||x===7||x===11||x===13;if(!s)return[0,0,0,0];const top=x===7?0:x===3?3:x===11?5:7;
  if(y<top)return[0,0,0,0];return y<top+4&&x!==13?[112,70,40]:jit([126,160,76],18,T.REED,x,y)});
 /* signpost board: a framed plank with an arrow and lines of writing */
 paint(T.SIGN,(x,y)=>{if(x===0||y===0||x===15||y===15)return[92,60,32];if(x===1||y===1||x===14||y===14)return[132,92,52];
  const ar=y>=3&&y<=6&&(x>=3&&x<=9&&(y===4||y===5)||x>=10&&x<=12&&Math.abs(y-4.5)<=12.5-x);if(ar)return[44,30,18];
  if((y===9||y===12)&&x>=3&&x<=12-(y===12?3:0))return[70,48,28];return jit(shade([196,152,96],x%5===0?-14:0),12,T.SIGN,x,y)});
 /* realistic ground, water, brick and masjid stone; every pattern wraps at ATS (the designs assume 32) so blocks tile seamlessly */
 const pn=(x,y,f,s)=>{const X=x*f/ATS,Y=y*f/ATS,xi=Math.floor(X),yi=Math.floor(Y),u=smooth(X-xi),v=smooth(Y-yi),w=i=>(i%f+f)%f;
  return lerp(lerp(hash2(w(xi),w(yi),s),hash2(w(xi+1),w(yi),s),u),lerp(hash2(w(xi),w(yi+1),s),hash2(w(xi+1),w(yi+1),s),u),v)};
 const fbm=(x,y,s)=>.5*pn(x,y,4,s)+.3*pn(x,y,8,s+1)+.2*pn(x,y,16,s+2);
 const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const add=(c,k)=>[c[0]+k,c[1]+k,c[2]+k];
 const gr=(c,x,y,s,a)=>add(c,(hash2(x,y,s)-.5)*a);
 const P2=Math.PI*2/ATS;
 /* grass: clumps of several greens, short blades, a few dry tips */
 const grass=(x,y)=>{const f=fbm(x,y,101),b=hash2(x,(y+(hash2(x,0,104)*4|0))>>2,105);
  let c=mix([58,112,38],[108,164,60],f);
  if(b>.82)c=add(c,20);else if(b<.14)c=add(c,-18);
  if(hash2(x,y,103)>.985)c=[168,176,84];
  return gr(c,x,y,106,14)};
 paintHi(T.GTOP,grass);
 /* dirt: soil with darker clumps, pebbles and a few roots */
 const dirt=(x,y)=>{const f=fbm(x,y,111);
  let c=mix([86,58,38],[138,98,64],f);
  if(pn(x,y,8,117)<.18)c=add(c,-20);
  const cx=x>>2,cy=y>>2,h=hash2(cx,cy,115);
  if(h>.72){const px=cx*4+2+(hash2(cx,cy,116)>.5),py=cy*4+2+(hash2(cx,cy,118)>.5),r=Math.hypot(x+.5-px,y+.5-py);
   if(r<(h>.9?1.6:1))c=add(mix([150,138,122],[186,176,160],hash2(cx,cy,114)),(py-y-.5)*12)}
  return gr(c,x,y,113,18)};
 paintHi(T.DIRT,dirt);
 /* grass side: a ragged turf edge hanging over the soil */
 paintHi(T.GSIDE,(x,y)=>{const d=5+pn(x,0,8,141)*4+(hash2(x,0,143)>.7?3:0);
  if(y<d){const c=grass(x,y+40);return y>d-2?add(c,-24):c}
  return y<d+2?add(dirt(x,y),-14):dirt(x,y)});
 /* water: two rolling swells with bright crests */
 paintHi(T.WATER,(x,y)=>{const a=x*P2,b=y*P2,w=Math.sin(a+2*b+1.2*Math.sin(2*a-b))+.6*Math.sin(3*a-b+1.3*Math.sin(b+a));
  const k=(w+1.6)/3.2;let c=mix([22,82,130],[66,146,188],k);
  const cr=Math.abs(Math.sin(2*a+3*b+2*Math.sin(a-b)+1.5*w));if(cr<.12)c=mix(c,[200,228,240],(1-cr/.12)*.55);
  c=add(c,(pn(x,y,8,151)-.5)*14);return[c[0],c[1],c[2],170]});
 /* fired mud bricks in running bond: each brick its own tint, bevelled, set in pale mortar */
 paintHi(T.MUD,(x,y)=>{const row=y>>3,yy=y&7,off=row&1?8:0,xx=(x+off)&15,bi=((x+off)>>4)&1,id=hash2(bi,row,121);
  if(yy===7||xx===15)return gr(mix([168,152,128],[140,124,102],pn(x,y,8,122)),x,y,123,16);
  let c=mix([150,86,56],[190,122,78],id);c=mix(c,[112,62,42],pn(x,y,8,125)*.4);
  if(yy===0||xx===0)c=add(c,16);else if(yy===6||xx===14)c=add(c,-18);
  if(hash2(x,y,128)>.97)c=add(c,-30);
  return gr(c,x,y,127,20)});
 /* stone: grey rock with cracks and a little lichen */
 paintHi(T.STONE,(x,y)=>{const f=fbm(x,y,131),cr=Math.abs(pn(x,y,4,133)-.5)+.5*Math.abs(pn(x,y,8,134)-.5);
  let c=mix([100,102,106],[152,154,158],f);
  if(cr<.045)c=add(c,-38);else if(cr<.07)c=add(c,-12);
  if(pn(x,y,16,135)>.84)c=mix(c,[122,132,92],.4);
  return gr(c,x,y,137,18)});
 /* sand and sandstone */
 paintHi(T.SAND,(x,y)=>{const r=Math.sin((y+2.5*Math.sin(x*P2*2))*P2*3);return gr(add(mix([210,182,128],[232,208,154],fbm(x,y,161)),r*6),x,y,163,20)});
 paintHi(T.STOP,(x,y)=>gr(mix([200,160,104],[226,190,130],fbm(x,y,165)),x,y,166,16));
 paintHi(T.SSIDE,(x,y)=>{const s=Math.floor((y+3*pn(x,y,4,167))/6),b=hash2(s,0,168);
  let c=mix([188,146,92],[222,182,120],b);if(((y+3*pn(x,y,4,167))%6)<1)c=add(c,-20);return gr(c,x,y,169,14)});
 /* white marble slab with grey veins */
 paintHi(T.MARBLE,(x,y)=>{const f=fbm(x,y,171),v=Math.abs(Math.sin((x+y)*P2+6*f)),v2=Math.abs(Math.sin((2*x-y)*P2+5*fbm(x,y,173)));
  let c=mix([226,224,218],[248,247,242],pn(x,y,4,175));
  c=mix(c,[150,156,166],Math.min(.6,Math.max(0,1-v/.2)*.6+Math.max(0,1-v2/.12)*.3));
  if(x===0||y===0)c=add(c,-16);
  return gr(c,x,y,177,6)});
 /* cut stone: ashlar blocks, each a little different, chiselled, with recessed joints */
 const ashlar=(t,lo,hi,joint,bw,bh,s)=>paintHi(t,(x,y)=>{const row=Math.floor(y/bh),yy=y%bh,off=row&1?bw>>1:0,xx=(x+off)%bw,bi=Math.floor(((x+off)%ATS)/bw),id=hash2(bi,row,s);
  if(yy===bh-1||xx===bw-1)return gr(joint,x,y,s+1,10);
  let c=mix(lo,hi,.35+.4*id+.25*pn(x,y,8,s+2));
  if(yy===0||xx===0)c=add(c,12);else if(yy===bh-2||xx===bw-2)c=add(c,-12);
  if(pn(x,y,16,s+3)>.86)c=add(c,-14);
  return gr(c,x,y,s+4,12)});
 ashlar(T.ARCH,[214,202,172],[246,238,216],[178,166,138],32,16,181);
 ashlar(T.LIME,[218,204,170],[244,234,208],[190,176,142],16,8,191);
 /* paving: square setts with worn edges */
 paintHi(T.PATH,(x,y)=>{const row=y>>3,off=row&1?4:0,xx=(x+off)&7,yy=y&7,id=hash2((x+off)>>3&3,row,201);
  if(xx===7||yy===7)return gr([128,116,98],x,y,202,14);
  let c=mix([176,164,140],[216,204,178],.3+.5*id+.2*pn(x,y,8,203));
  if(xx===0||yy===0)c=add(c,10);else if(xx===6||yy===6)c=add(c,-14);
  return gr(c,x,y,204,14)});
 /* carved limestone: a framed star and cross cut into the face, lit from the top left */
 paintHi(T.LIMEP,(x,y)=>{if(x===0||y===0)return[214,200,166];if(x===ATS-1||y===ATS-1)return[188,172,136];
  const cut=(a,b)=>{const dx=a-15.5,dy=b-15.5;return(Math.abs(Math.abs(dx)-Math.abs(dy))<1.6||Math.abs(dx)<1.3||Math.abs(dy)<1.3)&&Math.abs(dx)+Math.abs(dy)<18};
  let c=mix([228,216,186],[244,234,208],fbm(x,y,211));
  if(cut(x,y))c=cut(x-1,y-1)?[194,176,138]:[176,158,120];else if(cut(x-1,y-1))c=add(c,10);
  return gr(c,x,y,212,8)});
 /* glazed tiles: four tiles per block, each with an eight-point star, a glaze sheen and white grout */
 const glaze=(t,bg,star,ring,s)=>paintHi(t,(x,y)=>{const u=x&15,v=y&15;
  if(u===15||v===15)return gr([226,224,214],x,y,s,8);
  const dx=u-7.5,dy=v-7.5,sq=Math.max(Math.abs(dx),Math.abs(dy)),di=(Math.abs(dx)+Math.abs(dy))/1.414,st=Math.min(sq,di),oc=Math.max(sq,di);
  let c=oc<2.3?[236,196,96]:st<4.4?star:st<5.4?ring:mix(bg,add(bg,-30),pn(x,y,8,s+2)*.5);
  const sh=Math.max(0,1-Math.hypot(u-4,v-4)/5);c=add(c,sh*28);
  return gr(c,x,y,s+1,8)});
 glaze(T.BLUE,[30,84,158],[236,242,250],[120,170,222],221);
 glaze(T.GREEN,[20,120,88],[240,232,176],[110,196,150],231);
 /* the light strip: the same green glaze, but it burns full bright so it glows like a lamp */
 glaze(T.GLOWG,[20,120,88],[240,232,176],[110,196,150],231);
 glaze(T.TURQ,[22,146,156],[248,250,240],[130,214,212],241);
 /* the kiswah: near-black cloth with soft vertical folds; the gold band and door are separate blocks */
 paintHi(T.KISWAH,(x,y)=>{const f=.5+.5*Math.sin(x*.52+Math.sin(y*.15+1.1)*1.5);const v=7+f*9;return gr([v,v,v+2],x,y,262,2)});
 /* the Kaaba's base: small gold tiles set in dark mortar, like the shadharwan's embroidered band */
 paintHi(T.KISWAHB,(x,y)=>{
  const u=x&7,v=y&7,id=((x>>3)+(y>>3))&1,e=Math.min(u,v,7-u,7-v);
  if(u===7||v===7)return gr([78,52,14],x,y,270,6);
  let c=id?[236,184,52]:[250,204,74];
  if(e===0)c=[255,226,124];else if(e>=5)c=[190,136,28];
  if(u===3&&v===3)c=[126,84,18];
  return gr(c,x,y,271,6);
 });
 g.putImageData(img,0,0);
 for(let b=1;b<DEFS.length;b++){if(!DEFS[b])continue;const t=DEFS[b].t[2];let r=0,gg=0,bb=0,c=0;
  for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++){const o=(((t>>3)*ATS+y)*W+(t&7)*ATS+x)*4;if(d[o+3]>100){r+=d[o];gg+=d[o+1];bb+=d[o+2];c++}}
  GHOST_COL[b]=c?[r/c/255,gg/c/255,bb/c/255]:[1,1,1]}
 atlasCanvas=cv;
}
