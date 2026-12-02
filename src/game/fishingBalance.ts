export const STRIKE_WINDOW_MS = 920
export const BITE_TIMEOUT_MS = 1050

export function fishingTargetGeometry(mobile: boolean) {
  const scale = mobile ? 0.72 : 1
  return {
    scale,
    nearRadius: 92 * scale,
    biteRadius: 43 * scale,
  }
}
