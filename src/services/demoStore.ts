import { ITEMS } from '../domain/items'
import { finalizeReward, planWaveRewards } from '../domain/reward'
import type { CatchRecord, GameState, GiftSummary, PondObject } from '../domain/types'

const STORAGE = 'love-fishing-demo-v1'
const TOKEN = 'demo-pond'

const makeObjects = (): PondObject[] => ITEMS.map((item, index) => ({
  id: `demo-object-${index}`,
  kind: item.kind,
  x: 70 + ((index * 137) % 830),
  y: .18 + ((index * 83) % 68) / 100,
  vx: index % 2 ? item.speed : -item.speed,
  phase: index * .71,
  caught: false,
}))

function initialState(): GameState {
  return { giftId:'demo-gift', recipientName:'Iu dấu', status:'unopened', screen:'invite', remainingTurns:7, bonusTurns:0, misses:0, catchTotal:0, sponsorBonus:0, finalReward:0, catches:[], objects:makeObjects(), finalMessage:'Không cần dùng số tiền này để mua gì cho mình đâu. Cứ dùng nó để làm một điều khiến bạn vui. Mình cũng sẽ vui vì điều đó.', sessionVersion:1 }
}

function read(): GameState {
  try { return JSON.parse(localStorage.getItem(STORAGE) || '') as GameState } catch { return initialState() }
}
function write(state: GameState) { localStorage.setItem(STORAGE, JSON.stringify(state)); return structuredClone(state) }

const rewardPlan = (() => {
  const objects = makeObjects().map(o => ({ id:o.id, item:ITEMS.find(i => i.kind === o.kind)! }))
  return planWaveRewards(objects, 300_000, 500_000, (() => { let n=42; return () => ((n=(n*1664525+1013904223)>>>0)/4294967296) })()).values
})()

export const demoStore = {
  token: TOKEN,
  getState: () => read(),
  start(screen: GameState['screen'] = 'tutorial') { const s=read(); s.status='playing'; s.screen=screen; s.sessionVersion++; return write(s) },
  setScreen(screen: GameState['screen']) { const s=read(); s.screen=screen; s.sessionVersion++; return write(s) },
  miss() { const s=read(); s.misses++; s.sessionVersion++; return write(s) },
  catch(objectId: string): GameState {
    const s=read(); const object=s.objects.find(o=>o.id===objectId)
    if (!object || object.caught || s.remainingTurns <= 0) throw new Error('INVALID_CATCH')
    const item=ITEMS.find(i=>i.kind===object.kind)!
    object.caught=true; object.revealedReward=rewardPlan[objectId] ?? 0
    const record: CatchRecord={ objectId, kind:item.kind, name:item.name, category:item.category, reward:object.revealedReward, caughtAt:new Date().toISOString() }
    s.catches.push(record); s.catchTotal+=record.reward; s.remainingTurns--
    if (item.bonusTurn && s.bonusTurns < 2) { s.bonusTurns++; s.remainingTurns++ }
    s.screen='reveal'; s.sessionVersion++
    return write(s)
  },
  finalize() { const s=read(); const result=finalizeReward(s.catchTotal,300_000,500_000); Object.assign(s,result); s.status='completed'; s.screen='secret'; s.sessionVersion++; return write(s) },
  requestPayout() { const s=read(); if (!s.finalReward) throw new Error('NOT_FINALIZED'); s.status='payout_requested'; s.screen='waiting'; s.payoutRequestedAt=new Date().toISOString(); s.sessionVersion++; return write(s) },
  markPaid() { const s=read(); s.status='paid'; s.screen='final'; s.paidAt=new Date().toISOString(); s.sessionVersion++; return write(s) },
  reset() { const s=initialState(); write(s); return s },
  gifts(): GiftSummary[] { const s=read(); return [{ id:s.giftId, recipientName:s.recipientName, minReward:300_000, maxReward:500_000, status:s.status, createdAt:new Date().toISOString(), state:s, token:TOKEN }] },
}
