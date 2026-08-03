import { useState } from 'react'
import { Check, Star, Pencil, Trash2, CalendarPlus, MoreHorizontal } from 'lucide-react'
import type { Task } from '@/types'
import { PRIORITY_LABELS, TASK_CATEGORY_LABELS, CATEGORY_COLORS } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Badge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/IconButton'
import { cn } from '@/lib/utils'

const PRIORITY_DOT_COLORS: Record<string, string> = {
  high: '#D49B9B',
  medium: '#C9A876',
  low: '#A8D8EA',
}

interface TaskItemProps {
  task: Task
  onEdit: (task: Task) => void
}

export function TaskItem({ task, onEdit }: TaskItemProps) {
  const toggleTaskComplete = useAppStore((s) => s.toggleTaskComplete)
  const toggleTopThree = useAppStore((s) => s.toggleTopThree)
  const deleteTask = useAppStore((s) => s.deleteTask)
  const postponeTask = useAppStore((s) => s.postponeTask)
  const { showToast } = useToast()
  const [showActions, setShowActions] = useState(false)

  const handleComplete = () => {
    toggleTaskComplete(task.id)
    if (!task.isCompleted) {
      showToast('任务已完成', 'success')
    }
  }

  const handleToggleTopThree = () => {
    if (!task.isTopThree) {
      const todayTasks = useAppStore.getState().tasks.filter(
        (t) => t.date === task.date && t.isTopThree
      )
      if (todayTasks.length >= 3) {
        showToast('今日要事最多设置3项', 'info')
        return
      }
    }
    toggleTopThree(task.id)
  }

  const handleDelete = () => {
    deleteTask(task.id)
    showToast('任务已删除', 'info')
    setShowActions(false)
  }

  const handlePostpone = () => {
    postponeTask(task.id)
    showToast('任务已推迟到今天', 'success')
    setShowActions(false)
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 py-3 px-4 rounded-lg transition-colors group',
        task.isCompleted ? 'bg-champagne-50/60' : 'bg-white hover:bg-champagne-50/40'
      )}
    >
      <button
        onClick={handleComplete}
        className={cn(
          'mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all',
          task.isCompleted
            ? 'bg-champagne-500 border-champagne-500'
            : 'border-champagne-300 hover:border-champagne-400'
        )}
      >
        {task.isCompleted && <Check size={12} className="text-white" strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'text-body-sm font-medium',
              task.isCompleted ? 'text-ink-300 line-through' : 'text-ink-700'
            )}
          >
            {task.title}
          </span>
          <div className="hidden md:flex items-center gap-1.5 ml-auto">
            <button
              onClick={handleToggleTopThree}
              className={cn(
                'p-0.5 transition-colors',
                task.isTopThree ? 'text-amber-400' : 'text-ink-200 hover:text-amber-300'
              )}
            >
              <Star size={14} fill={task.isTopThree ? 'currentColor' : 'none'} />
            </button>
            <IconButton size="sm" onClick={() => onEdit(task)} className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Pencil size={14} />
            </IconButton>
            <IconButton size="sm" onClick={handlePostpone} className="opacity-0 group-hover:opacity-100 transition-opacity">
              <CalendarPlus size={14} />
            </IconButton>
            <IconButton size="sm" onClick={handleDelete} className="opacity-0 group-hover:opacity-100 transition-opacity text-error/60 hover:text-error">
              <Trash2 size={14} />
            </IconButton>
          </div>
          <button
            onClick={() => setShowActions(!showActions)}
            className="md:hidden ml-auto p-1 text-ink-300"
          >
            <MoreHorizontal size={16} />
          </button>
        </div>

        {task.note && (
          <p
            className={cn(
              'text-caption mt-0.5 line-clamp-1',
              task.isCompleted ? 'text-ink-300' : 'text-ink-400'
            )}
          >
            {task.note}
          </p>
        )}

        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <div className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: PRIORITY_DOT_COLORS[task.priority] }}
            />
            <span className="text-caption text-ink-400">{PRIORITY_LABELS[task.priority]}</span>
          </div>

          <Badge
            color={CATEGORY_COLORS[task.category]}
            bgColor={`${CATEGORY_COLORS[task.category]}18`}
          >
            {TASK_CATEGORY_LABELS[task.category]}
          </Badge>

          {task.time && (
            <Badge color="#8B7E6F" bgColor="#F3E9D7">
              {task.time}
            </Badge>
          )}

          {task.postponedFrom && (
            <span className="text-caption text-ink-300">已推迟</span>
          )}
        </div>
      </div>

      {showActions && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setShowActions(false)}>
          <div className="absolute inset-0 bg-black/20 animate-fade-in" />
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 pb-8 shadow-float animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-champagne-200 rounded-full mx-auto mb-4" />
            <h3 className="text-body font-medium text-ink-900 mb-3 text-center truncate">
              {task.title}
            </h3>
            <div className="space-y-1">
              <button
                onClick={() => { handleToggleTopThree(); setShowActions(false) }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-champagne-50 text-body-sm text-ink-600"
              >
                <Star size={16} fill={task.isTopThree ? '#F0B67F' : 'none'} color={task.isTopThree ? '#F0B67F' : undefined} />
                {task.isTopThree ? '取消要事' : '设为今日要事'}
              </button>
              <button
                onClick={() => { onEdit(task); setShowActions(false) }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-champagne-50 text-body-sm text-ink-600"
              >
                <Pencil size={16} className="text-ink-400" />
                编辑任务
              </button>
              <button
                onClick={handlePostpone}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-champagne-50 text-body-sm text-ink-600"
              >
                <CalendarPlus size={16} className="text-ink-400" />
                推迟到今天
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-red-50 text-body-sm text-red-500"
              >
                <Trash2 size={16} />
                删除任务
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
