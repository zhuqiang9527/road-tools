import { useMemo, useState } from 'react'
import type { CrossSectionParams, PavementType, RoadMode } from '../lib/standards/types'
import {
  HIGHWAY_GRADES,
  URBAN_GRADES,
  STANDARD_META,
  buildDefaultParams,
  defaultLayers,
  defaultSpeed,
  defaultSpeeds,
  gradeLabel,
  highwayEarthShoulder,
  highwayHardShoulder,
  highwayInnerShoulder,
  highwayLaneWidth,
  highwayMedianWidth,
  urbanLaneWidth,
} from '../lib/standards'
import { CrossSectionView, PavementView } from '../lib/crossSection/render'
import { buildPavementDiagram } from '../lib/crossSection/pavement'
import { computeQuantities } from '../lib/crossSection/quantities'
import { buildCrossSectionDxf } from '../lib/crossSection/exportDxf'
import { exportQuantitiesXlsx } from '../lib/crossSection/exportXlsx'
import { downloadText } from '../lib/dxf/writer'

type Tab = 'section' | 'pavement' | 'quantities'

function Num({
  label,
  value,
  onChange,
  step = 0.05,
  min = 0,
  unit = 'm',
}: {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  unit?: string
}) {
  return (
    <label className="flex items-center justify-between gap-2 py-1">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="flex items-center gap-1">
        <input
          type="number"
          className="w-24 rounded border border-slate-300 px-2 py-1 text-sm text-right focus:border-blue-500 focus:outline-none"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        <span className="text-xs text-slate-400 w-6">{unit}</span>
      </span>
    </label>
  )
}

export default function CrossSection() {
  const [params, setParams] = useState<CrossSectionParams>(() =>
    buildDefaultParams('highway', 'expressway', 120, 'asphalt'),
  )
  const [tab, setTab] = useState<Tab>('section')
  const [showHalf, setShowHalf] = useState(false)
  const [highlightKey, setHighlightKey] = useState<string | null>(null)
  const [projectName, setProjectName] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const quantities = useMemo(() => computeQuantities(params), [params])
  const diagram = useMemo(() => buildPavementDiagram(params.layers), [params.layers])
  const speeds = defaultSpeeds(params.mode, params.grade)

  function notify(msg: string) {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2200)
  }

  function changeMode(mode: RoadMode) {
    if (mode === params.mode) return
    const grade = mode === 'highway' ? 'expressway' : 'arterial'
    const p = buildDefaultParams(mode, grade, defaultSpeed(mode, grade), params.pavementType)
    p.roadLength = params.roadLength
    setParams(p)
  }

  function changeGrade(grade: string) {
    const sp = defaultSpeed(params.mode, grade)
    const p = buildDefaultParams(params.mode, grade, sp, params.pavementType)
    p.roadLength = params.roadLength
    setParams(p)
  }

  function changeSpeed(speed: number) {
    setParams((p) => {
      if (p.mode === 'highway') {
        return {
          ...p,
          designSpeed: speed,
          laneWidth: highwayLaneWidth(speed),
          medianWidth: highwayMedianWidth(speed),
          innerShoulder: highwayInnerShoulder(speed),
          hardShoulder: highwayHardShoulder(speed),
          earthShoulder: highwayEarthShoulder(speed),
        }
      }
      return { ...p, designSpeed: speed, laneWidth: urbanLaneWidth(p.grade, speed) }
    })
  }

  function changePavementType(type: PavementType) {
    setParams((p) => ({ ...p, pavementType: type, layers: defaultLayers(p.mode, p.grade, type) }))
  }

  function setField<K extends keyof CrossSectionParams>(key: K, value: CrossSectionParams[K]) {
    setParams((p) => ({ ...p, [key]: value }))
  }

  function setLayerThickness(key: string, thickness: number) {
    setParams((p) => ({
      ...p,
      layers: p.layers.map((l) => (l.key === key ? { ...l, thickness } : l)),
    }))
  }

  function exportDxf() {
    try {
      const text = buildCrossSectionDxf(params, {
        projectName: projectName || undefined,
        title: `${params.mode === 'highway' ? '公路' : '城市道路'}标准横断面图`,
      })
      downloadText(`${projectName || '道路'}_横断面.dxf`, text)
      notify('已导出 DXF')
    } catch (e) {
      notify('DXF 导出失败：' + (e as Error).message)
    }
  }

  async function exportExcel() {
    try {
      await exportQuantitiesXlsx({ params, rows: quantities, projectName })
      notify('已导出 Excel 工程量表')
    } catch (e) {
      notify('Excel 导出失败：' + (e as Error).message)
    }
  }

  function exportSvg() {
    const svg = document.querySelector('svg[aria-label="标准横断面图"]')
    if (!svg) return
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', '1000')
    clone.setAttribute('height', '380')
    clone.removeAttribute('class')
    const text = new XMLSerializer().serializeToString(clone)
    downloadText(`${projectName || '道路'}_横断面.svg`, text, 'image/svg+xml')
    notify('已导出 SVG 图片')
  }

  const warnings: string[] = []
  if (params.mode === 'highway') {
    const minLane = highwayLaneWidth(params.designSpeed)
    if (params.laneWidth < minLane - 1e-6)
      warnings.push(`车道宽度 ${params.laneWidth}m 小于 ${params.designSpeed}km/h 的规范值 ${minLane}m`)
    if (params.lanesPerDirection < 1) warnings.push('单向车道数应不小于 1')
  } else {
    if (params.sidewalkWidth < 2) warnings.push('人行道宽度不应小于 2.0m（CJJ 37）')
    if (params.laneWidth < 3.0) warnings.push('机动车道宽度不应小于 3.0m')
  }
  if (params.layers.length === 0) warnings.push('路面结构层为空，请至少保留一层')

  const gradeList = params.mode === 'highway' ? HIGHWAY_GRADES : URBAN_GRADES
  const meta = STANDARD_META[params.mode]

  return (
    <div className="max-w-7xl mx-auto px-5 py-6">
      {/* 工具栏 */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* 模式 */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(['highway', 'urban'] as RoadMode[]).map((m) => (
              <button
                key={m}
                onClick={() => changeMode(m)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  params.mode === m ? 'bg-white shadow text-blue-700' : 'text-slate-600'
                }`}
              >
                {m === 'highway' ? '公路' : '城市道路'}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">道路等级</span>
            <select
              className="rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={params.grade}
              onChange={(e) => changeGrade(e.target.value)}
            >
              {gradeList.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">设计速度</span>
            <select
              className="rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={params.designSpeed}
              onChange={(e) => changeSpeed(Number(e.target.value))}
            >
              {speeds.map((s) => (
                <option key={s} value={s}>
                  {s} km/h
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">路面类型</span>
            <select
              className="rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={params.pavementType}
              onChange={(e) => changePavementType(e.target.value as PavementType)}
            >
              <option value="asphalt">沥青混凝土</option>
              <option value="concrete">水泥混凝土</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm ml-auto">
            <span className="text-slate-500">工程名称</span>
            <input
              className="rounded border border-slate-300 px-2 py-1.5 text-sm w-44"
              placeholder="选填"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[320px_1fr] items-start">
        {/* 参数面板 */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-1">断面参数</h2>
          <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
            {gradeLabel(params.mode, params.grade)} · {params.designSpeed} km/h，已填入规范默认值，可手动调整。
          </p>

          <div className="divide-y divide-slate-100">
            {params.mode === 'highway' ? (
              <>
                <Num label="单向车道数" value={params.lanesPerDirection} step={1} min={1} unit="条" onChange={(v) => setField('lanesPerDirection', Math.round(v))} />
                <Num label="车道宽度" value={params.laneWidth} onChange={(v) => setField('laneWidth', v)} />
                <Num label="中央分隔带" value={params.medianWidth} onChange={(v) => setField('medianWidth', v)} />
                <Num label="左侧路缘带" value={params.innerShoulder} onChange={(v) => setField('innerShoulder', v)} />
                <Num label="硬路肩" value={params.hardShoulder} onChange={(v) => setField('hardShoulder', v)} />
                <Num label="土路肩" value={params.earthShoulder} onChange={(v) => setField('earthShoulder', v)} />
              </>
            ) : (
              <>
                <Num label="单向机动车道数" value={params.lanesPerDirection} step={1} min={1} unit="条" onChange={(v) => setField('lanesPerDirection', Math.round(v))} />
                <Num label="机动车道宽度" value={params.laneWidth} onChange={(v) => setField('laneWidth', v)} />
                <Num label="中央分隔带" value={params.medianWidth} onChange={(v) => setField('medianWidth', v)} />
                <Num label="左侧路缘带" value={params.innerShoulder} onChange={(v) => setField('innerShoulder', v)} />
                <Num label="侧分带" value={params.separatorWidth} onChange={(v) => setField('separatorWidth', v)} />
                <Num label="非机动车道" value={params.bikeLaneWidth} onChange={(v) => setField('bikeLaneWidth', v)} />
                <Num label="路缘石宽" value={params.curbWidth} step={0.05} onChange={(v) => setField('curbWidth', v)} />
                <Num label="人行道" value={params.sidewalkWidth} onChange={(v) => setField('sidewalkWidth', v)} />
              </>
            )}
            <Num label="路拱横坡" value={params.crossSlope} step={0.5} unit="%" onChange={(v) => setField('crossSlope', v)} />
            <Num label="道路长度" value={params.roadLength} step={50} unit="m" onChange={(v) => setField('roadLength', v)} />
          </div>

          {/* 路面结构层厚 */}
          <h3 className="font-semibold text-slate-800 mt-4 mb-2 text-sm">路面结构层厚（cm）</h3>
          <div className="divide-y divide-slate-100">
            {params.layers.map((l) => (
              <Num
                key={l.key}
                label={`${l.name} ${l.material.split(' ')[0]}`}
                value={l.thickness}
                step={1}
                unit="cm"
                onChange={(v) => setLayerThickness(l.key, v)}
              />
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 p-2.5">
            <p className="text-[11px] text-slate-500 leading-relaxed">{meta.code}</p>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{meta.note}</p>
          </div>
        </aside>

        {/* 结果区 */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
              {(
                [
                  ['section', '标准横断面'],
                  ['pavement', '路面结构'],
                  ['quantities', '工程量表'],
                ] as [Tab, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`px-3.5 py-1.5 rounded-md font-medium transition-colors ${
                    tab === k ? 'bg-white shadow text-blue-700' : 'text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {tab === 'section' && (
                <>
                  <label className="flex items-center gap-1.5 text-xs text-slate-500">
                    <input type="checkbox" checked={showHalf} onChange={(e) => setShowHalf(e.target.checked)} />
                    只显示半幅
                  </label>
                  <button
                    onClick={exportSvg}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50"
                  >
                    导出 SVG
                  </button>
                </>
              )}
              <button
                onClick={exportDxf}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-900"
              >
                导出 DXF
              </button>
              <button
                onClick={exportExcel}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
              >
                导出 Excel
              </button>
            </div>
          </div>

          <div className="p-3">
            {warnings.length > 0 && (
              <div className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-700 space-y-0.5">
                {warnings.map((w) => (
                  <p key={w}>⚠ {w}</p>
                ))}
              </div>
            )}

            {tab === 'section' && (
              <div className="bg-slate-50 rounded-lg p-1">
                <CrossSectionView
                  params={params}
                  showHalf={showHalf}
                  highlightKey={highlightKey}
                  onHover={setHighlightKey}
                />
              </div>
            )}

            {tab === 'pavement' && (
              <div className="bg-slate-50 rounded-lg p-2">
                <PavementView diagram={diagram} />
              </div>
            )}

            {tab === 'quantities' && (
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-200">
                      <th className="py-2 px-2 font-medium">分项工程</th>
                      <th className="py-2 px-2 font-medium">项目</th>
                      <th className="py-2 px-2 font-medium text-center">单位</th>
                      <th className="py-2 px-2 font-medium text-right">每延米</th>
                      <th className="py-2 px-2 font-medium text-right">总量（{params.roadLength}m）</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quantities.map((r, i) => (
                      <tr key={r.key} className={i % 2 ? 'bg-slate-50/60' : ''}>
                        <td className="py-1.5 px-2 text-slate-500">{r.group}</td>
                        <td className="py-1.5 px-2 text-slate-800">{r.name}</td>
                        <td className="py-1.5 px-2 text-center text-slate-500">{r.unit}</td>
                        <td className="py-1.5 px-2 text-right tabular-nums">{r.perMeter.toFixed(r.decimals)}</td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-medium">
                          {r.total.toLocaleString('zh-CN', { minimumFractionDigits: r.decimals, maximumFractionDigits: r.decimals })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-[11px] text-slate-400 mt-3 px-2">
                  工程量为按标准断面及长度折算的估算值，未计入曲线加宽、交叉口渠化等构造增减。
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 text-white text-sm px-4 py-2 shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
