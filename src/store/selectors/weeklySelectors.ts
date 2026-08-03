import type {
  Task, ExerciseRecord, ExpenseRecord, SavingsGoal,
  MoodEntry, Habit, HabitLog, Mood,
} from '@/types'
import { getWeekDays } from '@/lib/date'
import { selectTasksByDate } from './taskSelectors'

export function generateWeeklySummary(
  tasks: Task[],
  exerciseRecords: ExerciseRecord[],
  expenses: ExpenseRecord[],
  savingsGoals: SavingsGoal[],
  habits: Habit[],
  habitLogs: HabitLog[],
  moodEntries: MoodEntry[],
  weekStartDate: string
) {
  const weekDays = getWeekDays(weekStartDate)
  const weekStart = weekDays[0]
  const weekEnd = weekDays[weekDays.length - 1]

  const weekTasks = tasks.filter((t) => t.date >= weekStart && t.date <= weekEnd)
  const completedTaskCount = weekTasks.filter((t) => t.isCompleted).length
  const totalTaskCount = weekTasks.length

  const weekExercises = exerciseRecords.filter(
    (e) => e.date >= weekStart && e.date <= weekEnd
  )
  const exerciseCount = weekExercises.length
  const exerciseTotalMinutes = weekExercises.reduce((sum, e) => sum + e.durationMin, 0)

  const weekExpenses = expenses.filter((e) => e.date >= weekStart && e.date <= weekEnd)
  const totalExpense = weekExpenses.reduce((sum, e) => sum + e.amount, 0)

  const savingsProgress = savingsGoals.map((g) => ({
    goalId: g.id,
    goalName: g.name,
    startAmount: g.currentAmount,
    endAmount: g.currentAmount,
    change: 0,
  }))

  const habitCompletionRate: Record<string, number> = {}
  habits.forEach((h) => {
    const logs = habitLogs.filter(
      (l) => l.habitId === h.id && l.isCompleted && l.date >= weekStart && l.date <= weekEnd
    )
    habitCompletionRate[h.id] = weekDays.length > 0 ? logs.length / weekDays.length : 0
  })

  const moodDistribution: Record<Mood, number> = {
    happy: 0, calm: 0, fulfilled: 0, tired: 0, anxious: 0, sad: 0,
  }
  moodEntries
    .filter((m) => m.date >= weekStart && m.date <= weekEnd)
    .forEach((m) => {
      moodDistribution[moodDistribution.hasOwnProperty(m.mood) ? m.mood : 'calm']++
    })

  return {
    completedTaskCount,
    totalTaskCount,
    exerciseCount,
    exerciseTotalMinutes,
    totalExpense,
    savingsProgress,
    habitCompletionRate,
    moodDistribution,
  }
}
