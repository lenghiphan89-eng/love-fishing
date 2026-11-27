import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders,error,json,sha256 } from '../_shared/http.ts'

type Body={action:string;token?:string;objectId?:string;nonce?:string;clientElapsedMs?:number}
const allowed=new Set(['open','start','state','catch','miss','finalize','request-payout'])
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders})
  const requestId=crypto.randomUUID()
  if(req.method!=='POST')return error('METHOD_NOT_ALLOWED',405,requestId)
  try{
    const body=await req.json() as Body
    if(!allowed.has(body.action)||!body.token||body.token.length<32||body.token.length>128)return error('VALIDATION_ERROR',400,requestId)
    const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}})
    const hash=await sha256(body.token)
    const {data:gift,error:giftError}=await db.from('gifts').select('id,recipient_name,status,final_message,opened_at,revoked_at').eq('token_hash',hash).maybeSingle()
    if(giftError)throw giftError
    if(!gift)return error('GIFT_NOT_FOUND',404,requestId)
    if(gift.revoked_at)return error('GIFT_REVOKED',410,requestId)
    const {data:withinLimit,error:rateError}=await db.rpc('consume_gift_rate_limit',{p_token_hash:hash,p_limit:120})
    if(rateError)throw rateError
    if(!withinLimit)return error('RATE_LIMITED',429,requestId)
    if(body.action==='open'&&!gift.opened_at){const {error:openError}=await db.from('gifts').update({opened_at:new Date().toISOString()}).eq('id',gift.id).is('opened_at',null);if(openError)throw openError}
    const {data:session,error:sessionError}=await db.from('game_sessions').select('*').eq('gift_id',gift.id).maybeSingle()
    if(sessionError)throw sessionError
    if(!session)return error('SESSION_NOT_FOUND',409,requestId)
    if((body.action==='open'||body.action==='state')&&session.remaining_turns===0&&session.final_reward===null){
      const {error:recoveryError}=await db.rpc('finalize_session_atomic',{p_session:session.id})
      if(recoveryError)throw recoveryError
    }
    if(body.action==='start'){
      const {error:startError}=await db.from('gifts').update({status:'playing',opened_at:gift.opened_at??new Date().toISOString()}).eq('id',gift.id).eq('status','unopened');if(startError)throw startError
    }
    if(body.action==='miss'){const {error:missError}=await db.from('game_sessions').update({misses:session.misses+1,session_version:session.session_version+1,last_action_at:new Date().toISOString()}).eq('id',session.id).eq('session_version',session.session_version);if(missError)throw missError}
    if(body.action==='catch'){
      if(!body.objectId||!body.nonce||!Number.isInteger(body.clientElapsedMs))return error('VALIDATION_ERROR',400,requestId)
      const {error:catchError}=await db.rpc('catch_object_atomic',{p_session:session.id,p_object:body.objectId,p_nonce:body.nonce,p_elapsed:body.clientElapsedMs})
      if(catchError){const code=catchError.message.includes('REPLAY')?'REQUEST_REPLAY':'INVALID_CATCH';return error(code,409,requestId)}
    }
    if(body.action==='finalize'){
      const {error:finalError}=await db.rpc('finalize_session_atomic',{p_session:session.id})
      if(finalError)return error('CANNOT_FINALIZE',409,requestId)
    }
    if(body.action==='request-payout'){
      if(session.final_reward===null)return error('GAME_NOT_COMPLETED',409,requestId)
      const {error:sessionPayoutError}=await db.from('game_sessions').update({status:'payout_requested'}).eq('id',session.id).eq('status','completed');if(sessionPayoutError)throw sessionPayoutError
      const {error:giftPayoutError}=await db.from('gifts').update({status:'payout_requested',payout_requested_at:new Date().toISOString()}).eq('id',gift.id).eq('status','completed');if(giftPayoutError)throw giftPayoutError
    }
    const [freshResult,freshGiftResult,objectsResult,catchesResult]=await Promise.all([
      db.from('game_sessions').select('id,status,session_version,remaining_turns,bonus_turns,caught_count,misses,catch_total,sponsor_bonus,final_reward,completed_at').eq('id',session.id).single(),
      db.from('gifts').select('id,recipient_name,status,final_message,payout_requested_at,paid_at').eq('id',gift.id).single(),
      db.from('object_instances').select('id,kind,category,x,y,bonus_turn,caught_at,reward_amount').eq('session_id',session.id),
      db.from('reward_ledger').select('object_id,amount,created_at').eq('session_id',session.id).eq('entry_type','catch'),
    ])
    for(const result of [freshResult,freshGiftResult,objectsResult,catchesResult])if(result.error)throw result.error
    const fresh=freshResult.data,freshGift=freshGiftResult.data,objects=objectsResult.data,catches=catchesResult.data
    const revealed=new Map((catches??[]).map(c=>[c.object_id,c]))
    const records=(objects??[]).filter(o=>o.caught_at).map(o=>({objectId:o.id,kind:o.kind,name:o.kind,category:o.category,reward:revealed.get(o.id)?.amount??0,caughtAt:o.caught_at})).sort((a,b)=>a.caughtAt.localeCompare(b.caughtAt))
    const screen=body.action==='catch'?'reveal':freshGift.status==='paid'?'final':freshGift.status==='payout_requested'?'waiting':freshGift.status==='completed'?'summary':freshGift.status==='unopened'?'invite':'playing'
    return json({giftId:freshGift.id,recipientName:freshGift.recipient_name,status:freshGift.status,screen,remainingTurns:fresh.remaining_turns,bonusTurns:fresh.bonus_turns,misses:fresh.misses,catchTotal:fresh.catch_total,sponsorBonus:fresh.sponsor_bonus,finalReward:fresh.final_reward??0,catches:records,objects:(objects??[]).map(o=>({id:o.id,kind:o.kind,x:o.x,y:o.y,vx:20,phase:0,caught:!!o.caught_at,revealedReward:revealed.get(o.id)?.amount})),finalMessage:freshGift.status==='paid'?(freshGift.final_message??'Cứ dùng số tiền này để làm một điều khiến bạn vui.'):'',sessionVersion:fresh.session_version,payoutRequestedAt:freshGift.payout_requested_at,paidAt:freshGift.paid_at})
  }catch(cause){console.error(JSON.stringify({requestId,code:'INTERNAL_ERROR',message:cause instanceof Error?cause.message:'unknown'}));return error('INTERNAL_ERROR',500,requestId)}
})
