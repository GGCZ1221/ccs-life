import type { ISODateString, ISODateTimeString, ExerciseType } from './common'

export interface ExerciseRecord {
  id: string
  date: ISODateString
  type: ExerciseType
  durationMin: number
  caloriesBurned?: number
  feeling?: string
  note?: string
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}

export interface ExerciseGoal {
  weeklyTargetCount: number
  weeklyTargetMinutes?: number
}

export interface ExerciseInput {
  date: ISODateString
  type: ExerciseType
  durationMin: number
  caloriesBurned?: number
  feeling?: string
  note?: string
}
