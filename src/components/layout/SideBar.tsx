import { NavLink } from 'react-router-dom'
import { Home, ListTodo, Dumbbell, Wallet, Heart, CheckCircle2, Utensils, BarChart3, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: Home, label: '首页概览' },
  { to: '/tasks', icon: ListTodo, label: '每日计划' },
  { to: '/exercise', icon: Dumbbell, label: '运动管理' },
  { to: '/expenses', icon: Wallet, label: '开支记录' },
  { to: '/mood', icon: Heart, label: '心情日记' },
  { to: '/habits', icon: CheckCircle2, label: '习惯打卡' },
  { to: '/recipe', icon: Utensils, label: '今日食谱' },
  { to: '/review', icon: BarChart3, label: '每周复盘' },
]

export function SideBar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-white border-r border-champagne-200 z-30 flex flex-col">
      <div className="px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-champagne-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">CC</span>
          </div>
          <div>
            <h1 className="text-h3 text-ink-900 font-semibold">CC's Life</h1>
            <p className="text-caption text-ink-300">个人成长空间</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm transition-all relative',
                isActive
                  ? 'bg-champagne-100 text-champagne-600 font-medium'
                  : 'text-ink-500 hover:bg-champagne-50'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-champagne-500 rounded-r-full" />
                )}
                <Icon size={20} strokeWidth={1.5} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-champagne-200">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm transition-all',
              isActive
                ? 'bg-champagne-100 text-champagne-600 font-medium'
                : 'text-ink-500 hover:bg-champagne-50'
            )
          }
        >
          <Settings size={20} strokeWidth={1.5} />
          <span>设置</span>
        </NavLink>
      </div>
    </aside>
  )
}
