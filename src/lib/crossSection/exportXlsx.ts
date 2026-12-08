import type { CrossSectionParams, QuantityRow } from '../standards/types'
import { gradeLabel } from '../standards'
import { totalPavementThicknessCm } from './pavement'

export interface XlsxContext {
  params: CrossSectionParams
  rows: QuantityRow[]
  projectName: string
}

function fmtNum(v: number, decimals: number): number {
  const f = Math.pow(10, decimals)
  return Math.round(v * f) / f
}

export async function exportQuantitiesXlsx(ctx: XlsxContext): Promise<void> {
  const { default: ExcelJS } = await import('exceljs')
  const { params, rows, projectName } = ctx
  const wb = new ExcelJS.Workbook()
  wb.creator = '道路土木工具箱'
  wb.created = new Date()

  const ws = wb.addWorksheet('工程量表', {
    views: [{ state: 'frozen', ySplit: 4 }],
  })

  ws.columns = [
    { key: 'no', width: 8 },
    { key: 'group', width: 20 },
    { key: 'name', width: 40 },
    { key: 'unit', width: 10 },
    { key: 'perMeter', width: 16 },
    { key: 'total', width: 18 },
  ]

  // 标题
  ws.mergeCells('A1:F1')
  const title = ws.getCell('A1')
  title.value = `${projectName ? projectName + ' ' : ''}道路工程量表`
  title.font = { size: 16, bold: true }
  title.alignment = { horizontal: 'center', vertical: 'middle' }
  ws.getRow(1).height = 28

  // 说明
  ws.mergeCells('A2:F2')
  const desc = ws.getCell('A2')
  const modeLabel = params.mode === 'highway' ? '公路' : '城市道路'
  desc.value = `${modeLabel}　${gradeLabel(params.mode, params.grade)}　设计速度 ${params.designSpeed} km/h　道路长度 ${params.roadLength} m　路面结构总厚 ${totalPavementThicknessCm(params.layers)} cm`
  desc.font = { size: 10, color: { argb: 'FF475569' } }
  desc.alignment = { horizontal: 'center' }

  // 表头
  const headerRow = ws.getRow(4)
  headerRow.values = ['序号', '分项工程', '项目名称', '单位', '每延米数量', `总数量（L=${params.roadLength}m）`]
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.border = {
      top: { style: 'thin' }, left: { style: 'thin' },
      bottom: { style: 'thin' }, right: { style: 'thin' },
    }
  })
  headerRow.height = 22

  let r = 5
  rows.forEach((row, i) => {
    const dr = ws.getRow(r)
    dr.values = [
      i + 1,
      row.group,
      row.name,
      row.unit,
      fmtNum(row.perMeter, row.decimals),
      fmtNum(row.total, row.decimals),
    ]
    dr.eachCell((cell, col) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      }
      if (col === 1 || col === 4) cell.alignment = { horizontal: 'center' }
      if (col === 5 || col === 6) cell.numFmt = '#,##0.00'
    })
    r++
  })

  // 注
  r += 1
  ws.mergeCells(`A${r}:F${r}`)
  const note = ws.getCell(`A${r}`)
  note.value =
    '注：工程量为按标准断面及道路长度折算的估算值，未计入曲线加宽、交叉口渠化、加铺转角等构造增减；实际以设计图纸为准。'
  note.font = { size: 9, italic: true, color: { argb: 'FF64748B' } }
  note.alignment = { wrapText: true, vertical: 'top' }
  ws.getRow(r).height = 32

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer as unknown as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${projectName || '道路'}工程量表.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
