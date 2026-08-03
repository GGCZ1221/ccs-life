import type { ISODateTimeString } from './common'
import type { HomeCardOrder } from './home'
import type { ExerciseGoal } from './exercise'
import type { Task } from './task'
import type { ExerciseRecord } from './exercise'
import type { ExpenseRecord, SavingsGoal } from './expense'
import type { MoodEntry } from './mood'
import type { Habit, HabitLog } from './habit'
import type { MealRecord, FoodOption } from './recipe'
import type { WeeklyReview } from './review'

export interface AppSettings {
  theme: 'light'
  accentColor: string
  firstLaunch: boolean
  onboardingCompleted: boolean
  homeCardOrder: HomeCardOrder[]
  weeklyExerciseGoal: ExerciseGoal
  userName?: string
  monthlyBudget?: number
  dailyWaterGoal: number
}

export interface BackupData {
  version: string
  exportDate: ISODateTimeString
  appVersion: string
  checksum: string
  stats: BackupStats
  settings: AppSettings
  tasks: Task[]
  exerciseRecords: ExerciseRecord[]
  expenses: ExpenseRecord[]
  savingsGoals: SavingsGoal[]
  moodEntries: MoodEntry[]
  habits: Habit[]
  habitLogs: HabitLog[]
  mealRecords: MealRecord[]
  foodOptions: FoodOption[]
  weeklyReviews: WeeklyReview[]
}

export interface BackupStats {
  totalRecords: number
  tasks: number
  exerciseRecords: number
  expenses: number
  savingsGoals: number
  moodEntries: number
  habits: number
  habitLogs: number
  mealRecords: number
  foodOptions: number
  weeklyReviews: number
}

export interface ImportPreview {
  stats: BackupStats
  hasIssues: boolean
  issues: string[]
  version: string
  exportDate: string
}

export interface StorageHealth {
  healthy: boolean
  quotaUsed: number
  quotaTotal: number
  quotaPercent: number
  dataSize: number
  dataSizeFormatted: string
  issue?: string
}

export interface AppStore {
  settings: AppSettings
  tasks: Task[]
  exerciseRecords: ExerciseRecord[]
  expenses: ExpenseRecord[]
  savingsGoals: SavingsGoal[]
  moodEntries: MoodEntry[]
  habits: Habit[]
  habitLogs: HabitLog[]
  mealRecords: MealRecord[]
  foodOptions: FoodOption[]
  weeklyReviews: WeeklyReview[]
}
