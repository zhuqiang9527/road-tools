export type RoadMode = 'highway' | 'urban'

export type PavementType = 'asphalt' | 'concrete'

export interface PavementLayer {
  key: string
  name: string
  material: string
  /** 厚度 cm */
  thickness: number
  color: string
  /** 结构层分类：面层/基层/底基层/垫层 */
  group: '面层' | '基层' | '底基层' | '垫层'
}

export interface CrossSectionParams {
  mode: RoadMode
  grade: string
  designSpeed: number

  /** 中央分隔带总宽 m */
  medianWidth: number
  /** 内侧路缘带宽度 m */
  innerShoulder: number
  /** 单车道宽 m */
  laneWidth: number
  /** 单向车道数 */
  lanesPerDirection: number

  /** 硬路肩 m（公路） */
  hardShoulder: number
  /** 土路肩 m（公路） */
  earthShoulder: number

  /** 侧分带 m（城市） */
  separatorWidth: number
  /** 非机动车道 m（城市） */
  bikeLaneWidth: number
  /** 人行道 m（城市） */
  sidewalkWidth: number
  /** 路缘石宽度 m */
  curbWidth: number

  /** 路拱横坡 % */
  crossSlope: number

  pavementType: PavementType
  layers: PavementLayer[]

  /** 道路长度 m，用于工程量折算 */
  roadLength: number
}

/** 横断面中的一个条带（半幅，从中心线向外） */
export interface Strip {
  key: string
  name: string
  width: number
  color: string
  /** 横坡 %，正值为向外降低（路拱），0 为平 */
  slopePct: number
  /** 是否路面（参与路面结构层面积） */
  isPavement: boolean
}

export interface StripGeom extends Strip {
  x0: number
  x1: number
  y0: number
  y1: number
}

export interface QuantityRow {
  key: string
  group: string
  name: string
  unit: string
  /** 每延米数量 */
  perMeter: number
  /** 按道路长度的总量 */
  total: number
  /** 精度小数位 */
  decimals: number
}

export interface StandardMeta {
  label: string
  code: string
  note: string
}
