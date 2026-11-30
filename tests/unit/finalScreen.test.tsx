// @vitest-environment jsdom
import { fireEvent,render,screen } from '@testing-library/react'
import { describe,expect,it } from 'vitest'
import { FinalScreen } from '../../src/components/FinalScreen'
import type { GameState } from '../../src/domain/types'

const finalState:GameState={
  giftId:'gift',recipientName:'Người câu',status:'paid',screen:'final',remainingTurns:0,bonusTurns:0,misses:0,
  catchTotal:300000,sponsorBonus:0,finalReward:300000,catches:[],objects:[],finalMessage:'Lời nhắn cuối',sessionVersion:9,
}

describe('FinalScreen',()=>{
  it('lets the player view the lake and reopen the letter',()=>{
    render(<FinalScreen state={finalState}/>)
    expect(screen.getByText('Lời nhắn cuối')).toBeTruthy()

    fireEvent.click(screen.getByRole('button',{name:'Ngồi ngắm hồ thêm một chút'}))
    expect(screen.queryByText('Lời nhắn cuối')).toBeNull()
    expect(screen.getByRole('button',{name:'Đọc lại thư'})).toBeTruthy()

    fireEvent.click(screen.getByRole('button',{name:'Đọc lại thư'}))
    expect(screen.getByText('Lời nhắn cuối')).toBeTruthy()
  })
})
