export type ISODateString = string
export type ISODateTimeString = string

export type Priority = 'high' | 'medium' | 'low'
export type TaskCategory = 'work' | 'study' | 'life' | 'health' | 'personal_growth'
export type Mood = 'happy' | 'calm' | 'fulfilled' | 'tired' | 'anxious' | 'sad'
export type ExerciseType = 'running' | 'walking' | 'swimming' | 'strength' | 'cycling' | 'yoga' | 'other'
export type ExpenseCategory = 'food' | 'gift' | 'travel' | 'hotel' | 'daily' | 'shopping' | 'transport' | 'entertainment' | 'health' | 'education' | 'other'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  work: '工作',
  study: '学习',
  life: '生活',
  health: '健康',
  personal_growth: '个人成长',
}

export const MOOD_LABELS: Record<Mood, string> = {
  happy: '开心',
  calm: '平静',
  fulfilled: '充实',
  tired: '疲惫',
  anxious: '焦虑',
  sad: '难过',
}

export const MOOD_COLORS: Record<Mood, string> = {
  happy: '#FFD699',
  calm: '#A8D8EA',
  fulfilled: '#C5E8B7',
  tired: '#D4C5B0',
  anxious: '#E8B86D',
  sad: '#B0C4DE',
}

export const MOOD_EMOJIS: Record<Mood, string> = {
  happy: '😊',
  calm: '😌',
  fulfilled: '🥰',
  tired: '😮‍💨',
  anxious: '😣',
  sad: '🥺',
}

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  running: '跑步',
  walking: '散步',
  swimming: '游泳',
  strength: '力量训练',
  cycling: '骑行',
  yoga: '瑜伽',
  other: '其他',
}

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: '吃饭',
  gift: '礼物',
  travel: '旅游',
  hotel: '酒店',
  daily: '日用品',
  shopping: '购物',
  transport: '交通',
  entertainment: '娱乐',
  health: '健康',
  education: '教育',
  other: '其他',
}

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  work: '#8BAABF',
  study: '#B19CD9',
  life: '#F0B67F',
  health: '#7FB069',
  personal_growth: '#C9A876',
}
