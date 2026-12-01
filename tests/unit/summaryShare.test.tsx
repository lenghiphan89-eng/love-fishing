// @vitest-environment jsdom
import { cleanup,fireEvent,render,screen,waitFor } from '@testing-library/react'
import { afterEach,describe,expect,it,vi } from 'vitest'
import { Summary } from '../../src/components/Summary'
import type { GameState } from '../../src/domain/types'

const {toBlobMock}=vi.hoisted(()=>({toBlobMock:vi.fn()}))
vi.mock('html-to-image',()=>({toBlob:toBlobMock}))

const state:GameState={
  giftId:'gift',recipientName:'Người câu',status:'completed',screen:'summary',remainingTurns:0,bonusTurns:0,misses:1,
  catchTotal:250000,sponsorBonus:50000,finalReward:300000,catches:[],objects:[],finalMessage:'',sessionVersion:8,
}

describe('Summary image sharing',()=>{
  afterEach(()=>{cleanup();vi.restoreAllMocks()})

  it('uses the native share sheet with a PNG file when supported',async()=>{
    toBlobMock.mockResolvedValue(new Blob(['png'],{type:'image/png'}))
    const share=vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator,'share',{configurable:true,value:share})
    Object.defineProperty(navigator,'canShare',{configurable:true,value:vi.fn().mockReturnValue(true)})
    render(<Summary state={state} onPayout={()=>{}}/>)

    fireEvent.click(screen.getByRole('button',{name:'Chia sẻ / lưu ảnh'}))
    await waitFor(()=>expect(share).toHaveBeenCalledOnce())
    const payload=share.mock.calls[0][0] as ShareData
    expect(payload.files).toHaveLength(1)
    expect(payload.files?.[0].name).toBe('bien-ban-thu-hoach.png')
    expect(payload.files?.[0].type).toBe('image/png')
    expect((await screen.findByRole('status')).textContent).toBe('Đã chia sẻ hoặc lưu ảnh.')
  })

  it('downloads the PNG when native file sharing is unavailable',async()=>{
    toBlobMock.mockResolvedValue(new Blob(['png'],{type:'image/png'}))
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined})
    Object.defineProperty(navigator,'canShare',{configurable:true,value:undefined})
    const createObjectURL=vi.fn().mockReturnValue('blob:receipt')
    Object.defineProperty(URL,'createObjectURL',{configurable:true,value:createObjectURL})
    Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:vi.fn()})
    const click=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
    render(<Summary state={state} onPayout={()=>{}}/>)

    fireEvent.click(screen.getByRole('button',{name:'Chia sẻ / lưu ảnh'}))
    await waitFor(()=>expect(click).toHaveBeenCalledOnce())
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect((await screen.findByRole('status')).textContent).toBe('Đã tải ảnh về máy.')
  })
})
