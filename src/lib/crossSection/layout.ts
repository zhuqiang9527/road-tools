import type { CrossSectionParams, Strip, StripGeom } from '../standards/types'
import { COLORS } from '../standards/presets'

/**
 * 由参数生成半幅条带序列（从中心线向外）。
 * 宽度为 0 的条带自动省略。slopePct 正值表示向外降低。
 */
export function buildHalfStrips(p: CrossSectionParams): Strip[] {
  const strips: Strip[] = []
  const push = (s: Strip) => {
    if (s.width > 1e-6) strips.push(s)
  }

  // 中央分隔带（半幅）
  push({
    key: 'median',
    name: '中央分隔带',
    width: p.medianWidth / 2,
    color: COLORS.median,
    slopePct: 0,
    isPavement: false,
  })
  // 内侧路缘带
  push({
    key: 'inner-shoulder',
    name: '左侧路缘带',
    width: p.innerShoulder,
    color: COLORS.curbStrip,
    slopePct: p.crossSlope,
    isPavement: true,
  })
  // 行车道
  push({
    key: 'lane',
    name: p.mode === 'highway' ? '行车道' : '机动车道',
    width: p.laneWidth * p.lanesPerDirection,
    color: COLORS.lane,
    slopePct: p.crossSlope,
    isPavement: true,
  })

  if (p.mode === 'highway') {
    push({
      key: 'hard-shoulder',
      name: '硬路肩',
      width: p.hardShoulder,
      color: COLORS.hardShoulder,
      slopePct: p.crossSlope,
      isPavement: true,
    })
    push({
      key: 'earth-shoulder',
      name: '土路肩',
      width: p.earthShoulder,
      color: COLORS.earthShoulder,
      slopePct: p.crossSlope * 2,
      isPavement: false,
    })
  } else {
    push({
      key: 'separator',
      name: '侧分带',
      width: p.separatorWidth,
      color: COLORS.separator,
      slopePct: 0,
      isPavement: false,
    })
    push({
      key: 'curb-inner',
      name: '路缘石',
      width: p.curbWidth,
      color: COLORS.curb,
      slopePct: 0,
      isPavement: false,
    })
    push({
      key: 'bike',
      name: '非机动车道',
      width: p.bikeLaneWidth,
      color: COLORS.bike,
      slopePct: p.crossSlope,
      isPavement: true,
    })
    push({
      key: 'curb-outer',
      name: '路缘石',
      width: p.curbWidth,
      color: COLORS.curb,
      slopePct: 0,
      isPavement: false,
    })
    push({
      key: 'sidewalk',
      name: '人行道',
      width: p.sidewalkWidth,
      color: COLORS.sidewalk,
      slopePct: -p.crossSlope,
      isPavement: false,
    })
  }

  return strips
}

/** 半幅条带几何：右半幅，x 从 0 向外，y 从 0 随横坡下降 */
export function halfGeometry(strips: Strip[]): StripGeom[] {
  const out: StripGeom[] = []
  let x = 0
  let y = 0
  for (const s of strips) {
    const y1 = y - (s.width * s.slopePct) / 100
    out.push({ ...s, x0: x, x1: x + s.width, y0: y, y1 })
    x += s.width
    y = y1
  }
  return out
}

/** 全幅对称几何：左半幅镜像 + 右半幅 */
export function fullGeometry(half: StripGeom[]): StripGeom[] {
  const left = [...half]
    .reverse()
    .map((g) => ({ ...g, x0: -g.x1, x1: -g.x0 }))
  return [...left, ...half]
}

export function halfWidth(strips: Strip[]): number {
  return strips.reduce((a, s) => a + s.width, 0)
}

export interface SectionSummary {
  halfWidth: number
  totalWidth: number
  carriagewayWidth: number
  lanesPerDirection: number
  totalLanes: number
  crossSlope: number
  maxDrop: number
}

export function summarize(p: CrossSectionParams, half: StripGeom[]): SectionSummary {
  const hw = halfWidth(buildHalfStrips(p))
  const carriageway = half
    .filter((g) => g.key === 'lane')
    .reduce((a, g) => a + g.width, 0)
  return {
    halfWidth: hw,
    totalWidth: hw * 2,
    carriagewayWidth: carriageway,
    lanesPerDirection: p.lanesPerDirection,
    totalLanes: p.lanesPerDirection * 2,
    crossSlope: p.crossSlope,
    maxDrop: Math.abs(half[half.length - 1]?.y1 ?? 0),
  }
}
