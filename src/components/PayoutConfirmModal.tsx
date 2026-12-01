import { useEffect, useRef } from 'react'
import './payoutConfirmDialog.css'

type PayoutConfirmModalProps = {
  recipient: string
  amount: number
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function PayoutConfirmModal({ recipient, amount, loading, onCancel, onConfirm }: PayoutConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const formattedAmount = `${new Intl.NumberFormat('vi-VN').format(amount)}\u0111`

  useEffect(() => {
    cancelRef.current?.focus()
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) onCancel()
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [loading, onCancel])

  return <div className="confirm-overlay" onMouseDown={(event) => {
    if (event.target === event.currentTarget && !loading) onCancel()
  }}>
    <section className="confirm-card" role="dialog" aria-modal="true" aria-labelledby="payout-confirm-title" aria-describedby="payout-confirm-copy">
      <div className="confirm-stamp" aria-hidden="true">{'\u2713'}</div>
      <p className="eyebrow">{'X\u00c1C NH\u1eacN THANH TO\u00c1N'}</p>
      <h2 id="payout-confirm-title">{'Ch\u1ee7 h\u1ed3 ki\u1ec3m tra l\u1ea7n cu\u1ed1i nh\u00e9!'}</h2>
      <p id="payout-confirm-copy">{'B\u1ea1n x\u00e1c nh\u1eadn \u0111\u00e3 chuy\u1ec3n \u0111\u00fang s\u1ed1 ti\u1ec1n cho '}<b>{recipient}</b>?</p>
      <strong className="confirm-amount">{formattedAmount}</strong>
      <p className="confirm-note">{'Thao t\u00e1c n\u00e0y s\u1ebd m\u1edf th\u01b0 cu\u1ed1i cho ng\u01b0\u1eddi nh\u1eadn v\u00e0 kh\u00f4ng th\u1ec3 ho\u00e0n t\u00e1c tr\u00ean giao di\u1ec7n.'}</p>
      <div className="confirm-actions">
        <button ref={cancelRef} className="ghost" onClick={onCancel} disabled={loading}>{'Ki\u1ec3m tra l\u1ea1i'}</button>
        <button className="primary" onClick={onConfirm} disabled={loading}>{loading ? '\u0110ang x\u00e1c nh\u1eadn\u2026' : 'X\u00e1c nh\u1eadn \u0111\u00e3 chuy\u1ec3n'}</button>
      </div>
    </section>
  </div>
}
