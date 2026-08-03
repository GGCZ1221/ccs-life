import type { BackupData, BackupStats, ImportPreview, StorageHealth, AppStore } from '@/types'
import { nowISO } from './date'

const APP_VERSION = '1.0.0'

// ===== Helper: compute a simple checksum of data (SHA-256 via SubtleCrypto) =====
async function computeChecksum(data: Record<string, unknown>): Promise<string> {
  try {
    const json = JSON.stringify(data)
    const encoder = new TextEncoder()
    const buffer = encoder.encode(json)
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    // Fallback: simple length-based checksum
    return 'fallback-' + JSON.stringify(data).length
  }
}

// ===== Compute data stats =====
function computeStats(data: Omit<BackupData, 'version' | 'exportDate' | 'appVersion' | 'checksum' | 'stats'>): BackupStats {
  const stats: BackupStats = {
    totalRecords: 0,
    tasks: data.tasks?.length ?? 0,
    exerciseRecords: data.exerciseRecords?.length ?? 0,
    expenses: data.expenses?.length ?? 0,
    savingsGoals: data.savingsGoals?.length ?? 0,
    moodEntries: data.moodEntries?.length ?? 0,
    habits: data.habits?.length ?? 0,
    habitLogs: data.habitLogs?.length ?? 0,
    mealRecords: data.mealRecords?.length ?? 0,
    foodOptions: data.foodOptions?.length ?? 0,
    weeklyReviews: data.weeklyReviews?.length ?? 0,
  }
  stats.totalRecords =
    stats.tasks +
    stats.exerciseRecords +
    stats.expenses +
    stats.savingsGoals +
    stats.moodEntries +
    stats.habits +
    stats.habitLogs +
    stats.mealRecords +
    stats.foodOptions +
    stats.weeklyReviews
  return stats
}

// ===== Build export data (without checksum, for computing checksum later) =====
function buildExportPayload(store: AppStore): Omit<BackupData, 'checksum'> {
  const stats = computeStats({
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
  } as any)

  return {
    version: APP_VERSION,
    exportDate: nowISO(),
    appVersion: APP_VERSION,
    stats,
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
}

// ===== Export data: download as JSON file =====
export async function exportData(store: AppStore): Promise<void> {
  const payload = buildExportPayload(store)

  // Compute checksum of the data fields only (exclude checksum itself)
  const dataForChecksum = {
    ...payload,
    checksum: undefined,
  }
  const checksum = await computeChecksum(dataForChecksum as Record<string, unknown>)

  const backup: BackupData = {
    ...payload,
    checksum,
  } as BackupData

  const jsonString = JSON.stringify(backup, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')

  // Generate filename with date and time
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10)
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '-')
  a.href = url
  a.download = `ccs-life-backup-${dateStr}-${timeStr}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ===== Validate a required field exists and is an array =====
function validateArrayField(
  data: Record<string, unknown>,
  field: string,
  issues: string[],
): void {
  if (!(field in data)) {
    issues.push(`缺少字段「${field}」`)
  } else if (!Array.isArray(data[field])) {
    issues.push(`字段「${field}」不是数组类型`)
  }
}

// ===== Parse and validate backup data =====
export function parseAndValidate(jsonString: string): { data: BackupData | null; preview: ImportPreview | null } {
  const issues: string[] = []
  let data: Record<string, unknown>

  // 1. Parse JSON
  try {
    data = JSON.parse(jsonString)
  } catch {
    return {
      data: null,
      preview: {
        stats: { totalRecords: 0, tasks: 0, exerciseRecords: 0, expenses: 0, savingsGoals: 0, moodEntries: 0, habits: 0, habitLogs: 0, mealRecords: 0, foodOptions: 0, weeklyReviews: 0 },
        hasIssues: true,
        issues: ['文件不是有效的 JSON 格式'],
        version: '未知',
        exportDate: '未知',
      },
    }
  }

  // 2. Check required top-level fields
  if (!data.version) {
    issues.push('缺少 version 字段')
  }
  if (!data.settings || typeof data.settings !== 'object') {
    issues.push('缺少或无效的 settings 字段')
  }

  // 3. Validate all array fields
  const arrayFields = [
    'tasks', 'exerciseRecords', 'expenses', 'savingsGoals',
    'moodEntries', 'habits', 'habitLogs', 'mealRecords',
    'foodOptions', 'weeklyReviews',
  ]
  arrayFields.forEach((field) => validateArrayField(data, field, issues))

  // 4. Check version compatibility
  if (data.version && data.version.startsWith('0.')) {
    issues.push('数据版本过旧（v' + data.version + '），部分数据可能不兼容')
  }

  // 5. Build preview
  const stats: BackupStats = {
    totalRecords: 0,
    tasks: Array.isArray(data.tasks) ? data.tasks.length : 0,
    exerciseRecords: Array.isArray(data.exerciseRecords) ? data.exerciseRecords.length : 0,
    expenses: Array.isArray(data.expenses) ? data.expenses.length : 0,
    savingsGoals: Array.isArray(data.savingsGoals) ? data.savingsGoals.length : 0,
    moodEntries: Array.isArray(data.moodEntries) ? data.moodEntries.length : 0,
    habits: Array.isArray(data.habits) ? data.habits.length : 0,
    habitLogs: Array.isArray(data.habitLogs) ? data.habitLogs.length : 0,
    mealRecords: Array.isArray(data.mealRecords) ? data.mealRecords.length : 0,
    foodOptions: Array.isArray(data.foodOptions) ? data.foodOptions.length : 0,
    weeklyReviews: Array.isArray(data.weeklyReviews) ? data.weeklyReviews.length : 0,
  }
  stats.totalRecords =
    stats.tasks + stats.exerciseRecords + stats.expenses + stats.savingsGoals +
    stats.moodEntries + stats.habits + stats.habitLogs + stats.mealRecords +
    stats.foodOptions + stats.weeklyReviews

  const preview: ImportPreview = {
    stats,
    hasIssues: issues.length > 0,
    issues,
    version: String(data.version || '未知'),
    exportDate: String(data.exportDate || '未知'),
  }

  // 6. If critical issues, return null data
  if (!data.version || !data.settings) {
    return { data: null, preview }
  }

  // 7. Return validated data
  const backupData: BackupData = {
    version: String(data.version),
    exportDate: String(data.exportDate || ''),
    appVersion: String(data.appVersion || '未知'),
    checksum: String(data.checksum || ''),
    stats,
    settings: data.settings as BackupData['settings'],
    tasks: (Array.isArray(data.tasks) ? data.tasks : []) as BackupData['tasks'],
    exerciseRecords: (Array.isArray(data.exerciseRecords) ? data.exerciseRecords : []) as BackupData['exerciseRecords'],
    expenses: (Array.isArray(data.expenses) ? data.expenses : []) as BackupData['expenses'],
    savingsGoals: (Array.isArray(data.savingsGoals) ? data.savingsGoals : []) as BackupData['savingsGoals'],
    moodEntries: (Array.isArray(data.moodEntries) ? data.moodEntries : []) as BackupData['moodEntries'],
    habits: (Array.isArray(data.habits) ? data.habits : []) as BackupData['habits'],
    habitLogs: (Array.isArray(data.habitLogs) ? data.habitLogs : []) as BackupData['habitLogs'],
    mealRecords: (Array.isArray(data.mealRecords) ? data.mealRecords : []) as BackupData['mealRecords'],
    foodOptions: (Array.isArray(data.foodOptions) ? data.foodOptions : []) as BackupData['foodOptions'],
    weeklyReviews: (Array.isArray(data.weeklyReviews) ? data.weeklyReviews : []) as BackupData['weeklyReviews'],
  }

  return { data: backupData, preview }
}

// Legacy: simple parse (maintained for backward compatibility elsewhere)
export function parseBackupData(jsonString: string): BackupData | null {
  return parseAndValidate(jsonString).data
}

// ===== Format bytes to human readable =====
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// ===== Check localStorage health =====
export function checkStorageHealth(): StorageHealth {
  try {
    const storeKey = 'ccs-life-store'
    const raw = localStorage.getItem(storeKey)

    // Estimate quota
    let quotaTotal = 0
    let quotaUsed = 0

    // Try to estimate available storage
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      // Use Storage API if available (async, but we need sync — use cached estimate)
      // Fallback: check known browser limits (~5-10MB for localStorage)
    }

    // Common localStorage limit: ~5MB
    quotaTotal = 5 * 1024 * 1024

    // Estimate used by counting all localStorage keys
    let totalUsed = 0
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key) {
        totalUsed += (localStorage.getItem(key) || '').length * 2 // UTF-16 = ~2 bytes per char
      }
    }
    quotaUsed = totalUsed

    const dataSize = raw ? raw.length * 2 : 0
    const quotaPercent = quotaTotal > 0 ? Math.round((quotaUsed / quotaTotal) * 100) : 0

    if (!raw) {
      return {
        healthy: true,
        quotaUsed,
        quotaTotal,
        quotaPercent,
        dataSize: 0,
        dataSizeFormatted: '0 B',
        issue: '暂无数据（首次使用或数据已被清空）',
      }
    }

    // Check if data is valid JSON
    try {
      JSON.parse(raw)
    } catch {
      return {
        healthy: false,
        quotaUsed,
        quotaTotal,
        quotaPercent,
        dataSize,
        dataSizeFormatted: formatBytes(dataSize),
        issue: '数据已损坏：无法解析 JSON，建议重置数据或使用备份恢复',
      }
    }

    // Check if quota is nearly full (>90%)
    let issue: string | undefined
    if (quotaPercent > 90) {
      issue = `存储空间即将用完（已用 ${quotaPercent}%），建议导出备份后清理旧数据`
    } else if (quotaPercent > 70) {
      issue = `存储空间已用 ${quotaPercent}%，建议定期导出备份`
    }

    return {
      healthy: true,
      quotaUsed,
      quotaTotal,
      quotaPercent,
      dataSize,
      dataSizeFormatted: formatBytes(dataSize),
      issue,
    }
  } catch (err) {
    return {
      healthy: false,
      quotaUsed: 0,
      quotaTotal: 0,
      quotaPercent: 0,
      dataSize: 0,
      dataSizeFormatted: '0 B',
      issue: '无法读取 localStorage：' + (err instanceof Error ? err.message : '未知错误'),
    }
  }
}
