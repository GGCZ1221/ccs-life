import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Badge } from '@/components/ui/Badge'
import { selectTaskCompletionRate } from '@/store/selectors/taskSelectors'
import { selectTodayCompletedHabits } from '@/store/selectors/habitSelectors'
import { todayStr } from '@/lib/date'
import { CheckSquare, Activity, Dumbbell, Smile } from 'lucide-react'

export function TodayProgressCard() {
  const navigate = useNavigate()
  const tasks = useAppStore((s) => s.tasks)
  const habits = useAppStore((s) => s.habits)
  const habitLogs = useAppStore((s) => s.habitLogs)
  const exerciseRecords = useAppStore((s) => s.exerciseRecords)
  const moodEntries = useAppStore((s) => s.moodEntries)

  const today = todayStr()

  const activeHabits = habits.filter((h) => h.isActive)
  const completedHabits = selectTodayCompletedHabits(habitLogs, today)
  const habitRate = activeHabits.length > 0 ? Math.round((completedHabits / activeHabits.length) * 100) : 0

  const exerciseDone = exerciseRecords.some((e) => e.date === today)
  const moodToday = moodEntries.find((m) => m.date === today)

  const handleNavigate = useCallback(
    (path: string) => {
      navigate(path)
    },
    [navigate],
  )

  const stats = [
    {
      icon: CheckSquare,
      label: '任务',
      value: `${selectTaskCompletionRate(tasks, today)}%`,
      color: '#C9A876',
      bgColor: '#F3E9D7',
      path: '/tasks',
    },
    {
      icon: Activity,
      label: '习惯',
      value: `${habitRate}%`,
      color: '#7FB069',
      bgColor: '#E8F0E1',
      path: '/habits',
    },
    {
      icon: Dumbbell,
      label: '运动',
      value: exerciseDone ? '已完成' : '未开始',
      color: '#8BAABF',
      bgColor: '#E8F0F6',
      path: '/exercise',
    },
    {
      icon: Smile,
      label: '心情',
      value: moodToday ? '已记录' : '未记录',
      color: '#D49B9B',
      bgColor: '#F5EAEA',
      path: '/mood',
    },
  ]

  return (
    <Card padding="md">
      <h3 className="text-base font-semibold text-ink-900 mb-4">今日概览</h3>

      {/* Quick stats row */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <button
              key={stat.path}
              onClick={() => handleNavigate(stat.path)}
              className="flex flex-col items-center p-2 rounded-lg hover:bg-champagne-50 transition-colors active:scale-95"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center mb-1"
                style={{ backgroundColor: stat.bgColor }}
              >
                <Icon size={15} style={{ color: stat.color }} />
              </div>
              <span className="text-xs text-ink-400 mb-0.5">{stat.label}</span>
              <span className="text-xs font-semibold text-ink-700">{stat.value}</span>
            </button>
          )
        })}
      </div>

      {/* Progress bars */}
      <div className="space-y-3">
        {/* Task completion */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-caption text-ink-400">任务完成</span>
            <span className="text-caption font-medium text-ink-600">
              {selectTaskCompletionRate(tasks, today)}%
            </span>
          </div>
          <ProgressBar
            value={selectTaskCompletionRate(tasks, today)}
            color="#C9A876"
          />
        </div>

        {/* Habit completion */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-caption text-ink-400">习惯完成</span>
            <span className="text-caption font-medium text-ink-600">
              {completedHabits}/{activeHabits.length}
            </span>
          </div>
          <ProgressBar
            value={completedHabits}
            max={activeHabits.length}
            color="#7FB069"
          />
        </div>

        {/* Exercise status */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-caption text-ink-400">今日运动</span>
          <Badge
            color={exerciseDone ? '#7FB069' : '#B0A89E'}
            bgColor={exerciseDone ? '#E8F0E1' : '#F3E9D7'}
          >
            {exerciseDone ? '已完成' : '未运动'}
          </Badge>
        </div>
      </div>
    </Card>
  )
}
