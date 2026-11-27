export type GiftStatus='unopened'|'playing'|'completed'|'payout_requested'|'paid'|'revoked'
export type PlayerScreen='invite'|'playing'|'reveal'|'summary'|'waiting'|'final'

export const shouldRecoverCompletedSession=(action:string,remainingTurns:number,finalReward:number|null)=>
  (action==='open'||action==='state')&&remainingTurns===0&&finalReward===null

export const playerScreen=(action:string,status:GiftStatus):PlayerScreen=>{
  if(action==='catch')return 'reveal'
  if(status==='paid')return 'final'
  if(status==='payout_requested')return 'waiting'
  if(status==='completed')return 'summary'
  if(status==='unopened')return 'invite'
  return 'playing'
}
