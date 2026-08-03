import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: ReactNode
  color?: string
  bgColor?: string
  className?: string
}

export function Badge({ children, color, bgColor, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-medium',
        className
      )}
      style={{
        color: color ?? '#8B7E6F',
        backgroundColor: bgColor ?? '#F3E9D7',
      }}
    >
      {children}
    </span>
  )
}
