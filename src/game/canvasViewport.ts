export type WorldViewport = {
  left: number
  top: number
  width: number
  height: number
}

export function worldViewport(
  boxWidth: number,
  boxHeight: number,
  worldWidth: number,
  worldHeight: number,
  cover: boolean,
): WorldViewport {
  if (!cover || boxWidth <= 0 || boxHeight <= 0) {
    return { left: 0, top: 0, width: worldWidth, height: worldHeight }
  }

  const scale = Math.max(boxWidth / worldWidth, boxHeight / worldHeight)
  const width = boxWidth / scale
  const height = boxHeight / scale
  return {
    left: (worldWidth - width) / 2,
    top: (worldHeight - height) / 2,
    width,
    height,
  }
}
