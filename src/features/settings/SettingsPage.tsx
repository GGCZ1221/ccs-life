import { useState, useRef, useEffect } from 'react'
import { useAppStore, wasDataCorrupted, clearDataCorruptedFlag } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { exportData as downloadBackup, parseAndValidate, checkStorageHealth, formatBytes } from '@/lib/backup'
import { DEFAULT_EXERCISE_GOAL } from '@/lib/constants'
import type { ImportPreview, StorageHealth } from '@/types'
import {
  User, Settings, Database, Info, Download, Upload, Trash2,
  Edit3, Check, X, Sparkles, AlertTriangle, ShieldCheck, HardDrive,
} from 'lucide-react'

const STAT_LABELS: Record<string, string> = {
  tasks: '每日任务',
  exerciseRecords: '运动记录',
  expenses: '支出记录',
  savingsGoals: '储蓄目标',
  moodEntries: '心情记录',
  habits: '习惯',
  habitLogs: '打卡记录',
  mealRecords: '饮食记录',
  foodOptions: '食物选项',
  weeklyReviews: '每周复盘',
}

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings)
  const tasks = useAppStore((s) => s.tasks)
  const exerciseRecords = useAppStore((s) => s.exerciseRecords)
  const expenses = useAppStore((s) => s.expenses)
  const savingsGoals = useAppStore((s) => s.savingsGoals)
  const moodEntries = useAppStore((s) => s.moodEntries)
  const habits = useAppStore((s) => s.habits)
  const habitLogs = useAppStore((s) => s.habitLogs)
  const mealRecords = useAppStore((s) => s.mealRecords)
  const foodOptions = useAppStore((s) => s.foodOptions)
  const weeklyReviews = useAppStore((s) => s.weeklyReviews)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const storeImportData = useAppStore((s) => s.importData)
  const resetAllData = useAppStore((s) => s.resetAllData)
  const storeState = useAppStore.getState()
  const { showToast } = useToast()

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Personal info state
  const [editingName, setEditingName] = useState(false)
  const [userName, setUserName] = useState(settings.userName ?? '')

  // Preferences state
  const [dailyWaterGoal, setDailyWaterGoal] = useState(settings.dailyWaterGoal)
  const [monthlyBudget, setMonthlyBudget] = useState(settings.monthlyBudget?.toString() ?? '')
  const [exerciseCount, setExerciseCount] = useState(
    settings.weeklyExerciseGoal?.weeklyTargetCount ?? DEFAULT_EXERCISE_GOAL.weeklyTargetCount,
  )
  const [exerciseMinutes, setExerciseMinutes] = useState(
    settings.weeklyExerciseGoal?.weeklyTargetMinutes?.toString() ?? String(DEFAULT_EXERCISE_GOAL.weeklyTargetMinutes),
  )

  // Confirm dialogs
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showImportConfirm, setShowImportConfirm] = useState(false)
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null)
  const [pendingImportData, setPendingImportData] = useState<ReturnType<typeof parseAndValidate>['data']>(null)
  const [storageHealth, setStorageHealth] = useState<StorageHealth | null>(null)
  const [showDataCorrupted, setShowDataCorrupted] = useState(false)

  // Refresh health on mount
  useEffect(() => {
    setStorageHealth(checkStorageHealth())
  }, [])

  // Check data corruption flag
  useEffect(() => {
    if (wasDataCorrupted()) {
      setShowDataCorrupted(true)
    }
  }, [])

  useEffect(() => {
    setUserName(settings.userName ?? '')
  }, [settings.userName])

  useEffect(() => {
    setDailyWaterGoal(settings.dailyWaterGoal)
    setMonthlyBudget(settings.monthlyBudget?.toString() ?? '')
    setExerciseCount(
      settings.weeklyExerciseGoal?.weeklyTargetCount ?? DEFAULT_EXERCISE_GOAL.weeklyTargetCount,
    )
    setExerciseMinutes(
      settings.weeklyExerciseGoal?.weeklyTargetMinutes?.toString() ?? String(DEFAULT_EXERCISE_GOAL.weeklyTargetMinutes),
    )
  }, [settings.dailyWaterGoal, settings.monthlyBudget, settings.weeklyExerciseGoal?.weeklyTargetCount, settings.weeklyExerciseGoal?.weeklyTargetMinutes])

  const handleSaveName = () => {
    updateSettings({ userName: userName.trim() || undefined })
    setEditingName(false)
    showToast('名字已更新')
  }

  const handleSavePreferences = () => {
    updateSettings({
      dailyWaterGoal,
      monthlyBudget: monthlyBudget ? Number(monthlyBudget) : undefined,
      weeklyExerciseGoal: {
        weeklyTargetCount: exerciseCount,
        weeklyTargetMinutes: exerciseMinutes ? Number(exerciseMinutes) : undefined,
      },
    })
    showToast('偏好设置已保存')
  }

  const handleExport = async () => {
    try {
      await downloadBackup(storeState)
      showToast('数据已导出，请妥善保存备份文件')
      // Refresh health after export
      setStorageHealth(checkStorageHealth())
    } catch {
      showToast('导出失败，请重试', 'error')
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const result = parseAndValidate(content)

      if (!result.preview) {
        showToast('导入失败：无法解析文件', 'error')
        resetFileInput()
        return
      }

      // If preview has critical issues, show error
      if (result.preview.hasIssues && !result.data) {
        const issues = result.preview.issues.join('；')
        showToast('导入失败：' + issues, 'error')
        resetFileInput()
        return
      }

      // Show preview before importing
      setImportPreview(result.preview)
      setPendingImportData(result.data)
      setShowImportConfirm(true)
    }
    reader.onerror = () => {
      showToast('读取文件失败，请重试', 'error')
      resetFileInput()
    }
    reader.readAsText(file)
  }

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const confirmImport = () => {
    if (pendingImportData) {
      storeImportData(pendingImportData)
      showToast('数据已成功导入')
      setShowImportConfirm(false)
      setImportPreview(null)
      setPendingImportData(null)
      // Refresh health
      setStorageHealth(checkStorageHealth())
    }
    resetFileInput()
  }

  const cancelImport = () => {
    setShowImportConfirm(false)
    setImportPreview(null)
    setPendingImportData(null)
    resetFileInput()
  }

  const handleReset = () => {
    resetAllData()
    showToast('所有数据已重置')
    setShowResetConfirm(false)
    setStorageHealth(checkStorageHealth())
  }

  const handleDismissCorruption = () => {
    clearDataCorruptedFlag()
    setShowDataCorrupted(false)
  }

  // Compute current stats for display
  const currentStats = {
    tasks: tasks.length,
    exerciseRecords: exerciseRecords.length,
    expenses: expenses.length,
    savingsGoals: savingsGoals.length,
    moodEntries: moodEntries.length,
    habits: habits.length,
    habitLogs: habitLogs.length,
    mealRecords: mealRecords.length,
    foodOptions: foodOptions.length,
    weeklyReviews: weeklyReviews.length,
    totalRecords:
      tasks.length + exerciseRecords.length + expenses.length +
      savingsGoals.length + moodEntries.length + habits.length +
      habitLogs.length + mealRecords.length + foodOptions.length +
      weeklyReviews.length,
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-h1 text-ink-900">设置</h1>
      </div>

      <div className="px-4 space-y-4">
        {/* Data Corruption Warning */}
        {showDataCorrupted && (
          <Card className="border-amber-300 bg-amber-50">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-body font-medium text-amber-800 mb-1">数据完整性警告</h3>
                <p className="text-body-sm text-amber-700 mb-3">
                  系统检测到部分数据可能已损坏。建议先使用最近备份的数据恢复，或重置数据重新开始。
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={14} className="mr-1" />
                    导入备份恢复
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDismissCorruption}
                  >
                    我知道了
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Personal Info */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center">
              <User size={18} className="text-champagne-500" />
            </div>
            <h2 className="text-body font-medium text-ink-900">个人信息</h2>
          </div>

          <div>
            <label className="block text-body-sm text-ink-400 mb-1.5">你的名字</label>
            {editingName ? (
              <div className="flex items-center gap-2">
                <Input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="输入你的名字"
                  className="flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  className="w-9 h-9 rounded-full bg-champagne-500 text-white flex items-center justify-center hover:bg-champagne-600 transition-colors"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={() => {
                    setEditingName(false)
                    setUserName(settings.userName ?? '')
                  }}
                  className="w-9 h-9 rounded-full bg-champagne-100 text-ink-400 flex items-center justify-center hover:bg-champagne-200 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-body text-ink-700">
                  {settings.userName || '未设置'}
                </span>
                <button
                  onClick={() => setEditingName(true)}
                  className="text-ink-300 hover:text-ink-500 transition-colors p-1"
                >
                  <Edit3 size={16} />
                </button>
              </div>
            )}
          </div>
        </Card>

        {/* Preferences */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center">
              <Settings size={18} className="text-champagne-500" />
            </div>
            <h2 className="text-body font-medium text-ink-900">偏好设置</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-body-sm text-ink-400 mb-1.5">每日喝水目标（杯）</label>
              <Input
                type="number"
                min={1}
                max={20}
                value={dailyWaterGoal}
                onChange={(e) => setDailyWaterGoal(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-body-sm text-ink-400 mb-1.5">月度预算</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 font-medium">¥</span>
                <Input
                  type="number"
                  min={0}
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  placeholder="不设限制"
                  className="pl-7"
                />
              </div>
            </div>
            <div>
              <label className="block text-body-sm text-ink-400 mb-1.5">每周运动目标</label>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-caption text-ink-300 mb-1">次数</label>
                  <Input
                    type="number"
                    min={1}
                    value={exerciseCount}
                    onChange={(e) => setExerciseCount(Math.max(1, Number(e.target.value)))}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-caption text-ink-300 mb-1">分钟数</label>
                  <Input
                    type="number"
                    min={0}
                    value={exerciseMinutes}
                    onChange={(e) => setExerciseMinutes(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
            <Button variant="primary" fullWidth size="sm" onClick={handleSavePreferences}>
              保存偏好设置
            </Button>
          </div>
        </Card>

        {/* Storage Health */}
        {storageHealth && (
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center">
                <HardDrive size={18} className="text-champagne-500" />
              </div>
              <h2 className="text-body font-medium text-ink-900">存储状态</h2>
              {storageHealth.healthy ? (
                <span className="ml-auto flex items-center gap-1 text-body-sm text-green-600">
                  <ShieldCheck size={14} />
                  正常
                </span>
              ) : (
                <span className="ml-auto flex items-center gap-1 text-body-sm text-red-500">
                  <AlertTriangle size={14} />
                  异常
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-body-sm">
                <span className="text-ink-400">数据大小</span>
                <span className="text-ink-700 font-medium">{storageHealth.dataSizeFormatted}</span>
              </div>
              <div className="flex justify-between text-body-sm">
                <span className="text-ink-400">存储用量</span>
                <span className="text-ink-700 font-medium">{storageHealth.quotaPercent}%</span>
              </div>
              {/* Progress bar */}
              <div className="w-full h-2 bg-champagne-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    storageHealth.quotaPercent > 90
                      ? 'bg-red-400'
                      : storageHealth.quotaPercent > 70
                        ? 'bg-amber-400'
                        : 'bg-green-400'
                  }`}
                  style={{ width: `${Math.min(storageHealth.quotaPercent, 100)}%` }}
                />
              </div>

              {storageHealth.issue && (
                <div className="flex items-start gap-2 mt-3 p-3 rounded-lg bg-amber-50">
                  <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-body-sm text-amber-700">{storageHealth.issue}</p>
                </div>
              )}

              {/* Current data summary */}
              <div className="mt-3 pt-3 border-t border-champagne-50">
                <p className="text-caption text-ink-300 mb-2">当前数据概览</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  {Object.entries(currentStats).filter(([k]) => k !== 'totalRecords').map(([key, count]) => (
                    <div key={key} className="flex justify-between text-caption">
                      <span className="text-ink-400">{STAT_LABELS[key] || key}</span>
                      <span className="text-ink-600 font-medium">{count} 条</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-body-sm mt-2 pt-2 border-t border-champagne-50">
                  <span className="text-ink-500 font-medium">总计</span>
                  <span className="text-ink-700 font-semibold">{currentStats.totalRecords} 条记录</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Data Management */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center">
              <Database size={18} className="text-champagne-500" />
            </div>
            <h2 className="text-body font-medium text-ink-900">数据管理</h2>
          </div>

          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />

            {/* Export */}
            <Button variant="secondary" fullWidth onClick={handleExport}>
              <Download size={16} className="mr-2" />
              导出备份文件
            </Button>
            <p className="text-caption text-ink-300 -mt-1 px-1">
              将所有数据导出为 JSON 文件，保存到本地磁盘。建议定期备份，防止数据丢失。
            </p>

            {/* Import */}
            <Button
              variant="secondary"
              fullWidth
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} className="mr-2" />
              从备份文件导入
            </Button>
            <p className="text-caption text-ink-300 -mt-1 px-1">
              导入之前导出的备份文件。导入前会显示数据预览，确认后替换当前数据。
            </p>

            {/* Reset */}
            <div className="pt-2 border-t border-champagne-100">
              <Button variant="danger" fullWidth onClick={() => setShowResetConfirm(true)}>
                <Trash2 size={16} className="mr-2" />
                重置所有数据
              </Button>
              <p className="text-caption text-ink-300 mt-1 px-1">
                清空所有记录和设置，恢复为初始状态。此操作不可撤销，建议先导出备份。
              </p>
            </div>
          </div>
        </Card>

        {/* About */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center">
              <Info size={18} className="text-champagne-500" />
            </div>
            <h2 className="text-body font-medium text-ink-900">关于</h2>
          </div>

          <div className="text-center py-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles size={24} className="text-champagne-500" />
              <h3 className="text-h2 font-bold text-ink-900">CC's Life</h3>
            </div>
            <p className="text-body-sm text-ink-400 mb-1">版本 1.0.0</p>
            <p className="text-body-sm text-ink-300 max-w-[280px] mx-auto">
              记录生活，见证成长。CC's Life 帮助你追踪运动、管理开支、记录饮食、反思成长，让每一天都变得更好。
            </p>
          </div>
        </Card>
      </div>

      {/* Reset confirm */}
      <ConfirmDialog
        open={showResetConfirm}
        title="重置所有数据"
        message="确定要删除所有数据吗？此操作无法撤销，所有记录将被永久清除。强烈建议先导出备份！"
        confirmText="确认重置"
        cancelText="取消"
        variant="danger"
        onConfirm={handleReset}
        onCancel={() => setShowResetConfirm(false)}
      />

      {/* Import preview confirm */}
      <ImportPreviewDialog
        open={showImportConfirm}
        preview={importPreview}
        onConfirm={confirmImport}
        onCancel={cancelImport}
      />
    </div>
  )
}

// ===== Import Preview Dialog =====
function ImportPreviewDialog({
  open,
  preview,
  onConfirm,
  onCancel,
}: {
  open: boolean
  preview: ImportPreview | null
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open || !preview) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onCancel} />
      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[80vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-champagne-50">
          <h3 className="text-body font-semibold text-ink-900">导入数据预览</h3>
          <p className="text-caption text-ink-400 mt-1">
            导入将替换当前所有数据，请确认以下内容
          </p>
        </div>

        {/* Content */}
        <div className="px-5 py-4 space-y-3">
          {/* File info */}
          <div className="flex justify-between text-body-sm">
            <span className="text-ink-400">备份版本</span>
            <span className="text-ink-700">{preview.version}</span>
          </div>
          <div className="flex justify-between text-body-sm">
            <span className="text-ink-400">导出时间</span>
            <span className="text-ink-700">{preview.exportDate}</span>
          </div>

          {/* Data count */}
          <div className="pt-3 border-t border-champagne-50">
            <p className="text-body-sm text-ink-500 mb-2 font-medium">
              包含 {preview.stats.totalRecords} 条记录
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {Object.entries(preview.stats)
                .filter(([k]) => k !== 'totalRecords')
                .map(([key, count]) => (
                  <div key={key} className="flex justify-between text-caption">
                    <span className="text-ink-400">{STAT_LABELS[key] || key}</span>
                    <span className="text-ink-600">{count} 条</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Warnings / Issues */}
          {preview.hasIssues && (
            <div className="p-3 rounded-lg bg-amber-50 space-y-1">
              <p className="text-body-sm font-medium text-amber-700 flex items-center gap-1.5">
                <AlertTriangle size={14} />
                注意事项
              </p>
              {preview.issues.map((issue, i) => (
                <p key={i} className="text-caption text-amber-600">
                  · {issue}
                </p>
              ))}
              <p className="text-caption text-amber-600 mt-1">
                存在上述问题时，导入可能部分成功或失败。建议确认后继续。
              </p>
            </div>
          )}

          {/* No issues */}
          {!preview.hasIssues && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50">
              <ShieldCheck size={16} className="text-green-500" />
              <p className="text-body-sm text-green-700">数据格式验证通过，可以安全导入</p>
            </div>
          )}

          {/* Warning about data replacement */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-champagne-50">
            <Info size={16} className="text-champagne-400 flex-shrink-0 mt-0.5" />
            <p className="text-caption text-ink-500">
              导入将<strong>完全替换</strong>当前所有数据。当前数据将被备份文件中的数据覆盖，无法恢复。
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-champagne-50 flex gap-3">
          <Button variant="secondary" fullWidth onClick={onCancel}>
            取消
          </Button>
          <Button variant="primary" fullWidth onClick={onConfirm}>
            确认导入
          </Button>
        </div>
      </div>
    </div>
  )
}
