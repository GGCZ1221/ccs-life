import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { BottomTabBar } from './BottomTabBar'
import { SideBar } from './SideBar'

export function AppLayout() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const location = useLocation()

  return (
    <div className="min-h-screen bg-champagne-100">
      {isDesktop ? <SideBar /> : <BottomTabBar />}
      <main className={isDesktop ? 'md:ml-[240px]' : 'pb-20'}>
        <div className="mx-auto max-w-[1024px] px-4 md:px-8 py-4 md:py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
