import { describe,expect,it } from 'vitest'
import { itemByKind } from '../../src/domain/items'

describe('Vietnamese item content',()=>{
  it('uses the pond guard joke instead of the unclear spy clue',()=>{
    const item=itemByKind('spy')
    expect(item.name).toBe('Cá bảo vệ hồ')
    expect(item.dialogue).toEqual(['Thẻ ra vào đâu? Ủa khoan… sao tui mới là đứa bị đưa ra ngoài?'])
  })
})
