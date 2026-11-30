import type { GameState } from '../domain/types'
import { ModalCard } from './ModalCard'
import { PondBackdrop } from './PondBackdrop'

const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

export function FinalScreen({state}:{state:GameState}){
  return <main className="screen centered final-screen">
    <PondBackdrop night art/>
    <ModalCard>
      <div className="fireflies">✦　·　✦　·　✦</div>
      <p className="eyebrow">CHỦ HỒ ĐÃ XÁC NHẬN CHUYỂN KHOẢN</p>
      <div className="waiting-total">{money(state.finalReward)}</div>
      <div className="final-letter"><p>{state.finalMessage}</p><p>Thank you for fishing with me.</p></div>
    </ModalCard>
  </main>
}
