import { useState, useEffect } from 'react'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Input'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { todayStr } from '@/lib/date'
import type { ExerciseRecord, ExerciseType } from '@/types'
import { EXERCISE_TYPE_LABELS } from '@/types'
import { Footprints, Waves, Dumbbell, Bike, Heart, Sparkles, MoveRight } from 'lucide-react'

const EXERCISE_ICONS: Record<ExerciseType, React.ComponentType<{ size?: number }>> = {
  running: MoveRight,
  walking: Footprints,
  swimming: Waves,
  strength: Dumbbell,
  cycling: Bike,
  yoga: Heart,
  other: Sparkles,
}

interface ExerciseFormModalProps {
  open: boolean
  onClose: () => void
  editingRecord?: ExerciseRecord
}

export function ExerciseFormModal({ open, onClose, editingRecord }: ExerciseFormModalProps) {
  const addExercise = useAppStore((s) => s.addExercise)
  const updateExercise = useAppStore((s) => s.updateExercise)
  const { showToast } = useToast()

  const [date, setDate] = useState(todayStr())
  const [type, setType] = useState<ExerciseType>('running')
  const [durationMin, setDurationMin] = useState('30')
  const [caloriesBurned, setCaloriesBurned] = useState('')
  const [feeling, setFeeling] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (editingRecord) {
      setDate(editingRecord.date)
      setType(editingRecord.type)
      setDurationMin(String(editingRecord.durationMin))
      setCaloriesBurned(editingRecord.caloriesBurned?.toString() ?? '')
      setFeeling(editingRecord.feeling ?? '')
      setNote(editingRecord.note ?? '')
    } else {
      setDate(todayStr())
      setType('running')
      setDurationMin('30')
      setCaloriesBurned('')
      setFeeling('')
      setNote('')
    }
  }, [editingRecord, open])

  const handleSubmit = () => {
    const dur = Number(durationMin)
    if (!dur || dur < 1) {
      showToast('请输入运动时长', 'error')
      return
    }

    const input = {
      date,
      type,
      durationMin: dur,
      caloriesBurned: caloriesBurned ? Number(caloriesBurned) : undefined,
      feeling: feeling || undefined,
      note: note || undefined,
    }

    if (editingRecord) {
      updateExercise(editingRecord.id, input)
      showToast('运动记录已更新')
    } else {
      addExercise(input)
      showToast('运动记录已添加')
    }
    onClose()
  }

  const exerciseTypes = Object.keys(EXERCISE_TYPE_LABELS) as ExerciseType[]

  return (
    <ModalSheet open={open} onClose={onClose} title={editingRecord ? '编辑运动' : '添加运动'}>
      <div className="space-y-4">
        {/* Date */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">日期</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {/* Type selector */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">运动类型</label>
          <div className="grid grid-cols-4 gap-2">
            {exerciseTypes.map((t) => {
              const Icon = EXERCISE_ICONS[t]
              const selected = type === t
              return (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border transition-all active:scale-95 ${
                    selected
                      ? 'border-champagne-400 bg-champagne-50 text-champagne-600'
                      : 'border-champagne-200 bg-white text-ink-400 hover:border-champagne-300'
                  }`}
                >
                  <Icon size={22} />
                  <span className="text-caption">{EXERCISE_TYPE_LABELS[t]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">时长（分钟）</label>
          <Input
            type="number"
            min={1}
            value={durationMin}
            onChange={(e) => setDurationMin(e.target.value)}
            placeholder="0"
          />
        </div>

        {/* Calories */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">消耗卡路里（可选）</label>
          <Input
            type="number"
            min={0}
            value={caloriesBurned}
            onChange={(e) => setCaloriesBurned(e.target.value)}
            placeholder="千卡"
          />
        </div>

        {/* Feeling */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">运动感受（可选）</label>
          <Input
            value={feeling}
            onChange={(e) => setFeeling(e.target.value)}
            placeholder="例如：很棒 / 一般 / 有点累"
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">备注（可选）</label>
          <Textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="记录你的感受..."
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" fullWidth onClick={handleSubmit}>
            保存
          </Button>
        </div>
      </div>
    </ModalSheet>
  )
}
