import { useState, useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import type { Mood, MoodEntry } from '@/types'
import { MOOD_LABELS, MOOD_EMOJIS, MOOD_COLORS } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { MoodEntryCard } from './MoodEntryCard'
import { MoodFormModal } from './MoodFormModal'
import {
  todayStr, formatDateChinese, formatWeekday, formatShortWeekday, shiftDate,
} from '@/lib/date'
import { cn } from '@/lib/utils'

const MOODS: Mood[] = ['happy', 'calm', 'fulfilled', 'tired', 'anxious', 'sad']

export function MoodPage() {
  const moodEntries = useAppStore((s) => s.moodEntries)
  const saveMoodEntry = useAppStore((s) => s.saveMoodEntry)
  const { showToast } = useToast()

  const [showFormModal, setShowFormModal] = useState(false)
  const [editingEntry, setEditingEntry] = useState<MoodEntry | undefined>(undefined)
  const [pendingMood, setPendingMood] = useState<Mood | null>(null)

  const today = todayStr()

  // Today's entry
  const todayEntry = useMemo(
    () => moodEntries.find((e) => e.date === today),
    [moodEntries, today]
  )

  // History (excluding today)
  const historyEntries = useMemo(
    () => moodEntries.filter((e) => e.date !== today).sort((a, b) => b.date.localeCompare(a.date)),
    [moodEntries, today]
  )

  // Last 7 days for trend
  const last7DaysMoods = useMemo(() => {
    const days: (MoodEntry | null)[] = []
    for (let i = 6; i >= 0; i--) {
      const date = shiftDate(today, -i)
      const entry = moodEntries.find((e) => e.date === date)
      days.push(entry || null)
    }
    return days
  }, [moodEntries, today])

  const handleMoodSelect = (mood: Mood) => {
    if (todayEntry) {
      // Already have today's entry - open edit form directly
      setEditingEntry(todayEntry)
      setShowFormModal(true)
    } else {
      // No entry yet - save quick mood, show option to add details
      saveMoodEntry({
        date: today,
        mood,
        gratitude: [undefined, undefined, undefined],
      })
      setPendingMood(mood)
      showToast('心情已记录', 'success')
    }
  }

  const handleAddDetails = () => {
    if (todayEntry) {
      setEditingEntry(todayEntry)
      setShowFormModal(true)
      setPendingMood(null)
    }
  }

  const handleEditEntry = (entry: MoodEntry) => {
    setEditingEntry(entry)
    setShowFormModal(true)
  }

  const handleCloseForm = () => {
    setShowFormModal(false)
    setEditingEntry(undefined)
    setPendingMood(null)
  }

  return (
    <div className="flex flex-col h-full bg-champagne-100">
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <h1 className="text-h1 text-ink-900 font-bold">{formatDateChinese(today)}</h1>
        <p className="text-caption text-ink-400">{formatWeekday(today)}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-32">
        {/* Today's Mood Section */}
        <Card padding="md" className="mb-4">
          <div className="text-center mb-4">
            <h2 className="text-body font-semibold text-ink-700 flex items-center justify-center gap-1.5">
              <Sparkles size={18} className="text-champagne-500" />
              今天心情怎么样？
            </h2>
          </div>

          <div className="flex justify-center gap-2 md:gap-3">
            {MOODS.map((m) => {
              const isTodayMood = todayEntry?.mood === m
              return (
                <button
                  key={m}
                  onClick={() => handleMoodSelect(m)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 p-2.5 rounded-2xl transition-all w-16 md:w-18',
                    isTodayMood
                      ? 'ring-2 ring-champagne-400 scale-105'
                      : 'hover:bg-champagne-50 active:scale-95',
                  )}
                >
                  <span className="text-2xl md:text-3xl">{MOOD_EMOJIS[m]}</span>
                  <span
                    className="text-caption font-medium"
                    style={{ color: isTodayMood ? '#5A4F44' : '#8B7E6F' }}
                  >
                    {MOOD_LABELS[m]}
                  </span>
                </button>
              )
            })}
          </div>

          {todayEntry && (
            <div className="mt-4 pt-3 border-t border-champagne-100 text-center">
              <p className="text-caption text-ink-400 mb-2">
                今日已记录：{MOOD_LABELS[todayEntry.mood]} {MOOD_EMOJIS[todayEntry.mood]}
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditEntry(todayEntry)}
              >
                编辑今日心情
              </Button>
            </div>
          )}

          {/* Show "add details" prompt after quick save */}
          {!todayEntry && pendingMood && (
            <div className="mt-4 pt-3 border-t border-champagne-100 text-center">
              <p className="text-caption text-ink-400 mb-2">
                已记录：{MOOD_LABELS[pendingMood]} {MOOD_EMOJIS[pendingMood]}
              </p>
              <Button variant="secondary" size="sm" onClick={handleAddDetails}>
                添加更多细节
              </Button>
            </div>
          )}
        </Card>

        {/* Mood Trend (7 days) */}
        {last7DaysMoods.some((e) => e !== null) && (
          <Card padding="md" className="mb-4">
            <h3 className="text-body-sm font-semibold text-ink-600 mb-3">
              七日心情
            </h3>
            <div className="flex items-end justify-between gap-1">
              {last7DaysMoods.map((entry, idx) => {
                const date = shiftDate(today, -(6 - idx))
                const dayLabel = formatShortWeekday(date)
                return (
                  <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                    <div
                      className={cn(
                        'w-9 h-9 rounded-full flex items-center justify-center text-lg transition-all',
                        entry
                          ? 'shadow-soft'
                          : 'bg-champagne-100'
                      )}
                      style={{
                        backgroundColor: entry ? `${MOOD_COLORS[entry.mood]}60` : undefined,
                      }}
                    >
                      {entry ? MOOD_EMOJIS[entry.mood] : '—'}
                    </div>
                    <span
                      className={cn(
                        'text-caption',
                        date === today ? 'text-ink-700 font-medium' : 'text-ink-300'
                      )}
                    >
                      {dayLabel}
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {/* History */}
        {historyEntries.length > 0 ? (
          <>
            <h3 className="text-body font-semibold text-ink-600 mb-3 px-1">
              心情日记
            </h3>
            {historyEntries.map((entry) => (
              <MoodEntryCard key={entry.id} entry={entry} onEdit={handleEditEntry} />
            ))}
          </>
        ) : (
          <EmptyState
            icon={<Sparkles size={28} />}
            title="还没有心情记录"
            description="每天记录心情，关注自己的内心状态"
          />
        )}
      </div>

      <MoodFormModal
        open={showFormModal}
        onClose={handleCloseForm}
        editingEntry={editingEntry}
        initialDate={today}
      />
    </div>
  )
}
