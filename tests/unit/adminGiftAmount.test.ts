import { describe, expect, it } from 'vitest'
import { adminGiftAmount } from '../../src/components/adminGiftAmount'

describe('adminGiftAmount', () => {
  it('reads the one-to-one Supabase relation returned as an object', () => {
    expect(adminGiftAmount({ final_reward: 300000, catch_total: 116800 })).toBe(300000)
  })

  it('falls back to catch total before finalization', () => {
    expect(adminGiftAmount({ final_reward: null, catch_total: 116800 })).toBe(116800)
  })

  it('remains compatible with an array-shaped relation', () => {
    expect(adminGiftAmount([{ final_reward: '500000', catch_total: '225000' }])).toBe(500000)
  })
})
