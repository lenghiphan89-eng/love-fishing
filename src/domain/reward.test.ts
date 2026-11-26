import { describe, expect, it } from 'vitest'
import { ITEMS } from './items'
import { finalizeReward, planWaveRewards } from './reward'

function seeded(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
}

describe('reward budget invariants', () => {
  it('keeps 10,000 simulated outcomes within budget', () => {
    const budgets = [[0,0], [100,100], [300_000,300_000], [10_000,10_777], [300_000,500_000], [1_000_000,8_000_000]]
    for (let run = 0; run < 10_000; run++) {
      const [min,max] = budgets[run % budgets.length]
      const random = seeded(run + 17)
      const objects = ITEMS.slice(0, 12).map((item,index) => ({ id:`${run}-${index}`, item }))
      const plan = planWaveRewards(objects, min, max, random)
      const chosen = objects.filter(() => random() > .45)
      const caught = chosen.reduce((sum,o) => sum + plan.values[o.id], 0)
      const result = finalizeReward(caught, min, max)
      expect(result.finalReward).toBeGreaterThanOrEqual(min)
      expect(result.finalReward).toBeLessThanOrEqual(max)
      expect(Number.isInteger(result.finalReward)).toBe(true)
    }
  })

  it('rejects invalid budgets and over-spend', () => {
    expect(() => planWaveRewards([], 2, 1)).toThrow('INVALID_BUDGET')
    expect(() => finalizeReward(501, 300, 500)).toThrow('BUDGET_EXCEEDED')
  })
})
