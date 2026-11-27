import { describe,expect,it } from 'vitest'
import { playerScreen,shouldRecoverCompletedSession } from '../../supabase/functions/_shared/playerState'

describe('production player state transitions',()=>{
  it('shows Reward Reveal only after a successful catch response',()=>{
    expect(playerScreen('catch','playing')).toBe('reveal')
    expect(playerScreen('open','playing')).toBe('playing')
  })

  it('maps persisted gift statuses to resumable screens',()=>{
    expect(playerScreen('open','unopened')).toBe('invite')
    expect(playerScreen('open','completed')).toBe('summary')
    expect(playerScreen('open','payout_requested')).toBe('waiting')
    expect(playerScreen('open','paid')).toBe('final')
  })

  it('recovers only persisted sessions that exhausted turns before finalize',()=>{
    expect(shouldRecoverCompletedSession('open',0,null)).toBe(true)
    expect(shouldRecoverCompletedSession('state',0,null)).toBe(true)
    expect(shouldRecoverCompletedSession('catch',0,null)).toBe(false)
    expect(shouldRecoverCompletedSession('open',1,null)).toBe(false)
    expect(shouldRecoverCompletedSession('open',0,300000)).toBe(false)
  })
})
