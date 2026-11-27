import { useEffect, useMemo, useState } from 'react'
import { Admin } from './components/Admin'
import { Home } from './components/Home'
import { ModalCard } from './components/ModalCard'
import { PondBackdrop } from './components/PondBackdrop'
import { Reveal } from './components/Reveal'
import { Summary } from './components/Summary'
import { FishingJournal } from './components/FishingJournal'
import type { GameState } from './domain/types'
import { PondCanvasV11 } from './game/PondCanvasV11'
import { isDemo, playerApi } from './services/api'
import { pondAudio } from './services/audio'
import { demoStore } from './services/demoStore'

const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

function useRoute(){const read=()=>location.pathname;const [path,setPath]=useState(read);useEffect(()=>{const pop=()=>setPath(read());addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[]);return {path,go:(p:string)=>{history.pushState({},'',p);setPath(p)}}}

function GiftGame({token}:{token?:string}){
  const [state,setState]=useState<GameState|null>(()=>token?null:demoStore.getState())
  const [loadError,setLoadError]=useState('')
  const [actionError,setActionError]=useState('')
  const [muted,setMuted]=useState(pondAudio.muted),[assisted,setAssisted]=useState(false)
  const [journalOpen,setJournalOpen]=useState(false)
  const update=(next:GameState)=>setState(next)
  useEffect(()=>{if(token)playerApi.openGift(token).then(setState).catch(e=>setLoadError(e instanceof Error?e.message:'GIFT_NOT_FOUND'))},[token])
  useEffect(()=>{if(!token||!state||state.status!=='payout_requested')return;const timer=setInterval(()=>playerApi.openGift(token).then(next=>{if(next.status==='paid')setState(next)}).catch(()=>{}),8000);return()=>clearInterval(timer)},[token,state?.status])
  if(loadError)return <main className="screen centered"><PondBackdrop/><ModalCard><h1>Không thể mở thư mời</h1><p>{loadError==='PRODUCTION_BACKEND_REQUIRED'?'Hồ production chưa được kết nối backend.':'Gift link không tồn tại, hết hiệu lực hoặc kết nối đang gián đoạn.'}</p></ModalCard></main>
  if(!state)return <main className="screen centered"><PondBackdrop/><ModalCard><h1>Đang mở cổng vào hồ...</h1><p>Vịt Quản Lý đang kiểm tra thư mời.</p></ModalCard></main>
  const progress=state.catches.length/Math.max(7,state.catches.length+state.remainingTurns)
  const last=state.catches.at(-1)
  const localScreen=(screen:GameState['screen'])=>token?setState({...state,screen}):update(demoStore.setScreen(screen))
  const start=async()=>{setActionError('');pondAudio.startAmbience();pondAudio.cast();try{if(token){const next=await playerApi.start(token);setState({...next,screen:'tutorial'})}else update(demoStore.start())}catch(e){setActionError(e instanceof Error?e.message:'Không thể bắt đầu phiên chơi.')}}
  const continueAfterReveal=async()=>{if(state.remainingTurns<=0){const next=token?await playerApi.finalize(token):demoStore.finalize();setState({...next,screen:'secret'})}else localScreen('playing')}
  const catchObject=async(id:string)=>{setActionError('');try{update(token?await playerApi.catch(token,id,crypto.randomUUID(),650):demoStore.catch(id))}catch(e){setActionError(e instanceof Error?e.message:'Lượt câu không hợp lệ.')}}
  const miss=async()=>{try{update(token?await playerApi.miss(token):demoStore.miss())}catch{setState({...state,misses:state.misses+1})}}
  const requestPayout=async()=>{setActionError('');try{update(token?await playerApi.payout(token):demoStore.requestPayout())}catch(e){setActionError(e instanceof Error?e.message:'Không thể cập nhật trạng thái.')}}

  if(state.screen==='invite')return <main className="screen centered title-screen"><PondBackdrop art/><ModalCard className="invite-card ticket-card"><div className="ticket-stamp">HỒ SỐ 11<br/>ADMIT ONE</div><div className="logo-lockup"><span>✦</span><p className="eyebrow">LOVE FISHING</p><span>✦</span></div><h1>Một chuyến câu nhỏ.<br/>Một chút may mắn.<br/><em>Thật nhiều yêu thương.</em></h1><p><b>{state.recipientName}</b> ơi, hôm nay có muốn đi câu không?</p><small>Nghe nói hồ này có vài thứ đáng giá. Chủ hồ thì có vẻ hơi bất ổn về tài chính.</small><button className="primary" onClick={start}>Đi câu thử xem</button>{!token&&<span className="demo-badge">TRẢI NGHIỆM DEMO · KHÔNG PHẢI TIỀN THẬT</span>}</ModalCard></main>
  if(state.screen==='tutorial')return <main className="screen centered"><PondBackdrop/><ModalCard><div className="duck-portrait">VỊT<br/><b>QUẢN LÝ</b></div><h1>Nhận dụng cụ câu</h1><p>“Chào mừng đến hồ câu cá hoạt động bằng ngân sách cá nhân.”</p><p>Quy định duy nhất: <b>câu được gì thì mở cái đó.</b></p><div className="tutorial-grid"><div><i>↔</i><span>Kéo trong hồ để di chuyển lưỡi câu</span></div><div><i>◎</i><span>Tiếp cận thứ bạn muốn câu</span></div><div><i>!</i><span>Phao chìm thì giật cần đúng lúc</span></div></div><button className="primary" onClick={()=>localScreen('playing')}>Biết rồi, để tui câu</button></ModalCard></main>
  if(state.screen==='summary')return <Summary state={state} onPayout={requestPayout}/>
  if(state.screen==='secret')return <main className="screen centered secret-screen"><PondBackdrop night art/><ModalCard><div className="envelope">♥</div><p className="eyebrow">MỘT LƯỢT CÂU KHÔNG TÍNH LƯỢT</p><h1>Gửi người vừa làm thất thoát tài sản của chủ hồ.</h1><p>Tính ra hôm nay bạn câu cũng giỏi đó.</p><p>Nhưng có một thứ bạn chẳng cần thả cần cũng câu được.</p><strong className="love-line">Là mình.</strong><button className="primary" onClick={()=>localScreen('summary')}>Xem biên bản thu hoạch</button></ModalCard></main>
  if(state.screen==='waiting')return <main className="screen centered waiting-screen"><PondBackdrop night art/><ModalCard><div className="waiting-pair">♩</div><p className="eyebrow">TRẠNG THÁI CHÍNH THỨC</p><h1>Chủ hồ đang xử lý hậu quả tài chính...</h1><div className="waiting-total">{money(state.finalReward)}</div><p className="status-line">Đang chờ chủ hồ xác nhận thanh toán.</p><p>“Bạn cứ ngồi đây ngắm sao, chuyện tài chính để người khác lo.”</p><small>Bạn có thể đóng trang và quay lại bằng gift link. Trang này không tự giả lập giao dịch ngân hàng.</small>{isDemo&&<button className="ghost" onClick={()=>update(demoStore.markPaid())}>Demo: mô phỏng Admin đã xác nhận</button>}</ModalCard></main>
  if(state.screen==='final')return <main className="screen centered final-screen"><PondBackdrop night art/><ModalCard><div className="fireflies">✦　·　✦　·　✦</div><p className="eyebrow">CHỦ HỒ ĐÃ XÁC NHẬN CHUYỂN KHOẢN</p><div className="waiting-total">{money(state.finalReward)}</div><div className="final-letter"><p>{state.finalMessage}</p><p>Thank you for fishing with me.</p></div><button className="text-button" onClick={()=>location.reload()}>Ngồi ngắm hồ thêm một chút</button></ModalCard></main>

  return <main className="game-screen"><header className="hud"><div><small>LƯỢT CÒN LẠI</small><b>{state.remainingTurns}</b></div><div className="hud-total"><small>ĐÃ THU HOẠCH</small><b>{money(state.catchTotal)}</b></div><button aria-label={muted?'Bật âm thanh':'Tắt âm thanh'} className="sound" onClick={()=>setMuted(pondAudio.toggle())}>{muted?'♪̸':'♪'}</button></header>{actionError&&<div className="alert" role="alert">{actionError}</div>}
    <PondCanvasV11 objects={state.objects} progress={progress} misses={state.misses} assisted={assisted} onCatch={catchObject} onMiss={miss}/>
    <div className="game-tip">Kéo lưỡi câu đến gần mục tiêu · {state.misses>=3?'Cửa sổ timing đã được nới rộng':''}</div>
    {state.misses>=3&&!assisted&&<button className="assist" onClick={()=>setAssisted(true)}>Bật hỗ trợ câu</button>}
    <button className="inventory journal-button" onClick={()=>setJournalOpen(true)}><span>▤</span> NHẬT KÝ <b>{state.catches.length}</b></button>
    {journalOpen&&<FishingJournal catches={state.catches} onClose={()=>setJournalOpen(false)}/>} 
    {state.screen==='reveal'&&last&&<Reveal record={last} onContinue={continueAfterReveal}/>}</main>
}

export function App(){
  const {path,go}=useRoute(),demoEnabled=(import.meta.env.VITE_DEMO_ENABLED??'true')==='true'
  const route=useMemo(()=>path.split('/').filter(Boolean),[path])
  if(route[0]==='admin')return <Admin/>
  if(route[0]==='demo')return <GiftGame/>
  if(route[0]==='g'){
    if(isDemo&&route[1]===demoStore.token)return <GiftGame/>
    if(!isDemo&&route[1])return <GiftGame token={route[1]}/>
    return <main className="screen centered"><PondBackdrop/><ModalCard><h1>Không tìm thấy thư mời</h1><p>Gift link không tồn tại, đã hết hiệu lực hoặc đã được thu hồi.</p><button className="ghost" onClick={()=>go('/')}>Trở về bờ hồ</button></ModalCard></main>
  }
  return <Home demoEnabled={demoEnabled} onDemo={()=>go('/demo')}/>
}
