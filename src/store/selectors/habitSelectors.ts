import type { HabitLog } from '@/types'

export function selectHabitLogForDate(
  logs: HabitLog[],
  habitId: string,
  date: string
): HabitLog | undefined {
  return logs.find((l) => l.habitId === habitId && l.date === date)
}

export function selectHabitStreak(
  logs: HabitLog[],
  habitId: string,
  endDate: string
): number {
  const habitLogs = logs
    .filter((l) => l.habitId === habitId && l.isCompleted && l.date <= endDate)
    .map((l) => l.date)
    .sort((a, b) => b.localeCompare(a))

  if (habitLogs.length === 0) return 0

  let streak = 0
  let expectedDate = endDate

  for (const logDate of habitLogs) {
    if (logDate === expectedDate) {
      streak++
      expectedDate = shiftDateStr(expectedDate, -1)
    } else if (logDate < expectedDate) {
      break
    }
  }

  return streak
}

export function selectHabitCompletionRate(
  logs: HabitLog[],
  habitId: string,
  year: number,
  month: number
): number {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthLogs = logs.filter(
    (l) => l.habitId === habitId && l.isCompleted && l.date.startsWith(prefix)
  )
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  return Math.round((monthLogs.length / daysInMonth) * 100)
}

export function selectTodayCompletedHabits(
  logs: HabitLog[],
  date: string
): number {
  return logs.filter((l) => l.date === date && l.isCompleted).length
}

export function selectHabitLogsForMonth(
  logs: HabitLog[],
  habitId: string,
  year: number,
  month: number
): Record<string, HabitLog> {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const result: Record<string, HabitLog> = {}
  logs
    .filter((l) => l.habitId === habitId && l.date.startsWith(prefix))
    .forEach((l) => {
      result[l.date] = l
    })
  return result
}

function shiftDateStr(date: string, days: number): string {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
