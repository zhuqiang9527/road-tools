import { useMemo } from 'react'
import type { CrossSectionParams, StripGeom } from '../standards/types'
import { fullGeometry, halfGeometry, buildHalfStrips, summarize } from './layout'
import type { PavementDiagram } from './pavement'

const VE = 6 // 竖向放大倍数

export interface CrossSectionViewProps {
  params: CrossSectionParams
  showHalf?: boolean
  highlightKey?: string | null
  onHover?: (key: string | null) => void
}

export function CrossSectionView({ params, showHalf = false, highlightKey, onHover }: CrossSectionViewProps) {
  const geom = useMemo(() => {
    const half = halfGeometry(buildHalfStrips(params))
    return showHalf ? half : fullGeometry(half)
  }, [params, showHalf])

  const summary = useMemo(() => summarize(params, halfGeometry(buildHalfStrips(params))), [params])

  const W = 1000
  const H = 380
  const padX = 60
  const padTop = 70
  const depthPx = 46

  const xMin = Math.min(...geom.map((g) => g.x0))
  const xMax = Math.max(...geom.map((g) => g.x1))
  const spanX = Math.max(1e-6, xMax - xMin)
  const scaleX = (W - 2 * padX) / spanX
  const scaleY = scaleX * VE

  const baseY = padTop + 40

  const px = (x: number) => padX + (x - xMin) * scaleX
  const py = (y: number) => baseY - y * scaleY

  const dimY = baseY + depthPx + 26

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" role="img" aria-label="标准横断面图">
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" />
        </pattern>
      </defs>

      {/* 中心线 */}
      <line
        x1={px(0)}
        y1={padTop - 10}
        x2={px(0)}
        y2={py(0) + depthPx + 10}
        stroke="#ef4444"
        strokeWidth={1.2}
        strokeDasharray="8 6"
      />
      <text x={px(0)} y={padTop - 16} textAnchor="middle" fontSize={13} fill="#ef4444">
        中线
      </text>

      {geom.map((g) => {
        const active = highlightKey === g.key
        const x0 = px(g.x0)
        const x1 = px(g.x1)
        const y0 = py(g.y0)
        const y1 = py(g.y1)
        const midX = (x0 + x1) / 2
        const wPx = x1 - x0
        return (
          <g
            key={g.key + g.x0}
            onMouseEnter={() => onHover?.(g.key)}
            onMouseLeave={() => onHover?.(null)}
            style={{ cursor: 'pointer' }}
            opacity={highlightKey && !active ? 0.55 : 1}
          >
            <polygon
              points={`${x0},${y0} ${x1},${y1} ${x1},${y1 + depthPx} ${x0},${y0 + depthPx}`}
              fill={g.color}
              stroke={active ? '#f59e0b' : '#1f2937'}
              strokeWidth={active ? 2.5 : 0.8}
            />
            <polygon
              points={`${x0},${y0} ${x1},${y1} ${x1},${y1 + depthPx} ${x0},${y0 + depthPx}`}
              fill="url(#hatch)"
              pointerEvents="none"
            />
            {wPx > 46 && (
              <text x={midX} y={y0 + depthPx / 2 + 5} textAnchor="middle" fontSize={11} fill="#ffffff" pointerEvents="none">
                {g.name}
              </text>
            )}
            {/* 宽度标注 */}
            <line x1={x0} y1={dimY} x2={x1} y2={dimY} stroke="#334155" strokeWidth={0.8} />
            <line x1={x0} y1={dimY - 4} x2={x0} y2={dimY + 4} stroke="#334155" strokeWidth={0.8} />
            <line x1={x1} y1={dimY - 4} x2={x1} y2={dimY + 4} stroke="#334155" strokeWidth={0.8} />
            {wPx > 30 && (
              <text x={midX} y={dimY + 16} textAnchor="middle" fontSize={11} fill="#334155">
                {g.width.toFixed(2)}
              </text>
            )}
          </g>
        )
      })}

      {/* 左侧名称（图例式） */}
      <g fontSize={11} fill="#475569">
        <text x={padX - 50} y={padTop + 6}>
          总宽 {summary.totalWidth.toFixed(2)} m
        </text>
        <text x={padX - 50} y={padTop + 24}>
          车道 {summary.totalLanes} 条 × {params.laneWidth} m
        </text>
        <text x={padX - 50} y={padTop + 42}>
          横坡 {summary.crossSlope}%
        </text>
      </g>
    </svg>
  )
}

export interface PavementViewProps {
  diagram: PavementDiagram
}

export function PavementView({ diagram }: PavementViewProps) {
  const W = 1000
  const padX = 80
  const top = 40
  const bandW = 320
  const total = Math.max(0.01, diagram.totalThickness)
  // 用固定总高度按比例分配
  const bodyH = 260
  const scale = bodyH / total

  const x0 = padX
  const x1 = padX + bandW

  return (
    <svg viewBox={`0 0 ${W} 360`} className="w-full h-auto select-none" role="img" aria-label="路面结构图">
      <text x={W / 2} y={24} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={600}>
        路面结构组合（总厚 {diagram.totalThickness * 100} cm）
      </text>
      {diagram.layers.map((l) => {
        const yTop = top + 20 + -l.y0 * scale
        const yBot = top + 20 + -l.y1 * scale
        const h = yBot - yTop
        return (
          <g key={l.key}>
            <rect x={x0} y={yTop} width={x1 - x0} height={h} fill={l.color} stroke="#1f2937" strokeWidth={0.8} />
            {h > 16 && (
              <text x={(x0 + x1) / 2} y={yTop + h / 2 + 4} textAnchor="middle" fontSize={11} fill="#ffffff">
                {l.name} {l.thickness}cm
              </text>
            )}
            {/* 引线 + 材料说明 */}
            <line x1={x1} y1={yTop + h / 2} x2={x1 + 40} y2={yTop + h / 2} stroke="#94a3b8" strokeWidth={0.8} />
            <text x={x1 + 46} y={yTop + h / 2 + 4} fontSize={12} fill="#334155">
              {l.name}　{l.material}　{l.thickness} cm
            </text>
          </g>
        )
      })}
      <line x1={x0} y1={top + 20} x2={x0} y2={top + 20 + bodyH} stroke="#0f172a" strokeWidth={1} />
      <text
        x={x0 - 12}
        y={top + 20 + bodyH / 2}
        textAnchor="middle"
        fontSize={12}
        fill="#334155"
        transform={`rotate(-90 ${x0 - 12} ${top + 20 + bodyH / 2})`}
      >
        路面结构层
      </text>
    </svg>
  )
}

export function stripGeomForExport(params: CrossSectionParams): StripGeom[] {
  return halfGeometry(buildHalfStrips(params))
}
