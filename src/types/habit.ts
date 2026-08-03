import type { ISODateString, ISODateTimeString } from './common'

export type HabitType = 'simple_check' | 'time_point'

export interface Habit {
  id: string
  name: string
  icon: string
  type: HabitType
  color: string
  isBuiltIn: boolean
  isActive: boolean
  order: number
  createdAt: ISODateTimeString
}

export interface HabitLog {
  id: string
  habitId: string
  date: ISODateString
  isCompleted: boolean
  timeValue?: string
  createdAt: ISODateTimeString
}

export interface HabitInput {
  name: string
  icon: string
  type: HabitType
  color: string
}
