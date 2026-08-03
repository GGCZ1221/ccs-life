import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { generateWeeklySummary } from '@/store/selectors/weeklySelectors'
import { getWeekRange, todayStr } from '@/lib/date'
import { BarChart3, CheckSquare, Dumbbell, Receipt, Activity, ChevronRight } from 'lucide-react'

export function WeeklySummaryCard() {
  const navigate = useNavigate()
  const tasks = useAppStore((s) => s.tasks)
  const exerciseRecords = useAppStore((s) => s.exerciseRecords)
  const expenses = useAppStore((s) => s.expenses)
  const savingsGoals = useAppStore((s) => s.savingsGoals)
  const habits = useAppStore((s) => s.habits)
  const habitLogs = useAppStore((s) => s.habitLogs)
  const moodEntries = useAppStore((s) => s.moodEntries)

  const summary = useMemo(() => {
    const { start } = getWeekRange(todayStr())
    return generateWeeklySummary(
      tasks,
      exerciseRecords,
      expenses,
      savingsGoals,
      habits,
      habitLogs,
      moodEntries,
      start,
    )
  }, [tasks, exerciseRecords, expenses, savingsGoals, habits, habitLogs, moodEntries])

  const taskRate = summary.totalTaskCount > 0
    ? Math.round((summary.completedTaskCount / summary.totalTaskCount) * 100)
    : 0

  const activeHabits = habits.filter((h) => h.isActive)
  const avgHabitRate = activeHabits.length > 0
    ? Math.round(
        (Object.values(summary.habitCompletionRate).reduce((sum, r) => sum + r, 0) /
          activeHabits.length) *
          100
      )
    : 0

  const statItems = [
    {
      icon: CheckSquare,
      label: '任务完成',
      value: `${summary.completedTaskCount}/${summary.totalTaskCount}`,
      rate: taskRate,
      color: '#C9A876',
    },
    {
      icon: Dumbbell,
      label: '运动',
      value: summary.exerciseCount > 0
        ? `${summary.exerciseCount}次 ${summary.exerciseTotalMinutes}分钟`
        : '暂无记录',
      rate: 0,
      color: '#8BAABF',
      showBar: true,
      barValue: summary.exerciseCount,
      barMax: 4,
    },
    {
      icon: Receipt,
      label: '本周支出',
      value: `¥${summary.totalExpense.toFixed(0)}`,
      rate: 0,
      color: '#D49B9B',
    },
    {
      icon: Activity,
      label: '习惯完成',
      value: `${avgHabitRate}%`,
      rate: avgHabitRate,
      color: '#7FB069',
    },
  ]

  return (
    <Card padding="md">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 size={18} className="text-champagne-500" />
        <h3 className="text-base font-semibold text-ink-900">本周概览</h3>
      </div>

      <div className="space-y-3">
        {statItems.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Icon size={14} style={{ color: item.color }} />
                  <span className="text-caption text-ink-400">{item.label}</span>
                </div>
                <span className="text-caption font-medium text-ink-600">{item.value}</span>
              </div>
              {item.rate > 0 && (
                <ProgressBar value={item.rate} color={item.color} />
              )}
              {item.showBar && (
                <ProgressBar
                  value={item.barValue ?? 0}
                  max={item.barMax ?? 4}
                  color={item.color}
                />
              )}
            </div>
          )
        })}
      </div>

      <button
        onClick={() => navigate('/review')}
        className="flex items-center justify-center gap-1 w-full pt-3 mt-2 text-caption text-ink-400 hover:text-ink-600 transition-colors"
      >
        查看周报
        <ChevronRight size={14} />
      </button>
    </Card>
  )
}
