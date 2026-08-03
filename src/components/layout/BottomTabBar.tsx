import { NavLink, useLocation } from 'react-router-dom'
import { Home, ListTodo, Heart, CheckCircle2, MoreHorizontal, Dumbbell, Wallet, Utensils, BarChart3, Settings } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const mainTabs = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/tasks', icon: ListTodo, label: '计划' },
  { to: '/mood', icon: Heart, label: '心情' },
  { to: '/habits', icon: CheckCircle2, label: '习惯' },
]

const moreItems = [
  { to: '/exercise', icon: Dumbbell, label: '运动' },
  { to: '/expenses', icon: Wallet, label: '开支' },
  { to: '/recipe', icon: Utensils, label: '食谱' },
  { to: '/review', icon: BarChart3, label: '复盘' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export function BottomTabBar() {
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()

  const isMoreActive = moreItems.some((item) => item.to === location.pathname)

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-champagne-200 safe-bottom">
        <div className="flex items-center justify-around h-16 max-w-[480px] mx-auto">
          {mainTabs.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 w-16 h-14 transition-colors',
                  isActive ? 'text-champagne-500' : 'text-ink-300'
                )
              }
            >
              <Icon size={22} strokeWidth={1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </NavLink>
          ))}
          <button
            onClick={() => setMoreOpen(true)}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 w-16 h-14 transition-colors',
              isMoreActive ? 'text-champagne-500' : 'text-ink-300'
            )}
          >
            <MoreHorizontal size={22} strokeWidth={1.5} />
            <span className="text-[10px] font-medium">更多</span>
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-black/20 animate-fade-in" />
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 pb-8 shadow-float animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-champagne-200 rounded-full mx-auto mb-4" />
            <div className="grid grid-cols-3 gap-3">
              {moreItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl transition-colors',
                      isActive ? 'bg-champagne-100 text-champagne-500' : 'bg-champagne-50 text-ink-500'
                    )
                  }
                >
                  <Icon size={24} strokeWidth={1.5} />
                  <span className="text-xs font-medium">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
