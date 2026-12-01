import { useRef, useState } from 'react'
import { toBlob } from 'html-to-image'
import type { GameState } from '../domain/types'
const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

export function Summary({state,onPayout}:{state:GameState;onPayout:()=>void}){
  const ref=useRef<HTMLDivElement>(null)
  const [sharing,setSharing]=useState(false),[shareStatus,setShareStatus]=useState('')
  const count=(category:string)=>state.catches.filter(c=>c.category===category).length
  const share=async()=>{
    if(!ref.current||sharing)return
    setSharing(true);setShareStatus('')
    try{
      const blob=await toBlob(ref.current,{pixelRatio:2,filter:node=>!(node instanceof HTMLElement&&node.dataset.exportExclude==='true')})
      if(!blob)throw new Error('IMAGE_EXPORT_FAILED')
      const file=new File([blob],'bien-ban-thu-hoach.png',{type:'image/png'})
      if(navigator.share&&navigator.canShare?.({files:[file]})){
        await navigator.share({title:'Biên bản thu hoạch · LOVE FISHING',text:'Thành quả chuyến câu của mình 🎣',files:[file]})
        setShareStatus('Đã chia sẻ hoặc lưu ảnh.')
      }else{
        const url=URL.createObjectURL(blob),anchor=document.createElement('a')
        anchor.download=file.name;anchor.href=url;document.body.append(anchor);anchor.click();anchor.remove()
        window.setTimeout(()=>URL.revokeObjectURL(url),1000)
        setShareStatus('Đã tải ảnh về máy.')
      }
    }catch(error){
      if(!(error instanceof DOMException&&error.name==='AbortError'))setShareStatus('Không thể tạo hoặc chia sẻ ảnh. Vui lòng thử lại.')
    }finally{setSharing(false)}
  }
  return <div className="screen centered summary-screen"><div className="receipt" ref={ref}>
    <p className="eyebrow">HỘI CÂU CÁ KHÔNG CHUYÊN</p><h1>BIÊN BẢN THU HOẠCH</h1>
    <div className="receipt-grid"><span>Cá câu được</span><b>{count('fish')}</b><span>Kho báu</span><b>{count('treasure')}</b><span>Đồ vật kỳ quặc</span><b>{count('oddity')}</b><span>Thư & manh mối</span><b>{count('letter')+count('clue')}</b><span>Số lần câu hụt</span><b>{state.misses}</b></div>
    <hr/><div className="money-row"><span>Tiền câu được</span><b>{money(state.catchTotal)}</b></div><div className="money-row"><span>Phụ cấp từ chủ hồ</span><b>{money(state.sponsorBonus)}</b></div>
    <div className="grand-total"><span>TỔNG THU HOẠCH</span><strong>{money(state.finalReward)}</strong></div>
    <p className="quote">“Cá có thể thả về hồ. Tiền thì cứ giữ lấy. Còn mình thì tùy bạn.”</p>
    <div data-export-exclude="true"><button className="primary" onClick={onPayout}>Gọi chủ hồ ra thanh toán</button><button className="text-button" onClick={share} disabled={sharing}>{sharing?'Đang chuẩn bị ảnh…':'Chia sẻ / lưu ảnh'}</button>{shareStatus&&<p role="status">{shareStatus}</p>}</div>
  </div></div>
}
