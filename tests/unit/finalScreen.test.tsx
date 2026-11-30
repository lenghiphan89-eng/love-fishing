// @vitest-environment jsdom
import { render,screen } from '@testing-library/react'
import { describe,expect,it } from 'vitest'
import { FinalScreen } from '../../src/components/FinalScreen'
import type { GameState } from '../../src/domain/types'

const finalState:GameState={
  giftId:'gift',recipientName:'Người câu',status:'paid',screen:'final',remainingTurns:0,bonusTurns:0,misses:0,
  catchTotal:300000,sponsorBonus:0,finalReward:300000,catches:[],objects:[],finalMessage:'Lời nhắn cuối',sessionVersion:9,
}

describe('FinalScreen',()=>{
  it('shows the final letter without an inactive secondary action',()=>{
    render(<FinalScreen state={finalState}/>)
    expect(screen.getByText('Lời nhắn cuối')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
