import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders,error,json,randomToken,sha256 } from '../_shared/http.ts'

type Body={action:string;recipientName?:string;minReward?:number;maxReward?:number;finalMessage?:string;idempotencyKey?:string;giftId?:string}
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders})
  const requestId=crypto.randomUUID()
  try{
    const auth=req.headers.get('Authorization');if(!auth)return error('ADMIN_NOT_SIGNED_IN',401,requestId)
    const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}})
    const userClient=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:auth}}})
    const {data:{user}}=await userClient.auth.getUser();if(!user)return error('ADMIN_NOT_SIGNED_IN',401,requestId)
    const {data:profile}=await db.from('admin_profiles').select('user_id').eq('user_id',user.id).maybeSingle();if(!profile)return error('ADMIN_FORBIDDEN',403,requestId)
    const body=await req.json() as Body
    if(body.action==='create'){
      if(!body.recipientName||body.recipientName.length>80||!Number.isInteger(body.minReward)||!Number.isInteger(body.maxReward)||body.minReward!<0||body.maxReward!<body.minReward!||!body.idempotencyKey)return error('VALIDATION_ERROR',400,requestId)
      const {data:prior}=await db.from('idempotency_keys').select('response').eq('owner_id',user.id).eq('key',body.idempotencyKey).eq('operation','create-gift').maybeSingle();if(prior)return json(prior.response)
      const token=randomToken(),tokenHash=await sha256(token)
      const {data:gift,error:giftError}=await db.from('gifts').insert({owner_id:user.id,token_hash:tokenHash,recipient_name:body.recipientName,min_reward:body.minReward,max_reward:body.maxReward,final_message:body.finalMessage||null}).select('id').single();if(giftError)throw giftError
      const sessionCredential=await sha256(randomToken())
      const {data:session,error:sessionError}=await db.from('game_sessions').insert({gift_id:gift.id,credential_hash:sessionCredential}).select('id').single();if(sessionError)throw sessionError
      const kinds=['goldfish','tycoon','puffer','slipper','boot','duck','bottle','chest','heart','accountant-crab','invoice','gossip','actor','spy','wallet','soda','overtime','sunken-star']
      const weights=[4,8,2,0,0,0,0,10,4,3,5,1,2,1,7,1,4,7],sum=weights.reduce((a,b)=>a+b,0);let allocated=0
      const target=body.minReward!+crypto.getRandomValues(new Uint32Array(1))[0]%(body.maxReward!-body.minReward!+1)
      const objects=kinds.map((kind,i)=>{let amount=weights[i]?Math.floor(target*weights[i]/sum/100)*100:0;if(i===17)amount=Math.max(0,target-allocated);allocated+=amount;return{session_id:session.id,wave:1,kind,category:['slipper','boot','soda'].includes(kind)?'oddity':kind==='duck'?'bonus':['chest','wallet','sunken-star','invoice'].includes(kind)?'treasure':'fish',x:60+(i*137)%880,y:.18+((i*83)%68)/100,reward_amount:amount,bonus_turn:kind==='duck'}})
      const {error:objectsError}=await db.from('object_instances').insert(objects);if(objectsError)throw objectsError
      const response={giftId:gift.id,token}
      const {error:idempotencyError}=await db.from('idempotency_keys').insert({owner_id:user.id,key:body.idempotencyKey,operation:'create-gift',response});if(idempotencyError)throw idempotencyError
      const {error:auditError}=await db.from('audit_events').insert({gift_id:gift.id,actor_id:user.id,event_type:'gift_created'});if(auditError)throw auditError
      return json(response,201)
    }
    if(body.action==='confirm-payout'){
      if(!body.giftId)return error('VALIDATION_ERROR',400,requestId)
      const {data:gift}=await db.from('gifts').select('id,status').eq('id',body.giftId).eq('owner_id',user.id).maybeSingle();if(!gift)return error('GIFT_NOT_FOUND',404,requestId)
      if(gift.status==='paid')return error('PAYOUT_ALREADY_CONFIRMED',409,requestId)
      if(gift.status!=='payout_requested')return error('PAYOUT_NOT_REQUESTED',409,requestId)
      await db.from('gifts').update({status:'paid',paid_at:new Date().toISOString(),paid_by:user.id}).eq('id',gift.id).eq('status','payout_requested')
      await db.from('game_sessions').update({status:'paid'}).eq('gift_id',gift.id).eq('status','payout_requested')
      await db.from('audit_events').insert({gift_id:gift.id,actor_id:user.id,event_type:'payout_confirmed'})
      return json({ok:true})
    }
    return error('VALIDATION_ERROR',400,requestId)
  }catch(cause){console.error(JSON.stringify({requestId,code:'INTERNAL_ERROR',message:cause instanceof Error?cause.message:'unknown'}));return error('INTERNAL_ERROR',500,requestId)}
})
