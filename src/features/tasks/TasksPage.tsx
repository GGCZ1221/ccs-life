import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, ClipboardList, Star, AlertCircle } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import {
  selectTasksByDate,
  selectTopThreeTasks,
  selectUncompletedTasksBeforeDate,
  selectTaskCompletionRate,
} from '@/store/selectors/taskSelectors'
import { TaskItem } from './TaskItem'
import { TaskFormModal } from './TaskFormModal'
import { todayStr, shiftDate, formatDateChinese, formatWeekday, isDateToday } from '@/lib/date'
import type { Task } from '@/types'

type FilterOption = 'all' | 'pending' | 'completed'

export function TasksPage() {
  const tasks = useAppStore((s) => s.tasks)
  const postponeYesterdayTasks = useAppStore((s) => s.postponeYesterdayTasks)
  const { showToast } = useToast()

  const [selectedDate, setSelectedDate] = useState(todayStr())
  const [filter, setFilter] = useState<FilterOption>('all')
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)

  const today = todayStr()
  const dateTasks = useMemo(() => selectTasksByDate(tasks, selectedDate), [tasks, selectedDate])
  const topThree = useMemo(() => selectTopThreeTasks(tasks, selectedDate), [tasks, selectedDate])
  const completionRate = useMemo(() => selectTaskCompletionRate(tasks, selectedDate), [tasks, selectedDate])
  const overdueTasks = useMemo(
    () => (selectedDate === today ? selectUncompletedTasksBeforeDate(tasks, today) : []),
    [tasks, selectedDate, today]
  )

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'pending':
        return dateTasks.filter((t) => !t.isCompleted)
      case 'completed':
        return dateTasks.filter((t) => t.isCompleted)
      default:
        return dateTasks
    }
  }, [dateTasks, filter])

  const pendingTasks = dateTasks.filter((t) => !t.isCompleted)
  const completedTasks = dateTasks.filter((t) => t.isCompleted)

  const handlePrevDay = () => setSelectedDate(shiftDate(selectedDate, -1))
  const handleNextDay = () => setSelectedDate(shiftDate(selectedDate, 1))
  const handleGoToday = () => setSelectedDate(todayStr())

  const handlePostponeAll = () => {
    const count = postponeYesterdayTasks()
    if (count > 0) {
      showToast(`已将 ${count} 个任务推迟到今天`, 'success')
      setSelectedDate(todayStr())
    }
  }

  const handleAddTask = () => {
    setEditingTask(undefined)
    setShowModal(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingTask(undefined)
  }

  return (
    <div className="flex flex-col h-full bg-champagne-100">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={handlePrevDay}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-champagne-200 text-ink-400 hover:text-ink-600 hover:bg-champagne-50 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="text-center">
            <h1 className="text-h2 text-ink-900 font-semibold">
              {formatDateChinese(selectedDate)}
            </h1>
            <p className="text-caption text-ink-400">
              {formatWeekday(selectedDate)}
            </p>
          </div>

          <button
            onClick={handleNextDay}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-champagne-200 text-ink-400 hover:text-ink-600 hover:bg-champagne-50 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <SegmentedControl
            options={[
              { value: 'all' as const, label: '全部' },
              { value: 'pending' as const, label: '待完成' },
              { value: 'completed' as const, label: '已完成' },
            ]}
            value={filter}
            onChange={setFilter}
            className="w-auto"
          />

          {!isDateToday(selectedDate) && (
            <Button variant="ghost" size="sm" onClick={handleGoToday}>
              今天
            </Button>
          )}
        </div>

        {dateTasks.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-caption text-ink-400">完成进度</span>
              <span className="text-caption text-ink-500 font-medium">{completionRate}%</span>
            </div>
            <ProgressBar value={completionRate} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {/* Overdue tasks prompt */}
        {overdueTasks.length > 0 && selectedDate === today && (
          <Card padding="sm" className="mb-4 bg-amber-50 border-amber-200/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle size={18} className="text-amber-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-sm text-ink-600 font-medium">
                  有 {overdueTasks.length} 个任务未完成
                </p>
                <p className="text-caption text-ink-400">是否推迟到今天继续？</p>
              </div>
              <Button variant="primary" size="sm" onClick={handlePostponeAll}>
                推迟
              </Button>
            </div>
          </Card>
        )}

        {/* Top Three Section */}
        {topThree.length > 0 && filter === 'all' && (
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-2">
              <Star size={18} className="text-amber-400" fill="currentColor" />
              <h2 className="text-body font-semibold text-ink-700">今日要事</h2>
            </div>
            <Card padding="sm">
              {topThree.map((task) => (
                <TaskItem key={task.id} task={task} onEdit={handleEditTask} />
              ))}
            </Card>
          </div>
        )}

        {/* Task List */}
        {filteredTasks.length > 0 ? (
          <Card padding="sm">
            {/* Pending tasks */}
            {pendingTasks.filter((t) => filter === 'all' || filter === 'pending').length > 0 && (
              <>
                {filter === 'all' && (
                  <h3 className="text-caption text-ink-400 font-medium px-1 py-2">
                    待完成
                  </h3>
                )}
                {pendingTasks
                  .filter((t) => filter === 'all' || filter === 'pending')
                  .map((task) => (
                    <TaskItem key={task.id} task={task} onEdit={handleEditTask} />
                  ))}
              </>
            )}

            {/* Completed tasks */}
            {completedTasks.filter((t) => filter === 'all' || filter === 'completed').length > 0 && (
              <>
                {filter === 'all' && pendingTasks.length > 0 && (
                  <div className="my-2 border-t border-champagne-100" />
                )}
                {filter === 'all' && (
                  <h3 className="text-caption text-ink-400 font-medium px-1 py-2">
                    已完成 · {completedTasks.length}
                  </h3>
                )}
                {completedTasks
                  .filter((t) => filter === 'all' || filter === 'completed')
                  .map((task) => (
                    <TaskItem key={task.id} task={task} onEdit={handleEditTask} />
                  ))}
              </>
            )}
          </Card>
        ) : (
          <EmptyState
            icon={<ClipboardList size={28} />}
            title="今天还没有任务"
            description="点击右下角的 + 按钮添加新任务"
            action={
              <Button variant="primary" size="sm" onClick={handleAddTask}>
                添加任务
              </Button>
            }
          />
        )}
      </div>

      {/* FAB */}
      <div className="fixed bottom-24 right-5 md:bottom-8 md:right-8">
        <button
          onClick={handleAddTask}
          className="w-14 h-14 rounded-full bg-champagne-500 text-white shadow-lg hover:bg-champagne-600 active:scale-95 transition-all flex items-center justify-center"
        >
          <Plus size={28} />
        </button>
      </div>

      <TaskFormModal open={showModal} onClose={handleCloseModal} editingTask={editingTask} />
    </div>
  )
}
