export type GiftStatus = 'unopened' | 'playing' | 'completed' | 'payout_requested' | 'paid' | 'revoked'
export type ItemCategory = 'fish' | 'treasure' | 'oddity' | 'letter' | 'bonus' | 'clue'
export type Screen = 'invite' | 'tutorial' | 'playing' | 'reveal' | 'secret' | 'summary' | 'waiting' | 'final'

export interface ItemDefinition {
  kind: string
  name: string
  category: ItemCategory
  color: string
  accent: string
  shape: 'fish' | 'puffer' | 'crab' | 'chest' | 'boot' | 'bottle' | 'duck' | 'heart' | 'star' | 'can' | 'wallet'
  speed: number
  depth: [number, number]
  difficulty: number
  rewardWeight: number
  dialogue: string[]
  bonusTurn?: boolean
}

export interface PondObject {
  id: string
  kind: string
  x: number
  y: number
  vx: number
  phase: number
  caught: boolean
  revealedReward?: number
}

export interface CatchRecord {
  objectId: string
  kind: string
  name: string
  category: ItemCategory
  reward: number
  caughtAt: string
}

export interface GameState {
  giftId: string
  recipientName: string
  status: GiftStatus
  screen: Screen
  remainingTurns: number
  bonusTurns: number
  misses: number
  catchTotal: number
  sponsorBonus: number
  finalReward: number
  catches: CatchRecord[]
  objects: PondObject[]
  finalMessage: string
  sessionVersion: number
  payoutRequestedAt?: string
  paidAt?: string
}

export interface GiftSummary {
  id: string
  recipientName: string
  minReward: number
  maxReward: number
  status: GiftStatus
  createdAt: string
  state?: GameState
  token?: string
}
