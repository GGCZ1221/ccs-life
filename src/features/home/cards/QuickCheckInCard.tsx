import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { selectHabitLogForDate } from '@/store/selectors/habitSelectors'
import { todayStr } from '@/lib/date'
import { MOOD_EMOJIS, MOOD_LABELS, type Mood } from '@/types'
import { Dumbbell, BookOpen, Droplet, Smile, Plus, Minus } from 'lucide-react'

const EXERCISE_HABIT_ID = 'habit-exercise'
const READING_HABIT_ID = 'habit-reading'
const WATER_HABIT_ID = 'habit-water'

const moodKeys: Mood[] = ['happy', 'calm', 'fulfilled', 'tired', 'anxious', 'sad']

export function QuickCheckInCard() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const toggleHabitLog = useAppStore((s) => s.toggleHabitLog)
  const setHabitTimeValue = useAppStore((s) => s.setHabitTimeValue)
  const habitLogs = useAppStore((s) => s.habitLogs)

  const today = todayStr()

  const exerciseLog = selectHabitLogForDate(habitLogs, EXERCISE_HABIT_ID, today)
  const readingLog = selectHabitLogForDate(habitLogs, READING_HABIT_ID, today)
  const waterLog = selectHabitLogForDate(habitLogs, WATER_HABIT_ID, today)

  const exerciseDone = !!exerciseLog
  const readingDone = !!readingLog
  const waterCount = waterLog?.timeValue ? parseInt(waterLog.timeValue, 10) || 0 : 0

  const handleToggleExercise = () => {
    toggleHabitLog(EXERCISE_HABIT_ID, today)
    showToast(exerciseDone ? '取消运动记录' : '今天运动了，真棒！', exerciseDone ? 'info' : 'success')
  }

  const handleToggleReading = () => {
    toggleHabitLog(READING_HABIT_ID, today)
    showToast(readingDone ? '取消阅读记录' : '今天阅读了，真好！', readingDone ? 'info' : 'success')
  }

  const handleWaterChange = (delta: number) => {
    const newCount = Math.max(0, waterCount + delta)
    setHabitTimeValue(WATER_HABIT_ID, today, String(newCount))
    if (delta > 0) {
      showToast(`已经喝了 ${newCount} 杯水`, 'success')
    }
  }

  const handleMoodClick = () => {
    navigate('/mood')
  }

  return (
    <Card padding="md">
      <h3 className="text-base font-semibold text-ink-900 mb-4">快速打卡</h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Exercise toggle */}
        <button
          onClick={handleToggleExercise}
          className={`flex items-center gap-3 p-3 rounded-xl border transition-all active:scale-95 ${
            exerciseDone
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-champagne-50/50 border-champagne-200/50 hover:bg-champagne-50'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              exerciseDone ? 'bg-emerald-100' : 'bg-champagne-100'
            }`}
          >
            <Dumbbell
              size={18}
              className={exerciseDone ? 'text-emerald-500' : 'text-champagne-400'}
            />
          </div>
          <div className="text-left">
            <span className={`text-sm font-medium ${exerciseDone ? 'text-emerald-700' : 'text-ink-600'}`}>
              运动
            </span>
            <span className="text-xs text-ink-300 block">
              {exerciseDone ? '已打卡' : '点击打卡'}
            </span>
          </div>
        </button>

        {/* Reading toggle */}
        <button
          onClick={handleToggleReading}
          className={`flex items-center gap-3 p-3 rounded-xl border transition-all active:scale-95 ${
            readingDone
              ? 'bg-blue-50 border-blue-200'
              : 'bg-champagne-50/50 border-champagne-200/50 hover:bg-champagne-50'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              readingDone ? 'bg-blue-100' : 'bg-champagne-100'
            }`}
          >
            <BookOpen
              size={18}
              className={readingDone ? 'text-blue-500' : 'text-champagne-400'}
            />
          </div>
          <div className="text-left">
            <span className={`text-sm font-medium ${readingDone ? 'text-blue-700' : 'text-ink-600'}`}>
              阅读
            </span>
            <span className="text-xs text-ink-300 block">
              {readingDone ? '已打卡' : '点击打卡'}
            </span>
          </div>
        </button>

        {/* Water counter */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-champagne-200/50 bg-champagne-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center">
              <Droplet size={18} className="text-blue-400" />
            </div>
            <div className="text-left">
              <span className="text-sm font-medium text-ink-600">喝水</span>
              <span className="text-xs text-ink-300 block">{waterCount} 杯</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <IconButton size="sm" onClick={() => handleWaterChange(-1)}>
              <Minus size={14} />
            </IconButton>
            <span className="text-sm font-semibold text-ink-700 min-w-[20px] text-center">
              {waterCount}
            </span>
            <IconButton size="sm" onClick={() => handleWaterChange(1)}>
              <Plus size={14} />
            </IconButton>
          </div>
        </div>

        {/* Mood selector */}
        <button
          onClick={handleMoodClick}
          className="flex items-center gap-3 p-3 rounded-xl border border-champagne-200/50 bg-champagne-50/50 hover:bg-champagne-50 transition-all active:scale-95"
        >
          <div className="w-9 h-9 rounded-full bg-rose-50 flex items-center justify-center">
            <Smile size={18} className="text-rose-400" />
          </div>
          <div className="text-left">
            <span className="text-sm font-medium text-ink-600">心情</span>
            <span className="text-xs text-ink-300 block">点击记录</span>
          </div>
        </button>
      </div>

      {/* Mood emoji quick picker */}
      <div className="mt-3 flex items-center justify-between px-1">
        {moodKeys.map((mood) => (
          <button
            key={mood}
            onClick={handleMoodClick}
            title={MOOD_LABELS[mood]}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-champagne-100 transition-colors active:scale-90 text-lg select-none"
          >
            {MOOD_EMOJIS[mood]}
          </button>
        ))}
      </div>
    </Card>
  )
}
