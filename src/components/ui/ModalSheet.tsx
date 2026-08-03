import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface ModalSheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export function ModalSheet({ open, onClose, title, children, className }: ModalSheetProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = '' }
    }
  }, [open])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 100) {
      onClose()
    }
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <motion.div
            className="absolute inset-0 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          {isDesktop ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={cn(
                'relative bg-white rounded-2xl shadow-float w-full max-w-md mx-4 p-5',
                className
              )}
            >
              {title && (
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-h2 text-ink-900">{title}</h2>
                  <button onClick={onClose} className="text-ink-300 hover:text-ink-500 p-1">
                    <X size={20} />
                  </button>
                </div>
              )}
              {children}
            </motion.div>
          ) : (
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.4 }}
              onDragEnd={handleDragEnd}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className={cn(
                'relative bg-white rounded-t-2xl shadow-float w-full max-h-[85vh] overflow-y-auto',
                className
              )}
            >
              {/* Drag handle */}
              <div className="sticky top-0 bg-white pt-3 pb-2 px-5 z-10">
                <div className="w-10 h-1 bg-champagne-200 rounded-full mx-auto mb-3 cursor-grab active:cursor-grabbing" />
                {title && (
                  <div className="flex items-center justify-between">
                    <h2 className="text-h2 text-ink-900">{title}</h2>
                    <button onClick={onClose} className="text-ink-300 hover:text-ink-500 p-1">
                      <X size={20} />
                    </button>
                  </div>
                )}
              </div>
              <div className="px-5 pb-8">{children}</div>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
