import { describe, expect, it } from 'vitest'
import { worldViewport } from '../../src/game/canvasViewport'

describe('worldViewport', () => {
  it('returns the full world when cover cropping is disabled', () => {
    expect(worldViewport(390, 844, 1280, 720, false)).toEqual({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    })
  })

  it('calculates the centered visible slice on a portrait phone', () => {
    const viewport = worldViewport(390, 844, 1280, 720, true)
    expect(viewport.height).toBeCloseTo(720)
    expect(viewport.width).toBeCloseTo(332.7, 1)
    expect(viewport.left).toBeCloseTo(473.6, 1)
    expect(viewport.top).toBeCloseTo(0)
  })
})
