import { itemByKind } from '../domain/items'
import type { CatchRecord } from '../domain/types'

const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'
export function Reveal({record,onContinue}:{record:CatchRecord;onContinue:()=>void}){
  const item=itemByKind(record.kind)
  return <div className="overlay reveal-overlay"><section className="reveal-card">
    <div className={`item-emblem shape-${item.shape}`} style={{'--item':item.color,'--accent':item.accent} as React.CSSProperties}><span>✦</span></div>
    <p className="eyebrow">VỪA CÂU ĐƯỢC</p><h2>{record.name}</h2>
    <strong className="reward-number">{record.reward?`+${money(record.reward)}`:item.bonusTurn?'+1 lượt câu':'Một kỷ niệm mới'}</strong>
    <p>{item.dialogue[Math.floor(record.objectId.length%item.dialogue.length)]}</p>
    <button className="primary" onClick={onContinue}>Câu tiếp</button>
  </section></div>
}
