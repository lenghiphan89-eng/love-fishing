import { describe,expect,it } from 'vitest'
import { functionErrorMessage } from '../../src/services/functionErrors'

describe('safe function error messages',()=>{
  it('maps known server codes without exposing backend details',()=>{
    expect(functionErrorMessage('INVALID_CATCH','request-123')).toBe('Lượt câu không hợp lệ. Mã yêu cầu: request-123.')
    expect(functionErrorMessage('GIFT_REVOKED')).toBe('Hồ câu này đã bị thu hồi.')
  })

  it('uses a safe fallback for unknown errors',()=>{
    expect(functionErrorMessage('POSTGRES_SECRET_DETAIL')).toBe('Yêu cầu không thành công.')
  })
})
