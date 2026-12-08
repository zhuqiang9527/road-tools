import { Link } from 'react-router-dom'

const TOOLS = [
  {
    to: '/cross-section',
    title: '道路标准横断面设计',
    desc: '公路与城市道路两套规范，彩色横断面、路面结构、工程量联动出图，支持导出 DXF 与 Excel。',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 18 L12 11 L22 18" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 21 L22 21" strokeDasharray="3 2" />
      </svg>
    ),
    ready: true,
  },
  {
    to: '/traffic-volume',
    title: '交通量计算',
    desc: '公路与城市道路设计小时交通量、AADT 折算与服务水平分析。',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 20 V10 M9 20 V5 M14 20 V13 M19 20 V8" strokeLinecap="round" />
      </svg>
    ),
    ready: false,
  },
  {
    to: '/pavement',
    title: '路面结构计算',
    desc: '沥青与水泥混凝土路面结构组合、轴载换算与结构厚度验算。',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="6" width="18" height="4" />
        <rect x="3" y="11" width="18" height="3" />
        <rect x="3" y="15" width="18" height="3" />
      </svg>
    ),
    ready: false,
  },
  {
    to: '/intersection',
    title: '交叉口设计分析',
    desc: '平面交叉口渠化、视距、通行能力与信号配时辅助分析。',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3 V21 M3 12 H21" strokeLinecap="round" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
    ready: false,
  },
]

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-5 py-12">
      <section className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">道路与土木工程在线工具箱</h1>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
          面向道路设计的技术计算与小工具。全部在浏览器本地计算，无需安装、数据不上传；支持导出 DXF 图纸与 Excel 工程量表。
        </p>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
          >
            <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              {t.icon}
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">{t.title}</h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">{t.desc}</p>
            {!t.ready && (
              <span className="absolute top-4 right-4 text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
                开发中
              </span>
            )}
          </Link>
        ))}
      </div>

      <section className="mt-14 rounded-xl bg-slate-900 text-slate-100 p-8">
        <h2 className="text-lg font-semibold">规范依据</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-sm text-slate-300">
          <li>· 《公路工程技术标准》JTG B01-2014</li>
          <li>· 《公路路线设计规范》JTG D20-2017</li>
          <li>· 《城市道路工程设计规范》CJJ 37-2012（2016 年版）</li>
          <li>· 《城市道路路线设计规范》CJJ 193-2012</li>
        </ul>
        <p className="mt-4 text-xs text-slate-400">
          工具内置参数为规范一般值与常用经验组合，具体工程应以现行规范及设计文件为准。
        </p>
      </section>
    </div>
  )
}
