import { useCallback, useEffect, useMemo, useState } from 'react'
import { demoStore } from '../services/demoStore'
import { adminApi, isDemo, supabase } from '../services/api'
import type { GiftSummary } from '../domain/types'
import { giftProgress, type ProgressSession } from '../domain/giftProgress'
import { startAdminRefreshFallback } from './adminSync'
import './adminProgress.css'
const money=(n:number)=>new Intl.NumberFormat('vi-VN').format(n)+'đ'

function ProgressBar({status,session}:{status:GiftSummary['status'];session?:ProgressSession}){
  const progress=giftProgress(status,session)
  return <div className="gift-progress">
    <div className="progress-heading"><small>Tiến độ</small><b>{progress.label}</b></div>
    <div className="progress-track" role="progressbar" aria-label={`Tiến độ: ${progress.label}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}>
      <span style={{width:`${progress.percent}%`}}/>
    </div>
    <small>{progress.played}/{progress.total} lượt · còn {progress.remaining} lượt · {progress.percent}%</small>
  </div>
}

function ProductionAdmin(){
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[session,setSession]=useState(false),[error,setError]=useState(''),[rows,setRows]=useState<Array<Record<string,unknown>>>([])
  const [recipient,setRecipient]=useState(''),[min,setMin]=useState('300000'),[max,setMax]=useState('500000'),[message,setMessage]=useState(''),[newLink,setNewLink]=useState('')
  const refresh=useCallback(async(silent=false)=>{if(!supabase)return;const {data,error:e}=await supabase.from('gifts').select('id,recipient_name,min_reward,max_reward,status,created_at,opened_at,completed_at,payout_requested_at,paid_at,game_sessions(remaining_turns,caught_count,misses,catch_total,final_reward)').order('created_at',{ascending:false});if(e){if(!silent)setError(e.message)}else setRows((data??[]) as Array<Record<string,unknown>>)},[])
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
  const confirmPay=async(id:string)=>{if(!confirm('Bạn đã thực sự chuyển khoản đúng số tiền cho người nhận chưa?'))return;try{await adminApi.confirmPayout(id);await refresh()}catch(err){setError(err instanceof Error?err.message:'Không thể xác nhận')}}
  if(!session)return <main className="admin-shell login"><form className="admin-card" onSubmit={login}><p className="eyebrow">POND CONTROL ROOM</p><h1>Đăng nhập chủ hồ</h1><label>Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Mật khẩu<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p role="alert">{error}</p>}<button className="primary">Đăng nhập</button></form></main>
  return <main className="admin-shell"><header className="admin-header"><div><p className="eyebrow">LOVE FISHING</p><h1>POND CONTROL ROOM</h1></div><button className="ghost" onClick={()=>supabase?.auth.signOut().then(()=>setSession(false))}>Đăng xuất</button></header>{error&&<div className="alert" role="alert">{error}</div>}
    <section className="admin-grid"><form className="admin-card" onSubmit={create}><h2>Tạo hồ câu bí mật</h2><label>Tên người nhận<input value={recipient} maxLength={80} onChange={e=>setRecipient(e.target.value)} required/></label><label>Ngân sách tối thiểu<input type="number" min="0" step="100" value={min} onChange={e=>setMin(e.target.value)} required/></label><label>Ngân sách tối đa<input type="number" min="0" step="100" value={max} onChange={e=>setMax(e.target.value)} required/></label><label>Lời nhắn cuối<textarea value={message} maxLength={2000} onChange={e=>setMessage(e.target.value)}/></label><button className="primary">Tạo hồ câu bí mật</button>{newLink&&<div><label>Gift link chỉ hiển thị lần này<input readOnly value={newLink}/></label><button type="button" className="ghost" onClick={()=>navigator.clipboard.writeText(newLink).catch(()=>setError('Đã tạo gift. Không thể tự sao chép link.'))}>Sao chép link</button></div>}</form>
    <div className="admin-card grow"><div className="card-title"><h2>Gift</h2><button className="ghost" onClick={()=>void refresh()}>Làm mới</button></div>{rows.map(row=>{const games=(row.game_sessions as Array<Record<string,number>>|undefined)?.[0];return <article className="gift-row" key={String(row.id)}><div><b>{String(row.recipient_name)}</b><small>{money(Number(row.min_reward))} – {money(Number(row.max_reward))}</small></div><span className={`status ${row.status}`}>{String(row.status)}</span><ProgressBar status={row.status as GiftSummary['status']} session={games}/><div><small>Hiện tại</small><b>{money(games?.final_reward??games?.catch_total??0)}</b></div>{row.status==='payout_requested'&&<button className="primary small" onClick={()=>confirmPay(String(row.id))}>Xác nhận đã chuyển</button>}</article>})}</div></section></main>
}

export function Admin(){
  if(!isDemo)return <ProductionAdmin/>
  const [signed,setSigned]=useState(false),[version,setVersion]=useState(0),[copied,setCopied]=useState('')
  const gifts=useMemo(()=>demoStore.gifts(),[version])
  if(!signed)return <main className="admin-shell login"><section className="admin-card"><p className="eyebrow">POND CONTROL ROOM · DEMO</p><h1>Phòng quản lý hồ câu</h1><p>Đây là Admin mô phỏng. Production dùng Supabase Auth và chỉ tài khoản trong <code>admin_profiles</code> mới truy cập được.</p><button className="primary" onClick={()=>setSigned(true)}>Vào Admin demo</button></section></main>
  const pay=(gift:GiftSummary)=>{if(!confirm(`Bạn đã thực sự chuyển khoản ${money(gift.state?.finalReward||0)} cho người nhận chưa?\n\nTrong demo, thao tác này chỉ mô phỏng.`))return;demoStore.markPaid();setVersion(v=>v+1)}
  const reset=()=>{demoStore.reset();setVersion(v=>v+1)}
  const link=`${location.origin}/demo`
  const copy=async()=>{try{await navigator.clipboard.writeText(link);setCopied('Đã sao chép gift link.')}catch{setCopied('Đã tạo gift. Không thể tự sao chép link.')}}
  const stats=['unopened','playing','completed','payout_requested','paid'].map(s=>({s,n:gifts.filter(g=>g.status===s).length}))
  return <main className="admin-shell"><header className="admin-header"><div><p className="eyebrow">LOVE FISHING</p><h1>POND CONTROL ROOM</h1></div><button className="ghost" onClick={()=>setSigned(false)}>Đăng xuất</button></header>
    <div className="demo-ribbon">DEMO — KHÔNG CÓ NGHĨA VỤ THANH TOÁN THẬT</div>
    <section className="stats">{stats.map(x=><div key={x.s}><b>{x.n}</b><span>{({unopened:'Chưa mở',playing:'Đang chơi',completed:'Hoàn thành',payout_requested:'Chờ thanh toán',paid:'Đã thanh toán'} as Record<string,string>)[x.s]}</span></div>)}</section>
    {gifts.some(g=>g.status==='payout_requested')&&<div className="alert">Chủ hồ ơi, có người đang chờ tiền!</div>}
    <section className="admin-grid"><div className="admin-card"><h2>Tạo hồ câu bí mật</h2><label>Tên người nhận<input defaultValue="Iu dấu"/></label><label>Ngân sách tối thiểu<input value="300.000đ" readOnly/></label><label>Ngân sách tối đa<input value="500.000đ" readOnly/></label><label>Lời nhắn cuối<textarea defaultValue="Cứ dùng nó để làm một điều khiến bạn vui."/></label><button className="primary" onClick={copy}>Tạo / sao chép gift link</button>{copied&&<p role="status">{copied}</p>}</div>
    <div className="admin-card grow"><div className="card-title"><h2>Gift gần đây</h2><button className="ghost" onClick={reset}>Làm mới demo</button></div>{gifts.map(g=><article className="gift-row" key={g.id}><div><b>{g.recipientName}</b><small>{money(g.minReward)} – {money(g.maxReward)}</small></div><span className={`status ${g.status}`}>{g.status}</span><ProgressBar status={g.status} session={g.state?{remaining_turns:g.state.remainingTurns,caught_count:g.state.catches.length,misses:g.state.misses}:undefined}/><div><small>Hiện tại</small><b>{money(g.state?.finalReward||g.state?.catchTotal||0)}</b></div>{g.status==='payout_requested'&&<button className="primary small" onClick={()=>pay(g)}>Xác nhận đã chuyển</button>}</article>)}</div></section>
  </main>
}
