import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { selectTopThreeTasks } from '@/store/selectors/taskSelectors'
import { todayStr } from '@/lib/date'
import { TASK_CATEGORY_LABELS, CATEGORY_COLORS } from '@/types'
import { Star, Check, ChevronRight, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TopThreeCard() {
  const navigate = useNavigate()
  const tasks = useAppStore((s) => s.tasks)
  const toggleTaskComplete = useAppStore((s) => s.toggleTaskComplete)

  const today = todayStr()
  const topThree = selectTopThreeTasks(tasks, today)

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Star size={18} className="text-champagne-500" />
          <h3 className="text-base font-semibold text-ink-900">今日要事</h3>
        </div>
        {topThree.length > 0 && (
          <span className="text-caption text-ink-300">
            {topThree.filter((t) => t.isCompleted).length}/{topThree.length}
          </span>
        )}
      </div>

      {topThree.length === 0 ? (
        <EmptyState
          icon={<Star size={24} />}
          title="还没有设置今日要事"
          description="标记最重要的三件事，专注于真正重要的事"
          action={
            <Button size="sm" onClick={() => navigate('/tasks')}>
              设置今日要事
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {topThree.map((task) => (
            <button
              key={task.id}
              onClick={() => toggleTaskComplete(task.id)}
              className="flex items-center gap-3 w-full p-2.5 rounded-lg hover:bg-champagne-50/70 transition-colors group"
            >
              {/* Checkbox */}
              <div
                className={cn(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
                  task.isCompleted
                    ? 'bg-emerald-400 border-emerald-400'
                    : 'border-champagne-300 group-hover:border-champagne-400'
                )}
              >
                {task.isCompleted && <Check size={12} className="text-white" />}
              </div>

              <span
                className={cn(
                  'flex-1 text-left text-body-sm text-ink-700',
                  task.isCompleted && 'line-through text-ink-300'
                )}
              >
                {task.title}
              </span>

              <Badge
                color={CATEGORY_COLORS[task.category]}
                bgColor={`${CATEGORY_COLORS[task.category]}18`}
              >
                {TASK_CATEGORY_LABELS[task.category]}
              </Badge>
            </button>
          ))}

          {/* View all link */}
          <button
            onClick={() => navigate('/tasks')}
            className="flex items-center justify-center gap-1 w-full pt-2 text-caption text-ink-400 hover:text-ink-600 transition-colors"
          >
            查看全部
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </Card>
  )
}
