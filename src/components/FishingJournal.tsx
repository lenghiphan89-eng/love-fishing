import { ITEMS } from '../domain/items'
import type { CatchRecord } from '../domain/types'
import { PixelItemIcon } from './PixelItemIcon'
const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'
const rarity=(weight:number)=>weight>=8?'Quý hiếm':weight>=5?'Hiếm':weight>0?'Thân quen':'Kỷ niệm'

export function FishingJournal({catches,onClose}:{catches:CatchRecord[];onClose:()=>void}){
  return <div className="journal-overlay" role="dialog" aria-modal="true" aria-label="Sổ nhật ký câu cá"><section className="journal-book">
    <header><div><span className="journal-kicker">HỘI CÂU CÁ KHÔNG CHUYÊN</span><h2>Nhật ký bên hồ</h2><p>{catches.length}/18 điều lạ lùng đã gặp</p></div><button className="journal-close" onClick={onClose} aria-label="Đóng sổ">×</button></header>
    <div className="journal-grid">{ITEMS.map((item,index)=>{const found=catches.find(c=>c.kind===item.kind);return <article className={`journal-entry ${found?'found':'unknown'}`} key={item.kind}>
      <span className="page-number">{String(index+1).padStart(2,'0')}</span><PixelItemIcon kind={item.kind} hidden={!found}/><div><span className={`rarity rarity-${rarity(item.rewardWeight).toLowerCase().replace(' ','-')}`}>{found?rarity(item.rewardWeight):'Chưa khám phá'}</span><h3>{found?item.name:'Bóng dáng bí ẩn'}</h3>{found?<><b>{found.reward?money(found.reward):item.bonusTurn?'+1 lượt câu':'Một kỷ niệm'}</b><p>{item.dialogue[0]}</p></>:<p>Cứ thả câu. Hồ sẽ tự kể phần còn lại.</p>}</div>
    </article>})}</div>
    <footer><span>✦ Ghi chép bởi Vịt Quản Lý</span><button className="primary" onClick={onClose}>Gấp sổ lại</button></footer>
  </section></div>
}
