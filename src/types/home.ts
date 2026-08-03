import type { ISODateString, Mood } from './common'

export type HomeCardId =
  | 'greeting'
  | 'today_progress'
  | 'top_three'
  | 'timeline'
  | 'quick_check_in'
  | 'weekly_summary'
  | 'encouragement'

export interface HomeCardOrder {
  cardId: HomeCardId
  visible: boolean
  order: number
}

export interface DailyEncouragement {
  date: ISODateString
  text: string
  isCustom: boolean
}

export interface QuickCheckIn {
  date: ISODateString
  exercise: boolean
  reading: boolean
  water: number
  mood: Mood | null
}
