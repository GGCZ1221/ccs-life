import type { ISODateString, ISODateTimeString, Priority, TaskCategory } from './common'

export interface Task {
  id: string
  title: string
  note?: string
  date: ISODateString
  time?: string
  priority: Priority
  category: TaskCategory
  isCompleted: boolean
  isTopThree: boolean
  completedAt?: ISODateTimeString
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
  postponedFrom?: ISODateString
}

export interface TaskInput {
  title: string
  note?: string
  date: ISODateString
  time?: string
  priority: Priority
  category: TaskCategory
  isTopThree: boolean
}
