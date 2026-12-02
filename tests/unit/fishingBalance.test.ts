import { describe, expect, it } from 'vitest'
import { BITE_TIMEOUT_MS, fishingTargetGeometry, STRIKE_WINDOW_MS } from '../../src/game/fishingBalance'

describe('fishing balance', () => {
  it('keeps the mobile hitbox proportional to the smaller target art', () => {
    const desktop = fishingTargetGeometry(false)
    const mobile = fishingTargetGeometry(true)
    expect(mobile.scale).toBe(0.72)
    expect(mobile.biteRadius).toBeCloseTo(desktop.biteRadius * mobile.scale)
    expect(mobile.nearRadius).toBeCloseTo(desktop.nearRadius * mobile.scale)
  })

  it('uses one consistent timing window without automatic assistance', () => {
    expect(STRIKE_WINDOW_MS).toBe(920)
    expect(BITE_TIMEOUT_MS).toBe(1050)
  })
})
