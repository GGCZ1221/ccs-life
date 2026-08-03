import { useState } from 'react'
import { Pencil, Trash2, Heart } from 'lucide-react'
import type { MoodEntry } from '@/types'
import { MOOD_LABELS, MOOD_EMOJIS, MOOD_COLORS } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { formatDateChinese, formatWeekday } from '@/lib/date'

interface MoodEntryCardProps {
  entry: MoodEntry
  onEdit: (entry: MoodEntry) => void
}

export function MoodEntryCard({ entry, onEdit }: MoodEntryCardProps) {
  const deleteMoodEntry = useAppStore((s) => s.deleteMoodEntry)
  const { showToast } = useToast()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = () => {
    deleteMoodEntry(entry.id)
    showToast('心情记录已删除', 'info')
    setShowDeleteConfirm(false)
  }

  const gratitudeItems = entry.gratitude.filter(Boolean) as string[]

  return (
    <Card padding="md" className="mb-3">
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ backgroundColor: `${MOOD_COLORS[entry.mood]}40` }}
        >
          {MOOD_EMOJIS[entry.mood]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-body font-medium text-ink-700">
              {MOOD_LABELS[entry.mood]}
            </span>
          </div>
          <p className="text-caption text-ink-400">
            {formatDateChinese(entry.date)} {formatWeekday(entry.date)}
          </p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(entry)}
            className="w-8 h-8 flex items-center justify-center rounded-full text-ink-300 hover:text-ink-500 hover:bg-champagne-50 transition-colors"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full text-ink-300 hover:text-error hover:bg-error/5 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Events */}
      {entry.events && (
        <div className="mb-2">
          <p className="text-caption text-ink-300 mb-0.5">今天发生了什么</p>
          <p className="text-body-sm text-ink-600">{entry.events}</p>
        </div>
      )}

      {/* Mood Reason */}
      {entry.moodReason && (
        <div className="mb-2">
          <p className="text-caption text-ink-300 mb-0.5">为什么是这个心情</p>
          <p className="text-body-sm text-ink-600">{entry.moodReason}</p>
        </div>
      )}

      {/* Self Talk */}
      {entry.selfTalk && (
        <div className="mb-3">
          <p className="text-caption text-ink-300 mb-0.5">想对自己说</p>
          <p className="text-body-sm text-ink-600 italic">{entry.selfTalk}</p>
        </div>
      )}

      {/* Gratitude */}
      {gratitudeItems.length > 0 && (
        <div className="bg-champagne-50 rounded-lg px-3 py-2.5">
          <p className="text-caption text-ink-400 mb-1.5 flex items-center gap-1">
            <Heart size={12} className="text-champagne-500" fill="currentColor" />
            感谢的三件事
          </p>
          <ol className="list-decimal list-inside space-y-0.5">
            {gratitudeItems.map((item, idx) => (
              <li key={idx} className="text-body-sm text-ink-600">{item}</li>
            ))}
          </ol>
        </div>
      )}

      <ConfirmDialog
        open={showDeleteConfirm}
        title="删除心情记录"
        message="确定要删除这条心情记录吗？"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </Card>
  )
}
