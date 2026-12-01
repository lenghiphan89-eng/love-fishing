type SessionTotals = {
  final_reward?: unknown
  catch_total?: unknown
}

function validAmount(value: unknown) {
  if (value === null || value === undefined || value === '') return null
  const amount = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(amount) && amount >= 0 ? amount : null
}

export function adminGiftAmount(relation: unknown) {
  const session = (Array.isArray(relation) ? relation[0] : relation) as SessionTotals | null | undefined
  if (!session || typeof session !== 'object') return 0
  return validAmount(session.final_reward) ?? validAmount(session.catch_total) ?? 0
}
