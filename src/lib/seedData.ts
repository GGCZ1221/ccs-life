import type {
  Task, ExerciseRecord, ExpenseRecord, SavingsGoal,
  MoodEntry, Habit, HabitLog, MealRecord, FoodOption,
  AppSettings,
} from '@/types'
import { DEFAULT_HOME_CARD_ORDER, DEFAULT_EXERCISE_GOAL, DEFAULT_HABITS } from './constants'
import { todayStr, nowISO, shiftDate } from './date'
import { generateId } from './id'

export function createSeedData() {
  const today = todayStr()
  const yesterday = shiftDate(today, -1)
  const tomorrow = shiftDate(today, 1)
  const now = nowISO()

  const settings: AppSettings = {
    theme: 'light',
    accentColor: '#C9A876',
    firstLaunch: false,
    onboardingCompleted: true,
    homeCardOrder: DEFAULT_HOME_CARD_ORDER,
    weeklyExerciseGoal: DEFAULT_EXERCISE_GOAL,
    userName: 'CC',
    dailyWaterGoal: 8,
  }

  const tasks: Task[] = [
    {
      id: generateId(), title: '完成项目方案', date: today, time: '10:00',
      priority: 'high', category: 'work', isCompleted: false, isTopThree: true,
      createdAt: now, updatedAt: now,
    },
    {
      id: generateId(), title: '阅读30分钟', date: today, time: '21:00',
      priority: 'medium', category: 'personal_growth', isCompleted: false, isTopThree: true,
      createdAt: now, updatedAt: now,
    },
    {
      id: generateId(), title: '运动30分钟', date: today, time: '18:00',
      priority: 'medium', category: 'health', isCompleted: false, isTopThree: true,
      createdAt: now, updatedAt: now,
    },
    {
      id: generateId(), title: '回复邮件', date: today, time: '09:00',
      priority: 'low', category: 'work', isCompleted: true, isTopThree: false,
      completedAt: now, createdAt: now, updatedAt: now,
    },
    {
      id: generateId(), title: '团队会议', date: today, time: '11:00',
      priority: 'high', category: 'work', isCompleted: false, isTopThree: false,
      createdAt: now, updatedAt: now,
    },
    {
      id: generateId(), title: ' yesterday task', date: yesterday, time: '14:00',
      priority: 'medium', category: 'study', isCompleted: false, isTopThree: false,
      createdAt: now, updatedAt: now,
    },
  ]

  const exerciseRecords: ExerciseRecord[] = [
    {
      id: generateId(), date: yesterday, type: 'running', durationMin: 30,
      caloriesBurned: 250, feeling: '感觉很棒', createdAt: now, updatedAt: now,
    },
  ]

  const expenses: ExpenseRecord[] = [
    { id: generateId(), date: today, category: 'food', amount: 35, note: '午餐', createdAt: now, updatedAt: now },
    { id: generateId(), date: today, category: 'transport', amount: 12, note: '地铁', createdAt: now, updatedAt: now },
    { id: generateId(), date: yesterday, category: 'shopping', amount: 128, note: '日用品', createdAt: now, updatedAt: now },
  ]

  const savingsGoals: SavingsGoal[] = [
    { id: generateId(), name: '旅行基金', targetAmount: 10000, currentAmount: 3800, color: '#C9A876', icon: 'plane', createdAt: now, updatedAt: now },
    { id: generateId(), name: '应急基金', targetAmount: 20000, currentAmount: 8500, color: '#8BAABF', icon: 'shield', createdAt: now, updatedAt: now },
    { id: generateId(), name: '学习基金', targetAmount: 5000, currentAmount: 1200, color: '#B19CD9', icon: 'book', createdAt: now, updatedAt: now },
  ]

  const moodEntries: MoodEntry[] = [
    {
      id: generateId(), date: yesterday, mood: 'happy',
      events: '完成了一个重要项目', moodReason: '有成就感',
      selfTalk: '继续加油！', gratitude: ['同事的帮助', '好天气', '美味的晚餐'],
      createdAt: now, updatedAt: now,
    },
  ]

  const habits: Habit[] = DEFAULT_HABITS.map((h) => ({
    ...h,
    createdAt: now,
  }))

  const habitLogs: HabitLog[] = [
    { id: generateId(), habitId: 'habit-water', date: today, isCompleted: true, createdAt: now },
    { id: generateId(), habitId: 'habit-reading', date: today, isCompleted: true, createdAt: now },
    { id: generateId(), habitId: 'habit-water', date: yesterday, isCompleted: true, createdAt: now },
    { id: generateId(), habitId: 'habit-reading', date: yesterday, isCompleted: true, createdAt: now },
    { id: generateId(), habitId: 'habit-exercise', date: yesterday, isCompleted: true, createdAt: now },
    { id: generateId(), habitId: 'habit-early-rise', date: yesterday, isCompleted: true, timeValue: '07:15', createdAt: now },
    { id: generateId(), habitId: 'habit-early-sleep', date: shiftDate(today, -2), isCompleted: true, timeValue: '23:30', createdAt: now },
  ]

  const mealRecords: MealRecord[] = [
    { id: generateId(), date: today, mealType: 'breakfast', time: '08:00', content: '燕麦粥 + 鸡蛋', createdAt: now, updatedAt: now },
  ]

  const foodOptions: FoodOption[] = [
    { id: generateId(), name: '麻辣烫', type: 'dish', tags: ['辣', '快餐'], isFavorite: true, createdAt: now },
    { id: generateId(), name: '日式拉面', type: 'dish', tags: ['日料'], isFavorite: false, createdAt: now },
    { id: generateId(), name: '沙拉', type: 'dish', tags: ['健康'], isFavorite: true, createdAt: now },
    { id: generateId(), name: '麦当劳', type: 'restaurant', tags: ['快餐'], isFavorite: false, createdAt: now },
    { id: generateId(), name: '黄焖鸡米饭', type: 'dish', tags: ['快餐'], isFavorite: false, createdAt: now },
    { id: generateId(), name: '寿司', type: 'dish', tags: ['日料'], isFavorite: true, createdAt: now },
  ]

  return {
    settings,
    tasks,
    exerciseRecords,
    expenses,
    savingsGoals,
    moodEntries,
    habits,
    habitLogs,
    mealRecords,
    foodOptions,
    weeklyReviews: [],
  }
}
