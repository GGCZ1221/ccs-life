import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  AppSettings, Task, TaskInput,
  ExerciseRecord, ExerciseInput, ExerciseGoal,
  ExpenseRecord, ExpenseInput, SavingsGoal, SavingsGoalInput,
  MoodEntry, MoodEntryInput,
  Habit, HabitInput, HabitLog,
  MealRecord, MealInput, FoodOption,
  WeeklyReview,
  HomeCardOrder,
  BackupData,
} from '@/types'
import { DEFAULT_HOME_CARD_ORDER, DEFAULT_EXERCISE_GOAL, DEFAULT_HABITS } from '@/lib/constants'
import { createSeedData } from '@/lib/seedData'
import { generateId } from '@/lib/id'
import { nowISO, todayStr } from '@/lib/date'

// Internal flag for data corruption
let dataWasCorrupted = false
export function wasDataCorrupted(): boolean {
  return dataWasCorrupted
}
export function clearDataCorruptedFlag(): void {
  dataWasCorrupted = false
}

interface StoreState {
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

  // Task actions
  addTask: (input: TaskInput) => void
  updateTask: (id: string, input: Partial<TaskInput>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void
  toggleTopThree: (id: string) => void
  postponeTask: (id: string) => void
  postponeYesterdayTasks: () => number

  // Exercise actions
  addExercise: (input: ExerciseInput) => void
  updateExercise: (id: string, input: Partial<ExerciseInput>) => void
  deleteExercise: (id: string) => void
  setExerciseGoal: (goal: ExerciseGoal) => void

  // Expense actions
  addExpense: (input: ExpenseInput) => void
  updateExpense: (id: string, input: Partial<ExpenseInput>) => void
  deleteExpense: (id: string) => void
  addSavingsGoal: (input: SavingsGoalInput) => void
  updateSavingsGoal: (id: string, input: Partial<SavingsGoalInput>) => void
  deleteSavingsGoal: (id: string) => void
  addSavings: (id: string, amount: number) => void

  // Mood actions
  saveMoodEntry: (input: MoodEntryInput) => void
  deleteMoodEntry: (id: string) => void

  // Habit actions
  addHabit: (input: HabitInput) => void
  updateHabit: (id: string, input: Partial<HabitInput>) => void
  deleteHabit: (id: string) => void
  toggleHabitLog: (habitId: string, date: string) => void
  setHabitTimeValue: (habitId: string, date: string, time: string) => void

  // Recipe actions
  addMeal: (input: MealInput) => void
  updateMeal: (id: string, input: Partial<MealInput>) => void
  deleteMeal: (id: string) => void
  addFoodOption: (name: string, type: 'restaurant' | 'dish') => void
  toggleFoodOptionFavorite: (id: string) => void
  deleteFoodOption: (id: string) => void

  // Review actions
  saveWeeklyReview: (review: WeeklyReview) => void
  updateWeeklyReview: (id: string, fields: Partial<WeeklyReview>) => void

  // Settings actions
  updateSettings: (fields: Partial<AppSettings>) => void
  updateHomeCardOrder: (orders: HomeCardOrder[]) => void
  completeOnboarding: (userName: string) => void
  loadSeedData: () => void

      // Global actions
      exportData: () => Promise<BackupData>
      importData: (data: BackupData) => void
      resetAllData: () => void
}

const defaultSettings: AppSettings = {
  theme: 'light',
  accentColor: '#C9A876',
  firstLaunch: true,
  onboardingCompleted: false,
  homeCardOrder: DEFAULT_HOME_CARD_ORDER,
  weeklyExerciseGoal: DEFAULT_EXERCISE_GOAL,
  dailyWaterGoal: 8,
}

export const useAppStore = create<StoreState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      tasks: [],
      exerciseRecords: [],
      expenses: [],
      savingsGoals: [],
      moodEntries: [],
      habits: [],
      habitLogs: [],
      mealRecords: [],
      foodOptions: [],
      weeklyReviews: [],

      // ===== Task Actions =====
      addTask: (input) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...input,
              id: generateId(),
              isCompleted: false,
              createdAt: nowISO(),
              updatedAt: nowISO(),
            },
          ],
        })),

      updateTask: (id, input) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...input, updatedAt: nowISO() } : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      toggleTaskComplete: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  isCompleted: !t.isCompleted,
                  completedAt: !t.isCompleted ? nowISO() : undefined,
                  updatedAt: nowISO(),
                }
              : t
          ),
        })),

      toggleTopThree: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, isTopThree: !t.isTopThree, updatedAt: nowISO() } : t
          ),
        })),

      postponeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  date: todayStr(),
                  postponedFrom: t.date,
                  updatedAt: nowISO(),
                }
              : t
          ),
        })),

      postponeYesterdayTasks: () => {
        const today = todayStr()
        const yesterday = get().tasks.filter(
          (t) => t.date < today && !t.isCompleted
        )
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.date < today && !t.isCompleted
              ? { ...t, date: today, postponedFrom: t.date, updatedAt: nowISO() }
              : t
          ),
        }))
        return yesterday.length
      },

      // ===== Exercise Actions =====
      addExercise: (input) =>
        set((state) => ({
          exerciseRecords: [
            ...state.exerciseRecords,
            {
              ...input,
              id: generateId(),
              createdAt: nowISO(),
              updatedAt: nowISO(),
            },
          ],
        })),

      updateExercise: (id, input) =>
        set((state) => ({
          exerciseRecords: state.exerciseRecords.map((e) =>
            e.id === id ? { ...e, ...input, updatedAt: nowISO() } : e
          ),
        })),

      deleteExercise: (id) =>
        set((state) => ({
          exerciseRecords: state.exerciseRecords.filter((e) => e.id !== id),
        })),

      setExerciseGoal: (goal) =>
        set((state) => ({
          settings: { ...state.settings, weeklyExerciseGoal: goal },
        })),

      // ===== Expense Actions =====
      addExpense: (input) =>
        set((state) => ({
          expenses: [
            ...state.expenses,
            {
              ...input,
              id: generateId(),
              createdAt: nowISO(),
              updatedAt: nowISO(),
            },
          ],
        })),

      updateExpense: (id, input) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...input, updatedAt: nowISO() } : e
          ),
        })),

      deleteExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        })),

      addSavingsGoal: (input) =>
        set((state) => ({
          savingsGoals: [
            ...state.savingsGoals,
            {
              ...input,
              id: generateId(),
              currentAmount: input.currentAmount ?? 0,
              createdAt: nowISO(),
              updatedAt: nowISO(),
            },
          ],
        })),

      updateSavingsGoal: (id, input) =>
        set((state) => ({
          savingsGoals: state.savingsGoals.map((g) =>
            g.id === id ? { ...g, ...input, updatedAt: nowISO() } : g
          ),
        })),

      deleteSavingsGoal: (id) =>
        set((state) => ({
          savingsGoals: state.savingsGoals.filter((g) => g.id !== id),
        })),

      addSavings: (id, amount) =>
        set((state) => ({
          savingsGoals: state.savingsGoals.map((g) =>
            g.id === id
              ? { ...g, currentAmount: g.currentAmount + amount, updatedAt: nowISO() }
              : g
          ),
        })),

      // ===== Mood Actions =====
      saveMoodEntry: (input) => {
        const existing = get().moodEntries.find((m) => m.date === input.date)
        if (existing) {
          set((state) => ({
            moodEntries: state.moodEntries.map((m) =>
              m.id === existing.id
                ? { ...m, ...input, updatedAt: nowISO() }
                : m
            ),
          }))
        } else {
          set((state) => ({
            moodEntries: [
              ...state.moodEntries,
              {
                ...input,
                id: generateId(),
                createdAt: nowISO(),
                updatedAt: nowISO(),
              },
            ],
          }))
        }
      },

      deleteMoodEntry: (id) =>
        set((state) => ({
          moodEntries: state.moodEntries.filter((m) => m.id !== id),
        })),

      // ===== Habit Actions =====
      addHabit: (input) =>
        set((state) => ({
          habits: [
            ...state.habits,
            {
              ...input,
              id: generateId(),
              isBuiltIn: false,
              isActive: true,
              order: state.habits.length,
              createdAt: nowISO(),
            },
          ],
        })),

      updateHabit: (id, input) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...input } : h
          ),
        })),

      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
          habitLogs: state.habitLogs.filter((l) => l.habitId !== id),
        })),

      toggleHabitLog: (habitId, date) => {
        const existing = get().habitLogs.find(
          (l) => l.habitId === habitId && l.date === date
        )
        if (existing) {
          set((state) => ({
            habitLogs: state.habitLogs.filter((l) => l.id !== existing.id),
          }))
        } else {
          set((state) => ({
            habitLogs: [
              ...state.habitLogs,
              {
                id: generateId(),
                habitId,
                date,
                isCompleted: true,
                createdAt: nowISO(),
              },
            ],
          }))
        }
      },

      setHabitTimeValue: (habitId, date, time) => {
        const existing = get().habitLogs.find(
          (l) => l.habitId === habitId && l.date === date
        )
        if (existing) {
          set((state) => ({
            habitLogs: state.habitLogs.map((l) =>
              l.id === existing.id
                ? { ...l, isCompleted: true, timeValue: time }
                : l
            ),
          }))
        } else {
          set((state) => ({
            habitLogs: [
              ...state.habitLogs,
              {
                id: generateId(),
                habitId,
                date,
                isCompleted: true,
                timeValue: time,
                createdAt: nowISO(),
              },
            ],
          }))
        }
      },

      // ===== Recipe Actions =====
      addMeal: (input) =>
        set((state) => ({
          mealRecords: [
            ...state.mealRecords,
            {
              ...input,
              id: generateId(),
              createdAt: nowISO(),
              updatedAt: nowISO(),
            },
          ],
        })),

      updateMeal: (id, input) =>
        set((state) => ({
          mealRecords: state.mealRecords.map((m) =>
            m.id === id ? { ...m, ...input, updatedAt: nowISO() } : m
          ),
        })),

      deleteMeal: (id) =>
        set((state) => ({
          mealRecords: state.mealRecords.filter((m) => m.id !== id),
        })),

      addFoodOption: (name, type) =>
        set((state) => ({
          foodOptions: [
            ...state.foodOptions,
            {
              id: generateId(),
              name,
              type,
              isFavorite: false,
              createdAt: nowISO(),
            },
          ],
        })),

      toggleFoodOptionFavorite: (id) =>
        set((state) => ({
          foodOptions: state.foodOptions.map((f) =>
            f.id === id ? { ...f, isFavorite: !f.isFavorite } : f
          ),
        })),

      deleteFoodOption: (id) =>
        set((state) => ({
          foodOptions: state.foodOptions.filter((f) => f.id !== id),
        })),

      // ===== Review Actions =====
      saveWeeklyReview: (review) =>
        set((state) => {
          const existing = state.weeklyReviews.find(
            (r) => r.weekStartDate === review.weekStartDate
          )
          if (existing) {
            return {
              weeklyReviews: state.weeklyReviews.map((r) =>
                r.id === existing.id ? review : r
              ),
            }
          }
          return { weeklyReviews: [...state.weeklyReviews, review] }
        }),

      updateWeeklyReview: (id, fields) =>
        set((state) => ({
          weeklyReviews: state.weeklyReviews.map((r) =>
            r.id === id ? { ...r, ...fields, updatedAt: nowISO() } : r
          ),
        })),

      // ===== Settings Actions =====
      updateSettings: (fields) =>
        set((state) => ({
          settings: { ...state.settings, ...fields },
        })),

      updateHomeCardOrder: (orders) =>
        set((state) => ({
          settings: { ...state.settings, homeCardOrder: orders },
        })),

      completeOnboarding: (userName) => {
        const seed = createSeedData()
        set({
          settings: {
            ...seed.settings,
            userName,
            onboardingCompleted: true,
            firstLaunch: false,
          },
          tasks: seed.tasks,
          exerciseRecords: seed.exerciseRecords,
          expenses: seed.expenses,
          savingsGoals: seed.savingsGoals,
          moodEntries: seed.moodEntries,
          habits: seed.habits,
          habitLogs: seed.habitLogs,
          mealRecords: seed.mealRecords,
          foodOptions: seed.foodOptions,
        })
      },

      loadSeedData: () => {
        const seed = createSeedData()
        set(seed)
      },

      // ===== Global Actions =====
      exportData: async () => {
        const state = get()
        const dataFields: Omit<BackupData, 'version' | 'exportDate' | 'appVersion' | 'checksum' | 'stats'> = {
          settings: state.settings,
          tasks: state.tasks,
          exerciseRecords: state.exerciseRecords,
          expenses: state.expenses,
          savingsGoals: state.savingsGoals,
          moodEntries: state.moodEntries,
          habits: state.habits,
          habitLogs: state.habitLogs,
          mealRecords: state.mealRecords,
          foodOptions: state.foodOptions,
          weeklyReviews: state.weeklyReviews,
        }

        const stats = {
          totalRecords: 0,
          tasks: state.tasks.length,
          exerciseRecords: state.exerciseRecords.length,
          expenses: state.expenses.length,
          savingsGoals: state.savingsGoals.length,
          moodEntries: state.moodEntries.length,
          habits: state.habits.length,
          habitLogs: state.habitLogs.length,
          mealRecords: state.mealRecords.length,
          foodOptions: state.foodOptions.length,
          weeklyReviews: state.weeklyReviews.length,
        }
        stats.totalRecords =
          stats.tasks + stats.exerciseRecords + stats.expenses + stats.savingsGoals +
          stats.moodEntries + stats.habits + stats.habitLogs + stats.mealRecords +
          stats.foodOptions + stats.weeklyReviews

        // Compute checksum
        let checksum = ''
        try {
          const json = JSON.stringify(dataFields)
          const encoder = new TextEncoder()
          const buffer = encoder.encode(json)
          const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
          const hashArray = Array.from(new Uint8Array(hashBuffer))
          checksum = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
        } catch {
          checksum = 'fallback-' + JSON.stringify(dataFields).length
        }

        return {
          version: '1.0.0',
          exportDate: nowISO(),
          appVersion: '1.0.0',
          checksum,
          stats,
          ...dataFields,
        }
      },

      importData: (data) =>
        set({
          settings: data.settings,
          tasks: data.tasks ?? [],
          exerciseRecords: data.exerciseRecords ?? [],
          expenses: data.expenses ?? [],
          savingsGoals: data.savingsGoals ?? [],
          moodEntries: data.moodEntries ?? [],
          habits: data.habits ?? [],
          habitLogs: data.habitLogs ?? [],
          mealRecords: data.mealRecords ?? [],
          foodOptions: data.foodOptions ?? [],
          weeklyReviews: data.weeklyReviews ?? [],
        }),

      resetAllData: () => {
        const seed = DEFAULT_HABITS.map((h) => ({
          ...h,
          createdAt: nowISO(),
        }))
        set({
          settings: { ...defaultSettings, onboardingCompleted: false, firstLaunch: true },
          tasks: [],
          exerciseRecords: [],
          expenses: [],
          savingsGoals: [],
          moodEntries: [],
          habits: seed,
          habitLogs: [],
          mealRecords: [],
          foodOptions: [],
          weeklyReviews: [],
        })
      },
    }),
    {
      name: 'ccs-life-store',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({
        settings: state.settings,
        tasks: state.tasks,
        exerciseRecords: state.exerciseRecords,
        expenses: state.expenses,
        savingsGoals: state.savingsGoals,
        moodEntries: state.moodEntries,
        habits: state.habits,
        habitLogs: state.habitLogs,
        mealRecords: state.mealRecords,
        foodOptions: state.foodOptions,
        weeklyReviews: state.weeklyReviews,
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.warn('[CCsLife] localStorage 数据恢复失败:', error)
            dataWasCorrupted = true
          }
          if (state) {
            // Ensure all array fields are valid
            const arrayFields: (keyof typeof state)[] = [
              'tasks', 'exerciseRecords', 'expenses', 'savingsGoals',
              'moodEntries', 'habits', 'habitLogs', 'mealRecords',
              'foodOptions', 'weeklyReviews',
            ]
            for (const field of arrayFields) {
              if (!Array.isArray(state[field])) {
                console.warn(`[CCsLife] 数据字段 ${field} 不是数组，已重置`)
                ;(state as Record<string, unknown>)[field] = []
              }
            }
            // Ensure settings is an object
            if (!state.settings || typeof state.settings !== 'object') {
              console.warn('[CCsLife] settings 无效，使用默认设置')
              state.settings = { ...defaultSettings }
            }
          }
        }
      },
    }
  )
)
