import { useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Habit } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { selectHabitLogsForMonth, selectHabitCompletionRate } from '@/store/selectors/habitSelectors'
import { getCalendarDays, format, parseISO, isSameDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/Card'

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

interface HabitCalendarProps {
  habit: Habit
}

export function HabitCalendar({ habit }: HabitCalendarProps) {
  const habitLogs = useAppStore((s) => s.habitLogs)
  const [year, setMonth] = [new Date().getFullYear(), new Date().getMonth()]
  
  const [displayYear, displayMonth] = [
    new Date().getFullYear(),
    new Date().getMonth(),
  ]

  const calendarDays = useMemo(
    () => getCalendarDays(displayYear, displayMonth),
    [displayYear, displayMonth]
  )

  const monthLogs = useMemo(
    () => selectHabitLogsForMonth(habitLogs, habit.id, displayYear, displayMonth),
    [habitLogs, habit.id, displayYear, displayMonth]
  )

  const completionRate = useMemo(
    () => selectHabitCompletionRate(habitLogs, habit.id, displayYear, displayMonth),
    [habitLogs, habit.id, displayYear, displayMonth]
  )

  const today = format(new Date(), 'yyyy-MM-dd')

  return (
    <Card padding="sm">
      <div className="flex items-center justify-between mb-3">
        <button className="w-7 h-7 flex items-center justify-center rounded-full text-ink-300 hover:text-ink-500 hover:bg-champagne-50 transition-colors">
          <ChevronLeft size={16} />
        </button>
        <span className="text-body-sm font-medium text-ink-600">
          {displayYear}年{displayMonth + 1}月
        </span>
        <button className="w-7 h-7 flex items-center justify-center rounded-full text-ink-300 hover:text-ink-500 hover:bg-champagne-50 transition-colors">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Completion rate */}
      <div className="mb-3 text-center">
        <span className="text-caption text-ink-400">
          本月打卡率{' '}
          <span className="text-champagne-500 font-semibold">{completionRate}%</span>
        </span>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAY_LABELS.map((day) => (
          <div key={day} className="text-center text-caption text-ink-300 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((dateStr, idx) => {
          if (!dateStr) {
            return <div key={`empty-${idx}`} className="aspect-square" />
          }

          const isChecked = monthLogs[dateStr]?.isCompleted
          const isCurrentDay = isSameDate(dateStr, today)

          return (
            <div
              key={dateStr}
              className="aspect-square flex flex-col items-center justify-center"
            >
              <div
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-caption transition-all',
                  isCurrentDay && 'ring-2 ring-champagne-300 ring-offset-1',
                  isChecked
                    ? 'text-white font-medium'
                    : 'text-ink-400 bg-champagne-50'
                )}
                style={{
                  backgroundColor: isChecked ? habit.color : undefined,
                }}
              >
                {parseISO(dateStr).getDate()}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
