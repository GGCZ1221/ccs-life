import type { ISODateString, ISODateTimeString, Mood } from './common'

export interface MoodEntry {
  id: string
  date: ISODateString
  mood: Mood
  events?: string
  moodReason?: string
  selfTalk?: string
  gratitude: [string?, string?, string?]
  createdAt: ISODateTimeString
  updatedAt: ISODateTimeString
}

export interface MoodEntryInput {
  date: ISODateString
  mood: Mood
  events?: string
  moodReason?: string
  selfTalk?: string
  gratitude: [string?, string?, string?]
}
