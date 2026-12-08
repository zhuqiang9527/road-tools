import type { CrossSectionParams } from '../standards/types'
import { buildHalfStrips, fullGeometry, halfGeometry } from './layout'
import { buildPavementDiagram } from './pavement'
import { DxfWriter } from '../dxf/writer'

const STRIP_LAYER: Record<string, { layer: string; aci: number }> = {
  median: { layer: 'MEDIAN', aci: 3 },
  separator: { layer: 'SEPARATOR', aci: 3 },
  lane: { layer: 'LANE', aci: 8 },
  'inner-shoulder': { layer: 'INNER_SHOULDER', aci: 9 },
  'hard-shoulder': { layer: 'HARD_SHOULDER', aci: 9 },
  'earth-shoulder': { layer: 'EARTH_SHOULDER', aci: 43 },
  bike: { layer: 'BIKE', aci: 94 },
  sidewalk: { layer: 'SIDEWALK', aci: 42 },
  curb: { layer: 'CURB', aci: 9 },
  'curb-inner': { layer: 'CURB', aci: 9 },
  'curb-outer': { layer: 'CURB', aci: 9 },
}

const LAYER_ACI: Record<string, number> = {
  CENTER: 1,
  DIM: 1,
  TEXT: 7,
  PAVE_AC13: 250,
  PAVE_AC20: 251,
  PAVE_AC25: 252,
  PAVE_AC16: 251,
  PAVE_CC: 253,
  PAVE_BASE: 44,
  PAVE_SUBBASE: 45,
  PAVE_CUSHION: 46,
}

const LAYER_NAME: Record<string, string> = {
  ac13: 'PAVE_AC13',
  ac20: 'PAVE_AC20',
  ac25: 'PAVE_AC25',
  ac16: 'PAVE_AC16',
  cc: 'PAVE_CC',
  ctb: 'PAVE_BASE',
  subbase: 'PAVE_SUBBASE',
  cushion: 'PAVE_CUSHION',
}

export interface DxfOptions {
  projectName?: string
  title?: string
}

/** 绘制示意级横断面 + 路面结构 DXF，返回文本 */
export function buildCrossSectionDxf(params: CrossSectionParams, opts: DxfOptions = {}): string {
  const dxf = new DxfWriter()
  const half = halfGeometry(buildHalfStrips(params))
  const full = fullGeometry(half)
  const depth = 0.9
  const halfW = half.reduce((a, g) => a + g.width, 0)
  const maxX = halfW

  // ---- 横断面 ----
  for (const g of full) {
    const map = STRIP_LAYER[g.key] ?? { layer: 'LANE', aci: 8 }
    // 合并同类路缘石
    const key = g.key.startsWith('curb') ? 'curb' : g.key
    const m = STRIP_LAYER[key] ?? map
    dxf.addLayer(m.layer, m.aci)
    dxf.polyline(
      [
        [g.x0, g.y0],
        [g.x1, g.y1],
        [g.x1, g.y1 - depth],
        [g.x0, g.y0 - depth],
      ],
      m.layer,
      m.aci,
      true,
    )
    // 名称
    if (g.width > 1.6) {
      dxf.text([(g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2 - depth / 2], 0.22, g.name, 'TEXT', 7, 'center')
    }
  }

  // 中线
  dxf.line([0, 2.2], [0, -depth - 1.0], 'CENTER', 1)

  // 宽度标注
  const yDim = -depth - 1.2
  for (const g of full) {
    dxf.line([g.x0, yDim], [g.x1, yDim], 'DIM', 1)
    dxf.line([g.x0, yDim - 0.12], [g.x0, yDim + 0.12], 'DIM', 1)
    dxf.line([g.x1, yDim - 0.12], [g.x1, yDim + 0.12], 'DIM', 1)
    if (g.width > 1.0) {
      dxf.text([(g.x0 + g.x1) / 2, yDim - 0.38], 0.2, g.width.toFixed(2), 'TEXT', 7, 'center')
    }
  }
  // 总宽标注
  dxf.line([-maxX, yDim - 0.9], [maxX, yDim - 0.9], 'DIM', 1)
  dxf.text([0, yDim - 1.15], 0.28, `总宽 ${(maxX * 2).toFixed(2)} m`, 'TEXT', 7, 'center')

  // 标题
  dxf.text([0, 2.6], 0.45, opts.title ?? '标准横断面图', 'TEXT', 7, 'center')
  if (opts.projectName) dxf.text([0, 3.3], 0.32, opts.projectName, 'TEXT', 7, 'center')

  // ---- 路面结构详图（置于右侧）----
  const diagram = buildPavementDiagram(params.layers)
  const px0 = maxX + 5
  const pw = 7
  const scale = 10 // 厚度放大 10 倍
  let y = 0.5
  dxf.text([px0 + pw / 2, 1.9], 0.35, `路面结构详图（厚 ${(diagram.totalThickness * 100).toFixed(0)} cm）`, 'TEXT', 7, 'center')
  for (const l of diagram.layers) {
    const h = l.thickness * scale / 100
    const layerName = LAYER_NAME[l.key] ?? 'PAVE_BASE'
    const aci = LAYER_ACI[layerName] ?? 44
    dxf.addLayer(layerName, aci)
    dxf.rect(px0, y - h, px0 + pw, y, layerName, aci)
    dxf.text([px0 + pw / 2, y - h / 2], 0.2, `${l.name} ${l.thickness}cm`, 'TEXT', 7, 'center')
    dxf.text([px0 + pw + 0.4, y - h / 2], 0.22, `${l.material}`, 'TEXT', 7)
    y -= h
  }

  return dxf.build()
}
