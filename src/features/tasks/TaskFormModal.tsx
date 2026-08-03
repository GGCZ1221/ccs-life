import { useState, useEffect } from 'react'
import { Star, Clock } from 'lucide-react'
import type { Task, TaskCategory, Priority } from '@/types'
import { PRIORITY_LABELS, TASK_CATEGORY_LABELS, CATEGORY_COLORS } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { todayStr } from '@/lib/date'
import { cn } from '@/lib/utils'

const PRIORITY_BUTTON_COLORS: Record<Priority, { dot: string; bg: string }> = {
  high: { dot: '#D49B9B', bg: '#D49B9B15' },
  medium: { dot: '#C9A876', bg: '#C9A87615' },
  low: { dot: '#A8D8EA', bg: '#A8D8EA15' },
}

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  editingTask?: Task
}

export function TaskFormModal({ open, onClose, editingTask }: TaskFormModalProps) {
  const addTask = useAppStore((s) => s.addTask)
  const updateTask = useAppStore((s) => s.updateTask)
  const { showToast } = useToast()

  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayStr())
  const [time, setTime] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<TaskCategory>('life')
  const [isTopThree, setIsTopThree] = useState(false)

  useEffect(() => {
    if (open) {
      if (editingTask) {
        setTitle(editingTask.title)
        setNote(editingTask.note ?? '')
        setDate(editingTask.date)
        setTime(editingTask.time ?? '')
        setPriority(editingTask.priority)
        setCategory(editingTask.category)
        setIsTopThree(editingTask.isTopThree)
      } else {
        setTitle('')
        setNote('')
        setDate(todayStr())
        setTime('')
        setPriority('medium')
        setCategory('life')
        setIsTopThree(false)
      }
    }
  }, [open, editingTask])

  const handleSave = () => {
    if (!title.trim()) {
      showToast('请输入任务名称', 'error')
      return
    }

    const input = {
      title: title.trim(),
      note: note.trim() || undefined,
      date,
      time: time || undefined,
      priority,
      category,
      isTopThree,
    }

    if (editingTask) {
      updateTask(editingTask.id, input)
      showToast('任务已更新', 'success')
    } else {
      addTask(input)
      showToast('任务已添加', 'success')
    }
    onClose()
  }

  const handleToggleTopThree = () => {
    if (!isTopThree) {
      const todayTasks = useAppStore.getState().tasks.filter(
        (t) => t.date === date && t.isTopThree && t.id !== editingTask?.id
      )
      if (todayTasks.length >= 3) {
        showToast('今日要事最多设置3项', 'info')
        return
      }
    }
    setIsTopThree(!isTopThree)
  }

  return (
    <ModalSheet open={open} onClose={onClose} title={editingTask ? '编辑任务' : '添加任务'}>
      <div className="flex flex-col gap-4">
        <Input
          placeholder="任务名称"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />

        <Textarea
          placeholder="备注（可选）"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
        />

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-caption text-ink-400 mb-1 block">日期</label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className="text-caption text-ink-400 mb-1 block">时间（可选）</label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="text-caption text-ink-400 mb-2 block">优先级</label>
          <div className="flex gap-2">
            {(Object.entries(PRIORITY_LABELS) as [Priority, string][]).map(([key, label]) => {
              const colors = PRIORITY_BUTTON_COLORS[key]
              return (
                <button
                  key={key}
                  onClick={() => setPriority(key)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-body-sm font-medium transition-all flex items-center justify-center gap-1.5',
                    priority === key
                      ? 'ring-2 ring-champagne-400 shadow-soft'
                      : 'hover:bg-champagne-50'
                  )}
                  style={{
                    backgroundColor: priority === key ? colors.bg : '#FAF5ED',
                    color: priority === key ? colors.dot : '#8B7E6F',
                    borderColor: priority === key ? colors.dot : 'transparent',
                    borderWidth: priority === key ? '1px' : '0',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: colors.dot }}
                  />
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="text-caption text-ink-400 mb-2 block">分类</label>
          <div className="grid grid-cols-5 gap-2">
            {(Object.entries(TASK_CATEGORY_LABELS) as [TaskCategory, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={cn(
                  'py-2 px-1 rounded-lg text-caption font-medium transition-all text-center',
                  category === key
                    ? 'ring-2 ring-champagne-400 shadow-soft text-white'
                    : 'bg-champagne-100 text-ink-400 hover:bg-champagne-200'
                )}
                style={{
                  backgroundColor: category === key ? CATEGORY_COLORS[key] : undefined,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleToggleTopThree}
          className={cn(
            'flex items-center justify-center gap-2 py-2.5 rounded-lg border transition-all',
            isTopThree
              ? 'bg-amber-50 border-amber-200 text-amber-600'
              : 'bg-champagne-50 border-champagne-200 text-ink-400 hover:bg-champagne-100'
          )}
        >
          <Star size={18} fill={isTopThree ? 'currentColor' : 'none'} />
          <span className="text-body-sm font-medium">
            {isTopThree ? '已设为今日要事' : '设为今日要事'}
          </span>
        </button>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" fullWidth onClick={handleSave}>
            {editingTask ? '保存' : '添加'}
          </Button>
        </div>
      </div>
    </ModalSheet>
  )
}
