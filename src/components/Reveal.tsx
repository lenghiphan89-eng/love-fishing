import { itemByKind } from '../domain/items'
import type { CatchRecord } from '../domain/types'
import { PixelItemIcon } from './PixelItemIcon'

const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'
export function Reveal({record,onContinue}:{record:CatchRecord;onContinue:()=>void}){
  const item=itemByKind(record.kind)
  const rarity=item.rewardWeight>=8?'QUÝ HIẾM':item.rewardWeight>=5?'HIẾM':item.rewardWeight>0?'THÂN QUEN':'KỶ NIỆM'
  return <div className="overlay reveal-overlay"><div className="reward-rays"/><section className="reveal-card collectible-card">
    <div className="card-pin">LOVE FISHING · {rarity}</div><div className="reward-art"><div className="sparkles">✦　·　✦</div><PixelItemIcon kind={item.kind} size={150}/><div className="water-pedestal"/></div>
    <p className="eyebrow">VỪA CÂU ĐƯỢC</p><h2>{record.name}</h2>
    <strong className="reward-number count-up">{record.reward?`+${money(record.reward)}`:item.bonusTurn?'+1 lượt câu':'Một kỷ niệm mới'}</strong>
    <p>{item.dialogue[Math.floor(record.objectId.length%item.dialogue.length)]}</p>
    <div className="coin-trail"><i/><i/><i/><i/></div><button className="primary" onClick={onContinue}>Câu tiếp</button>
  </section></div>
}
