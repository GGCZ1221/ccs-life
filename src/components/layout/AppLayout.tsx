import { Outlet } from 'react-router-dom'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { BottomTabBar } from './BottomTabBar'
import { SideBar } from './SideBar'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

export function AppLayout() {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  return (
    <div className="min-h-screen bg-champagne-100">
      {isDesktop ? <SideBar /> : <BottomTabBar />}
      <main className={isDesktop ? 'md:ml-[240px]' : 'pb-20'}>
        <div className="mx-auto max-w-[1024px] px-4 md:px-8 py-4 md:py-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  )
}
