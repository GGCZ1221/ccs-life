import { useState, useEffect } from 'react'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { SAVINGS_GOAL_COLORS, SAVINGS_GOAL_ICONS } from '@/lib/constants'
import type { SavingsGoal } from '@/types'
import { Plane, Shield, Book as BookIcon, Gift, Heart, Star } from 'lucide-react'

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  plane: Plane,
  shield: Shield,
  book: BookIcon,
  gift: Gift,
  heart: Heart,
  star: Star,
}

interface SavingsGoalFormModalProps {
  open: boolean
  onClose: () => void
  editingGoal?: SavingsGoal
}

export function SavingsGoalFormModal({ open, onClose, editingGoal }: SavingsGoalFormModalProps) {
  const addSavingsGoal = useAppStore((s) => s.addSavingsGoal)
  const updateSavingsGoal = useAppStore((s) => s.updateSavingsGoal)
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [currentAmount, setCurrentAmount] = useState('')
  const [color, setColor] = useState(SAVINGS_GOAL_COLORS[0])
  const [icon, setIcon] = useState(SAVINGS_GOAL_ICONS[0])
  const [deadline, setDeadline] = useState('')

  useEffect(() => {
    if (editingGoal) {
      setName(editingGoal.name)
      setTargetAmount(String(editingGoal.targetAmount))
      setCurrentAmount(String(editingGoal.currentAmount))
      setColor(editingGoal.color)
      setIcon(editingGoal.icon ?? SAVINGS_GOAL_ICONS[0])
      setDeadline(editingGoal.deadline ?? '')
    } else {
      setName('')
      setTargetAmount('')
      setCurrentAmount('')
      setColor(SAVINGS_GOAL_COLORS[0])
      setIcon(SAVINGS_GOAL_ICONS[0])
      setDeadline('')
    }
  }, [editingGoal, open])

  const handleSubmit = () => {
    if (!name.trim()) {
      showToast('请输入目标名称', 'error')
      return
    }
    const target = Number(targetAmount)
    if (!target || target <= 0) {
      showToast('请输入目标金额', 'error')
      return
    }

    const input = {
      name: name.trim(),
      targetAmount: target,
      currentAmount: currentAmount ? Number(currentAmount) : 0,
      color,
      icon,
      deadline: deadline || undefined,
    }

    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, input)
      showToast('储蓄目标已更新')
    } else {
      addSavingsGoal(input)
      showToast('储蓄目标已添加')
    }
    onClose()
  }

  const handleCurrentAmountChange = (v: string) => {
    setCurrentAmount(v)
  }

  return (
    <ModalSheet open={open} onClose={onClose} title={editingGoal ? '编辑储蓄目标' : '新增储蓄目标'}>
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">目标名称</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：旅行基金"
          />
        </div>

        {/* Target amount */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">目标金额</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 font-medium">
              ¥
            </span>
            <Input
              type="number"
              min={0}
              step={0.01}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="0.00"
              className="pl-7"
            />
          </div>
        </div>

        {/* Current amount */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">当前金额（可选）</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 font-medium">
              ¥
            </span>
            <Input
              type="number"
              min={0}
              step={0.01}
              value={currentAmount}
              onChange={(e) => handleCurrentAmountChange(e.target.value)}
              placeholder="0.00"
              className="pl-7"
            />
          </div>
        </div>

        {/* Color picker */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">颜色</label>
          <div className="flex gap-2">
            {SAVINGS_GOAL_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  color === c ? 'border-ink-700 scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Icon picker */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">图标</label>
          <div className="flex gap-2">
            {SAVINGS_GOAL_ICONS.map((ic) => {
              const IconComp = ICON_MAP[ic]
              if (!IconComp) return null
              const selected = icon === ic
              return (
                <button
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${
                    selected
                      ? 'border-champagne-400 bg-champagne-50 text-champagne-600'
                      : 'border-champagne-200 text-ink-400 hover:border-champagne-300'
                  }`}
                >
                  <IconComp size={16} />
                </button>
              )
            })}
          </div>
        </div>

        {/* Deadline */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">截止日期（可选）</label>
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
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
