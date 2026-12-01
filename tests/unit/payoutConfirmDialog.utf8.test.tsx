// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PayoutConfirmModal } from '../../src/components/PayoutConfirmModal'

afterEach(cleanup)

describe('PayoutConfirmDialog', () => {
  it('shows the recipient and amount before confirming', () => {
    const onConfirm = vi.fn()
    render(
      <PayoutConfirmModal
        recipient={'Ng\u01b0\u1eddi th\u01b0\u01a1ng'}
        amount={300000}
        loading={false}
        onCancel={() => {}}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText('Ng\u01b0\u1eddi th\u01b0\u01a1ng')).toBeTruthy()
    expect(screen.getByText('300.000\u0111')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'X\u00e1c nh\u1eadn \u0111\u00e3 chuy\u1ec3n' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('closes with Escape while idle', () => {
    const onCancel = vi.fn()
    render(
      <PayoutConfirmModal
        recipient={'Ng\u01b0\u1eddi nh\u1eadn'}
        amount={45000}
        loading={false}
        onCancel={onCancel}
        onConfirm={() => {}}
      />,
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
