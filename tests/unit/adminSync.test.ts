// @vitest-environment jsdom
import { afterEach,describe,expect,it,vi } from 'vitest'
import { ADMIN_REFRESH_INTERVAL_MS,startAdminRefreshFallback } from '../../src/components/adminSync'

describe('Admin progress synchronization fallback',()=>{
  afterEach(()=>vi.useRealTimers())

  it('refreshes while visible and stops cleanly',async()=>{
    vi.useFakeTimers()
    const refresh=vi.fn()
    const stop=startAdminRefreshFallback(refresh)

    await vi.advanceTimersByTimeAsync(ADMIN_REFRESH_INTERVAL_MS)
    expect(refresh).toHaveBeenCalledOnce()

    window.dispatchEvent(new Event('focus'))
    expect(refresh).toHaveBeenCalledTimes(2)

    stop()
    await vi.advanceTimersByTimeAsync(ADMIN_REFRESH_INTERVAL_MS)
    window.dispatchEvent(new Event('focus'))
    expect(refresh).toHaveBeenCalledTimes(2)
  })
})
