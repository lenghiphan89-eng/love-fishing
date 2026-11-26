import { createClient } from '@supabase/supabase-js'
import type { GameState } from '../domain/types'

const mode = import.meta.env.VITE_APP_MODE ?? 'demo'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const isDemo = mode === 'demo'
export const supabase = !isDemo && url && key ? createClient(url,key,{ auth:{ persistSession:true,autoRefreshToken:true } }) : null

async function invoke<T>(name:string, body:unknown):Promise<T> {
  if (!supabase) throw new Error('PRODUCTION_BACKEND_REQUIRED')
  const { data,error }=await supabase.functions.invoke(name,{body:body as Record<string,unknown>})
  if(error) throw new Error(error.message)
  return data as T
}

export const playerApi = {
  openGift:(token:string)=>invoke<GameState>('gift-api',{action:'open',token}),
  start:(token:string)=>invoke<GameState>('gift-api',{action:'start',token}),
  catch:(token:string,objectId:string,nonce:string,clientElapsedMs:number)=>invoke<GameState>('gift-api',{action:'catch',token,objectId,nonce,clientElapsedMs}),
  miss:(token:string)=>invoke<GameState>('gift-api',{action:'miss',token}),
  finalize:(token:string)=>invoke<GameState>('gift-api',{action:'finalize',token}),
  payout:(token:string)=>invoke<GameState>('gift-api',{action:'request-payout',token}),
}

export const adminApi = {
  create:(input:{recipientName:string;minReward:number;maxReward:number;finalMessage?:string;idempotencyKey:string})=>invoke<{giftId:string;token:string}>('admin-api',{action:'create',...input}),
  confirmPayout:(giftId:string)=>invoke<{ok:true}>('admin-api',{action:'confirm-payout',giftId}),
}
