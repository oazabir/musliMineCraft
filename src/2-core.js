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
 const star=(x,y)=>{const dx=x-7.5,dy=y-7.5;return(Math.abs(dx)<=5&&Math.abs(dy)<=5)||(Math.abs(dx+dy)<=7&&Math.abs(dx-dy)<=7)};
 paint(T.STAR,(x,y)=>{if(x===0||y===0||x===15||y===15)return[200,160,60];
  if(Math.abs(x-7.5)<2&&Math.abs(y-7.5)<2)return[226,178,60];return star(x,y)?[20,110,120]:jit([242,232,206],8,T.STAR,x,y)});
 paint(T.PANEL,()=>[214,241,250,22]);
 paint(T.CARPET,(x,y)=>{const e=Math.min(x,y,15-x,15-y);if(e<=1)return[222,172,52];if(e===2)return[100,16,28];
  return(x+y)%4===0||(x-y+16)%4===0?[196,64,64]:jit([150,28,40],10,T.CARPET,x,y)});
 paint(T.LATTICE,(x,y)=>x%4===0||y%4===0?jit([152,102,58],14,T.LATTICE,x,y):[0,0,0,0]);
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
 /* signpost board: a framed plank with an arrow and lines of writing */
 paint(T.SIGN,(x,y)=>{if(x===0||y===0||x===15||y===15)return[92,60,32];if(x===1||y===1||x===14||y===14)return[132,92,52];
  const ar=y>=3&&y<=6&&(x>=3&&x<=9&&(y===4||y===5)||x>=10&&x<=12&&Math.abs(y-4.5)<=12.5-x);if(ar)return[44,30,18];
  if((y===9||y===12)&&x>=3&&x<=12-(y===12?3:0))return[70,48,28];return jit(shade([196,152,96],x%5===0?-14:0),12,T.SIGN,x,y)});
 /* masjid and heritage stone; every pattern wraps at ATS (the designs assume 32) so blocks tile seamlessly */
 const pn=(x,y,f,s)=>{const X=x*f/ATS,Y=y*f/ATS,xi=Math.floor(X),yi=Math.floor(Y),u=smooth(X-xi),v=smooth(Y-yi),w=i=>(i%f+f)%f;
  return lerp(lerp(hash2(w(xi),w(yi),s),hash2(w(xi+1),w(yi),s),u),lerp(hash2(w(xi),w(yi+1),s),hash2(w(xi+1),w(yi+1),s),u),v)};
 const fbm=(x,y,s)=>.5*pn(x,y,4,s)+.3*pn(x,y,8,s+1)+.2*pn(x,y,16,s+2);
 const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const add=(c,k)=>[c[0]+k,c[1]+k,c[2]+k];
 const gr=(c,x,y,s,a)=>add(c,(hash2(x,y,s)-.5)*a);
 const P2=Math.PI*2/ATS;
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
 paint(T.LEAF,(x,y)=>{const hole=.7*hash2(x>>1,y>>1,431)+.3*hash2(x>>2,y>>2,432);
  if(hole<.36||n(T.LEAF,x+19,y+7)>.93)return[0,0,0,0];
  const r=.55*n(T.LEAF,x,y)+.45*vnoise(x*.75,y*.75,433);
  return jit(r<.25?[44,84,34]:r<.45?[56,102,42]:r<.65?[70,120,48]:r<.82?[84,138,56]:r<.94?[100,156,64]:[116,174,74],8,T.LEAF,x,y)});
 paint(T.WATER,(x,y)=>{const a=Math.sin((x+2*y)*P2*2+Math.sin(y*P2)*1.5),b=Math.sin((2*x-y)*P2+1.1),v=a*.65+b*.35;
  return [...jit(v<-.5?[40,82,162]:v<-.15?[46,92,176]:v<.2?[54,104,194]:v<.55?[66,120,214]:v<.8?[80,136,228]:[98,152,238],8,T.WATER,x,y),170]});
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
 art(T.GLASS,'abbbbbbbbbbbbbba/b..............c/b....w.........c/b...w..........c/b..w...........c/b.w............c/b..............c/b..............c/b..............c/b..............c/b............w.c/b...........w..c/b..........w...c/b.........w....c/b..............c/bccccccccccccccd',
  {a:[228,248,248],b:[192,228,236],c:[150,202,216],d:[112,166,180],w:[255,255,255]});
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
