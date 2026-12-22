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
 PATH:21,ARCH:22,TURQ:23,RROCK:24,TRELLIS:25,ORANGE:26,POM:27,OLIVE:28,GRAPE:29,VINE:30,DATES:31,AWR:32,AWB:33,AWG:34,AWY:35,FL0:36,TUFT:42,REED:43,LIME:44,LIMEP:45,SIGN:46,PANEL_X:47,PANEL_Z:48,PANEL_Y:49,GLOW:50,KISWAH:51,KISWAHB:52,BASALT:53,QUARTZ:54,TERRACOTTA:55,COPPER:56,PRISMARINE:57,TUFF:58,PACKED_ICE:59,BLACKSTONE_BRICK:60};
const T={SAND:0,SSIDE:1,STOP:2,STONE:3,DIRT:4,GTOP:5,GSIDE:6,WSIDE:7,WTOP:8,LEAF:9,WATER:10,MUD:11,MARBLE:12,BLUE:13,GREEN:14,STAR:15,GOLD:16,LANT:17,GLASS:18,CARPET:19,LATTICE:20,SHELF:21,PLANK:22,CHEST:23,
 PATH:24,ARCH:25,TURQ:26,RROCK:27,TRELLIS:28,ORANGE:29,POM:30,OLIVE:31,GRAPE:32,VINE:33,DATES:34,AWR:35,AWB:36,AWG:37,AWY:38,FL0:39,TUFT:45,REED:46,LIME:47, LIMEP:48,SIGN:49,PANEL:50,GLOWG:51,KISWAH:52,KISWAHB:53,BASALT:54,BASALTTOP:55,QUARTZ:56,TERRACOTTA:57,WATER_FLOW:58,COPPER:59,PRISMARINE:60,TUFF:61,PACKED_ICE:62,BLACKSTONE_BRICK:63};
const DEFS=[];
const OPQ=new Uint8Array(256);
DEFS[0]={name:'Air',t:[0,0,0],kind:'a',trans:false,emis:false,solid:false,h:16};
function def(id,name,top,bot,side,kind,h){DEFS[id]={name,t:[top,bot,side],kind,trans:kind==='t',emis:kind==='e',solid:id!==B.WATER&&kind!=='x',h:h||16};OPQ[id]=(kind==='o'||kind==='e')?1:0}
def(B.SAND,'Sand',T.SAND,T.SAND,T.SAND,'o');def(B.SANDSTONE,'Sandstone',T.STOP,T.STOP,T.SSIDE,'o');
def(B.STONE,'Stone',T.STONE,T.STONE,T.STONE,'o');def(B.DIRT,'Dirt',T.DIRT,T.DIRT,T.DIRT,'o');
def(B.GRASS,'Grass',T.GTOP,T.DIRT,T.GSIDE,'o');def(B.WOOD,'Palm wood',T.WTOP,T.WTOP,T.WSIDE,'o');
def(B.LEAVES,'Palm leaves',T.LEAF,T.LEAF,T.LEAF,'c');def(B.WATER,'Water',T.WATER,T.WATER,T.WATER_FLOW,'t');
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
def(B.BASALT,'Basalt',T.BASALTTOP,T.BASALTTOP,T.BASALT,'o');
def(B.QUARTZ,'Cut quartz',T.QUARTZ,T.QUARTZ,T.QUARTZ,'o');
def(B.TERRACOTTA,'Terracotta',T.TERRACOTTA,T.TERRACOTTA,T.TERRACOTTA,'o');
def(B.COPPER,'Copper block',T.COPPER,T.COPPER,T.COPPER,'o');
def(B.PRISMARINE,'Prismarine',T.PRISMARINE,T.PRISMARINE,T.PRISMARINE,'o');
def(B.TUFF,'Tuff',T.TUFF,T.TUFF,T.TUFF,'o');
def(B.PACKED_ICE,'Packed ice',T.PACKED_ICE,T.PACKED_ICE,T.PACKED_ICE,'o');
def(B.BLACKSTONE_BRICK,'Blackstone bricks',T.BLACKSTONE_BRICK,T.BLACKSTONE_BRICK,T.BLACKSTONE_BRICK,'o');
const DECOR_IDS=[21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,8,B.BASALT,B.QUARTZ,B.TERRACOTTA,B.COPPER,B.PRISMARINE,B.TUFF,B.PACKED_ICE,B.BLACKSTONE_BRICK];
const HOTBAR_IDS=[1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19].concat(DECOR_IDS,[44,45]);
const STARTER=[1,2,3,4,5,6,7,9].concat(DECOR_IDS);
const GHOST_COL=[];
/* texels per block face; the atlas is 8 x 8 tiles */
const BLOCK_PIXELS=16,ATS=BLOCK_PIXELS*2;
let atlasCanvas;
const WATER_ANIM={frames:12,frameMs:150};
const waterFrames=[],flowWaterFrames=[];
function waterPixel(x,y,frame){
 const phase=frame*Math.PI*2/WATER_ANIM.frames;
 const a=x*Math.PI/8,b=y*Math.PI/8;
 const ripples=Math.sin(b*3+Math.sin(a*2+phase)*1.4-phase)
  +.55*Math.sin(a*3+b*2+phase);
 const shade=Math.round(ripples*4)+(hash2(x,y,381)-.5)*6;
 return [32+shade,71+shade*1.5,141+shade*2,170];
}

function flowingWaterPixel(x,y,frame){
 const phase=frame*Math.PI*2/WATER_ANIM.frames;
 const a=x*Math.PI/8,b=y*Math.PI/8;
 const streak=Math.sin(a*3+.62*Math.sin(b*2-phase))+.4*Math.sin(b*3-phase+a);
 const shade=Math.round(streak*7)+(hash2(x,y,382)-.5)*7;
 return [29+shade*.8,67+shade,136+shade*1.6,170];
}
function buildAtlas(){
 const W=ATS*8,cv=document.createElement('canvas');cv.width=W;cv.height=W;
 const g=cv.getContext('2d'),img=g.createImageData(W,W),d=img.data;
 const px=(t,x,y,c)=>{const o=(((t>>3)*ATS+y)*W+(t&7)*ATS+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=c[3]===undefined?255:c[3]};
 /* paint: the classic 16-texel designs, each texel doubled; art: the same from a string map */
 const paint=(t,fn)=>{for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++)px(t,x,y,fn(x>>1,y>>1))};
 const n=(t,x,y)=>hash2(x,y,t+7);
 const jit=(c,a,t,x,y)=>{const k=(n(t,x,y)-.5)*a;return[c[0]+k,c[1]+k,c[2]+k]};
 const shade=(c,k)=>[c[0]+k,c[1]+k,c[2]+k];
 /* Minecraft-style standard blocks: original sixteen-pixel art (each texel doubled by paint) in the classic block palette */
 const art=(t,s,pal,j)=>paint(t,(x,y)=>{const c=pal[s[y*17+x]];if(!c)return[0,0,0,0];if(!j||c[3]===0)return c;const k=(n(t,x,y)-.5)*j;return[c[0]+k,c[1]+k,c[2]+k,c[3]]});
 const gtone=r=>r<.2?[74,128,44]:r<.38?[88,144,52]:r<.56?[102,160,60]:r<.74?[114,172,68]:r<.88?[128,186,78]:r<.96?[142,198,88]:[158,210,98];
 const brone=r=>r<.2?[86,58,38]:r<.36?[106,74,50]:r<.5?[121,85,58]:r<.66?[134,96,67]:r<.82?[150,108,74]:r<.94?[164,120,84]:[188,140,98];
 paint(T.SAND,(x,y)=>{const r=n(T.SAND,x,y);return jit(r<.1?[203,184,134]:r<.3?[213,196,150]:r<.6?[219,207,163]:r<.84?[226,215,170]:[233,224,184],9,T.SAND,x,y)});
 paint(T.STOP,(x,y)=>{const r=n(T.STOP,x,y);return jit(r<.06?[207,188,140]:r<.3?[216,202,154]:r<.72?[223,212,167]:r<.94?[230,221,178]:[236,228,190],8,T.STOP,x,y)});
 art(T.SSIDE,'aabbbbbbabbbbbba/bbbbbcbbbbbbbcbb/bbabbbbbabbabbbb/cccccccccccccccc/dddddddddddddddd/dfaddfaddfaddfad/dbbddbbddbbddbbd/dbcddbcddbcddbcd/dbbddbbddbbddbbd/eeeeeeeeeeeeeeee/dddddddddddddddd/bbbbbbbbbbbbbbbb/bbbcbbbbbbabbcbb/babbbbbbcbbbbbba/bbbbbbbbbbbbbbbb/cccccccccccccccc',
  {a:[236,227,188],b:[224,213,168],c:[213,196,150],d:[198,174,113],e:[176,148,92],f:[242,234,198]},7);
 paint(T.STONE,(x,y)=>{const r=.55*n(T.STONE,x,y)+.45*vnoise(x*.62,y*.62,301);
  return jit(r<.3?[102,102,102]:r<.45?[114,114,114]:r<.63?[127,127,127]:r<.8?[139,139,139]:r<.92?[148,148,148]:[158,158,158],8,T.STONE,x,y)});
 paint(T.DIRT,(x,y)=>jit(brone(.6*n(T.DIRT,x,y)+.4*vnoise(x*.7,y*.7,311)),9,T.DIRT,x,y));
 paint(T.GTOP,(x,y)=>jit(gtone(.55*n(T.GTOP,x,y)+.45*vnoise(x*.7,y*.7,321)),9,T.GTOP,x,y));
 paint(T.GSIDE,(x,y)=>{const h=3+Math.floor(hash2(x>>1,0,331)*3);
  if(y<h){const e=y===h-1;return jit(e?[64,114,40]:gtone(.5*n(T.GSIDE,x,y)+.5*vnoise(x*.8,y*.8,322)),e?5:9,T.GSIDE,x,y)}
  return jit(brone(.6*n(T.GSIDE,x,y)+.4*vnoise(x*.7,y*.7,311)),9,T.GSIDE,x,y)});
 paint(T.WSIDE,(x,y)=>{const s=.55*hash2(x>>1,0,401)+.45*hash2(x,0,402),r=n(T.WSIDE,x,y);
  let c=s<.2?[74,58,36]:s<.42?[90,71,44]:s<.66?[105,82,50]:s<.86?[122,95,58]:[144,112,66];
  if(r>.86)c=shade(c,-16);else if(r<.12)c=shade(c,12);
  return jit(c,7,T.WSIDE,x,y)});
 paint(T.WTOP,(x,y)=>{const r=Math.round(Math.max(Math.abs(x-7.5),Math.abs(y-7.5)));
  if(r>=7)return jit(hash2(x>>1,y>>1,411)<.5?[92,72,42]:[112,88,53],8,T.WTOP,x,y);
  let c=[[162,128,74],[178,144,90],[150,116,65],[186,150,94],[152,120,68],[112,86,52]][r-1];
  const q=n(T.WTOP,x,y);if(q<.22)c=shade(c,-14);else if(q>.8)c=shade(c,10);return jit(c,7,T.WTOP,x,y)});
 const leafHole=(x,y,s)=>.7*hash2(x>>1,y>>1,s)+.3*hash2(x>>2,y>>2,s+1);
 const leafStd=[[44,84,34],[56,102,42],[70,120,48],[84,138,56],[100,156,64],[116,174,74]];
 const leafc=(p,r)=>p[r<.25?0:r<.45?1:r<.65?2:r<.82?3:r<.94?4:5];
 paint(T.LEAF,(x,y)=>{if(leafHole(x,y,431)<.36||n(T.LEAF,x+19,y+7)>.93)return[0,0,0,0];
  return jit(leafc(leafStd,.55*n(T.LEAF,x,y)+.45*vnoise(x*.75,y*.75,433)),8,T.LEAF,x,y)});
 for(const [tile,pixel,frames] of [[T.WATER,waterPixel,waterFrames],[T.WATER_FLOW,flowingWaterPixel,flowWaterFrames]]){
  paint(tile,(x,y)=>pixel(x,y,0));
  frames.length=0;
  for(let frame=0;frame<WATER_ANIM.frames;frame++){
   const pixels=new Uint8ClampedArray(ATS*ATS*4);
   for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++)pixels.set(pixel(x>>1,y>>1,frame),(y*ATS+x)*4);
   frames.push(new Uint8Array(pixels.buffer));
  }
 }
 art(T.MUD,'hbbbbbbmhbbbbbbm/bbbbbbbmbbbbbbbm/sbbbbbbmsbbbbbbm/mmmmmmmmmmmmmmmm/bbbmhbbbbbbmhbbb/bbbmbbbbbbbmbbbb/sbbmsbbbbbbmsbbb/mmmmmmmmmmmmmmmm/hbbbbbbmhbbbbbbm/bbbbbbbmbbbbbbbm/sbbbbbbmsbbbbbbm/mmmmmmmmmmmmmmmm/bbbmhbbbbbbmhbbb/bbbmbbbbbbbmbbbb/sbbmsbbbbbbmsbbb/mmmmmmmmmmmmmmmm',
  {h:[174,136,100],b:[152,116,84],s:[134,101,75],m:[88,66,54]},6);
 paint(T.GOLD,(x,y)=>{const e=Math.min(x,y,15-x,15-y);
  if(e===0)return jit(y===0||x===0?[255,242,120]:y===15||x===15?[192,134,28]:[230,176,40],6,T.GOLD,x,y);
  if(e===1)return jit(y<=1||x<=1?[255,232,92]:[220,162,34],6,T.GOLD,x,y);
  const k=x+y;let c=k>21?[232,176,38]:[250,208,48];
  if((k>=4&&k<=5)||(k>=10&&k<=11))c=[255,236,100];else if(k===16||k===17)c=[255,246,154];
  return jit(c,7,T.GOLD,x,y)});
 paint(T.LANT,(x,y)=>{const e=Math.min(x,y,15-x,15-y);
  if(e===0)return jit([46,50,64],6,T.LANT,x,y);
  if(y<3||y>12)return jit(y===2||y===13?[104,112,140]:[62,68,86],8,T.LANT,x,y);
  if(x===1||x===14)return jit([72,78,100],6,T.LANT,x,y);
  const d=Math.hypot(x-7.5,y-7.5)/7.6;
  return jit(d<.2?[255,252,210]:d<.4?[255,232,136]:d<.6?[255,200,90]:d<.8?[248,162,62]:d<.95?[222,124,48]:[170,86,34],8,T.LANT,x,y)});
 const glassMap='abbbbbbbbbbbbbba/b..............c/b....w.........c/b...w..........c/b..w...........c/b.w............c/b..............c/b..............c/b..............c/b..............c/b............w.c/b...........w..c/b..........w...c/b.........w....c/b..............c/bccccccccccccccd';
 art(T.GLASS,glassMap,{a:[228,248,248],b:[192,228,236],c:[150,202,216],d:[112,166,180],w:[255,255,255]});
 const bkc=[[172,52,48],[50,104,160],[220,182,66],[62,138,86],[126,74,146],[52,136,134],[196,110,52],[140,48,70]],bks=[[3,0,4,1,5,2,6,1],[2,5,0,6,3,7,1,4]];
 paint(T.SHELF,(x,y)=>{if(y===1||y===8||y===15)return jit([122,90,54],8,T.SHELF,x,y);
  if(y===0||y===7||y===14)return jit(shade([202,166,108],(hash2(x>>1,y,441)-.5)*16),7,T.SHELF,x,y);
  const sh=y<8?0:1,yy=sh?y-9:y-2,k=x>>1;
  if(yy===0&&hash2(k,sh,443)>.7)return jit([34,24,16],5,T.SHELF,x,y);
  let c=bkc[bks[sh][k]];c=x&1?shade(c,-36):shade(c,12);
  if(yy===0)c=shade(c,14);else if(yy===4)c=shade(c,-18);
  return jit(c,7,T.SHELF,x,y)});
 paint(T.PLANK,(x,y)=>{const row=y>>2,yy=y&3,jx=[3,11,6,14][row];
  if(yy===3||x===jx)return jit([126,96,58],7,T.PLANK,x,y);
  const g=.55*hash2(x>>1,row,421)+.45*n(T.PLANK,x,y);
  let c=g<.18?[202,166,108]:g<.48?[184,148,92]:g<.76?[172,138,86]:[156,122,72];
  if(yy===0)c=shade(c,8);else if(yy===2)c=shade(c,-8);
  return jit(c,7,T.PLANK,x,y)});
 const stem={s:[70,134,48],S:[48,100,36],l:[94,160,62],L:[126,188,82]};
 const fl=(t,s,pal)=>art(t,s,Object.assign({},stem,pal),7);
 fl(T.FL0,'................/................/......rrrr....../.....hrrrrh...../.....rrkkrr...../.....rkkkkr...../......RrrR....../.......sS......./.......sS......./.......sS......./..ll...sS......./.lLLl..sS...ll../..lll..sS..lLLl./.......sS...ll../.......sS......./.......sS.......',{r:[228,46,42],R:[176,28,32],h:[252,120,100],k:[54,26,22]});
 fl(T.FL0+1,'................/................/.....hyyyyh...../....hyyyyyyh..../....yyhhyyyy..../....YyyyyyyY..../.....YyyyyY...../......oYYo....../.......sS......./.......sS......./.......sS...ll../..lll..sS..lLLl./.lLLLl.sS...ll../..lll..sS......./.......sS......./.......sS.......',{y:[250,212,50],Y:[208,158,28],h:[255,246,150],o:[244,184,40]});
 fl(T.FL0+2,'................/......qqpp....../....qqpppppp..../...qppwppwppp.../...pPppppppPp.../....ppPppPpp..../.....ppPPpp...../......pPPp....../.......sS......./.......sS......./..lll..sS......./.lLLLl.sS..ll.../..lll..sS.lLLl../.......sS..ll.../.......sS......./.......sS.......',{p:[166,92,212],P:[122,58,166],q:[208,152,238],w:[234,204,248]});
 fl(T.FL0+3,'................/................/......wwWW....../.....wwwwWW...../....wwyyyyWW..../....wyyyyyyW..../....WyyyyyyW..../.....WWyyWW...../......WWWW....../.......sS......./.......sS......./.......sS...ll../..lll..sS..lLLl./.lLLLl.sS...ll../..lll..sS......./.......sS.......',{w:[246,246,240],W:[198,204,210],y:[248,208,56],Y:[204,156,32]});
 fl(T.FL0+4,'................/................/.....p.pq.p...../.....ppqppp...../....pppqpppp..../....qppqpppP..../....qpppppPP..../.....PpppPP...../......PppP....../.......sS......./..ll...sS......./.lLLl..sS...ll../..lll..sS..lLLl./.......sS...ll../.......sS......./.......sS.......',{p:[246,132,174],P:[204,82,128],q:[254,186,214]});
 fl(T.FL0+5,'................/................/.....c.bb.c...../....ccbbbbcc..../....bcbddbcb..../....cbbddbbc..../.....bbccbb...../......BbbB....../.......sS......./.......sS......./.......sS...ll../..lll..sS..lLLl./.lLLLl.sS...ll../..lll..sS......./.......sS......./.......sS.......',{b:[68,112,224],B:[42,76,168],c:[122,160,244],d:[30,54,128]});
 const tuftH=[0,9,7,11,5,8,0,10,6,12,7,9,5,11,8,0];
 paint(T.TUFT,(x,y)=>{const top=tuftH[x];if(!top||y<top)return[0,0,0,0];
  const k=hash2(x,1,451),c=k<.4?[58,120,44]:k<.75?[76,140,50]:[98,166,62];
  return jit(y===top||y>14?shade(c,y===top?26:-14):c,8,T.TUFT,x,y)});
 art(T.REED,'.bc..bc..bc..bc./.bc..aa..bc..bc./.bc..dd..bc..bc./.bc..bc..bc..aa./.aa..bc..bc..dd./.dd..bc..aa..bc./.bc..bc..dd..bc./.bc..bc..bc..bc./.bc..aa..bc..bc./.bc..dd..bc..aa./.bc..bc..bc..dd./.bc..bc..aa..bc./.aa..bc..dd..bc./.dd..bc..bc..bc./.bc..aa..bc..bc./.bc..dd..bc..bc.',
  {a:[210,236,166],b:[172,216,122],c:[130,168,88],d:[96,132,62]},6);
 /* the game's own blocks: the same sixteen-pixel art style, each keeping its own pattern and colours */
 const lnorm=(lo,hi,k)=>[lo[0]+(hi[0]-lo[0])*k,lo[1]+(hi[1]-lo[1])*k,lo[2]+(hi[2]-lo[2])*k];
 /* white marble slab with grey veins; every wave wraps at 16 texels so floors tile without seams */
 paint(T.MARBLE,(x,y)=>{const A=Math.PI/8,w=.5+.25*Math.sin(A*(x+y)+.6)+.25*Math.sin(A*(x-y)+2.1);let c=lnorm([232,230,224],[250,249,245],w);
  const v1=Math.abs(Math.sin(A*(x+y)+.85*Math.sin(A*y+1.2)+.7*Math.sin(A*x+.4))),v2=Math.abs(Math.sin(A*(x-y)+.7*Math.sin(A*x+2.6)+1.1));
  if(v1<.13||v2<.08)c=[172,178,188];else if(v1<.32||v2<.2)c=lnorm(c,[208,212,220],.75);
  if(n(T.MARBLE,x,y)>.94)c=shade(c,-10);
  return jit(c,5,T.MARBLE,x,y)});
 /* glazed tiles: four tiles per block, each an eight-point star with a gold boss, a sheen and white grout */
 const glaze=(t,bg,star,ring)=>paint(t,(x,y)=>{const u=x&7,v=y&7;
  if(u===7||v===7)return jit([224,222,212],6,t,x,y);
  const dx=u-3.5,dy=v-3.5,sq=Math.max(Math.abs(dx),Math.abs(dy)),di=(Math.abs(dx)+Math.abs(dy))*.7071,st=Math.min(sq,di),oc=Math.max(sq,di);
  let c=oc<.9?[240,198,92]:st<2.2?star:st<3.0?ring:((x>>3)+(y>>3))&1?bg:shade(bg,-14);
  if((u===1||u===2)&&(v===1||v===2)&&!(u===2&&v===2))c=shade(c,26);
  return jit(c,7,t,x,y)});
 glaze(T.BLUE,[34,88,166],[238,243,250],[116,168,226]);
 glaze(T.GREEN,[22,122,90],[242,234,180],[112,196,152]);
 /* the light strip: the same green glaze, but it burns full bright so it glows like a lamp */
 glaze(T.GLOWG,[22,122,90],[242,234,180],[112,196,152]);
 glaze(T.TURQ,[24,146,158],[248,250,240],[128,212,212]);
 /* star tile: a cream tile with a gold border and a teal eight-point star */
 paint(T.STAR,(x,y)=>{if(x===0||y===0||x===15||y===15)return jit([226,178,62],6,T.STAR,x,y);
  const dx=x-7.5,dy=y-7.5,sq=Math.max(Math.abs(dx),Math.abs(dy)),sum=Math.abs(dx)+Math.abs(dy);
  const st=(a,b)=>{const ddx=a-7.5,ddy=b-7.5;return Math.max(Math.abs(ddx),Math.abs(ddy))<=5.5||Math.abs(ddx)+Math.abs(ddy)<=7.6};
  if(!st(x,y))return jit((x+y)%5===0?[230,220,194]:[242,234,210],6,T.STAR,x,y);
  if(sq<.9)return jit([244,200,84],5,T.STAR,x,y);
  if(!st(x-1,y)||!st(x+1,y)||!st(x,y-1)||!st(x,y+1))return jit([16,84,94],5,T.STAR,x,y);
  return jit(sum>=2.6&&sum<=4.2?[58,156,164]:[30,124,134],6,T.STAR,x,y)});
 /* prayer carpet: gold border, dark inner line, red field with a diamond lattice and a gold medallion */
 paint(T.CARPET,(x,y)=>{const e=Math.min(x,y,15-x,15-y);
  if(e===0)return jit(((x===0||x===15)&&(y===0||y===15))?[242,202,96]:[224,176,58],6,T.CARPET,x,y);
  if(e===1)return jit([104,18,30],6,T.CARPET,x,y);
  const md=Math.abs(x-7.5)+Math.abs(y-7.5);
  if(md<2.2)return jit([238,192,78],6,T.CARPET,x,y);
  if(md<3.4)return jit([104,18,30],6,T.CARPET,x,y);
  if(md>5.4&&md<6.6)return jit([228,180,64],7,T.CARPET,x,y);
  if((x+y)%4===0||(x-y+16)%4===0)return jit([198,62,62],7,T.CARPET,x,y);
  return jit([154,28,40],9,T.CARPET,x,y)});
 /* lattice screen: a wooden grid of bars with see-through square holes */
 paint(T.LATTICE,(x,y)=>{const u=x&3,v=y&3;
  if(u!==3&&v!==3)return[0,0,0,0];
  if(u===3&&v===3)return jit(x===3&&y===3?[122,84,48]:[98,66,38],6,T.LATTICE,x,y);
  if(u===3)return jit((y&1)===0?[196,144,88]:[164,114,66],7,T.LATTICE,x,y);
  return jit((x&1)===0?[156,108,62]:[132,90,52],7,T.LATTICE,x,y)});
 /* knowledge chest: a gold frame round a teal box with a gold star */
 paint(T.CHEST,(x,y)=>{const e=Math.min(x,y,15-x,15-y);
  if(e===0)return jit(y===0||x===0?[246,204,92]:[210,160,44],6,T.CHEST,x,y);
  if(e===1)return jit([14,72,82],6,T.CHEST,x,y);
  const dx=x-7.5,dy=y-7.5,sq=Math.max(Math.abs(dx),Math.abs(dy)),sum=Math.abs(dx)+Math.abs(dy);
  if(sum<3.2)return jit([252,224,116],6,T.CHEST,x,y);
  if(sq<=5.5||sum<=8.0)return jit(sum<5.6?[46,148,158]:[28,112,122],7,T.CHEST,x,y);
  return jit([20,96,106],8,T.CHEST,x,y)});
 /* cut stone: ashlar blocks with recessed joints and chiselled faces (arch: big blocks, lime: small blocks) */
 const ashlar=(t,lo,hi,joint,bw,bh)=>paint(t,(x,y)=>{const row=Math.floor(y/bh),yy=y%bh,off=row&1?bw>>1:0,X=(x+off)&15,xx=X%bw,bi=Math.floor(X/bw),id=hash2(bi,row,t+5);
  if(yy===bh-1||xx===bw-1)return jit(joint,7,t,x,y);
  let c=lnorm(lo,hi,.15+.7*id);
  if(yy===0||xx===0)c=shade(c,11);else if(yy===bh-2||xx===bw-2)c=shade(c,-12);
  if(n(t,x,y)>.9)c=shade(c,-12);
  return jit(c,7,t,x,y)});
 ashlar(T.ARCH,[212,198,168],[244,234,212],[176,164,136],8,8);
 ashlar(T.LIME,[222,208,174],[246,236,212],[188,174,140],8,4);
 /* paving: square setts with worn edges */
 paint(T.PATH,(x,y)=>{const row=y>>3,off=row&1?4:0,xx=(x+off)&7,yy=y&7,id=hash2(((x+off)>>3)&3,row,201);
  if(xx===7||yy===7)return jit([124,112,94],9,T.PATH,x,y);
  let c=id<.33?[182,170,146]:id<.66?[198,186,160]:[212,200,174];
  if(xx===0||yy===0)c=shade(c,12);else if(xx===6||yy===6)c=shade(c,-14);
  if(n(T.PATH,x,y)>.9)c=shade(c,-16);
  return jit(c,8,T.PATH,x,y)});
 /* carved limestone: a framed star and cross cut into the face, lit from the top left */
 paint(T.LIMEP,(x,y)=>{if(x===0||y===0)return jit([216,202,168],5,T.LIMEP,x,y);if(x===15||y===15)return jit([190,174,138],5,T.LIMEP,x,y);
  const cut=(a,b)=>{const dx=a-7.5,dy=b-7.5;return(Math.abs(Math.abs(dx)-Math.abs(dy))<1.15||Math.abs(dx)<1.1||Math.abs(dy)<1.1)&&Math.abs(dx)+Math.abs(dy)<8.2};
  if(cut(x,y))return jit(cut(x-1,y-1)?[196,180,144]:[178,160,122],6,T.LIMEP,x,y);
  let c=n(T.LIMEP,x,y)>.8?[238,226,198]:[230,218,188];
  if(cut(x-1,y-1))c=shade(c,9);
  return jit(c,5,T.LIMEP,x,y)});
 /* red rock: desert sandstone bands */
 paint(T.RROCK,(x,y)=>{const r=n(T.RROCK,x,y),c=[[176,96,60],[198,122,78],[160,82,54],[188,108,66],[150,76,50],[192,114,70]][y<3?0:y<5?1:y<8?2:y<10?3:y<13?4:5];
  return jit(r>.92?shade(c,-16):r<.08?shade(c,12):c,8,T.RROCK,x,y)});
 /* trellis wood: vertical slats with dark gaps and a cross rail */
 paint(T.TRELLIS,(x,y)=>{const u=x&3,g=y%8;
  if(u===3)return jit(g===7?[92,62,34]:[68,46,26],6,T.TRELLIS,x,y);
  let c=g===7?[136,96,56]:u===0?[158,114,68]:u===1?[132,94,56]:[114,80,46];
  const r=n(T.TRELLIS,x,y);if(g!==7){if(r>.8)c=shade(c,-10);else if(r<.15)c=shade(c,10)}
  return jit(c,6,T.TRELLIS,x,y)});
 /* trees: oak-style cutout leaves with chunky fruit clusters; vine is leaves only, dates hang in a bunch */
 const leafDark=[[38,78,34],[48,94,40],[60,110,46],[72,126,52],[86,142,58],[102,158,68]];
 const leafOlive=[[58,82,52],[72,98,62],[88,114,72],[104,130,82],[120,146,92],[136,162,104]];
 const leafVine=[[48,102,36],[60,118,44],[74,134,50],[88,150,58],[102,166,66],[118,182,78]];
 const tree=(t,leaf,seed,thr,hi,mid,lo)=>paint(t,(x,y)=>{
  if(hash2(x>>1,y>>1,seed+2)>thr)return jit((x&1)===0&&(y&1)===0?hi:(x&1)===1&&(y&1)===1?lo:mid,7,t,x,y);
  if(leafHole(x,y,seed)<.34||n(t,x+19,y+7)>.93)return[0,0,0,0];
  return jit(leafc(leaf,.55*n(t,x,y)+.45*vnoise(x*.75,y*.75,seed+3)),8,t,x,y)});
 tree(T.ORANGE,leafStd,501,.74,[255,198,98],[246,142,30],[196,98,18]);
 tree(T.POM,leafDark,511,.78,[250,104,94],[206,34,46],[142,18,30]);
 tree(T.OLIVE,leafOlive,521,.84,[112,100,136],[62,52,84],[40,32,54]);
 tree(T.GRAPE,leafStd,531,.70,[168,104,210],[104,44,142],[68,26,98]);
 paint(T.VINE,(x,y)=>{if(leafHole(x,y,541)<.32||n(T.VINE,x+19,y+7)>.93)return[0,0,0,0];
  const c=leafc(leafVine,.55*n(T.VINE,x,y)+.45*vnoise(x*.75,y*.75,543));
  return jit((x+y)%8===0||(x-y+16)%8===0?shade(c,-18):c,8,T.VINE,x,y)});
 paint(T.DATES,(x,y)=>{const dx=x-7.5,dy=y-9.2;
  if(y>=4&&dx*dx/21.2+dy*dy/25<1){const u=x&1,v=y&1;return jit(u===0&&v===0?[232,152,68]:u===1&&v===1?[112,52,16]:((x>>1)+(y>>1))&1?[188,104,34]:[158,78,24],7,T.DATES,x,y)}
  if(leafHole(x,y,551)<.34||n(T.DATES,x+19,y+7)>.93)return[0,0,0,0];
  return jit(leafc(leafDark,.55*n(T.DATES,x,y)+.45*vnoise(x*.75,y*.75,553)),8,T.DATES,x,y)});
 /* awnings: striped cloth, each stripe lit on the left and shaded on the right */
 const awn=(t,c)=>paint(t,(x,y)=>{const k=x&3,s=(x>>2)&1;let v=s?(k===3?[204,194,168]:k===0?[248,240,222]:[236,228,206]):(k===3?shade(c,-28):k===0?shade(c,14):c);
  if(n(t,x,y)>.9)v=shade(v,-12);return jit(v,8,t,x,y)});
 awn(T.AWR,[198,54,50]);awn(T.AWB,[44,94,174]);awn(T.AWG,[36,136,86]);awn(T.AWY,[236,184,44]);
 /* signpost board: a framed oak plank with an arrow and lines of writing */
 paint(T.SIGN,(x,y)=>{if(x===0||y===0||x===15||y===15)return jit([104,72,40],6,T.SIGN,x,y);if(x===1||y===1||x===14||y===14)return jit([150,110,64],6,T.SIGN,x,y);
  const ar=y>=2&&y<=7&&(x>=3&&x<=9&&(y===4||y===5)||x>=10&&x<=12&&Math.abs(y-4.5)<=12.5-x);if(ar)return jit([52,36,20],6,T.SIGN,x,y);
  if((y===9||y===12)&&x>=3&&x<=12-(y===12?3:0))return jit([74,52,28],6,T.SIGN,x,y);
  if(y%4===3)return jit([134,102,62],7,T.SIGN,x,y);
  return jit(y%4===0?[198,160,102]:y%4===1?[184,148,92]:[170,134,82],7,T.SIGN,x,y)});
 /* glass panel: the same pane as GLASS, a little bluer and slightly see-through */
 art(T.PANEL,glassMap,{a:[226,244,246,235],b:[186,222,232,225],c:[146,198,214,220],d:[108,162,180,215],w:[255,255,255,200]});
 /* the kiswah: near-black cloth with soft vertical folds; the gold band and door are separate blocks */
 paint(T.KISWAH,(x,y)=>{const f=Math.sin(x*.95+Math.sin(y*.22+1)*.9),v=f<-.3?11:f<.2?15:f<.6?20:25;return jit([v,v,v+1],2,T.KISWAH,x,y)});
 /* the Kaaba's base: small gold tiles set in dark mortar */
 paint(T.KISWAHB,(x,y)=>{const u=x&3,v=y&3,id=((x>>2)+(y>>2))&1;
  if(u===3||v===3)return jit([86,58,16],5,T.KISWAHB,x,y);
  let c=id?[236,182,50]:[250,204,74];
  if(u===0||v===0)c=[255,226,122];else if(u===2||v===2)c=[194,140,32];
  return jit(c,5,T.KISWAHB,x,y)});
 paint(T.BASALT,(x,y)=>{
  const column=Math.floor(x/4),edge=x%4===0;
  return jit(shade([77,75,83],(n(T.BASALT,column,0)-.5)*25+(edge?-17:0)),12,T.BASALT,x,y);
 });
 paint(T.BASALTTOP,(x,y)=>{
  const cell=(x>>2)+((y>>2)<<2),groove=(x+(y>>2))%4===0||y%4===0;
  return jit(shade([91,88,95],(n(T.BASALTTOP,cell,0)-.5)*32+(groove?-22:0)),10,T.BASALTTOP,x,y);
 });
 paint(T.QUARTZ,(x,y)=>jit(x===0||y===0?[248,245,232]:x===15||y===15?[185,177,159]:
  (x-y+16)%13===0?[222,211,192]:[235,229,213],8,T.QUARTZ,x,y));
 paint(T.TERRACOTTA,(x,y)=>jit(shade([171,96,70],(n(T.TERRACOTTA,x>>2,y>>1)-.5)*22),9,T.TERRACOTTA,x,y));
 paint(T.COPPER,(x,y)=>{
  const edge=Math.min(x,y,15-x,15-y),stud=(x===2||x===13)&&(y===2||y===13);
  const copper=stud?[239,177,124]:edge===0?[126,67,46]:x===1||y===1?[225,150,101]:[193,109,72];
  return jit(shade(copper,(n(T.COPPER,x>>2,y>>1)-.5)*16),10,T.COPPER,x,y);
 });
 paint(T.PRISMARINE,(x,y)=>{
  const u=(x+y)&7,v=(x-y)&7,r=n(T.PRISMARINE,(x+y)>>3,(x-y)>>3);
  const stone=r<.35?[49,110,109]:r<.68?[67,138,122]:[84,153,141];
  return jit(shade(stone,u===0||v===0?-20:u===1||v===1?12:0),10,T.PRISMARINE,x,y);
 });
 paint(T.TUFF,(x,y)=>{
  const grain=.65*vnoise(x*.67,y*.67,437)+.35*n(T.TUFF,x,y);
  return jit(grain<.32?[82,84,72]:grain<.58?[104,108,91]:[126,129,111],15,T.TUFF,x,y);
 });
 paint(T.PACKED_ICE,(x,y)=>{
  const seam=(x+2*y+((y>>2)&1)*3)&15;
  const ice=seam===0?[170,209,231]:seam<4?[124,174,216]:[104,153,202];
  return jit(shade(ice,(n(T.PACKED_ICE,x>>1,y>>2)-.5)*18),8,T.PACKED_ICE,x,y);
 });
 paint(T.BLACKSTONE_BRICK,(x,y)=>{
  const row=y>>2,u=(x+(row&1)*4)&7,v=y&3;
  const tint=(n(T.BLACKSTONE_BRICK,(x+(row&1)*4)>>3,row)-.5)*17;
  if(v===3||u===7)return jit([28,24,34],7,T.BLACKSTONE_BRICK,x,y);
  return jit(shade([55,48,61],tint+(v===0||u===0?11:0)),12,T.BLACKSTONE_BRICK,x,y);
 });
 g.putImageData(img,0,0);
 for(let b=1;b<DEFS.length;b++){if(!DEFS[b])continue;const t=DEFS[b].t[2];let r=0,gg=0,bb=0,c=0;
  for(let y=0;y<ATS;y++)for(let x=0;x<ATS;x++){const o=(((t>>3)*ATS+y)*W+(t&7)*ATS+x)*4;if(d[o+3]>100){r+=d[o];gg+=d[o+1];bb+=d[o+2];c++}}
  GHOST_COL[b]=c?[r/c/255,gg/c/255,bb/c/255]:[1,1,1]}
 atlasCanvas=cv;
}
