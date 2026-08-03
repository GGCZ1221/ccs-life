import type { ISODateString, ISODateTimeString, ExpenseCategory } from './common'

export interface ExpenseRecord {
  id: string
  date: ISODateString
  category: ExpenseCategory
  amount: number
  note?: string
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  color: string
  icon?: string
  deadline?: ISODateString
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}

export interface ExpenseInput {
  date: ISODateString
  category: ExpenseCategory
  amount: number
  note?: string
}

export interface SavingsGoalInput {
  name: string
  targetAmount: number
  currentAmount?: number
  color: string
  icon?: string
  deadline?: ISODateString
}
