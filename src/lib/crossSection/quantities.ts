import type { CrossSectionParams, QuantityRow } from '../standards/types'
import { buildHalfStrips } from './layout'

/** 计算工程量分项（每延米 + 总量） */
export function computeQuantities(p: CrossSectionParams): QuantityRow[] {
  const rows: QuantityRow[] = []
  const L = p.roadLength
  const add = (
    key: string,
    group: string,
    name: string,
    unit: string,
    perMeter: number,
    decimals = 2,
  ) => {
    rows.push({ key, group, name, unit, perMeter, total: perMeter * L, decimals })
  }

  const strips = buildHalfStrips(p)
  const sumByKey = (key: string) => strips.filter((s) => s.key === key).reduce((a, s) => a + s.width, 0)

  // 路面宽度（单侧）
  const pavementWidth = strips.filter((s) => s.isPavement).reduce((a, s) => a + s.width, 0)

  add('median', '横断面分项', '中央分隔带面积', 'm²', sumByKey('median') * 2)
  add('lane', '横断面分项', p.mode === 'highway' ? '行车道面积' : '机动车道面积', 'm²', sumByKey('lane') * 2)

  if (p.mode === 'highway') {
    add('hard-shoulder', '横断面分项', '硬路肩面积', 'm²', sumByKey('hard-shoulder') * 2)
    add('earth-shoulder', '横断面分项', '土路肩面积', 'm²', sumByKey('earth-shoulder') * 2)
  } else {
    add('separator', '横断面分项', '侧分带面积', 'm²', sumByKey('separator') * 2)
    add('bike', '横断面分项', '非机动车道面积', 'm²', sumByKey('bike') * 2)
    add('sidewalk', '横断面分项', '人行道面积', 'm²', sumByKey('sidewalk') * 2)
    // 路缘石长度：每侧内外两道
    add('curb', '横断面分项', '路缘石长度', 'm', 4, 0)
  }

  add('pavement-area', '路面工程', '路面总铺装面积', 'm²', pavementWidth * 2)

  // 各结构层工程量（体积）
  for (const l of p.layers) {
    const volPerM = (pavementWidth * 2 * l.thickness) / 100
    rows.push({
      key: `layer-${l.key}`,
      group: `路面结构 - ${l.group}`,
      name: `${l.name}（${l.material}，厚 ${l.thickness}cm）`,
      unit: 'm³',
      perMeter: volPerM,
      total: volPerM * L,
      decimals: 2,
    })
  }

  return rows
}

export function quantityGroups(rows: QuantityRow[]): string[] {
  return Array.from(new Set(rows.map((r) => r.group)))
}
