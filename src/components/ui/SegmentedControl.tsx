import { cn } from '@/lib/utils'

interface SegmentedControlOption<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div className={cn('flex bg-champagne-100 rounded-lg p-1 gap-1', className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'flex-1 px-3 py-1.5 rounded-md text-body-sm font-medium transition-all whitespace-nowrap',
            value === opt.value
              ? 'bg-white text-champagne-600 shadow-soft'
              : 'text-ink-400 hover:text-ink-600'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
