import { useState, useEffect } from 'react'
import {
  Moon, Sun, Droplet, Pill, Dumbbell, Book, PiggyBank, Heart,
} from 'lucide-react'
import type { Habit, HabitType } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { cn } from '@/lib/utils'

const ICON_OPTIONS = [
  { key: 'moon', icon: Moon, label: '睡觉' },
  { key: 'sun', icon: Sun, label: '起床' },
  { key: 'droplet', icon: Droplet, label: '喝水' },
  { key: 'pill', icon: Pill, label: '吃药' },
  { key: 'dumbbell', icon: Dumbbell, label: '运动' },
  { key: 'book', icon: Book, label: '阅读' },
  { key: 'piggy-bank', icon: PiggyBank, label: '存钱' },
  { key: 'heart', icon: Heart, label: '健康' },
]

const COLOR_OPTIONS = [
  '#B19CD9', '#F0B67F', '#A8D8EA', '#7FB069', '#C9A876', '#8BAABF',
]

interface HabitFormModalProps {
  open: boolean
  onClose: () => void
  editingHabit?: Habit
}

export function HabitFormModal({ open, onClose, editingHabit }: HabitFormModalProps) {
  const addHabit = useAppStore((s) => s.addHabit)
  const updateHabit = useAppStore((s) => s.updateHabit)
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [icon, setIcon] = useState('moon')
  const [type, setType] = useState<HabitType>('simple_check')
  const [color, setColor] = useState('#C9A876')

  useEffect(() => {
    if (open) {
      if (editingHabit) {
        setName(editingHabit.name)
        setIcon(editingHabit.icon)
        setType(editingHabit.type)
        setColor(editingHabit.color)
      } else {
        setName('')
        setIcon('moon')
        setType('simple_check')
        setColor('#C9A876')
      }
    }
  }, [open, editingHabit])

  const handleSave = () => {
    if (!name.trim()) {
      showToast('请输入习惯名称', 'error')
      return
    }

    const input = {
      name: name.trim(),
      icon,
      type,
      color,
    }

    if (editingHabit) {
      updateHabit(editingHabit.id, input)
      showToast('习惯已更新', 'success')
    } else {
      addHabit(input)
      showToast('习惯已添加', 'success')
    }
    onClose()
  }

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editingHabit ? '编辑习惯' : '添加习惯'}
    >
      <div className="flex flex-col gap-5">
        <Input
          placeholder="习惯名称"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        {/* Icon Picker */}
        <div>
          <label className="text-caption text-ink-400 mb-2 block">图标</label>
          <div className="grid grid-cols-4 gap-2">
            {ICON_OPTIONS.map(({ key, icon: IconComponent }) => (
              <button
                key={key}
                onClick={() => setIcon(key)}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 rounded-lg transition-all',
                  icon === key
                    ? 'bg-champagne-500/10 ring-2 ring-champagne-400'
                    : 'bg-champagne-50 hover:bg-champagne-100'
                )}
              >
                <IconComponent
                  size={22}
                  style={{ color: icon === key ? color : '#8B7E6F' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Type Selector */}
        <div>
          <label className="text-caption text-ink-400 mb-2 block">记录方式</label>
          <SegmentedControl
            options={[
              { value: 'simple_check' as const, label: '简单打卡' },
              { value: 'time_point' as const, label: '时间点记录' },
            ]}
            value={type}
            onChange={setType}
          />
        </div>

        {/* Color Picker */}
        <div>
          <label className="text-caption text-ink-400 mb-2 block">颜色</label>
          <div className="flex gap-3">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn(
                  'w-9 h-9 rounded-full transition-all',
                  color === c ? 'ring-2 ring-champagne-400 ring-offset-2' : ''
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" fullWidth onClick={handleSave}>
            {editingHabit ? '保存' : '添加'}
          </Button>
        </div>
      </div>
    </ModalSheet>
  )
}
