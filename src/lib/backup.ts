import type { BackupData, AppStore } from '@/types'
import { nowISO } from './date'

export function exportData(store: AppStore): void {
  const backup: BackupData = {
    version: '1.0.0',
    exportDate: nowISO(),
    settings: store.settings,
    tasks: store.tasks,
    exerciseRecords: store.exerciseRecords,
    expenses: store.expenses,
    savingsGoals: store.savingsGoals,
    moodEntries: store.moodEntries,
    habits: store.habits,
    habitLogs: store.habitLogs,
    mealRecords: store.mealRecords,
    foodOptions: store.foodOptions,
    weeklyReviews: store.weeklyReviews,
  }

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ccs-life-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function parseBackupData(jsonString: string): BackupData | null {
  try {
    const data = JSON.parse(jsonString)
    if (!data.version || !data.settings) {
      return null
    }
    return data as BackupData
  } catch {
    return null
  }
}
