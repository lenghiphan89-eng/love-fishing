import type { ItemDefinition } from './types'

export interface RewardPlan { values: Record<string, number>; targetTotal: number }

const round100 = (value: number) => Math.floor(value / 100) * 100

/**
 * Builds server-side reservations for one wave. Values are decided before a
 * player chooses an object, and every possible catch order stays <= maximum.
 */
export function planWaveRewards(
  objects: Array<{ id: string; item: ItemDefinition }>,
  min: number,
  max: number,
  random: () => number = Math.random,
): RewardPlan {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < min) throw new Error('INVALID_BUDGET')
  const targetTotal = min === max ? min : min + Math.floor(random() * (max - min + 1))
  const moneyObjects = objects.filter(o => o.item.rewardWeight > 0)
  const weightSum = moneyObjects.reduce((sum, o) => sum + o.item.rewardWeight, 0)
  const values: Record<string, number> = Object.fromEntries(objects.map(o => [o.id, 0]))
  let allocated = 0
  moneyObjects.forEach((object, index) => {
    const isLast = index === moneyObjects.length - 1
    const raw = isLast ? targetTotal - allocated : round100(targetTotal * object.item.rewardWeight / weightSum * (.72 + random() * .56))
    const remaining = targetTotal - allocated
    const amount = Math.max(0, Math.min(raw, remaining))
    values[object.id] = amount
    allocated += amount
  })
  return { values, targetTotal }
}

export function finalizeReward(catchTotal: number, min: number, max: number) {
  if (catchTotal > max) throw new Error('BUDGET_EXCEEDED')
  const sponsorBonus = Math.max(0, min - catchTotal)
  return { catchTotal, sponsorBonus, finalReward: catchTotal + sponsorBonus }
}
