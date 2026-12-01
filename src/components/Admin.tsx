import { useCallback, useEffect, useMemo, useState } from 'react'
import { demoStore } from '../services/demoStore'
import { adminApi, isDemo, supabase } from '../services/api'
import type { GiftSummary } from '../domain/types'
import { startAdminRefreshFallback } from './adminSync'
import { CopyLinkButton } from './CopyLinkButton'
import { PayoutConfirmModal } from './PayoutConfirmModal'
import { adminGiftAmount } from './adminGiftAmount'
import './adminList.css'
const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

function ProductionAdmin(){
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[session,setSession]=useState(false),[error,setError]=useState(''),[rows,setRows]=useState<Array<Record<string,unknown>>>([])
  const [recipient,setRecipient]=useState(''),[min,setMin]=useState('300000'),[max,setMax]=useState('500000'),[message,setMessage]=useState('Cứ dùng nó để làm một điều khiến bạn vui.'),[newLink,setNewLink]=useState('')
  const [pendingPayout,setPendingPayout]=useState<{id:string;recipient:string;amount:number}|null>(null),[confirming,setConfirming]=useState(false)
  const refresh=useCallback(async(silent=false)=>{if(!supabase)return;const {data,error:e}=await supabase.from('gifts').select('id,recipient_name,min_reward,max_reward,status,created_at,opened_at,completed_at,payout_requested_at,paid_at,game_sessions(catch_total,final_reward)').order('created_at',{ascending:false});if(e){if(!silent)setError(e.message)}else setRows((data??[]) as Array<Record<string,unknown>>)},[])
  useEffect(()=>{void supabase?.auth.getSession().then(({data})=>{if(data.session){setSession(true);void refresh()}})},[refresh])
  useEffect(()=>{
    const client=supabase
    if(!session||!client)return
    const sync=()=>{if(document.visibilityState==='visible')void refresh(true)}
    const stopFallback=startAdminRefreshFallback(sync)
    const channel=client.channel('admin-live-progress')
      .on('postgres_changes',{event:'*',schema:'public',table:'game_sessions'},sync)
      .on('postgres_changes',{event:'*',schema:'public',table:'gifts'},sync)
      .subscribe()
    return()=>{stopFallback();void client.removeChannel(channel)}
  },[session,refresh])
  const login=async(e:React.FormEvent)=>{e.preventDefault();setError('');if(!supabase)return setError('Production backend chưa được cấu hình.');const {error:e2}=await supabase.auth.signInWithPassword({email,password});setPassword('');if(e2)return setError('Đăng nhập không thành công.');const {data:profile}=await supabase.from('admin_profiles').select('user_id').maybeSingle();if(!profile){await supabase.auth.signOut();return setError('Tài khoản này không có quyền Admin.')}setSession(true);void refresh()}
  const create=async(e:React.FormEvent)=>{e.preventDefault();setError('');try{const result=await adminApi.create({recipientName:recipient,minReward:Number(min),maxReward:Number(max),finalMessage:message,idempotencyKey:crypto.randomUUID()});const link=`${location.origin}/g/${result.token}`;setNewLink(link);await refresh()}catch(err){setError(err instanceof Error?err.message:'Không thể tạo gift')}}
  const confirmPay=async()=>{if(!pendingPayout||confirming)return;setConfirming(true);try{await adminApi.confirmPayout(pendingPayout.id);setPendingPayout(null);await refresh()}catch(err){setError(err instanceof Error?err.message:'Không thể xác nhận')}finally{setConfirming(false)}}
  if(!session)return <main className="admin-shell login"><form className="admin-card" onSubmit={login}><p className="eyebrow">POND CONTROL ROOM</p><h1>Đăng nhập chủ hồ</h1><label>Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Mật khẩu<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p role="alert">{error}</p>}<button className="primary">Đăng nhập</button></form></main>
  return <main className="admin-shell"><header className="admin-header"><div><p className="eyebrow">LOVE FISHING</p><h1>POND CONTROL ROOM</h1></div><button className="ghost" onClick={()=>supabase?.auth.signOut().then(()=>setSession(false))}>Đăng xuất</button></header>{error&&<div className="alert" role="alert">{error}</div>}
    <section className="admin-grid"><form className="admin-card" onSubmit={create}><h2>Tạo hồ câu bí mật</h2><label>Tên người nhận<input value={recipient} maxLength={80} onChange={e=>setRecipient(e.target.value)} required/></label><label>Ngân sách tối thiểu<input type="number" min="0" step="100" value={min} onChange={e=>setMin(e.target.value)} required/></label><label>Ngân sách tối đa<input type="number" min="0" step="100" value={max} onChange={e=>setMax(e.target.value)} required/></label><label>Lời nhắn cuối<textarea value={message} maxLength={2000} onChange={e=>setMessage(e.target.value)}/></label><button className="primary">Tạo hồ câu bí mật</button>{newLink&&<div><label>Gift link chỉ hiển thị lần này<input readOnly value={newLink}/></label><CopyLinkButton value={newLink} onError={()=>setError('Đã tạo gift. Không thể tự sao chép link.')}/></div>}</form>
    <div className="admin-card grow gift-list-card"><div className="card-title"><h2>Gift</h2><button className="ghost" onClick={()=>void refresh()}>Làm mới</button></div><div className="gift-list-scroll">{rows.map(row=>{const amount=adminGiftAmount(row.game_sessions);return <article className="gift-row" key={String(row.id)}><div><b>{String(row.recipient_name)}</b><small>{money(Number(row.min_reward))} – {money(Number(row.max_reward))}</small></div><span className={`status ${row.status}`}>{String(row.status)}</span><div><small>Hiện tại</small><b>{money(amount)}</b></div>{row.status==='payout_requested'&&<button className="primary small" onClick={()=>setPendingPayout({id:String(row.id),recipient:String(row.recipient_name),amount})}>Xác nhận đã chuyển</button>}</article>})}</div></div></section>{pendingPayout&&<PayoutConfirmModal recipient={pendingPayout.recipient} amount={pendingPayout.amount} loading={confirming} onCancel={()=>setPendingPayout(null)} onConfirm={confirmPay}/>}</main>
}

export function Admin(){
  if(!isDemo)return <ProductionAdmin/>
  const [signed,setSigned]=useState(false),[version,setVersion]=useState(0),[copied,setCopied]=useState(''),[pendingGift,setPendingGift]=useState<GiftSummary|null>(null)
  const gifts=useMemo(()=>demoStore.gifts(),[version])
  if(!signed)return <main className="admin-shell login"><section className="admin-card"><p className="eyebrow">POND CONTROL ROOM · DEMO</p><h1>Phòng quản lý hồ câu</h1><p>Đây là Admin mô phỏng. Production dùng Supabase Auth và chỉ tài khoản trong <code>admin_profiles</code> mới truy cập được.</p><button className="primary" onClick={()=>setSigned(true)}>Vào Admin demo</button></section></main>
  const pay=()=>{demoStore.markPaid();setPendingGift(null);setVersion(v=>v+1)}
  const reset=()=>{demoStore.reset();setVersion(v=>v+1)}
  const link=`${location.origin}/demo`
  const copy=async()=>{try{await navigator.clipboard.writeText(link);setCopied('Đã sao chép gift link.')}catch{setCopied('Đã tạo gift. Không thể tự sao chép link.')}}
  const stats=['unopened','playing','completed','payout_requested','paid'].map(s=>({s,n:gifts.filter(g=>g.status===s).length}))
  return <main className="admin-shell"><header className="admin-header"><div><p className="eyebrow">LOVE FISHING</p><h1>POND CONTROL ROOM</h1></div><button className="ghost" onClick={()=>setSigned(false)}>Đăng xuất</button></header>
    <div className="demo-ribbon">DEMO — KHÔNG CÓ NGHĨA VỤ THANH TOÁN THẬT</div>
    <section className="stats">{stats.map(x=><div key={x.s}><b>{x.n}</b><span>{({unopened:'Chưa mở',playing:'Đang chơi',completed:'Hoàn thành',payout_requested:'Chờ thanh toán',paid:'Đã thanh toán'} as Record<string,string>)[x.s]}</span></div>)}</section>
    {gifts.some(g=>g.status==='payout_requested')&&<div className="alert">Chủ hồ ơi, có người đang chờ tiền!</div>}
    <section className="admin-grid"><div className="admin-card"><h2>Tạo hồ câu bí mật</h2><label>Tên người nhận<input defaultValue="Iu dấu"/></label><label>Ngân sách tối thiểu<input value="300.000đ" readOnly/></label><label>Ngân sách tối đa<input value="500.000đ" readOnly/></label><label>Lời nhắn cuối<textarea defaultValue="Cứ dùng nó để làm một điều khiến bạn vui."/></label><button className="primary" onClick={copy}>Tạo / sao chép gift link</button>{copied&&<p role="status">{copied}</p>}</div>
    <div className="admin-card grow gift-list-card"><div className="card-title"><h2>Gift gần đây</h2><button className="ghost" onClick={reset}>Làm mới demo</button></div><div className="gift-list-scroll">{gifts.map(g=><article className="gift-row" key={g.id}><div><b>{g.recipientName}</b><small>{money(g.minReward)} – {money(g.maxReward)}</small></div><span className={`status ${g.status}`}>{g.status}</span><div><small>Hiện tại</small><b>{money(g.state?.finalReward||g.state?.catchTotal||0)}</b></div>{g.status==='payout_requested'&&<button className="primary small" onClick={()=>setPendingGift(g)}>Xác nhận đã chuyển</button>}</article>)}</div></div></section>
    {pendingGift&&<PayoutConfirmModal recipient={pendingGift.recipientName} amount={pendingGift.state?.finalReward||0} loading={false} onCancel={()=>setPendingGift(null)} onConfirm={pay}/>}
  </main>
}
