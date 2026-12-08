/**
 * 极简 DXF R12 (AC1009) 写入器。
 * 只支持 LAYER / LINE / POLYLINE / TEXT，足够绘制示意级横断面与结构图。
 * 中文以 AutoCAD 的 \U+XXXX 转义写入，避免编码问题。
 */

type Pt = [number, number]

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0.0'
  const s = n.toFixed(4)
  return s.replace(/\.?0+$/, '') || '0.0'
}

/** 非 ASCII 字符转为 AutoCAD \U+XXXX 转义 */
function escText(s: string): string {
  let out = ''
  for (const ch of s) {
    const cp = ch.codePointAt(0)!
    if (cp < 128) out += ch
    else out += '\\U+' + cp.toString(16).toUpperCase().padStart(4, '0')
  }
  return out
}

export class DxfWriter {
  private layers = new Map<string, number>() // name -> aci
  private entities: string[] = []

  addLayer(name: string, aci: number) {
    if (!this.layers.has(name)) this.layers.set(name, aci)
  }

  private push(...kv: (string | number)[]) {
    for (let i = 0; i < kv.length; i += 2) {
      this.entities.push(String(kv[i]))
      this.entities.push(String(kv[i + 1]))
    }
  }

  line(a: Pt, b: Pt, layer: string, aci = 256) {
    this.addLayer(layer, aci)
    this.push(
      0, 'LINE',
      8, layer,
      62, aci,
      10, fmt(a[0]), 20, fmt(a[1]), 30, '0.0',
      11, fmt(b[0]), 21, fmt(b[1]), 31, '0.0',
    )
  }

  polyline(points: Pt[], layer: string, aci: number, closed = true) {
    if (points.length < 2) return
    this.addLayer(layer, aci)
    this.push(
      0, 'POLYLINE',
      8, layer,
      62, aci,
      66, 1,
      70, closed ? 1 : 0,
      10, '0.0', 20, '0.0', 30, '0.0',
    )
    for (const p of points) {
      this.push(
        0, 'VERTEX',
        8, layer,
        10, fmt(p[0]), 20, fmt(p[1]), 30, '0.0',
      )
    }
    this.push(0, 'SEQEND', 8, layer)
  }

  rect(x0: number, y0: number, x1: number, y1: number, layer: string, aci: number) {
    this.polyline(
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      layer,
      aci,
      true,
    )
  }

  text(
    p: Pt,
    height: number,
    content: string,
    layer: string,
    aci = 7,
    align: 'left' | 'center' = 'left',
    rotation = 0,
  ) {
    this.addLayer(layer, aci)
    this.push(
      0, 'TEXT',
      8, layer,
      62, aci,
      10, fmt(p[0]), 20, fmt(p[1]), 30, '0.0',
      40, fmt(height),
      1, escText(content),
    )
    if (rotation) this.push(50, fmt(rotation))
    if (align === 'center') {
      this.push(72, 1, 11, fmt(p[0]), 21, fmt(p[1]), 31, '0.0')
    }
  }

  /** 生成完整 DXF 文本 */
  build(): string {
    const out: string[] = []
    const L = (...a: (string | number)[]) => {
      for (const v of a) out.push(String(v))
    }

    // HEADER
    L(0, 'SECTION', 2, 'HEADER',
      9, '$ACADVER', 1, 'AC1009',
      9, '$INSUNITS', 70, 6,
      0, 'ENDSEC')

    // TABLES
    L(0, 'SECTION', 2, 'TABLES')

    // LTYPE
    L(0, 'TABLE', 2, 'LTYPE', 70, 1)
    L(0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0')
    L(0, 'ENDTAB')

    // LAYER
    L(0, 'TABLE', 2, 'LAYER', 70, this.layers.size)
    for (const [name, aci] of this.layers) {
      L(0, 'LAYER', 2, name, 70, 0, 62, aci, 6, 'CONTINUOUS')
    }
    L(0, 'ENDTAB')

    // STYLE
    L(0, 'TABLE', 2, 'STYLE', 70, 1)
    L(0, 'STYLE', 2, 'STANDARD', 70, 0, 40, '0.0', 41, '1.0', 50, '0.0',
      71, 0, 42, '0.2', 3, 'txt', 4, 'gbcbig.shx')
    L(0, 'ENDTAB')

    L(0, 'ENDSEC')

    // ENTITIES
    L(0, 'SECTION', 2, 'ENTITIES')
    out.push(...this.entities)
    L(0, 'ENDSEC')
    L(0, 'EOF')

    return out.join('\n') + '\n'
  }
}

export function downloadText(filename: string, text: string, mime = 'application/dxf') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
