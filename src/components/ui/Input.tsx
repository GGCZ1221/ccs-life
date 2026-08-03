import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full px-4 py-2.5 rounded-lg bg-champagne-50 border border-champagne-200',
        'text-ink-700 text-body placeholder:text-ink-300',
        'transition-all focus:border-champagne-400 focus:bg-white focus:ring-2 focus:ring-champagne-200/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full px-4 py-2.5 rounded-lg bg-champagne-50 border border-champagne-200',
        'text-ink-700 text-body placeholder:text-ink-300 resize-none',
        'transition-all focus:border-champagne-400 focus:bg-white focus:ring-2 focus:ring-champagne-200/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Textarea.displayName = 'Textarea'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'w-full px-4 py-2.5 rounded-lg bg-champagne-50 border border-champagne-200',
        'text-ink-700 text-body',
        'transition-all focus:border-champagne-400 focus:bg-white focus:ring-2 focus:ring-champagne-200/50',
        'disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
)
Select.displayName = 'Select'
