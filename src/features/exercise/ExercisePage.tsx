import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import {
  todayStr, formatDateChinese, getWeekDays, getLast4Weeks, getWeekRange,
} from '@/lib/date'
import type { ExerciseType, ExerciseRecord } from '@/types'
import { EXERCISE_TYPE_LABELS } from '@/types'
import { DEFAULT_EXERCISE_GOAL } from '@/lib/constants'
import {
  Footprints, Waves, Dumbbell, Bike, Heart, Sparkles, MoveRight,
  Plus, Edit3, Trash2, Flame, Timer, Target, ChevronDown, ChevronUp,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { ExerciseFormModal } from './ExerciseFormModal'

const EXERCISE_ICONS: Record<ExerciseType, React.ComponentType<{ size?: number }>> = {
  running: MoveRight,
  walking: Footprints,
  swimming: Waves,
  strength: Dumbbell,
  cycling: Bike,
  yoga: Heart,
  other: Sparkles,
}

export function ExercisePage() {
  const exerciseRecords = useAppStore((s) => s.exerciseRecords)
  const weeklyGoal = useAppStore((s) => s.settings.weeklyExerciseGoal)
  const deleteExercise = useAppStore((s) => s.deleteExercise)
  const setExerciseGoal = useAppStore((s) => s.setExerciseGoal)
  const { showToast } = useToast()

  const today = todayStr()
  const { start: weekStart } = getWeekRange(today)
  const weekDays = getWeekDays(weekStart)

  const [formOpen, setFormOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ExerciseRecord | undefined>()
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [goalExpanded, setGoalExpanded] = useState(false)
  const [goalCount, setGoalCount] = useState(weeklyGoal?.weeklyTargetCount ?? DEFAULT_EXERCISE_GOAL.weeklyTargetCount)
  const [goalMinutes, setGoalMinutes] = useState(weeklyGoal?.weeklyTargetMinutes ?? DEFAULT_EXERCISE_GOAL.weeklyTargetMinutes)

  const weekRecords = useMemo(
    () => exerciseRecords
      .filter((e) => e.date >= weekDays[0] && e.date <= weekDays[6])
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [exerciseRecords, weekDays],
  )

  const weekExerciseCount = weekRecords.length
  const weekExerciseMinutes = weekRecords.reduce((sum, e) => sum + e.durationMin, 0)

  // Trend: last 4 weeks
  const trendData = useMemo(() => {
    const weeks = getLast4Weeks()
    return weeks.map((ws) => {
      const ds = getWeekDays(ws)
      const records = exerciseRecords.filter((e) => e.date >= ds[0] && e.date <= ds[6])
      return {
        week: formatDateChinese(ds[0]).replace('月', '/').replace('日', ''),
        count: records.length,
        minutes: records.reduce((s, e) => s + e.durationMin, 0),
      }
    })
  }, [exerciseRecords])

  const handleEdit = (record: ExerciseRecord) => {
    setEditingRecord(record)
    setFormOpen(true)
  }

  const handleAdd = () => {
    setEditingRecord(undefined)
    setFormOpen(true)
  }

  const handleDelete = () => {
    if (deleteTarget) {
      deleteExercise(deleteTarget)
      showToast('已删除运动记录')
      setDeleteTarget(null)
    }
  }

  const handleSaveGoal = () => {
    setExerciseGoal({ weeklyTargetCount: goalCount, weeklyTargetMinutes: goalMinutes || undefined })
    showToast('运动目标已更新')
    setGoalExpanded(false)
  }

  const targetCount = goalCount
  const targetMinutes = goalMinutes

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-h1 text-ink-900">运动</h1>
        <p className="text-body-sm text-ink-400 mt-1">{formatDateChinese(today)}</p>
      </div>

      <div className="px-4 space-y-4">
        {/* Weekly Goal Card */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-champagne-500" />
              <span className="text-body font-medium text-ink-900">本周目标</span>
            </div>
            <button
              onClick={() => setGoalExpanded(!goalExpanded)}
              className="text-ink-300 hover:text-ink-500 transition-colors"
            >
              {goalExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          {goalExpanded ? (
            <div className="space-y-3">
              <div>
                <label className="block text-body-sm text-ink-400 mb-1">每周运动次数</label>
                <Input
                  type="number"
                  min={1}
                  value={goalCount}
                  onChange={(e) => setGoalCount(Math.max(1, Number(e.target.value)))}
                />
              </div>
              <div>
                <label className="block text-body-sm text-ink-400 mb-1">每周运动分钟数</label>
                <Input
                  type="number"
                  min={0}
                  value={goalMinutes}
                  onChange={(e) => setGoalMinutes(Math.max(0, Number(e.target.value)))}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button variant="secondary" size="sm" onClick={() => setGoalExpanded(false)}>
                  取消
                </Button>
                <Button variant="primary" size="sm" onClick={handleSaveGoal}>
                  保存目标
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Count progress */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-body-sm text-ink-400">运动次数</span>
                  <span className="text-body-sm font-medium text-ink-700">
                    {weekExerciseCount}/{targetCount} 次
                  </span>
                </div>
                <ProgressBar
                  value={weekExerciseCount}
                  max={targetCount}
                  color={weekExerciseCount >= targetCount ? '#7FB069' : '#C9A876'}
                />
              </div>

              {/* Minutes progress */}
              {targetMinutes > 0 && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-body-sm text-ink-400">运动时长</span>
                    <span className="text-body-sm font-medium text-ink-700">
                      {weekExerciseMinutes}/{targetMinutes} 分钟
                    </span>
                  </div>
                  <ProgressBar
                    value={weekExerciseMinutes}
                    max={targetMinutes}
                    color={weekExerciseMinutes >= targetMinutes ? '#7FB069' : '#8BAABF'}
                  />
                </div>
              )}

              <div className="flex items-center gap-4 text-body-sm text-ink-400 pt-1">
                <div className="flex items-center gap-1">
                  <Flame size={14} className="text-champagne-500" />
                  <span>{weekExerciseCount} 次</span>
                </div>
                <div className="flex items-center gap-1">
                  <Timer size={14} className="text-champagne-500" />
                  <span>{weekExerciseMinutes} 分钟</span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Weekly Records */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3">本周记录</h2>
          {weekRecords.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Dumbbell size={28} />}
                title="本周还没有运动记录"
                description="点击下方按钮开始记录你的运动吧"
                action={
                  <Button variant="primary" size="sm" onClick={handleAdd}>
                    <Plus size={16} className="mr-1" />
                    添加运动
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-2">
              {weekRecords.map((record) => {
                const Icon = EXERCISE_ICONS[record.type]
                return (
                  <Card key={record.id} padding="sm">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-champagne-100 flex items-center justify-center flex-shrink-0">
                        <Icon size={20} className="text-champagne-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-body font-medium text-ink-900">
                            {EXERCISE_TYPE_LABELS[record.type]}
                          </span>
                          <span className="text-body-sm text-ink-400">
                            {record.durationMin} 分钟
                          </span>
                          {record.caloriesBurned != null && (
                            <span className="text-body-sm text-ink-300">
                              {record.caloriesBurned} 千卡
                            </span>
                          )}
                        </div>
                        {record.feeling && (
                          <Badge className="mb-1">{record.feeling}</Badge>
                        )}
                        <div className="flex items-center gap-1 text-caption text-ink-300">
                          <span>{formatDateChinese(record.date)}</span>
                          {record.note && (
                            <>
                              <span>·</span>
                              <span className="truncate">{record.note}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        <IconButton size="sm" onClick={() => handleEdit(record)}>
                          <Edit3 size={14} />
                        </IconButton>
                        <IconButton size="sm" onClick={() => setDeleteTarget(record.id)}>
                          <Trash2 size={14} />
                        </IconButton>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* Trend Chart */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3">运动趋势</h2>
          <Card>
            <div className="mb-2">
              <span className="text-body-sm text-ink-400">近4周运动次数</span>
            </div>
            {trendData.every((d) => d.count === 0) ? (
              <p className="text-body-sm text-ink-300 text-center py-8">还没有足够的数据生成趋势图</p>
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={trendData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3E9D7" vertical={false} />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 12, fill: '#8B7E6F' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#8B7E6F' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar dataKey="count" fill="#C9A876" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={handleAdd}
        className="fixed bottom-24 right-5 w-14 h-14 bg-champagne-500 text-white rounded-full shadow-float
                   flex items-center justify-center hover:bg-champagne-600 active:scale-95 transition-all z-40"
      >
        <Plus size={26} />
      </button>

      {/* Modals */}
      <ExerciseFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingRecord(undefined)
        }}
        editingRecord={editingRecord}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="删除记录"
        message="确定要删除这条运动记录吗？此操作无法撤销。"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
