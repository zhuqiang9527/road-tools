import { Link } from 'react-router-dom'

export default function ToolPlaceholder({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="max-w-3xl mx-auto px-5 py-20 text-center">
      <div className="inline-flex w-14 h-14 rounded-full bg-amber-50 text-amber-500 items-center justify-center mb-5">
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 text-slate-600">{desc}</p>
      <p className="mt-2 text-sm text-slate-400">该工具正在开发中，敬请期待。</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/cross-section" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700">
          先去体验横断面工具
        </Link>
        <Link to="/" className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm hover:bg-slate-50">
          返回首页
        </Link>
      </div>
    </div>
  )
}
