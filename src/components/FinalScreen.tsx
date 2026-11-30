import { useState } from 'react'
import type { GameState } from '../domain/types'
import { ModalCard } from './ModalCard'
import { PondBackdrop } from './PondBackdrop'
import './finalScreen.css'

const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

export function FinalScreen({state}:{state:GameState}){
  const [letterOpen,setLetterOpen]=useState(true)

  return <main className="screen centered final-screen">
    <PondBackdrop night art/>
    {letterOpen?<ModalCard>
      <div className="fireflies">✦　·　✦　·　✦</div>
      <p className="eyebrow">CHỦ HỒ ĐÃ XÁC NHẬN CHUYỂN KHOẢN</p>
      <div className="waiting-total">{money(state.finalReward)}</div>
      <div className="final-letter"><p>{state.finalMessage}</p><p>Thank you for fishing with me.</p></div>
      <button className="text-button" onClick={()=>setLetterOpen(false)}>Ngồi ngắm hồ thêm một chút</button>
    </ModalCard>:<button className="ghost lake-return" onClick={()=>setLetterOpen(true)}>Đọc lại thư</button>}
  </main>
}
