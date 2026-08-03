import { useState, useEffect } from 'react'
import type { Mood, MoodEntry } from '@/types'
import { MOOD_LABELS, MOOD_EMOJIS, MOOD_COLORS } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { ModalSheet } from '@/components/ui/ModalSheet'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { todayStr } from '@/lib/date'

const MOODS: Mood[] = ['happy', 'calm', 'fulfilled', 'tired', 'anxious', 'sad']

interface MoodFormModalProps {
  open: boolean
  onClose: () => void
  editingEntry?: MoodEntry
  initialDate?: string
}

export function MoodFormModal({ open, onClose, editingEntry, initialDate }: MoodFormModalProps) {
  const saveMoodEntry = useAppStore((s) => s.saveMoodEntry)
  const { showToast } = useToast()

  const [mood, setMood] = useState<Mood | ''>('')
  const [events, setEvents] = useState('')
  const [moodReason, setMoodReason] = useState('')
  const [selfTalk, setSelfTalk] = useState('')
  const [gratitude, setGratitude] = useState<[string, string, string]>(['', '', ''])

  useEffect(() => {
    if (open) {
      if (editingEntry) {
        setMood(editingEntry.mood)
        setEvents(editingEntry.events ?? '')
        setMoodReason(editingEntry.moodReason ?? '')
        setSelfTalk(editingEntry.selfTalk ?? '')
        setGratitude([
          editingEntry.gratitude[0] ?? '',
          editingEntry.gratitude[1] ?? '',
          editingEntry.gratitude[2] ?? '',
        ])
      } else {
        setMood('')
        setEvents('')
        setMoodReason('')
        setSelfTalk('')
        setGratitude(['', '', ''])
      }
    }
  }, [open, editingEntry])

  const handleSave = () => {
    if (!mood) {
      showToast('请先选择一个心情', 'error')
      return
    }

    saveMoodEntry({
      date: initialDate ?? editingEntry?.date ?? todayStr(),
      mood: mood as Mood,
      events: events.trim() || undefined,
      moodReason: moodReason.trim() || undefined,
      selfTalk: selfTalk.trim() || undefined,
      gratitude: [
        gratitude[0].trim() || undefined,
        gratitude[1].trim() || undefined,
        gratitude[2].trim() || undefined,
      ] as [string?, string?, string?],
    })

    showToast(editingEntry ? '心情已更新' : '心情已记录', 'success')
    onClose()
  }

  const updateGratitude = (index: number, value: string) => {
    const next = [...gratitude] as [string, string, string]
    next[index] = value
    setGratitude(next)
  }

  return (
    <ModalSheet open={open} onClose={onClose} title={editingEntry ? '编辑心情' : '记录心情'}>
      <div className="flex flex-col gap-5">
        {/* Mood Selector */}
        <div>
          <p className="text-caption text-ink-400 mb-3 text-center">
            今天心情怎么样？
          </p>
          <div className="flex justify-center gap-3">
            {MOODS.map((m) => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={cn(
                  'flex flex-col items-center gap-1 p-2 rounded-xl transition-all w-16',
                  mood === m
                    ? 'ring-2 ring-champagne-400 scale-110'
                    : 'hover:bg-champagne-50'
                )}
                style={{
                  backgroundColor: mood === m ? `${MOOD_COLORS[m]}30` : 'transparent',
                }}
              >
                <span className="text-2xl">{MOOD_EMOJIS[m]}</span>
                <span
                  className="text-caption font-medium"
                  style={{ color: mood === m ? MOOD_COLORS[m] : '#8B7E6F' }}
                >
                  {MOOD_LABELS[m]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {mood && (
          <>
            <div>
              <label className="text-body-sm text-ink-500 mb-1.5 block font-medium">
                今天发生了什么？
              </label>
              <Textarea
                placeholder="记录今天发生的事..."
                value={events}
                onChange={(e) => setEvents(e.target.value)}
                rows={2}
              />
            </div>

            <div>
              <label className="text-body-sm text-ink-500 mb-1.5 block font-medium">
                为什么是这个心情？
              </label>
              <Textarea
                placeholder="说说原因..."
                value={moodReason}
                onChange={(e) => setMoodReason(e.target.value)}
                rows={2}
              />
            </div>

            <div>
              <label className="text-body-sm text-ink-500 mb-1.5 block font-medium">
                想对自己说什么？
              </label>
              <Textarea
                placeholder="对自己说句话..."
                value={selfTalk}
                onChange={(e) => setSelfTalk(e.target.value)}
                rows={2}
              />
            </div>

            <div>
              <label className="text-body-sm text-ink-500 mb-2 block font-medium">
                感谢的三件事
              </label>
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((idx) => (
                  <Input
                    key={idx}
                    placeholder={`${idx + 1}. 今天感恩...`}
                    value={gratitude[idx]}
                    onChange={(e) => updateGratitude(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" fullWidth onClick={handleSave} disabled={!mood}>
            {editingEntry ? '保存' : '记录'}
          </Button>
        </div>
      </div>
    </ModalSheet>
  )
}
