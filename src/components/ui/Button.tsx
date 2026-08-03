import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-champagne-500 text-white hover:bg-champagne-600 active:scale-95',
  secondary: 'bg-white text-champagne-500 border border-champagne-300 hover:bg-champagne-50 active:scale-95',
  ghost: 'bg-champagne-200/60 text-ink-500 hover:bg-champagne-200 active:scale-95',
  danger: 'bg-error/90 text-white hover:bg-error active:scale-95',
}

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-caption rounded-lg',
  md: 'px-5 py-2.5 text-body-sm rounded-full',
  lg: 'px-6 py-3 text-body rounded-full',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth, className, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
)

Button.displayName = 'Button'
