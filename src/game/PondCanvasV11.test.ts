import { describe, expect, it, vi } from 'vitest'
import { scheduleCaughtObject } from './catchDelivery'

describe('PondCanvasV11 catch delivery',()=>{
  it('keeps the caught object id stable until the delayed callback runs',()=>{
    const onCatch=vi.fn()
    let queued:()=>void=()=>{}

    scheduleCaughtObject('object-123',onCatch,callback=>{queued=callback})
    queued()

    expect(onCatch).toHaveBeenCalledOnce()
    expect(onCatch).toHaveBeenCalledWith('object-123')
  })
})
