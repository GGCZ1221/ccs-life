import { useState, useEffect } from 'react'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { todayStr } from '@/lib/date'
import type { ExpenseRecord, ExpenseCategory } from '@/types'
import { EXPENSE_CATEGORY_LABELS } from '@/types'
import {
  UtensilsCrossed, Gift, Plane, Building2, ShoppingBag,
  ShoppingCart, Bus, Music, HeartPulse, BookOpen, MoreHorizontal,
} from 'lucide-react'

const EXPENSE_ICONS: Record<ExpenseCategory, React.ComponentType<{ size?: number }>> = {
  food: UtensilsCrossed,
  gift: Gift,
  travel: Plane,
  hotel: Building2,
  daily: ShoppingBag,
  shopping: ShoppingCart,
  transport: Bus,
  entertainment: Music,
  health: HeartPulse,
  education: BookOpen,
  other: MoreHorizontal,
}

interface ExpenseFormModalProps {
  open: boolean
  onClose: () => void
  editingExpense?: ExpenseRecord
}

export function ExpenseFormModal({ open, onClose, editingExpense }: ExpenseFormModalProps) {
  const addExpense = useAppStore((s) => s.addExpense)
  const updateExpense = useAppStore((s) => s.updateExpense)
  const { showToast } = useToast()

  const [date, setDate] = useState(todayStr())
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('food')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (editingExpense) {
      setDate(editingExpense.date)
      setAmount(String(editingExpense.amount))
      setCategory(editingExpense.category)
      setNote(editingExpense.note ?? '')
    } else {
      setDate(todayStr())
      setAmount('')
      setCategory('food')
      setNote('')
    }
  }, [editingExpense, open])

  const handleSubmit = () => {
    const amt = Number(amount)
    if (!amt || amt <= 0) {
      showToast('请输入金额', 'error')
      return
    }

    const input = {
      date,
      category,
      amount: amt,
      note: note || undefined,
    }

    if (editingExpense) {
      updateExpense(editingExpense.id, input)
      showToast('开支记录已更新')
    } else {
      addExpense(input)
      showToast('开支记录已添加')
    }
    onClose()
  }

  const categories = Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]

  return (
    <ModalSheet open={open} onClose={onClose} title={editingExpense ? '编辑开支' : '记录开支'}>
      <div className="space-y-4">
        {/* Date */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">日期</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">金额</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 font-medium">
              ¥
            </span>
            <Input
              type="number"
              min={0}
              step={0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="pl-7"
            />
          </div>
        </div>

        {/* Category selector */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">分类</label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => {
              const Icon = EXPENSE_ICONS[cat]
              const selected = category === cat
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all active:scale-95 ${
                    selected
                      ? 'border-champagne-400 bg-champagne-50 text-champagne-600'
                      : 'border-champagne-200 bg-white text-ink-400 hover:border-champagne-300'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-caption">{EXPENSE_CATEGORY_LABELS[cat]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-body-sm text-ink-400 mb-1.5">备注（可选）</label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="买了什么..."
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
