import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  barClassName?: string
  color?: string
}

export function ProgressBar({ value, max = 100, className, barClassName, color }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('w-full h-2 bg-champagne-200 rounded-full overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', barClassName)}
        style={{ width: `${percentage}%`, backgroundColor: color ?? '#C9A876' }}
      />
    </div>
  )
}
