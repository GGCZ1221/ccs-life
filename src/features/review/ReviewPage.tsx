import { useState, useMemo, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Textarea } from '@/components/ui/Input'
import { generateWeeklySummary } from '@/store/selectors/weeklySelectors'
import { todayStr, getWeekRange, shiftDate, formatDateChinese } from '@/lib/date'
import { format, parseISO } from 'date-fns'
import type { Mood, WeeklyReview } from '@/types'
import { MOOD_LABELS, MOOD_COLORS, MOOD_EMOJIS } from '@/types'
import {
  ChevronLeft, ChevronRight, Save, ClipboardList,
  Dumbbell, Wallet, CheckCircle2, FileText, History,
} from 'lucide-react'

export function ReviewPage() {
  const tasks = useAppStore((s) => s.tasks)
  const exerciseRecords = useAppStore((s) => s.exerciseRecords)
  const expenses = useAppStore((s) => s.expenses)
  const savingsGoals = useAppStore((s) => s.savingsGoals)
  const habits = useAppStore((s) => s.habits)
  const habitLogs = useAppStore((s) => s.habitLogs)
  const moodEntries = useAppStore((s) => s.moodEntries)
  const weeklyReviews = useAppStore((s) => s.weeklyReviews)
  const saveWeeklyReview = useAppStore((s) => s.saveWeeklyReview)
  const { showToast } = useToast()

  const today = todayStr()
  const currentWeek = getWeekRange(today)
  const [selectedWeekStart, setSelectedWeekStart] = useState(currentWeek.start)

  const selectedWeek = getWeekRange(selectedWeekStart)
  const existingReview = weeklyReviews.find((r) => r.weekStartDate === selectedWeek.start)

  const summary = useMemo(
    () =>
      generateWeeklySummary(
        tasks,
        exerciseRecords,
        expenses,
        savingsGoals,
        habits,
        habitLogs,
        moodEntries,
        selectedWeekStart,
      ),
    [tasks, exerciseRecords, expenses, savingsGoals, habits, habitLogs, moodEntries, selectedWeekStart],
  )

  const [mostSatisfied, setMostSatisfied] = useState(existingReview?.mostSatisfied ?? '')
  const [wantToImprove, setWantToImprove] = useState(existingReview?.wantToImprove ?? '')

  // Sync form state when switching weeks
  useEffect(() => {
    setMostSatisfied(existingReview?.mostSatisfied ?? '')
    setWantToImprove(existingReview?.wantToImprove ?? '')
  }, [existingReview])

  const handlePrevWeek = () => setSelectedWeekStart(shiftDate(selectedWeekStart, -7))
  const handleNextWeek = () => setSelectedWeekStart(shiftDate(selectedWeekStart, 7))

  const handleSave = () => {
    const review: WeeklyReview = {
      id: existingReview?.id ?? crypto.randomUUID(),
      weekStartDate: selectedWeek.start,
      weekEndDate: selectedWeek.end,
      summary: {
        completedTaskCount: summary.completedTaskCount,
        totalTaskCount: summary.totalTaskCount,
        exerciseCount: summary.exerciseCount,
        exerciseTotalMinutes: summary.exerciseTotalMinutes,
        totalExpense: summary.totalExpense,
        savingsProgress: summary.savingsProgress,
        habitCompletionRate: summary.habitCompletionRate,
        moodDistribution: summary.moodDistribution,
      },
      mostSatisfied: mostSatisfied || undefined,
      wantToImprove: wantToImprove || undefined,
      createdAt: existingReview?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    saveWeeklyReview(review)
    showToast('周回顾已保存')
  }

  const weekLabel = `${formatDateChinese(selectedWeek.start)} - ${formatDateChinese(selectedWeek.end)}`

  const pastReviews = weeklyReviews
    .filter((r) => r.weekStartDate !== selectedWeek.start)
    .sort((a, b) => b.weekStartDate.localeCompare(a.weekStartDate))

  const activeHabits = useMemo(
    () => habits.filter((h) => h.isActive),
    [habits],
  )

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-h1 text-ink-900">周回顾</h1>
        <p className="text-body-sm text-ink-400 mt-1">{formatDateChinese(today)}</p>
      </div>

      <div className="px-4 space-y-4">
        {/* Week selector */}
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevWeek}
            className="p-1 text-ink-400 hover:text-ink-600 transition-colors"
          >
            <ChevronLeft size={22} />
          </button>
          <span className="text-body font-medium text-ink-900">{weekLabel}</span>
          <button
            onClick={handleNextWeek}
            disabled={selectedWeekStart >= currentWeek.start}
            className="p-1 text-ink-400 hover:text-ink-600 transition-colors disabled:opacity-30"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Tasks */}
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 size={16} className="text-champagne-500" />
              <span className="text-body-sm text-ink-400">任务完成</span>
            </div>
            <p className="text-h3 font-bold text-ink-900">
              {summary.completedTaskCount}/{summary.totalTaskCount}
            </p>
            {summary.totalTaskCount > 0 && (
              <ProgressBar
                value={summary.completedTaskCount}
                max={summary.totalTaskCount}
                color="#7FB069"
                className="mt-2"
              />
            )}
            {summary.totalTaskCount === 0 && (
              <p className="text-caption text-ink-300 mt-1">本周无任务</p>
            )}
          </Card>

          {/* Exercise */}
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-2">
              <Dumbbell size={16} className="text-champagne-500" />
              <span className="text-body-sm text-ink-400">运动</span>
            </div>
            <p className="text-h3 font-bold text-ink-900">
              {summary.exerciseCount}次
            </p>
            <p className="text-caption text-ink-300">
              {summary.exerciseTotalMinutes} 分钟
            </p>
          </Card>

          {/* Expenses */}
          <Card padding="sm" className="col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={16} className="text-champagne-500" />
              <span className="text-body-sm text-ink-400">本周支出</span>
            </div>
            <p className="text-h2 font-bold text-ink-900">
              ¥{summary.totalExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
          </Card>
        </div>

        {/* Habits */}
        {activeHabits.length > 0 && (
          <Card>
            <h3 className="text-body font-medium text-ink-900 mb-3">习惯完成率</h3>
            <div className="space-y-2.5">
              {activeHabits.map((habit) => {
                const rate = summary.habitCompletionRate[habit.id] ?? 0
                const percent = Math.round(rate * 100)
                return (
                  <div key={habit.id}>
                    <div className="flex justify-between text-body-sm mb-1">
                      <span className="text-ink-700">{habit.name}</span>
                      <span className="text-ink-400">{percent}%</span>
                    </div>
                    <ProgressBar
                      value={percent}
                      max={100}
                      color={habit.color}
                      className="h-1.5"
                    />
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {/* Mood Distribution */}
        {Object.values(summary.moodDistribution).some((v) => v > 0) && (
          <Card>
            <h3 className="text-body font-medium text-ink-900 mb-3">心情分布</h3>
            <div className="flex gap-2 flex-wrap">
              {(Object.entries(summary.moodDistribution) as [Mood, number][]).map(
                ([mood, count]) => {
                  if (count === 0) return null
                  const total = (Object.values(summary.moodDistribution) as number[]).reduce(
                    (a, b) => a + b,
                    0,
                  )
                  const pct = total > 0 ? (count / total) * 100 : 0
                  return (
                    <div
                      key={mood}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: MOOD_COLORS[mood] + '40' }}
                    >
                      <span className="text-sm">{MOOD_EMOJIS[mood]}</span>
                      <span className="text-body-sm text-ink-700">
                        {MOOD_LABELS[mood]} {count}天
                      </span>
                    </div>
                  )
                },
              )}
            </div>
          </Card>
        )}

        {/* Review form */}
        <Card>
          <h3 className="text-body font-medium text-ink-900 mb-3 flex items-center gap-2">
            <FileText size={16} className="text-champagne-500" />
            写下你的感想
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-body-sm text-ink-400 mb-1.5">最满意的事</label>
              <Textarea
                rows={3}
                value={mostSatisfied}
                onChange={(e) => setMostSatisfied(e.target.value)}
                placeholder="这周做了什么让你感到自豪的事？"
              />
            </div>
            <div>
              <label className="block text-body-sm text-ink-400 mb-1.5">想要改进的地方</label>
              <Textarea
                rows={3}
                value={wantToImprove}
                onChange={(e) => setWantToImprove(e.target.value)}
                placeholder="下周有什么想做得更好的？"
              />
            </div>
            <Button variant="primary" fullWidth onClick={handleSave}>
              <Save size={16} className="mr-1" />
              保存周回顾
            </Button>
          </div>
        </Card>

        {/* History */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3 flex items-center gap-2">
            <History size={18} className="text-champagne-500" />
            历史回顾
          </h2>
          {pastReviews.length === 0 ? (
            <Card>
              <EmptyState
                icon={<ClipboardList size={28} />}
                title="还没有历史回顾"
                description="完成第一份周回顾后，它们会出现在这里"
              />
            </Card>
          ) : (
            <div className="space-y-2">
              {pastReviews.map((review) => (
                <Card key={review.id} padding="sm">
                  <div className="mb-1">
                    <span className="text-body-sm font-medium text-ink-700">
                      {formatDateChinese(review.weekStartDate)} - {formatDateChinese(review.weekEndDate)}
                    </span>
                  </div>
                  <div className="flex gap-3 text-caption text-ink-400">
                    <span>运动 {review.summary.exerciseCount}次</span>
                    <span>支出 ¥{review.summary.totalExpense.toFixed(0)}</span>
                    <span>
                      任务 {review.summary.completedTaskCount}/{review.summary.totalTaskCount}
                    </span>
                  </div>
                  {review.mostSatisfied && (
                    <p className="text-body-sm text-ink-500 mt-1.5 line-clamp-2">
                      {review.mostSatisfied}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
