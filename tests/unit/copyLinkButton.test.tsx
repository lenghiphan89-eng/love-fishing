// @vitest-environment jsdom
import { act,fireEvent,render,screen } from '@testing-library/react'
import { afterEach,describe,expect,it,vi } from 'vitest'
import { CopyLinkButton } from '../../src/components/CopyLinkButton'

describe('CopyLinkButton',()=>{
  afterEach(()=>vi.useRealTimers())

  it('confirms a successful copy and then resets',async()=>{
    vi.useFakeTimers()
    const writeText=vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}})
    render(<CopyLinkButton value="https://example.test/g/redacted" onError={()=>{}}/>)

    await act(async()=>{
      fireEvent.click(screen.getByRole('button',{name:'Sao chép link'}))
      await Promise.resolve()
    })
    expect(writeText).toHaveBeenCalledWith('https://example.test/g/redacted')
    expect((screen.getByRole('button',{name:'✓ Đã sao chép!'}) as HTMLButtonElement).disabled).toBe(true)

    await act(async()=>{await vi.advanceTimersByTimeAsync(2000)})
    expect((screen.getByRole('button',{name:'Sao chép link'}) as HTMLButtonElement).disabled).toBe(false)
  })
})
