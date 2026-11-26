import { itemByKind } from '../domain/items'
import type { PondObject } from '../domain/types'

export type MomoMood='idle'|'waiting'|'excited'|'pulling'|'success'|'missed'|'sleepy'|'celebrate'
const P='#243451',CREAM='#FFF3DC',FUR='#F8D99B',PINK='#F4A7A7',SAGE='#789A80',SAGE_D='#526F5D',WOOD='#967052',WOOD_D='#634735',GOLD='#F5CD79'

const rect=(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
const poly=(c:CanvasRenderingContext2D,points:number[][],color:string)=>{c.fillStyle=color;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fill()}
const outline=(c:CanvasRenderingContext2D,points:number[][],color=P,width=3)=>{c.strokeStyle=color;c.lineWidth=width;c.lineJoin='miter';c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.stroke()}

export function drawMomo(c:CanvasRenderingContext2D,x:number,y:number,mood:MomoMood,t:number,scale=1){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);c.imageSmoothingEnabled=false
  const breathe=Math.sin(t/520)*1.5,blink=Math.sin(t/1700)>.96,lean=mood==='pulling'?-5:mood==='excited'?3:0,jump=mood==='success'||mood==='celebrate'?Math.abs(Math.sin(t/180))*-7:0
  c.translate(lean,jump)
  // dangling legs, boots and body
  rect(c,-18,29+breathe,12,22,FUR);rect(c,6,29-breathe,12,22,FUR);rect(c,-21,45,17,7,WOOD_D);rect(c,4,45,17,7,WOOD_D)
  poly(c,[[-28,8],[-23,-8],[23,-8],[28,9],[22,38],[-22,38]],FUR);outline(c,[[-28,8],[-23,-8],[23,-8],[28,9],[22,38],[-22,38]])
  // jacket
  rect(c,-25,18,50,19,SAGE);rect(c,-3,18,6,19,GOLD);rect(c,-20,33,14,4,SAGE_D);rect(c,7,33,13,4,SAGE_D)
  // head and ears
  rect(c,-30,-38,60,48,FUR);rect(c,-35,-24,8,22,FUR);rect(c,27,-24,8,22,FUR);rect(c,-27,-42,54,8,FUR)
  // bucket hat with stitched band
  poly(c,[[-31,-43],[-24,-61],[23,-61],[31,-43]],SAGE);outline(c,[[-31,-43],[-24,-61],[23,-61],[31,-43]])
  rect(c,-39,-43,78,9,SAGE_D);rect(c,-20,-55,40,4,'#91B099');rect(c,-29,-47,5,4,GOLD);rect(c,16,-47,5,4,GOLD)
  // face
  if(blink||mood==='sleepy'){rect(c,-17,-20,12,3,P);rect(c,7,-20,12,3,P)}else{rect(c,-17,-24,8,10,P);rect(c,10,-24,8,10,P);rect(c,-15,-22,2,2,CREAM);rect(c,12,-22,2,2,CREAM)}
  rect(c,-25,-11,10,6,PINK);rect(c,16,-11,10,6,PINK)
  if(mood==='excited'||mood==='success'||mood==='celebrate'){rect(c,-5,-10,11,8,'#7A3E44');rect(c,-2,-6,5,3,PINK)}else if(mood==='missed'){rect(c,-5,-6,11,3,P)}else{rect(c,-3,-8,7,4,P)}
  // satchel
  c.strokeStyle=WOOD_D;c.lineWidth=4;c.beginPath();c.moveTo(-20,5);c.lineTo(22,32);c.stroke();rect(c,12,22,25,22,WOOD);rect(c,16,26,17,5,GOLD);rect(c,23,31,4,4,CREAM)
  // arms: grip follows rod hand
  const handX=mood==='pulling'?39:34,handY=mood==='pulling'?-4:8
  c.strokeStyle=P;c.lineWidth=12;c.beginPath();c.moveTo(18,16);c.lineTo(handX,handY);c.stroke();c.strokeStyle=FUR;c.lineWidth=8;c.stroke();rect(c,handX-4,handY-4,9,9,FUR)
  c.restore()
  return {handX:x+handX*scale,handY:y+handY*scale}
}

function fishBody(c:CanvasRenderingContext2D,color:string,accent:string,long=false){
  const body=long?[[-34,-10],[-25,-18],[17,-18],[33,-8],[33,8],[17,18],[-25,18],[-34,10]]:[[-28,-14],[-16,-22],[15,-20],[30,-8],[30,8],[15,20],[-16,22],[-28,13]]
  poly(c,body,color);outline(c,body);poly(c,[[-27,-7],[-47,-24],[-45,0],[-47,24],[-27,8]],accent);outline(c,[[-27,-7],[-47,-24],[-45,0],[-47,24],[-27,8]])
  poly(c,[[-4,-17],[8,-29],[16,-18]],accent);poly(c,[[-2,17],[11,27],[17,17]],accent)
  rect(c,18,-8,7,7,P);rect(c,20,-7,2,2,CREAM);rect(c,29,4,7,3,P)
  rect(c,-12,-13,4,4,accent);rect(c,-3,-14,4,4,accent);rect(c,6,-12,4,4,accent)
}

export function drawTarget(c:CanvasRenderingContext2D,o:PondObject,t:number,near=false,scale=1){
  const item=itemByKind(o.kind),flip=o.vx<0?-1:1,bob=Math.sin(t/420+o.phase)*3,tail=Math.sin(t/95+o.phase)*3
  c.save();c.translate(Math.round(o.x),Math.round(o.y+bob));c.scale(flip*scale,scale);c.imageSmoothingEnabled=false
  if(near){c.globalAlpha=.35;rect(c,-42,-32,84,64,'#FFF3DC');c.globalAlpha=1}
  switch(o.kind){
    case'goldfish': fishBody(c,'#F5CD79','#F39B67');rect(c,-2,-23,5,5,CREAM);break
    case'tycoon': fishBody(c,'#A99ACD','#F5CD79',true);rect(c,-12,-27,28,6,GOLD);rect(c,-8,-33,20,6,GOLD);rect(c,7,-30,4,4,P);break
    case'puffer':{const pts=[[-24,-14],[-14,-25],[12,-26],[25,-13],[28,12],[15,26],[-14,25],[-25,13]];poly(c,pts,'#F3B58E');outline(c,pts);for(const [x,y]of[[-20,-20],[0,-30],[20,-20],[31,0],[20,22],[0,31],[-20,21],[-31,0]])poly(c,[[x,y],[x+(x?Math.sign(x)*9:0),y+(y?Math.sign(y)*9:0)],[x+3,y+3]],'#7A5945');rect(c,10,-8,7,7,P);rect(c,24,5,8,3,P);break}
    case'gossip':fishBody(c,'#C69BCF','#FFF3DC');rect(c,25,11,9,3,P);rect(c,-8,-30,5,11,'#F4B6B6');break
    case'actor':fishBody(c,'#9BD1C9','#4E7E73');rect(c,10,-4,12,3,P);rect(c,20,-8,3,3,'#FFF3DC');break
    case'spy':fishBody(c,'#334B70','#F5CD79',true);rect(c,4,-15,25,5,P);rect(c,13,-20,5,6,'#79C5C3');break
    case'overtime':fishBody(c,'#8FAE94','#FFF3DC');rect(c,-8,-28,25,10,'#F5CD79');rect(c,-4,-25,17,3,WOOD_D);break
    case'accountant-crab':{poly(c,[[-28,-7],[-19,-20],[20,-20],[29,-7],[24,17],[-24,17]],'#E88468');outline(c,[[-28,-7],[-19,-20],[20,-20],[29,-7],[24,17],[-24,17]]);rect(c,-17,-27,8,12,'#E88468');rect(c,10,-27,8,12,'#E88468');rect(c,-15,-29,4,4,P);rect(c,12,-29,4,4,P);for(const side of[-1,1]){c.strokeStyle='#6A4337';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(side*20,-2+i*7);c.lineTo(side*(36+i*3),8+i*6);c.stroke()}poly(c,[[side*31,-18],[side*47,-26],[side*45,-8]],'#E88468')}break}
    case'chest':{rect(c,-34,-12,68,39,WOOD_D);rect(c,-30,-26,60,17,WOOD);rect(c,-34,-8,68,6,GOLD);rect(c,-26,-22,5,45,GOLD);rect(c,21,-22,5,45,GOLD);rect(c,-7,-4,14,16,GOLD);rect(c,-3,0,6,8,P);break}
    case'slipper':{poly(c,[[-34,7],[-18,-8],[5,-7],[12,2],[33,8],[33,20],[-27,20]],'#F4B6B6');outline(c,[[-34,7],[-18,-8],[5,-7],[12,2],[33,8],[33,20],[-27,20]]);c.strokeStyle='#FFF3DC';c.lineWidth=6;c.beginPath();c.moveTo(-11,8);c.quadraticCurveTo(-1,-10,11,7);c.stroke();break}
    case'boot':{poly(c,[[-20,-31],[8,-31],[8,7],[35,12],[35,27],[-20,27]],SAGE_D);outline(c,[[-20,-31],[8,-31],[8,7],[35,12],[35,27],[-20,27]]);rect(c,-14,-23,16,5,SAGE);rect(c,-14,-12,16,5,SAGE);rect(c,-14,-1,16,5,SAGE);rect(c,-13,18,41,4,GOLD);break}
    case'duck':{poly(c,[[-33,3],[-24,-13],[0,-15],[11,-6],[15,-26],[34,-28],[44,-18],[41,-5],[27,1],[34,16],[16,25],[-18,22],[-34,13]],GOLD);outline(c,[[-33,3],[-24,-13],[0,-15],[11,-6],[15,-26],[34,-28],[44,-18],[41,-5],[27,1],[34,16],[16,25],[-18,22],[-34,13]]);rect(c,32,-20,5,5,P);rect(c,41,-14,14,6,'#E88468');rect(c,-11,0,20,11,'#E3AF4B');break}
    case'bottle':{c.rotate(-.18);rect(c,-17,-31,34,56,'#A8DED6');rect(c,-12,-41,24,12,'#A8DED6');rect(c,-9,-45,18,7,WOOD);rect(c,-12,-8,24,24,'#FFF3DC');rect(c,-8,-3,16,3,PINK);rect(c,-8,4,12,3,PINK);outline(c,[[-17,-31],[-12,-40],[12,-40],[17,-31],[17,25],[-17,25]]);break}
    case'heart':{poly(c,[[0,30],[-33,1],[-31,-18],[-18,-29],[-1,-19],[16,-29],[31,-18],[33,1]],'#E96E85');outline(c,[[0,30],[-33,1],[-31,-18],[-18,-29],[-1,-19],[16,-29],[31,-18],[33,1]]);rect(c,-14,-14,7,7,'#FFF3DC');break}
    case'invoice':{rect(c,-25,-34,50,68,'#FFF3DC');for(let y=-23;y<23;y+=10)rect(c,-16,y,32-(y%20?8:0),4,'#79A6AD');poly(c,[[-25,34],[-18,28],[-10,34],[-2,28],[6,34],[14,28],[25,34]],'#FFF3DC');rect(c,7,18,12,8,PINK);break}
    case'wallet':{rect(c,-35,-23,70,46,WOOD);rect(c,-29,-17,58,34,'#A97E5B');rect(c,7,-9,33,20,WOOD_D);rect(c,25,-2,6,6,GOLD);rect(c,-20,-27,40,6,'#79C5C3');break}
    case'soda':{rect(c,-18,-36,36,72,'#F4B6B6');rect(c,-15,-31,30,7,'#FFF3DC');rect(c,-15,23,30,7,'#FFF3DC');rect(c,-10,-14,20,30,'#79C5C3');rect(c,-7,-30,14,3,P);rect(c,4,-28,7,7,P);break}
    case'sunken-star':{const pts:number[][]=[];for(let i=0;i<16;i++){const a=-Math.PI/2+i*Math.PI/8,r=i%2?15:35;pts.push([Math.cos(a)*r,Math.sin(a)*r])}poly(c,pts,GOLD);outline(c,pts);rect(c,-12,-8,7,7,P);rect(c,7,-8,7,7,P);rect(c,-3,5,7,4,PINK);rect(c,-4,-27,8,8,'#FFF3DC');break}
    default:fishBody(c,item.color,item.accent)
  }
  if(['goldfish','tycoon','sunken-star'].includes(o.kind)){for(let i=0;i<3;i++){const a=t/500+i*2.1;rect(c,Math.cos(a)*45,Math.sin(a)*30,4,4,'#FFF3DC')}}
  // tail motion cue as tiny pixels and bubbles
  rect(c,-52,-tail,3,3,'rgba(255,255,255,.55)');rect(c,-59,-12-tail,2,2,'rgba(255,255,255,.45)')
  c.restore()
}

export function drawLakeWorld(c:CanvasRenderingContext2D,w:number,h:number,t:number,progress:number){
  const dusk=Math.max(0,Math.min(1,(progress-.35)/.45)),night=Math.max(0,Math.min(1,(progress-.72)/.28)),water=210
  const mix=(a:number,b:number,p:number)=>Math.round(a+(b-a)*p)
  const sky=`rgb(${mix(190,36,night)},${mix(224,52,night)},${mix(225,81,night)})`
  rect(c,0,0,w,water,sky)
  // sun/moon and stars
  rect(c,805,36,45,45,night>.35?'#FFF3DC':'#F5CD79');if(night>.1)for(let i=0;i<24;i++)rect(c,(i*173)%w,18+(i*43)%145,i%3?2:4,i%3?2:4,`rgba(255,243,220,${night})`)
  // layered mountains, no gradients
  poly(c,[[0,170],[130,82],[245,165],[390,55],[535,170],[680,86],[825,164],[920,75],[w,148],[w,water],[0,water]],dusk>.5?'#766F96':'#91AAA0')
  poly(c,[[0,190],[170,125],[300,183],[480,110],[620,190],[790,122],[w,184],[w,water],[0,water]],night>.4?'#344B58':'#668D77')
  // pixel pine forest
  for(let x=0;x<w;x+=28){const size=22+(x*7)%24;poly(c,[[x,water],[x+size/2,water-size*1.8],[x+size,water]],night>.4?'#263F45':'#426E59');rect(c,x+size/2-2,water-size*.35,4,size*.35,WOOD_D)}
  // deep water bands
  rect(c,0,water,w,h-water,night>.5?'#255268':'#68B8B7');rect(c,0,water+120,w,h-water-120,night>.5?'#203F59':'#4D9FA8');rect(c,0,water+300,w,h-water-300,night>.5?'#1B334F':'#28677C')
  // reflected light / waves
  for(let i=0;i<18;i++){const y=water+10+i*24,x=(i*83+t/38)%w;rect(c,x,y,55+(i%3)*22,3,`rgba(255,243,220,${.15+night*.1})`)}
  // light shafts
  c.globalAlpha=.08;poly(c,[[220,water],[330,water],[520,h],[390,h]],CREAM);poly(c,[[650,water],[720,water],[840,h],[760,h]],CREAM);c.globalAlpha=1
  // underwater rocks and plants
  for(let x=20;x<w;x+=88){const base=h-8,height=48+(x*13)%78;c.strokeStyle=x%176?'#427D72':'#5D8E75';c.lineWidth=8;c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x+Math.sin(t/800+x)*18,base-height*.55,x+Math.sin(t/650+x)*13,base-height);c.stroke();rect(c,x-14,base-7,34,8,'#274F5A')}
  for(let i=0;i<16;i++){const x=(i*211)%w,y=water+((i*79-t/45)%(h-water)+(h-water))%(h-water);rect(c,x,y,4,4,'rgba(255,255,255,.45)');if(i%3===0)rect(c,x+6,y+9,2,2,'rgba(255,255,255,.35)')}
  // lily pads and small background school
  for(const x of[720,790,885]){poly(c,[[x,230],[x+20,222],[x+43,227],[x+34,238],[x+7,239]],'#719B71')}
  c.globalAlpha=.32;for(let i=0;i<7;i++){const x=(t/20+i*130)%1100-50,y=360+(i%3)*28;poly(c,[[x,y],[x+18,y-6],[x+32,y],[x+18,y+6]],'#D4E9D2')}c.globalAlpha=1
  return {water,night}
}

export function drawPier(c:CanvasRenderingContext2D,t:number,night:number){
  rect(c,0,150,282,58,WOOD_D);for(let x=0;x<280;x+=47){rect(c,x+2,154,42,46,WOOD);rect(c,x+7,163,28,3,'#B88A63');rect(c,x+4,189,20,3,'#6E4E39')}
  for(const x of[22,128,250]){rect(c,x,202,18,104,WOOD_D);rect(c,x+4,204,9,95,WOOD)}
  // rope and basket, lantern, flowers
  c.strokeStyle='#D7B47A';c.lineWidth=5;c.beginPath();c.moveTo(26,225);c.quadraticCurveTo(78,250,132,220);c.stroke()
  rect(c,36,112,11,41,WOOD_D);rect(c,30,108,23,8,WOOD);rect(c,25,126,34,33,night>.25?'#F5CD79':'#D7B47A');rect(c,30,131,24,22,night>.25?'#FFE6A2':'#FFF3DC')
  rect(c,206,169,42,31,'#A77B53');for(let x=210;x<245;x+=8)rect(c,x,171,4,27,'#D2A16E')
  rect(c,268,126,7,27,'#53775C');rect(c,258,122,8,8,PINK);rect(c,275,116,8,8,GOLD)
}
