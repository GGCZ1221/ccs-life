import type { Task } from '@/types'
import type { ISODateString } from '@/types'

export function selectTasksByDate(tasks: Task[], date: ISODateString): Task[] {
  return tasks.filter((t) => t.date === date)
}

export function selectTopThreeTasks(tasks: Task[], date: ISODateString): Task[] {
  return tasks.filter((t) => t.date === date && t.isTopThree)
}

export function selectCompletedTasks(tasks: Task[], date: ISODateString): Task[] {
  return tasks.filter((t) => t.date === date && t.isCompleted)
}

export function selectTaskCompletionRate(tasks: Task[], date: ISODateString): number {
  const dayTasks = selectTasksByDate(tasks, date)
  if (dayTasks.length === 0) return 0
  const completed = dayTasks.filter((t) => t.isCompleted).length
  return Math.round((completed / dayTasks.length) * 100)
}

export function selectTasksByDateRange(tasks: Task[], startDate: string, endDate: string): Task[] {
  return tasks.filter((t) => t.date >= startDate && t.date <= endDate)
}

export function selectUncompletedTasksBeforeDate(tasks: Task[], date: string): Task[] {
  return tasks.filter((t) => t.date < date && !t.isCompleted)
}

export function selectTimelineTasks(tasks: Task[], date: ISODateString): Task[] {
  return selectTasksByDate(tasks, date)
    .sort((a, b) => {
      if (!a.time && !b.time) return 0
      if (!a.time) return 1
      if (!b.time) return -1
      return a.time.localeCompare(b.time)
    })
}
