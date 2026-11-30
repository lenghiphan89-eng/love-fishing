import type { GiftStatus } from './types'

const BASE_TURNS = 7

export interface ProgressSession {
  remaining_turns?: number
  caught_count?: number
  misses?: number
}

export interface GiftProgress {
  played: number
  total: number
  remaining: number
  percent: number
  label: 'Chưa bắt đầu' | 'Đang chơi' | 'Gần hoàn thành' | 'Đã hoàn thành' | 'Đã thu hồi'
}

const completedStatuses: GiftStatus[] = ['completed', 'payout_requested', 'paid']

export function giftProgress(status: GiftStatus, session?: ProgressSession): GiftProgress {
  const caught = Math.max(0, session?.caught_count ?? 0)
  const misses = Math.max(0, session?.misses ?? 0)
  const remaining = Math.max(0, session?.remaining_turns ?? (session ? 0 : BASE_TURNS))
  const played = caught + misses
  const total = Math.max(BASE_TURNS, played + remaining)
  const isCompleted = completedStatuses.includes(status)
  const percent = isCompleted ? 100 : Math.min(100, Math.round((played / total) * 100))

  let label: GiftProgress['label'] = 'Đang chơi'
  if (status === 'revoked') label = 'Đã thu hồi'
  else if (isCompleted) label = 'Đã hoàn thành'
  else if (!session || (played === 0 && status === 'unopened')) label = 'Chưa bắt đầu'
  else if (remaining <= 2) label = 'Gần hoàn thành'

  return { played, total, remaining, percent, label }
}
