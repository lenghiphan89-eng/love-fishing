// @vitest-environment jsdom
import { fireEvent,render,screen,within } from '@testing-library/react'
import { describe,expect,it,vi } from 'vitest'
import { FishingJournal } from '../../src/components/FishingJournal'
import { Reveal } from '../../src/components/Reveal'
import { ITEMS } from '../../src/domain/items'
import type { CatchRecord } from '../../src/domain/types'

vi.mock('../../src/components/PixelItemIcon',()=>({
  PixelItemIcon:()=> <div data-testid="pixel-item-icon"/>,
}))

const caught:CatchRecord={
  objectId:'object-123',kind:'goldfish',name:'goldfish',category:'fish',reward:42000,caughtAt:'2026-11-27T00:00:00.000Z',
}

describe('reward presentation state',()=>{
  it('renders the backend reward and continues exactly once',()=>{
    const onContinue=vi.fn()
    const {container}=render(<Reveal record={caught} onContinue={onContinue}/>)
    expect(container.querySelector('.reveal-card')).not.toBeNull()
    expect(container.textContent).toContain('42.000')
    fireEvent.click(container.querySelector('button')!)
    expect(onContinue).toHaveBeenCalledOnce()
  })

  it.each(ITEMS)('shows the Vietnamese display name for $kind',item=>{
    const record:CatchRecord={...caught,kind:item.kind,name:item.kind,category:item.category}
    const {container,unmount}=render(<Reveal record={record} onContinue={()=>{}}/>)
    expect(within(container).getByRole('heading',{name:item.name})).toBeTruthy()
    expect(within(container).queryByRole('heading',{name:item.kind})).toBeNull()
    unmount()
  })

  it('marks the caught object as found in Fishing Journal',()=>{
    render(<FishingJournal catches={[caught]} onClose={()=>{}}/>)
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(document.querySelectorAll('.journal-entry.found')).toHaveLength(1)
    expect(document.querySelector('.journal-book')?.textContent).toContain('42.000')
  })
})
