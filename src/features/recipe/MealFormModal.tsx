import { useState, useEffect } from 'react'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { todayStr } from '@/lib/date'
import type { MealRecord, MealType } from '@/types'

interface MealFormModalProps {
  open: boolean
  onClose: () => void
  editingMeal?: MealRecord
  defaultMealType?: MealType
}

const MEAL_TYPE_OPTIONS = [
  { value: 'breakfast' as MealType, label: '早餐' },
  { value: 'lunch' as MealType, label: '午餐' },
  { value: 'dinner' as MealType, label: '晚餐' },
  { value: 'snack' as MealType, label: '加餐' },
]

export function MealFormModal({ open, onClose, editingMeal, defaultMealType }: MealFormModalProps) {
  const addMeal = useAppStore((s) => s.addMeal)
  const updateMeal = useAppStore((s) => s.updateMeal)
  const { showToast } = useToast()

  const [date, setDate] = useState(todayStr())
  const [mealType, setMealType] = useState<MealType>(defaultMealType ?? 'breakfast')
  const [time, setTime] = useState('08:00')
  const [content, setContent] = useState('')
  const [location, setLocation] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (editingMeal) {
      setDate(editingMeal.date)
      setMealType(editingMeal.mealType)
      setTime(editingMeal.time)
      setContent(editingMeal.content)
      setLocation(editingMeal.location ?? '')
      setNote(editingMeal.note ?? '')
    } else {
      setDate(todayStr())
      setMealType(defaultMealType ?? 'breakfast')
      setTime('08:00')
      setContent('')
      setLocation('')
      setNote('')
    }
  }, [editingMeal, open, defaultMealType])

  const handleSubmit = () => {
    if (!content.trim()) {
      showToast('请输入吃了什么', 'error')
      return
    }

    const input = {
      date,
      mealType,
      time,
      content: content.trim(),
      location: location.trim() || undefined,
      note: note.trim() || undefined,
    }

    if (editingMeal) {
      updateMeal(editingMeal.id, input)
      showToast('饮食记录已更新')
    } else {
      addMeal(input)
      showToast('饮食记录已添加')
    }
    onClose()
  }

  return (
    <ModalSheet open={open} onClose={onClose} title={editingMeal ? '编辑饮食' : '记录饮食'}>
      <div className="space-y-4">
        {/* Meal type */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">餐次</label>
          <SegmentedControl
            options={MEAL_TYPE_OPTIONS}
            value={mealType}
            onChange={setMealType}
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">日期</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {/* Time */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">时间</label>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>

        {/* Content */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">吃了什么</label>
          <Input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="例如：麻辣烫、三明治..."
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">地点（可选）</label>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="例如：食堂、家里、XX餐厅..."
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">备注（可选）</label>
          <Textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="味道如何..."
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
