import type { ISODateString, ISODateTimeString, Mood } from './common'

export interface SavingsProgress {
  goalId: string
  goalName: string
  startAmount: number
  endAmount: number
  change: number
}

export interface WeeklySummary {
  completedTaskCount: number
  totalTaskCount: number
  exerciseCount: number
  exerciseTotalMinutes: number
  totalExpense: number
  savingsProgress: SavingsProgress[]
  habitCompletionRate: Record<string, number>
  moodDistribution: Record<Mood, number>
}

export interface WeeklyReview {
  id: string
  weekStartDate: ISODateString
  weekEndDate: ISODateString
  summary: WeeklySummary
  mostSatisfied?: string
  wantToImprove?: string
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}
