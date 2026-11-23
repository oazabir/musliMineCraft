/* Block lettering, read from the approach on the south side. */
const PALACE_FONT={A:'010101111101101',E:'111100110100111',F:'111100110100100',H:'101101111101101',M:'101111111101101',N:'101111111111101',O:'111101101101111',R:'110101110101101',S:'111100111001111',T:'111010010010010',U:'101101101101111',W:'101101111111101','&':'010101010101011'};
const PALACE_LINES=['THE OWNERS HOUSE','OMAR & WAFEE & WAHEE'];
function palaceLetter(line,x,y){
 const s=PALACE_LINES[line],pixel=Math.floor((x+40)*(s.length*4-1)/81),glyph=PALACE_FONT[s[Math.floor(pixel/4)]];
 return glyph&&pixel%4<3&&glyph[(4-y)*3+pixel%4]==='1';
}
function ownersPalace(l,x,y,z){
 const a=Math.abs(x);
 if(z===29&&a<=44&&y>=10&&y<=23){
  if(a<=40&&((y>=18&&y<=22&&palaceLetter(0,x,y-18))||(y>=11&&y<=15&&palaceLetter(1,x,y-11))))return B.GOLD;
  return y===10||y===23||a===44?B.GOLD:B.BLUE;
 }
 if(z>=29){
  if(y===0&&a<=46){
   if(a>=13&&a<=26&&z>=33&&z<=40)return a===13||a===26||z===33||z===40?B.ARCH:B.WATER;
   return a<=9?((x+z)%4===0?B.STAR:B.MARBLE):B.PATH;
  }
  if(y>=1&&y<=3&&(a===10||a===29)&&(z===34||z===40))return y===3?B.LANTERN:B.ARCH;
  return -1;
 }
 if(a>44||z<-30)return -1;
 if(y===0)return a===44||z===28?B.ARCH:a<=7&&z>=-6?B.CARPET:(x+z)%7===0?B.STAR:B.MARBLE;
 if(z===28&&a<=6&&y<=8)return B.AIR;
 if(y===12)return B.LIMEP;
 if(y>12){
  if(a===43||z===27||z===-29)return y===13||y===14&&(x+z)%2===0?B.ARCH:-1;
  if(y===29&&x===0&&z===-9)return B.GOLD;
  return dome(x,y-13,z+9,15,B.MARBLE,B.GOLD);
 }
 if(z===-30||z===28||a===44){
  if(y===1||y===11)return B.ARCH;
  if(y>=4&&y<=8&&Math.abs((z===-30||z===28?x:z)%8)>=2)return B.GLASS;
  return B.LIME;
 }
 if(y===10&&(a===14||a===29)&&z%8===0)return B.LANTERN;
 if(y<=9&&a===14&&z%14!==-7&&z%14!==7)return y<=8?B.ARCH:-1;
 if(a>14){
  if((z===-14||z===0||z===14)&&y<=9)return B.LIME;
  if(x<0){
   const b=(z+30)%14;
   if(a>=35&&a<=40&&b>=3&&b<=5){
    if(y===1)return B.WOOD;
    if(y===2)return a>=39?B.MARBLE:B.CARPET;
    if(y===3&&a===40)return B.ARCH;
   }
   if(a===42&&y<=3&&b>=8&&b<=10)return B.SHELF;
   if(a===37&&b===8&&y<=2)return y===2?B.LANTERN:B.WOOD;
  }else{
   if(a===42&&y<=4&&z%7!==0)return B.SHELF;
   if(a>=33&&a<=39&&z%14===4&&y<=2)return y===2?B.MARBLE:B.WOOD;
   if(a===38&&y===3&&z%14===4)return B.GOLD;
  }
  return -1;
 }
 if(z>=-23&&z<=-12){
  if(a>=4&&a<=8){if(y===2)return B.WOOD;if(y===1&&(a===4||a===8)&&z%3===0)return B.WOOD}
  if((a===2||a===10)&&z%3===0&&y===1)return B.CARPET;
  if(a===6&&z%4===0&&y===3)return B.GOLD;
 }
 if(z===-27&&a<=3&&y<=3)return y===3?B.GOLD:B.ARCH;
 if(a===0&&z%8===0&&y>=8)return y===8?B.LANTERN:B.GOLD;
 return -1;
}
function silOwnersPalace(l,add,pk,lod){
 add(-44,0,-30,44,12,28,2);add(-44,10,29,44,23,29,4);
 add(-40,18,29,40,22,29,3);domeRings(add,0,-9,15,13,2,lod?2:4);
 add(0,28,-9,0,29,-9,3);pk.push([0,-9,29]);
}
