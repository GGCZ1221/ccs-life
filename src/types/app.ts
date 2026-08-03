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
