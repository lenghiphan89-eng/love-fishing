import { describe, expect, test } from 'vitest'
import { giftProgress } from '../../src/domain/giftProgress'

describe('giftProgress', () => {
  test('shows a new unopened gift at zero percent', () => {
    expect(giftProgress('unopened')).toEqual({
      played: 0,
      total: 7,
      remaining: 7,
      percent: 0,
      label: 'Chưa bắt đầu',
    })
  })

  test('counts both successful catches and misses', () => {
    expect(giftProgress('playing', { caught_count: 3, misses: 1, remaining_turns: 3 })).toEqual({
      played: 4,
      total: 7,
      remaining: 3,
      percent: 57,
      label: 'Đang chơi',
    })
  })

  test('includes awarded bonus turns in the actual total', () => {
    expect(giftProgress('playing', { caught_count: 5, misses: 1, remaining_turns: 2 })).toEqual({
      played: 6,
      total: 8,
      remaining: 2,
      percent: 75,
      label: 'Gần hoàn thành',
    })
  })

  test('uses the authoritative gift status for completion', () => {
    expect(giftProgress('payout_requested', { caught_count: 5, misses: 2, remaining_turns: 0 })).toMatchObject({
      percent: 100,
      label: 'Đã hoàn thành',
    })
  })
})
