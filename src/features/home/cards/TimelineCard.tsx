import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { selectTimelineTasks } from '@/store/selectors/taskSelectors'
import { todayStr } from '@/lib/date'
import { Clock, CheckCircle2, Circle, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TimelineCard() {
  const navigate = useNavigate()
  const tasks = useAppStore((s) => s.tasks)
  const toggleTaskComplete = useAppStore((s) => s.toggleTaskComplete)

  const today = todayStr()
  const timeline = selectTimelineTasks(tasks, today)
  const displayTasks = timeline.slice(0, 5)
  const hasMore = timeline.length > 5

  return (
    <Card padding="md">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={18} className="text-champagne-500" />
        <h3 className="text-base font-semibold text-ink-900">今日任务</h3>
      </div>

      {timeline.length === 0 ? (
        <EmptyState
          icon={<Clock size={24} />}
          title="今天还没有任务"
          description="添加任务，让今天更有条理"
          action={
            <Button size="sm" onClick={() => navigate('/tasks')}>
              添加任务
            </Button>
          }
        />
      ) : (
        <div className="relative">
          {displayTasks.map((task, index) => (
            <button
              key={task.id}
              onClick={() => toggleTaskComplete(task.id)}
              className={cn(
                'flex items-center gap-3 w-full py-2.5 group',
                index !== displayTasks.length - 1 && 'border-b border-champagne-100'
              )}
            >
              {/* Timeline dot + line connector */}
              <div className="relative flex items-center justify-center flex-shrink-0">
                {task.isCompleted ? (
                  <CheckCircle2 size={18} className="text-emerald-400" />
                ) : (
                  <Circle size={18} className="text-champagne-300 group-hover:text-champagne-400 transition-colors" />
                )}
              </div>

              {/* Time */}
              <span className="text-caption text-ink-300 w-12 flex-shrink-0 text-right">
                {task.time || '全天'}
              </span>

              {/* Title */}
              <span
                className={cn(
                  'flex-1 text-body-sm text-ink-700 truncate',
                  task.isCompleted && 'line-through text-ink-300'
                )}
              >
                {task.title}
              </span>
            </button>
          ))}

          {hasMore && (
            <button
              onClick={() => navigate('/tasks')}
              className="flex items-center justify-center gap-1 w-full pt-3 text-caption text-ink-400 hover:text-ink-600 transition-colors"
            >
              查看全部 ({timeline.length} 项)
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      )}
    </Card>
  )
}
