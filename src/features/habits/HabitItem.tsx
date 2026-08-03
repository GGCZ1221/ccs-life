import confetti from 'canvas-confetti'
import {
  Moon, Sun, Droplet, Pill, Dumbbell, Book, PiggyBank, CheckCircle2, Flame, Clock,
} from 'lucide-react'
import type { Habit } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  moon: Moon,
  sun: Sun,
  droplet: Droplet,
  pill: Pill,
  dumbbell: Dumbbell,
  book: Book,
  'piggy-bank': PiggyBank,
}

interface HabitItemProps {
  habit: Habit
  date: string
  isCompleted: boolean
  timeValue?: string
  streak: number
}

export function HabitItem({ habit, date, isCompleted, timeValue, streak }: HabitItemProps) {
  const toggleHabitLog = useAppStore((s) => s.toggleHabitLog)
  const setHabitTimeValue = useAppStore((s) => s.setHabitTimeValue)

  const fireConfetti = () => {
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { x: 0.5, y: 0.5 },
      colors: [habit.color, '#C9A876', '#FFD699'],
    })
  }

  const handleCheck = () => {
    if (habit.type === 'simple_check') {
      if (!isCompleted) {
        fireConfetti()
      }
      toggleHabitLog(habit.id, date)
    }
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = e.target.value
    if (time) {
      if (!isCompleted) {
        fireConfetti()
      }
      setHabitTimeValue(habit.id, date, time)
    }
  }

  const IconComponent = ICON_MAP[habit.icon] || CheckCircle2

  return (
    <div
      className={cn(
        'flex items-center gap-3 py-3 px-1 transition-all',
        isCompleted && 'opacity-90'
      )}
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
        style={{
          backgroundColor: isCompleted ? `${habit.color}20` : '#F3E9D7',
        }}
      >
        <IconComponent
          size={20}
          className={isCompleted ? 'text-white' : 'text-ink-400'}
          style={{ color: isCompleted ? habit.color : undefined }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-body-sm font-medium text-ink-700">{habit.name}</span>
          {habit.type === 'time_point' && (
            <span className="text-caption text-ink-300 flex items-center gap-0.5">
              <Clock size={10} />
              时间记录
            </span>
          )}
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-1 text-caption text-amber-500 font-medium">
            <Flame size={12} />
            {streak}天
          </div>
        )}
      </div>

      {/* Action */}
      {habit.type === 'simple_check' ? (
        <button
          onClick={handleCheck}
          className={cn(
            'w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all active:scale-90',
            isCompleted
              ? 'border-transparent'
              : 'border-champagne-300 hover:border-champagne-400'
          )}
          style={{
            backgroundColor: isCompleted ? habit.color : 'transparent',
          }}
        >
          {isCompleted && <CheckCircle2 size={18} className="text-white" />}
        </button>
      ) : (
        <div className="flex items-center gap-2 flex-shrink-0">
          <input
            type="time"
            value={timeValue || ''}
            onChange={handleTimeChange}
            className={cn(
              'w-28 px-2 py-1.5 rounded-lg text-body-sm text-ink-600',
              'bg-champagne-50 border border-champagne-200',
              'focus:border-champagne-400 focus:outline-none focus:ring-1 focus:ring-champagne-200',
              isCompleted && 'bg-white border-2'
            )}
            style={{
              borderColor: isCompleted ? habit.color : undefined,
            }}
          />
          {isCompleted && timeValue && (
            <CheckCircle2 size={18} style={{ color: habit.color }} />
          )}
        </div>
      )}
    </div>
  )
}
