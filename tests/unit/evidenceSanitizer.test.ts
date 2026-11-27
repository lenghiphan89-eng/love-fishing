import {describe,expect,it} from 'vitest'
// @ts-expect-error The production sanitizer is a dependency-free ESM utility.
import {sanitizeText} from '../../scripts/sanitize-qa-artifacts.mjs'

describe('QA evidence sanitizer',()=>{
  it('removes gift links, bearer tokens and credential fields',()=>{
    const source=[
      'url: https://love-fishing.vercel.app/g/abcdefghijklmnopqrstuvwxyz0123456789',
      'Authorization: Bearer aaa.bbb.cccccccccccccccccc',
      'textbox "Mật khẩu": do-not-store-this',
      'QA_ADMIN_PASSWORD: do-not-store-this',
    ].join('\n')
    const result=sanitizeText(source)
    expect(result).not.toContain('abcdefghijklmnopqrstuvwxyz0123456789')
    expect(result).not.toContain('do-not-store-this')
    expect(result).toContain('[REDACTED]')
  })
})
