import type { ISODateString, ISODateTimeString, MealType } from './common'

export interface MealRecord {
  id: string
  date: ISODateString
  mealType: MealType
  time: string
  content: string
  location?: string
  note?: string
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}

export interface FoodOption {
  id: string
  name: string
  type: 'restaurant' | 'dish'
  tags?: string[]
  isFavorite: boolean
  createdAt: ISODateTimeString
}

export interface MealInput {
  date: ISODateString
  mealType: MealType
  time: string
  content: string
  location?: string
  note?: string
}
