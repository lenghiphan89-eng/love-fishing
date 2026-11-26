import { useEffect, useRef, useState } from 'react'
import { itemByKind } from '../domain/items'
import type { PondObject } from '../domain/types'
import { pondAudio } from '../services/audio'

type HookMode = 'aiming' | 'biting' | 'reeling'
interface Props { objects:PondObject[]; progress:number; misses:number; assisted:boolean; onCatch:(id:string)=>void; onMiss:()=>void }

const W=1000, H=720, WATER=210
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))

function rounded(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}

function drawPixelItem(ctx:CanvasRenderingContext2D,o:PondObject,scale=1) {
  const item=itemByKind(o.kind), flip=o.vx<0?-1:1
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(flip*scale,scale);ctx.imageSmoothingEnabled=false
  ctx.fillStyle=item.color;ctx.strokeStyle='#354D4A';ctx.lineWidth=3
  if(item.shape==='fish'){
    ctx.beginPath();ctx.ellipse(0,0,24,13,0,0,Math.PI*2);ctx.fill();ctx.stroke()
    ctx.fillStyle=item.accent;ctx.beginPath();ctx.moveTo(-21,0);ctx.lineTo(-38,-16);ctx.lineTo(-38,16);ctx.closePath();ctx.fill();ctx.stroke()
    ctx.fillStyle='#354D4A';ctx.fillRect(11,-5,4,4)
  } else if(item.shape==='puffer'){
    ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#354D4A';ctx.fillRect(8,-6,4,4)
    for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*18,Math.sin(a)*18);ctx.lineTo(Math.cos(a)*27,Math.sin(a)*27);ctx.stroke()}
  } else if(item.shape==='crab'){
    ctx.beginPath();ctx.ellipse(0,0,22,13,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(-26,-4,9,0,Math.PI*2);ctx.arc(26,-4,9,0,Math.PI*2);ctx.stroke()
  } else if(item.shape==='chest'){
    ctx.fillStyle=item.color;rounded(ctx,-28,-15,56,35,5);ctx.strokeRect(-28,-10,56,30);ctx.fillStyle=item.accent;ctx.fillRect(-4,-8,8,16)
  } else if(item.shape==='boot'){
    ctx.fillStyle=item.color;ctx.fillRect(-8,-25,18,37);ctx.fillRect(-8,5,34,14);ctx.strokeRect(-8,-25,18,37);ctx.strokeRect(-8,5,34,14)
  } else if(item.shape==='bottle'){
    ctx.rotate(-.25);ctx.fillStyle=item.color;rounded(ctx,-10,-25,20,43,6);ctx.fillStyle=item.accent;ctx.fillRect(-7,-8,14,16);ctx.strokeRect(-10,-25,20,43)
  } else if(item.shape==='duck'){
    ctx.beginPath();ctx.ellipse(0,3,25,14,0,0,Math.PI*2);ctx.arc(15,-13,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#F09B73';ctx.fillRect(26,-15,13,6);ctx.fillStyle='#354D4A';ctx.fillRect(18,-18,4,4)
  } else if(item.shape==='heart'){
    ctx.fillStyle=item.color;ctx.beginPath();ctx.moveTo(0,22);ctx.bezierCurveTo(-35,0,-25,-25,0,-10);ctx.bezierCurveTo(25,-25,35,0,0,22);ctx.fill();ctx.stroke()
  } else if(item.shape==='star'){
    ctx.fillStyle=item.color;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?11:26;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke()
  } else if(item.shape==='wallet'){
    ctx.fillStyle=item.color;rounded(ctx,-27,-17,54,34,7);ctx.strokeRect(-27,-17,54,34);ctx.fillStyle=item.accent;ctx.fillRect(7,-4,14,9)
  } else {
    ctx.fillStyle=item.color;ctx.fillRect(-12,-25,24,50);ctx.strokeRect(-12,-25,24,50);ctx.fillStyle=item.accent;ctx.fillRect(-9,-15,18,22)
  }
  ctx.restore()
}

export function PondCanvas({objects,progress,misses,assisted,onCatch,onMiss}:Props){
  const canvasRef=useRef<HTMLCanvasElement>(null)
  const world=useRef(objects.map(o=>({...o,y:WATER+o.y*(H-WATER-50)})))
  const hook=useRef({x:500,y:360,targetX:500,targetY:360,mode:'aiming' as HookMode,bitingId:'',biteStarted:0})
  const callbacks=useRef({onCatch,onMiss});callbacks.current={onCatch,onMiss}
  const [biting,setBiting]=useState(false)
  useEffect(()=>{world.current=objects.filter(o=>!o.caught).map(o=>{const old=world.current.find(x=>x.id===o.id);return old??{...o,y:WATER+o.y*(H-WATER-50)}})},[objects])

  const strike=()=>{
    const h=hook.current;if(h.mode!=='biting')return
    const elapsed=performance.now()-h.biteStarted,windowMs=assisted||misses>=3?1350:850
    if(elapsed>130&&elapsed<windowMs){h.mode='reeling';pondAudio.catch();navigator.vibrate?.(35);callbacks.current.onCatch(h.bitingId)}
    else {h.mode='aiming';h.bitingId='';pondAudio.miss();callbacks.current.onMiss()}
    setBiting(false)
  }

  useEffect(()=>{
    const canvas=canvasRef.current!;const ctx=canvas.getContext('2d')!;let frame=0,last=performance.now(),idle=0
    const pointer=(event:PointerEvent)=>{const r=canvas.getBoundingClientRect();hook.current.targetX=clamp((event.clientX-r.left)/r.width*W,35,W-35);hook.current.targetY=clamp((event.clientY-r.top)/r.height*H,WATER+35,H-35);idle=0}
    canvas.addEventListener('pointerdown',pointer);canvas.addEventListener('pointermove',e=>{if(e.buttons)pointer(e)})
    const key=(e:KeyboardEvent)=>{const h=hook.current;if(e.code==='Space'){e.preventDefault();strike()} const step=35;if(e.key==='ArrowLeft'||e.key==='a')h.targetX-=step;if(e.key==='ArrowRight'||e.key==='d')h.targetX+=step;if(e.key==='ArrowUp'||e.key==='w')h.targetY-=step;if(e.key==='ArrowDown'||e.key==='s')h.targetY+=step}
    window.addEventListener('keydown',key)
    const draw=(now:number)=>{
      const dt=Math.min(.035,(now-last)/1000);last=now;idle+=dt;const h=hook.current
      const speed=240*dt;const dx=h.targetX-h.x,dy=h.targetY-h.y,dist=Math.hypot(dx,dy);if(dist>1&&h.mode==='aiming'){h.x+=dx/dist*Math.min(speed,dist);h.y+=dy/dist*Math.min(speed,dist)}
      const skyNight=clamp((progress-.35)/.65,0,1)
      const skyR=Math.round(203+(52-203)*skyNight),skyG=Math.round(231+(75-231)*skyNight),skyB=Math.round(232+(112-232)*skyNight)
      ctx.fillStyle=`rgb(${skyR},${skyG},${skyB})`;ctx.fillRect(0,0,W,WATER)
      ctx.fillStyle=skyNight>.55?'#F5D58A':'#FFF5E4';ctx.beginPath();ctx.arc(820,70,30,0,Math.PI*2);ctx.fill()
      ctx.fillStyle=skyNight>.45?'rgba(255,245,228,.8)':'rgba(255,255,255,.65)';for(let i=0;i<18;i++){const x=(i*173+(now/80)*(i%2?1:-1)+1000)%1000,y=25+(i*37)%130;ctx.fillRect(x,y,skyNight>.45?3:45,skyNight>.45?3:10)}
      ctx.fillStyle='#72977B';ctx.beginPath();ctx.moveTo(0,WATER);for(let x=0;x<=W;x+=100)ctx.lineTo(x,WATER-45-Math.sin(x*.02)*27);ctx.lineTo(W,WATER);ctx.fill()
      ctx.fillStyle='#927052';ctx.fillRect(0,165,245,28);for(let x=20;x<230;x+=48)ctx.fillRect(x,190,13,88)
      ctx.fillStyle='#F4C4A8';ctx.fillRect(112,105,35,54);ctx.fillStyle='#F5D58A';ctx.fillRect(102,91,56,18);ctx.fillStyle='#354D4A';ctx.fillRect(117,123,5,5);ctx.fillRect(136,123,5,5)
      const deepR=Math.round(112+(50-112)*skyNight),deepG=Math.round(183+(91-183)*skyNight),deepB=Math.round(190+(126-190)*skyNight);ctx.fillStyle=`rgb(${deepR},${deepG},${deepB})`;ctx.fillRect(0,WATER,W,H-WATER)
      for(let y=WATER;y<H;y+=55){ctx.fillStyle=`rgba(255,255,255,${.09-(y-WATER)/9000})`;ctx.fillRect(0,y,W,2)}
      for(let i=0;i<30;i++){const x=(i*197)%W,y=WATER+((i*83-now/35)%480+480)%480;ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,y,4,4)}
      ctx.strokeStyle='#5E947D';ctx.lineWidth=7;for(let x=30;x<W;x+=92){ctx.beginPath();ctx.moveTo(x,H);ctx.quadraticCurveTo(x+Math.sin(now/700+x)*20,H-75,x+Math.sin(now/900+x)*10,H-120);ctx.stroke()}
      for(const o of world.current){const item=itemByKind(o.kind);o.x+=o.vx*dt;if(o.x<35||o.x>W-35)o.vx*=-1;o.y+=Math.sin(now/650+o.phase)*.12
        if(o.kind==='actor'&&Math.hypot(o.x-h.x,o.y-h.y)<105)o.vx=Math.sign(o.vx||1)*Math.max(55,Math.abs(o.vx))
        drawPixelItem(ctx,o)
        if(h.mode==='aiming'&&Math.hypot(o.x-h.x,o.y-h.y)<38&&Math.random()<dt*(1.1-item.difficulty*.5)){h.mode='biting';h.bitingId=o.id;h.biteStarted=performance.now();setBiting(true);pondAudio.bite()}
      }
      if(h.mode==='biting'&&now-h.biteStarted>(assisted||misses>=3?1450:950)){h.mode='aiming';h.bitingId='';setBiting(false);pondAudio.miss();callbacks.current.onMiss()}
      ctx.strokeStyle='#FFF5E4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(145,115);ctx.quadraticCurveTo(360,30,h.x,h.y);ctx.stroke();ctx.fillStyle=biting?'#E77D91':'#F5D58A';ctx.beginPath();ctx.arc(h.x,h.y,10+(biting?Math.sin(now/45)*3:0),0,Math.PI*2);ctx.fill();ctx.strokeStyle='#354D4A';ctx.stroke()
      frame=requestAnimationFrame(draw)
    };frame=requestAnimationFrame(draw)
    return()=>{cancelAnimationFrame(frame);canvas.removeEventListener('pointerdown',pointer);canvas.removeEventListener('pointermove',pointer);window.removeEventListener('keydown',key)}
  },[assisted,misses,progress])

  return <div className="pond-wrap">
    <canvas ref={canvasRef} width={W} height={H} aria-label="Hồ câu cá. Kéo để di chuyển lưỡi câu." />
    <button className={`strike-button ${biting?'ready':''}`} onClick={strike} disabled={!biting}>{biting?'GIẬT CẦN!':'Chờ cá cắn...'}</button>
    {biting&&<div className="bite-signal" role="status">Phao chìm rồi!</div>}
  </div>
}
