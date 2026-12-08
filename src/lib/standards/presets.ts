import type { PavementLayer } from './types'

export const COLORS = {
  median: '#7fa05f',
  curbStrip: '#9ca3af',
  lane: '#4b5563',
  hardShoulder: '#6b7280',
  earthShoulder: '#b3a184',
  separator: '#7fa05f',
  bike: '#5c8f6f',
  sidewalk: '#d9bd8f',
  curb: '#a8a29e',
  // 路面结构层
  ac13: '#2b2b2b',
  ac20: '#3a3a3a',
  ac25: '#494949',
  ac16: '#333333',
  concrete: '#8d8d8d',
  base: '#8b7355',
  subbase: '#a89070',
  cushion: '#c9b896',
} as const

/** 公路等级 */
export const HIGHWAY_GRADES = [
  { value: 'expressway', label: '高速公路' },
  { value: 'first', label: '一级公路' },
  { value: 'second', label: '二级公路' },
  { value: 'third', label: '三级公路' },
  { value: 'fourth', label: '四级公路' },
] as const

/** 城市道路等级 */
export const URBAN_GRADES = [
  { value: 'urbanExpressway', label: '快速路' },
  { value: 'arterial', label: '主干路' },
  { value: 'subArterial', label: '次干路' },
  { value: 'branch', label: '支路' },
] as const

export const HIGHWAY_SPEEDS: Record<string, number[]> = {
  expressway: [120, 100, 80],
  first: [100, 80, 60],
  second: [80, 60, 40],
  third: [40, 30],
  fourth: [30, 20],
}

export const URBAN_SPEEDS: Record<string, number[]> = {
  urbanExpressway: [100, 80, 60],
  arterial: [60, 50, 40],
  subArterial: [50, 40, 30],
  branch: [40, 30, 20],
}

export function highwayLaneWidth(speed: number): number {
  if (speed >= 80) return 3.75
  if (speed >= 40) return 3.5
  return 3.25
}

export function urbanLaneWidth(grade: string, speed: number): number {
  if (grade === 'urbanExpressway') return 3.75
  if (speed >= 50) return 3.5
  if (speed >= 30) return 3.5
  return 3.25
}

export function highwayHardShoulder(speed: number): number {
  if (speed >= 100) return 3.0
  if (speed >= 80) return 2.5
  if (speed >= 60) return 2.5
  if (speed >= 40) return 1.5
  return 0.75
}

export function highwayMedianWidth(speed: number): number {
  if (speed >= 120) return 3.0
  if (speed >= 100) return 2.0
  if (speed >= 80) return 2.0
  if (speed >= 60) return 1.0
  return 0.0
}

export function highwayInnerShoulder(speed: number): number {
  return speed >= 80 ? 0.75 : 0.5
}

export function highwayEarthShoulder(speed: number): number {
  return speed >= 80 ? 0.75 : 0.5
}

export function highwayLanes(grade: string): number {
  if (grade === 'expressway' || grade === 'first') return 2
  return 1
}

export function urbanLanes(grade: string): number {
  if (grade === 'urbanExpressway') return 3
  if (grade === 'arterial') return 3
  if (grade === 'subArterial') return 2
  return 1
}

export function urbanSidewalk(grade: string): number {
  if (grade === 'arterial') return 3.5
  if (grade === 'subArterial') return 2.5
  if (grade === 'urbanExpressway') return 3.0
  return 2.0
}

export function urbanBikeLane(grade: string): number {
  if (grade === 'urbanExpressway') return 0
  if (grade === 'arterial') return 3.0
  if (grade === 'subArterial') return 2.5
  return 2.0
}

export function urbanSeparator(grade: string): number {
  if (grade === 'urbanExpressway') return 2.0
  if (grade === 'arterial') return 1.5
  if (grade === 'subArterial') return 1.5
  return 0.0
}

export function urbanMedian(grade: string): number {
  if (grade === 'urbanExpressway') return 3.0
  if (grade === 'arterial') return 3.0
  if (grade === 'subArterial') return 2.0
  return 0.0
}

export function urbanInnerShoulder(): number {
  return 0.25
}

/** 路面结构层默认组合 */
export function defaultLayers(mode: 'highway' | 'urban', grade: string, type: 'asphalt' | 'concrete'): PavementLayer[] {
  const high =
    grade === 'expressway' || grade === 'first' || grade === 'urbanExpressway' || grade === 'arterial'
  if (type === 'concrete') {
    return [
      { key: 'cc', name: '水泥混凝土面层', material: 'C40 水泥混凝土', thickness: high ? 26 : 22, color: COLORS.concrete, group: '面层' },
      { key: 'ctb', name: '基层', material: '水泥稳定碎石', thickness: 20, color: COLORS.base, group: '基层' },
      { key: 'cushion', name: '垫层', material: '级配碎石', thickness: 15, color: COLORS.cushion, group: '垫层' },
    ]
  }
  if (high) {
    return [
      { key: 'ac13', name: '上面层', material: 'AC-13C 细粒式沥青混凝土', thickness: 4, color: COLORS.ac13, group: '面层' },
      { key: 'ac20', name: '中面层', material: 'AC-20C 中粒式沥青混凝土', thickness: 6, color: COLORS.ac20, group: '面层' },
      { key: 'ac25', name: '下面层', material: 'AC-25C 粗粒式沥青混凝土', thickness: 8, color: COLORS.ac25, group: '面层' },
      { key: 'ctb', name: '基层', material: '水泥稳定碎石', thickness: 36, color: COLORS.base, group: '基层' },
      { key: 'subbase', name: '底基层', material: '级配碎石', thickness: 20, color: COLORS.subbase, group: '底基层' },
    ]
  }
  return [
    { key: 'ac13', name: '上面层', material: 'AC-13C 细粒式沥青混凝土', thickness: 4, color: COLORS.ac13, group: '面层' },
    { key: 'ac20', name: '下面层', material: 'AC-20C 中粒式沥青混凝土', thickness: 6, color: COLORS.ac20, group: '面层' },
    { key: 'ctb', name: '基层', material: '水泥稳定碎石', thickness: 30, color: COLORS.base, group: '基层' },
    { key: 'subbase', name: '底基层', material: '级配碎石', thickness: 18, color: COLORS.subbase, group: '底基层' },
  ]
}

/** 依据条文（用于参数面板提示） */
export const STANDARD_META = {
  highway: {
    label: '公路',
    code: '《公路工程技术标准》JTG B01-2014 / 《公路路线设计规范》JTG D20-2017',
    note: '车道宽 3.75/3.5/3.25m 按设计速度取值；中间带、路缘带、土路肩宽为规范一般值。',
  },
  urban: {
    label: '城市道路',
    code: '《城市道路工程设计规范》CJJ 37-2012(2016版) / 《城市道路路线设计规范》CJJ 193-2012',
    note: '机动车道、非机动车道、人行道最小宽度按道路等级取值；数值需按现行版本复核。',
  },
} as const
