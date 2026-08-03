import { useState, useMemo } from 'react'
import { Plus, Target, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Trash2, Calendar } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  selectHabitLogForDate,
  selectHabitStreak,
  selectTodayCompletedHabits,
} from '@/store/selectors/habitSelectors'
import { HabitItem } from './HabitItem'
import { HabitFormModal } from './HabitFormModal'
import { HabitCalendar } from './HabitCalendar'
import { todayStr, formatDateChinese, formatWeekday, formatShortWeekday, getWeekDays, getWeekRange, shiftDate, format } from '@/lib/date'
import { cn } from '@/lib/utils'
import type { Habit } from '@/types'

export function HabitsPage() {
  const allHabits = useAppStore((s) => s.habits)
  const habits = useMemo(() => allHabits.filter((h) => h.isActive), [allHabits])
  const habitLogs = useAppStore((s) => s.habitLogs)
  const deleteHabit = useAppStore((s) => s.deleteHabit)
  const { showToast } = useToast()

  const today = todayStr()
  const [selectedDate, setSelectedDate] = useState(today)
  const [weekAnchor, setWeekAnchor] = useState(today)
  const [showFormModal, setShowFormModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(undefined)
  const [selectedHabitForCalendar, setSelectedHabitForCalendar] = useState<Habit | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<Habit | undefined>(undefined)
  const [showCalendar, setShowCalendar] = useState(false)
  const [mobileMenuHabit, setMobileMenuHabit] = useState<Habit | undefined>(undefined)

  const todayCompleted = useMemo(
    () => selectTodayCompletedHabits(habitLogs, selectedDate),
    [habitLogs, selectedDate]
  )

  const weekDays = useMemo(() => getWeekDays(weekAnchor), [weekAnchor])
  const currentWeekStart = getWeekRange(today).start
  const weekStartStr = weekDays[0]
  const weekEndStr = weekDays[6]
  const isCurrentWeek = weekStartStr === currentWeekStart
  const isFutureWeek = weekStartStr > currentWeekStart

  const handlePrevWeek = () => {
    setWeekAnchor(shiftDate(weekAnchor, -7))
  }

  const handleNextWeek = () => {
    if (isFutureWeek) return
    setWeekAnchor(shiftDate(weekAnchor, 7))
  }

  const handleAddHabit = () => {
    setEditingHabit(undefined)
    setShowFormModal(true)
  }

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit)
    setShowFormModal(true)
    setMobileMenuHabit(undefined)
  }

  const handleDeleteRequest = (habit: Habit) => {
    setDeleteTarget(habit)
    setMobileMenuHabit(undefined)
  }

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      deleteHabit(deleteTarget.id)
      showToast('习惯已删除', 'info')
      setDeleteTarget(undefined)
    }
  }

  const handleShowCalendar = (habit: Habit) => {
    setSelectedHabitForCalendar(habit)
    setShowCalendar(true)
    setMobileMenuHabit(undefined)
  }

  const weekLabel = `${formatDateChinese(weekStartStr)} - ${formatDateChinese(weekEndStr)}`

  return (
    <div className="flex flex-col h-full bg-champagne-100">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-h1 text-ink-900 font-bold">{formatDateChinese(today)}</h1>
        <p className="text-caption text-ink-400">{formatWeekday(today)}</p>
      </div>

      {/* Week Selector with navigation */}
      <div className="px-4 pb-3">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={handlePrevWeek}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-white border border-champagne-200 text-ink-400 hover:text-ink-600 hover:bg-champagne-50 transition-colors flex-shrink-0"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-caption text-ink-400 flex-1 text-center">
            {isCurrentWeek ? '本周' : weekLabel}
          </span>
          <button
            onClick={handleNextWeek}
            disabled={isFutureWeek}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-white border border-champagne-200 text-ink-400 hover:text-ink-600 hover:bg-champagne-50 transition-colors flex-shrink-0 disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto scrollbar-hide py-1">
          {weekDays.map((date) => {
            const d = new Date(date + 'T00:00:00')
            const isSelected = date === selectedDate
            const isToday = date === today
            const isPast = date < today
            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  'flex flex-col items-center px-3 py-2 rounded-xl flex-shrink-0 transition-all min-w-[44px]',
                  isSelected
                    ? 'bg-champagne-500 text-white shadow-soft'
                    : isToday
                    ? 'bg-champagne-200 text-ink-600'
                    : isPast
                    ? 'bg-white/60 text-ink-300 hover:bg-champagne-50'
                    : 'bg-white text-ink-400 hover:bg-champagne-50'
                )}
              >
                <span className="text-caption">
                  {formatShortWeekday(date)}
                </span>
                <span className="text-body-sm font-semibold">{format(d, 'd')}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-32">
        {/* Progress */}
        <Card padding="sm" className="mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-champagne-500" />
              <span className="text-body-sm text-ink-600">
                {todayCompleted} / {habits.length} 已完成
              </span>
            </div>
            {habits.length > 0 && (
              <span className="text-body-sm font-semibold text-champagne-500">
                {Math.round((todayCompleted / habits.length) * 100)}%
              </span>
            )}
          </div>
          {habits.length > 0 && (
            <div className="mt-2 h-2 bg-champagne-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-champagne-500 rounded-full transition-all duration-500"
                style={{ width: `${(todayCompleted / habits.length) * 100}%` }}
              />
            </div>
          )}
        </Card>

        {/* Habit List */}
        {habits.length > 0 ? (
          <Card padding="sm" className="mb-4">
            {habits.map((habit) => {
              const log = selectHabitLogForDate(habitLogs, habit.id, selectedDate)
              const streak = selectHabitStreak(habitLogs, habit.id, selectedDate)
              return (
                <div key={habit.id} className="relative group">
                  <HabitItem
                    habit={habit}
                    date={selectedDate}
                    isCompleted={log?.isCompleted ?? false}
                    timeValue={log?.timeValue}
                    streak={streak}
                  />
                  {/* Desktop edit buttons */}
                  <div className="absolute right-0 top-3 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center gap-0.5">
                    <button
                      onClick={() => handleEditHabit(habit)}
                      className="p-1 text-ink-300 hover:text-ink-500 text-caption"
                    >
                      编辑
                    </button>
                    {!habit.isBuiltIn && (
                      <button
                        onClick={() => handleDeleteRequest(habit)}
                        className="p-1 text-ink-300 hover:text-error text-caption"
                      >
                        删除
                      </button>
                    )}
                    <button
                      onClick={() => handleShowCalendar(habit)}
                      className="p-1 text-ink-300 hover:text-champagne-500 text-caption"
                    >
                      日历
                    </button>
                  </div>
                  {/* Mobile menu button */}
                  <button
                    onClick={() => setMobileMenuHabit(habit)}
                    className="absolute right-0 top-3 md:hidden p-1 text-ink-300 hover:text-ink-500"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>
              )
            })}
          </Card>
        ) : (
          <EmptyState
            icon={<Target size={28} />}
            title="还没有习惯"
            description="添加每日想要坚持的好习惯"
            action={
              <Button variant="primary" size="sm" onClick={handleAddHabit}>
                添加习惯
              </Button>
            }
          />
        )}

        {/* Calendar */}
        {selectedHabitForCalendar && showCalendar && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-body-sm font-medium text-ink-600">
                {selectedHabitForCalendar.name} · 打卡记录
              </span>
              <button
                onClick={() => setShowCalendar(false)}
                className="text-caption text-ink-400 hover:text-ink-600"
              >
                收起
              </button>
            </div>
            <HabitCalendar habit={selectedHabitForCalendar} />
          </div>
        )}
      </div>

      {/* Mobile action menu */}
      {mobileMenuHabit && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMobileMenuHabit(undefined)}>
          <div className="absolute inset-0 bg-black/20 animate-fade-in" />
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 pb-8 shadow-float animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-champagne-200 rounded-full mx-auto mb-4" />
            <h3 className="text-body font-medium text-ink-900 mb-3 text-center">
              {mobileMenuHabit.name}
            </h3>
            <div className="space-y-1">
              <button
                onClick={() => handleEditHabit(mobileMenuHabit)}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-champagne-50 text-body-sm text-ink-600"
              >
                <Pencil size={16} className="text-ink-400" />
                编辑习惯
              </button>
              <button
                onClick={() => handleShowCalendar(mobileMenuHabit)}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-champagne-50 text-body-sm text-ink-600"
              >
                <Calendar size={16} className="text-ink-400" />
                查看日历
              </button>
              {!mobileMenuHabit.isBuiltIn && (
                <button
                  onClick={() => handleDeleteRequest(mobileMenuHabit)}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-red-50 text-body-sm text-red-500"
                >
                  <Trash2 size={16} />
                  删除习惯
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAB */}
      <div className="fixed bottom-24 right-5 md:bottom-8 md:right-8">
        <button
          onClick={handleAddHabit}
          className="w-14 h-14 rounded-full bg-champagne-500 text-white shadow-lg hover:bg-champagne-600 active:scale-95 transition-all flex items-center justify-center"
        >
          <Plus size={28} />
        </button>
      </div>

      <HabitFormModal
        open={showFormModal}
        onClose={() => {
          setShowFormModal(false)
          setEditingHabit(undefined)
        }}
        editingHabit={editingHabit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="删除习惯"
        message={
          <span>
            确定要删除 <span className="font-medium text-ink-700">{deleteTarget?.name}</span> 吗？
            <br />
            相关打卡记录也将被删除。
          </span>
        }
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(undefined)}
      />
    </div>
  )
}
