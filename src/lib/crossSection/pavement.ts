import type { PavementLayer } from '../standards/types'

export interface LayerGeom extends PavementLayer {
  y0: number
  y1: number
}

export interface PavementDiagram {
  layers: LayerGeom[]
  totalThickness: number
}

/**
 * 路面结构图：自上而下按厚度比例堆叠。
 * 单位换算为米：thickness(cm)/100。
 */
export function buildPavementDiagram(layers: PavementLayer[]): PavementDiagram {
  const geoms: LayerGeom[] = []
  let y = 0
  for (const l of layers) {
    const h = l.thickness / 100
    // 从顶部向下堆叠，记录 y1 为底
    geoms.push({ ...l, y0: -y, y1: -(y + h) })
    y += h
  }
  return { layers: geoms, totalThickness: y }
}

export function totalPavementThicknessCm(layers: PavementLayer[]): number {
  return layers.reduce((a, l) => a + l.thickness, 0)
}
