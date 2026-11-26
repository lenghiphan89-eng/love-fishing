import { useRef } from 'react'
import { toPng } from 'html-to-image'
import type { GameState } from '../domain/types'
const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

export function Summary({state,onPayout}:{state:GameState;onPayout:()=>void}){
  const ref=useRef<HTMLDivElement>(null)
  const count=(category:string)=>state.catches.filter(c=>c.category===category).length
  const save=async()=>{if(!ref.current)return;const url=await toPng(ref.current,{pixelRatio:2,filter:n=>!(n instanceof HTMLButtonElement)});const a=document.createElement('a');a.download='bien-ban-thu-hoach.png';a.href=url;a.click()}
  return <div className="screen centered summary-screen"><div className="receipt" ref={ref}>
    <p className="eyebrow">HỘI CÂU CÁ KHÔNG CHUYÊN</p><h1>BIÊN BẢN THU HOẠCH</h1>
    <div className="receipt-grid"><span>Cá câu được</span><b>{count('fish')}</b><span>Kho báu</span><b>{count('treasure')}</b><span>Đồ vật kỳ quặc</span><b>{count('oddity')}</b><span>Thư & manh mối</span><b>{count('letter')+count('clue')}</b><span>Số lần câu hụt</span><b>{state.misses}</b></div>
    <hr/><div className="money-row"><span>Tiền câu được</span><b>{money(state.catchTotal)}</b></div><div className="money-row"><span>Phụ cấp từ chủ hồ</span><b>{money(state.sponsorBonus)}</b></div>
    <div className="grand-total"><span>TỔNG THU HOẠCH</span><strong>{money(state.finalReward)}</strong></div>
    <p className="quote">“Cá có thể thả về hồ. Tiền thì cứ giữ lấy. Còn mình thì tùy bạn.”</p>
    <button className="primary" onClick={onPayout}>Gọi chủ hồ ra thanh toán</button><button className="text-button" onClick={save}>Lưu biên bản thành ảnh</button>
  </div></div>
}
