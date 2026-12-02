import { useEffect,useRef,useState } from 'react'
import type { PondObject } from '../domain/types'
import { itemByKind } from '../domain/items'
import { pondAudio } from '../services/audio'
import { scheduleCaughtObject } from './catchDelivery'
import { worldViewport } from './canvasViewport'
import { BITE_TIMEOUT_MS,fishingTargetGeometry,STRIKE_WINDOW_MS } from './fishingBalance'
import { drawLakeWorld,drawMomo,drawPier,drawTarget,type MomoMood } from './pixelArt'

type HookMode='aiming'|'biting'|'reeling'|'holding'
interface Props{objects:PondObject[];progress:number;active:boolean;onCatch:(id:string)=>void;onMiss:()=>void}
const W=1280,H=720,WATER=210,clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))

export function PondCanvasV11({objects,progress,active,onCatch,onMiss}:Props){
  const canvasRef=useRef<HTMLCanvasElement>(null),mobileMomoRef=useRef<HTMLCanvasElement>(null),world=useRef(objects.map(o=>({...o,x:o.x/1000*W,y:WATER+o.y*(H-WATER-58)}))),viewKey=useRef('')
  const hook=useRef({x:650,y:390,targetX:650,targetY:390,mode:'aiming' as HookMode,bitingId:'',biteStarted:0,reelStarted:0})
  const callbacks=useRef({onCatch,onMiss});callbacks.current={onCatch,onMiss}
  const [biting,setBiting]=useState(false),[actionLabel,setActionLabel]=useState('Đang chờ cá...')
  const [mood,setMood]=useState<MomoMood>('waiting'),[splash,setSplash]=useState<{x:number;y:number;at:number}|null>(null)
  useEffect(()=>{world.current=objects.filter(o=>!o.caught).map(o=>world.current.find(x=>x.id===o.id)??{...o,x:o.x/1000*W,y:WATER+o.y*(H-WATER-58)})},[objects])
  useEffect(()=>{if(active)return;const h=hook.current;h.mode='aiming';h.bitingId='';h.x=h.targetX=650;h.y=h.targetY=WATER+36;setBiting(false);setMood('waiting');setActionLabel('Đang chờ cá...')},[active])

  const miss=()=>{if(!active)return;const h=hook.current;h.mode='aiming';h.bitingId='';setBiting(false);setMood('missed');setActionLabel('Ôi, suýt nữa!');pondAudio.miss();callbacks.current.onMiss();setTimeout(()=>{setMood('waiting');setActionLabel('Đang chờ cá...')},850)}
  const strike=()=>{const h=hook.current;if(!active||h.mode!=='biting')return;const elapsed=performance.now()-h.biteStarted
    if(elapsed>120&&elapsed<STRIKE_WINDOW_MS){const caughtId=h.bitingId;h.mode='reeling';h.reelStarted=performance.now();setBiting(false);setMood('pulling');setActionLabel('Đang kéo lên!');pondAudio.catch();navigator.vibrate?.([25,25,45]);setSplash({x:h.x,y:WATER+5,at:performance.now()});scheduleCaughtObject(caughtId,id=>callbacks.current.onCatch(id))}else miss()}

  useEffect(()=>{
    const canvas=canvasRef.current!,c=canvas.getContext('2d')!;let frame=0,last=performance.now(),idle=0,hidden=document.hidden
    let mobile=false,view=worldViewport(canvas.clientWidth,canvas.clientHeight,W,H,false)
    const updateView=()=>{const r=canvas.getBoundingClientRect();mobile=window.matchMedia('(max-width:700px)').matches;view=worldViewport(r.width,r.height,W,H,mobile)}
    updateView();const resizeObserver=new ResizeObserver(updateView);resizeObserver.observe(canvas)
    const pointer=(e:PointerEvent)=>{if(!active)return;const r=canvas.getBoundingClientRect(),pointerView=worldViewport(r.width,r.height,W,H,mobile),minX=mobile?pointerView.left+38:300,maxX=mobile?pointerView.left+pointerView.width-38:W-38;hook.current.targetX=clamp(pointerView.left+(e.clientX-r.left)/r.width*pointerView.width,minX,maxX);hook.current.targetY=clamp(pointerView.top+(e.clientY-r.top)/r.height*pointerView.height,WATER+36,H-44);idle=0;if(mood==='sleepy')setMood('waiting')}
    const move=(e:PointerEvent)=>{if(e.buttons)pointer(e)}
    const visibility=()=>{hidden=document.hidden;last=performance.now()};document.addEventListener('visibilitychange',visibility)
    canvas.addEventListener('pointerdown',pointer);canvas.addEventListener('pointermove',move)
    const key=(e:KeyboardEvent)=>{if(!active)return;const h=hook.current;if(e.code==='Space'){e.preventDefault();strike()}const d=35;if(['ArrowLeft','a'].includes(e.key))h.targetX-=d;if(['ArrowRight','d'].includes(e.key))h.targetX+=d;if(['ArrowUp','w'].includes(e.key))h.targetY-=d;if(['ArrowDown','s'].includes(e.key))h.targetY+=d}
    window.addEventListener('keydown',key)
    const loop=(now:number)=>{const dt=Math.min(.034,(now-last)/1000);last=now;if(hidden){frame=requestAnimationFrame(loop);return}idle+=dt;const h=hook.current
      if(active&&idle>13&&h.mode==='aiming')setMood('sleepy')
      if(active&&h.mode==='aiming'){const dx=h.targetX-h.x,dy=h.targetY-h.y,d=Math.hypot(dx,dy),step=220*dt;if(d>1){h.x+=dx/d*Math.min(step,d);h.y+=dy/d*Math.min(step,d)}}
      const key=`${Math.round(view.left)}:${Math.round(view.width)}`,minFishX=mobile?view.left+38:335,maxFishX=mobile?view.left+view.width-38:W-42
      if(viewKey.current!==key){for(const o of world.current){const ratio=clamp(o.x/W,0,1);o.x=minFishX+ratio*(maxFishX-minFishX)}hook.current.x=hook.current.targetX=clamp(hook.current.x,minFishX,maxFishX);viewKey.current=key}
      const env=drawLakeWorld(c,W,H,now,progress);drawPier(c,now,env.night)
      const momo=drawMomo(c,176,128,mood,now,1.05)
      const mobileMomo=mobileMomoRef.current?.getContext('2d');if(mobileMomo){mobileMomo.clearRect(0,0,140,160);drawMomo(mobileMomo,70,82,mood,now,1.08)}
      // rod: segmented wood with bending tip; line begins at actual rod tip
      const tension=h.mode==='biting'?12:h.mode==='reeling'?24:0,tipX=360,tipY=78+tension
      c.strokeStyle='#4B342A';c.lineWidth=9;c.beginPath();c.moveTo(momo.handX,momo.handY);c.quadraticCurveTo(260,73+tension*.2,tipX,tipY);c.stroke();c.strokeStyle='#C58C58';c.lineWidth=5;c.stroke()
      // targets curve, pause, react and flee based on behavior
      const geometry=fishingTargetGeometry(mobile)
      for(const o of world.current){const item=itemByKind(o.kind),dx=h.x-o.x,dy=h.y-o.y,dist=Math.hypot(dx,dy),near=dist<geometry.nearRadius
        let speed=o.vx;if(near&&['tycoon','actor','spy'].includes(o.kind))speed*=1.8;if(near&&['goldfish','gossip','overtime'].includes(o.kind)&&h.mode==='aiming'){o.x+=dx/dist*item.speed*.22*dt;o.y+=dy/dist*item.speed*.16*dt}
        o.x+=speed*dt;o.y+=Math.sin(now/(520-item.difficulty*180)+o.phase)*9*dt;if(o.x<minFishX){o.x=minFishX;o.vx=Math.abs(o.vx)}else if(o.x>maxFishX){o.x=maxFishX;o.vx=-Math.abs(o.vx)}
        drawTarget(c,o,now,near,geometry.scale)
        if(active&&h.mode==='aiming'&&dist<geometry.biteRadius&&Math.random()<dt*(1.18-item.difficulty*.48)){h.mode='biting';h.bitingId=o.id;h.biteStarted=performance.now();setBiting(true);setMood('excited');setActionLabel('CÁ CẮN CÂU RỒI!');pondAudio.bite();navigator.vibrate?.(18);setSplash({x:h.x,y:h.y,at:now})}
      }
      if(active&&h.mode==='biting'&&now-h.biteStarted>BITE_TIMEOUT_MS)miss()
      if(h.mode==='reeling'){const p=clamp((now-h.reelStarted)/520,0,1);h.x+=(tipX-h.x)*.13;h.y+=(tipY-h.y)*.13;if(p>=1){h.mode='holding';h.bitingId='';setMood('success');setActionLabel('Câu được rồi!')}}
      // natural rope curve from rod tip to hook
      c.strokeStyle=h.mode==='biting'?'#FFF3DC':'#E7DDC8';c.lineWidth=h.mode==='biting'?4:3;c.beginPath();c.moveTo(tipX,tipY);const sag=Math.min(70,Math.abs(h.x-tipX)*.08+(h.mode==='biting'?-20:18));c.quadraticCurveTo((tipX+h.x)/2+sag,(tipY+h.y)/2,h.x,h.y);c.stroke()
      // pixel hook and bait
      c.strokeStyle='#243451';c.lineWidth=4;c.beginPath();c.moveTo(h.x,h.y-7);c.lineTo(h.x,h.y+10);c.quadraticCurveTo(h.x+17,h.y+18,h.x+18,h.y+3);c.stroke();c.fillStyle='#F4B6B6';c.fillRect(h.x-7,h.y-4,11,7)
      // ripple / splash particles
      if(splash){const age=now-splash.at;if(age<850){const r=8+age*.08;c.strokeStyle=`rgba(255,243,220,${1-age/850})`;c.lineWidth=4;c.beginPath();c.ellipse(splash.x,splash.y,r,r*.32,0,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.fillStyle='#FFF3DC';c.fillRect(splash.x+Math.cos(a)*r,splash.y+Math.sin(a)*r*.7,4,7)}}}
      frame=requestAnimationFrame(loop)
    };frame=requestAnimationFrame(loop)
    return()=>{cancelAnimationFrame(frame);resizeObserver.disconnect();canvas.removeEventListener('pointerdown',pointer);canvas.removeEventListener('pointermove',move);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility)}
  },[active,progress,mood,splash])

  return <div className="pond-wrap v11-pond"><canvas ref={canvasRef} width={W} height={H} aria-label="Hồ câu cá. Kéo để di chuyển lưỡi câu."/><canvas className="mobile-momo" ref={mobileMomoRef} width="140" height="160" aria-hidden="true"/>
    <button className={`strike-button ${biting?'ready':''}`} onClick={strike} disabled={!active||!biting}><span className="button-icon">{biting?'!':'⌁'}</span>{biting?'GIẬT CẦN!':actionLabel}</button>
    {biting&&<div className="bite-signal" role="status"><b>!</b><span>Phao chìm rồi!</span></div>}
  </div>
}
