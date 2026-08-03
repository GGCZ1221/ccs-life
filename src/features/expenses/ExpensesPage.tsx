import { useState, useMemo, useRef } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { IconButton } from '@/components/ui/IconButton'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Input } from '@/components/ui/Input'
import { todayStr, formatDateChinese, getMonthRange, shiftDate } from '@/lib/date'
import { format, parseISO } from 'date-fns'
import type { ExpenseRecord, ExpenseCategory, SavingsGoal } from '@/types'
import { EXPENSE_CATEGORY_LABELS } from '@/types'
import {
  Plus, ChevronLeft, ChevronRight, Edit3, Trash2, PiggyBank,
  Wallet, Target, Calendar, Plane, Shield, Book as BookIcon,
  Gift, Heart, Star,
  UtensilsCrossed, Building2, ShoppingBag,
  ShoppingCart, Bus, Music, HeartPulse, BookOpen, MoreHorizontal,
} from 'lucide-react'
import { ExpenseFormModal } from './ExpenseFormModal'
import { SavingsGoalFormModal } from './SavingsGoalFormModal'

const GOAL_ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  plane: Plane,
  shield: Shield,
  book: BookIcon,
  gift: Gift,
  heart: Heart,
  star: Star,
}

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

type Tab = 'expenses' | 'savings'

export function ExpensesPage() {
  const expenses = useAppStore((s) => s.expenses)
  const savingsGoals = useAppStore((s) => s.savingsGoals)
  const monthlyBudget = useAppStore((s) => s.settings.monthlyBudget)
  const addSavings = useAppStore((s) => s.addSavings)
  const deleteExpense = useAppStore((s) => s.deleteExpense)
  const deleteSavingsGoal = useAppStore((s) => s.deleteSavingsGoal)
  const { showToast } = useToast()

  const [tab, setTab] = useState<Tab>('expenses')
  const [currentMonth, setCurrentMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [expenseFormOpen, setExpenseFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | undefined>()
  const [goalFormOpen, setGoalFormOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | undefined>()
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState<string | null>(null)
  const [deleteGoalTarget, setDeleteGoalTarget] = useState<string | null>(null)
  const [savingsInput, setSavingsInput] = useState<{ id: string; amount: string } | null>(null)

  const savingsInputRef = useRef<HTMLInputElement>(null)

  const { start: monthStart, end: monthEnd } = getMonthRange(currentMonth + '-01')

  const monthExpenses = useMemo(
    () => expenses
      .filter((e) => e.date >= monthStart && e.date <= monthEnd)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [expenses, monthStart, monthEnd],
  )

  const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0)

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {}
    monthExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount
    })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amt]) => ({
        category: cat as ExpenseCategory,
        amount: amt,
        percentage: monthTotal > 0 ? Math.round((amt / monthTotal) * 100) : 0,
      }))
  }, [monthExpenses, monthTotal])

  const handlePrevMonth = () => {
    const d = parseISO(currentMonth + '-01')
    d.setMonth(d.getMonth() - 1)
    setCurrentMonth(format(d, 'yyyy-MM'))
  }

  const handleNextMonth = () => {
    const d = parseISO(currentMonth + '-01')
    d.setMonth(d.getMonth() + 1)
    setCurrentMonth(format(d, 'yyyy-MM'))
  }

  const handleAddExpense = () => {
    setEditingExpense(undefined)
    setExpenseFormOpen(true)
  }

  const handleEditExpense = (record: ExpenseRecord) => {
    setEditingExpense(record)
    setExpenseFormOpen(true)
  }

  const handleDeleteExpense = () => {
    if (deleteExpenseTarget) {
      deleteExpense(deleteExpenseTarget)
      showToast('已删除开支记录')
      setDeleteExpenseTarget(null)
    }
  }

  const handleAddGoal = () => {
    setEditingGoal(undefined)
    setGoalFormOpen(true)
  }

  const handleEditGoal = (goal: SavingsGoal) => {
    setEditingGoal(goal)
    setGoalFormOpen(true)
  }

  const handleDeleteGoal = () => {
    if (deleteGoalTarget) {
      deleteSavingsGoal(deleteGoalTarget)
      showToast('已删除储蓄目标')
      setDeleteGoalTarget(null)
    }
  }

  const handleAddSavings = (id: string) => {
    const amount = Number(savingsInput?.amount)
    if (!amount || amount <= 0) {
      showToast('请输入金额', 'error')
      return
    }
    addSavings(id, amount)
    showToast(`已存入 ¥${amount}`)
    setSavingsInput(null)
  }

  const monthLabel = format(parseISO(currentMonth + '-01'), 'yyyy年M月')

  const budgetPercent = monthlyBudget && monthlyBudget > 0
    ? Math.min(100, Math.round((monthTotal / monthlyBudget) * 100))
    : 0

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-h1 text-ink-900">记账</h1>
        <p className="text-body-sm text-ink-400 mt-1">{formatDateChinese(todayStr())}</p>
      </div>

      {/* Tab switch */}
      <div className="px-4 mb-4">
        <SegmentedControl
          options={[
            { value: 'expenses' as Tab, label: '开支记录' },
            { value: 'savings' as Tab, label: '储蓄目标' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {/* Expenses Tab */}
      {tab === 'expenses' && (
        <div className="px-4 space-y-4">
          {/* Month selector */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevMonth}
              className="p-1 text-ink-400 hover:text-ink-600 transition-colors"
            >
              <ChevronLeft size={22} />
            </button>
            <span className="text-body font-medium text-ink-900">{monthLabel}</span>
            <button
              onClick={handleNextMonth}
              className="p-1 text-ink-400 hover:text-ink-600 transition-colors"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          {/* Monthly total */}
          <Card>
            <div className="text-center">
              <p className="text-body-sm text-ink-400 mb-1">本月支出</p>
              <p className="text-h1 text-ink-900 font-bold">
                ¥{monthTotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </p>
              {monthlyBudget != null && monthlyBudget > 0 && (
                <div className="mt-3">
                  <div className="flex justify-between text-caption text-ink-400 mb-1.5">
                    <span>预算 ¥{monthlyBudget.toLocaleString()}</span>
                    <span className={monthTotal > monthlyBudget ? 'text-error' : ''}>
                      {budgetPercent}%
                    </span>
                  </div>
                  <ProgressBar
                    value={monthTotal}
                    max={monthlyBudget}
                    color={monthTotal > monthlyBudget ? '#D49B9B' : '#7FB069'}
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Category breakdown */}
          {categoryBreakdown.length > 0 && (
            <Card>
              <h3 className="text-body font-medium text-ink-900 mb-3">分类统计</h3>
              <div className="space-y-2">
                {categoryBreakdown.map(({ category, amount, percentage }) => {
                  const Icon = EXPENSE_ICONS[category]
                  const maxAmount = categoryBreakdown[0]?.amount ?? 0
                  return (
                    <div key={category} className="flex items-center gap-3">
                      <Icon size={16} className="text-ink-400 flex-shrink-0" />
                      <span className="text-body-sm text-ink-700 w-14 flex-shrink-0">
                        {EXPENSE_CATEGORY_LABELS[category]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <ProgressBar
                          value={amount}
                          max={maxAmount}
                          color="#C9A876"
                          className="h-1.5"
                        />
                      </div>
                      <span className="text-caption text-ink-400 w-16 text-right flex-shrink-0">
                        ¥{amount.toFixed(0)} ({percentage}%)
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {/* Expense list */}
          <div>
            <h2 className="text-h3 text-ink-900 mb-3">消费记录</h2>
            {monthExpenses.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<Wallet size={28} />}
                  title="本月还没有消费记录"
                  description="点击下方按钮开始记录你的开支"
                  action={
                    <Button variant="primary" size="sm" onClick={handleAddExpense}>
                      <Plus size={16} className="mr-1" />
                      记录开支
                    </Button>
                  }
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {monthExpenses.map((expense) => {
                  const Icon = EXPENSE_ICONS[expense.category]
                  return (
                    <Card key={expense.id} padding="sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-champagne-100 flex items-center justify-center flex-shrink-0">
                          <Icon size={18} className="text-champagne-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Badge>{EXPENSE_CATEGORY_LABELS[expense.category]}</Badge>
                            <span className="text-caption text-ink-300">
                              {formatDateChinese(expense.date)}
                            </span>
                          </div>
                          {expense.note && (
                            <p className="text-body-sm text-ink-400 truncate mt-0.5">
                              {expense.note}
                            </p>
                          )}
                        </div>
                        <span className="text-body font-semibold text-ink-900 flex-shrink-0">
                          -¥{expense.amount.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <IconButton size="sm" onClick={() => handleEditExpense(expense)}>
                            <Edit3 size={14} />
                          </IconButton>
                          <IconButton size="sm" onClick={() => setDeleteExpenseTarget(expense.id)}>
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
        </div>
      )}

      {/* Savings Tab */}
      {tab === 'savings' && (
        <div className="px-4 space-y-4">
          {/* Savings goals list */}
          {savingsGoals.length === 0 ? (
            <Card>
              <EmptyState
                icon={<PiggyBank size={28} />}
                title="还没有储蓄目标"
                description="设定一个目标，开始为它存钱吧"
                action={
                  <Button variant="primary" size="sm" onClick={handleAddGoal}>
                    <Plus size={16} className="mr-1" />
                    新增目标
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-3">
              {savingsGoals.map((goal) => {
                const GoalIcon = goal.icon ? GOAL_ICON_MAP[goal.icon] : Target
                const percent = goal.targetAmount > 0
                  ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                  : 0
                const isComplete = goal.currentAmount >= goal.targetAmount

                return (
                  <Card key={goal.id} padding="md">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: goal.color + '20', color: goal.color }}
                      >
                        {GoalIcon && <GoalIcon size={20} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <span className="text-body font-medium text-ink-900">{goal.name}</span>
                            {isComplete && (
                              <Badge className="ml-2" color="#7FB069" bgColor="#E8F5E0">
                                已完成
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5">
                            <IconButton size="sm" onClick={() => handleEditGoal(goal)}>
                              <Edit3 size={14} />
                            </IconButton>
                            <IconButton
                              size="sm"
                              onClick={() => setDeleteGoalTarget(goal.id)}
                            >
                              <Trash2 size={14} />
                            </IconButton>
                          </div>
                        </div>

                        <div className="flex items-baseline gap-1 mb-2">
                          <span className="text-h3 font-bold text-ink-900">
                            ¥{goal.currentAmount.toLocaleString()}
                          </span>
                          <span className="text-body-sm text-ink-300">
                            / ¥{goal.targetAmount.toLocaleString()}
                          </span>
                        </div>

                        <ProgressBar
                          value={goal.currentAmount}
                          max={goal.targetAmount}
                          color={isComplete ? '#7FB069' : goal.color}
                        />
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-caption text-ink-300">{percent}%</span>
                          {goal.deadline && (
                            <span className="text-caption text-ink-300 flex items-center gap-1">
                              <Calendar size={12} />
                              {goal.deadline}
                            </span>
                          )}
                        </div>

                        {/* Savings input */}
                        {savingsInput?.id === goal.id ? (
                          <div className="flex items-center gap-2 mt-3">
                            <div className="relative flex-1">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 text-body-sm font-medium">
                                ¥
                              </span>
                              <Input
                                ref={savingsInputRef}
                                type="number"
                                min={0}
                                step={0.01}
                                value={savingsInput.amount}
                                onChange={(e) =>
                                  setSavingsInput({ id: goal.id, amount: e.target.value })
                                }
                                placeholder="0.00"
                                className="pl-7 py-1.5 text-body-sm"
                              />
                            </div>
                            <Button size="sm" onClick={() => handleAddSavings(goal.id)}>
                              存入
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSavingsInput(null)}
                            >
                              取消
                            </Button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSavingsInput({ id: goal.id, amount: '' })}
                            className="mt-3 flex items-center gap-1 text-body-sm text-champagne-500 hover:text-champagne-600 transition-colors"
                          >
                            <Plus size={14} />
                            存入
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}

              {/* Add new goal button */}
              <Button variant="secondary" fullWidth onClick={handleAddGoal}>
                <Plus size={16} className="mr-1" />
                新增储蓄目标
              </Button>
            </div>
          )}
        </div>
      )}

      {/* FAB - changes based on active tab */}
      <button
        onClick={tab === 'expenses' ? handleAddExpense : handleAddGoal}
        className="fixed bottom-24 right-5 w-14 h-14 bg-champagne-500 text-white rounded-full shadow-float
                   flex items-center justify-center hover:bg-champagne-600 active:scale-95 transition-all z-40"
      >
        <Plus size={26} />
      </button>

      {/* Modals */}
      <ExpenseFormModal
        open={expenseFormOpen}
        onClose={() => {
          setExpenseFormOpen(false)
          setEditingExpense(undefined)
        }}
        editingExpense={editingExpense}
      />

      <SavingsGoalFormModal
        open={goalFormOpen}
        onClose={() => {
          setGoalFormOpen(false)
          setEditingGoal(undefined)
        }}
        editingGoal={editingGoal}
      />

      <ConfirmDialog
        open={deleteExpenseTarget !== null}
        title="删除记录"
        message="确定要删除这条开支记录吗？此操作无法撤销。"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDeleteExpense}
        onCancel={() => setDeleteExpenseTarget(null)}
      />

      <ConfirmDialog
        open={deleteGoalTarget !== null}
        title="删除储蓄目标"
        message="确定要删除这个储蓄目标吗？此操作无法撤销。"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDeleteGoal}
        onCancel={() => setDeleteGoalTarget(null)}
      />
    </div>
  )
}
