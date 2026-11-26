import { useEffect,useRef } from 'react'
import { drawTarget } from '../game/pixelArt'

export function PixelItemIcon({kind,size=96,hidden=false}:{kind:string;size?:number;hidden?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{const c=ref.current?.getContext('2d');if(!c)return;c.clearRect(0,0,size,size);if(hidden){c.fillStyle='#456070';c.fillRect(size*.25,size*.22,size*.5,size*.56);c.fillStyle='#FFF3DC';c.font=`bold ${size*.38}px monospace`;c.textAlign='center';c.fillText('?',size/2,size*.63);return}drawTarget(c,{id:'preview',kind,x:size/2,y:size/2,vx:1,phase:0,caught:false},320,false,size/100)},[kind,size,hidden])
  return <canvas className="pixel-item-icon" ref={ref} width={size} height={size} aria-hidden="true"/>
}
