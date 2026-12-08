import { NavLink, Outlet, useLocation } from 'react-router-dom'

const NAV = [
  { to: '/', label: '首页', end: true },
  { to: '/cross-section', label: '横断面设计' },
  { to: '/traffic-volume', label: '交通量计算' },
  { to: '/pavement', label: '路面结构' },
  { to: '/intersection', label: '交叉口设计' },
]

export default function Layout() {
  const loc = useLocation()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2 font-semibold tracking-wide">
            <span className="inline-flex w-7 h-7 items-center justify-center rounded bg-blue-600">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 16 L12 10 L21 16" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 19 L21 19" strokeDasharray="3 2" strokeLinecap="round" />
              </svg>
            </span>
            道路土木工具箱
          </NavLink>
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded transition-colors ${
                    isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 py-6 text-xs text-slate-500 flex flex-col gap-1">
          <p>本站计算与出图结果仅供方案比选与初步设计参考，正式设计须依据现行规范并由注册专业人员复核。</p>
          <p>规范依据：《公路工程技术标准》JTG B01-2014、《公路路线设计规范》JTG D20-2017、《城市道路工程设计规范》CJJ 37-2012(2016版)。</p>
          <p className="text-slate-400">© {new Date().getFullYear()} 道路土木工具箱 · 纯前端计算，数据不上传</p>
        </div>
      </footer>
    </div>
  )
}
